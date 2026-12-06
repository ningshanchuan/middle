(() => {
  'use strict';
  const $ = id => document.getElementById('md-' + id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({en, zh});
  const words = {
    puppet: pair('Puppet', '木偶'),
    live: pair('Camera skeleton', '摄像头骨架'),
    target: pair('Target pose', '目标舞姿'),
    robot: pair('Robot', '机器人'),
    panda: pair('Panda', '熊猫'),
    dancer: pair('Dancer', '舞者'),
    mirrorCaption: pair('Drag a ring. Which part of the robot moves with it?', '拖一个圆环。机器人哪个部位跟着动？'),
    cameraCaption: pair('Try a small wave. Watch the dots follow.', '轻轻挥挥手，看看哪些点跟着动。'),
    matchCaption: pair('Look at the rings on the right. Where should yours go?', '看看右图的圆环。你的圆环该放在哪里？'),
    guideCaption: pair('Try moving your rings into the dashed circles.', '试着把圆环移到虚线圈里。'),
    takeCaption: pair('Watch for the same gesture on both sides.', '找找两边有没有做同一个动作。'),
    freshMatch: pair('Try it, then check your pose.', '摆好后，点一下「检查舞姿」。'),
    matching: pair('Hold that pose for the next beat.', '保持这个姿势，等下一拍。'),
    matched: pair('You got it! The circled points line up.', '对上了！圈出来的点重合了。'),
    allMatched: pair('Three poses matched. You earned the studio star!', '三个舞姿都对上了。你赢得了舞台之星！'),
    noTrack: pair('Wait until the camera finds your shoulders and hips.', '等摄像头识别到肩部和髋部。'),
    lowTrack: pair('A target joint is hard to see. Try facing the camera.', '有个目标关节看不清。试试正对镜头。'),
    beatOn: pair('Start beat', '开始打拍子'),
    beatOff: pair('Stop beat', '停止打拍子'),
    record: pair('Record up to 10 seconds', '录制，最长 10 秒'),
    recordStop: pair('Finish recording', '结束录制'),
    play: pair('Replay recording', '回放录制'),
    sample: pair('Play sample', '播放示范'),
    playStop: pair('Stop replay', '停止回放'),
    preview: pair('Preview the dance in steps', '分步预览舞蹈'),
    previewTake: pair('Preview your recording in steps', '分步预览录制'),
    nextFrame: pair('Show next pose', '显示下一个姿势'),
    endPreview: pair('Back to the stage', '回到舞台'),
    previewNote: pair('Step through the stored poses at your own pace.', '按自己的节奏，一步步看录下的舞姿。'),
    takeStart: pair('What does the robot do after the wave?', '机器人挥手之后，会做什么？'),
    taking: pair('Recording joint positions. Try a short wave!', '正在记录关节位置。试着挥挥手！'),
    takeReady: pair('Recording ready. Replay it, then try another character.', '录制完成。先回放，再试试换个角色。'),
    takeEmpty: pair('No usable pose was captured. Try recording again.', '没有录到可用的舞姿。再试一次吧。'),
    takePlaying: pair('The character is dancing from stored joint positions.', '角色正按照录下的关节位置跳舞。'),
    takeFinished: pair('The clip ended. Try a different dancer next.', '片段播完了。接下来换个角色试试。'),
    pickPanda: pair('Your guess is in. Pick the panda to test it.', '猜好了。选熊猫验证一下。'),
    replayPanda: pair('The panda is ready. Replay the clip to test your guess.', '熊猫准备好了。回放片段，验证你的猜想。'),
    sameTiming: pair('You called it! The panda uses the same moves and timing.', '猜对了！熊猫的动作和节奏都一样。'),
    surpriseTiming: pair('Surprise! The panda uses the same moves and timing.', '想不到吧！熊猫的动作和节奏都一样。'),
    takeCleared: pair('Take cleared from memory.', '录制片段已从内存中清除。'),
    shortTime: pair('Under 1 second', '不到 1 秒'),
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
  let mode = 'mirror';
  let character = 'robot';
  let puppet = copyPose(neutral);
  let mirrorPlayed = false;
  let pickedJoint = null;
  let cameraPose = null;
  let activeCamera = null;
  let cameraState = 'cameraOff';
  let setupId = 0;
  let runtime;
  let gameIndex = 0;
  let matched = 0;
  let matchText = words.freshMatch;
  let showGuide = false;
  let beatUnlocked = false;
  let beatTimer = null;
  let beat = -1;
  let waiting = false;
  let audio;
  let take = null;
  let recording = null;
  let playback = null;
  let demo = null;
  let takeText = words.takeStart;
  let seenClip = false;
  let timingGuess = null;
  let verifiedTiming = false;
  let frameId = 0;

  function setText(id, text) {
    const value = Lab.L(text);
    if ($(id).textContent !== value) $(id).textContent = value;
  }

  const progressLabel = n => pair(n === 1 ? '1 second' : `${n} seconds`, `${n} 秒`);
  const poseCount = i => pair(`Pose ${i + 1} of ${targets.length}`, `第 ${i + 1} 个舞姿，共 ${targets.length} 个`);

  function timeUI(ms, length) {
    $('timebar').max = Math.max(1, length) / 1000;
    $('timebar').value = ms / 1000;
    setText('time', ms > 0 && ms < 1000 ? words.shortTime : progressLabel(Math.floor(ms / 1000)));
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
    $('left-label').textContent = Lab.L(cam ? words.live : words.puppet);
    $('right-label').textContent = Lab.L(isMatching ? words.target : words[mode === 'mirror' ? 'robot' : character]);
    setText('stage-caption', isMatching ? (showGuide && !cam ? words.guideCaption : words.matchCaption)
      : mode === 'record' ? words.takeCaption : cam ? words.cameraCaption : words.mirrorCaption);
    setText('pose-name', pose.name);
    setText('pose-prompt', pose.prompt);
    setText('pose-count', poseCount(gameIndex));
    setText('match-note', matchText);
    $('mirror-why').hidden = !mirrorPlayed;
    $('beat-options').hidden = !beatUnlocked;
    setText('beat', beatTimer ? words.beatOff : words.beatOn);
    $('beat').setAttribute('aria-pressed', !!beatTimer);
    $('check').setAttribute('aria-disabled', waiting || matched > gameIndex);
    $('next').hidden = matched <= gameIndex || matched === targets.length;
    $('retry').hidden = matched !== targets.length;
    all('#md-pose-progress span').forEach((chip, i) => {
      chip.textContent = i < matched ? '✓' : String(i + 1);
      chip.classList.toggle('matched', i < matched);
      chip.classList.toggle('current', i === gameIndex && i >= matched);
    });
    setText('record', recording ? words.recordStop : words.record);
    const playLabel = playback?.manual
      ? (playback.elapsed < playback.length ? words.nextFrame : words.endPreview)
      : playback ? words.playStop
        : reduced.matches ? (take ? words.previewTake : words.preview)
          : take ? words.play : words.sample;
    setText('play', playLabel);
    $('stop-preview').hidden = !playback?.manual || playback.elapsed >= playback.length;
    $('take').hidden = !(take || recording || playback);
    $('timing-guess').hidden = !seenClip || !!recording || verifiedTiming;
    $('cast').hidden = !timingGuess || !!recording;
    $('take-why').hidden = !verifiedTiming;
    all('[data-timing]').forEach(button => button.setAttribute('aria-pressed', button.dataset.timing === timingGuess));
    setText('take-note', takeText);
    $('play').disabled = !!recording;
    $('clear').hidden = !take || !!recording;
    $('demo').hidden = cam;
    $('key-help').hidden = cam || !!playback;
    $('camera-options').hidden = cam || settingUp;
    $('camera-stop').hidden = !(cam || settingUp);
    setText('camera-stop', settingUp ? words.cancel : words.stop);
    setText('camera-state', words[cameraState]);
    const duration = playback?.length ?? take?.at(-1).time ?? maxTake;
    const captureTime = recording ? limit(performance.now() - recording.start, 0, maxTake) : 0;
    timeUI(playback?.elapsed ?? (take && !recording ? duration : captureTime), recording ? maxTake : duration);
  }

  function sourcePose() {
    return activeCamera ? cameraPose?.points || neutral : puppet;
  }

  function paint() {
    const pose = playback?.pose || demo?.pose || sourcePose();
    const weak = activeCamera && !playback ? cameraPose?.weak || neutral.map(() => true) : undefined;
    const target = targets[gameIndex];
    const guide = mode === 'match' && showGuide && !activeCamera
      ? target.joints.map(i => target.pose[i]) : [];
    MotionStage.draw($('input'), pose, 'skeleton', weak, [], guide);
    const style = mode === 'match' ? 'target' : mode === 'mirror' ? 'robot' : character;
    MotionStage.draw($('output'), mode === 'match' ? target.pose : pose, style, undefined, target.joints);
    $('handles').hidden = !!activeCamera || !!playback;
    if (!$('handles').hidden) {
      for (const handle of $('handles').children) {
        const [x,y] = pose[Number(handle.dataset.joint)];
        handle.style.left = 100 * x / MotionStage.width + '%';
        handle.style.top = 100 * y / MotionStage.height + '%';
      }
    }
  }

  function revealSkeleton() {
    mirrorPlayed = true;
    $('mirror-why').hidden = false;
  }

  function movePuppet(index, x, y) {
    if (demo) puppet = copyPose(demo.pose);
    demo = null;
    setPoint(puppet, index, x, y);
    if (mode === 'mirror') revealSkeleton();
    paint();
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
        if (demo) puppet = copyPose(demo.pose);
        demo = null;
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
        if (demo) puppet = copyPose(demo.pose);
        demo = null;
        const step = e.shiftKey ? 16 : 5;
        const [x,y] = puppet[index];
        movePuppet(index, x + step * direction[0], y + step * direction[1]);
      });
      handle.addEventListener('click', e => {
        if (e.detail !== 0) return;
        if (demo) puppet = copyPose(demo.pose);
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
      if (pickedJoint !== null && !activeCamera && !playback) {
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

  function judge() {
    waiting = false;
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
        beatUnlocked = true;
        showGuide = false;
        matchText = matched === targets.length ? words.allMatched : words.matched;
      } else {
        showGuide = true;
        const direction = Math.abs(far.dx) > Math.abs(far.dy) ? (far.dx > 0 ? 'right' : 'left') : (far.dy > 0 ? 'down' : 'up');
        matchText = directions[direction](bodyParts[far.i]);
      }
    }
    refresh();
    if (!$('next').hidden) $('next').focus({preventScroll:true});
    if (!$('retry').hidden) $('retry').focus({preventScroll:true});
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
    if (waiting) judge();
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
    if (waiting) matchText = words.freshMatch;
    waiting = false;
    renderBeat();
  }

  function newGame() {
    gameIndex = 0;
    matched = 0;
    waiting = false;
    matchText = words.freshMatch;
    showGuide = false;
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

  function finishPlayback() {
    playback = null;
    seenClip = true;
    if (character === 'panda' && timingGuess && !verifiedTiming) {
      verifiedTiming = true;
      takeText = timingGuess === 'same' ? words.sameTiming : words.surpriseTiming;
    } else {
      takeText = verifiedTiming ? words.takeReady : words.takeFinished;
    }
    refresh();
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
    if (playback && !playback.manual) {
      playback.elapsed = Math.min(playback.length, now - playback.start);
      playback.pose = clipPose(playback.clip, playback.elapsed);
      timeUI(playback.elapsed, playback.length);
      if (playback.elapsed >= playback.length) finishPlayback();
    }
    paint();
    if (demo || recording || (playback && !playback.manual)) schedule();
  }

  function schedule() {
    if (!frameId) frameId = requestAnimationFrame(animate);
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
        if (cameraPose && mode === 'mirror') revealSkeleton();
        setText('camera-state', words[cameraState]);
        if (!frameId) paint();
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
      demo = null;
      playback = null;
      mode = button.dataset.mode;
      refresh();
    }));
    $('reset').onclick = () => {
      stopBeat();
      puppet = copyPose(neutral);
      mirrorPlayed = false;
      pickedJoint = null;
      $('joint-picker').value = '';
      for (const handle of $('handles').children) handle.classList.remove('md-picked');
      take = recording = playback = demo = null;
      takeText = words.takeStart;
      seenClip = false;
      timingGuess = null;
      verifiedTiming = false;
      beatUnlocked = false;
      character = 'robot';
      mode = 'mirror';
      newGame();
      stopCamera();
      $('camera-options').open = false;
      $('beat-options').open = false;
      $('record-options').open = false;
      $('key-help').open = false;
    };
    $('demo').onclick = () => {
      revealSkeleton();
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
    $('check').onclick = () => {
      if (waiting || matched > gameIndex) return;
      if (beatTimer) {
        waiting = true;
        matchText = words.matching;
        stateUI();
      } else judge();
    };
    $('next').onclick = () => {
      gameIndex++;
      showGuide = false;
      matchText = words.freshMatch;
      refresh();
      $('check').focus({preventScroll:true});
    };
    $('retry').onclick = () => {
      newGame();
      refresh();
      $('check').focus({preventScroll:true});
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
        playback = null;
        const valid = !activeCamera || (cameraPose && !cameraPose.weak.some(Boolean));
        recording = {start: performance.now(), frames: valid ? [{time: 0, pose: copyPose(sourcePose())}] : [], last: 0};
        takeText = words.taking;
        schedule();
      }
      refresh();
    };
    $('play').onclick = () => {
      if (playback?.manual) {
        if (playback.elapsed >= playback.length) {
          finishPlayback();
        } else {
          playback.elapsed = Math.min(playback.length, playback.elapsed + playback.length / 4);
          playback.pose = clipPose(playback.clip, playback.elapsed);
        }
      } else if (playback) {
        playback = null;
        seenClip = true;
        takeText = words.takeFinished;
      } else {
        const clip = take || sample;
        playback = {clip, start: performance.now(), length: Math.max(1, clip.at(-1).time),
          pose: clip[0].pose, elapsed: 0, manual: reduced.matches};
        takeText = reduced.matches ? words.previewNote : words.takePlaying;
        if (!playback.manual) schedule();
      }
      refresh();
    };
    $('stop-preview').onclick = () => {
      playback = null;
      seenClip = true;
      takeText = words.takeFinished;
      refresh();
      $('play').focus();
    };
    reduced.addEventListener('change', () => {
      if (reduced.matches && demo) {
        puppet = copyPose(demo.pose);
        demo = null;
      }
      if (playback && reduced.matches) {
        playback.manual = true;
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
    all('[data-timing]').forEach(button => button.addEventListener('click', () => {
      timingGuess = button.dataset.timing;
      takeText = words.pickPanda;
      refresh();
    }));
    all('#md-cast button').forEach(button => button.addEventListener('click', () => {
      character = button.dataset.character;
      if (!verifiedTiming) takeText = character === 'panda'
        ? (playback?.manual ? words.previewNote : playback ? words.takePlaying : words.replayPanda)
        : words.pickPanda;
      refresh();
    }));
    $('camera-start').onclick = startCamera;
    $('camera-stop').onclick = () => stopCamera();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      stopBeat();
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
    renderBeat();
    Lab.onLang(refresh);
  });

  const speech = [
    ...Object.values(words), ...Object.values(bodyParts), ...targets.flatMap(({name, prompt}) => [name, prompt]),
    ...targets.map((_, i) => poseCount(i)),
    ...Array.from({length: 11}, (_, i) => progressLabel(i)),
    ...Object.entries(bodyParts).filter(([key]) => key !== '0').flatMap(([, part]) => Object.values(directions).map(hint => hint(part))),
  ].flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  Lab.readAll(() => speech);
})();
