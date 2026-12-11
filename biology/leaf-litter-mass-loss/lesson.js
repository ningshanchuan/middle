(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const o = (en, zh) => ({ en, zh });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function inView(el, change) {
    if (!('IntersectionObserver' in window)) { change(true); return; }
    const observer = new IntersectionObserver(([entry]) => change(entry.isIntersecting));
    observer.observe(el);
  }

  function forest() {
    const scene = window.LeafLitterScene;
    const time = $('forestTime');
    const cut = $('cutaway');
    const play = $('forestPlay');
    const duration = 16000;
    let playing = !motion.matches;
    let visible = false;
    let age = 0;
    let cutShown = 0;
    let lastFrame = 0;
    let frameId = 0;
    let week = -1;

    function renderWeek() {
      week = Math.round(age * 12);
      const label = Lab.L(o(`Week ${week}`, `第 ${week} 周`));
      $('forestWeek').value = label;
      time.value = week;
      time.setAttribute('aria-valuetext', label);
      $('phaseWhole').hidden = week >= 4;
      $('phasePieces').hidden = week < 4 || week >= 8;
      $('phaseThreads').hidden = week < 8;
    }

    function renderPlay() {
      play.classList.toggle('is-paused', !playing);
      $('pauseText').hidden = !playing;
      $('playText').hidden = playing || age === 1;
      $('replayText').hidden = playing || age !== 1;
    }

    function tick(now) {
      frameId = 0;
      const dt = lastFrame ? Math.min(60, now - lastFrame) : 0;
      lastFrame = now;
      if (playing && visible) {
        age = Math.min(1, age + dt / duration);
        if (age === 1) { playing = false; renderPlay(); }
      }
      const targetCut = +cut.value / 100;
      cutShown += motion.matches || Math.abs(targetCut - cutShown) < .003 ? targetCut - cutShown : (targetCut - cutShown) * .23;
      if (Math.round(age * 12) !== week) renderWeek();
      $('soilLabels').hidden = cutShown < .38;
      if (!$('soilLabels').hidden) $('soilLabels').style.setProperty('--soil-line', `${100 - 43 * cutShown}%`);
      const artAge = motion.matches ? Math.round(age * 12) / 12 : age;
      scene?.draw(artAge, cutShown, artAge * duration);
      if ((visible && playing) || cutShown !== targetCut) frameId = requestAnimationFrame(tick);
      else lastFrame = 0;
    }

    function schedule() {
      if (!frameId) frameId = requestAnimationFrame(tick);
    }

    function resize() { scene?.resize(); schedule(); }
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe($('forestCanvas'));
    else window.addEventListener('resize', resize);
    resize();
    inView($('forestView'), seen => { visible = seen; schedule(); });

    time.addEventListener('input', () => {
      age = +time.value / 12;
      playing = false;
      renderPlay();
      schedule();
    });
    function renderCut() {
      $('cutAmount').value = `${cut.value}%`;
      cut.setAttribute('aria-valuetext', Lab.L(o(`${cut.value} percent open`, `已拉开 ${cut.value}%`)));
      schedule();
    }
    cut.addEventListener('input', renderCut);
    play.addEventListener('click', () => {
      if (age === 1) age = 0;
      playing = !playing;
      renderPlay();
      schedule();
    });
    motion.addEventListener('change', () => {
      if (motion.matches) { playing = false; renderPlay(); }
      schedule();
    });
    Lab.onLang(() => {
      renderWeek();
      renderCut();
    });
    renderPlay();
  }

  function litterbags() {
    // Each column represents a separate pair retrieved at the same sampling time.
    const weeks = [0, 2, 4, 6, 8, 10, 12];
    const mass = { fine: [10, 9.4, 8.7, 8.1, 7.5, 7, 6.6], coarse: [10, 9, 7.9, 7, 6.2, 5.4, 4.8] };
    const names = { fine: o('Fine mesh', '细网袋'), coarse: o('Coarse mesh', '粗网袋') };
    const slider = $('bagTime');
    const choices = [...document.querySelectorAll('[data-bag]')];
    let bag = 'coarse';
    const x = i => i * 50;
    const y = value => 1 + (10 - value) * 23;
    const path = values => values.map((value, i) => `${i ? 'L' : 'M'}${x(i)} ${y(value)}`).join(' ');
    $('fineCurve').setAttribute('d', path(mass.fine));
    $('coarseCurve').setAttribute('d', path(mass.coarse));

    weeks.forEach((week, i) => {
      const row = $('massRows').insertRow();
      const weekCell = document.createElement('th');
      weekCell.scope = 'row';
      weekCell.textContent = week;
      row.append(weekCell);
      for (const name of ['fine', 'coarse']) row.insertCell().textContent = mass[name][i].toFixed(1);
    });

    function render() {
      const i = +slider.value;
      const week = weeks[i];
      const loss = (mass[bag][0] - mass[bag][i]).toFixed(1);
      const weekText = Lab.L(o(`Week ${week}`, `第 ${week} 周`));
      const grams = value => Lab.L(o(`${value} g`, `${value} 克`));
      $('bagWeek').value = weekText;
      $('bagLoss').value = grams(loss);
      $('bagSummary').textContent = Lab.L(o(`${names[bag].en}. Week ${week}. Dry mass lost: ${loss} grams.`, `${names[bag].zh}，第 ${week} 周，干质量减少 ${loss} 克。`));
      slider.setAttribute('aria-valuetext', $('bagSummary').textContent);
      const fineY = y(mass.fine[i]);
      const coarseY = y(mass.coarse[i]);
      $('sampleLine').setAttribute('d', `M${x(i)} 1V139`);
      $('finePoint').setAttribute('x', x(i) - 4);
      $('finePoint').setAttribute('y', fineY - 4);
      $('coarsePoint').setAttribute('cx', x(i));
      $('coarsePoint').setAttribute('cy', coarseY);
      for (const name of ['fine', 'coarse']) {
        document.querySelector(`[data-stats="${name}"]`).classList.toggle('selected', name === bag);
        $(`${name}Value`).value = grams(mass[name][i].toFixed(1));
        $(`${name}Note`).hidden = name !== bag;
        document.querySelector(`.bag-art.${name}`).style.setProperty('--mass-left', mass[name][i] / 10);
      }
      choices.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.bag === bag));
    }

    choices.forEach(btn => btn.addEventListener('click', () => { bag = btn.dataset.bag; render(); }));
    slider.addEventListener('input', render);
    $('readBag').addEventListener('click', () => {
      const status = $('speechUnavailable');
      const summary = $('bagSummary').textContent;
      status.hidden = true;
      if (!window.speechSynthesis?.getVoices().length) {
        status.hidden = false;
        return;
      }
      Lab.speak(summary);
    });
    Lab.onLang(render);
  }

  function carbon() {
    const controls = [...document.querySelectorAll('[data-route]')];
    const routes = controls.map(btn => btn.dataset.route);
    const lens = $('evidenceLens');
    const dots = Array.from({ length: 4 }, () => {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', 3.6);
      dot.setAttribute('fill', '#fff0b5');
      $('carbonParticles').append(dot);
      return dot;
    });
    let route = 'air';
    let weighing = false;
    let frame = 0;
    let visible = false;

    function animate() {
      cancelAnimationFrame(frame);
      $('carbonParticles').toggleAttribute('hidden', weighing);
      if (weighing) return;
      const path = $(`${route}Path`);
      const distance = path.getTotalLength();
      const start = performance.now();
      function draw(now) {
        const elapsed = now - start;
        const still = motion.matches || !visible;
        dots.forEach((dot, i) => {
          const progress = still ? .30 + i * .18 : Math.min(.99 - i * .04, Math.max(.015, (elapsed - i * 250) / 2750));
          const point = path.getPointAtLength(distance * progress);
          dot.setAttribute('cx', point.x);
          dot.setAttribute('cy', point.y);
          dot.style.opacity = still || elapsed >= i * 250 ? '1' : '0';
        });
        if (!still && elapsed < 3600) frame = requestAnimationFrame(draw);
      }
      draw(start);
    }

    function render() {
      for (const name of routes) {
        $(`${name}Detail`).hidden = weighing || name !== route;
        $(`${name}Path`).classList.toggle('active', !weighing && name === route);
      }
      controls.forEach(btn => btn.setAttribute('aria-pressed', !weighing && btn.dataset.route === route));
      lens.setAttribute('aria-pressed', weighing);
      $('weighingDetail').hidden = !weighing;
      $('carbonTip').hidden = weighing;
      $('carbonTip').setAttribute('aria-hidden', weighing);
      $('evidenceTip').hidden = !weighing;
      $('evidenceTip').setAttribute('aria-hidden', !weighing);
      $('carbonExhibit').classList.toggle('evidence', weighing);
      animate();
    }

    controls.forEach(btn => btn.addEventListener('click', () => { route = btn.dataset.route; weighing = false; render(); }));
    lens.addEventListener('click', () => { weighing = !weighing; render(); });
    motion.addEventListener('change', animate);
    render();
    inView($('carbonExhibit'), seen => {
      visible = seen;
      animate();
    });
  }

  const quiz = [
    {
      q: o('A woodlouse chews a dead leaf into small pieces. What does this show directly?', '鼠妇把枯叶啃成了小片。这直接说明了什么？'),
      options: [o('The leaf broke into fragments.', '叶片碎裂了。'), o('All the carbon entered the air.', '叶片中的碳全都进入了空气。'), o('The leaf turned into living roots.', '叶片变成了活的根。'), o('The leaf gained dry mass.', '叶片的干质量增加了。')], answer: 0,
      explain: o('Fragmentation makes smaller pieces of leaf tissue. It exposes more surface for microbes to reach.', '碎裂让叶片变成小片。微生物能接触到的叶片表面也更多了。')
    }, {
      q: o('How do many fungi and bacteria help break down leaf litter?', '许多真菌和细菌怎样帮助分解落叶？'),
      options: [o('They break large leaf molecules into smaller ones.', '它们把叶片中的大分子分解成小分子。'), o('They only move whole leaves around.', '它们只把整片叶子搬来搬去。'), o('They turn leaf carbon directly into heat.', '它们把叶片中的碳直接变成热。'), o('They add sunlight to the soil.', '它们给土壤增加阳光。')], answer: 0,
      explain: o('Microbes can break down leaf material and take up some of the smaller molecules.', '微生物可以分解叶片中的物质，再吸收其中一部分小分子。')
    }, {
      q: o('What makes the mesh comparison fairer?', '怎样让不同网孔大小的比较更公平？'),
      options: [o('Use matching leaves, starting dry masses and sites.', '使用同种叶片、相同起始干质量和相同的放置条件。'), o('Put twice as many leaves in the coarse bag.', '给粗网袋装两倍的叶片。'), o('Weigh one bag wet and the other dry.', '一袋湿着称，另一袋干了再称。'), o('Pick up the two bags on different weeks.', '在不同的周次取回两种袋子。')], answer: 0,
      explain: o('Keeping these conditions similar makes it easier to study the effect of changing mesh size.', '保持这些条件相同，更容易看出网孔大小改变后的影响。')
    }, {
      q: o('A bag starts with 10.0 grams dry. It ends with 6.2 grams dry. How much dry mass did it lose?', '一袋叶片的起始干质量为 10.0 克，最后剩 6.2 克。袋内干质量减少了多少？'),
      options: [o('3.8 grams', '3.8 克'), o('6.2 grams', '6.2 克'), o('10.0 grams', '10.0 克'), o('16.2 grams', '16.2 克')], answer: 0,
      explain: o('Subtract the remaining dry mass from the starting dry mass. Ten minus 6.2 is 3.8 grams.', '用起始干质量减去剩余干质量。10.0 减 6.2，等于 3.8 克。')
    }, {
      q: o('At week 12, the coarse bag held 4.8 grams and the fine bag held 6.6 grams. Both started at 10.0 grams. What does that support?', '两袋起初都是 10.0 克。第 12 周，粗网袋还剩 4.8 克，细网袋还剩 6.6 克。这支持什么结论？'),
      options: [o('The coarse bag lost more dry mass.', '粗网袋里的干质量减少得更多。'), o('Every bit of missing mass became carbon dioxide.', '减少的质量全都变成了二氧化碳。'), o('Only animals caused mass loss.', '质量减少完全是小动物造成的。'), o('Both bags lost the same dry mass.', '两袋减少的干质量相同。')], answer: 0,
      explain: o('The coarse bag held less at the same time. The scale alone cannot tell how each bit of mass moved.', '同一周，粗网袋剩得更少。只靠称量无法确定减少的物质去了哪里。')
    }, {
      q: o('Which describes two possible paths of carbon from a dead leaf?', '下面哪一项描述了落叶中的碳可能经历的两条路径？'),
      options: [o('Into the air as carbon dioxide or into fungal cells.', '以二氧化碳的形式进入空气，或进入真菌细胞。'), o('Into sunlight or into heat.', '变成阳光或变成热。'), o('Into the air only, as oxygen gas.', '只能以氧气的形式进入空气。'), o('Into the scale or into the bag mesh.', '进入秤里或进入分解袋的网线里。')], answer: 0,
      explain: o('Carbon can leave in carbon dioxide during respiration. Some leaf carbon can also become part of living cells.', '呼吸作用能把一部分碳以二氧化碳的形式释放出来。还有一部分碳可以成为活细胞的一部分。')
    }, {
      q: o('What could make a coarse bag lighter while leaving the missing leaf tissue intact?', '哪种情况会让粗网袋变轻，但失去的叶片组织还没有被分解？'),
      options: [o('A leaf fragment falls through a mesh hole.', '一块叶片碎片从网孔掉出去。'), o('A researcher writes down the starting mass.', '研究人员记下起始质量。'), o('The same bag stays on the scale.', '同一个袋子留在秤上。'), o('A leaf inside tears but every piece stays in the bag.', '袋内一片叶子裂开了，但碎片都留在袋里。')], answer: 0,
      explain: o('A fragment outside the bag no longer counts toward mass inside. The fragment still exists.', '碎片掉到袋外，就不计入袋内质量了。碎片本身仍然存在。')
    }, {
      q: o('What happens to matter and energy as decomposers use a leaf?', '分解者利用落叶时，物质和能量有哪些变化？'),
      options: [o('Carbon can cycle, and some energy spreads as heat.', '碳可以参与循环，一部分能量以热的形式散开。'), o('Heat cycles back into new leaves as food.', '热量循环回到新叶中，变成食物。'), o('Carbon disappears, and energy stays in the leaf.', '碳消失了，能量留在落叶里。'), o('Both carbon and energy disappear.', '碳和能量都消失了。')], answer: 0,
      explain: o('Carbon atoms can become part of new molecules or organisms. Heat transfers energy to the surroundings.', '碳原子可以成为新分子或新生物体的一部分。热把能量传到周围环境中。')
    }
  ];

  function knowledgeCheck() {
    const check = $('quiz');
    Lab.quiz(check, quiz, { count: quiz.length, pool: quiz });
    const question = check.querySelector('.qtext');
    const next = check.querySelector('.qnext');
    question.tabIndex = -1;
    const feedback = check.querySelector('.feedback');
    const explanation = check.querySelector('.explain');
    const status = document.createElement('div');
    status.setAttribute('role', 'status');
    feedback.before(status);
    status.append(feedback, explanation);
    // The shared quiz disables the answers and replaces them when advancing.
    check.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      if (event.detail === 0 && event.target.closest('.opt')) next.focus();
    });
  }

  const textRows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];

  function registerReading() {
    const content = document.querySelectorAll('.litter-hero, .litter-section, .lab-footer');
    const labels = [...content].flatMap(section => [...section.querySelectorAll('[data-zh], [data-zh-html]')]);
    const probe = document.createElement('span');
    const rows = labels.filter(node => !node.closest('[data-noread]')).flatMap(node => {
      if (node.hasAttribute('data-zh')) return textRows(o(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
      const texts = [node.dataset.enHtml ?? node.innerHTML, node.dataset.zhHtml].map(html => {
        probe.innerHTML = html;
        return probe.textContent.trim();
      });
      return textRows(o(...texts));
    });
    rows.push(...textRows(o('Full screen', '全屏')), ...textRows(o('Exit full screen', '退出全屏')));
    Lab.readAll(() => rows.flatMap(([label, lang]) => {
      probe.textContent = label;
      const parts = Lab.readUnits(probe)?.parts ?? [label];
      return parts.map(part => [part, lang]);
    }));
    if (Lab.collectAll) {
      const { q, done, right, wrong, nextQ, again } = Lab.UI;
      const fill = (template, values) => o(...['en', 'zh'].map(lang =>
        template[lang].replace(/\{(\w+)\}/g, (_, key) => values[key])));
      const feedback = quiz.map(item => {
        const answer = item.options[item.answer];
        return o(wrong.en + answer.en, wrong.zh + answer.zh);
      });
      const progress = quiz.map((_, i) => fill(q, { n: i + 1, t: quiz.length }));
      const scores = Array.from({ length: quiz.length + 1 }, (_, i) => fill(done, { s: i, t: quiz.length }));
      Lab.registerPool([...quiz.flatMap(item => [item.q, ...item.options, item.explain]),
        right, nextQ, again, ...feedback, ...progress, ...scores].flatMap(textRows));
    }
  }

  function completeSharedChrome() {
    const footer = document.querySelector('.lab-footer');
    const next = Lab.subject?.topics[Lab.subject.topics.indexOf(Lab.topic) + 1];
    if (next?.soon) {
      const link = footer.querySelector('.next');
      link.href = '../index.html#biology';
      link.innerHTML = '<b data-zh="浏览生物主题">Browse biology topics</b>';
    }
    footer.querySelector('p').innerHTML = '<span data-zh="人教版八年级生物学 · 生态系统的结构和功能">PEP Grade 8 Biology · Ecosystem structure and function</span>';
    const voice = document.querySelector('.lab-nav .lab-voice');
    const theme = document.querySelector('.lab-nav .lab-theme');
    const home = document.querySelector('.lab-nav .home');
    const subject = document.querySelector('.lab-nav .crumb a');
    const photo = $('fungusPhoto');
    const photoAlt = o(photo.alt, photo.dataset.altZh);
    Lab.onLang(() => {
      voice.title = Lab.L(o('Read-aloud voice', '朗读声音'));
      voice.setAttribute('aria-label', voice.title);
      theme.title = Lab.L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      home.setAttribute('aria-label', Lab.L(Lab.UI.home));
      subject?.setAttribute('aria-label', Lab.L(o('Biology topics', '生物主题')));
      photo.alt = Lab.L(photoAlt);
      document.querySelectorAll('.lab-lang button').forEach(button => {
        button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
      });
    });
  }

  Lab.ready(() => {
    if (!Lab.topic) {
      // The catalog's publication flag can still be set while this page is previewed directly.
      const title = o('Watch the Forest Floor Recycle a Leaf', '一片落叶怎样回到生态系统');
      const crumb = document.createElement('span');
      crumb.className = 't';
      document.querySelector('.lab-nav .crumb')?.append(crumb);
      Lab.onLang(() => {
        crumb.textContent = `/ ${Lab.L(title)}`;
        document.title = `${Lab.L(title)} · ${Lab.L(o('Genius Classroom', '天才课堂'))}`;
      });
    }
    forest();
    litterbags();
    carbon();
    knowledgeCheck();
    completeSharedChrome();
    registerReading();
  });
})();
