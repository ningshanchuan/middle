(() => {
  'use strict';

  const { words, lines, frames, markers, pauses, versions, ui, quiz } = window.FanFrontierText;
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const main = document.querySelector('.fan-main');
  const landscape = $('landscape');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = Number($('seek').max);
  const verseStyle = { style:'verse', work:'渔家傲·秋思' };
  const staticWords = [...document.querySelectorAll(':is(.fan-hero,.fan-main) [data-zh]:not(.fan-sr)')]
    .map(el => ({ en:el.textContent.trim(), zh:el.dataset.zh }));
  const navWords = [...document.querySelectorAll('[data-nav]')].map(el => ({ en:el.dataset.nav, zh:el.dataset.navZh }));

  function verse(line, start = 0, end = line.source.length) {
    return [...line.source.slice(start, end)].map((char, index) => {
      const py = line.pinyin[start + index];
      return py ? `<ruby>${char}<rt aria-hidden="true">${py}</rt></ruby>` : char;
    }).join('');
  }

  function button(parent, className, handler) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = className;
    control.addEventListener('click', handler);
    parent.append(control);
    return control;
  }

  let time = 0;
  let frameIndex = -1;
  let selectedLine = null;
  let playing = false;
  let request = 0;
  let origin = 0;
  let lastReadout = '';
  let autoplay = !reducedMotion.matches && !Lab.collectAll;
  let scrub = null;
  const cueButtons = frames.map(frame => {
    const control = button($('score'), 'fan-cue', () => jump(frame.at));
    control.innerHTML = `<svg viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${frame.icon}"/></svg><span class="pline"></span>`;
    return control;
  });

  let audio;
  let output;
  let audioWanted = false;
  let audioToggle = 0;
  let activeTones = [];
  let soundMessage = null;

  function quietTones() {
    for (const { source, envelope } of activeTones) {
      const now = audio.currentTime;
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0, now, 0.012);
      try { source.stop(now + 0.06); } catch (_) {}
    }
    activeTones = [];
  }

  function tone(kind, hz, length, level, delay, pan) {
    const start = audio.currentTime + 0.02 + delay;
    const source = audio.createOscillator();
    const envelope = audio.createGain();
    const filter = audio.createBiquadFilter();
    const stereo = audio.createStereoPanner?.();
    source.type = kind === 'horn' ? 'sawtooth' : 'triangle';
    source.frequency.setValueAtTime(hz * .985, start);
    source.frequency.linearRampToValueAtTime(hz, start + Math.min(.12, length / 3));
    filter.type = 'lowpass';
    filter.frequency.value = kind === 'horn' ? 680 : 1150;
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(level, start + Math.min(.2, length / 3));
    envelope.gain.exponentialRampToValueAtTime(.0001, start + length);
    source.connect(filter).connect(envelope);
    if (stereo) {
      stereo.pan.value = pan;
      envelope.connect(stereo).connect(output);
    } else envelope.connect(output);
    source.start(start);
    source.stop(start + length + .03);
    const voice = { source, envelope };
    activeTones.push(voice);
    source.onended = () => {
      source.disconnect(); filter.disconnect(); envelope.disconnect(); stereo?.disconnect();
      activeTones = activeTones.filter(item => item !== voice);
    };
  }

  function updateAudio() {
    quietTones();
    if (!playing || !audioWanted || audio?.state !== 'running') return;
    const frame = frames[frameIndex];
    const remaining = (frames[frameIndex + 1]?.at ?? duration) - time;
    if (!frame.tone || remaining < .25) return;
    if (frame.tone === 'horn') {
      tone('horn', 147, Math.min(1.55, remaining), .10, 0, -.63);
      if (remaining > 1.3) tone('horn', 165, Math.min(1.6, remaining - .85), .09, .85, .61);
    } else {
      tone('pipe', 392, Math.min(1.5, remaining), .067, 0, .08);
      if (remaining > 1.45) tone('pipe', 349, Math.min(2.0, remaining - 1.04), .06, 1.04, .08);
    }
  }

  async function toggleAudio() {
    const toggle = ++audioToggle;
    audioWanted = !audioWanted;
    soundMessage = null;
    renderControls();
    if (!audioWanted) { quietTones(); return; }
    try {
      if (!audio) {
        const Context = window.AudioContext || window.webkitAudioContext;
        audio = new Context();
        output = audio.createGain();
        output.gain.value = .5;
        output.connect(audio.destination);
      }
      await audio.resume();
      if (toggle !== audioToggle) return;
      if (audio.state !== 'running') throw new Error('Audio unavailable');
      updateAudio();
    } catch (_) {
      if (toggle !== audioToggle) return;
      audioWanted = false;
      soundMessage = ui.noSound;
      renderControls();
    }
  }

  function renderControls() {
    $('play').textContent = L(playing ? ui.pause : ui.play);
    $('sound').textContent = L(audioWanted ? ui.soundOff : ui.soundOn);
    $('sound').dataset.enabled = String(audioWanted);
    $('sound-note').hidden = !soundMessage;
    $('sound-note').textContent = soundMessage ? L(soundMessage) : '';
  }

  function frameText() {
    const frame = frames[frameIndex];
    const focusLine = selectedLine ?? frame.line;
    const line = lines[focusLine];
    $('frame-name').textContent = L(frame.title);
    $('frame-verse').innerHTML = verse(line);
    $('frame-meaning').textContent = L(line.translation);
    $('frame-note').textContent = L(selectedLine == null ? frame.note : line.note);
    cueButtons.forEach((control, index) => control.setAttribute('aria-current', index === frameIndex ? 'step' : 'false'));
    lineControls.forEach((control, index) => control.setAttribute('aria-current', String(index === focusLine)));
  }

  function renderTime(force = false) {
    const nextIndex = Math.max(0, frames.findLastIndex(frame => frame.at <= time));
    const changed = nextIndex !== frameIndex;
    if (force || changed) {
      frameIndex = nextIndex;
      landscape.dataset.frame = String(frameIndex);
      frameText();
    }
    const offset = time - frames[frameIndex].at;
    const motion = !reducedMotion.matches;
    const flight = motion ? Math.min(1, time / frames[1].at) : .3;
    const fade = index => {
      const at = frames[index].at;
      const mix = Math.min(1, Math.max(0, (time - at + .45) / .9));
      return motion ? mix * mix * (3 - 2 * mix) : Number(time >= at);
    };
    if (frameIndex === 0) {
      landscape.style.setProperty('--flight-x', `${-18 + 56 * flight}px`);
      landscape.style.setProperty('--flight-y', `${9 - 22 * flight}px`);
    }
    if (frames[frameIndex].tone) {
      landscape.style.setProperty('--wave', motion ? String(.68 + .28 * Math.sin(offset * 1.9) ** 2) : '.9');
    }
    landscape.style.setProperty('--twilight', String(.65 * fade(3) + .35 * fade(4)));
    landscape.style.setProperty('--sunset', String(1 - fade(3)));
    landscape.style.setProperty('--sun-drop', `${26 * fade(2) + 8 * fade(3)}px`);
    if (frameIndex < 3) landscape.style.setProperty('--smoke-angle', motion ? `${3 * Math.sin(time * .8)}deg` : '0deg');
    if (changed) updateAudio();
    const reading = time.toFixed(1);
    if (reading !== lastReadout || force) {
      lastReadout = reading;
      $('seek').value = reading;
      const localized = Lab.lang === 'zh' ? `${reading} / ${duration} 秒` : `${reading} / ${duration} s`;
      $('elapsed').value = localized;
      $('seek').setAttribute('aria-valuetext', localized);
    }
  }

  function tick(now) {
    time = Math.min(duration, (now - origin) / 1000);
    renderTime();
    if (time >= duration) pause();
    else request = requestAnimationFrame(tick);
  }

  function pause() {
    autoplay = false;
    playing = false;
    cancelAnimationFrame(request);
    quietTones();
    renderControls();
  }

  function play() {
    if (playing) return;
    stopRecitation();
    autoplay = false;
    if (time >= duration) time = 0;
    selectedLine = null;
    playing = true;
    origin = performance.now() - time * 1000;
    renderTime(true);
    updateAudio();
    renderControls();
    request = requestAnimationFrame(tick);
  }

  function jump(target, line = null) {
    pause();
    time = target;
    selectedLine = line;
    renderTime(true);
  }

  $('play').onclick = () => playing ? pause() : play();
  $('sound').onclick = toggleAudio;
  $('reset').onclick = () => {
    audioToggle++;
    audioWanted = false;
    soundMessage = null;
    jump(0);
  };
  $('replay').onclick = () => { jump(0); play(); };
  const seek = $('seek');
  seek.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    scrub = { id:event.pointerId, time, selectedLine, playing, autoplay };
  });
  seek.addEventListener('input', () => jump(Number(seek.value)));
  addEventListener('pointerup', event => { if (scrub?.id === event.pointerId) scrub = null; });
  addEventListener('pointercancel', event => {
    if (scrub?.id !== event.pointerId) return;
    const before = scrub;
    scrub = null;
    jump(before.time, before.selectedLine);
    autoplay = before.autoplay;
    if (before.playing) play();
  }, true);

  let held = null;
  let dragged = null;
  let draggingOver = null;
  const placed = markers.map(() => null);
  let markerMessage = null;

  function markStatus() {
    $('marker-feedback').textContent = markerMessage ? L(markerMessage) : '';
    $('marker-count').value = `${placed.filter(target => target != null).length} / ${markers.length}`;
  }

  const markerButtons = markers.map((marker, index) => {
    const control = button($('markers'), 'fan-btn', () => {
      held = held === index ? null : index;
      markerMessage = held == null ? ui.cancelled : marker.clue;
      renderMarkers();
    });
    control.draggable = true;
    control.innerHTML = `<span class="fan-symbol" aria-hidden="true">${marker.symbol}</span><span class="pline"></span>`;
    control.addEventListener('dragstart', event => {
      dragged = index;
      event.dataTransfer.setData('text/plain', marker.label.en);
      event.dataTransfer.effectAllowed = 'move';
    });
    control.addEventListener('dragend', () => {
      draggingOver?.classList.remove('fan-drop-target');
      draggingOver = null;
      dragged = null;
    });
    return control;
  });

  const lineControls = lines.map((line, index) => {
    const row = document.createElement('div');
    row.setAttribute('role','listitem');
    row.dataset.line = index;
    $(index < 5 ? 'stanza-one' : 'stanza-two').append(row);
    const control = button(row, 'fan-line-btn', () => chooseLine(index, held));
    control.innerHTML = `<span id="verse-${index}" class="fan-verse pline" lang="zh-CN" data-nopy data-read-style="verse" data-work="${verseStyle.work}">${verse(line)}</span><span id="tags-${index}" class="fan-tags"></span>`;
    control.setAttribute('aria-labelledby', `verse-${index} tags-${index}`);
    const translated = document.createElement('p');
    const note = document.createElement('p');
    note.className = 'fan-fine';
    row.append(translated, note);
    control.addEventListener('dragover', event => {
      if (dragged == null) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      draggingOver?.classList.remove('fan-drop-target');
      draggingOver = control;
      control.classList.add('fan-drop-target');
    });
    control.addEventListener('dragleave', event => {
      if (!control.contains(event.relatedTarget)) control.classList.remove('fan-drop-target');
    });
    control.addEventListener('drop', event => {
      if (dragged == null) return;
      event.preventDefault();
      control.classList.remove('fan-drop-target');
      chooseLine(index, dragged);
      dragged = null;
    });
    return control;
  });

  function renderMarkers() {
    markerButtons.forEach((control, index) => {
      control.setAttribute('aria-pressed', String(held === index));
      control.querySelector('.pline').textContent = L(markers[index].label);
    });
    lineControls.forEach((control, index) => {
      const attached = markers.filter((_, markerIndex) => placed[markerIndex] === index);
      control.querySelector('.fan-tags').innerHTML = attached.map(marker =>
        `<span class="fan-tag pline"><span class="fan-symbol" aria-hidden="true" data-noread>${marker.symbol}</span>${L(marker.label)}</span>`).join(' ');
    });
    markStatus();
  }

  function chooseLine(index, markerIndex) {
    stopRecitation();
    jump(frames[lines[index].frame].at, index);
    if (markerIndex == null) markerMessage = ui.scenePreview;
    else {
      placed[markerIndex] = index;
      held = null;
      markerMessage = ui.marked;
    }
    renderMarkers();
    if (evidenceLines.includes(index)) {
      evidenceIndex = index;
      renderEvidence();
    }
  }

  $('clear-marks').onclick = () => {
    placed.fill(null);
    held = null;
    markerMessage = ui.empty;
    renderMarkers();
  };

  const evidenceLines = [2, 5];
  let evidenceIndex = evidenceLines[0];
  const evidenceButtons = evidenceLines.map(index => {
    const sound = index === evidenceLines[0];
    const control = button($('evidence'), 'fan-evidence-card', () => chooseLine(index, null));
    const diagram = sound ? 'M6 16q8-10 16 0M3 11q11-14 22 0M46 16q8-10 16 0m-19-5q11-14 22 0M29 23v-9h10v9Zm-2-9h14l-7-5Z' :
      'M3 13h15q0 8-7.5 8T3 13Zm18 4h23m-4-3 4 3-4 3M51 16l7-6 7 6m-12-1v7h10v-7';
    control.innerHTML = `<svg viewBox="0 0 68 27" aria-hidden="true"><path d="${diagram}"/></svg><span class="pline"></span><span class="fan-verse pline" lang="zh-CN" data-nopy data-read-style="verse" data-work="${verseStyle.work}">${verse(lines[index])}</span>`;
    return control;
  });
  const evidenceNote = document.createElement('p');
  evidenceNote.className = 'fan-evidence-note';
  $('evidence').append(evidenceNote);

  function renderEvidence() {
    evidenceButtons.forEach((control, index) => {
      control.querySelector('.pline').textContent = L(index === 0 ? frames[1].title : ui.cupAndHome);
      control.setAttribute('aria-pressed', String(evidenceLines[index] === evidenceIndex));
    });
    evidenceNote.textContent = L(frames[lines[evidenceIndex].frame].note);
  }

  let reciting = false;
  let reciteFailed = false;
  let recitationIndex = -1;
  let recitationToken = 0;
  let speechFallback = 0;

  function renderRecite() {
    $('recite').textContent = L(reciting ? ui.stop : ui.recite);
    $('recite-note').textContent = reciteFailed ? L(ui.noSpeech) : '';
    lineControls.forEach((control, index) => control.classList.toggle('fan-reciting', index === recitationIndex));
  }

  function stopRecitation() {
    if (!reciting) return;
    reciting = false;
    recitationToken++;
    clearTimeout(speechFallback);
    recitationIndex = -1;
    Lab.stopSpeech();
    renderRecite();
  }

  function readLine(index) {
    if (!reciting) return;
    if (index >= lines.length) { stopRecitation(); return; }
    const token = recitationToken;
    recitationIndex = index;
    selectedLine = index;
    time = frames[lines[index].frame].at;
    renderTime(true);
    renderRecite();
    const failed = () => {
      reciteFailed = true;
      stopRecitation();
    };
    if (!window.speechSynthesis) speechFallback = setTimeout(failed, 3000);
    const speech = Lab.speak(lines[index].source, { lang:'zh', inner:true, onend: ok => {
      if (!reciting || token !== recitationToken) return;
      clearTimeout(speechFallback);
      if (ok) readLine(index + 1);
      else failed();
    } });
    if (!speech && reciting) failed();
  }

  $('recite').onclick = () => {
    if (reciting) { stopRecitation(); return; }
    pause();
    reciteFailed = false;
    reciting = true;
    readLine(0);
  };

  let pauseMode = 0;
  let pauseRequest = 0;
  let pauseStart = 0;
  let versionIndex = 0;
  const pauseStage = $('pause-stage');
  const pauseReplay = $('pause-replay');
  const replayLabel = { en:pauseReplay.textContent, zh:pauseReplay.dataset.zh };
  const pauseButtons = pauses.map((_, index) => button($('pause-options'), 'fan-btn pline', () => selectPause(index)));
  const versionButtons = versions.map((_, index) => button($('versions'), 'fan-btn pline', () => { versionIndex = index; renderVersion(); }));

  function pauseVisual(phase, progress) {
    const focus = phase === 'ready' ? (pauseMode === 0 ? 'together' : 'hair') :
      phase === 'after' ? (pauseMode === 0 ? 'together' : 'tear') :
      phase === 'hold' && pauseMode === 1 ? 'hair' : 'neither';
    if (pauseStage.dataset.phase !== phase) pauseStage.dataset.phase = phase;
    if (pauseStage.dataset.focus !== focus) pauseStage.dataset.focus = focus;
    $('pause-progress').style.transform = `scaleX(${progress})`;
  }

  function stopPause() {
    cancelAnimationFrame(pauseRequest);
    pauseRequest = 0;
    pauseVisual('ready', 0);
    pauseReplay.textContent = L(replayLabel);
  }

  function selectPause(index) {
    const replay = !!pauseRequest;
    pauseMode = index;
    stopPause();
    renderPause();
    if (replay) startPause();
  }

  function renderPause() {
    const bar = `<span class="fan-pause-bar" role="separator" aria-label="${L(ui.longPause)}"></span>`;
    const awake = verse(lines[8]);
    const finalLine = lines[9];
    const before = pauseMode === 0 ? awake : awake + verse(finalLine, 0, 4);
    const after = pauseMode === 0 ? verse(finalLine) : verse(finalLine, 4);
    $('pause-line').innerHTML = `<span data-phrase="before">${before}</span>${bar}<span data-phrase="after">${after}</span>`;
    $('pause-before').textContent = L(pauses[pauseMode].before);
    $('pause-after').textContent = L(pauses[pauseMode].after);
    $('pause-note').textContent = L(pauses[pauseMode].note);
    pauseButtons.forEach((control, index) => {
      control.textContent = L(pauses[index].label);
      control.setAttribute('aria-pressed', String(index === pauseMode));
    });
    pauseReplay.textContent = L(pauseRequest ? ui.stopPause : replayLabel);
  }

  // A short visual reading: 280 ms per character, with a longer breath between the two phrases.
  function tickPause(now) {
    const elapsed = now - pauseStart;
    const holdStarts = (pauseMode === 0 ? 3 : 7) * 280;
    const holdEnds = holdStarts + 900;
    const end = 10 * 280 + 900;
    if (elapsed >= end) { stopPause(); return; }
    const phase = elapsed < holdStarts ? 'before' : elapsed < holdEnds ? 'hold' : 'after';
    const stepped = phase === 'before' ? 0 : phase === 'hold' ? holdStarts / end : holdEnds / end;
    pauseVisual(phase, reducedMotion.matches ? stepped : elapsed / end);
    pauseRequest = requestAnimationFrame(tickPause);
  }

  function startPause() {
    pauseStart = performance.now();
    tickPause(pauseStart);
    pauseReplay.textContent = L(ui.stopPause);
  }

  pauseReplay.onclick = () => { if (pauseRequest) stopPause(); else startPause(); };
  $('pause-reset').onclick = () => { stopPause(); selectPause(0); };

  function renderVersion() {
    $('translation-line').textContent = versions[versionIndex].quote;
    $('translation-note').textContent = L(versions[versionIndex].note);
    versionButtons.forEach((control, index) => {
      control.textContent = L(versions[index].label);
      control.setAttribute('aria-pressed', String(index === versionIndex));
    });
  }

  function renderPinyin() {
    const switcher = document.querySelector('.lab-py');
    const enabled = switcher?.getAttribute('aria-pressed') !== 'false';
    main.classList.toggle('fan-pinyin', Lab.lang === 'zh' && enabled);
  }

  function connectPinyin() {
    const nav = document.querySelector('.lab-nav');
    if (!nav) return;
    new MutationObserver(renderPinyin).observe(nav, { subtree:true, childList:true, attributes:true, attributeFilter:['aria-pressed'] });
    renderPinyin();
  }

  function localizeNav() {
    const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (crumb && topic && !Lab.topic) {
      const name = crumb.querySelector('.t') || document.createElement('span');
      name.className = 't';
      name.textContent = `/ ${L(topic)}`;
      crumb.append(name);
      document.title = `${L(topic)} · ${L(Lab.UI.home)}`;
    }
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', L(Lab.UI.home));
    crumb?.querySelector('a')?.setAttribute('aria-label', L(Lab.subject));
    document.querySelector('.lab-lang [data-lang="en"]')?.setAttribute('aria-label', Lab.lang === 'zh' ? '英语' : 'English');
    document.querySelector('.lab-lang [data-lang="zh"]')?.setAttribute('aria-label', Lab.lang === 'zh' ? '中文' : 'Chinese');
    const footer = document.querySelector('.lab-footer p');
    if (footer) footer.textContent = L(ui.standard);
  }

  Lab.quiz($('quiz'), quiz, { count:quiz.length });
  const quizFeedback = $('quiz').querySelector('.feedback');
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.setAttribute('aria-atomic', 'true');
  const question = $('quiz').querySelector('.qtext');
  const nextQuestion = $('quiz').querySelector('.qnext');
  question.tabIndex = -1;
  nextQuestion.classList.add('pline');
  nextQuestion.addEventListener('click', () => question.focus());
  $('quiz').addEventListener('click', event => {
    if (!event.target.closest('.opt')) return;
    renderQuizFeedback();
    if (event.detail === 0 && !nextQuestion.style.display) nextQuestion.focus();
  });

  function renderQuizFeedback() {
    // The shared quiz supplies exactly these words. Read the repeated prefix and answer as separate clips.
    const value = quizFeedback.textContent;
    if (!value) return;
    const wrong = L(Lab.UI.wrong);
    const incorrect = value.startsWith(wrong);
    const result = document.createElement('span');
    result.className = 'pline';
    result.textContent = incorrect ? wrong : value;
    quizFeedback.replaceChildren(result);
    if (incorrect) {
      const answer = document.createElement('span');
      answer.className = 'pline';
      answer.textContent = value.slice(wrong.length);
      quizFeedback.append(answer);
    }
  }

  Lab.onLang(() => {
    localizeNav();
    for (const [id, label] of [['score',ui.score], ['markers',ui.markerGroup], ['pause-options',ui.pauseGroup],
      ['pause-images',ui.pauseImages], ['versions',ui.versionGroup]]) $(id).setAttribute('aria-label', L(label));
    $('fan-portrait').alt = L(ui.portrait);
    cueButtons.forEach((control, index) => { control.querySelector('.pline').textContent = L(frames[index].label); });
    lineControls.forEach((control, index) => {
      const [translation, note] = control.parentElement.querySelectorAll('p');
      translation.textContent = L(lines[index].translation);
      note.textContent = L(lines[index].note);
    });
    renderPinyin();
    renderTime(true);
    renderControls();
    renderMarkers();
    renderEvidence();
    renderRecite();
    renderPause();
    renderVersion();
    renderQuizFeedback();
  });

  const pairs = entries => entries.flatMap(entry => [[entry.en,'en'], [entry.zh,'zh']]);
  const original = lines.map(line => [line.source, 'zh', verseStyle]);
  const feedback = [Lab.UI.right, Lab.UI.wrong, Lab.UI.again, Lab.UI.nextQ].map(entry => ({
    en:entry.en.replace(/^[✅❌]\s*|\s*▶$/gu, ''),
    zh:entry.zh.replace(/^[✅❌]\s*|\s*▶$/gu, '')
  }));
  const accessibleNames = new Set([ui.score, ui.markerGroup, ui.pauseGroup, ui.pauseImages, ui.longPause, ui.versionGroup, ui.portrait]);
  const quizWords = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  const poolWords = new Set(quizWords);
  Lab.readAll(() => [
    ...pairs([...staticWords, ...navWords, ...words.filter(entry => !accessibleNames.has(entry) && !poolWords.has(entry)), ...feedback]),
    ...original,
    [lines[8].source + lines[9].source, 'zh', verseStyle],
    ...versions.map(version => [version.quote, 'en'])
  ]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(pairs(quizWords));
  }

  Lab.ready(() => {
    connectPinyin();
    const visibility = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        if (autoplay) play();
      } else if (playing) pause();
    }, { threshold:0.15 });
    visibility.observe(landscape);
    const pauseVisibility = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && pauseRequest) stopPause();
    });
    pauseVisibility.observe($('pause-lab'));
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      if (playing) pause();
      if (pauseRequest) stopPause();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (reciting) stopRecitation();
      if (pauseRequest) stopPause();
      if (held != null) {
        held = null;
        markerMessage = ui.cancelled;
        renderMarkers();
      }
    }, true);
    reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) pause(); renderTime(); });
  });
})();
