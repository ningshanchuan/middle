(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const svgNS = 'http://www.w3.org/2000/svg';
  const words = (en, zh) => ({ en, zh });
  const showText = (id, pair) => {
    const el = $(id);
    const text = Lab.L(pair);
    if (el.textContent !== text) el.textContent = text;
  };
  const rowsFor = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [
    Lab.speechNorm(pair[lang].replace(/[\p{Extended_Pictographic}️‍★▶]/gu, ' ')), lang
  ]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = (type, attributes) => {
    const el = document.createElementNS(svgNS, type);
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  };

  function drawing(canvas, paint) {
    const ctx = canvas.getContext('2d');
    let frame = 0;
    const redraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const {width, height} = canvas.getBoundingClientRect();
        if (!ctx || !width || !height) return;
        const scale = Math.min(devicePixelRatio || 1, 2);
        const pixelsWide = Math.round(width * scale), pixelsHigh = Math.round(height * scale);
        if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
        if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
        ctx.clearRect(0, 0, width, height);
        paint(ctx, width, height);
      });
    };
    new ResizeObserver(redraw).observe(canvas);
    return redraw;
  }

  const modelInfo = {
    gfp: {
      id: '1EMA', credit:words('Ormö and colleagues · PDB 1EMA ↗', 'Ormö 等 · PDB 1EMA ↗'), view: [-.28, -.35], hues: [151],
      title: words('Green fluorescent protein (GFP)', '绿色荧光蛋白（GFP）'),
      caption: words('Drag or use arrow keys. The bright dot marks the light-emitting center.', '拖动或按方向键旋转。亮点标出了发光的中心。'),
      fact: words('A jellyfish makes this protein. Blue light makes its center glow green, like a lit pixel.', '这种蛋白质来自水母。蓝光一照，它的中心就像亮起的像素一样发出绿光。')
    },
    hemoglobin: {
      id: '4HHB', credit:words('Fermi and colleagues · PDB 4HHB ↗', 'Fermi 等 · PDB 4HHB ↗'), view: [.3, .55], hues: [166, 199, 35, 322],
      title: words('Human hemoglobin', '人血红蛋白'),
      caption: words('Drag or use arrow keys. Find four chains and their four bright iron spots.', '拖动或按方向键旋转。找出四条链和四个代表铁的亮点。'),
      fact: words('Your muscles need oxygen when you run. Each bright spot marks where hemoglobin can hold oxygen.', '跑步时，肌肉需要氧气。每个亮点都标出了血红蛋白能结合氧气的位置。')
    },
    insulin: {
      id: '4INS', credit:words('Baker and colleagues · PDB 4INS ↗', 'Baker 等 · PDB 4INS ↗'), view: [.2, -.5], hues: [165, 37],
      title: words('Pig insulin', '猪胰岛素'),
      caption: words('Drag or use arrow keys. Look for two short chains in this model of pig insulin.', '拖动或按方向键旋转。在猪胰岛素模型里找找两条短链。'),
      fact: words('After a meal, insulin helps control blood sugar. It binds a receptor, the cell’s signal receiver.', '饭后，胰岛素帮助调节血糖。它会结合受体，也就是细胞的信号接收器。')
    }
  };

  function prepareBackbone({chains, markers}) {
    const points = chains.flat();
    const center = [0, 1, 2].map(axis => points.reduce((total, p) => total + p[axis], 0) / points.length);
    const centered = p => p.map((value, axis) => value - center[axis]);
    const radius = Math.max(...points.map(p => Math.hypot(...centered(p))));
    const normalize = p => centered(p).map(value => value / radius);
    const backbone = chains.map(chain => chain.map(normalize));
    const segments = backbone.flatMap((chain, chainIndex) => chain.slice(1).flatMap((b, i) => {
      const a = chain[i];
      if (Math.hypot(...b.map((v, j) => v - a[j])) * radius > 7.2) return [];
      return [{a, b, chainIndex, place:i / (chain.length - 1)}];
    }));
    return {segments, markers:markers.map(normalize)};
  }

  function makeViewer(canvas, models, key, onMove = () => {}) {
    let pitch, yaw, drag, turning = 0;
    const redraw = drawing(canvas, (ctx, w, h) => {
      const {segments, markers} = models[key];
      const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const scale = Math.min(w, h) * .425;
      const project = ([a, b, c]) => {
        const x = a * cy + c * sy, z1 = -a * sy + c * cy;
        const y = b * cp - z1 * sp, z = b * sp + z1 * cp;
        const p = 1 + z * .14;
        return {x:w / 2 + x * scale * p, y:h / 2 + y * scale * p, z};
      };
      const shapes = segments.map(({a, b, chainIndex, place}) => {
        const start = project(a), end = project(b);
        return {start, end, chainIndex, place, z:(start.z + end.z) / 2};
      });
      shapes.sort((a, b) => a.z - b.z);
      ctx.lineCap = 'round';
      for (const shape of shapes) {
        const {start, end, chainIndex, place, z} = shape;
        const weight = (key === 'gfp' ? 8 : 7) * (.9 + z * .21) * Math.min(1, h / 330 + .24);
        const hue = modelInfo[key].hues[chainIndex] + (key === 'gfp' ? place * 35 - 22 : 0);
        const light = Math.round(60 + z * 25);
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = '#0c2437';
        ctx.lineWidth = weight + 1;
        ctx.stroke();
        ctx.strokeStyle = `hsl(${hue} 70% ${light}%)`;
        ctx.lineWidth = weight;
        ctx.stroke();
      }
      // Place the location markers above the backbone so they stay visible through the fold.
      for (const marker of markers) {
        const {x, y} = project(marker);
        const halo = ctx.createRadialGradient(x, y, 1, x, y, 22);
        halo.addColorStop(0, '#f6ff96');
        halo.addColorStop(.28, '#d1f956a0');
        halo.addColorStop(1, '#b5f36600');
        ctx.fillStyle = halo;
        ctx.fillRect(x - 22, y - 22, 44, 44);
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffb0';
        ctx.fill();
        ctx.strokeStyle = '#344449';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    function reset(next = key) {
      cancelAnimationFrame(turning);
      key = next;
      [pitch, yaw] = modelInfo[key].view;
      redraw();
    }
    function turn() {
      cancelAnimationFrame(turning);
      const origin = yaw, start = performance.now();
      const angle = Math.PI / 3;
      const step = now => {
        const t = reduced.matches ? 1 : Math.min(1, (now - start) / 460);
        yaw = origin + angle * (1 - (1 - t) ** 3);
        redraw();
        if (t < 1) turning = requestAnimationFrame(step);
      };
      turning = requestAnimationFrame(step);
      onMove();
    }
    reset();
    if (canvas.tabIndex < 0) return;
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      cancelAnimationFrame(turning);
      canvas.setPointerCapture(event.pointerId);
      drag = {id:event.pointerId, x:event.clientX, y:event.clientY};
    });
    canvas.addEventListener('pointermove', event => {
      if (event.pointerId !== drag?.id) return;
      yaw += (event.clientX - drag.x) * .016;
      pitch += (event.clientY - drag.y) * .016;
      drag.x = event.clientX;
      drag.y = event.clientY;
      redraw();
      onMove();
    });
    canvas.addEventListener('lostpointercapture', () => { drag = null; });
    canvas.addEventListener('keydown', event => {
      const steps = {ArrowLeft:[0, -.2], ArrowRight:[0, .2], ArrowUp:[-.2, 0], ArrowDown:[.2, 0]};
      if (!Object.hasOwn(steps, event.key)) return;
      event.preventDefault();
      cancelAnimationFrame(turning);
      pitch += steps[event.key][0];
      yaw += steps[event.key][1];
      redraw();
      onMove();
    });
    return {turn, reset};
  }

  const initialFold = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [3, 3]];
  const waterShy = [true, false, true, true, false, true, true, true];
  const distance = ([x, y], [a, b]) => Math.abs(x - a) + Math.abs(y - b);
  const directions = [[0, -1], [-1, 0], [1, 0], [0, 1]];
  const contactPairs = chain => chain.flatMap((a, i) => waterShy[i] ? chain.flatMap((b, j) =>
    j > i + 1 && waterShy[j] && distance(a, b) === 1 ? [[i, j]] : []) : []);
  const movesFor = (chain, index) => {
    const before = chain[index - 1], after = chain[index + 1];
    const [x, y] = before || after;
    return directions.map(([dx, dy]) => [x + dx, y + dy]).filter(point =>
      point.every(n => n >= 0 && n < 5) &&
      (!before || !after || distance(after, point) === 1) && !chain.some(bead => distance(bead, point) === 0));
  };
  const foldMessage = {
    inside:words('Try folding inward. Tap the plus to move bead 7.', '试试向里折。点加号，就能移动第 7 颗珠子。'),
    edge:words('Let’s test the inside too. Tap the plus to move bead 7.', '也来试试向里折。点加号，移动第 7 颗珠子。'),
    first:words('Two square beads touched! Try curling beads 1 and 8 inward. Can you make three pairs?', '两颗方珠靠拢啦！试着把第 1 和第 8 颗向内移。能凑出三对吗？'),
    one:words('One pair is touching. Try another corner or end to bring more beads together.', '有一对方珠靠在一起。试着移动拐角或末端，让更多方珠靠拢。'),
    second:words('Two pairs! See if one move can bring another pair together.', '已经有两对！再试一步，看看能不能多凑一对。'),
    win:words('★ Three pairs! You found a low-energy fold.', '★ 凑齐三对！你找到了一个低能量折法。'),
    free:words('Pick a corner or end bead to find its next move.', '点一颗拐角或末端的珠子，看看它能往哪儿移。'),
    selected:words('Tap a plus to move the bead. Dashed lines mark contacts.', '点加号移动珠子。虚线标出了接触位置。'),
    stuck:words('This part needs to stay connected. Try a corner or an end bead.', '这段要保持连在一起。试试拐角或末端的珠子。'),
    invalid:words('Try a square with a plus. The chain must stay joined.', '试试有加号的格子。珠链必须保持相连。')
  };
  const tiltMessages = {
    ready:words('Slide the angle and watch the last link.', '滑动角度，看看最后一截连线。'),
    same:words('You called it! The link swings up like a door on a hinge.', '猜对啦！连线像门绕着铰链一样转动。'),
    stretch:words('Look closely. The link turns without stretching, like a door on a hinge.', '仔细看，连线转了，长度却不变，就像门绕着铰链转动。')
  };
  const tiltLabels = [words('Bead 8 angle', '第 8 颗珠子的角度'), words('Bead 1 angle', '第 1 颗珠子的角度')];
  const beadLabel = index => waterShy[index]
    ? words(`Bead ${index + 1}, water-shy`, `第 ${index + 1} 颗珠子，疏水`)
    : words(`Bead ${index + 1}, water-friendly`, `第 ${index + 1} 颗珠子，亲水`);
  const gridLabel = ([x, y]) => words(`Row ${y + 1}, column ${x + 1}`, `第 ${y + 1} 行、第 ${x + 1} 列`);
  const targetLabel = point => {
    const {en, zh} = gridLabel(point);
    return words(`Move to ${en.toLowerCase()}`, `移到${zh}`);
  };
  const contactLabel = count => words(`${count} of 3 contact pairs`, `已凑出 ${count} 对，目标 3 对`);
  const angleLabel = angle => words(`${angle} degrees`, `${angle} 度`);

  function makeFoldGame() {
    const board = $('foldBoard'), lines = $('foldLines');
    const history = [];
    let chain = initialFold, selected = -1, guess, message, drag;
    let tiltGuess, tilted = false, end = 0, sideView = false, motion = 0, suppressClick = false;
    const angles = [0, 0];
    const place = (el, [x, y]) => {
      el.style.left = `${(x + .5) * 20}%`;
      el.style.top = `${(y + .5) * 20}%`;
    };
    const beads = chain.map((_, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `fold-bead ${waterShy[i] ? 'h' : 'p'}`;
      el.innerHTML = `<span aria-hidden="true">${i + 1}</span>`;
      el.addEventListener('click', event => {
        if (suppressClick) return;
        select(i);
        if (event.detail === 0) $('foldTargets').firstElementChild?.focus();
      });
      el.addEventListener('pointerdown', event => beginDrag(event, i));
      el.addEventListener('pointermove', moveDrag);
      el.addEventListener('pointerup', dropDrag);
      el.addEventListener('pointercancel', clearDrag);
      el.addEventListener('lostpointercapture', clearDrag);
      $('foldBeads').append(el);
      return el;
    });

    function paintLines(previous) {
      cancelAnimationFrame(motion);
      const target = chain;
      const links = target.slice(1).map((_, i) => ({i, j:i + 1, el:svg('line', {})}));
      for (const [i, j] of contactPairs(target)) links.push({i, j, el:svg('line', {class:'contact'})});
      lines.replaceChildren(...links.map(link => link.el));
      const start = performance.now();
      const paint = now => {
        const t = previous && !reduced.matches ? Math.min(1, (now - start) / 190) : 1;
        const progress = 1 - (1 - t) ** 3;
        const coords = target.map((p, i) => previous ? p.map((n, j) => previous[i][j] + (n - previous[i][j]) * progress) : p);
        for (const {i, j, el} of links) {
          ['x1', 'y1', 'x2', 'y2'].forEach((name, k) => el.setAttribute(name, 50 + coords[k < 2 ? i : j][k % 2] * 100));
        }
        if (t < 1) motion = requestAnimationFrame(paint);
      };
      paint(start);
    }

    function render(previous) {
      const contacts = contactPairs(chain).length;
      $('foldGuess').hidden = Boolean(guess);
      $('foldTools').hidden = !guess;
      $('foldWhy').hidden = !history.length;
      $('foldMeter').hidden = !history.length;
      $('tiltOpen').hidden = !history.length;
      if (!history.length) setTiltOpen(false);
      $('foldUndo').hidden = !history.length;
      $('foldScore').textContent = `${contacts} / 3`;
      $('foldScore').setAttribute('aria-label', Lab.L(contactLabel(contacts)));
      showText('foldEnergy', energyLabel(contacts));
      all('#energyTicks i').forEach((el, i) => el.classList.toggle('filled', i < contacts));
      if (message) showText('foldStatus', foldMessage[message]);
      beads.forEach((el, i) => {
        el.disabled = !guess || (!history.length && i !== 6);
        el.setAttribute('aria-label', Lab.L(beadLabel(i)));
        el.setAttribute('aria-description', Lab.L(gridLabel(chain[i])));
        el.setAttribute('aria-pressed', i === selected);
        place(el, chain[i]);
      });
      $('foldTargets').replaceChildren();
      if (selected >= 0) {
        for (const point of movesFor(chain, selected)) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'fold-target';
          button.setAttribute('aria-label', Lab.L(targetLabel(point)));
          place(button, point);
          button.addEventListener('click', () => applyMove(point, true));
          $('foldTargets').append(button);
        }
      }
      paintLines(previous);
      renderTilt();
    }

    function select(index) {
      if (!guess || (!history.length && index !== 6)) return;
      selected = index;
      const moves = movesFor(chain, index);
      if (!moves.length) message = 'stuck';
      else message = history.length ? 'selected' : guess;
      render();
    }

    function applyMove(point, focusBead = false) {
      if (selected < 0 || !movesFor(chain, selected).some(p => distance(p, point) === 0)) {
        if (selected >= 0 && distance(chain[selected], point) !== 0) {
          message = movesFor(chain, selected).length ? 'invalid' : 'stuck';
          render();
        }
        return;
      }
      const moved = selected;
      const previous = chain;
      history.push(previous);
      chain = chain.map((p, i) => i === moved ? point : p);
      const contacts = contactPairs(chain).length;
      message = history.length === 1 ? 'first' : ['free', 'one', 'second', 'win'][contacts];
      selected = -1;
      render(previous);
      if (focusBead) beads[moved].focus({preventScroll:true});
    }

    function beginDrag(event, index) {
      if (beads[index].disabled || !event.isPrimary || event.button !== 0) return;
      const el = beads[index];
      el.setPointerCapture(event.pointerId);
      drag = {id:event.pointerId, index, el, x:event.clientX, y:event.clientY, moved:false};
    }

    function moveDrag(event) {
      if (event.pointerId !== drag?.id) return;
      const x = event.clientX - drag.x, y = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(x, y) < 8) return;
      if (!drag.moved) select(drag.index);
      drag.moved = true;
      if (!movesFor(chain, drag.index).length) return;
      drag.el.classList.add('dragging');
      drag.el.style.setProperty('--offset-x', `${x}px`);
      drag.el.style.setProperty('--offset-y', `${y}px`);
    }

    function clearDrag() {
      if (!drag) return;
      drag.el.classList.remove('dragging');
      drag.el.style.removeProperty('--offset-x');
      drag.el.style.removeProperty('--offset-y');
      drag = null;
    }

    function dropDrag(event) {
      if (event.pointerId !== drag?.id) return;
      const {moved} = drag;
      clearDrag();
      if (!moved) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 0);
      const box = board.getBoundingClientRect();
      const point = [Math.floor((event.clientX - box.left) * 5 / box.width), Math.floor((event.clientY - box.top) * 5 / box.height)];
      applyMove(point);
    }

    all('[data-guess]').forEach(button => button.addEventListener('click', () => {
      guess = button.dataset.guess;
      selected = 6;
      message = guess;
      render();
      $('foldTargets').firstElementChild?.focus();
    }));
    $('foldUndo').addEventListener('click', () => {
      if (!history.length) return;
      const previous = chain;
      chain = history.pop();
      selected = history.length ? -1 : 6;
      message = history.length === 1 ? 'first' : ['free', 'one', 'second', 'win'][contactPairs(chain).length];
      if (!history.length) {
        message = guess;
        resetTilt();
      }
      render(previous);
      if (!history.length) $('foldTargets').firstElementChild?.focus();
    });
    $('foldReset').addEventListener('click', () => {
      const previous = chain;
      history.length = 0;
      [chain, selected, guess, message] = [initialFold, -1, undefined, undefined];
      resetTilt();
      render(previous);
      document.querySelector('[data-guess]').focus();
    });
    function setTiltOpen(open) {
      $('tiltPanel').hidden = !open;
      $('tiltOpen').setAttribute('aria-expanded', open);
    }
    function resetTilt() {
      tiltGuess = undefined;
      tilted = sideView = false;
      end = 0;
      angles.fill(0);
    }
    function renderTilt() {
      const angle = angles[end];
      $('tiltGuess').hidden = Boolean(tiltGuess);
      $('tiltTools').hidden = !tiltGuess;
      $('tiltExtras').hidden = !tilted;
      $('tiltAngle').value = angle;
      showText('tiltLabel', tiltLabels[end]);
      $('tiltValue').textContent = `${angle}°`;
      $('tiltAngle').setAttribute('aria-valuetext', Lab.L(angleLabel(angle)));
      $('tiltSwitch').setAttribute('aria-pressed', end === 1);
      $('tiltTurn').setAttribute('aria-pressed', sideView);
      showText('tiltStatus', tiltMessages[tilted ? tiltGuess : 'ready']);
      drawTilt();
    }
    $('tiltOpen').addEventListener('click', () => {
      const open = $('tiltPanel').hidden;
      setTiltOpen(open);
      if (open) (tiltGuess ? $('tiltAngle') : document.querySelector('[data-tilt]')).focus();
      drawTilt();
    });
    all('[data-tilt]').forEach(button => button.addEventListener('click', () => {
      tiltGuess = button.dataset.tilt;
      renderTilt();
      $('tiltAngle').focus();
    }));
    $('tiltAngle').addEventListener('input', () => {
      angles[end] = Number($('tiltAngle').value);
      tilted = true;
      renderTilt();
    });
    $('tiltTurn').addEventListener('click', () => {
      sideView = !sideView;
      renderTilt();
    });
    $('tiltSwitch').addEventListener('click', () => {
      end = 1 - end;
      renderTilt();
      $('tiltAngle').focus();
    });
    $('tiltReset').addEventListener('click', () => {
      resetTilt();
      renderTilt();
      document.querySelector('[data-tilt]').focus();
    });

    const drawTilt = drawing($('tiltModel'), (ctx, w, h) => {
      const unit = Math.min(w * .15, h * .19);
      const view = (x, y, z = 0) => {
        const [across, depth] = sideView ? [2 - y, x - 2] : [x - 2, y - 2];
        return [w / 2 + (across + depth * .19) * unit, h * .57 + (depth * .56 - z * .9) * unit];
      };
      const line = (a, b, shade, weight) => {
        ctx.beginPath();
        ctx.moveTo(...a);
        ctx.lineTo(...b);
        ctx.strokeStyle = shade;
        ctx.lineWidth = weight;
        ctx.stroke();
      };
      for (let i = 0; i < 6; i++) {
        line(view(-.5, i - .5), view(4.5, i - .5), '#587f95', 1);
        line(view(i - .5, -.5), view(i - .5, 4.5), '#587f95', 1);
      }
      const points = chain.map(p => view(...p));
      const ends = [chain.length - 1, 0];
      ctx.setLineDash([3, 5]);
      ends.forEach((index, i) => {
        const [x, y] = chain[i === 0 ? index - 1 : index + 1], [a, b] = chain[index];
        const radians = angles[i] * Math.PI / 180;
        const lifted = view(x + (a - x) * Math.cos(radians), y + (b - y) * Math.cos(radians), Math.sin(radians));
        line(points[index], lifted, '#cbf8e7', 2);
        points[index] = lifted;
      });
      ctx.setLineDash([]);
      ctx.lineCap = 'round';
      points.slice(1).forEach((p, i) => line(points[i], p, '#adcdda', 5));
      points.forEach(([cx, cy], i) => {
        ctx.beginPath();
        if (waterShy[i]) ctx.roundRect(cx - 10, cy - 10, 20, 20, 5);
        else ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fillStyle = waterShy[i] ? '#ffd88a' : '#a1eff5';
        ctx.fill();
        if (i === ends[end]) {
          ctx.strokeStyle = 'white';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#171c28';
          ctx.font = 'bold 14px system-ui';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(i + 1, cx, cy + 1);
        }
      });
    });
    render();
    return () => render();
  }

  const energyLabel = contacts => words(`Toy energy: ${contacts ? '−' : ''}${contacts} ${contacts === 1 ? 'point' : 'points'}`, `模型能量：${contacts ? '−' : ''}${contacts} 点`);

  const folds = [
    [[47, 38], [73, 38], [99, 38], [125, 38], [151, 38], [151, 64], [125, 64], [99, 64]],
    [[47, 38], [73, 38], [99, 38], [125, 38], [125, 64], [99, 64], [73, 64], [73, 90]]
  ];
  const predictionMessages = {
    chosen:words('Your choice is outlined. Now overlay the test result.', '边框标出了你选的折法。现在叠上测试结果吧。'),
    matched:words('You matched the toy experiment. The dashed line follows your fold.', '你的猜测与模拟实验一致。虚线沿着你选的折法延伸。'),
    different:words('The dashed experiment line turns sooner. Fold B follows it more closely.', '实验虚线更早拐弯。折法 B 和它更接近。')
  };
  const confidence = {
    core:words('In this example, the AI is more sure about the center.', '在这个例子里，AI 对盘起来的中心更有把握。'),
    tail:words('In this example, the AI is less sure about the tail. Flexible parts can be hard to predict.', '在这个例子里，AI 对尾巴的把握较小。灵活的部分可能更难预测。')
  };
  const confidenceScores = {
    coreScore:words('Center, solid line · 92 out of 100', '中心（实线）· 92 分，满分 100'),
    tailScore:words('Tail, dashed line · 42 out of 100', '尾巴（虚线）· 42 分，满分 100')
  };

  function makePrediction() {
    const buttons = all('[data-predict]');
    let guess = -1, revealed = false, confidenceChoice = '';
    const measured = folds[1].map(([x, y], i) => [x - 2 + i % 3, y - 7 + i % 2 * 2]);
    const line = (points, kind) => svg('polyline', {class:kind, points:points.map(p => p.join(',')).join(' ')});
    const predictions = buttons.map((button, i) => {
      const chart = button.querySelector('svg');
      chart.append(line(folds[i], 'thread'));
      folds[i].forEach(([cx, cy], j) => {
        const bead = waterShy[j] ? svg('rect', {x:cx - 7, y:cy - 7, width:14, height:14, rx:3}) : svg('circle', {cx, cy, r:7});
        bead.setAttribute('class', waterShy[j] ? 'square-bead' : 'round-bead');
        chart.append(bead);
      });
      const overlay = line(measured, 'measure');
      chart.append(overlay);
      return overlay;
    });

    function render() {
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', i === guess);
        button.classList.toggle('match', revealed && i === 1);
        predictions[i].style.display = revealed ? '' : 'none';
      });
      $('reveal').hidden = guess < 0 || revealed;
      $('predictionReset').hidden = !revealed;
      $('predictionWhy').hidden = !revealed;
      $('predictionStatus').hidden = guess < 0;
      if (guess >= 0) showText('predictionStatus', predictionMessages[revealed ? (guess === 1 ? 'matched' : 'different') : 'chosen']);
      all('[data-confidence]').forEach(button => button.setAttribute('aria-pressed', button.dataset.confidence === confidenceChoice));
      $('confidenceResult').hidden = !confidenceChoice;
      $('confidenceDot').style.visibility = confidenceChoice ? 'visible' : 'hidden';
      $('confidenceDot').setAttribute('cx', confidenceChoice === 'tail' ? 267 : 117);
      $('confidenceDot').setAttribute('cy', confidenceChoice === 'tail' ? 116 : 117);
      $('confidencePanel').classList.toggle('scored', Boolean(confidenceChoice));
      if (confidenceChoice) {
        showText('confidenceFact', confidence[confidenceChoice]);
        Object.entries(confidenceScores).forEach(([id, score]) => showText(id, score));
      }
    }

    buttons.forEach((button, i) => button.addEventListener('click', () => {
      guess = i;
      render();
    }));
    $('reveal').addEventListener('click', () => {
      revealed = true;
      render();
      $('predictionStatus').focus();
    });
    $('predictionReset').addEventListener('click', () => {
      guess = -1;
      revealed = false;
      confidenceChoice = '';
      $('confidencePanel').hidden = true;
      $('confidenceOpen').setAttribute('aria-expanded', false);
      render();
      buttons[0].focus();
    });
    $('confidenceOpen').addEventListener('click', () => {
      $('confidencePanel').hidden = !$('confidencePanel').hidden;
      $('confidenceOpen').setAttribute('aria-expanded', !$('confidencePanel').hidden);
    });
    all('[data-confidence]').forEach(button => button.addEventListener('click', () => {
      confidenceChoice = button.dataset.confidence;
      render();
    }));
    render();
    return render;
  }

  const timeline = [
    {
      time:words('1950s onward', '20 世纪 50 年代起'),
      title:words('X-rays reveal protein shapes', 'X 射线揭示蛋白质的形状'),
      detail:words('X-rays make a pattern when they pass through a protein crystal. The pattern gives clues to the protein’s shape. This method is called X-ray crystallography.', 'X 射线穿过蛋白质晶体时会形成图案。图案能提供结构线索。这种方法叫作 X 射线晶体学。'),
      url:'https://www.nobelprize.org/uploads/2024/10/advanced-chemistryprize2024.pdf'
    },
    {
      time:words('1994', '1994 年'), title:words('CASP opens the blind test', 'CASP 开启结构预测盲测'),
      detail:words('Think of a mystery picture in a game. Teams send guesses before seeing the answer.', '就像游戏里的猜图挑战。各队先交预测，再揭晓实验测出的结构。'),
      url:'https://predictioncenter.org/'
    },
    {
      time:words('2003', '2003 年'), title:words('Baker’s team creates a new fold', '贝克团队设计出一种新折法'),
      detail:words('The team designed a new protein called Top7. An experiment confirmed that it folded as planned.', '团队设计出了名叫 Top7 的新蛋白质。实验证实，它确实折成了预期的形状。'),
      url:'https://als.lbl.gov/designing-a-novel-globular-protein-fold/'
    },
    {
      time:words('2017 · Nobel Prize', '2017 年 · 诺贝尔奖'), title:words('Freeze a protein to see it', '冻住蛋白质，再看清它'),
      detail:words('Cryo-EM uses an electron microscope to image frozen samples. A computer combines many views into a 3D shape.', '冷冻电镜用电子显微镜拍下冻结的样品。电脑再把不同角度的图像拼成立体结构。'),
      url:'https://www.nobelprize.org/prizes/chemistry/2017/press-release/'
    },
    {
      time:words('2020', '2020 年'), title:words('AlphaFold 2 shines at CASP14', 'AlphaFold 2 在 CASP14 脱颖而出'),
      detail:words('The puzzle had challenged scientists for about 50 years. AlphaFold 2 learned from measured structures. It used patterns in related chains to predict new shapes.', '这个谜题困扰了科学家约半个世纪。AlphaFold 2 用实验测出的结构训练，再用相似氨基酸链中的规律预测新结构。'),
      url:'https://predictioncenter.org/casp14/index.cgi'
    },
    {
      time:words('2021', '2021 年'), title:words('A library of predicted shapes', '一个装满预测结构的资料库'),
      detail:words('EMBL-EBI and DeepMind launched the AlphaFold Database. Researchers could look up predicted models and their confidence scores.', 'EMBL-EBI 与 DeepMind 推出了 AlphaFold 数据库。研究人员可以查找预测结构和对应的置信度。'),
      url:'https://www.ebi.ac.uk/about/news/announcements/alphafold-database-launch/'
    },
    {
      time:words('2024', '2024 年'), title:words('AlphaFold 3 predicts how molecules sit together', 'AlphaFold 3 预测分子怎样组合'),
      detail:words('It can model proteins alongside DNA, RNA, and small molecules. Experiments still test how those molecules behave.', '它能预测蛋白质与 DNA、RNA 或小分子组成的结构。分子实际怎样活动，还要靠实验检验。'),
      url:'https://www.nature.com/articles/s41586-024-07487-w'
    },
    {
      time:words('2024 · Nobel Prize', '2024 年 · 诺贝尔奖'), title:words('Two directions earn one Chemistry Prize', '预测与设计同获诺贝尔化学奖'),
      detail:words('David Baker won half for using computers to design proteins. Demis Hassabis and John Jumper shared the other half for protein structure prediction.', '戴维·贝克因计算蛋白质设计获得一半奖项。德米斯·哈萨比斯和约翰·江珀因蛋白质结构预测共享另一半。'),
      url:'https://www.nobelprize.org/uploads/2024/10/press-chemistryprize2024-3.pdf'
    }
  ];

  const timeArt = [
    ['M34 48 48 34 62 48 48 62Z M22 48H10 M86 48H74 M48 22V10 M48 86V74', 'M28 28 19 19M68 28 77 19M28 68 19 77M68 68 77 77'],
    ['M16 68V28H36V47H59V28H79V68Z', 'M34 64 46 75 66 52'],
    ['M21 61Q24 23 53 23Q78 22 71 49Q64 72 39 70Q27 68 33 53Q42 34 64 38', 'M61 66 76 51 81 56 66 71 59 73Z'],
    ['M48 15V80M19 31 77 64M19 64 77 31M36 20 48 32 60 20M36 75 48 63 60 75', 'M16 44 32 39 28 23M68 23 64 39 80 44M16 51 32 56 28 72M68 72 64 56 80 51'],
    ['M22 67Q15 51 35 30Q59 15 70 28Q83 39 64 59Q50 83 34 68Q28 61 39 47Q50 35 62 40', 'M64 72 69 77 82 63'],
    ['M22 24H72V72H22Q15 72 15 65V31Q15 24 22 24ZM22 72H79 M25 35V55H62V35Z', 'M32 48 39 41 46 48 53 41'],
    ['M19 65 29 48 40 61 53 35 62 58 76 45', 'M23 32 59 70 M37 24 73 62 M32 41 42 30M42 51 52 40M52 61 62 50'],
    ['M36 19H60L56 48H40Z M63 61A15 15 0 1 1 33 61A15 15 0 1 1 63 61Z', 'M48 53 50 58 56 59 52 63 53 68 48 66 43 68 44 63 40 59 46 58Z']
  ];

  function renderTimeline() {
    const index = Number($('timeline').value);
    const event = timeline[index];
    showText('timeValue', event.time);
    showText('timeTitle', event.title);
    showText('timeText', event.detail);
    $('timeline').setAttribute('aria-valuetext', Lab.L(event.time));
    $('timeSource').href = event.url;
    $('timeArt').replaceChildren(...timeArt[index].map((d, i) => svg('path', {d, stroke:i ? '#ffd88a' : '#a6f3ce'})));
  }

  // Pocket and keys are geometric puzzle pieces. Their silhouettes share the same center.
  const keys = [
    'M-26-26H26V-8H8V26H-8V-8H-26Z',
    'M-26-26H-8V8H26V26H-26Z',
    'M-26-26H-8V-8H8V8H26V26H-26Z'
  ];
  const dockMessages = {
    chosen:words('Look at the corners. Will this key fit if you turn it?', '看看拐角。转一转，这把钥匙能嵌进去吗？'),
    wrongShape:words('The corners differ. Try a key with the same outline as the pocket.', '拐角的形状不同。换一把轮廓和口袋一样的钥匙试试。'),
    turn:words('Same shape! Turn the key until its corner lines up with the pocket.', '形状对了！转动钥匙，让拐角和口袋对齐。'),
    turned:words('New angle. Compare the two outlines, then check.', '角度变了。比一比轮廓，再检查。'),
    fit:words('It fits! What will happen when you tug it?', '嵌进去了！轻轻一拉会怎样？'),
    slip:words('It slipped out! Try adding a pair of snaps.', '它滑出来了！试试加一对扣点。'),
    patched:words('The snaps line up. Tug the key again.', '两边的扣点对齐了。再拉一次试试。'),
    held:words('★ It held! The snaps helped the key stay in the pocket.', '★ 扣住啦！扣点把钥匙留在了口袋里。')
  };
  const keyAngles = Array.from({length:4}, (_, i) => words(`Key angle · ${i * 90}°`, `钥匙角度 · ${i * 90}°`));
  const designMessages = {
    chain:words('A chain is a good start for guessing a shape. For design, try starting with the glow.', '拿到一条链，可以猜它会折成什么样。要设计发光蛋白，试试从发光目标出发。'),
    goal:words('★ You picked a job first. Designers can imagine a new chain. Experiments test whether it does the job.', '★ 你先选了功能。设计者可以构想一条新链，再用实验检验它能不能发光。')
  };

  function makeDocking() {
    const keyElement = $('dockKey'), keyShape = $('dockKeyShape');
    const outline = (d, fill, stroke) => svg('path', {d, fill, stroke, 'stroke-width':2, 'stroke-linejoin':'round'});
    const pocket = outline(keys[1], '#0b192b', '#c6e8e9');
    pocket.setAttribute('transform', 'rotate(90)');
    $('dockPocket').prepend(pocket);
    const buttons = all('[data-key]');
    buttons.forEach((button, i) => button.querySelector('svg').append(outline(keys[i], '#ffd686', '#aa7140')));
    const key = outline(keys[0], '#ffd686', '#593424');
    keyShape.append(key);
    let choice = -1, quarterTurns = 0, state = 'chosen';

    function render() {
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === choice));
      $('dockControls').hidden = choice < 0;
      $('dockStatus').hidden = choice < 0;
      $('dockAngle').hidden = choice < 0 || ['fit', 'slip', 'patched', 'held'].includes(state);
      showText('dockAngle', keyAngles[quarterTurns % 4]);
      keyElement.style.visibility = choice >= 0 ? 'visible' : 'hidden';
      if (choice >= 0) showText('dockStatus', dockMessages[state]);
      $('dockWhy').hidden = !['slip', 'patched', 'held'].includes(state);
      $('keyGrip').hidden = !['fit', 'patched'].includes(state);
      $('keyPatch').hidden = state !== 'slip';
      $('keyTest').hidden = ['fit', 'slip', 'patched', 'held'].includes(state);
      $('keyTurn').hidden = $('keyTest').hidden;
      $('keyTurn').setAttribute('aria-describedby', 'dockAngle');
      $('dockArt').classList.toggle('patched', ['patched', 'held'].includes(state));
      key.setAttribute('d', keys[choice] || keys[0]);
      keyElement.classList.toggle('seated', ['fit', 'patched', 'held'].includes(state));
      keyElement.classList.toggle('slip', state === 'slip');
      keyElement.classList.toggle('held', state === 'held');
      keyShape.style.transform = `rotate(${quarterTurns * 90}deg)`;
    }

    buttons.forEach((button, i) => button.addEventListener('click', () => {
      [choice, quarterTurns, state] = [i, 0, 'chosen'];
      render();
    }));
    $('keyTurn').addEventListener('click', () => {
      quarterTurns++;
      state = 'turned';
      render();
    });
    $('keyTest').addEventListener('click', () => {
      state = choice !== 1 ? 'wrongShape' : (quarterTurns % 4 === 1 ? 'fit' : 'turn');
      render();
      if (state === 'fit') $('keyGrip').focus();
    });
    $('keyReset').addEventListener('click', () => {
      [choice, quarterTurns, state] = [-1, 0, 'chosen'];
      render();
      buttons[0].focus();
    });
    $('keyGrip').addEventListener('click', () => {
      state = state === 'patched' ? 'held' : 'slip';
      render();
      (state === 'held' ? $('keyReset') : $('keyPatch')).focus();
    });
    $('keyPatch').addEventListener('click', () => {
      state = 'patched';
      render();
      $('keyGrip').focus();
    });
    render();
    return render;
  }

  const quiz = [
    {
      q:words('What do the beads in the folding game represent?', '折叠游戏里的珠子代表什么？'),
      options:[words('Amino acids', '氨基酸'), words('Whole cells', '整个细胞'), words('Water drops', '水滴')], answer:0,
      explain:words('A protein contains one or more chains of amino acids.', '一个蛋白质由一条或多条氨基酸链组成。')
    },
    {
      q:words('What stays the same when an amino acid chain folds?', '氨基酸链折叠时，什么保持不变？'),
      options:[words('Its outline', '它的轮廓'), words('The order of its amino acids', '氨基酸的排列顺序'), words('Which parts face the water', '哪些部分朝向水')], answer:1,
      explain:words('Folding moves the amino acids around in space. Their order on the chain stays the same.', '折叠改变了氨基酸在空间中的位置。它们在链上的顺序不变。')
    },
    {
      q:words('A protein dissolves in water. Where do its water-shy parts often go?', '一个蛋白质能溶于水。它的疏水部分常在哪儿？'),
      options:[words('Facing the water', '朝向水'), words('Floating off the chain', '脱离氨基酸链'), words('Tucked inside the fold', '藏在折叠结构的里面')], answer:2,
      explain:words('Burying water-shy parts reduces contact with the surrounding water.', '把疏水部分藏在内部，可以减少它们与周围水的接触。')
    },
    {
      q:words('Why can the shape of a protein affect its job?', '蛋白质的形状为什么会影响它的功能？'),
      options:[words('A fold can create a pocket that holds another molecule', '折叠能形成可以容纳其他分子的口袋'), words('Every protein has the same shape', '所有蛋白质的形状都一样'), words('Folding always cuts the chain into pieces', '折叠总会把链切成小段')], answer:0,
      explain:words('A fold can bring different parts together. They can form a pocket for another molecule.', '折叠能让不同部位靠在一起。它们可以围成一个能容纳其他分子的口袋。')
    },
    {
      q:words('How did CASP test the predictions fairly?', 'CASP 怎样公平地检验预测？'),
      options:[words('By voting for the prettiest image', '投票选出最好看的图'), words('By checking predictions against structures kept secret during the test', '用盲测期间保密的实验结构检验预测'), words('By publishing the answers before teams began', '在团队开始前先公布答案')], answer:1,
      explain:words('Teams made predictions before seeing the experimental answers. That makes it a blind test.', '团队在看到实验结果之前先作出预测。这就是盲测。')
    },
    {
      q:words('What helped AlphaFold learn about protein shapes?', '什么帮助 AlphaFold 学习蛋白质的形状？'),
      options:[words('Only drawings of folded paper', '只有折纸图案'), words('Trying every possible fold one by one', '逐个尝试所有折法'), words('Known structures and patterns in amino acid sequences', '已知结构和氨基酸序列中的规律')], answer:2,
      explain:words('Many examples helped the model learn links between sequence and shape.', '大量实例帮助模型学习氨基酸顺序与结构之间的联系。')
    },
    {
      q:words('A predicted tail gets a low confidence score. What does that tell you?', '预测出的尾巴置信度分数偏低。这说明什么？'),
      options:[words('The model has little confidence in that part', '模型对这一段的结构把握不大'), words('The tail is 42 millimeters long', '尾巴长 42 毫米'), words('The whole protein has been verified', '整个蛋白质结构已得到验证')], answer:0,
      explain:words('pLDDT tells you how sure the model is about each small part. Check low-scoring areas against other evidence.', 'pLDDT 表示模型对局部结构的把握。分数低的部分需要其他证据来检验。')
    },
    {
      q:words('Which is an example of protein design?', '下面哪项属于蛋白质设计？'),
      options:[words('Looking up the shape of an existing protein', '查找已有蛋白质的结构'), words('Choosing a job and proposing a new chain for it', '先确定功能，再为它构想一条新链'), words('Giving an existing protein a new name', '给已有蛋白质改个名字')], answer:1,
      explain:words('Design can start with a desired job. Experiments test whether a proposed protein can do it.', '设计可以从希望实现的功能出发。新蛋白质能否实现这个功能，要靠实验检验。')
    }
  ];

  const quizHint = answer => words(`Keep exploring. The best match is “${answer.en}”.`, `继续探索吧。最合适的答案是“${answer.zh}”。`);

  function setUpQuiz() {
    const host = $('proteinQuiz');
    Lab.quiz(host, quiz, {count:quiz.length, pool:quiz});
    const heading = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    feedback.classList.add('pline');
    heading.tabIndex = feedback.tabIndex = -1;
    feedback.id = 'proteinQuizFeedback';
    host.querySelector('.explain').id = 'proteinQuizExplanation';
    feedback.setAttribute('aria-describedby', 'proteinQuizExplanation');
    function softenFeedback() {
      if (!feedback.textContent.startsWith(Lab.L(Lab.UI.wrong))) return;
      const question = quiz.find(({q}) => [...heading.childNodes].some(node => node.textContent === Lab.L(q)));
      if (question) feedback.textContent = Lab.L(quizHint(question.options[question.answer]));
    }
    function readQuizProgress() {
      // The shared quiz hides progress from its question clips. Give the final score a clip of its own.
      heading.querySelector('span[data-noread]')?.removeAttribute('data-noread');
    }
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        softenFeedback();
        feedback.focus();
      } else if (event.target.closest('.qnext')) {
        readQuizProgress();
        heading.focus();
      }
    });
    Lab.onLang(() => {
      softenFeedback();
      readQuizProgress();
    });
    const pool = quiz.flatMap(({q, options, answer, explain}) => [q, ...options, explain, quizHint(options[answer])]);
    Lab.registerPool(rowsFor(pool));
  }

  Lab.ready(() => {
    const footerText = words('Biology and AI enrichment', '生物学与人工智能拓展');
    const footer = document.querySelector('.lab-footer > p');
    if (footer) {
      footer.dataset.en = footerText.en;
      footer.dataset.zh = footerText.zh;
      Lab.translate(footer.parentElement);
    }
    const models = Object.fromEntries(Object.entries(window.ProteinBackbones).map(([id, data]) => [id, prepareBackbone(data)]));
    let selectedModel = 'gfp', designChoice = '';
    const hero = makeViewer($('heroModel'), models, 'gfp');
    const gallery = makeViewer($('realModel'), models, selectedModel, () => {
      if ($('modelChoices').hidden) {
        $('modelPrompt').hidden = true;
        $('modelChoices').hidden = $('modelWhy').hidden = false;
      }
    });
    makeViewer($('videoModel'), models, 'gfp');
    const renderFold = makeFoldGame(), renderPrediction = makePrediction(), renderDock = makeDocking();
    $('heroTurn').addEventListener('click', hero.turn);
    $('realTurn').addEventListener('click', gallery.turn);
    $('realReset').addEventListener('click', () => gallery.reset());

    function renderModel() {
      const model = modelInfo[selectedModel];
      showText('realCaption', model.caption);
      showText('modelTitle', model.title);
      showText('modelFact', model.fact);
      showText('modelSource', model.credit);
      $('modelSource').href = `https://www.rcsb.org/structure/${model.id}`;
      all('[data-model]').forEach(button => button.setAttribute('aria-pressed', button.dataset.model === selectedModel));
    }

    all('[data-model]').forEach(button => button.addEventListener('click', () => {
      selectedModel = button.dataset.model;
      gallery.reset(selectedModel);
      renderModel();
    }));
    $('timeline').addEventListener('input', renderTimeline);

    function renderDesign() {
      $('designStatus').hidden = !designChoice;
      $('designReset').hidden = !designChoice;
      $('designArt').dataset.choice = designChoice;
      all('[data-design]').forEach(button => button.setAttribute('aria-pressed', button.dataset.design === designChoice));
      if (designChoice) showText('designStatus', designMessages[designChoice]);
    }

    all('[data-design]').forEach(button => button.addEventListener('click', () => {
      designChoice = button.dataset.design;
      renderDesign();
    }));
    $('designReset').addEventListener('click', () => {
      designChoice = '';
      renderDesign();
      document.querySelector('[data-design]').focus();
    });

    const voiceLabel = words('Read-aloud voice', '朗读声音');
    Lab.onLang(() => {
      renderFold(); renderModel(); renderPrediction(); renderTimeline(); renderDock(); renderDesign();
      const voice = document.querySelector('.lab-voice');
      if (voice) {
        voice.title = Lab.L(voiceLabel);
        voice.setAttribute('aria-label', voice.title);
      }
    });

    setUpQuiz();
    const {q, done, again, right, nextQ, home, theme} = Lab.UI;
    const quizChrome = [
      again, right, nextQ,
      ...quiz.map((_, i) => formatPair(q, {n:i + 1, t:quiz.length})),
      ...Array.from({length:quiz.length + 1}, (_, s) => formatPair(done, {s, t:quiz.length}))
    ];
    function formatPair(pair, vars) {
      const format = text => Object.entries(vars).reduce((line, [key, value]) => line.replace(`{${key}}`, value), text);
      return words(format(pair.en), format(pair.zh));
    }
    const labels = all('.protein-hero [data-zh], main [data-zh], .lab-nav .links [data-zh], .lab-footer .pn [data-zh]');
    const names = all('.source-notes a:not([data-zh]), .media-card small a:not([data-zh])');
    const readTexts = [
      footerText, voiceLabel, home, theme, words('Full screen', '全屏'), words('Exit full screen', '退出全屏'), ...quizChrome,
      ...labels.map(el => words(el.dataset.en ?? el.textContent.trim(), el.dataset.zh)),
      ...names.map(el => words(el.textContent.trim(), el.textContent.trim())),
      ...Object.values(modelInfo).flatMap(({title, caption, fact, credit}) => [title, caption, fact, credit]),
      ...Object.values(foldMessage), ...Object.values(tiltMessages), ...tiltLabels, ...initialFold.map((_, i) => beadLabel(i)),
      ...Array.from({length:4}, (_, i) => [energyLabel(i), contactLabel(i), words(`${i} / 3`, `${i} / 3`)]).flat(),
      ...Array.from({length:19}, (_, i) => [angleLabel(i * 5), words(`${i * 5}°`, `${i * 5}°`)]).flat(),
      ...Array.from({length:25}, (_, i) => {
        const point = [i % 5, Math.floor(i / 5)];
        return [gridLabel(point), targetLabel(point)];
      }).flat(),
      ...Object.values(predictionMessages), ...Object.values(confidence), ...Object.values(confidenceScores),
      ...timeline.flatMap(({time, title, detail}) => [time, title, detail]),
      ...Object.values(dockMessages), ...keyAngles, ...Object.values(designMessages)
    ];
    Lab.readAll(() => rowsFor(readTexts));
  });
})();
