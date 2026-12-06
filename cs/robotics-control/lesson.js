(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const B = (en, zh) => ({ en, zh });
  const M = window.RobotModels;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const text = {
    predict: B('First test · No steering', '第一次试跑 · 不调整方向'),
    fixed: B('Will it make the bend?', '小车能过弯吗？'),
    fixedPrompt: B('The wheels point straight ahead. Make a guess to send it off.', '车轮直朝前方。选一个猜想，就能发车。'),
    drift: B('It drifts', '会跑偏'),
    follow: B('It follows', '能跟住'),
    hard: B('Second test · Read the line', '第二次试跑 · 读取黑线'),
    hardTitle: B('Can its eyes save it?', '看见黑线就能过弯吗？'),
    hardPrompt: B('The rover now turns sharply toward the darker reading. Will it finish a lap?', '现在小车会朝读数更暗的一侧急转。这样能跑完一圈吗？'),
    hardYes: B('It finishes', '能跑完'),
    hardNo: B('It loses the line', '会丢失黑线'),
    p: B('Third test · Match the turn', '第三次试跑 · 按差值转向'),
    pTitle: B('Can small turns hug the line?', '轻轻转，会更贴线吗？'),
    pPrompt: B('Small sensor differences now make small turns. Will that keep the rover closer?', '现在两侧读数差得少，小车就少转一点。这样会更贴近黑线吗？'),
    pYes: B('It stays closer', '会更贴线'),
    pNo: B('Hard turns stay closer', '急转更贴线'),
    workshop: B('Workshop', '调试工坊'),
    workshopTitle: B('Can you smooth the ride?', '你能让小车开得更稳吗？'),
    workshopPrompt: B('Aim for an average gap under 2 cm. Can you keep reversals to five?', '试着把平均偏离控制在 2 厘米内。转向反转能控制在五次以内吗？'),
    running: B('Rover on the move.', '小车正在行驶。'),
    openWorkshop: B('Try the tuning challenge', '挑战：调稳小车'),
    closeWorkshop: B('Hide tuning controls', '收起调试选项'),
    pause: B('Pause', '暂停'),
    resume: B('Resume', '继续'),
    paused: B('Paused. The rover holds its place.', '已暂停。小车停在原处。'),
    openYes: B('You called it! It drove straight off the bend. Ignoring the readings is open-loop control.', '猜对了！小车在弯道上直直地冲了出去。不用读数调整，就是开环控制。'),
    openNo: B('See where it left the tape? It ignored the readings. That is open-loop control.', '看见它在哪里离开黑线了吗？它没有用读数调整方向，这就是开环控制。'),
    hardDone: B('It made it! Using sensor readings to steer is feedback. Passing the line’s center is overshoot.', '它跑完了！用传感器读数调整方向，这叫反馈。转过了线的中心，就是超调。'),
    hardSurprise: B('It made a full lap! Sharp turns overshot the line. Sensor feedback kept bringing it back.', '它跑完了一圈！急转会让小车冲过黑线。传感器的反馈让小车一次次回到线上。'),
    pDone: B('Proportional turns hugged the line more closely. But the rover swung side to side more often.', '比例转向让小车更贴线，但左右换向的次数更多了。'),
    pSurprise: B('Surprise! Proportional turns kept it closer on average. It still swung side to side.', '没想到吧！比例转向让小车平均更贴线，但它还是会左右摆动。'),
    wobble: B('Repeated swinging is called oscillation. Can you tame it?', '反复摆动叫作振荡。你能让小车更稳吗？'),
    earned: B('Smooth lap earned! You stayed close and kept the swings down.', '赢得平稳一圈！小车贴着线，摆动也少了。'),
    trialLap: B('Lap complete. Compare the two measures in the run log.', '跑完一圈。试跑记录里有两项数据可以比较。'),
    trialLost: B('The sensors lost the line. Try a different gain or draw a gentler curve.', '传感器找不到黑线了。换个增益，或把弯道画缓一点。'),
    trialLimit: B('The rover reached the test limit. Try a wider loop.', '试跑到达时间上限。试试画个更宽的环。'),
    openRule: B('Straight ahead', '直行'),
    hardRule: B('Hard turns', '固定幅度转向'),
    proportionalRule: B('Proportional', '比例转向'),
    brakeRule: B('Proportional + derivative', '比例＋微分'),
    finished: B('Full lap', '跑完一圈'),
    lost: B('Lost the line', '丢失黑线'),
    timed: B('Test limit', '到达时限'),
    avg: B('average gap', '平均偏离'),
    switches: B('steering reversals', '次转向反转'),
    gainLog: B('Gain', '增益'),
    brakeLog: B('Damping', '微分'),
    emptyTrials: B('Your completed tests will appear here.', '这里会显示已结束的试跑。'),
    drawTitle: B('Sketch a loop', '画一个环'),
    drawPrompt: B('Make wide curves. The large dot marks the start.', '把弯道画宽一些。大圆点是起点。'),
    drawShort: B('Give the rover more room. Draw a wider loop with at least five points.', '给小车留点空间。画个更宽的环，至少经过五个点。'),
    drawBounds: B('That loop reaches the edge. Try a shorter sketch away from the mat’s edges.', '线伸到边上了。试试画短一点，离画布边缘远一点。'),
    drawSaved: B('Track ready. Test your settings on the new loop.', '赛道画好了。用你的设置试跑一圈。'),
    originalReady: B('Original circuit restored. Start a fresh comparison.', '已恢复原赛道。从头开始比较。'),
    sketchName: B('Track mat. Use arrow keys to draw, or drag and tap.', '赛道画布。用方向键画线，也可以拖画或点选。'),
    drawActive: B('Sketch on the mat above. Use this track when your loop is ready.', '在上方的画布上画一圈，画好后选择“使用这条赛道”。'),
    emptyBlock: B('Add a block', '放入积木'),
    blockSense: B('Read the distance', '读取距离'),
    blockThink: B('If too close, turn', '太近就转弯'),
    blockAct: B('Turn the wheels', '让轮子转向'),
    program: B('Robot program', '机器人程序'),
    blockFirst: B('A chair is ahead. What should the vacuum do first?', '前方有把椅子。扫地机器人该先做什么？'),
    blockSecond: B('Choose the next block. Then test your program.', '再选下一块积木，看看程序能不能跑通。'),
    blockThird: B('One space left. Add the last block.', '还差一步。放入最后一块积木吧。'),
    blockFull: B('Press Run to see the program in action.', '点“运行积木”，看看机器人怎么走。'),
    blockReady: B('Three blocks in place. Run them to see what happens.', '三个积木放好了。运行看看会发生什么。'),
    blockNeedsSense: B('The robot needs a distance reading first. Try starting with the sensor.', '机器人得先知道距离。把读取距离放在第一步试试。'),
    blockNeedsThink: B('It has a reading. What should it decide before the wheels move?', '已经测到距离了。轮子转动前，程序要先判断什么？'),
    blockRead: B('Sense · The sensor detects a nearby chair leg.', '感知 · 传感器发现椅子腿就在前面。'),
    blockDecide: B('Think · The rule chooses a turn because the chair is close.', '判断 · 椅子太近了，程序决定转弯。'),
    blockMove: B('Act · Motors turn the wheels away from the chair.', '行动 · 电机带动车轮，转向避开椅子。'),
    blockSuccess: B('It got around the chair! The next reading starts another loop.', '绕开椅子了！下一次测量开始新一轮循环。'),
    balanceOn: B('The cart checks the lean and moves to catch the pole.', '小车测量倾斜，移动底座来接住杆。'),
    balanceOff: B('The pole starts with the same lean. This time the cart stays still.', '杆从同样的倾斜角度开始。这次小车不动。'),
    balanceCaught: B('It caught the pole! With feedback, the cart moves under the falling tip.', '接住了！开启反馈时，小车会追到杆顶下方。'),
    balanceRedirect: B('Watch the track under the tip. The cart moved right first, under the falling pole.', '看杆顶下方的轨道。小车先向右移动，接住快倒的杆。'),
    balanceFell: B('Down it goes. With feedback off, the cart makes no correction.', '杆倒了。关闭反馈后，小车不会纠正倾斜。'),
    heatBegin: B('Both rooms start at the same temperature. The windows open at minute four.', '两间房的起始温度相同。第 4 分钟，两扇窗一起打开。'),
    heatDraft: B('Windows open. Watch when each heater switches on.', '窗户打开了。看看两边的暖气各在什么时候亮起。'),
    heatYes: B('You picked it. The thermostat room came back close to the starting temperature.', '猜对了。恒温房间回到了接近起始温度的位置。'),
    heatNo: B('Follow the dashed line. The timer room cooled more after the windows opened.', '沿着虚线看。开窗后，定时房间降温更多。'),
    heatOn: B('Heater on', '暖气开启'),
    heatOff: B('Heater off', '暖气关闭'),
    heatIdle: B('Ready', '准备就绪'),
    marsCameras: B('Exactly. Look at the rings around the camera masts. The pictures help the rovers choose a route.', '答对了。看圆圈标出的位置，那是相机桅杆。地形照片能帮助火星车选择路线。'),
    marsSteering: B('Look at the rings around the camera masts. Cameras send pictures so software can plan a route.', '看圆圈标出的位置，那是相机桅杆。相机传回照片，程序再据此规划路线。'),
    perseveranceAlt: B('Perseverance with its camera mast and six wheels', '毅力号的相机桅杆和六个车轮'),
    zhurongAlt: B('Zhurong rover model with broad solar panels', '祝融号模型展开宽大的太阳能电池板')
  };

  // Keep the exact bilingual copy attached to each changing panel for narration and language switches.
  const liveCopy = new Map();
  function copy(id, value) {
    const el = $(id);
    const pair = typeof value === 'string' ? text[value] : value;
    const localized = Lab.L(pair);
    if (pair) liveCopy.set(id, pair);
    else liveCopy.delete(id);
    if ((el.dataset.robotRendered ?? '') !== localized) {
      el.textContent = localized;
      el.dataset.robotRendered = localized;
    }
  }
  function show(id, showIt) { $(id).hidden = !showIt; }
  function status(id, message) {
    copy(id, message);
    show(id, Boolean(message));
  }
  function selectButtons(selector, selected, field) {
    all(selector).forEach(button => button.setAttribute('aria-pressed', String(button.dataset[field] === selected)));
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
  let phase = 0;
  let prediction = 0;
  let workshopOpen = false;
  let race = false;
  let paused = false;
  let trackMessage = '';
  let settings = { mode: 'open', gain: 0, brake: 0 };
  let runs = [];
  let sketch = null;
  let sketchPointer = null;
  const mat = $('track-view');
  const paintTrack = M.trackPainter(mat);
  function redrawTrack() {
    const previous = race ? runs.at(-1) : runs.at(-2);
    paintTrack(track, rover, sketch, previous?.result === 'lap' ? previous.trail : []);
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
    const guided = phase < 3;
    copy('track-phase', ['predict', 'hard', 'p', 'workshop'][phase]);
    copy('track-title', sketch ? 'drawTitle' : ['fixed', 'hardTitle', 'pTitle', 'workshopTitle'][phase]);
    copy('track-prompt', sketch ? 'drawPrompt' : ['fixedPrompt', 'hardPrompt', 'pPrompt', 'workshopPrompt'][phase]);
    show('track-guess', guided && !race);
    copy('track-guess-one', ['drift', 'hardYes', 'pYes'][phase]);
    copy('track-guess-two', ['follow', 'hardNo', 'pNo'][phase]);
    show('track-next-row', race || (!guided && !sketch));
    show('track-pause', race);
    show('track-challenge', !guided && !race);
    copy('track-challenge', workshopOpen ? 'closeWorkshop' : 'openWorkshop');
    $('track-challenge').setAttribute('aria-expanded', String(workshopOpen));
    copy('track-pause', paused ? 'resume' : 'pause');
    show('track-meters', phase > 0 && !sketch);
    show('track-workshop', workshopOpen);
    show('track-original', track !== original && !sketch);
    show('draw-box', Boolean(sketch));
    $('track-tune').disabled = race || Boolean(sketch);
    $('track-draw').disabled = race || Boolean(sketch);
    $('track-original').disabled = race;
    $('steering').disabled = race || Boolean(sketch);
    $('gain').disabled = race || Boolean(sketch) || ($('track-deeper').open && $('steering').value === 'hard');
    $('brake').disabled = $('gain').disabled;
    status('track-status', trackMessage);
    const observation = !race && !sketch && ['pDone', 'pSurprise'].includes(trackMessage) ? 'wobble' : '';
    copy('track-observation', observation);
    show('track-observation', Boolean(observation));
    $('track-status').classList.toggle('lap-badge', trackMessage === 'earned');
    redrawTrack();
  }
  const nextTrackControl = () => $(phase < 3 ? 'track-guess-one' : workshopOpen ? 'track-tune' : 'track-challenge');
  function finishDrive() {
    const hadPauseFocus = document.activeElement === $('track-pause');
    race = paused = false;
    const lap = rover.result === 'lap';
    const gap = rover.gapSum / rover.samples;
    runs = [...runs.slice(-3), { ...settings, result: rover.result, gap,
      seconds: rover.seconds, turns: rover.turns, trail: rover.trail }];
    const outcome = (yes, no) => prediction === 0 ? yes : no;
    if (settings.mode === 'open') {
      phase = 1;
      trackMessage = outcome('openYes', 'openNo');
    } else if (phase === 1) {
      phase = 2;
      trackMessage = lap ? outcome('hardDone', 'hardSurprise') : 'trialLost';
    } else if (phase === 2) {
      phase = 3;
      trackMessage = lap ? outcome('pDone', 'pSurprise') : 'trialLost';
    } else {
      trackMessage = lap
        ? gap < 2 && rover.turns <= 5 ? 'earned' : 'trialLap'
        : rover.result === 'lost' ? 'trialLost' : 'trialLimit';
    }
    renderTrack();
    renderTrials();
    if (hadPauseFocus) nextTrackControl().focus({ preventScroll: true });
  }
  const drive = animator(1.55, dt => {
    M.drive(track, rover, settings, dt);
    return Boolean(rover.result);
  }, redrawTrack, finishDrive);
  function startDrive(mode, gain = 0, brake = 0) {
    const guided = phase < 3;
    settings = { mode, gain, brake };
    rover = M.makeRobot(track);
    race = true;
    trackMessage = 'running';
    renderTrack();
    if (!motion.matches) $('track-pause').focus({ preventScroll: true });
    drive.start();
    if (motion.matches && guided) nextTrackControl().focus({ preventScroll: true });
  }
  all('[data-prediction]').forEach(button => button.onclick = () => {
    prediction = Number(button.dataset.prediction);
    startDrive(['open', 'hard', 'p'][phase], phase === 2 ? 7 : 0);
  });
  $('track-challenge').onclick = () => {
    workshopOpen = !workshopOpen;
    renderTrack();
  };
  $('track-pause').onclick = () => {
    paused = !paused;
    if (paused) drive.pause();
    else drive.resume();
    trackMessage = paused ? 'paused' : 'running';
    renderTrack();
  };
  $('track-reset').onclick = () => {
    drive.stop();
    endSketch();
    phase = 0;
    prediction = 0;
    workshopOpen = false;
    track = original;
    runs = [];
    $('steering').value = 'p';
    $('gain').value = 7;
    $('brake').value = 0;
    $('track-deeper').open = false;
    $('gain').oninput();
    $('brake').oninput();
    rover = M.makeRobot(track);
    race = paused = false;
    trackMessage = '';
    renderTrack();
    renderTrials();
  };
  $('track-tune').onclick = () => {
    const advanced = $('track-deeper').open;
    const mode = advanced ? $('steering').value : 'p';
    if (mat.getBoundingClientRect().bottom < 200) {
      $('track').scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
    }
    startDrive(mode, mode === 'p' ? +$('gain').value : 0, mode === 'p' && advanced ? +$('brake').value : 0);
  };
  $('steering').onchange = renderTrack;
  $('track-deeper').ontoggle = renderTrack;
  $('gain').oninput = () => copy('gain-value', B((+$('gain').value).toFixed(1), (+$('gain').value).toFixed(1)));
  $('brake').oninput = () => copy('brake-value', B((+$('brake').value).toFixed(2), (+$('brake').value).toFixed(2)));
  $('gain').oninput();
  $('brake').oninput();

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
    trackMessage = '';
    renderTrack();
    $('track-draw').focus({ preventScroll: true });
  };
  function changeTrack(next, message) {
    endSketch();
    track = next;
    rover = M.makeRobot(track);
    trackMessage = message;
    runs = [];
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

  let program = [];
  let blockTimers = [];
  let blockStep = -1;
  const blockLabels = { sense: 'blockSense', think: 'blockThink', act: 'blockAct' };
  function showProgram() {
    $('code-slots').setAttribute('aria-label', Lab.L(text.program));
    copy('block-prompt', ['blockFirst', 'blockSecond', 'blockThird', 'blockFull'][program.length]);
    $('code-slots').replaceChildren(...[0, 1, 2].map(i => {
      const item = document.createElement('li');
      item.textContent = (i + 1) + ' · ' + Lab.L(text[blockLabels[program[i]] || 'emptyBlock']);
      item.classList.toggle('filled', Boolean(program[i]));
      item.classList.toggle('active', blockStep === i);
      return item;
    }));
    all('[data-block]').forEach(button => { button.disabled = program.includes(button.dataset.block); });
    show('block-run', program.length < 3 || blockTimers.length === 0);
    $('block-run').disabled = program.length < 3;
    show('block-undo', program.length > 0 && blockTimers.length === 0);
  }
  all('[data-block]').forEach(button => button.onclick = () => {
    program.push(button.dataset.block);
    showProgram();
    if (program.length === 3) {
      status('block-status', 'blockReady');
      $('block-run').focus({ preventScroll: true });
    } else {
      all('[data-block]').find(control => !control.disabled).focus({ preventScroll: true });
    }
  });
  function vacuumStep(step, failure) {
    blockStep = step;
    $('vacuum-bot').dataset.step = failure ? 'blocked' : step + 1;
    $('vacuum-signal').classList.toggle('on', !failure && (step === 0 || step === 1));
    status('block-status', failure || ['blockRead', 'blockDecide', 'blockMove', 'blockSuccess'][step]);
    if (failure || step === 3) {
      blockTimers = [];
      show('block-why', !failure);
    }
    showProgram();
  }
  $('block-run').onclick = () => {
    const stopAt = program[0] !== 'sense' ? 0 : program[1] !== 'think' ? 1 : 3;
    const failure = ['blockNeedsSense', 'blockNeedsThink', '', ''][stopAt];
    show('block-why', false);
    if (motion.matches || stopAt === 0) {
      vacuumStep(stopAt, failure);
    } else {
      blockTimers = Array.from({ length: stopAt }, (_, index) => {
        const step = index + 1;
        return setTimeout(() => vacuumStep(step, step === stopAt ? failure : ''), 620 * step);
      });
      $('block-reset').focus({ preventScroll: true });
      vacuumStep(0, '');
    }
  };
  function editBlocks() {
    blockTimers.forEach(clearTimeout);
    blockTimers = [];
    blockStep = -1;
    delete $('vacuum-bot').dataset.step;
    $('vacuum-signal').classList.remove('on');
    status('block-status', '');
    show('block-why', false);
    showProgram();
    all('[data-block]').find(button => !button.disabled)?.focus({ preventScroll: true });
  }
  $('block-undo').onclick = () => {
    program.pop();
    editBlocks();
  };
  $('block-reset').onclick = () => {
    program = [];
    editBlocks();
  };

  let cart = M.makeBalance();
  let balanceGuess = '';
  let feedbackOn = true;
  let triedWithoutFeedback = false;
  const paintBalance = () => M.drawBalance($('balance-view'), cart);
  const balance = animator(1.35, dt => {
    M.balanceStep(cart, feedbackOn, dt);
    return cart.done;
  }, paintBalance, () => {
    status('balance-status', cart.fell ? 'balanceFell' : balanceGuess === 'left' ? 'balanceRedirect' : 'balanceCaught');
    show('balance-why', true);
    show('balance-free', feedbackOn);
    show('balance-run', triedWithoutFeedback);
    if (document.activeElement === $('balance-reset')) {
      $(feedbackOn ? 'balance-free' : 'balance-run').focus({ preventScroll: true });
    }
  });
  function startBalance(enabled) {
    feedbackOn = enabled;
    if (!enabled) triedWithoutFeedback = true;
    cart = M.makeBalance();
    paintBalance();
    show('balance-free', false);
    show('balance-run', false);
    show('balance-why', false);
    status('balance-status', enabled ? 'balanceOn' : 'balanceOff');
    balance.start();
  }
  all('[data-balance-guess]').forEach(button => button.onclick = () => {
    balanceGuess = button.dataset.balanceGuess;
    show('balance-guesses', false);
    show('balance-actions', true);
    $('balance-reset').focus({ preventScroll: true });
    startBalance(true);
  });
  for (const id of ['balance-run', 'balance-free']) {
    $(id).onclick = () => {
      $('balance-reset').focus({ preventScroll: true });
      startBalance(id === 'balance-run');
    };
  }
  $('balance-reset').onclick = () => {
    balance.stop();
    balanceGuess = '';
    triedWithoutFeedback = false;
    show('balance-run', false);
    show('balance-free', false);
    cart = M.makeBalance();
    paintBalance();
    show('balance-guesses', true);
    show('balance-actions', false);
    show('balance-why', false);
    status('balance-status', '');
    all('[data-balance-guess]')[0].focus({ preventScroll: true });
  };

  let rooms = M.makeHeat();
  let heatGuess = '';
  let draftReported = false;
  function paintHeat() {
    M.drawHeat($('heat-view'), rooms);
    const label = temp => B(temp.toFixed(1) + ' °C', temp.toFixed(1) + ' °C');
    copy('timer-temp', label(rooms.timer));
    copy('feedback-temp', label(rooms.feedback));
    copy('timer-state', !rooms.minute ? 'heatIdle' : rooms.timerOn ? 'heatOn' : 'heatOff');
    copy('feedback-state', !rooms.minute ? 'heatIdle' : rooms.heating ? 'heatOn' : 'heatOff');
    $('room-timer').classList.toggle('heating', rooms.minute > 0 && rooms.timerOn);
    $('room-feedback').classList.toggle('heating', rooms.minute > 0 && rooms.heating);
    for (const id of ['room-timer', 'room-feedback']) $(id).classList.toggle('open', rooms.minute >= 4);
    if (rooms.minute >= 4 && !draftReported) {
      draftReported = true;
      if (!motion.matches) status('heat-status', 'heatDraft');
    }
  }
  const heat = animator(4, dt => {
    M.heatStep(rooms, dt);
    return rooms.minute >= 16;
  }, paintHeat, () => {
    status('heat-status', heatGuess === 'timer' ? 'heatNo' : 'heatYes');
    show('heat-why', true);
  });
  function startHeat() {
    draftReported = false;
    rooms = M.makeHeat();
    paintHeat();
    show('heat-why', false);
    status('heat-status', 'heatBegin');
    heat.start();
  }
  all('[data-heat-guess]').forEach(button => button.onclick = () => {
    heatGuess = button.dataset.heatGuess;
    show('heat-guesses', false);
    show('heat-actions', true);
    $('heat-run').focus({ preventScroll: true });
    startHeat();
  });
  $('heat-run').onclick = startHeat;
  $('heat-reset').onclick = () => {
    heat.stop();
    rooms = M.makeHeat();
    draftReported = false;
    paintHeat();
    show('heat-actions', false);
    show('heat-guesses', true);
    show('heat-why', false);
    status('heat-status', '');
    all('[data-heat-guess]')[0].focus({ preventScroll: true });
  };
  new MutationObserver(paintHeat).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paintHeat);

  all('[data-mars]').forEach(button => button.onclick = () => {
    const choice = button.dataset.mars;
    selectButtons('[data-mars]', choice, 'mars');
    $('mars').classList.add('show-masts');
    status('mars-status', choice === 'cameras' ? 'marsCameras' : 'marsSteering');
    show('mars-notes', true);
  });

  const examples = {
    car: {
      caption: B('Watch the car on the hill.', '看看坡上的小车。'),
      q: B('Cruise control holds a set speed uphill. What does it check?', '汽车开着定速巡航上坡。程序要看什么？'),
      a: B('Road speed', '行驶速度'),
      b: B('Fuel level', '剩余油量'),
      right: B('Speed gives the feedback. If the car slows uphill, cruise control can add power.', '反馈来自车速。车上坡变慢时，定速巡航可以加大动力。'),
      hint: B('Fuel tells you how much is left. Which reading shows that the car slowed?', '油量告诉你还能用多少油。哪个读数能看出车慢了？')
    },
    body: {
      caption: B('Imagine one more play on a warm court.', '想象一下，在暖烘烘的球场上再打一回合。'),
      q: B('You warm up during a ball game. What change helps trigger sweating?', '打球时身体热起来。什么变化会让你出汗？'),
      a: B('Body temperature rises', '体温升高'),
      b: B('The score goes up', '比分升高'),
      right: B('Your body senses warmth. Sweat can cool the skin as it evaporates.', '身体感到热。汗液蒸发时会带走皮肤的热量。'),
      hint: B('The score can change while you sit still. What changes when you heat up?', '坐着不动时比分也会变。身体发热时，什么会变？')
    },
    arm: {
      caption: B('Watch the arm lift a box onto the shelf.', '看看机械臂怎样把箱子抬上货架。'),
      q: B('A factory arm aims for a shelf. How can it check its motion?', '机械臂要把箱子放上架。它怎么知道自己转了多少？'),
      a: B('Read joint angle', '读取关节角度'),
      b: B('Count shelves', '数货架'),
      right: B('Sensors report the joint angles. If a joint stops short, the controller can turn it farther.', '传感器测出关节的角度。如果关节转得不够，控制器可以让它再转一点。'),
      hint: B('Counting shelves gives the layout. The arm needs to measure its own joints.', '数货架只能了解布局。机械臂得测量自己的关节。')
    }
  };
  let example;
  function chooseScene(scene) {
    example = examples[scene];
    const art = $('example-art');
    art.dataset.scene = scene;
    delete art.dataset.result;
    selectButtons('[data-example]', scene, 'example');
    for (const id of ['example-one', 'example-two']) $(id).setAttribute('aria-pressed', 'false');
    copy('example-caption', example.caption);
    copy('example-prompt', example.q);
    copy('example-one', example.a);
    copy('example-two', example.b);
    status('example-status', '');
  }
  all('[data-example]').forEach(button => button.onclick = () => {
    chooseScene(button.dataset.example);
    $('example-one').focus({ preventScroll: true });
  });
  for (const id of ['example-one', 'example-two']) {
    $(id).onclick = () => {
      const correct = id === 'example-one';
      $('example-art').dataset.result = correct ? 'show' : 'hint';
      $('example-one').setAttribute('aria-pressed', String(correct));
      $('example-two').setAttribute('aria-pressed', String(!correct));
      status('example-status', correct ? example.right : example.hint);
      show('example-choices', true);
    };
  }
  chooseScene('car');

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
      answer: 2, explain: B('A fast change can signal a swing. The derivative term can ease the turn.', '差值变得快，可能快要摆过头。微分项可以减轻转向。')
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
  Lab.readAll(() => {
    const staticPairs = all('.robotics [data-zh], .robotics [data-zh-html]')
      .map(el => B(el.dataset.en ?? el.dataset.enHtml ?? el.textContent, el.dataset.zh ?? el.dataset.zhHtml));
    const slots = ['emptyBlock', ...Object.values(blockLabels)].flatMap(key =>
      [1, 2, 3].map(n => B(n + ' · ' + text[key].en, n + ' · ' + text[key].zh)));
    const counters = Array.from({ length: questions.length }, (_, i) =>
      B(ui.q.en.replace('{n}', i + 1).replace('{t}', questions.length),
        ui.q.zh.replace('{n}', i + 1).replace('{t}', questions.length)));
    const scores = Array.from({ length: questions.length + 1 }, (_, i) =>
      B(ui.done.en.replace('{s}', i).replace('{t}', questions.length),
        ui.done.zh.replace('{s}', i).replace('{t}', questions.length)));
    return both([
      ...staticPairs, ...Object.values(text), ...Object.values(examples).flatMap(Object.values),
      ...liveCopy.values(), ...slots, ...counters, ...scores, ui.right, ui.nextQ, ui.again, title, voice, ui.theme,
      ...fullScreen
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
      button.title = Lab.L(label);
      button.setAttribute('aria-label', Lab.L(label));
    }
    for (const [id, pair] of liveCopy) copy(id, pair);
    all('[data-robot-alt]').forEach(image => { image.alt = Lab.L(text[image.dataset.robotAlt + 'Alt']); });
    if (sketch) mat.setAttribute('aria-label', Lab.L(text.sketchName));
    renderTrack();
    renderTrials();
    showProgram();
    paintBalance();
    paintHeat();
  });
})();
