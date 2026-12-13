(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const pair = (en, zh) => ({en, zh});
  const show = (selector, text) => {
    const element = $(selector);
    const value = Lab.L(text);
    if (element.textContent === value) return;
    element.textContent = value;
    if (element.matches('output, .model-result span, #atlas-selection')) {
      element.dataset.readPara = JSON.stringify([value]);
    }
  };
  const rows = texts => texts.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);

  const stages = [
    pair('Picking up chilled milk', '在牧场收取冷藏原奶'),
    pair('On the collection road', '沿收奶路线行驶'),
    pair('Waiting at the dairy plant', '在乳品厂排队等候'),
    pair('Unloading at the plant', '在乳品厂卸奶'),
    pair('Dairy products head to market', '乳制品发往市场')
  ];
  const motionLabels = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    step: pair('Next stage', '下一阶段'),
    reset: pair('Back to start', '回到起点'),
    replay: pair('Replay', '从头播放')
  };
  const stageStops = [.07, .32, .69, .86, .96];
  const places = {
    cork: pair('Showing County Cork', '当前展示科克郡'),
    friesland: pair('Showing Friesland', '当前展示弗里斯兰省')
  };
  const saveFirst = pair('Save this run', '记录本次模拟');
  const replaceSaved = pair('Replace saved run', '更新模拟记录');
  const savedStatus = pair('Run saved. Move either slider to compare.', '已记录。移动任一滑块，就能比较两次结果。');
  const clearedStatus = pair('Saved run cleared.', '已清除模拟记录。');
  const chainName = pair('From pasture to market', '从牧场到市场');
  const irishAlt = pair('Black-and-white cows graze under clouds in Ireland.', '爱尔兰牧场上，黑白花奶牛在云层下吃草。');
  const dutchAlt = pair('Cows stand and rest on a flat pasture in Friesland.', '弗里斯兰省平坦的牧场上，有的奶牛站着，有的卧在草地上。');
  const title = pair('Follow Milk From Pasture to Market', '西欧的牛奶从牧场走向市场');
  const description = pair(
    'Follow a milk tanker through a model of County Cork. Look at Cork’s weather records and compare dairy farming in Ireland and the Netherlands.',
    '跟着奶罐车穿过科克郡的示意模型。看看科克郡的气象记录，再比较爱尔兰和荷兰的乳畜业。'
  );
  const textbook = pair(
    'People’s Education Press · Grade 7 geography, second volume, chapter 9',
    '人教版地理 · 七年级下册第九章'
  );
  const voiceLabel = pair('Read-aloud voice settings', '朗读声音设置');
  const daysText = n => pair(n + ' days', n + ' 天');
  const distanceText = n => pair(n + ' km', n + ' 千米');
  const feedText = n => pair(n + ' days on stored feed', n + ' 天使用储存饲草');
  const driveText = n => pair(n + ' minutes driving', '行车 ' + n + ' 分钟');

  const monthNames = [
    pair('January','一月'), pair('February','二月'), pair('March','三月'), pair('April','四月'),
    pair('May','五月'), pair('June','六月'), pair('July','七月'), pair('August','八月'),
    pair('September','九月'), pair('October','十月'), pair('November','十一月'), pair('December','十二月')
  ];
  // Met Éireann, Cork Airport station normals, 1991–2020.
  const temperatures = [5.7, 5.8, 6.8, 8.6, 11.1, 13.6, 15.2, 15.0, 13.4, 10.6, 7.8, 6.2];
  const rainfall = [131.3, 97.2, 91.5, 86.5, 80.8, 83.3, 87.2, 94.6, 92.0, 131.2, 127.0, 136.6];
  function monthText(i) {
    const name = monthNames[i];
    const temp = temperatures[i].toFixed(1);
    const rain = rainfall[i].toFixed(1);
    return pair(
      name.en + ' · ' + temp + ' °C · ' + rain + ' mm of rain',
      name.zh + ' · 平均气温 ' + temp + ' °C · 降水量 ' + rain + ' 毫米'
    );
  }

  const quizBank = [
    {
      q: pair('Cork Airport averages 10.0 °C and 1,239 mm of rain each year. What do these figures describe?', '科克机场年平均气温为 10.0 °C，年平均降水量为 1239 毫米。这两个数表示什么？'),
      options: [pair('Long-term conditions at one station','一个气象站的长期气候状况'), pair('The next year’s weather at every farm','下一年所有牧场的天气'), pair('Grass growth on one summer day','夏季某一天的牧草生长量')],
      answer: 0, explain: pair('They summarize records for 1991–2020 at Cork Airport. Individual years and farms can differ.', '这是科克机场 1991—2020 年的气候平均值。各年和各牧场的情况可能不同。')
    },
    {
      q: pair('January at Cork Airport is wetter than July. Why can grass grow more slowly in January?', '科克机场一月比七月雨多。为什么一月的草反而可能长得更慢？'),
      options: [pair('Grass grows best in the cold','牧草最适合在寒冷环境中生长'), pair('Low temperatures can slow grass growth','气温低会使牧草长得更慢'), pair('The Atlantic stops affecting temperatures in winter','冬季大西洋不再影响气温')],
      answer: 1, explain: pair('January averages 5.7 °C, while July averages 15.2 °C. Grass needs warmth as well as moisture.', '一月平均为 5.7 °C，七月为 15.2 °C。牧草既需要水分，也需要适宜的温度。')
    },
    {
      q: pair('In the model, grazing drops from 260 to 230 days. The route stays the same. What changes?', '模型中，放牧季从 260 天减到 230 天，路线不变。什么会改变？'),
      options: [pair('The tanker travels 30 km farther','奶罐车多走 30 千米'), pair('Stored feed is needed for 30 fewer days','使用储存饲草的天数减少 30 天'), pair('Stored feed is needed for 30 more days','使用储存饲草的天数增加 30 天')],
      answer: 2, explain: pair('At 260 grazing days, 105 days remain. At 230, 135 days remain. The difference is 30 days.', '放牧 260 天，还剩 105 天。放牧 230 天，还剩 135 天。两次相差 30 天。')
    },
    {
      q: pair('Which order follows milk from an Irish pasture to a shop?', '哪一个顺序符合牛奶从爱尔兰牧场到商店的过程？'),
      options: [pair('Farm cooling → tanker → dairy plant → shop','农场冷却 → 奶罐车 → 乳品厂 → 商店'), pair('Shop → dairy plant → farm cooling → tanker','商店 → 乳品厂 → 农场冷却 → 奶罐车'), pair('Tanker → shop → farm cooling → dairy plant','奶罐车 → 商店 → 农场冷却 → 乳品厂')],
      answer: 0, explain: pair('The farm cools the raw milk. A tanker takes it to a plant. Finished products then go to buyers.', '农场先把原奶冷却，再用奶罐车运到乳品厂。加工后的乳制品最后卖给买家。')
    },
    {
      q: pair('Dairies received 13.9 million tonnes in the Netherlands and 8.7 million in Ireland. What does the chart support?', '荷兰乳品厂收购 1390 万吨牛奶，爱尔兰为 870 万吨。图表支持哪一条结论？'),
      options: [pair('Each Dutch cow gave more milk than each Irish cow','每头荷兰奶牛都比每头爱尔兰奶牛产奶多'), pair('Dutch dairies received about 5.2 million more tonnes','荷兰乳品厂多收购了约 520 万吨'), pair('Friesland alone produced 13.9 million tonnes','仅弗里斯兰省就生产了 1390 万吨')],
      answer: 1, explain: pair('The figures are national totals for milk delivered to dairies. Subtract 8.7 from 13.9.', '图表比较的是两国乳品厂的收购总量。用 1390 万吨减去 870 万吨即可。')
    },
    {
      q: pair('Which pair helps explain a dairy cluster in County Cork?', '哪两条线索能解释乳畜业为什么会在科克郡集中？'),
      options: [pair('A national total and one rainy day','全国收奶量和某一天的雨'), pair('Soggy ground and a distant airport','积水的土地和很远的机场'), pair('Grass-friendly conditions and nearby milk processors','有利于牧草生长的条件和附近的乳品厂')],
      answer: 2, explain: pair('Pasture feeds the cows. Collection roads and nearby processors give farms a way to sell milk.', '牧草能喂养奶牛。收奶道路和附近的加工厂让牧场有渠道销售牛奶。')
    },
    {
      q: pair('Which condition affects how farmers use low-lying land in Friesland?', '在弗里斯兰省，哪一项影响农民怎样利用低地？'),
      options: [pair('Ditches help manage water on some low-lying land','沟渠帮助管理部分低地的水位'), pair('Every dairy field is on a steep hill','所有牧场都在陡坡上'), pair('Grass grows only in summer rain','牧草只有遇到夏季降雨才会生长')],
      answer: 0, explain: pair('Some low-lying grasslands sit on wet peat soil. Water levels help shape how farmers use these fields.', '部分低地牧场位于潮湿的泥炭土上。水位会影响农民怎样利用这些田地。')
    },
    {
      q: pair('How can dairy specialization encourage trade?', '乳业专业化怎样促进贸易？'),
      options: [pair('The region must buy all its milk from abroad','这个地区必须从国外买进全部牛奶'), pair('The region only produces goods for its own farms','这个地区只为本地牧场生产商品'), pair('The region can sell dairy products to buyers elsewhere','这个地区可以把乳制品卖给外地买家')],
      answer: 2, explain: pair('Farms and plants concentrate on dairy. They can supply shops and buyers outside the production region.', '牧场和乳品厂集中发展乳业，产品可以供应本地以外的商店和买家。')
    }
  ];

  Lab.ready(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const grazing = $('#grazing');
    const distance = $('#distance');
    const route = $('#route');
    const month = $('#month');
    const motion = $('#motion');
    const replay = $('#restart');
    const stageCanvas = $('#milk-landscape');
    const scene = window.DairyScenery;
    let phase = reduced.matches ? stageStops[0] : .24;
    let stage;
    let points;
    let place = 'cork';
    let playing = !reduced.matches;
    let inView = !window.IntersectionObserver;
    let frame = 0;
    let lastFrame = 0;
    let savedRun = null;
    let status = null;
    let terrainFrame = 0;

    function updateTransport() {
      show('#motion', motionLabels[reduced.matches ? 'step' : playing ? 'pause' : 'play']);
      show('#restart', reduced.matches ? motionLabels.reset : motionLabels.replay);
    }
    function updateStage() {
      show('#scene-stage', stages[stage]);
      describe('#route', stages[stage]);
    }
    function paint() {
      scene.paint(points, phase);
      const nextStage = scene.stageAt(phase);
      if (stage !== nextStage) {
        stage = nextStage;
        updateStage();
      }
      const position = String(reduced.matches ? stage : Math.round(phase * 100));
      if (position !== route.value) route.value = position;
    }
    function tick(time) {
      frame = 0;
      if (lastFrame) {
        const cycle = 10000 + Number(distance.value) * 90;
        phase = (phase + Math.min(time - lastFrame, 36) / cycle) % 1;
      }
      lastFrame = time;
      paint();
      frame = requestAnimationFrame(tick);
    }
    function syncAnimation() {
      const animate = playing && inView && !document.hidden && !reduced.matches;
      if (animate && !frame) frame = requestAnimationFrame(tick);
      if (!animate && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastFrame = 0;
      }
    }

    const values = () => ({days: Number(grazing.value), km: Number(distance.value)});
    function describe(selector, text) {
      $(selector).setAttribute('aria-valuetext', Lab.L(text));
    }
    function compare() {
      $('#run-comparison').hidden = !savedRun;
      $('#clear-run').hidden = !savedRun;
      show('#save-run', savedRun ? replaceSaved : saveFirst);
      show('#run-status', status || '');
      if (!savedRun) return;
      const current = values();
      show('#previous-feed', feedText(365 - savedRun.days));
      show('#previous-trip', driveText(savedRun.km));
      show('#current-feed', feedText(365 - current.days));
      show('#current-trip', driveText(current.km));
    }
    function renderModel(repaintLand) {
      const {days, km} = values();
      show('#grazing-value', daysText(days));
      describe('#grazing', daysText(days));
      show('#distance-value', distanceText(km));
      describe('#distance', distanceText(km));
      show('#feed-value', feedText(365 - days));
      show('#trip-value', driveText(km));
      compare();
      if (repaintLand && !terrainFrame) terrainFrame = requestAnimationFrame(paintTerrain);
    }
    function paintTerrain() {
      terrainFrame = 0;
      const {days, km} = values();
      points = scene.terrain(days, km);
      paint();
    }

    const charts = [[rainfall, 150, '#rain-bars'], [temperatures, 20, '#temp-bars']];
    charts.forEach(([data, max, selector]) => {
      const bars = data.map(value => {
        const bar = document.createElement('span');
        bar.style.setProperty('--level', 100 * value / max + '%');
        return bar;
      });
      $(selector).append(...bars);
    });
    function renderMonth() {
      const i = Number(month.value) - 1;
      charts.forEach(([, , selector]) => {
        [...$(selector).children].forEach((bar, index) => bar.classList.toggle('selected', index === i));
      });
      show('#month-reading', monthText(i));
      describe('#month', monthText(i));
    }
    function selectPlace(name) {
      place = name;
      $$('[data-place]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.place === name)));
      $('#cork-profile').hidden = name !== 'cork';
      $('#friesland-profile').hidden = name !== 'friesland';
      show('#atlas-selection', places[name]);
    }

    [grazing, distance].forEach(slider => slider.addEventListener('input', () => renderModel(true)));
    month.addEventListener('input', renderMonth);
    route.addEventListener('input', () => {
      playing = false;
      phase = reduced.matches ? stageStops[Number(route.value)] : Number(route.value) / 100;
      syncAnimation();
      paint();
      updateTransport();
    });
    $$('[data-place]').forEach(button => button.addEventListener('click', () => selectPlace(button.dataset.place)));
    $('#save-run').addEventListener('click', () => {
      savedRun = values();
      status = savedStatus;
      compare();
    });
    $('#clear-run').addEventListener('click', () => {
      savedRun = null;
      status = clearedStatus;
      compare();
      $('#save-run').focus();
    });
    motion.addEventListener('click', () => {
      if (reduced.matches) {
        phase = stageStops[(stage + 1) % stages.length];
        paint();
      } else {
        playing = !playing;
        if (playing && phase === 1) phase = 0;
        syncAnimation();
      }
      updateTransport();
    });
    replay.addEventListener('click', () => {
      phase = reduced.matches ? stageStops[0] : 0;
      playing = !reduced.matches;
      lastFrame = 0;
      paint();
      updateTransport();
      syncAnimation();
    });
    reduced.addEventListener('change', () => {
      playing = !reduced.matches;
      if (reduced.matches) phase = stageStops[stage];
      route.max = reduced.matches ? '4' : '100';
      paint();
      updateTransport();
      syncAnimation();
    });
    document.addEventListener('visibilitychange', syncAnimation);
    if (window.IntersectionObserver) new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    }).observe(stageCanvas);
    const resize = () => {
      scene.resize();
      paint();
    };
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stageCanvas);
    else window.addEventListener('resize', resize);

    route.max = reduced.matches ? '4' : '100';
    scene.resize();
    paintTerrain();
    syncAnimation();
    const staticText = $$('.dairy [data-zh], .lab-nav [data-zh], .lab-footer .pn [data-zh]')
      .map(element => pair(element.textContent, element.dataset.zh));
    const quiz = $('#quiz');
    Lab.quiz(quiz, quizBank, {count: quizBank.length, pool: quizBank});
    const question = $('.qtext', quiz);
    const quizNext = $('.qnext', quiz);
    question.tabIndex = -1;
    $('.feedback', quiz).id = 'quiz-feedback';
    $('.explain', quiz).id = 'quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target.closest('.qnext')) question.focus();
    });

    Lab.onLang(() => {
      updateTransport();
      updateStage();
      renderModel(false);
      renderMonth();
      selectPlace(place);
      document.title = Lab.L(title) + ' · ' + Lab.L(Lab.UI.home);
      $('meta[name="description"]').content = Lab.L(description);
      $('#supply-chain').setAttribute('aria-label', Lab.L(chainName));
      $('#irish-photo').alt = Lab.L(irishAlt);
      $('#dutch-photo').alt = Lab.L(dutchAlt);
      show('.lab-footer > p', textbook);
      const themeButton = $('.lab-theme');
      themeButton.title = Lab.L(Lab.UI.theme);
      themeButton.setAttribute('aria-label', themeButton.title);
      const voiceButton = $('.lab-voice');
      voiceButton.title = Lab.L(voiceLabel);
      voiceButton.setAttribute('aria-label', voiceButton.title);
      $('.lab-nav .home').setAttribute('aria-label', Lab.L(Lab.UI.home));
    });

    const both = text => pair(text, text);
    const dataLabels = ['8.7', '13.9', '0', '5', '10', '15', 'Martin Abegglen', 'Gouwenaar', 'CC BY-SA 2.0', 'CC BY-SA 4.0'];
    Lab.readAll(() => rows([
      ...staticText, title, textbook, chainName, irishAlt, dutchAlt, voiceLabel,
      ...dataLabels.map(both), ...Array.from({length: 12}, (_, i) => both(String(i + 1))),
      ...stages, ...Object.values(motionLabels), ...Object.values(places), saveFirst, replaceSaved, savedStatus, clearedStatus,
      ...monthNames.map((_, index) => monthText(index)),
      ...Array.from({length: 16}, (_, index) => {
        const n = 150 + index * 10;
        return [daysText(n), feedText(365 - n)];
      }).flat(),
      ...Array.from({length: 17}, (_, index) => {
        const n = 10 + index * 5;
        return [distanceText(n), driveText(n)];
      }).flat()
    ]));
    Lab.readAll(() => {
      // Collect the exact grouped captions and paragraphs, including the other map panel.
      const closed = $$('.dairy details:not([open])');
      const inactiveProfile = $('.local-profile[hidden]');
      closed.forEach(detail => { detail.open = true; });
      inactiveProfile.hidden = false;
      try {
        return Lab.blockTexts($('.dairy'));
      } finally {
        inactiveProfile.hidden = true;
        closed.forEach(detail => { detail.open = false; });
      }
    });

    if (Lab.collectAll) {
      const {q: counter, right, wrong, nextQ, done, again} = Lab.UI;
      const count = quizBank.length;
      const fill = (template, values) => {
        const format = text => text.replace(/\{([nst])\}/g, (_, key) => String(values[key]));
        return pair(format(template.en), format(template.zh));
      };
      Lab.registerPool(rows([
        right, nextQ, again,
        ...quizBank.flatMap(({q, options, answer, explain}, index) => [
          q, ...options, explain,
          pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh),
          fill(counter, {n: index + 1, t: count})
        ]),
        ...Array.from({length: count + 1}, (_, score) => fill(done, {s: score, t: count}))
      ]));
    }
  });
})();
