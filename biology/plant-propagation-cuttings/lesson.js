(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  // The draft is directly reachable while the hub still lists it as upcoming.
  // Use its existing catalog record to build the shared breadcrumb on this page.
  const subject = window.LAB_CATALOG?.find(entry => entry.id === document.body.dataset.subject);
  const topicId = document.body.dataset.topic;
  const upcoming = subject?.soon?.find(entry => entry.id === topicId);
  if (upcoming && !subject.topics.some(entry => entry.id === topicId)) subject.topics.push(upcoming);
  const lastDay = 21;
  const maxPairs = 6;
  const weeks = [0, 7, 14, 21];
  const comparisonDays = [4, 7, 9, 11, 14, 18];
  // Illustrative emergence days for six matched pairs. Days beyond 21
  // fall outside the observation window.
  const treatments = {
    dry: {
      label: words('Dry', '偏干'),
      days: [8, 13, 17, 23, 25, 27],
      note: words('A dry mix supplies less water. A cutting can lose water through its leaves before roots grow.', '偏干的基质供水较少。新根长出前，插穗的叶片仍会散失水分。')
    },
    moist: {
      label: words('Moist', '湿润'),
      days: comparisonDays,
      note: words('A moist, loose mix holds water and leaves air spaces. Roots need water and oxygen.', '湿润、疏松的基质既能保水，又留有空隙。新根需要水，也需要氧气。')
    },
    wet: {
      label: words('Waterlogged', '积水'),
      days: [7, 11, 15, 17, 25, 27],
      note: words('Water fills many air spaces in a waterlogged mix. Less oxygen can reach the buried stem and its new roots.', '基质积水时，许多空隙被水占满。埋在里面的茎和新根更难得到氧气。')
    }
  };
  const stages = [
    {
      from: 0,
      title: words('A stem without roots', '还没长根的茎段'),
      copy: words('The cutting already has a stem and leaves. The lower node sits just below the surface.', '插穗原本就有茎和叶。下部的节埋在基质表层下。')
    },
    {
      from: 4,
      title: words('The first roots emerge', '最早的新根冒出来了'),
      copy: words('Pale tips push out near the node. A root that grows from a stem or leaf is an adventitious root.', '浅色的根尖从茎节附近冒出来。从茎或叶长出的根叫作不定根。')
    },
    {
      from: 8,
      title: words('The roots start branching', '新根开始分枝'),
      copy: words('The first roots lengthen. Smaller side roots spread through the potting mix.', '最早长出的根逐渐伸长，细小的侧根也向基质中伸展。')
    },
    {
      from: 17,
      title: words('A new root system', '长出一套新根系'),
      copy: words('The new roots take up water and minerals. The shoot can keep making leaves as the cutting grows.', '新根从基质中吸收水和矿物质。随着插穗继续生长，茎上还能长出新叶。')
    }
  ];
  const originStages = [
    {
      name: words('Starting point', '起点'),
      cutting: words('Stem with leaves and a node', '带叶和节的茎段'),
      seed: words('Embryo inside the seed', '种子里的胚'),
      note: words('The cutting starts as part of a parent plant. The bean starts as a tiny plant inside a seed.', '插穗来自母株。菜豆种子里的幼小植物体叫作胚。')
    },
    {
      name: words('First roots', '伸出第一批根'),
      cutting: words('Root tips near the node', '茎节附近的根尖'),
      seed: words('First root through the seed coat', '穿出种皮的胚根'),
      note: words('Root tips emerge from the cutting’s stem. The bean’s first root breaks through its seed coat.', '插穗的根尖从茎上冒出。菜豆的胚根先穿出种皮。')
    },
    {
      name: words('Established', '继续生长'),
      cutting: words('New roots from the stem', '从茎上长出的新根'),
      seed: words('Seedling from the embryo', '由胚长成的幼苗'),
      note: words('The cutting grows roots from its stem. The seed’s embryo grows into a seedling.', '插穗从原有的茎上长出新根。种子里的胚长成幼苗。')
    }
  ];
  const photoNotes = {
    node: words('On this pothos stem, the long root joins the stem at a raised node.', '这是一段绿萝插穗。右侧长根的基部连在微微隆起的茎节上。'),
    root: words('Trace the slender root to its pale tip on the right. It is an adventitious root because it grew from the stem.', '顺着细根向右看，末端是浅色的根尖。这条根从茎上长出，属于不定根。')
  };
  const text = {
    day: words('Day {day}', '第 {day} 天'),
    count: words('{rooted} of {total} rooted', '已生根 {rooted} / {total} 根'),
    none: words('No cuttings planted', '还没有种下插穗'),
    empty: words('Plant a pair to start comparing.', '种下一对插穗，就能开始比较。'),
    equal: words('Both trays show the same rooting count on this day.', '这一天，两盘生根的插穗数相同。'),
    sameMoisture: words('Both trays use moist mix. In this model, matching conditions give the same rooting pattern.', '两盘都用湿润的基质。模型中的条件相同，生根过程也相同。'),
    higherA: words('More cuttings have rooted in Tray A by this day.', '到这一天为止，A 盘生根的插穗更多。'),
    full: words('Both trays are full. Move the timeline or change the moisture.', '两盘都种满了。可以滑动时间轴，或改变湿度。'),
    pause: words('Pause growth', '暂停生根动画'),
    play: words('Resume growth', '继续播放'),
    replay: words('Replay growth', '重看生根过程'),
    mature: words('Show day 21', '查看第 21 天'),
    start: words('Back to day 0', '回到第 0 天'),
    magnify: words('Magnify the node', '放大看茎节'),
    close: words('Close magnifier', '收起放大镜'),
    lens: words('The ring marks the node. Its leaves were removed before planting. Move to day 4 to see the first root appear nearby.', '环线标出了茎节。扦插前摘掉了这个节上的叶片。移到第 4 天，可以看到附近冒出第一条新根。'),
    pothosAlt: words('A pothos cutting with green leaves on the left and a long root from a node on the right.', '绿萝插穗的左侧有绿叶，右侧茎节伸出一条长根。'),
    coleusAlt: words('Pale green and dark burgundy coleus varieties growing side by side.', '浅绿色和深紫红色的两种彩叶草长在一起。'),
    textbook: words('PEP Grade 8 Biology, volume 2 · Unit 6, Reproduction in plants', '对应教材 · 人教版八年级下册 第六单元《植物的生殖》'),
    voice: words('Read-aloud voice', '朗读声音')
  };

  const quiz = [
    {
      q: words('A leaf stalk meets the stem at a slightly raised spot. What is that spot called?', '叶柄和茎相连的地方微微隆起。这个部位叫什么？'),
      options: [words('A node', '节'), words('A root tip', '根尖'), words('A seed coat', '种皮'), words('A side root', '侧根')],
      answer: 0,
      explain: words('A node is the point where a leaf or bud attaches to a stem.', '叶或芽在茎上着生的部位叫作节。')
    },
    {
      q: words('A pale root grows from the stem of a coleus cutting. How should you name it?', '一条浅色的新根从彩叶草插穗的茎上长出。这是什么根？'),
      options: [words('A leaf stalk', '叶柄'), words('A seed’s first root', '种子的胚根'), words('An adventitious root', '不定根'), words('A flower bud', '花芽')],
      answer: 2,
      explain: words('An adventitious root forms from a part such as a stem or a leaf. The pictured root began in the stem.', '不定根可以从茎或叶等部位长出。这里的新根就来自茎。')
    },
    {
      q: words('Which observation shows a cutting rooting?', '哪一种现象表明插穗正在生根？'),
      options: [words('A seed takes up water and swells.', '种子吸水膨胀。'), words('A root emerges from an existing leafy stem.', '一条根从已有叶片的茎段上冒出。'), words('A seed coat splits as the embryo grows.', '胚生长时，种皮裂开。'), words('The first leaves of a seedling unfold.', '幼苗长出最初的叶片。')],
      answer: 1,
      explain: words('A stem cutting starts as part of an existing plant. A germinating seed starts with an embryo inside it.', '插穗取自已经生长的植株。萌发的种子则从种子里的胚开始生长。')
    },
    {
      q: words('When a cutting becomes a new plant, where does its genetic information come from?', '一根插穗长成新植株后，它的遗传信息通常来自哪里？'),
      options: [words('A mixture from two parent plants', '混合了两株亲本的遗传信息'), words('A new set from the potting mix', '从基质获得了新的遗传信息'), words('A new set from each root', '每条根各提供一套新的遗传信息'), words('A copy from one parent plant', '来自一株母株，与母株相同')],
      answer: 3,
      explain: words('The cutting was part of one parent. Its cells divide and pass on that parent’s genetic information.', '插穗原本就是母株的一部分。它通过细胞分裂继续生长，遗传信息也随之传递。')
    },
    {
      q: words('Which setup best tests the effect of moisture on rooting?', '哪种做法最适合检验基质湿度对生根的影响？'),
      options: [words('Use different light and moisture in each tray.', '两盘的光照和湿度都不同。'), words('Compare dry coleus with moist mint.', '比较偏干的彩叶草和湿润的薄荷。'), words('Match the stems, light, and mix. Change only moisture.', '茎段、光照和基质都相同，只改变湿度。'), words('Count one tray on day 7 and the other on day 21.', '一盘在第 7 天数，另一盘在第 21 天数。')],
      answer: 2,
      explain: words('The moist comparison tray provides a baseline. Keeping the other conditions alike makes the moisture difference easier to interpret.', '湿润的对照盘提供比较基准。其他条件保持相同，才能更清楚地判断湿度的影响。')
    },
    {
      q: words('On day 14 in the model, 5 of 6 moist cuttings and 2 of 6 dry cuttings have rooted. What does this support?', '模型第 14 天，湿润盘有 5 根生根，偏干盘有 2 根生根。每盘种了 6 根。这组结果支持什么结论？'),
      options: [words('The model shows more rooted cuttings in moist mix on day 14.', '模型里，到第 14 天湿润盘生根的插穗更多。'), words('Cuttings in dry mix can never root.', '插穗在偏干的基质中永远不会生根。'), words('The real rooting rate is always five out of six.', '实际生根率总是六分之五。'), words('The cuttings with roots have a different parent.', '生根的插穗来自另一株母株。')],
      answer: 0,
      explain: words('The comparison uses the same day and equal numbers of cuttings. Its result describes the model under these conditions.', '这两盘在同一天观察，起始插穗数也相同。结论只适用于模型中的这组条件。')
    },
    {
      q: words('Cuttings from one coleus parent root on different days in two trays. What can explain this?', '来自同一株彩叶草的插穗，在两盘里的生根时间不同。可能的原因是什么？'),
      options: [words('Each cutting came from a different seed.', '每根插穗都来自不同的种子。'), words('The moisture can affect rooting even when the stems share the same genetic information.', '即使茎段的遗传信息相同，湿度也会影响生根。'), words('A dry tray gives the cutting a new set of genes.', '偏干的基质会给插穗一套新基因。'), words('Roots only form on plants with two parents.', '只有两个亲本的植物才会长根。')],
      answer: 1,
      explain: words('Clones can share genetic information and still grow differently. They respond to conditions such as the water and air in their potting mix.', '克隆植株的遗传信息可以相同，长势却可能不同。基质中的水分和空气都会影响它们的生长。')
    },
    {
      q: words('Why can a waterlogged potting mix slow rooting?', '为什么基质积水可能让生根变慢？'),
      options: [words('Water makes all roots grow into leaves.', '水会让所有根变成叶。'), words('The stem turns into a seed.', '茎会变成种子。'), words('The plant gains a second parent.', '植株会多出一个亲本。'), words('Water fills many air spaces, so less oxygen reaches the stem and new roots.', '水占据许多空隙，茎和新根得到的氧气就少了。')],
      answer: 3,
      explain: words('A rooting mix needs both water and air. New roots need oxygen to release energy for growth.', '生根基质既要有水，又要能透气。新根需要氧气来释放生长所需的能量。')
    }
  ];

  const format = (entry, values, lang = Lab.lang) =>
    entry[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const rootedCount = (days, pairs, day) => days.slice(0, pairs).filter(first => first <= day).length;
  const plainHtml = markup => {
    const template = document.createElement('template');
    template.innerHTML = markup;
    template.content.querySelectorAll('rt, rp').forEach(node => node.remove());
    return template.content.textContent.trim();
  };
  const bothLanguages = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);
  const withoutQuizIcon = value => value.replace(/^(?:✅|❌|🎉)\s*/u, '');

  // Read-aloud collection includes controls, folded text, and states that
  // only appear after moving a slider or choosing an exhibit label.
  const staticText = $$('header [data-zh], header [data-zh-html], main [data-zh], main [data-zh-html]')
    .map(node => words(node.textContent.trim(), node.dataset.zh ?? plainHtml(node.dataset.zhHtml)));
  const sectionLinks = $$('[data-nav]').map(node => words(node.dataset.nav, node.dataset.navZh));
  const credits = $$('.photo-credit').map(node => {
    const suffix = [...node.querySelectorAll('a')].map(link => link.textContent).join(' · ');
    return words(`Photo ${suffix}`, `摄影 ${suffix}`);
  });
  const counts = [];
  for (let total = 1; total <= maxPairs; total += 1) {
    for (let rooted = 0; rooted <= total; rooted += 1) {
      const values = { rooted, total };
      counts.push(words(format(text.count, values, 'en'), format(text.count, values, 'zh')));
    }
  }
  const numbers = Array.from({ length: maxPairs + 1 }, (_, number) => number);
  const axisAndLog = [...new Set([...numbers, ...weeks])].map(number => words(String(number), String(number)));
  const { q, right, wrong, nextQ, done, again } = Lab.UI;
  const quizStatus = [
    right, nextQ, again,
    ...quiz.map(item => words(
      wrong.en + item.options[item.answer].en,
      wrong.zh + item.options[item.answer].zh
    )),
    ...quiz.map((_, index) => words(
      format(q, { n: index + 1, t: quiz.length }, 'en'),
      format(q, { n: index + 1, t: quiz.length }, 'zh')
    )),
    ...Array.from({ length: quiz.length + 1 }, (_, score) => words(
      format(done, { s: score, t: quiz.length }, 'en'),
      format(done, { s: score, t: quiz.length }, 'zh')
    ))
  ];
  const dynamicText = [
    ...Object.values(text).filter(entry => entry !== text.day && entry !== text.count),
    ...stages.flatMap(stage => [stage.title, stage.copy]),
    ...originStages.flatMap(Object.values), ...Object.values(photoNotes), ...credits, ...counts, ...axisAndLog,
    ...Object.values(treatments).flatMap(treatment => [treatment.label, treatment.note]),
    ...Array.from({ length: lastDay + 1 }, (_, day) =>
      words(format(text.day, { day }, 'en'), format(text.day, { day }, 'zh')))
  ];
  Lab.readAll(() => [
    ...bothLanguages([...staticText, ...sectionLinks, ...dynamicText]),
    ...bothLanguages(quizStatus).map(([value, lang]) => [withoutQuizIcon(value), lang])
  ]);
  if (Lab.collectAll) {
    Lab.registerPool(() => bothLanguages(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
  }

  function setupRootWindow() {
    const scene = $('#rootScene');
    const slider = $('#rootDay');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const jumps = $$('[data-root-day]');
    const paths = $$('.root-thread path', scene).map(path => ({
      path, start: Number(path.dataset.start), span: Number(path.dataset.span)
    }));
    let day = reduced.matches ? 14 : 4.3;
    let playing = !reduced.matches;
    let magnified = false;
    let visible = false;
    let frame = 0;
    let previousTime = null;
    let lastLabelDay = -1;
    let lastStage = null;
    const rootLabel = $('#sceneRootLabel');
    const shoots = $('#rootNewLeaves');
    const clamp = value => Math.max(0, Math.min(1, value));

    function draw() {
      for (const { path, start, span } of paths) {
        const length = clamp((day - start) / span);
        path.style.strokeDashoffset = 1 - length;
        path.style.opacity = Math.min(1, 5 * length);
      }
      shoots.style.opacity = clamp((day - 9) / 9);
      rootLabel.hidden = day < 7;
      const labelDay = Math.floor(day);
      if (labelDay !== lastLabelDay) {
        lastLabelDay = labelDay;
        const value = format(text.day, { day: labelDay });
        slider.value = labelDay;
        slider.setAttribute('aria-valuetext', value);
        $('#rootDayText').textContent = value;
        jumps.forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.rootDay) === labelDay));
      }
      const stage = stages.findLast(item => day >= item.from);
      if (lastStage !== stage) {
        lastStage = stage;
        $('#stageTitle').textContent = L(stage.title);
        $('#stageCopy').textContent = L(stage.copy);
      }
    }

    function renderButtons() {
      const playback = playing ? text.pause : day >= lastDay ? text.replay : text.play;
      const still = day >= lastDay ? text.start : text.mature;
      $('#rootPlay').textContent = L(reduced.matches ? still : playback);
      const lensLabel = L(magnified ? text.close : text.magnify);
      $('#nodeTarget').setAttribute('aria-label', lensLabel);
      $('#nodeTarget').setAttribute('aria-expanded', magnified);
      $('#nodeTarget span').textContent = magnified ? '−' : '+';
      $('#lensToggle').textContent = lensLabel;
      $('#lensToggle').setAttribute('aria-expanded', magnified);
      $('#lensNote').textContent = L(text.lens);
      $('#lensNote').hidden = !magnified;
      $('#lensArt').setAttribute('visibility', magnified ? 'visible' : 'hidden');
    }

    function canPlay() {
      return playing && visible && !document.hidden;
    }

    function frameAt(now) {
      frame = 0;
      if (!canPlay()) return;
      if (previousTime !== null) day = Math.min(lastDay, day + Math.min(now - previousTime, 44) / 660);
      previousTime = now;
      draw();
      if (day >= lastDay) {
        playing = false;
        renderButtons();
      }
      schedule();
    }

    function schedule() {
      if (canPlay()) {
        if (!frame) frame = requestAnimationFrame(frameAt);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = null;
      }
    }

    function seek(value) {
      day = value;
      playing = false;
      schedule();
      draw();
      renderButtons();
    }

    slider.addEventListener('input', () => seek(Number(slider.value)));
    jumps.forEach(button => button.addEventListener('click', () => seek(Number(button.dataset.rootDay))));
    $('#rootPlay').addEventListener('click', () => {
      if (reduced.matches) {
        seek(day >= lastDay ? 0 : lastDay);
        return;
      }
      if (!playing && day >= lastDay) day = 0;
      playing = !playing;
      draw();
      renderButtons();
      schedule();
    });
    for (const control of [$('#nodeTarget'), $('#lensToggle')]) {
      control.addEventListener('click', () => {
        magnified = !magnified;
        renderButtons();
      });
    }
    reduced.addEventListener('change', event => {
      if (event.matches) {
        playing = false;
        schedule();
      }
      renderButtons();
    });
    document.addEventListener('visibilitychange', schedule);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        schedule();
      }, { threshold: .15 }).observe(scene);
    } else {
      visible = true;
      schedule();
    }
    Lab.onLang(() => {
      lastLabelDay = -1;
      lastStage = null;
      draw();
      renderButtons();
    });
  }

  function setupOrigins() {
    const slider = $('#originStep');
    const grid = $('#originGrid');
    const nameLabel = $('#originStepText');
    const cuttingLabel = $('#originCutting');
    const seedLabel = $('#originSeed');
    const noteLabel = $('#originNote');
    function render() {
      const { name, cutting, seed, note } = originStages[Number(slider.value)];
      grid.dataset.step = slider.value;
      nameLabel.textContent = L(name);
      slider.setAttribute('aria-valuetext', L(name));
      cuttingLabel.textContent = L(cutting);
      seedLabel.textContent = L(seed);
      noteLabel.textContent = L(note);
    }
    slider.addEventListener('input', render);
    Lab.onLang(render);
  }

  function setupBench() {
    let pairs = 4;
    let day = 14;
    let moisture = 'dry';
    const slider = $('#benchDay');
    const moistureButtons = $$('[data-moisture-choice]');
    const plantPair = $('#plantPair');
    const clearTrays = $('#clearTrays');
    const log = $('#benchLog');
    log.innerHTML = weeks.map(week => `<tr><th scope="row">${week}</th><td></td><td></td></tr>`).join('');
    const cellDrawing = `<svg class="tray-cell" viewBox="0 0 56 82" focusable="false">
      <path class="cell-mix" d="M4 34h48l-7 42a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z"/>
      <path class="cell-top" d="M5 35h46" stroke-width="2" stroke-linecap="round"/>
      <path d="M12 45h4m21 10h5M19 67h5m14 4h2" stroke="#fff2d3" stroke-opacity=".37" stroke-width="1.3" stroke-linecap="round"/>
      <g class="cell-shoot">
        <path d="M27 21v29" stroke="#bfd08d" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M27 25Q14 26 10 11q14-3 17 14Zm1 0q3-17 18-15-3 13-18 15Z" fill="#a7c371" stroke="#46624d" stroke-width="1.2"/>
        <path d="m14 14 12 10m3 0 13-11" stroke="#815471" stroke-width="2" stroke-linecap="round"/>
      </g>
      <path class="cell-root" d="M27 46q-9 0-9 9l-4 11m14-20q10 0 10 9t6 11M28 48q-4 10-1 16l3 11m8-20 7 4m-27-4-6 3m15 6-6 8" fill="none" stroke="#ffe8b2" stroke-width="1.7" stroke-linecap="round"/>
    </svg>`;
    const trays = ['A', 'B'].map(key => {
      const bed = $(`#trayPlants${key}`);
      bed.innerHTML = cellDrawing.repeat(maxPairs);
      return { cells: $$('.tray-cell', bed), count: $(`#trayCount${key}`), line: $(`#graph${key}`), dot: $(`#graphDot${key}`) };
    });

    function updateTray(tray, days) {
      tray.cells.forEach((cell, index) => {
        cell.classList.toggle('is-planted', index < pairs);
        cell.classList.toggle('is-rooted', index < pairs && days[index] <= day);
      });
      const rooted = rootedCount(days, pairs, day);
      const count = pairs ? format(text.count, { rooted, total: pairs }) : L(text.none);
      if (tray.count.textContent !== count) tray.count.textContent = count;
      const stops = days.slice(0, pairs).filter(first => first <= lastDay);
      tray.line.setAttribute('d', 'M0 150' + stops.map((first, i) => `H${20 * first}V${150 - 25 * (i + 1)}`).join('') + 'H420');
      tray.dot.style.left = `${day * 100 / lastDay}%`;
      tray.dot.style.top = `${100 - rooted * 100 / maxPairs}%`;
      return rooted;
    }

    function render() {
      const selected = treatments[moisture];
      const first = updateTray(trays[0], comparisonDays);
      const second = updateTray(trays[1], selected.days);
      const dayLabel = format(text.day, { day });
      slider.setAttribute('aria-valuetext', dayLabel);
      $('#benchDayText').textContent = dayLabel;
      $('#trayB').dataset.moisture = moisture;
      $('#trayConditionB').textContent = L(selected.label);
      $('#moistureNote').textContent = L(selected.note);
      const readout = $('#benchReadout');
      let summary = text.equal;
      if (!pairs) summary = text.empty;
      else if (moisture === 'moist') summary = text.sameMoisture;
      else if (first > second) summary = text.higherA;
      const message = L(summary);
      if (readout.textContent !== message) readout.textContent = message;
      const capacity = $('#benchCapacity');
      capacity.hidden = pairs < maxPairs;
      if (capacity.textContent !== L(text.full)) capacity.textContent = L(text.full);
      $('#graphGuide').setAttribute('d', `M${20 * day} 0V150`);
      plantPair.setAttribute('aria-disabled', pairs === maxPairs);
      clearTrays.setAttribute('aria-disabled', pairs === 0);
      moistureButtons.forEach(button => button.setAttribute('aria-pressed', button.dataset.moistureChoice === moisture));
      weeks.forEach((week, index) => {
        const cells = log.rows[index].cells;
        cells[1].textContent = pairs ? rootedCount(comparisonDays, pairs, week) : '—';
        cells[2].textContent = pairs ? rootedCount(selected.days, pairs, week) : '—';
      });
    }

    plantPair.addEventListener('click', () => {
      if (pairs < maxPairs) {
        pairs += 1;
        render();
      }
    });
    clearTrays.addEventListener('click', () => {
      if (!pairs) return;
      pairs = 0;
      day = 0;
      slider.value = day;
      render();
    });
    $('#loadExample').addEventListener('click', () => {
      pairs = maxPairs;
      day = 14;
      moisture = 'dry';
      slider.value = day;
      render();
      $('#trayResults').focus();
    });
    slider.addEventListener('input', () => {
      day = Number(slider.value);
      render();
    });
    moistureButtons.forEach(button => button.addEventListener('click', () => {
      moisture = button.dataset.moistureChoice;
      render();
    }));
    Lab.onLang(render);
  }

  function setupPhotos() {
    const controls = $$('[data-photo-feature]');
    let feature = 'node';
    function render() {
      $('#photoPlate').dataset.feature = feature;
      $('#photoNote').textContent = L(photoNotes[feature]);
      $('#pothosPhoto').alt = L(text.pothosAlt);
      $('#coleusPhoto').alt = L(text.coleusAlt);
      controls.forEach(control => control.setAttribute('aria-pressed', control.dataset.photoFeature === feature));
    }
    controls.forEach(control => control.addEventListener('click', () => {
      feature = control.dataset.photoFeature;
      render();
    }));
    Lab.onLang(render);
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'quizExplanation');
    $('.explain', host).id = 'quizExplanation';

    function updateStatusSpeech() {
      const message = withoutQuizIcon(feedback.textContent);
      feedback.dataset.readPara = JSON.stringify(message ? [message] : []);
      const result = $('.qtext > span[data-noread]', host);
      if (result) {
        result.removeAttribute('data-noread');
        result.dataset.readPara = JSON.stringify([withoutQuizIcon(result.textContent)]);
      }
    }
    host.addEventListener('click', event => {
      updateStatusSpeech();
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(updateStatusSpeech);
  }

  Lab.ready(() => {
    const footerUnit = $('.lab-footer > p');
    const voice = $('.lab-voice');
    Lab.onLang(lang => {
      if (footerUnit) footerUnit.textContent = L(text.textbook);
      if (voice) {
        voice.title = L(text.voice);
        voice.setAttribute('aria-label', L(text.voice));
      }
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === lang));
      $('#chrysanthemumStudy').href = `https://zlxb.zafu.edu.cn${lang === 'en' ? '/en' : ''}/article/doi/10.11833/j.issn.2095-0756.2013.01.021`;
    });
    setupRootWindow();
    setupOrigins();
    setupBench();
    setupPhotos();
    setupQuiz();
  });
})();
