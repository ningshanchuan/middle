(() => {
  const bilingual = (en, zh) => ({ en, zh });
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const roundTenth = value => Math.round(value * 10) / 10;
  const languages = ['en', 'zh'];
  const copy = {
    pauseWall: bilingual('Pause reshaping', '暂停变形'),
    replayWall: bilingual('Replay reshaping', '重播变形'),
    stepWall: bilingual('Next arrangement', '换一种排法'),
    setBoth: bilingual('Drag the division tile onto either side. Both sides change together.', '把除法砖拖到任意一边，等式两边会一起改变。'),
    reduce: bilingual('Both sides were divided by the same quantity. The equals sign still holds.', '两边同除以一个量，等式仍然成立。'),
    widthReady: bilingual('Width stands alone. Try finding height or changing the tile count.', '宽已经单独写在一边了。试试求高，或换一批方砖。'),
    heightReady: bilingual('Height stands alone. Try finding width or changing the tile count.', '高已经单独写在一边了。试试求宽，或换一批方砖。'),
    areaReady: bilingual('A already stands alone. Multiply the two side lengths to find it.', 'A 已经单独写在一边。把宽和高相乘，就得到面积。'),
    readyModel: bilingual('The diagram tracks the same wall as above.', '这张图显示的是上方同一面墙的排法。'),
    areaModel: bilingual('Count every tile to find the area. Each covers one square meter.', '数出全部方砖就能求面积，每块占 1 平方米。'),
    widthModel: bilingual('The outlined row is one tile high. Count across it to read the width in meters.', '描边标出的一行只有一块砖高。横着数砖块，就能读出宽是多少米。'),
    heightModel: bilingual('The outlined column is one tile wide. Count up it to read the height in meters.', '描边标出的一列只有一块砖宽。竖着数砖块，就能读出高是多少米。'),
    playBelt: bilingual('Run belt', '启动传送带'),
    runClock: bilingual('Run clock', '启动计时'),
    pauseBelt: bilingual('Pause belt', '暂停传送带'),
    restartBelt: bilingual('Run again', '再运一次'),
    stoppedBelt: bilingual('At zero speed, the parcel stays at the start as time passes.', '带速为零，时间继续走，包裹仍留在起点。'),
    movingBelt: bilingual('The parcel covers the same distance in every second of this run.', '同一次运行中，包裹每秒前进的路程相同。'),
    reachedBelt: bilingual('The parcel has reached the gate.', '包裹到达终点。'),
    plotTime: bilingual('Time (s)', '时间（秒）'),
    plotDist: bilingual('Distance (m)', '路程（米）'),
    plotGate: bilingual('Gate · 12 m', '终点 · 12 米'),
    original: bilingual('A equals w times h.', 'A 等于 w 乘 h。'),
    divideH: bilingual('Divide by h.', '除以 h。'),
    divideW: bilingual('Divide by w.', '除以 w。'),
    wallWidth: bilingual('Width w in meters.', '宽度 w，单位是米。'),
    wallHeight: bilingual('Height h in meters.', '高度 h，单位是米。'),
    fullScreen: bilingual('Full screen', '全屏'),
    exitFullScreen: bilingual('Exit full screen', '退出全屏'),
    voiceSettings: bilingual('Read-aloud settings', '朗读设置'),
    photoAlt: bilingual('Suitcases on a baggage carousel at Zurich Airport.', '苏黎世机场的行李转盘上有几个行李箱。')
  };

  const quiz = [
    question('Which formula gives area A directly from width w and height h?',
      '哪个公式可以直接用宽 w 和高 h 求出面积 A？', [
        bilingual('A = w × h', 'A = w × h'), bilingual('w = A ÷ h', 'w = A ÷ h'),
        bilingual('h = A ÷ w', 'h = A ÷ w'), bilingual('A ÷ w = h', 'A ÷ w = h')
      ], 'A is alone on the left. Use the two side lengths to calculate it.', 'A 单独在等号左边。把宽和高相乘，就能求出 A。'),
    question('You want w in A = w × h, and h is positive. Which step isolates w?',
      '已知 A = w × h，且 h 大于零。哪一步能让 w 单独留在等号一边？', [
        bilingual('Divide both sides by h', '两边同除以 h'), bilingual('Divide only the right side by h', '只在右边除以 h'),
        bilingual('Multiply both sides by h', '两边同乘 h'), bilingual('Subtract h from both sides', '两边同减 h')
      ], 'Dividing the product by h leaves w. Dividing A by the same h keeps the equation balanced.',
      '右边的乘积除以 h 后只剩 w。左边的 A 也除以 h，等式仍然成立。'),
    question('A designer keeps the same height h for several walls. What can h represent in w = A ÷ h?',
      '设计师把几面墙的高度设成一样。在 w = A ÷ h 中，h 可以表示什么？', [
        bilingual('A fixed height whose value can stay as a letter', '一个固定的高度，数值可以暂时用字母表示'),
        bilingual('The width that we are trying to calculate', '要计算的宽度'),
        bilingual('The total area of each wall', '每面墙的总面积'),
        bilingual('A number that must change for each wall', '一个每面墙都必须改变的数')
      ], 'The value of h is fixed for this set of walls. The formula works even before we fill in that number.',
      '这几面墙的 h 是同一个值。先保留字母，也能写出求宽的公式。'),
    question('A wall covers 36 m² and is 4 m high. What is its width?',
      '一面墙的面积是 36 平方米，高是 4 米。它的宽是多少？', [
        bilingual('9 meters', '9 米'), bilingual('9 square meters', '9 平方米'),
        bilingual('32 meters', '32 米'), bilingual('144 meters', '144 米')
      ], 'Divide 36 m² by 4 m to get 9 m. Check that 9 m × 4 m = 36 m².',
      '36 平方米除以 4 米，得到 9 米。代回原式检验：9 米 × 4 米 = 36 平方米。'),
    question('A parcel covers 12 meters in 4 seconds at steady speed. What is its speed?',
      '包裹匀速前进，4 秒走了 12 米。它的速度是多少？', [
        bilingual('3 meters per second', '3 米/秒'), bilingual('3 seconds per meter', '3 秒/米'),
        bilingual('8 meters per second', '8 米/秒'), bilingual('48 meters per second', '48 米/秒')
      ], 'Isolate v by dividing both sides of d = v × t by t. Then 12 m ÷ 4 s = 3 m/s.',
      '在 d = v × t 两边同除以 t，就能解出 v。代入 12 米和 4 秒，得到 3 米/秒。'),
    question('The gate is 12 meters away and the belt speed is zero. What happens?',
      '终点在 12 米外，带速为零。包裹会怎样？', [
        bilingual('It stays at the start', '它留在起点'), bilingual('It arrives in zero seconds', '它在零秒内到达'),
        bilingual('It arrives in 12 seconds', '它在 12 秒后到达'), bilingual('It reaches the gate for every time value', '无论经过多久，它都在终点')
      ], 'Multiplying zero speed by any elapsed time gives zero distance. Division by zero is undefined.',
      '零速度乘任何经过的时间，路程都是零。除数不能为零。'),
    question('A rectangle keeps its area of 24 m². Its width grows from 3 m to 6 m. What happens to its height?',
      '一个矩形的面积保持 24 平方米。宽从 3 米变为 6 米，高怎样变化？', [
        bilingual('It drops from 8 m to 4 m', '从 8 米变为 4 米'), bilingual('It grows from 8 m to 16 m', '从 8 米变为 16 米'),
        bilingual('It stays at 8 m', '仍是 8 米'), bilingual('It drops from 8 m to 5 m', '从 8 米变为 5 米')
      ], 'Use h = A ÷ w for both rectangles. Double the width at fixed area and the height halves.',
      '分别用 h = A ÷ w 求高。面积一定时，宽变成 2 倍，高就变成原来的一半。'),
    question('Two parcels start at the beginning of their belts. The second belt moves faster. How does the second parcel’s distance–time graph compare with the first’s?',
      '两条传送带上的包裹都从起点出发。第二条带速更大，它的路程—时间图线有什么不同？', [
        bilingual('It starts at the origin and is steeper', '也经过原点，但更陡'),
        bilingual('It starts above the origin with the same steepness', '从原点上方开始，陡缓相同'),
        bilingual('It starts at the origin and is flatter', '也经过原点，但更平缓'),
        bilingual('It bends into a curve at a steady speed', '在速度不变时弯成曲线')
      ], 'At a steady speed, distance is proportional to time. More meters per second makes the line steeper.',
      '速度一定时，路程和时间成正比例。每秒走过的米数越多，直线越陡。')
  ];

  function question(en, zh, options, enExplain, zhExplain) {
    return { q: bilingual(en, zh), options, answer: 0, explain: bilingual(enExplain, zhExplain) };
  }

  Lab.ready(() => {
    const motion = reducedMotion;
    const cached = new WeakMap();
    function write(selector, value) {
      const node = $(selector);
      const string = typeof value === 'object' ? L(value) : String(value);
      if (cached.get(node) === string) return;
      cached.set(node, string);
      node.textContent = string;
    }

    const shapes = { 24: [3, 4, 6, 8], 36: [4, 6, 9] };
    const wall = { area: 24, index: 2, demo: false, timer: 0, touched: false };
    const wallStage = $('#wall-stage');
    const wallRange = $('#wall-range');
    const wallGrip = $('#wall-grip');
    const wallArt = $('#wall-art');
    const miniLayout = document.createElement('div');
    miniLayout.className = 'mini-layout';
    $('#mini-wall').append(miniLayout);
    const tiles = Array.from({ length: 36 }, (_, i) => {
      const tile = document.createElement('i');
      tile.className = 'glow-tile';
      tile.style.setProperty('--hue', 156 + (i * 17 % 40));
      if (i === 11) tile.classList.add('tracer');
      wallArt.append(tile);
      const mini = document.createElement('i');
      miniLayout.append(mini);
      return { tile, mini };
    });
    const bench = { target: 'w', step: 0, touched: false, timer: 0 };
    const pans = $$('.equation-pan');
    const opTile = $('#operation-tile');
    const divideButton = $('#divide');
    const simplifyButton = $('#simplify');
    const resetButton = $('#undo-equation');
    const divisor = () => bench.target === 'w' ? 'h' : 'w';
    const wallWidth = () => shapes[wall.area][wall.index];
    const wallHeight = () => wall.area / wallWidth();
    const unitText = (en, zh) => Lab.lang === 'zh' ? zh : en;

    function sizeWall() {
      const { clientWidth: width, clientHeight: height } = wallStage;
      const maxSide = Math.max(...shapes[wall.area]);
      const step = Math.min(44, (width - 116) / maxSide, (height - 137) / maxSide);
      return { width, height, step, center: width / 2 - 4 };
    }

    function drawWall() {
      const { height, step, center } = sizeWall();
      const w = wallWidth(), h = wallHeight();
      const x = center - w * step / 2;
      const y = (height + 46 - h * step) / 2;
      const grouped = bench.step > 0;
      wallArt.style.setProperty('--tile-size', `${step - 3}px`);
      wallArt.classList.toggle('grouped', grouped);
      miniLayout.style.setProperty('--cols', w);
      tiles.forEach(({ tile, mini }, i) => {
        const row = Math.floor(i / w), col = i % w;
        const picked = grouped && (bench.target === 'w' ? row === 0 : col === 0);
        tile.hidden = mini.hidden = i >= wall.area;
        tile.style.transform = `translate3d(${x + col * step}px, ${y + row * step}px, 0)`;
        tile.classList.toggle('picked', picked);
        mini.classList.toggle('picked', picked);
      });
      const position = (el, left, top, styles) => Object.assign(el.style, { left: left + 'px', top: top + 'px', ...styles });
      position($('#wall-width-ruler'), x, y + h * step + 13, { width: (w * step - 3) + 'px' });
      position($('#wall-height-ruler'), x - 13, y, { height: (h * step - 3) + 'px' });
      position(wallGrip, x + w * step + 5, y + h * step / 2 - 22);
      write('#wall-area', wall.area);
      write('#wall-width', w);
      write('#wall-height', h);
      write('#wall-slider-value', w);
      wallRange.max = shapes[wall.area].length - 1;
      wallRange.value = wall.index;
      wallRange.setAttribute('aria-valuetext', w + unitText(' meters', ' 米'));
      $$('.sample-button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.area === wall.area));
      const area = unitText(`${wall.area} m²`, `${wall.area} 平方米`);
      const width = unitText(`${w} m`, `${w} 米`);
      const tall = unitText(`${h} m`, `${h} 米`);
      let values = `${width} × ${tall} = ${area}`;
      if (bench.step === 2) {
        values = bench.target === 'w' ? `w = ${area} ÷ ${tall} = ${width}` : `h = ${area} ÷ ${width} = ${tall}`;
      }
      write('#model-measurements', values);
    }

    function announceWallPlay() {
      write('#wall-play-text', wall.demo ? copy.pauseWall : motion.matches ? copy.stepWall : copy.replayWall);
      write('#wall-play-icon', wall.demo ? 'Ⅱ' : '↻');
    }

    function stopWall() {
      clearTimeout(wall.timer);
      wall.demo = false;
      announceWallPlay();
    }

    function startWall() {
      wall.demo = true;
      announceWallPlay();
      const sequence = [0, shapes[wall.area].length - 1, shapes[wall.area].indexOf(6)];
      let index = 0;
      const advance = () => {
        wall.index = sequence[index++];
        drawWall();
        if (index < sequence.length) wall.timer = setTimeout(advance, 1500);
        else stopWall();
      };
      wall.timer = setTimeout(advance, 240);
    }

    function touchWall() {
      wall.touched = true;
      stopWall();
    }

    function formulaSpeech(target, step) {
      if (step === 0) return copy.original;
      const by = target === 'w' ? 'h' : 'w';
      if (step === 2) return bilingual(`${target} equals A divided by ${by}.`, `${target} 等于 A 除以 ${by}。`);
      return bilingual(`A divided by ${by} equals the product of w and h divided by ${by}.`, `A 除以 ${by}，等于 w 与 h 的积除以 ${by}。`);
    }

    function expression(id, numerator, denominator = '') {
      const node = $(id);
      if (denominator) {
        const fraction = document.createElement('span');
        fraction.className = 'fraction';
        for (const text of [numerator, denominator]) {
          const line = document.createElement('span');
          line.textContent = text;
          fraction.append(line);
        }
        node.replaceChildren(fraction);
      } else node.textContent = numerator;
    }

    function renderBench() {
      const { target, step } = bench;
      const areaTarget = target === 'A';
      const by = divisor();
      const divided = step === 1;
      const simplified = step === 2;
      $$('.target').forEach(b => b.setAttribute('aria-pressed', b.dataset.target === target));
      expression('#left-expression', simplified ? target : 'A', divided ? by : '');
      expression('#right-expression', simplified ? 'A' : 'w × h', step ? by : '');
      $('#equation-row').setAttribute('aria-label', L(formulaSpeech(target, step)));
      opTile.hidden = divideButton.hidden = areaTarget || step !== 0;
      simplifyButton.hidden = !divided;
      resetButton.hidden = !step;
      pans.forEach(pan => pan.classList.toggle('placed', divided));
      write('#operation-symbol', `÷ ${by}`);
      const result = target === 'w' ? copy.widthReady : copy.heightReady;
      const grouping = target === 'w' ? copy.widthModel : copy.heightModel;
      write('#equation-hint', areaTarget ? copy.areaReady : simplified ? result : divided ? copy.reduce : copy.setBoth);
      write('#mini-caption', areaTarget ? copy.areaModel : step ? grouping : copy.readyModel);
      drawWall();
    }

    function showStep(step) {
      bench.step = step;
      renderBench();
    }

    function touchBench() {
      bench.touched = true;
      clearTimeout(bench.timer);
    }

    function demoBench() {
      bench.timer = setTimeout(() => {
        showStep(1);
        bench.timer = setTimeout(() => showStep(2), 2200);
      }, 450);
    }

    function pointerDrag(element, start, move, end = () => {}) {
      let active = null;
      element.addEventListener('pointerdown', event => {
        if (active !== null || event.button !== 0) return;
        active = event.pointerId;
        element.setPointerCapture(active);
        start(event);
      });
      element.addEventListener('pointermove', event => {
        if (event.pointerId === active) move(event);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        element.addEventListener(type, event => {
          if (event.pointerId !== active) return;
          active = null;
          end(event, type === 'pointerup');
        });
      }
    }

    let widthStart;
    pointerDrag(wallGrip, event => {
      touchWall();
      widthStart = { x: event.clientX, w: wallWidth() };
      wallStage.classList.add('dragging');
    }, event => {
      const widths = shapes[wall.area];
      const width = widthStart.w + 2 * (event.clientX - widthStart.x) / sizeWall().step;
      wall.index = widths.reduce((best, w, i) => Math.abs(w - width) < Math.abs(widths[best] - width) ? i : best, 0);
      drawWall();
    }, () => wallStage.classList.remove('dragging'));

    let ghost;
    const equationRow = $('#equation-row');
    const overEquation = event => equationRow.contains(document.elementFromPoint(event.clientX, event.clientY));
    function placeGhost(event) {
      const x = clamp(event.clientX + 12, 0, window.innerWidth - ghost.offsetWidth);
      const y = Math.max(0, event.clientY - 44);
      ghost.style.transform = `translate(${x}px, ${y}px)`;
      equationRow.classList.toggle('drag-over', overEquation(event));
    }
    pointerDrag(opTile, event => {
      touchBench();
      ghost = opTile.cloneNode(true);
      ghost.removeAttribute('id');
      ghost.querySelector('[id]').removeAttribute('id');
      ghost.classList.add('floating');
      document.body.append(ghost);
      placeGhost(event);
    }, placeGhost, (event, dropped) => {
      const apply = dropped && overEquation(event);
      ghost.remove();
      equationRow.classList.remove('drag-over');
      if (apply) showStep(1);
    });

    const belt = { speed: 2, time: 0, playing: false, frame: 0, last: null, touched: false, seen: false };
    const trackLength = 12;
    const timeLimit = () => belt.speed ? trackLength / belt.speed : 12;
    const reached = () => belt.speed > 0 && belt.time >= timeLimit();
    const timeRange = $('#belt-time');
    const speedRange = $('#speed-range');
    const parcel = $('#parcel');
    const carrier = $('#parcel-carrier');
    const beltLine = $('#belt-line');
    const arrival = $('#belt-arrival');
    const arrivalUnit = $('#arrival-unit');
    const noArrival = $('#no-arrival');
    const tread = $('#belt-tread');
    const progress = $('#belt-progress');
    const gate = $('#arrival-gate');
    const plot = $('#belt-plot');
    const ctx = plot.getContext('2d');
    let plotBox = { width: 0, height: 0, ratio: 1 };
    let plotTheme;

    function readPlotTheme() {
      const theme = document.documentElement.dataset.theme;
      const dark = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
      plotTheme = dark
        ? { ink: '#eaf0fb', grid: '#405261', path: '#8af0d1' }
        : { ink: '#14213d', grid: '#cbdad9', path: '#08604f' };
    }

    function sizePlot() {
      const { width, height } = plot.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio, 2);
      plotBox = { width, height, ratio };
      plot.width = Math.round(width * ratio);
      plot.height = Math.round(height * ratio);
      drawPlot();
    }

    function drawPlot() {
      if (!ctx || !plotBox.width) return;
      const { width, height, ratio } = plotBox;
      const xMin = 36, xMax = width - 17, yMin = 28, yMax = height - 42;
      const x = t => xMin + t * (xMax - xMin) / 12;
      const y = d => yMax - d * (yMax - yMin) / 12;
      const line = (x1, y1, x2, y2) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = plotTheme.ink;
      ctx.strokeStyle = plotTheme.grid;
      ctx.lineWidth = 1;
      ctx.font = '600 14px Nunito, "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'right';
      for (const value of [0, 3, 6, 9, 12]) {
        ctx.fillText(value, xMin - 8, y(value) + 4);
        if (value !== 12) line(xMin, y(value), xMax, y(value));
      }
      ctx.textAlign = 'center';
      for (const value of [0, 3, 6, 9, 12]) {
        ctx.fillText(value, x(value), yMax + 19);
        line(x(value), yMin, x(value), yMax);
      }
      ctx.textAlign = 'left';
      ctx.fillText(L(copy.plotDist), 2, 15);
      ctx.textAlign = 'right';
      ctx.fillText(L(copy.plotGate), xMax, 15);
      ctx.fillText(L(copy.plotTime), xMax, height - 4);
      ctx.strokeStyle = plotTheme.ink;
      ctx.setLineDash([4, 4]);
      line(xMin, y(12), xMax, y(12));
      ctx.setLineDash([]);
      ctx.strokeStyle = plotTheme.path;
      ctx.lineWidth = 3;
      line(x(0), y(0), x(timeLimit()), y(belt.speed ? trackLength : 0));
      ctx.fillStyle = plotTheme.path;
      ctx.beginPath();
      ctx.arc(x(belt.time), y(belt.speed * belt.time), 5, 0, 2 * Math.PI);
      ctx.fill();
    }

    function renderBelt() {
      const distance = belt.time * belt.speed;
      const fraction = distance / trackLength;
      const elapsed = belt.time.toFixed(1);
      const shownDistance = distance.toFixed(1);
      const arrived = reached();
      carrier.style.transform = `translateX(${fraction * 100}%)`;
      progress.style.transform = `scaleX(${fraction})`;
      tread.style.backgroundPositionX = `${distance * 38}px`;
      gate.classList.toggle('reached', arrived);
      write('#belt-speed', belt.speed);
      write('#belt-elapsed', elapsed);
      write('#belt-distance', shownDistance);
      write('#belt-arrival', timeLimit());
      arrival.hidden = arrivalUnit.hidden = belt.speed === 0;
      noArrival.hidden = belt.speed > 0;
      if (+timeRange.max !== timeLimit()) timeRange.max = timeLimit();
      if (+timeRange.value !== roundTenth(belt.time)) timeRange.value = roundTenth(belt.time);
      if (+speedRange.value !== belt.speed) speedRange.value = belt.speed;
      const describeRange = (input, value) => {
        if (input.getAttribute('aria-valuetext') !== value) input.setAttribute('aria-valuetext', value);
      };
      describeRange(timeRange, elapsed + unitText(' seconds', ' 秒'));
      describeRange(speedRange, belt.speed + unitText(' meters per second', ' 米/秒'));
      write('#belt-play-text', belt.playing ? copy.pauseBelt : arrived ? copy.restartBelt : belt.speed ? copy.playBelt : copy.runClock);
      write('#belt-play-icon', belt.playing ? 'Ⅱ' : '▶');
      write('#belt-note', belt.speed === 0 ? copy.stoppedBelt : arrived ? copy.reachedBelt : copy.movingBelt);
      write('#plot-readout', unitText(`${elapsed} seconds, ${shownDistance} meters.`, `${elapsed} 秒，${shownDistance} 米。`));
      drawPlot();
    }

    function pauseBelt() {
      cancelAnimationFrame(belt.frame);
      belt.playing = false;
      belt.last = null;
    }

    function tick(now) {
      if (!belt.playing) return;
      if (belt.last !== null) belt.time = Math.min(timeLimit(), belt.time + Math.min(now - belt.last, 50) / 1000);
      belt.last = now;
      if (belt.time >= timeLimit()) pauseBelt();
      else belt.frame = requestAnimationFrame(tick);
      renderBelt();
    }

    function runBelt() {
      if (belt.playing) return;
      if (belt.time >= timeLimit()) belt.time = 0;
      belt.playing = true;
      belt.frame = requestAnimationFrame(tick);
      renderBelt();
    }

    function setBeltTime(time) {
      belt.touched = true;
      pauseBelt();
      belt.time = clamp(time, 0, timeLimit());
      renderBelt();
    }

    function setSpeed(speed) {
      belt.touched = true;
      pauseBelt();
      belt.speed = speed;
      belt.time = Math.min(belt.time, timeLimit());
      renderBelt();
    }

    function speakLive(text, note) {
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
        note.hidden = false;
        return;
      }
      note.hidden = true;
      Lab.stopSpeech();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = unitText('en-US', 'zh-CN');
      utterance.rate = Lab.speakRate();
      const voice = Lab.voiceFor(Lab.lang);
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
      utterance.onerror = event => {
        if (event.error !== 'canceled' && event.error !== 'interrupted') note.hidden = false;
      };
      const nativeSpeak = window.SpeechSynthesis?.prototype.speak;
      if (nativeSpeak) nativeSpeak.call(speechSynthesis, utterance);
      else speechSynthesis.speak(utterance);
    }

    let parcelOffset = 0;
    function scrubBelt(event) {
      if (!belt.speed) return;
      const track = beltLine.getBoundingClientRect();
      setBeltTime(roundTenth((event.clientX - parcelOffset - track.left) / track.width * timeLimit()));
    }
    pointerDrag(beltLine, event => {
      const grabbedParcel = parcel.contains(event.target);
      parcelOffset = grabbedParcel ? event.clientX - (parcel.getBoundingClientRect().left + parcel.offsetWidth / 2) : 0;
      if (grabbedParcel) setBeltTime(belt.time);
      else scrubBelt(event);
    }, scrubBelt);

    wallRange.addEventListener('input', () => {
      touchWall();
      wall.index = +wallRange.value;
      drawWall();
    });
    $('#wall-play').addEventListener('click', () => {
      wall.touched = true;
      if (motion.matches) {
        wall.index = (wall.index + 1) % shapes[wall.area].length;
        drawWall();
      } else if (wall.demo) stopWall();
      else startWall();
    });
    $('#equation-bench').addEventListener('focusin', touchBench);
    $$('.target').forEach(button => button.addEventListener('click', () => {
      touchBench();
      touchWall();
      bench.target = button.dataset.target;
      showStep(0);
    }));
    $$('.sample-button').forEach(button => button.addEventListener('click', () => {
      const area = +button.dataset.area;
      if (area === wall.area) return;
      touchWall();
      wall.area = area;
      wall.index = shapes[area].indexOf(area === 36 ? 9 : 6);
      drawWall();
    }));
    divideButton.addEventListener('click', () => {
      showStep(1);
      simplifyButton.focus();
    });
    simplifyButton.addEventListener('click', () => {
      showStep(2);
      resetButton.focus();
    });
    resetButton.addEventListener('click', () => {
      showStep(0);
      divideButton.focus();
    });
    $('#listen-equation').addEventListener('click', () => Lab.speak(L(formulaSpeech(bench.target, bench.step))));
    $('#listen-wall').addEventListener('click', () => speakLive(unitText(
      `Area: ${wall.area} square meters. Width: ${wallWidth()} meters. Height: ${wallHeight()} meters.`,
      `面积 ${wall.area} 平方米。宽 ${wallWidth()} 米。高 ${wallHeight()} 米。`
    ), $('#wall-voice-note')));
    speedRange.addEventListener('input', () => setSpeed(+speedRange.value));
    timeRange.addEventListener('input', () => setBeltTime(+timeRange.value));
    $('#belt-reset').addEventListener('click', () => setBeltTime(0));
    $('#belt-play').addEventListener('click', () => {
      belt.touched = true;
      if (belt.playing) {
        pauseBelt();
        renderBelt();
      } else runBelt();
    });
    $('#stop-belt').addEventListener('click', () => {
      setSpeed(0);
      setBeltTime(0);
      speedRange.focus({ preventScroll: true });
      $('.belt-exhibit').scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    });
    $('#listen-belt').addEventListener('click', () => speakLive(unitText(
      `Belt speed: ${belt.speed} meters per second. After ${belt.time.toFixed(1)} seconds, the parcel has traveled ${(belt.speed * belt.time).toFixed(1)} meters.`,
      `带速 ${belt.speed} 米每秒。经过 ${belt.time.toFixed(1)} 秒，包裹前进了 ${(belt.speed * belt.time).toFixed(1)} 米。`
    ), $('#belt-voice-note')));

    readPlotTheme();
    const boxObserver = new ResizeObserver(entries => entries.forEach(({ target }) => {
      if (target === plot) sizePlot();
      else drawWall();
    }));
    boxObserver.observe(plot);
    boxObserver.observe(wallStage);
    function updateTheme() {
      readPlotTheme();
      drawPlot();
    }
    window.addEventListener('labtheme', updateTheme);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateTheme);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        stopWall();
        touchBench();
        pauseBelt();
        renderBelt();
      } else announceWallPlay();
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      stopWall();
      touchBench();
      pauseBelt();
      renderBelt();
    });
    const showpieces = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (target === wallStage) {
          if (isIntersecting && !motion.matches && !wall.touched) {
            wall.touched = true;
            startWall();
          } else if (!isIntersecting && wall.demo) stopWall();
          continue;
        }
        if (target === equationRow) {
          if (isIntersecting && !motion.matches && !bench.touched) {
            bench.touched = true;
            demoBench();
          } else if (!isIntersecting) clearTimeout(bench.timer);
          continue;
        }
        if (isIntersecting && !belt.seen) {
          belt.seen = true;
          if (!motion.matches && !belt.touched) runBelt();
        } else if (!isIntersecting && belt.playing) {
          pauseBelt();
          renderBelt();
        }
      }
    }, { threshold: .25 });
    showpieces.observe(wallStage);
    showpieces.observe(equationRow);
    showpieces.observe($('.belt-stage'));

    // The catalog's upcoming entries are omitted from the runtime's breadcrumb lookup.
    const title = Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
    if (!Lab.topic && title) $('.lab-nav .crumb')?.append(document.createElement('span'));
    const previewCrumb = !Lab.topic && title ? $('.lab-nav .crumb > span:last-child') : null;
    if (previewCrumb) previewCrumb.className = 't';
    Lab.onLang(() => {
      if (previewCrumb) previewCrumb.textContent = '/ ' + L(title);
      if (title) document.title = `${L(title)} · ${L(Lab.UI.home)}`;
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      const voice = $('.lab-voice');
      voice.title = L(copy.voiceSettings);
      voice.setAttribute('aria-label', voice.title);
      $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
      $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      $('.photo-card img').alt = L(copy.photoAlt);
      $('#desmos-link').href = 'https://www.desmos.com/calculator' + unitText('', '?lang=zh-CN');
      $('#phet-link').href = 'https://phet.colorado.edu/' + unitText('en', 'zh_CN') + '/simulations/equality-explorer-basics';
      announceWallPlay();
      renderBench();
      renderBelt();
    });

    const quizElement = $('#quiz');
    Lab.quiz(quizElement, quiz, { count: quiz.length });
    const quizPrompt = $('.qtext', quizElement);
    const quizNext = $('.qnext', quizElement);
    quizPrompt.tabIndex = -1;
    $('.feedback', quizElement).setAttribute('role', 'status');
    quizElement.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) quizPrompt.focus();
    });
    const formulaClips = ['w', 'h'].flatMap(target => [formulaSpeech(target, 1), formulaSpeech(target, 2)]);
    const pairs = values => values.flatMap(value => languages.map(lang => [value[lang], lang]));
    Lab.readAll(() => {
      const staticLabels = $$('main [data-zh], main [data-zh-html], .formula-hero [data-zh], .formula-hero [data-zh-html]').flatMap(node => {
        if (node.closest('[data-noread]')) return [];
        const label = node.dataset[Lab.lang] ?? node.dataset[Lab.lang + 'Html'];
        const buffer = document.createElement('div');
        buffer.innerHTML = label;
        const units = Lab.readUnits?.(node);
        return [...(units?.parts ?? []), buffer.textContent];
      });
      const navLabels = $$('[data-nav]').map(node => Lab.lang === 'zh' ? node.dataset.navZh : node.dataset.nav);
      const feedback = quiz.map(q => Lab.L(Lab.UI.wrong) + L(q.options[q.answer]));
      const support = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L);
      const counter = (template, token, value) => L(template).replace(token, value).replace('{t}', quiz.length);
      for (let i = 0; i <= quiz.length; i++) {
        support.push(counter(Lab.UI.done, '{s}', i));
        if (i) support.push(counter(Lab.UI.q, '{n}', i));
      }
      const clips = [...staticLabels, ...navLabels, ...feedback, ...support, ...Object.values(copy).map(L), ...formulaClips.map(L)];
      return [...new Set(clips.map(Lab.speechNorm).filter(Boolean))].map(value => [value, Lab.lang]);
    });
    if (Lab.collectAll) {
      Lab.registerPool(pairs(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));
    }
  });
})();
