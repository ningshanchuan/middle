(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const L = text => Lab.L(text);
  const speech = [];
  const say = (en, zh) => {
    const text = pair(en, zh);
    speech.push(text);
    return text;
  };
  const clamp = (number, min, max) => Math.max(min, Math.min(number, max));
  const key = (x, y) => `${x},${y}`;
  const point = cell => cell.split(',').map(Number);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const palette = { grid: '#24443e', live: '#84edb8', born: '#e4fbb3', frame: '#ffe7ac', faint: '#7b9f89' };

  function write(element, text) {
    const value = text ? L(text) : '';
    const current = element.textContent;
    if (current === value) return;
    if (element.querySelector('rt')) {
      const plain = element.cloneNode(true);
      plain.querySelectorAll('rt, rp').forEach(node => node.remove());
      if (plain.textContent === value) return;
    }
    element.textContent = value;
  }

  function press(buttons, attribute, value) {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset[attribute] === String(value))));
  }

  function canvasSurface(canvas) {
    const ctx = canvas.getContext('2d');
    const surface = { ctx, w:0, h:0 };
    surface.fit = () => {
      surface.w = canvas.clientWidth;
      surface.h = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(surface.w * scale));
      canvas.height = Math.max(1, Math.round(surface.h * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };
    return surface;
  }

  function cellsFromRows(rows) {
    const cells = [];
    rows.forEach((row, y) => [...row].forEach((cell, x) => {
      if (cell === 'o') cells.push([x, y]);
    }));
    return cells;
  }

  // Read only the old board. Each live cell contributes once to every neighbor.
  function nextGeneration(live) {
    const counts = new Map();
    for (const cell of live) {
      const [x, y] = point(cell);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx || dy) {
            const neighbor = key(x + dx, y + dy);
            counts.set(neighbor, (counts.get(neighbor) || 0) + 1);
          }
        }
      }
    }
    const next = new Set();
    for (const [cell, count] of counts) {
      if (count === 3 || (count === 2 && live.has(cell))) next.add(cell);
    }
    return next;
  }

  const bar = [2, 3, 4, 8, 9, 10];
  const arms = [0, 5, 7, 12];
  const patterns = {
    glider: {
      name: say('Glider', '滑翔机'),
      story: say('A generation is one board update. Try four steps and watch the frame.', '棋盘更新一次就是一代。走四代，看看图案和虚线框的位置。'),
      cells: cellsFromRows(['.o.', '..o', 'ooo'])
    },
    block: {
      name: say('Block', '方块'),
      story: say('Will this little block change at all? Take one step.', '这个小方块会变吗？走一代看看。'),
      cells: cellsFromRows(['oo', 'oo'])
    },
    blinker: {
      name: say('Blinker', '闪烁子'),
      story: say('How many steps bring this line back?', '这条线走几代会变回原样？'),
      cells: cellsFromRows(['ooo'])
    },
    pulsar: {
      name: say('Pulsar', '脉冲星'),
      story: say('Watch the four corners breathe. Can you find the first generation that repeats?', '四角像在呼吸。你能找出图案第一次变回原样是在第几代吗？'),
      cells: bar.flatMap(x => arms.flatMap(y => [[x, y], [y, x]]))
    },
    spaceship: {
      name: say('Lightweight spaceship', '轻型飞船'),
      story: say('Does this spaceship travel straight or diagonally? Watch for four steps.', '这艘飞船会直着飞，还是斜着飞？走四代看看。'),
      cells: cellsFromRows(['.o..o', 'o....', 'o...o', 'oooo.'])
    },
    gun: {
      name: say('Gosper glider gun', '戈斯珀滑翔机枪'),
      story: say('Watch the right side. A new glider flies away every 30 generations.', '留意右边。每过 30 代，就会飞出一架新的滑翔机。'),
      cells: cellsFromRows([
        '........................o', '......................o.o', '............oo......oo............oo',
        '...........o...o....oo............oo', 'oo........o.....o...oo', 'oo........o...o.oo....o.o',
        '..........o.....o.......o', '...........o...o', '............oo'
      ])
    },
    empty: {
      name: say('Empty board', '空棋盘'),
      story: say('Draw a few squares. Which ones will still be lit after one step?', '点亮几个格子。走一代后，哪些格子还会亮着？'),
      cells: []
    }
  };

  const boardText = {
    play: say('Play', '播放'), pause: say('Pause', '暂停'), burst: say('Run four steps', '连走四代'),
    predict: say('After four steps, will the shape stay inside the frame?', '走四代后，这个图案会留在框里吗？'),
    testing: say('Watch the five lit squares as the board updates.', '棋盘开始更新了，留意五个亮格。'),
    correct: say('You called it! The shape reappeared one square down and one right.', '猜对了！同一个形状在右下一格重新出现。'),
    surprised: say('Look beyond the frame! The same shape reappeared one square down and one right.', '看框外！同一个形状在右下一格重新出现。'),
    glider: say('New squares light up to rebuild the shape. This traveling pattern is a glider.', '新亮起来的格子拼出同样的形状。这个会移动的图案叫滑翔机。'),
    block: say('✦ Each cell has three live neighbors. A pattern that stays unchanged is a still life.', '✦ 每格都有三个活邻居。一直不变的图案叫静物。'),
    blinker: say('✦ Two steps bring it back. A pattern that repeats in place is an oscillator.', '✦ 两代就回到原样。在原地周期性变化的图案叫振荡子。'),
    pulsar: say('✦ The pulsar repeats every three generations.', '✦ 脉冲星每三代重复一次。'),
    spaceship: say('✦ After four steps, the same shape is two squares to the left.', '✦ 四代之后，图案原样向左移了两格。'),
    edited: say('Your drawing is the new starting pattern. Step to test it.', '你的画就是新的起点。走一代试试。'),
    extinct: say('The board is empty. Reset or draw a new starting pattern.', '棋盘空了。可以重来，也可以画个新图案。'),
    limit: say('This pattern reached the size limit. Erase a patch or choose a smaller pattern.', '图案达到大小上限。可以擦掉一小片，或换个小图案。'),
    reset: say('Back to the starting pattern.', '回到了起始图案。'),
    centered: say('Your pattern is centered.', '图案已移到视野中央。'),
    noCenter: say('There are no lit squares to find. Try resetting the board.', '棋盘没有亮格。可以重来。'),
    zoomIn: say('Zoomed in.', '已放大。'), zoomOut: say('Zoomed out.', '已缩小。'),
    closest: say('This is the closest view.', '已经放到最大。'), widest: say('This is the widest view.', '已经缩到最小。'),
    draw: say('Tap a square to flip it. Drag to paint a line.', '轻点可翻转一格，拖动可连画多格。'),
    erase: say('Tap or drag across lit squares to erase them.', '轻点或划过亮格就能擦掉它们。'),
    pan: say('Drag the board or hold Shift and press an arrow key.', '拖动棋盘，或按住 Shift 再按方向键。'),
    view: say('Use Step to watch the pattern change.', '点「走一代」，看看图案怎么变。')
  };

  function setupGarden() {
    const canvas = $('garden');
    const surface = canvasSurface(canvas);
    const { ctx } = surface;
    const patternButtons = [];
    const modeButtons = all('[data-board-mode]');
    const stepButton = $('board-step');
    const playButton = $('board-play');
    const guessButtons = all('[data-board-guess]');
    let selected = 'glider', mode = 'view', message = null, story = boardText.predict;
    let unlocked = false, guess = null, trial = false, showingShift = false;
    let live = new Set(), old = new Set(), seed = new Set();
    let generation = 0, rate = 4, playing = false, custom = false;
    let center = [0, 0], cursor = [0, 0], zoom = 0, pointer = null;
    let changedAt = 0, lastTick = 0, frame = 0;
    const milestones = { glider:4, block:1, blinker:2, pulsar:3, spaceship:4 };
    const maxPopulation = 18000;

    function bounds(cells) {
      if (!cells.size) return null;
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
      for (const cell of cells) {
        const [x, y] = point(cell);
        left = Math.min(left, x); top = Math.min(top, y);
        right = Math.max(right, x); bottom = Math.max(bottom, y);
      }
      return { left, top, right, bottom };
    }

    let seedBounds = null;
    function recenter(cells, fit) {
      const box = bounds(cells);
      if (!box) {
        center = [0, 0];
        if (fit) zoom = 0;
        return;
      }
      center = [(box.left + box.right + 1) / 2, (box.top + box.bottom + 1) / 2];
      if (fit) {
        zoom = 0;
        const available = Math.min(surface.w / (box.right - box.left + 5), surface.h / (box.bottom - box.top + 5));
        while (zoom > -9 && cellSize() > available) zoom--;
      }
    }

    function cellSize() {
      const base = clamp(surface.w / 15.5, 17, 33);
      return clamp(base * 1.24 ** zoom, 4, 50);
    }

    function view() {
      const size = cellSize();
      return { size, x: surface.w / 2 - center[0] * size, y: surface.h / 2 - center[1] * size };
    }

    function select(name) {
      selected = name;
      const pattern = patterns[name];
      story = unlocked ? pattern.story : boardText.predict;
      const width = Math.max(0, ...pattern.cells.map(([x]) => x)) + 1;
      const height = Math.max(0, ...pattern.cells.map(([, y]) => y)) + 1;
      seed = new Set(pattern.cells.map(([x, y]) => key(x - Math.floor(width / 2), y - Math.floor(height / 2))));
      custom = false;
      restart();
    }

    function restart(note = null) {
      playing = false;
      showingShift = false;
      live = new Set(seed);
      old = live;
      generation = 0;
      seedBounds = bounds(seed);
      recenter(seed, true);
      cursor = center.map(Math.floor);
      changedAt = 0;
      message = note;
      update();
      request();
    }

    function update() {
      write($('board-story'), story);
      write($('board-note'), message);
      write(playButton, playing ? boardText.pause : reduceMotion.matches ? boardText.burst : boardText.play);
      $('board-predict').hidden = unlocked;
      $('board-run').hidden = $('board-more').hidden = !unlocked;
      $('board-meters').hidden = !unlocked && !trial;
      $('board-generation').textContent = generation;
      $('board-population').textContent = live.size;
      $('board-rate').value = rate;
      guessButtons.forEach(button => button.setAttribute('aria-disabled', String(trial)));
      press(guessButtons, 'boardGuess', guess);
      press(patternButtons, 'pattern', custom ? '' : selected);
      press(modeButtons, 'boardMode', mode);
      canvas.dataset.mode = mode;
      canvas.setAttribute('role', unlocked ? 'application' : 'img');
      if (unlocked) {
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-describedby', 'board-keys board-meters');
      }
    }

    function draw(time) {
      const { w, h } = surface;
      const { size, x, y } = view();
      ctx.clearRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w / 2, h * .48, 0, w / 2, h * .48, Math.max(w, h) * .62);
      glow.addColorStop(0, '#1a3c34');
      glow.addColorStop(1, '#0b2424');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = palette.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let line = ((x % size) + size) % size; line < w; line += size) {
        ctx.moveTo(line, 0); ctx.lineTo(line, h);
      }
      for (let line = ((y % size) + size) % size; line < h; line += size) {
        ctx.moveTo(0, line); ctx.lineTo(w, line);
      }
      ctx.stroke();

      const tween = reduceMotion.matches || !changedAt ? 1 : clamp((time - changedAt) / 165, 0, 1);
      const inset = Math.max(.6, Math.min(2.2, size * .1));
      for (const cell of live) {
        const [cx, cy] = point(cell);
        const px = x + cx * size, py = y + cy * size;
        if (px + size < 0 || py + size < 0 || px > w || py > h) continue;
        const born = !old.has(cell);
        const grow = born ? (1 - tween) ** 2 * size * .2 : 0;
        const edge = inset + grow;
        ctx.fillStyle = born ? palette.born : palette.live;
        ctx.beginPath();
        ctx.roundRect(px + edge, py + edge, size - edge * 2, size - edge * 2, Math.min(6, size * .19));
        ctx.fill();
      }
      if (seedBounds) {
        const { left, right, top, bottom } = seedBounds;
        ctx.strokeStyle = palette.faint;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(x + left * size, y + top * size, (right - left + 1) * size, (bottom - top + 1) * size);
        ctx.setLineDash([]);
      }
      if (showingShift) {
        const { left, top, right, bottom } = bounds(live);
        ctx.strokeStyle = palette.frame;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + left * size, y + top * size, (right - left + 1) * size, (bottom - top + 1) * size);
      }
      if (document.activeElement === canvas) {
        ctx.strokeStyle = palette.frame;
        ctx.lineWidth = 2;
        ctx.strokeRect(x + cursor[0] * size + 1, y + cursor[1] * size + 1, size - 2, size - 2);
      }
      return tween < 1;
    }

    function advance(time) {
      const next = nextGeneration(live);
      if (!live.size) {
        playing = false;
        message = boardText.extinct;
        update();
        return;
      }
      if (next.size > maxPopulation) {
        playing = false;
        message = boardText.limit;
        update();
        return;
      }
      old = live;
      live = next;
      generation++;
      showingShift = false;
      changedAt = time;
      if (!custom && generation === milestones[selected]) message = boardText[selected];
      if (trial && generation === 4) {
        const focusWasInChoices = guessButtons.includes(document.activeElement);
        playing = trial = false;
        unlocked = showingShift = true;
        story = boardText.glider;
        message = guess === 'move' ? boardText.correct : boardText.surprised;
        update();
        if (focusWasInChoices) stepButton.focus({ preventScroll:true });
      }
      if (!live.size) {
        playing = false;
        message = boardText.extinct;
      }
      update();
    }

    function paintFrame(time) {
      frame = 0;
      if (playing && time - lastTick >= (trial ? 320 : 1000 / rate)) {
        lastTick = time;
        advance(time);
      }
      const animating = draw(time);
      if (playing || animating) request();
    }

    function request() {
      if (!frame) frame = window.requestAnimationFrame(paintFrame);
    }

    function mark(x, y, fill) {
      if (fill && live.size < maxPopulation) live.add(key(x, y));
      if (!fill) live.delete(key(x, y));
    }

    function startDrawing() {
      playing = false;
      showingShift = false;
      custom = true;
      generation = 0;
      old = live;
      changedAt = 0;
      message = boardText.edited;
      story = patterns.empty.story;
    }

    function saveDrawing() {
      seed = new Set(live);
      seedBounds = bounds(seed);
      update();
      request();
    }

    function eventCell(event) {
      const rect = canvas.getBoundingClientRect();
      const { x, y, size } = view();
      return [Math.floor((event.clientX - rect.left - x) / size), Math.floor((event.clientY - rect.top - y) / size)];
    }

    canvas.addEventListener('pointerdown', event => {
      if (!unlocked || mode === 'view' || pointer || event.button !== 0) return;
      canvas.focus({ preventScroll:true });
      const cell = eventCell(event);
      pointer = { id:event.pointerId, at:cell, x:event.clientX, y:event.clientY, center:[...center] };
      canvas.setPointerCapture(event.pointerId);
      if (mode === 'pan') return;
      cursor = cell;
      startDrawing();
      pointer.fill = mode === 'draw' && !live.has(key(...cell));
      mark(...cell, pointer.fill);
      saveDrawing();
    });
    canvas.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) return;
      if (mode === 'pan') {
        const size = cellSize();
        center = [pointer.center[0] - (event.clientX - pointer.x) / size, pointer.center[1] - (event.clientY - pointer.y) / size];
        request();
        return;
      }
      const [x, y] = pointer.at;
      const [nx, ny] = eventCell(event);
      const steps = Math.max(Math.abs(nx - x), Math.abs(ny - y));
      if (!steps) return;
      for (let i = 1; i <= steps; i++) {
        mark(Math.round(x + (nx - x) * i / steps), Math.round(y + (ny - y) * i / steps), pointer.fill);
      }
      pointer.at = cursor = [nx, ny];
      saveDrawing();
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      canvas.addEventListener(type, event => {
        if (pointer?.id !== event.pointerId) return;
        pointer = null;
        if (type === 'pointerup' && mode !== 'pan') announceCursor();
      });
    }

    function announceCursor() {
      const lit = live.has(key(...cursor));
      const [x, y] = cursor;
      $('board-cursor').textContent = Lab.lang === 'zh'
        ? `第 ${y} 行，第 ${x} 列，${lit ? '亮' : '暗'}`
        : `Row ${y}, column ${x}, ${lit ? 'lit' : 'dark'}`;
    }

    canvas.addEventListener('keydown', event => {
      const moves = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] };
      const move = moves[event.key];
      if (move) {
        event.preventDefault();
        cursor = cursor.map((value, i) => value + move[i]);
        const { x, y, size } = view();
        const offscreen = x + cursor[0] * size < 0 || x + (cursor[0] + 1) * size > surface.w ||
          y + cursor[1] * size < 0 || y + (cursor[1] + 1) * size > surface.h;
        if (event.shiftKey || mode === 'pan') center = center.map((value, i) => value + move[i]);
        else if (offscreen) center = cursor.map(value => value + .5);
      } else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (mode === 'draw' || mode === 'erase') {
          startDrawing();
          mark(...cursor, mode === 'draw' && !live.has(key(...cursor)));
          saveDrawing();
        }
      } else return;
      announceCursor();
      request();
    });
    canvas.addEventListener('focus', () => { announceCursor(); request(); });
    canvas.addEventListener('blur', request);

    function makeThumbnail(cells) {
      const icon = document.createElement('i');
      icon.setAttribute('aria-hidden', 'true');
      const mini = document.createElement('canvas');
      mini.width = 116; mini.height = 54;
      const ink = mini.getContext('2d');
      const width = Math.max(0, ...cells.map(([x]) => x)) + 1;
      const height = Math.max(0, ...cells.map(([, y]) => y)) + 1;
      const size = Math.min(12, 100 / width, 43 / height);
      ink.fillStyle = palette.live;
      for (const [x, y] of cells) ink.fillRect((116 - width * size) / 2 + x * size, (54 - height * size) / 2 + y * size, size * .86, size * .86);
      if (!cells.length) {
        ink.strokeStyle = palette.faint;
        ink.setLineDash([4, 4]);
        ink.strokeRect(43, 12, 30, 30);
      }
      icon.append(mini);
      return icon;
    }

    for (const [id, pattern] of Object.entries(patterns)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pattern-pick';
      button.dataset.pattern = id;
      const label = document.createElement('span');
      label.dataset.zh = pattern.name.zh;
      label.textContent = pattern.name.en;
      button.append(makeThumbnail(pattern.cells), label);
      button.onclick = () => {
        mode = id === 'empty' ? 'draw' : 'view';
        if (id === 'empty') $('board-tools').open = true;
        select(id);
        if (id === 'empty') canvas.focus();
      };
      $('pattern-library').append(button);
      patternButtons.push(button);
    }
    Lab.translate($('pattern-library'));
    modeButtons.forEach(button => {
      button.onclick = () => { mode = button.dataset.boardMode; message = boardText[mode]; update(); };
    });
    guessButtons.forEach(button => {
      button.onclick = () => {
        if (trial) return;
        guess = button.dataset.boardGuess;
        trial = true;
        playing = true;
        lastTick = performance.now();
        message = boardText.testing;
        update();
        if (reduceMotion.matches) for (let i = 0; i < 4; i++) advance(lastTick);
        request();
      };
    });
    stepButton.onclick = () => { playing = false; advance(performance.now()); request(); };
    playButton.onclick = () => {
      if (reduceMotion.matches) {
        for (let i = 0; i < 4 && live.size; i++) advance(performance.now());
        request();
        return;
      }
      playing = !playing;
      lastTick = performance.now();
      if (playing) advance(lastTick);
      update();
      request();
    };
    $('board-reset').onclick = () => restart(boardText.reset);
    $('board-center').onclick = () => {
      if (live.size) { recenter(live, true); cursor = center.map(Math.floor); }
      message = live.size ? boardText.centered : boardText.noCenter;
      update(); request();
    };
    function changeZoom(direction) {
      const previous = cellSize();
      const oldZoom = zoom;
      zoom = clamp(zoom + direction, -9, 6);
      if (cellSize() === previous) {
        zoom = oldZoom;
        message = direction > 0 ? boardText.closest : boardText.widest;
      } else message = direction > 0 ? boardText.zoomIn : boardText.zoomOut;
      update(); request();
    }
    $('board-out').onclick = () => changeZoom(-1);
    $('board-in').onclick = () => changeZoom(1);
    $('board-build').onclick = () => {
      $('board-tools').open = true;
      mode = 'draw'; select('empty'); canvas.focus();
    };
    $('launch-gun').onclick = () => {
      trial = false;
      unlocked = true;
      mode = 'view'; select('gun');
      $('board-more').open = $('board-tools').open = true;
      canvas.focus();
    };
    ['board-more', 'board-tools'].forEach(id => $(id).addEventListener('toggle', () => {
      if ($(id).open) return;
      playing = false; mode = 'view'; update(); request();
    }));
    $('board-speed').oninput = event => { rate = +event.currentTarget.value; update(); };
    new ResizeObserver(() => { surface.fit(); if (generation === 0 && !custom && selected === 'gun') recenter(seed, true); request(); }).observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing && !trial) { playing = false; update(); }
    });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches && playing) {
        playing = false;
        while (trial) advance(performance.now());
      }
      update(); request();
    });
    surface.fit();
    select('glider');
    Lab.onLang(() => { update(); if (document.activeElement === canvas) announceCursor(); });
  }

  const puzzleRounds = [
    {
      start: ['.....', '.....', '.ooo.', '.....', '.....'], target: [2, 1],
      why: say('Three neighbors light the dark square. This is birth.', '暗格有三个活邻居，于是点亮了。这叫诞生。')
    },
    {
      start: ['.....', '.....', '.ooo.', '.....', '.....'], target: [2, 2],
      why: say('Two neighbors keep the middle square lit. This is survival.', '中间格有两个活邻居，会继续亮着。这叫存活。')
    },
    {
      start: ['.....', '.....', '.ooo.', '.....', '.....'], target: [1, 2],
      why: say('The end square has just one live neighbor, so it goes dark.', '端点只有一个活邻居，所以会熄灭。')
    },
    {
      start: ['.....', '..o..', '.ooo.', '..o..', '.....'], target: [2, 2],
      why: say('The middle square has four live neighbors. That is too many to stay lit.', '中间格有四个活邻居，太拥挤了，所以会熄灭。')
    }
  ];
  const puzzleText = {
    right: say('That matches!', '猜对了！'),
    retry: say('Look at the marked neighbors.', '看看标记出来的邻居。'),
    badge: say('✦ Four cases explored!', '✦ 四种情况都看过了！'),
    next: say('Try the next square', '试试下一格'),
    reveal: say('The answer appears after your prediction.', '选完就能看到结果。'),
    lit: say('The target square is lit.', '框住的格子亮着。'),
    dark: say('The target square is dark.', '框住的格子暗着。'),
    stage: pair('Puzzle {n} of 4', '第 {n} 个谜题，共 4 个'),
    neighbors: pair('Directions to lit neighbors: {directions}.', '亮着的邻居在{directions}。')
  };

  function setupPuzzle() {
    const options = all('[data-cell-guess]');
    let round = 0, guess = null;
    const directions = [
      pair('upper left', '左上方'), pair('above', '上方'), pair('upper right', '右上方'),
      pair('left', '左边'), null, pair('right', '右边'),
      pair('lower left', '左下方'), pair('below', '下方'), pair('lower right', '右下方')
    ];

    function showGrid(element, cells, target, hidden, describeNeighbors) {
      const fragment = document.createDocumentFragment();
      for (let y = 0; y < 5; y++) {
        for (let x = 0; x < 5; x++) {
          const square = document.createElement('i');
          const focus = x === target[0] && y === target[1];
          square.classList.toggle('lit', !hidden && cells.has(key(x, y)));
          square.classList.toggle('target', focus);
          square.classList.toggle('waiting', hidden && focus);
          const adjacent = Math.abs(x - target[0]) <= 1 && Math.abs(y - target[1]) <= 1;
          square.classList.toggle('clue', describeNeighbors && guess !== null && !focus && adjacent && cells.has(key(x, y)));
          fragment.append(square);
        }
      }
      element.replaceChildren(fragment);
      const [tx, ty] = target;
      const description = hidden ? puzzleText.reveal : cells.has(key(...target)) ? puzzleText.lit : puzzleText.dark;
      const neighborDirections = directions.flatMap((direction, i) =>
        direction && cells.has(key(tx + i % 3 - 1, ty + Math.floor(i / 3) - 1)) ? [L(direction)] : []);
      const coordinate = Lab.lang === 'zh' ? `目标在第 ${ty + 1} 行，第 ${tx + 1} 列。` : `Target: row ${ty + 1}, column ${tx + 1}.`;
      const clues = Lab.fmt(puzzleText.neighbors, { directions:neighborDirections.join(Lab.lang === 'zh' ? '、' : ', ') });
      element.setAttribute('aria-label', `${L(description)} ${coordinate}${describeNeighbors ? ' ' + clues : ''}`);
    }

    function render() {
      const { start, target, why } = puzzleRounds[round];
      const cells = new Set(cellsFromRows(start).map(([x, y]) => key(x, y)));
      const next = nextGeneration(cells);
      const answered = guess !== null;
      showGrid($('puzzle-now'), cells, target, false, true);
      showGrid($('puzzle-after'), next, target, !answered, false);
      $('puzzle-count').textContent = Lab.fmt(puzzleText.stage, { n:round + 1 });
      $('puzzle-choices').hidden = $('puzzle-prompt').hidden = answered;
      const message = $('puzzle-feedback');
      const parts = answered
        ? [guess === Number(next.has(key(...target))) ? puzzleText.right : puzzleText.retry, why]
        : [];
      const complete = answered && round === puzzleRounds.length - 1;
      if (complete) parts.push(puzzleText.badge);
      message.replaceChildren(...parts.flatMap((text, index) => {
        const span = document.createElement('span');
        span.textContent = L(text);
        return index ? [' ', span] : [span];
      }));
      $('puzzle-next').hidden = !answered || complete;
      write($('puzzle-next'), puzzleText.next);
      $('puzzle-actions').hidden = !answered && round === 0;
      $('life-rules').hidden = !complete;
    }

    options.forEach(button => {
      button.onclick = () => {
        if (guess !== null) return;
        guess = +button.dataset.cellGuess;
        render();
        const next = $('puzzle-next');
        (next.hidden ? $('life-rules').querySelector('summary') : next).focus();
      };
    });
    $('puzzle-next').onclick = () => { round++; guess = null; render(); options[0].focus(); };
    $('puzzle-reset').onclick = () => {
      round = 0; guess = null; $('life-rules').open = false; render(); options[0].focus();
    };
    render();
    Lab.onLang(render);
  }

  const printerText = {
    triangle: say('✦ Rule 90 grows a Sierpiński triangle. Its gaps repeat at smaller sizes.', '✦ 规则 90 长出谢尔宾斯基三角形。三角形的空隙有大有小，一层套一层。'),
    surprise: say('Rule 90 made the triangle! Try Rule 30 to find the stripe.', '规则 90 印出了三角形！试试规则 30，看看锯齿条纹。'),
    thirty: say('Rule 30 makes a jagged stripe. The center looks random, even with one fixed rule.', '规则 30 印出锯齿条纹。规则一直相同，中间的花纹却看似随机。'),
    other: say('Same starting pixel, different rule. Look for streaks, gaps, or shapes that repeat.', '起点相同，规则变了。找找条纹、空隙，或重复出现的形状。'),
    seedCaption: say('Find the starting pixel at the top.', '找找顶上那一个亮格。'),
    triangleCaption: say('Each row is the next generation. Look for triangles tucked inside bigger triangles.', '往下每一行都是新的一代。看看大三角形里套着哪些小三角形。'),
    stripeCaption: say('Read down row by row. Compare the repeating edge with the jagged center.', '从上往下看。对比反复出现的边缘和杂乱的中间。'),
    otherCaption: say('The top row is the starting pixel. Each lower row shows one update.', '顶上是起初那个亮格。往下每一行表示更新一次。'),
    bits: pair('Above: {a}, {b}, {c}. Below: {d}.', '上一行从左到右：{a}、{b}、{c}。下一行：{d}。')
  };

  function setupPrinter() {
    const surface = canvasSurface($('printer'));
    const { ctx } = surface;
    const presetButtons = all('[data-rule]');
    const predictor = all('[data-printer-guess]');
    const dial = $('rule-dial');
    const width = 65, height = 32;
    const values = [];
    let rule = 90, guess = null, message = null, rows = [];
    let frame = 0, revealStart = 0;

    function runRule() {
      let row = new Uint8Array(width);
      row[(width - 1) / 2] = 1;
      rows = [row];
      let background = 0;
      for (let y = 1; y < height; y++) {
        const previous = row;
        row = new Uint8Array(width);
        for (let x = 0; x < width; x++) {
          const index = 4 * (previous[x - 1] ?? background) + 2 * previous[x] + (previous[x + 1] ?? background);
          row[x] = (rule >> index) & 1;
        }
        rows.push(row);
        background = (rule >> (background * 7)) & 1;
      }
    }

    function draw(time) {
      frame = 0;
      const { w, h } = surface;
      if (!w || !h) return;
      const size = Math.min((w - 14) / width, (h - 18) / height);
      const originX = (w - width * size) / 2;
      const originY = (h - height * size) / 2;
      const progress = !guess ? 0 : !revealStart || reduceMotion.matches ? 1 : clamp((time - revealStart) / 460, 0, 1);
      const visible = 1 + Math.floor(progress * (height - 1));
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#173b35';
      ctx.fillRect(originX, originY, width * size, height * size);
      if (!guess) {
        ctx.shadowColor = palette.live;
        ctx.shadowBlur = 14;
        ctx.fillStyle = palette.born;
        ctx.fillRect(w / 2 - 4, originY, 8, 8);
        ctx.shadowBlur = 0;
        return;
      }
      for (let y = 0; y < visible; y++) {
        ctx.fillStyle = y % 4 === 0 ? palette.born : palette.live;
        for (let x = 0; x < width; x++) {
          if (rows[y][x]) ctx.fillRect(originX + x * size, originY + y * size, size * .92, size * .92);
        }
      }
      if (guess && progress < 1 && !frame) frame = requestAnimationFrame(draw);
    }

    function render() {
      $('printer-compare').hidden = $('printer-more').hidden = !guess;
      $('printer-predict').hidden = $('printer-prompt').hidden = !!guess;
      write($('printer-message'), message);
      const caption = !guess ? printerText.seedCaption : rule === 90 ? printerText.triangleCaption
        : rule === 30 ? printerText.stripeCaption : printerText.otherCaption;
      write($('printer-caption'), caption);
      press(presetButtons, 'rule', guess ? rule : '');
      dial.value = rule;
      $('rule-value').value = rule;
      values.forEach(({ button, output, bits, index }) => {
        const on = (rule >> index) & 1;
        output.classList.toggle('lit', on);
        button.setAttribute('aria-pressed', String(!!on));
        const state = number => Lab.lang === 'zh' ? (number ? '亮' : '暗') : (number ? 'lit' : 'dark');
        button.setAttribute('aria-label', Lab.fmt(printerText.bits, { a:state(bits[0]), b:state(bits[1]), c:state(bits[2]), d:state(on) }));
      });
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function setRule(number, text) {
      rule = number;
      message = text ?? (rule === 90 ? printerText.triangle : rule === 30 ? printerText.thirty : printerText.other);
      runRule();
      revealStart = guess && !$('printer-compare').hidden ? 0 : performance.now();
      render();
    }

    for (let index = 7; index >= 0; index--) {
      const bits = [2, 1, 0].map(shift => (index >> shift) & 1);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'rule-bit';
      const input = document.createElement('span');
      input.setAttribute('aria-hidden', 'true');
      for (const bit of bits) {
        const dot = document.createElement('i');
        dot.classList.toggle('lit', bit);
        input.append(dot);
      }
      const output = document.createElement('i');
      output.className = 'bit-out';
      output.setAttribute('aria-hidden', 'true');
      button.append(input, output);
      button.onclick = () => setRule(rule ^ (1 << index));
      $('rule-bits').append(button);
      values.push({ button, output, bits, index });
    }
    predictor.forEach(button => {
      button.onclick = () => {
        guess = button.dataset.printerGuess;
        setRule(90, guess === 'triangle' ? printerText.triangle : printerText.surprise);
        presetButtons[1].focus({ preventScroll:true });
      };
    });
    presetButtons.forEach(button => { button.onclick = () => setRule(+button.dataset.rule); });
    dial.oninput = () => setRule(+dial.value);
    $('printer-reset').onclick = () => {
      guess = null;
      $('printer-more').open = $('printer-edit').open = false;
      rule = 90;
      message = null;
      runRule();
      render();
      predictor[0].focus();
    };
    new ResizeObserver(() => { surface.fit(); if (!frame) frame = requestAnimationFrame(draw); }).observe($('printer'));
    surface.fit();
    runRule();
    render();
    Lab.onLang(render);
  }

  const flockText = {
    start: say('Keep flying', '继续飞'), pause: say('Pause flight', '暂停飞行'), burst: say('Fly a short stretch', '再飞一小段'),
    testing: say('Watch the arrows turn. Then try the other rule from the same start.', '留意箭头怎么转向。再从相同的起点试另一条规则。'),
    match: say('✦ Look for groups pointing the same way. Each bird lines up with nearby birds.', '✦ 找找朝向一致的小群。每只鸟都会调整朝向，跟近邻飞得更整齐。'),
    close: say('Birds gather as they steer toward nearby birds. Compare their directions with the other trial.', '鸟朝附近的同伴飞，就会聚在一起。试试另一条规则，对比两次的朝向。'),
    blend: say('Watch how birds turn together, gather, and steer away when crowded.', '看看鸟怎样一起转向、相互靠近，又怎样在太挤时躲开。'),
    separation: say('Look for birds steering away from close neighbors.', '留意哪些鸟在躲开贴得太近的同伴。'),
    alignment: say('Watch how nearby arrows turn toward the same direction.', '看看相邻的箭头怎样转向同一个方向。'),
    cohesion: say('Watch the gaps between nearby birds.', '留意附近小鸟之间的间距。'),
    reset: say('Same birds, same starting positions. Try either rule again.', '还是同一群鸟，从原来的位置出发。再挑一条规则试试。'),
    emergence: say('Simple actions add up to a bigger pattern. That’s emergence.', '简单的行动汇在一起，形成了整体的图案。这叫涌现。'),
    noPairs: say('No nearby pairs', '没有相邻的鸟')
  };

  function setupFlock() {
    const canvas = $('flock');
    const surface = canvasSurface(canvas);
    const { ctx } = surface;
    const controls = ['separation', 'alignment', 'cohesion'];
    const guesses = all('[data-flock-guess]');
    const examples = all('[data-world]');
    const worldWidth = 480, worldHeight = 272;
    const radius = 66, personalSpace = 23;
    const wrap = (n, span) => ((n % span) + span) % span;
    const offset = (delta, span) => wrap(delta + span / 2, span) - span / 2;
    const randomSequence = index => {
      const value = Math.sin(index * 71.593 + 18.17) * 10000;
      return value - Math.floor(value);
    };
    const freshBirds = () => Array.from({ length:42 }, (_, index) => {
      const heading = randomSequence(index * 3 + 3) * Math.PI * 2;
      return {
        x:randomSequence(index * 3 + 1) * worldWidth, y:randomSequence(index * 3 + 2) * worldHeight,
        u:Math.cos(heading), v:Math.sin(heading)
      };
    });
    const weight = { separation:0, alignment:0, cohesion:0 };
    let birds = freshBirds(), selected = null, text = null, example = null;
    let unlocked = false, playing = false, frame = 0, last = 0, carry = 0;
    let remaining = 0, lastReading = 0, finishText = null;

    function gather(bird, flock) {
      const group = { count:0, x:0, y:0, u:0, v:0, sx:0, sy:0, agreement:0 };
      for (const other of flock) {
        if (other === bird) continue;
        const dx = offset(other.x - bird.x, worldWidth), dy = offset(other.y - bird.y, worldHeight);
        const d2 = dx * dx + dy * dy;
        if (d2 >= radius * radius) continue;
        group.count++;
        group.x += dx; group.y += dy;
        group.u += other.u; group.v += other.v;
        group.agreement += (bird.u * other.u + bird.v * other.v + 1) / 2;
        if (d2 < personalSpace * personalSpace && d2 > .01) {
          const distance = Math.sqrt(d2);
          const push = (1 - distance / personalSpace) / distance;
          group.sx -= dx * push;
          group.sy -= dy * push;
        }
      }
      return group;
    }

    function steer() {
      birds = birds.map(bird => {
        const group = gather(bird, birds);
        let { u, v } = bird;
        if (group.count) {
          const align = weight.alignment * .0036 / group.count;
          const join = weight.cohesion * .0019 / (radius * group.count);
          const avoid = weight.separation * .0055;
          u += group.u * align + group.x * join + group.sx * avoid;
          v += group.v * align + group.y * join + group.sy * avoid;
          const length = Math.hypot(u, v);
          if (length < .0001) ({ u, v } = bird);
          else { u /= length; v /= length; }
        }
        const speed = 1.22;
        return { x:wrap(bird.x + u * speed, worldWidth), y:wrap(bird.y + v * speed, worldHeight), u, v };
      });
    }

    function agreement() {
      let pairs = 0, agreement = 0;
      for (const bird of birds) {
        const group = gather(bird, birds);
        pairs += group.count;
        agreement += group.agreement;
      }
      return pairs ? Math.round(100 * agreement / pairs) : null;
    }

    const baseline = agreement();
    function updateMeter() {
      const percent = agreement();
      $('flock-agreement').value = percent ?? 0;
      const meter = $('flock-percent');
      const reading = percent === null ? L(flockText.noPairs) : `${percent}%`;
      if (meter.textContent !== reading) meter.textContent = reading;
      $('flock-baseline').textContent = `${baseline}%`;
    }

    function draw() {
      const { w, h } = surface;
      const scaleX = w / worldWidth, scaleY = h / worldHeight;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#12332f';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#42635b';
      for (let y = 14; y < h; y += 24) {
        for (let x = 14; x < w; x += 24) ctx.fillRect(x, y, 1.2, 1.2);
      }
      const tracked = birds[0];
      ctx.strokeStyle = '#9dc8b288';
      ctx.setLineDash([4, 5]);
      for (const dx of [-worldWidth, 0, worldWidth]) {
        for (const dy of [-worldHeight, 0, worldHeight]) {
          ctx.beginPath();
          ctx.ellipse((tracked.x + dx) * scaleX, (tracked.y + dy) * scaleY, radius * scaleX, radius * scaleY, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      birds.forEach((bird, index) => {
        const x = bird.x * scaleX, y = bird.y * scaleY;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.atan2(bird.v * scaleY, bird.u * scaleX));
        ctx.fillStyle = index ? palette.live : palette.frame;
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-5, 4.5); ctx.lineTo(-2, 0); ctx.lineTo(-5, -4.5);
        ctx.closePath(); ctx.fill();
        if (!index) {
          ctx.strokeStyle = palette.frame;
          ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      });
    }

    function render() {
      write($('flock-play'), playing ? flockText.pause : reduceMotion.matches ? flockText.burst : flockText.start);
      write($('flock-message'), text);
      press(guesses, 'flockGuess', selected);
      press(examples, 'world', example);
      $('world-message').hidden = !example;
      write($('world-message'), example ? flockText.emergence : null);
      examples.forEach(button => { $(`world-${button.dataset.world}`).hidden = example !== button.dataset.world; });
      for (const id of ['flock-controls', 'flock-meter', 'flock-more', 'emergence']) $(id).hidden = !unlocked;
      for (const id of controls) {
        $(id).value = weight[id];
        $(`${id}-value`).value = `${weight[id]}%`;
        $(id).setAttribute('aria-valuetext', `${weight[id]}%`);
      }
      updateMeter();
      draw();
    }

    function animate(now) {
      frame = 0;
      if (!playing) return;
      carry += Math.min(50, now - last);
      last = now;
      const dt = 1000 / 60;
      while (carry >= dt && remaining > 0) { steer(); carry -= dt; remaining--; }
      draw();
      if (now - lastReading >= 140) { updateMeter(); lastReading = now; }
      if (remaining === 0) {
        stop();
        if (finishText) text = finishText;
        render();
        return;
      }
      frame = requestAnimationFrame(animate);
    }

    function flyFor(steps, after = null) {
      stop();
      remaining = steps;
      finishText = after;
      playing = !reduceMotion.matches;
      last = performance.now();
      carry = 0;
      if (playing) frame = requestAnimationFrame(animate);
      else {
        for (let step = 0; step < steps; step++) steer();
        if (finishText) text = finishText;
      }
      render();
    }

    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      playing = false;
    }

    guesses.forEach(button => {
      button.onclick = () => {
        selected = button.dataset.flockGuess;
        unlocked = true;
        birds = freshBirds();
        controls.forEach(id => { weight[id] = id === selected ? 82 : 0; });
        text = flockText.testing;
        flyFor(150, selected === 'alignment' ? flockText.match : flockText.close);
      };
    });
    $('flock-play').onclick = () => {
      if (playing) {
        stop();
        if (finishText) text = finishText;
        render();
      } else flyFor(reduceMotion.matches ? 30 : Infinity);
    };
    $('flock-reset').onclick = () => {
      stop(); birds = freshBirds(); selected = null; text = flockText.reset; unlocked = false; example = null;
      controls.forEach(id => { weight[id] = 0; });
      $('flock-more').open = $('emergence').open = false;
      render();
      guesses[0].focus();
    };
    $('flock-all').onclick = () => {
      selected = null;
      Object.assign(weight, { separation:72, alignment:70, cohesion:46 });
      text = flockText.blend;
      flyFor(150);
    };
    for (const id of controls) {
      $(id).oninput = event => {
        weight[id] = +event.currentTarget.value;
        selected = null;
        finishText = null;
        text = flockText[id];
        if (!playing) for (let step = 0; step < 8; step++) steer();
        render();
      };
    }
    examples.forEach(button => { button.onclick = () => { example = button.dataset.world; render(); }; });
    function pause() {
      if (!playing) return;
      stop();
      if (finishText) text = finishText;
      render();
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
    reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) pause(); render(); });
    new ResizeObserver(() => { surface.fit(); draw(); }).observe(canvas);
    surface.fit();
    render();
    Lab.onLang(render);
  }

  const quiz = [
    {
      q: pair('Does a diagonal square count as a neighbor in Life?', '在生命游戏里，斜对角的格子算邻居吗？'),
      options: [pair('Yes, all eight surrounding squares count.', '算。周围八格都算。'), pair('No, only squares sharing a side count.', '不算。只有共用一条边才算。'), pair('Only if the center square is dark.', '只有中间格是暗的才算。')],
      answer:0, explain:pair('Count four side neighbors and four diagonal neighbors. Leave out the center square.', '四个边邻居和四个斜角邻居都算。中间格自己不算。')
    },
    {
      q: pair('A dark square has exactly three live neighbors. What happens next?', '一个暗格恰好有三个活邻居。下一代会怎样？'),
      options: [pair('It stays dark.', '它保持暗着。'), pair('It lights up.', '它会点亮。'), pair('It depends on the square two steps away.', '要看隔两格的状态。')],
      answer:1, explain:pair('This is birth. Exactly three live neighbors light a dark square.', '这叫诞生。暗格恰好有三个活邻居就会点亮。')
    },
    {
      q: pair('A lit square has four live neighbors. What happens next?', '一个亮格有四个活邻居。下一代会怎样？'),
      options: [pair('It keeps shining.', '它继续亮着。'), pair('It moves one square right.', '它向右移动一格。'), pair('It goes dark.', '它会熄灭。')],
      answer:2, explain:pair('Four live neighbors crowd it out. A lit square survives with two or three.', '四个活邻居太拥挤了。两个或三个活邻居才能让亮格存活。')
    },
    {
      q: pair('You calculated one square. Which board should you read for the next square?', '刚算完一格。接下来算旁边一格，要看哪张棋盘？'),
      options: [pair('Only the old board.', '只看旧棋盘。'), pair('Only the partly updated board.', '只看更新了一部分的棋盘。'), pair('The newer board whenever possible.', '尽量看更新后的棋盘。')],
      answer:0, explain:pair('Read the same old generation for every square. Then reveal the whole new board together.', '所有格子都根据同一代旧棋盘计算。算完才一起换上新棋盘。')
    },
    {
      q: pair('A block never changes. Which pattern flips back and forth in the same spot?', '方块一直不变。哪个图案会在原地来回变化？'),
      options: [pair('A glider', '滑翔机'), pair('A blinker', '闪烁子'), pair('A lightweight spaceship', '轻型飞船')],
      answer:1, explain:pair('A block is a still life. A blinker is an oscillator that flips between two shapes.', '方块是静物。闪烁子是振荡子，会在两种形状之间来回变换。')
    },
    {
      q: pair('What makes a glider appear to move?', '滑翔机为什么看起来在移动？'),
      options: [pair('The board scrolls automatically.', '棋盘自动滚动。'), pair('Every lit cell slides to the next square.', '每个活细胞都滑到了下一格。'), pair('Cells light and go dark, rebuilding the shape in a new spot.', '格子亮了又灭，在新位置拼出同样的形状。')],
      answer:2, explain:pair('After four generations the same shape appears one square down and one right.', '四代后，原来的形状在右下一格重新出现。')
    },
    {
      q: pair('Which rule grows triangular gaps from a single lit pixel?', '从一个亮格出发，哪条规则能长出三角形空隙？'),
      options: [pair('Rule 30', '规则 30'), pair('Rule 90', '规则 90'), pair('Rule 0', '规则 0')],
      answer:1, explain:pair('Rule 90 lights a new square when exactly one side neighbor above is lit.', '规则 90 只看上一行左右两格。恰好一格亮，新格就亮。')
    },
    {
      q: pair('Which flock rule directly makes neighbors turn to match one another?', '哪条规则直接让邻近的鸟转向同一个方向？'),
      options: [pair('Keep apart', '保持距离'), pair('Move closer together', '向同伴靠拢'), pair('Match their direction', '跟同伴朝同一方向')],
      answer:2, explain:pair('Matching directions turns each bird toward the average heading of its neighbors.', '每只鸟会向周围同伴的平均朝向转过去。')
    },
    {
      q: pair('Which example best shows emergence?', '哪个例子最能体现涌现？'),
      options: [pair('A traffic wave forms as each driver reacts to the car ahead.', '每个司机只关注前车，减速却连成一波。'), pair('A team follows a route its captain planned.', '队员沿着队长安排好的路线走。'), pair('Someone draws each step of a glider’s path by hand.', '有人手动画出滑翔机经过的每一步。')],
      answer:0, explain:pair('Each driver reacts locally. Together the drivers create a backward-moving wave.', '每个司机只对身边的情况作反应，车流中却出现了向后传的减速波。')
    }
  ];

  const quizText = {
    count: pair('Question {n} of {total}', '第 {n} 题，共 {total} 题'),
    next: say('Next question', '下一题'), finish: say('See my result', '看结果'),
    reset: say('Start over', '从头再来'), again: say('Play again', '再来一轮'),
    right: say('Nice work!', '答对了！'),
    correction: pair('Here’s the answer. {answer}', '来看正确选项。{answer}'),
    score: pair('You got {n} of {total} right.', '共 {total} 题，你答对了 {n} 题。'),
    badge: say('✦ Pattern hunt complete!', '✦ 找规律挑战完成！')
  };

  function setupQuiz() {
    const question = $('quiz-question');
    const result = $('quiz-result');
    const choices = $('quiz-choices');
    let deck, round, score, picked, buttons;

    function render() {
      const item = deck[round];
      const answered = picked !== null && !!item;
      $('life-quiz').querySelector('.qprog div').style.width = `${100 * (round + Number(answered)) / deck.length}%`;
      $('quiz-count').hidden = !item;
      if (item) $('quiz-count').textContent = Lab.fmt(quizText.count, { n:round + 1, total:deck.length });
      write(question, item ? item.q : quizText.badge);
      choices.hidden = !item;
      buttons.forEach(button => {
        const index = +button.dataset.choice;
        write(button, item.options[index]);
        button.disabled = answered;
        button.classList.toggle('right', answered && index === item.answer);
        button.classList.toggle('wrong', answered && index === picked && picked !== item.answer);
      });
      result.hidden = !!item && !answered;
      const mark = $('quiz-mark');
      if (!item) mark.textContent = Lab.fmt(quizText.score, { n:score, total:deck.length });
      else if (answered && picked === item.answer) write(mark, quizText.right);
      else if (answered) mark.textContent = Lab.fmt(quizText.correction, { answer:L(item.options[item.answer]) });
      else write(mark, null);
      write($('quiz-why'), answered ? item.explain : null);
      $('quiz-actions').hidden = !!item && round === 0 && !answered;
      $('quiz-next').hidden = !answered;
      write($('quiz-next'), round + 1 === deck.length ? quizText.finish : quizText.next);
      write($('quiz-reset'), item ? quizText.reset : quizText.again);
    }

    function load() {
      picked = null;
      const item = deck[round];
      buttons = item ? Lab.shuffle(item.options.map((_, index) => index)).map(index => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'opt';
        button.dataset.choice = index;
        button.onclick = () => {
          picked = index;
          if (picked === item.answer) score++;
          render();
          result.focus();
        };
        return button;
      }) : [];
      choices.replaceChildren(...buttons);
      render();
    }

    function start() {
      deck = Lab.shuffle(quiz);
      round = score = 0;
      load();
    }

    $('quiz-next').onclick = () => { round++; load(); question.focus(); };
    $('quiz-reset').onclick = () => { start(); question.focus(); };
    start();
    Lab.onLang(render);
  }

  const rowsForSpeech = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function staticSpeech() {
    const plain = html => {
      const box = document.createElement('div');
      box.innerHTML = html.replace(/(<span\b|<br\s*\/?>)/gi, ' $1');
      return box.textContent.trim();
    };
    const text = all('.life-hero [data-zh], .life-lesson [data-zh]').map(el => pair(el.dataset.en, el.dataset.zh));
    text.push(...all('.life-hero [data-zh-html]').map(el => pair(plain(el.dataset.enHtml), plain(el.dataset.zhHtml))));
    text.push(pair('Thane Plambeck', 'Thane Plambeck'), pair('CC BY 2.0', 'CC BY 2.0'), pair('Kieff', 'Kieff'));
    text.push(...all('section[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)));
    return rowsForSpeech(text);
  }

  function puzzleSpeech() {
    return puzzleRounds.flatMap(({ why }, index) => [puzzleText.right, puzzleText.retry].flatMap(feedback => {
      const parts = [feedback, why];
      if (index === puzzleRounds.length - 1) parts.push(puzzleText.badge);
      return ['en', 'zh'].map(lang => [parts.map(part => part[lang]).join(' '), lang]);
    }));
  }

  function formattedSpeech(template, values) {
    return ['en', 'zh'].map(lang => [Object.entries(values).reduce((text, [name, value]) =>
      text.replace(`{${name}}`, typeof value === 'object' ? value[lang] : value), template[lang]), lang]);
  }

  function quizPool() {
    return quiz.flatMap(item => [
      ...rowsForSpeech([item.q, ...item.options, item.explain]),
      ...formattedSpeech(quizText.correction, { answer:item.options[item.answer] })
    ]);
  }

  function readoutSpeech() {
    const readouts = [
      'board-generation', 'board-population', 'board-rate', 'rule-value', 'flock-baseline',
      'flock-percent', 'separation-value', 'alignment-value', 'cohesion-value'
    ];
    return readouts.flatMap(id => {
      const el = $(id);
      const value = el.value ?? el.textContent;
      if (!value || value === L(flockText.noPairs)) return [];
      const { en, zh } = el.previousElementSibling.dataset;
      return rowsForSpeech([pair(`${en} ${value}`, `${zh} ${value}`), pair(value, value)]);
    });
  }

  Lab.ready(() => {
    setupGarden();
    setupPuzzle();
    setupPrinter();
    setupFlock();
    setupQuiz();
    Lab.readAll(() => [
      ...staticSpeech(), ...rowsForSpeech(speech), ...puzzleSpeech(), ...readoutSpeech(),
      ...rowsForSpeech([pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')]),
      ...Array.from({ length:puzzleRounds.length }, (_, i) => formattedSpeech(puzzleText.stage, { n:i + 1 })).flat(),
      ...Array.from({ length:quiz.length }, (_, i) => formattedSpeech(quizText.count, { n:i + 1, total:quiz.length })).flat(),
      ...Array.from({ length:quiz.length + 1 }, (_, i) => formattedSpeech(quizText.score, { n:i, total:quiz.length })).flat()
    ]);
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizPool);
    else Lab.readAll(quizPool);
    Lab.onLang(() => {
      all('img[data-alt-zh]').forEach(img => {
        if (!img.dataset.altEn) img.dataset.altEn = img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
      const navLabels = [
        ['.lab-voice', pair('Read-aloud voice', '朗读声音')],
        ['.lab-theme', pair('Toggle dark mode', '切换深色模式')]
      ];
      navLabels.forEach(([selector, label]) => {
        const button = document.querySelector(selector);
        if (!button) return;
        button.title = L(label);
        button.setAttribute('aria-label', L(label));
      });
    });
  });
})();
