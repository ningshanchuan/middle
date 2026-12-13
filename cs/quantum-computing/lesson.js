(() => {
  'use strict';

  // Supply the direct URL's breadcrumb when the lesson is previewed with an older catalog.
  const subject = window.LAB_CATALOG?.find(entry => entry.id === 'cs');
  const topic = subject?.soon?.find(entry => entry.id === 'quantum-computing');
  if (topic) subject.topics = subject.all.filter(entry => !entry.soon || entry === topic);

  const $ = Lab.$;
  const $$ = Lab.$$;
  const t = (en, zh) => ({ en, zh });
  const l = Lab.L;
  const text = (selector, copy) => { $(selector).textContent = l(copy); };
  const show = (selector, visible) => { $(selector).hidden = !visible; };
  const bind = (selector, fn) => { $(selector).addEventListener('click', fn); };
  const buttons = (attribute, callback) => {
    $$(`button[data-${attribute}]`).forEach(button => {
      button.addEventListener('click', () => callback(button.getAttribute(`data-${attribute}`)));
    });
  };
  const pressed = (attribute, value) => {
    $$(`button[data-${attribute}]`).forEach(button => {
      button.setAttribute('aria-pressed', button.getAttribute(`data-${attribute}`) === value);
    });
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const number = value => value.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US');
  const joinCopy = (first, second) => t(`${first.en} ${second.en}`, `${first.zh}${second.zh}`);
  const percentage = value => `${Math.round(value * 1000) / 10}%`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const sample = probabilities => {
    let roll = Math.random();
    for (let i = 0; i < probabilities.length - 1; i++) {
      roll -= probabilities[i];
      if (roll < 0) return i;
    }
    return probabilities.length - 1;
  };
  const histogram = (probabilities, shots) => {
    const counts = probabilities.map(() => 0);
    for (let shot = 0; shot < shots; shot++) counts[sample(probabilities)]++;
    return counts;
  };
  const binary = (value, bits) => value.toString(2).padStart(bits, '0');
  const announce = (node, label) => node.setAttribute('aria-label', l(label));
  const pulse = node => {
    if (!reduceMotion.matches) node.animate([
      { transform: 'translateY(3px) scale(.94)' }, { transform: 'none' }
    ], { duration: 300, easing: 'cubic-bezier(.22,.75,.24,1)' });
  };

  const common = {
    chances: t('Reading chances', '各读数的几率'),
    measurements: t('Measurements', '测量结果'),
    circuitCounts: t('Circuit measurement counts', '电路测量次数'),
    exits: t('Photon counts by exit', '各出口的光子数'),
    left: t('Left', '左'), right: t('Right', '右'),
    shots: t('Fresh starts measured', '从头开始的测量次数'),
    step: t('Monster moves', '怪兽走过的步数'),
    empty: t('Empty', '空位'), remove: t('Remove gate', '移除门'),
    control: t('Control', '控制位'), target: t('Target', '目标位'),
    classic: t('Ordinary bit', '普通比特')
  };

  function drawBins(selector, labels, counts, group, trials, format = number) {
    const list = $(selector);
    announce(list, group);
    list.setAttribute('role', 'group');
    const total = trials ?? counts?.reduce((sum, count) => sum + count, 0) ?? 0;
    if (list.children.length !== labels.length) {
      list.replaceChildren(...labels.map(() => {
        const row = document.createElement('div');
        row.className = 'q-bin';
        row.setAttribute('role', 'img');
        row.innerHTML = '<span class="q-bin-label"></span><span class="q-bin-track"><i class="q-bin-bar"></i></span><b class="q-bin-count"></b>';
        return row;
      }));
    }
    labels.forEach((label, i) => {
      const row = list.children[i];
      const count = counts ? format(counts[i]) : '—';
      row.setAttribute('aria-label', `${label} · ${count}`);
      $('.q-bin-label', row).textContent = label;
      $('.q-bin-count', row).textContent = count;
      $('.q-bin-bar', row).style.transform = `scaleX(${total && counts ? counts[i] / total : 0})`;
    });
  }

  // X, H, Z and CNOT preserve real amplitudes from the all-zero start.
  const rootHalf = Math.SQRT1_2;
  function transform(gate, a, b) {
    if (gate === 'X') return [b, a];
    if (gate === 'Z') return [a, -b];
    return [(a + b) * rootHalf, (a - b) * rootHalf];
  }
  function evolve(wires, columns) {
    const state = repeat(2 ** wires, i => i === 0 ? 1 : 0);
    for (const column of columns) {
      for (const { gate, wire, target } of column) {
        const bit = 1 << (wires - 1 - wire);
        const targetBit = gate === 'CNOT' ? 1 << (wires - 1 - target) : 0;
        for (let i = 0; i < state.length; i++) {
          if (i & bit) continue;
          if (gate === 'CNOT') {
            const controlOn = i | bit;
            const targetOn = controlOn | targetBit;
            if (!(i & targetBit)) [state[controlOn], state[targetOn]] = [state[targetOn], state[controlOn]];
          } else {
            [state[i], state[i | bit]] = transform(gate, state[i], state[i | bit]);
          }
        }
      }
    }
    const probabilities = state.map(a => a * a);
    const sum = probabilities.reduce((total, p) => total + p, 0);
    return probabilities.map(p => p / sum);
  }

  function canvasView(selector, draw) {
    const canvas = $(selector);
    const ctx = canvas.getContext('2d');
    const paint = () => {
      if (!ctx || !canvas.clientWidth) return;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      draw(ctx, width, height);
    };
    new ResizeObserver(paint).observe(canvas);
    return paint;
  }

  function trace(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => { if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.stroke();
  }

  const mazeCopy = {
    experiment: t('Send a batch to compare counts with chances.', '发射一组光子，比较次数和几率。'),
    traveling: t('The waves rejoin before detection.', '两路光波先会合，再到探测器。'),
    left: t('★ All 64 photons reached the left detector.', '★ 64 个光子都到了左探测器。'),
    right: t('All 64 photons reached the right detector.', '64 个光子都到了右探测器。'),
    middle: t('Each photon triggered one detector. Try another batch at the same angle.', '每个光子只让一个探测器响一次。保持同一角度，再试一组。'),
    classic: t('Each exit has a 50% chance in this model, whatever the phase.', '在这个模型里，相位不影响出口几率。两边各有 50%。'),
    path: t('Follow the dot. It takes one path, then a random exit.', '跟着光点看。它只走一条路，再随机选一个出口。'),
    waves: t('Watch the waves rejoin. Compare the chances at the two detectors.', '看两路光波会合，再比较两侧的到达几率。'),
    pause: t('Pause motion', '暂停动画'),
    play: t('Play motion', '播放动画')
  };
  const maze = {
    phase: 180, mode: 'quantum', counts: null, feedback: 'experiment',
    motion: !reduceMotion.matches, visible: false, time: 0, launchAt: null, frame: 0,
    sampleSide: -1, sampleExit: 1
  };
  const mazeOdds = () => {
    const left = maze.mode === 'classical' ? .5 : maze.phase === 180 ? 0 : Math.cos(maze.phase * Math.PI / 360) ** 2;
    return [left, 1 - left];
  };

  const paintMaze = canvasView('#maze-canvas', (ctx, width, height) => {
    const x = width / 2;
    const split = height * .18;
    const merge = height * .76;
    const classical = maze.mode === 'classical';
    const odds = mazeOdds();
    const colors = ['#c9abff', '#91f6d9'];
    const arms = [-1, 1];
    const phase = maze.phase * Math.PI / 180;
    const swing = Math.min(10, width * .027);
    const preview = maze.launchAt == null;
    const cycle = preview ? (maze.time / 1450) % 1 : Math.min(1, (maze.time - maze.launchAt) / 650);
    const packet = Math.min(1, cycle / .76);
    const path = (side, f) => [x + side * x * .79 * Math.sin(Math.PI * f), split + f * (merge - split)];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#c7b5f0a8';
    trace(ctx, [[x, height * .035], [x, split]]);

    arms.forEach((side, index) => {
      const color = colors[index];
      const wave = f => {
        const [a, b] = path(side, f);
        const shift = side === 1 ? phase : 0;
        return [a + Math.sin(f * 10 * Math.PI + shift - maze.time / 105) * Math.sin(Math.PI * f) * swing, b];
      };
      ctx.strokeStyle = '#a99adb32';
      ctx.lineWidth = 5;
      trace(ctx, repeat(43, i => path(side, i / 42)));
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      if (classical) ctx.setLineDash([3, 7]);
      const points = repeat(81, i => classical ? path(side, i / 80) : wave(i / 80));
      ctx.shadowColor = color;
      ctx.shadowBlur = classical ? 0 : 11;
      trace(ctx, points);
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      const randomSide = preview ? arms[Math.floor(maze.time / 1450) % 2] : maze.sampleSide;
      if (cycle < .76 && (!classical || randomSide === side)) {
        const [a, b] = classical ? path(side, packet) : wave(packet);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(a, b, classical ? 4 : 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      const exitX = width * (index ? .75 : .25);
      const exitY = height * .94;
      const share = odds[index];
      ctx.globalAlpha = .22 + .78 * share;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5 + 3 * share;
      ctx.shadowColor = color;
      ctx.shadowBlur = 18 * share;
      trace(ctx, [[x, merge], [exitX, exitY]]);
      for (const radius of [8, 13]) {
        ctx.beginPath();
        ctx.arc(exitX, exitY, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!preview && cycle >= .76 && index === maze.sampleExit) {
        const progress = (cycle - .76) / .24;
        ctx.fillStyle = '#fff8ff';
        ctx.beginPath();
        ctx.arc(x + (exitX - x) * progress, merge + (exitY - merge) * progress, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
    });

    for (const y of [split, merge]) {
      ctx.fillStyle = '#f5ecff';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  });

  function renderMaze() {
    pressed('maze-mode', maze.mode);
    const classical = maze.mode === 'classical';
    const [left, right] = mazeOdds().map(percentage);
    const moving = maze.launchAt != null;
    $('#maze-left').textContent = left;
    $('#maze-right').textContent = right;
    $('#maze-phase').value = maze.phase;
    $('#phase-value').textContent = `${maze.phase}°`;
    $('#maze-launch').setAttribute('aria-disabled', String(moving));
    text('#maze-motion', mazeCopy[maze.motion ? 'pause' : 'play']);
    text('#maze-caption', mazeCopy[classical ? 'path' : 'waves']);
    text('#maze-feedback', mazeCopy[moving && !classical ? 'traveling' : maze.feedback]);
    drawBins('#maze-bins', [l(common.left), l(common.right)], moving ? null : maze.counts, common.exits, 64);
    paintMaze();
  }

  function syncMazeAnimation() {
    if (maze.frame) cancelAnimationFrame(maze.frame);
    maze.frame = 0;
    if (!maze.visible || !maze.motion || document.hidden) {
      if (maze.launchAt != null) {
        maze.launchAt = null;
        renderMaze();
      }
      return;
    }
    let previous = performance.now();
    const animate = now => {
      maze.time += Math.min(50, now - previous);
      previous = now;
      if (maze.launchAt != null && maze.time - maze.launchAt >= 650) {
        maze.launchAt = null;
        renderMaze();
      } else {
        paintMaze();
      }
      maze.frame = requestAnimationFrame(animate);
    };
    maze.frame = requestAnimationFrame(animate);
  }

  function setMaze(options) {
    Object.assign(maze, { counts: null, feedback: 'experiment', launchAt: null }, options);
    renderMaze();
  }

  buttons('maze-mode', mode => setMaze({ mode, sampleSide: -1 }));
  $('#maze-phase').addEventListener('input', event => setMaze({ phase: Number(event.target.value) }));
  bind('#maze-launch', () => {
    if (maze.launchAt != null) return;
    const chances = mazeOdds();
    maze.sampleExit = sample(chances);
    maze.counts = histogram(chances, 63);
    maze.counts[maze.sampleExit]++;
    maze.sampleSide = Math.random() < .5 ? -1 : 1;
    maze.feedback = maze.mode === 'classical' ? 'classic' : maze.phase === 0 ? 'left' : maze.phase === 180 ? 'right' : 'middle';
    if (maze.visible && maze.motion && !document.hidden) maze.launchAt = maze.time;
    renderMaze();
  });
  bind('#maze-reset', () => setMaze({ phase: 180, mode: 'quantum' }));
  bind('#maze-motion', () => {
    maze.motion = !maze.motion;
    syncMazeAnimation();
    renderMaze();
  });
  new IntersectionObserver(([entry]) => {
    maze.visible = entry.isIntersecting;
    syncMazeAnimation();
  }).observe($('#maze-canvas'));
  document.addEventListener('visibilitychange', syncMazeAnimation);
  reduceMotion.addEventListener('change', event => {
    maze.motion = !event.matches;
    syncMazeAnimation();
    renderMaze();
  });

  const globeCopy = {
    ready: t('The bars count fresh starts. One reading moves the arrow to a pole.', '柱形图统计从头开始的测量。测一次，箭头就会停在一极。'),
    zero: t('You read 0. The arrow moved to the top.', '你读到 0。箭头转到了顶端。'),
    one: t('You read 1. The arrow moved to the bottom.', '你读到 1。箭头转到了底端。'),
    again: t('Same digit again. The first reading already left the arrow at a pole.', '又读到了同一个数字。第一次测量已把箭头留在一极。'),
    batch: t('Each measurement used the starting angle. The arrow shows the last result.', '每次都从起始角度出发。箭头指向最后一次测量的结果。'),
    flip: t('X swaps the chances of 0 and 1.', 'X 交换了 0 和 1 的几率。'),
    h: t('H changes the arrow. Apply H again to reverse the change.', 'H 改变了箭头方向。再按一次 H，就能转回来。')
  };
  const globe = { state: [rootHalf, rootHalf], prepared: [rootHalf, rootHalf], counts: [0, 0], collapsed: false, feedback: 'ready', angle: Math.PI / 2 };
  let globeFrame = 0;
  const paintGlobe = canvasView('#qubit-canvas', (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) * .373;
    const tilt = .33;
    const project = (x, y, z) => [cx + r * (.92 * x + .392 * y), cy - r * (Math.cos(tilt) * z + Math.sin(tilt) * (.392 * x - .92 * y))];
    const glow = ctx.createRadialGradient(cx - r * .34, cy - r * .45, 3, cx, cy, r * 1.05);
    glow.addColorStop(0, '#6053a9b5');
    glow.addColorStop(.72, '#3c316dc4');
    glow.addColorStop(1, '#211a40');
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.strokeStyle = '#b9a6f783';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#beacf545';
    for (const latitude of [-Math.PI / 4, 0, Math.PI / 4]) {
      const band = Math.cos(latitude);
      trace(ctx, repeat(57, i => {
        const angle = Math.PI * i / 28;
        return project(band * Math.cos(angle), band * Math.sin(angle), Math.sin(latitude));
      }));
    }
    for (const longitude of [0, Math.PI / 3, 2 * Math.PI / 3]) {
      trace(ctx, repeat(57, i => {
        const angle = Math.PI * i / 28;
        return project(Math.cos(longitude) * Math.sin(angle), Math.sin(longitude) * Math.sin(angle), Math.cos(angle));
      }));
    }
    ctx.strokeStyle = '#b4c7efad';
    ctx.setLineDash([4, 5]);
    trace(ctx, [project(0, 0, -1.13), project(0, 0, 1.13)]);
    ctx.setLineDash([]);
    ctx.fillStyle = '#e3d6ff';
    for (const pole of [-1, 1]) {
      const [x, y] = project(0, 0, pole);
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
    const [x, y] = project(Math.sin(globe.angle), 0, Math.cos(globe.angle));
    const angle = Math.atan2(y - cy, x - cx);
    ctx.strokeStyle = '#a2f4d7';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#7ee9d2';
    ctx.shadowBlur = 16;
    trace(ctx, [[cx, cy], [x, y], [x - 12 * Math.cos(angle - .52), y - 12 * Math.sin(angle - .52)]]);
    trace(ctx, [[x, y], [x - 12 * Math.cos(angle + .52), y - 12 * Math.sin(angle + .52)]]);
    ctx.fillStyle = '#d0ffeb';
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });

  function moveGlobe() {
    const [a, b] = globe.state;
    const original = globe.angle;
    const target = Math.atan2(2 * a * b, a * a - b * b);
    const change = Math.atan2(Math.sin(target - original), Math.cos(target - original));
    cancelAnimationFrame(globeFrame);
    if (reduceMotion.matches || Math.abs(change) < .001) {
      globe.angle = target;
      paintGlobe();
      return;
    }
    const start = performance.now();
    const turn = now => {
      const progress = reduceMotion.matches ? 1 : Math.min(1, (now - start) / 480);
      globe.angle = original + change * (1 - (1 - progress) ** 3);
      paintGlobe();
      if (progress < 1) globeFrame = requestAnimationFrame(turn);
    };
    globeFrame = requestAnimationFrame(turn);
  }

  function renderGlobe() {
    const p0 = Math.min(1, globe.state[0] ** 2);
    $('#globe-zero').textContent = percentage(p0);
    $('#globe-one').textContent = percentage(1 - p0);
    text('#globe-feedback', globeCopy[globe.feedback]);
    const total = globe.counts[0] + globe.counts[1];
    drawBins('#globe-bins', ['0', '1'], total ? globe.counts : null, common.measurements);
    $('#globe-count').textContent = `${l(common.shots)} · ${number(total)}`;
  }

  function prepareGlobe(state, degrees, feedback) {
    Object.assign(globe, { state, prepared: state, counts: [0, 0], collapsed: false, feedback });
    $('#globe-angle').textContent = `${degrees}°`;
    $('#globe-tilt').value = degrees;
    moveGlobe();
    renderGlobe();
  }

  function tiltGlobe(degrees) {
    const halfAngle = degrees * Math.PI / 360;
    prepareGlobe([Math.cos(halfAngle), Math.sin(halfAngle)], degrees, 'ready');
  }

  buttons('globe-gate', gate => {
    const [a, b] = transform(gate, ...globe.state);
    const degrees = Math.round(Math.atan2(2 * a * b, a * a - b * b) * 180 / Math.PI);
    prepareGlobe([a, b], degrees, gate === 'X' ? 'flip' : 'h');
  });
  $('#globe-tilt').addEventListener('input', event => tiltGlobe(Number(event.target.value)));

  function readGlobe(shots) {
    const p = Math.min(1, (shots === 1 ? globe.state : globe.prepared)[0] ** 2);
    const firstRead = !globe.collapsed;
    let outcome = 0;
    for (let i = 0; i < shots; i++) {
      outcome = sample([p, 1 - p]);
      if (shots > 1 || firstRead) globe.counts[outcome]++;
    }
    globe.state = outcome === 0 ? [1, 0] : [0, 1];
    globe.collapsed = true;
    globe.feedback = shots > 1 ? 'batch' : !firstRead ? 'again' : outcome ? 'one' : 'zero';
    moveGlobe();
    renderGlobe();
  }

  bind('#measure', () => readGlobe(1));
  bind('#new-shots', () => readGlobe(32));
  bind('#globe-reset', () => tiltGlobe(90));
  function labelBit() {
    const button = $('#classical-bit');
    button.setAttribute('aria-label', `${l(common.classic)} · ${button.textContent}`);
  }
  bind('#classical-bit', () => {
    const button = $('#classical-bit');
    const on = button.textContent === '0';
    button.textContent = on ? '1' : '0';
    button.dataset.on = on;
    labelBit();
    pulse(button);
  });


  const gateNames = {
    H: t('Hadamard', '哈达玛门'), X: t('Flip', '翻转门'),
    Z: t('Phase flip', '相位翻转门'), CNOT: t('Controlled flip', '受控翻转门')
  };
  const missions = {
    fair: { wires: 1, gates: ['H', 'X'], goal: t('Try a single H to give 0 and 1 equal chances.', '试试只放一个 H，让 0 和 1 的几率相等。') },
    bell: { wires: 2, gates: ['H', 'X', 'CNOT'], goal: t('Make 00 and 11 equally likely. Start with H, then connect the wires with CNOT.', '让 00 和 11 等几率出现。先放 H，再用 CNOT 连起两根线。') },
    phase: { wires: 1, gates: ['H', 'Z'], goal: t('Run the two H gates, then slip a Z between them.', '先运行已有的两个 H，再把 Z 插在中间。') },
    free: { wires: 3, gates: ['H', 'X', 'Z', 'CNOT'], goal: t('Try for three matching digits. Start with H and two CNOT gates.', '试着让三个数字总是相同。先放一个 H，再放两个 CNOT。') }
  };
  const circuitCopy = {
    place: t('Pick a tile and tap a slot. You can also drag it.', '先选一块门，再点空格。也可以直接拖进去。'),
    drop: t('Choose an empty slot. Select the tile again to cancel.', '选一个空格。想取消，再点一下选中的门。'),
    occupied: t('That slot is busy. Try an empty one.', '这格已经有门了。换个空格试试。'),
    pickTarget: t('Now pick a target on another wire in the same column.', '再选一根线，把同一列的空格设为目标位。'),
    badTarget: t('Choose another wire in the same column, with a clear path between them.', '请选同一列的另一根线，两端之间要留空。'),
    noTarget: t('This column has no clear pair of slots. Try another column.', '这一列没有空着的成对位置。换一列试试。'),
    moreWires: t('CNOT needs two wires. Add another wire to use it.', 'CNOT 要用两根线。请先增加一根线。'),
    placed: t('Tile placed. Tap it again to remove it.', '门放好了。再点一下就能取掉它。'),
    removed: t('Gate removed. You can place a new tile there.', '门已移除。可以在这里放一块新门。'),
    reset: t('The board is clear. Put a gate on any empty slot.', '电路已清空。找个空格放一道门吧。'),
    edited: t('Run this circuit to see its new results.', '运行电路，看看新的结果。'),
    fairWin: t('★ Fair coin! Equal chances can still give slightly different counts.', '★ 公平硬币造好了！几率相同，次数仍可能略有不同。'),
    fairTry: t('This circuit gives one digit every time. Try a single H.', '这个电路每次都给出同一个数字。试试只放一个 H。'),
    bellWin: t('★ Bell pair! Each digit is random, and the two digits always match here.', '★ 你制备了贝尔对！每边的数字都是随机的，在这里测出的一对数字总相同。'),
    bellTry: t('Try H on the top wire. Next, use that wire to control a CNOT.', '先在第一根线上放 H，再用这根线控制后面的 CNOT。'),
    phaseWin: t('★ The final H turned Z’s hidden phase change into a visible 1.', '★ Z 悄悄改变了相位。最后一个 H 把这个变化变成了看得见的 1。'),
    phaseStart: t('Two H gates bring you back to 0. Try putting Z between them.', '两个 H 让结果回到 0。试试在它们中间放一个 Z。'),
    phaseTry: t('Try H, then Z, then H. Run once with Z and once without it.', '按 H、Z、H 的顺序放门。有 Z 和去掉 Z 各运行一次。'),
    freeWin: t('★ All three match. The only readings are 000 and 111, with equal chances.', '★ 三个数字每次都相同！只会等几率读出 000 或 111。'),
    freeRun: t('Each bar shows one reading. Change a gate to see the chances update.', '每一行对应一种读数。换一道门，看看几率怎样改变。'),
  };
  const circuit = {
    mission: 'fair', wires: 1, columns: [[{ gate: 'H', wire: 0 }], ...repeat(4, () => [])], selected: '', pending: null,
    counts: null, feedback: circuitCopy.edited, placing: circuitCopy.place
  };

  function circuitLabel(wire, column) {
    return Lab.lang === 'zh' ? `线路 ${wire + 1}，第 ${column + 1} 步` : `Wire ${wire + 1}, step ${column + 1}`;
  }
  function canSpan(column, from, to) {
    const min = Math.min(from, to);
    const max = Math.max(from, to);
    return from !== to && !circuit.columns[column].some(op => {
      const end = op.target ?? op.wire;
      return min <= Math.max(op.wire, end) && max >= Math.min(op.wire, end);
    });
  }
  function drawTray() {
    const tray = $('#gate-tray');
    const gates = missions[circuit.mission].gates;
    if ([...tray.children].map(button => button.dataset.gate).join() !== gates.join()) {
      tray.replaceChildren(...gates.map(gate => {
        const button = document.createElement('button');
        button.type = 'button';
        button.draggable = true;
        button.dataset.gate = gate;
        button.innerHTML = '<b></b> <span></span>';
        $('b', button).textContent = gate;
        button.addEventListener('click', () => chooseGate(gate));
        button.addEventListener('dragstart', event => {
          event.dataTransfer.effectAllowed = 'copy';
          event.dataTransfer.setData('text/plain', gate);
          chooseGate(gate, true);
        });
        button.addEventListener('dragend', () => $$('.q-slot[data-drag]').forEach(slot => delete slot.dataset.drag));
        return button;
      }));
    }
    [...tray.children].forEach(button => {
      const gate = button.dataset.gate;
      $('span', button).textContent = l(gateNames[gate]);
      button.setAttribute('aria-pressed', circuit.selected === gate);
    });
  }

  function drawWires() {
    const grid = $('#wire-grid');
    const focused = grid.contains(document.activeElement) ? document.activeElement.dataset.slot : '';
    grid.replaceChildren(...repeat(circuit.wires, wire => {
      const row = document.createElement('div');
      row.className = 'q-wire';
      const label = document.createElement('span');
      label.className = 'q-wire-label';
      label.textContent = '0';
      label.setAttribute('aria-hidden', 'true');
      row.append(label);
      circuit.columns.forEach((ops, column) => {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'q-slot';
        slot.dataset.slot = `${wire}-${column}`;
        const op = ops.find(op => wire >= Math.min(op.wire, op.target ?? op.wire) && wire <= Math.max(op.wire, op.target ?? op.wire));
        const pending = circuit.pending;
        let name = l(common.empty);
        if (op) {
          const control = op.gate === 'CNOT' && wire === op.wire;
          const target = op.gate === 'CNOT' && wire === op.target;
          slot.dataset.connect = op.target != null && wire < Math.max(op.wire, op.target);
          slot.dataset.filled = wire === op.wire || target;
          slot.textContent = control ? '●' : target ? '⊕' : wire === op.wire ? op.gate : '│';
          const end = control ? l(common.control) : target ? l(common.target) : '';
          name = `${op.gate} ${end} · ${l(common.remove)}`;
        } else {
          const chosen = pending && pending.column === column && pending.wire === wire;
          const candidate = pending && pending.column === column && canSpan(column, pending.wire, wire);
          slot.textContent = chosen ? '●' : candidate ? '⊕' : '·';
          if (candidate) {
            slot.dataset.target = true;
            name = `CNOT · ${l(common.target)}`;
          }
          if (chosen) name = `CNOT · ${l(common.control)}`;
        }
        slot.setAttribute('aria-label', `${circuitLabel(wire, column)} · ${name}`);
        slot.addEventListener('click', () => editSlot(wire, column, op));
        slot.addEventListener('dragover', event => {
          if (!circuit.selected || op) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
          slot.dataset.drag = true;
        });
        slot.addEventListener('dragleave', () => { delete slot.dataset.drag; });
        slot.addEventListener('drop', event => {
          delete slot.dataset.drag;
          if (!circuit.selected || op) return;
          event.preventDefault();
          if (event.dataTransfer.getData('text/plain') === circuit.selected) editSlot(wire, column, op);
        });
        row.append(slot);
      });
      return row;
    }));
    if (focused) $(`[data-slot="${focused}"]`, grid)?.focus({ preventScroll: true });
  }

  function renderCircuit() {
    pressed('mission', circuit.mission);
    show('#wire-controls', circuit.mission === 'free');
    $('#wire-count').value = circuit.wires;
    text('#circuit-goal', missions[circuit.mission].goal);
    text('#placing', circuit.placing);
    drawTray();
    drawWires();
    const labels = repeat(2 ** circuit.wires, value => binary(value, circuit.wires));
    drawBins('#circuit-odds', labels, evolve(circuit.wires, circuit.columns), common.chances, 1, percentage);
    drawBins('#circuit-bins', labels, circuit.counts, common.circuitCounts, 2048);
    text('#circuit-feedback', circuit.feedback);
  }

  function chooseGate(gate, fromDrag = false) {
    const previous = circuit.selected;
    circuit.pending = null;
    circuit.selected = previous === gate && !fromDrag ? '' : gate;
    circuit.placing = circuit.selected ? circuitCopy.drop : circuitCopy.place;
    if (circuit.selected === 'CNOT' && circuit.wires < 2) {
      circuit.selected = '';
      circuit.placing = circuitCopy.moreWires;
    }
    renderCircuit();
  }

  function editSlot(wire, column, op) {
    const { pending, selected, columns } = circuit;
    const ops = columns[column];
    if (pending) {
      if (column === pending.column && wire === pending.wire) {
        circuit.pending = null;
        circuit.placing = circuitCopy.drop;
      } else if (column === pending.column && canSpan(column, pending.wire, wire)) {
        ops.push({ gate: 'CNOT', wire: pending.wire, target: wire });
        commitCircuit('placed');
      } else {
        circuit.placing = circuitCopy.badTarget;
      }
    } else if (op && !selected) {
      ops.splice(ops.indexOf(op), 1);
      commitCircuit('removed');
    } else if (op) {
      circuit.placing = circuitCopy.occupied;
    } else if (selected === 'CNOT') {
      if (repeat(circuit.wires, to => canSpan(column, wire, to)).some(Boolean)) {
        circuit.pending = { wire, column };
        circuit.placing = circuitCopy.pickTarget;
      } else {
        circuit.placing = circuitCopy.noTarget;
      }
    } else if (selected) {
      ops.push({ gate: selected, wire });
      commitCircuit('placed');
    } else {
      circuit.placing = circuitCopy.place;
    }
    renderCircuit();
    if (circuit.pending && !pending) $(`.q-slot[data-target="true"]`)?.focus({ preventScroll: true });
  }

  function commitCircuit(result) {
    circuit.counts = null;
    circuit.selected = '';
    circuit.pending = null;
    circuit.feedback = circuitCopy.edited;
    circuit.placing = circuitCopy[result];
  }

  function loadCircuit(mission) {
    circuit.mission = mission;
    circuit.wires = missions[mission].wires;
    circuit.columns = repeat(5, () => []);
    if (mission === 'fair') circuit.columns[0].push({ gate: 'H', wire: 0 });
    if (mission === 'phase') [0, 2].forEach(column => circuit.columns[column].push({ gate: 'H', wire: 0 }));
    commitCircuit('place');
    renderCircuit();
  }

  function circuitResult(probabilities) {
    const near = (a, b) => Math.abs(a - b) < .000001;
    const balanced = near(probabilities[0], .5) && near(probabilities.at(-1), .5);
    if (circuit.mission === 'fair') return balanced ? circuitCopy.fairWin : circuitCopy.fairTry;
    if (circuit.mission === 'bell') return balanced ? circuitCopy.bellWin : circuitCopy.bellTry;
    if (circuit.mission === 'phase') {
      const sequence = circuit.columns.flat().map(op => op.gate).join('');
      if (sequence === 'HH') return circuitCopy.phaseStart;
      return sequence === 'HZH' ? circuitCopy.phaseWin : circuitCopy.phaseTry;
    }
    return circuit.wires === 3 && balanced ? circuitCopy.freeWin : circuitCopy.freeRun;
  }

  buttons('mission', mission => {
    if (circuit.mission !== mission) loadCircuit(mission);
  });
  $('#wire-count').addEventListener('change', event => {
    circuit.wires = Number(event.target.value);
    circuit.columns = repeat(5, () => []);
    commitCircuit('reset');
    renderCircuit();
  });
  $('#circuit').addEventListener('keydown', event => {
    if (event.defaultPrevented || event.key !== 'Escape' || !circuit.selected) return;
    const gate = circuit.selected;
    chooseGate(gate);
    $(`[data-gate="${gate}"]`)?.focus();
  });
  bind('#clear-circuit', () => {
    circuit.columns = repeat(5, () => []);
    commitCircuit('reset');
    renderCircuit();
  });
  bind('#run-circuit', () => {
    if (circuit.pending) {
      circuit.placing = circuitCopy.pickTarget;
      text('#placing', circuit.placing);
      $(`.q-slot[data-target="true"]`)?.focus({ preventScroll: true });
      return;
    }
    const probabilities = evolve(circuit.wires, circuit.columns);
    circuit.counts = histogram(probabilities, 2048);
    circuit.feedback = circuitResult(probabilities);
    renderCircuit();
  });

  const pairCopy = {
    match: t('The readings match.', '两边的读数相同。'),
    differ: t('The readings differ.', '两边的读数不同。'),
    entangled: t('Entangled', '纠缠态'),
    shared: t('Same start', '同数字起点'),
    matchCounts: t('Matches out of 32 pairs', '32 对中读数相同的次数'),
    tryCompare: t('Compare how often the two preparations match in this direction.', '比较两种准备方法在这个读数方向上有多少对相同。'),
    compareSide: t('Only the Bell pairs always match sideways. The other readings act like two separate coin tosses.', '侧向读数时，贝尔对总是相同。另一组的两个读数就像各自抛一次硬币。'),
    compareStraight: t('Both preparations match every time when read straight. Try reading sideways.', '直接读数时，两组每次都相同。试试侧向读数。')
  };
  const pair = { type: 'bell', basis: 'straight', outcome: 0, matches: null };
  const bellGates = [[{ gate: 'H', wire: 0 }], [{ gate: 'CNOT', wire: 0, target: 1 }]];
  const sideGates = [{ gate: 'H', wire: 0 }, { gate: 'H', wire: 1 }];
  const pairReading = digits => t(`A reads ${digits[0]}. B reads ${digits[1]}.`, `A 读出 ${digits[0]}。B 读出 ${digits[1]}。`);
  function pairOdds(type) {
    if (type === 'copy') return pair.basis === 'side' ? [.25, .25, .25, .25] : [.5, 0, 0, .5];
    return evolve(2, pair.basis === 'side' ? [...bellGates, sideGates] : bellGates);
  }
  function renderPair() {
    const digits = binary(pair.outcome, 2);
    const reading = pairReading(digits);
    const matches = digits[0] === digits[1];
    $('#coin-a').textContent = digits[0];
    $('#coin-b').textContent = digits[1];
    announce($('#pair-visual'), reading);
    pressed('pair-type', pair.type);
    pressed('pair-basis', pair.basis);
    $('#coins').dataset.side = pair.basis === 'side';
    $('#coins').dataset.match = matches;
    text('#pair-feedback', joinCopy(reading, matches ? pairCopy.match : pairCopy.differ));
    text('#pair-setting-feedback', pairCopy[pair.matches ? pair.basis === 'side' ? 'compareSide' : 'compareStraight' : 'tryCompare']);
    drawBins('#pair-bins', [l(pairCopy.entangled), l(pairCopy.shared)], pair.matches, pairCopy.matchCounts, 32);
  }
  function revealPair() {
    pair.outcome = sample(pairOdds(pair.type));
    renderPair();
    $$('.q-coin').forEach(pulse);
  }
  buttons('pair-type', type => {
    pair.type = type;
    revealPair();
  });
  buttons('pair-basis', basis => {
    if (pair.basis === basis) return;
    pair.basis = basis;
    pair.matches = null;
    revealPair();
  });
  bind('#reveal-coins', revealPair);
  bind('#test-pair-settings', () => {
    pair.matches = ['bell', 'copy'].map(type => {
      const counts = histogram(pairOdds(type), 32);
      return counts[0] + counts[3];
    });
    renderPair();
  });
  bind('#pair-reset', () => {
    Object.assign(pair, { type: 'bell', basis: 'straight', outcome: 0, matches: null });
    renderPair();
  });

  const noiseCopy = {
    demo: t('One tile flipped in each group. Two of the three still vote for 0.', '每组都翻了一张牌。三张中仍有两张投 0。'),
    reset: t('All four tiles hold 0. Try a random move.', '四张牌都显示 0。试试随机走一步。'),
    both: t('Both groups read 0.', '两组都读出 0。'),
    vote: t('The single tile reads 1. The three-tile vote still reads 0.', '单张牌读出 1，三张牌仍投出 0。'),
    single: t('The single tile reads 0. Two or more tiles make the vote read 1.', '单张牌读出 0。三张牌中至少两张是 1，所以投出 1。'),
    lost: t('Both groups read 1. Errors can build up between moves.', '两组都读出 1。错误会在多步之间积累。'),
    saved: t('0 · original', '0 · 原数字'),
    changed: t('1 · changed', '1 · 变了'),
    held: t('No tiles flipped.', '这一步没有翻牌。')
  };
  const noise = { time: 1, tiles: [1, 1, 0, 0], flipped: [0, 1], feedback: 'demo' };
  const tiles = repeat(4, i => {
    const chip = document.createElement('b');
    chip.className = 'q-tile';
    $(i ? '#triple-tiles' : '#solo-tile').append(chip);
    return chip;
  });
  const noiseReading = values => t(
    `Single tile: ${values[0]}. Three tiles: ${values.slice(1).join(', ')}.`,
    `单张牌：${values[0]}。三张牌：${values.slice(1).join('、')}。`
  );
  const voteOf = values => values.slice(1).filter(Boolean).length >= 2;
  const noiseResult = values => values[0] ? voteOf(values) ? 'lost' : 'vote' : voteOf(values) ? 'single' : 'both';

  function renderNoise() {
    tiles.forEach((tile, i) => {
      tile.textContent = noise.tiles[i];
      tile.dataset.flipped = noise.flipped.includes(i);
    });
    announce($('#noise-visual'), noiseReading(noise.tiles));
    const feedback = noiseCopy[noise.feedback];
    text('#noise-feedback', noise.time && !noise.flipped.length ? joinCopy(noiseCopy.held, feedback) : feedback);
    const saved = [noise.tiles[0] === 0, !voteOf(noise.tiles)];
    $$('.q-tile-result').forEach((result, i) => {
      result.dataset.safe = saved[i];
      result.textContent = l(saved[i] ? noiseCopy.saved : noiseCopy.changed);
    });
    const rate = $('#noise-rate').value;
    const p = Number(rate) / 100;
    $('#noise-value').textContent = `${rate}%`;
    $('#noise-vote-chance').textContent = `${+(100 * p * p * (3 - 2 * p)).toFixed(1)}%`;
    $('#monster').style.setProperty('--q-noise-level', Number(rate) / 50);
    $('#noise-clock').textContent = `${l(common.step)} · ${number(noise.time)}`;
  }

  function showNoiseMove() {
    renderNoise();
    pulse($('#monster'));
    noise.flipped.forEach(i => pulse(tiles[i]));
  }
  bind('#noise-step', () => {
    const rate = Number($('#noise-rate').value) / 100;
    noise.time++;
    noise.flipped = [];
    noise.tiles = noise.tiles.map((bit, i) => {
      if (Math.random() >= rate) return bit;
      noise.flipped.push(i);
      return 1 - bit;
    });
    noise.feedback = noiseResult(noise.tiles);
    showNoiseMove();
  });
  bind('#noise-demo', () => {
    Object.assign(noise, { time: 1, tiles: [1, 1, 0, 0], flipped: [0, 1], feedback: 'demo' });
    showNoiseMove();
  });
  bind('#noise-reset', () => {
    Object.assign(noise, { time: 0, tiles: [0, 0, 0, 0], flipped: [], feedback: 'reset' });
    renderNoise();
  });
  $('#noise-rate').addEventListener('input', renderNoise);


  const machines = {
    sycamore: {
      title: t('Sycamore', '悬铃木'),
      kind: t('United States · Superconducting chip', '美国 · 超导芯片'),
      story: t('Frank Arute and colleagues at Google ran circuits on 53 qubits. They collected readings from repeated runs.', '弗兰克·阿鲁特与谷歌同事用 53 个量子比特反复运行电路，收集读数。'),
      url: 'https://research.google/pubs/quantum-supremacy-using-a-programmable-superconducting-processor/'
    },
    jiuzhang: {
      title: t('Jiuzhang', '九章'), light: true,
      kind: t('China · Photonic experiment', '中国 · 光量子实验'),
      story: t('At USTC, Pan Jianwei’s team sent photons through a network of paths. Detectors recorded the exits.', '中国科学技术大学的潘建伟团队让光子穿过交错的光路。探测器记录光子从哪些出口出来。'),
      url: 'https://arxiv.org/abs/2012.01625'
    },
    zuchongzhi: {
      title: t('Zuchongzhi', '祖冲之'),
      kind: t('China · Superconducting chip', '中国 · 超导芯片'),
      story: t('The USTC-led team built a 66-qubit chip. Their sampling experiment used up to 56 qubits.', '中国科大牵头研制了 66 量子比特芯片。那次抽样实验最多用了 56 个量子比特。'),
      url: 'https://arxiv.org/abs/2106.14734'
    },
    willow: {
      title: t('Willow', 'Willow（柳树）'),
      kind: t('United States · Superconducting chip', '美国 · 超导芯片'),
      story: t('Google used its 105-qubit chip to test quantum memory. A larger error-correcting code lowered the memory error rate.', '谷歌用 105 量子比特芯片测试量子存储。规模更大的纠错编码降低了存储错误率。'),
      url: 'https://research.google/blog/making-quantum-error-correction-work/'
    },
    psi: {
      title: t('PsiQuantum’s light chips', 'PsiQuantum 的光子芯片'), light: true,
      kind: t('United States and United Kingdom · Photonic components', '美国与英国 · 光子元件'),
      story: t('The team tested components that create, guide, and detect light for quantum computing.', '团队测试了产生、引导和探测光子的元件。这些元件可用于光量子计算。'),
      url: 'https://arxiv.org/abs/2404.17570'
    },
    jiuzhang4: {
      title: t('Jiuzhang 4.0', '九章 4.0'), light: true,
      kind: t('China · Photonic experiment', '中国 · 光量子实验'),
      story: t('USTC reported detecting up to 3,050 photons in one sample. Its previous version reached 255.', '中国科大报告说，一次采样最多探测到 3,050 个光子。上一代的上限是 255 个。'),
      url: 'https://en.ustc.edu.cn/info/1007/5168.htm'
    }
  };
  const hardwareAlt = t('IBM quantum computer in a glass case, with stacked gold-colored cooling stages', '玻璃柜内的 IBM 量子计算机，可以看到一层层金色冷却部件');

  let machine = 'sycamore';
  function renderMachine() {
    const card = machines[machine];
    pressed('machine', machine);
    $('#machine-card').dataset.light = !!card.light;
    text('#machine-kind', card.kind);
    text('#machine-title', card.title);
    text('#machine-story', card.story);
    $('#machine-source').href = card.url;
    $('#hardware-image').alt = l(hardwareAlt);
  }
  buttons('machine', value => {
    machine = value;
    renderMachine();
    pulse($('.q-machine-art'));
  });

  const question = (q, right, second, third, explain) => ({ q, options: [right, second, third], answer: 0, explain });
  const quiz = [
    question(t('What can an ordinary bit hold at one time?', '一个普通比特在同一时刻能存什么？'),
      t('Either 0 or 1', '0 或 1 中的一个'), t('Both 0 and 1 together', '同时存 0 和 1'), t('Any number between 0 and 1', '0 到 1 之间任意一个数'),
      t('An ordinary bit is like a switch with two settings.', '普通比特就像只有两档的开关。')),
    question(t('The qubit arrow points sideways. What can one reading show?', '量子比特箭头指向侧面。测一次能读出什么？'),
      t('One digit, either 0 or 1', '一个数字：0 或 1'), t('Both digits in one reading', '一次读出两个数字'), t('Exactly one half', '恰好读出二分之一'),
      t('This superposition gives equal chances. Each measurement still gives one digit.', '这个叠加态给 0 和 1 相同的几率。每次测量仍只得到一个数字。')),
    question(t('You measure 1. Read the same qubit again right away. What happens in this model?', '第一次测到 1。按原来的方式马上再测一次。在这个模型里会怎样？'),
      t('You get 1 again.', '再次读出 1。'), t('You always get 0 next.', '下一次一定读出 0。'), t('You get another fair toss.', '再次得到一次公平的随机结果。'),
      t('The first reading left the arrow at the 1 pole. The second uses the same direction.', '第一次测量把箭头留在了 1 极。第二次仍从同一方向测量。')),
    question(t('Which gate takes a qubit from 0 to an equal superposition of 0 and 1?', '哪道门能让量子比特从 0 变成等几率的叠加态？'),
      t('H, the Hadamard gate', 'H，哈达玛门'), t('X, the flip gate', 'X，翻转门'), t('Z, the phase flip', 'Z，相位翻转门'),
      t('H takes the arrow from the top to the side. X moves it to the bottom.', 'H 把箭头从顶端转到侧面，X 则把箭头翻到底端。')),
    question(t('You built the Bell pair. Which pairs of digits can appear when you read both straight?', '你已制备贝尔对。两边都直接读数时，可能得到什么结果？'),
      t('00 and 11', '00 和 11'), t('01 and 10', '01 和 10'), t('00, 01, 10, and 11', '00、01、10 和 11'),
      t('The pair shares a quantum state. Each side is random, and the two readings match.', '这一对共享一个量子状态。每一边都是随机的，但两边的读数相同。')),
    question(t('What did the delay change in the light maze?', '在光路迷宫里，延迟改变了什么？'),
      t('Where the waves add or cancel', '两路波在哪里加强、在哪里抵消'), t('How many exits exist', '迷宫有几个出口'), t('Whether light can be measured', '光能不能被测量'),
      t('The shift changes where the waves cancel. Light can then leave by the other exit.', '相位差改变了两路波抵消的位置。光就能改走另一个出口。')),
    question(t('What can a fast quantum sampling experiment show?', '一次很快的量子抽样实验能说明什么？'),
      t('A quantum device can be fast on that particular task.', '这台量子设备能很快完成这一项特定任务。'), t('The device can run every program faster.', '这台设备能更快地运行所有程序。'), t('The device has no errors.', '这台设备完全不会出错。'),
      t('Speed depends on the task and method. Simulating molecules is one research goal.', '速度取决于任务与方法。模拟分子是量子计算的一个研究方向。')),
    question(t('All three tiles start at 0. Then two flip to 1. What does the vote read?', '三张牌一开始都是 0，两张翻成 1 后，投票结果是什么？'),
      t('1, because two of the three tiles show it', '1，因为三张中有两张是 1'), t('0, because that was the original digit', '0，因为最初的数字是 0'), t('The vote always reads 0 or 1 at random.', '投票总是随机读出 0 或 1。'),
      t('The vote follows the majority. Enough errors can change what the majority says.', '投票听多数牌的。出错的牌够多，就会改变多数结果。')),
    question(t('Which experiment used a network of light paths for its sampling task?', '哪台机器用纵横交错的光路来做抽样实验？'),
      t('Jiuzhang', '九章'), t('Sycamore', '悬铃木'), t('Willow', 'Willow（柳树）'),
      t('Jiuzhang uses photons. Sycamore and Willow use superconducting chips.', '九章用的是光子。悬铃木和 Willow 用的是超导芯片。'))
  ];

  const aria = {
    '#pair-types': t('Pair preparation', '制备方法'),
    '#pair-bases': t('Measurement direction', '读数方向'),
    '#qubit-canvas': t('Qubit globe', '量子球'),
    '#maze-canvas': t('Two light paths meeting at two detectors', '两路光会合后到达两个探测器'),
    '#missions': t('Circuit challenges', '电路挑战'),
    '#gate-tray': t('Gate tiles', '量子门积木'),
    '#wire-grid': t('Circuit wires', '电路线'),
    '#maze-modes': t('Maze rules', '迷宫规则'),
    '#timeline': t('Milestones', '里程碑')
  };
  const navLabels = {
    '.lab-voice': t('Read-aloud voice', '朗读声音'),
    '.lab-theme': Lab.UI.theme
  };
  const quizCopy = {
    correct: t('★ You found the answer.', '★ 答对了！'),
    incorrect: t('Here’s the answer.', '来看看正确答案。'),
    next: t('Next question', '下一题'),
    again: t('Play again', '再来一轮')
  };
  const fullscreenCopy = [t('Full screen', '全屏'), t('Exit full screen', '退出全屏')];
  const footerCopy = t('Enrichment · Computing systems and introductory quantum physics', '课外拓展 · 计算机系统与量子物理初步');

  // Include both languages and unopened branches in the read-aloud collection.
  const staticCopy = $$(':is(.q-hero, main) [data-zh]').filter(element => !element.closest('[data-noread]'))
    .map(element => t(element.dataset.en ?? element.textContent, element.dataset.zh));
  const pairPool = repeat(4, i => joinCopy(pairReading(binary(i, 2)), i === 0 || i === 3 ? pairCopy.match : pairCopy.differ));
  const noisePool = repeat(16, i => noiseReading(binary(i, 4).split('').map(Number)));
  const quizPool = quiz.flatMap(item => [item.q, ...item.options, item.explain,
    joinCopy(quizCopy.incorrect, item.options[item.answer])]);
  const asRows = copies => copies.flatMap(copy => ['en', 'zh'].map(lang => [
    Lab.speechNorm(copy[lang].replace(/★/g, ' ')), lang
  ]));
  const numberLabels = [
    ...repeat(65, i => i), ...repeat(8, i => binary(i, 3)), ...repeat(4, i => binary(i, 2)),
    ...repeat(73, i => `${(i - 36) * 5}°`),
    ...repeat(37, i => percentage(Math.cos(i * Math.PI / 72) ** 2)),
    ...repeat(33, i => percentage(i / 32)),
    ...repeat(11, i => `${+(100 * (i / 20) ** 2 * (3 - 2 * i / 20)).toFixed(1)}%`),
    '1,024', '2,048'
  ].map(value => t(String(value), String(value)));
  const navigationCopy = $$('[data-nav]').map(section => t(section.dataset.nav, section.dataset.navZh));
  Lab.readAll(() => asRows([
    ...staticCopy, ...Object.values(common), ...Object.values(aria), ...Object.values(navLabels), ...Object.values(globeCopy),
    ...numberLabels, ...fullscreenCopy, ...navigationCopy, footerCopy, hardwareAlt, ...Object.values(quizCopy),
    ...Object.entries(gateNames).map(([gate, name]) => t(`${gate} ${name.en}`, `${gate} ${name.zh}`)),
    ...Object.values(missions).map(mission => mission.goal), ...Object.values(circuitCopy),
    ...Object.values(pairCopy), ...Object.values(mazeCopy), ...Object.values(noiseCopy),
    ...Object.values(machines).flatMap(card => [card.title, card.kind, card.story])
  ]));
  Lab.readAll(() => [
    ...['.q-hero', 'main'].flatMap(selector => Lab.blockTexts?.($(selector)) || []),
    ...$$('.q-bin-count, #noise-clock, #globe-count, #quantum-quiz .qtext [data-noread]')
      .map(node => [Lab.speechNorm(node.textContent), Lab.lang])
  ]);
  if (Lab.collectAll) {
    const quizProgress = repeat(quiz.length, i => t(
      `Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`));
    const quizScores = repeat(quiz.length + 1, score => t(
      `🎉 Finished! You got ${score} of ${quiz.length} right.`, `🎉 完成！你答对了 ${score} / ${quiz.length} 题。`));
    const quietMoves = ['both', 'vote', 'single', 'lost'].map(key => joinCopy(noiseCopy.held, noiseCopy[key]));
    const counts = repeat(65, i => t(`${common.shots.en} · ${i}`, `${common.shots.zh} · ${i}`));
    Lab.registerPool(asRows([...pairPool, ...noisePool, ...quietMoves, ...counts, ...quizPool, ...quizProgress, ...quizScores]));
  }

  Lab.ready(() => {
    const footerNote = $('.lab-footer > p');
    if (footerNote) {
      footerNote.textContent = footerCopy.en;
      footerNote.dataset.zh = footerCopy.zh;
    }
    const quizBox = $('#quantum-quiz');
    Lab.quiz(quizBox, quiz, { count: quiz.length });
    const questionText = $('.qtext', quizBox);
    const feedback = $('.feedback', quizBox);
    const explanation = $('.explain', quizBox);
    const next = $('.qnext', quizBox);
    questionText.tabIndex = -1;
    feedback.id = 'quiz-feedback';
    feedback.setAttribute('role', 'status');
    explanation.id = 'quiz-explanation';
    next.setAttribute('aria-describedby', `${feedback.id} ${explanation.id}`);
    const updateQuizFeedback = () => {
      const answer = $('.opt.right', quizBox);
      if (answer) {
        if ($('.opt.wrong', quizBox)) {
          const cleanAnswer = answer.cloneNode(true);
          $$('rt, rp', cleanAnswer).forEach(annotation => annotation.remove());
          feedback.textContent = l(quizCopy.incorrect) + (Lab.lang === 'en' ? ' ' : '') + cleanAnswer.textContent;
        } else {
          feedback.textContent = l(quizCopy.correct);
        }
      }
      next.textContent = l(questionText.querySelector('small') ? quizCopy.next : quizCopy.again);
    };
    quizBox.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        updateQuizFeedback();
        next.focus();
      } else if (event.target === next) {
        updateQuizFeedback();
        questionText.focus();
      }
    });
    Lab.onLang(updateQuizFeedback);
  });
  Lab.onLang(() => {
    Object.entries(aria).forEach(([selector, label]) => announce($(selector), label));
    Object.entries(navLabels).forEach(([selector, label]) => {
      const button = $(selector);
      if (!button) return;
      button.title = l(label);
      announce(button, label);
    });
    labelBit();
    renderGlobe();
    renderCircuit();
    renderPair();
    renderMaze();
    renderNoise();
    renderMachine();
    if (document.documentElement.classList.contains('q-loading')) {
      window.LabPinyin?.refresh();
      document.documentElement.classList.remove('q-loading');
    }
  });
})();
