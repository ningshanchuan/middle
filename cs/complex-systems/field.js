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
    play: o('Play', '播放'),
    pause: o('Pause', '暂停'),
    step: o('Step forward', '走一步'),
    finished: o('Run again', '再跑一次'),
    plainCaption: o('Follow the two bridges. The ants choose without a scent trail.', '留意两座桥。蚂蚁选路时没有气味痕迹作指引。'),
    gardenCaption: o('Look for glowing scent dots between the nest and the cookie crumbs.', '找找蚁巢和饼干屑之间亮起的气味痕迹。'),
    gardenKeys: o('Use the arrow keys to choose a square. Press Enter or Space to edit.', '用方向键选格，按回车或空格编辑。'),
    placedFood: o('Food placed.', '放好了食物。'),
    placedRock: o('Rock placed.', '放好了石头。'),
    erased: o('Object removed. Any scent will fade over time.', '物体已移走。这里的气味会慢慢变淡。'),
    emptySquare: o('This square has no food or rock to remove.', '这一格没有可以移走的食物或石头。'),
    nestSquare: o('The nest stays here. Choose a different square.', '蚁巢留在原位。请换一格。'),
    blocked: o('That square is occupied. Try a nearby one.', '这一格有东西。试试旁边一格。'),
    predatorOn: o('Remove hawk', '移走鹰'),
    predatorOff: o('Add hawk', '放出鹰'),
    share: o('Share', '分享'),
    keep: o('Keep', '独占'),
    dealShare: o('Always Share', '总是分享'),
    dealKeep: o('Always Keep', '总是独占'),
    dealCopy: o('Copycat', '模仿派'),
    dealYou: o('You', '你'),
    dealReady: o('Ready', '准备出牌'),
    dealDone: o('Match complete', '牌局完成'),
    dealAgain: o('Replay this match', '重玩这一局'),
    dealNext: o('Flip the next round', '翻下一轮的牌'),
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
    opponents: o('Choose Copycat’s opponent', '给模仿派选一个对手'),
    'player-move': o('Make your move', '选择出牌')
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
      autoplay() {
        if (!reduced.matches) this.play(0);
      },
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
    let cursor = M.gardenW * 9 + 15, done = false, showCursor = false;
    const fade = $('fade'), spread = $('scent-spread');
    const readFade = value('fade', ' / 10', text.scale);
    const readSpread = value('scent-spread', ' / 10', text.scale);

    const draw = mix => {
      if (mode === 'garden') view(Scene.gardenGround, ctx => Scene.gardenAnts(ctx, model, mix, showCursor ? cursor : null), 'garden');
      else view(Scene.banks, ctx => Scene.bridgeAnts(ctx, model, mix), 'bridges');
    };
    const routeBars = all('.route-track i');
    const readout = () => {
      write($('ant-delivered'), model.delivered);
      if (mode === 'garden') return;
      const total = model.trips[0] + model.trips[1];
      model.trips.forEach((trips, index) => {
        write($(index ? 'long-count' : 'short-count'), trips);
        routeBars[index].style.setProperty('--share', (total ? trips * 100 / total : 0) + '%');
      });
    };
    const sim = clock(canvas, 23, () => {
      if (done) return;
      model.step(.002 + Number(fade.value) * .002, .08 + Number(spread.value) * .05);
      if (mode === 'garden' || model.ticks < 270) return;
      done = true;
      sim.stop();
      write($(mode === 'plain' ? 'scent-off' : 'scent-on'),
        Math.round(100 * model.trips[0] / (model.trips[0] + model.trips[1])) + '%');
    }, draw, readout, () => statusButton('ant-play', sim, done));

    function selectMode(to) {
      sim.stop();
      mode = to;
      done = false;
      const garden = mode === 'garden';
      model = garden ? new M.Garden() : new M.Bridges(mode === 'trail');
      canvas.toggleAttribute('data-editable', garden);
      canvas.tabIndex = garden ? 0 : -1;
      canvas.setAttribute('role', garden ? 'application' : 'img');
      if (garden) canvas.setAttribute('aria-describedby', 'garden-hint');
      else canvas.removeAttribute('aria-describedby');
      $('bridge-tags').hidden = garden;
      $('garden-tools').hidden = !garden;
      $('ant-sliders').hidden = mode === 'plain';
      $('ant-data').hidden = garden;
      $('bridge-comparison').hidden = garden;
      toggleGroup('[data-ant-mode]', 'antMode', mode);
      say('ant-caption', garden ? text.gardenCaption : mode === 'plain' ? text.plainCaption : nativeCaption);
      showCursor = false;
      if (garden) {
        say('garden-status', text.gardenKeys);
        cursorStatus();
      }
      sim.refresh();
      sim.autoplay();
    }

    all('[data-ant-mode]').forEach(button => button.onclick = () => selectMode(button.dataset.antMode));
    for (const input of [fade, spread]) input.addEventListener('input', () => {
      if (done) selectMode(mode);
      if (!sim.running) {
        sim.tick();
        sim.refresh();
      }
    });
    $('ant-play').onclick = () => {
      if (sim.running) sim.stop();
      else if (done) {
        selectMode(mode);
        if (reduced.matches) sim.play(30);
      } else sim.play(30);
    };
    $('ant-reset').onclick = () => {
      cursor = M.gardenW * 9 + 15;
      tool = 'food';
      toggleGroup('[data-tool]', 'tool', tool);
      fade.value = 3;
      spread.value = 2;
      readFade();
      readSpread();
      for (const id of ['scent-on', 'scent-off']) write($(id), '—');
      selectMode(mode);
    };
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
      if (mode !== 'garden') return;
      const x = cursor % M.gardenW + 1, y = Math.floor(cursor / M.gardenW) + 1;
      write($('garden-column'), x);
      write($('garden-row'), y);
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
    selectMode('trail');
  }

  function flockLab() {
    const canvas = $('flock-canvas'), view = Scene.canvasView(canvas, 660, 385);
    const names = ['separation', 'alignment', 'cohesion'];
    const readings = names.map(id => value(id, ' / 10', text.scale));
    let model;
    const sim = clock(canvas, 25, () => model.step(),
      mix => view(Scene.sky, ctx => Scene.flock(ctx, model, mix), model.mode), () => {
        write($('flock-match'), model.match === null ? '—' : model.match + '%');
      }, () => statusButton('flock-play', sim, false));

    function updatePredator() {
      say('predator', model.predator ? text.predatorOn : text.predatorOff);
    }
    function choosePreset(name) {
      model = new M.Flock(name);
      for (let i = 0; i < 32; i++) model.step();
      names.forEach((id, i) => {
        $(id).value = model.rules[id];
        readings[i]();
      });
      toggleGroup('[data-flock-mode]', 'flockMode', name);
      updatePredator();
      sim.refresh();
      sim.autoplay();
    }
    for (const id of names) $(id).addEventListener('input', () => {
      model.rules[id] = Number($(id).value);
      toggleGroup('[data-flock-mode]', 'flockMode', '');
      if (!sim.running) {
        sim.play(8);
      }
    });
    all('[data-flock-mode]').forEach(button => button.onclick = () => choosePreset(button.dataset.flockMode));
    $('flock-play').onclick = () => sim.running ? sim.stop() : sim.play(12);
    $('flock-reset').onclick = () => choosePreset('birds');
    $('predator').onclick = () => {
      model.predator = model.predator ? null : { x: 70, y: 190, oldX: 70, oldY: 190 };
      updatePredator();
      sim.refresh();
      if (!sim.running) sim.play(6);
    };

    function guide(x, y, held) {
      x = M.clamp(x, 8, M.worldW - 8);
      y = M.clamp(y, 8, M.worldH - 8);
      model.predator = { x, y, oldX: x, oldY: y, held };
      updatePredator();
      if (!sim.running) sim.play(6);
      sim.refresh();
    }
    function point(event) {
      const rect = canvas.getBoundingClientRect();
      guide((event.clientX - rect.left) / rect.width * M.worldW,
        (event.clientY - rect.top) / rect.height * M.worldH, true);
    }
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.focus({ preventScroll: true });
      canvas.setPointerCapture(event.pointerId);
      point(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (canvas.hasPointerCapture(event.pointerId) && model.predator) point(event);
    });
    canvas.addEventListener('lostpointercapture', () => {
      if (model.predator && !reduced.matches) model.predator.held = false;
    });
    const keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    canvas.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        $('predator').click();
      } else if (keys[event.key]) {
        event.preventDefault();
        const [dx, dy] = keys[event.key];
        const { x, y } = model.predator ?? { x: M.worldW / 2, y: M.worldH / 2 };
        guide(x + dx * 28, y + dy * 28, true);
      }
    });
    choosePreset('birds');
  }

  function trafficLab() {
    const canvas = $('traffic-canvas'), view = Scene.canvasView(canvas, 660, 385);
    const delay = $('reaction');
    const readDelay = value('reaction', text.secondSuffix, text.seconds, v => Number(v).toFixed(1));
    let model, done = false, lastPeak = '—';
    const sim = clock(canvas, 20, () => {
      if (done) return;
      model.step();
      if (model.ticks < 320) return;
      done = true;
      lastPeak = model.peak;
      sim.stop();
    }, mix => view(Scene.trafficGround, ctx => Scene.traffic(ctx, model, mix), 'traffic'), () => {
      write($('traffic-slow'), model.slow);
      write($('traffic-peak'), model.peak);
    }, () => statusButton('traffic-play', sim, done));

    function start(advance = false) {
      sim.stop();
      write($('traffic-prior'), lastPeak);
      done = false;
      model = new M.Traffic(Number(delay.value));
      sim.refresh();
      if (advance) sim.play(32);
      else sim.autoplay();
    }
    delay.addEventListener('input', () => start());
    $('traffic-again').onclick = () => start(true);
    $('traffic-play').onclick = () => {
      if (sim.running) sim.stop();
      else if (done) start(true);
      else sim.play(32);
    };
    $('traffic-reset').onclick = () => {
      lastPeak = '—';
      delay.value = 1.4;
      readDelay();
      start();
    };
    start();
  }

  function cooperationLab() {
    let opponent = 'keep', played = [], generation = 0, mix;
    const opponentNames = { share: text.dealShare, keep: text.dealKeep, copy: text.dealCopy, manual: text.dealYou };
    const tokens = ['deal-move-a', 'deal-move-b'].map(id => $(id));
    const startingShare = $('pop-start');
    const readShare = value('pop-start', '%', text.percent, v => v === '33' ? '33⅓' : v);
    const roundDots = Array.from({ length: M.rounds }, () => document.createElement('i'));
    const segments = all('.population-track i');
    $('deal-rounds').append(...roundDots);
    delete $('deal-next').dataset.zh;

    function display() {
      const round = played.at(-1);
      const complete = played.length === M.rounds;
      const manual = opponent === 'manual';
      [round?.a, round?.b].forEach((move, i) => {
        const token = tokens[i];
        if (move) token.dataset.move = move;
        else delete token.dataset.move;
        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = move === 'share' ? '↔' : move === 'keep' ? '◆' : '·';
        const label = document.createElement('span');
        label.textContent = L(move ? text[move] : text.dealReady);
        token.replaceChildren(icon, label);
      });
      write($('deal-name'), L(opponentNames[opponent]));
      write($('deal-score-a'), played.reduce((sum, r) => sum + r.pointsA, 0));
      write($('deal-score-b'), played.reduce((sum, r) => sum + r.pointsB, 0));
      write($('deal-round'), played.length);
      write($('deal-symbol'), complete ? '★' : '↔');
      say('deal-status', complete ? text.dealDone : null);
      roundDots.forEach((dot, i) => dot.classList.toggle('on', i < played.length));
      toggleGroup('[data-opponent]', 'opponent', opponent);
      $('deal-next').hidden = manual && !complete;
      $('deal-manual').hidden = !manual || complete;
      say('deal-next', complete ? text.dealAgain : text.dealNext);
    }
    function newMatch() {
      played = opponent === 'manual' ? [] : [M.round('copy', opponent)];
      display();
    }
    function flip(move) {
      played.push(M.round('copy', move, played.at(-1)));
      display();
      if (played.length === M.rounds && opponent === 'manual') focus('deal-next');
    }
    $('deal-next').onclick = () => {
      if (played.length === M.rounds) {
        newMatch();
        if (opponent === 'manual') all('[data-deal-move]')[0].focus();
      } else flip(opponent);
    };
    $('deal-reset').onclick = newMatch;
    all('[data-opponent]').forEach(button => button.onclick = () => {
      opponent = button.dataset.opponent;
      newMatch();
    });
    all('[data-deal-move]').forEach(button => button.onclick = () => flip(button.dataset.dealMove));
    langUpdates.push(display);
    newMatch();

    function popDisplay(previous = mix) {
      mix.forEach((share, i) => {
        const output = $('pop-' + M.strategies[i]);
        write(output, (share * 100).toFixed(1) + '%');
        output.parentElement.classList.toggle('pop-gain', share - previous[i] >= .0005);
        segments[i].style.width = share * 100 + '%';
      });
      write($('pop-generation'), generation);
    }
    function setMix(start, slider) {
      mix = start;
      generation = 0;
      startingShare.value = slider;
      readShare();
      popDisplay();
    }
    function equalMix() {
      setMix([1 / 3, 1 / 3, 1 / 3], 33);
    }
    startingShare.addEventListener('input', () => {
      const v = Number(startingShare.value);
      const copy = v === 33 ? 1 / 3 : v / 100;
      const each = (1 - copy) / 2;
      setMix([each, each, copy], v);
    });
    $('pop-next').onclick = () => {
      const previous = mix;
      mix = M.evolve(mix);
      generation++;
      popDisplay(previous);
    };
    $('pop-compare').onclick = () => setMix([.08, .07, .85], 85);
    $('pop-reset').onclick = equalMix;
    equalMix();
  }

  function outbreakLab() {
    const board = $('spread-empty'), left = Scene.canvasView(board, 280, 280);
    const right = Scene.canvasView($('spread-protected'), 280, 280);
    const coverage = $('coverage');
    const readCoverage = value('coverage', '%', text.percent);
    let baseline, protectedGrid, done = false;
    const sim = clock(board, 285, () => {
      if (done) return;
      baseline.step();
      protectedGrid.step();
      if (baseline.active || protectedGrid.active) return;
      done = true;
      sim.stop();
    }, () => {
      left(null, ctx => Scene.spread(ctx, baseline));
      right(null, ctx => Scene.spread(ctx, protectedGrid));
    }, () => {
      write($('spread-step'), Math.max(baseline.ticks, protectedGrid.ticks));
      write($('spread-empty-count'), baseline.total);
      write($('spread-protected-count'), protectedGrid.total);
      write($('spread-setting'), coverage.value + '%');
      write($('spread-covered-count'), protectedGrid.protectedCount);
    }, () => statusButton('spread-play', sim, done));

    function start() {
      sim.stop();
      done = false;
      baseline = new M.Spread(0);
      protectedGrid = new M.Spread(Number(coverage.value));
      sim.refresh();
      sim.autoplay();
    }
    coverage.addEventListener('input', start);
    $('spread-play').onclick = () => {
      if (sim.running) sim.stop();
      else {
        if (done) start();
        sim.play(1);
      }
    };
    $('spread-reset').onclick = () => {
      coverage.value = 45;
      readCoverage();
      start();
    };
    start();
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
    const statics = all('#field [data-zh], .lab-nav [data-zh]').filter(node => !node.closest('[data-noread]')).map(node => ({
      en: node.dataset.en ?? node.textContent, zh: node.dataset.zh
    }));
    const quizPool = new Set(pool);
    Lab.readAll(() => rows([...statics, ...pairs.filter(pair => !quizPool.has(pair))]));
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
      document.querySelector('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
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

