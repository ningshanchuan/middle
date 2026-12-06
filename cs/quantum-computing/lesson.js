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
    measurements: t('Measurements', '测量结果'),
    circuitCounts: t('Circuit measurement counts', '电路测量次数'),
    exits: t('Photon counts by exit', '各出口的光子数'),
    left: t('Left', '左'), right: t('Right', '右'),
    shots: t('Fresh starts measured', '从头开始的测量次数'),
    step: t('Monster moves', '怪兽走过的步数'),
    empty: t('Empty', '空位'), remove: t('Remove gate', '移除门'),
    control: t('Control', '控制位'), target: t('Target', '目标位'),
    classic: t('Ordinary bit', '普通比特'),
    noShots: t('The bars will show which digits finish.', '柱形图会显示哪些数字到达终点。')
  };

  function drawBins(selector, labels, counts, group, trials) {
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
      const count = counts ? number(counts[i]) : '—';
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

  const globeCopy = {
    top: t('Arrow up · next reading is 0', '箭头向上 · 下次读出 0'),
    bottom: t('Arrow down · next reading is 1', '箭头向下 · 下次读出 1'),
    side: t('Arrow sideways · 0 and 1 have equal chances', '箭头向侧面 · 0 和 1 的几率相同'),
    mystery: t('Arrow sideways · ready to measure', '箭头向侧面 · 可以测量了'),
    ready: t('The arrow tipped sideways. Now measure once.', '箭头转到了侧面。现在测一次。'),
    zero: t('You read 0. The arrow snapped up. Can you get a different digit from a fresh start?', '你读到了 0，箭头一下指向顶部。从头开始，能测出另一个数字吗？'),
    one: t('You read 1. The arrow snapped down. Can you get a different digit from a fresh start?', '你读到了 1，箭头一下指向底部。从头开始，能测出另一个数字吗？'),
    again: t('Same result. Reading again leaves the arrow there. The bars count fresh starts.', '结果相同。再测一次，箭头仍停在原处。柱形图只数从头开始的测量。'),
    batch: t('Each run used the same starting arrow. The globe shows the last reading.', '每次都从同样的箭头方向出发。球上显示最后一次读数。'),
    batchWin: t('★ Your guess fits. Each fresh sideways start gave both digits an equal chance.', '★ 猜对了！每次从侧面出发，两个数字出现的几率都相同。'),
    batchTry: t('Here’s the twist. Each fresh sideways start gave both digits an equal chance.', '发现区别了吗？每次从侧面出发，两个数字出现的几率都相同。'),
    flip: t('X swaps 0 and 1. On this globe, a sideways arrow stays put.', 'X 交换 0 和 1。在这个球上，侧向的箭头保持原来的方向。'),
    h: t('H swaps the top with one side, and the bottom with the other. Try H again.', 'H 把顶端与一侧互换，把底端与另一侧互换。再按一次 H 试试。'),
    readOnce: t('Measure once', '测一次'),
    readAgain: t('Read the same qubit again', '再测同一个量子比特')
  };
  const globe = { state: [1, 0], prepared: [1, 0], counts: [0, 0], guess: '', measured: false, collapsed: false, feedback: '', angle: 0, edited: false, batched: false };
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
      const progress = Math.min(1, (now - start) / 480);
      globe.angle = original + change * (1 - (1 - progress) ** 3);
      paintGlobe();
      if (progress < 1) globeFrame = requestAnimationFrame(turn);
    };
    globeFrame = requestAnimationFrame(turn);
  }

  function renderGlobe() {
    const p = globe.state[1] ** 2;
    text('#globe-state', p < .01 ? globeCopy.top : p > .99 ? globeCopy.bottom : globeCopy[globe.measured ? 'side' : 'mystery']);
    text('#globe-feedback', globeCopy[globe.feedback]);
    show('#globe-predict', !globe.guess);
    show('#globe-tools', !!globe.guess);
    show('#new-shots', globe.measured);
    show('#globe-more', globe.batched);
    show('#qubit-note', globe.measured);
    const measure = $('#measure');
    measure.textContent = l(globe.collapsed ? globeCopy.readAgain : globeCopy.readOnce);
    measure.classList.toggle('q-primary', !globe.collapsed);
    $('#new-shots').classList.toggle('q-primary', globe.collapsed);
    const total = globe.counts[0] + globe.counts[1];
    drawBins('#globe-bins', ['0', '1'], total ? globe.counts : null, common.measurements);
    show('#globe-bins', !!total);
    show('#globe-count', !!total);
    $('#globe-count').textContent = `${l(common.shots)} · ${number(total)}`;
  }

  function gateGlobe(gate) {
    globe.state = transform(gate, ...globe.state);
    globe.prepared = globe.state.slice();
    globe.counts = [0, 0];
    globe.collapsed = false;
    moveGlobe();
  }

  function readGlobe(shots) {
    const p = Math.min(1, (shots === 1 ? globe.state : globe.prepared)[0] ** 2);
    const firstRead = !globe.collapsed;
    let outcome = 0;
    for (let i = 0; i < shots; i++) {
      outcome = sample([p, 1 - p]);
      if (shots > 1 || firstRead) globe.counts[outcome]++;
    }
    globe.state = outcome === 0 ? [1, 0] : [0, 1];
    globe.measured = true;
    globe.batched ||= shots > 1;
    globe.collapsed = true;
    globe.feedback = shots > 1 ? globe.edited ? 'batch' : globe.guess === 'both' ? 'batchWin' : 'batchTry'
      : !firstRead ? 'again' : outcome ? 'one' : 'zero';
    moveGlobe();
    renderGlobe();
  }

  buttons('globe-guess', guess => {
    globe.guess = guess;
    gateGlobe('H');
    globe.feedback = 'ready';
    renderGlobe();
    $('#measure').focus({ preventScroll: true });
  });
  buttons('globe-gate', gate => {
    gateGlobe(gate);
    globe.edited = true;
    globe.feedback = gate === 'X' ? 'flip' : 'h';
    renderGlobe();
  });
  bind('#measure', () => readGlobe(1));
  bind('#new-shots', () => readGlobe(32));
  bind('#globe-reset', () => {
    Object.assign(globe, { state: [1, 0], prepared: [1, 0], counts: [0, 0], guess: '', measured: false, collapsed: false, feedback: '', edited: false, batched: false });
    $('#globe-more').open = false;
    moveGlobe();
    renderGlobe();
    $('[data-globe-guess="0"]').focus({ preventScroll: true });
  });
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
    fair: { wires: 1, gates: ['H', 'X'], goal: t('Choose a tile to give 0 and 1 equal chances.', '选一块门，让 0 和 1 的几率相等。') },
    bell: { wires: 2, gates: ['H', 'X', 'CNOT'], goal: t('Give 00 and 11 equal chances. Can you keep every other reading out?', '让 00 和 11 等几率出现。你能让其他结果都不出现吗？') },
    phase: { wires: 1, gates: ['H', 'Z'], goal: t('Run the two H tiles. Then slip a Z between them. What changes?', '先运行已有的两个 H。再把 Z 插在中间。结果会变吗？') },
    free: { wires: 3, gates: ['H', 'X', 'Z', 'CNOT'], goal: t('Can you get three matching digits, with equal chances of 000 and 111?', '能让三个数字总是相同，而且 000 和 111 等几率出现吗？') }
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
    fairTry: t('One digit always wins here. Try a single H to make both possible.', '这次只会出现一个数字。试试只放一个 H，让两个数字都有机会。'),
    bellWin: t('★ Bell pair! Each digit is random, and the two digits always match here.', '★ 你制备了贝尔对！每边的数字都是随机的，在这里测出的一对数字总相同。'),
    bellTry: t('Try H on the top wire. Next, use that wire to control a CNOT.', '先在第一根线上放 H，再用这根线控制后面的 CNOT。'),
    phaseWin: t('★ The final H turned Z’s hidden phase change into a visible 1.', '★ Z 悄悄改变了相位。最后一个 H 把这个变化变成了看得见的 1。'),
    phaseStart: t('Two H gates bring you back to 0. Try putting Z between them.', '两个 H 让结果回到 0。试试在它们中间放一个 Z。'),
    phaseTry: t('Try H, then Z, then H. Run once with Z and once without it.', '按 H、Z、H 的顺序放门。有 Z 和去掉 Z 各运行一次。'),
    freeWin: t('★ All three match. The only readings are 000 and 111, with equal chances.', '★ 三个数字每次都相同！只会等几率读出 000 或 111。'),
    freeRun: t('Each row counts one possible reading. Can you change the pattern with a gate?', '每一行统计一种读数。加一道门，能改变这个图案吗？'),
    same: t('Every run gives the same reading.', '每次运行都会读出相同结果。'),
    varied: t('More than one reading is possible.', '运行时可能读出不同结果。'),
    zero: t('Every run gives 0.', '每次运行都读出 0。'),
    one: t('Every run gives 1.', '每次运行都读出 1。'),
    predictDigit: t('Which digit will reach the finish?', '哪个数字会到达终点？'),
    predictPattern: t('Will the readings all match, or will you see different results?', '猜猜看：读数会全都一样，还是会有不同结果？'),
    predictMatch: t('Your prediction fits.', '猜对了。'),
    predictTry: t('Look at the difference.', '看看和猜想有什么不同。')
  };
  const circuit = {
    mission: 'fair', wires: 1, columns: repeat(5, () => []), selected: '', pending: null,
    counts: null, feedback: common.noShots, placing: circuitCopy.place, unlocked: false,
    hasRun: false, expanded: false, guess: '', reading: '', match: false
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
    const starter = circuit.mission === 'fair' && !circuit.expanded && !circuit.unlocked;
    grid.dataset.starter = starter;
    grid.replaceChildren(...repeat(circuit.wires, wire => {
      const row = document.createElement('div');
      row.className = 'q-wire';
      const label = document.createElement('span');
      label.className = 'q-wire-label';
      label.textContent = '0';
      label.setAttribute('aria-hidden', 'true');
      row.append(label);
      circuit.columns.slice(0, starter ? 1 : 5).forEach((ops, column) => {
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
    show('#circuit-more', circuit.expanded);
    const hasTiles = circuit.columns.some(column => column.length);
    const canRun = hasTiles || circuit.mission === 'free';
    show('#circuit-predict', canRun && !circuit.hasRun);
    show('#run-circuit', canRun && (!!circuit.guess || circuit.hasRun));
    show('#clear-circuit', hasTiles || !!circuit.selected || !!circuit.counts);
    show('#circuit-pattern-choices', circuit.mission !== 'phase');
    show('#circuit-phase-choices', circuit.mission === 'phase');
    text('#circuit-question', circuit.mission === 'phase' ? circuitCopy.predictDigit : circuitCopy.predictPattern);
    pressed('circuit-guess', circuit.guess);
    $('#wire-count').value = circuit.wires;
    text('#circuit-goal', missions[circuit.mission].goal);
    text('#placing', circuit.placing);
    drawTray();
    drawWires();
    const labels = repeat(2 ** circuit.wires, value => binary(value, circuit.wires));
    drawBins('#circuit-bins', labels, circuit.counts, common.circuitCounts);
    text('#circuit-feedback', circuit.feedback);
    const prediction = circuit.reading
      ? joinCopy(circuitCopy[circuit.match ? 'predictMatch' : 'predictTry'], circuitCopy[circuit.reading]) : null;
    text('#circuit-reading', prediction);
    show('#circuit-why', !!circuit.counts);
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
    circuit.guess = '';
    circuit.reading = '';
    circuit.hasRun = false;
    circuit.feedback = circuitCopy.edited;
    circuit.placing = circuitCopy[result];
  }

  function clearCircuit(placing) {
    circuit.columns = repeat(5, () => []);
    commitCircuit(placing);
    circuit.feedback = common.noShots;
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
    if (circuit.mission === mission) return;
    circuit.mission = mission;
    circuit.wires = missions[mission].wires;
    circuit.columns = repeat(5, () => []);
    if (mission === 'phase') [0, 2].forEach(column => circuit.columns[column].push({ gate: 'H', wire: 0 }));
    commitCircuit('place');
    renderCircuit();
    $('#circuit-goal').focus();
  });
  $('#circuit-more').addEventListener('toggle', () => {
    if ($('#circuit-more').open) { circuit.unlocked = true; renderCircuit(); }
  });
  $('#wire-count').addEventListener('change', event => {
    circuit.wires = Number(event.target.value);
    circuit.hasRun = false;
    clearCircuit('reset');
  });
  $('#circuit').addEventListener('keydown', event => {
    if (event.defaultPrevented || event.key !== 'Escape' || !circuit.selected) return;
    const gate = circuit.selected;
    chooseGate(gate);
    $(`[data-gate="${gate}"]`)?.focus();
  });
  buttons('circuit-guess', guess => {
    circuit.guess = guess;
    renderCircuit();
  });
  bind('#clear-circuit', () => {
    circuit.hasRun = false;
    clearCircuit('reset');
    $('#gate-tray button').focus({ preventScroll: true });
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
    const first = !circuit.hasRun;
    if (first) {
      const same = probabilities.some(p => p >= 1 - 1e-9);
      circuit.reading = same ? 'same' : 'varied';
      circuit.match = (circuit.guess === 'same') === same;
      if (circuit.mission === 'phase') {
        const digit = probabilities[0] >= 1 - 1e-9 ? 'zero' : probabilities[1] >= 1 - 1e-9 ? 'one' : '';
        circuit.reading = digit || 'varied';
        circuit.match = circuit.guess === circuit.reading;
      }
    }
    circuit.hasRun = true;
    circuit.expanded = true;
    circuit.feedback = circuitResult(probabilities);
    renderCircuit();
    if (first) $('#circuit-feedback').focus();
  });

  const pairCopy = {
    hidden: t('Two hidden coins, A and B', '两枚数字未知的硬币，A 和 B'),
    matched: t('★ You got it! This Bell pair always matches when both sides read straight.', '★ 猜对了！这对叫作贝尔对。两边都直接读数时，结果总相同。'),
    surprising: t('Both readings always match in this view. Try again for a chance at the other digit.', '从这个方向测，两边每次都相同。再试一次，看看会不会换个数字。'),
    bell: t('They match again. In an entangled pair, the two qubits share one quantum state.', '又相同了。处于纠缠状态的一对量子比特共享一个量子状态。'),
    side: t('This Bell pair still matches when both readers turn sideways.', '两边都改成侧向读数，这对贝尔对仍然每次都相同。'),
    entangled: t('Entangled pair', '纠缠的一对'),
    shared: t('Same starting digit', '同数字的一对'),
    matchCounts: t('Matches out of 32 pairs', '32 对中读数相同的次数'),
    compareWin: t('★ You got it! Only the Bell pair always matches sideways.', '★ 猜对了！侧向测量时，只有贝尔对的读数总是相同。'),
    compareTry: t('Here’s the twist. Only the Bell pair always matches sideways.', '有意思的是，改成侧向测量后，只有贝尔对的读数总是相同。'),
    compareWhy: t('With the copied digit, each sideways reading acts like a separate coin toss.', '用同数字的一对时，两个侧向读数就像各自抛一次硬币。')
  };
  const pair = { guess: '', outcome: null, feedback: '', comparison: '', matches: null };
  const bellGates = [[{ gate: 'H', wire: 0 }], [{ gate: 'CNOT', wire: 0, target: 1 }]];
  const sideGates = [{ gate: 'H', wire: 0 }, { gate: 'H', wire: 1 }];
  const pairReading = digits => t(`A reads ${digits[0]} and B reads ${digits[1]}.`, `A 读出 ${digits[0]}，B 读出 ${digits[1]}。`);

  function renderPair() {
    const digits = pair.outcome == null ? '??' : binary(pair.outcome, 2);
    $('#coin-a').textContent = digits[0];
    $('#coin-b').textContent = digits[1];
    const reading = pair.outcome == null ? null : pairReading(digits);
    const response = pairCopy[pair.feedback];
    const feedback = reading ? joinCopy(reading, response) : response;
    announce($('#pair-visual'), reading || pairCopy.hidden);
    text('#pair-feedback', feedback);
    const comparison = pairCopy[pair.comparison === 'bell' ? 'compareWin' : 'compareTry'];
    text('#pair-setting-feedback', pair.matches ? joinCopy(comparison, pairCopy.compareWhy) : null);
    show('#pair-challenge-results', !!pair.matches);
    show('#pair-challenge-choices', !pair.matches);
    show('#pair-challenge', !pair.matches);
    drawBins('#pair-bins', [l(pairCopy.entangled), l(pairCopy.shared)], pair.matches, pairCopy.matchCounts, 32);
    show('#pair-predict', !pair.guess);
    show('#pair-question', !pair.guess);
    show('#pair-tools', !!pair.guess);
    show('#pair-feedback', !!pair.guess);
    $('#coins').dataset.side = !!pair.comparison;
    $('#coins').dataset.match = pair.outcome === 0 || pair.outcome === 3;
    if (pair.outcome != null) show('#pair-more', true);
  }

  function revealPair(first = false) {
    const sideways = !!pair.comparison;
    const probabilities = evolve(2, sideways ? [...bellGates, sideGates] : bellGates);
    pair.outcome = sample(probabilities);
    if (first) pair.feedback = pair.guess === 'yes' ? 'matched' : 'surprising';
    else pair.feedback = sideways ? 'side' : 'bell';
    renderPair();
    $$('.q-coin').forEach(pulse);
  }

  buttons('pair-guess', guess => {
    pair.guess = guess;
    revealPair(true);
    $('#reveal-coins').focus({ preventScroll: true });
  });
  bind('#reveal-coins', () => revealPair());
  function comparePairs() {
    const bell = histogram(evolve(2, [...bellGates, sideGates]), 32);
    const copied = histogram([.25, .25, .25, .25], 32);
    pair.matches = [bell[0] + bell[3], copied[0] + copied[3]];
    revealPair();
  }
  buttons('pair-challenge', guess => {
    pair.comparison = guess;
    comparePairs();
    $('#pair-setting-feedback').focus();
  });
  bind('#test-pair-settings', comparePairs);
  bind('#pair-reset', () => {
    Object.assign(pair, { guess: '', outcome: null, feedback: '', comparison: '', matches: null });
    $('#pair-more').open = false;
    show('#pair-more', false);
    renderPair();
    $('[data-pair-guess="yes"]').focus({ preventScroll: true });
  });

  const mazeCopy = {
    predict: t('The right wave is half a beat behind. Which exit will light up?', '右路的波慢半拍。猜猜哪个出口会亮？'),
    explore: t('Can you steer light left again?', '你能把光再引回左边吗？'),
    compare: t('Can the same trick steer a random maze?', '同样的方法能控制随机迷宫的出口吗？'),
    waves: t('Follow the waves from the top. They meet above the exits.', '从顶部往下看。两条波浪线在出口上方会合。'),
    path: t('Follow the dot. It takes one path through the random junctions.', '跟着光点看。它会在随机路口选一条路走。'),
    ready: t('Send 64 photons, one at a time. A photon is a tiny packet of light.', '接连发射 64 个光子，每次发一个。光子是一小份光。'),
    traveling: t('Watch the paths meet.', '看两条路会合。'),
    right: t('★ All 64 photons reached the right exit. The waves canceled at the left exit.', '★ 64 个光子都到了右出口。两路波在左出口抵消了。'),
    twist: t('All 64 photons reached the right exit! The half-beat shift canceled waves at the left exit.', '64 个光子竟然都到了右出口！半拍之差让两路波在左出口抵消了。'),
    left: t('★ All 64 photons reached the left exit. With no shift, the waves cancel at the right exit.', '★ 64 个光子都到了左出口。没有相位差时，两路波在右出口抵消。'),
    middle: t('This angle changes the odds at each exit. Try both ends of the slider.', '这个转角改变了两个出口的几率。再试试滑块的两端。'),
    classic: t('Random junctions give both exits equal chances. Try changing the shift and running again.', '随机路口让两个出口几率相同。换个相位差再试一次。'),
    rerun: t('Settings updated. Send another batch to see what changed.', '设置已更新。再发射一组，看看有什么变化。')
  };
  const maze = { guess: '', mode: 'quantum', phase: 180, counts: null, feedback: '', opened: false, progress: 0, sampleSide: -1, running: false };
  let mazeFrame = 0;

  const paintMaze = canvasView('#maze-canvas', (ctx, width, height) => {
    const w = width / 2;
    const h = height;
    const split = h * .22;
    const merge = h * .73;
    const classical = maze.mode === 'classical';
    const left = '#c6aaff';
    const right = '#a2f4d7';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#b7abdf79';
    trace(ctx, [[w, h * .06], [w, split]]);
    const point = (side, f) => [w + side * w * .66 * Math.sin(f * Math.PI), split + f * (merge - split)];
    for (const side of [-1, 1]) {
      const tone = side < 0 ? left : right;
      ctx.strokeStyle = '#b7abdf4b';
      trace(ctx, repeat(73, i => point(side, i / 72)));
      ctx.strokeStyle = tone;
      ctx.setLineDash(classical ? [3, 7] : []);
      ctx.lineWidth = classical ? 2 : 1.8;
      const phase = side === 1 ? maze.phase * Math.PI / 180 : 0;
      trace(ctx, repeat(97, i => {
        const f = i / 96;
        const [x, y] = point(side, f);
        const offset = classical ? 0 : Math.sin(f * Math.PI * 8 + phase) * Math.sin(f * Math.PI) * 8;
        return [x + offset, y];
      }));
      ctx.setLineDash([]);
      if (maze.running && (!classical || maze.sampleSide === side)) {
        const f = maze.progress;
        const [x, y] = point(side, f);
        ctx.fillStyle = tone;
        ctx.shadowColor = tone;
        ctx.shadowBlur = 13;
        ctx.beginPath();
        if (classical) {
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = tone;
          ctx.ellipse(x, y, 9, 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
      const exit = w + side * w * .54;
      const index = side < 0 ? 0 : 1;
      const measured = maze.counts && maze.progress === 1;
      const share = measured ? maze.counts[index] / 64 : 0;
      ctx.lineWidth = 2 + share * 2;
      ctx.strokeStyle = share ? tone : '#b7abdf72';
      trace(ctx, [[w, merge], [exit, h * .86], [exit, h * .94]]);
      ctx.beginPath(); ctx.arc(exit, h * .94, 5 + share * 2, 0, Math.PI * 2);
      if (share) { ctx.fillStyle = tone; ctx.fill(); } else { ctx.stroke(); }
    }
    for (const y of [split, merge]) {
      ctx.fillStyle = '#f2eaff';
      ctx.save(); ctx.translate(w, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore();
    }
    ctx.fillStyle = '#dbc8ff';
    ctx.beginPath(); ctx.arc(w, h * .06, 4, 0, Math.PI * 2); ctx.fill();
  });

  function renderMaze() {
    pressed('maze-guess', maze.guess);
    pressed('maze-mode', maze.mode);
    const classical = maze.mode === 'classical';
    show('#maze-question', !maze.guess || maze.opened);
    text('#maze-question', maze.opened ? classical ? mazeCopy.compare : mazeCopy.explore : mazeCopy.predict);
    text('#maze-caption', classical ? mazeCopy.path : mazeCopy.waves);
    show('#maze-predict', !maze.guess);
    show('#maze-tools', !!maze.guess);
    show('#maze-bins', !!maze.counts && !maze.running);
    show('#maze-more', maze.opened);
    show('#maze-why', maze.opened);
    text('#maze-feedback', mazeCopy[maze.running ? 'traveling' : maze.feedback]);
    $('#maze-launch').setAttribute('aria-disabled', maze.running);
    $('#phase-value').textContent = `${maze.phase}°`;
    $('#maze-phase').value = maze.phase;
    show('#maze-phase-controls', !classical);
    drawBins('#maze-bins', [l(common.left), l(common.right)], maze.counts, common.exits);
    paintMaze();
  }

  function updateMaze(feedback) {
    cancelAnimationFrame(mazeFrame);
    maze.counts = null;
    maze.progress = 0;
    maze.running = false;
    maze.feedback = feedback;
    renderMaze();
  }

  buttons('maze-guess', value => {
    if (maze.opened) return;
    maze.guess = value;
    maze.phase = 180;
    updateMaze('ready');
    $('#maze-launch').focus({ preventScroll: true });
  });
  buttons('maze-mode', value => {
    maze.mode = value;
    updateMaze('rerun');
  });
  $('#maze-phase').addEventListener('input', event => {
    maze.phase = Number(event.target.value);
    updateMaze('rerun');
  });
  bind('#maze-launch', () => {
    if (maze.running) return;
    const classic = maze.mode === 'classical';
    const left = classic ? .5 : maze.phase === 180 ? 0 : Math.cos(maze.phase * Math.PI / 360) ** 2;
    const first = !maze.opened;
    if (classic) maze.sampleSide = Math.random() < .5 ? -1 : 1;
    maze.counts = histogram([left, 1 - left], 64);
    maze.feedback = classic ? 'classic' : maze.phase === 0 ? 'left'
      : maze.phase < 180 ? 'middle' : first && maze.guess !== 'right' ? 'twist' : 'right';
    const finish = () => {
      maze.progress = 1;
      maze.running = false;
      maze.opened = true;
      renderMaze();
    };
    if (reduceMotion.matches) return finish();
    maze.running = true;
    maze.progress = 0;
    renderMaze();
    const start = performance.now();
    const travel = now => {
      maze.progress = Math.min(1, (now - start) / 650);
      if (maze.progress === 1 || reduceMotion.matches) return finish();
      paintMaze();
      mazeFrame = requestAnimationFrame(travel);
    };
    mazeFrame = requestAnimationFrame(travel);
  });
  bind('#maze-reset', () => {
    Object.assign(maze, { guess: '', mode: 'quantum', phase: 180, opened: false });
    $('#maze-more').open = false;
    updateMaze('');
    $('[data-maze-guess="left"]').focus({ preventScroll: true });
  });

  const noiseCopy = {
    firstWin: t('★ The vote protects 0. Two of the three tiles still show the original digit.', '★ 投票保住了 0。三张牌中还有两张显示原来的数字。'),
    firstTry: t('The single tile flipped to 1. The vote still reads 0, thanks to its two matching tiles.', '单张牌翻成了 1。投票组还有两张是 0，所以读出的仍是 0。'),
    both: t('Both groups read 0 this time. Advance again to see how errors build up.', '这次两组都读出 0。再走一步，看看错误会怎样积累。'),
    vote: t('The single tile reads 1. The three-tile vote still protects 0.', '单张牌读出 1。三张牌投票仍保住了 0。'),
    single: t('The single tile reads 0, but the vote reads 1. This time, two or more tiles hold errors.', '单张牌读出 0，投票却读出 1。这次，至少两张牌出了错。'),
    lost: t('Both groups read 1. A majority can fail once enough errors build up.', '两组都读出 1。错误积累得多了，多数投票也会失灵。'),
    saved: t('0 · safe', '0 · 守住了'),
    changed: t('1 · changed', '1 · 变了'),
    held: t('No flips this move', '这一步没有翻牌')
  };
  const noise = { time: 0, tiles: [0, 0, 0, 0], flipped: [], feedback: '' };
  const tileGroups = ['#solo-tile', '#triple-tiles'];
  const tiles = repeat(4, i => {
    const chip = document.createElement('b');
    chip.className = 'q-tile';
    $(tileGroups[i ? 1 : 0]).append(chip);
    return chip;
  });
  const noiseReading = values => t(`Single tile: ${values[0]} · Three tiles: ${values.slice(1).join(', ')}.`, `单张牌：${values[0]} · 三张牌：${values.slice(1).join('、')}。`);
  const voteOf = values => values.slice(1).filter(Boolean).length >= 2;

  function renderNoise() {
    tiles.forEach((tile, i) => {
      tile.textContent = noise.tiles[i];
      tile.dataset.flipped = noise.flipped.includes(i);
    });
    const unlocked = noise.time > 0;
    show('#noise-predict', !unlocked);
    show('#noise-tools', unlocked);
    show('#noise-more', unlocked);
    show('#noise-why', unlocked);
    const reading = noiseReading(noise.tiles);
    announce($('#noise-visual'), reading);
    text('#noise-feedback', noise.feedback ? joinCopy(reading, noiseCopy[noise.feedback]) : null);
    const saved = [noise.tiles[0] === 0, !voteOf(noise.tiles)];
    $$('.q-tile-result').forEach((result, i) => {
      result.hidden = !unlocked;
      result.dataset.safe = saved[i];
      result.textContent = l(saved[i] ? noiseCopy.saved : noiseCopy.changed);
    });
    show('#noise-question', !unlocked);
    show('#noise-move', unlocked && !noise.flipped.length);
    text('#noise-move', noiseCopy.held);
    $('#noise-value').textContent = `${$('#noise-rate').value}%`;
    $('#monster').style.setProperty('--q-noise-level', Number($('#noise-rate').value) / 50);
    show('#noise-clock', unlocked);
    $('#noise-clock').textContent = `${l(common.step)} · ${number(noise.time)}`;
  }

  function noiseStep(guess) {
    const first = noise.time === 0;
    const rate = Number($('#noise-rate').value) / 100;
    noise.time++;
    noise.flipped = [];
    noise.tiles = noise.tiles.map((bit, i) => {
      const flip = first ? i < 2 : Math.random() < rate;
      if (flip) noise.flipped.push(i);
      return flip ? 1 - bit : bit;
    });
    const solo = noise.tiles[0];
    const vote = voteOf(noise.tiles);
    noise.feedback = first ? guess === 'vote' ? 'firstWin' : 'firstTry'
      : solo ? vote ? 'lost' : 'vote' : vote ? 'single' : 'both';
    renderNoise();
    pulse($('#monster'));
    noise.flipped.forEach(i => pulse(tiles[i]));
  }

  buttons('noise-guess', guess => {
    noiseStep(guess);
    $('#noise-step').focus({ preventScroll: true });
  });
  bind('#noise-step', () => noiseStep());
  bind('#noise-reset', () => {
    Object.assign(noise, { time: 0, tiles: [0, 0, 0, 0], flipped: [], feedback: '' });
    $('#noise-more').open = false;
    $('#noise-rate').value = 15;
    renderNoise();
    $('[data-noise-guess="solo"]').focus({ preventScroll: true });
  });
  $('#noise-rate').addEventListener('input', renderNoise);

  const machines = {
    sycamore: {
      title: t('Sycamore', '悬铃木'),
      kind: t('United States · Superconducting chip', '美国 · 超导芯片'),
      story: t('Google ran a circuit on 53 qubits. Their team collected readings from repeated runs.', '谷歌团队用 53 个量子比特运行一套电路。他们反复运行并记录结果。'),
      url: 'https://research.google/pubs/quantum-supremacy-using-a-programmable-superconducting-processor/'
    },
    jiuzhang: {
      title: t('Jiuzhang', '九章'), light: true,
      kind: t('China · Photonic experiment', '中国 · 光量子实验'),
      story: t('A team from USTC sent photons through a network of paths. Detectors recorded which exits clicked.', '中国科学技术大学的团队让光子穿过交错的光路。探测器记录了哪些出口有光子到达。'),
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
      story: t('Google tested a way to protect quantum memory. In this test, using a larger code reduced the error rate.', '谷歌测试了保护量子存储的方法。在这项实验中，规模更大的纠错编码降低了错误率。'),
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
  const machineCopy = {
    win: t('★ You found Jiuzhang! It uses light paths like the maze above.', '★ 找到了！九章用到光路，就像上面的迷宫。'),
    reveal: t('Jiuzhang uses light paths. Sycamore uses a super-cold chip.', '九章用光路计算。悬铃木用的是超低温芯片。')
  };
  const hardwareAlt = t('IBM quantum computer in a glass case, with stacked gold-colored cooling stages', '玻璃柜内的 IBM 量子计算机，可以看到一层层金色冷却部件');
  let machine = 'jiuzhang';
  let machineGuess = '';
  let machineFeedback = '';
  function renderMachine() {
    const card = machines[machine];
    show('#machine-predict', !machineGuess);
    show('#machine-card', !!machineGuess);
    show('#machine-more', !!machineGuess);
    show('#machine-reset', !!machineGuess);
    text('#machine-feedback', machineCopy[machineFeedback]);
    pressed('machine', machine);
    $('#machine-card').dataset.light = !!card.light;
    text('#machine-kind', card.kind);
    text('#machine-title', card.title);
    text('#machine-story', card.story);
    $('#machine-source').href = card.url;
    $('#hardware-image').alt = l(hardwareAlt);
  }
  buttons('machine-guess', value => {
    machineGuess = value;
    machine = 'jiuzhang';
    machineFeedback = value === 'jiuzhang' ? 'win' : 'reveal';
    renderMachine();
    pulse($('.q-machine-art'));
    $('#machine-title').focus({ preventScroll: true });
  });
  buttons('machine', value => {
    machine = value;
    machineFeedback = '';
    renderMachine();
    pulse($('.q-machine-art'));
  });
  bind('#machine-reset', () => {
    machineGuess = '';
    machineFeedback = '';
    $('#machine-more').open = false;
    renderMachine();
    $('[data-machine-guess]').focus({ preventScroll: true });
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
    question(t('Which gate takes a qubit from 0 to a fair superposition?', '哪道门能让量子比特从 0 变成等几率的叠加态？'),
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
    '#qubit-canvas': t('Qubit globe', '量子球'),
    '#maze-canvas': t('Two paths meeting at two exits', '在两个出口前会合的两条路'),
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

  // The shared reader handles live lesson blocks. Supply unopened branches and labels too.
  const staticCopy = $$(':is(.q-hero, main) :is([data-zh], [data-zh-html])').map(element => {
    if (element.dataset.zh != null) return t(element.textContent, element.dataset.zh);
    const translated = document.createElement('template');
    translated.innerHTML = element.dataset.zhHtml;
    return t([...element.childNodes].map(node => node.textContent).join(' '), translated.content.textContent);
  });
  const pairPool = ['00', '11'].flatMap(digits => {
    const reading = pairReading(digits);
    return [reading, ...['matched', 'surprising', 'bell', 'side'].map(key => joinCopy(reading, pairCopy[key]))];
  });
  const pairComparisonPool = ['compareWin', 'compareTry'].map(key => joinCopy(pairCopy[key], pairCopy.compareWhy));
  const noisePool = repeat(16, i => {
    const digits = binary(i, 4).split('').map(Number);
    const reading = noiseReading(digits);
    const vote = voteOf(digits);
    const responses = [digits[0] ? vote ? 'lost' : 'vote' : vote ? 'single' : 'both'];
    if (i === 12) responses.push('firstWin', 'firstTry');
    return [reading, ...responses.map(key => joinCopy(reading, noiseCopy[key]))];
  }).flat();
  const circuitPool = ['predictMatch', 'predictTry'].flatMap(key => ['same', 'varied', 'zero', 'one']
    .map(outcome => joinCopy(circuitCopy[key], circuitCopy[outcome])));
  const quizPool = quiz.flatMap(item => [item.q, ...item.options, item.explain,
    joinCopy(quizCopy.incorrect, item.options[item.answer])]);
  const asRows = copies => copies.flatMap(copy => ['en', 'zh'].map(lang => [
    Lab.speechNorm(copy[lang].replace(/★/g, ' ')), lang
  ]));
  const numberLabels = [...repeat(65, i => i), ...repeat(8, i => binary(i, 3)), ...repeat(4, i => binary(i, 2)),
    ...repeat(13, i => `${i * 15}°`), ...repeat(11, i => `${i * 5}%`)].map(value => t(String(value), String(value)));
  const navigationCopy = $$('[data-nav]').map(section => t(section.dataset.nav, section.dataset.navZh));
  Lab.readAll(() => asRows([
    ...staticCopy, ...Object.values(common), ...Object.values(aria), ...Object.values(navLabels), ...Object.values(globeCopy),
    ...numberLabels, ...fullscreenCopy, ...navigationCopy, footerCopy, hardwareAlt,
    ...Object.values(machineCopy), ...Object.values(quizCopy),
    ...Object.entries(gateNames).map(([gate, name]) => t(`${gate} ${name.en}`, `${gate} ${name.zh}`)),
    ...Object.values(missions).map(mission => mission.goal), ...Object.values(circuitCopy),
    ...Object.values(pairCopy), ...Object.values(mazeCopy), ...Object.values(noiseCopy),
    ...Object.values(machines).flatMap(card => [card.title, card.kind, card.story])
  ]));
  Lab.readAll(() => [
    ...['.q-hero', 'main'].flatMap(selector => Lab.blockTexts?.($(selector)) || []),
    ...$$('.q-bins:not([hidden]) .q-bin-count, #noise-clock:not([hidden]), #globe-count:not([hidden]), #quantum-quiz .qtext [data-noread]')
      .map(node => [Lab.speechNorm(node.textContent), Lab.lang])
  ]);
  if (Lab.collectAll) {
    const quizProgress = repeat(quiz.length, i => t(
      `Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`));
    const quizScores = repeat(quiz.length + 1, score => t(
      `🎉 Finished! You got ${score} of ${quiz.length} right.`, `🎉 完成！你答对了 ${score} / ${quiz.length} 题。`));
    Lab.registerPool(asRows([...pairPool, ...pairComparisonPool, ...noisePool, ...circuitPool, ...quizPool, ...quizProgress, ...quizScores]));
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
  });
})();
