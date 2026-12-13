(() => {
  'use strict';

  const {$, $$, L} = Lab;
  const t = (en, zh) => ({en, zh});
  const M = {
    step: {icon:'↔', name:t('Step-touch','侧步点地'), short:t('Step','侧步'),
      tip:t('Step to one side. Touch the other foot beside it.','向一侧迈步，另一只脚轻点地面并拢。'),
      cue:t('Tap one foot to the side, then bring it in.','一只脚向侧面轻点，再收回来。')},
    wave: {icon:'∿', name:t('Arm wave','手臂波浪'), short:t('Wave','波浪'),
      tip:t('Float one arm up and let it drift down.','一只手臂轻轻抬起，再缓缓落下。'),
      cue:t('Gently lift one arm, then lower it slowly.','让一只手臂轻轻抬起，再慢慢落下。')},
    turn: {icon:'⟳', name:t('Turn','转身'), short:t('Turn','转身'),
      tip:t('Watch the dancer turn all the way around.','看看舞者怎样转完一整圈。'),
      cue:t('Turn your shoulders a little, then face front again.','轻轻转动肩膀，再转回正面。')},
    jump: {icon:'↑', name:t('Jump','跳起'), short:t('Jump','跳起'),
      tip:t('The dancer leaves the floor and lands on the same count.','舞者在同一拍内跳起并落地。'),
      cue:t('Lift both hands a little as the dancer jumps.','舞者跳起时，把双手轻轻抬高。')},
    hold: {icon:'◼', name:t('Freeze','定格'), short:t('Freeze','定格'),
      tip:t('Hold a shape for one count. Stillness can draw the eye.','保持一个姿势一拍。静止也能吸引目光。'),
      cue:t('Hold a shape until the next count.','保持一个姿势，等到下一拍。')},
    dip: {icon:'↓', name:t('Dip','下沉'), short:t('Dip','下沉'),
      tip:t('Bend to lower the body, then rise again.','屈膝让身体下沉，再回升。'),
      cue:t('Let both hands sink toward your lap, then lift them again.','双手轻轻落向腿面，再抬起来。')}
  };
  const levels = {low:t('Low','低'), middle:t('Middle','中'), high:t('High','高')};
  const facings = {front:t('To the audience','朝向观众席'), right:t('Screen right','朝向画面右侧'),
    back:t('Away from audience','背向观众席'), left:t('Screen left','朝向画面左侧')};
  const forms = {line:t('Line','横排'), vee:t('V','V 形'), circle:t('Circle','圆形'),
    diagonal:t('Diagonal','斜排'), clusters:t('Clusters','分组')};
  const tracks = [
    {name:t('Soft keys','轻柔琴声'), bpm:72, notes:[48,60,55,64,50,62,57,67], type:'sine'},
    {name:t('Studio pop','流行律动'), bpm:96, notes:[48,55,60,55,53,60,65,60], type:'triangle'},
    {name:t('Playground beat','操场节拍'), bpm:120, notes:[45,57,52,60,48,60,55,64], type:'square'}
  ];
  const numbers = ['One','Two','Three','Four','Five','Six','Seven','Eight']
    .map((name, i) => t(name, '一二三四五六七八'[i]));

  const copy = {
    play:t('▶ Play dance','▶ 播放舞段'), pause:t('Ⅱ Pause','Ⅱ 暂停'),
    soundOn:t('Music on','伴奏已开'), soundOff:t('Music off','伴奏已关'),
    soundUnavailable:t('Sound unavailable','声音暂不可用'),
    audience:t('Audience view','观众席视角'), overhead:t('Overhead view','俯视图'),
    timeline:t('Eight-count timeline','八拍时间轴'), stageMarks:t('Dancer marks on the floor','舞者的地面站位'),
    views:t('Stage view','舞台视角'),
    audienceTip:t('Watch how an arm wave travels from pair to pair.','留意手臂波浪怎样在各组之间传递。'),
    overheadTip:t('Each number is a dancer. The dashes lead to their next spot.','每个编号代表一位舞者。虚线通往下一拍的站位。'),
    challengeView:t('Watch for changes in the arms, feet or height.','留意手臂、脚步或身体高度的变化。'),
    count:t('Count {n}','第 {n} 拍'),
    countMove:t('Count {n}, {move}','第 {n} 拍，{move}'),
    dancer:t('Dancer {n}','{n} 号舞者'),
    editCount:t('Pick a move for count {n}.','给第 {n} 拍选个动作。'),
    spaceCount:t('Drag a number to move a dancer on count {n}.','拖动编号，给第 {n} 拍的舞者换个站位。'),
    timingCanon:t('In a canon, each pair echoes the moves after a delay.','卡农是各组错开时间，接力重复动作。'),
    timingUnison:t('In unison, every dancer does the same move at once.','齐舞时，大家同时做同一个动作。'),
    delayBeats:t('{n} beats','{n} 拍'), delayBeat:t('1 beat','1 拍'),
    rate:t('{bpm} beats per minute · {time} seconds for eight counts','每分钟 {bpm} 拍 · 八拍用时 {time} 秒'),
    routeStill:t('The spots match on every count. Try a new shape on one count.','每拍的站位都一样。选一拍，换个队形试试。'),
    routeClear:t('The floor marks have room along the whole loop.','整个循环里，地面站位之间都有空隙。'),
    routeWarning:t('Dancers {first} and {second} get close from count {a} to {b}.','从第 {a} 拍到第 {b} 拍，{first} 号和 {second} 号靠得太近。'),
    pathExample:t('Scrub halfway to see where the marks meet. Then change a spot on count 2.','把滑块拉到一半，看站位在哪里相遇。再换一下第 2 拍的站位。'),
    canonOpen:t('Increase the delay and watch the second pair follow.','拉大间隔，看看第二组怎样接上。'),
    canonWaves:t('Use Arm wave on just one count. Then each echo is easy to see.','只在一拍放手臂波浪，这样更容易看清接力。'),
    canonPass:t('★ Ripple made. The second pair echoes the lift.','★ 波浪传起来了！第二组接着抬手。'),
    pathOpen:t('Give the dancers a new formation on a different count.','在另一拍给舞者换个新队形。'),
    pathRetry:t('Two marks get close. Find the crowded route or move one dancer.','两个站位靠得太近。找出拥挤的路线，或挪动一位舞者。'),
    pathPass:t('★ Smooth crossing. The floor marks have room throughout the loop.','★ 顺利换位！整个循环里，地面站位之间都有空隙。'),
    levelOpen:t('Set a count to low. Pick another count and set it to high.','选一拍设成低位。再选另一拍设成高位。'),
    levelPass:t('★ Three levels! Play the dance and watch it rise and fall.','★ 三个高度都用上了！播放舞段，看看身体高度的起伏。'),
    lowPreview:t('Low level makes the body drop. Think of a coaster dipping.','低位让身体下沉，就像过山车向下俯冲。'),
    highPreview:t('High level makes the body rise. Think of a coaster climbing.','高位让身体抬高，就像过山车往上爬。'),
    completed:t('★ Challenge complete','★ 挑战完成'),
    resetDone:t('The sample dance is back.','示例舞段已恢复。'),
    danceBack:t('You’re back to your own dance.','已回到你自己的舞段。'),
    practice:t('▶ Count me in','▶ 数拍跟跳'),
    again:t('▶ Count again','▶ 再跟一遍'),
    stop:t('■ Stop counting','■ 停止数拍'),
    voiceUnavailable:t('Spoken counts are unavailable here. Follow the numbers on screen.','这里暂时无法语音数拍。可以跟着屏幕上的数字练习。'),
    countCue:t('{n}. {cue}','第 {n} 拍。{cue}')
  };
  const enrichment = t('Arts enrichment · Dance creation and performance','课外拓展 · 艺术 · 舞蹈编创与表演');
  const retryAnswer = t('Look for this idea: {answer}','可以这样想：{answer}');
  const arrows = {
    ArrowLeft:{glyph:'←', dx:-1, dy:0, text:t('Move left','向左移')},
    ArrowRight:{glyph:'→', dx:1, dy:0, text:t('Move right','向右移')},
    ArrowUp:{glyph:'↑', dx:0, dy:-1, text:t('Move upstage','向舞台后方移')},
    ArrowDown:{glyph:'↓', dx:0, dy:1, text:t('Move downstage','向舞台前方移')}
  };
  const allCounts = Array.from({length:8}, (_, i) => i);
  const mod = n => (n + 8) % 8;
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const point = (x, y) => ({x, y});
  const lineUp = n => Array.from({length:n}, (_, i) => .08 + .84 * i / (n - 1));
  const allDancers = n => Array.from({length:n}, (_, i) => i);

  function formation(name, n) {
    if (name === 'circle') {
      return allDancers(n).map(i => {
        const angle = -Math.PI / 2 + .28 + i * Math.PI * 2 / n;
        return point(.5 + .37 * Math.cos(angle), .49 + .43 * Math.sin(angle));
      }).sort((a, b) => a.x - b.x);
    }
    return lineUp(n).map((x, i) => {
      if (name === 'vee') return point(x, .78 - Math.abs(x - .5) * 1.4);
      if (name === 'diagonal') return point(x, .16 + x * .67);
      if (name === 'clusters') {
        const split = Math.ceil(n / 2), left = i < split, local = left ? i : i - split;
        return point((left ? .08 : .60) + local * .15, local % 2 ? .67 : .29);
      }
      return point(x, .57);
    });
  }

  function phrase(n, preset) {
    const moves = ['step','wave','hold','step','dip','jump','turn','hold'];
    return allCounts.map(i => {
      const shape = preset ? 'line' : i < 3 ? 'line' : i < 6 ? 'vee' : 'diagonal';
      const marks = formation(shape, n);
      if (preset === 'paths' && i === 1) [marks[1], marks[2]] = [marks[2], marks[1]];
      const level = preset ? 'middle' : i === 4 ? 'low' : i === 5 ? 'high' : 'middle';
      return {move:moves[i], level, facing:'front', shape:preset === 'paths' && i === 1 ? null : shape, marks};
    });
  }

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const editor = {panel:'timing', view:'audience', count:reduce.matches ? 3 : 0, dancer:0, n:4,
    phrase:phrase(4), delay:2, mirror:false, track:1, slow:false, sound:false, soundFailed:false,
    challenge:null, frozen:null, travel:0, notice:null, poseNote:null};
  const rehearsal = {count:0, finished:false, noVoice:false};
  const stars = new Set();
  let savedDance = null;

  const stage = $('#stageCanvas'), solo = $('#soloCanvas'), stageBox = $('#stageBox');
  const previewAllowed = {studio:true, solo:true};
  const inView = {studio:false, solo:false};
  let running = null, drag = null;
  let crossings = [];

  function words(node, pair, params) {
    const value = params ? Lab.fmt(pair, params) : L(pair);
    if (node.textContent !== value) node.textContent = value;
  }

  function pressed(node, yes) { node.setAttribute('aria-pressed', String(yes)); }

  function button(cls, handler) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.addEventListener('click', handler);
    return b;
  }

  function goToCount(count) {
    pause();
    previewAllowed.studio = false;
    editor.count = count;
    editor.frozen = null;
    editor.travel = 0;
    editor.poseNote = null;
    editor.notice = null;
    render();
  }

  const counts = allCounts.map(i => {
    const b = button('cs-btn cs-count', () => goToCount(i));
    b.innerHTML = '<b>' + (i + 1) + '</b><small></small>';
    $('#timeline').append(b);
    return b;
  });
  const moveButtons = Object.entries(M).map(([key, move]) => {
    const b = button('cs-btn cs-move', () => changeBeat('move', key));
    const icon = document.createElement('span'), label = document.createElement('span');
    icon.className = 'cs-glyph';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = move.icon;
    b.append(icon, label);
    $(['wave','hold'].includes(key) ? '#moves' : '#extraMoves').append(b);
    return {key, move, b, label};
  });
  function changeFormation(key) {
    pause();
    const beat = editor.phrase[editor.count];
    beat.shape = key;
    beat.marks = formation(key, editor.n);
    refreshEdit();
  }

  const formButtons = Object.entries(forms).map(([key, label]) => {
    const b = button('cs-btn', () => changeFormation(key));
    $(['line','vee'].includes(key) ? '#formations' : '#extraFormations').append(b);
    return {key, label, b};
  });
  const picker = allDancers(6).map(i => {
    const b = button('cs-btn', () => { editor.dancer = i; render(); });
    b.textContent = i + 1;
    $('#dancerPicker').append(b);
    return b;
  });
  const marks = allDancers(6).map(i => {
    const b = button('cs-mark', () => { editor.dancer = i; render(); });
    b.addEventListener('pointerdown', e => startDrag(e, i));
    b.addEventListener('pointermove', moveDrag);
    b.addEventListener('pointerup', endDrag);
    b.addEventListener('pointercancel', endDrag);
    b.addEventListener('lostpointercapture', endDrag);
    b.addEventListener('keydown', e => {
      if (!arrows[e.key]) return;
      e.preventDefault();
      editor.dancer = i;
      nudge(arrows[e.key]);
    });
    $('#stageMarks').append(b);
    return b;
  });
  const nudgeButtons = Object.values(arrows).map(arrow => {
    const b = button('cs-btn', () => nudge(arrow));
    b.textContent = arrow.glyph;
    $('#nudges').append(b);
    return {arrow, b};
  });
  const optionSets = [
    ['#level', Object.entries(levels)],
    ['#facing', Object.entries(facings)],
    ['#track', tracks.map((track, i) => [String(i), track.name])]
  ].map(([selector, entries]) => {
    const select = $(selector);
    const opts = entries.map(([value, label]) => {
      const opt = new Option('', value);
      select.add(opt);
      return {opt, label};
    });
    return {select, opts};
  });

  function nudge({dx, dy}) {
    pause();
    const {x, y} = editor.phrase[editor.count].marks[editor.dancer];
    moveMark(x + dx * .05, y + dy * .073);
  }

  function startDrag(event, index) {
    if (event.button !== 0 || !event.isPrimary) return;
    pause();
    editor.dancer = index;
    editor.frozen = null;
    const bounds = stageBox.getBoundingClientRect();
    const mark = editor.phrase[editor.count].marks[index];
    drag = {id:event.pointerId, sx:event.clientX, sy:event.clientY, bounds, mark:{...mark}};
    event.currentTarget.setPointerCapture(event.pointerId);
    render();
  }

  function moveDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.sx, dy = event.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) < 2) return;
    moveMark(drag.mark.x + dx / (drag.bounds.width * .78),
      drag.mark.y + dy / (drag.bounds.height * .56));
  }

  function endDrag(event) {
    if (drag?.id === event.pointerId) drag = null;
  }

  function moveMark(x, y) {
    const beat = editor.phrase[editor.count];
    beat.marks[editor.dancer] = point(clamp(x, .025, .975), clamp(y, .025, .975));
    beat.shape = null;
    refreshEdit();
  }

  function changeBeat(key, value) {
    pause();
    editor.phrase[editor.count][key] = value;
    editor.poseNote = key === 'level' && value !== 'middle' ? value : null;
    refreshEdit();
  }

  // Relative motion is a straight segment. Find its closest approach during the count.
  function crossingAt(i) {
    const from = editor.phrase[i].marks, to = editor.phrase[mod(i + 1)].marks;
    const depth = .64;
    let closest = .105;
    let risk = null;
    for (let a = 0; a < editor.n; a++) {
      for (let b = a + 1; b < editor.n; b++) {
        const x = from[a].x - from[b].x, y = (from[a].y - from[b].y) * depth;
        const dx = to[a].x - to[b].x - x, dy = (to[a].y - to[b].y) * depth - y;
        const extent = dx * dx + dy * dy;
        const at = extent ? clamp(-(x * dx + y * dy) / extent, 0, 1) : 0;
        const distance = Math.hypot(x + at * dx, y + at * dy);
        if (distance >= closest) continue;
        closest = distance;
        risk = {pair:[a,b],
          x:(from[a].x + from[b].x + at * (to[a].x + to[b].x - from[a].x - from[b].x)) / 2,
          y:(from[a].y + from[b].y + at * (to[a].y + to[b].y - from[a].y - from[b].y)) / 2};
      }
    }
    return risk;
  }

  function refreshEdit(notice = null) {
    crossings = allCounts.map(crossingAt);
    editor.frozen = null;
    editor.travel = 0;
    editor.notice = notice;
    render();
  }

  function dancers(i, fraction, moving, travel) {
    const beats = editor.phrase;
    const from = beats[i].marks, to = beats[mod(i + 1)].marks;
    return from.map((mark, index) => {
      const step = i + fraction - Math.floor(index / 2) * editor.delay;
      const count = Math.floor(step);
      const beat = beats[mod(count)];
      const x = mark.x + (to[index].x - mark.x) * travel;
      const y = mark.y + (to[index].y - mark.y) * travel;
      const mirror = editor.mirror && mark.x > .5;
      const facing = mirror ? ({left:'right', right:'left'}[beat.facing] || beat.facing) : beat.facing;
      return {index, x, y, from:mark, to:to[index], move:beat.move, level:beat.level, facing, mirror,
        phase:step - count,
        previous:moving && !reduce.matches ? beats[mod(count - 1)] : null};
    });
  }

  function drawStudio(fraction, moving, count, travel) {
    const overhead = editor.view === 'overhead';
    ChoreoStage.draw(stage, {overhead, beat:moving && fraction < .15 && !reduce.matches,
      dancers:dancers(count, fraction, moving, travel), selected:editor.dancer,
      highlight:!reduce.matches, warning:overhead ? crossings[count] : null});
  }

  function drawPlayback(fraction, count) {
    const motion = !reduce.matches;
    drawStudio(motion ? fraction : .53, motion, count, motion ? fraction * fraction * (3 - 2 * fraction) : 0);
  }

  function drawPaused() {
    if (editor.frozen == null) drawStudio(.53, false, editor.count, editor.travel);
    else drawPlayback(editor.frozen, editor.count);
  }

  function drawSolo(fraction = 0, moving = false) {
    const beat = editor.phrase[rehearsal.count];
    ChoreoStage.draw(solo, {solo:true, overhead:false, beat:moving && fraction < .15 && !reduce.matches,
      dancers:[{...beat, index:0, x:.5, y:.6, phase:moving && !reduce.matches ? fraction : .53}]});
  }

  function updateCounts() {
    const playhead = running?.kind === 'studio' ? running.count : editor.count;
    counts.forEach((b, i) => {
      const move = M[editor.phrase[i].move];
      words(b.lastElementChild, move.short);
      b.setAttribute('aria-label', Lab.fmt(copy.countMove, {n:i + 1, move:L(move.name)}));
      if (i === playhead) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
      b.classList.toggle('is-beat', i === playhead && running?.kind === 'studio');
    });
    words($('#stageCount'), copy.count, {n:playhead + 1});
  }

  function hasTravel() {
    return editor.phrase.some((beat, i) => beat.marks.some((mark, index) => {
      const next = editor.phrase[mod(i + 1)].marks[index];
      return Math.hypot(next.x - mark.x, next.y - mark.y) > .002;
    }));
  }

  function challengeFeedback() {
    if (editor.challenge === 'canon') {
      const waves = editor.phrase.filter(beat => beat.move === 'wave').length;
      if (waves !== 1) return copy.canonWaves;
      return editor.delay > 0 ? copy.canonPass : copy.canonOpen;
    }
    if (editor.challenge === 'paths') {
      if (crossings[0] && editor.phrase[1].shape === null) return copy.pathExample;
      if (crossings.some(Boolean)) return copy.pathRetry;
      return hasTravel() ? copy.pathPass : copy.pathOpen;
    }
    if (editor.challenge === 'levels') {
      return new Set(editor.phrase.map(beat => beat.level)).size === 3 ? copy.levelPass : copy.levelOpen;
    }
    return null;
  }

  function render() {
    const isStudio = running?.kind === 'studio';
    const isPractice = running?.kind === 'solo';
    const spokenPractice = isPractice && !running.preview;
    const overhead = editor.view === 'overhead';
    const beat = editor.phrase[editor.count];
    const activeFeedback = challengeFeedback();
    $('#audienceEdge').hidden = !overhead;
    $('#stageMarks').hidden = !overhead || isStudio || editor.travel !== 0;
    $('#openingTiming').hidden = editor.panel !== 'timing';
    $$('[data-panel]').forEach(b => {
      const active = b.dataset.panel === editor.panel;
      pressed(b, active);
      $('#' + b.dataset.panel + 'Panel').hidden = !active;
    });
    $$('[data-view]').forEach(b => pressed(b, b.dataset.view === editor.view));
    $$('[data-delay]').forEach(b => pressed(b, Number(b.dataset.delay) === editor.delay));
    pressed($('#mirror'), editor.mirror);
    pressed($('#slow'), editor.slow);
    pressed($('#sound'), editor.sound);
    words($('#play'), isStudio ? copy.pause : copy.play);
    words($('#sound'), editor.soundFailed ? copy.soundUnavailable : editor.sound ? copy.soundOn : copy.soundOff);
    words($('#viewLabel'), overhead ? copy.overhead : copy.audience);
    const audienceCaption = editor.challenge || editor.panel === 'moves' ? copy.challengeView : copy.audienceTip;
    words($('#stageCaption'), overhead ? copy.overheadTip : audienceCaption);
    $('#views').setAttribute('aria-label', L(copy.views));
    $('#stageMarks').setAttribute('aria-label', L(copy.stageMarks));
    $('#timeline').setAttribute('aria-label', L(copy.timeline));
    updateCounts();
    words($('#editCount'), copy.editCount, {n:editor.count + 1});
    words($('#spaceCount'), copy.spaceCount, {n:editor.count + 1});
    $('#moves').setAttribute('aria-label', Lab.fmt(copy.editCount, {n:editor.count + 1}));
    moveButtons.forEach(({b, key, label, move}) => { words(label, move.name); pressed(b, beat.move === key); });
    formButtons.forEach(({b, key, label}) => { words(b, label); pressed(b, beat.shape === key); });
    optionSets.forEach(({opts}) => opts.forEach(({opt, label}) => words(opt, label)));
    $('#level').value = beat.level;
    $('#facing').value = beat.facing;
    $('#track').value = editor.track;
    $('#cast').value = editor.n;
    words($('#moveNote'), editor.poseNote === 'low' ? copy.lowPreview : editor.poseNote === 'high' ? copy.highPreview : M[beat.move].tip);
    updateRange('delay', 'delayValue', editor.delay, editor.delay === 1 ? L(copy.delayBeat) :
      Lab.fmt(copy.delayBeats, {n:editor.delay}));
    updateRange('travel', 'travelValue', editor.travel * 100, Math.round(editor.travel * 100) + '%');
    words($('#timingNote'), editor.delay ? copy.timingCanon : copy.timingUnison);
    const bpm = currentBpm();
    words($('#rate'), copy.rate, {bpm, time:(480 / bpm).toFixed(1)});
    const crossing = crossings[editor.count] ? editor.count : crossings.findIndex(Boolean);
    $('#repairPath').hidden = !(editor.challenge === 'paths' && crossings[0] && !editor.phrase[1].shape);
    $('#findCrossing').hidden = crossing < 0;
    if (crossing >= 0) {
      const [first, second] = crossings[crossing].pair.map(index => index + 1);
      words($('#routeNote'), copy.routeWarning, {first, second, a:crossing + 1, b:mod(crossing + 1) + 1});
    } else {
      words($('#routeNote'), hasTravel() ? copy.routeClear : copy.routeStill);
    }
    if ([copy.canonPass, copy.pathPass, copy.levelPass].includes(activeFeedback)) stars.add(editor.challenge);
    ['canon','paths','levels'].forEach(key => {
      const status = $('#' + key + 'Status');
      status.hidden = !stars.has(key);
      words(status, copy.completed);
    });
    $('#challengeGuide').hidden = activeFeedback === null;
    if (activeFeedback) words($('#activeChallenge'), activeFeedback);
    $('#editNotice').hidden = !editor.notice;
    if (editor.notice) words($('#editNotice'), editor.notice);
    picker.forEach((b, i) => {
      b.hidden = i >= editor.n;
      pressed(b, editor.dancer === i);
      b.setAttribute('aria-label', Lab.fmt(copy.dancer, {n:i + 1}));
    });
    marks.forEach((b, i) => {
      const mark = beat.marks[i];
      b.hidden = !mark;
      if (!mark) return;
      const [left, top] = ChoreoStage.topPoint(mark, 100, 100);
      b.style.left = left + '%';
      b.style.top = top + '%';
      b.setAttribute('aria-label', Lab.fmt(copy.dancer, {n:i + 1}));
      pressed(b, editor.dancer === i);
    });
    nudgeButtons.forEach(({arrow,b}) => b.setAttribute('aria-label', L(arrow.text)));
    $$('img[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    updatePractice();
    words($('#practice'), spokenPractice ? copy.stop : rehearsal.finished ? copy.again : copy.practice);
    $('#voiceNote').hidden = !rehearsal.noVoice;
    words($('#voiceNote'), copy.voiceUnavailable);
    if (!isStudio) drawPaused();
    if (!isPractice) drawSolo();
  }

  function updatePractice() {
    words($('#soloCount'), copy.count, {n:rehearsal.count + 1});
    words($('#practiceCue'), copy.countCue, {n:rehearsal.count + 1, cue:L(M[editor.phrase[rehearsal.count].move].cue)});
    updateRange('practiceSeek', 'practiceValue', rehearsal.count + 1, Lab.fmt(copy.count, {n:rehearsal.count + 1}));
  }

  function updateRange(id, output, value, label) {
    const input = $('#' + id);
    input.value = value;
    input.setAttribute('aria-valuetext', label);
    const readout = $('#' + output);
    const display = id === 'practiceSeek' ? String(value) : label;
    if (readout.textContent !== display) readout.textContent = display;
  }

  function currentBpm() { return tracks[editor.track].bpm * (editor.slow ? .5 : 1); }

  // Schedule the synthesized groove from the same beat clock that drives the stage.
  let audio = null, master = null, bus = null;
  function prepareSound() {
    if (!editor.sound) return;
    try {
      if (!audio) {
        const Context = window.AudioContext || window.webkitAudioContext;
        audio = new Context();
        master = audio.createGain();
        master.gain.value = .27;
        master.connect(audio.destination);
      }
      audio.resume().catch(disableSound);
    } catch {
      disableSound();
    }
  }

  function disableSound() {
    editor.sound = false;
    editor.soundFailed = true;
    silence();
    render();
  }

  function silence() {
    if (!bus) return;
    bus.gain.setTargetAtTime(0, audio.currentTime, .012);
    const oldBus = bus;
    setTimeout(() => oldBus.disconnect(), 150);
    bus = null;
  }

  function tone(when, type, pitch, endPitch, length, peak) {
    const wave = audio.createOscillator(), volume = audio.createGain();
    wave.type = type;
    wave.frequency.setValueAtTime(pitch, when);
    if (endPitch !== pitch) wave.frequency.exponentialRampToValueAtTime(endPitch, when + length * .8);
    volume.gain.setValueAtTime(.001, when);
    volume.gain.exponentialRampToValueAtTime(peak, when + .012);
    volume.gain.exponentialRampToValueAtTime(.001, when + length);
    wave.connect(volume).connect(bus);
    wave.start(when);
    wave.stop(when + length + .01);
  }

  function soundBeat(i, at, now, span) {
    if (!editor.sound || audio?.state !== 'running') return;
    if (!bus) {
      bus = audio.createGain();
      bus.connect(master);
    }
    const start = audio.currentTime + Math.max(.004, (at - now) / 1000);
    const track = tracks[editor.track], pitch = 440 * 2 ** ((track.notes[i] - 69) / 12);
    const accent = i % 4 === 0;
    tone(start, 'sine', accent ? 132 : 92, 42, .14, accent ? .29 : .13);
    tone(start + .012, track.type, pitch, pitch, Math.min(.34, span * .00072), .11);
    tone(start + span * .0005, 'triangle', i % 2 ? 1460 : 1140, 630, .035, .027);
  }

  function speakCount(i) {
    const session = running, utterance = {finished:false};
    const report = ok => {
      utterance.finished = true;
      if (running !== session || rehearsal.count !== i) return;
      rehearsal.noVoice = !ok;
      $('#voiceNote').hidden = ok;
    };
    Lab.speak(L(numbers[i]), {lang:Lab.lang, rate:1.03, onend:report});
    // The shared reader can be quiet when both recordings and a browser voice are absent.
    setTimeout(() => {
      if (!utterance.finished && !Lab.speaking()) report(false);
    }, 850);
  }

  function start(kind, startAt = 0, {length, finish, preview = false} = {}) {
    pause();
    if (!preview) previewAllowed[kind] = false;
    if (kind === 'studio') {
      if (!preview) prepareSound();
      editor.frozen = null;
      editor.travel = 0;
      editor.count = startAt;
    } else {
      rehearsal.count = startAt;
      rehearsal.noVoice = false;
      rehearsal.finished = false;
    }
    const session = {kind, startAt, count:startAt, last:kind === 'solo' && !preview ? 0 : -1, fraction:0,
      scheduled:0, length:length ?? (kind === 'solo' && !preview ? 8 - startAt : Infinity), finish, preview,
      start:performance.now() + (kind === 'studio' && editor.sound && !preview ? 75 : 0),
      span:kind === 'studio' ? 60000 / currentBpm() : 1180, frame:0};
    running = session;
    render();
    if (kind === 'solo' && !preview) {
      Lab.unhalt?.();
      speakCount(startAt);
      drawSolo();
    }
    session.frame = requestAnimationFrame(tick);
  }

  function pause({keepPreview = false, keepFrame = false} = {}) {
    if (!running) return;
    const session = running;
    running = null;
    cancelAnimationFrame(session.frame);
    if (!keepPreview) previewAllowed[session.kind] = false;
    if (session.kind === 'studio') {
      if (keepFrame) {
        editor.count = session.count;
        editor.frozen = editor.view === 'audience' ? session.fraction : null;
      }
      if (!session.preview) silence();
    } else if (!session.preview) {
      Lab.stopSpeech();
    }
  }

  function tick(now) {
    const s = running;
    if (!s) return;
    const elapsed = (now - s.start) / s.span;
    const whole = Math.floor(elapsed);
    if (whole >= s.length) {
      pause({keepFrame:true});
      if (s.kind === 'solo' && !s.preview) rehearsal.finished = true;
      s.finish?.();
      render();
      return;
    }
    if (s.kind === 'studio' && !s.preview) {
      if (s.scheduled < whole) s.scheduled = whole;
      while (s.scheduled < s.length && s.start + s.scheduled * s.span <= now + 88) {
        soundBeat((s.startAt + s.scheduled) % 8, s.start + s.scheduled * s.span, now, s.span);
        s.scheduled++;
      }
    }
    if (elapsed >= 0) {
      const count = (s.startAt + whole) % 8;
      s.fraction = elapsed - whole;
      const newBeat = whole !== s.last;
      if (newBeat) {
        s.last = whole;
        if (s.kind === 'studio') {
          s.count = count;
          updateCounts();
        } else {
          rehearsal.count = count;
          updatePractice();
          if (!s.preview) speakCount(count);
        }
      }
      if (newBeat || !reduce.matches) {
        if (s.kind === 'studio') drawPlayback(s.fraction, count);
        else drawSolo(s.fraction, true);
      }
    }
    if (running === s) s.frame = requestAnimationFrame(tick);
  }

  function setDelay(delay) {
    editor.delay = delay;
    if (running?.kind !== 'studio') {
      editor.frozen = null;
      const wave = editor.phrase.findIndex(beat => beat.move === 'wave');
      if (wave >= 0) editor.count = wave;
    }
    render();
  }

  function pickPanel(panel) {
    pause();
    previewAllowed.studio = false;
    editor.panel = panel;
    editor.frozen = null;
    editor.travel = 0;
    editor.view = panel === 'space' ? 'overhead' : 'audience';
    render();
  }

  function setChallenge(key) {
    pause();
    if (!savedDance) {
      savedDance = {phrase:editor.phrase, n:editor.n, count:editor.count,
        dancer:editor.dancer, delay:editor.delay, mirror:editor.mirror, track:editor.track, slow:editor.slow,
        panel:editor.panel, view:editor.view};
    }
    previewAllowed.studio = false;
    Object.assign(editor, {challenge:key, n:4, count:key === 'paths' ? 0 : 1,
      dancer:0, phrase:phrase(4, key), delay:0, mirror:false, track:1, slow:false,
      panel:key === 'paths' ? 'space' : key === 'canon' ? 'timing' : 'moves',
      view:key === 'paths' ? 'overhead' : 'audience', poseNote:null});
    $$('#editorPanel details').forEach(detail => { detail.open = false; });
    if (key === 'levels') $('#poseTools').open = true;
    resetPractice();
    refreshEdit();
    focusStudio({paths:'#travel', canon:'#delay', levels:'#level'}[key]);
  }

  function focusStudio(selector) {
    const target = $(selector);
    if (window.matchMedia('(max-width: 550px)').matches) target.scrollIntoView({block:'nearest', behavior:'instant'});
    else $('#studio').scrollIntoView({block:'start'});
    target.focus({preventScroll:true});
  }

  $('#play').addEventListener('click', () => {
    if (running?.kind === 'studio') { pause({keepFrame:true}); render(); return; }
    start('studio', editor.count);
  });
  $('#sound').addEventListener('click', () => {
    editor.sound = !editor.sound;
    editor.soundFailed = false;
    if (editor.sound && running?.preview && running.kind === 'studio') start('studio', running.count);
    else if (editor.sound) prepareSound();
    else silence();
    render();
  });
  $$('[data-panel]').forEach(b => b.addEventListener('click', () => pickPanel(b.dataset.panel)));
  $$('[data-view]').forEach(b => b.addEventListener('click', () => {
    editor.view = b.dataset.view;
    editor.frozen = null;
    editor.travel = 0;
    render();
  }));
  $('#delay').addEventListener('input', e => setDelay(Number(e.target.value)));
  $$('[data-delay]').forEach(b => b.addEventListener('click', () => {
    setDelay(Number(b.dataset.delay));
  }));
  $('#mirror').addEventListener('click', () => {
    editor.mirror = !editor.mirror;
    const wave = editor.phrase.findIndex(beat => beat.move === 'wave');
    start('studio', wave < 0 ? editor.count : wave, {length:5});
  });
  $('#level').addEventListener('change', e => changeBeat('level', e.target.value));
  $('#facing').addEventListener('change', e => changeBeat('facing', e.target.value));
  $('#travel').addEventListener('input', e => {
    pause();
    editor.travel = Number(e.target.value) / 100;
    editor.frozen = null;
    editor.view = 'overhead';
    render();
  });
  $('#repairPath').addEventListener('click', () => {
    editor.view = 'overhead';
    goToCount(1);
    changeFormation('vee');
    $('#leaveChallenge').focus({preventScroll:true});
    start('studio', 0, {length:2, finish() { editor.count = 1; }});
  });
  $('#findCrossing').addEventListener('click', () => {
    const first = crossings[editor.count] ? editor.count : crossings.findIndex(Boolean);
    if (first < 0) return;
    editor.dancer = crossings[first].pair[0];
    editor.view = 'overhead';
    goToCount(first);
  });
  $('#cast').addEventListener('change', e => {
    pause();
    const n = Number(e.target.value);
    editor.phrase.forEach(beat => {
      if (beat.shape) beat.marks = formation(beat.shape, n);
      else {
        const marks = beat.marks.slice(0, n);
        const candidates = formation('line', 6);
        while (marks.length < n) {
          const distance = p => Math.min(...marks.map(mark => Math.hypot(mark.x - p.x, mark.y - p.y)));
          const openMark = candidates.reduce((best, p) => distance(p) > distance(best) ? p : best);
          marks.push(openMark);
        }
        beat.marks = marks;
      }
    });
    editor.n = n;
    editor.dancer = Math.min(editor.dancer, n - 1);
    refreshEdit();
  });
  for (const [id, change] of [['#track', e => { editor.track = Number(e.target.value); }],
    ['#slow', () => { editor.slow = !editor.slow; }]]) {
    $(id).addEventListener(id === '#track' ? 'change' : 'click', e => {
      change(e);
      if (running?.kind === 'studio') start('studio', running.count);
      else if (!reduce.matches) start('studio', editor.count, {length:4});
      else render();
    });
  }
  $$('[data-challenge]').forEach(b => b.addEventListener('click', () => setChallenge(b.dataset.challenge)));
  $('#leaveChallenge').addEventListener('click', () => {
    pause();
    Object.assign(editor, savedDance, {challenge:null, poseNote:null});
    savedDance = null;
    resetPractice();
    refreshEdit(copy.danceBack);
    focusStudio('[data-panel="' + editor.panel + '"]');
  });
  $('#reset').addEventListener('click', () => {
    if (editor.challenge) { setChallenge(editor.challenge); return; }
    pause();
    Object.assign(editor, {n:4, count:1, dancer:0, phrase:phrase(4), delay:2,
      mirror:false, track:1, slow:false, poseNote:null});
    resetPractice();
    refreshEdit(copy.resetDone);
  });
  function resetPractice() {
    rehearsal.count = 0;
    rehearsal.finished = false;
    rehearsal.noVoice = false;
  }
  $('#practice').addEventListener('click', () => {
    if (running?.kind === 'solo' && !running.preview) { pause(); render(); }
    else start('solo', rehearsal.finished || running?.preview ? 0 : rehearsal.count);
  });
  $('#practiceNext').addEventListener('click', () => {
    pause();
    previewAllowed.solo = false;
    rehearsal.count = mod(rehearsal.count + 1);
    rehearsal.finished = false;
    render();
  });
  $('#practiceReset').addEventListener('click', () => {
    pause();
    previewAllowed.solo = false;
    resetPractice();
    render();
  });
  $('#practiceSeek').addEventListener('input', e => {
    pause();
    previewAllowed.solo = false;
    rehearsal.count = Number(e.target.value) - 1;
    rehearsal.finished = false;
    render();
  });
  $$('.cs-sketch').forEach(button => button.addEventListener('click', () => {
    const key = document.getElementById(button.getAttribute('aria-controls'));
    const photo = key.previousElementSibling;
    key.hidden = !key.hidden;
    photo.classList.toggle('cs-photo-muted', !key.hidden);
    photo.setAttribute('aria-hidden', String(!key.hidden));
    pressed(button, !key.hidden);
  }));

  function refreshPreview() {
    if (running?.preview && (reduce.matches || document.hidden || !inView[running.kind])) {
      pause({keepPreview:true});
      render();
    }
    if (running || reduce.matches || document.hidden) return;
    const kind = ['studio', 'solo'].find(name => inView[name] && previewAllowed[name]);
    if (kind === 'studio') start('studio', editor.count, {preview:true});
    if (kind === 'solo') start('solo', rehearsal.count, {preview:true, length:4});
  }

  const previewObserver = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      inView[target === stage ? 'studio' : 'solo'] = isIntersecting;
    });
    refreshPreview();
  }, {threshold:.25});
  previewObserver.observe(stage);
  previewObserver.observe(solo);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running && !running.preview) { pause({keepFrame:true}); render(); }
    refreshPreview();
  });
  const resize = new ResizeObserver(() => {
    if (running?.kind !== 'studio') drawPaused();
    if (running?.kind !== 'solo') drawSolo();
  });
  resize.observe(stageBox);
  resize.observe(solo.parentElement);
  reduce.addEventListener('change', () => { refreshPreview(); render(); });

  const quizItems = [
    {
      q:t('At 120 beats per minute, how long do eight counts take?','速度是每分钟 120 拍。八拍要多久？'),
      options:[t('2 seconds','2 秒'),t('4 seconds','4 秒'),t('8 seconds','8 秒'),t('16 seconds','16 秒')],
      answer:1, explain:t('Two beats fit in one second. Eight beats take four seconds.','一秒有两拍。八拍就是四秒。')
    },
    {
      q:t('One pair waves on count 2. Another echoes on count 4. What’s this called?','第一组在第 2 拍抬手。第二组第 4 拍接上。这叫什么？'),
      options:[t('Unison','齐舞'),t('A change of level','高度变化'),t('A canon','卡农'),t('A change of tempo','速度变化')],
      answer:2, explain:t('A canon repeats the same movement after a delay. Here each group starts two counts later.','卡农是错开时间重复同样的动作。这里后一组比前一组晚两拍开始。')
    },
    {
      q:t('How could four dancers jump in unison?','四位舞者怎样一起完成齐舞的跳跃动作？'),
      options:[t('Jump on the same count','在同一拍跳起'),t('Jump two counts apart','每隔两拍跳起'),
        t('Take turns jumping from one spot','轮流在同一个位置跳'),t('Have only the front pair jump','只让前面两位跳')],
      answer:0, explain:t('In unison, the dancers do the same move at the same time.','齐舞时，大家同时做同一个动作。')
    },
    {
      q:t('Two dancers move together like mirror images. One reaches left. Where does the other reach?','两位舞者像照镜子一样同时动。一位向画面左边伸手，另一位呢？'),
      options:[t('Straight up','朝正上方'),t('Toward the back of the stage','朝舞台后方'),
        t('Toward screen left, two counts later','晚两拍，朝画面左侧'),t('Toward screen right at the same time','同时朝画面右侧')],
      answer:3, explain:t('A reflection swaps left and right. The two dancers reach on the same count.','镜像会交换左右。两位舞者在同一拍伸手。')
    },
    {
      q:t('From above, four dancers make a circle. What does “formation” describe?','从上面看，四位舞者围成一个圆。“队形”指什么？'),
      options:[t('How quickly they move','他们移动的速度'),t('The shape made by their positions','他们的站位组成的形状'),
        t('How high their arms are','他们手臂的高度'),t('Their music’s loudness','音乐的音量')],
      answer:1, explain:t('A formation is the group’s shape on the floor. It can change as dancers travel.','队形是舞者在场地上的站位组成的形状。舞者移动时，队形可以变化。')
    },
    {
      q:t('Two dancers meet halfway to their spots. What could give them more room?','两位舞者在半路相遇。怎样给他们留出空间？'),
      options:[t('Make the music louder','把音乐调大声'),t('Ask both to face the audience','让两人都面朝观众席'),
        t('Change one dancer’s route or travel time','改变一人的路线或移动时间'),t('Change the arm gesture','换个手臂动作')],
      answer:2, explain:t('Their pathways meet at the same moment. A different route or arrival time gives them room.','两人同时经过了同一个地方。换条路线或错开时间，就能留出空间。')
    },
    {
      q:t('Which change uses levels and keeps the same formation?','怎样改变身体高度，又保持原来的队形？'),
      options:[t('Turn the circle into a line','把圆形队形改成横排'),t('Speed up the beat','加快节拍'),
        t('Face screen right','转向画面右侧'),t('Lower the front row in place','前排在原地降低身体')],
      answer:3, explain:t('Levels show how high or low the body is. The floor marks can stay put.','高度指身体离地面的高低。舞者可以留在原来的站位上。')
    },
    {
      q:t('Which view shows whether the front row hides the dancers behind it?','从哪个视角能看出前排是否挡住后排？'),
      options:[t('From the audience','观众席视角'),t('Straight down from above','正上方俯视'),
        t('The beat timeline','节拍时间轴'),t('A close-up of one foot','一只脚的特写')],
      answer:0, explain:t('The audience view shows who blocks whom. The overhead view shows the floor pattern.','观众席视角能看出前后遮挡。俯视图更容易看清地面的队形。')
    }
  ];

  const staticText = $$('main [data-zh], .cs-hero [data-zh]').filter(el => !el.closest('[data-noread]')).map(el =>
    t(el.dataset.en ?? el.textContent.trim(), el.dataset.zh));
  const altText = $$('img[data-alt-zh]').map(el => t(el.alt, el.dataset.altZh));
  const expand = (pair, values) => t(...['en','zh'].map(lang =>
    pair[lang].replace(/\{(\w+)\}/g, (_, k) => values[k]?.[lang] ?? values[k])));
  const pairs = allDancers(6).flatMap(first => allDancers(6).slice(first + 1).map(second => [first + 1, second + 1]));
  const variableText = allCounts.flatMap(i => [
    expand(copy.count, {n:i + 1}),
    expand(copy.editCount, {n:i + 1}),
    expand(copy.spaceCount, {n:i + 1}),
    ...pairs.map(([first, second]) => expand(copy.routeWarning, {first, second, a:i + 1, b:mod(i + 1) + 1})),
    ...Object.values(M).flatMap(move => [
      expand(copy.countMove, {n:i + 1, move:move.name}),
      expand(copy.countCue, {n:i + 1, cue:move.cue})
    ])
  ]);
  const rates = tracks.flatMap(({bpm}) => [bpm, bpm / 2]).map(bpm =>
    expand(copy.rate, {bpm, time:(480 / bpm).toFixed(1)}));
  const delays = [0, .5, 1.5, 2].map(n => expand(copy.delayBeats, {n}));
  const travelValues = Array.from({length:11}, (_, step) => t(step * 10 + '%', step * 10 + '%'));
  const controlText = [
    ...Object.values(copy).filter(pair => !pair.en.includes('{')), ...Object.values(levels),
    ...Object.values(facings), ...Object.values(forms), ...numbers, ...tracks.map(track => track.name),
    ...Object.values(M).flatMap(({name, short, tip, cue}) => [name, short, tip, cue]),
    ...Object.values(arrows).map(arrow => arrow.text), ...allDancers(6).map(i => expand(copy.dancer, {n:i + 1})),
    ...variableText, ...rates, ...delays, ...travelValues, ...allCounts.map(i => t(String(i + 1), String(i + 1))),
    enrichment, t('Enable JavaScript to play.','请启用 JavaScript 后再玩。'),
    t('Full screen','全屏'), t('Exit full screen','退出全屏'), t('Read-aloud voice','朗读声音'), Lab.UI.theme,
    ...$$('[data-nav]').map(el => t(el.dataset.nav, el.dataset.navZh)),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...quizItems.map((_, i) => expand(Lab.UI.q, {n:i + 1, t:quizItems.length})),
    ...Array.from({length:quizItems.length + 1}, (_, s) => expand(Lab.UI.done, {s, t:quizItems.length}))
  ];
  const rows = texts => texts.flatMap(pair => [[pair.en,'en'],[pair.zh,'zh']]);
  Lab.readAll(() => rows([...staticText, ...altText, ...controlText]));
  const quizPool = rows(quizItems.flatMap(item => [item.q, ...item.options, item.explain,
    expand(retryAnswer, {answer:item.options[item.answer]})]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quizPool);

  function quizFeedback() {
    const feedback = $('#quiz .feedback');
    if (!feedback?.textContent.startsWith(L(Lab.UI.wrong))) return;
    words(feedback, retryAnswer, {answer:$('#quiz .opt.right').textContent});
  }

  Lab.ready(() => {
    const quiz = $('#quiz');
    Lab.quiz(quiz, quizItems, {count:quizItems.length});
    $('.feedback', quiz).setAttribute('role', 'status');
    $('.qtext', quiz).tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        quizFeedback();
        if (!event.detail) $('.qnext', quiz).focus();
      } else if (event.target.closest('.qnext')) {
        $('.qtext', quiz).focus();
      }
    });
    Lab.onLang(quizFeedback);
    refreshEdit();
  });
  Lab.onLang(() => {
    if (running?.kind === 'solo' && !running.preview) pause();
    render();
    const standard = $('.lab-footer > p');
    if (standard) words(standard, enrichment);
    const theme = $('.lab-theme');
    if (theme) theme.title = L(Lab.UI.theme);
    for (const [selector, label] of [
      ['.lab-theme', Lab.UI.theme],
      ['.lab-voice', t('Read-aloud voice','朗读声音')],
      ['.lab-nav .home', Lab.UI.home],
      ['.lab-nav .crumb a', Lab.subject]
    ]) $(selector)?.setAttribute('aria-label', L(label));
  });
})();
