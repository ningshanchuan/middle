(() => {
  'use strict';
  const B = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const draw = (id, pair) => { $(id).textContent = Lab.L(pair); };
  const verseStyle = {style: 'verse', work: '竹里馆'};
  const lines = [
    {
      text: '独坐幽篁里，', pinyin: ['dú', 'zuò', 'yōu', 'huáng', 'lǐ'],
      label: B('Sitting alone', '独坐竹林'),
      scene: B('One person sits in a secluded bamboo grove.', '一人独坐在幽深的竹林里。'),
      modern: '我独自坐在幽深的竹林里。',
      english: 'I sit alone in a secluded bamboo grove.',
      glosses: [['独坐', B('To sit alone. The poem starts with one person.', '独自坐着。开篇只写一个人。')],
        ['幽篁', B('A deep, secluded bamboo grove. 篁 means a stand of bamboo.', '幽深的竹林。篁，竹林。')]],
      pauses: [
        B('This separates “alone” from “sit.” Read them together to hear a single action.', '停在“独”后，分开了“独”和“坐”。连起来读，就是独自坐着。'),
        B('“Sit alone” names the action. The last three characters tell where.', '“独坐”写动作，“幽篁里”交代地点。'),
        B('This separates 幽 from 篁. Together they describe the secluded grove.', '这一停拆开了“幽篁”。“幽”修饰“篁”，合起来指幽深的竹林。'),
        B('This leaves “in” by itself. 幽篁里 works together as a place phrase.', '“里”单独留下了。“幽篁里”三个字合起来表示地点。')
      ]
    },
    {
      text: '弹琴复长啸。', pinyin: ['tán', 'qín', 'fù', 'cháng', 'xiào'],
      label: B('Qin and call', '弹琴长啸'),
      scene: B('The seated person makes both sounds.', '琴声和长啸都出自独坐的人。'),
      modern: '我弹着琴，又发出悠长清越的啸声。',
      english: 'I play the qin and let out a long, clear call.',
      glosses: [['弹琴', B('To play a qin, a seven-string instrument plucked by hand.', '弹奏古琴。古琴有七根弦，用手指弹拨。')],
        ['复', B('Here, 复 means “also” or “then.” It leads into the long call.', '复，这里是“又”的意思，接着写长啸。')],
        ['长啸', B('A long, clear sound made with pursed lips. “Long call” is an approximation.', '撮口发出悠长清越的声音。')]],
      pauses: [
        B('This separates “play” from “qin.” The two words name one action.', '停在“弹”后，分开了动作和它的对象“琴”。'),
        B('The pause follows the first action. 复 introduces the second sound.', '先读完第一个动作“弹琴”。停一下，再读“复长啸”。'),
        B('This leaves 复 in the first group. In the sentence, it introduces the long call.', '“复”留在前一组了。按句意，“又”领起后面的“长啸”。'),
        B('This separates “long” from “call.” Read them together to hear what kind of call it is.', '这一停拆开了“长啸”。“长”写啸声悠长。')
      ]
    },
    {
      text: '深林人不知，', pinyin: ['shēn', 'lín', 'rén', 'bù', 'zhī'],
      label: B('No one knows', '人不知'),
      scene: B('No one else knows the speaker is in the grove.', '旁人不知道诗人在竹林里。'),
      modern: '竹林深处，没有人知道我在这里。',
      english: 'Deep in the grove, no one knows I am here.',
      glosses: [['深林', B('The secluded bamboo grove from line one.', '指第一句写的幽深竹林。')],
        ['人不知', B('Other people are unaware that the speaker is there. The poem leaves their distance unspecified.', '旁人不知道诗人在这里。诗中没有交代旁人离他多远。')]],
      pauses: [
        B('This separates “deep” from “grove.” Read 深林 together as the setting.', '这一停拆开了“深林”。连起来读，先交代地点。'),
        B('深林 tells where. 人不知 says that other people are unaware of the speaker.', '“深林”交代地点。“人不知”说旁人不知道诗人在这里。'),
        B('“People” now comes before the pause. Try 2 + 3 to keep 人不知 in one group.', '“人”落在停顿前。用二三停顿，可把“人不知”放在同一组。'),
        B('The pause separates “do not” from “know.” 不 belongs with 知.', '这一停拆开了“不知”。“不”和“知”要连起来理解。')
      ]
    },
    {
      text: '明月来相照。', pinyin: ['míng', 'yuè', 'lái', 'xiāng', 'zhào'],
      label: B('Moonlight', '明月相照'),
      scene: B('The bright moon shines on the person.', '明月照着独坐的人。'),
      modern: '明月来照着我。',
      english: 'The bright moon comes to shine on me.',
      glosses: [['明月', B('The bright moon is the subject. It does the shining.', '明月是主语。照着诗人的是明月。')],
        ['来相照', B('“Comes to shine on me.” The light falls on the speaker.', '来照着我。这里的“相”指动作朝向诗人。')]],
      pauses: [
        B('This separates “bright” from “moon.” 明 describes the moon.', '这一停拆开了“明月”。“明”写月亮明亮。'),
        B('The pause follows the subject, “bright moon.” The rest tells what it does.', '先读主语“明月”。停一下，再读它的动作“来相照”。'),
        B('This adds a pause after “comes.” The rest tells what the moon comes to do.', '停在“来”后。后面的“相照”说明明月来做什么。'),
        B('The pause separates 相 from 照. Together they tell whom the light reaches.', '这一停拆开了“相照”。连起来读，意思是月光照着诗人。')
      ]
    }
  ];
  const cues = [
    {id: 'qin', end: 2, ms: 410, text: B('The speaker plucks the qin strings.', '诗人拨动琴弦。')},
    {id: 'call', end: 5, ms: 610, text: B('The speaker makes a long call.', '诗人发出悠长的啸声。')}
  ];
  const endingNotes = [
    B('Select a line to read its note.', '点一句，查看这一句的旁注。'),
    B('In 人不知, 人 means other people. They are unaware that the speaker is there.', '“人不知”的“人”指旁人。旁人不知道诗人在竹林里。'),
    B('In 明月来相照, the moon shines on the speaker. 来 can make the moon seem to approach.', '“明月来相照”写月光照着诗人。“来”让明月像是主动靠近。'),
    B('Other people are unaware of him. The moon comes to shine on him. It can feel like company.', '旁人不知道诗人在这里，明月却来照着他。这样写，明月像是陪在他身边。')
  ];
  const versionNotes = [
    B('“Comes” keeps the action in 来. The moon seems to approach the speaker.', '“Comes”译出了“来”。明月像是朝诗人靠近。'),
    B('“Shines on me” keeps the light and the person it reaches. This version leaves out the motion of 来.', '“Shines on me”写出月光照着谁。这一版略去了“来”的动作。')
  ];
  const words = {
    stop: B('A brief pause in the line.', '句中稍停。'),
    held: B('Scene held. Replay to start again.', '画面已暂停。点重播可从头播放。'),
    ready: B('Reading reset to the 2 + 3 phrasing.', '已恢复二三停顿。'),
    visual: B('Audio is unavailable. Follow the highlighted groups.', '暂时无法播放声音。可以跟着亮起的字组读。'),
    saved: B('Saved on this device.', '已保存在这台设备上。'),
    session: B('Saved for this visit.', '已保存，本次打开页面时可用。'),
    loaded: B('Saved phrasing loaded into the editor.', '已将保存的读法放回编辑区。'),
    writeNote: B('Write a reason for the pause before saving.', '写下停顿的理由，再保存。'),
    qinAlt: B('A dark lacquered guqin with seven strings along its length', '深色漆面的古琴，七根弦沿琴身排列')
  };
  const initial = 3;
  const state = {selected: initial, breaks: [2, 2, 2, 2], compare: false, voice: false, qin: false, call: false};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const noteKey = 'lab:bamboo-grove:reading-note:v1';
  let run = null;
  let previewClaimed = false;
  let frame = {index: initial};
  let playbackMessage = null;
  let audioContext;
  let activeTone = null;
  let evidence = 3;
  let version = 0;
  let savedNote = getSavedNote();
  let saveMessage = null;

  function getSavedNote() {
    try {
      const note = JSON.parse(localStorage.getItem(noteKey));
      if (note && lines[note.line] && Number.isInteger(note.line) &&
          [1, 2, 3, 4].includes(note.cut) && typeof note.reason === 'string') return note;
    } catch {}
    return null;
  }

  const splitText = (line, gap) => `${line.text.slice(0, gap)} / ${line.text.slice(gap)}`;
  const splitAt = i => state.compare ? 2 : state.breaks[i];
  const put = (tag, content, className) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    el.textContent = content;
    return el;
  };
  const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));
  const gapLabel = index => Lab.lang === 'zh'
    ? `在第${'一二三四'[index - 1]}个字后停顿` : `Pause after character ${index}`;

  const lineButtons = lines.map((line, index) => {
    const button = put('button', '');
    button.type = 'button';
    const verse = put('span', '', 'verse ink-type');
    verse.dataset.nopy = '';
    verse.lang = 'zh';
    verse.dataset.readStyle = 'verse';
    verse.dataset.work = '竹里馆';
    const label = put('span', '', 'line-label');
    button.append(verse, label);
    button.addEventListener('click', () => selectLine(index));
    $('stanza').append(button);
    return {button, verse, label};
  });
  const editorChars = [];
  const gaps = [];
  Array.from({length: 5}, (_, index) => {
    const cell = put('span', '', 'ink-type');
    cell.lang = 'zh';
    editorChars.push(cell);
    $('pause-row').append(cell);
    if (index === 4) return;
    const button = put('button', '');
    button.type = 'button';
    button.addEventListener('click', () => {
      state.breaks[state.selected] = index + 1;
      state.compare = false;
      restoreSelection();
    });
    gaps.push(button);
    $('pause-row').append(button);
  });

  function pinyinOn() {
    if (Lab.lang !== 'zh') return false;
    const toggle = document.querySelector('.lab-py');
    if (toggle) return toggle.getAttribute('aria-pressed') !== 'false';
    try { return localStorage.getItem('labPinyin') !== '0'; } catch { return true; }
  }

  function renderStanza() {
    const py = pinyinOn();
    lines.forEach((line, i) => {
      const {button, verse, label} = lineButtons[i];
      label.textContent = Lab.L(line.label);
      verse.replaceChildren(...[...line.text].map((ch, pos) => {
        const node = put(py && pos < 5 ? 'ruby' : 'span', ch);
        if (node.tagName === 'RUBY') {
          const pinyin = put('rt', line.pinyin[pos]);
          pinyin.setAttribute('aria-hidden', 'true');
          node.append(pinyin);
        }
        return node;
      }));
      button.setAttribute('aria-label', Lab.lang === 'zh'
        ? `选择诗句 ${line.text}` : `Select line ${i + 1}, ${line.label.en.toLowerCase()}`);
    });
  }

  function renderEditor() {
    const line = lines[state.selected], gap = splitAt(state.selected);
    lineButtons.forEach(({button}, i) => pressed(button, i === state.selected));
    editorChars.forEach((cell, i) => { cell.textContent = i === 4 ? line.text.slice(4) : line.text[i]; });
    gaps.forEach((button, i) => {
      const on = gap === i + 1;
      button.dataset.mark = String(on);
      button.setAttribute('aria-label', gapLabel(i + 1));
      pressed(button, on);
    });
    $('phrase-first').textContent = line.text.slice(0, gap);
    $('phrase-second').textContent = line.text.slice(gap);
    $('notebook-line').textContent = splitText(line, gap);
    draw('pause-note', line.pauses[gap - 1]);
    pressed($('model'), state.compare);
    $('modern').textContent = line.modern;
    $('english').textContent = line.english;
    $('glosses').replaceChildren(...line.glosses.flatMap(([term, meaning]) => {
      const dt = put('dt', term);
      dt.lang = 'zh';
      return [dt, put('dd', Lab.L(meaning))];
    }));
    ['voice', 'qin', 'call'].forEach(name => pressed($(name), state[name]));
  }

  function showScene(index, {start = -1, end = -1, rest = false, cue = null} = {}) {
    frame = {index, start, end, rest, cue};
    if (state.selected !== index) {
      state.selected = index;
      renderEditor();
    }
    const scene = $('scene');
    scene.dataset.line = index;
    scene.dataset.cue = cue?.id || '';
    $('scene-line').textContent = lines[index].text;
    draw('scene-detail', cue?.text || (rest ? words.stop : lines[index].scene));
    $('phrase-score').dataset.step = rest ? 'rest' : start < 0 ? 'still' : start === 0 ? 'first' : 'second';
    lineButtons.forEach(({button, verse}, i) => {
      button.classList.toggle('is-playing', i === index && start >= 0);
      [...verse.children].forEach((cell, j) => {
        cell.classList.toggle('active-char', i === index && j >= start && j < end);
      });
    });
    editorChars.forEach((cell, i) => {
      cell.classList.toggle('active-char', index === state.selected && i >= start && i < end);
    });
    gaps.forEach((button, i) => {
      button.classList.toggle('is-resting', rest && index === state.selected && splitAt(index) === i + 1);
    });
  }

  function stopRun() {
    if (run) {
      const previous = run;
      run = null;
      previous.abort();
      if (previous.voiced) Lab.stopSpeech();
    }
    if (activeTone) activeTone.disconnect();
    activeTone = null;
    $('stop-play').disabled = true;
    $('stop-line').disabled = true;
    $('pause-note').setAttribute('aria-live', 'polite');
  }

  function setPlaybackMessage(message) {
    playbackMessage = message;
    const text = message ? Lab.L(message) : '';
    $('playback-status').textContent = text;
    $('scene-status').textContent = text;
    $('scene-status').hidden = !message;
  }

  function restoreSelection() {
    previewClaimed = true;
    stopRun();
    $('audio-message').hidden = true;
    setPlaybackMessage(null);
    renderEditor();
    showScene(state.selected);
  }

  function selectLine(index) {
    state.selected = index;
    restoreSelection();
  }

  function holdScene(event) {
    if (!run) return;
    stopRun();
    setPlaybackMessage(words.held);
    if (event?.currentTarget) {
      const replay = event.currentTarget.id === 'stop-line' ? 'play-line' : 'play-poem';
      $(replay).focus({preventScroll: true});
    }
  }

  function waitFor(signal, ms, begin) {
    return new Promise(resolve => {
      if (signal.aborted) return resolve(false);
      const finish = ok => {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        resolve(ok);
      };
      const abort = () => finish(false);
      let timer;
      const timeout = () => {
        if (begin && Lab.speechPaused?.()) timer = setTimeout(timeout, 250);
        else finish(!begin);
      };
      timer = setTimeout(timeout, ms);
      signal.addEventListener('abort', abort, {once: true});
      if (begin) begin(finish);
    });
  }

  function openAudio() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try {
      audioContext ||= new Context();
      audioContext.resume().catch(() => {});
    } catch {}
  }

  function synthesize(cue) {
    if (audioContext?.state !== 'running') return false;
    const out = audioContext.createGain();
    const start = audioContext.currentTime;
    const qin = cue.id === 'qin', length = qin ? .38 : .57;
    out.gain.setValueAtTime(.0001, start);
    out.gain.exponentialRampToValueAtTime(qin ? .12 : .075, start + (qin ? .012 : .14));
    out.gain.exponentialRampToValueAtTime(.0001, start + length);
    out.connect(audioContext.destination);
    activeTone = out;
    const oscillator = audioContext.createOscillator();
    oscillator.type = qin ? 'triangle' : 'sine';
    oscillator.frequency.setValueAtTime(qin ? 196 : 530, start);
    oscillator.frequency.exponentialRampToValueAtTime(qin ? 190 : 635, start + length * .56);
    if (!qin) oscillator.frequency.exponentialRampToValueAtTime(495, start + length);
    oscillator.connect(out);
    oscillator.start(start);
    oscillator.stop(start + length);
    oscillator.onended = () => {
      if (activeTone === out) activeTone = null;
      out.disconnect();
    };
    return true;
  }

  function audioUnavailable() {
    draw('audio-message', words.visual);
    $('audio-message').hidden = false;
  }

  async function play(indices, auto = false) {
    previewClaimed = true;
    stopRun();
    $('audio-message').hidden = true;
    setPlaybackMessage(null);
    const controller = new AbortController(), {signal} = controller;
    controller.auto = auto;
    controller.voiced = !auto && state.voice;
    run = controller;
    const sounds = {qin: !auto && state.qin, call: !auto && state.call};
    if (sounds.qin || sounds.call) openAudio();
    $('stop-play').disabled = false;
    $('stop-line').disabled = false;
    $('pause-note').setAttribute('aria-live', 'off');
    if (auto) {
      $('scene').classList.add('art-intro');
      if (!await waitFor(signal, 1750)) return;
    } else {
      Lab.unhalt?.();
    }
    for (const index of indices) {
      const line = lines[index], gap = splitAt(index);
      for (const [start, end] of [[0, gap], [gap, 5]]) {
        showScene(index, {start, end});
        let voiced = false;
        if (controller.voiced) {
          const fragment = line.text.slice(start, end === 5 ? undefined : end);
          voiced = await waitFor(signal, 6500, done => {
            const playback = Lab.speak(fragment, {lang: 'zh', inner: true, onend: done});
            if (playback === null) done(false);
          });
          if (signal.aborted) return;
          if (Lab.speechHalted?.()) return holdScene();
          if (!voiced) {
            Lab.stopSpeech();
            controller.voiced = false;
            audioUnavailable();
          }
        }
        if (!voiced && !await waitFor(signal, 270 + (end - start) * 145)) return;
        if (index === 1) {
          for (const cue of cues) {
            if (cue.end <= start || cue.end > end) continue;
            showScene(index, {start, end, cue});
            if (sounds[cue.id] && !synthesize(cue)) audioUnavailable();
            if (!await waitFor(signal, cue.ms)) return;
          }
        }
        if (start === 0) {
          showScene(index, {rest: true});
          if (!await waitFor(signal, 500)) return;
        }
      }
      showScene(index);
      if (!await waitFor(signal, index === 3 ? 950 : 210)) return;
    }
    stopRun();
    showScene(indices.at(-1));
  }

  function renderEnding() {
    pressed($('people-clue'), Boolean(evidence & 1));
    pressed($('moon-clue'), Boolean(evidence & 2));
    $('ending-art').dataset.moon = String(Boolean(evidence & 2));
    $('ending-note').replaceChildren(put('p', Lab.L(endingNotes[evidence])));
    pressed($('version-comes'), version === 0);
    pressed($('version-shines'), version === 1);
    draw('version-note', versionNotes[version]);
  }

  function renderSaved() {
    $('saved-note').hidden = !savedNote;
    $('load-note').hidden = !savedNote;
    if (savedNote) {
      $('saved-line').textContent = splitText(lines[savedNote.line], savedNote.cut);
      $('saved-reason').textContent = savedNote.reason;
    }
    $('save-status').hidden = !saveMessage;
    if (saveMessage) draw('save-status', saveMessage);
  }

  $('note-form').addEventListener('submit', event => {
    event.preventDefault();
    const field = $('reader-note'), reason = field.value.trim();
    if (!reason) {
      saveMessage = words.writeNote;
      renderSaved();
      field.focus();
      return;
    }
    savedNote = {line: state.selected, cut: splitAt(state.selected), reason};
    try {
      localStorage.setItem(noteKey, JSON.stringify(savedNote));
      saveMessage = words.saved;
    } catch {
      saveMessage = words.session;
    }
    renderSaved();
  });
  $('load-note').addEventListener('click', () => {
    if (!savedNote) return;
    state.compare = false;
    state.breaks[savedNote.line] = savedNote.cut;
    $('reader-note').value = savedNote.reason;
    selectLine(savedNote.line);
    saveMessage = words.loaded;
    renderSaved();
  });
  $('people-clue').addEventListener('click', () => { evidence ^= 1; renderEnding(); });
  $('moon-clue').addEventListener('click', () => { evidence ^= 2; renderEnding(); });
  $('version-comes').addEventListener('click', () => { version = 0; renderEnding(); });
  $('version-shines').addEventListener('click', () => { version = 1; renderEnding(); });
  $('play-poem').addEventListener('click', () => play([0, 1, 2, 3]));
  $('play-line').addEventListener('click', () => play([state.selected]));
  $('stop-play').addEventListener('click', holdScene);
  $('stop-line').addEventListener('click', holdScene);
  $('model').addEventListener('click', () => {
    state.compare = !state.compare;
    restoreSelection();
  });
  $('reset').addEventListener('click', () => {
    Object.assign(state, {breaks: [2, 2, 2, 2], compare: false, voice: false, qin: false, call: false});
    selectLine(initial);
    setPlaybackMessage(words.ready);
  });
  ['voice', 'qin', 'call'].forEach(id => $(id).addEventListener('click', () => {
    state[id] = !state[id];
    if (state[id] && id !== 'voice') openAudio();
    restoreSelection();
  }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') holdScene();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) holdScene();
  });
  document.addEventListener('click', event => {
    if (event.target.closest('.lab-py')) {
      renderStanza();
      showScene(frame.index, frame);
    }
  });
  motion.addEventListener('change', () => {
    if (motion.matches) holdScene();
  });
  const photo = $('qin-photo');
  const zoom = $('zoom-qin');
  zoom.addEventListener('click', () => {
    const enlarged = zoom.getAttribute('aria-pressed') !== 'true';
    pressed(zoom, enlarged);
    $('photo-view').dataset.zoom = String(enlarged);
  });
  const showPhotoFallback = () => {
    photo.hidden = true;
    zoom.hidden = true;
    $('photo-fallback').hidden = false;
  };
  photo.addEventListener('error', showPhotoFallback);
  if (photo.complete && !photo.naturalWidth) showPhotoFallback();

  const Q = (q, options, answer, explain) => ({q, options, answer, explain});
  const questions = [
    Q(B('Where does the speaker sit?', '诗人坐在哪里？'),
      [B('Beside a river', '河边'), B('In a secluded bamboo grove', '幽深的竹林里'), B('At a city gate', '城门口')],
      1, B('幽篁 means a secluded bamboo grove. 里 places the speaker within it.', '“幽篁”是幽深的竹林。“里”说明诗人就在林中。')),
    Q(B('Who plays the qin and makes the long call?', '弹琴和长啸的都是谁？'),
      [B('The seated speaker', '独坐的诗人'), B('Two visitors', '两位来客'), B('The moon', '明月')],
      0, B('Line two has the same speaker as line one. He plays the qin and makes the call.', '第二句承接第一句。弹琴和长啸的都是独坐的诗人。')),
    Q(B('What does 复 do in 弹琴复长啸?', '“弹琴复长啸”的“复”有什么作用？'),
      [B('It tells where the speaker sits.', '交代诗人坐在哪里。'), B('It describes the moon.', '形容月亮。'), B('It adds a second action.', '接着写第二个动作。')],
      2, B('复 means “also” or “then” here. It introduces the long call after the qin.', '“复”在这里是“又”的意思。写过弹琴，接着写长啸。')),
    Q(B('Which pause puts each action in its own group?', '哪种停顿把第二句的两个动作各放进一组？'),
      [B('弹 / 琴复长啸', '弹 / 琴复长啸'), B('弹琴 / 复长啸', '弹琴 / 复长啸'), B('弹琴复长 / 啸', '弹琴复长 / 啸')],
      1, B('弹琴 is the first action. 复长啸 adds the second.', '“弹琴”是第一个动作，“复长啸”接着写第二个动作。')),
    Q(B('What does 人不知 tell us?', '“人不知”告诉我们什么？'),
      [B('Nobody could hear any sound in the whole forest.', '整座林子一点声音都听不见。'), B('The person has forgotten the tune.', '诗人忘记了曲调。'), B('Other people are unaware the speaker is there.', '旁人不知道诗人在这里。')],
      2, B('The words 人不知 tell us that others are unaware of the speaker. Line two names two sounds.', '“人不知”写旁人不知道诗人在这里。上一句已写到琴声和啸声。')),
    Q(B('What does 明月 do in the last line?', '末句的“明月”做了什么？'),
      [B('It shines on the speaker.', '照着诗人。'), B('It listens to two visitors.', '听两位来客说话。'), B('It hides behind clouds.', '藏在云后。')],
      0, B('The moon is the subject of 来相照. The light falls on the speaker.', '“明月”是“来相照”的主语。月光照着诗人。')),
    Q(B('Which English line keeps the action of 来?', '哪句英语译出了“来”的动作？'),
      [B('The bright moon shines on me.', 'The bright moon shines on me.（明月照着我。）'),
        B('The bright moon comes to shine on me.', 'The bright moon comes to shine on me.（明月来照着我。）'),
        B('The bright moon hangs above me.', 'The bright moon hangs above me.（明月挂在我头顶。）')],
      1, B('“Comes” makes the moon seem to approach the person, as 来 can in Chinese.', '“Comes”像原文的“来”一样，让人觉得明月靠近了诗人。')),
    Q(B('Which detail supports reading the moon as company?', '哪一处支持“明月像是来陪伴诗人”的理解？'),
      [B('The poem names a particular moon phase.', '诗里交代了月亮的形状。'), B('Two companions answer the call.', '有两个同伴应和啸声。'), B('People are unaware of him, and the moon comes to shine on him.', '旁人不知诗人在这里，明月却来照着他。')],
      2, B('Reading 人不知 beside 来相照 gives the idea of company its evidence.', '把“人不知”和“来相照”连起来读，就能找到这种理解的依据。'))
  ];

  const bilingualClips = pairs => pairs.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  // The shared block reader handles the prose. Include short and initially hidden control labels too.
  const controlLabels = Array.from(
    document.querySelectorAll('.grove-lesson :is(button, summary, label, .clue-role, .version-grid span, #photo-fallback, .worked-example p, .source-panel p)[data-zh]'),
    node => B(node.textContent.trim(), node.dataset.zh)
  );
  const spokenFeedback = Object.fromEntries(['right', 'wrong', 'nextQ', 'again'].map(key => [
    key, B(Lab.UI[key].en.replace(/[✅❌▶↺]/gu, '').trim(), Lab.UI[key].zh.replace(/[✅❌▶↺]/gu, '').trim())
  ]));
  Lab.readAll(() => [
    ['CC0 1.0', 'en'], ['CC0 1.0', 'zh'],
    ['The bright moon shines on me.', 'en'],
    ...bilingualClips([spokenFeedback.right, spokenFeedback.nextQ, spokenFeedback.again]),
    ...bilingualClips(questions.map(({options, answer}) =>
      B(spokenFeedback.wrong.en + ' ' + options[answer].en, spokenFeedback.wrong.zh + options[answer].zh))),
    ...bilingualClips([...controlLabels, ...Object.values(words), ...endingNotes, ...versionNotes, ...cues.map(cue => cue.text)]),
    ...lines.flatMap(line => [
      [line.text, 'zh', verseStyle], [line.modern, 'zh'], [line.english, 'en'],
      ...bilingualClips([line.label, line.scene, ...line.pauses, ...line.glosses.map(([, meaning]) => meaning)]),
      ...line.glosses.map(([term]) => [term, 'zh'])
    ])
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(bilingualClips(questions.flatMap(({q, options, explain}) => [q, ...options, explain])));
  }

  const quiz = $('quiz');
  Lab.quiz(quiz, questions, {count: questions.length});
  const questionText = quiz.querySelector('.qtext');
  function markQuizLive() {
    questionText.querySelectorAll('[data-noread]').forEach(node => {
      node.setAttribute('data-read-live', '');
      node.removeAttribute('data-noread');
    });
    questionText.toggleAttribute('data-read-live', !!questionText.querySelector('span[data-read-live]'));
  }
  markQuizLive();
  questionText.tabIndex = -1;
  const feedback = quiz.querySelector('.feedback');
  feedback.setAttribute('role', 'status');
  feedback.classList.add('pline');
  quiz.querySelector('.explain').setAttribute('aria-live', 'polite');
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) quiz.querySelector('.qnext').focus({preventScroll: event.detail !== 0});
    if (event.target.closest('.qnext')) { markQuizLive(); questionText.focus(); }
  });
  const renderLanguage = () => {
    if (run?.voiced) holdScene();
    markQuizLive();
    renderStanza();
    renderEditor();
    showScene(frame.index, frame);
    renderEnding();
    renderSaved();
    setPlaybackMessage(playbackMessage);
    if (!$('audio-message').hidden) draw('audio-message', words.visual);
    photo.alt = Lab.L(words.qinAlt);
  };
  Lab.onLang(renderLanguage);
  Lab.ready(() => {
    renderLanguage();
    if (!motion.matches && !Lab.collectAll && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        const [{isIntersecting}] = entries;
        if (!isIntersecting) {
          if (run?.auto) holdScene();
          return;
        }
        if (!previewClaimed && !motion.matches) play([0, 1, 2, 3], true);
      }, {threshold: .3});
      observer.observe($('scene'));
    }
  });
})();
