(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const o = (en, zh) => ({ en, zh });
  const visibleCopy = new Map();
  const setCopy = (target, copy) => {
    const element = typeof target === 'string' ? $(target) : target;
    visibleCopy.set(element, copy);
    const text = L(copy);
    if (element.textContent !== text) element.textContent = text;
  };
  const pressed = (element, active) => element.setAttribute('aria-pressed', String(active));
  const show = (selector, visible) => { $(selector).hidden = !visible; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const spikeCounts = Array.from({ length: 25 }, (_, n) => o(`${n} ${n === 1 ? 'spike' : 'spikes'}`, `${n} 个尖峰`));

  // The same spike times drive the picture and the optional sound.
  function spikesAt(count) {
    return Array.from({ length: count }, (_, i) => 28 + (i + 0.5 + 0.23 * Math.sin(i * 3.7 + count)) * 344 / count);
  }
  function spikePath(count) {
    return `M0 37 ${spikesAt(count).map(x => `L${x - 5} 37 l3 3 2 -27 3 34 3 -10`).join(' ')} L400 37`;
  }
  const listener = $('#listener');
  const trace = $('#spikeTrace');
  const listening = { guess: null, reveal: null, reach: false, sound: false, audioFailed: false, animation: null, audio: null, clicks: [] };
  const listenCopy = {
    more: o('You called it! This cell went from two to eight spikes in one second.', '猜中了！这个细胞一秒内的放电次数从两次变成了八次。'),
    fewer: o('Surprise! This cell fired eight times in one second. Try Rest to compare.', '结果有点意外！这个细胞一秒放电八次。选「静息」比一比。'),
    rest: o('Even at rest, this cell fires twice in one second.', '即使手不动，这个细胞也会在一秒内放电两次。'),
    reach: o('During the reach, the peaks are closer together. This cell fires more often.', '手伸出去时，尖峰挨得更近。这个细胞放电更频繁了。'),
    handRest: o('Hand at rest', '手保持不动'),
    handReach: o('Hand reaching', '手伸向目标'),
    sound: o('Spike clicks', '放电提示音'),
    soundUnavailable: o('Clicks are unavailable here. You can still watch the peaks.', '这里无法播放提示音。你还可以观察曲线的尖峰。')
  };
  function renderListener() {
    listener.dataset.reach = String(listening.reach);
    trace.setAttribute('d', spikePath(listening.reach ? 8 : 2));
    setCopy('#handState', listening.reach ? listenCopy.handReach : listenCopy.handRest);
    setCopy('#spikeCount', spikeCounts[listening.reach ? 8 : 2]);
    setCopy('#spikeSound', listenCopy.sound);
    pressed($('#spikeSound'), listening.sound);
    pressed($('#rest'), !listening.reach);
    pressed($('#reach'), listening.reach);
    $$('[data-predict]').forEach(button => pressed(button, button.dataset.predict === listening.guess));
    show('#spikePredict', !listening.reveal);
    show('#testReach', !!listening.guess && !listening.reveal);
    show('#spikeReplay', !!listening.reveal);
    show('#listenTools', !!listening.reveal);
    show('#spikeFeedback', !!listening.reveal);
    if (listening.reveal) setCopy('#spikeFeedback', listenCopy[listening.reveal]);
    show('#spikeAudioStatus', listening.audioFailed);
    if (listening.audioFailed) setCopy('#spikeAudioStatus', listenCopy.soundUnavailable);
  }
  function stopClicks() {
    for (const click of listening.clicks) click.stop();
    listening.clicks = [];
  }
  function playClicks(count) {
    if (!listening.sound || listening.audio?.state !== 'running') return;
    const audio = listening.audio;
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
  function replayTrace() {
    listening.animation?.cancel();
    listener.dataset.playing = 'false';
    stopClicks();
    playClicks(listening.reach ? 8 : 2);
    if (reduced.matches || !trace.animate) return;
    listener.dataset.playing = 'true';
    listening.animation = trace.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1000 });
    listening.animation.onfinish = () => { listener.dataset.playing = 'false'; };
  }
  $$('[data-predict]').forEach(button => button.onclick = () => {
    listening.guess = button.dataset.predict;
    renderListener();
  });
  $('#testReach').onclick = () => {
    listening.reveal = listening.guess;
    listening.reach = true;
    renderListener();
    replayTrace();
    $('#rest').focus();
  };
  for (const motion of ['rest', 'reach']) {
    $('#' + motion).onclick = () => {
      listening.reveal = motion;
      listening.reach = motion === 'reach';
      renderListener();
      replayTrace();
    };
  }
  $('#spikeSound').hidden = !(window.AudioContext || window.webkitAudioContext);
  $('#spikeSound').onclick = async () => {
    listening.sound = !listening.sound;
    listening.audioFailed = false;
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
      renderListener();
    }
  };
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    listening.animation?.cancel();
    listener.dataset.playing = 'false';
  });
  $('#resetListen').onclick = () => {
    listening.animation?.cancel();
    stopClicks();
    listener.dataset.playing = 'false';
    Object.assign(listening, { guess: null, reveal: null, reach: false, sound: false, audioFailed: false });
    renderListener();
    $('[data-predict]').focus();
  };

  const directions = {
    left: { glyph: '←', name: o('Left', '左'), delta: [-1, 0], source: [4, 9], teaching: [[6, 10], [2, 8], [4, 9]] },
    right: { glyph: '→', name: o('Right', '右'), delta: [1, 0], source: [16, 9], teaching: [[14, 11], [17, 7], [17, 9]] },
    up: { glyph: '↑', name: o('Up', '上'), delta: [0, -1], source: [10, 16], teaching: [[12, 14], [8, 16], [10, 18]] },
    down: { glyph: '↓', name: o('Down', '下'), delta: [0, 1], source: [10, 3], teaching: [[9, 5], [9, 2], [12, 2]] }
  };
  const trainingOrder = Object.keys(directions);
  const fireflies = [[2, 1], [3, 1], [1, 1]];
  const heldOut = [
    ['left', [2, 9]], ['left', [7, 7]], ['right', [17, 11]], ['right', [14, 6]],
    ['up', [9, 17]], ['up', [7, 14]], ['down', [11, 3]], ['down', [14, 4]]
  ];
  const playNoise = [[0, 0], [1, -1], [5, -3], [-2, 2], [0, 1], [1, -2]];
  const decoderCopy = {
    demo: o('Catch your first firefly', '先捉一只萤火虫'),
    demoCue: o('Which way should the cursor go?', '光标该往哪边走？'),
    demoTry: o('The firefly is still to the right. Try that direction.', '萤火虫还在右边。试试向右。'),
    demoCaught: o('You caught it! A decoder turned a simulated signal into a move.', '捉到了！解码器把模拟信号变成了一次移动。'),
    demoDone: o('A decoder is a program that turns patterns into instructions. Teach it four moves.', '解码器是把信号模式变成指令的程序。来教它四个方向。'),
    teach: o('Label a signal', '给信号加标签'),
    play: o('Guide the cursor', '移动光标'),
    trainHint: o('Look at the arrow. Use the label that matches it.', '看一看箭头，选和它方向相同的标签。'),
    learned: o('Example saved. Try the next arrow.', '例子存好了。试试下一个箭头。'),
    trained: o('Four labels saved. The decoder now matches new signals to the patterns it learned.', '四个例子都存好了。解码器会把新信号和学过的模式进行比较。'),
    practiceBoard: o('The arrow shows the move. The bars count spikes in one second.', '箭头显示移动方向。两条横条分别表示一秒内的放电次数。'),
    playCue: o('Aim at the firefly. Watch where the cursor actually goes.', '瞄准萤火虫。看看光标实际往哪边走。'),
    missed: o('The signals looked alike. Check the guess, then aim again.', '两种信号太像了。看看电脑猜的方向，再瞄准一次。'),
    moved: o('Your aim and the guess matched. Check where the firefly is now.', '电脑猜对了方向。看看萤火虫现在在哪边。'),
    edge: o('The cursor hit an edge. Try aiming back toward the firefly.', '光标到了边缘。试着转向萤火虫。'),
    caught: o('A firefly caught! Look for the next one.', '捉到一只！找找下一只萤火虫。'),
    done: o('All three fireflies caught. Try the training challenge or reset the arena.', '三只萤火虫都捉到了！可以挑战更多训练，也可以重来。'),
    help: o('You predicted it. More examples helped on these eight signals.', '猜中了。这 8 条信号里，例子多了，猜对的也多了。'),
    same: o('This time, more examples helped. The decoder had a better idea of each pattern.', '这一次，多学几个例子有帮助。解码器更熟悉每个方向的信号模式。'),
    compareWhy: o('The decoder learns a typical pattern for each direction. Learning from examples is called machine learning.', '解码器学习每个方向的典型信号模式。让电脑从例子中学习，叫作机器学习。'),
    baseline: o('Now using one example per direction. Try another move.', '现在每个方向只用一个例子。再试着移动一次。'),
    enriched: o('Now using three examples per direction. Try another move.', '现在每个方向用了三个例子。再试着移动一次。'),
    goal: {
      left: o('The firefly is to the left of the cursor.', '萤火虫在光标左侧。'),
      right: o('The firefly is to the right of the cursor.', '萤火虫在光标右侧。'),
      up: o('The firefly is above the cursor.', '萤火虫在光标上方。'),
      down: o('The firefly is below the cursor.', '萤火虫在光标下方。'),
      upLeft: o('The firefly is above and left of the cursor.', '萤火虫在光标左上方。'),
      upRight: o('The firefly is above and right of the cursor.', '萤火虫在光标右上方。'),
      downLeft: o('The firefly is below and left of the cursor.', '萤火虫在光标左下方。'),
      downRight: o('The firefly is below and right of the cursor.', '萤火虫在光标右下方。')
    },
    aim: {
      left: o('1 of 4 · This signal means ← Left.', '第 1 条，共 4 条。这条信号表示「← 左」。'),
      right: o('2 of 4 · This signal means → Right.', '第 2 条，共 4 条。这条信号表示「→ 右」。'),
      up: o('3 of 4 · This signal means ↑ Up.', '第 3 条，共 4 条。这条信号表示「↑ 上」。'),
      down: o('4 of 4 · This signal means ↓ Down.', '第 4 条，共 4 条。这条信号表示「↓ 下」。')
    }
  };
  const demoScore = [o('First catch', '试捉一只'), o('★ First catch!', '★ 捉到第一只！')];
  const fireflyScores = [o('0 / 3 caught', '已捉到 0 / 3 只'), o('1 / 3 caught', '已捉到 1 / 3 只'), o('2 / 3 caught', '已捉到 2 / 3 只'), o('★ 3 / 3 caught', '★ 已捉到 3 / 3 只')];
  const testScores = Array.from({ length: heldOut.length + 1 }, (_, n) => o(`${n} of 8 correct`, `答对 ${n} / 8 条`));
  const directionButtons = $$('[data-dir]');
  const initialExamples = Object.fromEntries(trainingOrder.map(direction => [direction, directions[direction].teaching.slice(0, 1)]));
  let game;
  function dialPositions(element, [x, y]) {
    element.style.transform = `translate(${10 + x * 20}%, ${10 + y * 20}%)`;
  }
  function average(data, axis) {
    return data.reduce((sum, sample) => sum + sample[axis], 0) / data.length;
  }
  function decode(signal, examples) {
    const distances = trainingOrder.map(name => ({ name, distance: signal.reduce((sum, count, axis) => sum + (count - average(examples[name], axis)) ** 2, 0) }));
    return distances.reduce((best, candidate) => candidate.distance < best.distance ? candidate : best).name;
  }
  function goalDirection() {
    const [x, y] = fireflies[game.caught];
    const [cx, cy] = game.cursor;
    if (x !== cx && y !== cy) return (y < cy ? 'up' : 'down') + (x < cx ? 'Left' : 'Right');
    if (x !== cx) return x < cx ? 'left' : 'right';
    return y < cy ? 'up' : 'down';
  }
  function renderDecoder() {
    const nextLabel = game.phase === 'label' ? trainingOrder[game.labelled] : null;
    const complete = game.phase === 'play' && game.caught === fireflies.length;
    const demo = game.phase === 'demo' || game.phase === 'demoDone';
    const demoDone = game.phase === 'demoDone';
    const challenge = game.phase === 'play' && (game.caught > 0 || !!game.trainingGuess);
    $('#board').dataset.stage = game.phase;
    const [a, b] = game.signal;
    $('#featureA').setAttribute('d', spikePath(a));
    $('#featureB').setAttribute('d', spikePath(b));
    setCopy('#countA', spikeCounts[a]);
    setCopy('#countB', spikeCounts[b]);
    for (const [channel, count] of [['A', a], ['B', b]]) {
      setCopy(`#arenaCount${channel}`, spikeCounts[count]);
      $(`#arenaBar${channel}`).style.transform = `scaleX(${count / 24})`;
    }
    setCopy('#decoderStep', demo ? decoderCopy.demo : nextLabel ? decoderCopy.teach : decoderCopy.play);
    setCopy('#decoderCue', demoDone ? decoderCopy.demoDone : demo ? decoderCopy.demoCue : nextLabel ? decoderCopy.aim[nextLabel] : decoderCopy.playCue);
    setCopy('#fireflyScore', demo ? demoScore[+demoDone] : fireflyScores[game.caught]);
    setCopy('#boardCaption', nextLabel ? decoderCopy.practiceBoard : complete ? decoderCopy.done : demoDone ? decoderCopy.demoCaught : decoderCopy.goal[demo ? 'right' : goalDirection()]);
    $('#sampleArrow').textContent = nextLabel ? directions[nextLabel].glyph : '';
    dialPositions($('#cursorPosition'), game.cursor);
    if (!complete) dialPositions($('#fireflyPosition'), demo ? [3, 2] : fireflies[game.caught]);
    show('#firefly', !complete && !demoDone && !nextLabel);
    show('#cursor', !nextLabel);
    show('#sampleArrow', !!nextLabel);
    show('#arenaSignals', !demo);
    show('#directionPad', !complete && !demoDone);
    show('#startTraining', demoDone);
    show('#decoderCue', !complete);
    show('#decoderFeedback', !!game.message);
    if (game.message) setCopy('#decoderFeedback', decoderCopy[game.message]);
    show('#decoderOutput', !!game.result);
    if (game.result) {
      setCopy('#intended', directions[game.result.aim].name);
      setCopy('#decoded', directions[game.result.guess].name);
    }
    const alternatives = demo ? ['up', 'right'] : nextLabel ? [nextLabel, trainingOrder[(game.labelled + 1) % trainingOrder.length]] : trainingOrder;
    directionButtons.forEach(button => {
      const direction = button.dataset.dir;
      button.hidden = !alternatives.includes(direction);
      button.classList.toggle('bci-chosen', direction === game.result?.aim);
    });
    show('#signalDetails', game.phase === 'play');
    show('#trainingChallenge', challenge);
    show('#trainingPrediction', !game.trainingGuess);
    show('#trainingScores', !!game.trainingGuess);
    show('#trainingUse', !!game.trainingGuess);
    show('#trainingFeedback', !!game.trainingMessage);
    if (game.trainingMessage) setCopy('#trainingFeedback', decoderCopy[game.trainingMessage]);
    if (game.trainingGuess) {
      for (const [name, size] of [['small', 1], ['large', 3]]) {
        const score = game.scores.get(size);
        setCopy('#' + name + 'Score', testScores[score]);
        $('#' + name + 'Bar').style.transform = `scaleX(${score / heldOut.length})`;
      }
      setCopy('#trainingWhy', decoderCopy.compareWhy);
    }
    pressed($('#baseline'), game.activeSet === 1);
    pressed($('#enrich'), game.activeSet === 3);
  }
  function resetDecoder() {
    game = {
      phase: 'demo', labelled: 0, examples: {}, signal: directions.right.source, cursor: [2, 2], caught: 0,
      result: null, message: null, turns: 0, activeSet: 1, scores: new Map(), trainingGuess: null, trainingMessage: null
    };
    $('#trainingChallenge').open = false;
    $('#signalDetails').open = false;
    renderDecoder();
  }
  $('#startTraining').onclick = () => {
    Object.assign(game, { phase: 'label', cursor: [2, 2], signal: directions.left.teaching[0], message: null });
    renderDecoder();
    $('[data-dir]:not([hidden])').focus({ preventScroll: true });
  };
  function labelExample(label) {
    const expected = trainingOrder[game.labelled];
    if (label !== expected) {
      game.message = 'trainHint';
      return;
    }
    game.examples[label] = [game.signal];
    game.labelled++;
    const next = trainingOrder[game.labelled];
    game.message = next ? 'learned' : 'trained';
    if (next) game.signal = directions[next].teaching[0];
    else {
      game.phase = 'play';
    }
  }
  function sendSignal(aim) {
    const offset = playNoise[game.turns % playNoise.length];
    game.turns++;
    game.signal = directions[aim].source.map((n, axis) => Math.max(0, n + offset[axis]));
    const guess = decode(game.signal, game.examples);
    const [dx, dy] = directions[guess].delta;
    const [x, y] = game.cursor;
    const inside = x + dx >= 0 && x + dx < 5 && y + dy >= 0 && y + dy < 5;
    if (inside) game.cursor = [x + dx, y + dy];
    game.result = { aim, guess };
    game.message = !inside ? 'edge' : aim === guess ? 'moved' : 'missed';
    const [gx, gy] = fireflies[game.caught];
    if (game.cursor[0] === gx && game.cursor[1] === gy) {
      game.caught++;
      game.message = game.caught === fireflies.length ? 'done' : 'caught';
    }
  }
  function chooseDirection(direction) {
    const button = $(`[data-dir="${direction}"]`);
    if (button.hidden || game.phase === 'demoDone' || game.caught === fireflies.length) return;
    const wasLabelling = game.phase === 'label';
    const previousLabel = game.labelled;
    if (game.phase === 'demo') {
      game.signal = directions[direction].source;
      if (decode(game.signal, initialExamples) === 'right') {
        Object.assign(game, { phase: 'demoDone', cursor: [3, 2], message: null });
      } else {
        game.message = 'demoTry';
        if (!reduced.matches) $('#cursor').animate?.([
          { transform: 'translate(-50%, -50%)' },
          { transform: 'translate(-50%, -90%)', offset: .35 },
          { transform: 'translate(-50%, -50%)' }
        ], { duration: 330, easing: 'ease-out' });
      }
    } else if (wasLabelling) labelExample(direction);
    else sendSignal(direction);
    renderDecoder();
    if (game.phase === 'demoDone') $('#startTraining').focus();
    else if (game.caught === fireflies.length) $('#trainingChallenge summary').focus();
    else if (wasLabelling && previousLabel !== game.labelled) {
      $('#decoderCue').focus({ preventScroll: true });
    }
  }
  directionButtons.forEach(button => button.onclick = () => chooseDirection(button.dataset.dir));
  $('.bci-controls').addEventListener('keydown', event => {
    const direction = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[event.key];
    if (!event.target.closest('#directionPad, #decoderCue') || !direction ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        $(`[data-dir="${direction}"]`).hidden || $('#directionPad').hidden) return;
    event.preventDefault();
    if (!event.repeat) chooseDirection(direction);
  });
  $('#resetDecoder').onclick = () => {
    resetDecoder();
    $('[data-dir]:not([hidden])').focus({ preventScroll: true });
  };
  function examplesFor(size) {
    return Object.fromEntries(trainingOrder.map(direction => [direction, [
      game.examples[direction][0], ...directions[direction].teaching.slice(1, size)
    ]]));
  }
  function useTraining(size) {
    game.examples = examplesFor(size);
    game.activeSet = size;
    if (game.caught === fireflies.length) {
      Object.assign(game, { cursor: [2, 2], caught: 0, turns: 0, result: null });
    }
    game.message = size === 1 ? 'baseline' : 'enriched';
    $('#trainingChallenge').open = false;
    renderDecoder();
    $('.bci-pad button:not([hidden])').focus();
  }
  $$('[data-training-guess]').forEach(button => button.onclick = () => {
    game.trainingGuess = button.dataset.trainingGuess;
    game.trainingMessage = game.trainingGuess;
    for (const size of [1, 3]) {
      const examples = examplesFor(size);
      game.scores.set(size, heldOut.filter(([direction, signal]) => decode(signal, examples) === direction).length);
    }
    renderDecoder();
    $('#trainingFeedback').focus();
  });
  $('#baseline').onclick = () => useTraining(1);
  $('#enrich').onclick = () => useTraining(3);

  const sensors = { guess: null, compared: false, blink: false, blinkTried: false };
  const sensorCopy = {
    capTrace: o('Simulated trace. This scalp recording blends signals from many cells.', '模拟曲线：头皮上记录到的是许多细胞活动叠加后的信号。'),
    blinkTrace: o('A blink adds the big bump in the middle.', '曲线中间的大波是眨眼带来的。'),
    cap: o('The scalp picks up a mix of activity. Can the closer sensor show finer detail?', '头皮上测到的是叠在一起的活动。靠得更近，细节会更清楚吗？'),
    implant: o('You picked the closer spot. Compare it with the scalp trace.', '你选了更近的位置。和头皮上的记录比一比。'),
    compared: o('A scalp cap needs no surgery. An implant can show finer detail. Surgery has risks, including infection.', '戴脑电帽不用做手术。植入电极能记录更多细节。手术有感染等风险。'),
    blinkOn: o('Electrical activity around the eyes can cover part of the brain signal. That’s interference.', '眼睛周围的电活动会盖住一部分脑信号。这叫干扰。'),
    blinkOff: o('The blink is gone. Compare the two traces again.', '眨眼带来的大波峰消失了。再比一比两条曲线。')
  };
  const scopePaths = {
    cap: 'M0 40 Q22 36 39 45 T72 40 Q87 33 103 43 T142 41 T183 39 T232 43 T277 40 T324 41 T351 44 T400 39',
    implant: 'M0 42 H40 l9 4 4 -24 5 31 6 -11 H107 l10 5 5 -35 3 42 6 -12 H163 l6 5 5 -17 4 25 5 -13 H212 l7 6 4 -30 5 37 5 -13 H276 l7 5 4 -21 5 29 4 -13 H337 l6 5 4 -28 6 38 4 -15 H400',
    blink: 'M0 40 Q22 36 39 45 T72 40 Q87 33 103 43 T142 41 Q154 38 162 19 Q172 -1 184 19 T208 45 Q220 52 232 43 T277 40 T324 41 T351 44 T400 39'
  };
  const sensorButtons = $$('[data-sensor]', $('#sensorChoices'));
  function renderSensors() {
    const { guess, compared, blink } = sensors;
    $('#sensorArt').dataset.sensor = compared ? 'both' : guess || 'preview';
    $('#capWave').setAttribute('d', scopePaths[blink ? 'blink' : 'cap']);
    $('#implantWave').setAttribute('d', scopePaths.implant);
    setCopy('#capCaption', sensorCopy[blink ? 'blinkTrace' : 'capTrace']);
    show('#sensorPrompt', !guess);
    show('#sensorChoices', !guess);
    show('#sensorTraces', !!guess);
    show('#capTrace', compared || guess === 'cap');
    show('#implantTrace', compared || guess === 'implant');
    show('#sensorFeedback', !!guess);
    if (guess) setCopy('#sensorFeedback', sensorCopy[sensors.blinkTried ? (blink ? 'blinkOn' : 'blinkOff') : compared ? 'compared' : guess]);
    show('#compareSensors', !!guess && !compared);
    show('#blink', compared);
    show('#blinkPrompt', compared && !sensors.blinkTried);
    show('#resetSensors', !!guess);
    pressed($('#blink'), sensors.blink);
  }
  sensorButtons.forEach(button => button.onclick = () => {
    sensors.guess = button.dataset.sensor;
    renderSensors();
    $('#compareSensors').focus();
  });
  $('#compareSensors').onclick = () => {
    sensors.compared = true;
    renderSensors();
    $('#blink').focus();
  };
  $('#blink').onclick = () => {
    sensors.blink = !sensors.blink;
    sensors.blinkTried = true;
    renderSensors();
  };
  $('#resetSensors').onclick = () => {
    Object.assign(sensors, { guess: null, compared: false, blink: false, blinkTried: false });
    renderSensors();
    sensorButtons[0].focus();
  };

  const storyCopy = {
    words: o('Yes! The computer made words from brain signals. A computer voice read them aloud.', '猜中了！电脑用脑信号生成文字，再用合成语音读出来。'),
    volume: o('Turning up the volume makes sounds louder. Here, brain signals became words and speech.', '调高音量能让声音变大。这里，电脑用脑信号生成了文字和语音。'),
    glove: o('Yes. The glove moved his fingers when the system detected a grasp attempt.', '对。系统识别到抓握意图后，手套就带动他的手指合拢。'),
    speaker: o('A speaker makes sound. This system sent a movement command to a glove.', '扬声器能发声。这套系统把动作指令发给了手套。')
  };
  const stories = $$('[data-story]');
  function renderStory(card) {
    const choice = card.dataset.choice;
    card.dataset.revealed = String(!!choice);
    const feedback = $('.bci-feedback', card);
    feedback.hidden = !choice;
    $('.bci-story-detail', card).hidden = !choice;
    const greeting = $('.bci-speech-lines span', card);
    if (greeting) greeting.hidden = !choice;
    if (choice) setCopy(feedback, storyCopy[choice]);
    $$('[data-story-choice]', card).forEach(button => pressed(button, button.dataset.storyChoice === choice));
  }
  stories.forEach(card => card.addEventListener('click', event => {
    const button = event.target.closest('[data-story-choice]');
    if (button) {
      card.dataset.choice = button.dataset.storyChoice;
      renderStory(card);
    } else if (event.target.closest('[data-story-reset]')) {
      delete card.dataset.choice;
      renderStory(card);
      $('[data-story-choice]', card).focus();
    }
  }));

  const forumCases = [
    {
      id: 'privacy', icon: '🔒', title: o('A game wants Mei’s data', '游戏公司想要小梅的数据'),
      prompt: o('A game records Mei’s brain signals. Who should get a say before they’re shared?', '游戏记录了小梅的脑信号。分享这些记录之前，应该先问谁？'),
      options: [
        { icon: '🔐', outcome: o('Mei gets a choice', '小梅可以选择'), label: o('Ask Mei first', '先问小梅'), feedback: o('Mei learns who wants her data and why. She can say no. That’s informed consent.', '小梅先了解谁想用她的数据、用来做什么。她可以拒绝。这叫知情同意。') },
        { icon: '📤', outcome: o('Data leaves Mei’s device', '数据发出了'), label: o('Let the company decide', '让公司决定'), feedback: o('Mei loses control over who sees her data. She should be free to say no.', '小梅就不能决定谁能看她的数据了。她应该有权拒绝。') }
      ]
    },
    {
      id: 'safety', icon: '🥤', title: o('A robot brings a drink', '机器人递饮料'),
      prompt: o('A robot holds Jay’s drink. The decoder might have mistaken a signal for “reach.”', '机器人拿着杰伊的饮料。解码器可能把其他信号误判成了「伸手」。'),
      options: [
        { icon: '💧', outcome: o('The cup could spill', '饮料可能洒出'), label: o('Move on the best guess', '按最可能的指令行动'), feedback: o('A wrong guess could knock the cup over. A real robot needs a way to pause.', '猜错可能撞倒杯子。真实的机器人需要能及时暂停。') },
        { icon: '⏸', outcome: o('The robot waits', '机器人先等待'), label: o('Pause and ask Jay to confirm', '先暂停，请杰伊确认'), feedback: o('Jay gets a chance to catch a mistake before the robot moves.', '机器人动起来之前，杰伊有机会发现误判。') }
      ]
    },
    {
      id: 'access', icon: '💬', title: o('Who gets heard?', '谁的话能被准确识别？'),
      prompt: o('A speech decoder makes few mistakes for some people. Others have to repeat themselves.', '语音解码器对有些人的话很少出错。另一些人却得反复说。'),
      options: [
        { icon: '👥', outcome: o('More people are heard', '更多人参与测试'), label: o('Invite different people to try it', '邀请更多不同的人来试用'), feedback: o('With their consent, more volunteers can show where it fails. Then the team can improve it.', '征得同意后，让更多志愿者试用，就能发现哪里容易出错。团队可以据此改进。') },
        { icon: '👤', outcome: o('Same group, same blind spots', '测试人群没变，问题容易漏掉'), label: o('Keep testing with the same people', '继续请原来的人测试'), feedback: o('The average may look good while some people still struggle to use the tool.', '平均表现可能不错，但还是有人很难用好这个工具。') }
      ]
    }
  ];
  const forumCopy = {
    next: o('Next case →', '下一个案例 →'),
    finish: o('Finish →', '完成 →'),
    again: o('Replay the cases', '再玩一轮'),
    complete: o('Three cases explored', '三个案例都体验过了'),
    takeaway: o('Ask before sharing. Pause when unsure. Find out who’s being left out.', '分享前先问。拿不准就暂停。想一想还有谁没被照顾到。'),
    badge: o('Case explorer', '案例探索达人')
  };
  const policyButtons = $$('[data-policy]');
  const forum = { step: 0, pick: null };
  function renderForum() {
    const item = forumCases[forum.step];
    const option = item?.options[forum.pick];
    const complete = !item;
    $('#forumArt').dataset.case = complete ? 'complete' : item.id;
    $('#forumArt').dataset.pick = forum.pick ?? '';
    $('#forumIcon').textContent = complete ? '★' : option?.icon ?? item.icon;
    show('#forumOutcome', complete || !!option);
    if (complete || option) setCopy('#forumOutcome', complete ? forumCopy.badge : option.outcome);
    setCopy('#forumStep', complete ? forumCopy.complete : item.title);
    setCopy('#forumPrompt', complete ? forumCopy.takeaway : item.prompt);
    show('#resetForum', !complete);
    show('.bci-choices', !complete);
    policyButtons.forEach((button, index) => {
      if (item) setCopy(button, item.options[index].label);
      pressed(button, index === forum.pick);
    });
    show('#forumFeedback', forum.pick !== null);
    show('#nextForum', complete || forum.pick !== null);
    if (option) setCopy('#forumFeedback', option.feedback);
    setCopy('#nextForum', complete ? forumCopy.again : forum.step === forumCases.length - 1 ? forumCopy.finish : forumCopy.next);
  }
  policyButtons.forEach((button, index) => button.onclick = () => {
    forum.pick = index;
    renderForum();
  });
  function setForumStep(step) {
    Object.assign(forum, { step, pick: null });
    renderForum();
    $('#forumStep').focus();
  }
  $('#nextForum').onclick = () => setForumStep((forum.step + 1) % (forumCases.length + 1));
  $('#resetForum').onclick = () => setForumStep(0);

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
      q: o('In the firefly game, what did a label such as “up” teach?', '在追萤火虫游戏里，「上」这样的标签教会了电脑什么？'),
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
  const staticElements = $$('.bci-skip, .bci-hero [data-zh], .bci-hero [data-zh-html], main [data-zh], main [data-zh-html]');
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
  const mediaCredits = $$('.bci-media figcaption').map(caption => {
    const parts = Array.from(caption.children, element => staticCopy.get(element));
    return o(parts.map(({ en }) => en).join(' · '), parts.map(({ zh }) => zh).join(' · '));
  });
  const navCopy = $$('[data-nav]').map(section => o(section.dataset.nav, section.dataset.navZh));
  const voiceLabel = o('Read-aloud voice', '朗读声音');
  const referencesLabel = o($('#references').getAttribute('aria-label'), $('#references').dataset.labelZh);
  const ethicsSource = $('#ethicsSource');
  const ethicsUrl = o(ethicsSource.href, 'https://www.unesco.org/zh/articles/shenjingjishulunlijiaokewenzuzhitongguogaiqianyanjishulingyushougequanqiuguifan?hub=83294');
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
    ...staticCopy.values(), ...mediaCredits, ...navCopy, ...quizStatus, voiceLabel, referencesLabel,
    Lab.UI.home, Lab.UI.theme, ...collectCopy([
      listenCopy, spikeCounts, decoderCopy, demoScore, fireflyScores, testScores, directions, sensorCopy, storyCopy, forumCases, forumCopy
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
  $$('[data-read-section]').forEach(button => button.onclick = () => {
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
      .map(element => L(entries.get(element)));
    if (section.id === 'check') lines.push(...quizLines());
    const lang = Lab.lang;
    activeReader = button;
    const speakNext = index => {
      if (activeReader !== button || Lab.lang !== lang) return;
      if (index >= lines.length) {
        activeReader = null;
        return;
      }
      Lab.speak(lines[index], { lang, onend: ok => {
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
      const summary = o('Enrichment · Nervous system regulation and AI · NGSS MS-LS1-8 extension · AI4K12', '课外拓展 · 神经调节与人工智能 · NGSS MS-LS1-8 拓展 · AI4K12');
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
  resetDecoder();
  Lab.onLang(() => {
    activeReader = null;
    if (Lab.topic) document.title = `${L(Lab.topic)} · ${L(Lab.UI.home)}`;
    renderListener();
    renderDecoder();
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
  });
})();
