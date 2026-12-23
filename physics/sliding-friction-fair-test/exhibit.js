(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const byId = id => document.getElementById(id);
  const words = {
    play: pair('Play', '播放'), pause: pair('Pause', '暂停'), replay: pair('Replay', '重播'),
    rest: pair('Still · static friction', '静止 · 静摩擦'),
    launch: pair('Just began sliding', '刚开始滑动'),
    steady: pair('Steady · forces balance', '匀速 · 二力平衡'),
    accelerate: pair('Speeding up · pull is larger', '加速 · 拉力更大'),
    equal: pair('The arrows match. The block keeps the same velocity.', '两力等大反向，木块保持匀速直线运动。'),
    unequal: pair('The longer pull arrow shows a net force to the right. The block speeds up.', '拉力箭头较长，合力向右，木块越滑越快。'),
    both: pair('Swap either surface. Both blocks keep the same mass, contact face and pull direction.', '试着换一条轨道的材料。木块的总质量、接触的一面和拉力方向都相同。'),
    fixedSurface: pair('Try adding a weight. Both blocks keep the same track material, contact face and pull direction.', '试着加个砝码。两条轨道的材料、木块接触的一面和拉力方向都相同。'),
    steadyTrace: pair('Drag across the graph to replay. The peak marks the start. The shaded part marks steady sliding.', '沿曲线图拖动可以回放。峰值对应木块刚要滑动的时刻，阴影标出匀速段。'),
    fastTrace: pair('The pull levels off, but the dots spread out as the blocks speed up. Drag the cursor to replay.', '拉力曲线变平，木块却越滑越快，圆点间距也越来越大。拖动竖线可以回放。'),
    ready: pair('The steady readings are ready to stamp.', '可以记录这一对匀速段读数。'),
    needGlide: pair('Use the readings from the steady glide.', '在匀速滑动时记录示数。'),
    jumped: pair('Moved to the steady glide and stamped both readings.', '已移到匀速段，并记录两个示数。'),
    needSteady: pair('Choose Steady glide. Then the pull gives the sliding friction.', '选用「匀速滑动」。此时拉力等于滑动摩擦力。'),
    duplicate: pair('This trial is already on the sheet. Start a new trial for another pair.', '这次试验已记录。开始复测，就能再记一对。'),
    recorded: pair('Pair stamped. Start a new trial to see how much the readings vary.', '已记录。开始复测，看看读数的波动有多大。'),
    repeated: pair('Pair stamped. Compare the gap between A and B with the spread on each track.', '已记录。比较 A、B 之间的差距和各轨道复测的波动。'),
    full: pair('This sheet is full. Clear it or change the setup to collect more pairs.', '这张记录纸已满。清空记录或换一组条件，就能继续测量。'),
    cleared: pair('This sheet is clear. You can stamp a new pair.', '已清空这张记录纸，可以重新记录。'),
    twins: pair('★ Both comparisons repeated. Use the plots to explain what changed.', '★ 两种对比都已复测。试着用图上的数据说明变化。'),
    textbook: pair('China · PEP Grade 8, second semester · Sliding friction', '中国 · 人教版八年级下册 · 滑动摩擦力'),
    voice: pair('Read-aloud voice', '朗读声音'),
    silent: pair('This browser has no speech voice available.', '此浏览器无法使用语音朗读。'),
    sliding: pair('Sliding', '滑行中'), ended: pair('Stopped', '已停止'),
  };
  const surfaces = {
    laminate: { name: pair('Laminate', '层压板'), slide: .23, peak: .35, deck: ['#9bd0c7', '#477c79', '#295452'] },
    wood: { name: pair('Bare wood', '原木板'), slide: .34, peak: .46, deck: ['#e2b682', '#a8774f', '#64452f'] },
    felt: { name: pair('Felt', '毛毡'), slide: .48, peak: .62, deck: ['#d49b91', '#965951', '#5a3c3c'] },
  };
  const masses = [.60, .90, 1.20, 1.50];
  const colors = ['#9ce4cc', '#ffc283'];
  const fields = { tileA: 'laminate', tileB: 'felt', matchedMass: '0.90', loadA: '0.60', loadB: '1.20', matchedTile: 'wood' };
  const quiz = [
    { q: pair('A block is still as the pull rises. Which force matches that pull?', '木块仍然静止，水平拉力慢慢增大。此时哪个力和拉力大小相等？'), options: [pair('Static friction', '静摩擦力'), pair('Sliding friction', '滑动摩擦力'), pair('Gravity', '重力')], answer: 0, explain: pair('Static friction adjusts as you pull, up to its maximum just before the block moves.', '在木块开始滑动前，静摩擦力随拉力变化，最大值出现在木块刚要滑动时。') },
    { q: pair('Which part of the trace gives the sliding friction on the level track?', '测量滑动摩擦力时，应该用哪一段的测力计示数？'), options: [pair('The peak just before motion', '刚要滑动时的峰值'), pair('The plateau during steady sliding', '匀速滑动时的平稳段'), pair('The first reading before the scale stretches', '弹簧刚要伸长时的示数')], answer: 1, explain: pair('The pull balances sliding friction when the block moves at a steady speed in a straight line.', '木块沿直线匀速滑动时，拉力与滑动摩擦力平衡，两力大小相等。') },
    { q: pair('A dot marks the block’s position every half second. What shows steady motion to the right?', '每隔半秒给木块的位置标一个点。什么现象说明木块在向右做匀速直线运动？'), options: [pair('The gaps get wider', '相邻点的间距逐渐变大'), pair('The gaps get narrower', '相邻点的间距逐渐变小'), pair('The dots advance with equal gaps', '各点向右排列，间距相等')], answer: 2, explain: pair('Equal distances in equal times show steady speed along the straight track.', '在同一条直线上，木块在相等时间内通过相等的距离，说明它在匀速运动。') },
    { q: pair('A horizontal pull of 2.0 N keeps the block sliding steadily. What is the sliding friction?', '水平拉动木块做匀速直线运动，测力计示数是 2.0 牛。滑动摩擦力多大？'), options: [pair('0 N', '0 牛'), pair('2.0 N', '2.0 牛'), pair('4.0 N', '4.0 牛')], answer: 1, explain: pair('The net horizontal force is zero. The two opposite forces each have a size of 2.0 N.', '水平方向的合力为零。拉力和滑动摩擦力方向相反，大小都是 2.0 牛。') },
    { q: pair('You want to compare felt with laminate. Which setup gives a fair test?', '要比较毛毡和层压板对滑动摩擦力的影响，应该怎样做？'), options: [pair('Use the same total mass on both surfaces', '两种接触面上都用相同的总质量'), pair('Put extra mass only on the felt', '只在毛毡上的木块加砝码'), pair('Lift the end of the scale only on laminate', '只在层压板上把测力计斜向上拉')], answer: 0, explain: pair('Keep the block face, total mass, and horizontal pull direction the same. Change only the surface.', '木块接触的一面、总质量和拉力方向都保持相同，只改变轨道上的接触面。') },
    { q: pair('For a load comparison, you add a mass to B. Which condition must A and B share?', '要探究压力的影响，在 B 木块上加砝码。A、B 两组还要保持哪个条件相同？'), options: [pair('Total mass', '总质量'), pair('The final reading', '最后的示数'), pair('The track surface', '轨道的接触面材料')], answer: 2, explain: pair('On a level track, added mass makes the block press harder. Keeping the surface fixed isolates that change.', '在水平轨道上，加砝码会增大木块对轨道的压力。保持接触面相同，才能单独比较压力的影响。') },
    { q: pair('A 0.90 kg block is speeding up to the right. How does the horizontal pull compare with friction?', '质量为 0.90 千克的木块正在向右加速。此时水平拉力和滑动摩擦力的大小怎样比较？'), options: [pair('The pull is smaller', '拉力较小'), pair('The pull is larger', '拉力较大'), pair('They are equal', '两力相等')], answer: 1, explain: pair('Speeding up toward the right requires a net force to the right. The pull must exceed friction.', '木块向右加速，合力也要向右，所以水平拉力比向左的滑动摩擦力大。') },
    { q: pair('Repeated readings are 2.0 and 2.1 N on A, and 4.0 and 4.1 N on B. What do they show?', '复测后，A 组读到 2.0、2.1 牛，B 组读到 4.0、4.1 牛。这些数据说明什么？'), options: [pair('B’s readings are higher, and the gap is larger than the spread on either track', 'B 组示数更大，两组之间的差距比各组内的波动都大'), pair('Both tracks give the same results', '两组的测量结果相同'), pair('Any variation makes these readings useless', '只要示数有波动，数据就没有用')], answer: 0, explain: pair('The readings vary by 0.1 N within each track. The gap between tracks is much larger.', '每组复测的变化量是 0.1 牛。两组之间的差距比这个变化量大得多。') },
  ];

  Lab.ready(() => {
    const $ = byId;
    const timeInput = $('time');
    const iceInput = $('iceTime');
    const forceInput = $('forceExtra');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const timeEnd = 5;
    const slideStart = 1;
    const guideStart = 1.8;
    const glideTime = 3.3;
    const maxTrail = 2.5;
    const trials = new Map();
    let comparison = 'surface';
    let guide = 'steady';
    let time = 0;
    let shapes, log;
    let playing = false;
    let frame = 0;
    let last = 0;
    let userTouched = false;
    let phaseKey = '';
    let speechRequest = 0;
    let failedSpeechId = '';

    const staticTexts = [...document.querySelectorAll('.friction-hero [data-zh], .friction-hero [data-zh-html], main [data-zh], main [data-zh-html]')]
      .map(el => pair(el.dataset.enHtml ?? el.dataset.en ?? el.textContent, el.dataset.zhHtml ?? el.dataset.zh));
    const navTexts = [...document.querySelectorAll('main [data-nav]')].map(el => pair(el.dataset.nav, el.dataset.navZh));
    const photo = document.querySelector('.ice-photo img');
    const photoAlt = pair(photo.alt, photo.dataset.altZh);
    const enPhET = $('phet').href;
    const massOption = value => pair(`${value.toFixed(2)} kg`, `${value.toFixed(2)} 千克`);
    const write = (node, value) => { if (node.textContent !== value) node.textContent = value; };
    const show = (id, value) => write($(id), Lab.L(value));
    const newtons = value => `${value.toFixed(2)} N`;

    function chooseFields() {
      for (const [id, value] of Object.entries(fields)) {
        const select = $(id);
        const options = select.classList.contains('tile-select')
          ? Object.entries(surfaces).map(([key, tile]) => [key, tile.name])
          : masses.map(mass => [mass.toFixed(2), massOption(mass)]);
        for (const [key, label] of options) {
          const option = new Option(Lab.L(label), key);
          option.readLabel = label;
          select.add(option);
        }
        select.value = value;
        select.addEventListener('change', () => rebuildSetup(true));
      }
    }

    function activeSetups() {
      const inputs = comparison === 'surface'
        ? [['tileA','matchedMass'], ['tileB','matchedMass']]
        : [['matchedTile','loadA'], ['matchedTile','loadB']];
      return inputs.map(([tile, mass]) => ({ tile: $(tile).value, mass: Number($(mass).value) }));
    }

    function rebuildSetup(fromControl) {
      shapes = activeSetups();
      const key = `${comparison}/${shapes.map(shape => `${shape.tile},${shape.mass}`).join('/')}`;
      const differs = shapes[0].tile !== shapes[1].tile || shapes[0].mass !== shapes[1].mass;
      if (!trials.has(key)) trials.set(key, { comparison, differs, number: 1, rows: [], message: '' });
      log = trials.get(key);
      clearSpeech();
      phaseKey = '';
      localizeSetup();
      repaper();
      renderLog();
      if (fromControl) seek(glideTime);
    }

    function localizeSetup() {
      shapes.forEach((shape, i) => {
        const lane = i === 0 ? 'A' : 'B';
        show(`surface${lane}`, surfaces[shape.tile].name);
        write($(`mass${lane}`), Lab.L(massOption(shape.mass)));
      });
      $('surfaceControls').hidden = comparison !== 'surface';
      $('loadControls').hidden = comparison !== 'load';
      setPressed('[data-comparison]', 'comparison', comparison);
      setPressed('[data-guide]', 'guide', guide);
      show('controlNote', words[comparison === 'surface' ? 'both' : 'fixedSurface']);
      localizeGuide();
    }

    function localizeGuide() {
      show('traceCaption', words[guide === 'steady' ? 'steadyTrace' : 'fastTrace']);
      const state = motion(glideTime, guide);
      ['A', 'B'].forEach((lane, i) => write($(`preview${lane}`), newtons(forces(i, glideTime, state).pull)));
    }

    function setPressed(selector, key, value) {
      document.querySelectorAll(selector).forEach(btn => btn.setAttribute('aria-pressed', btn.dataset[key] === value));
    }

    // The guides prescribe the same motion on both tracks. Newton’s second law
    // gives the pull that each block needs to follow that motion.
    function motion(t, mode) {
      if (t <= slideStart) return { position: 0, speed: 0, acceleration: 0, phase: 'rest' };
      if (t < guideStart) {
        const elapsed = t - slideStart;
        return { position: .25 * elapsed ** 2, speed: .50 * elapsed, acceleration: .50, phase: 'launch' };
      }
      const elapsed = t - guideStart;
      const acceleration = mode === 'steady' ? 0 : .19;
      return { position: .16 + .40 * elapsed + .5 * acceleration * elapsed ** 2,
        speed: .40 + acceleration * elapsed, acceleration, phase: mode };
    }

    function characteristics(shape, trial) {
      const tile = surfaces[shape.tile];
      const normal = shape.mass * 9.8;
      const shifts = [0, .013, -.009, .006, -.014, .010, -.005];
      const phase = Object.keys(surfaces).indexOf(shape.tile) + masses.indexOf(shape.mass);
      const drift = trial === 1 ? 0 : shifts[1 + (trial + phase - 2) % (shifts.length - 1)];
      const kinetic = (tile.slide + drift) * normal;
      return { kinetic, peak: tile.peak * normal + drift * normal };
    }

    function forces(i, t, state) {
      const shape = shapes[i];
      const { kinetic, peak } = characteristics(shape, log.number);
      const pull = state.phase === 'rest' ? peak * (t / slideStart) ** 1.3 : kinetic + shape.mass * state.acceleration;
      return { pull, friction: state.phase === 'rest' ? pull : kinetic };
    }

    const tracks = ['trackA', 'trackB'].map(id => canvasSurface($(id)));
    const plot = canvasSurface($('trace'));

    function canvasSurface(canvas) {
      const backdrop = document.createElement('canvas');
      return { canvas, ctx: canvas.getContext('2d'), backdrop, paper: backdrop.getContext('2d'), width: 0, height: 0 };
    }

    function fit(surface) {
      const bounds = surface.canvas.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(bounds.width * ratio);
      const height = Math.round(bounds.height * ratio);
      surface.width = bounds.width;
      surface.height = bounds.height;
      for (const node of [surface.canvas, surface.backdrop]) {
        node.width = Math.max(1, width);
        node.height = Math.max(1, height);
      }
      for (const ctx of [surface.ctx, surface.paper]) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function path(ctx, points, color, line = 1) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = line;
      ctx.stroke();
    }

    function slab(ctx, x, y, w, h, r, paint, edge) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = paint;
      ctx.fill();
      if (edge) {
        ctx.strokeStyle = edge;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    function gradient(ctx, y, height, top, bottom) {
      const fill = ctx.createLinearGradient(0, y, 0, y + height);
      fill.addColorStop(0, top);
      fill.addColorStop(1, bottom);
      return fill;
    }

    function trackLayout(width, height) {
      const block = Math.min(86, width * .24);
      const scale = Math.min(122, width * .29);
      const start = 16 + block / 2;
      return { block, scale, start, distance: width - start - block / 2 - scale - 32, deck: height - 29 };
    }

    function paintTrack(surface, i) {
      const { paper: ctx, width: w, height: h } = surface;
      if (w < 130 || h < 60) return;
      const tile = surfaces[shapes[i].tile];
      const { deck, start } = trackLayout(w, h);
      ctx.fillStyle = gradient(ctx, 0, h, '#213c3a', '#0d2221');
      ctx.fillRect(0, 0, w, h);
      slab(ctx, 8, deck, w - 16, 19, 4, gradient(ctx, deck, 19, tile.deck[0], tile.deck[1]), '#dfdfc046');
      slab(ctx, 8, deck + 15, w - 16, 8, [0, 0, 4, 4], tile.deck[2]);
      const stride = shapes[i].tile === 'felt' ? 6 : 13;
      for (let x = 13; x < w - 16; x += stride) {
        if (shapes[i].tile === 'felt') {
          path(ctx, [[x, deck + 4 + x % 7], [x + 2, deck + 3 + x % 7]], '#381d2852');
        } else if (shapes[i].tile === 'wood') {
          path(ctx, [[x, deck + 4], [x + 8, deck + 6], [x + 13, deck + 6]], '#80533067');
          path(ctx, [[x, deck + 10], [x + 9, deck + 12]], '#8053305f');
        } else {
          path(ctx, [[x, deck + 4], [x + 5, deck + 4]], '#e0ffed75');
        }
        path(ctx, [[x, deck + 17], [x, deck + (x % 4 === 1 ? 22 : 20)]], '#f6f4cb67');
      }
      ctx.setLineDash([3, 3]);
      path(ctx, [[start, deck - 37], [start, deck + 17]], '#e3efce82');
      ctx.setLineDash([]);
    }

    function disk(ctx, x, y, radius, color) {
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    }

    function drawTrack(surface, i, state, force) {
      const { ctx, width: w, height: h, backdrop } = surface;
      if (w < 130 || h < 60) return;
      ctx.drawImage(backdrop, 0, 0, w, h);
      const { block, scale, start, distance, deck } = trackLayout(w, h);
      const place = position => start + position / maxTrail * distance;
      for (let t = guideStart; t <= time + .0001; t += .5) {
        disk(ctx, place(motion(t, guide).position), deck + 10, 3.1, '#142c2a');
        disk(ctx, place(motion(t, guide).position), deck + 10, 1.9, colors[i]);
      }
      const x = place(state.position);
      path(ctx, [[x, deck + 6], [x, deck + 14]], '#f5fff6');
      const left = x - block / 2;
      const top = deck - 29;
      slab(ctx, left - 2, deck - 5, block + 4, 8, 3, '#1522239e');
      slab(ctx, left, top, block, 27, 5, gradient(ctx, top, 27, '#ffc888', '#a65d2e'), '#f3c28c');
      slab(ctx, left + 3, top + 3, block - 6, 4, 2, '#ffefca79');
      for (let j = 0; j < 3; j++) {
        const y = top + 11 + j * 5;
        path(ctx, [[left + 4, y], [left + block * .44, y + 2], [left + block - 5, y - 1]], '#753c2259');
      }
      const plates = Math.round((shapes[i].mass - masses[0]) / .30);
      for (let j = 0; j < plates; j++) {
        const y = top - (j + 1) * 5;
        slab(ctx, x - block * .27 + j * 2, y, block * .54 - j * 4, 6, 2, gradient(ctx, y, 6, '#ece9d5', '#898e82'), '#303c3b');
      }
      const hook = left + block;
      const meter = hook + 13 + force.pull * .5;
      const y = top + 14;
      path(ctx, [[hook - 2, y], [meter + 2, y]], '#e4dec5', 1.4);
      disk(ctx, hook - 3, y, 2.6, '#4d3a2e');
      slab(ctx, meter, y - 8, scale, 16, 6, '#c5e5df46', '#d4eeeba5');
      slab(ctx, meter, y - 7, 5, 14, 2, '#c9d9cc');
      slab(ctx, meter + scale - 5, y - 7, 5, 14, 2, '#a7c6ba');
      const coil = [[meter + 8, y], [meter + 12, y]];
      const step = (scale - 31 + 1.1 * force.pull) / 12;
      for (let j = 1; j <= 12; j++) coil.push([meter + 12 + j * step, y + (j % 2 === 0 ? -3 : 3)]);
      const pointer = coil.at(-1)[0] + 3;
      coil.push([pointer, y]);
      path(ctx, coil, '#dce7cf', 1.1);
      path(ctx, [[pointer, y - 6], [pointer, y + 6]], colors[i], 2.3);
      path(ctx, [[meter + scale, y], [meter + scale + 11, y]], '#e4dec5', 1.4);
    }

    function plotLayout() {
      const left = 29, top = 13, right = plot.width - 15, bottom = plot.height - 23;
      return { left, top, right, bottom, x: t => left + t / timeEnd * (right - left), y: n => bottom - n / 10 * (bottom - top) };
    }

    function paintPlot() {
      const { paper: ctx, width: w, height: h } = plot;
      if (w < 110 || h < 75) return;
      const { left, top, right, bottom, x, y } = plotLayout();
      ctx.clearRect(0, 0, w, h);
      if (guide === 'steady') {
        ctx.fillStyle = '#a4ffd216';
        ctx.fillRect(x(guideStart), top, right - x(guideStart), bottom - top);
      }
      ctx.font = '14px system-ui';
      ctx.fillStyle = '#c8dfd5';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (let n = 0; n <= 10; n += 2) {
        path(ctx, [[left, y(n)], [right, y(n)]], '#91b6ab43');
        ctx.fillText(String(n), left - 5, y(n));
      }
      ctx.textAlign = 'center';
      for (let t = 0; t <= timeEnd; t++) {
        path(ctx, [[x(t), top], [x(t), bottom]], '#91b6ab2d');
        ctx.fillText(String(t), x(t), bottom + 13);
      }
      shapes.forEach((shape, i) => {
        const { peak, kinetic } = characteristics(shape, log.number);
        const sample = Array.from({ length: 17 }, (_, j) => [x(j / 16), y(peak * (j / 16) ** 1.3)]);
        const initialPull = kinetic + .50 * shape.mass;
        const guidedPull = kinetic + motion(guideStart, guide).acceleration * shape.mass;
        sample.push([x(slideStart), y(initialPull)], [x(guideStart), y(initialPull)],
          [x(guideStart), y(guidedPull)], [x(timeEnd), y(guidedPull)]);
        ctx.lineJoin = 'round';
        ctx.setLineDash(i === 0 ? [] : [7, 4]);
        path(ctx, sample, colors[i], 2.3);
        ctx.setLineDash([]);
        disk(ctx, x(slideStart), y(peak), 2.9, colors[i]);
      });
    }

    function drawPlot(gauges) {
      const { ctx, width, height, backdrop } = plot;
      if (width < 110 || height < 75) return;
      const { top, bottom, x, y } = plotLayout();
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(backdrop, 0, 0, width, height);
      const cursor = x(time);
      path(ctx, [[cursor, top], [cursor, bottom]], '#f2f7e7af', 1);
      const b = y(gauges[1].pull);
      slab(ctx, cursor - 4, b - 4, 8, 8, 1, colors[1], '#102423');
      const a = y(gauges[0].pull);
      disk(ctx, cursor, a, Math.abs(a - b) < 1 ? 2 : 3.5, colors[0]);
    }

    // Static textures and plot lines are cached. Only the sleds, time marks,
    // and graph cursor are drawn during playback.
    function repaper() {
      tracks.forEach(paintTrack);
      paintPlot();
    }

    function renderForces() {
      const extra = Number(forceInput.value);
      const { kinetic } = characteristics(shapes[0], log.number);
      const pull = kinetic + extra;
      $('forceTitle').closest('.force-board').dataset.balanced = String(extra === 0);
      $('frictionArrow').style.setProperty('--fraction', kinetic / 8.5);
      $('pullArrow').style.setProperty('--fraction', pull / 8.5);
      write($('frictionArrowValue'), newtons(kinetic));
      write($('pullArrowValue'), newtons(pull));
      write($('forceExtraValue'), newtons(extra));
      forceInput.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${extra.toFixed(2)} 牛` : `${extra.toFixed(2)} newtons`);
      show('balanceNote', words[extra === 0 ? 'equal' : 'unequal']);
    }

    function renderTime() {
      const state = motion(time, guide);
      const gauges = shapes.map((_, i) => forces(i, time, state));
      tracks.forEach((surface, i) => drawTrack(surface, i, state, gauges[i]));
      drawPlot(gauges);
      write($('forceA'), newtons(gauges[0].pull));
      write($('forceB'), newtons(gauges[1].pull));
      write($('speed'), `${state.speed.toFixed(2)} m/s`);
      write($('timeValue'), `${time.toFixed(2)} s`);
      timeInput.value = time.toFixed(2);
      timeInput.setAttribute('aria-valuetext', secondsText(time, 2));
      if (phaseKey !== state.phase) {
        phaseKey = state.phase;
        show('phase', words[phaseKey]);
        renderStampStatus();
      }
    }

    function secondsText(value, decimals) {
      return Lab.lang === 'zh' ? `${value.toFixed(decimals)} 秒` : `${value.toFixed(decimals)} seconds`;
    }

    function trialStamped() {
      return log.rows.some(row => row.trial === log.number);
    }

    function renderStampStatus() {
      const status = log.message || (guide !== 'steady' ? 'needSteady' : phaseKey === 'steady' ? 'ready' : 'needGlide');
      show('stampStatus', words[status]);
    }

    function reportStamp(message) {
      log.message = message;
      renderStampStatus();
      show('stampAnnouncement', words[message]);
    }

    function renderLog() {
      const rows = log.rows;
      write($('trialNumber'), String(log.number));
      $('records').hidden = rows.length === 0;
      $('spread').hidden = rows.length < 2;
      $('freshSheet').hidden = rows.length < 4;
      const tableRows = rows.map(row => {
        const tr = document.createElement('tr');
        for (const v of [row.trial, ...row.values.map(n => n.toFixed(2))]) {
          const td = tr.insertCell();
          td.textContent = v;
          td.setAttribute('data-noread', '');
        }
        return tr;
      });
      $('recordRows').replaceChildren(...tableRows);
      ['dotsA', 'dotsB'].forEach((id, i) => {
        const dots = rows.map((row, j) => {
          const dot = document.createElement('span');
          dot.className = 'stamp-dot';
          dot.style.setProperty('--x', `${row.values[i] / 8 * 100}%`);
          dot.style.setProperty('--y', `${4 + j * 9}px`);
          return dot;
        });
        $(id).replaceChildren(...dots);
      });
      if (rows.length >= 2) {
        const spread = i => {
          const readings = rows.map(row => row.values[i]);
          return newtons(Math.max(...readings) - Math.min(...readings));
        };
        write($('spreadValue'), `A ${spread(0)} · B ${spread(1)}`);
      }
      renderForces();
      localizeGuide();
      renderStampStatus();
    }

    function stampPair() {
      userTouched = true;
      if (log.rows.length >= 4) return reportStamp('full');
      if (trialStamped()) return reportStamp('duplicate');
      if (guide !== 'steady') return reportStamp('needSteady');
      const jumped = motion(time, guide).phase !== 'steady';
      if (jumped || playing) seek(jumped ? glideTime : time);
      log.rows.push({ trial: log.number, values: shapes.map(shape => Number(characteristics(shape, log.number).kinetic.toFixed(2))) });
      const repeatedModes = new Set([...trials.values()]
        .filter(item => item.rows.length >= 2 && item.differs).map(item => item.comparison));
      const message = log.rows.length === 4 ? 'full'
        : repeatedModes.size === 2 ? 'twins'
        : log.rows.length > 1 ? 'repeated' : jumped ? 'jumped' : 'recorded';
      renderLog();
      reportStamp(message);
    }

    function renderPlay() {
      const label = words[playing ? 'pause' : time >= timeEnd ? 'replay' : 'play'];
      show('playText', label);
      write($('playIcon'), playing ? 'Ⅱ' : '▶');
    }

    function seek(next, fromUser = true) {
      if (fromUser) userTouched = true;
      cancelAnimationFrame(frame);
      playing = false;
      time = Math.min(timeEnd, Math.max(0, next));
      if (!trialStamped()) log.message = '';
      renderTime();
      renderPlay();
      renderStampStatus();
    }

    function tick(now) {
      const elapsed = last ? Math.min(.06, (now - last) / 1000) : 0;
      last = now;
      time = Math.min(timeEnd, time + elapsed);
      renderTime();
      if (time < timeEnd) frame = requestAnimationFrame(tick);
      else {
        playing = false;
        renderPlay();
      }
    }

    function play() {
      if (playing) return;
      if (time >= timeEnd) time = 0;
      last = 0;
      playing = true;
      renderPlay();
      frame = requestAnimationFrame(tick);
    }

    function clearSpeech() {
      speechRequest++;
      if (failedSpeechId) $(failedSpeechId).hidden = true;
      failedSpeechId = '';
    }

    function readDynamic(text, statusId) {
      clearSpeech();
      const request = speechRequest;
      const failed = () => {
        if (request !== speechRequest) return;
        failedSpeechId = statusId;
        $(statusId).hidden = false;
        show(statusId, words.silent);
      };
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return failed();
      speakLiveValue(text, { onend: ok => { if (!ok) failed(); } });
    }

    const iceEnd = Number(iceInput.max);
    let iceTime = reduced.matches ? iceEnd : 0;
    let iceFrame = 0;
    let iceStarted = false;
    let iceTouched = false;

    function renderIce() {
      for (const [lane, stop] of [['A', 2.5], ['B', 4.7]]) {
        const elapsed = Math.min(stop, iceTime);
        // Both stones begin at 2 m/s, then lose speed at a constant rate.
        const distance = 2 * elapsed - elapsed ** 2 / stop;
        $(`stone${lane}`).style.setProperty('--stone-progress', distance / 5);
        show(`stoneState${lane}`, words[iceTime >= stop ? 'ended' : 'sliding']);
        write($(`stoneDistance${lane}`), `${distance.toFixed(1)} m`);
      }
      iceInput.value = iceTime.toFixed(1);
      iceInput.setAttribute('aria-valuetext', secondsText(iceTime, 1));
      write($('iceClock'), `${iceTime.toFixed(1)} s`);
      show('icePlay', words[iceFrame ? 'pause' : iceTime >= iceEnd ? 'replay' : 'play']);
    }

    function seekIce(next) {
      cancelAnimationFrame(iceFrame);
      iceFrame = 0;
      iceTime = next;
      renderIce();
    }

    function playIce() {
      iceStarted = true;
      if (iceTime >= iceEnd) iceTime = 0;
      let start;
      const tickIce = now => {
        start ??= now - iceTime * 1000;
        iceTime = Math.min(iceEnd, (now - start) / 1000);
        iceFrame = iceTime < iceEnd ? requestAnimationFrame(tickIce) : 0;
        renderIce();
      };
      iceFrame = requestAnimationFrame(tickIce);
      renderIce();
    }

    function reword() {
      speechRequest++;
      if (failedSpeechId) show(failedSpeechId, words.silent);
      for (const select of document.querySelectorAll('.variable-controls select')) {
        for (const option of select.options) option.textContent = Lab.L(option.readLabel);
      }
      photo.alt = Lab.L(photoAlt);
      $('phet').href = Lab.lang === 'zh' ? 'https://phet.colorado.edu/zh_CN/simulations/forces-and-motion-basics' : enPhET;
      const theme = document.querySelector('.lab-theme');
      const voice = document.querySelector('.lab-voice');
      document.querySelector('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
      if (Lab.subject) document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
      for (const [button, label] of [[theme, Lab.UI.theme], [voice, words.voice]]) {
        if (!button) continue;
        button.title = Lab.L(label);
        button.setAttribute('aria-label', Lab.L(label));
      }
      const footer = document.querySelector('.lab-footer > p');
      if (footer) write(footer, Lab.L(words.textbook));
      localizeSetup();
      renderForces();
      show('phase', words[phaseKey || 'rest']);
      timeInput.setAttribute('aria-valuetext', secondsText(time, 2));
      renderPlay();
      renderStampStatus();
      write($('stampAnnouncement'), '');
      renderIce();
    }

    chooseFields();
    rebuildSetup(false);
    const resize = new ResizeObserver(() => {
      [...tracks, plot].forEach(fit);
      repaper();
      renderTime();
    });
    [...tracks, plot].forEach(surface => resize.observe(surface.canvas));
    seek(reduced.matches ? glideTime : .28, false);
    function observeReplay(target, active, start, pause) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) {
          pause();
          return;
        }
        if (!active() && !reduced.matches && !document.hidden) start();
      }, { threshold: .12 });
      observer.observe(target);
    }
    let benchStarted = false;
    observeReplay(document.querySelector('.bench-tracks'), () => userTouched || benchStarted, () => {
      benchStarted = true;
      play();
    }, () => { if (playing && !userTouched) seek(time, false); });
    observeReplay(document.querySelector('.ice-model'), () => iceTouched || iceStarted, playIce,
      () => { if (iceFrame && !iceTouched) seekIce(iceTime); });

    $('play').addEventListener('click', () => {
      userTouched = true;
      if (playing) seek(time);
      else play();
    });
    $('peak').addEventListener('click', () => seek(slideStart));
    $('glide').addEventListener('click', () => seek(glideTime));
    timeInput.addEventListener('focus', () => { if (playing) seek(time); });
    timeInput.addEventListener('input', () => seek(Number(timeInput.value)));
    function plotSeek(event) {
      const { left, right } = plotLayout();
      const x = event.clientX - plot.canvas.getBoundingClientRect().left;
      seek((x - left) / (right - left) * timeEnd);
    }
    plot.canvas.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      plot.canvas.setPointerCapture(event.pointerId);
      plotSeek(event);
    });
    plot.canvas.addEventListener('pointermove', event => {
      if (plot.canvas.hasPointerCapture(event.pointerId)) plotSeek(event);
    });
    document.querySelectorAll('[data-comparison]').forEach(btn => btn.addEventListener('click', () => {
      if (comparison === btn.dataset.comparison) return;
      comparison = btn.dataset.comparison;
      rebuildSetup(true);
    }));
    document.querySelectorAll('[data-guide]').forEach(btn => btn.addEventListener('click', () => {
      if (guide === btn.dataset.guide) return;
      guide = btn.dataset.guide;
      if (!trialStamped()) log.message = '';
      setPressed('[data-guide]', 'guide', guide);
      localizeGuide();
      paintPlot();
      seek(glideTime);
    }));
    forceInput.addEventListener('input', renderForces);
    $('stamp').addEventListener('click', stampPair);
    $('repeat').addEventListener('click', () => {
      userTouched = true;
      if (log.rows.length >= 4) return reportStamp('full');
      clearSpeech();
      log.number++;
      log.message = '';
      write($('stampAnnouncement'), '');
      paintPlot();
      renderLog();
      seek(reduced.matches ? glideTime : 0);
      if (!reduced.matches) play();
    });
    $('freshSheet').addEventListener('click', () => {
      clearSpeech();
      log.rows = [];
      log.number = 1;
      paintPlot();
      renderTime();
      renderLog();
      reportStamp('cleared');
      $('stamp').focus();
    });
    $('readLive').addEventListener('click', event => {
      const state = motion(time, guide);
      const [a, b] = shapes.map((_, i) => forces(i, time, state).pull.toFixed(2));
      const speed = state.speed.toFixed(2);
      readDynamic(Lab.lang === 'zh'
        ? `${words[state.phase].zh}。速度是每秒 ${speed} 米。A 轨道拉力 ${a} 牛，B 轨道拉力 ${b} 牛。`
        : `${words[state.phase].en}. Speed: ${speed} meters per second. Track A pull: ${a} newtons. Track B pull: ${b} newtons.`, 'gaugeSpeech');
    });
    $('readRecords').addEventListener('click', () => readDynamic(log.rows.map(({trial, values: [a, b]}) => Lab.lang === 'zh'
      ? `试验 ${trial}。A 轨道 ${a.toFixed(2)} 牛，B 轨道 ${b.toFixed(2)} 牛。`
      : `Trial ${trial}. Track A: ${a.toFixed(2)} newtons. Track B: ${b.toFixed(2)} newtons.`).join(' '), 'recordSpeech'));
    $('icePlay').addEventListener('click', () => {
      iceTouched = true;
      if (iceFrame) seekIce(iceTime);
      else playIce();
    });
    iceInput.addEventListener('focus', () => {
      if (iceFrame) {
        iceTouched = true;
        seekIce(iceTime);
      }
    });
    iceInput.addEventListener('input', () => {
      iceTouched = true;
      seekIce(Number(iceInput.value));
    });
    function pauseReplays() {
      if (playing) seek(time, false);
      if (iceFrame) seekIce(iceTime);
    }
    reduced.addEventListener('change', event => { if (event.matches) pauseReplays(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) pauseReplays(); });

    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = quizHost.querySelector('.qtext');
    const nextQuestion = quizHost.querySelector('.qnext');
    questionText.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.querySelector('.explain').id = 'frictionQuizExplanation';
    nextQuestion.setAttribute('aria-describedby', 'frictionQuizExplanation');
    quizHost.addEventListener('click', event => {
      if (event.detail === 0 && event.target.closest('.opt')) nextQuestion.focus();
      if (event.target === nextQuestion) questionText.focus();
    });
    Lab.onLang(reword);
    const lessonText = [...staticTexts, ...navTexts, ...Object.values(words), photoAlt,
      ...Object.values(surfaces).map(tile => tile.name), ...masses.map(massOption)];
    const readRows = (items, languages) => items.flatMap(item => languages.map(lang => [Lab.speechNorm(item[lang]), lang]));
    Lab.readAll(() => readRows(lessonText, [Lab.lang]));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      const quizText = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quiz.flatMap(q => {
        const answer = q.options[q.answer];
        return [q.q, ...q.options, q.explain, pair(Lab.UI.wrong.en + answer.en, Lab.UI.wrong.zh + answer.zh)];
      })];
      Lab.registerPool(readRows([...lessonText, ...quizText], ['en', 'zh']));
    }
  });
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
