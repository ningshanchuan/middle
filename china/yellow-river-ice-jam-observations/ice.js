(() => {
  const B = (en, zh) => ({en, zh});
  const byId = id => document.getElementById(id);
  const L = Lab.L;
  const copy = {
    add: B('Add the jam', '放入冰塞'), clear: B('Clear the jam', '清开冰塞'),
    pause: B('Pause', '暂停'), play: B('Play', '播放'),
    pin: B('Add to observation notes', '记入观测笔记'), unpin: B('Remove from notes', '从观测笔记移除'),
    notes: B('Observation notes', '观测笔记'),
    photo: B('White river ice below the hillside at Hequ', '河曲山坡下的黄河冰面'),
    rising: B('Water is building up above the bend.', '窄弯上游正在蓄水，水位上升。'),
    falling: B('Stored water is draining past the bend.', '蓄积的水正在流过窄弯，上游水位下降。'),
    waiting: B('With the bend clear, the upstream level holds near its starting height.', '窄弯畅通，上游水位接近初始水位。'),
    balanced: B('The upstream level is close to steady at this blockage.', '在当前堵塞程度下，上游水位已接近稳定。'),
    willRise: B('The gauge will rise on the next step.', '下一步，上游水位将升高。'),
    willFall: B('The gauge will fall on the next step.', '下一步，上游水位将下降。'),
    paused: B('Paused. Step to take one reading.', '已暂停。点“前进 5 分钟”可读取一次水位。'),
    ended: B('Run complete. Replay to try your current settings.', '本轮结束。可以用当前设置重播。'),
    noVoice: B('Speech is unavailable in this browser.', '此浏览器无法朗读。'),
    bendClear: B('Clear bend', '窄弯畅通'),
    bendJam: B('Ice jam at the bend', '窄弯处的冰塞')
  };
  const pins = {
    cover: {
      title: B('1 · Ice-covered reach', '1 · 封冻河段'),
      text: B('The white strip shows where a sheet of ice covered the river.', '白色带标出有冰盖的河段。')
    },
    lane: {
      title: B('2 · Open-water lane', '2 · 清沟'),
      text: B('The dark gap in the ice is open water. A later image could show whether the gap grew.', '冰面上的暗色缺口是清沟，那里露出了水面。之后的影像能帮助判断清沟是否变宽。')
    },
    levee: {
      title: B('3 · Levee', '3 · 堤防'),
      text: B('The levee is a raised bank beside the river. A nearby gauge gives water level relative to its own zero.', '河边抬高的土堤是堤防。附近水尺的读数以它自己的零点为准。')
    }
  };
  const routeStops = [
    {x: 68, y: 183, name: B('Ningxia', '宁夏'), text: B('Ningxia. The river turns north.', '黄河在宁夏转向北流。')},
    {x: 181, y: 60, name: B('Inner Mongolia', '内蒙古'), text: B('Inner Mongolia. The river bends east.', '黄河进入内蒙古后折向东。')},
    {x: 262, y: 78, name: B('Urad Front Banner', '乌拉特前旗'), text: B('Urad Front Banner. The satellite recorded this part of the river.', '卫星影像记录的是乌拉特前旗河段。')}
  ];

  const STEP_MINUTES = 5;
  const LAST_MINUTE = 120;
  const STEP_MS = 730;
  const BASE_LEVEL = 1;
  const DEFAULT_THAW = 68;
  const DEFAULT_BLOCK = 55;
  const BEND = .715;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const thaw = byId('thaw');
  const block = byId('block');
  const compare = byId('compare');
  const route = byId('route-position');
  const scene = byId('river-scene');
  const handle = byId('thaw-handle');
  const ctx = scene.getContext('2d');
  const ground = document.createElement('canvas');
  const backdrop = ground.getContext('2d');
  const iceLayer = document.createElement('canvas');
  const icePaint = iceLayer.getContext('2d');
  const savedPins = new Set();
  let selection = 'cover';
  let activeRecord = 'image';
  let samples = [];
  let rememberedBlock = DEFAULT_BLOCK;
  let playing = !reduced.matches;
  let frame = 0;
  let lastFrame = null;
  let tick = 0;
  let drift = 0;
  let drawnStage = BASE_LEVEL;
  let visible = true;
  let gesture = null;
  let cancelledRange = null;
  let width = 0;
  let height = 0;

  const current = () => samples[samples.length - 1];
  const setCopy = (id, phrase) => {
    const element = byId(id);
    const value = L(phrase);
    if (element.dataset.copy === value && element.childElementCount) return;
    if (element.textContent !== value) element.textContent = value;
    element.dataset.copy = value;
  };

  function drawChart() {
    const x = minute => 35 + 311 * minute / LAST_MINUTE;
    const y = stage => 100 - 43 * (stage - BASE_LEVEL);
    const coords = samples.map(({minute, stage}) => `${x(minute).toFixed(2)} ${y(stage).toFixed(2)}`);
    const end = current();
    const line = `M${coords.join('L')}`;
    byId('chart-line').setAttribute('d', line);
    byId('chart-fill').setAttribute('d', `${line}L${x(end.minute)} 100H35Z`);
    byId('chart-reference').setAttribute('d', compare.checked ? `M35 100H${x(end.minute)}` : '');
    byId('chart-dot').setAttribute('cx', x(end.minute));
    byId('chart-dot').setAttribute('cy', y(end.stage));
    const rows = samples.slice(-4).map(({minute, stage, blockage}) => {
      const row = document.createElement('tr');
      for (const value of [minute, stage.toFixed(2), `${blockage}%`]) {
        const cell = document.createElement('td');
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    });
    byId('samples').replaceChildren(...rows);
  }

  function drawProfile(stage) {
    const left = 57 - 18 * (stage - BASE_LEVEL);
    const top = 61 - Number(block.value) * .35;
    byId('profile-water').setAttribute('d', `M0 ${left}H235L272 61H360V88L268 83Q190 82 146 80T0 78Z`);
    byId('profile-level').setAttribute('d', `M0 ${left}H235L272 61H360`);
    byId('profile-gauge').setAttribute('cy', left);
    byId('profile-jam').setAttribute('d', Number(block.value) > 0 ? `M227 69 220 ${top + 8} 232 ${top + 4} 239 ${top - 2} 251 ${top + 1} 263 ${top + 11} 259 73Z` : '');
    setCopy('profile-bend', Number(block.value) ? copy.bendJam : copy.bendClear);
  }

  function updatePanel() {
    const {minute, stage, blockage} = current();
    const previous = samples.at(-2)?.stage ?? stage;
    const desired = Number(block.value);
    const target = BASE_LEVEL + desired * .022;
    byId('thaw-value').textContent = `${thaw.value}%`;
    byId('block-value').textContent = `${block.value}%`;
    thaw.setAttribute('aria-valuetext', L(B(`${thaw.value}% thawed`, `已解冻百分之${thaw.value}`)));
    block.setAttribute('aria-valuetext', L(B(`${block.value}% blocked`, `堵塞百分之${block.value}`)));
    const level = L(B(`${stage.toFixed(2)} m`, `${stage.toFixed(2)} 米`));
    byId('stage-value').textContent = byId('trace-stage').textContent = level;
    byId('time-value').textContent = L(B(`${minute} min`, `${minute} 分钟`));
    setCopy('jam-toggle', desired ? copy.clear : copy.add);
    setCopy('play', playing ? copy.pause : copy.play);
    byId('play').disabled = minute === LAST_MINUTE;
    byId('step').disabled = minute === LAST_MINUTE;
    const complete = minute === LAST_MINUTE;
    setCopy('run-status', complete ? copy.ended : playing ? B('', '') : copy.paused);
    if (Math.abs(stage - target) < .005) {
      setCopy('model-feedback', desired ? copy.balanced : copy.waiting);
    } else if (complete) {
      byId('model-feedback').textContent = '';
    } else if (!playing || !minute || desired !== blockage) {
      setCopy('model-feedback', target > stage ? copy.willRise : copy.willFall);
    } else {
      setCopy('model-feedback', stage > previous ? copy.rising : copy.falling);
    }
    drawProfile(stage);
  }

  function advance() {
    const {minute, stage} = current();
    if (minute === LAST_MINUTE) return;
    const blockage = Number(block.value);
    const target = BASE_LEVEL + blockage * .022;
    // A fixed fraction of the remaining difference drains or accumulates each step.
    samples.push({minute: minute + STEP_MINUTES, stage: stage + (target - stage) * .24, blockage});
    if (current().minute === LAST_MINUTE) playing = false;
    drawChart();
    updatePanel();
  }

  function restart(defaults) {
    finishGesture(false, true);
    if (defaults) {
      thaw.value = DEFAULT_THAW;
      block.value = DEFAULT_BLOCK;
      rememberedBlock = DEFAULT_BLOCK;
      compare.checked = true;
    }
    if (cancelledRange) cancelledRange.start = cancelledRange.input.value;
    samples = [{minute: 0, stage: BASE_LEVEL, blockage: Number(block.value)}];
    playing = !reduced.matches;
    tick = drift = 0;
    drawnStage = BASE_LEVEL;
    lastFrame = null;
    drawChart();
    repaint();
    wake();
  }

  const center = t => .57 + .132 * Math.sin(6.6 * t + .3) - .073 * Math.sin(13 * t + .25);
  const halfWidth = t => .103 - .054 * Math.exp(-((t - .72) ** 2) / .009) + .012 * Math.sin(t * 8);
  const distances = [0];
  for (let i = 1; i <= 100; i++) {
    distances.push(distances[i - 1] + Math.hypot(9, 330 * (center(i / 100) - center((i - 1) / 100))));
  }
  function along(fraction) {
    const distance = fraction * distances[100];
    const index = distances.findIndex(value => value >= distance);
    if (index <= 0) return fraction;
    return (index - 1 + (distance - distances[index - 1]) / (distances[index] - distances[index - 1])) / 100;
  }

  function placeHandle() {
    if (!width) return;
    const t = along(Number(thaw.value) / 100);
    handle.style.left = `${Math.min(width - 22, Math.max(22, t * width))}px`;
    handle.style.top = `${(center(t) - halfWidth(t)) * height - 11}px`;
  }

  function riverBand(paint, start, end, extra, fill) {
    paint.beginPath();
    for (let i = 0; i <= 72; i++) {
      const t = start + (end - start) * i / 72;
      paint.lineTo(t * width, (center(t) - halfWidth(t)) * height - extra);
    }
    for (let i = 72; i >= 0; i--) {
      const t = start + (end - start) * i / 72;
      paint.lineTo(t * width, (center(t) + halfWidth(t)) * height + extra);
    }
    paint.closePath();
    paint.fillStyle = fill;
    paint.fill();
  }

  function randomGenerator(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const seeded = randomGenerator(832);
  const floes = Array.from({length: 41}, () => ({
    offset: seeded(), lane: .13 + .74 * seeded(), size: 4 + seeded() * 13,
    angle: seeded() * Math.PI, speed: .7 + .6 * seeded()
  }));
  const glints = Array.from({length: 16}, () => ({
    start: seeded(), lane: (seeded() - .5) * 1.45, length: 3 + seeded() * 11
  }));

  function drawTerrain() {
    const paint = backdrop;
    const bg = paint.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#9eaba3');
    bg.addColorStop(.46, '#566e6c');
    bg.addColorStop(1, '#233f46');
    paint.fillStyle = bg;
    paint.fillRect(0, 0, width, height);
    const rand = randomGenerator(127);
    for (let i = 0; i < 38; i++) {
      const y = height * (-.25 + i / 26);
      paint.beginPath();
      for (let j = 0; j <= 33; j++) {
        const t = j / 33;
        const ripple = height * (.06 * Math.sin(t * 8 + i * .055) + .035 * Math.cos(t * 19 + .15 * i));
        paint.lineTo(width * t, y + ripple);
      }
      paint.strokeStyle = i % 4 === 0 ? '#d8e3cd5f' : '#c6d5c234';
      paint.lineWidth = i % 4 === 0 ? 1.4 : .65;
      paint.stroke();
    }
    paint.save();
    paint.transform(1, -.16, .15, 1, -18, 13);
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 19; col++) {
        const t = col / 18;
        if (row * .063 > center(t) - .22 || rand() < .24) continue;
        const w = width / 19;
        paint.fillStyle = ['#d6e2ca32', '#213b3f48', '#d0be8c38', '#e9edde55'][Math.floor(rand() * 4)];
        paint.fillRect(col * w, row * height * .063, w - 2, height * .063 - 2);
        paint.strokeStyle = '#d9e6d347';
        paint.strokeRect(col * w, row * height * .063, w - 2, height * .063 - 2);
      }
    }
    paint.restore();
    for (let i = 0; i < 340; i++) {
      const x = rand() * width;
      const y = rand() * height;
      paint.fillStyle = rand() > .55 ? '#ceded460' : '#142e3870';
      paint.fillRect(x, y, 1 + rand() * 4, 1 + rand() * 1.1);
    }
    riverBand(paint, 0, 1, 13, '#243f4595');
    riverBand(paint, 0, 1, 8, '#d2d2ab');
    riverBand(paint, 0, 1, 4, '#829991');
    const water = paint.createLinearGradient(0, height * .35, width, height * .73);
    water.addColorStop(0, '#11454e');
    water.addColorStop(.47, '#1c6870');
    water.addColorStop(1, '#112e43');
    riverBand(paint, 0, 1, 0, water);
    for (let n = 0; n < 92; n++) {
      const t = rand();
      const y = (center(t) + (rand() - .5) * 1.65 * halfWidth(t)) * height;
      paint.fillStyle = n % 4 === 0 ? '#a0ddd540' : '#a0ddd522';
      paint.fillRect(t * width, y, 2 + rand() * 12, .8);
    }
  }

  function icePiece(x, y, size, angle, type) {
    const palette = [ ['#b8ddda','#e9fffa'], ['#7fb6ba','#c8e9e7'], ['#d5e7df','#f1fff4'] ];
    const [fill, edge] = palette[type % palette.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-size * .65, -size * .1);
    ctx.lineTo(-size * .23, -size * .44);
    ctx.lineTo(size * .51, -size * .27);
    ctx.lineTo(size * .60, size * .13);
    ctx.lineTo(size * .14, size * .38);
    ctx.lineTo(-size * .51, size * .26);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.strokeStyle = edge;
    ctx.lineWidth = .9;
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawIceCover() {
    const tint = icePaint.createLinearGradient(0, height * .28, 0, height * .7);
    tint.addColorStop(0, '#d3e6e1');
    tint.addColorStop(1, '#739799');
    riverBand(icePaint, 0, 1, -1, tint);
    const rand = randomGenerator(149);
    icePaint.strokeStyle = '#385f677c';
    icePaint.lineWidth = 1.1;
    for (let i = 0; i < 65; i++) {
      const t = rand();
      const x = t * width;
      const y = (center(t) + (rand() - .5) * 1.35 * halfWidth(t)) * height;
      icePaint.beginPath();
      icePaint.moveTo(x, y);
      icePaint.lineTo(x + 4, y + 2);
      icePaint.lineTo(x + 13, y + 1);
      icePaint.stroke();
    }
  }

  function drawRiver() {
    if (!width || !ctx) return;
    ctx.drawImage(ground, 0, 0, width, height);
    const raised = (drawnStage - BASE_LEVEL) / 2;
    const edge = along(Number(thaw.value) / 100);
    const obstruction = Number(block.value) / 100;
    if (raised > .001) {
      const swell = ctx.createLinearGradient(0, 0, width * BEND, 0);
      swell.addColorStop(0, '#478c9220');
      swell.addColorStop(.72, '#74cbbb94');
      swell.addColorStop(1, '#c1f6eab0');
      riverBand(ctx, 0, BEND, raised * 19, swell);
    }

    const cropStart = Math.round(edge * iceLayer.width);
    if (cropStart < iceLayer.width) {
      const left = (cropStart / iceLayer.width) * width;
      ctx.drawImage(iceLayer, cropStart, 0, iceLayer.width - cropStart, iceLayer.height, left, 0, width - left, height);
    }

    ctx.fillStyle = '#d0fbf180';
    for (const glint of glints) {
      const progress = (glint.start + drift * .00007) % 1;
      const t = .025 + (edge - .04) * progress;
      ctx.globalAlpha = Math.sin(progress * Math.PI) * .55;
      ctx.fillRect(t * width, (center(t) + glint.lane * halfWidth(t)) * height, glint.length, 1);
    }
    const sizeScale = Math.min(1.35, .72 + width / 1800);
    for (let i = 0; i < floes.length; i++) {
      const f = floes[i];
      const travel = Math.min(edge, obstruction > f.lane ? BEND : 1);
      const progress = (f.offset + drift * .000105 * f.speed) % 1;
      const t = .015 + (travel - .018) * progress;
      const y = (center(t) + (f.lane - .5) * 1.5 * halfWidth(t)) * height;
      ctx.globalAlpha = Math.min(1, progress * 16, (1 - progress) * 12);
      icePiece(t * width, y, f.size * sizeScale, f.angle + .25 * Math.sin(progress * 8), i);
    }
    ctx.globalAlpha = 1;
    if (obstruction) {
      const rand = randomGenerator(812);
      const pile = Math.ceil(obstruction * 29);
      for (let i = 0; i < pile; i++) {
        const t = BEND + (rand() - .55) * .047;
        const cross = -.8 + (i / pile) * obstruction * 1.65;
        const y = (center(t) + cross * halfWidth(t)) * height;
        icePiece(t * width, y, (8 + rand() * 12) * sizeScale, -1.5 + rand() * 3, i);
      }
    }

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#f6fffa';
    const x = Math.min(edge * width, width - 3);
    const frontY = center(edge) * height;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(x, frontY - (halfWidth(edge) * height + 12));
    ctx.lineTo(x, frontY + (halfWidth(edge) * height + 12));
    ctx.stroke();
    ctx.setLineDash([]);

    const gx = width * .23;
    const gy = (center(.23) + halfWidth(.23) * .83) * height;
    ctx.strokeStyle = '#ffd58b';
    ctx.fillStyle = '#ffd58b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 23);
    ctx.lineTo(gx, gy + 5);
    for (let i = 0; i < 4; i++) { ctx.moveTo(gx, gy - 19 + i * 6); ctx.lineTo(gx + 5, gy - 19 + i * 6); }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx, gy - 4 - raised * 15, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function resize() {
    if (!ctx || !backdrop || !icePaint) return;
    const {width: w, height: h} = scene.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = w;
    height = h;
    scene.width = ground.width = iceLayer.width = Math.round(w * scale);
    scene.height = ground.height = iceLayer.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    backdrop.setTransform(scale, 0, 0, scale, 0, 0);
    icePaint.setTransform(scale, 0, 0, scale, 0, 0);
    drawTerrain();
    drawIceCover();
    placeHandle();
    drawRiver();
  }

  function animate(now) {
    frame = 0;
    if (!visible || !playing || gesture || document.hidden) { lastFrame = null; return; }
    const delta = lastFrame === null ? 0 : Math.min(now - lastFrame, 100);
    lastFrame = now;
    if (!reduced.matches) drift += delta;
    tick += delta;
    if (tick >= STEP_MS) { tick -= STEP_MS; advance(); }
    const stage = current().stage;
    drawnStage = !playing || reduced.matches ? stage : drawnStage + (stage - drawnStage) * (1 - Math.exp(-delta / 85));
    drawRiver();
    wake();
  }

  function wake() {
    if (!frame && playing && visible && !gesture && !document.hidden) frame = requestAnimationFrame(animate);
  }

  function finishGesture(commit, waitForRelease = false) {
    if (!gesture) return;
    const {input, start, pointer, grabOffset} = gesture;
    gesture = null;
    if (!commit) {
      input.value = start;
      if (waitForRelease && grabOffset === undefined) cancelledRange = {input, start, pointer};
    } else if (input === block && Number(block.value)) {
      rememberedBlock = Number(block.value);
    }
    if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer);
    repaint();
    wake();
  }

  function repaint() {
    if (!playing) drawnStage = current().stage;
    updatePanel();
    placeHandle();
    drawRiver();
  }

  function renderRoute() {
    const stop = routeStops[Number(route.value)];
    byId('route-stop').setAttribute('cx', stop.x);
    byId('route-stop').setAttribute('cy', stop.y);
    route.setAttribute('aria-valuetext', L(stop.name));
    setCopy('route-detail', stop.text);
  }

  function renderPin() {
    const pin = pins[selection];
    setCopy('pin-title', pin.title);
    setCopy('pin-text', pin.text);
    setCopy('pin-save', savedPins.has(selection) ? copy.unpin : copy.pin);
    byId('pin-save').setAttribute('aria-pressed', String(savedPins.has(selection)));
    byId('pin-notes').setAttribute('aria-label', L(copy.notes));
    for (const button of document.querySelectorAll('[data-pin]')) {
      button.setAttribute('aria-label', L(pins[button.dataset.pin].title));
      button.setAttribute('aria-pressed', String(selection === button.dataset.pin));
    }
    const notes = [...savedPins].map(key => {
      const item = document.createElement('li');
      item.textContent = L(pins[key].title);
      return item;
    });
    byId('pin-notes').replaceChildren(...notes);
  }

  function showRecord(record) {
    activeRecord = record;
    byId('image-view').setAttribute('aria-pressed', String(record === 'image'));
    byId('season-view').setAttribute('aria-pressed', String(record === 'season'));
    byId('satellite-record').hidden = record !== 'image';
    byId('season-record').hidden = record !== 'season';
  }

  function q(question, options, answer, explain) { return {q: question, options, answer, explain}; }
  const quiz = [
    q(B('Which way does the Yellow River turn in Ningxia before entering Inner Mongolia?', '黄河在宁夏转向哪个方向，再进入内蒙古？'),
      [B('North', '向北'), B('South', '向南'), B('West', '向西')], 0,
      B('From Ningxia the river turns north. It later bends east in Inner Mongolia.', '黄河在宁夏转向北流，进入内蒙古后又折向东。')),
    q(B('What happens during breakup?', '开河时会发生什么？'),
      [B('River ice can crack into drifting pieces.', '河冰可能破成漂动的冰块。'), B('A new ice cover spreads across open water.', '新冰层逐渐盖住敞开的水面。'), B('The river changes its downstream direction.', '河流改变流向。')], 0,
      B('During breakup, the ice cover melts or breaks apart.', '开河时，冰层会融化或破裂。')),
    q(B('What can make a narrow bend a place where ice jams form?', '窄弯处为什么容易形成冰塞？'),
      [B('Drifting pieces can wedge together there.', '流冰容易在那里卡住并堆积。'), B('Water always freezes solid there.', '那里的河水总会冻实。'), B('Water there always flows uphill.', '那里的水总是往高处流。')], 0,
      B('At a constriction, drifting ice has less room to pass.', '河道窄，流冰通过的空间就小。')),
    q(B('Water keeps arriving and an ice jam restricts the outflow. Which level rises first?', '上游不断来水，冰塞阻碍水流。哪一侧的水位先升高？'),
      [B('The level upstream of the jam', '冰塞上游的水位'), B('The level downstream of the jam', '冰塞下游的水位'), B('Only the level at the river mouth', '只有河口的水位')], 0,
      B('Water backs up on the side it comes from, upstream of the jam.', '来水积在冰塞上游，抬高上游水位。')),
    q(B('What do the dark lanes in the December 2024 image show?', '2024 年 12 月影像里的黑色清沟表示什么？'),
      [B('Open water in the ice cover', '冰层中露出的水面'), B('The deepest parts of the river', '河里最深的地方'), B('Flooded houses', '被淹的房屋')], 0,
      B('The source identifies the dark gaps in the ice-covered channel as open-water lanes.', '原图说明指出，封冻河道中的黑色缺口是清沟，那里露出了水面。')),
    q(B('Which measurement would help assess flood risk near the pictured ice?', '要判断图中冰层附近的洪水风险，哪项观测有帮助？'),
      [B('Nearby gauge levels around the image date', '影像日期前后附近水尺的读数'), B('A gauge level from a different river', '另一条河的水尺读数'), B('The ground station’s download speed', '地面站的下载速度')], 0,
      B('Compare nearby water levels over time with the local warning level.', '查附近水位随时间的变化，再和当地警戒水位比较。')),
    q(B('What could the six-minute gauge readings at Toudaoguai show?', '头道拐每隔 6 分钟传回一次读数。这些读数能说明什么？'),
      [B('How the water level changed at the station', '测站水位怎样变化'), B('How thick the ice was upstream', '上游的冰有多厚'), B('How long the whole river is', '整条河有多长')], 0,
      B('A series of gauge readings shows when the water level rose or fell.', '把连续的水尺读数排在一起，就能看出水位何时升高或下降。')),
    q(B('What does the dashed line on the model graph represent?', '模拟水位曲线里的虚线表示什么？'),
      [B('Model water level with the bend clear', '模型中窄弯始终畅通时的水位'), B('Water levels measured by the satellite', '卫星测得的水位'), B('The local flood warning level', '当地警戒水位')], 0,
      B('It shows the model’s comparison run with no blockage and the same steady inflow.', '这条对照线和实线采用相同的固定来水量，窄弯始终畅通。'))
  ];

  Lab.ready(() => {
    restart(true);
    resize();
    new ResizeObserver(resize).observe(scene);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      lastFrame = null;
      wake();
    }).observe(byId('river-model'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) finishGesture(false);
      lastFrame = null;
      wake();
    });
    reduced.addEventListener('change', event => {
      if (event.matches) { playing = false; lastFrame = null; repaint(); }
    });
    for (const input of [thaw, block]) {
      input.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        if (gesture || cancelledRange) { event.preventDefault(); return; }
        gesture = {input, start: input.value, pointer: event.pointerId};
      });
      input.addEventListener('input', () => {
        if (cancelledRange?.input === input) input.value = cancelledRange.start;
        if (!gesture && input === block && Number(block.value)) rememberedBlock = Number(block.value);
        repaint();
      });
    }
    handle.addEventListener('pointerdown', event => {
      if (gesture || event.button !== 0) return;
      const rect = scene.getBoundingClientRect();
      gesture = {
        input: thaw, start: thaw.value, pointer: event.pointerId,
        grabOffset: event.clientX - rect.left - along(Number(thaw.value) / 100) * rect.width
      };
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (gesture?.pointer !== event.pointerId || gesture.grabOffset === undefined) return;
      const rect = scene.getBoundingClientRect();
      const x = (event.clientX - rect.left - gesture.grabOffset) / rect.width;
      const i = Math.min(100, Math.max(0, Math.round(x * 100)));
      thaw.value = Math.max(25, Math.round(distances[i] * 100 / distances[100]));
      repaint();
    });
    handle.addEventListener('lostpointercapture', event => {
      if (gesture?.pointer === event.pointerId) finishGesture(false);
    });
    function endPointer(event) {
      if (gesture?.pointer === event.pointerId) finishGesture(event.type === 'pointerup');
      if (cancelledRange?.pointer === event.pointerId) {
        const cancelled = cancelledRange;
        setTimeout(() => { if (cancelledRange === cancelled) cancelledRange = null; }, 0);
      }
    }
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', endPointer);
    window.addEventListener('keydown', event => { if (event.key === 'Escape') finishGesture(false, true); });
    window.addEventListener('blur', () => { finishGesture(false); cancelledRange = null; });
    byId('jam-toggle').onclick = () => {
      finishGesture(false, true);
      block.value = Number(block.value) ? 0 : rememberedBlock;
      if (cancelledRange?.input === block) cancelledRange.start = block.value;
      repaint();
    };
    byId('play').onclick = () => { playing = !playing; lastFrame = null; repaint(); wake(); };
    byId('step').onclick = () => {
      finishGesture(false, true);
      playing = false;
      tick = 0;
      drift += reduced.matches ? 0 : STEP_MS;
      advance();
      repaint();
    };
    byId('replay').onclick = () => restart(false);
    byId('reset').onclick = () => restart(true);
    compare.onchange = drawChart;
    byId('read-gauge').onclick = () => {
      if (!window.speechSynthesis) {
        setCopy('voice-status', copy.noVoice);
        return;
      }
      const {minute, stage} = current();
      Lab.speak(L(B(`At ${minute} model minutes, upstream level is ${stage.toFixed(2)} meters.`,
        `模拟时间 ${minute} 分钟，上游水位 ${stage.toFixed(2)} 米。`)));
    };
    route.oninput = renderRoute;
    byId('image-view').onclick = () => showRecord('image');
    byId('season-view').onclick = () => showRecord('season');
    for (const button of document.querySelectorAll('[data-pin]')) button.onclick = () => { selection = button.dataset.pin; renderPin(); };
    byId('pin-save').onclick = () => {
      if (savedPins.has(selection)) savedPins.delete(selection);
      else savedPins.add(selection);
      renderPin();
    };
    byId('photo-toggle').onclick = event => {
      const button = event.currentTarget;
      const show = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(show));
      byId('hequ-outline').classList.toggle('visible', show);
    };

    const quizHost = byId('ice-quiz');
    Lab.quiz(quizHost, quiz);
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    question.setAttribute('role', 'heading');
    question.setAttribute('aria-level', '3');
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus({preventScroll: true});
      else if (event.target.closest('.qnext')) question.focus();
    });
    Lab.onLang(() => {
      updatePanel();
      renderRoute();
      renderPin();
      byId('hequ-photo').alt = L(copy.photo);
      if (byId('voice-status').textContent) setCopy('voice-status', copy.noVoice);
      document.querySelector('meta[name="description"]').content = L(B(
        'Move the thaw front on a model of the Yellow River, watch the upstream gauge, and read a satellite ice observation.',
        '移动解冻前沿，观察上游水位，读懂黄河冰情卫星影像。'
      ));
    });

    const textRows = entries => entries.map(entry => [L(entry), Lab.lang]);
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => textRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    }
    Lab.readAll(() => {
      // Record off-screen text in its reading layout, without disturbing the selected view.
      const inactive = byId(activeRecord === 'image' ? 'season-record' : 'satellite-record');
      const expandable = [...document.querySelectorAll('.ice-main details:not([open])')];
      const selectors = '.ice-main button[data-zh],.ice-slider label[data-zh],.ice-slider label span,.ice-profile-labels span[data-zh],' +
        '.ice-map-label[data-zh],.ice-map-label [data-zh],.ice-route-label,.ice-axis,.ice-metrics dt,' +
        '.ice-main summary,.ice-samples th,.ice-source,.ice-video,.ice-links a,.ice-kicker,.ice-credit a,.ice-chart text';
      const labels = Array.from(document.querySelectorAll(selectors), node => [
        Lab.lang === 'zh' ? node.dataset.zh || node.textContent : node.dataset.en || node.textContent, Lab.lang
      ]);
      const states = textRows([
        ...Object.values(copy), ...Object.values(pins).flatMap(Object.values), ...routeStops.map(stop => stop.text),
        B('✅ Correct!', '✅ 答对了！'), B('Next question ▶', '下一题 ▶'), B('Play again ↺', '再来一轮 ↺'),
        ...quiz.map((_, i) => B(`Question ${i + 1} of ${quiz.length}`, `第 ${i + 1} 题 / 共 ${quiz.length} 题`)),
        ...Array.from({length: quiz.length + 1}, (_, i) => B(
          `🎉 Finished! You got ${i} of ${quiz.length} right.`, `🎉 完成！你答对了 ${i} / ${quiz.length} 题。`
        )),
        ...quiz.map(item => B(`❌ Not quite. Answer: ${item.options[item.answer].en}`,
          `❌ 不对，正确答案：${item.options[item.answer].zh}`))
      ]);
      let archive, detailText;
      try {
        inactive.hidden = false;
        expandable.forEach(panel => { panel.open = true; });
        archive = Lab.blockTexts(inactive);
        detailText = expandable.flatMap(panel => Lab.blockTexts(panel));
      } finally {
        inactive.hidden = true;
        expandable.forEach(panel => { panel.open = false; });
      }
      return [...archive, ...detailText, ...labels, ...states];
    });
  });
})();
