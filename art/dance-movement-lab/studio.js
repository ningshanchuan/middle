(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const words = (en, zh) => ({ en, zh });
  const counts = 8;
  const canonDelay = 2;
  const stage = $('#dance-canvas');
  const ctx = stage.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const text = {
    play: words('▶ Play', '▶ 播放'),
    pause: words('Ⅱ Pause', 'Ⅱ 暂停'),
    resume: words('▶ Resume', '▶ 继续'),
    previous: words('Previous stage count', '上一拍'),
    next: words('Next stage count', '下一拍'),
    earlier: words('Move card one count earlier', '将动作卡提前一拍'),
    later: words('Move card one count later', '将动作卡推后一拍'),
    readScore: words('Read score', '朗读节拍表'),
    stopReading: words('Stop reading', '停止朗读'),
    readingUnavailable: words('Reading stopped. If you heard no audio, try choosing a voice in the read-aloud settings.', '朗读已停止。如果没有听到声音，请到朗读设置中试选一种声音。'),
    scrub: words('Stage count', '当前节拍'),
    waiting: words('Waiting', '等待入场'),
    finished: words('Finished', '已结束'),
    dancer1: words('Dancer 1', '舞者一'),
    dancer2: words('Dancer 2', '舞者二'),
    versionA: words('Version A', '版本 A'),
    versionB: words('Version B', '版本 B'),
    playA: words('▶ Play A', '▶ 播放 A'),
    playB: words('▶ Play B', '▶ 播放 B'),
    unison: words('Unison', '齐舞'),
    canon: words('Canon', '卡农'),
    together: words('Unison: both dancers start on count 1 and do each move together.', '齐舞：两位舞者都在第 1 拍开始，同时做每个动作。'),
    staggered: words('Canon: dancer 2 starts on count 3, two beats after dancer 1, and finishes on count 10.', '卡农：舞者二比舞者一晚两拍，于第 3 拍开始，第 10 拍结束。'),
    contrast: words('Version B is ready. It starts with the other intent.', '版本 B 已创建，初始设置为另一种表达意图。'),
    noChange: words('The movement and timing still match. Try changing one choice, then play both versions.', '两版的动作和节奏安排目前相同。试着改动一项编排，再播放两个版本。'),
    changedIntent: words('Intent changed.', '表达意图有变化。'),
    changedTempo: words('Tempo changed.', '速度有变化。'),
    changedTiming: words('Duet timing changed.', '配合方式有变化。'),
    changedCount: words('Phrase count {beat} changed.', '舞句第 {beat} 拍有变化。'),
    previousShape: words('Previous pose', '沿用上一拍'),
    unit: words('beats/min', '拍／分钟'),
    scoreLabel: words('{dancer}, stage count {beat}, {move}', '{dancer}，舞台第 {beat} 拍，{move}'),
    countLabel: words('Count {beat} of {total}', '第 {beat} 拍，共 {total} 拍'),
    editCount: words('Edit phrase count {beat}', '编辑舞句第 {beat} 拍'),
    photo: words('Dancers in pale costumes hold a parasol and long fabric on a dark stage.', '浅色服装的舞者站在暗色舞台上，举着伞和长布。'),
    still: words('Crissie Sheridan lifts and spreads the light fabric of her costume.', '克里西·谢里登举起手臂，带动浅色裙摆向两侧展开。'),
    watchAiley: words('Watch Wade in the Water at Jacob’s Pillow', '在雅各布枕舞蹈档案观看《涉水而行》'),
    watchSheridan: words('Watch Crissie Sheridan’s film at the Library of Congress', '观看美国国会图书馆馆藏的谢里登影片'),
    voice: words('Read-aloud settings', '朗读设置'),
    theme: words('Switch light or dark theme', '切换浅色或深色主题'),
    fullscreen: words('Full screen', '全屏'),
    exitFullscreen: words('Exit full screen', '退出全屏'),
  };
  const intents = {
    invite: words('An invitation', '发出邀请'),
    urgent: words('An urgent signal', '发出紧急信号'),
  };
  const modes = { unison: text.unison, canon: text.canon };
  const directions = { left: words('Left', '向左'), center: words('In place', '原地'), right: words('Right', '向右') };
  const energies = { smooth: words('Smooth', '柔和连贯'), sharp: words('Sharp', '干脆利落') };
  const tempos = { 64: words('64 · Slow', '64 · 慢速'), 88: words('88 · Steady', '88 · 中速'), 112: words('112 · Quick', '112 · 快速') };

  // Angles are measured from a hanging limb, positive toward screen right.
  // Each target includes both upper/lower arms, hip level, lean, stance, and travel.
  const moves = {
    reach: { name: words('Reach', '伸手'), icon: '↗', note: words('Send one arm away from the body, as if offering a hand.', '一只手臂向外伸，像伸手邀请别人。'), pose: [-32, -48, 121, 133, -4, .13, 22, 17] },
    fold: { name: words('Fold', '收拢'), icon: '⊂', note: words('Fold the arms inward close to the chest.', '屈肘，将双臂收向胸前。'), pose: [-33, 149, 31, -151, 13, .03, 18, 7] },
    sway: { name: words('Sway', '摇摆'), icon: '∿', note: words('Shift weight sideways and let the upper body follow.', '把重心移向一侧，上身跟着摆过去。'), pose: [-81, -103, 42, 71, 7, .32, 33, 26] },
    sweep: { name: words('Sweep', '划弧'), icon: '⤴', note: words('Draw an arc through the air with the hand.', '用手在空中划出一道弧线。'), pose: [-85, -72, 154, 163, -5, -.15, 29, 17] },
    rise: { name: words('Rise', '上提'), icon: '↑', note: words('Lengthen upward and bring both hands high.', '身体向上伸展，把双手举高。'), pose: [-144, -162, 144, 162, -16, .02, 12, 5] },
    dip: { name: words('Dip', '下沉'), icon: '↓', note: words('Bend the knees to make a low shape.', '屈膝，让身体形成一个较低的造型。'), pose: [-82, -51, 72, 53, 26, .12, 34, 10] },
    step: { name: words('Step', '跨步'), icon: '⇢', note: words('Lift and place one foot. A side step takes your weight sideways.', '抬起一只脚再落下。向侧面跨步时，重心也跟着移过去。'), pose: [-105, -111, 74, 46, 9, .13, 39, 41] },
    hold: { name: words('Hold', '定住'), icon: '□', note: words('Stay in the previous shape for one count. At the start, hold the ready pose.', '把上一拍的造型保持一拍。用在第一拍时，就保持准备姿势。') },
  };
  const neutral = [-19, -12, 19, 12, 0, 0, 15, 0];
  const initialPhrase = [
    ['reach', 'right'], ['fold', 'center'], ['reach', 'left'], ['sway', 'left'],
    ['sweep', 'right'], ['rise', 'center'], ['dip', 'center'], ['hold', 'center'],
  ];
  const versions = {
    a: { phrase: initialPhrase.map(([move, direction]) => ({ move, direction, energy: 'smooth' })), intent: 'invite', mode: 'unison', tempo: 88 },
    b: null,
  };
  const state = { version: 'a', selected: 0, lane: 'a', position: .82, frame: 0, paused: false, stamp: 0 };
  let reading = null;
  let readingMessage = null;
  const version = () => versions[state.version];
  const delay = () => version().mode === 'canon' ? canonDelay : 0;
  const duration = () => counts + delay();
  const curr = () => Math.min(duration() - 1, Math.floor(state.position));
  const selectedCard = () => version().phrase[state.selected];

  const controls = {
    intent: { node: $('#dance-intent'), options: intents },
    mode: { node: $('#dance-mode'), options: modes },
    tempo: { node: $('#dance-tempo'), options: tempos },
    direction: { node: $('#dance-direction'), options: directions },
    energy: { node: $('#dance-energy'), options: energies },
  };
  const set = (selector, value) => { $(selector).textContent = L(value); };
  const join = (items, lang) => items.map(item => item[lang]).join(' · ');
  const pair = items => words(join(items, 'en'), join(items, 'zh'));
  const selectionLine = ({ move, direction, energy }) => move === 'hold' ? moves.hold.name : pair([moves[move].name, directions[direction], energies[energy]]);
  const versionLine = ({ intent, mode, tempo }) => pair([intents[intent], modes[mode], words(`${tempo} ${text.unit.en}`, `${tempo} ${text.unit.zh}`)]);
  const localAttrs = [
    ['.dance-hero-photo img, .dance-film-image:not(.dance-sheridan) img', 'alt', text.photo],
    ['.dance-sheridan img', 'alt', text.still],
    ['.dance-film-image:not(.dance-sheridan)', 'aria-label', text.watchAiley],
    ['.dance-sheridan', 'aria-label', text.watchSheridan],
    ['#dance-prev', 'aria-label', text.previous], ['#dance-next', 'aria-label', text.next],
    ['#dance-earlier', 'aria-label', text.earlier], ['#dance-later', 'aria-label', text.later],
    ['#dance-scrub', 'aria-label', text.scrub],
    ['.lab-voice', 'aria-label', text.voice], ['.lab-theme', 'aria-label', text.theme],
  ];
  const htmlText = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticTexts = $$('#dance-lesson [data-zh], #dance-lesson [data-zh-html]').map(el =>
    words(el.textContent.trim(), el.dataset.zh ?? htmlText(el.dataset.zhHtml)));
  const credits = $$('.dance-hero-photo figcaption, .dance-film-text small').map(el => {
    const copy = el.cloneNode(true);
    $$('[data-zh], [data-zh-html]', copy).forEach(node => { node.textContent = node.dataset.zh ?? htmlText(node.dataset.zhHtml); });
    return words(Lab.speechNorm(el.textContent), Lab.speechNorm(copy.textContent));
  });

  function renderOptions() {
    for (const [key, { node, options }] of Object.entries(controls)) {
      node.replaceChildren(...Object.entries(options).map(([key, label]) => new Option(L(label), key)));
      if (key === 'direction' || key === 'energy') {
        const option = new Option(L(text.previousShape), '');
        option.disabled = true;
        node.add(option);
      }
    }
    for (const [selector, attr, label] of localAttrs) {
      $$(selector).forEach(node => node.setAttribute(attr, L(label)));
    }
    for (const [id, label] of [['#dance-earlier', text.earlier], ['#dance-later', text.later], ['.lab-voice', text.voice], ['.lab-theme', text.theme]]) {
      $(id).title = L(label);
    }
  }

  function renderScore() {
    const host = $('#dance-score');
    const focused = host.contains(document.activeElement) ? document.activeElement : null;
    const total = duration();
    host.style.setProperty('--counts', total);
    host.style.setProperty('--half', total / 2);
    const cell = (beat, lane, index, dancer) => {
      if (index < 0 || index >= counts) return `<span class="dance-slot-empty" data-lane="${lane}" aria-hidden="true"></span>`;
      const card = version().phrase[index];
      const move = moves[card.move];
      const label = Lab.fmt(text.scoreLabel, { dancer: L(dancer), beat: beat + 1, move: L(selectionLine(card)) });
      return `<button type="button" class="dance-slot" data-lane="${lane}" data-index="${index}" data-beat="${beat}" aria-label="${label}" aria-pressed="${state.selected === index}"><span class="dance-slot-icon" aria-hidden="true">${move.icon}</span><span class="dance-slot-name">${L(move.name)}</span></button>`;
    };
    host.innerHTML = Array.from({ length: total }, (_, beat) => `<div class="dance-count-column" data-count="${beat}">
      <span class="dance-ruler" aria-hidden="true">${beat + 1}</span>
      ${cell(beat, 'a', beat, text.dancer1)}
      ${cell(beat, 'b', beat - delay(), text.dancer2)}
    </div>`).join('');
    if (focused) {
      $(`button[data-lane="${focused.dataset.lane}"][data-index="${focused.dataset.index}"]`, host)?.focus({ preventScroll: true });
    }
    set('#dance-timing', delay() ? text.staggered : text.together);
  }

  function renderEditor() {
    const v = version();
    const card = selectedCard();
    const hold = card.move === 'hold';
    for (const key of ['intent', 'mode', 'tempo']) controls[key].node.value = v[key];
    for (const key of ['direction', 'energy']) {
      controls[key].node.value = hold ? '' : card[key];
      controls[key].node.disabled = hold;
    }
    set('#dance-edit-heading', Lab.fmt(text.editCount, { beat: state.selected + 1 }));
    set('#dance-card-note', moves[card.move].note);
    $('#dance-earlier').setAttribute('aria-disabled', state.selected === 0);
    $('#dance-later').setAttribute('aria-disabled', state.selected === counts - 1);
    $('#dance-version-a').setAttribute('aria-pressed', String(state.version === 'a'));
    $('#dance-version-b').setAttribute('aria-pressed', String(state.version === 'b'));
    $('#dance-version-b').disabled = !versions.b;
    $('#dance-copy').hidden = Boolean(versions.b);
    $('#dance-compare-link').hidden = !versions.b;
    $$('#dance-cards button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.move === card.move));
    });
  }

  function renderComparison() {
    const { a, b } = versions;
    $('#dance-comparison').hidden = !b;
    if (!b) return;
    const edits = a.phrase.map((card, i) => {
      const other = b.phrase[i];
      return card.move !== other.move || (card.move !== 'hold' && (card.direction !== other.direction || card.energy !== other.energy));
    });
    const editLines = edits.flatMap((changed, i) => changed ? [Lab.fmt(text.changedCount, { beat: i + 1 })] : []);
    const summaries = [[a, text.versionA, text.playA, 'a'], [b, text.versionB, text.playB, 'b']];
    $('#dance-summaries').innerHTML = summaries.map(([v, title, play, id]) => `<article class="dance-summary">
      <h4>${L(title)}</h4>
      <p>${L(versionLine(v))}</p>
      <ol>${v.phrase.map((card, i) => `<li class="${edits[i] ? 'dance-changed' : ''}">${L(selectionLine(card))}</li>`).join('')}</ol>
      <button type="button" class="dance-action" data-play="${id}">${L(play)}</button>
    </article>`).join('');
    const differences = [...editLines];
    if (a.tempo !== b.tempo) differences.push(L(text.changedTempo));
    if (a.mode !== b.mode) differences.push(L(text.changedTiming));
    if (!differences.length) differences.push(L(text.noChange));
    if (a.intent !== b.intent) differences.push(L(text.changedIntent));
    $('#dance-difference').innerHTML = differences.map(change => `<li>${change}</li>`).join('');
  }

  function renderCues() {
    const beat = curr();
    set('#dance-count', `${beat + 1} / ${duration()}`);
    set('#dance-stage-version', state.version === 'a' ? text.versionA : text.versionB);
    set('#dance-stage-mode', modes[version().mode]);
    for (const [id, offset] of [['#dance-cue-a', 0], ['#dance-cue-b', delay()]]) {
      const card = version().phrase[beat - offset];
      set(id, card ? selectionLine(card) : beat < offset ? text.waiting : text.finished);
    }
    $('#dance-prev').setAttribute('aria-disabled', beat === 0);
    $('#dance-next').setAttribute('aria-disabled', beat === duration() - 1);
    const scrub = $('#dance-scrub');
    scrub.max = duration();
    scrub.value = beat + 1;
    scrub.setAttribute('aria-valuetext', Lab.fmt(text.countLabel, { beat: beat + 1, total: duration() }));
    $$('#dance-score [data-count]').forEach(el => el.classList.toggle('dance-now', Number(el.dataset.count) === beat));
  }

  function renderTransport() {
    set('#dance-play', state.frame ? text.pause : state.paused ? text.resume : text.play);
  }

  function render() {
    renderScore();
    renderEditor();
    renderComparison();
    renderCues();
    renderTransport();
    draw();
  }

  function stop(paused = false) {
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.paused = paused;
    renderTransport();
  }

  function seek(beat, lane = beat >= counts ? 'b' : 'a') {
    stopReading();
    stop();
    state.lane = lane;
    state.position = Math.max(0, Math.min(duration() - 1, beat)) + .82;
    state.selected = Math.max(0, Math.min(counts - 1, Math.floor(state.position) - (lane === 'b' ? delay() : 0)));
    render();
  }

  function showSelection(index = state.selected) {
    seek(index + (state.lane === 'b' ? delay() : 0), state.lane);
  }

  function tick(stamp) {
    if (!state.stamp) state.stamp = stamp - state.position * 60000 / version().tempo;
    const oldBeat = curr();
    state.position = Math.min(duration(), (stamp - state.stamp) * version().tempo / 60000);
    if (curr() !== oldBeat) renderCues();
    draw();
    if (state.position === duration()) stop();
    else state.frame = requestAnimationFrame(tick);
  }

  function play() {
    stopReading();
    if (state.frame) { stop(true); return; }
    if (!state.paused) state.position = 0;
    state.stamp = 0;
    state.paused = false;
    state.frame = requestAnimationFrame(tick);
    renderCues();
    renderTransport();
  }

  function stopReading() {
    if (reading) {
      reading = null;
      Lab.stopSpeech();
    }
    set('#dance-read-score', text.readScore);
  }

  function readScore() {
    if (reading) { stopReading(); return; }
    stop();
    readingMessage = null;
    renderReadingStatus();
    const draft = version();
    const parts = [versionLine(draft), delay() ? text.staggered : text.together];
    draft.phrase.forEach((card, index) => parts.push(phraseCount(index + 1), selectionLine(card)));
    const cursor = { index: 0, lang: Lab.lang };
    reading = cursor;
    set('#dance-read-score', text.stopReading);
    const next = ok => {
      if (reading !== cursor) return;
      if (cursor.lang !== Lab.lang) { stopReading(); return; }
      if (ok === false) {
        readingMessage = text.readingUnavailable;
        renderReadingStatus();
        stopReading();
        return;
      }
      if (cursor.index >= parts.length) { stopReading(); return; }
      Lab.speak(L(parts[cursor.index++]), { lang: Lab.lang, inner: true, onend: next });
    };
    next();
    Lab.whenSpoken().then(() => next(false));
  }

  function renderReadingStatus() {
    $('#dance-reading-status').hidden = !readingMessage;
    set('#dance-reading-status', readingMessage ?? '');
  }

  function selectVersion(id) {
    state.version = id;
    seek(0);
  }

  function showStageAndPlay() {
    $('#dance-play').focus({ preventScroll: true });
    $('.dance-stage').scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
    if (!state.frame) play();
  }

  function reorder(direction) {
    const index = state.selected;
    const next = index + direction;
    if (next < 0 || next >= counts) return;
    const phrase = version().phrase;
    [phrase[index], phrase[next]] = [phrase[next], phrase[index]];
    showSelection(next);
  }

  // Hold keeps the previous target unchanged, including at a canon's finish.
  function target(index) {
    if (index < 0) return neutral;
    const card = version().phrase[index];
    if (card.move === 'hold') return target(index - 1);
    const [la, lf, ra, rf, level, lean, spread, travel] = moves[card.move].pose;
    if (card.direction === 'left') return [-ra, -rf, -la, -lf, level, -lean, spread, -travel];
    if (card.direction === 'center') return [la, lf, ra, rf, level, lean * .35, spread, 0];
    return moves[card.move].pose;
  }

  function poseAt(time) {
    if (time < 0) return { pose: neutral, lift: 0, strength: .55 };
    if (time >= counts) return { pose: target(counts - 1), lift: 0, strength: .82 };
    const index = Math.floor(time);
    const { move, energy } = version().phrase[index];
    const from = target(index - 1);
    const to = target(index);
    let t = time - index;
    if (energy === 'sharp') t = Math.min(1, t * 3.4);
    if (reducedMotion.matches) t = 1;
    const eased = t * t * (3 - 2 * t);
    const pose = from.map((n, i) => n + (to[i] - n) * eased);
    const arc = Math.sin(t * Math.PI);
    if (move === 'sweep') {
      const farArm = to[7] < 0 ? 0 : 2;
      pose[farArm] -= Math.sign(to[farArm]) * arc * 65;
      pose[farArm + 1] -= Math.sign(to[farArm]) * arc * 62;
    }
    if (move === 'reach') {
      const farArm = to[7] < 0 ? 0 : 2;
      pose[farArm + 1] -= Math.sign(to[farArm]) * arc * 22;
    }
    return { pose, lift: move === 'step' ? arc * 16 : 0, strength: 1 };
  }

  function joint(point, length, degrees) {
    const angle = degrees * Math.PI / 180;
    return [point[0] + length * Math.sin(angle), point[1] + length * Math.cos(angle)];
  }

  function skeleton({ pose, lift }, center) {
    const [la, lf, ra, rf, level, lean, spread, travel] = pose;
    const hip = [center + travel, 176 + level];
    const chest = [hip[0] + lean * 56, hip[1] - 54];
    const head = [chest[0] + lean * 10, chest[1] - 29];
    const arms = [[la, lf, -1], [ra, rf, 1]].map(([upper, lower, side]) => {
      const shoulder = [chest[0] + side * 17, chest[1] + 3];
      const elbow = joint(shoulder, 31, upper);
      return [shoulder, elbow, joint(elbow, 32, lower)];
    });
    const legs = [-1, 1].map(side => {
      const root = [hip[0] + side * 9, hip[1]];
      const foot = [center + travel * .83 + side * spread, 255 - (side === (travel < 0 ? -1 : 1) ? lift : 0)];
      const knee = [(root[0] + foot[0]) / 2 + side * Math.max(0, level) * .47, (root[1] + foot[1]) / 2];
      return [root, knee, foot, [foot[0] + side * 11, foot[1]]];
    });
    return { hip, chest, head, arms, legs };
  }

  function line(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function circle(x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function dancer(time, center, color, dim) {
    const snapshot = poseAt(time);
    const { hip, chest, head, arms, legs } = skeleton(snapshot, center);
    ctx.save();
    ctx.globalAlpha = snapshot.strength;
    ctx.beginPath();
    ctx.ellipse(hip[0], 261, 46, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = dim;
    ctx.fill();
    if (state.frame && !reducedMotion.matches && time > 0 && time < counts) {
      const history = [.25, .17, .09, 0].map(delta => skeleton(poseAt(time - delta), center).arms);
      ctx.globalAlpha = .24;
      for (const side of [0, 1]) line(history.map(arm => arm[side][2]), color, 3);
      ctx.globalAlpha = snapshot.strength;
    }
    legs.forEach(leg => line(leg, color, 9));
    arms.forEach(arm => line(arm, color, 8));
    line([head, chest, hip], color, 7);
    line([chest, hip], color, 25);
    line([[hip[0] - 10, hip[1] - 4], [hip[0] + 10, hip[1] - 4]], '#25283f', 3);
    arms.forEach(arm => circle(...arm[2], 5, color));
    circle(...head, 13, color);
    ctx.restore();
  }

  function draw() {
    if (!ctx) return;
    const box = stage.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.round(box.width * ratio);
    const height = Math.round(box.height * ratio);
    if (stage.width !== width || stage.height !== height) {
      stage.width = width;
      stage.height = height;
    }
    const h = 300;
    const scale = Math.min(height / h, width / 520);
    const w = width / scale;
    ctx.resetTransform();
    ctx.fillStyle = '#161a2b';
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(scale, 0, 0, scale, 0, (height - h * scale) / 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const centers = [w * .27, w * .73];
    const colors = ['#ffc4a5', '#a3e9d7'];
    centers.forEach((x, i) => {
      const light = ctx.createRadialGradient(x, 153, 20, x, 153, 164);
      light.addColorStop(0, i === 0 ? '#a75c515c' : '#4b99865c');
      light.addColorStop(1, '#161a2b00');
      ctx.fillStyle = light;
      ctx.fillRect(x - 164, 0, 328, h);
    });
    for (const x of [-w, -.25 * w, .5 * w, 1.25 * w, 2 * w]) line([[w / 2 + (x - w / 2) * .19, 212], [x, 300]], '#60647d48', 1);
    for (const y of [212, 226, 248, 282]) line([[0, y], [w, y]], '#60647d48', 1);
    centers.forEach((x, i) => {
      ctx.beginPath();
      ctx.ellipse(x, 259, 76, 14, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i === 0 ? '#ffc4a555' : '#a3e9d755';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      dancer(state.position - i * delay(), x, colors[i], i === 0 ? '#d2795c55' : '#5caf9d55');
    });
  }

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(words('You repeat the same reach at a lower level. Which element changed most clearly?', '你重复同一个伸手动作，但把手伸向更低的位置。哪个要素的变化最明显？'),
      [words('Body', '身体'), words('Space', '空间'), words('Tempo', '速度'), words('Duet timing', '配合方式')], 1,
      words('Level describes where the move happens in space.', '高低属于空间要素，描述动作发生的位置。')),
    question(words('At the same tempo, what makes a sharp reach different from a smooth reach in this studio?', '在这个编舞工坊里，速度不变时，利落地伸手和柔和地伸手有什么区别？'),
      [words('A sharp reach starts sooner and always lasts two counts.', '利落地伸手开始得更早，一定持续两拍。'), words('The sharp reach always goes left.', '利落的动作一定向左。'), words('The sharp reach arrives quickly within the count.', '利落的动作在这一拍内很快到位。'), words('The dancers must switch places.', '两位舞者必须换位置。')], 2,
      words('Both reaches start on the same beat. The sharp reach gets to the final shape sooner, changing the movement quality while the tempo stays the same.', '两种伸手动作都在同一拍开始。利落的伸手更快到位，拍子的速度不变，动作质感却变了。')),
    question(words('Dancer 1 starts an eight-count phrase on count 1. Dancer 2 repeats the same phrase with a two-count delay. When does dancer 2 finish?', '舞者一从第 1 拍开始做八拍舞句。舞者二晚两拍开始做同一个舞句。舞者二在哪一拍结束？'),
      [words('Count 6', '第 6 拍'), words('Count 8', '第 8 拍'), words('Count 9', '第 9 拍'), words('Count 10', '第 10 拍')], 3,
      words('Dancer 2 starts on count 3 and completes eight counts, from 3 through 10. This staggered repetition is canon.', '舞者二从第 3 拍开始，从第 3 拍到第 10 拍正好八拍。这种错时重复叫卡农。')),
    question(words('Which description shows unison?', '哪种情况是齐舞？'),
      [words('Both dancers do the same sweep at the same time.', '两位舞者同时做相同的划弧动作。'), words('One sweeps as the other folds.', '一人划弧，另一人收拢。'), words('One sweeps two counts after the other.', '一人比另一人晚两拍做划弧。'), words('The dancers wear the same color.', '两位舞者穿着同样颜色的衣服。')], 0,
      words('In unison, the dancers perform the same movement at the same time.', '齐舞时，舞者在同一时间做相同的动作。')),
    question(words('Your motif is reach–fold. Which version varies the motif while keeping it recognizable?', '你的动作动机是“伸手—收拢”。怎样变化，仍能让人认出这个动机？'),
      [words('Replace both moves with two steps.', '把两个动作都换成跨步。'), words('Remove the motif altogether.', '把动机完全删去。'), words('Reach low, then fold inward again.', '改成向低处伸手，然后再向内收拢。'), words('Change the costume and leave the movement identical.', '只换服装，动作完全相同。')], 2,
      words('The reach–fold pattern comes back. Changing the level gives it a new shape.', '“伸手—收拢”的顺序再次出现。改变伸手的高低，给这个动机带来新的造型。')),
    question(words('You want the final shape to be easy for an audience to notice. Which choice would help?', '你希望观众看清舞句最后的造型。哪个编排最合适？'),
      [words('Hold the final shape for one full count.', '把最后的造型保持整整一拍。'), words('Start another phrase at once.', '马上开始另一个舞句。'), words('Change direction three times in the final count.', '在最后一拍里换三次方向。'), words('Give both versions the same title.', '给两个版本取同一个名字。')], 0,
      words('A still ending gives viewers a moment to see the final shape.', '结尾停住片刻，观众就有时间看清最后的造型。')),
    question(words('You want to test whether tempo makes your phrase feel more urgent. Which revision makes the clearest comparison?', '你想检验加快速度会不会让舞句更急切。怎样调整最便于比较？'),
      [words('Speed up and replace every move.', '加快速度，并换掉所有动作。'), words('Change the title only.', '只改标题。'), words('Keep tempo and switch to canon.', '保持速度，改为卡农。'), words('Speed up a copy of the original phrase and keep its other choices.', '复制原舞句，只加快速度，保留其他编排。')], 3,
      words('Changing one choice lets you look for its effect when you replay both versions.', '只改动一个要素，回看两个版本时，就更容易看出它带来的变化。')),
    question(words('Which response uses movement evidence to explain an intent?', '哪句话用看得见的动作来解释表达意图？'),
      [words('It looks urgent because I chose “An urgent signal.”', '因为我选了“发出紧急信号”，所以看起来很急。'), words('The two sharp reaches on counts 1 and 3 look like quick calls for attention.', '第 1 拍和第 3 拍的两次利落伸手，像在迅速引起别人的注意。'), words('I know it is urgent because both dancers are onstage.', '因为两个人都在舞台上，所以肯定很急。'), words('Every reach always means the same thing.', '所有伸手动作都表达同一个意思。')], 1,
      words('Naming the move, its quality, and its counts shows what you actually saw. Someone else may read the same movement differently.', '指出是哪个动作、怎样做、在哪一拍做，就说明了你实际看到的细节。同一个动作也可以有不同的理解。')),
  ];

  function readings(items) {
    return items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }

  const quizTexts = quiz.flatMap(item => [item.q, ...item.options, item.explain,
    words(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)]);
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...Array.from({ length: quiz.length }, (_, i) => words(
      Lab.UI.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
      Lab.UI.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length))),
    ...Array.from({ length: quiz.length + 1 }, (_, i) => words(
      Lab.UI.done.en.replace('{s}', i).replace('{t}', quiz.length),
      Lab.UI.done.zh.replace('{s}', i).replace('{t}', quiz.length)))];
  const numbers = Array.from({ length: counts + canonDelay }, (_, i) => words(`${i + 1}`, `${i + 1}`));
  const phraseCount = n => words(`Count ${n}`, `第 ${n} 拍`);
  const readouts = [counts, counts + canonDelay].flatMap(total => numbers.slice(0, total).map((_, i) => words(`${i + 1} / ${total}`, `${i + 1} / ${total}`)));
  const editReadings = [text.editCount, text.changedCount].flatMap(line =>
    numbers.slice(0, counts).map((_, i) => words(line.en.replace('{beat}', i + 1), line.zh.replace('{beat}', i + 1))));
  const moveReadings = Object.keys(moves).flatMap(move => Object.keys(directions).flatMap(direction =>
    Object.keys(energies).map(energy => selectionLine({ move, direction, energy }))));
  const versionReadings = Object.keys(intents).flatMap(intent => Object.keys(modes).flatMap(mode =>
    Object.keys(tempos).map(tempo => versionLine({ intent, mode, tempo }))));
  const footerText = words('China Arts Curriculum Standards · Short dance composition', '义务教育艺术课程标准 · 舞蹈小品创编');
  const navTexts = $$('#dance-lesson [data-nav]').map(el => words(el.dataset.nav, el.dataset.navZh));
  Lab.readAll(() => readings([
    ...staticTexts, ...credits, ...navTexts, ...Object.values(text).filter(item => !item.en.includes('{')),
    ...Object.values(intents), ...Object.values(directions), ...Object.values(energies), ...Object.values(tempos),
    ...Object.values(moves).flatMap(move => [move.name, move.note]), ...numbers, ...readouts,
    ...editReadings, ...moveReadings, ...versionReadings, ...numbers.slice(0, counts).map((_, i) => phraseCount(i + 1)),
    ...quizControls, footerText, words('CC BY-SA 2.0', 'CC BY-SA 2.0'),
  ]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(readings([...quizTexts, ...quizControls]));

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    if (footer) {
      footer.textContent = footerText.en;
      footer.dataset.zh = footerText.zh;
    }
    $('#dance-score').addEventListener('click', event => {
      const button = event.target.closest('.dance-slot');
      if (button) seek(Number(button.dataset.beat), button.dataset.lane);
    });
    $('#dance-cards').addEventListener('click', event => {
      const button = event.target.closest('[data-move]');
      if (button) {
        selectedCard().move = button.dataset.move;
        showSelection();
      }
    });
    Object.entries(controls).forEach(([key, { node }]) => node.addEventListener('change', () => {
      const current = ['direction', 'energy'].includes(key) ? selectedCard() : version();
      current[key] = key === 'tempo' ? Number(node.value) : node.value;
      showSelection();
    }));
    $('#dance-play').addEventListener('click', play);
    $('#dance-read-score').addEventListener('click', readScore);
    document.addEventListener('keydown', event => {
      if (reading && event.key === 'Escape') stopReading();
    });
    $('#dance-preview').addEventListener('click', showStageAndPlay);
    $('#dance-scrub').addEventListener('input', event => seek(Number(event.target.value) - 1));
    $('#dance-prev').addEventListener('click', () => { if (curr() > 0) seek(curr() - 1); });
    $('#dance-next').addEventListener('click', () => { if (curr() < duration() - 1) seek(curr() + 1); });
    $('#dance-earlier').addEventListener('click', () => reorder(-1));
    $('#dance-later').addEventListener('click', () => reorder(1));
    $('#dance-version-a').addEventListener('click', () => selectVersion('a'));
    $('#dance-version-b').addEventListener('click', () => selectVersion('b'));
    $('#dance-copy').addEventListener('click', () => {
      const a = versions.a;
      versions.b = { ...a, phrase: a.phrase.map(card => ({ ...card })), intent: a.intent === 'invite' ? 'urgent' : 'invite' };
      selectVersion('b');
      set('#dance-announcement', text.contrast);
      $('#dance-version-b').focus();
    });
    $('#dance-summaries').addEventListener('click', event => {
      const id = event.target.closest('[data-play]')?.dataset.play;
      if (!id) return;
      selectVersion(id);
      showStageAndPlay();
    });
    new ResizeObserver(() => requestAnimationFrame(draw)).observe(stage);
    reducedMotion.addEventListener('change', draw);
    const quizHost = $('#dance-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const feedback = $('.feedback', quizHost);
    const questionHeading = $('.qtext', quizHost);
    const explanation = $('.explain', quizHost);
    explanation.id = 'dance-quiz-explanation';
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', explanation.id);
    questionHeading.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) questionHeading.focus();
    });
  });

  Lab.onLang(() => {
    stopReading();
    renderOptions();
    $('#dance-cards').innerHTML = Object.entries(moves).map(([key, move]) => `<button type="button" class="dance-card-button" data-move="${key}"><span class="dance-slot-icon" aria-hidden="true">${move.icon}</span><span>${L(move.name)}</span></button>`).join('');
    renderReadingStatus();
    if ($('#dance-announcement').textContent) set('#dance-announcement', text.contrast);
    render();
  });
})();
