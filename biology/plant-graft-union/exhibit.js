(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const select = Lab.$;
  const selectAll = Lab.$$;
  const phases = [
    pair('At first, the stems touch. Their transport tissues are still separate.', '起初，两段茎刚刚接触，输导组织还各自分开。'),
    pair('Cells near the join divide and make callus, a soft repair tissue.', '接口附近的细胞分裂，长出柔软的愈伤组织。'),
    pair('New transport tissues start to grow across the repair tissue.', '新的输导组织开始在愈伤组织中生长。'),
    pair('In a healed graft, new transport tissues span the union.', '嫁接愈合后，新的输导组织跨过接口，把两段茎连起来。')
  ];
  const missedPhase = pair('The cambium layers miss. No bridge forms across the join in this model.', '两段茎的形成层没有对齐。在这个模型里，愈伤组织无法跨过接口。');
  const viewCaptions = {
    water: pair('In a healed graft, the bright pulse travels from the roots to a leaf.', '接口愈合后，代表水分的亮点会从根部跑到叶片。'),
    contact: pair('Look for the thin bands at the dashed seam. Brackets mark an edge that lines up.', '观察虚线接口处的细带。括号标出对齐的一侧。')
  };
  const water = {
    reaches: [pair('Water reaches a scion leaf', '水分到达接穗的叶片'), pair('A continuous xylem path carries water across the healed join.', '木质部已接通，水分能穿过愈合的接口。')],
    missed: [pair('The water path ends at the join', '水路在接口处中断'), pair('In this model, the growing layers missed each other. The xylem stays separate.', '在这个模型里，两侧的形成层都没对上，木质部没有接通。')],
    early: [pair('Water stops below the join', '水分到不了接口上方'), pair('The green bands meet, but the water-carrying xylem has yet to connect.', '绿色细带已经对上，运输水分的木质部还没接通。')]
  };
  const contact = {
    left: [pair('The bands meet on the left', '左侧细带对上了'), pair('One touching edge gives the new tissue a place to grow across.', '只要一侧接触，新组织就有机会跨过接口生长。')],
    right: [pair('The bands meet on the right', '右侧细带对上了'), pair('One touching edge gives the new tissue a place to grow across.', '只要一侧接触，新组织就有机会跨过接口生长。')],
    missed: [pair('Both bands miss', '两侧细带都没对上'), pair('The wood can touch even when the thin growing layers are apart.', '木头虽然贴在一起，薄薄的形成层却可能没有接触。')]
  };
  const originNotes = {
    all: pair('Same scale. The dotted seam on the right marks the join.', '两幅图比例相同。右图的虚线是嫁接口。'),
    roots: pair('The cutting grew new roots. In the graft, the rootstock supplied the roots.', '扦插苗的根是枝条新长出来的。嫁接苗的根来自砧木。'),
    shoots: pair('On the left, new shoots grow from the cutting. On the right, they grow from the scion.', '左边的新枝来自插条，右边的新枝来自接穗。')
  };
  const photoNote = pair('The ring marks the white tie on the middle branch.', '圆圈标出中间那根枝条上的白色绑带。');
  const pauseText = pair('Pause pulse', '暂停水流动画');
  const playText = pair('Play pulse', '播放水流动画');
  const openWater = pair('Play water view', '播放水分示踪');

  function setText(element, words) {
    const value = Lab.L(words);
    if (element.dataset.graftText !== value) {
      element.textContent = value;
      element.dataset.graftText = value;
    }
  }

  function setReadText(element, value) {
    element.dataset.readPara = JSON.stringify(value ? [value] : []);
  }

  function setupExhibit() {
    const view = select('#graftView');
    const scene = select('#graftTree');
    const scion = select('#graftScion');
    const drag = select('#dragScion');
    const offset = select('#graftOffset');
    const phase = select('#graftPhase');
    const offsetValue = select('#graftOffsetValue');
    const phaseNote = select('#graftPhaseNote');
    const caption = select('#graftCaption');
    const status = select('#graftStatus');
    const detail = select('#graftStatusDetail');
    const base = select('#graftWaterBase');
    const top = select('#graftWaterTop');
    const newTubes = select('#graftNewTubes');
    const callus = select('#graftCallus');
    const cells = select('#graftCells');
    const contactMark = select('#graftContactMark');
    const endMark = select('#graftEndMark');
    const trail = select('#graftTrail');
    const pulse = select('#graftPulse');
    const play = select('#graftPlay');
    const modes = selectAll('[data-graft-mode]');
    const steps = selectAll('[data-phase]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const travelTime = 2620;
    const openingTime = 1350;
    let mode = 'water';
    let playing = !reduced.matches;
    let visible = true;
    let frame = 0;
    let clock = openingTime;
    let previousTime = 0;
    let pathLength = 0;
    let progress = playing ? clock / travelTime : 1;
    let connected = true;
    let grab = null;
    let readout;
    let stageText;

    const cellDots = Array.from({ length: 9 }, (_, i) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('r', i % 3 === 1 ? 3.5 : 2.55);
      cells.appendChild(circle);
      return circle;
    });

    function drawPulse(progress) {
      const point = base.getPointAtLength(pathLength * progress);
      pulse.setAttribute('transform', `translate(${point.x} ${point.y})`);
      const end = progress * 100;
      const start = Math.max(0, end - 10);
      trail.setAttribute('stroke-dasharray', `0 ${start} ${end - start} 101`);
    }

    function tick(timestamp) {
      clock += previousTime ? Math.min(timestamp - previousTime, 50) : 0;
      previousTime = timestamp;
      progress = Math.min(1, (clock % (travelTime + 430)) / travelTime);
      drawPulse(progress);
      frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
      const animate = playing && mode === 'water' && visible && !document.hidden;
      if (animate && !frame) frame = requestAnimationFrame(tick);
      if (!animate && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previousTime = 0;
      }
    }

    function render() {
      const shift = Number(offset.value);
      const stage = Number(phase.value);
      // Each band is four diagram units wide. The unshifted centers differ by 12.
      const side = Math.abs(shift + 12) < 4 ? 'left' : Math.abs(shift - 12) < 4 ? 'right' : 'missed';
      const touching = side !== 'missed';
      connected = touching && stage === 3;
      scion.setAttribute('transform', `translate(${shift} 0)`);
      view.dataset.mode = mode;
      view.dataset.connected = connected;

      const markX = side === 'left' ? 194 : 274;
      const lowerX = side === 'left' ? 214 : 253;
      const upperX = (side === 'left' ? 222 : 252) + shift;
      const lower = `M365 369Q337 339 298 325T244 294Q226 268 ${lowerX} 235L${lowerX} 214`;
      const upper = `V175Q${upperX} 153 ${271 + shift} 136T${321 + shift} 90Q${332 + shift} 74 ${339 + shift} 38`;
      const waterPath = connected ? `${lower}C${lowerX} 206 ${upperX} 207 ${upperX} 199${upper}` : lower;
      base.setAttribute('d', waterPath);
      top.setAttribute('d', connected ? '' : `M${upperX} 199${upper}`);
      trail.setAttribute('d', waterPath);
      endMark.setAttribute('d', connected ? '' : `M${lowerX - 5} 213h10`);
      contactMark.setAttribute('d', mode === 'contact' && touching ? `M${markX - 10} 198v-3h20v3m0 17v3h-20v-3` : '');

      const repair = touching && stage > 0;
      const outside = side === 'left' ? markX - 6 : markX + 6;
      const inside = side === 'left' ? lowerX + 7 : lowerX - 7;
      const rise = stage === 1 ? 5 : 9;
      callus.setAttribute('d', repair ? `M${outside} 206Q${markX} ${206 - rise} ${inside} ${206 - rise + 2}Q${lowerX} 203 ${upperX} 206Q${lowerX} ${206 + rise + 2} ${markX} ${206 + rise}Z` : '');
      cellDots.forEach((cell, i) => {
        const x = repair ? markX + (lowerX - markX) * (i % 5) / 5 : i < 5 ? 194 + i * 7 : 262 + shift - (i - 5) * 7;
        const y = repair ? 206 + (i % 2 ? 2.5 : -2.5) : i < 5 ? 210 : 202;
        cell.setAttribute('cx', x);
        cell.setAttribute('cy', y);
      });
      cells.style.opacity = stage === 0 ? 0 : connected ? .53 : 1;
      newTubes.setAttribute('d', repair && stage === 2 ? `M${lowerX} 213q0-3 ${(upperX - lowerX) / 3} -4M${upperX} 200q0 3 ${(lowerX - upperX) / 3} 4` : '');

      pathLength = base.getTotalLength();
      drawPulse(progress);
      offsetValue.value = shift > 0 ? `+${shift}` : String(shift).replace('-', '−');
      const stageButton = steps[stage];
      phase.setAttribute('aria-valuetext', Lab.L(pair(stageButton.dataset.en || stageButton.textContent, stageButton.dataset.zh)));
      steps.forEach(btn => btn.setAttribute('aria-pressed', Number(btn.dataset.phase) === stage));
      modes.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.graftMode === mode));
      readout = mode === 'contact' ? contact[side] : water[connected ? 'reaches' : touching ? 'early' : 'missed'];
      stageText = !touching && stage > 0 ? missedPhase : phases[stage];
      setText(status, readout[0]);
      setText(detail, readout[1]);
      setText(phaseNote, stageText);
      setText(caption, viewCaptions[mode]);
      setText(play, mode === 'contact' ? openWater : playing ? pauseText : playText);
      setReadText(play, play.textContent);
      syncMotion();
    }

    function setStage(value) {
      phase.value = value;
      render();
    }

    offset.addEventListener('input', render);
    phase.addEventListener('input', render);
    steps.forEach(button => button.addEventListener('click', () => setStage(button.dataset.phase)));
    modes.forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.graftMode;
      render();
    }));
    drag.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      grab = { pointer: event.pointerId, x: event.clientX, offset: Number(offset.value) };
      drag.setPointerCapture(event.pointerId);
      view.dataset.dragging = '';
    });
    drag.addEventListener('pointermove', event => {
      if (event.pointerId !== grab?.pointer) return;
      const distance = (event.clientX - grab.x) * 480 / scene.getBoundingClientRect().width;
      offset.value = Math.round(grab.offset + distance);
      render();
    });
    drag.addEventListener('lostpointercapture', () => {
      grab = null;
      delete view.dataset.dragging;
    });
    play.addEventListener('click', () => {
      playing = mode === 'contact' || !playing;
      mode = 'water';
      render();
    });
    select('#graftReset').addEventListener('click', () => {
      offset.value = 12;
      mode = 'water';
      playing = !reduced.matches;
      clock = openingTime;
      progress = playing ? clock / travelTime : 1;
      setStage(3);
    });
    select('#graftListen').addEventListener('click', () => {
      const lang = Lab.lang;
      const texts = [...readout, stageText].map(Lab.L);
      const say = index => Lab.speak(texts[index], { lang, onend: ok => { if (ok && lang === Lab.lang && index < texts.length - 1) say(index + 1); } });
      say(0);
    });
    reduced.addEventListener('change', event => {
      playing = !event.matches;
      if (!playing) progress = 1;
      render();
    });
    document.addEventListener('visibilitychange', syncMotion);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; syncMotion(); });
      observer.observe(view);
    }
    render();
    Lab.onLang(render);
  }

  function setupComparisons() {
    const origin = select('#graftOrigin');
    const lenses = selectAll('[data-origin-lens]');
    const originText = select('#graftOriginText');
    const photo = select('#graftPhoto img');
    const photoToggle = select('#graftPhotoToggle');
    const photoRing = select('.graft-photo-ring');
    const photoStatus = select('#graftPhotoNote');
    const alt = pair(photo.alt, photo.dataset.altZh);
    const trial = select('#graftTrial');
    const trialToggle = select('#graftTrialToggle');
    const video = select('#graftVideo');
    const player = select('#graftVideoPlayer');
    const videoTitle = pair('What Does Rootstock Do for Your Apple Trees?', '砧木怎样影响苹果树？');
    function render() {
      setText(originText, originNotes[origin.dataset.lens]);
      lenses.forEach(button => button.setAttribute('aria-pressed', button.dataset.originLens === origin.dataset.lens));
      photo.alt = Lab.L(alt);
      setText(photoStatus, photoRing.hidden ? '' : photoNote);
      updatePlayer();
    }
    lenses.forEach(button => button.addEventListener('click', () => {
      origin.dataset.lens = button.dataset.originLens;
      render();
    }));
    photoToggle.addEventListener('click', () => {
      photoRing.hidden = !photoRing.hidden;
      photoToggle.setAttribute('aria-pressed', !photoRing.hidden);
      render();
    });
    trialToggle.addEventListener('click', () => {
      const overlay = trial.toggleAttribute('data-overlay');
      trialToggle.setAttribute('aria-pressed', overlay);
    });
    function updatePlayer() {
      if (!video.open) {
        player.replaceChildren();
        return;
      }
      if (player.firstElementChild?.dataset.lang === Lab.lang) return;
      const frame = document.createElement('iframe');
      const lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
      frame.src = `https://www.youtube-nocookie.com/embed/vXf9br4Wetk?hl=${lang}`;
      frame.dataset.lang = Lab.lang;
      frame.title = Lab.L(videoTitle);
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(frame);
    }
    video.addEventListener('toggle', updatePlayer);
    render();
    Lab.onLang(render);
  }

  const quiz = [
    {
      q: pair('A grower adds a branch from a Gala apple tree. What is that upper branch called?', '果农把一段嘎拉苹果树的枝条接到另一株上。上面这段枝条叫什么？'),
      options: [pair('Scion', '接穗'), pair('Rootstock', '砧木'), pair('Callus', '愈伤组织')], answer: 0,
      explain: pair('The scion is the added stem or bud. Its new branches keep the Gala variety.', '接上去的枝条或芽叫接穗。从它长出的新枝仍属于嘎拉品种。')
    },
    {
      q: pair('The apple graft has roots from one of its two parts. Which one supplies the roots?', '嫁接苹果树有两个部分。它的根来自哪一部分？'),
      options: [pair('The scion', '接穗'), pair('The rootstock', '砧木'), pair('The graft union', '嫁接口')], answer: 1,
      explain: pair('The rootstock supplies the roots. The scion grows above the join.', '砧木提供根系，接穗在接口上方生长。')
    },
    {
      q: pair('A centered scion is narrower than the rootstock. Its green bands miss. Why can sliding it sideways help?', '细接穗摆在粗砧木的正中央，两侧细带都没对上。把接穗往旁边挪，为什么有帮助？'),
      options: [pair('It makes both stems the same width.', '能让两段茎变得一样粗。'), pair('It sends sugar straight through the bark.', '能让糖直接穿过树皮。'), pair('It lets the growing layers meet along one edge.', '能让两段茎的形成层在一侧接触。')], answer: 2,
      explain: pair('Cambium is near the edge, just inside the bark. One edge can line up even when the stems have different widths.', '形成层紧靠树皮内侧。即使两段茎粗细不同，也能让一侧对上。')
    },
    {
      q: pair('A soft bridge forms between the two stems during healing. What is it made of?', '愈合时，两段茎之间形成一座柔软的“桥”。它是什么组织？'),
      options: [pair('Callus, a repair tissue', '愈伤组织，用于修复'), pair('A new layer of soil', '新形成的一层土壤'), pair('An apple seed', '苹果种子')], answer: 0,
      explain: pair('Cells near the join divide to produce callus. New transport tissues can form as the union heals.', '接口附近的细胞分裂形成愈伤组织。接口愈合时能长出新的输导组织。')
    },
    {
      q: pair('After healing, which route takes water from a root to a scion leaf?', '接口愈合后，根吸收的水分沿哪条路线到达接穗的叶片？'),
      options: [pair('Root → phloem → leaf', '根 → 韧皮部 → 叶'), pair('Root → xylem across the join → leaf', '根 → 穿过接口的木质部 → 叶'), pair('Root → outside bark → leaf', '根 → 树皮外表面 → 叶')], answer: 1,
      explain: pair('Xylem carries water and dissolved minerals upward. Phloem carries sugars to where the plant needs them.', '木质部向上运输水和无机盐。韧皮部把糖送往植物需要糖的部位。')
    },
    {
      q: pair('One stem grows roots of its own. Another is joined to an already rooted plant. What are the two methods?', '一段茎自己长出了根，另一段茎接到了已有根的植株上。这两种方法依次叫什么？'),
      options: [pair('Crossing, then grafting', '杂交、嫁接'), pair('Grafting, then cutting', '嫁接、扦插'), pair('Cutting, then grafting', '扦插、嫁接')], answer: 2,
      explain: pair('A cutting grows roots from the separated stem. A graft uses a rootstock to supply the roots.', '扦插时，插条自己长根。嫁接时，砧木提供根系。')
    },
    {
      q: pair('A Gala scion grows on a dwarfing rootstock. What kind of fruit grows on the scion’s branches?', '嘎拉接穗接到矮化砧木上。接穗长出的枝条会结哪种苹果？'),
      options: [pair('Gala apples', '嘎拉苹果'), pair('Only apples of the rootstock variety', '只有砧木品种的苹果'), pair('A new variety that blends the two', '融合两者的新品种')], answer: 0,
      explain: pair('A rootstock can influence tree size. The variety of apples on the scion branches comes from the scion.', '砧木可以影响树的大小。接穗长出的枝条仍结嘎拉苹果。')
    },
    {
      q: pair('A grower plants a seed made by crossing two apple varieties. Why might the seedling differ from both?', '果农把两个苹果品种杂交得到的种子种下去。为什么幼苗可能与两个亲本都不同？'),
      options: [pair('The seedling inherits the graft union.', '幼苗遗传了嫁接口。'), pair('Fertilization combines genetic information in a new way.', '受精使遗传信息形成了新的组合。'), pair('The seedling uses the scion as its rootstock.', '幼苗用接穗作砧木。')], answer: 1,
      explain: pair('A cross uses sexual reproduction. A graft joins existing parts, and the scion keeps its own variety.', '杂交通过有性生殖产生种子。嫁接连接已有的植物部分，接穗保留自己的品种。')
    }
  ];

  const spokenFeedback = text => text.replace(/^[✅❌]\s*/u, '');
  const bilingualClips = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);
  Lab.ready(() => {
    // The lesson title also appears in direct previews while its catalog entry is hidden.
    const crumb = select('.lab-nav .crumb');
    if (crumb) {
      const heading = select('.graft-hero h1');
      const title = pair(heading.textContent, heading.dataset.zh);
      const current = select('.t', crumb) || crumb.appendChild(document.createElement('span'));
      current.className = 't';
      current.setAttribute('aria-current', 'page');
      Lab.onLang(() => {
        current.textContent = `/ ${Lab.L(title)}`;
        document.title = `${Lab.L(title)} · ${Lab.L(Lab.UI.home)}`;
      });
    }
    setupExhibit();
    setupComparisons();
    const quizBox = select('#graftQuiz');
    Lab.quiz(quizBox, quiz, { count: 8 });
    const question = select('.qtext', quizBox);
    const feedback = select('.feedback', quizBox);
    const explain = select('.explain', quizBox);
    const next = select('.qnext', quizBox);
    question.tabIndex = -1;
    feedback.id = 'graftQuizFeedback';
    explain.id = 'graftQuizExplanation';
    next.setAttribute('aria-describedby', `${feedback.id} ${explain.id}`);
    function readQuizControls() {
      setReadText(feedback, spokenFeedback(feedback.textContent));
      setReadText(next, next.textContent);
    }
    quizBox.addEventListener('click', event => {
      readQuizControls();
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });

    const labels = selectAll('[data-graft-read]');
    Lab.onLang(() => {
      labels.forEach(el => setReadText(el, Lab.L(pair(el.dataset.en || el.textContent, el.dataset.zh))));
      readQuizControls();
      const voice = select('.lab-voice');
      const theme = select('.lab-theme');
      if (voice) {
        voice.title = Lab.L(pair('Read-aloud voice', '朗读声音'));
        voice.setAttribute('aria-label', voice.title);
      }
      if (theme) {
        theme.title = Lab.L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      selectAll('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang));
    });

    Lab.readAll(() => {
      const staticLabels = labels.map(el => pair(el.dataset.en, el.dataset.zh));
      const exhibitText = [
        ...phases, missedPhase, ...Object.values(water).flat(), ...Object.values(contact).flat(),
        ...Object.values(viewCaptions), ...Object.values(originNotes), photoNote, pauseText, playText, openWater
      ];
      const detailsText = selectAll('[data-graft-details] :is(p,li,figcaption)').flatMap(element => {
        const read = Lab.readUnits(element);
        return read ? read.parts.map(text => [text, read.lang]) : [];
      });
      return [...bilingualClips([...staticLabels, ...exhibitText]), ...detailsText];
    });
    const quizLabels = [Lab.UI.nextQ, Lab.UI.again, pair(spokenFeedback(Lab.UI.right.en), spokenFeedback(Lab.UI.right.zh))];
    Lab.readAll(() => bilingualClips(quizLabels));
    Lab.registerPool(bilingualClips(quiz.flatMap(item => {
      const answer = item.options[item.answer];
      const wrong = pair(spokenFeedback(Lab.UI.wrong.en + answer.en), spokenFeedback(Lab.UI.wrong.zh + answer.zh));
      return [item.q, ...item.options, item.explain, wrong];
    })));
  });
})();
