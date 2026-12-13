(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const bi = (en, zh) => ({ en, zh });
  const turn = 2 * Math.PI;
  const length = 300;
  const repeats = 6;
  const graphMax = 330;
  const texScale = 4;
  const tileWidth = 200;
  const tileHeight = 116;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = {
    amber: ['#ffdf92', '#dd8c32', '#8e481b'],
    jade: ['#b3f1ca', '#4bab86', '#145e53'],
    rose: ['#ffc1a0', '#d86752', '#8e343a'],
    blue: ['#91b7f1', '#506ba7', '#2b3c70']
  };
  const initial = () => ({
    motif: 'gourd', waist: 3, curve: 8, pitch: 50, angle: 18, closed: [true, true],
    tones: ['amber', 'rose'], selected: 1, dry: false
  });
  let state = initial();
  let playing = !motion.matches;
  let inView = true;
  let tween = null;
  let frame = 0;
  let lastTime = 0;
  let drag = null;
  let bandSlices = 120;

  const words = {
    pause: bi('Pause turn', '暂停转动'), play: bi('Start turn', '开始转动'),
    front: bi('Join in view', '接缝可见'), back: bi('Join out of view', '接缝不可见'),
    close: bi('Close the wire', '合上铜丝'), open: bi('Open the wire', '打开铜丝'),
    openCell: bi('The selected cell has a break. Close the wire before adding color.', '所选小格还有开口。合上铜丝后才能填釉。'),
    readyCell: bi('The selected cell is closed. Choose a color to fill it.', '所选小格已经闭合。选一种釉色填进去。'),
    filledCell: bi('The closed wire holds the color inside the cell.', '闭合的铜丝把釉色围在这一格里。'),
    wireView: bi('The cell is closed. Switch off Wire only to see its color.', '小格已闭合。取消“只看铜丝”就能看到釉色。'),
    gap: bi('The strip is too short. Both borders stop at the gap.', '环带太短，两条边饰都在缺口处断开。'),
    overlap: bi('The strip is too long. The last repeat covers part of the first.', '环带太长，最后一份盖住了第一份的一部分。'),
    fits: bi('The ends meet. Both borders continue across the join.', '两端正好相接，两条边饰在接缝处连成一圈。'),
    video: bi('UNESCO film about cloisonné enamel in Lintao', '联合国教科文组织临洮掐丝珐琅短片')
  };
  const craftText = [
    bi('The artisan bends flat copper wire into a pattern. The strips stand upright on the copper body.', '工匠把扁铜丝弯成纹样。铜丝竖着固定在铜胎上。'),
    bi('The artisan adds damp enamel powder to the cells. This step is called filling. Each wire separates neighboring colors.', '工匠将湿润的珐琅釉料填入小格，这一步叫点蓝。相邻的釉色由铜丝隔开。'),
    bi('Firing fuses the enamel. The enamel can sit lower after firing. The artisan may refill and fire it again, then polish and gild the piece.', '烧制使釉料熔结。烧过后，釉面可能比铜丝低。工匠可补釉再烧，最后打磨并镀金。')
  ];

  const normalize = (n, max) => (n % max + max) % max;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const signedSpace = () => length - repeats * state.pitch;
  const lang = () => Lab.lang;
  const setText = (id, text) => {
    const el = get(id);
    if (el.dataset.renderedText !== text) {
      el.dataset.renderedText = text;
      el.textContent = text;
    }
  };
  const read = (el, text) => {
    const clips = JSON.stringify([text]);
    if (el.dataset.readPara !== clips) el.dataset.readPara = clips;
  };
  const say = (id, pair) => setText(id, Lab.L(pair));
  const sayControl = (id, pair) => {
    say(id, pair);
    read(get(id), Lab.L(pair));
  };
  const press = (buttons, key, value) => buttons.forEach(el => el.setAttribute('aria-pressed', String(el.dataset[key] === String(value))));
  const format = (n, fraction = 1) => n.toLocaleString(lang() === 'zh' ? 'zh-CN' : 'en-US', { maximumFractionDigits: fraction });
  const millimeters = n => format(n) + (lang() === 'zh' ? ' 毫米' : ' mm');

  function canvas(width, height) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface;
  }

  function gradient(ctx, x, y, endX, endY, stops) {
    const fill = ctx.createLinearGradient(x, y, endX, endY);
    stops.forEach(([point, color]) => fill.addColorStop(point, color));
    return fill;
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, turn);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function wireStroke(ctx, path, width = 2.35) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = width + 1.5;
    ctx.strokeStyle = '#321d1e';
    ctx.stroke(path);
    ctx.lineWidth = width;
    ctx.strokeStyle = gradient(ctx, 0, -42, 24, 43, [[0, '#ffe4a8'], [.55, '#dca35b'], [1, '#f6ca7f']]);
    ctx.stroke(path);
  }

  // Each outline meets the central strip at both ends when closed. Moving one endpoint opens it.
  function motifGeometry(model) {
    const x = model.waist * 2.5;
    const rise = model.curve * 4.5;
    const leaf = model.motif === 'leaves';
    const first = new Path2D(), second = new Path2D(), divider = new Path2D();
    const upper = -7, lower = 7;
    const openOffset = 13;
    const tip = x + (leaf ? -4 : 6);
    divider.moveTo(x, upper);
    divider.bezierCurveTo(tip, -3, tip, 3, x, lower);

    first.moveTo(x, upper);
    if (leaf) {
      first.bezierCurveTo(x - 33, -rise * 1.33, -50, -rise * .95, -81, -4);
      first.bezierCurveTo(-56, -2, -57, rise * .88, -30, rise * .59);
      first.quadraticCurveTo(x - 13, rise * .4, x, lower + (model.closed[0] ? 0 : openOffset));
    } else {
      first.bezierCurveTo(x - 22, upper + 2, -29, -rise, -46, -rise);
      first.bezierCurveTo(-89, -rise, -92, rise * .85, -50, rise);
      first.bezierCurveTo(-23, rise * 1.07, x - 18, lower, x, lower + (model.closed[0] ? 0 : openOffset));
    }

    const start = upper - (model.closed[1] ? 0 : openOffset);
    second.moveTo(x, start);
    if (leaf) {
      second.bezierCurveTo(x + 24, -rise, 56, -rise * 1.18, 81, -9);
      second.bezierCurveTo(59, -4, 52, rise, 30, rise * .64);
      second.quadraticCurveTo(x + 9, 14, x, lower);
    } else {
      second.bezierCurveTo(x + 15, start, 37, -rise * .77, 52, -rise * .72);
      second.bezierCurveTo(64, -rise * .7, 69, -rise * .22, 78, -1);
      second.bezierCurveTo(64, rise * .23, 63, rise * .71, 48, rise * .77);
      second.bezierCurveTo(33, rise * .81, x + 13, lower, x, lower);
    }

    return { x, rise, tip, upper, lower, start, openOffset, first, second, divider };
  }

  function enamel(ctx, color, rise) {
    const tone = colors[color];
    return gradient(ctx, 6, -rise, -8, rise, [[0, tone[0]], [.53, tone[1]], [1, tone[2]]]);
  }

  function drawMotif(ctx, model, g = motifGeometry(model)) {
    const fillLobes = [new Path2D(g.first), new Path2D(g.second)];
    fillLobes.forEach((cell, i) => {
      if (model.dry || !model.closed[i] || !model.tones[i]) return;
      cell.bezierCurveTo(g.tip, 3, g.tip, -3, g.x, g.upper);
      cell.closePath();
      ctx.fillStyle = enamel(ctx, model.tones[i], g.rise);
      ctx.fill(cell);
    });
    wireStroke(ctx, g.first);
    wireStroke(ctx, g.second);
    wireStroke(ctx, g.divider);
  }

  function makeGrain() {
    const grain = canvas(58, 58);
    const ctx = grain.getContext('2d');
    // One small repeatable tile. No texture generation takes place during rotation.
    for (let i = 0; i < 128; i++) {
      const x = (i * 19.7 + i * i * .39) % 58;
      const y = (i * 8.29 + i * i * .87) % 58;
      ctx.fillStyle = i % 3 ? '#d5f5cc1a' : '#0b302030';
      ctx.fillRect(x, y, i % 7 === 0 ? 1.5 : .7, .75);
    }
    return grain;
  }

  const grain = makeGrain();
  const tile = canvas(tileWidth, tileHeight);
  const strip = canvas(length * texScale, tileHeight);
  const tileCtx = tile.getContext('2d');
  const stripCtx = strip.getContext('2d');
  const tileGrain = tileCtx.createPattern(grain, 'repeat');

  function border(ctx, dry) {
    ctx.save();
    for (const direction of [-1, 1]) {
      ctx.save();
      ctx.translate(0, direction * 47);
      ctx.scale(1, direction);
      const designs = [
        [[-79, 4], [-57, 4], [-68, -8]],
        [[-15, 4], [15, 4], [10, -7], [-10, -7]]
      ];
      designs.forEach((points, i) => {
        const shape = new Path2D();
        points.forEach(([x, y], v) => v ? shape.lineTo(x, y) : shape.moveTo(x, y));
        shape.closePath();
        if (!dry) { ctx.fillStyle = i ? '#31518a' : '#b45443'; ctx.fill(shape); }
        wireStroke(ctx, shape, 1.35);
      });
      const half = new Path2D();
      half.moveTo(55, 4);
      half.quadraticCurveTo(68, -16, 81, 4);
      half.closePath();
      if (!dry) { ctx.fillStyle = '#206257'; ctx.fill(half); }
      wireStroke(ctx, half, 1.35);
      const rail = new Path2D();
      rail.moveTo(-104, 8);
      rail.lineTo(104, 8);
      wireStroke(ctx, rail, 1.35);
      ctx.restore();
    }
    ctx.restore();
  }

  function hatch(ctx, x, y, width, height) {
    if (width <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    ctx.fillStyle = '#301f2d62';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#fff2bb99';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let offset = -height; offset <= width; offset += 8) {
      ctx.moveTo(x + offset, y + height);
      ctx.lineTo(x + offset + height, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function buildStrip(model) {
    tileCtx.fillStyle = model.dry
      ? gradient(tileCtx, 0, 0, 0, tileHeight, [[0, '#61392b'], [.48, '#915742'], [1, '#452d2a']])
      : gradient(tileCtx, 0, 0, 0, tileHeight, [[0, '#0b4d57'], [.37, '#1e8886'], [.62, '#196b70'], [1, '#153c57']]);
    tileCtx.fillRect(0, 0, tileWidth, tileHeight);
    tileCtx.fillStyle = tileGrain;
    tileCtx.fillRect(0, 0, tileWidth, tileHeight);
    tileCtx.save();
    tileCtx.translate(tileWidth / 2, tileHeight / 2);
    tileCtx.scale(1, .94);
    border(tileCtx, model.dry);
    drawMotif(tileCtx, model);
    tileCtx.restore();

    const pitchPx = model.pitch * texScale;
    const totalPx = repeats * pitchPx;
    stripCtx.fillStyle = gradient(stripCtx, 0, 0, 0, tileHeight, [[0, '#8e542f'], [.47, '#a46840'], [1, '#613721']]);
    stripCtx.fillRect(0, 0, strip.width, strip.height);
    for (let i = 0; i < repeats; i++) stripCtx.drawImage(tile, i * pitchPx, 0, pitchPx, tileHeight);
    if (totalPx > strip.width) {
      stripCtx.drawImage(tile, (1 - (totalPx - strip.width) / pitchPx) * tileWidth, 0,
        (totalPx - strip.width) / pitchPx * tileWidth, tileHeight, 0, 0, totalPx - strip.width, tileHeight);
      hatch(stripCtx, 0, 0, totalPx - strip.width, tileHeight);
    }
  }

  function drawBench(model = state) {
    const g = motifGeometry(model);
    const ctx = get('wire').getContext('2d');
    ctx.fillStyle = gradient(ctx, 0, 0, 0, 158, [[0, '#18332d'], [1, '#102726']]);
    ctx.fillRect(0, 0, 360, 158);
    ctx.strokeStyle = '#d3e4b927';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 12; x < 360; x += 14) { ctx.moveTo(x, 0); ctx.lineTo(x, 158); }
    for (let y = 11; y < 158; y += 14) { ctx.moveTo(0, y); ctx.lineTo(360, y); }
    ctx.stroke();
    ctx.save();
    ctx.translate(180, 80);
    ctx.save();
    ctx.scale(1, 1.16);
    border(ctx, model.dry);
    ctx.restore();
    drawMotif(ctx, model, g);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#fff2c8';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    if (!model.closed[1]) { ctx.moveTo(g.x, g.start); ctx.lineTo(g.x, g.upper); }
    if (!model.closed[0]) { ctx.moveTo(g.x, g.lower); ctx.lineTo(g.x, g.lower + g.openOffset); }
    ctx.stroke();
    ctx.setLineDash([]);
    model.closed.forEach((_, index) => {
      get('wire-cell-' + index).classList.toggle('selected', model.selected === index);
    });
    ctx.restore();
    get('waist-handle').style.left = ((180 + g.x) / 360 * 100) + '%';
    get('waist-handle').style.top = (122 / 158 * 100) + '%';
    get('curve-handle').style.left = '37.2%';
    get('curve-handle').style.top = ((80 - g.rise) / 158 * 100) + '%';
  }

  function drawSeam() {
    const ctx = get('seam').getContext('2d');
    ctx.fillStyle = '#102726';
    ctx.fillRect(0, 0, 420, 156);
    const frontEdge = 210;
    const pxPerMm = 3.7;
    const backEdge = frontEdge - signedSpace() * pxPerMm;
    const width = state.pitch * pxPerMm;
    const y = 24, h = 95;
    ctx.fillStyle = '#965c39';
    ctx.fillRect(17, y, 386, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(17, y, 386, h);
    ctx.clip();
    ctx.drawImage(tile, frontEdge, y, width, h);
    ctx.drawImage(tile, frontEdge + width, y, width, h);
    ctx.drawImage(tile, backEdge - 2 * width, y, width, h);
    ctx.drawImage(tile, backEdge - width, y, width, h);
    // The left-hand repeat lies on top, matching the order on the wrapped vessel.
    if (backEdge > frontEdge) hatch(ctx, frontEdge, y, backEdge - frontEdge, h);
    ctx.restore();
    ctx.strokeStyle = '#ddc089';
    ctx.strokeRect(17.5, y + .5, 385, h - 1);
    ctx.save();
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (const edge of new Set([frontEdge, backEdge])) { ctx.moveTo(edge, 18); ctx.lineTo(edge, 127); }
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#fff0bd';
    for (const edge of new Set([frontEdge, backEdge])) {
      ctx.beginPath();
      ctx.moveTo(edge, 128);
      ctx.lineTo(edge + 6, 135);
      ctx.lineTo(edge, 142);
      ctx.lineTo(edge - 6, 135);
      ctx.closePath();
      ctx.fill();
    }
  }

  // The strip is indexed by distance around the ellipse, not by equal angle.
  const a = 170;
  const b = 140;
  const arcSteps = 720;
  const arc = [0];
  for (let i = 1; i <= arcSteps; i++) {
    const t = (i - .5) * turn / arcSteps;
    arc.push(arc[i - 1] + Math.hypot(a * Math.cos(t), b * Math.sin(t)));
  }
  function arcPixel(angle) {
    const step = normalize(angle, turn) / turn * arcSteps;
    const i = Math.min(arcSteps - 1, Math.floor(step));
    return (arc[i] + (arc[i + 1] - arc[i]) * (step - i)) / arc[arcSteps] * strip.width;
  }

  function makeBackdrop() {
    const backdrop = canvas(640, 390);
    const ctx = backdrop.getContext('2d');
    oval(ctx, 320, 202, 232, 143, null, '#b7aa6540');
    oval(ctx, 320, 202, 242, 150, null, '#b7aa652a');
    oval(ctx, 320, 338, 227, 24, '#040d114a');
    oval(ctx, 320, 328, 186, 16, '#070f12bd');
    const points = [[118, 150], [489, 98], [523, 236], [169, 89], [558, 176], [93, 224]];
    for (const [x, y] of points) {
      ctx.fillStyle = '#bba57573';
      ctx.fillRect(x - 3, y, 7, 1);
      ctx.fillRect(x, y - 3, 1, 7);
    }
    return backdrop;
  }
  const backdrop = makeBackdrop();
  const bandLeft = 148, bandTop = 143;
  const band = canvas(344, 157);
  const bandCtx = band.getContext('2d');
  bandCtx.translate(-bandLeft, -bandTop);
  const markers = ['#fff6c8', '#2b2820'];
  const joinVisible = angle => Math.cos(angle * Math.PI / 180) > 1e-5;

  function drawVessel(angle = state.angle) {
    const ctx = get('vessel').getContext('2d');
    const yaw = angle * Math.PI / 180;
    const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
    const alpha = a * cosYaw, beta = b * sinYaw;
    const center = Math.atan2(beta, alpha);
    const width = Math.hypot(alpha, beta);
    const gold = gradient(ctx, 0, 89, 0, 307, [[0, '#fff2b8'], [.21, '#d39a51'], [.48, '#664530'], [.67, '#f1c981'], [1, '#a76d39']]);
    const upperGold = gradient(ctx, 0, 95, 0, 143, [[0, '#fce7a2'], [.44, '#a26c3a'], [.72, '#f9d483'], [1, '#764a2d']]);
    ctx.clearRect(0, 0, 640, 390);
    ctx.drawImage(backdrop, 0, 0);

    // The feet, shoulder and rim are suggestive shapes. Only the band carries model measurements.
    ctx.fillStyle = gold;
    for (const side of [-1, 1]) {
      const x = 320 + side * width * .56;
      ctx.beginPath();
      ctx.roundRect(x - 18, 264, 36, 56, [5, 5, 11, 11]);
      ctx.fill();
      oval(ctx, x, 313, 14, 4, '#dfa25b');
      const ear = new Path2D();
      ear.moveTo(320 + side * (width - 17), 159);
      ear.bezierCurveTo(320 + side * (width + 92), 114, 320 + side * (width + 78), 232, 320 + side * (width - 8), 233);
      ctx.lineWidth = 17;
      ctx.strokeStyle = '#533520';
      ctx.stroke(ear);
      ctx.lineWidth = 12;
      ctx.strokeStyle = gold;
      ctx.stroke(ear);
    }
    oval(ctx, 320, 274, width * .84, 28, gold, '#583921', 2);
    oval(ctx, 320, 265, width * .89, 26, '#294546', '#e3a963', 2);
    const shoulder = new Path2D();
    shoulder.moveTo(320 - width, 152);
    shoulder.quadraticCurveTo(320 - width + 1, 127, 320 - width * .72, 115);
    shoulder.lineTo(320 + width * .72, 115);
    shoulder.quadraticCurveTo(320 + width - 1, 127, 320 + width, 152);
    shoulder.quadraticCurveTo(320, 230, 320 - width, 152);
    ctx.fillStyle = gradient(ctx, 0, 118, 0, 179, [[0, '#479992'], [.4, '#1c706f'], [1, '#164446']]);
    ctx.fill(shoulder);
    ctx.strokeStyle = '#bb8852';
    ctx.lineWidth = 2;
    ctx.stroke(shoulder);
    oval(ctx, 320, 112, width * .76, 30, upperGold, '#68452f', 2);
    oval(ctx, 320, 108, width * .70, 22.5, gradient(ctx, 0, 87, 0, 132, [[0, '#0b1617'], [.65, '#1c3535'], [1, '#584d34']]), '#f0cf81', 2);
    oval(ctx, 320, 103, width * .73, 27, null, '#edc27892', 1.4);

    bandCtx.clearRect(bandLeft, bandTop, band.width, band.height);
    const project = t => {
      const x = a * Math.sin(t), z = b * Math.cos(t);
      return [320 + x * cosYaw - z * sinYaw, x * sinYaw + z * cosYaw];
    };
    const left = center - Math.PI / 2;
    let u = arcPixel(left);
    let [x, depth] = project(left);
    for (let i = 0; i < bandSlices; i++) {
      const end = left + Math.PI * (i + 1) / bandSlices;
      const v = arcPixel(end);
      const [nextX, nextDepth] = project(end);
      const z = (depth + nextDepth) / 2;
      const h = 104 + 12 * Math.sin(Math.PI * (i + .5) / bandSlices);
      if (v >= u) {
        bandCtx.drawImage(strip, u, 0, Math.max(.1, v - u), tileHeight, x, 151 + z * .18, nextX - x + .45, h);
      } else {
        const fraction = (strip.width - u) / (strip.width - u + v);
        const breakX = x + (nextX - x) * fraction;
        bandCtx.drawImage(strip, u, 0, strip.width - u, tileHeight, x, 151 + z * .18, breakX - x + .3, h);
        if (v > .01) bandCtx.drawImage(strip, 0, 0, v, tileHeight, breakX, 151 + z * .18, nextX - breakX + .45, h);
      }
      u = v;
      x = nextX;
      depth = nextDepth;
    }
    bandCtx.globalCompositeOperation = 'source-atop';
    bandCtx.fillStyle = gradient(bandCtx, 320 - width, 0, 320 + width, 0, [[0, '#011617cf'], [.29, '#07212c00'], [.53, '#fff2bc20'], [.73, '#ffe3a312'], [1, '#02151ab8']]);
    bandCtx.fillRect(bandLeft, bandTop, band.width, band.height);
    bandCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(band, bandLeft, bandTop);

    if (joinVisible(angle)) {
      const [x, depth] = project(0);
      const y = 151 + depth * .18;
      ctx.save();
      ctx.strokeStyle = markers[0];
      ctx.lineWidth = 1.7;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x, y + 102);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = markers[0];
      ctx.strokeStyle = markers[1];
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x + 7, y);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 7, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  function showAngle(angle = state.angle) {
    const value = normalize(Math.round(angle), 360);
    const degrees = format(value, 0) + (lang() === 'zh' ? ' 度' : ' degrees');
    const input = get('angle');
    if (input.getAttribute('aria-valuetext') !== degrees) {
      input.value = value;
      input.setAttribute('aria-valuetext', degrees);
      setText('angle-value', format(value, 0) + '°');
      read(get('angle-value'), degrees);
    }
    const side = joinVisible(angle) ? words.front : words.back;
    sayControl('side-state', side);
    say('wrap-side', side);
  }

  function writeControl(id, model = state) {
    get(id).value = model[id];
    setText(id + '-value', format(model[id]));
    get(id).setAttribute('aria-valuetext', millimeters(model[id]));
    read(get(id + '-value'), millimeters(model[id]));
  }

  function renderText() {
    press(all('[data-motif]'), 'motif', state.motif);
    press(all('[data-cell]'), 'cell', state.selected);
    get('dry').setAttribute('aria-pressed', String(state.dry));
    const closed = state.closed[state.selected];
    const tone = state.tones[state.selected];
    press(all('[data-tone]'), 'tone', closed && (tone || 'empty'));
    all('[data-tone]').forEach(button => { button.disabled = !closed; });
    sayControl('gate', closed ? words.open : words.close);
    const cellMessage = tone ? (state.dry ? words.wireView : words.filledCell) : words.readyCell;
    say('cell-state', closed ? cellMessage : words.openCell);
    setText('closed-count', state.closed.filter(Boolean).length + ' / 2');
    ['waist', 'curve', 'pitch'].forEach(id => writeControl(id));
    const span = repeats * state.pitch;
    get('repeat-length').style.width = (span / graphMax * 100) + '%';
    setText('span-value', millimeters(span));
    setText('gap-value', millimeters(Math.abs(signedSpace())));
    say('seam-state', signedSpace() === 0 ? words.fits : signedSpace() > 0 ? words.gap : words.overlap);
    renderMotion();
    ['closed-count', 'span-value', 'gap-value'].forEach(id => read(get(id), get(id).dataset.renderedText));
    showAngle(drag?.key === 'angle' ? drag.value : state.angle);
  }

  function renderMotion() {
    sayControl('spin', playing || tween ? words.pause : words.play);
  }

  function drawBand(model = state) {
    buildStrip(model);
    drawBench(model);
    drawSeam();
    drawVessel(drag?.key === 'angle' ? drag.value : state.angle);
  }

  function renderModel() {
    const preview = drag && drag.key !== 'angle';
    drawBand(preview ? { ...state, [drag.key]: drag.value } : state);
    renderText();
    if (preview) writeControl(drag.key, { [drag.key]: drag.value });
  }

  function nextFrame() {
    if (!frame && inView && (playing || tween)) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    const dt = lastTime ? Math.min(40, now - lastTime) : 0;
    lastTime = now;
    if (tween) {
      tween.elapsed += dt;
      const ratio = clamp(tween.elapsed / 480, 0, 1);
      state.angle = normalize(tween.from + tween.delta * (1 - (1 - ratio) ** 3), 360);
      if (ratio === 1) {
        state.angle = tween.target;
        tween = null;
        renderMotion();
      }
    } else if (playing) {
      state.angle = normalize(state.angle + dt * .019, 360);
    }
    drawVessel();
    showAngle();
    nextFrame();
  }

  function stop() {
    playing = false;
    tween = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    renderMotion();
  }

  function goTo(angle) {
    finishDrag(false);
    stop();
    const delta = normalize(angle - state.angle + 180, 360) - 180;
    if (motion.matches || !inView || delta === 0) {
      state.angle = angle;
      drawVessel();
      showAngle();
      return;
    }
    tween = { from: state.angle, delta, target: angle, elapsed: 0 };
    renderMotion();
    nextFrame();
  }

  function reset(replay) {
    finishDrag(false);
    stop();
    state = initial();
    playing = replay && !motion.matches;
    renderModel();
    nextFrame();
  }

  function finishDrag(commit) {
    if (!drag) return;
    const { key, value, handle, pointer, resume } = drag;
    drag = null;
    handle.classList.remove('dragging');
    if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer);
    if (commit) state[key] = value;
    if (key === 'angle') {
      drawVessel();
      showAngle();
    } else {
      drawBand();
      writeControl(key);
    }
    playing = resume && (key !== 'angle' || !commit) && !motion.matches;
    renderMotion();
    nextFrame();
  }

  function dragControl(id, key, dimension) {
    const handle = get(id);
    handle.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      const rect = (key === 'angle' ? handle : get('wire')).getBoundingClientRect();
      const scale = key === 'angle' ? 180 / rect.width : key === 'waist' ? 360 / rect.width / 2.5 : -158 / rect.height / 4.5;
      handle.setPointerCapture(event.pointerId);
      drag = { key, handle, pointer: event.pointerId, start: event[dimension], original: state[key], value: state[key],
        resume: playing, scale };
      stop();
      handle.classList.add('dragging');
    });
    handle.addEventListener('pointermove', event => {
      if (!drag || drag.pointer !== event.pointerId) return;
      const slider = get(key), step = Number(slider.step);
      const next = drag.original + (event[dimension] - drag.start) * drag.scale;
      const snapped = Math.round(next / step) * step;
      const value = key === 'angle' ? normalize(snapped, 360) : clamp(snapped, Number(slider.min), Number(slider.max));
      if (value === drag.value) return;
      drag.value = value;
      if (key === 'angle') {
        drawVessel(value);
        showAngle(value);
      } else {
        const preview = { ...state, [key]: value };
        drawBand(preview);
        writeControl(key, preview);
      }
    });
    const finish = (event, commit) => {
      if (drag?.pointer === event.pointerId) finishDrag(commit);
    };
    handle.addEventListener('pointerup', event => finish(event, true));
    handle.addEventListener('pointercancel', event => finish(event, false));
    handle.addEventListener('lostpointercapture', event => finish(event, false));
  }

  const quiz = [
    {
      q: bi('On the model, what separates the two enamel cells?', '模型中，什么把两个釉色小格隔开？'),
      options: [bi('An upright strip of copper', '竖起的扁铜丝'), bi('A shadow on the metal', '金属上的影子'), bi('A stroke of paint', '画上去的一笔'), bi('A crack in the base', '铜胎上的裂缝')],
      explain: bi('Copper wire forms a tiny wall between neighboring colors.', '铜丝像一道小墙，把相邻的釉色隔开。')
    },
    {
      q: bi('The workshop blocks color in an open cell. What makes it fillable?', '工坊模型的小格开着口。怎么才能填釉？'),
      options: [bi('Closing the wire loop', '把铜丝合成一圈'), bi('Turning the vessel', '转动香炉'), bi('Changing the border', '换一种边饰'), bi('Narrowing the repeat', '把每份纹样调窄')],
      explain: bi('The wire must outline an enclosed space. The opening breaks that boundary.', '铜丝要围出封闭区域。开口会让边界断开。')
    },
    {
      q: bi('Where are the small geometric shapes on the Palace Museum vessel?', '故宫那件香炉上的小几何图形在哪里？'),
      options: [bi('Above and below the sideways gourds', '在横卧的葫芦纹上下'), bi('Only in the reign mark', '只在乾隆年制款中'), bi('Only on its handles', '只在双耳上'), bi('Inside each gourd waist', '在每个葫芦的细腰里')],
      explain: bi('Triangles, semicircles, and trapezoids frame the main gourd band.', '三角形、半圆和梯形衬托着葫芦主纹。')
    },
    {
      q: bi('The model is 300 mm around. How do six 49 mm repeats fit?', '模型一圈长 300 毫米。六份各宽 49 毫米的纹样围上去会怎样？'),
      options: [bi('A 6 mm gap', '留下 6 毫米的缺口'), bi('A 6 mm overlap', '重叠 6 毫米'), bi('An exact fit', '正好接上'), bi('A 1 mm gap', '留下 1 毫米的缺口')],
      explain: bi('Six times 49 mm is 294 mm. The strip falls 6 mm short of 300 mm.', '49 乘 6 等于 294，离 300 毫米还差 6 毫米。')
    },
    {
      q: bi('Why turn the model after looking at the join?', '看过接缝后，为什么还要把模型转到背面？'),
      options: [bi('To compare the join with an uninterrupted stretch', '把接缝和连续的纹样作对照'), bi('To add a seventh repeat', '增加第七份纹样'), bi('To change the strip length', '改变环带的长度'), bi('To measure the museum vessel', '量出博物馆香炉的尺寸')],
      explain: bi('Turning changes what you can see. A gap or overlap stays at the same place.', '转动只改变视角。缺口或重叠仍在原位。')
    },
    {
      q: bi('Which step fuses the enamel?', '哪个环节会让珐琅釉料熔结？'),
      options: [bi('Firing', '烧制'), bi('Bending wire', '掐丝'), bi('Drawing the design', '画纹样'), bi('Measuring the rim', '量口沿')],
      explain: bi('Heat fuses the glassy enamel. The surface can then be polished and the metal gilded.', '烧制让釉料熔结，之后可打磨表面并给金属镀金。')
    },
    {
      q: bi('What does the Palace Museum record show on the underside?', '故宫藏品记录中的炉底有什么？'),
      options: [bi('Four flowers around a central mark', '四朵花围着中央的底款'), bi('The exact firing temperature', '准确的烧制温度'), bi('The name of the wire worker', '掐丝工匠的姓名'), bi('The length of the model band', '模型环带的长度')],
      explain: bi('The base has four scrolling flowers and a central plaque with a reign mark.', '炉底有四朵缠枝花，中间的铜片上有款识。')
    },
    {
      q: bi('Which detail belongs to the workshop model?', '哪一项来自工坊模型？'),
      options: [bi('The 300 mm circumference', '300 毫米的一圈长度'), bi('The underside plaque', '炉底的方形铜片'), bi('The measured height of 10.4 cm', '实物通高 10.4 厘米'), bi('The photographed sideways gourds', '实物照片里的横卧葫芦')],
      explain: bi('The 300 mm perimeter is an invented model input. The photos and measurements document the museum object.', '300 毫米是设定的模型数据。实物照片和尺寸来自博物馆记录。')
    }
  ].map(question => ({ ...question, answer: 0 }));

  Lab.ready(() => {
    let photo = 'body';
    let craft = 2;
    const quizHost = get('quiz');
    const title = bi('Bending Wire Around a Gourd', '掐丝珐琅葫芦纹');
    const standards = bi('Arts curriculum (China), grades 8–9', '义务教育艺术第四学段（八至九年级）');
    const footerNote = document.querySelector('.lab-footer > p');
    const breadcrumb = document.querySelector('.lab-nav .crumb .t > span');
    get('length-track').style.setProperty('--target', (length / graphMax * 100) + '%');

    function renderLanguage() {
      renderText();
      if (drag && drag.key !== 'angle') writeControl(drag.key, { [drag.key]: drag.value });
      sayControl('craft-state', craftText[craft]);
      all('.cloisonne :is(button, label, summary, .tools a, .tools > span, .small-note > span, dd)[data-zh]')
        .forEach(el => read(el, lang() === 'zh' ? el.dataset.zh : (el.dataset.en ?? el.textContent)));
      all('[data-alt-zh]').forEach(img => {
        if (!img.dataset.altEn) img.dataset.altEn = img.alt;
        img.alt = lang() === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
      const film = get('film-mat').querySelector('iframe');
      if (film) film.title = Lab.L(words.video);
      const siteName = lang() === 'zh' ? '天才课堂' : 'Genius Classroom';
      document.title = Lab.L(title) + ' · ' + siteName;
      if (breadcrumb) breadcrumb.textContent = Lab.L(title);
      if (footerNote) footerNote.textContent = Lab.L(standards);
    }

    all('[data-view]').forEach(button => button.addEventListener('click', () => goTo(Number(button.dataset.view))));
    get('spin').addEventListener('click', () => {
      finishDrag(false);
      if (playing || tween) { stop(); return; }
      playing = true;
      renderMotion();
      nextFrame();
    });
    get('replay').addEventListener('click', () => reset(true));
    get('reset').addEventListener('click', () => reset(false));
    all('[data-motif]').forEach(button => button.addEventListener('click', () => {
      state.motif = button.dataset.motif;
      renderModel();
    }));
    all('[data-cell]').forEach(button => button.addEventListener('click', () => {
      state.selected = Number(button.dataset.cell);
      renderModel();
    }));
    all('[data-tone]').forEach(button => button.addEventListener('click', () => {
      state.tones[state.selected] = button.dataset.tone === 'empty' ? null : button.dataset.tone;
      state.dry = false;
      renderModel();
    }));
    get('gate').addEventListener('click', () => {
      state.closed[state.selected] = !state.closed[state.selected];
      renderModel();
    });
    get('dry').addEventListener('click', () => { state.dry = !state.dry; renderModel(); });
    ['waist', 'curve', 'pitch'].forEach(id => get(id).addEventListener('input', event => {
      const value = Number(event.target.value);
      finishDrag(false);
      state[id] = value;
      renderModel();
    }));
    get('angle').addEventListener('input', event => {
      const value = Number(event.target.value);
      finishDrag(false);
      stop();
      state.angle = value;
      showAngle();
      drawVessel();
    });
    dragControl('waist-handle', 'waist', 'clientX');
    dragControl('curve-handle', 'curve', 'clientY');
    dragControl('vessel-stage', 'angle', 'clientX');
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) finishDrag(false);
    });
    window.addEventListener('blur', () => finishDrag(false));

    motion.addEventListener('change', event => { if (event.matches) stop(); });
    new ResizeObserver(([entry]) => {
      bandSlices = clamp(Math.ceil(entry.contentRect.width / 5), 72, 120);
      drawVessel(drag?.key === 'angle' ? drag.value : state.angle);
    }).observe(get('vessel'));
    new IntersectionObserver(([event]) => {
      inView = event.isIntersecting;
      if (inView) nextFrame();
      else {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
        if (tween) {
          state.angle = tween.target;
          tween = null;
          drawVessel();
          showAngle();
          renderMotion();
        }
      }
    }).observe(get('vessel'));

    function showPhoto() {
      all('[data-photo]').forEach(button => { get('photo-' + button.dataset.photo).hidden = button.dataset.photo !== photo; });
      press(all('[data-photo]'), 'photo', photo);
    }
    all('[data-photo]').forEach(button => button.addEventListener('click', () => {
      photo = button.dataset.photo;
      showPhoto();
    }));
    showPhoto();

    all('.museum-grid img').forEach(img => {
      const fallback = () => {
        img.hidden = true;
        img.nextElementSibling.hidden = false;
      };
      img.addEventListener('error', fallback);
      if (img.complete && !img.naturalWidth) fallback();
    });

    function showCraft() {
      get('cross-section').dataset.stage = craft;
      document.querySelector('.key-enamel').hidden = craft === 0;
      press(all('[data-step]'), 'step', craft);
      sayControl('craft-state', craftText[craft]);
    }
    all('[data-step]').forEach(button => button.addEventListener('click', () => {
      craft = Number(button.dataset.step);
      showCraft();
    }));
    showCraft();

    get('play-film').addEventListener('click', () => {
      const player = document.createElement('iframe');
      player.title = Lab.L(words.video);
      player.src = 'https://www.youtube.com/embed/LRbhfsqYtkk';
      player.allow = 'encrypted-media; picture-in-picture; fullscreen';
      player.allowFullscreen = true;
      player.referrerPolicy = 'strict-origin-when-cross-origin';
      get('film-mat').replaceChildren(player);
      get('film-state').hidden = false;
      player.focus();
    });

    Lab.onLang(renderLanguage);
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const feedback = quizHost.querySelector('.feedback');
    const quizNext = quizHost.querySelector('.qnext');
    const quizQuestion = quizHost.querySelector('.qtext');
    feedback.setAttribute('role', 'status');
    quizQuestion.tabIndex = -1;
    const readQuizControls = () => {
      if (feedback.textContent) read(feedback, feedback.textContent);
      else delete feedback.dataset.readPara;
      read(quizNext, quizNext.textContent);
    };
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.opt')) quizNext.focus();
      if (event.target === quizNext) quizQuestion.focus();
      readQuizControls();
    });
    Lab.onLang(readQuizControls);

    // The shared reader collects the visible blocks. Also register finite alternate text and quiz states.
    const staticPair = el => bi(el.dataset.en ?? el.textContent, el.dataset.zh);
    const alternate = [
      ...Object.values(words), ...craftText,
      ...all('#photo-base figcaption, .photo-fallback, #film-state, .standards :is(li a, p)[data-zh]').map(staticPair),
      staticPair(get('play-film')),
      bi('✅ Correct!', '✅ 答对了！'),
      bi('Next question ▶', '下一题 ▶'),
      bi('Play again ↺', '再来一轮 ↺'),
      ...quiz.flatMap(item => {
        const answer = item.options[item.answer];
        return [item.q, ...item.options, item.explain, bi('❌ Not quite. Answer: ' + answer.en, '❌ 不对，正确答案：' + answer.zh)];
      })
    ];
    const deeperCredit = document.querySelector('#craft .standards .credit');
    alternate.push(bi(...['en', 'zh'].map(language =>
      [...deeperCredit.querySelectorAll('a')].map(el => staticPair(el)[language]).join(' · '))));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => alternate.map(text => [Lab.L(text), lang()]));
    }
    renderModel();
    nextFrame();
  });
})();
