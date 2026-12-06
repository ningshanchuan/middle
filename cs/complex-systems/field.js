(() => {
  'use strict';
  const M = ComplexModels, Scene = ComplexScenes;
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pairs = [];
  const o = (en, zh) => { const pair = { en, zh }; pairs.push(pair); return pair; };
  const L = Lab.L;
  const localized = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const langUpdates = [];

  function write(node, value) {
    const text = String(value);
    // Compare the source string, since pinyin can add ruby text to the live node.
    if (node.dataset.lastText !== text) {
      node.dataset.lastText = text;
      node.textContent = text;
    }
  }
  function say(id, pair) {
    localized.set(id, pair);
    write($(id), L(pair));
  }
  function toggleGroup(selector, field, value) {
    for (const button of all(selector)) button.setAttribute('aria-pressed', button.dataset[field] === value);
  }

  const text = {
    play: o('Keep going', '继续'),
    pause: o('Pause', '暂停'),
    step: o('Advance the model', '推进模型'),
    finished: o('Run again', '再跑一次'),
    antWaiting: o('The first scouts are crossing.', '第一批探路的蚂蚁正在过桥。'),
    antFirst: o('Food is coming back. Watch for scent near the fork.', '有蚂蚁搬着食物回来了。留意岔口的气味。'),
    antReplayShort: o('The short bridge got more trips. Compare it with scent off.', '这次走短桥的蚂蚁更多。关掉气味，对比一下。'),
    antWin: o('✦ You found the busy bridge. More ants set out across the short bridge.', '✦ 猜中了！出发时，选短桥的蚂蚁更多。'),
    antSurprise: o('Look at the upper path. Its faster round trips built the stronger trail.', '看看上面的短桥。来回更快，气味痕迹就更浓。'),
    antLong: o('The long bridge got more trips this time. Early scent can tip the race.', '这次走长桥的蚂蚁更多。早期的气味会影响结果。'),
    antTie: o('The counts tied. Replay and watch where the scent builds.', '两桥的次数打平了。再试一次，看看气味在哪边积累。'),
    antPlain: o('With scent off, every choice is a coin flip. The counts can still differ.', '关掉气味后，每次都像抛硬币一样选路。两条路的次数仍可能不同。'),
    antGarden: o('Pick food or rock, then edit the map. Watch where a new trail grows.', '选食物或石头，再点地图。看看新路线在哪里出现。'),
    antTuned: o('New scent settings are ready. Replay to see how the trail changes.', '气味设置已更新。重跑一次，看看痕迹有什么变化。'),
    plainCaption: o('Follow the two bridges. The ants choose without a scent trail.', '留意两座桥。蚂蚁选路时没有气味痕迹作指引。'),
    gardenCaption: o('Look for glowing scent dots between the nest and the cookie crumbs.', '找找蚁巢和饼干屑之间亮起的气味痕迹。'),
    gardenKeys: o('Use the arrow keys to choose a square. Press Enter or Space to edit.', '用方向键选格，按回车或空格编辑。'),
    placedFood: o('Food placed.', '放好了食物。'),
    placedRock: o('Rock placed.', '放好了石头。'),
    erased: o('Object removed. Any scent will fade over time.', '物体已移走。这里的气味会慢慢变淡。'),
    emptySquare: o('This square has no food or rock to remove.', '这一格没有可以移走的食物或石头。'),
    nestSquare: o('The nest stays here. Choose a different square.', '蚁巢留在原位。请换一格。'),
    blocked: o('That square is occupied. Try a nearby one.', '这一格有东西。试试旁边一格。'),
    flockStart: o('Watch for groups that begin to point the same way.', '找一找开始朝同一方向飞的小群。'),
    flockYes: o('✦ You called it. More neighbors now point the same way.', '✦ 猜中了！更多近邻现在朝着同一方向。'),
    flockNo: o('Notice the new clusters. Matching nearby headings brought them into step.', '看看新出现的小群。近邻朝同一边飞，动作就跟上了。'),
    flockBirds: o('Birds turn with their neighbors. Follow one patch of arrows.', '小鸟会跟着近邻转弯。选一小群，盯住它们的尖头。'),
    flockFish: o('Fish move closer and match headings. Look for a dense school.', '小鱼靠得更近，游向同一边。找找聚得紧的鱼群。'),
    flockSwarm: o('Insects stay nearby and turn often. Watch their headings keep changing.', '飞虫留在同伴附近，却常常转向。看看它们的朝向怎样变化。'),
    flockRule: o('Rule updated. Compare which way neighbors point and how close they stay.', '规则已经改了。比较近邻的朝向，以及它们离得多近。'),
    predatorOn: o('Remove predator', '移走捕食者'),
    predatorOff: o('Add predator', '放出捕食者'),
    predatorHere: o('The large arrow is the predator. Watch the nearest neighbors veer away.', '大箭头是捕食者。看离它最近的个体怎样躲开。'),
    predatorGone: o('Predator removed. Watch the groups form again.', '捕食者离开了。看看小群怎样重新聚起来。'),
    trafficStart: o('The outlined car slows first. Find the first slow car behind it.', '带白框的车先减速。找找后面哪辆车先跟着慢下来。'),
    trafficPassed: o('The dashed outline marks the first follower to slow.', '虚线框标出了第一辆跟着减速的车。'),
    trafficBack: o('✦ The slowdown traveled backward through cars moving forward.', '✦ 猜中了！汽车往前开，减速波却往后传。'),
    trafficForward: o('Follow the slow cars’ white marks. The slowdown passed backward.', '追踪慢车尾部的白线。减速波是往后传的。'),
    trafficSmall: o('The brake wave faded. Try a longer reaction time for comparison.', '减速波消散了。试试更长的反应时间，比较一下。'),
    trafficLarge: o('The disturbance grew. Compare the peak with a shorter reaction time.', '小小的减速影响了越来越多的车。换成较短的反应时间比比峰值。'),
    share: o('Share', '分享'),
    keep: o('Keep', '独占'),
    dealShare: o('Always Share', '总是分享'),
    dealKeep: o('Always Keep', '总是独占'),
    dealCopy: o('Copycat', '模仿派'),
    dealYes: o('✦ Copycat kept in round two, matching the move it just saw.', '✦ 猜中了！模仿派看到对手独占，第二轮也选了独占。'),
    dealNo: o('Copycat switched to keep. It copied the other player’s first move.', '模仿派改选了独占。它照着对手第一轮的做法来。'),
    dealNew: o('Round one is up. Copycat always starts by sharing.', '第一轮翻牌。模仿派总是先分享。'),
    dealKeepNext: o('Copycat kept. The other player kept last round.', '模仿派选了独占。上一轮，对手就是这样选的。'),
    dealShareNext: o('Copycat shared. The other player shared last round.', '模仿派选了分享。上一轮，对手就是这样选的。'),
    dealDone: o('Match complete. Compare the totals, then try another opponent.', '这一局打完了。比比总分，再换个对手试试。'),
    dealAgain: o('Replay this match', '重玩这一局'),
    dealNext: o('Flip the next round', '翻下一轮的牌'),
    dealPredictKeep: o('The other player kept. What will Copycat pick next?', '对手选了独占。模仿派下一轮会怎么选？'),
    dealPredictShare: o('The other player shared. What will Copycat pick next?', '对手选了分享。模仿派下一轮会怎么选？'),
    dealShareYes: o('✦ You called it. Copycat saw a share and shared back.', '✦ 猜中了！对手分享了，模仿派也选了分享。'),
    dealShareNo: o('Look at the last round. The other player shared, so Copycat shared too.', '看看上一轮。对手选了分享，所以模仿派也分享了。'),
    popTied: o('Several strategies gained equally this round.', '本轮有几种策略的涨幅一样。'),
    popSteady: o('The mix is steady at this scale. Try a different starting mix.', '各策略的占比看起来稳定了。换一种初始分布试试。'),
    popCopycats: o('Most players now start as Copycats. Make a new guess.', '现在大部分玩家用模仿派策略。再猜一次。'),
    spreadStart: o('The crosses are moving out from the center.', '十字标记正从中心向外扩展。'),
    spreadWin: o('✦ The vaccinated grid had fewer infections. Look for places the wave stopped.', '✦ 猜中了！接种图里的感染更少。找找传播停在哪些地方。'),
    spreadSurprise: o('Compare the ring counts. Some paths end at a vaccinated neighbor.', '比比两边的圆环数。有些传播路线在遇到已接种的近邻时就断了。'),
    spreadEven: o('The grids tied. At zero vaccination, they follow the same paths.', '两边一样多。接种比例为零时，两边的传播路线相同。'),
    spreadFewer: o('The right grid reached fewer people. Which paths were cut off?', '右图感染人数更少。哪些传播路线被截断了？'),
    spreadPreview: o('The diamonds moved. Compare the two grids with this new layout.', '菱形格变了。用新的布局再比较一次。'),
    starling: o('A twisting flock of starlings over Gretna', '格雷特纳上空盘旋的椋鸟群'),
    antPhoto: o('Ants moving along a branch', '沿树枝行走的蚂蚁'),
    movie: o('RSPB film of starling murmurations', '英国皇家鸟类保护协会的椋鸟群视频'),
    roadMovie: o('New Scientist video of a ring-road traffic experiment', '《新科学家》的环形道路交通实验视频'),
    closeMovie: o('Close video', '关闭视频'),
    seconds: o('seconds', '秒'),
    percent: o('percent', '百分比'),
    scale: o('out of ten', '，满分十分'),
    secondSuffix: o(' s', ' 秒')
  };
  const siteText = {
    theme: o('Switch theme', '切换明暗模式'),
    voice: o('Read-aloud voice', '朗读声音'),
    footer: o('Enrichment · Algorithms, systems, and ecosystems', '课外拓展 · 算法、系统与生态系统'),
    title: o('Complex Adaptive Systems: Ants, Flocks and Crowds', '复杂自适应系统：蚁群、鸟群与人群')
  };
  const aria = {
    'ant-modes': o('Ant experiments', '蚁群实验模式'),
    'garden-tools': o('Garden tools', '花园工具'),
    'flock-presets': o('Flock presets', '群体预设'),
    opponents: o('Choose Copycat’s opponent', '给模仿派选一个对手')
  };

  // One clock drives visible experiments. Park off-screen work and favor static steps in reduced motion.
  const simulations = new Set();
  let request = 0, lastTime = 0;
  function frame(time) {
    request = 0;
    const dt = lastTime === 0 ? 16 : Math.min(60, time - lastTime);
    lastTime = time;
    for (const sim of simulations) {
      if (!sim.running || !sim.visible) continue;
      sim.elapsed += dt;
      while (sim.running && sim.elapsed >= sim.delay) {
        sim.elapsed -= sim.delay;
        sim.tick();
      }
      sim.draw(sim.running ? sim.elapsed / sim.delay : 1);
      if (time >= sim.nextReadout || !sim.running) {
        sim.measure();
        sim.nextReadout = time + 180;
      }
    }
    schedule();
  }

  function schedule() {
    if ([...simulations].some(sim => sim.running && sim.visible)) {
      if (!request) request = requestAnimationFrame(frame);
    } else {
      lastTime = 0;
    }
  }

  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const sim = [...simulations].find(candidate => candidate.target === entry.target);
      sim.visible = entry.isIntersecting;
    }
    schedule();
  }, { rootMargin: '110px' });

  function clock(target, delay, tick, draw, measure, status) {
    const update = () => {
      draw(1);
      measure();
      status();
    };
    const sim = {
      target, delay, tick, draw, measure, status, elapsed: 0, nextReadout: 0, visible: false, running: false,
      refresh: update,
      stop() {
        this.running = false;
        status();
      },
      play(stepsIfReduced) {
        if (reduced.matches) {
          for (let i = 0; i < stepsIfReduced; i++) tick();
          update();
          return;
        }
        this.running = true;
        this.elapsed = this.delay;
        status();
        schedule();
      }
    };
    simulations.add(sim);
    visibility.observe(target);
    const resize = new ResizeObserver(() => draw(1));
    resize.observe(target);
    return sim;
  }

  function statusButton(id, sim, done) {
    say(id, done ? text.finished : reduced.matches ? text.step : sim.running ? text.pause : text.play);
  }

  function reveal(id) { $(id).hidden = false; }
  function hide(id) { $(id).hidden = true; }
  function focus(id) { $(id).focus({ preventScroll: true }); }
  function seeMap(map) {
    const rect = map.getBoundingClientRect();
    if (rect.bottom < 90 || rect.top > innerHeight - 100) map.scrollIntoView({ block: 'center' });
  }

  function value(id, units, spoken, format = value => value) {
    const input = $(id);
    const label = input.closest('label').querySelector('span');
    label.id = id + '-label';
    input.setAttribute('aria-labelledby', label.id);
    $(id + '-value').setAttribute('for', id);
    const read = () => {
      const value = format(input.value);
      write($(id + '-value'), value + L(units));
      input.setAttribute('aria-valuetext', Lab.lang === 'zh' ? value + L(spoken) : value + ' ' + L(spoken));
    };
    input.addEventListener('input', read);
    langUpdates.push(read);
    read();
    return read;
  }

  function antLab() {
    const canvas = $('ants-canvas'), view = Scene.canvasView(canvas, 660, 385);
    const caption = $('ant-caption');
    const nativeCaption = o(caption.dataset.en ?? caption.textContent, caption.dataset.zh);
    delete caption.dataset.zh;
    let model = new M.Bridges(true), mode = 'trail', tool = 'food';
    let cursor = M.gardenW * 9 + 15, guess = null, done = false, opened = false, showCursor = false;
    const limit = 270;
    for (const id of ['fade', 'scent-spread']) value(id, ' / 10', text.scale);

    const draw = mix => {
      if (mode === 'garden') view(Scene.gardenGround, ctx => Scene.gardenAnts(ctx, model, mix, showCursor ? cursor : null), 'garden');
      else view(Scene.banks, ctx => Scene.bridgeAnts(ctx, model, mix), 'bridges');
    };
    const readout = () => {
      write($('ant-delivered'), model.delivered);
      if (mode === 'garden') return;
      const total = model.trips[0] + model.trips[1];
      for (const route of [0, 1]) {
        write($(route === 0 ? 'short-count' : 'long-count'), model.trips[route]);
        const percent = total ? model.trips[route] * 100 / total : 0;
        document.querySelector('[data-route="' + route + '"] i').style.setProperty('--share', percent + '%');
      }
    };
    const sim = clock(canvas, 23, () => {
      if (done) return;
      model.step(.002 + Number($('fade').value) * .002, .08 + Number($('scent-spread').value) * .05);
      if (mode === 'garden') return;
      if (model.ticks === 82 && mode === 'trail') say('ant-feedback', text.antFirst);
      if (model.ticks < limit) return;
      done = opened = true;
      sim.stop();
      const result = mode === 'plain' ? text.antPlain
        : model.trips[0] === model.trips[1] ? text.antTie
        : model.trips[0] < model.trips[1] ? text.antLong
        : guess === null ? text.antReplayShort : guess === 1 ? text.antSurprise : text.antWin;
      say('ant-feedback', result);
      write($(mode === 'plain' ? 'scent-off' : 'scent-on'),
        Math.round(100 * model.trips[0] / (model.trips[0] + model.trips[1])) + '%');
      reveal('ant-reveal');
      reveal('bridge-comparison');
    }, draw, readout, () => statusButton('ant-play', sim, done));

    function applyMode() {
      const garden = mode === 'garden';
      canvas.toggleAttribute('data-editable', garden);
      canvas.tabIndex = garden ? 0 : -1;
      canvas.setAttribute('role', garden ? 'application' : 'img');
      if (garden) canvas.setAttribute('aria-describedby', 'garden-hint');
      else canvas.removeAttribute('aria-describedby');
      $('bridge-tags').hidden = garden;
      $('garden-tools').hidden = !garden;
      $('garden-challenge').hidden = !garden;
      $('ant-sliders').hidden = mode === 'plain';
      $('ant-data').hidden = garden || (guess === null && !opened);
      toggleGroup('[data-ant-mode]', 'antMode', mode);
      say('ant-caption', garden ? text.gardenCaption : mode === 'plain' ? text.plainCaption : nativeCaption);
      if (garden) {
        showCursor = false;
        hide('garden-position');
        say('garden-status', text.gardenKeys);
      }
    }

    function reset(to, start = false, resetControls = false) {
      sim.stop();
      mode = to;
      done = false;
      model = mode === 'garden' ? new M.Garden() : new M.Bridges(mode === 'trail');
      if (resetControls) {
        guess = null;
        opened = false;
        cursor = M.gardenW * 9 + 15;
        tool = 'food';
        toggleGroup('[data-tool]', 'tool', tool);
        $('garden-pad').open = false;
        $('ant-sliders').open = false;
        $('fade').value = 3;
        $('scent-spread').value = 2;
        for (const id of ['fade','scent-spread']) $(id).dispatchEvent(new Event('input'));
        for (const id of ['scent-on','scent-off']) write($(id), '—');
        $('ant-more').open = false;
        hide('ant-reveal');
      }
      applyMode();
      $('ant-predict').hidden = guess !== null || opened;
      $('ant-run-actions').hidden = guess === null && !opened;
      say('ant-feedback', mode === 'garden' ? text.antGarden : start ? text.antWaiting : null);
      sim.refresh();
      if (start) sim.play(mode === 'garden' ? 55 : 82);
    }

    all('[data-ant-guess]').forEach(button => button.onclick = () => {
      guess = Number(button.dataset.antGuess);
      reset('trail', true);
      seeMap(canvas);
      focus('ant-play');
    });
    all('[data-ant-mode]').forEach(button => button.onclick = () => {
      guess = null;
      reset(button.dataset.antMode, true);
      if (mode === 'garden') {
        seeMap(canvas);
        focus('ants-canvas');
      } else {
        seeMap(canvas);
        focus('ant-play');
      }
    });
    $('ant-tune').onclick = () => {
      reset(mode, true);
      seeMap(canvas);
      focus('ant-play');
    };
    for (const id of ['fade', 'scent-spread']) $(id).addEventListener('change', () => {
      if (mode !== 'garden' && !sim.running) say('ant-feedback', text.antTuned);
    });
    $('ant-play').onclick = () => {
      if (sim.running) { sim.stop(); return; }
      if (done) { reset(mode, true); return; }
      sim.play(65);
    };
    $('ant-reset').onclick = () => { reset('trail', false, true); all('[data-ant-guess]')[0].focus(); };
    all('[data-tool]').forEach(button => button.onclick = () => {
      tool = button.dataset.tool;
      toggleGroup('[data-tool]', 'tool', tool);
    });

    const placements = { food: text.placedFood, rock: text.placedRock, erase: text.erased };
    function edit() {
      showCursor = true;
      const unavailable = cursor === M.nest ? text.nestSquare : tool === 'erase' ? text.emptySquare : text.blocked;
      say('garden-status', model.edit(cursor, tool) ? placements[tool] : unavailable);
      cursorStatus();
      sim.refresh();
    }
    canvas.addEventListener('click', event => {
      if (mode !== 'garden') return;
      const rect = canvas.getBoundingClientRect();
      const x = M.clamp(Math.floor((event.clientX - rect.left) / rect.width * M.gardenW), 0, M.gardenW - 1);
      const y = M.clamp(Math.floor((event.clientY - rect.top) / rect.height * M.gardenH), 0, M.gardenH - 1);
      cursor = y * M.gardenW + x;
      edit();
    });
    const keys = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
    function cursorStatus() {
      if (!showCursor || mode !== 'garden') return;
      const x = cursor % M.gardenW + 1, y = Math.floor(cursor / M.gardenW) + 1;
      write($('garden-column'), x);
      write($('garden-row'), y);
      reveal('garden-position');
    }
    function moveCursor(key) {
      const [dx, dy] = keys[key];
      const x = M.clamp(cursor % M.gardenW + dx, 0, M.gardenW - 1);
      const y = M.clamp(Math.floor(cursor / M.gardenW) + dy, 0, M.gardenH - 1);
      cursor = y * M.gardenW + x;
      showCursor = true;
      cursorStatus();
      draw(1);
    }
    canvas.addEventListener('focus', () => {
      if (mode !== 'garden') return;
      showCursor = true;
      cursorStatus();
      draw(1);
    });
    all('[data-direction]').forEach(button => button.onclick = () => moveCursor(button.dataset.direction));
    $('garden-apply').onclick = edit;
    canvas.addEventListener('keydown', event => {
      if (mode !== 'garden') return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        edit();
      } else if (keys[event.key]) {
        event.preventDefault();
        moveCursor(event.key);
      }
    });
    applyMode();
    sim.refresh();
  }

  function flockLab() {
    const canvas = $('flock-canvas'), view = Scene.canvasView(canvas, 660, 385);
    const firstFlight = 132;
    let model = new M.Flock(), guess = null, first = true, end = firstFlight;
    const names = ['separation', 'alignment', 'cohesion'];
    const presets = { birds: text.flockBirds, fish: text.flockFish, swarm: text.flockSwarm };
    const readings = names.map(id => value(id, ' / 10', text.scale));
    const sim = clock(canvas, 25, () => {
      model.step();
      if (model.ticks < end) return;
      sim.stop();
      if (!first) return;
      first = false;
      say('flock-feedback', guess === 'yes' ? text.flockYes : text.flockNo);
      reveal('flock-reveal');
    }, mix => view(Scene.sky, ctx => Scene.flock(ctx, model, mix), model.mode), () => {
      write($('flock-match'), model.match === null ? '—' : model.match + '%');
    }, () => statusButton('flock-play', sim, false));

    function choosePreset(name) {
      model = new M.Flock(name);
      names.forEach((id, i) => {
        $(id).value = model.rules[id];
        readings[i]();
      });
      toggleGroup('[data-flock-mode]', 'flockMode', name);
      updatePredator();
      sim.refresh();
    }
    function updatePredator() {
      say('predator', model.predator ? text.predatorOn : text.predatorOff);
    }
    function flyFor(steps) {
      end = model.ticks + steps;
      sim.play(steps);
    }
    for (const id of names) $(id).addEventListener('input', () => {
      model.rules[id] = Number($(id).value);
      toggleGroup('[data-flock-mode]', 'flockMode', '');
      say('flock-feedback', text.flockRule);
      if (!sim.running) {
        model.step();
        model.measure();
        sim.refresh();
      }
    });
    for (const id of names) $(id).addEventListener('change', () => flyFor(72));
    all('[data-flock-guess]').forEach(button => button.onclick = () => {
      guess = button.dataset.flockGuess;
      hide('flock-predict');
      reveal('flock-actions');
      say('flock-feedback', text.flockStart);
      flyFor(firstFlight);
      seeMap(canvas);
      focus('flock-play');
    });
    all('[data-flock-mode]').forEach(button => button.onclick = () => {
      const mode = button.dataset.flockMode;
      choosePreset(mode);
      say('flock-feedback', presets[mode]);
      flyFor(108);
      seeMap(canvas);
      focus('flock-play');
    });
    $('flock-play').onclick = () => sim.running ? sim.stop() : flyFor(first ? firstFlight - model.ticks : 108);
    $('flock-reset').onclick = () => {
      sim.stop();
      first = true;
      guess = null;
      choosePreset('birds');
      say('flock-feedback', null);
      $('flock-more').open = false;
      $('flock-tuning').open = false;
      hide('flock-reveal');
      hide('flock-actions');
      reveal('flock-predict');
      all('[data-flock-guess]')[0].focus();
    };
    $('predator').onclick = () => {
      model.predator = model.predator ? null : { x: 70, y: 190, oldX: 70, oldY: 190 };
      updatePredator();
      say('flock-feedback', model.predator ? text.predatorHere : text.predatorGone);
      sim.refresh();
      flyFor(83);
      seeMap(canvas);
      focus('flock-play');
    };
    choosePreset('birds');
  }

  function trafficLab() {
    const canvas = $('traffic-canvas'), view = Scene.canvasView(canvas, 660, 385);
    let model = new M.Traffic(), guess = null, done = false;
    const limit = 320;
    value('reaction', text.secondSuffix, text.seconds, v => Number(v).toFixed(1));
    const sim = clock(canvas, 20, () => {
      if (done) return;
      const wasFollowing = model.firstFollower !== null;
      model.step();
      if (!wasFollowing && model.firstFollower !== null) say('traffic-feedback', text.trafficPassed);
      if (model.ticks < limit) return;
      done = true;
      sim.stop();
      reveal('traffic-reveal');
      say('traffic-feedback', guess === 'back' ? text.trafficBack : guess === 'forward' ? text.trafficForward
        : model.peak < 4 ? text.trafficSmall : text.trafficLarge);
    }, mix => view(Scene.trafficGround, ctx => Scene.traffic(ctx, model, mix), 'traffic'), () => {
      write($('traffic-slow'), model.slow);
      write($('traffic-peak'), model.peak);
    }, () => statusButton('traffic-play', sim, done));

    function start(guessValue) {
      sim.stop();
      if (done) write($('traffic-prior'), model.peak);
      guess = guessValue;
      done = false;
      model = new M.Traffic(Number($('reaction').value));
      hide('traffic-predict');
      reveal('traffic-actions');
      say('traffic-feedback', text.trafficStart);
      sim.refresh();
      sim.play(70);
    }
    all('[data-traffic-guess]').forEach(button => button.onclick = () => {
      start(button.dataset.trafficGuess);
      seeMap(canvas);
      focus('traffic-play');
    });
    $('traffic-again').onclick = () => { start(null); seeMap(canvas); focus('traffic-play'); };
    $('traffic-play').onclick = () => {
      if (sim.running) { sim.stop(); return; }
      if (done) { start(null); return; }
      sim.play(85);
    };
    $('traffic-reset').onclick = () => {
      sim.stop();
      done = false;
      $('reaction').value = 1.4;
      $('reaction').dispatchEvent(new Event('input'));
      model = new M.Traffic();
      write($('traffic-prior'), '—');
      say('traffic-feedback', null);
      $('traffic-more').open = false;
      hide('traffic-reveal');
      hide('traffic-actions');
      reveal('traffic-predict');
      sim.refresh();
      all('[data-traffic-guess]')[0].focus();
    };
    sim.refresh();
  }

  function cooperationLab() {
    const name = { share: text.dealShare, keep: text.dealKeep, copy: text.dealCopy };
    const gain = M.strategies.map(id => ({
      found: o('✦ You called it. ' + name[id].en + ' gained most.', '✦ 猜中了！“' + name[id].zh + '”的占比涨得最多。'),
      shown: o(name[id].en + ' gained the most this round.', '这轮，“' + name[id].zh + '”的占比涨得最多。')
    }));
    const dots = Array.from({ length: M.rounds }, () => document.createElement('i'));
    $('deal-rounds').replaceChildren(...dots);
    let opponent = 'keep', played = [M.round('copy', 'keep')];
    let mix = [1/3, 1/3, 1/3], generation = 0;
    function player(id, move) {
      const node = $(id);
      if (node.dataset.move === move && node.dataset.moveLang === Lab.lang) return;
      node.dataset.move = move;
      node.dataset.moveLang = Lab.lang;
      const icon = document.createElement('span'), word = document.createElement('span');
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = move === 'share' ? '◇' : '◆';
      word.textContent = L(text[move]);
      node.replaceChildren(icon, word);
    }
    function display() {
      say('deal-name', name[opponent]);
      const last = played.at(-1);
      player('deal-move-a', last.a);
      player('deal-move-b', last.b);
      write($('deal-round'), played.length);
      write($('deal-score-a'), played.reduce((sum, r) => sum + r.pointsA, 0));
      write($('deal-score-b'), played.reduce((sum, r) => sum + r.pointsB, 0));
      dots.forEach((dot, i) => dot.classList.toggle('on', i < played.length));
      say('deal-next', played.length >= M.rounds ? text.dealAgain : text.dealNext);
      toggleGroup('[data-opponent]', 'opponent', opponent);
    }
    function popDisplay() {
      write($('pop-generation'), generation);
      all('.population-track i').forEach((part, i) => part.style.width = mix[i] * 100 + '%');
      M.strategies.forEach((id, i) => write($('pop-' + id), (mix[i] * 100).toFixed(1) + '%'));
    }
    function newMatch() {
      played = [M.round('copy', opponent)];
      say('deal-question', played[0].b === 'keep' ? text.dealPredictKeep : text.dealPredictShare);
      say('deal-feedback', text.dealNew);
      hide('deal-actions');
      reveal('deal-predict');
      display();
      $('deal-predict').querySelector('button').focus();
    }
    all('[data-deal-guess]').forEach(button => button.onclick = () => {
      const round = M.round('copy', opponent, played.at(-1));
      played.push(round);
      const right = button.dataset.dealGuess === round.a;
      say('deal-feedback', round.a === 'keep' ? (right ? text.dealYes : text.dealNo)
        : (right ? text.dealShareYes : text.dealShareNo));
      hide('deal-predict');
      reveal('deal-actions');
      reveal('deal-reveal');
      display();
      focus('deal-next');
    });
    $('deal-next').onclick = () => {
      if (played.length >= M.rounds) { newMatch(); return; }
      const round = M.round('copy', opponent, played.at(-1));
      played.push(round);
      say('deal-feedback', played.length >= M.rounds ? text.dealDone
        : round.a === 'keep' ? text.dealKeepNext : text.dealShareNext);
      display();
    };
    all('[data-opponent]').forEach(button => button.onclick = () => {
      opponent = button.dataset.opponent;
      newMatch();
    });
    const scenario = o('Imagine sharing chips or a bag of haw flakes. What will Copycat pick next?',
      '想象桌上有薯片或一袋山楂片。模仿派下一轮会怎么选？');
    // Dynamic questions keep the span intact for pinyin and read-aloud.
    delete $('deal-question').dataset.zh;
    $('deal-reset').onclick = () => {
      opponent = 'keep';
      newMatch();
      say('deal-question', scenario);
      say('deal-feedback', null);
      $('deal-more').open = false;
      $('pop-more').open = false;
      hide('deal-actions');
      hide('deal-reveal');
      reveal('deal-predict');
      resetPop([1/3, 1/3, 1/3]);
    };
    function resetPop(start, message = null) {
      generation = 0;
      mix = start;
      reveal('pop-predict');
      hide('pop-next');
      hide('pop-why');
      say('pop-feedback', message);
      all('.population-legend > div').forEach(node => node.classList.remove('pop-gain'));
      popDisplay();
    }
    function nextGeneration(guess) {
      const next = M.evolve(mix);
      const gains = next.map((share, i) => share - mix[i]);
      const best = Math.max(...gains);
      const leaders = gains.map(delta => best >= .0005 && Math.abs(delta - best) < 1e-10);
      const leader = leaders.indexOf(true);
      const matched = Boolean(guess && leaders[M.strategies.indexOf(guess)]);
      say('pop-feedback', leader < 0 ? text.popSteady : leaders.lastIndexOf(true) !== leader
        ? text.popTied : gain[leader][matched ? 'found' : 'shown']);
      if (guess) {
        hide('pop-predict');
        reveal('pop-next');
        reveal('pop-why');
        focus('pop-next');
      }
      generation++;
      mix = next;
      popDisplay();
      all('.population-legend > div').forEach((node, i) => {
        node.classList.toggle('pop-gain', leaders[i]);
      });
    }
    all('[data-pop-guess]').forEach(button => button.onclick = () => nextGeneration(button.dataset.popGuess));
    $('pop-next').onclick = () => nextGeneration();
    $('pop-compare').onclick = () => resetPop([.08, .07, .85], text.popCopycats);
    $('pop-reset').onclick = () => resetPop([1/3, 1/3, 1/3]);
    langUpdates.push(display);
    say('deal-question', scenario);
    display();
    popDisplay();
  }

  function outbreakLab() {
    const board = $('spread-empty'), left = Scene.canvasView(board, 280, 280);
    const right = Scene.canvasView($('spread-protected'), 280, 280);
    let baseline = new M.Spread(0), protectedGrid = new M.Spread(45);
    let done = false, guess = null, preview = false;
    const readCoverage = value('coverage', '%', text.percent);
    const sim = clock(board, 240, () => {
      if (done) return;
      baseline.step();
      protectedGrid.step();
      if (baseline.active || protectedGrid.active) return;
      done = true;
      sim.stop();
      reveal('spread-reveal');
      say('spread-feedback', baseline.total === protectedGrid.total ? text.spreadEven
        : guess === 'right' ? text.spreadWin : guess === 'same' ? text.spreadSurprise : text.spreadFewer);
    }, () => {
      left(null, ctx => Scene.spread(ctx, baseline));
      right(null, ctx => Scene.spread(ctx, protectedGrid));
    }, () => {
      write($('spread-step'), Math.max(baseline.ticks, protectedGrid.ticks));
      write($('spread-empty-count'), baseline.total);
      write($('spread-protected-count'), protectedGrid.total);
    }, () => statusButton('spread-play', sim, done));

    function prepare(picked) {
      sim.stop();
      done = false;
      guess = picked;
      baseline = new M.Spread(0);
      protectedGrid = new M.Spread(Number($('coverage').value));
      write($('spread-setting'), $('coverage').value + '%');
      write($('spread-covered-count'), protectedGrid.protectedCount);
      sim.refresh();
    }
    function run(picked) {
      prepare(picked);
      preview = false;
      hide('spread-predict');
      reveal('spread-actions');
      say('spread-feedback', text.spreadStart);
      sim.play(3);
    }
    all('[data-spread-guess]').forEach(button => button.onclick = () => {
      run(button.dataset.spreadGuess);
      seeMap(board);
      focus('spread-play');
    });
    $('coverage').addEventListener('input', () => {
      prepare(null);
      preview = true;
      say('spread-play', text.finished);
      say('spread-feedback', text.spreadPreview);
    });
    $('spread-again').onclick = () => { run(null); seeMap(board); focus('spread-play'); };
    $('spread-play').onclick = () => {
      if (sim.running) { sim.stop(); return; }
      if (done || preview) { run(null); return; }
      sim.play(4);
    };
    $('spread-reset').onclick = () => {
      sim.stop();
      $('coverage').value = 45;
      readCoverage();
      prepare(null);
      preview = false;
      say('spread-feedback', null);
      $('spread-more').open = false;
      hide('spread-reveal');
      hide('spread-actions');
      reveal('spread-predict');
      all('[data-spread-guess]')[0].focus();
    };
    sim.refresh();
  }

  function video(buttonId, hostId, videoId, title) {
    const button = $(buttonId), host = $(hostId);
    if (!button || !host) return;
    const watch = o(button.dataset.en ?? button.textContent, button.dataset.zh);
    delete button.dataset.zh;
    button.setAttribute('aria-controls', hostId);
    const source = autoplay => 'https://www.youtube-nocookie.com/embed/' + videoId
      + '?autoplay=' + Number(autoplay) + '&cc_load_policy=1&cc_lang_pref=' + Lab.lang
      + '&hl=' + (Lab.lang === 'zh' ? 'zh-Hans' : 'en');
    let frame, language = Lab.lang;
    say(buttonId, watch);
    button.setAttribute('aria-expanded', 'false');
    button.onclick = () => {
      if (frame) {
        host.replaceChildren();
        hide(hostId);
        frame = null;
        say(buttonId, watch);
        button.setAttribute('aria-expanded', 'false');
        return;
      }
      frame = document.createElement('iframe');
      frame.title = L(title);
      language = Lab.lang;
      frame.src = source(true);
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      host.append(frame);
      reveal(hostId);
      say(buttonId, text.closeMovie);
      button.setAttribute('aria-expanded', 'true');
    };
    langUpdates.push(() => {
      if (!frame) return;
      frame.title = L(title);
      if (language !== Lab.lang) {
        language = Lab.lang;
        frame.src = source(false);
      }
    });
  }

  const questions = [
    { q:o('Which is an example of emergence?', '哪一项属于涌现？'),
      options:[o('A flock turns as birds respond to neighbors.', '近邻互相影响，整群鸟一起转弯。'), o('One bird flies toward a tree.', '一只鸟飞向一棵树。'), o('A leader gives every bird a flight plan.', '领头的鸟给每只鸟发路线图。')],
      answer:0, explain:o('A group pattern grows from many small interactions.', '许多局部互动可以形成群体层面的规律。') },
    { q:o('Why can the short bridge attract more trips?', '为什么走短桥的次数可能更多？'),
      options:[o('Scouts measured the whole map.', '探路蚁测量了整张地图。'), o('Short trips refreshed scent sooner.', '短桥往返更快，气味补得更勤。'), o('The food moved toward the nest.', '食物自己朝蚁巢移动。')],
      answer:1, explain:o('Ants on shorter trips laid new scent sooner. More scent drew more ants.', '走短路的蚂蚁能更快回来留下气味。气味又吸引更多蚂蚁。') },
    { q:o('What makes the scent loop positive feedback?', '为什么气味循环属于正反馈？'),
      options:[o('Rain clears the trail.', '雨水冲掉痕迹。'), o('The ants spread out evenly.', '蚂蚁均匀散开。'), o('Following the scent helps make still more scent.', '跟着气味走，会让更多气味留在路上。')],
      answer:2, explain:o('The effect reinforces its own cause. Here, a strong trail gets stronger.', '结果反过来加强了原因。这里，浓气味招来更多蚂蚁，气味就更浓。') },
    { q:o('Which flocking rule matches a neighbor’s heading?', '哪条群体运动规则让个体朝近邻的方向飞？'),
      options:[o('Alignment', '对齐'), o('Separation', '分离'), o('Cohesion', '聚合')],
      answer:0, explain:o('Alignment matches headings. Separation adds space. Cohesion pulls neighbors closer.', '对齐让朝向相同。分离拉开距离。聚合让同伴靠近。') },
    { q:o('Why can a traffic jam move backward?', '为什么拥堵能向后移动？'),
      options:[o('Cars reverse around the ring.', '汽车沿环道倒着开。'), o('Each car behind brakes in turn.', '后面的车依次刹车。'), o('The ring road gets shorter.', '环形道路变短了。')],
      answer:1, explain:o('Each driver reacts to a smaller gap ahead. The reaction passes backward.', '司机发现前方车距变小就减速。这个反应依次向后传。') },
    { q:o('Copycat’s partner kept last round. What does Copycat do now?', '对手上一轮选了独占。模仿派这轮会怎么选？'),
      options:[o('Share.', '分享。'), o('Pick at random.', '随机选。'), o('Keep.', '独占。')],
      answer:2, explain:o('Copycat starts by sharing. Then it repeats the other player’s last move.', '模仿派先分享。之后照着对手上一轮的做法来。') },
    { q:o('What evolves in the snack tournament?', '在零食联赛里，什么会一代代演化？'),
      options:[o('The share of players using each strategy.', '使用各种策略的玩家占比。'), o('The value of a point.', '每一分的价值。'), o('The length of the round.', '每轮的时间。')],
      answer:0, explain:o('High-scoring strategies contribute more copies to the next generation.', '得分高的策略在下一代中会留下更多副本。') },
    { q:o('How can protection shrink the grid outbreak?', '为什么接种能让格子里的感染人数减少？'),
      options:[o('It shortens each step.', '每步的时间变短了。'), o('It cuts off some paths between neighbors.', '它截断了近邻之间的一些传播路线。'), o('It moves the first infected square.', '第一个感染格的位置变了。')],
      answer:1, explain:o('Some paths end at protected neighbors. Real-world protection depends on the vaccine and disease.', '有些传播路线遇到受保护的近邻就断了。实际保护程度取决于疫苗和疾病。') },
    { q:o('How can you test what alignment does?', '怎样检验对齐规则的作用？'),
      options:[o('Change every rule at once.', '一次改变所有规则。'), o('Look at just one bird.', '只看一只鸟。'), o('Change only alignment, then compare nearby headings.', '只改对齐强度，比较近邻的朝向。')],
      answer:2, explain:o('Keeping other settings fixed helps link the change to one rule.', '把其他设置固定下来，才能判断变化与哪条规则有关。') },
    { q:o('The ants form a trail without a leader. What is this called?', '蚁群不用带头的蚂蚁也能形成路线。这叫什么？'),
      options:[o('Self-organization', '自组织'), o('Vaccination', '接种'), o('Separation', '分离')],
      answer:0, explain:o('Each ant makes a local choice. Their choices organize the trail together.', '每只蚂蚁按附近的线索选路。许多蚂蚁的选择合起来形成路线。') }
  ];
  const rows = bilingual => bilingual.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  const pool = questions.flatMap(q => [q.q, ...q.options, q.explain]);
  const quizText = {
    found: o('✦ You spotted the rule.', '✦ 你找到了这条规则。'),
    look: o('Here’s the clue to look for.', '看看这条线索。'),
    answer: o('Answer', '答案'),
    yourPick: o('Your pick', '你的选择'),
    seeScore: o('See your score', '看看得分'),
    done: o('✦ Trail complete', '✦ 闯关完成'),
    score: o('Correct answers', '答对题数')
  };
  Lab.registerPool(rows(pool));

  function fieldQuiz() {
    const host = $('field-quiz');
    host.innerHTML = '<div class="qprog" aria-hidden="true"><div id="quiz-bar"></div></div>'
      + '<p id="quiz-count" class="quiz-count"></p><h3 id="quiz-prompt" class="qtext" tabindex="-1"></h3>'
      + '<div id="quiz-options" class="opts" role="group" aria-labelledby="quiz-prompt"></div>'
      + '<div id="quiz-response" class="quiz-response" role="status" aria-atomic="true" hidden>'
      + '<p id="quiz-verdict" class="feedback"></p><p id="quiz-explain" class="explain"></p></div>'
      + '<button type="button" class="field-primary" id="quiz-next" hidden></button>';
    let deck, index, score, picked, order;
    const length = 5;
    const next = $('quiz-next');
    function render() {
      const q = deck[index];
      $('quiz-bar').style.width = index * 100 / length + '%';
      const count = q ? Lab.fmt(Lab.UI.q, { n: index + 1, t: length })
        : L(quizText.score) + ' · ' + score + ' / ' + length;
      write($('quiz-count'), count);
      write($('quiz-prompt'), L(q ? q.q : quizText.done));
      const choices = $('quiz-options');
      choices.hidden = !q;
      if (!q) choices.replaceChildren();
      if (q) {
        const keepFocus = choices.contains(document.activeElement);
        const focusedChoice = document.activeElement.dataset.k;
        choices.replaceChildren(...order.map(key => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'opt';
          button.dataset.k = key;
          button.textContent = L(q.options[key]);
          if (picked !== null) {
            button.disabled = true;
            if (key === q.answer || key === picked) {
              const mark = document.createElement('span');
              mark.className = 'quiz-mark';
              mark.dataset.noread = '';
              mark.textContent = L(key === q.answer ? quizText.answer : quizText.yourPick);
              button.classList.add(key === q.answer ? 'right' : 'wrong');
              button.append(mark);
            }
          }
          button.onclick = () => {
            picked = key;
            score += Number(key === q.answer);
            render();
            focus('quiz-next');
          };
          return button;
        }));
        if (keepFocus && picked === null) choices.querySelector('[data-k="' + focusedChoice + '"]')?.focus();
      }
      const answered = q && picked !== null;
      $('quiz-response').hidden = !answered;
      if (answered) {
        write($('quiz-verdict'), L(picked === q.answer ? quizText.found : quizText.look));
        write($('quiz-explain'), L(q.explain));
      }
      next.hidden = Boolean(q && !answered);
      write(next, L(!q ? Lab.UI.again : index + 1 === length ? quizText.seeScore : Lab.UI.nextQ));
    }
    function setupRound() {
      picked = null;
      const q = deck[index];
      order = q ? Lab.shuffle(q.options.map((_, key) => key)) : [];
      render();
    }
    function start() {
      deck = Lab.shuffle(questions).slice(0, length);
      score = index = 0;
      setupRound();
    }
    next.onclick = () => {
      if (index === length) start();
      else { index++; setupRound(); }
      $('quiz-prompt').focus();
    };
    const counters = Array.from({ length }, (_, i) => ({
      en: Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', length),
      zh: Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', length)
    }));
    const scores = Array.from({ length: length + 1 }, (_, i) => ({
      en: quizText.score.en + ' · ' + i + ' / ' + length,
      zh: quizText.score.zh + ' · ' + i + ' / ' + length
    }));
    Lab.readAll(() => rows([...counters, ...scores, Lab.UI.again, Lab.UI.nextQ]));
    start();
    Lab.onLang(render);
  }

  Lab.ready(() => {
    all('#field output').forEach(node => node.setAttribute('aria-live', 'off'));
    const statics = all('#field [data-zh], .lab-nav [data-zh]').map(node => ({
      en: node.dataset.en ?? node.textContent, zh: node.dataset.zh
    }));
    const composed = all('.field-reveal > p, .field figcaption, .field-hero h1')
      .filter(block => block.querySelector('[data-zh]')).map(block => ({
        en: [...block.childNodes].map(el => el.dataset?.en ?? el.textContent).join(' ').replace(/\s+/g, ' ').trim(),
        zh: [...block.childNodes].map(el => el.dataset?.zh ?? el.textContent).join(' ').replace(/\s+/g, ' ').trim()
    }));
    const quizPool = new Set(pool);
    Lab.readAll(() => rows([...statics, ...composed, ...pairs.filter(pair => !quizPool.has(pair))]));
    antLab();
    flockLab();
    trafficLab();
    cooperationLab();
    outbreakLab();
    video('video-load', 'video-player', 'dedVszDI9aE', text.movie);
    video('road-video-load', 'road-video-player', 'Suugn-p5C1M', text.roadMovie);
    fieldQuiz();
    reduced.addEventListener('change', () => {
      for (const sim of simulations) {
        if (reduced.matches) {
          sim.stop();
          sim.refresh();
        } else {
          sim.status();
        }
      }
    });
    Lab.onLang(() => {
      for (const [id, pair] of localized) write($(id), L(pair));
      all('[data-label]').forEach(node => node.setAttribute('aria-label', L(aria[node.dataset.label])));
      all('[data-alt]').forEach(node => { node.alt = L(text[node.dataset.alt]); });
      for (const key of ['theme','voice']) {
        const button = document.querySelector('.lab-' + key);
        button.title = L(siteText[key]);
        button.setAttribute('aria-label', button.title);
      }
      write(document.querySelector('.lab-footer > p'), L(siteText.footer));
      // Coming-soon topics are excluded from shared lesson breadcrumbs until publication.
      if (!Lab.topic) {
        const crumb = document.querySelector('.lab-nav .crumb');
        if (crumb && !$('field-crumb')) {
          const tail = document.createElement('span');
          tail.id = 'field-crumb';
          tail.className = 't';
          tail.setAttribute('aria-current', 'page');
          crumb.append(tail);
        }
        if ($('field-crumb')) write($('field-crumb'), '/ ' + L(siteText.title));
        document.title = L(siteText.title) + ' · ' + L(Lab.UI.home);
      }
      langUpdates.forEach(update => update());
    });
  });
})();

