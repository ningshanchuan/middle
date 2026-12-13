(() => {
  'use strict';
  const $ = id => document.getElementById('md-' + id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const words = {
    puppet: pair('Puppet skeleton', '木偶骨架'),
    danceSkeleton: pair('Dance skeleton', '舞蹈骨架'),
    danceCaption: pair('Drag a ring to move the puppet. Switch characters to see the same dance.', '拖动圆环可以移动木偶。换个角色，看看它怎样跳同一支舞。'),
    sampleStart: pair('Try the timeline to hold a single pose.', '试着拖动时间轴，停在一个姿势上。'),
    pause: pair('Pause dance', '暂停舞蹈'),
    resume: pair('Resume dance', '继续跳舞'),
    playAgain: pair('Replay dance', '重播舞蹈'),
    puppetLive: pair('You’re moving the puppet. Play the clip to go back to the dance.', '现在由你操控木偶。播放片段，就能回到原来的舞蹈。'),
    live: pair('Camera skeleton', '摄像头骨架'),
    target: pair('Target pose', '目标舞姿'),
    robot: pair('Robot', '机器人'),
    panda: pair('Panda', '熊猫'),
    dancer: pair('Dancer', '舞者'),
    mirrorCaption: pair('Drag a ring. Watch the same body part move on the robot.', '拖动一个圆环，看看机器人的同一部位跟着动。'),
    cameraCaption: pair('Try a small wave. Watch the dots follow.', '轻轻挥挥手，看看哪些点跟着动。'),
    matchCaption: pair('Bring your rings toward the highlighted points.', '把你的圆环移向标出的目标点。'),
    matched: pair('You got it! The circled points line up.', '对上了！圈出来的点重合了。'),
    allMatched: pair('★ Three poses matched. The studio star is yours!', '三个舞姿都对上了。你赢得了舞台之星！'),
    noTrack: pair('Wait until the camera finds your shoulders and hips.', '等摄像头识别到肩部和髋部。'),
    lowTrack: pair('A target joint is hard to see. Try facing the camera.', '有个目标关节看不清。试试正对镜头。'),
    beatOn: pair('Start beat', '开始打拍子'),
    beatOff: pair('Stop beat', '停止打拍子'),
    record: pair('Record up to 10 seconds', '录制，最长 10 秒'),
    recordStop: pair('Finish recording', '结束录制'),
    play: pair('Replay recording', '回放录制'),
    sample: pair('Play sample', '播放示范'),
    nextFrame: pair('Show next pose', '显示下一个姿势'),
    previewNote: pair('Step through the stored poses at your own pace.', '按自己的节奏，一步步看录下的舞姿。'),
    takeStart: pair('Lift a hand or press play to follow the dance.', '抬一只手，或按播放键观看舞蹈。'),
    taking: pair('Recording joint positions. Try a short wave!', '正在记录关节位置。试着挥挥手！'),
    takeReady: pair('Recording ready. Replay it, then try another character.', '录制完成。先回放，再试试换个角色。'),
    takeEmpty: pair('No usable pose was captured. Try recording again.', '没有录到可用的舞姿。再试一次吧。'),
    takePlaying: pair('The character is dancing from stored joint positions.', '角色正按照录下的关节位置跳舞。'),
    takeFinished: pair('The clip ended. Try a different dancer next.', '片段播完了。接下来换个角色试试。'),
    takeCleared: pair('Take cleared from memory.', '录制片段已从内存中清除。'),
    cameraOff: pair('Camera off · Puppet ready', '摄像头已关闭 · 可以玩木偶'),
    request: pair('Waiting for camera permission…', '正在等待摄像头授权……'),
    loading: pair('Loading the pose model…', '正在加载姿态模型……'),
    cameraLive: pair('Camera on · Tracking joints on this device', '摄像头已开启 · 正在本机追踪关节'),
    cameraFrame: pair('Camera on · Adjust the device so your shoulders and hips are visible.', '摄像头已开启。调整设备，让肩部和髋部入镜。'),
    cameraWeak: pair('Camera on · Hollow dots mark points the camera is unsure about.', '摄像头已开启。空心圆点表示估计不准的部位。'),
    cameraDenied: pair('Camera access is blocked. You can still use the puppet.', '无法访问摄像头。你仍然可以用木偶。'),
    cameraUnavailable: pair('Camera mode needs a supported browser and a secure page. Try the puppet.', '摄像头模式需要支持的浏览器和安全网页。可以试试木偶。'),
    cameraError: pair('Camera mode could not start or stopped. The puppet is ready.', '摄像头模式未能启动或已中断。可以继续玩木偶。'),
    cancel: pair('Cancel camera setup', '取消摄像头设置'),
    stop: pair('Turn camera off', '关闭摄像头'),
    activities: pair('Studio activities', '实验室活动'),
    cast: pair('Choose a character', '选择角色'),
    jointPlaceholder: pair('Choose a body point', '选择身体部位'),
  };
  const bodyParts = {
    0: pair('Head', '头部'),
    5: pair('Hand on the left', '画面左侧的手'),
    6: pair('Hand on the right', '画面右侧的手'),
    11: pair('Foot on the left', '画面左侧的脚'),
    12: pair('Foot on the right', '画面右侧的脚'),
  };
  const directions = {
    left: part => pair(`${part.en}: try moving it left.`, `${part.zh}：往画面左边移一点。`),
    right: part => pair(`${part.en}: try moving it right.`, `${part.zh}：往画面右边移一点。`),
    up: part => pair(`${part.en}: try lifting it higher.`, `${part.zh}：再抬高一点。`),
    down: part => pair(`${part.en}: try lowering it.`, `${part.zh}：再放低一点。`),
  };
  const neutral = [[150,68],[117,113],[183,113],[98,148],[202,148],[101,188],[199,188],[128,181],[172,181],[112,225],[188,225],[100,270],[200,270]];
  const copyPose = pose => pose.map(point => [...point]);
  const limit = (value, min, max) => Math.max(min, Math.min(max, value));

  function bend(a, b, amount) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const d = Math.hypot(dx, dy) || 1;
    const curve = Math.max(0, 1 - d / 155) * amount / d;
    return [(a[0] + b[0]) / 2 - dy * curve, (a[1] + b[1]) / 2 + dx * curve];
  }

  function setPoint(pose, i, x, y) {
    pose[i] = [limit(x, 43, 257), limit(y, 42, 276)];
    if (i === 5) pose[3] = bend(pose[1], pose[5], 21);
    if (i === 6) pose[4] = bend(pose[2], pose[6], -21);
    if (i === 11) pose[9] = bend(pose[7], pose[11], 13);
    if (i === 12) pose[10] = bend(pose[8], pose[12], -13);
    return pose;
  }
  const at = points => {
    const pose = copyPose(neutral);
    points.forEach(([i,x,y]) => setPoint(pose, i, x, y));
    return pose;
  };
  const targets = [
    { name: pair('High five', '举手击掌'), prompt: pair('Raise the hand on the left toward the top ring.', '把画面左侧的手抬到上方圆环附近。'),
      pose: at([[5,81,66]]), joints: [5] },
    { name: pair('Wings', '展翅'), prompt: pair('Spread your hands at shoulder height.', '张开双手，与肩差不多高。'),
      pose: at([[5,56,113],[6,244,113]]), joints: [5,6] },
    { name: pair('Star', '星星'), prompt: pair('Open both arms high and move both feet outward.', '高举并张开双手，双脚向两侧打开。'),
      pose: at([[5,65,56],[6,235,56],[11,56,270],[12,244,270]]), joints: [5,6,11,12] },
  ];
  const wave = [[81,66], [55,82], [94,58], [81,66]];
  const sample = [neutral, targets[0].pose, targets[1].pose, targets[2].pose, targets[1].pose, neutral]
    .map((pose, i) => ({time: i * 1000, pose}));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const maxTake = 10000;
  let mode = 'record';
  let character = 'panda';
  let puppet = copyPose(neutral);
  let pickedJoint = null;
  let cameraPose = null;
  let activeCamera = null;
  let cameraState = 'cameraOff';
  let setupId = 0;
  let runtime;
  let gameIndex = 0;
  let matched = 0;
  let matchText = targets[0].prompt;
  let beatTimer = null;
  let beat = -1;
  let audio;
  let take = null;
  let recording = null;
  let playback = null;
  let demo = null;
  let takeText = words.sampleStart;
  let stageVisible = true;
  let frameId = 0;

  const lastText = new WeakMap();

  function setText(id, text) {
    const node = $(id);
    const value = Lab.L(text);
    if (lastText.get(node) === value) return;
    lastText.set(node, value);
    node.textContent = value;
  }

  const progressLabel = n => pair(n === 1 ? '1 second' : `${n} seconds`, `${n} 秒`);
  const poseCount = i => pair(`Pose ${i + 1} of ${targets.length}`, `第 ${i + 1} 个舞姿，共 ${targets.length} 个`);
  const durationOf = clip => Math.max(1, clip.at(-1).time);

  function timeUI(ms, length) {
    const timebar = $('timebar');
    timebar.max = Math.ceil(length / 100) / 10;
    timebar.value = Math.round(ms / 100) / 10;
    const value = progressLabel(Math.round(ms / 100) / 10);
    setText('time', value);
    if (timebar.getAttribute('aria-valuetext') !== Lab.L(value)) timebar.setAttribute('aria-valuetext', Lab.L(value));
  }

  function stateUI() {
    const cam = !!activeCamera;
    const settingUp = ['request', 'loading'].includes(cameraState);
    const isMatching = mode === 'match';
    const pose = targets[gameIndex];
    all('#md-modes button').forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
    all('#studio [data-panel]').forEach(panel => { panel.hidden = panel.dataset.panel !== mode; });
    all('#md-cast button').forEach(button => button.setAttribute('aria-pressed', button.dataset.character === character));
    $('modes').setAttribute('aria-label', Lab.L(words.activities));
    $('cast').setAttribute('aria-label', Lab.L(words.cast));
    setText('left-label', playback ? words.danceSkeleton : cam ? words.live : words.puppet);
    setText('right-label', isMatching ? words.target : words[mode === 'mirror' ? 'robot' : character]);
    setText('stage-caption', isMatching ? words.matchCaption
      : cam && !playback ? words.cameraCaption : mode === 'record' ? words.danceCaption : words.mirrorCaption);
    setText('pose-name', pose.name);
    setText('pose-prompt', pose.prompt);
    setText('pose-count', poseCount(gameIndex));
    setText('match-note', matchText);
    setText('beat', beatTimer ? words.beatOff : words.beatOn);
    $('beat').setAttribute('aria-pressed', !!beatTimer);
    $('next').hidden = matched <= gameIndex || matched === targets.length;
    $('retry').hidden = matched !== targets.length;
    all('#md-pose-progress span').forEach((chip, i) => {
      chip.textContent = i < matched ? '✓' : String(i + 1);
      chip.classList.toggle('matched', i < matched);
      chip.classList.toggle('current', i === gameIndex && i >= matched);
    });
    setText('record', recording ? words.recordStop : words.record);
    const atEnd = playback && playback.elapsed >= playback.length;
    const playLabel = reduced.matches ? words.nextFrame
      : playback && !playback.paused ? words.pause
        : atEnd ? words.playAgain : playback ? words.resume : take ? words.play : words.sample;
    setText('play', playLabel);
    $('stop-preview').hidden = !(reduced.matches && playback);
    setText('take-note', takeText);
    $('play').disabled = !!recording;
    $('timebar').disabled = !!recording;
    $('clear').hidden = !take || !!recording;
    $('demo').hidden = cam;
    $('key-help').hidden = cam;
    $('camera-options').hidden = cam || settingUp;
    $('camera-stop').hidden = !(cam || settingUp);
    setText('camera-stop', settingUp ? words.cancel : words.stop);
    setText('camera-state', words[cameraState]);
    const duration = playback?.length ?? durationOf(take || sample);
    const captureTime = recording ? limit(performance.now() - recording.start, 0, maxTake) : 0;
    timeUI(playback?.elapsed ?? captureTime, recording ? maxTake : duration);
  }

  function sourcePose() {
    return activeCamera ? cameraPose?.points || neutral : puppet;
  }

  function paint() {
    const pose = playback?.pose || demo?.pose || sourcePose();
    const weak = activeCamera && !playback ? cameraPose?.weak || neutral.map(() => true) : undefined;
    const target = targets[gameIndex];
    const guide = mode === 'match' && !activeCamera
      ? target.joints.map(i => target.pose[i]) : [];
    MotionStage.draw($('input'), pose, 'skeleton', weak, [], guide);
    const style = mode === 'match' ? 'target' : mode === 'mirror' ? 'robot' : character;
    const traces = playback?.clip === sample && !playback.paused
      ? [5, 6].map(joint => Array.from({length: 10}, (_, i) => {
        const time = Math.max(0, playback.elapsed - (10 - i) * 36);
        const [x, y] = clipPose(sample, time)[joint];
        return character === 'panda' ? [150 + (x - 150) * .94, 275 + (y - 275) * .90] : [x, y];
      })) : [];
    MotionStage.draw($('output'), mode === 'match' ? target.pose : pose, style, undefined, target.joints, [], traces);
    $('handles').hidden = !!activeCamera;
    if (!$('handles').hidden) {
      const scale = $('input').clientWidth / MotionStage.width;
      for (const handle of $('handles').children) {
        const [x,y] = pose[Number(handle.dataset.joint)];
        handle.style.transform = `translate(${x * scale}px, ${y * scale}px) translate(-50%, -50%)`;
      }
    }
  }

  function takeOver() {
    const pose = playback?.pose || demo?.pose;
    if (pose) puppet = copyPose(pose);
    if (playback) {
      takeText = words.puppetLive;
      playback = null;
      stateUI();
    }
    demo = null;
  }

  function movePuppet(index, x, y) {
    takeOver();
    setPoint(puppet, index, x, y);
    if (mode === 'match') comparePose();
    else paint();
  }

  function stagePoint(event) {
    const bounds = $('input').getBoundingClientRect();
    return [(event.clientX - bounds.left) * MotionStage.width / bounds.width,
      (event.clientY - bounds.top) * MotionStage.height / bounds.height];
  }

  function refresh() {
    stateUI();
    paint();
  }

  const keys = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  function makeHandles() {
    Object.entries(bodyParts).forEach(([key, title]) => {
      const index = Number(key);
      const handle = document.createElement('button');
      handle.className = 'md-handle';
      handle.type = 'button';
      handle.dataset.joint = key;
      let drag;
      handle.addEventListener('pointerdown', e => {
        if (e.button !== 0 || drag) return;
        const [x,y] = stagePoint(e);
        takeOver();
        drag = {x, y, moved: false, dx: puppet[index][0] - x, dy: puppet[index][1] - y};
        handle.setPointerCapture(e.pointerId);
        handle.classList.add('md-grab');
      });
      handle.addEventListener('pointermove', e => {
        if (!drag || !handle.hasPointerCapture(e.pointerId)) return;
        const [x,y] = stagePoint(e);
        if (drag.moved || Math.hypot(drag.x - x, drag.y - y) > 5) {
          drag.moved = true;
          movePuppet(index, x + drag.dx, y + drag.dy);
        }
      });
      handle.addEventListener('pointerup', event => {
        if (drag && !drag.moved && pickedJoint !== null && handle.hasPointerCapture(event.pointerId)) {
          movePuppet(pickedJoint, ...stagePoint(event));
        }
      });
      handle.addEventListener('lostpointercapture', () => {
        drag = null;
        handle.classList.remove('md-grab');
      });
      handle.addEventListener('keydown', e => {
        const direction = keys[e.key];
        if (!direction) return;
        e.preventDefault();
        takeOver();
        const step = e.shiftKey ? 16 : 5;
        const [x,y] = puppet[index];
        movePuppet(index, x + step * direction[0], y + step * direction[1]);
      });
      handle.addEventListener('click', e => {
        if (e.detail !== 0) return;
        takeOver();
        const [x,y] = puppet[index];
        movePuppet(index, x, y - 16);
      });
      Lab.onLang(() => handle.setAttribute('aria-label', Lab.L(title)));
      $('handles').append(handle);
    });
    const picker = $('joint-picker');
    picker.addEventListener('change', () => {
      pickedJoint = picker.value === '' ? null : Number(picker.value);
      for (const handle of $('handles').children) {
        handle.classList.toggle('md-picked', Number(handle.dataset.joint) === pickedJoint);
      }
    });
    $('input').addEventListener('click', event => {
      if (pickedJoint !== null && !activeCamera) {
        movePuppet(pickedJoint, ...stagePoint(event));
      }
    });
    Lab.onLang(() => {
      const choices = [['', words.jointPlaceholder], ...Object.entries(bodyParts)];
      picker.replaceChildren(...choices.map(([i, title]) => {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = Lab.L(title);
        return option;
      }));
      picker.value = pickedJoint ?? '';
    });
  }

  function comparePose() {
    if (matched > gameIndex) { paint(); return; }
    const target = targets[gameIndex];
    if (activeCamera && !cameraPose) matchText = words.noTrack;
    else if (activeCamera && target.joints.some(i => cameraPose.weak[i])) matchText = words.lowTrack;
    else {
      const pose = sourcePose();
      const differences = target.joints.map(i => {
        const dx = target.pose[i][0] - pose[i][0];
        const dy = target.pose[i][1] - pose[i][1];
        return {i, dx, dy, distance: Math.hypot(dx, dy)};
      });
      const far = differences.reduce((a,b) => a.distance >= b.distance ? a : b);
      if (far.distance <= (activeCamera ? 35 : 21)) {
        matched = gameIndex + 1;
        matchText = matched === targets.length ? words.allMatched : words.matched;
      } else {
        const direction = Math.abs(far.dx) > Math.abs(far.dy) ? (far.dx > 0 ? 'right' : 'left') : (far.dy > 0 ? 'down' : 'up');
        matchText = directions[direction](bodyParts[far.i]);
      }
    }
    refresh();
  }

  function renderBeat() {
    all('#md-beats span').forEach((chip, i) => {
      chip.classList.toggle('current', i === beat);
      chip.textContent = i === beat ? '●' : '·';
    });
  }

  function tickBeat() {
    beat = (beat + 1) % 4;
    renderBeat();
    if (!audio || audio.state !== 'running') return;
    const click = audio.createOscillator();
    const volume = audio.createGain();
    click.frequency.value = beat === 0 ? 520 : 360;
    const time = audio.currentTime;
    volume.gain.setValueAtTime(.028, time);
    volume.gain.exponentialRampToValueAtTime(.001, time + .065);
    click.connect(volume).connect(audio.destination);
    click.start(time);
    click.stop(time + .07);
  }

  function stopBeat() {
    clearInterval(beatTimer);
    beatTimer = null;
    beat = -1;
    renderBeat();
  }

  function newGame() {
    gameIndex = 0;
    matched = 0;
    matchText = targets[0].prompt;
  }

  function saveTake(now) {
    if (!recording) return;
    const elapsed = limit(now - recording.start, 0, maxTake);
    if (recording.frames.length) {
      const last = recording.frames.at(-1);
      if (elapsed > last.time) recording.frames.push({time: elapsed, pose: copyPose(last.pose)});
      take = recording.frames;
      takeText = words.takeReady;
    } else {
      takeText = words.takeEmpty;
    }
    recording = null;
    stateUI();
  }

  function clipPose(clip, elapsed) {
    const next = clip.findIndex(frame => frame.time > elapsed);
    if (next === -1) return clip.at(-1).pose;
    if (next === 0) return clip[0].pose;
    const a = clip[next - 1];
    const b = clip[next];
    const t = (elapsed - a.time) / (b.time - a.time);
    return MotionStage.mix(a.pose, b.pose, clip === sample ? t * t * (3 - 2 * t) : t);
  }

  function openClip(clip, elapsed = 0) {
    return {clip, length: durationOf(clip), elapsed, pose: clipPose(clip, elapsed),
      start: performance.now() - elapsed, paused: true, loop: false};
  }

  function startShowpiece() {
    playback = openClip(sample, 1000);
    playback.loop = true;
    playback.paused = reduced.matches;
    takeText = words.sampleStart;
    if (!playback.paused) schedule();
  }

  function animate(now) {
    frameId = 0;
    if (demo) {
      const poses = demo.poses;
      const position = limit((now - demo.start) / 275, 0, poses.length - 1);
      const i = Math.floor(position);
      const t = position - i;
      demo.pose = MotionStage.mix(poses[i], poses[Math.min(i + 1, poses.length - 1)], t * t * (3 - 2 * t));
      if (i === poses.length - 1) demo = null;
    }
    if (recording) {
      const elapsed = limit(now - recording.start, 0, maxTake);
      if (elapsed >= recording.last + 40 && (!activeCamera || (cameraPose && !cameraPose.weak.some(Boolean)))) {
        recording.frames.push({time: elapsed, pose: copyPose(sourcePose())});
        recording.last = elapsed;
      }
      timeUI(elapsed, maxTake);
      if (elapsed >= maxTake) saveTake(now);
    }
    if (playback && !playback.paused) {
      const elapsed = now - playback.start;
      playback.elapsed = playback.loop ? elapsed % playback.length : Math.min(playback.length, elapsed);
      playback.pose = clipPose(playback.clip, playback.elapsed);
      timeUI(playback.elapsed, playback.length);
      if (!playback.loop && playback.elapsed >= playback.length) {
        playback.paused = true;
        takeText = words.takeFinished;
        stateUI();
      }
    }
    paint();
    if (demo || recording || (playback && !playback.paused && stageVisible)) schedule();
  }

  function schedule() {
    if (!frameId && (stageVisible || demo || recording)) frameId = requestAnimationFrame(animate);
  }

  const cdn = 'https://cdn.jsdelivr.net/npm/';
  const scriptUrl = document.currentScript.src;
  const modelUrl = new URL('movenet/model.json', scriptUrl).href;
  function loadScript(path) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = cdn + path;
      script.crossOrigin = 'anonymous';
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error('Camera runtime unavailable')); };
      document.head.append(script);
    });
  }

  async function detectorForCamera() {
    if (!runtime) {
      runtime = (async () => {
        if (!window.tf) await loadScript('@tensorflow/tfjs@4.22.0/dist/tf.min.js');
        if (!window.poseDetection) await loadScript('@tensorflow-models/pose-detection@2.1.3/dist/pose-detection.min.js');
        await window.tf.ready();
      })().catch(error => { runtime = null; throw error; });
    }
    await runtime;
    const pd = window.poseDetection;
    return pd.createDetector(pd.SupportedModels.MoveNet, {
      modelType: pd.movenet.modelType.SINGLEPOSE_LIGHTNING,
      modelUrl,
      enableSmoothing: true,
    });
  }

  function unpack(keypoints) {
    if (!keypoints) return null;
    const selected = [0,5,6,7,8,9,10,11,12,13,14,15,16].map(i => keypoints[i]);
    if (selected.some(p => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) return null;
    const weak = selected.map(p => !Number.isFinite(p.score) || p.score < .28);
    if ([1,2,7,8].some(i => weak[i])) return null;
    const hip = [(selected[7].x + selected[8].x) / 2, (selected[7].y + selected[8].y) / 2];
    const shoulder = [(selected[1].x + selected[2].x) / 2, (selected[1].y + selected[2].y) / 2];
    const torso = Math.hypot(hip[0] - shoulder[0], hip[1] - shoulder[1]);
    if (torso < 12) return null;
    const scale = 68 / torso;
    const points = selected.map((p, i) => {
      if (weak[i]) return cameraPose?.points[i] || neutral[i];
      return [limit(150 - (p.x - hip[0]) * scale, 28, 272), limit(181 + (p.y - hip[1]) * scale, 30, 285)];
    });
    return {
      points: cameraPose ? MotionStage.mix(cameraPose.points, points, .63) : points,
      weak,
    };
  }

  function stopCamera(state = 'cameraOff', discardRecording = false) {
    const returnFocus = document.activeElement === $('camera-stop') && !document.hidden;
    setupId++;
    if (activeCamera && recording) {
      if (discardRecording) recording = null;
      else saveTake(performance.now());
    }
    const session = activeCamera;
    activeCamera = null;
    if (session) {
      session.stream.getTracks().forEach(track => track.stop());
      cancelAnimationFrame(session.frame);
      if (!session.busy) session.detector?.dispose();
    }
    $('camera-video').srcObject = null;
    cameraPose = null;
    cameraState = state;
    refresh();
    if (returnFocus) $('camera-options').querySelector('summary').focus();
  }

  async function cameraFrame(session, now) {
    if (session !== activeCamera) return;
    const video = $('camera-video');
    if (now - session.last > 52 && video.readyState >= 2 && session.videoTime !== video.currentTime) {
      session.busy = true;
      session.videoTime = video.currentTime;
      session.last = now;
      try {
        const poses = await session.detector.estimatePoses(video, undefined, now);
        if (session !== activeCamera) return;
        cameraPose = unpack(poses[0]?.keypoints);
        cameraState = !cameraPose ? 'cameraFrame' : cameraPose.weak.some(Boolean) ? 'cameraWeak' : 'cameraLive';
        setText('camera-state', words[cameraState]);
        if (mode === 'match') comparePose();
        else if (!frameId) paint();
      } catch {
        if (session === activeCamera) stopCamera('cameraError');
      } finally {
        session.busy = false;
        if (session !== activeCamera) session.detector.dispose();
      }
    }
    if (session === activeCamera) session.frame = requestAnimationFrame(time => cameraFrame(session, time));
  }

  async function startCamera() {
    if (!isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      stopCamera('cameraUnavailable');
      return;
    }
    if (recording) saveTake(performance.now());
    playback = null;
    demo = null;
    const id = ++setupId;
    cameraState = 'request';
    refresh();
    $('camera-stop').focus();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: {ideal:640}, height: {ideal:480}, frameRate: {ideal:24,max:30} },
        audio: false,
      });
      if (id !== setupId) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const session = {stream, detector: null, last: 0, frame: 0, busy: false, videoTime: -1};
      activeCamera = session;
      cameraState = 'loading';
      refresh();
      stream.getVideoTracks().forEach(track => track.addEventListener('ended', () => {
        if (session === activeCamera) stopCamera('cameraError');
      }));
      const video = $('camera-video');
      video.srcObject = stream;
      await video.play();
      if (id !== setupId) return;
      const detector = await detectorForCamera();
      if (id !== setupId) { detector.dispose(); return; }
      session.detector = detector;
      cameraState = 'cameraFrame';
      refresh();
      session.frame = requestAnimationFrame(time => cameraFrame(session, time));
    } catch (error) {
      if (id !== setupId) return;
      stopCamera(['NotAllowedError', 'SecurityError'].includes(error.name) ? 'cameraDenied' : 'cameraError');
    }
  }

  Lab.ready(() => {
    makeHandles();
    all('#md-modes button').forEach(button => button.addEventListener('click', () => {
      if (mode === button.dataset.mode) return;
      saveTake(performance.now());
      stopBeat();
      takeOver();
      mode = button.dataset.mode;
      if (mode === 'match') {
        puppet = copyPose(neutral);
        comparePose();
      } else refresh();
    }));
    $('reset').onclick = () => {
      stopBeat();
      puppet = copyPose(neutral);
      pickedJoint = null;
      $('joint-picker').value = '';
      for (const handle of $('handles').children) handle.classList.remove('md-picked');
      take = recording = playback = demo = null;
      takeText = words.takeStart;
      character = 'panda';
      mode = 'record';
      newGame();
      stopCamera();
      $('camera-options').open = false;
      $('beat-options').open = false;
      $('record-options').open = false;
      $('key-help').open = false;
      startShowpiece();
      refresh();
    };
    $('demo').onclick = () => {
      if (reduced.matches) {
        const next = puppet[5][1] > 100 ? wave[0] : neutral[5];
        movePuppet(5, ...next);
      } else {
        const start = demo?.pose || puppet;
        const poses = [start, ...wave.map(([x,y]) => setPoint(copyPose(puppet), 5, x, y)), puppet];
        demo = {start: performance.now(), pose: start, poses};
        schedule();
      }
    };
    $('next').onclick = () => {
      gameIndex++;
      matchText = targets[gameIndex].prompt;
      $('pose-name').focus({preventScroll: true});
      comparePose();
    };
    $('retry').onclick = () => {
      puppet = copyPose(neutral);
      newGame();
      $('pose-name').focus({preventScroll: true});
      comparePose();
    };
    $('beat').onclick = () => {
      if (beatTimer) stopBeat();
      else {
        try {
          const Audio = window.AudioContext || window.webkitAudioContext;
          if (Audio) {
            audio ??= new Audio();
            audio.resume().catch(() => {});
          }
        } catch {}
        tickBeat();
        beatTimer = setInterval(tickBeat, 1000);
      }
      stateUI();
    };
    $('beat-options').addEventListener('toggle', () => {
      if (!$('beat-options').open && beatTimer) {
        stopBeat();
        stateUI();
      }
    });
    $('record').onclick = () => {
      if (recording) saveTake(performance.now());
      else {
        takeOver();
        const valid = !activeCamera || (cameraPose && !cameraPose.weak.some(Boolean));
        recording = {start: performance.now(), frames: valid ? [{time: 0, pose: copyPose(sourcePose())}] : [], last: 0};
        takeText = words.taking;
        schedule();
      }
      refresh();
    };
    $('play').onclick = () => {
      if (reduced.matches) {
        const clip = take || sample;
        const length = durationOf(clip);
        const nextTime = playback && playback.elapsed < length ? Math.min(length, playback.elapsed + length / 5) : 0;
        playback = openClip(clip, nextTime);
        takeText = words.previewNote;
      } else if (playback && !playback.paused) {
        playback.paused = true;
        takeText = words.sampleStart;
      } else {
        const clip = take || sample;
        if (!playback || playback.elapsed >= playback.length) playback = openClip(clip);
        playback.paused = false;
        playback.start = performance.now() - playback.elapsed;
        takeText = words.takePlaying;
        schedule();
      }
      refresh();
    };
    $('timebar').addEventListener('input', () => {
      const clip = take || sample;
      const time = Math.min(durationOf(clip), $('timebar').valueAsNumber * 1000);
      playback = openClip(clip, time);
      takeText = words.previewNote;
      stateUI();
      paint();
    });
    $('stop-preview').onclick = () => {
      takeOver();
      paint();
      $('play').focus();
    };
    reduced.addEventListener('change', () => {
      if (reduced.matches && demo) takeOver();
      if (playback && reduced.matches) {
        playback.paused = true;
        takeText = words.previewNote;
      }
      refresh();
    });
    $('clear').onclick = () => {
      take = playback = null;
      takeText = words.takeCleared;
      refresh();
      $('record').focus({preventScroll:true});
    };
    all('#md-cast button').forEach(button => button.addEventListener('click', () => {
      character = button.dataset.character;
      refresh();
    }));
    $('camera-start').onclick = startCamera;
    $('camera-stop').onclick = () => stopCamera();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      stopBeat();
      if (playback) playback.paused = true;
      if (cameraState !== 'cameraOff') stopCamera();
      else stateUI();
    });
    window.addEventListener('pagehide', () => {
      stopBeat();
      take = recording = playback = demo = null;
      takeText = words.takeStart;
      stopCamera('cameraOff', true);
    });
    if (window.ResizeObserver) new ResizeObserver(paint).observe($('input').parentElement);
    else window.addEventListener('resize', paint);
    $('pose-name').tabIndex = -1;
    if (window.IntersectionObserver) {
      new IntersectionObserver(([entry]) => {
        stageVisible = entry.isIntersecting;
        if (!playback || playback.paused) return;
        if (stageVisible) {
          playback.start = performance.now() - playback.elapsed;
          schedule();
        } else if (!demo && !recording) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
      }).observe($('input'));
    }
    startShowpiece();
    renderBeat();
    Lab.onLang(refresh);
  });

  const speech = [
    ...Object.values(words), ...Object.values(bodyParts), ...targets.flatMap(({name, prompt}) => [name, prompt]),
    ...targets.map((_, i) => poseCount(i)),
    ...Array.from({length: 101}, (_, i) => progressLabel(i / 10)),
    ...Object.entries(bodyParts).filter(([key]) => key !== '0').flatMap(([, part]) => Object.values(directions).map(hint => hint(part))),
  ].flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => speech);
})();
