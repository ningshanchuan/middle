'use strict';

Lab.ready(() => {
  const {B, lines, seller, rounds, voices, cues, studio, quiz} = oilText;
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const show = (el, text) => { el.textContent = L(text); };
  const statuses = new Map();
  const status = (el, text) => {
    statuses.set(el, text);
    el.hidden = !text;
    show(el, text || B('', ''));
  };
  const el = (tag, cls, text, lang) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    if (lang) node.lang = lang;
    return node;
  };
  const button = (text, fn, lang) => {
    const node = el('button', '', text, lang);
    node.type = 'button';
    node.onclick = fn;
    return node;
  };
  const ui = {
    pause:B('Pause scene', '暂停场景'), play:B('Play scene', '播放场景'), nextScene:B('Next scene', '下一幕'),
    hearScene:B('Hear Mandarin', '听普通话配音'), stopScene:B('Stop voices', '停止配音'),
    hearRound:B('Hear this round', '听这一轮'), hearLine:B('Hear original', '听原句'),
    pinned:B('Clue pinned', '已标词句'),
    chooseClue:B('Select a clue to see what it tells us about the exchange.', '选一个词句，看看它怎样提示人物语气。'),
    order:B('Text order', '原文顺序'), moved:B('Swapped order', '交换后的顺序'),
    takeA:B('Reading A', '读法 A'), takeB:B('Reading B', '读法 B'),
    save:B('Save marks', '保存读法'), record:B('Record', '录音'), end:B('Finish recording', '结束录音'),
    hear:B('Play the recording', '播放录音'), stopTake:B('Stop the recording playback', '停止播放录音'),
    listenMarks:B('Replay saved marks', '重播已保存的读法'),
    saved:B('Saved reading', '已保存的读法'), permission:B('Waiting for microphone access.', '等待麦克风权限。'),
    recording:B('Recording is on.', '正在录音。'), recorded:B('Recording saved on this page.', '录音已保存在当前页面。'),
    cancelMic:B('Cancel microphone request', '取消麦克风请求'),
    canceledMic:B('Microphone request canceled.', '已取消麦克风请求。'),
    micFail:B('The microphone is unavailable. You can still save reading marks.', '麦克风不可用。仍可保存读法。'),
    playFail:B('This recording could not play.', '这段录音无法播放。'),
    sceneAudio:B('The browser uses a different voice or pitch for each speaker.', '浏览器用不同的声音或音高区分说话人。'),
    visualReading:B('Mandarin speech is unavailable. Follow the highlighted phrases to read along.', '当前浏览器无法播放普通话语音。可以跟着亮起的词组试读。'),
    coinMissing:B('The coin photo is unavailable. The source link opens the original record.', '铜钱照片未能加载。可打开出处链接查看原图。'),
    coinAlt:B('Both sides of a bronze coin with a square hole', '一枚带方孔的铜钱的正反面')
  };
  let speechRun = 0;
  let speechTimer = 0;
  let playingTake;
  let playingTakeButton;
  let sceneSpeaking = false;
  let speechControl;
  function resetSpeechControl() {
    if (speechControl) show(speechControl.button, speechControl.label);
    speechControl = null;
  }
  function stopAudio() {
    speechRun++;
    clearTimeout(speechTimer);
    Lab.stopSpeech();
    playingTake?.pause();
    playingTake = null;
    if (playingTakeButton) show(playingTakeButton, ui.hear);
    playingTakeButton = null;
    resetSpeechControl();
    sceneSpeaking = false;
    show($('sceneVoices'), ui.hearScene);
    document.querySelectorAll('.saying').forEach(node => node.classList.remove('saying'));
  }
  window.addEventListener('keydown', event => { if (event.key === 'Escape') stopAudio(); });

  function toggleSpeech(button, label, parts, feedback) {
    if (speechControl?.button === button) { stopAudio(); return; }
    if (saySequence(parts, feedback, null, resetSpeechControl)) {
      speechControl = {button, label};
      show(button, ui.stopScene);
    }
  }

  function saySequence(parts, feedback, onPart, onDone, onUnavailable) {
    stopAudio();
    status(feedback, null);
    const run = speechRun;
    const unavailable = () => {
      if (onUnavailable) onUnavailable();
      else { status(feedback, voices.audioMissing); onDone?.(); }
    };
    const available = Lab.voices('zh').filter(voice => !/hk|mo|yue/i.test(voice.lang) && !/Cantonese|粤/.test(voice.name));
    if (!window.speechSynthesis || !available.length) {
      unavailable();
      return false;
    }
    const preferred = Lab.voiceFor('zh');
    const primary = available.find(voice => voice.voiceURI === preferred?.voiceURI) || available[0];
    const second = available.find(voice => voice.voiceURI !== primary.voiceURI) || primary;
    let accepted = true;
    const speak = index => {
      if (run !== speechRun) return;
      if (index === parts.length) { onDone?.(); return; }
      onPart?.(index);
      const part = parts[index];
      const voice = part.role === 'seller' ? second : primary;
      const utterance = new SpeechSynthesisUtterance(part.text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.pitch = part.pitch ?? (part.role === 'chen' ? 1.07 : part.role === 'seller' ? .89 : 1);
      utterance.rate = part.rate ?? .88;
      utterance.volume = part.volume ?? .92;
      utterance.onend = () => {
        if (run !== speechRun) return;
        speechTimer = setTimeout(() => speak(index + 1), part.wait ?? 320);
      };
      utterance.onerror = () => {
        if (run !== speechRun) return;
        unavailable();
      };
      try { speechSynthesis.speak(utterance); }
      catch (_) { accepted = false; unavailable(); }
    };
    speak(0);
    return accepted;
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const times = [0, 3500, 8100, 11100, 14300, 17300, 20900, 24200, 27100];
  $('sceneTime').max = cues.length - 1;
  let sceneMs = 0;
  let sceneIndex = 0;
  let sceneRunning = !reduce.matches;
  let sceneInView = true;
  let frame = 0;
  let lastFrame = 0;
  let voiceStart = 0;
  function sceneLabel() { show($('scenePlay'), reduce.matches ? ui.nextScene : sceneRunning ? ui.pause : ui.play); }
  function drawCue(index) {
    const [speaker, quote, meaning] = cues[index];
    sceneIndex = index;
    show($('cueSpeaker'), voices[speaker]);
    $('cueOriginal').textContent = quote;
    $('cueMeaning').lang = Lab.lang;
    show($('cueMeaning'), meaning);
    $('sceneTime').value = index;
    const position = `${index + 1} / ${cues.length}`;
    $('scenePosition').value = position;
    $('sceneTime').setAttribute('aria-valuetext', [position, L(voices[speaker]), L(meaning)].join(' · '));
  }
  function drawPour(ms, index) {
    const pouring = cues[index][3];
    const phase = (ms % 690) / 690;
    const travel = phase * phase;
    $('oilFlow').style.opacity = pouring ? '.94' : '0';
    $('oilDrop').style.opacity = pouring ? '.97' : '0';
    $('oilDrop').setAttribute('cy', pouring && !reduce.matches ? 89 + 66 * travel : 118);
    $('oilDrop').setAttribute('cx', pouring && !reduce.matches ? 275 + 5 * Math.sin(travel * 2.5) : 279);
    $('coinGlint').style.opacity = pouring ? String(.42 + .44 * travel) : '0';
    $('ladle').setAttribute('transform', pouring ? '' : 'rotate(-8 183 68)');
  }
  function tick(now) {
    frame = 0;
    if (!sceneInView || document.hidden) return;
    if (sceneSpeaking) {
      drawPour(now - voiceStart, sceneIndex);
      frame = requestAnimationFrame(tick);
      return;
    }
    if (!sceneRunning) return;
    sceneMs = Math.min(times.at(-1), sceneMs + (lastFrame ? Math.min(now - lastFrame, 100) : 0));
    lastFrame = now;
    const index = times.findLastIndex(start => start <= sceneMs);
    const cue = Math.min(index, cues.length - 1);
    if (cue !== sceneIndex) drawCue(cue);
    drawPour(sceneMs - times[cue], cue);
    if (sceneMs >= times.at(-1)) setScenePlaying(false);
    else frame = requestAnimationFrame(tick);
  }
  function scheduleScene() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastFrame = 0;
    if ((sceneRunning || sceneSpeaking && !reduce.matches) && sceneInView && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function setScenePlaying(play) {
    sceneRunning = play;
    sceneLabel();
    scheduleScene();
  }
  function seek(index) {
    sceneMs = times[index];
    voiceStart = performance.now();
    drawCue(index);
    drawPour(0, index);
  }
  $('scenePlay').onclick = () => {
    stopAudio();
    status($('sceneAudio'), null);
    if (reduce.matches) { seek((sceneIndex + 1) % cues.length); return; }
    if (sceneMs >= times.at(-1)) seek(0);
    setScenePlaying(!sceneRunning);
  };
  $('sceneReplay').onclick = () => {
    stopAudio();
    status($('sceneAudio'), null);
    seek(0);
    setScenePlaying(!reduce.matches);
  };
  $('sceneTime').oninput = event => {
    stopAudio();
    status($('sceneAudio'), null);
    setScenePlaying(false);
    seek(Number(event.target.value));
  };
  $('sceneVoices').onclick = () => {
    if (sceneSpeaking) { stopAudio(); scheduleScene(); status($('sceneAudio'), null); return; }
    setScenePlaying(false);
    seek(0);
    const parts = cues.map(([role, text]) => ({role, text}));
    const done = () => { sceneSpeaking = false; scheduleScene(); show($('sceneVoices'), ui.hearScene); };
    if (saySequence(parts, $('sceneAudio'), seek, done)) {
      sceneSpeaking = true;
      show($('sceneVoices'), ui.stopScene);
      status($('sceneAudio'), ui.sceneAudio);
      scheduleScene();
    }
  };
  $('sceneLabels').onclick = () => {
    $('sceneLabels').setAttribute('aria-pressed', String($('oilLabels').classList.toggle('shown')));
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { sceneInView = entry.isIntersecting; scheduleScene(); }).observe($('oilArt'));
  }
  document.addEventListener('visibilitychange', scheduleScene);
  reduce.addEventListener('change', () => {
    if (reduce.matches) {
      setScenePlaying(false);
      drawPour(0, sceneIndex);
    }
    sceneLabel();
  });

  function restoreCanceledRange(range, snapshot, restore) {
    let pointerId;
    let initial;
    range.addEventListener('pointerdown', event => {
      if (pointerId != null || !event.isPrimary || event.button !== 0) return;
      pointerId = event.pointerId;
      initial = snapshot();
    });
    range.addEventListener('pointerup', event => { if (event.pointerId === pointerId) pointerId = null; });
    const cancel = event => {
      if (event.pointerId !== pointerId) return;
      pointerId = null;
      restore(initial);
    };
    range.addEventListener('pointercancel', cancel);
    range.addEventListener('lostpointercapture', cancel);
  }
  restoreCanceledRange($('sceneTime'), () => ({ms:sceneMs, index:sceneIndex, play:sceneRunning}), ({ms, index, play}) => {
    sceneMs = ms;
    drawCue(index);
    drawPour(ms - times[index], index);
    setScenePlaying(play && !reduce.matches);
  });

  let roundIndex = 0;
  let swapped = false;
  const pins = [null, null, null];
  const roundNodes = [];
  function replyAt(index) { return seller[swapped && index < 2 ? 1 - index : index]; }
  function orderMessage(round, moved) {
    const label = moved ? ui.moved : ui.order;
    const note = moved ? round.swap : round.original;
    return B(`${label.en} · ${note.en}`, `${label.zh} · ${note.zh}`);
  }
  function renderRounds() {
    rounds.forEach((round, index) => {
      const {btn, label, direction, cue, cueMeaning, replyDirection, answer, translation, pin} = roundNodes[index];
      btn.setAttribute('aria-pressed', String(index === roundIndex));
      show(label, round.label);
      show(direction, index < 2 ? voices.chen : voices.seller);
      cue.textContent = index < 2 ? round.cue : replyAt(index).quote;
      show(cueMeaning, index < 2 ? round.meaning : replyAt(index).meaning);
      cueMeaning.hidden = index !== roundIndex;
      show(replyDirection, index < 2 ? voices.seller : voices.narrator);
      answer.textContent = index < 2 ? replyAt(index).quote : round.cue;
      show(translation, index < 2 ? replyAt(index).meaning : round.meaning);
      translation.hidden = index !== roundIndex;
      pin.hidden = pins[index] === null;
      pin.replaceChildren(el('span', '', L(ui.pinned) + ' · '), el('span', '', pins[index] === null ? '' : round.clues[pins[index]][0], 'zh'));
    });
    $('swapReplies').setAttribute('aria-pressed', String(swapped));
    $('restoreReplies').disabled = !swapped;
    const current = rounds[roundIndex];
    const moved = swapped && roundIndex < 2;
    show($('orderNote'), orderMessage(current, moved));
    const controls = $('evidenceButtons');
    controls.replaceChildren(...current.clues.map(([clue], index) => {
      const btn = button(clue, () => {
        pins[roundIndex] = pins[roundIndex] === index ? null : index;
        renderRounds();
        controls.children[index].focus();
      }, 'zh');
      btn.setAttribute('aria-pressed', String(pins[roundIndex] === index));
      return btn;
    }));
    show($('evidenceNote'), current.clues[pins[roundIndex]]?.[1] || ui.chooseClue);
  }
  rounds.forEach((_, index) => {
    const btn = button('', () => { stopAudio(); status($('roundAudio'), null); roundIndex = index; renderRounds(); });
    btn.className = 'oil-round';
    const label = el('strong', 'pline');
    const direction = el('span', 'oil-direction pline');
    const cue = el('span', 'oil-classical pline', '', 'zh');
    const cueMeaning = el('span', 'oil-small pline');
    const replyDirection = el('span', 'oil-direction pline');
    const answer = el('span', 'oil-classical pline', '', 'zh');
    const translation = el('span', 'oil-small pline');
    const pin = el('span', 'oil-pin');
    btn.append(label, direction, cue, cueMeaning, replyDirection, answer, translation, pin);
    $('rounds').append(btn);
    roundNodes.push({btn, label, direction, cue, cueMeaning, replyDirection, answer, translation, pin});
  });
  $('swapReplies').onclick = () => {
    stopAudio();
    status($('roundAudio'), null);
    if (roundIndex === 2) roundIndex = 0;
    swapped = !swapped;
    renderRounds();
  };
  $('restoreReplies').onclick = () => {
    stopAudio();
    status($('roundAudio'), null);
    swapped = false;
    renderRounds();
    $('swapReplies').focus();
  };
  $('hearRound').onclick = () => {
    const reply = {role:'seller', text:replyAt(roundIndex).quote};
    const lead = {role:roundIndex === 2 ? 'narrator' : 'chen', text:rounds[roundIndex].hearing};
    toggleSpeech($('hearRound'), ui.hearRound, roundIndex === 2 ? [reply, lead] : [lead, reply], $('roundAudio'));
  };

  let lineIndex = 0;
  let stress = 1;
  let recorder;
  let activeSlot = -1;
  let micRequest;
  const takes = studio.map(() => [null, null]);
  const score = $('studioScore');
  const pauseMark = el('span', 'oil-pause-mark');
  pauseMark.setAttribute('aria-hidden', 'true');
  const phrases = [0, 1].map(index => {
    const phrase = button('', () => {
      stopAudio();
      stress = index;
      renderScore();
      show($('stressNote'), studio[lineIndex].notes[stress]);
    }, 'zh');
    phrase.className = 'phrase pline';
    return phrase;
  });
  score.append(phrases[0], pauseMark, phrases[1]);
  function pauseText(pause) { return Lab.lang === 'zh' ? `${pause.toFixed(1)} 秒` : `${pause.toFixed(1)} s`; }
  function renderScore() {
    const line = studio[lineIndex];
    const pause = Number($('pauseLength').value);
    phrases.forEach((phrase, i) => {
      if (phrase.textContent !== line.parts[i]) phrase.textContent = line.parts[i];
      phrase.setAttribute('aria-pressed', String(i === stress));
    });
    pauseMark.hidden = pause === 0;
    pauseMark.style.width = `${pause * 30}px`;
    $('pauseValue').value = pauseText(pause);
    $('pauseLength').setAttribute('aria-valuetext', pauseText(pause));
  }
  function renderStudio() {
    const line = studio[lineIndex];
    renderScore();
    show($('studioGloss'), line.meaning);
    show($('stressNote'), line.notes[stress]);
  }
  function preview() {
    const line = studio[lineIndex];
    const pause = Number($('pauseLength').value) * 1000;
    const highlight = index => phrases.forEach((node, j) => node.classList.toggle('saying', index === j));
    const silent = () => {
      const run = speechRun;
      status($('studioAudio'), ui.visualReading);
      highlight(0);
      speechTimer = setTimeout(() => {
        if (run !== speechRun) return;
        highlight(-1);
        speechTimer = setTimeout(() => {
          if (run !== speechRun) return;
          highlight(1);
          speechTimer = setTimeout(() => highlight(-1), 1200);
        }, pause);
      }, 1200);
    };
    saySequence(line.parts.map((text, i) => ({text, wait:i === 0 ? pause : 0, rate:i === stress ? .78 : .96, pitch:i === stress ? 1.13 : 1, volume:i === stress ? 1 : .78})), $('studioAudio'),
      highlight, () => highlight(-1), silent);
  }
  function readMark() { return {stress, pause:$('pauseLength').value}; }
  function applyMark(mark) {
    stress = mark.stress;
    $('pauseLength').value = mark.pause;
    renderStudio();
  }
  function renderTakes() {
    const focused = document.activeElement?.dataset.takeControl;
    $('studioLine').disabled = activeSlot !== -1;
    $('studioPlay').disabled = activeSlot !== -1;
    $('pauseLength').disabled = activeSlot !== -1;
    $('studioReset').disabled = activeSlot !== -1;
    phrases.forEach(phrase => { phrase.disabled = activeSlot !== -1; });
    $('takeSlots').replaceChildren(...takes[lineIndex].map((take, slot) => {
      const box = el('div', 'oil-take');
      const bar = el('div', 'oil-controls');
      const save = button(L(ui.save), () => { takes[lineIndex][slot] = {...take, ...readMark()}; renderTakes(); });
      const recordingLabel = activeSlot === slot ? (recorder ? ui.end : ui.cancelMic) : ui.record;
      const record = button(L(recordingLabel), () => recordTake(slot));
      save.disabled = activeSlot !== -1;
      record.disabled = activeSlot !== -1 && activeSlot !== slot;
      save.dataset.takeControl = `${slot}-save`;
      record.dataset.takeControl = `${slot}-record`;
      bar.append(save, record);
      const title = el('strong', '', L(slot === 0 ? ui.takeA : ui.takeB));
      title.id = `takeTitle${slot}`;
      box.setAttribute('role', 'group');
      box.setAttribute('aria-labelledby', title.id);
      box.append(title);
      if (take) {
        const note = el('div', 'oil-take-meta');
        const marked = el('p', 'oil-small');
        const pause = el('p', 'oil-small', pauseText(Number(take.pause)));
        pause.dataset.readLive = '';
        marked.append(el('span', '', L(ui.saved) + ' · '), el('span', '', studio[lineIndex].words[take.stress], 'zh'));
        note.append(marked, pause);
        box.append(note);
        const listen = button(L(ui.listenMarks), () => { applyMark(take); preview(); });
        listen.dataset.takeControl = `${slot}-listen`;
        listen.disabled = activeSlot !== -1;
        bar.append(listen);
        if (take.url) {
          const play = button(L(ui.hear), () => {
          if (playingTakeButton === play) { stopAudio(); return; }
            stopAudio();
            applyMark(take.recordedMark);
          status($('takeStatus'), null);
          const audio = new Audio(take.url);
          playingTake = audio;
          playingTakeButton = play;
          show(play, ui.stopTake);
          const finish = failed => {
            if (playingTake !== audio) return;
            stopAudio();
            if (failed) status($('takeStatus'), ui.playFail);
          };
          audio.onended = () => finish(false);
          audio.play().catch(() => finish(true));
          });
          play.dataset.takeControl = `${slot}-play`;
          play.disabled = activeSlot !== -1;
          bar.append(play);
        }
      }
      box.append(bar);
      return box;
    }));
    if (focused) $('takeSlots').querySelector(`[data-take-control="${focused}"]`)?.focus();
  }
  async function recordTake(slot) {
    if (recorder?.state === 'recording') { recorder.stop(); return; }
    if (micRequest && activeSlot === slot && !recorder) {
      micRequest = null;
      activeSlot = -1;
      status($('takeStatus'), ui.canceledMic);
      renderTakes();
      return;
    }
    if (activeSlot !== -1) return;
    stopAudio();
    activeSlot = slot;
    renderTakes();
    status($('takeStatus'), ui.permission);
    const request = {};
    micRequest = request;
    let stream;
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) throw new Error('Microphone unavailable');
      stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (micRequest !== request) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const recording = new MediaRecorder(stream);
      recorder = recording;
      const chunks = [];
      const mark = readMark();
      const target = takes[lineIndex];
      const release = () => {
        stream.getTracks().forEach(track => track.stop());
        micRequest = null;
        recorder = null;
        activeSlot = -1;
        renderTakes();
      };
      recording.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recording.onerror = () => { status($('takeStatus'), ui.micFail); release(); };
      recording.onstop = () => {
        if (recorder !== recording) return;
        if (chunks.length) {
          if (target[slot]?.url) URL.revokeObjectURL(target[slot].url);
          target[slot] = {...mark, recordedMark:mark, url:URL.createObjectURL(new Blob(chunks, {type:recording.mimeType}))};
        }
        status($('takeStatus'), chunks.length ? ui.recorded : ui.micFail);
        release();
      };
      recording.start();
      status($('takeStatus'), ui.recording);
      renderTakes();
    } catch (_) {
      stream?.getTracks().forEach(track => track.stop());
      if (micRequest !== request) return;
      micRequest = null;
      recorder = null;
      activeSlot = -1;
      status($('takeStatus'), ui.micFail);
      renderTakes();
    }
  }
  $('studioLine').onchange = event => {
    stopAudio();
    lineIndex = Number(event.target.value);
    applyMark({pause:'0.4', stress:1});
    status($('takeStatus'), null);
    status($('studioAudio'), null);
    renderTakes();
  };
  $('pauseLength').oninput = () => { stopAudio(); renderScore(); };
  restoreCanceledRange($('pauseLength'), () => $('pauseLength').value, value => {
    $('pauseLength').value = value;
    renderScore();
  });
  $('studioPlay').onclick = preview;
  $('studioStop').onclick = () => { stopAudio(); status($('studioAudio'), null); };
  $('studioReset').onclick = () => { stopAudio(); applyMark({pause:'0.4', stress:1}); status($('studioAudio'), null); };

  let reading = 0;
  const prose = [el('div', 'oil-paragraph'), el('div', 'oil-paragraph')];
  const lineButtons = lines.map(([quote], index) => {
    const btn = button(quote, () => { pickLine(index); $('activeQuote').focus(); }, 'zh');
    btn.className = 'oil-line pline';
    btn.dataset.readStyle = 'wenyan';
    btn.dataset.work = '卖油翁';
    prose[index < 3 ? 0 : 1].append(btn);
    return btn;
  });
  $('fullText').append(...prose);
  function renderReader() {
    const [quote, modern, english, note] = lines[reading];
    const focused = document.activeElement;
    lineButtons.forEach((btn, i) => btn.setAttribute('aria-current', String(i === reading)));
    $('readingNumber').textContent = Lab.lang === 'zh' ? `第 ${reading + 1} 句 / 共 ${lines.length} 句` : `Line ${reading + 1} of ${lines.length}`;
    $('activeQuote').textContent = quote;
    $('modernText').textContent = modern;
    $('englishText').textContent = english;
    show($('readingNote'), note);
    $('readPrevious').disabled = reading === 0;
    $('readNext').disabled = reading === lines.length - 1;
    if (focused?.disabled && focused.closest('.oil-gloss')) $('activeQuote').focus();
  }
  function pickLine(index) {
    stopAudio();
    status($('readerAudio'), null);
    reading = index;
    renderReader();
  }
  $('readPrevious').onclick = () => pickLine(reading - 1);
  $('readNext').onclick = () => pickLine(reading + 1);
  $('readHear').onclick = () => toggleSpeech($('readHear'), ui.hearLine, [{text:lines[reading][0]}], $('readerAudio'));

  const endingVerbs = [['smiled','laughed'], ['sent him away','let him go']];
  const endingNotes = [
    [B('“Smiled” leaves the sound of Chen’s response open.', '“Smiled”译出了笑的表情，没说明有无笑声。'), B('“Laughed” suggests the response made a sound.', '“Laughed”让人觉得陈尧咨笑出了声。')],
    [B('“Sent him away” makes it clear that Chen ends the conversation.', '“Sent him away”写明是陈尧咨结束了交谈。'), B('“Let him go” gives the departure a gentler tone.', '“Let him go”语气较轻。')]
  ];
  const ending = [0, 0];
  function renderEnding() {
    $('endingLine').textContent = `Chen ${endingVerbs[0][ending[0]]} and ${endingVerbs[1][ending[1]]}.`;
    show($('smileNote'), endingNotes[0][ending[0]]);
    show($('leaveNote'), endingNotes[1][ending[1]]);
    [...$('endingChoices').children].forEach((btn, index) => btn.setAttribute('aria-pressed', String(ending[index] === 1)));
  }
  [...$('endingChoices').children].forEach((btn, index) => btn.onclick = () => {
    ending[index] = 1 - ending[index];
    renderEnding();
  });

  const coin = $('songCoin');
  const photoUnavailable = () => {
    coin.hidden = true;
    status($('coinStatus'), ui.coinMissing);
  };
  coin.addEventListener('error', photoUnavailable);
  if (coin.complete && !coin.naturalWidth) photoUnavailable();

  const quizBox = $('quiz');
  Lab.quiz(quizBox, quiz, {count:8, pool:quiz});
  const quizQuestion = quizBox.querySelector('.qtext');
  const quizFeedback = quizBox.querySelector('.feedback');
  quizQuestion.tabIndex = quizFeedback.tabIndex = -1;
  quizFeedback.classList.add('pline');
  quizBox.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizFeedback.focus();
    if (event.target.closest('.qnext')) quizQuestion.focus();
  });
  Lab.onLang(() => {
    stopAudio();
    show($('hearRound'), ui.hearRound);
    show($('readHear'), ui.hearLine);
    sceneLabel();
    drawCue(sceneIndex);
    renderRounds();
    $('studioLine').replaceChildren(...studio.map((line, index) => new Option(L(line.title), index)));
    $('studioLine').value = lineIndex;
    renderStudio();
    renderTakes();
    renderReader();
    renderEnding();
    coin.alt = L(ui.coinAlt);
    statuses.forEach((text, node) => status(node, text));
  });
  drawPour(0, 0);
  scheduleScene();

  if (Lab.collectAll && Lab.registerPool) {
    const both = group => group.filter(Boolean).flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    const classical = text => [text, 'zh', {style:'wenyan', work:'卖油翁'}];
    const labels = [...document.querySelectorAll('main button[data-zh], main label[data-zh], main label span[data-zh], main summary[data-zh], main a[data-zh], #oilLabels text')]
      .map(node => B(node.dataset.en || node.textContent, node.dataset.zh));
    const attached = (label, word) => B(`${label.en} · ${word}`, `${label.zh} · ${word}`);
    const quizUI = Lab.UI;
    const standaloneUI = Object.entries(ui)
      .filter(([key]) => !['pinned', 'order', 'moved', 'saved', 'coinAlt'].includes(key))
      .map(([, value]) => value);
    Lab.registerPool([
      ...both([...standaloneUI, ...Object.values(voices), ...labels, ...endingNotes.flat()]),
      ['CC BY 2.0', 'en'],
      ...endingVerbs[0].flatMap(smile => endingVerbs[1].map(leave => [`Chen ${smile} and ${leave}.`, 'en'])),
      ...cues.flatMap(([, quote, meaning]) => [classical(quote), ...both([meaning])]),
      ...seller.flatMap(reply => [classical(reply.quote), ...both([reply.meaning])]),
      ...rounds.flatMap(round => [classical(round.cue), classical(round.hearing), ...both([round.label, round.meaning, orderMessage(round, false), round.swap && orderMessage(round, true), ...round.clues.flatMap(([clue, note]) => [note, attached(ui.pinned, clue)])]), ...round.clues.map(([clue]) => [clue, 'zh'])]),
      ...studio.flatMap(line => [...both([line.title, line.meaning, ...line.notes, ...line.words.map(word => attached(ui.saved, word))]), ...line.parts.map(classical)]),
      ...lines.flatMap(([quote, modern, english, note]) => [classical(quote), [modern, 'zh'], [english, 'en'], ...both([note])]),
      ...quiz.flatMap(q => {
        const answer = q.options[q.answer];
        return both([B(quizUI.wrong.en.replace('❌ ', '') + answer.en, quizUI.wrong.zh.replace('❌ ', '') + answer.zh)]);
      }),
      ...both([quizUI.right, quizUI.nextQ, quizUI.again].map(pair => B(pair.en.replace(/[✅▶↺]/gu, '').trim(), pair.zh.replace(/[✅▶↺]/gu, '').trim()))),
      ...Array.from(document.querySelectorAll('.oil-details p')).flatMap(p => both([B(p.dataset.en || p.textContent, p.dataset.zh)]))
    ]);
  }
});
