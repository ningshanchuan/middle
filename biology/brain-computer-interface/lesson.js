(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const o = (en, zh) => ({ en, zh });
  const visibleCopy = new Map();
  const appliedCopy = new WeakMap();
  function setCopy(target, copy) {
    const element = typeof target === 'string' ? $(target) : target;
    const value = L(copy);
    visibleCopy.set(element, copy);
    if (appliedCopy.get(element) !== value || !element.textContent) {
      element.textContent = value;
      appliedCopy.set(element, value);
    }
  }
  const pressed = (element, active) => element.setAttribute('aria-pressed', String(active));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spikeCounts = Array.from({ length: 25 }, (_, n) =>
    o(`${n} ${n === 1 ? 'spike' : 'spikes'}`, `${n} 次放电`));

  function onView(element, run) {
    if (!window.IntersectionObserver) return run();
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        run();
      }
    }, { threshold: .25 });
    observer.observe(element);
  }

  // The plot and its optional sonification use the same spike times.
  function spikesAt(count) {
    return Array.from({ length: count }, (_, i) =>
      28 + (i + .5 + .23 * Math.sin(i * 3.7 + count)) * 344 / count);
  }
  function spikePath(count) {
    return `M0 37 ${spikesAt(count).map(x => `L${x - 5} 37 l3 3 2 -27 3 34 3 -10`).join(' ')} L400 37`;
  }
  const listener = $('#listener');
  const trace = $('#spikeTrace');
  const reachLevel = $('#reachLevel');
  const listening = { sound: false, animation: null, audio: null, clicks: [], touched: false, audioFailed: false };
  const listenCopy = {
    rest: o('Hand at rest', '手保持不动'),
    reaching: o('Hand reaching', '手正伸向目标'),
    full: o('At full reach', '手伸到最远处'),
    soundUnavailable: o('Clicks are unavailable here. You can still watch the peaks.', '这里无法播放提示音。你还可以观察尖峰。'),
    percentage: Array.from({ length: 7 }, (_, i) => o(`${Math.round(i / 6 * 100)}%`, `${Math.round(i / 6 * 100)}%`))
  };
  function renderListener() {
    const level = +reachLevel.value;
    const reach = level / 6;
    listener.style.setProperty('--reach-x', `${45 * reach}px`);
    listener.style.setProperty('--reach-y', `${12 * reach}px`);
    listener.style.setProperty('--reach-angle', `${12 * reach}deg`);
    trace.setAttribute('d', spikePath(level + 2));
    setCopy('#handState', level === 0 ? listenCopy.rest : level === 6 ? listenCopy.full : listenCopy.reaching);
    setCopy('#spikeCount', spikeCounts[level + 2]);
    setCopy('#reachLevelValue', listenCopy.percentage[level]);
    reachLevel.setAttribute('aria-valuetext', L(listenCopy.percentage[level]));
    pressed($('#spikeSound'), listening.sound);
  }
  function stopClicks() {
    for (const click of listening.clicks) click.stop();
    listening.clicks = [];
  }
  function playClicks(count) {
    const audio = listening.audio;
    if (!listening.sound || audio?.state !== 'running') return;
    for (const x of spikesAt(count)) {
      const time = audio.currentTime + x / 400;
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      oscillator.frequency.value = 540;
      volume.gain.setValueAtTime(.045, time);
      volume.gain.exponentialRampToValueAtTime(.001, time + .044);
      oscillator.connect(volume).connect(audio.destination);
      oscillator.start(time);
      oscillator.stop(time + .045);
      listening.clicks.push(oscillator);
      oscillator.onended = () => {
        listening.clicks = listening.clicks.filter(click => click !== oscillator);
        oscillator.disconnect();
        volume.disconnect();
      };
    }
  }
  function stopSweep() {
    listening.animation?.cancel();
    listener.dataset.playing = 'false';
  }
  function replayTrace() {
    stopSweep();
    stopClicks();
    playClicks(+reachLevel.value + 2);
    if (reduced.matches || !trace.animate) return;
    listener.dataset.playing = 'true';
    listening.animation = trace.animate(
      [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1000 });
    listening.animation.onfinish = () => { listener.dataset.playing = 'false'; };
  }
  reachLevel.oninput = () => {
    listening.touched = true;
    stopSweep();
    stopClicks();
    renderListener();
  };
  reachLevel.onchange = () => {
    if (listening.sound) playClicks(+reachLevel.value + 2);
  };
  $('#replayTrace').onclick = () => {
    listening.touched = true;
    replayTrace();
  };
  $('#spikeSound').hidden = !(window.AudioContext || window.webkitAudioContext);
  $('#spikeSound').onclick = async () => {
    listening.touched = true;
    listening.sound = !listening.sound;
    listening.audioFailed = false;
    $('#spikeAudioStatus').hidden = true;
    renderListener();
    if (!listening.sound) return stopClicks();
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      listening.audio ??= new Audio();
      await listening.audio.resume();
      if (listening.sound) replayTrace();
    } catch {
      if (!listening.sound) return;
      listening.sound = false;
      listening.audioFailed = true;
      $('#spikeAudioStatus').hidden = false;
      setCopy('#spikeAudioStatus', listenCopy.soundUnavailable);
      renderListener();
    }
  };
  $('#resetListen').onclick = () => {
    listening.touched = true;
    listening.sound = false;
    listening.audioFailed = false;
    $('#spikeAudioStatus').hidden = true;
    reachLevel.value = 0;
    stopSweep();
    stopClicks();
    renderListener();
  };
  onView(listener, () => {
    if (!listening.touched && !reduced.matches) replayTrace();
  });

  const directions = {
    left: { name: o('Left', '左'), delta: [-1, 0], source: [4, 9], teaching: [[6, 10], [2, 8], [4, 9]] },
    right: { name: o('Right', '右'), delta: [1, 0], source: [16, 9], teaching: [[14, 11], [17, 7], [17, 9]] },
    up: { name: o('Up', '上'), delta: [0, -1], source: [10, 16], teaching: [[12, 14], [8, 16], [10, 18]] },
    down: { name: o('Down', '下'), delta: [0, 1], source: [10, 3], teaching: [[9, 5], [9, 2], [12, 2]] }
  };
  const fireflies = [[3, 2], [3, 1], [1, 1]];
  const heldOut = [
    ['left', [2, 9]], ['left', [7, 7]], ['right', [17, 11]], ['right', [14, 6]],
    ['up', [9, 17]], ['up', [7, 14]], ['down', [11, 3]], ['down', [14, 4]]
  ];
  const playNoise = [[0, 0], [1, -1], [5, -3], [-2, 2], [-2, -3], [1, -2]];
  const decoderCopy = {
    play: o('Play demo', '播放演示'),
    pause: o('Pause demo', '暂停演示'),
    resume: o('Resume demo', '继续演示'),
    ready: o('Your direction becomes a signal pattern.', '你选的方向会变成一组信号。'),
    demo: o('Demo · Follow the cursor and signal bars.', '演示 · 留意光标和信号条。'),
    demoStop: o('Demo paused. Use the pad to play.', '演示已暂停。点方向键就能玩。'),
    demoDone: o('Demo complete. Use the pad to take over.', '演示完成。点方向键接手。'),
    blank: o('Ready', '就绪'),
    mismatch: o('The decoder chose a different pattern. Try another move.', '解码器选了另一个方向。试着再走一步。'),
    moved: o('The signals matched your intended direction.', '解码方向与你的目标方向一致。'),
    edge: o('The cursor is at the edge. Aim back toward the firefly.', '光标到了边缘。试着转向萤火虫。'),
    caught: o('A firefly caught! Look for the next one.', '捉到一只！找找下一只。'),
    done: o('All three caught! Reset the game to play again.', '三只都捉到了！重置游戏再玩一次。'),
    goal: {
      left: o('Target to the left.', '目标在左侧。'),
      right: o('Target to the right.', '目标在右侧。'),
      up: o('Target above.', '目标在上方。'),
      down: o('Target below.', '目标在下方。'),
      upLeft: o('Target above and left.', '目标在左上方。'),
      upRight: o('Target above and right.', '目标在右上方。'),
      downLeft: o('Target below and left.', '目标在左下方。'),
      downRight: o('Target below and right.', '目标在右下方。')
    }
  };
  const fireflyScores = [
    o('0 / 3 caught', '已捉到 0 / 3 只'), o('1 / 3 caught', '已捉到 1 / 3 只'),
    o('2 / 3 caught', '已捉到 2 / 3 只'), o('★ 3 / 3 caught', '★ 已捉到 3 / 3 只')
  ];
  const testScores = Array.from({ length: heldOut.length + 1 }, (_, n) =>
    o(`${n} of 8 matched`, `匹配 ${n} / 8 条`));
  const sampleLabels = Object.fromEntries(Object.entries(directions).map(([dir, { name }]) => [dir,
    [1, 2, 3].map(n => o(`${name.en} · example ${n} of 3`, `${name.zh} · 第 ${n} 个，共 3 个例子`))
  ]));
  const pad = $('#directionPad');
  const sizeInput = $('#trainingSize');
  const arena = $('.bci-arena');
  const demoMoves = ['right', 'up', 'left', 'left'];
  const freshGame = () => ({ cursor: [2, 2], caught: 0, turns: 0, signal: [10, 9], result: null, message: 'ready' });
  const demo = { state: 'ready', timer: null, step: 0, game: null };
  let game = freshGame();
  let engaged = false;
  let sampleDirection = 'right';
  let sampleIndex = 0;
  const viewedSamples = new Map();

  function average(examples, axis) {
    return examples.reduce((sum, sample) => sum + sample[axis], 0) / examples.length;
  }
  function decode(signal, size) {
    const distances = Object.entries(directions).map(([name, { teaching }]) => {
      const examples = teaching.slice(0, size);
      return { name, distance: signal.reduce((sum, count, axis) => sum + (count - average(examples, axis)) ** 2, 0) };
    });
    return distances.reduce((best, candidate) => candidate.distance < best.distance ? candidate : best).name;
  }
  function place(element, [x, y]) {
    element.style.transform = `translate(${10 + x * 20}%, ${10 + y * 20}%)`;
  }
  function targetDirection({ caught, cursor: [cx, cy] }) {
    const [x, y] = fireflies[caught];
    if (x !== cx && y !== cy) return (y < cy ? 'up' : 'down') + (x < cx ? 'Left' : 'Right');
    if (x !== cx) return x < cx ? 'left' : 'right';
    return y < cy ? 'up' : 'down';
  }
  function renderDecoder() {
    const current = demo.game ?? game;
    const complete = current.caught === fireflies.length;
    const result = current.result;
    place($('#cursorPosition'), current.cursor);
    if (!complete) place($('#fireflyPosition'), fireflies[current.caught]);
    $('#firefly').hidden = complete;
    $('#board').dataset.complete = String(complete);
    setCopy('#fireflyScore', fireflyScores[current.caught]);
    current.signal.forEach((count, index) => {
      const channel = index === 0 ? 'A' : 'B';
      setCopy(`#arenaCount${channel}`, spikeCounts[count]);
      $(`#arenaBar${channel}`).style.transform = `scaleX(${count / 24})`;
    });
    setCopy('#intended', result ? directions[result.aim].name : decoderCopy.blank);
    setCopy('#decoded', result ? directions[result.choice].name : decoderCopy.blank);
    const message = { playing: 'demo', paused: 'demoStop', finished: 'demoDone' }[demo.state] ?? game.message;
    const status = $('.bci-game-status');
    if (demo.state === 'playing') status.setAttribute('aria-live', 'off');
    setCopy('#decoderFeedback', decoderCopy[message]);
    if (complete) {
      const hint = $('#targetHint');
      hint.textContent = '';
      visibleCopy.delete(hint);
    } else setCopy('#targetHint', decoderCopy.goal[targetDirection(current)]);
    if (demo.state !== 'playing') status.setAttribute('aria-live', 'polite');
    setCopy('#demoToggle', decoderCopy[{ playing: 'pause', paused: 'resume' }[demo.state] ?? 'play']);
    $('#demoToggle').setAttribute('aria-disabled', String(reduced.matches));
  }
  function sendSignal(current, aim, offset, trainingSize) {
    current.signal = directions[aim].source.map((n, axis) => Math.max(0, n + offset[axis]));
    const choice = decode(current.signal, trainingSize);
    const [dx, dy] = directions[choice].delta;
    const [x, y] = current.cursor;
    const next = [x + dx, y + dy];
    const inside = next.every(coordinate => coordinate >= 0 && coordinate < 5);
    if (inside) current.cursor = next;
    current.result = { aim, choice };
    current.message = !inside ? 'edge' : aim === choice ? 'moved' : 'mismatch';
    const target = fireflies[current.caught];
    if (current.cursor[0] === target[0] && current.cursor[1] === target[1]) {
      current.caught++;
      current.message = current.caught === fireflies.length ? 'done' : 'caught';
      const glow = $('#catchGlow');
      place(glow.parentElement, target);
      if (!reduced.matches) glow.animate?.(
        [{ opacity: .95, transform: 'translate(-50%, -50%) scale(.45)' },
         { opacity: 0, transform: 'translate(-50%, -50%) scale(2.6)' }],
        { duration: 720, easing: 'ease-out' });
    }
  }
  function scheduleDemo(delay) {
    demo.timer = setTimeout(() => {
      if (demo.step === demoMoves.length) {
        demo.state = 'finished';
        renderDecoder();
        return;
      }
      sendSignal(demo.game, demoMoves[demo.step++], [0, 0], 1);
      renderDecoder();
      scheduleDemo(760);
    }, delay);
  }
  function playDemo() {
    if (reduced.matches) return;
    if (demo.state !== 'paused') {
      demo.game = freshGame();
      demo.step = 0;
    }
    demo.state = 'playing';
    renderDecoder();
    scheduleDemo(550);
  }
  function stopDemo() {
    clearTimeout(demo.timer);
    demo.state = 'ready';
    demo.game = null;
  }
  function chooseDirection(direction) {
    engaged = true;
    stopDemo();
    if (game.caught < fireflies.length) {
      const offset = playNoise[game.turns++ % playNoise.length];
      sendSignal(game, direction, offset, +sizeInput.value);
    }
    renderDecoder();
  }
  $$('[data-dir]', pad).forEach(button => button.onclick = () => chooseDirection(button.dataset.dir));
  pad.addEventListener('keydown', event => {
    const direction = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[event.key];
    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (!event.repeat) chooseDirection(direction);
  });
  $('#demoToggle').onclick = () => {
    engaged = true;
    if (demo.state === 'playing') {
      clearTimeout(demo.timer);
      demo.state = 'paused';
      renderDecoder();
    } else playDemo();
  };
  $('#resetDecoder').onclick = () => {
    engaged = true;
    stopDemo();
    game = freshGame();
    renderDecoder();
  };
  onView(arena, () => {
    if (!engaged && !reduced.matches) playDemo();
  });

  const sampleButtons = $$('[data-sample]');
  function renderTraining() {
    const example = directions[sampleDirection].teaching[sampleIndex];
    example.forEach((count, index) => {
      const channel = index === 0 ? 'A' : 'B';
      $(`#feature${channel}`).setAttribute('d', spikePath(count));
      setCopy(`#count${channel}`, spikeCounts[count]);
    });
    sampleButtons.forEach(button => pressed(button, button.dataset.sample === sampleDirection));
    setCopy('#sampleLabel', sampleLabels[sampleDirection][sampleIndex]);
    const size = +sizeInput.value;
    $('#trainingSizeValue').value = size;
    const score = heldOut.filter(([direction, signal]) => decode(signal, size) === direction).length;
    setCopy('#trainingScore', testScores[score]);
    $('#trainingBar').style.transform = `scaleX(${score / heldOut.length})`;
  }
  sampleButtons.forEach(button => button.onclick = () => {
    sampleDirection = button.dataset.sample;
    sampleIndex = ((viewedSamples.get(sampleDirection) ?? -1) + 1) % 3;
    viewedSamples.set(sampleDirection, sampleIndex);
    renderTraining();
  });
  sizeInput.oninput = () => {
    engaged = true;
    stopDemo();
    renderDecoder();
    renderTraining();
  };

  const scopePaths = {
    cap: 'M0 40 Q22 36 39 45 T72 40 Q87 33 103 43 T142 41 T183 39 T232 43 T277 40 T324 41 T351 44 T400 39',
    implant: 'M0 42 H40 l9 4 4 -24 5 31 6 -11 H107 l10 5 5 -35 3 42 6 -12 H163 l6 5 5 -17 4 25 5 -13 H212 l7 6 4 -30 5 37 5 -13 H276 l7 5 4 -21 5 29 4 -13 H337 l6 5 4 -28 6 38 4 -15 H400',
    blink: 'M0 40 Q22 36 39 45 T72 40 Q87 33 103 43 T142 41 Q154 38 162 19 Q172 -1 184 19 T208 45 Q220 52 232 43 T277 40 T324 41 T351 44 T400 39'
  };
  const sensorCopy = {
    position: [o('Scalp', '头皮'), o('Implanted', '植入')],
    clear: o('Simulated trace. It shows the activity of many cells together.', '模拟曲线，显示许多细胞叠加后的活动。'),
    blink: o('Simulated trace. The blink adds a broad bump in the middle.', '模拟曲线。中间宽宽的波峰来自眨眼。')
  };
  const depthInput = $('#sensorDepth');
  let blink = false;
  function renderSensors() {
    const sensor = +depthInput.value;
    $('#sensorArt').dataset.sensor = sensor ? 'implant' : 'cap';
    $('.bci-sensor').dataset.sensor = sensor ? 'implant' : 'cap';
    $('#capWave').setAttribute('d', scopePaths[blink ? 'blink' : 'cap']);
    $('#implantWave').setAttribute('d', scopePaths.implant);
    setCopy('#capCaption', sensorCopy[blink ? 'blink' : 'clear']);
    setCopy('#sensorDepthValue', sensorCopy.position[sensor]);
    depthInput.setAttribute('aria-valuetext', L(sensorCopy.position[sensor]));
    pressed($('#blink'), blink);
  }
  depthInput.oninput = renderSensors;
  $('#blink').onclick = () => {
    blink = !blink;
    renderSensors();
  };
  onView($('.bci-sensor-grid'), () => {
    if (reduced.matches) return;
    for (const path of $$('.bci-traces path')) {
      path.animate?.([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 850 });
    }
  });

  const storyCopy = {
    speech: [o('Brain signal', '脑信号'), o('Hello!', '你好！'), o('Speaker · Hello!', '扬声器 · 你好！')],
    grasp: [o('Brain signal', '脑信号'), o('Grasp command', '抓握指令'), o('Glove closed', '手套已合拢')]
  };
  const stories = $$('[data-story]').map(card => {
    const kind = card.dataset.story;
    return { card, kind, control: $(`#${kind}Step`), touched: false, timer: null };
  });
  function renderStory(story) {
    const { card, kind, control } = story;
    const step = +control.value;
    const label = storyCopy[kind][step];
    card.dataset.step = String(step);
    setCopy(`#${kind}StepValue`, label);
    control.setAttribute('aria-valuetext', L(label));
    if (kind === 'speech') setCopy('#speechScene', label);
  }
  stories.forEach(story => {
    story.control.oninput = () => {
      story.touched = true;
      clearTimeout(story.timer);
      renderStory(story);
    };
    onView($('.bci-story-figure', story.card), () => {
      const next = () => {
        if (story.touched || reduced.matches) return;
        story.control.value++;
        renderStory(story);
        if (+story.control.value < 2) story.timer = setTimeout(next, 650);
      };
      if (!story.touched && !reduced.matches) story.timer = setTimeout(next, 650);
    });
  });

  const forumCases = [
    {
      id: 'privacy', icons: ['⇢', '▣'],
      prompt: o('The company that made the game wants to send Mei’s brain recordings to another company.', '游戏开发公司想把小梅的脑活动记录发给另一家公司。'),
      options: [
        { label: o('Automatic sharing', '自动分享'), outcome: o('Data leaves Mei’s device', '数据离开小梅的设备'), effect: o('Another company gets the data before Mei can make a choice.', '小梅还没来得及选择，另一家公司就拿到了数据。') },
        { label: o('Ask permission', '先征求同意'), outcome: o('Data waits for consent', '征得同意后才发送'), effect: o('Mei can find out who wants her data and decide whether to share it.', '小梅可以先了解谁想用她的数据，再决定是否分享。') }
      ]
    },
    {
      id: 'safety', icons: ['↗', 'Ⅱ'],
      prompt: o('Jay uses a robot to bring a drink. The decoder is unsure about the reach signal.', '杰伊用机器人递饮料。解码器拿不准这个信号是不是要伸手。'),
      options: [
        { label: o('Move immediately', '立刻移动'), outcome: o('The robot moves', '机器人开始移动'), effect: o('If it misread the signal, the robot could tip the cup.', '如果解码有误，机器人可能碰倒杯子。') },
        { label: o('Wait for confirmation', '等本人确认'), outcome: o('The robot pauses', '机器人暂停'), effect: o('Jay can stop a mistaken reach before the robot moves.', '机器人动起来之前，杰伊可以拦住错误的动作。') }
      ]
    },
    {
      id: 'access', icons: ['•', '•••'],
      prompt: o('A speech decoder works well for some people. Others have to repeat themselves.', '语音解码器能听懂一些人，另一些人却得反复说。'),
      options: [
        { label: o('Same test group', '原来的试用人群'), outcome: o('Some problems stay hidden', '有些问题可能被漏掉'), effect: o('A strong average can hide the people who have trouble being understood.', '平均成绩不错，也可能有人说的话很难被识别。') },
        { label: o('Broader test group', '邀请更多不同的人'), outcome: o('More people are represented', '听到更多使用者的体验'), effect: o('More volunteers can help the team spot whose speech is hardest to decode.', '更多志愿者参加，团队就更容易发现哪些人的话难以解码。') }
      ]
    }
  ];
  const forumSelect = $('#forumCase');
  const policyLevel = $('#policyLevel');
  function renderForum() {
    const scene = forumCases[+forumSelect.value];
    const setting = +policyLevel.value;
    const option = scene.options[setting];
    $('#forumArt').dataset.case = scene.id;
    $('#forumArt').dataset.setting = setting;
    $('#forumIcon').textContent = scene.icons[setting];
    setCopy('#forumPrompt', scene.prompt);
    setCopy('#policyLevelValue', option.label);
    policyLevel.setAttribute('aria-valuetext', L(option.label));
    setCopy('#forumOutcome', option.outcome);
    setCopy('#forumFeedback', option.effect);
  }
  forumSelect.onchange = () => {
    policyLevel.value = 0;
    renderForum();
  };
  policyLevel.oninput = renderForum;
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      stopSweep();
      stopDemo();
    }
    renderDecoder();
  });

  const quiz = [
    {
      q: o('What did the electrode detect in the neuron model?', '在神经元模型中，电极测到了什么？'),
      options: [o('Tiny changes in voltage', '微小的电压变化'), o('Light from the hand', '手发出的光'), o('Pressure from a finger', '手指的压力')], answer: 0,
      explain: o('Spikes are brief electrical changes. An electrode can pick up changes near it.', '尖峰是短暂的电变化。电极可以记录附近的电变化。')
    },
    {
      q: o('What does a scalp EEG cap mostly record?', '脑电帽在头皮上主要记录什么？'),
      options: [o('Activity from just one cell', '一个细胞的活动'), o('Combined activity from many cells', '许多细胞共同产生的活动'), o('The exact words someone is thinking', '一个人心里想的每个字')], answer: 1,
      explain: o('The cap measures voltage at the scalp. Many cells contribute to the signal.', '脑电帽测量头皮上的电压。许多细胞的活动一起构成这个信号。')
    },
    {
      q: o('Why might researchers choose an implant to record one small area?', '想记录一小片脑区的活动，为什么研究人员可能选植入电极？'),
      options: [o('It is easy to take off like a cap', '它像脑电帽一样容易取下'), o('It always gives the right answer', '它总能给出正确答案'), o('It can capture more detail nearby', '它能记录到附近更细微的变化')], answer: 2,
      explain: o('The sensors sit closer to the source. Placing them requires surgery, which carries risks.', '传感器离信号来源更近。安装它们需要手术，手术有风险。')
    },
    {
      q: o('In the firefly game, what does a label like “up” tell the decoder?', '在追萤火虫游戏里，「上」这样的标签给解码器提供了什么信息？'),
      options: [o('Which movement goes with that example', '这个信号例子对应哪个动作'), o('Which electrode to turn off', '该关掉哪个电极'), o('Where all the fireflies are hiding', '所有萤火虫躲在哪里')], answer: 0,
      explain: o('Each label connects a signal example to an intended movement. The decoder learns from those pairs.', '每个标签把一个信号例子对应到一个动作。解码器用这些成对的信息学习。')
    },
    {
      q: o('How can you fairly test whether more examples helped the decoder?', '怎样公平比较更多训练例子有没有帮助？'),
      options: [o('Make the test easier after training', '多训练后，换一组更容易的测试信号'), o('Use the same separate test signals each time', '每次都用同一组独立的测试信号'), o('Count only the outputs you liked', '只数自己满意的输出')], answer: 1,
      explain: o('Both models face the same test. Separate examples check how they handle new signals.', '两个模型用同一组测试信号。测试信号与训练例子分开，才能检验模型能否判断新信号。')
    },
    {
      q: o('Which tool helped the NEO trial participant grasp a bottle?', '在 NEO 试验中，什么工具帮助参与者握住水瓶？'),
      options: [o('A microphone', '麦克风'), o('A keyboard', '键盘'), o('An air-powered glove', '气动手套')], answer: 2,
      explain: o('The BCI decoded an attempt to grasp. A powered glove helped move the fingers.', '脑机接口解码抓握意图。气动手套帮助带动手指。')
    },
    {
      q: o('What happened before Casey’s BCI played a voice?', '凯西的脑机接口播放语音前，先发生了什么？'),
      options: [o('The computer decoded brain activity linked to attempted speech', '电脑解码了与尝试说话相关的脑活动'), o('The implant measured sounds from the room', '植入设备测量了房间里的声音'), o('A glove typed a sentence on its own', '手套自己打出了一句话')], answer: 0,
      explain: o('The decoder turned patterns from his attempt to speak into text. The system could voice it.', '解码器把他尝试说话时的信号模式变成文字，系统再把文字读出来。')
    },
    {
      q: o('What is informed consent for sharing brain data?', '分享脑数据前，怎样才算取得知情同意？'),
      options: [o('The device maker clicks “agree” for everyone', '设备厂商替大家点「同意」'), o('The person understands the use and chooses freely', '本人了解用途，自愿决定'), o('Someone agrees after the data has been sent', '发出数据后，再请人同意')], answer: 1,
      explain: o('Someone deciding about sharing should understand who wants the data and why. Saying no must be possible.', '本人应知道谁需要数据、用来做什么，并且可以说不。')
    }
  ];

  const plain = html => {
    const template = document.createElement('template');
    template.innerHTML = html.replace(/<br\s*\/?\s*>/gi, ' ');
    return template.content.textContent.trim();
  };
  const staticElements = $$('.bci-skip, .bci-hero [data-zh], .bci-hero [data-zh-html], main [data-zh], main [data-zh-html]').filter(element => !element.closest('.lp-credit'));
  const staticCopy = new Map(staticElements.map(element => [element, element.hasAttribute('data-zh-html')
    ? o(plain(element.dataset.enHtml ?? element.innerHTML), plain(element.dataset.zhHtml))
    : o((element.dataset.en ?? element.textContent).trim(), element.dataset.zh)]));
  const pairs = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  function collectCopy(value) {
    if (!value || typeof value !== 'object') return [];
    if (typeof value.en === 'string' && typeof value.zh === 'string') return [value];
    return Object.values(value).flatMap(collectCopy);
  }
  const altCopy = $$('[data-alt-zh]').map(image => ({ image, label: o(image.alt, image.dataset.altZh) }));
  altCopy.forEach(({ image, label }) => staticCopy.set(image, label));
  const navCopy = $$('[data-nav]').map(section => o(section.dataset.nav, section.dataset.navZh));
  const voiceLabel = o('Read-aloud voice', '朗读声音');
  const referencesLabel = o($('#references').getAttribute('aria-label'), $('#references').dataset.labelZh);
  const ethicsSource = $('#ethicsSource');
  const ethicsUrl = o(ethicsSource.href, 'https://www.unesco.org/zh/legal-affairs/recommendation-ethics-neurotechnology');
  const quizStatus = [
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...Array.from({ length: quiz.length }, (_, i) => o(
      Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
      Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length))),
    ...Array.from({ length: quiz.length + 1 }, (_, score) => o(
      Lab.UI.done.en.replace('{s}', score).replace('{t}', quiz.length),
      Lab.UI.done.zh.replace('{s}', score).replace('{t}', quiz.length))),
    ...quiz.map(q => o(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh))
  ];
  Lab.readAll(() => pairs([
    ...staticCopy.values(), ...navCopy, ...quizStatus, voiceLabel, referencesLabel,
    Lab.UI.home, Lab.UI.theme, ...collectCopy([
      listenCopy, decoderCopy, fireflyScores, testScores, directions, sampleLabels, sensorCopy, storyCopy, forumCases
    ])
  ]));
  if (Lab.collectAll) {
    Lab.registerPool(pairs([...collectCopy(quiz), ...quizStatus]));
  }
  let activeReader;
  function spokenText(element, skip = 'rt, rp, .py') {
    const copy = element.cloneNode(true);
    $$(skip, copy).forEach(node => node.remove());
    return copy.textContent.trim();
  }
  function quizLines() {
    const host = $('#quiz');
    const progress = $('.qtext small', host);
    return [
      progress && spokenText(progress), spokenText($('.qtext', host), 'small, rt, rp, .py'),
      ...$$('.opt, .feedback, .explain, .qnext', host).filter(element => element.getClientRects().length).map(element => spokenText(element))
    ].filter(Boolean);
  }
  $$('[data-read-section]').forEach(button => button.onclick = event => {
    const section = document.getElementById(button.dataset.readSection);
    if (activeReader === button && Lab.speaking()) {
      activeReader = null;
      Lab.stopSpeech();
      return;
    }
    const entries = new Map([...staticCopy, ...visibleCopy]);
    const lines = $$('*', section)
      .filter(element => entries.has(element) && element !== button && element.getClientRects().length &&
        !element.closest('details:not([open]) > :not(summary)'))
      .map(element => ({ text: L(entries.get(element)), live: !!element.closest('[data-read-live]') }));
    if (section.id === 'check') lines.push(...quizLines().map(text => ({ text, live: false })));
    const lang = Lab.lang;
    activeReader = button;
    const speakNext = index => {
      if (activeReader !== button || Lab.lang !== lang) return;
      if (index >= lines.length) {
        activeReader = null;
        return;
      }
      (lines[index].live ? speakLiveValue : Lab.speak)(lines[index].text, { lang, onend: ok => {
        if (ok) speakNext(index + 1);
        else if (activeReader === button) activeReader = null;
      } });
    };
    speakNext(0);
  });

  Lab.ready(() => {
    // Preview the catalog breadcrumb even while the hub marks this lesson as coming soon.
    if (!Lab.topic) {
      const topic = Lab.subject?.soon?.find(entry => entry.id === document.body.dataset.topic);
      const crumb = $('.lab-nav .crumb');
      if (topic && crumb) {
        Lab.topic = topic;
        const tail = document.createElement('span');
        const label = document.createElement('span');
        tail.className = 't';
        label.dataset.en = topic.en;
        label.dataset.zh = topic.zh;
        label.textContent = L(topic);
        tail.append('/ ', label);
        crumb.append(tail);
      }
    }
    Lab.readAll(() => pairs([Lab.subject, Lab.topic].filter(Boolean)));
    const footer = $('.lab-footer > p');
    if (footer) {
      const summary = o('Nervous system regulation and AI · NGSS MS-LS1-8 extension · AI4K12', '神经调节与人工智能 · NGSS MS-LS1-8  · AI4K12');
      footer.textContent = summary.en;
      footer.dataset.zh = summary.zh;
      footer.dataset.en = summary.en;
      Lab.translate(footer.parentNode);
      Lab.readAll(() => pairs([summary]));
    }
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
    const feedback = $('.feedback', quizHost);
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'quizExplanation');
    $('.explain', quizHost).id = 'quizExplanation';
    const question = $('.qtext', quizHost);
    question.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      else if (event.target.closest('.qnext')) question.focus();
    });
  });
  renderListener();
  renderDecoder();
  renderTraining();
  renderSensors();
  stories.forEach(renderStory);
  renderForum();
  Lab.onLang(() => {
    activeReader = null;
    if (Lab.topic) document.title = `${L(Lab.topic)} · ${L(Lab.UI.home)}`;
    renderListener();
    if (listening.audioFailed) setCopy('#spikeAudioStatus', listenCopy.soundUnavailable);
    renderDecoder();
    renderTraining();
    renderSensors();
    stories.forEach(renderStory);
    renderForum();
    altCopy.forEach(({ image, label }) => { image.alt = L(label); });
    ethicsSource.href = L(ethicsUrl);
    $('#references').setAttribute('aria-label', L(referencesLabel));
    for (const [selector, copy] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]]) {
      const button = $(selector);
      button.title = L(copy);
      button.setAttribute('aria-label', L(copy));
    }
    $$('.lab-lang button').forEach(button => {
      button.lang = button.dataset.lang;
      pressed(button, button.dataset.lang === Lab.lang);
    });
    if (document.documentElement.classList.contains('bci-loading')) {
      window.LabPinyin?.refresh();
      document.documentElement.classList.remove('bci-loading');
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
