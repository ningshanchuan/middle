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
  const palette = { live: '#84edb8', born: '#e4fbb3', frame: '#ffe7ac', faint: '#7b9f89' };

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

  function watchStage(element, onVisible) {
    if (!window.IntersectionObserver) {
      onVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => onVisible(entry.isIntersecting), { threshold:.15 });
    observer.observe(element);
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
      story: say('Step once. Watch the four corners of the block.', '走一代，留意方块的四个角。'),
      cells: cellsFromRows(['oo', 'oo'])
    },
    blinker: {
      name: say('Blinker', '闪烁子'),
      story: say('Step twice to flip the line and bring it back.', '走两代，看看横线怎样翻转又恢复。'),
      cells: cellsFromRows(['ooo'])
    },
    pulsar: {
      name: say('Pulsar', '脉冲星'),
      story: say('Step three times to see how the four corners change and return to their starting pattern.', '走三代，观察图案的四角怎样变化，再恢复原样。'),
      cells: bar.flatMap(x => arms.flatMap(y => [[x, y], [y, x]]))
    },
    spaceship: {
      name: say('Lightweight spaceship', '轻型飞船'),
      story: say('Step four times. Compare the ship with its starting frame.', '走四代，对比飞船和起点的虚线框。'),
      cells: cellsFromRows(['.o..o', 'o....', 'o...o', 'oooo.'])
    },
    gun: {
      name: say('Gosper glider gun', '戈斯珀滑翔机枪'),
      story: say('Pause, then step once. Notice which squares light up.', '暂停一下，再走一代，留意哪些格子亮了。'),
      cells: cellsFromRows([
        '........................o', '......................o.o', '............oo......oo............oo',
        '...........o...o....oo............oo', 'oo........o.....o...oo', 'oo........o...o.oo....o.o',
        '..........o.....o.......o', '...........o...o', '............oo'
      ])
    },
    empty: {
      name: say('Empty board', '空棋盘'),
      story: say('Draw a few squares, then step once to see your pattern change.', '点亮几个格子，再走一代，看看图案怎么变。'),
      cells: []
    }
  };

  const boardText = {
    gunTitle: say('Watch the glider gun', '观察滑翔机发射器'), ownTitle: say('Your own pattern', '你自己的图案'),
    play: say('Play', '播放'), pause: say('Pause', '暂停'), burst: say('Step ×4', '连走四代'),
    gunCaption: say('Look below the launcher. Five lit squares form a glider that follows the dashed path.', '留意发射器下方。五个亮格拼成一架滑翔机，沿虚线斜着飞。'),
    patternCaption: say('The dashed frame marks the starting pattern. Watch which squares light up.', '虚线框标出起始图案。留意哪些格子亮了。'),
    emptyCaption: say('Tap a square to light it. Then step once to see your drawing change.', '轻点格子让它亮起来。走一代，看看你的图案怎么变。'),
    glider: say('★ First flight! The same shape is one square down and one square right.', '★ 首次飞行！原来的形状向右、向下各移了一格。'),
    block: say('Each cell has three live neighbors. The block stays fixed.', '每格都有三个活邻居。方块保持不变。'),
    blinker: say('Two steps bring the line back to its starting position.', '走两代，线条恢复原样。'),
    pulsar: say('The pulsar repeats every three generations.', '脉冲星每三代重复一次。'),
    spaceship: say('After four steps, the same shape is two squares to the left.', '四代之后，图案原样向左移了两格。'),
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

  // Colour shows how long a square has been lit: pale yellow when new, then mint, teal and blue.
  const ageColors = ['#f9ffc4', '#d3fbae', '#9df5b4', '#74ebbd', '#4fdcc6', '#40c2d3', '#4aa3dd', '#6b8fe0'];
  const ageLimits = [1, 2, 4, 8, 16, 32, 64];
  const ageBand = age => { let band = 0; while (band < ageLimits.length && age >= ageLimits[band]) band++; return band; };
  const trailLength = 9;

  function setupGarden() {
    const canvas = $('garden');
    const surface = canvasSurface(canvas);
    const { ctx } = surface;
    const patternButtons = [];
    const modeButtons = all('[data-board-mode]');
    const stepButton = $('board-step');
    const playButton = $('board-play');
    let selected = 'gun', mode = 'view', message = null, story = patterns.gun.story;
    let showingShift = false, inView = false, hover = null;
    let ages = new Map(), trail = new Map();
    let litAt = new Map(), darkAt = new Map();   // when a square lit up or went dark, for its flash and afterglow
    const settle = 1000;
    const sprites = new Map();
    let live = new Set(), old = new Set(), seed = new Set();
    let generation = 0, rate = 8, playing = false, custom = false;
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

    function fitGun() {
      center = [5, 9];
      zoom = 0;
      const available = Math.min(surface.w / 49, surface.h / 34);
      while (zoom > -9 && cellSize() > available) zoom--;
    }

    function select(name, preview = false) {
      selected = name;
      const pattern = patterns[name];
      story = pattern.story;
      const width = Math.max(0, ...pattern.cells.map(([x]) => x)) + 1;
      const height = Math.max(0, ...pattern.cells.map(([, y]) => y)) + 1;
      seed = new Set(pattern.cells.map(([x, y]) => key(x - Math.floor(width / 2), y - Math.floor(height / 2))));
      custom = false;
      restart();
      if (preview) {
        for (let i = 0; i < 92; i++) replaceBoard(nextGeneration(live), 0);
        old = live;
        generation = 92;
        playing = !reduceMotion.matches;
        update();
      }
    }

    function restart(note = null) {
      playing = false;
      showingShift = false;
      live = new Set(seed);
      old = live;
      ages = new Map(); trail = new Map(); litAt = new Map(); darkAt = new Map();
      generation = 0;
      seedBounds = bounds(seed);
      if (selected === 'gun' && !custom) fitGun();
      else recenter(seed, true);
      cursor = center.map(Math.floor);
      changedAt = 0;
      message = note;
      update();
      request();
    }

    function update() {
      write($('board-story'), story);
      write($('board-note'), message || boardText[mode]);
      write($('board-title'), custom ? boardText.ownTitle : selected === 'gun' ? boardText.gunTitle : patterns[selected].name);
      playButton.dataset.icon = playing ? 'pause' : 'play';
      write(playButton, playing ? boardText.pause : reduceMotion.matches ? boardText.burst : boardText.play);
      const gun = selected === 'gun' && !custom;
      $('gun-legend').hidden = !gun;
      write($('board-caption'), gun ? boardText.gunCaption : seed.size ? boardText.patternCaption : boardText.emptyCaption);
      updateMeters();
      $('board-rate').value = rate;
      press(patternButtons, 'pattern', custom ? '' : selected);
      press(modeButtons, 'boardMode', mode);
      canvas.dataset.mode = mode;
    }

    function updateMeters() {
      $('board-generation').textContent = generation;
      $('board-population').textContent = live.size;
    }

    // One glowing square per colour, drawn once and then stamped.
    function sprite(band, size) {
      const id = `${band}|${size.toFixed(2)}`;
      let stamp = sprites.get(id);
      if (stamp) return stamp;
      if (sprites.size > 60) sprites.clear();
      const scale = Math.min(window.devicePixelRatio || 1, 2), pad = Math.ceil(size * .7);
      const inset = Math.max(.5, size * .07), side = size - inset * 2, round = Math.min(9, size * .26);
      const image = document.createElement('canvas');
      image.width = image.height = Math.ceil((size + pad * 2) * scale);
      const paint = image.getContext('2d');
      paint.setTransform(scale, 0, 0, scale, 0, 0);
      paint.beginPath();
      paint.roundRect(pad + inset, pad + inset, side, side, round);
      paint.fillStyle = ageColors[band];
      paint.shadowColor = ageColors[band];
      paint.shadowBlur = size * (band < 2 ? .75 : .45) * scale;
      paint.fill();
      paint.shadowBlur = 0;
      if (size > 9) {
        const shine = paint.createLinearGradient(0, pad, 0, pad + size);
        shine.addColorStop(0, '#ffffff70'); shine.addColorStop(.45, '#ffffff00'); shine.addColorStop(1, '#06201f38');
        paint.fillStyle = shine;
        paint.fill();
      }
      stamp = { image, pad, full:image.width / scale };
      sprites.set(id, stamp);
      return stamp;
    }

    // A round burst of light, stamped over a square that has just lit up.
    let burst = null;
    function burstOfLight() {
      if (burst) return burst;
      burst = document.createElement('canvas');
      burst.width = burst.height = 128;
      const paint = burst.getContext('2d'), light = paint.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, '#fffff0'); light.addColorStop(.26, '#fbffd0c0'); light.addColorStop(.55, '#b9ffce3d'); light.addColorStop(1, '#84edb800');
      paint.fillStyle = light;
      paint.fillRect(0, 0, 128, 128);
      return burst;
    }

    function gridLines(w, h, size, x, y, every, color) {
      const gap = size * every;
      if (gap < 7) return;
      ctx.strokeStyle = color;
      ctx.beginPath();
      for (let line = ((x % gap) + gap) % gap; line < w; line += gap) { ctx.moveTo(line, 0); ctx.lineTo(line, h); }
      for (let line = ((y % gap) + gap) % gap; line < h; line += gap) { ctx.moveTo(0, line); ctx.lineTo(w, line); }
      ctx.stroke();
    }

    function draw(time) {
      const { w, h } = surface;
      const { size, x, y } = view();
      ctx.clearRect(0, 0, w, h);
      const glow = ctx.createRadialGradient(w * .46, h * .4, 0, w * .46, h * .4, Math.max(w, h) * .72);
      glow.addColorStop(0, '#17453f');
      glow.addColorStop(.5, '#0d2a2c');
      glow.addColorStop(1, '#06141b');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1;
      gridLines(w, h, size, x, y, 1, '#9fe8cc14');
      gridLines(w, h, size, x, y, 5, '#9fe8cc1f');

      const gun = selected === 'gun' && !custom;
      if (gun) {
        ctx.strokeStyle = '#ffe7ac7a';
        ctx.setLineDash([2, 7]);
        ctx.lineCap = 'round';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + size * 7, y + size * 7);
        ctx.lineTo(x + size * 37, y + size * 37);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineCap = 'butt';
        ctx.lineWidth = 1;
      }

      const still = reduceMotion.matches;
      const ease = still || !changedAt ? 1 : clamp((time - changedAt) * rate / 1000, 0, 1);
      // the faster the board runs, the shorter and gentler the light, so that squares stay easy to tell apart
      const beat = playing ? 1000 / rate : 1000;
      const flashTime = Math.min(230, beat * .5), afterglow = Math.min(210, beat * .55), strength = clamp(beat / 420, .3, 1);
      let moving = !still && !!changedAt && time - changedAt < settle;
      const seen = (px, py) => px + size > 0 && py + size > 0 && px < w && py < h;
      // squares that went dark leave a fading trail
      ctx.fillStyle = '#4fd3b4';
      for (const [cell, since] of trail) {
        const [cx, cy] = point(cell);
        const px = x + cx * size, py = y + cy * size;
        if (!seen(px, py)) continue;
        const left = clamp(1 - (since - 1 + ease) / trailLength, 0, 1);
        const edge = size * (.12 + .2 * (1 - left));
        ctx.globalAlpha = .05 + .24 * left * left;
        ctx.beginPath();
        ctx.roundRect(px + edge, py + edge, size - edge * 2, size - edge * 2, size * .22);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // the light of a square that has just gone dark dies away slowly
      const crowded = live.size > 4000;
      if (!still && !crowded) for (const [cell, dark] of darkAt) {
        const since = time - dark;
        if (since > settle || live.has(cell)) continue;
        moving = true;
        const [cx, cy] = point(cell);
        const px = x + cx * size, py = y + cy * size;
        if (!seen(px, py)) continue;
        const stamp = sprite(2, size);
        ctx.globalAlpha = (.4 + .4 * strength) * Math.exp(-Math.max(0, since) / afterglow);
        ctx.drawImage(stamp.image, px - stamp.pad, py - stamp.pad, stamp.full, stamp.full);
      }
      ctx.globalAlpha = 1;
      for (const cell of live) {
        const [cx, cy] = point(cell);
        const px = x + cx * size, py = y + cy * size;
        if (!seen(px, py)) continue;
        const band = ageBand(ages.get(cell) || 0);
        if (crowded) { ctx.fillStyle = ageColors[band]; ctx.fillRect(px + .5, py + .5, size - 1, size - 1); continue; }
        const stamp = sprite(band, size);
        ctx.drawImage(stamp.image, px - stamp.pad, py - stamp.pad, stamp.full, stamp.full);
      }
      // new squares flash, then settle to their colour; gentler when the board runs fast
      if (!still && !crowded) {
        const light = burstOfLight(), reach = size * (2.2 + 1.2 * strength);
        ctx.globalCompositeOperation = 'lighter';
        for (const [cell, lit] of litAt) {
          const since = Math.max(0, time - lit);
          if (since > settle || !live.has(cell)) continue;
          moving = true;
          const [cx, cy] = point(cell);
          const px = x + cx * size, py = y + cy * size;
          if (!seen(px, py)) continue;
          ctx.globalAlpha = strength * Math.exp(-since / flashTime);
          ctx.drawImage(light, px + size / 2 - reach / 2, py + size / 2 - reach / 2, reach, reach);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
      if (hover && !pointer && (mode === 'draw' || mode === 'erase')) {
        const erase = mode === 'erase' || live.has(key(...hover));
        ctx.fillStyle = erase ? '#ffb5a566' : '#f9ffc455';
        ctx.strokeStyle = erase ? '#ffb5a5' : '#f9ffc4';
        ctx.beginPath();
        ctx.roundRect(x + hover[0] * size + 1.5, y + hover[1] * size + 1.5, size - 3, size - 3, size * .24);
        ctx.fill(); ctx.stroke();
      }
      if (seedBounds && !gun) {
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
      return moving;
    }

    // Keep each square's age, and remember for a while where a square went dark.
    function replaceBoard(next, time) {
      const nextAges = new Map(), nextTrail = new Map(), nextLit = new Map(), nextDark = new Map();
      for (const cell of next) {
        const stays = live.has(cell);
        nextAges.set(cell, stays ? (ages.get(cell) || 0) + 1 : 0);
        const lit = stays ? litAt.get(cell) : time;
        if (lit && time - lit < settle) nextLit.set(cell, lit);
      }
      for (const [cell, dark] of darkAt) if (!next.has(cell) && time - dark < settle) nextDark.set(cell, dark);
      if (time) for (const cell of live) if (!next.has(cell)) nextDark.set(cell, time);
      for (const [cell, since] of trail) if (since < trailLength && !next.has(cell)) nextTrail.set(cell, since + 1);
      for (const cell of live) if (!next.has(cell)) nextTrail.set(cell, 1);
      old = live; live = next; ages = nextAges; trail = nextTrail; litAt = nextLit; darkAt = nextDark;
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
      replaceBoard(next, time);
      generation++;
      showingShift = false;
      changedAt = time;
      if (!custom && generation === milestones[selected]) {
        message = boardText[selected];
        showingShift = selected === 'glider';
        update();
      }
      if (!live.size) {
        playing = false;
        message = boardText.extinct;
        update();
      }
      updateMeters();
    }

    function paintFrame(time) {
      frame = 0;
      if (playing && inView && !document.hidden && time - lastTick >= 1000 / rate) {
        lastTick = time;
        advance(time);
      }
      const animating = draw(time);
      if ((playing && inView && !document.hidden) || animating) request();
    }

    function request() {
      if (!frame) frame = window.requestAnimationFrame(paintFrame);
    }

    function mark(x, y, fill) {
      if (fill && live.size < maxPopulation) { if (!live.has(key(x, y))) litAt.set(key(x, y), performance.now()); live.add(key(x, y)); }
      if (!fill) { if (live.delete(key(x, y))) darkAt.set(key(x, y), performance.now()); litAt.delete(key(x, y)); }
      ages.delete(key(x, y));
    }

    function startDrawing() {
      playing = false;
      showingShift = false;
      custom = true;
      generation = 0;
      old = live;
      trail = new Map();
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
      if (mode === 'view' || pointer || event.button !== 0) return;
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
      if (!pointer && event.pointerType === 'mouse' && (mode === 'draw' || mode === 'erase')) {
        const cell = eventCell(event);
        if (!hover || hover[0] !== cell[0] || hover[1] !== cell[1]) { hover = cell; request(); }
      }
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
    canvas.addEventListener('pointerleave', () => { if (hover) { hover = null; request(); } });

    // Small moving pictures. Each one is a short loop worked out in advance with the same rules.
    const films = [];
    function makeThumbnail(id, cells) {
      const icon = document.createElement('i');
      icon.setAttribute('aria-hidden', 'true');
      const film = document.createElement('canvas');
      icon.append(film);
      const across = Math.max(0, ...cells.map(([x]) => x)) + 1, down = Math.max(0, ...cells.map(([, y]) => y)) + 1;
      const loop = { glider:[15, 9, 60], block:[8, 5, 1], blinker:[9, 5, 2], pulsar:[23, 15, 3], spaceship:[17, 9, 34], gun:[38, 22, 30], empty:[9, 5, 1] }[id];
      const [columns, rows, length] = loop;
      const left = Math.floor((columns - across) / 2), top = id === 'gun' ? 6 : Math.floor((rows - down) / 2);
      const wraps = id === 'glider' || id === 'spaceship';
      let board = new Set(cells.map(([x, y]) => key(x + left, y + top)));
      const frames = [];
      for (let i = 0; i < length; i++) {
        frames.push(board);
        if (!wraps) { board = nextGeneration(board); continue; }
        // a board whose edges are joined, so that the traveller comes back
        const copies = new Set();
        for (const cell of board) {
          const [x, y] = point(cell);
          for (const dx of [-columns, 0, columns]) for (const dy of [-rows, 0, rows]) copies.add(key(x + dx, y + dy));
        }
        board = new Set([...nextGeneration(copies)].filter(cell => { const [x, y] = point(cell); return x >= 0 && y >= 0 && x < columns && y < rows; }));
      }
      films.push({ film, frames, columns, rows });
      return icon;
    }

    let filmStep = 0, filmTimer = 0;
    function drawFilms() {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      for (const { film, frames, columns, rows } of films) {
        const w = film.clientWidth, h = film.clientHeight;
        if (!w || !h) continue;
        if (film.width !== Math.round(w * scale) || film.height !== Math.round(h * scale)) { film.width = Math.round(w * scale); film.height = Math.round(h * scale); }
        const paint = film.getContext('2d'), size = Math.min(w / columns, h / rows);
        const now = frames[filmStep % frames.length], before = frames[(filmStep + frames.length - 1) % frames.length];
        paint.setTransform(scale, 0, 0, scale, 0, 0);
        paint.clearRect(0, 0, w, h);
        const x = (w - size * columns) / 2, y = (h - size * rows) / 2, edge = size * .07;
        const square = cell => { const [cx, cy] = point(cell); paint.beginPath(); paint.roundRect(x + cx * size + edge, y + cy * size + edge, size - edge * 2, size - edge * 2, size * .24); paint.fill(); };
        paint.fillStyle = '#4fd3b440';
        for (const cell of before) if (!now.has(cell)) square(cell);
        for (const cell of now) { paint.fillStyle = frames.length > 1 && !before.has(cell) ? ageColors[0] : ageColors[3]; square(cell); }
      }
    }
    function runFilms(on) {
      clearInterval(filmTimer);
      drawFilms();
      if (on && !reduceMotion.matches) filmTimer = setInterval(() => { if (!document.hidden) { filmStep++; drawFilms(); } }, 260);
    }

    for (const [id, pattern] of Object.entries(patterns)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pattern-pick';
      button.dataset.pattern = id;
      const label = document.createElement('span');
      label.dataset.zh = pattern.name.zh;
      label.textContent = pattern.name.en;
      button.append(makeThumbnail(id, pattern.cells), label);
      button.onclick = () => {
        mode = id === 'empty' ? 'draw' : 'view';
        select(id);
        if (id === 'empty') canvas.focus();
      };
      $('pattern-library').append(button);
      patternButtons.push(button);
    }
    Lab.translate($('pattern-library'));
    new ResizeObserver(drawFilms).observe($('pattern-library'));
    watchStage($('pattern-library'), runFilms);
    modeButtons.forEach(button => {
      button.onclick = () => { mode = button.dataset.boardMode; message = boardText[mode]; hover = null; update(); request(); };
    });
    stepButton.onclick = () => { playing = false; advance(performance.now()); update(); request(); };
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
      mode = 'view'; select('gun', true);
      canvas.focus();
    };
    $('board-speed').oninput = event => { rate = +event.currentTarget.value; update(); };
    new ResizeObserver(() => {
      surface.fit();
      if (!generation && !custom && selected === 'gun') fitGun();
      request();
    }).observe(canvas);
    watchStage(canvas, visible => { inView = visible; lastTick = performance.now(); if (visible) request(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && inView) request(); });
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) playing = false;
      update(); request();
    });
    surface.fit();
    select('gun', true);
    draw(performance.now());
    const glider = new Set(patterns.glider.cells.map(([x, y]) => key(x, y)));
    let shifted = glider;
    for (let i = 0; i < 4; i++) shifted = nextGeneration(shifted);
    for (const [id, cells] of [['glider-before', glider], ['glider-after', shifted]]) {
      for (let i = 0; i < 16; i++) {
        const cell = document.createElement('i');
        cell.classList.toggle('lit', cells.has(key(i % 4, Math.floor(i / 4))));
        $(id).append(cell);
      }
    }
    Lab.onLang(() => { update(); if (document.activeElement === canvas) announceCursor(); });
  }

  const line = ['.....', '.....', '.ooo.', '.....', '.....'];
  const puzzleRounds = [
    { start:line, target:[2, 2] },
    { start:line, target:[2, 1] },
    { start:line, target:[1, 2] },
    { start:['.....', '..o..', '.ooo.', '..o..', '.....'], target:[2, 2] }
  ];
  const puzzleText = {
    lit: say('The framed cell is lit in the next generation.', '下一代里，框里的格子亮着。'),
    dark: say('The framed cell is dark in the next generation.', '下一代里，框里的格子暗着。'),
    birth: say('It lights up. A dark cell needs exactly three live neighbors.', '它点亮了。暗格恰好有三个活邻居才会点亮。'),
    survival: say('It stays lit. Two or three live neighbors keep it alive.', '它继续亮着。两个或三个活邻居能让它存活。'),
    under: say('It goes dark. It has fewer than two live neighbors.', '它熄灭了。活邻居不到两个。'),
    over: say('It goes dark. It has more than three live neighbors.', '它熄灭了。活邻居超过三个。'),
    staysDark: say('It stays dark. A dark cell needs exactly three live neighbors.', '它保持暗着。暗格恰好有三个活邻居才会点亮。'),
    positions: [
      pair('Upper left', '左上'), pair('Above', '上方'), pair('Upper right', '右上'),
      pair('Left', '左边'), pair('Framed cell', '框里的格子'), pair('Right', '右边'),
      pair('Lower left', '左下'), pair('Below', '下方'), pair('Lower right', '右下')
    ]
  };
  const neighborCounts = Array.from({ length:9 }, (_, n) =>
    say(`${n} live ${n === 1 ? 'neighbor' : 'neighbors'}`, `${n} 个活邻居`));

  function setupPuzzle() {
    const now = $('puzzle-now');
    const after = $('puzzle-after');
    let round = 0;
    let cells;
    const squares = puzzleText.positions.map((position, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'puzzle-cell';
      const output = document.createElement('i');
      output.setAttribute('aria-hidden', 'true');
      if (index === 4) {
        button.classList.add('target');
        output.classList.add('target');
      }
      now.append(button);
      after.append(output);
      button.onclick = () => {
        const cell = positionAt(index);
        if (cells.has(cell)) cells.delete(cell);
        else cells.add(cell);
        render();
      };
      return { button, output, position };
    });

    function positionAt(index) {
      const [column, row] = puzzleRounds[round].target;
      return key(column + index % 3 - 1, row + Math.floor(index / 3) - 1);
    }

    function render() {
      const next = nextGeneration(cells);
      let neighbors = 0;
      squares.forEach(({ button, output, position }, index) => {
        const cell = positionAt(index);
        const lit = cells.has(cell);
        button.setAttribute('aria-label', L(position));
        button.setAttribute('aria-pressed', String(lit));
        if (lit && index !== 4) neighbors++;
        output.classList.toggle('lit', next.has(cell));
      });
      const lit = cells.has(positionAt(4));
      const staysLit = next.has(positionAt(4));
      const result = lit ? (staysLit ? 'survival' : neighbors < 2 ? 'under' : 'over')
        : staysLit ? 'birth' : 'staysDark';
      write($('puzzle-count'), neighborCounts[neighbors]);
      write($('puzzle-feedback'), puzzleText[result]);
      write($('puzzle-state'), staysLit ? puzzleText.lit : puzzleText.dark);
    }

    function showExample(index) {
      round = index;
      cells = new Set(cellsFromRows(puzzleRounds[round].start).map(([x, y]) => key(x, y)));
      render();
    }

    $('puzzle-next').onclick = () => showExample((round + 1) % puzzleRounds.length);
    $('puzzle-reset').onclick = () => showExample(0);
    showExample(0);
    Lab.onLang(render);
  }

  const printerText = {
    triangleCaption: say('Look for smaller triangles inside the Sierpiński triangle.', '看看谢尔宾斯基三角形里套着哪些小三角形。'),
    stripeCaption: say('Compare the repeating left edge with the jagged center.', '对比左边重复的花纹和中间杂乱的花纹。'),
    otherCaption: say('The top row is the starting pixel. Each lower row shows one update.', '顶上是起初那个亮格。往下每一行表示更新一次。'),
    bits: pair('Above: {a}, {b}, {c}. Below: {d}.', '上一行从左到右：{a}、{b}、{c}。下一行：{d}。')
  };

  function setupPrinter() {
    const surface = canvasSurface($('printer'));
    const { ctx } = surface;
    const presetButtons = all('[data-rule]');
    const dial = $('rule-dial');
    const width = 65, height = 32;
    const values = [];
    let rule = 90, rows = [];
    let frame = 0, revealStart = 0, hasShown = false, openingRows = 12;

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
      const progress = reduceMotion.matches ? 1 : revealStart ? clamp((time - revealStart) / 1250, 0, 1) : Number(hasShown);
      const visible = openingRows + Math.floor(progress * (height - openingRows));
      ctx.clearRect(0, 0, w, h);
      const light = ctx.createLinearGradient(0, 0, 0, h);
      light.addColorStop(0, '#193c36');
      light.addColorStop(1, '#0b2526');
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < visible; y++) {
        ctx.fillStyle = y % 4 === 0 ? palette.born : palette.live;
        for (let x = 0; x < width; x++) {
          if (rows[y][x]) ctx.fillRect(originX + x * size, originY + y * size, size * .92, size * .92);
        }
      }
      if (revealStart && progress < 1) request();
      else revealStart = 0;
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function render() {
      const caption = rule === 90 ? printerText.triangleCaption
        : rule === 30 ? printerText.stripeCaption : printerText.otherCaption;
      write($('printer-caption'), caption);
      press(presetButtons, 'rule', rule);
      dial.value = rule;
      $('rule-value').value = rule;
      values.forEach(({ button, output, bits, index }) => {
        const on = (rule >> index) & 1;
        output.classList.toggle('lit', on);
        button.setAttribute('aria-pressed', String(!!on));
        const state = number => Lab.lang === 'zh' ? (number ? '亮' : '暗') : (number ? 'lit' : 'dark');
        button.setAttribute('aria-label', Lab.fmt(printerText.bits, { a:state(bits[0]), b:state(bits[1]), c:state(bits[2]), d:state(on) }));
      });
      request();
    }

    function setRule(number) {
      rule = number;
      runRule();
      hasShown = true;
      revealStart = 0;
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
    presetButtons.forEach(button => { button.onclick = () => setRule(+button.dataset.rule); });
    dial.oninput = () => setRule(+dial.value);
    $('printer-reset').onclick = () => {
      hasShown = true;
      openingRows = 1;
      revealStart = performance.now();
      request();
    };
    new ResizeObserver(() => { surface.fit(); request(); }).observe($('printer'));
    watchStage($('printer'), visible => {
      if (!visible || hasShown) return;
      hasShown = true;
      revealStart = performance.now();
      request();
    });
    surface.fit();
    runRule();
    render();
    Lab.onLang(render);
  }

  const flockText = {
    start: say('Fly', '起飞'), pause: say('Pause flight', '暂停飞行'), burst: say('Advance flight', '再飞一小段'),
    noPairs: say('No pairs', '没有近邻')
  };

  function setupFlock() {
    const canvas = $('flock');
    const surface = canvasSurface(canvas);
    const { ctx } = surface;
    const controls = ['separation', 'alignment', 'cohesion'];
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
    const blend = { separation:72, alignment:70, cohesion:46 };
    const weight = { ...blend };
    let birds = freshBirds(), example = 'ants';
    let playing = !reduceMotion.matches, inView = false, frame = 0, last = 0, carry = 0, lastReading = 0;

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
      press(examples, 'world', example);
      examples.forEach(button => { $(`world-${button.dataset.world}`).hidden = example !== button.dataset.world; });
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
      if (!playing || !inView || document.hidden) return;
      carry += Math.min(50, now - last);
      last = now;
      const dt = 1000 / 60;
      while (carry >= dt) { steer(); carry -= dt; }
      draw();
      if (now - lastReading >= 140) { updateMeter(); lastReading = now; }
      frame = requestAnimationFrame(animate);
    }

    function resume() {
      if (frame || !playing || !inView || document.hidden) return;
      last = performance.now();
      carry = 0;
      frame = requestAnimationFrame(animate);
    }

    $('flock-play').onclick = () => {
      if (reduceMotion.matches) for (let step = 0; step < 30; step++) steer();
      else playing = !playing;
      resume();
      render();
    };
    $('flock-reset').onclick = () => {
      birds = freshBirds();
      Object.assign(weight, blend);
      render();
    };
    $('flock-all').onclick = () => {
      Object.assign(weight, blend);
      if (!playing) for (let step = 0; step < 8; step++) steer();
      render();
    };
    for (const id of controls) {
      $(id).oninput = event => {
        weight[id] = +event.currentTarget.value;
        if (!playing) for (let step = 0; step < 8; step++) steer();
        render();
      };
    }
    examples.forEach(button => { button.onclick = () => { example = button.dataset.world; render(); }; });
    watchStage(canvas, visible => { inView = visible; resume(); });
    document.addEventListener('visibilitychange', resume);
    reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) playing = false; render(); });
    new ResizeObserver(() => { surface.fit(); draw(); }).observe(canvas);
    surface.fit();
    for (let step = 0; step < 100; step++) steer();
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
      q: pair('Which rule makes a pattern with triangular gaps from one lit square?', '从一个亮格开始，哪条规则会生成带三角形空隙的图案？'),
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
      options: [pair('A traffic wave forms as each driver reacts to the car ahead.', '每个司机根据前车的动作减速，减速逐辆传开。'), pair('A team follows a route its captain planned.', '队员沿着队长安排好的路线走。'), pair('Someone draws each step of a glider’s path by hand.', '有人手动画出滑翔机经过的每一步。')],
      answer:0, explain:pair('Each driver reacts locally. Together the drivers create a backward-moving wave.', '每个司机根据附近车辆的动作调整车速。减速逐辆向后传，形成减速波。')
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
    const text = all('.life-lesson [data-zh]').filter(el => !el.closest('[data-noread]'))
      .map(el => pair(el.dataset.en, el.dataset.zh));
    text.push(...all('.life-lesson [data-zh-html]').filter(el => !el.closest('[data-noread]'))
      .map(el => pair(plain(el.dataset.enHtml), plain(el.dataset.zhHtml))));
    text.push(...all('section[data-nav]').map(el => pair(el.dataset.nav, el.dataset.navZh)));
    return rowsForSpeech(text);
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
      ...staticSpeech(), ...rowsForSpeech(speech), ...readoutSpeech(),
      ...rowsForSpeech([pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')]),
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
