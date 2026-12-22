(() => {
  const { $, $$, L } = Lab;
  const { scene, review } = DramaArt;
  const spoken = [];
  const pair = (en, zh) => {
    const value = { en, zh };
    spoken.push(value);
    return value;
  };
  const lastText = new WeakMap();
  const local = (node, value) => {
    const text = L(value);
    if (lastText.get(node) === text) return;
    node.textContent = text;
    lastText.set(node, text);
  };
  const el = (tag, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };
  const button = (cls, text) => {
    const node = el('button', cls);
    node.type = 'button';
    if (text) local(node, text);
    return node;
  };
  const setPressed = (node, active) => node.setAttribute('aria-pressed', String(active));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const beats = {
    hook: {
      label: pair('Hook', '开头钩子'),
      action: pair('A line lights up.', '脚下亮起一道光。'),
      caption: pair('Pip freezes. A light races along the platform.', '皮皮站住了。一道光沿着站台飞快掠过。'),
      options: { shot: 'wide', angle: 'eye', mood: 'surprised' }
    },
    setup: {
      label: pair('Setup', '铺垫'),
      action: pair('Pip needs a ride home.', '皮皮想坐车回家。'),
      caption: pair('Pip needs a ride home. The last train has left.', '皮皮想坐车回家，可末班车已经开走了。'),
      options: { shot: 'wide', angle: 'eye', mood: 'calm' }
    },
    twist: {
      label: pair('Twist', '转折'),
      action: pair('A train arrives anyway.', '竟然又来了一辆车。'),
      caption: pair('A train pulls in. It isn’t on the schedule.', '一辆列车进站了。时刻表上没有这班车。'),
      options: { shot: 'wide', angle: 'low', mood: 'worried' }
    },
    end: {
      label: pair('Cliffhanger', '悬念结尾'),
      action: pair('The door opens. Cut!', '车门刚开，画面就切断了！'),
      caption: pair('The door opens. A signal blinks inside. Cut!', '车门开了。里面有个信号闪了一下。突然切断！'),
      options: { shot: 'shoulder', angle: 'eye', mood: 'worried' }
    }
  };
  const initialOrder = ['hook', 'setup', 'twist', 'end'];
  const timing = [0, 3, 18, 42, 60];
  const ranges = timing.slice(0, -1).map((start, i) => pair(
    start + '–' + timing[i+1] + ' seconds', '第 ' + start + '–' + timing[i+1] + ' 秒'
  ));
  const selectedNote = pair('Select another card to swap their places.', '再选一张，交换两张卡片的位置。');
  const swapNote = pair('Cards swapped. Your storyboard follows this order.', '已交换卡片。下方分镜会按这个顺序播放。');
  const resetBeatNote = pair('The reel’s original order is restored.', '已恢复片段原来的顺序。');

  function group(host, choices, picked, choose) {
    const controls = Object.entries(choices).map(([key, label]) => {
      const control = button('drama-btn');
      control.addEventListener('click', () => choose(key));
      host.append(control);
      return { control, label, key };
    });
    return (translate = false) => controls.forEach(({ control, label, key }) => {
      if (translate) local(control, label);
      setPressed(control, key === picked());
    });
  }

  const openingCanvas = $('#opening-frame');
  const openingNote = $('#opening-note');
  const openingScrub = $('#opening-scrub');
  const openingPlay = $('#play-opening');
  const openingClock = $('#opening-clock');
  const reelLength = Number(openingScrub.max);
  const reelCuts = [
    { at: 0, beat: 'hook', shot: 'wide', mood: 'surprised',
      caption: pair(openingNote.dataset.en, openingNote.dataset.zh) },
    { at: 3, beat: 'setup', shot: 'close', mood: 'worried',
      caption: pair('Pip has missed the last train.', '皮皮错过了末班车。') },
    { at: 5.4, beat: 'twist', shot: 'wide', mood: 'surprised',
      caption: pair('A train arrives anyway. Watch its lit windows slide into view.', '一辆怪车进站了。看一扇扇亮窗滑进画面。') },
    { at: 8.6, beat: 'end', shot: 'shoulder', mood: 'worried',
      caption: pair('The doors open. Watch for a signal in the doorway.', '车门开了。留意门里闪过的信号。') }
  ];
  const reelPause = pair('Pause', '暂停');
  const reelPlay = pair('Play', '播放');
  const reelSeconds = Array.from({ length: reelLength + 1 }, (_, s) => pair(
    s + ' of ' + reelLength + ' seconds', '第 ' + s + ' 秒，共 ' + reelLength + ' 秒'
  ));
  delete openingNote.dataset.zh;
  delete openingPlay.dataset.zh;
  let reelAt = motion.matches ? 10.8 : 0;
  let reelOn = !motion.matches;
  let reelVisible = true;
  let reelFrame = 0;
  let reelTick = null;
  function drawOpening() {
    const cut = reelCuts.findLast(item => reelAt >= item.at);
    scene(openingCanvas, { ...cut, time: reelAt - cut.at, cinematic: true });
    local(openingNote, cut.caption);
    local(openingPlay, reelOn ? reelPause : reelPlay);
    const second = Math.floor(reelAt);
    const digits = '0:' + String(second).padStart(2, '0') + ' / 0:12';
    if (openingClock.value !== digits) openingClock.value = digits;
    const valueText = L(reelSeconds[second]);
    if (openingScrub.getAttribute('aria-valuetext') !== valueText) openingScrub.setAttribute('aria-valuetext', valueText);
  }
  function tickOpening(now) {
    if (reelTick !== null) reelAt = (reelAt + Math.min(now - reelTick, 80) / 1000) % reelLength;
    reelTick = now;
    openingScrub.value = reelAt;
    drawOpening();
    reelFrame = requestAnimationFrame(tickOpening);
  }
  function syncOpening() {
    cancelAnimationFrame(reelFrame);
    reelTick = null;
    drawOpening();
    if (reelOn && reelVisible && !document.hidden) reelFrame = requestAnimationFrame(tickOpening);
  }
  openingScrub.value = reelAt;
  openingScrub.addEventListener('input', () => {
    reelOn = false;
    reelAt = Number(openingScrub.value);
    syncOpening();
  });
  openingPlay.addEventListener('click', () => {
    if (!reelOn && reelAt === reelLength) reelAt = 0;
    reelOn = !reelOn;
    syncOpening();
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      reelVisible = entry.isIntersecting;
      syncOpening();
    });
    observer.observe(openingCanvas);
  }
  document.addEventListener('visibilitychange', syncOpening);
  motion.addEventListener('change', () => {
    if (!motion.matches) return;
    reelOn = false;
    syncOpening();
  });

  let order = [...initialOrder];
  let selectedBeat = null;
  let beatAnnouncement = null;
  const beatScale = $('#beat-scale');
  const beatGrid = $('#beat-grid');
  const slots = ranges.map((range, i) => {
    const mark = el('i');
    mark.style.flexGrow = timing[i+1] - timing[i];
    beatScale.append(mark);
    const slot = el('div', 'beat-slot');
    const time = el('span');
    const card = button('beat-card');
    card.draggable = true;
    const thumb = el('canvas');
    thumb.width = 260;
    thumb.height = 155;
    thumb.setAttribute('aria-hidden', 'true');
    const title = el('span', 'beat-name');
    const action = el('strong', 'beat-action');
    card.append(thumb, action, title);
    slot.append(time, card);
    beatGrid.append(slot);
    card.addEventListener('click', () => {
      if (selectedBeat !== null && selectedBeat !== i) {
        swapBeats(selectedBeat, i);
      } else {
        selectedBeat = selectedBeat === i ? null : i;
        beatAnnouncement = selectedBeat === null ? null : selectedNote;
        updateBeatSelection();
      }
    });
    card.addEventListener('dragstart', event => {
      selectedBeat = i;
      beatAnnouncement = selectedNote;
      updateBeatSelection();
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/x-drama-beat', String(i));
    });
    card.addEventListener('dragover', event => {
      if (!event.dataTransfer.types.includes('text/x-drama-beat')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      card.classList.toggle('drop-target', selectedBeat !== i);
    });
    card.addEventListener('dragleave', () => card.classList.remove('drop-target'));
    card.addEventListener('dragend', () => {
      clearDropTargets();
      selectedBeat = null;
      if (beatAnnouncement === selectedNote) beatAnnouncement = null;
      updateBeatSelection();
    });
    card.addEventListener('drop', event => {
      const source = event.dataTransfer.getData('text/x-drama-beat');
      if (!/^[0-3]$/.test(source)) return;
      event.preventDefault();
      if (Number(source) !== i) swapBeats(Number(source), i);
      clearDropTargets();
    });
    return { mark, time, range, card, thumb, title, action };
  });
  function clearDropTargets() {
    slots.forEach(({ card }) => card.classList.remove('drop-target'));
  }
  function updateBeatSelection() {
    slots.forEach(({ card }, i) => setPressed(card, i === selectedBeat));
    local($('#beat-hint'), beatAnnouncement || '');
  }
  function updateBeats() {
    updateBeatSelection();
    slots.forEach(({ mark, range, time, card, title, action, thumb }, i) => {
      const id = order[i];
      mark.dataset.beat = card.dataset.beat = id;
      local(time, range);
      local(title, beats[id].label);
      local(action, beats[id].action);
      card.setAttribute('aria-label', L(range) + '. ' + L(beats[id].action) + ' ' + L(beats[id].label) + '.');
      scene(thumb, { beat: id, time: 2.8, mood: beats[id].options.mood });
    });
  }
  function swapBeats(from, to) {
    [order[from], order[to]] = [order[to], order[from]];
    selectedBeat = null;
    beatAnnouncement = swapNote;
    updateBeats();
    seekPanel(panel);
  }
  $('#reset-beats').addEventListener('click', () => {
    order = [...initialOrder];
    selectedBeat = null;
    beatAnnouncement = resetBeatNote;
    updateBeats();
    seekPanel(0);
  });

  const shotLabels = {
    wide: pair('Wide', '全景'),
    close: pair('Close-up', '特写'),
    shoulder: pair('Over the shoulder', '过肩镜头')
  };
  const shotNotes = {
    wide: pair('This wide shot fits more of the station. Look how small Pip seems.', '这个全景拍进了更多站台。看看皮皮显得多小。'),
    close: pair('A close-up shows small changes in Pip’s face. Watch those eyes.', '特写能看清皮皮表情的小变化。留意它的眼睛。'),
    shoulder: pair('Look past Pip’s shoulder to see what Pip sees.', '越过皮皮的肩膀，看看它看向哪里。')
  };
  const hiddenFace = pair('Pip faces away here. Try a close-up to see the new expression.', '皮皮背对镜头。试试特写，就能看到新表情。');
  const angles = {
    eye: pair('Eye level', '平视'),
    low: pair('Look up', '仰拍'),
    high: pair('Look down', '俯拍')
  };
  const faces = {
    calm: pair('Calm', '平静'),
    surprised: pair('Surprised', '惊讶'),
    worried: pair('Worried', '担心')
  };
  const angleNotes = {
    eye: pair('This view meets Pip at eye level.', '平视就像和皮皮面对面。'),
    low: pair('Looking up puts more sky behind Pip.', '仰拍时，皮皮身后的天空更多了。'),
    high: pair('Looking down puts more floor in view.', '俯拍时，画面里的地面更多了。')
  };
  const faceNotes = {
    calm: pair('Look at the small smile. Pip seems ready to wait.', '留意皮皮的微笑。它好像并不着急。'),
    surprised: pair('Pip’s eyes open wide. The wide eyes show surprise.', '皮皮眼睛睁大了，显得很惊讶。'),
    worried: pair('Pip’s tilted brows and frown suggest worry.', '皮皮眉毛一斜，嘴角下垂，显得很担心。')
  };
  const playback = {
    play: pair('Play storyboard', '播放分镜'),
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续播放'),
    replay: pair('Replay', '重播'),
    done: pair('Cut complete. Change one shot and play it again.', '播完了。换一个镜头，再播一遍。'),
    ready: pair('Each picture is a storyboard panel. Play them to test the cut.', '一张图就是一格分镜。连起来播放，就能试试剪辑节奏。'),
    quick: pair('Playing your minute in 20 seconds, like fast-forward on a phone.', '就像手机快放，一分钟的短片用 20 秒播完。'),
    full: pair('Playing at full length, about as long as a short phone video.', '正在按原速播放，和一段手机短视频差不多长。'),
    paused: pair('Paused. Edit this panel or keep watching.', '已暂停。可以修改这一格，也可以继续播放。'),
    reset: pair('Shots reset. Try a new view.', '镜头已复原。试试新的拍法。')
  };
  const boardCanvas = $('#board-frame');
  const playButton = $('#play-board');
  delete playButton.dataset.zh;
  const playbackNote = $('#playback-note');
  const scrub = $('#board-scrub');
  const clock = $('#board-clock');
  const boardTool = $('#board-tool');
  const realTime = $('#real-time');
  const clockLabels = Array.from({ length: 61 }, (_, s) => ({
    en: `${s} / 60 seconds`, zh: `第 ${s} 秒 / 共 60 秒`
  }));
  const copyShots = () => Object.fromEntries(Object.entries(beats).map(([id, beat]) => [id, { ...beat.options }]));
  let boardOptions = copyShots();
  let panel = 0;
  let elapsed = 0;
  let lastTick = null;
  let isPlaying = false;
  let request = 0;
  let lastBoardEdit = null;
  let transportStatus = null;
  const panelButtons = ranges.map((_, i) => {
    const control = button('drama-btn');
    const label = el('span');
    control.append(label);
    control.addEventListener('click', () => seekPanel(i));
    $('#panel-strip').append(control);
    return { control, label };
  });

  const current = () => boardOptions[order[panel]];
  function setBoardOption(field, value) {
    stopBoard();
    current()[field] = value;
    lastBoardEdit = field;
    transportStatus = null;
    updateBoard();
  }
  const boardFields = [
    ['shot', '#shot-controls', shotLabels],
    ['angle', '#angle-controls', angles],
    ['mood', '#face-controls', faces]
  ].map(([field, selector, choices]) => group($(selector), choices, () => current()[field], value => setBoardOption(field, value)));
  boardTool.addEventListener('change', () => {
    $$('[data-board-tool]').forEach(tool => { tool.hidden = tool.dataset.boardTool !== boardTool.value; });
  });
  function drawBoard() {
    const t = elapsed - timing[panel];
    scene(boardCanvas, { ...current(), beat: order[panel], time: motion.matches ? 2.8 : Math.min(3, t) });
  }
  motion.addEventListener('change', drawBoard);
  function updateClock() {
    const second = Math.floor(elapsed);
    local(clock, clockLabels[second]);
    if (Number(scrub.value) !== second) scrub.value = second;
    if (scrub.getAttribute('aria-valuetext') !== L(clockLabels[second])) scrub.setAttribute('aria-valuetext', L(clockLabels[second]));
  }
  function updateTransport() {
    local(playButton, isPlaying ? playback.pause : elapsed === 60 ? playback.replay : elapsed > 0 ? playback.resume : playback.play);
    const status = isPlaying ? (realTime.checked ? playback.full : playback.quick)
      : elapsed === 60 ? playback.done : transportStatus || playback.ready;
    local(playbackNote, status);
  }
  function updateBoard(translate = false) {
    panelButtons.forEach(({ control, label }, i) => {
      control.dataset.beat = order[i];
      local(label, beats[order[i]].label);
      control.setAttribute('aria-label', L(ranges[i]) + '. ' + L(beats[order[i]].label));
      setPressed(control, i === panel);
    });
    local($('#board-range'), ranges[panel]);
    local($('#board-caption'), beats[order[panel]].caption);
    const shot = current().shot;
    const faceHidden = shot === 'shoulder' || (order[panel] === 'end' && shot === 'wide');
    let note = shotNotes[shot];
    if (lastBoardEdit === 'mood') note = faceHidden ? hiddenFace : faceNotes[current().mood];
    if (lastBoardEdit === 'angle') note = angleNotes[current().angle];
    local($('#shot-note'), note);
    boardFields.forEach(render => render(translate));
    drawBoard();
    updateClock();
    updateTransport();
  }
  function stopBoard() {
    cancelAnimationFrame(request);
    isPlaying = false;
    lastTick = null;
  }
  function seekPanel(index) {
    stopBoard();
    panel = index;
    elapsed = timing[index];
    lastBoardEdit = null;
    transportStatus = null;
    updateBoard();
  }
  function panelAt(second) {
    return ranges.findLastIndex((_, index) => second >= timing[index]);
  }
  scrub.addEventListener('input', () => {
    stopBoard();
    elapsed = Number(scrub.value);
    panel = panelAt(elapsed);
    lastBoardEdit = null;
    transportStatus = playback.paused;
    updateBoard();
  });
  realTime.addEventListener('change', updateTransport);
  function tick(now) {
    if (lastTick === null) lastTick = now;
    const speed = realTime.checked ? 1 : 3;
    const previous = elapsed;
    elapsed = Math.min(60, elapsed + (now-lastTick)*speed/1000);
    lastTick = now;
    const activePanel = panelAt(elapsed);
    if (activePanel !== panel) {
      panel = activePanel;
      lastBoardEdit = null;
      updateBoard();
    } else if (!motion.matches && previous - timing[panel] < 3) {
      drawBoard();
    }
    updateClock();
    if (elapsed === 60) {
      stopBoard();
      updateTransport();
      return;
    }
    request = requestAnimationFrame(tick);
  }
  playButton.addEventListener('click', () => {
    if (isPlaying) {
      stopBoard();
      transportStatus = playback.paused;
    } else {
      if (elapsed === 60) seekPanel(0);
      isPlaying = true;
      request = requestAnimationFrame(tick);
    }
    updateTransport();
  });
  $('#preview-cut').addEventListener('click', () => {
    seekPanel(0);
    playButton.click();
  });
  $('#reset-board').addEventListener('click', () => {
    boardOptions = copyShots();
    realTime.checked = false;
    boardTool.value = 'angle';
    boardTool.dispatchEvent(new Event('change'));
    seekPanel(0);
    transportStatus = playback.reset;
    updateTransport();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && isPlaying) {
      stopBoard();
      transportStatus = playback.paused;
      updateTransport();
    }
  });

  const promptFields = {
    light: {
      dawn: { label: pair('Warm dawn', '暖暖的晨光'), line: pair('Light the scene with warm dawn light.', '让暖暖的晨光照进来。') },
      moon: { label: pair('Cool moonlight', '冷冷的月光'), line: pair('Light the scene with cool moonlight.', '让冷冷的月光照下来。') },
      twilight: { label: pair('Twilight', '暮色'), line: pair('Light the scene at twilight.', '用暮色照亮画面。') }
    },
    subject: {
      pip: { label: pair('Pip', '皮皮'), line: pair('Show Pip, a robot with a coral scarf.', '画一个戴珊瑚色围巾的机器人皮皮。') },
      blue: { label: pair('Blue robot', '蓝色机器人'), line: pair('Show a blue robot with a purple scarf.', '画一个戴紫围巾的蓝色机器人。') }
    },
    setting: {
      platform: { label: pair('Platform', '站台'), line: pair('Set the scene on a train platform.', '场景设在火车站台。') },
      roof: { label: pair('Rooftop', '楼顶'), line: pair('Set the scene on a rooftop.', '场景设在楼顶。') }
    },
    weather: {
      clear: { label: pair('Clear', '晴朗'), line: pair('Keep the sky clear.', '天空晴朗。') },
      rain: { label: pair('Rain', '下雨'), line: pair('Add slanting rain.', '加上斜斜的雨丝。') }
    },
    mood: {
      calm: { label: faces.calm, line: pair('Give the robot a small smile.', '让机器人微微一笑。') },
      worried: { label: faces.worried, line: pair('Make the robot look worried.', '让机器人露出担心的表情。') },
      surprised: { label: faces.surprised, line: pair('Give the robot wide, surprised eyes.', '让机器人惊讶地睁大眼睛。') }
    },
    shot: {
      wide: { label: shotLabels.wide, line: pair('Use a wide shot.', '用全景拍摄。') },
      close: { label: shotLabels.close, line: pair('Use a close-up.', '用特写拍摄。') },
      shoulder: { label: shotLabels.shoulder, line: pair('Look over the robot’s shoulder.', '从机器人肩后取景。') }
    },
    angle: {
      eye: { label: angles.eye, line: pair('Keep the camera at eye level.', '把镜头放在角色眼睛的高度。') },
      low: { label: angles.low, line: pair('Angle the camera upward.', '把镜头向上抬。') },
      high: { label: angles.high, line: pair('Angle the camera downward.', '把镜头向下压。') }
    },
    lens: {
      natural: { label: pair('Standard lens', '标准镜头'), line: pair('Use a standard lens.', '使用标准镜头。') },
      wide: { label: pair('Wide-angle lens', '广角镜头'), line: pair('Use a wide-angle lens to fit more of the setting.', '使用广角镜头，让更多环境进入画面。') }
    },
    style: {
      glow: { label: pair('Smooth illustration', '细腻插画'), line: pair('Use smooth shading.', '画出平滑的明暗过渡。') },
      paper: { label: pair('Grainy paper', '粗纹纸面'), line: pair('Give it a grainy paper texture.', '加上粗糙的纸面纹理。') }
    }
  };
  const fieldNames = {
    subject: pair('Character', '角色'), setting: pair('Place', '地点'), weather: pair('Weather', '天气'),
    mood: pair('Expression', '表情'), shot: pair('Framing', '取景'), angle: pair('Camera height', '机位高低'),
    lens: pair('Lens', '镜头焦段'), style: pair('Style', '画风')
  };
  const lightNotes = {
    dawn: pair('Peach shadows make the scene feel warmer.', '桃色的光影让画面显得更温暖。'),
    moon: pair('Cool blue light makes the golden clue stand out.', '冷蓝色月光衬得金色线索格外显眼。'),
    twilight: pair('Twilight gives the station a violet sky.', '暮色把站台上方的天空染成紫色。')
  };
  const lightTry = pair('Try warm dawn. Keep an eye on the sky and the station.', '试试暖暖的晨光。留意天空和站台。');
  const initialPrompt = { light: 'twilight', subject: 'pip', setting: 'platform', weather: 'clear',
    mood: 'surprised', shot: 'wide', angle: 'eye', lens: 'natural', style: 'glow' };
  const vaguePrompt = { light: 'dawn', subject: 'blue', setting: 'roof', weather: 'clear', mood: 'calm', shot: 'wide', style: 'glow' };
  const vagueWords = pair('Make a scene with a robot.', '画一个有机器人的场景。');
  const vagueCaption = pair('One possible draft. The setting is left up to the tool.', '这是一种可能的草稿。地点由工具决定。');
  const vagueNote = pair('The short prompt leaves out the place and the scarf. Toggle back to compare.', '简略版没交代地点和围巾。切回去对照一下。');
  const promptCaptions = {
    light: pair('Compare the color of the light and shadows.', '比较光线和影子的颜色。'),
    subject: pair('Compare the robot’s face and scarf.', '比较机器人的脸和围巾。'),
    setting: pair('Look behind the robot for the shapes that identify the place.', '留意机器人身后的形状，它们能帮助你认出地点。'),
    weather: pair('Look for rain crossing the picture.', '找找斜掠过画面的雨丝。'),
    mood: pair('Watch the robot’s eyes and mouth.', '留意机器人的眼睛和嘴。'),
    shot: pair('Compare how much of the robot fits in the frame.', '比较不同画面里能看到机器人身体的多少。'),
    angle: pair('Compare how much floor or sky you can see.', '比较画面里的地面和天空各占多少。'),
    lens: pair('A wide-angle lens fits more of the same scene in the frame.', '广角镜头能拍进同一场景中更多的东西。'),
    style: pair('Look for paper grain in the sky and on the floor.', '在天空和地面上找找纸张的纹理。')
  };
  const promptHiddenFace = pair('The robot faces away. Try a close-up to see its expression.', '机器人背对镜头。试试特写，就能看到表情。');
  const promptReset = pair('Prompt reset. Try changing just one detail.', '提示词已复原。试试只改一个细节。');
  let prompt = { ...initialPrompt };
  let changedField = null;
  let justResetPrompt = false;
  const fieldSelect = $('#prompt-field');
  const promptCaption = $('#prompt-caption');
  delete promptCaption.dataset.zh;
  const compareButton = $('#compare-prompt');
  const promptRecipe = $('#prompt-recipe');
  const promptGroups = Object.entries(promptFields).map(([field, values]) => {
    let host = $('#light-controls');
    let fieldset = null;
    let legend = null;
    let option = null;
    if (field !== 'light') {
      fieldset = el('fieldset', 'drama-field');
      legend = el('legend');
      host = el('div', 'action-row');
      fieldset.append(legend, host);
      $('#prompt-controls').append(fieldset);
      option = el('option');
      option.value = field;
      fieldSelect.append(option);
    }
    const labels = Object.fromEntries(Object.entries(values).map(([id, value]) => [id, value.label]));
    const render = group(host, labels, () => compareButton.checked ? null : prompt[field], value => {
      prompt[field] = value;
      compareButton.checked = false;
      changedField = field;
      justResetPrompt = false;
      updatePrompt();
    });
    return translate => {
      if (fieldset) {
        fieldset.hidden = field !== fieldSelect.value;
        if (translate) {
          local(legend, fieldNames[field]);
          local(option, fieldNames[field]);
        }
      }
      render(translate);
    };
  });
  fieldSelect.addEventListener('change', () => updatePrompt());
  function updatePrompt(translate = false) {
    const vague = compareButton.checked;
    const picture = vague ? { ...vaguePrompt, setting: prompt.setting === 'roof' ? 'platform' : 'roof' } : prompt;
    scene($('#prompt-frame'), { ...picture, time: 1.2 });
    promptGroups.forEach(render => render(translate));
    const field = changedField || 'light';
    const instructions = key => promptFields[key][prompt[key]].line;
    const hiddenExpression = field === 'mood' && prompt.shot === 'shoulder';
    const caption = hiddenExpression ? promptHiddenFace : promptCaptions[field];
    local(promptCaption, vague ? vagueCaption : caption);
    const feedback = justResetPrompt ? promptReset : changedField ? (field === 'light' ? lightNotes[prompt.light] : caption) : lightTry;
    local($('#light-note'), vague ? lightTry : feedback);
    local($('#prompt-line'), vague ? vagueWords : instructions(field));
    const phrases = ['subject','setting','light','weather','mood','shot','angle','lens','style'].map(instructions);
    $('#prompt-words').replaceChildren(...phrases.map(line => {
      const paragraph = el('p', 'phrase');
      local(paragraph, line);
      return paragraph;
    }));
    promptRecipe.hidden = vague;
    local($('#prompt-compare-note'), vague ? vagueNote : '');
  }
  compareButton.addEventListener('change', () => updatePrompt());
  $('#reset-prompt').addEventListener('click', () => {
    prompt = { ...initialPrompt };
    compareButton.checked = false;
    changedField = null;
    justResetPrompt = true;
    fieldSelect.value = 'subject';
    updatePrompt();
  });

  const flaws = ['hand', 'sign', 'shadow'];
  const evidence = {
    hand: [
      pair('A glove with five fingers.', '手套有五根手指。'),
      pair('A glove with six fingers.', '手套有六根手指。')
    ],
    sign: [
      pair('The sign has two clean zeros.', '站牌上有两个清楚的零。'),
      pair('Two symbols on the sign bend into each other.', '站牌上的两个符号扭在了一起。')
    ],
    shadow: [
      pair('Both shadows point away from the lamp.', '两道影子都背向灯。'),
      pair('One shadow points toward the only lamp.', '有道影子指向唯一的灯。')
    ]
  };
  const repairs = {
    hand: pair('The glove now has five fingers. Compare the outline at its right edge.', '手套现在有五根手指。对照一下右边的轮廓。'),
    sign: pair('The sign now reads 00. The numbers have clear edges.', '站牌现在显示 00。两个数字的轮廓清楚了。'),
    shadow: pair('Both shadows now point away from the lamp.', '两道影子现在都朝灯的反方向延伸。')
  };
  const reviewStart = pair('The draft has three details to compare and repair.', '草稿里有三处细节可以对照和修正。');
  const reviewComplete = pair('★ All three details repaired.', '★ 三处细节都修好了。');
  const reviewCompare = pair('Tap any marker to compare its repair with the draft.', '点任意标记，对照草稿和修正后的画面。');
  const reviewCounts = flaws.map((_, i) => pair(
    i + ' of 3 repaired', '已修正 ' + i + ' 处，共 3 处'
  ));
  const repaired = new Set();
  let lastRepair = null;
  const reviewCanvas = $('#review-frame');
  const reviewFeedback = $('#review-feedback');
  const reviewButtons = $$('#review [data-spot]');
  const reviewProgress = $('#review-progress');

  function updateReview() {
    review(reviewCanvas, repaired);
    reviewButtons.forEach(control => {
      const fixed = repaired.has(control.dataset.spot);
      control.classList.toggle('found', fixed);
      setPressed(control, fixed);
    });
    flaws.forEach(spot => local($('#clue-' + spot), evidence[spot][Number(!repaired.has(spot))]));
    local(reviewProgress, reviewCounts[repaired.size] || reviewComplete);
    $$('.repair-pips i').forEach((pip, i) => pip.classList.toggle('filled', i < repaired.size));
    local(reviewFeedback, lastRepair
      ? repaired.has(lastRepair) ? repairs[lastRepair] : evidence[lastRepair][1]
      : repaired.size === flaws.length ? reviewCompare : reviewStart);
  }
  reviewButtons.forEach(control => control.addEventListener('click', () => {
    lastRepair = control.dataset.spot;
    if (!repaired.delete(lastRepair)) repaired.add(lastRepair);
    updateReview();
  }));
  $('#next-review').addEventListener('click', () => {
    flaws.forEach(spot => repaired.add(spot));
    lastRepair = null;
    updateReview();
  });
  $('#reset-review').addEventListener('click', () => {
    repaired.clear();
    lastRepair = null;
    updateReview();
  });

  const publishAnswers = {
    draft: pair('A viewer could mistake this for news. Try adding a label to the preview.', '观众可能把虚构故事当成新闻。试试给预览加上标识。'),
    label: pair('The label tells viewers the train is fictional. Use the platform’s disclosure setting too.', '标识告诉观众列车是虚构的。发布时也要用平台的标识功能。')
  };
  const postLabel = pair('FICTION · Train generated with AI', '虚构故事 · 列车由 AI 生成');
  const unlabeledPost = pair('No disclosure shown', '未显示 AI 内容标识');
  const publishToggle = $('#publish-toggle');
  function updatePublish() {
    const labeled = publishToggle.checked;
    local($('#publish-answer'), publishAnswers[labeled ? 'label' : 'draft']);
    $('#publish-label').dataset.state = labeled ? 'label' : 'draft';
    local($('#publish-label'), labeled ? postLabel : unlabeledPost);
  }
  publishToggle.addEventListener('change', updatePublish);
  scene($('#publish-frame'), { beat: 'end', time: 1.95, shot: 'shoulder' });

  const cropLabels = { full: pair('Full drawing', '完整原画'), close: pair('Phone crop', '手机竖屏') };
  const cropNotes = {
    full: pair('The tiny person beside Gertie gives her a sense of scale.', '小小的麦凯站在葛蒂旁边，衬出它有多大。'),
    close: pair('Notice Gertie drinking. Her size is harder to judge with McCay outside the frame.', '现在更容易看清葛蒂在喝水。麦凯出了画面，葛蒂的大小就难判断了。'),
    between: pair('As the sides close in, watch the space around Gertie and McCay.', '画框收窄时，留意葛蒂和麦凯周围的空间。')
  };
  const cropAlts = {
    full: pair('An animation drawing of Gertie beside a tiny Winsor McCay', '动画原画：大恐龙葛蒂旁边站着小小的温瑟·麦凯'),
    close: pair('A cropped drawing centered on Gertie at the water', '裁切后的原画突出水边的葛蒂')
  };
  const cropWidth = $('#crop-width');
  const cropWords = Array.from({ length: 59 }, (_, i) => ({
    en: (42 + i) + ' percent', zh: '百分之' + (42 + i)
  }));
  const cropPreset = () => cropWidth.value === '100' ? 'full' : cropWidth.value === '42' ? 'close' : 'between';
  const renderCrop = group($('#archive-choices'), cropLabels, cropPreset, choice => {
    cropWidth.value = choice === 'full' ? 100 : 42;
    updateCrop();
  });
  function updateCrop(translate = false) {
    const width = Number(cropWidth.value);
    const preset = cropPreset();
    const mat = $('#archive-mat');
    mat.style.setProperty('--crop-width', width + '%');
    mat.style.setProperty('--crop-zoom', 1 + (100 - width) / 145);
    renderCrop(translate);
    $('#archive-image').alt = L(preset === 'full' ? cropAlts.full : cropAlts.close);
    $('#crop-value').value = width + '%';
    cropWidth.setAttribute('aria-valuetext', L(cropWords[width - 42]));
    local($('#crop-note'), cropNotes[preset]);
  }
  cropWidth.addEventListener('input', () => updateCrop());

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(pair('Which opening gives viewers a question in 3 seconds?', '哪个开头能在 3 秒内让观众产生疑问？'), [
      pair('A light races along the platform.', '一道光沿着站台飞快掠过。'),
      pair('A fixed shot showing only a bench.', '一个固定镜头，只拍长椅。'),
      pair('A list of everyone who worked on the film.', '列出所有参与制作的人员。')
    ], pair('The moving light is the hook. It makes us wonder what caused it.', '会动的光就是钩子。它让观众想知道光从哪儿来。')),
    question(pair('Where could you cut for a cliffhanger?', '在哪里切断最能留下悬念？'), [
      pair('As the train door opens and a light signals from inside.', '车门刚打开，里面有个信号闪了一下。'),
      pair('After Pip explains every mystery.', '皮皮把所有谜团都解释清楚之后。'),
      pair('Before we learn anything about Pip.', '观众还没认识皮皮之前。')
    ], pair('A cliffhanger ends the scene with a big question unanswered.', '悬念结尾把故事停在一个重要问题还没解开的时候。')),
    question(pair('Which shot best shows Pip’s face filling the frame?', '哪个镜头最能让皮皮的脸占满画面？'), [
      pair('Close-up.', '特写。'), pair('Wide shot.', '全景。'), pair('Over the shoulder.', '过肩镜头。')
    ], pair('A close-up lets viewers read small changes in expression.', '特写让观众看清细微的表情变化。')),
    question(pair('Which prompt clearly describes the expression and lighting in the shot?', '哪条提示词说清了镜头里的表情和光线？'), [
      pair('Close-up of worried Pip in cool moonlight.', '冷冷的月光下，给担心的皮皮一个特写。'),
      pair('Make a cool video.', '做个很酷的视频。'),
      pair('Draw something at a station.', '在车站画点东西。')
    ], pair('The close-up prompt names the character, expression, and light.', '特写提示词说清了拍谁、皮皮的表情和要用的光线。')),
    question(pair('Pip’s scarf changes color between AI clips. What should the editor do?', '两段 AI 草稿里，皮皮的围巾变了颜色。剪辑师该怎么办？'), [
      pair('Check nearby shots and fix the mismatch.', '检查前后镜头，修正颜色差异。'),
      pair('Assume the tool checked continuity.', '相信工具已经检查过连贯性。'),
      pair('Hide the change by adding an AI label.', '加个 AI 标识来掩盖变化。')
    ], pair('The editor checks continuity. Matching details help viewers follow the same character.', '剪辑师要检查连贯性。细节接得上，观众才认得出是同一个角色。')),
    question(pair('You want to post realistic AI footage of a fictional train. What helps viewers?', '你想发布一段像实拍的虚构列车视频。怎样帮助观众判断？'), [
      pair('Say what was made with AI and use the platform’s label.', '说明哪些内容由 AI 生成，并使用平台的标识功能。'),
      pair('Call it live news.', '把它叫作新闻直播。'),
      pair('Crop out the AI label.', '把 AI 标识裁掉。')
    ], pair('A clear disclosure tells viewers how the clip was made.', '清楚的标识能让观众知道视频是怎样制作的。')),
    question(pair('Which plan respects both people and copyright?', '哪种做法同时尊重真人和版权？'), [
      pair('Invent a character and license the music for your use.', '设计虚构角色，并取得适合这一用途的音乐许可。'),
      pair('Clone a friend’s voice without asking and copy a song.', '不问朋友就克隆对方的声音，再随手复制一首歌。'),
      pair('Swap in a real person’s face and add an AI label.', '换上真人的脸，再加 AI 标识。')
    ], pair('Ask for consent before using someone’s face or voice. A music license specifies how you may use a piece.', '使用真人的肖像或声音前要征得同意。音乐许可会写明这首曲子可以怎样使用。')),
    question(pair('A surprising clip has no odd fingers or shadows. What now?', '一段离奇视频的手指和影子都很自然。接下来怎么判断？'), [
      pair('Find the original source and check independent evidence.', '找到原始来源，再核对独立的证据。'),
      pair('Trust it because the hands look real.', '手看着很真，所以相信它。'),
      pair('Assume it is fake because it seems surprising.', '事情太离奇，所以认定它是假的。')
    ], pair('Even polished clips need a source check. Look for other reliable accounts of the event.', '画面再逼真，也要查出处。找找有没有其他可靠来源报道过这件事。'))
  ];

  const readSelector = [
    '[data-zh]', '[data-zh-html]', '#beat-hint',
    '.beat-name', '.beat-action', '.beat-slot > span', '.panel-strip button', '#board-range', '#board-clock',
    '#board-caption', '#shot-note', '#playback-note', '#play-board', '.drama-field legend', '.drama-field button',
    '#opening-note', '#play-opening', '#light-note', '#prompt-caption', '#prompt-field option:checked', '#prompt-line', '#prompt-compare-note', '#prompt-words .phrase',
    '#review-progress', '#review-feedback', '#publish-answer', '#publish-label',
    '#archive-choices button', '#crop-note', '#drama-quiz :is(.opt,.feedback,.explain,.qnext)', '#drama-quiz .qtext > small, #drama-quiz .qtext'
  ].join(',');
  const quizCounters = quiz.map((_, i) => pair(
    Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
    Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)
  ));
  const footerStandard = pair('Enrichment · Film and AI media literacy', '课外拓展 · 影视与人工智能媒体素养');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  function getPlain(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('rt,rp,.py,[aria-hidden="true"],.qtext > small').forEach(child => child.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }
  function sectionText(id) {
    const host = document.getElementById(id);
    const lines = $$(readSelector, host)
      .filter(node => (!node.matches('option') && node.getClientRects().length ||
        node.matches('option:checked') && node.closest('select').getClientRects().length) &&
        getComputedStyle(node).visibility === 'visible' && !node.closest('[data-say], [data-credit], .sr-only'))
      .map(getPlain).filter(Boolean);
    return [...new Set(lines)];
  }
  function speakSection(id) {
    if (id === 'boards' && isPlaying) {
      stopBoard();
      transportStatus = playback.paused;
      updateTransport();
    }
    const lines = sectionText(id);
    Lab.stopSpeech();
    Lab.unhalt?.();
    const lang = Lab.lang;
    const next = ok => {
      if (ok === false || !lines.length || lang !== Lab.lang || Lab.speechHalted?.()) return;
      Lab.speak(lines.shift(), { lang, inner: true, onend: next });
    };
    next(true);
  }
  $$('[data-say]').forEach(control => control.addEventListener('click', () => speakSection(control.dataset.say)));

  function poolRows(values) {
    return values.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }
  Lab.readAll(() => [
    ...poolRows(spoken),
    ...$$('.drama-skip, .drama [data-zh], .drama [data-zh-html]').flatMap(node => {
      if (node.closest('[data-credit]')) return [];
      const en = node.dataset.en ?? node.dataset.enHtml;
      const zh = node.dataset.zh ?? node.dataset.zhHtml;
      const plain = (html, lang) => {
        const template = el('template');
        template.innerHTML = lang === 'en' ? html.replace(/<em>/g, ' <em>') : html;
        return template.content.textContent.replace(/\s+/g, ' ').trim();
      };
      return en ? [[plain(en, 'en'), 'en'], [plain(zh, 'zh'), 'zh']] : [];
    }),
    ...poolRows([Lab.UI.right, Lab.UI.again, Lab.UI.nextQ])
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool([
      ...poolRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])),
      ...poolRows(quizCounters),
      ...poolRows([Lab.UI.right, Lab.UI.again, Lab.UI.nextQ]),
      ...quiz.flatMap(item => ['en','zh'].map(lang => [Lab.UI.wrong[lang] + item.options[item.answer][lang], lang])),
      ...Array.from({ length:quiz.length+1 }, (_, score) => ['en','zh'].map(lang => [
        Lab.UI.done[lang].replace('{s}', score).replace('{t}', quiz.length), lang
      ])).flat()
    ]);
  }

  Lab.ready(() => {
    const quizHost = $('#drama-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const questionText = $('.qtext', quizHost);
    const quizNext = $('.qnext', quizHost);
    questionText.tabIndex = -1;
    quizNext.addEventListener('click', () => questionText.focus());
    const feedback = $('.feedback', quizHost);
    feedback.setAttribute('aria-live', 'polite');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt') && event.detail === 0) quizNext.focus();
    });
    const theme = $('.lab-theme');
    const darkScheme = matchMedia('(prefers-color-scheme: dark)');
    if (theme) {
      const updateThemeState = () => {
        const selected = document.documentElement.dataset.theme;
        setPressed(theme, selected ? selected === 'dark' : darkScheme.matches);
      };
      window.addEventListener('labtheme', updateThemeState);
      darkScheme.addEventListener('change', updateThemeState);
      updateThemeState();
    }
    Lab.onLang(() => {
      local($('.lab-footer > p'), footerStandard);
      $('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
      if (Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label', L(Lab.subject));
      $$('.lab-lang button').forEach(control => setPressed(control, control.dataset.lang === Lab.lang));
      for (const [control, label] of [[ $('.lab-voice'), voiceLabel ], [theme, Lab.UI.theme]]) {
        if (control) {
          control.title = L(label);
          control.setAttribute('aria-label', L(label));
        }
      }
      drawOpening();
      updateBeats();
      updateBoard(true);
      updatePrompt(true);
      updateReview();
      updatePublish();
      updateCrop(true);
    });
    syncOpening();
  });
})();
