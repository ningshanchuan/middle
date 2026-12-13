(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const B = (en, zh) => ({ en, zh });
  const M = window.RobotModels;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const text = {
    ready: B('The rover is at the start line.', '小车停在起跑线上。'),
    running: B('The rover is following its steering rule.', '小车正在按照设定的规则行驶。'),
    live: B('Live tuning. Run a measured lap to record this setting.', '正在实时调试。试跑一圈就能记录这组设置。'),
    pause: B('Pause', '暂停'),
    resume: B('Resume', '继续'),
    paused: B('Paused. The rover holds its place.', '已暂停。小车停在原处。'),
    earned: B('Smooth lap! The rover stayed close with five reversals or fewer.', '平稳一圈！小车贴着线，来回换向不超过五次。'),
    trialLap: B('Lap complete. Compare the two measures in the run log.', '跑完一圈。去试跑记录里比较两项数据。'),
    trialLost: B('The rover lost the tape. Switch steering rules or try a gentler curve.', '小车丢了黑线。试试换条转向规则，或把弯道画缓些。'),
    trialLimit: B('The run ended before a full lap. Try a wider loop.', '这次没有跑完一圈。试试画个更宽的环。'),
    openRule: B('Straight ahead', '只走直线'),
    hardRule: B('Hard turns', '固定幅度转向'),
    proportionalRule: B('Proportional', '比例转向'),
    brakeRule: B('Proportional + derivative', '比例加微分'),
    finished: B('Full lap', '跑完一圈'),
    lost: B('Lost the line', '丢失黑线'),
    timed: B('Incomplete lap', '未完成一圈'),
    avg: B('average gap', '平均偏离'),
    switches: B('steering reversals', '次来回换向'),
    gainLog: B('Gain', '增益'),
    brakeLog: B('Damping', '微分'),
    emptyTrials: B('Completed runs will appear here.', '这里会显示已结束的试跑。'),
    drawShort: B('Give the rover more room. Draw a wider loop with at least five points.', '给小车留点空间。画个更宽的环，至少经过五个点。'),
    drawBounds: B('That loop reaches the edge. Try a shorter sketch away from the edges.', '赛道伸到边上了。试试画短一点，离画布边缘远一点。'),
    drawSaved: B('Track ready. Run a measured lap on your loop.', '赛道画好了。让小车在你画的赛道上试跑一圈。'),
    originalReady: B('Original circuit restored. Start a fresh comparison.', '已恢复原赛道。可以开始新的对比。'),
    sketchName: B('Track mat. Use arrow keys to draw, or drag and tap.', '赛道画布。用方向键画线，也可以拖画或点选。'),
    drawActive: B('Sketch a loop on the mat. Make the curves wide.', '在画布上画个环。弯道画宽一些。'),
    emptyBlock: B('Empty', '空位'),
    blockSense: B('Read distance', '读取距离'),
    blockThink: B('Check the distance', '判断距离'),
    blockAct: B('Drive the wheels', '驱动车轮'),
    program: B('Robot program', '机器人程序'),
    blockReady: B('The sensor is ready.', '传感器已就绪。'),
    blockEdit: B('Add blocks in the order you want them to run.', '按照你想要的运行顺序放入积木。'),
    blockNeedsSense: B('The controller needs a distance reading first.', '控制器要先拿到距离读数。'),
    blockNeedsThink: B('The wheels need a command from the controller.', '车轮要先收到控制器的指令。'),
    blockRead: B('Sense · The sensor measures the gap.', '感知 · 传感器测量距离。'),
    blockDecide: B('Think · The chair is inside the limit. Turn.', '判断 · 椅子在转弯界限内，准备转弯。'),
    blockStraight: B('Think · The chair is still beyond the limit. Go straight.', '判断 · 椅子还在转弯界限外，继续直行。'),
    blockMove: B('Act · The motors turn the wheels away.', '行动 · 电机带动车轮避让。'),
    blockMoveStraight: B('Act · The vacuum moves one step toward the chair.', '行动 · 小车向椅子靠近一步。'),
    blockSuccess: B('The vacuum clears the chair. The next reading starts a new loop.', '扫地机器人绕过椅子。下一次测量开启新的一轮。'),
    balanceReady: B('The cart is ready.', '小车已就绪。'),
    balanceOn: B('Feedback on', '反馈已开启'),
    balanceOff: B('Feedback off', '反馈已关闭'),
    feedbackLabel: B('Balance feedback', '平衡反馈'),
    balanceCatch: B('The cart moves under the pole tip.', '小车移到杆顶下方。'),
    balanceStill: B('The cart stays still as the pole leans.', '杆倾斜时，小车停在原处。'),
    balanceCaught: B('The cart kept the pole upright.', '小车稳住了杆。'),
    balanceFell: B('The pole fell. Try the same lean with feedback on.', '杆倒了。开启反馈，用同样的角度再试一次。'),
    balanceLimit: B('The cart ran out of room. Try a smaller lean.', '小车没有足够的空间。把倾斜角度调小点试试。'),
    balanceUpright: B('With no starting lean, the pole stays upright.', '杆一开始就竖直，因此没有倒下。'),
    heatReady: B('Both rooms start at 20 °C.', '两间房都从 20 °C 开始。'),
    heatBegin: B('The windows will open at minute four.', '第 4 分钟，两扇窗一起打开。'),
    heatCompare: B('The heaters respond to the same room conditions.', '两台暖气面对相同的房间条件。'),
    heatDraft: B('Windows open. Watch when each heater switches on.', '窗户打开了。留意两台暖气各在什么时候开启。'),
    heatClosed: B('Windows closed. Less heat escapes.', '窗户关上了。热量散失得慢一些。'),
    heatDone: B('The graph shows both rooms after 16 minutes.', '曲线显示两间房在 16 分钟里的温度变化。'),
    heatOn: B('Heater on', '暖气开启'),
    heatOff: B('Heater off', '暖气关闭'),
    heatIdle: B('Ready', '准备就绪'),
    openWindows: B('Open windows', '打开窗户'),
    closeWindows: B('Close windows', '关上窗户'),
    perseveranceAlt: B('Perseverance with its camera mast and six wheels', '毅力号的相机桅杆和六个车轮'),
    zhurongAlt: B('Zhurong rover model with broad solar panels', '祝融号模型展开宽大的太阳能电池板')
  };

  // Keep the bilingual text available for read-aloud and in-place language changes.
  const liveCopy = new Map();
  function copy(id, value) {
    const el = $(id);
    const pair = typeof value === 'string' ? text[value] : value;
    liveCopy.set(id, pair);
    const localized = Lab.L(pair);
    if (el.dataset.robotRendered !== localized) {
      el.textContent = localized;
      el.dataset.robotRendered = localized;
    }
  }
  function status(id, value) {
    $(id).hidden = !value;
    if (value) copy(id, value);
  }
  function selectButtons(selector, selected, field) {
    all(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[field] === selected)));
  }
  function numberValue(id, number, enUnit, zhUnit = enUnit) {
    const pair = B(number + enUnit, number + zhUnit);
    copy(id + '-value', pair);
    $(id).setAttribute('aria-valuetext', Lab.L(pair));
  }

  const demos = new Map();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const play = demos.get(entry.target);
      observer.unobserve(entry.target);
      demos.delete(entry.target);
      if (!motion.matches) play?.();
    }
  }, { threshold: 0.3 }) : null;
  function demo(id, play) {
    const stage = $(id).querySelector('[data-lab-scroll-stage]');
    if (!observer) {
      if (!motion.matches) play();
      return;
    }
    demos.set(stage, play);
    observer.observe(stage);
  }
  function stopDemo(id) {
    const stage = $(id).querySelector('[data-lab-scroll-stage]');
    observer?.unobserve(stage);
    demos.delete(stage);
  }

  // Each model uses reproducible fixed steps. Using reduced motion jumps to the final trace.
  function animator(rate, step, paint, onDone) {
    let frame = 0;
    let last = 0;
    let carry = 0;
    let paused = false;
    function tick(now) {
      if (last) carry += Math.min((now - last) / 1000, 0.05) * rate;
      last = now;
      let done = false;
      while (carry >= 0.01 && !done) {
        done = step(0.01);
        carry -= 0.01;
      }
      paint();
      if (done) {
        frame = 0;
        onDone();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    function showEnd() {
      while (!step(0.01)) { /* The model stops at its experiment limit. */ }
      paint();
      onDone();
    }
    motion.addEventListener('change', () => {
      if (!motion.matches || (!frame && !paused)) return;
      cancelAnimationFrame(frame);
      frame = 0;
      paused = false;
      showEnd();
    });
    return {
      start() {
        this.stop();
        if (motion.matches) showEnd();
        else frame = requestAnimationFrame(tick);
      },
      pause() { cancelAnimationFrame(frame); frame = 0; paused = true; },
      resume() { if (paused) { paused = false; last = 0; frame = requestAnimationFrame(tick); } },
      stop() { cancelAnimationFrame(frame); frame = last = carry = 0; paused = false; }
    };
  }

  const original = M.course(M.initialTrack);
  let track = original;
  let rover = M.makeRobot(track);
  let race = false;
  let paused = false;
  let measured = false;
  let trackMessage = 'ready';
  let settings = { mode: 'p', gain: 7, brake: 0 };
  let runs = [];
  let previousLap = [];
  let lastLap = [];
  let sketch = null;
  let sketchPointer = null;
  const mat = $('track-view');
  const paintTrack = M.trackPainter(mat);
  function redrawTrack() {
    paintTrack(track, rover, sketch, previousLap);
    for (const side of ['left', 'right']) {
      const value = Math.round(rover[side] * 100);
      $('sensor-' + side).value = value;
      copy(side + '-number', B(value + '%', value + '%'));
    }
    const elapsed = rover.seconds.toFixed(1);
    copy('track-clock', B(elapsed + ' s', elapsed + ' 秒'));
  }
  const trialLabels = {
    lap: 'finished', lost: 'lost', limit: 'timed'
  };
  function trialText(run, lang) {
    const label = key => text[key][lang];
    const rule = label(run.mode === 'open' ? 'openRule' :
      run.mode === 'hard' ? 'hardRule' : run.brake ? 'brakeRule' : 'proportionalRule');
    const tuning = run.mode === 'p'
      ? ' · ' + label('gainLog') + ' ' + run.gain.toFixed(1) + ' · ' + label('brakeLog') + ' ' + run.brake.toFixed(2)
      : '';
    const elapsed = run.seconds.toFixed(1);
    const gap = run.gap.toFixed(1);
    const time = lang === 'zh' ? elapsed + ' 秒' : elapsed + ' s';
    const lap = lang === 'zh'
      ? label('avg') + ' ' + gap + ' 厘米 · ' + run.turns + ' ' + label('switches')
      : gap + ' cm ' + label('avg') + ' · ' + run.turns + ' ' + label('switches');
    const summary = label(trialLabels[run.result]) + ' · ' + time + (run.result === 'lap' ? ' · ' + lap : '');
    return { title: rule + tuning, summary };
  }
  function renderTrials() {
    const host = $('track-trials');
    host.replaceChildren();
    if (!runs.length) {
      const empty = document.createElement('p');
      empty.textContent = Lab.L(text.emptyTrials);
      host.append(empty);
      return;
    }
    const list = document.createElement('ol');
    for (const run of runs.slice(-4).reverse()) {
      const row = document.createElement('li');
      const tag = document.createElement('strong');
      const { title, summary } = trialText(run, Lab.lang);
      tag.textContent = title;
      row.append(tag, document.createTextNode(' ' + summary));
      list.append(row);
    }
    host.append(list);
  }
  function renderTrack() {
    copy('track-status', trackMessage);
    $('track-status').classList.toggle('lap-badge', trackMessage === 'earned');
    copy('track-pause', paused ? 'resume' : 'pause');
    $('track-pause').setAttribute('aria-disabled', String(!race || Boolean(sketch)));
    $('track-tune').disabled = Boolean(sketch);
    $('track-draw').disabled = Boolean(sketch);
    $('track-original').disabled = track === original || Boolean(sketch);
    $('steering').disabled = Boolean(sketch);
    $('gain').disabled = Boolean(sketch) || $('steering').value !== 'p';
    $('brake').disabled = $('gain').disabled;
    $('draw-box').hidden = !sketch;
    redrawTrack();
  }
  function finishDrive() {
    race = paused = false;
    const lap = rover.result === 'lap';
    const gap = rover.gapSum / rover.samples;
    if (lap) lastLap = rover.trail;
    if (measured) {
      runs = [...runs.slice(-3), { ...settings, result: rover.result, gap,
        seconds: rover.seconds, turns: rover.turns }];
      renderTrials();
    }
    if (!lap) trackMessage = rover.result === 'lost' ? 'trialLost' : 'trialLimit';
    else if (!measured) trackMessage = 'live';
    else trackMessage = gap < 2 && rover.turns <= 5 ? 'earned' : 'trialLap';
    renderTrack();
  }
  const drive = animator(1.9, dt => {
    M.drive(track, rover, settings, dt);
    return Boolean(rover.result);
  }, redrawTrack, finishDrive);
  function steeringSettings() {
    const mode = $('steering').value;
    return { mode, gain: mode === 'p' ? +$('gain').value : 0, brake: mode === 'p' ? +$('brake').value : 0 };
  }
  function startDrive(record = true) {
    stopDemo('track');
    settings = steeringSettings();
    previousLap = lastLap;
    rover = M.makeRobot(track);
    race = true;
    paused = false;
    measured = record;
    trackMessage = record ? 'running' : 'live';
    renderTrack();
    drive.start();
  }
  function tuneLive() {
    if (!race || motion.matches) {
      startDrive(false);
      return;
    }
    settings = steeringSettings();
    measured = false;
    if (!paused) trackMessage = 'live';
    renderTrack();
  }
  $('track-tune').onclick = () => startDrive();
  $('track-pause').onclick = () => {
    if (!race || sketch) return;
    paused = !paused;
    if (paused) drive.pause();
    else drive.resume();
    trackMessage = paused ? 'paused' : measured ? 'running' : 'live';
    renderTrack();
  };
  $('track-reset').onclick = () => {
    stopDemo('track');
    drive.stop();
    endSketch();
    track = original;
    runs = [];
    previousLap = lastLap = [];
    $('steering').value = 'p';
    $('gain').value = 7;
    $('brake').value = 0;
    updateTrackValues();
    rover = M.makeRobot(track);
    race = paused = false;
    trackMessage = 'ready';
    renderTrack();
    renderTrials();
  };
  function updateTrackValues() {
    numberValue('gain', (+$('gain').value).toFixed(1), '');
    numberValue('brake', (+$('brake').value).toFixed(2), '');
  }
  $('steering').onchange = () => startDrive();
  $('gain').oninput = $('brake').oninput = () => {
    updateTrackValues();
    tuneLive();
  };

  function endSketch() {
    sketch = null;
    sketchPointer = null;
    mat.classList.remove('drawing');
    mat.removeAttribute('tabindex');
    mat.setAttribute('role', 'img');
    mat.removeAttribute('aria-label');
    mat.setAttribute('aria-labelledby', 'track-caption');
    mat.removeAttribute('aria-describedby');
    status('draw-feedback', '');
  }
  $('track-draw').onclick = () => {
    stopDemo('track');
    drive.stop();
    race = paused = false;
    sketch = [];
    trackMessage = 'drawActive';
    mat.classList.add('drawing');
    mat.tabIndex = 0;
    mat.setAttribute('role', 'application');
    mat.removeAttribute('aria-labelledby');
    mat.setAttribute('aria-describedby', 'draw-hint');
    mat.setAttribute('aria-label', Lab.L(text.sketchName));
    renderTrack();
    mat.scrollIntoView({ block: 'center', behavior: 'instant' });
    mat.focus({ preventScroll: true });
  };
  function addPoint(p) {
    if (!sketch || sketch.length >= 145) return;
    if (!sketch.length || M.distance(p, sketch.at(-1)) >= 12) {
      sketch.push(p);
      redrawTrack();
    }
  }
  function pointerPoint(event) {
    const rect = mat.getBoundingClientRect();
    return M.point(M.clamp((event.clientX - rect.left) / rect.width * 640, 37, 603),
      M.clamp((event.clientY - rect.top) / rect.height * 424, 48, 387));
  }
  mat.onpointerdown = event => {
    if (!sketch || !event.isPrimary || event.button !== 0) return;
    sketchPointer = event.pointerId;
    mat.setPointerCapture(event.pointerId);
    addPoint(pointerPoint(event));
  };
  mat.onpointermove = event => {
    if (event.pointerId === sketchPointer) addPoint(pointerPoint(event));
  };
  mat.onlostpointercapture = () => { sketchPointer = null; };
  mat.onkeydown = event => {
    if (!sketch) return;
    if (event.key === 'Escape') {
      $('draw-cancel').click();
      return;
    }
    const offset = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[event.key];
    if (!offset) return;
    event.preventDefault();
    if (!sketch.length) addPoint(M.point(320, 208));
    const last = sketch.at(-1);
    addPoint(M.point(M.clamp(last.x + offset[0], 37, 603), M.clamp(last.y + offset[1], 48, 387)));
  };
  $('draw-clear').onclick = () => {
    sketch = [];
    status('draw-feedback', '');
    renderTrack();
    mat.scrollIntoView({ block: 'center', behavior: 'instant' });
    mat.focus({ preventScroll: true });
  };
  $('draw-cancel').onclick = () => {
    endSketch();
    rover = M.makeRobot(track);
    trackMessage = 'ready';
    renderTrack();
    $('track-draw').focus({ preventScroll: true });
  };
  function changeTrack(next, message) {
    endSketch();
    drive.stop();
    race = paused = false;
    track = next;
    rover = M.makeRobot(track);
    trackMessage = message;
    runs = [];
    previousLap = lastLap = [];
    renderTrack();
    renderTrials();
    $('track-tune').focus({ preventScroll: true });
  }
  $('draw-save').onclick = () => {
    const knots = [...sketch];
    if (knots.length > 1 && M.distance(knots[0], knots.at(-1)) < 21) knots.pop();
    const xs = knots.map(p => p.x);
    const ys = knots.map(p => p.y);
    if (knots.length < 5 || Math.max(...xs) - Math.min(...xs) < 70 || Math.max(...ys) - Math.min(...ys) < 70) {
      status('draw-feedback', 'drawShort');
    } else {
      const next = M.course(knots);
      if (next.length <= 2080 && next.points.every(p => p.x > 26 && p.x < 614 && p.y > 29 && p.y < 398)) {
        changeTrack(next, 'drawSaved');
        return;
      }
      status('draw-feedback', 'drawBounds');
    }
    renderTrack();
  };
  $('track-original').onclick = () => changeTrack(original, 'originalReady');

  const sampleProgram = ['sense', 'think', 'act'];
  let program = [...sampleProgram];
  let blockTimers = [];
  let blockStep = -1;
  const blockLabels = { sense: 'blockSense', think: 'blockThink', act: 'blockAct' };
  function showProgram() {
    $('code-slots').setAttribute('aria-label', Lab.L(text.program));
    $('code-slots').replaceChildren(...sampleProgram.map((_, i) => {
      const item = document.createElement('li');
      item.textContent = (i + 1) + ' · ' + Lab.L(text[blockLabels[program[i]] || 'emptyBlock']);
      item.classList.toggle('filled', Boolean(program[i]));
      if (blockStep === i) item.setAttribute('aria-current', 'step');
      return item;
    }));
    all('[data-block]').forEach(button => { button.disabled = program.includes(button.dataset.block); });
    $('block-run').disabled = program.length !== sampleProgram.length;
    $('block-undo').disabled = !program.length;
  }
  function stopBlocks() {
    blockTimers.forEach(clearTimeout);
    blockTimers = [];
    blockStep = -1;
  }
  function updateVacuumValues() {
    for (const id of ['chair', 'threshold']) numberValue(id, $(id).value, ' cm', ' 厘米');
    $('vacuum-bot').closest('.vacuum-mat').style.setProperty('--chair-x', (47 + (+$('chair').value - 15) * 0.6) + '%');
  }
  function paintVacuum(step, turn, failure = '') {
    blockStep = step;
    const moves = turn
      ? ['blockRead', 'blockDecide', 'blockMove', 'blockSuccess']
      : ['blockRead', 'blockStraight', 'blockMoveStraight', 'blockMoveStraight'];
    $('vacuum-bot').dataset.step = failure ? 'blocked' : step >= 2 && !turn ? 'ahead' : String(step + 1);
    $('vacuum-signal').classList.toggle('on', !failure && step >= 0 && step < 2);
    status('block-status', failure || moves[step]);
    showProgram();
  }
  function runBlocks(immediate = false) {
    stopDemo('blocks');
    stopBlocks();
    updateVacuumValues();
    if (program.length < sampleProgram.length) {
      paintVacuum(-1, false, 'blockEdit');
      return;
    }
    const turn = +$('chair').value < +$('threshold').value;
    const wrongStep = sampleProgram.findIndex((block, i) => program[i] !== block);
    const end = wrongStep === -1 ? 3 : wrongStep;
    const failure = wrongStep === 0 ? 'blockNeedsSense' : wrongStep === 1 ? 'blockNeedsThink' : '';
    const runStep = step => {
      paintVacuum(step, turn, step === end ? failure : '');
      if (step === end) blockTimers = [];
    };
    if (immediate || motion.matches || !end) {
      runStep(end);
      return;
    }
    runStep(0);
    for (let step = 1; step <= end; step++) blockTimers.push(setTimeout(() => runStep(step), 620 * step));
  }
  function editProgram() {
    stopDemo('blocks');
    stopBlocks();
    $('vacuum-bot').dataset.step = '0';
    $('vacuum-signal').classList.remove('on');
    status('block-status', program.length === sampleProgram.length ? 'blockReady' : 'blockEdit');
    showProgram();
  }
  all('[data-block]').forEach(button => button.onclick = () => {
    program.push(button.dataset.block);
    editProgram();
    const next = all('[data-block]').find(control => !control.disabled) || $('block-run');
    next.focus({ preventScroll: true });
  });
  $('block-run').onclick = () => runBlocks();
  $('block-undo').onclick = () => {
    program.pop();
    editProgram();
    if ($('block-undo').disabled) $('sense-block').focus({ preventScroll: true });
  };
  $('block-reset').onclick = () => {
    program = [];
    editProgram();
    $('sense-block').focus({ preventScroll: true });
  };
  $('chair').oninput = $('threshold').oninput = () => runBlocks(true);
  motion.addEventListener('change', () => {
    if (motion.matches && blockTimers.length) runBlocks(true);
  });

  let cart = M.makeBalance();
  let feedbackOn = true;
  const paintBalance = () => M.drawBalance($('balance-view'), cart);
  const balance = animator(1.35, dt => {
    M.balanceStep(cart, feedbackOn, dt);
    return cart.done;
  }, paintBalance, () => {
    const result = +$('lean').value === 0 ? 'balanceUpright' : cart.fell
      ? feedbackOn ? 'balanceLimit' : 'balanceFell'
      : 'balanceCaught';
    status('balance-status', result);
  });
  function updateBalanceControls() {
    const lean = +$('lean').value;
    numberValue('lean', lean < 0 ? '−' + Math.abs(lean) : lean, '°');
    $('lean').setAttribute('aria-valuetext', Lab.L(lean === 0 ? B('Upright', '竖直') :
      lean < 0 ? B(Math.abs(lean) + '° left', '向左 ' + Math.abs(lean) + '°') :
        B(lean + '° right', '向右 ' + lean + '°')));
    $('balance-feedback').setAttribute('aria-pressed', String(feedbackOn));
    $('balance-feedback').setAttribute('aria-label', Lab.L(text.feedbackLabel));
    copy('balance-feedback', feedbackOn ? 'balanceOn' : 'balanceOff');
  }
  function startBalance() {
    stopDemo('balance');
    updateBalanceControls();
    cart = M.makeBalance(+$('lean').value * Math.PI / 180);
    paintBalance();
    status('balance-status', feedbackOn ? 'balanceCatch' : 'balanceStill');
    balance.start();
  }
  $('balance-run').onclick = $('lean').oninput = startBalance;
  $('balance-feedback').onclick = () => {
    feedbackOn = !feedbackOn;
    startBalance();
  };

  let rooms = M.makeHeat();
  let automaticDraft = true;
  let heatRunning = false;
  function paintHeat() {
    M.drawHeat($('heat-view'), rooms);
    const label = temp => B(temp.toFixed(1) + ' °C', temp.toFixed(1) + ' °C');
    copy('timer-temp', label(rooms.timer));
    copy('feedback-temp', label(rooms.feedback));
    copy('timer-state', !rooms.minute ? 'heatIdle' : rooms.timerOn ? 'heatOn' : 'heatOff');
    copy('feedback-state', !rooms.minute ? 'heatIdle' : rooms.heating ? 'heatOn' : 'heatOff');
    $('room-timer').classList.toggle('heating', rooms.minute > 0 && rooms.timerOn);
    $('room-feedback').classList.toggle('heating', rooms.minute > 0 && rooms.heating);
    for (const id of ['room-timer', 'room-feedback']) $(id).classList.toggle('open', rooms.windowOpen);
    copy('heat-window', rooms.windowOpen ? 'closeWindows' : 'openWindows');
  }
  const heat = animator(4, dt => {
    if (automaticDraft && !rooms.windowOpen && rooms.minute >= 4 - dt / 2) {
      M.setDraft(rooms, true);
      if (!motion.matches) status('heat-status', 'heatDraft');
    }
    M.heatStep(rooms, dt);
    return rooms.minute >= 16;
  }, paintHeat, () => {
    heatRunning = false;
    status('heat-status', 'heatDone');
  });
  function startHeat(schedule = true, open = false) {
    stopDemo('heat');
    automaticDraft = schedule;
    rooms = M.makeHeat(+$('target').value);
    if (open) M.setDraft(rooms, true);
    heatRunning = true;
    paintHeat();
    status('heat-status', schedule ? 'heatBegin' : open ? 'heatDraft' : 'heatCompare');
    heat.start();
  }
  $('heat-run').onclick = () => startHeat();
  $('heat-window').onclick = () => {
    const open = !rooms.windowOpen;
    if (!heatRunning) {
      startHeat(false, open);
      return;
    }
    automaticDraft = false;
    M.setDraft(rooms, open);
    status('heat-status', open ? 'heatDraft' : 'heatClosed');
    paintHeat();
  };
  $('target').oninput = () => {
    const target = +$('target').value;
    numberValue('target', target.toFixed(1), ' °C');
    if (heatRunning) {
      rooms.target = target;
      paintHeat();
    } else startHeat(automaticDraft, !automaticDraft && rooms.windowOpen);
  };
  new MutationObserver(paintHeat).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintHeat);

  for (const roverName of ['perseverance', 'zhurong']) {
    const button = $('mars-' + roverName);
    button.onclick = () => {
      const selected = button.getAttribute('aria-pressed') !== 'true';
      const photo = document.querySelector('[data-robot-alt="' + roverName + '"]').parentElement;
      button.setAttribute('aria-pressed', String(selected));
      photo.classList.toggle('show-mast', selected);
    };
  }

  // These three scenes illustrate the response. Their slider values are worked examples.
  const examples = {
    car: {
      caption: B('Watch the car recover its speed on a hill.', '看汽车怎样在上坡时把车速提回来。'),
      label: B('Hill grade', '坡度'),
      min: 0, max: 10, value: 4, unit: '%', zhUnit: '%',
      response: n => n
        ? B('At ' + n + '% grade in this example, speed dips to ' + (60 - n) + ' km/h. Power brings it back to 60.', '在这个示例里，坡度为 ' + n + '% 时，时速降到 ' + (60 - n) + ' 公里。增加动力后回到 60 公里。')
        : B('On flat ground the car is already at 60 km/h.', '在平地上，汽车已经达到设定的时速 60 公里。')
    },
    body: {
      caption: B('The rising drops show the sweating response after exercise.', '水滴表示运动后身体开始出汗。'),
      label: B('Temperature rise', '体温升幅'),
      min: 0, max: 10, value: 5, unit: ' °C', zhUnit: ' °C',
      response: n => n
        ? B('In this example, body temperature rises by ' + (n / 10).toFixed(1) + ' °C. Evaporating sweat carries heat away.', '在这个示例里，体温升高了 ' + (n / 10).toFixed(1) + ' °C。汗液蒸发时带走热量。')
        : B('There is no extra warming in this example.', '在这个示例里，体温没有额外升高。')
    },
    arm: {
      caption: B('Watch the joint rotate as the box moves toward the shelf.', '看关节旋转时，箱子怎样向货架移动。'),
      label: B('Target joint angle', '关节目标角度'),
      min: 40, max: 60, value: 45, unit: '°', zhUnit: '°',
      response: n => n > 40
        ? B('The joint starts at 40°. The motor adds ' + (n - 40) + '° to reach ' + n + '°.', '关节从 40° 开始。电机再转 ' + (n - 40) + '°，就到 ' + n + '°。')
        : B('The joint is already at its 40° target.', '关节已经达到目标角度 40°。')
    }
  };
  let scene = 'car';
  let sceneFrame = 0;
  const exampleArt = $('example-art');
  const exampleInput = $('example-input');
  function paintExample(animate) {
    const example = examples[scene];
    const n = example.value;
    numberValue('example-input', scene === 'body' ? (n / 10).toFixed(1) : n, example.unit, example.zhUnit);
    copy('example-status', example.response(n));
    exampleArt.style.setProperty('--slope', -n * 1.5 + 'deg');
    exampleArt.style.setProperty('--rise', 5 - 3 * n + 'px');
    exampleArt.style.setProperty('--lean-scene', (82 - n) + 'deg');
    exampleArt.style.setProperty('--sweat', scene === 'body' ? n / 10 : 0);
    cancelAnimationFrame(sceneFrame);
    exampleArt.removeAttribute('data-motion');
    if (animate && !motion.matches) {
      // A fresh animation frame restarts the visual when a scene is played again.
      sceneFrame = requestAnimationFrame(() => {
        sceneFrame = requestAnimationFrame(() => { exampleArt.dataset.motion = ''; });
      });
    }
  }
  function chooseScene(next, animate = true) {
    scene = next;
    const example = examples[scene];
    exampleArt.dataset.scene = scene;
    selectButtons('[data-example]', scene, 'example');
    copy('example-caption', example.caption);
    copy('example-label', example.label);
    exampleInput.min = example.min;
    exampleInput.max = example.max;
    exampleInput.value = example.value;
    paintExample(animate);
  }
  all('[data-example]').forEach(button => button.onclick = () => {
    stopDemo('everyday');
    chooseScene(button.dataset.example);
  });
  exampleInput.oninput = () => {
    stopDemo('everyday');
    examples[scene].value = +exampleInput.value;
    paintExample(true);
  };

  updateTrackValues();
  renderTrack();
  renderTrials();
  updateVacuumValues();
  showProgram();
  status('block-status', 'blockReady');
  updateBalanceControls();
  paintBalance();
  status('balance-status', 'balanceReady');
  numberValue('target', '20.0', ' °C');
  paintHeat();
  status('heat-status', 'heatReady');
  chooseScene('car', false);
  demo('track', () => startDrive());
  demo('blocks', runBlocks);
  demo('balance', startBalance);
  demo('heat', startHeat);
  demo('everyday', () => paintExample(true));

  const questions = [
    {
      q: B('Which part of the rover measures the dark line?', '小车的哪个部件测量黑线？'),
      options: [B('Light sensor', '光传感器'), B('Wheel motor', '车轮电机'), B('Tire', '轮胎')],
      answer: 0, explain: B('The light sensor measures reflected light. The dark tape reflects less light.', '光传感器测量反射光。黑色胶带反射的光较少。')
    },
    {
      q: B('Which part acts on the vacuum’s turn command?', '扫地机器人的哪个部件执行转弯指令？'),
      options: [B('Distance reading', '距离读数'), B('Wheel motor', '车轮电机'), B('Distance sensor', '距离传感器')],
      answer: 1, explain: B('A motor is an actuator. An actuator turns a command into a physical action.', '电机是执行器。执行器把指令变成实际动作。')
    },
    {
      q: B('Which heater uses closed-loop control?', '哪种取暖方式使用闭环控制？'),
      options: [B('Switch on for one minute every two minutes', '每两分钟加热一分钟'), B('Switch on whenever a song ends', '每首歌播完就加热'), B('Measure the room and add heat when it cools', '测量室温，变冷时加热')],
      answer: 2, explain: B('Measuring the room gives the heater feedback. It can respond when the temperature drops.', '实测室温为暖气提供反馈。温度下降时，暖气可以增加供热。')
    },
    {
      q: B('Which steering rule is proportional?', '哪条转向规则属于比例控制？'),
      options: [B('Turn hard whenever one sensor reads darker', '一侧更暗时总是大幅转向'), B('Turn more when the sensor difference is larger', '读数差越大，转得越多'), B('Turn once every second', '每秒转一次')],
      answer: 1, explain: B('Proportional steering scales the correction with the sensor difference.', '比例转向会根据传感器读数的差值调整转向力度。')
    },
    {
      q: B('The rover crosses too far past the center. What just happened?', '小车转过头，冲到了线的另一侧。这是什么现象？'),
      options: [B('Overshoot', '超调'), B('Calibration', '校准'), B('Open-loop timing', '开环定时')],
      answer: 0, explain: B('Overshoot means the rover went past its target. Repeated swings are oscillation.', '小车越过目标位置，叫超调。反复摆动叫振荡。')
    },
    {
      q: B('What does derivative control look at?', '微分控制关注什么？'),
      options: [B('The number of laps', '已跑圈数'), B('The color of the wheels', '轮子的颜色'), B('How fast the sensor difference changes', '两侧读数差值变化得多快')],
      answer: 2, explain: B('If the readings are quickly getting closer, the rover may turn too far. Derivative control can ease the turn.', '如果两侧读数很快接近，小车可能会转过头。微分控制可以减小转向力度。')
    },
    {
      q: B('Your skin cools as sweat evaporates. What started this feedback?', '汗液蒸发使皮肤变凉。是什么触发了这个调节过程？'),
      options: [B('A rise in body temperature', '体温升高'), B('A countdown reaching zero', '倒计时归零'), B('A change in the score', '比分变化')],
      answer: 0, explain: B('Your body senses warmth. Sweating helps cool it back down.', '身体感到热，出汗有助于降温。')
    },
    {
      q: B('Which test best compares two rover settings?', '怎样比较两种小车设置更公平？'),
      options: [B('Give each setting a different route', '每种设置跑不同的路线'), B('Use the same track and compare the gap and reversals', '用同一条赛道，比较偏离和换向'), B('Keep only the fastest lap from a different track', '只记录另一条赛道上最快的一圈')],
      answer: 1, explain: B('Keeping the track the same helps you see what changing the settings did.', '赛道相同，才更容易看出设置改变带来的效果。')
    }
  ];

  const both = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [
    String(pair[lang]).replace(/<[^>]+>/g, '').trim(), lang
  ]));
  const quiz = $('robot-quiz');
  const ui = Lab.UI;
  Lab.quiz(quiz, questions, { count: questions.length, pool: questions });
  const questionText = quiz.querySelector('.qtext');
  const feedback = quiz.querySelector('.feedback');
  const nextQuestion = quiz.querySelector('.qnext');
  questionText.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  quiz.querySelector('.explain').id = 'quiz-explanation';
  nextQuestion.setAttribute('aria-describedby', 'quiz-explanation');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) nextQuestion.focus();
    if (event.target === nextQuestion) questionText.focus();
  });
  const quizPairs = questions.flatMap(q => [
    q.q, ...q.options, q.explain, B(ui.wrong.en + q.options[q.answer].en, ui.wrong.zh + q.options[q.answer].zh)
  ]);
  if (Lab.collectAll) Lab.registerPool(both(quizPairs));

  const title = B('How Robots Stay on Track', '机器人怎样不跑偏');
  const voice = B('Read-aloud voice', '朗读声音');
  const fullScreen = [B('Full screen', '全屏'), B('Exit full screen', '退出全屏')];
  function readingsForRun(run) {
    return ['en', 'zh'].map(lang => {
      const { title, summary } = trialText(run, lang);
      return [title + ' ' + summary, lang];
    });
  }
  const staticPair = el => B(
    el.dataset.en ?? el.dataset.enHtml ?? el.textContent,
    el.dataset.zh ?? el.dataset.zhHtml
  );
  Lab.readAll(() => {
    const staticPairs = all('.robotics [data-zh], .robotics [data-zh-html]')
      .filter(el => !el.closest('[data-noread]'))
      .map(staticPair);
    const diagramPairs = all('.loop-nodes li').map(item => {
      const [label, description] = [...item.children].map(staticPair);
      return B(label.en + ' ' + description.en, label.zh + ' ' + description.zh);
    });
    const slots = ['emptyBlock', ...Object.values(blockLabels)].flatMap(key =>
      [1, 2, 3].map(n => B(n + ' · ' + text[key].en, n + ' · ' + text[key].zh)));
    const exampleCopy = Object.values(examples).flatMap(example => [
      example.caption, example.label,
      ...Array.from({ length: example.max - example.min + 1 }, (_, i) => example.response(example.min + i))
    ]);
    const counters = Array.from({ length: questions.length }, (_, i) =>
      B(ui.q.en.replace('{n}', i + 1).replace('{t}', questions.length),
        ui.q.zh.replace('{n}', i + 1).replace('{t}', questions.length)));
    const scores = Array.from({ length: questions.length + 1 }, (_, i) =>
      B(ui.done.en.replace('{s}', i).replace('{t}', questions.length),
        ui.done.zh.replace('{s}', i).replace('{t}', questions.length)));
    return both([
      ...staticPairs, ...diagramPairs, ...Object.values(text), ...exampleCopy, ...liveCopy.values(),
      ...slots, ...counters, ...scores, ui.right, ui.nextQ, ui.again, title, voice, ui.theme, ...fullScreen
    ]).concat(runs.flatMap(readingsForRun), Lab.blockTexts(document.querySelector('.robotics-main')));
  });

  Lab.onLang(() => {
    if (!Lab.topic) {
      document.title = Lab.L(title) + ' · ' + Lab.L(ui.home);
      const crumb = document.querySelector('.lab-nav .crumb');
      if (crumb) {
        const current = crumb.querySelector('.t') || crumb.appendChild(document.createElement('span'));
        current.className = 't';
        current.setAttribute('aria-current', 'page');
        current.textContent = '/ ' + Lab.L(title);
      }
    }
    for (const [selector, label] of [['.lab-voice', voice], ['.lab-theme', ui.theme]]) {
      const button = document.querySelector(selector);
      if (!button) continue;
      button.title = Lab.L(label);
      button.setAttribute('aria-label', Lab.L(label));
    }
    for (const [id, pair] of liveCopy) copy(id, pair);
    all('[data-robot-alt]').forEach(image => { image.alt = Lab.L(text[image.dataset.robotAlt + 'Alt']); });
    if (sketch) mat.setAttribute('aria-label', Lab.L(text.sketchName));
    updateTrackValues();
    renderTrack();
    renderTrials();
    updateVacuumValues();
    showProgram();
    updateBalanceControls();
    paintBalance();
    numberValue('target', (+$('target').value).toFixed(1), ' °C');
    paintHeat();
    paintExample(false);
  });
})();
