(() => {
  // Include this preview in its own breadcrumb while the hub still marks it as upcoming.
  const subject = window.LAB_CATALOG?.find(entry => entry.id === 'biology');
  const preview = subject?.all?.find(topic => topic.id === document.body.dataset.topic);
  if (preview && !subject.topics.includes(preview)) subject.topics.push(preview);

  const pair = (en, zh) => ({ en, zh });
  const milestones = [
    {
      time: pair('Day 0', '第 0 天'), pregnancy: pair('About 2 weeks', '孕约 2 周'),
      name: pair('Zygote', '受精卵'), tab: pair('One cell', '一个细胞'), mm: 0.1,
      size: pair('About 0.1 mm', '约 0.1 毫米'),
      detail: pair('A sperm and egg join to form one cell called a zygote.', '精子与卵细胞结合，形成一个细胞，叫作受精卵。'),
      note: pair('The two bright circles hold DNA from the egg and sperm. Both are inside one cell.', '两个亮色圆形分别装着卵细胞和精子的 DNA。它们都在同一个细胞里。')
    },
    {
      time: pair('About day 2', '约第 2 天'), pregnancy: pair('Just over 2 weeks', '孕 2 周多'),
      name: pair('Early cell divisions', '早期细胞分裂'), tab: pair('Cell division', '细胞分裂'), mm: 0.1,
      size: pair('About 0.1 mm', '约 0.1 毫米'),
      detail: pair('As the cell divides, four smaller cells fit inside the same outer coat.', '受精卵分裂后，同一层外膜里容纳了四个更小的细胞。'),
      note: pair('More cells fit inside almost the same diameter.', '细胞变多了，细胞团的直径却几乎没变。')
    },
    {
      time: pair('About days 6–7', '约第 6～7 天'), pregnancy: pair('About 3 weeks', '孕约 3 周'),
      name: pair('Implantation begins', '开始着床'), tab: pair('Implantation', '着床'), mm: 0.15,
      size: pair('About 0.15 mm', '约 0.15 毫米'),
      detail: pair('The cell cluster now has a fluid-filled space. It is called a blastocyst.', '细胞团里形成了充满液体的空腔。这时的细胞团叫胚泡，也叫囊胚。'),
      note: pair('Implantation begins when the blastocyst attaches to the lining of the uterus.', '胚泡开始附着在子宫内膜上，这就是着床的开始。')
    },
    {
      time: pair('About 4 weeks', '受精后约 4 周'), pregnancy: pair('About 6 weeks', '孕约 6 周'),
      name: pair('Embryo', '胚胎'), tab: pair('Embryo', '胚胎'), mm: 4,
      size: pair('About 4 mm', '约 4 毫米'),
      detail: pair('The early brain and spinal cord are forming. Small bumps mark where the limbs begin to develop.', '脑和脊髓正在形成。将来长出四肢的位置，已经出现了小小的突起。'),
      note: pair('At 4 mm long, this embryo is already 40 times as long as the zygote is wide.', '胚胎长约 4 毫米。这个长度约是受精卵直径的 40 倍。')
    },
    {
      time: pair('About 8 weeks', '受精后约 8 周'), pregnancy: pair('About 10 weeks', '孕约 10 周'),
      name: pair('Early fetus', '早期胎儿'), tab: pair('Early fetus', '早期胎儿'), mm: 30,
      size: pair('About 3 cm', '约 3 厘米'),
      detail: pair('By the start of the fetal period, the main organs have begun to form. They keep developing.', '进入胎儿期时，主要器官已有了基本结构，接下来还会继续发育。'),
      note: pair('The length from the top of the head to the bottom is called crown–rump length.', '这里量的是从头顶到臀部的长度，叫作头臀长。')
    },
    {
      time: pair('About 30 weeks', '受精后约 30 周'), pregnancy: pair('About 32 weeks', '孕约 32 周'),
      name: pair('Growing fetus', '成长中的胎儿'), tab: pair('Later fetus', '胎儿期后段'), mm: 420,
      size: pair('About 42 cm', '约 42 厘米'),
      detail: pair('The fetus gains weight. Its brain and lungs keep developing.', '胎儿的体重继续增加，脑和肺也在继续发育。'),
      note: pair('This estimate includes the legs, from the top of the head to the heel.', '这里估算的是头顶到脚跟的长度，包括腿的长度。')
    },
    {
      time: pair('About 38 weeks', '受精后约 38 周'), pregnancy: pair('About 40 weeks', '孕约 40 周'),
      name: pair('Near birth', '临近出生'), tab: pair('Near birth', '临近出生'), mm: 500,
      size: pair('About 50 cm', '约 50 厘米'),
      detail: pair('A fetus near birth is roughly 50 cm long from head to heel.', '临近出生时，胎儿从头顶到脚跟长约 50 厘米。'),
      note: pair('That is 500 mm. Divide by 0.1 mm to get 5,000 times the zygote’s diameter.', '50 厘米等于 500 毫米。用 500 除以 0.1，得到受精卵直径的约 5000 倍。')
    }
  ];

  const journey = [
    { x: 62, y: 52, title: pair('Day 0 · Fertilization', '第 0 天 · 受精'), note: pair('A sperm and egg usually meet in a uterine tube. They form one cell, called a zygote.', '精子和卵细胞通常在输卵管里相遇，结合成一个受精卵。') },
    { x: 117, y: 60, title: pair('Around day 2 · Division', '约第 2 天 · 分裂'), note: pair('Small beating hairs called cilia help move the dividing cells along the tube.', '输卵管内的纤毛细小如毛，不断摆动，帮助分裂中的细胞团向前移动。') },
    { x: 183, y: 107, title: pair('Around days 3–4 · Arrival', '约第 3～4 天 · 到达子宫'), note: pair('The cluster enters the uterus. Over the next days it forms a fluid-filled blastocyst.', '细胞团进入子宫。接下来几天，细胞团内形成了液体空腔，成为胚泡。') },
    { x: 244, y: 153, title: pair('Around days 6–7 · Implantation', '约第 6～7 天 · 着床'), note: pair('The blastocyst begins to attach to the uterine lining. This is the start of implantation.', '胚泡开始附着在子宫内膜上。着床就从这时开始。') }
  ];

  const substances = {
    oxygen: {
      direction: pair('Maternal blood to fetal blood', '从母体血液到胎儿血液'),
      note: pair('Oxygen enters fetal vessels inside a villus. The umbilical vein carries that blood toward the fetus.', '氧气进入绒毛内的胎儿血管，再随血液经脐静脉流向胎儿。')
    },
    glucose: {
      direction: pair('Maternal blood to fetal blood', '从母体血液到胎儿血液'),
      note: pair('Glucose is a sugar that cells use for energy. Transport proteins help it move across the villus surface.', '葡萄糖是一种糖，细胞可以用它获取能量。转运蛋白帮助它穿过绒毛表面。')
    },
    carbon: {
      direction: pair('Fetal blood to maternal blood', '从胎儿血液到母体血液'),
      note: pair('Fetal cells release carbon dioxide. It travels back through the cord arteries and crosses into maternal blood.', '胎儿细胞产生的二氧化碳随血液经脐动脉回到胎盘，再进入母体血液。')
    }
  };
  const scanNotes = {
    plain: pair('This is a scan at about 20 pregnancy weeks. Look for the bright curve of the skull at left.', '这是孕约 20 周的超声图像。留意左侧颅骨的亮色弧线。'),
    head: pair('The dashed marks pick out two bright arcs along the skull.', '两段虚线标出了颅骨上的两道亮色弧线。'),
    spine: pair('Follow the bright spots toward the lower right. They trace the bones along the spine.', '沿着一串亮点看向右下方。亮点勾勒出了脊柱上骨骼的轮廓。')
  };
  const strings = {
    play: pair('Play', '播放'), pause: pair('Pause', '暂停'), replay: pair('Replay', '重播'),
    maternal: pair('In maternal blood', '在母体血液中'), crossing: pair('Crossing the villus', '正在穿过绒毛表面'),
    fetal: pair('In fetal blood', '在胎儿血液中'),
    curriculum: pair('PEP Grade 7 · Human reproduction and development', '人教版七年级下册 · 人的生殖和发育'),
    voice: pair('Read-aloud voice', '朗读声音')
  };

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(pair('Which events are in order from earliest to latest?', '以下哪个顺序是正确的？'), [
      pair('Fertilization → implantation → fetal period', '受精 → 着床 → 胎儿期'),
      pair('Implantation → fertilization → fetal period', '着床 → 受精 → 胎儿期'),
      pair('Fetal period → fertilization → implantation', '胎儿期 → 受精 → 着床')
    ], 0, pair('A zygote forms at fertilization. After several days of division, the blastocyst begins to implant. The fetal period starts weeks later.', '受精时形成受精卵。经过几天的分裂，形成的胚泡开始着床。再过几周才进入胎儿期。')),
    question(pair('Where does implantation usually begin?', '着床通常发生在哪里？'), [
      pair('In the lining of the uterus', '子宫内膜'), pair('In the uterine tube', '输卵管'), pair('In the ovary', '卵巢')
    ], 0, pair('Fertilization usually happens in a uterine tube. The dividing cells travel to the uterus. There, the blastocyst attaches to its lining.', '受精通常发生在输卵管。分裂中的细胞团移动到子宫，形成胚泡后附着在子宫内膜上。')),
    question(pair('A 4 mm embryo is how many times as long as a 0.1 mm zygote is wide?', '4 毫米长的胚胎，其长度是直径 0.1 毫米的受精卵的多少倍？'), [
      pair('4 times', '4 倍'), pair('40 times', '40 倍'), pair('400 times', '400 倍')
    ], 1, pair('Both measurements use millimeters. Divide 4 by 0.1 to get 40.', '两个长度都用毫米表示。用 4 除以 0.1，得到 40。')),
    question(pair('What changes around eight weeks after fertilization?', '受精后约 8 周，发育进入哪个阶段？'), [
      pair('The first cell division begins.', '开始第一次细胞分裂。'),
      pair('The blastocyst begins to attach.', '胚泡开始附着。'),
      pair('The fetal period begins.', '进入胎儿期。')
    ], 2, pair('The main organs have started to form by the end of the embryonic period. They keep growing and developing during the fetal period.', '胚胎期结束时，主要器官已有了基本结构。进入胎儿期后，它们继续生长发育。')),
    question(pair('How does oxygen reach fetal blood at the placenta?', '在胎盘里，氧气怎样进入胎儿的血液？'), [
      pair('Oxygen crosses the surface of a villus.', '氧气穿过胎盘绒毛表面。'),
      pair('Maternal blood flows down the umbilical cord.', '母体血液沿脐带流向胎儿。'),
      pair('The fetus breathes air into its lungs.', '胎儿用肺吸入空气。')
    ], 0, pair('Oxygen crosses from maternal blood around a villus into fetal blood inside it. The blood supplies normally stay separate.', '氧气从绒毛外的母体血液进入绒毛内的胎儿血液。两股血液通常各走各的路线。')),
    question(pair('Which vessel carries blood from the placenta toward the fetus?', '哪条血管把血液从胎盘送向胎儿？'), [
      pair('An umbilical artery', '脐动脉'), pair('The umbilical vein', '脐静脉'), pair('A maternal vein', '母体的静脉')
    ], 1, pair('The umbilical vein carries fetal blood from the placenta to the fetus. The umbilical arteries take it back.', '脐静脉把胎儿的血液从胎盘送回胎儿体内。脐动脉则把血液从胎儿送向胎盘。')),
    question(pair('A scan says 20 pregnancy weeks. About how long has it been since fertilization?', '超声图像上标注孕 20 周。这时距离受精大约过了多久？'), [
      pair('18 weeks', '18 周'), pair('20 weeks', '20 周'), pair('22 weeks', '22 周')
    ], 0, pair('Pregnancy weeks usually count from the start of the last menstrual period. That is about two weeks before fertilization.', '孕周通常从末次月经的第一天算起。这比受精大约早两周。')),
    question(pair('Trace carbon dioxide made by fetal cells. Where does it go at the placenta?', '追踪胎儿细胞产生的二氧化碳。它到达胎盘后会去哪里？'), [
      pair('It goes from maternal blood into fetal blood.', '从母体血液进入胎儿血液。'),
      pair('It goes from fetal blood into maternal blood.', '从胎儿血液进入母体血液。'),
      pair('It stays in the umbilical cord.', '留在脐带里。')
    ], 1, pair('Blood in the umbilical arteries brings carbon dioxide to the placenta. It crosses the villus surface into maternal blood.', '脐动脉里的血液把二氧化碳带到胎盘。二氧化碳穿过绒毛表面，进入母体血液。'))
  ];

  Lab.ready(() => {
    const { $, $$ } = Lab;
    const byId = id => document.getElementById(id);
    const set = (id, copy) => { byId(id).textContent = Lab.L(copy); };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const autoplay = !reduced.matches && !Lab.collectAll;

    function watchViewport(art, sync) {
      const observer = new IntersectionObserver(([entry]) => sync(entry.isIntersecting), {
        rootMargin: '-58px 0px 0px', threshold: .15
      });
      observer.observe(art);
    }

    function sequence(range, playButton, art, render, delay) {
      let index = 0;
      let playing = autoplay;
      let visible = false;
      let timer;
      const last = Number(range.max);

      const refresh = () => {
        range.value = index;
        playButton.textContent = Lab.L(playing ? strings.pause : index === last ? strings.replay : strings.play);
        render(index);
      };
      function sync() {
        clearTimeout(timer);
        const running = playing && visible && !document.hidden;
        art.dataset.playing = String(running);
        if (!running) return;
        timer = setTimeout(() => {
          index++;
          playing = index < last;
          refresh();
          sync();
        }, delay);
      }
      function seek(next) {
        playing = false;
        index = next;
        refresh();
        sync();
      }

      range.addEventListener('input', () => seek(Number(range.value)));
      range.addEventListener('focus', () => { if (playing) seek(index); });
      playButton.addEventListener('click', () => {
        playing = !playing;
        if (playing && index === last) index = 0;
        refresh();
        sync();
      });
      watchViewport(art, inView => { visible = inView; sync(); });
      document.addEventListener('visibilitychange', sync);
      reduced.addEventListener('change', () => { if (reduced.matches) seek(index); });
      return { seek, refresh };
    }

    const clockButtons = $$('[data-clock]');
    const specimens = $$('[data-specimen]');
    const stageRange = byId('pn-time');
    let pregnancyClock = false;
    const dateFor = item => pregnancyClock ? item.pregnancy : item.time;
    const milestoneButtons = milestones.map((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pn-action pline';
      const date = document.createElement('span');
      date.className = 'pn-step-date';
      const label = document.createElement('span');
      button.append(date, label);
      button.addEventListener('click', () => timeline.seek(index));
      byId('pn-milestones').append(button);
      return { button, date, label };
    });

    const timeline = sequence(stageRange, byId('pn-play'), $('.pn-lens'), index => {
      const current = milestones[index];
      set('pn-date', dateFor(current));
      set('pn-stage-title', current.name);
      set('pn-stage-detail', current.detail);
      set('pn-stage-size-note', current.note);
      set('pn-size', current.size);
      const scalePosition = Math.log10(current.mm / 0.1) / 4;
      byId('pn-size-marker').style.left = `${scalePosition * 100}%`;
      stageRange.setAttribute('aria-valuetext', [dateFor(current), current.name, current.size].map(Lab.L).join(' · '));
      specimens.forEach((specimen, stage) => specimen.classList.toggle('is-current', stage === index));
      milestones.forEach((item, stage) => {
        const { button, date, label } = milestoneButtons[stage];
        button.setAttribute('aria-pressed', String(stage === index));
        const day = Lab.L(dateFor(item));
        const tab = Lab.L(item.tab);
        if (date.dataset.copy !== day) { date.textContent = day; date.dataset.copy = day; }
        if (label.dataset.copy !== tab) { label.textContent = tab; label.dataset.copy = tab; }
      });
    }, 2700);

    clockButtons.forEach(button => button.addEventListener('click', () => {
      pregnancyClock = button.dataset.clock === 'pregnancy';
      clockButtons.forEach(clock => clock.setAttribute('aria-pressed', String(clock === button)));
      timeline.refresh();
    }));

    const routeRange = byId('pn-route');
    const traveler = byId('pn-traveler');
    const firstWeek = sequence(routeRange, byId('pn-route-play'), $('.pn-map-art'), index => {
      const step = journey[index];
      traveler.style.transform = `translate(${step.x}px, ${step.y}px)`;
      traveler.dataset.step = String(index);
      set('pn-route-title', step.title);
      set('pn-route-note', step.note);
      routeRange.setAttribute('aria-valuetext', Lab.L(step.title));
    }, 2400);

    const flowRange = byId('pn-flow-progress');
    const flowPhase = byId('pn-flow-phase');
    const flowPercent = byId('pn-flow-percent');
    const flowArt = byId('pn-flow-art');
    const flowButtons = $$('[data-flow-button]');
    const circle = byId('pn-dot-a');
    const diamond = byId('pn-dot-c');
    const routes = ['in', 'out'].map(direction => {
      const segments = ['a', 'b', 'c'].map(part => {
        const path = byId(`pn-${direction}-${part}`);
        return { path, length: path.getTotalLength() };
      });
      const [first, crossing, last] = segments;
      const start = first.length;
      const end = start + crossing.length;
      return { segments, start, end, total: end + last.length };
    });
    let substance = 'oxygen';
    let flowPosition = (routes[0].start + routes[0].end) / (2 * routes[0].total);
    let playingFlow = autoplay;
    let flowVisible = false;
    let frame = 0;
    let priorTime = 0;

    function drawFlow() {
      const outward = substance === 'carbon';
      const { segments, start, end, total } = routes[Number(outward)];
      const phases = [
        outward ? strings.fetal : strings.maternal, strings.crossing, outward ? strings.maternal : strings.fetal
      ];
      const distance = flowPosition * total;
      const index = distance < start ? 0 : distance < end ? 1 : 2;
      const { path } = segments[index];
      const { x, y } = path.getPointAtLength(distance - [0, start, end][index]);
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      diamond.setAttribute('transform', `translate(${x} ${y}) rotate(45)`);
      const phase = Lab.L(phases[index]);
      if (flowPhase.dataset.copy !== phase) {
        flowPhase.dataset.copy = phase;
        flowPhase.textContent = phase;
      }
      const progress = String(Math.round(flowPosition * 100));
      const percent = `${progress}%`;
      if (flowRange.value !== progress) flowRange.value = progress;
      if (flowPercent.textContent !== percent) flowPercent.textContent = percent;
      const valueText = `${percent} · ${phase}`;
      if (flowRange.getAttribute('aria-valuetext') !== valueText) flowRange.setAttribute('aria-valuetext', valueText);
    }
    function tick(time) {
      if (priorTime) flowPosition = (flowPosition + Math.min(time - priorTime, 50) / 6500) % 1;
      priorTime = time;
      drawFlow();
      frame = requestAnimationFrame(tick);
    }
    function syncFlowMotion() {
      cancelAnimationFrame(frame);
      priorTime = 0;
      if (playingFlow && flowVisible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function showFlow() {
      const { direction, note } = substances[substance];
      flowArt.dataset.flow = substance;
      flowButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.flowButton === substance)));
      set('pn-flow-direction', direction);
      set('pn-flow-note', note);
      set('pn-flow-play', playingFlow ? strings.pause : strings.play);
      drawFlow();
    }
    function stopFlow() {
      playingFlow = false;
      set('pn-flow-play', strings.play);
      drawFlow();
      syncFlowMotion();
    }

    flowButtons.forEach(button => button.addEventListener('click', () => {
      substance = button.dataset.flowButton;
      const { start, end, total } = routes[Number(substance === 'carbon')];
      flowPosition = playingFlow ? 0 : (start + end) / (2 * total);
      showFlow();
    }));
    flowRange.addEventListener('focus', () => { if (playingFlow) stopFlow(); });
    flowRange.addEventListener('input', () => {
      flowPosition = Number(flowRange.value) / 100;
      stopFlow();
    });
    byId('pn-flow-play').addEventListener('click', () => {
      playingFlow = !playingFlow;
      if (playingFlow && flowPosition === 1) flowPosition = 0;
      showFlow();
      syncFlowMotion();
    });
    watchViewport(flowArt, inView => { flowVisible = inView; syncFlowMotion(); });
    document.addEventListener('visibilitychange', syncFlowMotion);
    reduced.addEventListener('change', () => { if (reduced.matches) stopFlow(); });

    const scanButtons = $$('[data-scan-button]');
    let scan = 'plain';
    function showScan() {
      byId('pn-scan-art').dataset.scan = scan;
      scanButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.scanButton === scan)));
      set('pn-scan-note', scanNotes[scan]);
    }
    scanButtons.forEach(button => button.addEventListener('click', () => {
      scan = button.dataset.scanButton;
      showScan();
    }));

    const quizHost = byId('pn-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionView = $('.qtext', quizHost);
    const feedback = $('.feedback', quizHost);
    const next = $('.qnext', quizHost);
    $('.explain', quizHost).id = 'pn-quiz-explanation';
    questionView.tabIndex = -1;
    next.classList.add('pline');
    next.setAttribute('aria-describedby', 'pn-quiz-explanation');
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) questionView.focus();
    });

    const translatedAria = $$('[data-aria-zh], [data-alt-zh]').map(el => {
      const attr = el.hasAttribute('data-alt-zh') ? 'alt' : 'aria-label';
      return { el, attr, copy: pair(el.getAttribute(attr), el.dataset.altZh || el.dataset.ariaZh) };
    });

    const pairsToRows = pairs => pairs.flatMap(copy => [[copy.en, 'en'], [copy.zh, 'zh']]);
    const stateCopy = [
      ...milestones.flatMap(({ time, pregnancy, name, tab, size, detail, note }) => [time, pregnancy, name, tab, size, detail, note]),
      ...journey.flatMap(({ title, note }) => [title, note]),
      ...Object.values(substances).flatMap(({ direction, note }) => [direction, note]),
      ...Object.values(scanNotes), ...Object.values(strings), ...translatedAria.map(({ copy }) => copy)
    ];
    const ui = Lab.UI;
    const fillCounts = (copy, count) => pair(
      copy.en.replace('{n}', count).replace('{s}', count).replace('{t}', quiz.length),
      copy.zh.replace('{n}', count).replace('{s}', count).replace('{t}', quiz.length)
    );
    const quizReadouts = [ui.right, ui.nextQ, ui.again, fillCounts(ui.done, 0)];
    for (let count = 1; count <= quiz.length; count++) {
      quizReadouts.push(fillCounts(ui.q, count), fillCounts(ui.done, count));
    }
    for (const { options, answer } of quiz) {
      quizReadouts.push(pair(ui.wrong.en + options[answer].en, ui.wrong.zh + options[answer].zh));
    }
    Lab.readAll(() => {
      const staticCopy = $$('main [data-zh], .lab-nav .links [data-zh]').map(el => pair(el.dataset.en, el.dataset.zh));
      const percentages = Array.from({ length: 101 }, (_, value) => pair(`${value}%`, `${value}%`));
      return pairsToRows([...staticCopy, ...stateCopy, ...quizReadouts, ...percentages]);
    });
    if (Lab.collectAll) {
      Lab.registerPool(pairsToRows(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));
    }

    Lab.onLang(() => {
      translatedAria.forEach(({ el, attr, copy }) => el.setAttribute(attr, Lab.L(copy)));
      const theme = $('.lab-theme');
      const voice = $('.lab-voice');
      theme.title = Lab.L(ui.theme);
      theme.setAttribute('aria-label', theme.title);
      voice.title = Lab.L(strings.voice);
      voice.setAttribute('aria-label', voice.title);
      $('.lab-footer > p').textContent = Lab.L(strings.curriculum);
      timeline.refresh();
      firstWeek.refresh();
      showFlow();
      showScan();
    });
  });
})();
