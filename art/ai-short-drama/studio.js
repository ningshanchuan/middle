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
  const initialOrder = ['setup', 'hook', 'end', 'twist'];
  const timing = [0, 3, 18, 42, 60];
  const ranges = timing.slice(0, -1).map((start, i) => pair(
    start + '–' + timing[i+1] + ' seconds', '第 ' + start + '–' + timing[i+1] + ' 秒'
  ));
  const rules = [
    {
      test: order => order[0] === 'hook',
      name: pair('Early hook', '快速入戏'),
      why: pair('A strange event in the first 3 seconds raises a question.', '前 3 秒出现怪事，观众就会想问为什么。'),
      hint: pair('Try the strange light first. It gives viewers a question right away.', '试试让怪光先出现，观众一下子就有了疑问。')
    },
    {
      test: order => order[1] === 'setup',
      name: pair('Pacing', '叙事节奏'),
      why: pair('The second slot gives Pip time to show what they want.', '第二段留点时间，让观众弄清皮皮想做什么。'),
      hint: pair('Try the setup second. Give Pip a moment to show what they want.', '试把铺垫放在第二段，让观众看懂皮皮的愿望。')
    },
    {
      test: order => order.indexOf('setup') < order.indexOf('twist'),
      name: pair('Rising tension', '悬念升级'),
      why: pair('Once Pip needs a ride, the mystery train poses a choice. Should Pip get on?', '先知道皮皮想回家，怪车出现时，上不上车才成了难题。'),
      hint: pair('Show why Pip needs a train before the mystery train arrives.', '先交代皮皮为什么需要坐车，再让怪车进站。')
    },
    {
      test: order => order[3] === 'end',
      name: pair('Open ending', '留下悬念'),
      why: pair('Cut as the door opens. Let viewers wonder what is inside.', '车门刚开就切断，让观众猜猜里面有什么。'),
      hint: pair('End as the door opens. Leave viewers with one last question.', '把开门留到最后，给观众留一个问题。')
    }
  ];
  const scoreLabels = Array.from({ length:5 }, (_, score) => pair(
    score === 4 ? '★ Cut ready · 4 of 4' : score + ' of 4 story cues',
    score === 4 ? '★ 剪辑完成 · 4 项全中' : '命中 ' + score + ' 项 / 共 4 项'
  ));
  const beatDone = pair('You set a hook, built tension, and left a mystery. Try that cut below.', '有开头、有转折，还留了悬念。到下面试播这版吧。');
  const selectedNote = pair('One card selected. Choose its swap partner.', '已选一张卡。再选一张和它交换。');
  const swapNote = pair('Cards swapped. The storyboard now follows this order.', '已交换卡片。下方分镜会按这个顺序播放。');
  const dragNote = pair('You can also drag a card onto another.', '也可以把一张卡拖到另一张上。');
  const resetBeatNote = pair('Cards reset. Try a different opening.', '卡片已复原。试试换个开头。');
  delete $('#beat-hint').dataset.zh;
  const selectedState = pair('In place', '已做到');
  const unselectedState = pair('Try it', '待尝试');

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

  const openingText = {
    mystery: pair('What made that light move? An opening clue that makes you curious is a hook.', '是什么让光跑了起来？这种勾起好奇心的开头线索叫“钩子”。'),
    quiet: pair('Pip waits by the tracks. Try the glow. What new question does it raise?', '皮皮在站台等车。再试试怪光版。你又有了什么疑问？')
  };
  let openingChoice = null;
  let openingPlaying = false;
  let openingFrame = 0;
  const openingCanvas = $('#opening-frame');
  const openingNote = $('#opening-note');
  const openingInitial = pair(openingNote.textContent, openingNote.dataset.zh);
  const openingRunning = pair('Watch the platform.', '留意站台上的变化。');
  delete openingNote.dataset.zh;
  for (const choice of Object.keys(openingText)) {
    $('#guess-' + choice).addEventListener('click', () => {
      openingChoice = choice;
      openingPlaying = !motion.matches;
      updateOpening();
      cancelAnimationFrame(openingFrame);
      const start = performance.now();
      const draw = now => {
        const t = Math.min(3, (now-start)/1000);
        scene(openingCanvas, {
          beat: choice === 'mystery' ? 'hook' : 'setup',
          mood: choice === 'quiet' ? 'calm' : 'surprised', time: motion.matches ? 1.6 : t
        });
        if (t < 3 && !motion.matches) {
          openingFrame = requestAnimationFrame(draw);
        } else {
          openingPlaying = false;
          updateOpening();
        }
      };
      draw(start);
    });
  }
  function updateOpening() {
    local(openingNote, openingPlaying ? openingRunning : openingText[openingChoice] || openingInitial);
    Object.keys(openingText).forEach(choice => setPressed($('#guess-' + choice), choice === openingChoice));
  }
  scene(openingCanvas, { beat: 'setup', mood: 'worried' });

  let order = [...initialOrder];
  let selectedBeat = null;
  let beatAnnouncement = null;
  let hasEdited = false;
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
  const ruleItems = rules.map(() => {
    const item = el('li');
    $('#story-rules').append(item);
    return item;
  });

  function clearDropTargets() {
    slots.forEach(({ card }) => card.classList.remove('drop-target'));
  }
  function updateBeatSelection() {
    slots.forEach(({ card }, i) => setPressed(card, i === selectedBeat));
    local($('#beat-hint'), beatAnnouncement || dragNote);
  }
  function updateBeats() {
    updateBeatSelection();
    $('#beat-ready').hidden = hasEdited;
    $('#beat-meter').hidden = $('#beat-rules').hidden = !hasEdited;
    slots.forEach(({ mark, range, time, card, title, action, thumb }, i) => {
      const id = order[i];
      mark.dataset.beat = card.dataset.beat = id;
      local(time, range);
      local(title, beats[id].label);
      local(action, beats[id].action);
      card.setAttribute('aria-label', L(range) + '. ' + L(beats[id].action) + ' ' + L(beats[id].label) + '.');
      scene(thumb, { beat: id, time: 2.8, mood: beats[id].options.mood });
    });
    const results = rules.map(rule => rule.test(order));
    const score = results.filter(Boolean).length;
    const firstMiss = results.indexOf(false);
    $$('#story-pips i').forEach((pip, i) => pip.classList.toggle('filled', i < score));
    const label = el('strong');
    const note = el('span');
    local(label, scoreLabels[score]);
    local(note, firstMiss === -1 ? beatDone : rules[firstMiss].hint);
    $('#beat-score').replaceChildren(label, note);
    rules.forEach(({ name, why }, i) => {
      const status = el('strong');
      local(status, results[i] ? selectedState : unselectedState);
      const description = el('span');
      description.textContent = L(name) + ' · ' + L(why);
      ruleItems[i].replaceChildren(status, ' — ', description);
    });
  }
  function swapBeats(from, to) {
    [order[from], order[to]] = [order[to], order[from]];
    selectedBeat = null;
    hasEdited = true;
    beatAnnouncement = swapNote;
    updateBeats();
    seekPanel(panel);
  }
  $('#reset-beats').addEventListener('click', () => {
    order = [...initialOrder];
    selectedBeat = null;
    hasEdited = false;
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
  const firstShotLabels = {
    wide: pair('Show the station', '拍进整个站台'),
    close: pair('Move closer', '靠近皮皮')
  };
  const shotTry = pair('Choose a view to see what changes.', '选一种拍法，看看画面怎么变。');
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
    surprised: pair('Pip’s eyes open wide. Something caught their attention.', '皮皮眼睛睁大了。它注意到了什么？'),
    worried: pair('Look at Pip’s mouth and brows. What makes them look worried?', '看看皮皮的嘴角和眉毛。哪里看起来有点担心？')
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
  const shoulderShot = $('#shoulder-shot');
  const clockLabels = Array.from({ length: 61 }, (_, s) => pair(`${s} / 60 seconds`, `第 ${s} 秒 / 共 60 秒`));
  const copyShots = () => Object.fromEntries(Object.entries(beats).map(([id, beat]) => [id, { ...beat.options }]));
  let boardOptions = copyShots();
  let panel = 0;
  let elapsed = 0;
  let lastTick = null;
  let isPlaying = false;
  let request = 0;
  let showShotNote = false;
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
    showShotNote = true;
    lastBoardEdit = field;
    transportStatus = null;
    updateBoard();
  }
  const boardFields = [
    ['shot', '#shot-controls', firstShotLabels],
    ['angle', '#angle-controls', angles],
    ['mood', '#face-controls', faces]
  ].map(([field, selector, choices]) => group($(selector), choices, () => current()[field], value => setBoardOption(field, value)));
  shoulderShot.addEventListener('click', () => setBoardOption('shot', 'shoulder'));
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
    $('#board-progress').style.transform = 'scaleX(' + second / 60 + ')';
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
    let note = showShotNote ? shotNotes[shot] : shotTry;
    if (lastBoardEdit === 'mood') note = faceHidden ? hiddenFace : faceNotes[current().mood];
    if (lastBoardEdit === 'angle') note = angleNotes[current().angle];
    local($('#shot-note'), note);
    setPressed(shoulderShot, current().shot === 'shoulder');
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
  $('#reset-board').addEventListener('click', () => {
    boardOptions = copyShots();
    showShotNote = false;
    realTime.checked = false;
    boardTool.value = 'framing';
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
      moon: { label: pair('Cool moonlight', '冷冷的月光'), line: pair('Light the scene with cool moonlight.', '让冷冷的月光照下来。') }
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
    moon: pair('Cool blue light makes the golden clue stand out.', '冷蓝色月光衬得金色线索格外显眼。')
  };
  const neutralLight = pair('Light the scene at twilight.', '用暮色照亮画面。');
  const lightTry = pair('Pick a kind of light. Watch the sky and the station.', '选一种光线，留意天空和站台。');
  const initialPrompt = { light: 'twilight', subject: 'pip', setting: 'platform', weather: 'clear',
    mood: 'surprised', shot: 'wide', angle: 'eye', lens: 'natural', style: 'glow' };
  const vaguePrompt = { light: 'dawn', subject: 'blue', setting: 'roof', weather: 'clear', mood: 'calm', shot: 'wide', style: 'glow' };
  const vagueWords = pair('Make a scene with a robot.', '画一个有机器人的场景。');
  const compareNotes = {
    same: pair('It could. This example uses a different place because the prompt leaves it open.', '有可能。提示词没指定地点，所以这个例子换了个地方。'),
    different: pair('That can happen. The prompt leaves the place open. Compare the two backgrounds.', '有可能。提示词没指定地点。比较一下两幅画的背景。')
  };
  const vagueCaption = pair('One possible result. Look for what the tool chose.', '这是一种可能的结果。找找哪些细节是工具选的。');
  const promptCaptions = {
    light: pair('Compare the color of the light and shadows.', '比较光线和影子的颜色。'),
    subject: pair('Compare the robot’s face and scarf.', '比较机器人的脸和围巾。'),
    setting: pair('Look behind the robot. Which shapes tell you where it is?', '看看机器人身后。哪些形状告诉你这是哪儿？'),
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
  let promptGuess = null;
  let changedField = null;
  let justResetPrompt = false;
  const fieldSelect = $('#prompt-field');
  const promptCaption = $('#prompt-caption');
  delete promptCaption.dataset.zh;
  const compareButton = $('#compare-prompt');
  const promptRecipe = $('#prompt-recipe');
  const promptGuesses = ['same', 'different'];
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
    const render = group(host, labels, () => promptGuess ? null : prompt[field], value => {
      prompt[field] = value;
      promptGuess = null;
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
    const vague = Boolean(promptGuess);
    const picture = vague ? { ...vaguePrompt, setting: prompt.setting === 'roof' ? 'platform' : 'roof' } : prompt;
    scene($('#prompt-frame'), { ...picture, time: 1.2 });
    promptGroups.forEach(render => render(translate));
    const field = changedField || 'light';
    const instructions = key => promptFields[key][prompt[key]]?.line || neutralLight;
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
    compareButton.hidden = !vague;
    promptGuesses.forEach(guess => setPressed($('#guess-' + guess), promptGuess === guess));
    local($('#prompt-compare-note'), compareNotes[promptGuess] || '');
  }
  promptGuesses.forEach(guess => $('#guess-' + guess).addEventListener('click', () => {
    promptGuess = guess;
    updatePrompt();
  }));
  compareButton.addEventListener('click', () => {
    const guess = promptGuess;
    promptGuess = null;
    updatePrompt();
    $('#guess-' + guess).focus();
  });
  $('#reset-prompt').addEventListener('click', () => {
    prompt = { ...initialPrompt };
    promptGuess = null;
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
  const reviewWins = {
    hand: pair('Good eye. This glove had six fingers. Now compare the repaired glove.', '眼力不错！刚才手套有六根手指。看看修正后的样子。'),
    sign: pair('You caught it. The two zeros had melted together. Now they read clearly.', '找到了！两个零扭成了一团。现在看得清了。'),
    shadow: pair('You found it. Shadows stretch away from the lamp. See how the right one moved?', '找到了！影子会朝背光的一侧延伸。看到右边的影子移到哪儿了吗？')
  };
  const reviewRetries = {
    hand: pair('That glove has five fingers. Compare the other two areas.', '这只手套有五根手指。再看看另外两处。'),
    sign: pair('Both zeros are clear here. Look at another area.', '这里两个零都看得清。再找找别处。'),
    shadow: pair('Both shadows point away from the lamp. Check another detail.', '影子都背向灯。再留意别的细节。')
  };
  const reviewStart = pair('One detail breaks the pattern. Where is it?', '有个细节不合常理。你能找到吗？');
  const reviewComplete = pair('★ All three frames repaired.', '★ 三张画面都修好了。');
  const reviewCounts = flaws.map((_, i) => pair(
    i + ' of 3 repaired', '已修好 ' + i + ' 张 / 共 3 张'
  ));
  let reviewIndex = 0;
  let solved = false;
  let lastGuess = null;
  const reviewCanvas = $('#review-frame');
  const reviewFeedback = $('#review-feedback');
  const reviewButtons = $$('#review [data-spot]');
  const reviewNext = $('#next-review');
  const reviewProgress = $('#review-progress');

  function updateReview() {
    const flaw = flaws[reviewIndex];
    review(reviewCanvas, flaw, solved);
    reviewButtons.forEach(control => {
      const spot = control.dataset.spot;
      control.classList.toggle('found', solved && spot === flaw);
      control.classList.toggle('checked', !solved && spot === lastGuess);
      control.setAttribute('aria-disabled', String(solved));
    });
    flaws.forEach(spot => local($('#clue-' + spot), evidence[spot][Number(spot === flaw && !solved)]));
    const repaired = reviewIndex + Number(solved);
    local(reviewProgress, reviewCounts[repaired] || reviewComplete);
    $$('.repair-pips i').forEach((pip, i) => pip.classList.toggle('filled', i < repaired));
    local(reviewFeedback, solved ? reviewWins[flaw] : lastGuess ? reviewRetries[lastGuess] : reviewStart);
    reviewNext.hidden = !solved || reviewIndex === 2;
    $('#review-lesson').hidden = repaired !== flaws.length;
  }
  reviewButtons.forEach(control => control.addEventListener('click', event => {
    if (solved) return;
    lastGuess = control.dataset.spot;
    solved = lastGuess === flaws[reviewIndex];
    updateReview();
    if (solved && !reviewNext.hidden && event.detail === 0 && document.activeElement === control) reviewNext.focus();
  }));
  function showReview(index) {
    reviewIndex = index;
    solved = false;
    lastGuess = null;
    updateReview();
    $('#spot-hand').focus();
  }
  reviewNext.addEventListener('click', () => {
    if (solved && reviewIndex < 2) showReview(reviewIndex + 1);
  });
  $('#reset-review').addEventListener('click', () => showReview(0));

  const publishChoices = {
    trick: pair('Preview without a label', '预览无标识版'),
    label: pair('Preview with a label', '预览有标识版')
  };
  const publishAnswers = {
    trick: pair('A viewer could mistake this for news. Try adding a label to the preview.', '观众可能把虚构故事当成新闻。试试给预览加个标识。'),
    label: pair('Now viewers can tell the train is fictional. Use the platform’s disclosure setting too.', '现在观众知道列车是虚构的了。发布时也要使用平台的标识功能。')
  };
  const postLabel = pair('FICTION · Train generated with AI', '虚构故事 · 列车由 AI 生成');
  const unlabeledPost = pair('No disclosure shown', '未显示生成合成标识');
  let publishing = null;
  const renderPublish = group($('#publish-choices'), publishChoices, () => publishing, choice => {
    publishing = choice;
    updatePublish();
  });
  function updatePublish(translate = false) {
    renderPublish(translate);
    local($('#publish-answer'), publishAnswers[publishing] || '');
    $('#publish-label').hidden = !publishing;
    $('#publish-label').dataset.state = publishing || '';
    local($('#publish-label'), publishing === 'label' ? postLabel : unlabeledPost);
    $('#reset-publish').hidden = !publishing;
    $('#publish-why').hidden = $('#publish-director').hidden = publishing !== 'label';
  }
  $('#reset-publish').addEventListener('click', () => {
    publishing = null;
    updatePublish();
    $('#publish-choices button').focus();
  });
  scene($('#publish-frame'), { beat: 'end', time: 1.5, shot: 'shoulder' });

  const cropLabels = { full: pair('Full drawing', '完整原画'), close: pair('Phone crop', '手机竖屏') };
  const cropNotes = {
    full: pair('The tiny person shows just how big Gertie is.', '旁边小小的人，让葛蒂显得格外巨大。'),
    close: pair('Now watch Gertie drink. Without the person, her size is harder to judge.', '现在能看清葛蒂喝水了。少了人作对比，就更难看出它有多大。')
  };
  const cropAlts = {
    full: pair('An animation drawing of Gertie beside a tiny Winsor McCay', '动画原画：大恐龙葛蒂旁边站着小小的温瑟·麦凯'),
    close: pair('A vertical crop showing Gertie by the water, with McCay outside the frame', '竖屏画面里是水边的葛蒂，麦凯被裁出了画面')
  };
  let crop = null;
  const renderCrop = group($('#archive-choices'), cropLabels, () => crop, choice => {
    crop = choice;
    updateCrop();
  });
  function updateCrop(translate = false) {
    renderCrop(translate);
    $('#archive-mat').classList.toggle('cropped', crop === 'close');
    $('#archive-image').alt = L(cropAlts[crop || 'full']);
    local($('#crop-note'), cropNotes[crop] || '');
  }

  const question = (q, options, explain) => ({ q, options, answer: 0, explain });
  const quiz = [
    question(pair('Which opening gives viewers a question in 3 seconds?', '哪个开头能在 3 秒内让观众产生疑问？'), [
      pair('A light races along the platform.', '一道光沿着站台飞快掠过。'),
      pair('A still shot of a bench.', '静静拍一张长椅。'),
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
    question(pair('Which prompt gives the clearest directions for a moody shot?', '哪条提示词最能说清你想要的气氛？'), [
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
    ], pair('Consent protects people. A license can grant permission for specific uses of a work.', '同意能保护当事人。许可证可以授权你按规定用途使用作品。')),
    question(pair('A surprising clip has no odd fingers or shadows. What now?', '一段离奇视频的手指和影子都很自然。接下来怎么判断？'), [
      pair('Find the original source and check independent evidence.', '找到原始来源，再核对独立的证据。'),
      pair('Trust it because the hands look real.', '手看着很真，所以相信它。'),
      pair('Assume it is fake because it seems surprising.', '事情太离奇，所以认定它是假的。')
    ], pair('Even polished clips need a source check. Look for other reliable accounts of the event.', '画面再逼真，也要查出处。找找有没有其他可靠来源报道过这件事。'))
  ];

  const readSelector = [
    '[data-zh]', '[data-zh-html]', '#beat-hint', '#beat-score strong', '#beat-score span', '#story-rules li',
    '.beat-name', '.beat-action', '.beat-slot > span', '.panel-strip button', '#board-range', '#board-clock',
    '#board-caption', '#shot-note', '#playback-note', '#play-board', '.drama-field legend', '.drama-field button',
    '#opening-note', '#light-note', '#prompt-caption', '#prompt-field option:checked', '#prompt-line', '#prompt-compare-note', '#prompt-words .phrase',
    '#review-progress', '#review-feedback', '#publish-choices button', '#publish-answer', '#publish-label',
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
        getComputedStyle(node).visibility === 'visible' && !node.closest('[data-say],.sr-only') &&
        !(id === 'review' && node.closest('#publish')))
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
    ...rules.flatMap(({ name, why }) => [selectedState, unselectedState].flatMap(status =>
      ['en', 'zh'].map(lang => [status[lang] + ' — ' + name[lang] + ' · ' + why[lang], lang])
    )),
    ...$$('.drama-skip, .drama [data-zh], .drama [data-zh-html]').flatMap(node => {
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
      updateOpening();
      updateBeats();
      updateBoard(true);
      updatePrompt(true);
      updateReview();
      updatePublish(true);
      updateCrop(true);
    });
  });
})();
