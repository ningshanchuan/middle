(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const t = (en, zh) => ({ en, zh });
  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    template.content.querySelectorAll('rt, rp').forEach(node => node.remove());
    return template.content.textContent.trim().replace(/\s+/g, ' ');
  };
  const copyOf = node => t(plain(node.innerHTML), plain(node.dataset.zhHtml || node.dataset.zh));
  const staticCopy = $$(':is(header.bloom-hero, main) :is([data-zh],[data-zh-html])').map(copyOf);
  const claim = copyOf($('#claimText'));

  const words = {
    pause: t('Pause', '暂停'),
    play: t('Resume', '继续播放'),
    replay: t('Replay', '重放'),
    showOpen: t('Show flowers', '看花开'),
    showBuds: t('Show buds', '看花蕾'),
    bud: t('Flower in bud', '花蕾未开'),
    opening: t('Petals opening', '花瓣正在展开'),
    opened: t('Flower fully open', '花朵已开放'),
    noneOpen: t('All ten plants are still in bud.', '十株植物都还没开花。'),
    seed: t('Seeds mature in time', '种子来得及成熟'),
    noSeed: t('Soil dries before seeds mature', '种子成熟前土壤已干'),
    photo: t('Close-up of a yellow Brassica rapa flower with pollen on its stamens.', '芸薹黄花特写，雄蕊顶端带着花粉。'),
    film: t('Wisconsin Fast Plants life cycle time-lapse', '威斯康星快速生长植物的生命周期延时短片')
  };
  const sites = { wet: t('Wet Site', '湿地样点'), dry: t('Dry Site', '干地样点') };
  const seasons = {
    short: t('Short growing season', '短生长季'),
    medium: t('Medium growing season', '中等长度生长季'),
    long: t('Long growing season', '长生长季')
  };
  const recordLabels = [
    t('Before the drought, 1997 group', '干旱前，1997 年组'),
    t('After the drought, 2004 group', '干旱后，2004 年组'),
    t('Hybrids from parents of both years', '亲本来自两个年份的杂交组'),
    t('The 2004 group flowered earlier by', '2004 年组平均提前')
  ];
  // Franks et al. (2007), Table 1. Order is 1997 ancestors, 2004 descendants, hybrid cross.
  const means = {
    wet: { short: [53.4, 46.2, 50.4], medium: [58.2, 49.1, 53.3], long: [58.8, 50.1, 54.1] },
    dry: { short: [42.6, 41.0, 41.3], medium: [42.2, 41.4, 41.3], long: [42.8, 41.0, 42.1] }
  };

  function initBloom() {
    const slider = $('#bloomTime');
    const play = $('#bloomPlay');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const plates = [
      { kind: 'bench', max: 22, first: 16 },
      { kind: 'field', max: 64, first: 50.1 }
    ].map(({ kind, max, first }) => {
      const host = $(`#${kind}Specimen`);
      return { host, max, first, time: $(`#${kind}Day`), stage: $('.flower-stage', host), draw: BloomArt.mount($(`#${kind}Art`), kind, first) };
    });
    let progress = reduced.matches ? 1 : Number(slider.value) / 100;
    let playing = !reduced.matches;
    let inView = false;
    let frame = 0;
    let previous = 0;

    function paint() {
      const position = Math.round(progress * 100);
      if (slider.valueAsNumber !== position) slider.value = position;
      for (const { host, max, first, time, stage, draw } of plates) {
        const day = progress * max;
        host.style.setProperty('--progress', progress);
        const label = day.toFixed(1);
        if (time.textContent !== label) time.textContent = label;
        const status = L(day >= first ? words.opened : day > first * BloomArt.openingStart ? words.opening : words.bud);
        if (stage.textContent !== status) stage.textContent = status;
        draw(day);
      }
      const [bench, field] = plates.map(({ time, stage }) => ({
        day: time.textContent,
        stage: stage.textContent
      }));
      const description = Lab.lang === 'zh'
        ? `育种温室：播种后 ${bench.day} 天，${bench.stage}。野外种群：萌发后 ${field.day} 天，${field.stage}。`
        : `Breeding bench: ${bench.day} days after sowing, ${bench.stage}. Wild population: ${field.day} days after germination, ${field.stage}.`;
      if (slider.getAttribute('aria-valuetext') !== description) slider.setAttribute('aria-valuetext', description);
    }

    function labelPlay() {
      const label = reduced.matches
        ? (progress >= 1 ? words.showBuds : words.showOpen)
        : (playing ? words.pause : progress >= 1 ? words.replay : words.play);
      play.textContent = L(label);
    }

    function schedule() {
      if (playing && inView && !document.hidden && !frame) frame = requestAnimationFrame(tick);
    }

    function tick(now) {
      frame = 0;
      if (!playing || !inView || document.hidden) { previous = 0; return; }
      if (previous) progress = Math.min(1, progress + Math.min(now - previous, 40) / 5200);
      previous = now;
      paint();
      if (progress >= 1) {
        playing = false;
        previous = 0;
        labelPlay();
      }
      schedule();
    }

    slider.addEventListener('input', () => {
      playing = false;
      previous = 0;
      progress = Number(slider.value) / 100;
      paint();
      labelPlay();
    });
    play.addEventListener('click', () => {
      if (reduced.matches) {
        progress = progress >= 1 ? .60 : 1;
      } else {
        if (progress >= 1) progress = .60;
        playing = !playing;
      }
      previous = 0;
      paint();
      labelPlay();
      schedule();
    });
    reduced.addEventListener('change', event => {
      if (event.matches) {
        playing = false;
        progress = 1;
        paint();
      }
      previous = 0;
      labelPlay();
    });
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      previous = 0;
      schedule();
    }).observe($('.bloom-atlas'));
    document.addEventListener('visibilitychange', () => {
      previous = 0;
      schedule();
    });
    Lab.onLang(() => { paint(); labelPlay(); });
  }

  function initBench() {
    const dates = [20, 17, 22, 19, 14, 23, 16, 21, 18, 24];
    const first = dates.indexOf(Math.min(...dates));
    const slider = $('#benchTime');
    const status = $('#benchStatus');
    const value = $('#benchValue');
    const plants = dates.map((_, index) => {
      const pot = document.createElement('div');
      pot.className = 'bench-pot';
      pot.innerHTML = '<i class="pot-stem"></i><i class="pot-petals"></i>' + (index + 1);
      $('#benchPlants').append(pot);
      return pot;
    });

    function render() {
      const day = Number(slider.value);
      const count = dates.filter(date => date <= day).length;
      value.textContent = day;
      plants.forEach((pot, index) => {
        pot.classList.toggle('is-open', day >= dates[index]);
        pot.classList.toggle('is-chosen', index === first && day >= dates[first]);
      });
      status.textContent = `${count}/10`;
      const summary = count
        ? (Lab.lang === 'zh' ? `十株中有 ${count} 株开花。第 ${first + 1} 株最先开花。` : `${count} of ten in bloom. Plant ${first + 1} bloomed first.`)
        : L(words.noneOpen);
      slider.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `第 ${day} 天。${summary}` : `Day ${day}. ${summary}`);
    }

    slider.addEventListener('input', render);
    Lab.onLang(render);
  }

  function initRecords() {
    const card = $('.record-card');
    const hybrid = $('#showHybrid');
    const status = $('#recordStatus');
    const rows = ['before', 'after', 'hybrid'].map(key => ({
      row: $(`#${key}Row`), output: $(`#${key}Mean`)
    }));
    let speech = '';
    const unit = value => Lab.lang === 'zh' ? `${value.toFixed(1)} 天` : `${value.toFixed(1)} days`;

    function render() {
      const site = $('input[name="site"]:checked', card).value;
      const season = $('input[name="treatment"]:checked', card).value;
      const values = means[site][season];
      const gap = values[0] - values[1];
      rows.forEach(({ row, output }, index) => {
        output.textContent = unit(values[index]);
        row.style.setProperty('--mean', `${(values[index] / 60) * 100}%`);
      });
      rows[2].row.hidden = !hybrid.checked;
      $('#recordGap').textContent = unit(gap);
      const parts = [L(sites[site]), L(seasons[season])];
      for (const [index, value] of values.entries()) {
        if (index < 2 || hybrid.checked) parts.push(`${L(recordLabels[index])}${Lab.lang === 'zh' ? '，' : ', '}${unit(value)}`);
      }
      parts.push(`${L(recordLabels[3])} ${unit(gap)}`);
      const stop = Lab.lang === 'zh' ? '。' : '.';
      speech = parts.join(stop + (Lab.lang === 'zh' ? '' : ' ')) + stop;
      status.textContent = speech;
    }

    card.addEventListener('change', event => { if (event.target.matches('input')) render(); });
    // The numeric record is built on demand and uses the browser voice.
    $('#listenRecord').addEventListener('click', () => Lab.speak(speech));
    Lab.onLang(render);
  }

  function initSeason() {
    const slider = $('#seasonTime');
    const plot = $('#seasonPlot');
    const plants = [
      { root: $('.season-row.early'), result: $('#earlySeed'), ripe: 19 },
      { root: $('.season-row.late'), result: $('#lateSeed'), ripe: 28 }
    ];
    function render() {
      const day = Number(slider.value);
      plot.style.setProperty('--season', `${(day / 30) * 100}%`);
      $('#seasonValue').value = day;
      for (const { root, result, ripe } of plants) {
        const ready = day >= ripe;
        root.classList.toggle('has-seed', ready);
        result.textContent = L(ready ? words.seed : words.noSeed);
      }
      const summary = plants.map(({ result }) => result.textContent).join(' / ');
      slider.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `第 ${day} 天。早开花、晚开花：${summary}` : `Day ${day}. Earlier, then later bloomer: ${summary}`);
    }
    slider.addEventListener('input', render);
    Lab.onLang(render);
  }

  function initMedia() {
    const play = $('#playFilm');
    const close = $('#closeFilm');
    let frame;
    Lab.onLang(() => {
      $('#brassicaPhoto').alt = L(words.photo);
      if (frame) frame.title = L(words.film);
    });
    play.addEventListener('click', () => {
      frame = document.createElement('iframe');
      frame.id = 'bloomFilmPlayer';
      frame.title = L(words.film);
      frame.src = `https://www.youtube-nocookie.com/embed/P_PFiuVsSDw?autoplay=1&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      play.hidden = true;
      close.hidden = false;
      $('#filmView').append(frame);
      frame.focus();
    });
    close.addEventListener('click', () => {
      frame.remove();
      frame = null;
      close.hidden = true;
      play.hidden = false;
      play.focus();
    });
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(t('When did researchers in the drought study start counting days?', '干旱研究的开花计时从什么时候开始？'), [
      t('When seed leaves first emerge', '子叶刚露出时'),
      t('When the seeds are collected', '采集种子时'),
      t('When the first fruit ripens', '第一个果实成熟时')
    ], 0, t('Researchers counted the days from the appearance of the seed leaves until the first flower was fully open.', '从子叶刚露出，到第一朵花完全开放。')),
    question(t('Which plants became parents under the breeder’s flowering rule?', '按育种者的开花筛选规则，哪些植株成为亲本？'), [
      t('The tallest 10%', '最高的 10%'),
      t('The earliest-flowering 10%', '最早开花的 10%'),
      t('The last 10% to flower', '最后开花的 10%')
    ], 1, t('Williams and Hill crossed plants from the earliest-flowering tenth to start the next generation.', '威廉斯和希尔让最早开花的十分之一植株相互授粉，繁殖下一代。')),
    question(t('How can an early flower help during a short growing season?', '生长季较短时，早开花可能带来什么好处？'), [
      t('It makes rain arrive earlier.', '让雨下得更早。'),
      t('It guarantees that every seed survives.', '确保每粒种子都能存活。'),
      t('It leaves more time for seeds to mature.', '给种子留出更多成熟时间。')
    ], 2, t('Soil may dry before late bloomers mature their seeds. Earlier bloomers can have more time.', '晚开花的植株可能还没等到种子成熟，土壤就干了。早开花的植株有更多时间。')),
    question(t('Which greenhouse comparison best tests for a change across generations?', '哪种温室比较最适合检验种群是否发生了代际变化？'), [
      t('The two years, same site and same watering', '同一地点的两个年份，供水相同'),
      t('The two years, different sites and different watering', '不同地点的两个年份，供水不同'),
      t('Only the earliest plant from 2004', '只看 2004 年种子长出的植株中最早开花的一株')
    ], 0, t('Match site and watering to compare the groups. Raising a greenhouse generation also reduces effects of the parents’ environment.', '匹配采集地点和供水条件，再比较两组。在温室先繁殖一代，还能减小亲本环境的影响。')),
    question(t('At the Wet Site under short watering, the means were 53.4 and 46.2 days. What does that show?', '湿地样点的短生长季试验中，两组平均值分别为 53.4 天和 46.2 天。这说明什么？'), [
      t('Every 2004 plant opened at exactly 46.2 days.', '2004 年组每株都在第 46.2 天开花。'),
      t('The 2004 group opened 7.2 days earlier on average.', '2004 年组平均早开花 7.2 天。'),
      t('The drought lasted 7.2 days.', '干旱持续了 7.2 天。')
    ], 1, t('Subtract 46.2 from 53.4. The 7.2-day gap compares averages. Individual plants varied.', '53.4 减 46.2 等于 7.2。这是组平均值之差，单株的开花时间各有不同。')),
    question(t('Which pair identifies a selection agent and a measured trait?', '哪一项分别指出了选择因素和测量的性状？'), [
      t('Selection agent: first flower. Measured trait: drought.', '选择因素是初花。测量的性状是干旱。'),
      t('Selection agent: greenhouse ruler. Measured trait: collection year.', '选择因素是温室里的尺子。测量的性状是采种年份。'),
      t('Selection agent: drought-shortened season. Measured trait: time to first flower.', '选择因素是干旱缩短的生长季。测量的性状是初花所需的时间。')
    ], 2, t('The shorter season affects reproductive opportunities. Time to first flower is the trait researchers recorded.', '生长季缩短会影响植株繁殖的机会。研究者记录的是开出第一朵花所需的时间。')),
    question(t('Why keep the breeding report and the drought study’s numbers separate?', '为什么要分别解读育种报告和干旱研究的数据？'), [
      t('The plants belonged to different populations, and the clocks started at different events.', '植物来自不同种群，计时起点也不同。'),
      t('Both studies reported the exact same flowering dates.', '两项研究报告的开花时间完全相同。'),
      t('Flowering time can only be counted in weeks.', '开花时间只能按周计数。')
    ], 0, t('The breeding report measured from sowing. The drought study measured from germination in different populations.', '育种报告从播种算起。干旱研究从萌发算起，研究对象也来自不同的种群。')),
    question(t('What did the long-season hybrid groups add to the evidence?', '长生长季试验中的杂交组提供了什么证据？'), [
      t('Every hybrid flowered first.', '每株杂交植株都最先开花。'),
      t('Hybrid averages fell between the two parent groups, supporting an inherited difference.', '杂交组平均开花时间介于两亲本组之间，支持差异可以遗传。'),
      t('Every group had the same average.', '各组的平均开花时间相同。')
    ], 1, t('At both sites, the hybrid averages were between the 1997 and 2004 averages under long-season watering.', '两处样点的长生长季试验中，杂交组平均值都介于 1997 年组和 2004 年组之间。'))
  ];

  const clips = copy => copy.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  Lab.readAll(() => clips([...staticCopy, ...Object.values(words), ...Object.values(seasons), ...recordLabels]));
  if (Lab.collectAll) {
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.registerPool(clips([
      right, nextQ, again,
      ...quiz.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
        t(wrong.en + options[answer].en, wrong.zh + options[answer].zh)])
    ]));
  }

  function initQuiz() {
    const host = $('#flowerQuiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const next = $('.qnext', host);
    const feedback = $('.feedback', host);
    question.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    host.addEventListener('click', event => {
      if (event.target === next) question.focus();
      if (event.target.matches('.opt') && next.offsetParent) next.focus();
    });
  }

  function labelNavigation() {
    const labels = [
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject],
      ['.lab-nav .lab-theme', Lab.UI.theme],
      ['.lab-nav .lab-voice', t('Read-aloud voice', '朗读声音')]
    ];
    for (const [selector, label] of labels) {
      const link = $(selector);
      if (link && label) {
        link.title = L(label);
        link.setAttribute('aria-label', L(label));
      }
    }
  }

  Lab.ready(() => {
    initBloom();
    initBench();
    initRecords();
    initSeason();
    initMedia();
    $('#listenClaim').addEventListener('click', () => Lab.speak(L(claim)));
    initQuiz();
    Lab.onLang(labelNavigation);
  });
})();
