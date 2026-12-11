(() => {
  'use strict';
  const o = (en, zh) => ({ en, zh });
  const { $, $$, L } = Lab;
  const TEXT = {
    soundOn: o('♫ Play with sound', '♫ 播放有声二重奏'),
    soundOff: o('Mute duet', '二重奏静音'),
    pause: o('Pause score', '暂停乐谱'),
    play: o('Play score', '播放乐谱'),
    soundError: o('Sound is unavailable here. You can still follow the score.', '当前无法播放声音，仍可看谱练习。'),
    speechError: o('Read-aloud needs a browser voice. The current beat is shown above.', '朗读需要浏览器语音。当前拍的信息见上方。'),
    aligned: o('Both parts share one beat.', '两个声部合在同一拍上。'),
    offset: o('The late part trails the gold line. Both parts still move at the same speed.', '错开的声部落在金线后面。两个声部仍以同样的速度前进。'),
    cueSet: o('The diamond marks your cue. A cue on beat 2 gives B time to enter on beat 3.', '菱形标出你放置的提示。第 2 拍提示，正好给 B 留出一拍准备。'),
    cueCleared: o('The selected part’s cue was cleared.', '已移除所选声部的预备提示。'),
    pending: o('The flag marks the next downbeat. Play or step to it to rejoin.', '小旗标出下一小节的首拍。播放或逐拍走到那里，就能合拍。'),
    recovered: o('★ The flagged part rejoined on beat 1.', '★ 标有小旗的声部在首拍合上了。'),
    position: o('Bar {bar} · beat {beat}', '第 {bar} 小节 · 第 {beat} 拍'),
    beatTemplate: o('Bar {bar}, beat {beat}. A: {a}. B: {b}.', '第 {bar} 小节第 {beat} 拍。A 声部：{a}。B 声部：{b}。'),
    partBeat: o('{note} on beat {beat}', '第 {beat} 拍，{note}'),
    rest: o('rest', '休止'),
    cueRead: o('Preparation cue', '预备提示'),
    rejoinRead: o('Rejoin on this beat', '在这一拍合上'),
    delayTemplate: o('{value} beats', '{value} 拍'),
    oneBeat: o('1 beat', '1 拍'),
    exampleValue: o('Beat {beat}', '第 {beat} 拍'),
    noteCell: o('Play', '演奏'),
    restCell: o('Rest', '休止'),
    partA: o('Part A', '声部 A'),
    partB: o('Part B', '声部 B'),
    muted: o('Muted', '静音'),
    emphasized: o('In focus', '突出')
  };
  const examples = [
    [o('A sounds. B counts.', 'A 演奏，B 数拍。'), o('On beat 1, A plays a note. B counts one silent beat.', '第 1 拍，A 奏一个音，B 默数一拍。')],
    [o('The cue comes before the note.', '先有提示，再进入。'), o('On beat 2, A plays again. B is still silent and can watch for a cue.', '第 2 拍，A 接着奏。B 仍然休止，可以留意预备提示。')],
    [o('Two notes land together.', '两个音一起响。'), o('On beat 3, A and B both play. They share a beat and play different pitches.', '第 3 拍，A、B 同时演奏。这两个音同拍，音高不同。')],
    [o('B plays through A’s rest.', 'A 休止时，B 接着奏。'), o('On beat 4, A stays silent while B plays. The next beat starts a new measure.', '第 4 拍，A 休止，B 接着奏。再下一拍就是新小节的开头。')]
  ];
  const bachText = {
    upper: o('The upper staff’s first four notes climb C, D, E, F. The lower part is still silent.', '上方声部的头四个音是 C、D、E、F，逐级上行。下方声部此时还在休止。'),
    lower: o('The lower part repeats C, D, E, F at a lower pitch while the upper part continues.', '下方声部接着奏出较低的 C、D、E、F。上方声部同时继续演奏。')
  };
  const quiz = [
    {
      q: o('How many beats are in each measure of Passing Lights?', '《灯光接力》每小节有几拍？'),
      options: [o('Two', '两拍'), o('Four', '四拍'), o('Six', '六拍'), o('Eight', '八拍')],
      answer: 1, explain: o('The duet is in 4/4. Count four beats per measure, then start again at 1.', '这段二重奏是四四拍。每小节数四拍，下一小节再从第 1 拍数起。')
    },
    {
      q: o('What does B do on beats 1 and 2 of the first measure?', '第 1 小节的第 1、2 拍，B 声部怎么做？'),
      options: [o('Plays two notes', '奏两个音'), o('Holds one note', '把一个音持续两拍'), o('Counts two silent beats', '默数两拍'), o('Starts the next measure', '进入下一小节')],
      answer: 2, explain: o('B has two quarter rests. A plays while B counts both beats silently.', 'B 有两个四分休止符。A 演奏时，B 默数两拍。')
    },
    {
      q: o('B enters on beat 3. Where can a cue give B one beat to get ready?', 'B 在第 3 拍进入。在哪一拍提示，能给 B 一拍准备时间？'),
      options: [o('Beat 4', '第 4 拍'), o('Beat 3', '第 3 拍'), o('Beat 1', '第 1 拍'), o('Beat 2', '第 2 拍')],
      answer: 3, explain: o('Beat 2 comes one beat before the entry. B watches the cue, then plays on beat 3.', '第 2 拍比进入的拍点早一拍。B 看见提示后，在第 3 拍奏响。')
    },
    {
      q: o('A and B play different notes at the same time. What do they share?', 'A 和 B 同时奏出不同的音。它们共用了什么？'),
      options: [o('The same pitch', '相同的音高'), o('The same beat', '同一个拍点'), o('The same rests', '相同的休止符'), o('The same melody', '相同的旋律')],
      answer: 1, explain: o('The parts have their own notes. A shared beat aligns the two lines in time.', '两个声部各有自己的音符。共用的拍点让两条旋律在时间上对齐。')
    },
    {
      q: o('B slips half a beat late and keeps the original speed. What changes?', 'B 晚了半拍，但保持原速。什么变了？'),
      options: [o('The pitch of every note', '每个音的音高'), o('The number of beats in a bar', '每小节的拍数'), o('The time B’s notes land', 'B 奏出各音的时刻'), o('The speed of the shared pulse', '共用拍子的速度')],
      answer: 2, explain: o('B’s notes land between the shared beats. The pulse still moves at the same speed.', 'B 的音落在共用拍点之间。大家照原速数拍。')
    },
    {
      q: o('The group agrees to recover at the next barline. When should the late player rejoin?', '大家约好从下一小节重新合拍。晚进的演奏者该什么时候合上？'),
      options: [o('Beat 1 of the next measure', '下一小节第 1 拍'), o('Beat 4 of the current measure', '本小节第 4 拍'), o('Between the last two beats', '最后两拍之间'), o('As soon as a missed note comes to mind', '一想起漏奏的音就进入')],
      answer: 0, explain: o('Keep counting with the group. The downbeat gives everyone the same place to pick up.', '跟着大家继续数拍。下一小节的首拍是大家约好的合拍点。')
    },
    {
      q: o('Which setting lets you hear B’s melody by itself?', '怎样单独听 B 声部的旋律？'),
      options: [o('Choose B and listen to both', '选 B，再选择双声部合奏'), o('Choose A and listen to the selected part alone', '选 A，再选择只听选中声部'), o('Choose B and make the selected part louder', '选 B，再选择突出选中声部'), o('Choose B and listen to the selected part alone', '选 B，再选择只听选中声部')],
      answer: 3, explain: o('The solo setting lets you hear B alone. Choose both parts to hear the full duet.', '选择只听 B，就能单独听到 B 声部。切回双声部合奏，就能听到完整的二重奏。')
    },
    {
      q: o('What happens at the start of Bach’s invention?', '巴赫的创意曲开头发生了什么？'),
      options: [o('The lower part echoes the upper part.', '下方声部模仿上方的旋律。'), o('The lower part plays alone throughout.', '一直只有下方声部在奏。'), o('Both parts begin with the same note together.', '两个声部同时奏出同一个音。'), o('The upper part stops after its first note.', '上方声部奏一个音就停。')],
      answer: 0, explain: o('The upper part introduces the rising pattern. The lower part enters later with the same pattern an octave below.', '上方声部先奏出上行的音型。下方声部随后进入，把同一音型低八度奏出。')
    }
  ];

  const parts = {
    a: [72, 76, 79, null, 76, 79, 77, 76],
    b: [null, null, 48, 52, 55, 52, 50, 48]
  };
  const keys = Object.keys(parts);
  const noteNames = { 48: 'C', 50: 'D', 52: 'E', 55: 'G', 72: 'C', 76: 'E', 77: 'F', 79: 'G' };
  const staffHeight = { 48: 56.375, 50: 48.5, 52: 40.625, 55: 24.875, 72: 40.625, 76: 24.875, 77: 17, 79: 9.125 };
  const size = parts.a.length;
  const beatsPerBar = 4;
  const secondsPerBeat = 60 / 80;
  const beatIndex = value => ((value % size) + size) % size;
  const restSvg = '<svg class="rest-glyph" viewBox="0 0 14 24"><path d="m5 2 5 6-5 5 3 4c-6-3-7 3-2 5"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  Lab.ready(() => {
    const score = $('#score-window');
    const position = $('#position');
    const sound = $('#sound');
    const motion = $('#motion');
    const status = $('#recovery-status');
    const rejoin = $('#rejoin');
    const delay = $('#delay');
    const cue = $('#cue-beat');
    const partSelect = $('#part');
    const mixSelect = $('#mix');
    const mainCursor = document.createElement('span');
    mainCursor.className = 'score-cursor';
    mainCursor.setAttribute('aria-hidden', 'true');
    score.append(mainCursor);

    const state = {
      position: 0, running: !reduced.matches, visible: false, usingAudio: false, unlockId: 0,
      timeOrigin: performance.now() / 1000, nextTick: 0, recovery: null, message: 'aligned',
      selected: 'b', mix: 'both', delay: { a: 0, b: 0 }, cue: { a: -1, b: -1 }
    };
    const beatLabels = Array.from({ length: size }, (_, i) => i % beatsPerBar + 1);
    $('#beat-headings').innerHTML = beatLabels.map(n => '<span>' + n + '</span>').join('');
    const headings = $$('#beat-headings span');

    function drawPart(key) {
      const lane = $('#lane-' + key);
      const staff = $('.staff', lane);
      const monitor = $('#monitor-' + key);
      let path = '';
      let connected = false;
      const cells = parts[key].map((midi, i) => {
        const y = staffHeight[midi];
        if (midi !== null) path += (connected ? ' L ' : ' M ') + (i * 100 + 50) + ' ' + y;
        connected = midi !== null;
        return '<span class="score-cell">' + (midi === null ? restSvg :
          '<span class="note-glyph' + (y <= 48.5 ? ' stem-down' : '') + '" style="--pitch-y:' + y + '%"></span>') + '</span>';
      });
      const clef = document.createElement('span');
      clef.className = 'staff-clef';
      clef.textContent = key === 'a' ? '𝄞' : '𝄢';
      clef.setAttribute('aria-hidden', 'true');
      staff.before(clef);
      staff.innerHTML = '<svg class="pitch-path" viewBox="0 0 800 100" preserveAspectRatio="none"><path d="' +
        path + '"/></svg>' + cells.join('') + '<span class="score-cursor" hidden></span>';
      monitor.innerHTML = parts[key].map(note => '<span class="monitor-cell' + (note === null ? ' is-rest' : '') + '"></span>').join('') + '<span class="monitor-marker"></span>';
      return {
        staff, cells: $$('.score-cell', staff), cursor: $('.score-cursor', staff),
        monitor, markers: $$('.monitor-cell', monitor), monitorCursor: $('.monitor-marker', monitor),
        badge: $('.lane-state', lane)
      };
    }
    const lanes = Object.fromEntries(keys.map(key => [key, drawPart(key)]));

    let audio, master, buses, frameId = 0, timer = 0;
    const voices = new Set();
    let lastBeat = -1, scoreWidth = 0, scoreInset = 0, monitorWidth = 0;

    function clock() {
      return state.usingAudio ? audio.currentTime : performance.now() / 1000;
    }

    function currentPosition() {
      return state.running && (state.usingAudio || state.visible)
        ? Math.max(state.position, (clock() - state.timeOrigin) / secondsPerBeat)
        : state.position;
    }

    function offsetAt(key, beat) {
      return state.recovery?.key === key && beat >= state.recovery.beat ? 0 : state.delay[key];
    }

    function completeRecovery(beat) {
      if (!state.recovery || beat < state.recovery.beat) return;
      state.delay[state.recovery.key] = 0;
      state.recovery = null;
      state.message = 'recovered';
      renderControls();
    }

    function moveCursor(cursor, phase, width, padding = 0) {
      // Center integer beats on their notes. Wrap at the score edge.
      const x = beatIndex(phase + .5) / size * width + padding;
      cursor.style.transform = 'translateX(' + x + 'px)';
    }

    function describeBeat(beat, includeMarks = false) {
      const index = beatIndex(Math.floor(beat));
      const getPart = key => {
        const partBeat = beatIndex(Math.floor(beat - state.delay[key]));
        const midi = parts[key][partBeat];
        const note = midi === null ? L(TEXT.rest) : noteNames[midi];
        return state.delay[key] ? Lab.fmt(TEXT.partBeat, { note, beat: beatLabels[partBeat] }) : note;
      };
      let text = Lab.fmt(TEXT.beatTemplate, {
        bar: Math.floor(index / beatsPerBar) + 1, beat: beatLabels[index],
        a: getPart('a'), b: getPart('b')
      });
      if (!includeMarks) return text;
      keys.forEach(key => {
        const part = L(key === 'a' ? TEXT.partA : TEXT.partB);
        if (state.cue[key] === index) text += ` ${part} · ${L(TEXT.cueRead)}.`;
        if (state.recovery?.key === key && beatIndex(state.recovery.beat) === index) text += ` ${part} · ${L(TEXT.rejoinRead)}.`;
      });
      return text;
    }

    function draw(beat = currentPosition(), force = false) {
      const index = beatIndex(Math.floor(beat));
      const half = Math.floor(beat * 2);
      const visualBeat = reduced.matches ? half / 2 : beat;
      completeRecovery(beat);
      moveCursor(mainCursor, visualBeat, scoreWidth, scoreInset);
      for (const key of keys) {
        const phase = visualBeat - state.delay[key];
        if (state.delay[key]) moveCursor(lanes[key].cursor, phase, scoreWidth);
        moveCursor(lanes[key].monitorCursor, phase, monitorWidth);
      }
      if (force || half !== lastBeat) {
        lastBeat = half;
        position.value = index;
        position.setAttribute('aria-valuetext', describeBeat(beat, true));
        $('#position-value').textContent = Lab.fmt(TEXT.position, { bar: Math.floor(index / beatsPerBar) + 1, beat: beatLabels[index] });
        $('#beat-readout').textContent = describeBeat(beat);
        headings.forEach((cell, i) => cell.classList.toggle('current', i === index));
        for (const key of keys) {
          const active = beatIndex(Math.floor(beat - state.delay[key]));
          const lane = lanes[key];
          lane.cursor.hidden = state.delay[key] === 0;
          const muted = effectiveLevel(key) === 0;
          const emphasized = state.mix === 'focus' && state.selected === key;
          lane.staff.classList.toggle('is-muted', muted);
          lane.monitor.classList.toggle('is-muted', muted);
          lane.badge.textContent = muted ? L(TEXT.muted) : emphasized ? L(TEXT.emphasized) : '';
          lane.monitor.classList.toggle('is-delayed', state.delay[key] > 0);
          lane.cells.forEach((cell, i) => {
            const prep = state.cue[key] === i;
            const join = state.recovery?.key === key && beatIndex(state.recovery.beat) === i;
            cell.classList.toggle('is-now', index === i);
            cell.classList.toggle('is-playing', !muted && active === i);
            cell.classList.toggle('is-prep', prep);
            cell.classList.toggle('is-rejoin', join);
            lane.markers[i].classList.toggle('is-now', index === i);
            lane.markers[i].classList.toggle('is-prep', prep);
            lane.markers[i].classList.toggle('is-rejoin', join);
          });
        }
      }
    }

    function animate() {
      frameId = 0;
      if (!state.running || !state.visible || document.hidden) return;
      draw();
      frameId = requestAnimationFrame(animate);
    }

    function updateAnimation() {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      if (state.running && state.visible && !document.hidden) frameId = requestAnimationFrame(animate);
    }

    function effectiveLevel(key) {
      const selected = key === state.selected;
      if (state.mix === 'solo') return selected ? .95 : 0;
      if (state.mix === 'focus') return selected ? .95 : .26;
      return .74;
    }

    function playNote(key, midi, start, destination = buses[key], duration = secondsPerBeat * .78) {
      if (midi === null) return;
      const pitch = 440 * 2 ** ((midi - 69) / 12);
      const env = audio.createGain();
      const first = audio.createOscillator();
      const overtone = audio.createOscillator();
      const overtoneLevel = audio.createGain();
      const end = start + duration;
      first.type = key === 'a' ? 'sine' : 'triangle';
      first.frequency.value = pitch;
      overtone.frequency.value = pitch * (key === 'a' ? 3 : 2);
      overtoneLevel.gain.value = key === 'a' ? .16 : .09;
      first.connect(env);
      overtone.connect(overtoneLevel).connect(env);
      env.connect(destination);
      env.gain.setValueAtTime(.0001, start);
      env.gain.exponentialRampToValueAtTime(.17, start + .024);
      env.gain.exponentialRampToValueAtTime(.06, start + Math.min(.135, duration * .55));
      env.gain.exponentialRampToValueAtTime(.0001, end);
      const voice = { first, overtone, env, overtoneLevel, start };
      voices.add(voice);
      first.onended = () => {
        first.disconnect();
        overtone.disconnect();
        overtoneLevel.disconnect();
        env.disconnect();
        voices.delete(voice);
      };
      for (const oscillator of [first, overtone]) {
        oscillator.start(start);
        oscillator.stop(end + .01);
      }
    }

    function cancelVoices(futureOnly = false) {
      if (!audio) return;
      const now = audio.currentTime;
      for (const voice of voices) {
        if (futureOnly && voice.start <= now) continue;
        const gain = voice.env.gain;
        gain.cancelScheduledValues(now);
        gain.setTargetAtTime(.0001, now, .003);
        voice.first.stop(now + .018);
        voice.overtone.stop(now + .018);
      }
    }

    function schedule() {
      if (!state.usingAudio || !state.running) return;
      const now = audio.currentTime;
      completeRecovery(currentPosition());
      // Skip elapsed ticks after a background-tab delay.
      state.nextTick = Math.max(state.nextTick, Math.ceil((now - state.timeOrigin - .025) / secondsPerBeat * 2));
      for (;;) {
        const beat = state.nextTick / 2;
        const when = state.timeOrigin + beat * secondsPerBeat;
        if (when > now + .09) break;
        for (const key of keys) {
          const partBeat = beat - offsetAt(key, beat);
          if (Number.isInteger(partBeat)) playNote(key, parts[key][beatIndex(partBeat)], Math.max(now, when));
        }
        state.nextTick++;
      }
    }

    async function wakeAudio() {
      if (!audio) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        audio = new Audio();
        master = audio.createGain();
        master.gain.value = .55;
        master.connect(audio.destination);
        buses = Object.fromEntries(keys.map(key => {
          const gain = audio.createGain();
          gain.gain.value = effectiveLevel(key);
          gain.connect(master);
          return [key, gain];
        }));
      }
      if (audio.state !== 'running') await audio.resume();
      return audio.state === 'running';
    }

    function start(beat, lead = 0) {
      state.position = beat;
      state.timeOrigin = clock() + lead - beat * secondsPerBeat;
      state.nextTick = Math.ceil(beat * 2);
      state.running = true;
      clearInterval(timer);
      if (state.usingAudio) {
        schedule();
        timer = setInterval(schedule, 24);
      }
      updateAnimation();
      renderControls();
      draw(beat, true);
    }

    function stop(beat = currentPosition()) {
      state.position = beat;
      state.running = false;
      clearInterval(timer);
      cancelVoices();
      updateAnimation();
      renderControls();
      draw(beat, true);
    }

    function renderControls() {
      sound.textContent = L(state.usingAudio ? TEXT.soundOff : TEXT.soundOn);
      sound.setAttribute('aria-pressed', String(state.usingAudio));
      motion.textContent = $('#desk-motion').textContent = L(state.running ? TEXT.pause : TEXT.play);
      const selectedDelay = state.delay[state.selected];
      delay.value = selectedDelay;
      const value = selectedDelay === 1 ? L(TEXT.oneBeat) : Lab.fmt(TEXT.delayTemplate, { value: selectedDelay });
      $('#delay-value').textContent = value;
      delay.setAttribute('aria-valuetext', value);
      cue.value = state.cue[state.selected];
      rejoin.setAttribute('aria-disabled', String(!selectedDelay || Boolean(state.recovery)));
      const message = L(TEXT[state.message]);
      if (status.textContent !== message) status.textContent = message;
      $('#sound-status').textContent = soundFailed ? L(TEXT.soundError) : '';
      $('#sound-status').hidden = !soundFailed;
    }

    function updateRehearsal(retime = false) {
      if (buses) {
        for (const key of keys) buses[key].gain.setTargetAtTime(effectiveLevel(key), audio.currentTime, .025);
      }
      // Retain any currently sounding note, but rebuild ticks that haven't sounded.
      if (retime && state.usingAudio && state.running) {
        const now = audio.currentTime;
        cancelVoices(true);
        state.nextTick = Math.max(Math.ceil(state.position * 2), Math.floor((now - state.timeOrigin) / secondsPerBeat * 2) + 1);
        schedule();
      }
      renderControls();
      draw(currentPosition(), true);
    }

    function seek(beat, preview) {
      stop(beat);
      if (!preview || !state.usingAudio) return;
      Lab.stopSpeech();
      const start = audio.currentTime + .015;
      for (const key of keys) {
        const offset = state.delay[key];
        const noteBeat = Math.ceil(beat - offset);
        const wait = (noteBeat + offset - beat) * secondsPerBeat;
        playNote(key, parts[key][beatIndex(noteBeat)], start + wait);
      }
    }

    let soundFailed = false;
    sound.addEventListener('click', async () => {
      const request = ++state.unlockId;
      if (state.usingAudio) {
        const beat = currentPosition();
        const wasRunning = state.running;
        stop(beat);
        state.usingAudio = false;
        if (wasRunning) start(beat);
        else renderControls();
        return;
      }
      let ready = false;
      try { ready = await wakeAudio(); } catch { /* Keep the visual score usable. */ }
      if (request !== state.unlockId || document.hidden) return;
      soundFailed = !ready;
      if (!ready) {
        renderControls();
        return;
      }
      Lab.stopSpeech();
      const beat = Math.floor(currentPosition());
      state.usingAudio = true;
      cancelVoices();
      start(beat, .08);
    });

    function toggleMotion() {
      if (state.running) stop();
      else {
        Lab.stopSpeech();
        cancelVoices();
        start(Math.floor(state.position), state.usingAudio ? .055 : 0);
      }
    }
    function step() {
      seek(Math.floor(currentPosition()) + 1, true);
      $('#step-announcement').textContent = position.getAttribute('aria-valuetext');
    }
    [motion, $('#desk-motion')].forEach(button => button.addEventListener('click', toggleMotion));
    [$('#next-beat'), $('#desk-step')].forEach(button => button.addEventListener('click', step));
    function seekIndex(index) {
      const oldBarPair = Math.floor(currentPosition() / size) * size;
      const beat = oldBarPair + index;
      if (state.recovery) state.recovery.beat = (Math.floor(beat / beatsPerBar) + 1) * beatsPerBar;
      seek(beat, true);
    }
    position.addEventListener('input', () => seekIndex(Number(position.value)));
    let drag = null;
    function scrub(event) {
      const staff = lanes.a.staff.getBoundingClientRect();
      const index = Math.max(0, Math.min(size - 1, Math.floor((event.clientX - staff.left) / staff.width * size)));
      if (!state.running && Number(position.value) === index) return;
      seekIndex(index);
    }
    score.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, active: event.pointerType !== 'touch' };
      score.setPointerCapture(event.pointerId);
      if (drag.active) scrub(event);
    });
    score.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      if (Math.abs(event.clientX - drag.x) > 8) drag.active = true;
      if (drag.active) scrub(event);
    });
    score.addEventListener('pointerup', event => {
      if (drag?.id === event.pointerId) scrub(event);
      drag = null;
    });
    score.addEventListener('lostpointercapture', () => { drag = null; });
    $('#read-beat').addEventListener('click', () => {
      stop();
      const feedback = $('#speech-status');
      const hasVoiceAPI = Boolean(window.speechSynthesis);
      feedback.hidden = hasVoiceAPI;
      feedback.textContent = hasVoiceAPI ? '' : L(TEXT.speechError);
      if (hasVoiceAPI) Lab.speak(position.getAttribute('aria-valuetext'));
    });

    partSelect.addEventListener('change', () => {
      state.selected = partSelect.value;
      updateRehearsal();
    });
    mixSelect.addEventListener('change', () => {
      state.mix = mixSelect.value;
      updateRehearsal();
    });
    delay.addEventListener('input', () => {
      if (state.recovery?.key === state.selected) state.recovery = null;
      state.delay[state.selected] = Number(delay.value);
      state.message = state.recovery ? 'pending' : keys.some(key => state.delay[key]) ? 'offset' : 'aligned';
      updateRehearsal(true);
    });
    cue.addEventListener('change', () => {
      state.cue[state.selected] = Number(cue.value);
      state.message = state.recovery ? 'pending' : state.cue[state.selected] >= 0 ? 'cueSet' : 'cueCleared';
      updateRehearsal();
    });
    rejoin.addEventListener('click', () => {
      if (rejoin.getAttribute('aria-disabled') === 'true') return;
      const nextBar = (Math.floor(currentPosition() / beatsPerBar) + 1) * beatsPerBar;
      state.recovery = { key: state.selected, beat: nextBar };
      state.message = 'pending';
      updateRehearsal(true);
    });

    const visibleSurfaces = new Set();
    const visibleObserver = new IntersectionObserver(entries => {
      const wasVisible = state.visible;
      entries.forEach(entry => entry.isIntersecting ? visibleSurfaces.add(entry.target) : visibleSurfaces.delete(entry.target));
      const visible = visibleSurfaces.size > 0;
      if (wasVisible && !visible && !state.usingAudio && state.running) {
        state.position = currentPosition();
      }
      state.visible = visible;
      if (!wasVisible && state.visible && state.running && !state.usingAudio) {
        state.timeOrigin = clock() - state.position * secondsPerBeat;
      }
      updateAnimation();
      if (state.visible) draw(currentPosition(), true);
    });
    visibleObserver.observe(score);
    visibleObserver.observe($('.desk-monitor'));
    const dimensions = new ResizeObserver(() => {
      scoreWidth = lanes.a.staff.clientWidth;
      const frame = score.getBoundingClientRect();
      scoreInset = lanes.a.staff.getBoundingClientRect().left - frame.left - score.clientLeft;
      mainCursor.style.top = `${$('#lane-a').getBoundingClientRect().top - frame.top - score.clientTop}px`;
      monitorWidth = lanes.a.monitor.clientWidth;
      draw(currentPosition(), true);
    });
    dimensions.observe(score);
    dimensions.observe($('.desk-monitor'));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.running) stop();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches && state.running && !state.usingAudio) stop();
      else draw(currentPosition(), true);
    });

    const exampleSlider = $('#example-beat');
    const countRows = $('#count-parts');
    countRows.innerHTML = keys.map(key => '<tr><th scope="row">' + key.toUpperCase() + '</th>' +
      parts[key].slice(0, beatsPerBar).map(note => '<td>' +
        (note === null ? restSvg : '<span class="count-note">♪</span>') + '<span class="count-word"></span></td>').join('') + '</tr>').join('');
    const exampleCells = $$('.count-grid tr');
    const bachButtons = $$('[data-bach]');
    const exampleFeedback = $('#example-status');
    const bachFeedback = $('#bach-status');
    let exampleBeat = Number(exampleSlider.value);
    let bachFocus = 'upper';

    const cueLabels = beatLabels.map((beat, index) => o(
      TEXT.position.en.replace('{bar}', Math.floor(index / beatsPerBar) + 1).replace('{beat}', beat),
      TEXT.position.zh.replace('{bar}', Math.floor(index / beatsPerBar) + 1).replace('{beat}', beat)
    ));
    cueLabels.forEach((label, index) => {
      const option = new Option(label.en, index);
      option.dataset.zh = label.zh;
      cue.add(option);
    });
    Lab.translate($('.score-desk'));

    function updateExample() {
      exampleCells.forEach(row => Array.from(row.cells).forEach((cell, i) => {
        cell.classList.toggle('current', i === exampleBeat + 1);
      }));
      const value = Lab.fmt(TEXT.exampleValue, { beat: exampleBeat + 1 });
      $('#example-value').textContent = value;
      exampleSlider.setAttribute('aria-valuetext', `${value}. ${L(examples[exampleBeat][1])}`);
      $('#example-title').textContent = L(examples[exampleBeat][0]);
      $('#example-text').textContent = L(examples[exampleBeat][1]);
    }

    function updateBach() {
      $('#bach-paper').dataset.highlight = bachFocus;
      bachButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.bach === bachFocus)));
      $('#bach-description').textContent = L(bachText[bachFocus]);
    }

    exampleSlider.addEventListener('input', () => {
      exampleBeat = Number(exampleSlider.value);
      updateExample();
    });
    let previewRequest = 0;
    async function preview(feedback, play) {
      const request = ++previewRequest;
      const soundRequest = state.unlockId;
      let ready = false;
      try { ready = await wakeAudio(); } catch { /* Report below. */ }
      if (request !== previewRequest || soundRequest !== state.unlockId || document.hidden) return;
      feedback.hidden = ready;
      feedback.textContent = ready ? '' : L(TEXT.soundError);
      if (!ready) return;
      stop();
      Lab.stopSpeech();
      play(audio.currentTime + .025);
    }
    $('#preview-example').addEventListener('click', () => {
      const beat = exampleBeat;
      preview(exampleFeedback, start => keys.forEach(key => playNote(key, parts[key][beat], start, master)));
    });
    $('#preview-bach').addEventListener('click', () => {
      const lower = bachFocus === 'lower';
      const slice = secondsPerBeat / 4;
      preview(bachFeedback, start => [60, 62, 64, 65].forEach((midi, i) => {
        playNote(lower ? 'b' : 'a', midi - (lower ? 12 : 0), start + i * slice, master, slice * .9);
      }));
    });
    bachButtons.forEach(button => button.addEventListener('click', () => {
      bachFocus = button.dataset.bach;
      updateBach();
    }));

    const readRows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
    const textOnly = html => {
      const template = document.createElement('template');
      template.innerHTML = html;
      return template.content.textContent;
    };
    const staticText = $$('main [data-zh], main [data-zh-html]').map(el => el.hasAttribute('data-zh')
      ? o(el.dataset.en ?? el.textContent, el.dataset.zh)
      : o(textOnly(el.dataset.enHtml ?? el.innerHTML), textOnly(el.dataset.zhHtml)));
    staticText.push(...$$('main [data-nav]').map(el => o(el.dataset.nav, el.dataset.navZh)));
    const { right, wrong, nextQ, again } = Lab.UI;
    Lab.readAll(() => readRows([
      ...staticText, ...cueLabels,
      ...Object.entries(TEXT).filter(([key, text]) => key !== 'oneBeat' && !text.en.includes('{')).map(([, text]) => text),
      ...examples.flat(), ...Object.values(bachText), right, nextQ, again,
      ...quiz.map(({ options, answer }) => o(wrong.en + options[answer].en, wrong.zh + options[answer].zh))
    ]));
    Lab.registerPool(readRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
    const quizPanel = $('#quiz');
    Lab.quiz(quizPanel, quiz, { count: quiz.length });
    const quizPrompt = $('.qtext', quizPanel);
    quizPrompt.tabIndex = -1;
    $('.feedback', quizPanel).setAttribute('role', 'status');
    quizPanel.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizPanel).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) quizPrompt.focus();
    });

    const imageLabels = $$('[data-cue-alt-zh]').map(img => [img, o(img.alt, img.dataset.cueAltZh)]);
    Lab.onLang(() => {
      renderControls();
      draw(currentPosition(), true);
      updateExample();
      updateBach();
      imageLabels.forEach(([img, label]) => { img.alt = L(label); });
      $$('.count-word', countRows).forEach(word => {
        word.textContent = L(word.previousElementSibling.classList.contains('rest-glyph') ? TEXT.restCell : TEXT.noteCell);
        word.previousElementSibling.setAttribute('aria-hidden', 'true');
      });
      [exampleFeedback, bachFeedback].forEach(feedback => {
        if (!feedback.hidden) feedback.textContent = L(TEXT.soundError);
      });
      const speechFeedback = $('#speech-status');
      if (!speechFeedback.hidden) speechFeedback.textContent = L(TEXT.speechError);
      $('#step-announcement').textContent = '';
      const voice = $('.lab-voice');
      if (voice) voice.setAttribute('aria-label', Lab.lang === 'zh' ? '朗读声音' : 'Read-aloud voice');
      const theme = $('.lab-theme');
      if (theme) {
        theme.title = L(Lab.UI.theme);
        theme.setAttribute('aria-label', theme.title);
      }
      const home = $('.lab-nav .home');
      if (home) home.setAttribute('aria-label', L(Lab.UI.home));
      const subject = $('.lab-nav .crumb a');
      if (subject && Lab.subject) subject.setAttribute('aria-label', L(Lab.subject));
      $$('#count-parts th').forEach((label, i) => label.setAttribute('aria-label', L(i === 0 ? TEXT.partA : TEXT.partB)));
    });
  });
})();
