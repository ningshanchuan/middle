(() => {
  const {pair, roles, scripts, archive, labels, questions} = window.SpeechLesson;
  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const media = name => 'yw-speech-studio/' + name;
  const clock = time => Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');
  const join = (parts, lang = Lab.lang) => parts.map(part => part[lang]).join(lang === 'zh' ? '' : ' ');
  const wholeCard = parts => pair(join(parts, 'en'), join(parts, 'zh'));
  const activeAt = (timeline, t) => timeline.findLast(entry => entry.start <= t) || timeline[0];
  const clamp = (value, max) => Math.max(0, Math.min(value, max));
  const update = (node, text) => {
    // Remember the text separately so shared pinyin ruby does not trigger extra redraws.
    if (node.dataset.rendered === text) return;
    node.dataset.rendered = text;
    node.textContent = text;
  };
  const say = (id, text) => update($(id), L(text));
  function button(id, handler) { $(id).addEventListener('click', handler); }

  function showOnArrival(node, show) {
    let timer;
    const observer = new IntersectionObserver(([entry]) => {
      clearTimeout(timer);
      if (!entry.isIntersecting) return;
      timer = setTimeout(() => {
        cancel();
        if (!motion.matches) show();
      }, 380);
    }, {threshold: .4});
    function cancel() {
      clearTimeout(timer);
      observer.disconnect();
    }
    if (!motion.matches) observer.observe(node);
    return cancel;
  }

  function archivePlayer(stopStudio) {
    const audio = new Audio(media('rice-excerpt.mp3'));
    audio.preload = 'auto';
    const seek = $('archiveSeek');
    const wave = $('archiveWave');
    const {duration, amplitudes} = window.SpeechArchiveTrack;
    let viewing = false, preview = !motion.matches, playing = false, loading = false, failed = false;
    let position = 0, previousTick = 0, frame = 0, intent = 0, cueKey = '', waveHead = -1;
    seek.max = Math.ceil(duration * 10) / 10;
    const bars = amplitudes.map(amplitude => {
      const bar = document.createElement('i');
      bar.style.setProperty('--amp', (8 + amplitude * 90) + '%');
      wave.append(bar);
      return bar;
    });
    const rows = archive.map(entry => {
      const li = document.createElement('li');
      const jump = document.createElement('button');
      const beatItem = document.createElement('li');
      const beat = document.createElement('button');
      beat.type = 'button';
      beat.addEventListener('click', () => go(entry.start));
      beatItem.append(beat);
      $('archiveBeats').append(beatItem);
      const time = document.createElement('time');
      const line = document.createElement('span');
      time.setAttribute('aria-hidden', 'true');
      time.textContent = clock(entry.start);
      jump.type = 'button';
      jump.className = 'archive-jump';
      jump.append(time, line);
      jump.addEventListener('click', () => {
        go(entry.start);
        $('archivePlay').focus({preventScroll: true});
        $('archiveDesk').scrollIntoView({block: 'nearest', behavior: motion.matches ? 'instant' : 'smooth'});
      });
      li.append(jump);
      $('archiveRows').append(li);
      return {entry, jump, line, beat};
    });

    function renderLine(line, entry) {
      const text = L(entry.text);
      const key = L(entry.emphasis);
      const at = key ? text.lastIndexOf(key) : -1;
      if (at < 0) {
        line.textContent = text;
        return;
      }
      const mark = document.createElement('strong');
      mark.className = 'key';
      mark.textContent = key;
      line.replaceChildren(text.slice(0, at), mark, text.slice(at + key.length));
    }
    function draw() {
      const entry = activeAt(archive, position);
      const nextKey = Lab.lang + ':' + entry.start;
      if (nextKey !== cueKey) {
        cueKey = nextKey;
        renderLine($('archiveLine'), entry);
        say('archiveCue', entry.cue);
        for (const row of rows) {
          const current = row.entry === entry ? 'step' : 'false';
          row.jump.setAttribute('aria-current', current);
          row.beat.setAttribute('aria-current', current);
        }
      }
      const head = Math.floor(position / duration * bars.length);
      if (head !== waveHead) {
        waveHead = head;
        bars.forEach((bar, index) => {
          bar.classList.toggle('heard', index < head);
          bar.classList.toggle('head', index === head);
        });
      }
      seek.value = position;
      const time = clock(position) + ' / ' + clock(duration);
      update($('archiveTime'), time);
      if (seek.getAttribute('aria-valuetext') !== time) seek.setAttribute('aria-valuetext', time);
    }
    function updateControls() {
      say('archivePlay', playing || loading ? labels.archivePause : labels.archivePlay);
      say('archivePreview', preview ? labels.previewPause : labels.previewStart);
      say('archiveStatus', preview ? labels.archiveSilent : loading ? labels.archiveLoading : playing ? labels.archivePlaying :
        failed ? labels.archiveError : position >= duration - .05 ? labels.archiveEnd : position ? labels.archivePaused : labels.archiveReady);
    }
    function tick(now) {
      frame = 0;
      if (playing && Lab.speaking()) return pause();
      if (playing) position = clamp(audio.currentTime, duration);
      else if (preview && viewing) position = (position + (previousTick ? Math.min(now - previousTick, 100) / 1000 : 0)) % duration;
      previousTick = now;
      draw();
      schedule();
    }
    function schedule() {
      if (playing || (preview && viewing)) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else previousTick = 0;
    }
    function go(t) {
      preview = false;
      position = clamp(t, duration);
      if (!failed) audio.currentTime = position;
      draw();
      updateControls();
    }
    function pause() {
      intent++;
      if (playing) position = clamp(audio.currentTime, duration);
      playing = loading = false;
      audio.pause();
      draw();
      updateControls();
    }
    async function play(restart = false) {
      stopStudio();
      Lab.stopSpeech();
      const start = restart || preview || position >= duration - .08 ? 0 : position;
      if (failed && audio.error) audio.load();
      failed = false;
      go(start);
      const token = ++intent;
      loading = true;
      updateControls();
      try {
        await audio.play();
        if (token !== intent) return;
        playing = true;
        loading = false;
        schedule();
      } catch {
        if (token !== intent) return;
        playing = loading = false;
        failed = true;
      }
      updateControls();
    }
    seek.addEventListener('input', () => go(Number(seek.value)));
    audio.addEventListener('ended', () => {
      playing = false;
      position = duration;
      draw();
      updateControls();
    });
    audio.addEventListener('error', () => { failed = true; pause(); });
    button('archivePlay', () => playing || loading ? pause() : play());
    button('archiveReplay', () => play(true));
    button('archivePreview', () => {
      if (preview) preview = false;
      else {
        pause();
        if (position >= duration - .05) position = 0;
        preview = true;
        previousTick = 0;
      }
      draw();
      schedule();
      updateControls();
    });
    new IntersectionObserver(([entry]) => {
      viewing = entry.isIntersecting;
      if (!viewing) previousTick = 0;
      schedule();
    }).observe($('archiveDesk'));
    motion.addEventListener('change', () => {
      if (motion.matches && preview) {
        preview = false;
        draw();
        updateControls();
      }
    });
    Lab.onLang(() => {
      $('ricePhoto').alt = L(labels.riceAlt);
      $('copyPhoto').alt = L(labels.copyAlt);
      $('archiveBeats').setAttribute('aria-label', L(labels.archiveBeats));
      const longest = field => archive.reduce((a, b) => L(a[field]).length >= L(b[field]).length ? a : b);
      renderLine($('archiveLongest'), longest('text'));
      say('archiveCueReserve', longest('cue').cue);
      rows.forEach(({entry, line, beat}) => {
        update(line, L(entry.text));
        update(beat, L(entry.beat));
      });
      draw();
      updateControls();
    });
    return {pause};
  }

  function rehearsalPlayer(stopArchive) {
    const sequence = ['hook', 'point', 'example', 'close'];
    const select = $('audience'), selectVisual = $('visualPick'), cards = $('scriptCards'), seek = $('studioSeek');
    const exhibit = $('exhibit'), shadow = $('shadowDistance');
    const shadowLabels = [labels.shadowFar, labels.shadowMiddle, labels.shadowNear];
    const recording = {};
    let current = {order: sequence.slice(), audience: 'families', visual: 'motion', clear: false, marks: {}};
    let saved, comparing = false, selected = 'example', dragId;
    let timeline, duration = 0, position = 0, running = false, starting = false, mute = false, failed = false;
    let browserAudio, anchor, frame = 0, runId = 0, hasPlayed = false, notice, shadowPosition = 0;
    const sources = new Set();
    const draft = () => comparing ? saved : current;
    const markedIndex = (id, state) => state.marks[id]?.target ?? 1;
    const phraseMarks = (state, id, index) => state.marks[id]?.phrases?.[index] || {};
    const markedPhrase = state => scripts[keyFor(selected, state)][markedIndex(selected, state)];
    const keyFor = (id, state) => {
      if (id === 'hook') return state.audience + 'Hook';
      if (id === 'close') return state.audience + 'Close';
      return id === 'example' ? (state.clear ? 'clear' : 'dense') : id;
    };
    const voicePath = lang => media('rehearsal-' + lang + '.mp3');

    function drawShadow(value) {
      shadow.value = value;
      exhibit.style.setProperty('--shadow-position', String(value));
      const text = L(shadowLabels[value]);
      update($('shadowValue'), text);
      if (shadow.getAttribute('aria-valuetext') !== text) shadow.setAttribute('aria-valuetext', text);
    }
    const stopIntro = showOnArrival(exhibit, () => {
      if (draft().visual === 'motion' && !hasPlayed) {
        shadowPosition = 2;
        drawShadow(shadowPosition);
      }
    });
    shadow.addEventListener('focus', stopIntro);
    shadow.addEventListener('input', () => {
      stopIntro();
      shadowPosition = Number(shadow.value);
      if (running || starting) stop();
      hasPlayed = false;
      position = 0;
      view(position);
    });

    function buildTimeline() {
      let start = 0;
      timeline = [];
      const state = draft();
      const {order} = state;
      for (const id of order) {
        const name = keyFor(id, state);
        const pastExample = order.indexOf(id) > order.indexOf('example');
        scripts[name].forEach((phrase, index) => {
          const {stress: emphasis, pause} = phraseMarks(state, id, index);
          const rate = emphasis ? .86 : 1;
          const track = window.SpeechTracks?.[Lab.lang]?.[name + ':' + index];
          const clipLength = track?.[1] ?? (L(phrase).length / (Lab.lang === 'zh' ? 4 : 14) + .4);
          const shadowSize = pastExample || (id === 'example' && index > 0) ? 2 : 0;
          timeline.push({id, phrase, start, emphasis, track, rate, clipLength, shadowSize});
          start += clipLength / rate;
          if (pause) {
            timeline.push({id, phrase, start, hold: true, shadowSize});
            start += .85;
          }
          start += index === 2 ? .43 : .10;
        });
      }
      duration = start;
      seek.max = Math.ceil(duration * 10) / 10;
    }
    function view(t) {
      const entry = activeAt(timeline, t);
      const {visual} = draft();
      const ended = t >= duration - .015;
      let line = entry.phrase, cue = labels.stagePreview;
      if (!hasPlayed) line = markedPhrase(draft());
      else if (ended) cue = labels.stageDone;
      else if (entry.hold) cue = labels.stageHolding;
      else if (entry.emphasis) cue = labels.stageStressed;
      else if (running) cue = mute || failed ? labels.stageSilent : labels.stageSpeaking;
      else cue = labels.stagePaused;
      say('stageLine', line);
      say('stageCue', cue);
      if (exhibit.dataset.visual !== visual) {
        exhibit.dataset.visual = visual;
        $('shadowControls').hidden = visual !== 'motion';
      }
      say('exhibitCaption', {motion: labels.shadowCaption, poster: labels.posterCaption, none: labels.emptyCaption}[visual]);
      drawShadow(hasPlayed ? entry.shadowSize : shadowPosition);
      const time = clock(t) + ' / ' + clock(duration);
      update($('studioTime'), time);
      seek.value = t;
      if (seek.getAttribute('aria-valuetext') !== time) seek.setAttribute('aria-valuetext', time);
      for (const card of cards.children) card.dataset.playing = String(hasPlayed && !ended && card.dataset.card === entry.id);
    }
    function updateTransport() {
      say('studioPlay', running || starting ? labels.stagePause : labels.stagePlay);
      say('studioMute', mute ? labels.soundOff : labels.soundOn);
      $('studioMute').setAttribute('aria-pressed', String(mute));
      if (starting) {
        say('stageCue', labels.stageLoading);
        say('studioStatus', labels.stageLoading);
      }
      else if (failed) say('studioStatus', labels.stageError);
      else say('studioStatus', notice || (comparing ? labels.viewingSaved : ''));
    }
    function nowPosition() {
      if (!running) return position;
      return clamp(anchor.position + (anchor.audio ? browserAudio.currentTime : performance.now() / 1000) - anchor.time, duration);
    }
    function stop() {
      runId++;
      position = nowPosition();
      running = starting = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      for (const source of sources) source.stop();
      sources.clear();
      if (timeline) view(position);
      updateTransport();
    }
    function drawframe() {
      if (!mute && Lab.speaking()) return stop();
      position = nowPosition();
      view(position);
      if (position < duration) frame = requestAnimationFrame(drawframe);
      else stop();
    }
    async function loadVoice(lang) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      browserAudio ||= new AudioEngine();
      // Resume in the playback gesture. Cache decoded audio so comparison starts instantly.
      const resumed = browserAudio.resume();
      recording[lang] ||= fetch(voicePath(lang)).then(response => {
        if (!response.ok) throw new Error('Rehearsal audio request failed');
        return response.arrayBuffer();
      }).then(buffer => browserAudio.decodeAudioData(buffer)).catch(error => {
        delete recording[lang];
        throw error;
      });
      const [, buffer] = await Promise.all([resumed, recording[lang]]);
      return buffer;
    }
    async function play() {
      stopIntro();
      stopArchive();
      Lab.stopSpeech();
      if (position >= duration - .02) position = 0;
      const token = ++runId;
      starting = true;
      failed = false;
      updateTransport();
      let buffer;
      if (!mute) {
        try { buffer = await loadVoice(Lab.lang); }
        catch { if (token === runId) failed = true; }
      }
      if (token !== runId) return;
      starting = false;
      hasPlayed = running = true;
      anchor = {audio: Boolean(buffer), time: buffer ? browserAudio.currentTime + .045 : performance.now() / 1000, position};
      if (buffer) {
        for (const entry of timeline) {
          if (!entry.track || entry.start + entry.clipLength / entry.rate <= position) continue;
          const offset = Math.max(0, position - entry.start) * entry.rate;
          const source = browserAudio.createBufferSource();
          const gain = browserAudio.createGain();
          source.buffer = buffer;
          source.playbackRate.value = entry.rate;
          gain.gain.value = entry.emphasis ? .97 : .70;
          source.connect(gain).connect(browserAudio.destination);
          source.onended = () => { sources.delete(source); source.disconnect(); gain.disconnect(); };
          source.start(anchor.time + Math.max(0, entry.start - position), entry.track[0] + offset, entry.clipLength - offset);
          sources.add(source);
        }
      }
      updateTransport();
      if (!buffer) view(position);
      frame = requestAnimationFrame(drawframe);
    }
    function seekTo(t) {
      stopIntro();
      const resume = running || starting;
      stop();
      hasPlayed = true;
      position = clamp(t, duration);
      view(position);
      if (resume && position < duration - .02) play();
    }
    function changed(message) {
      stop();
      failed = false;
      notice = message;
      position = 0;
      hasPlayed = false;
      render();
    }
    function move(id, target, focusSelector) {
      if (comparing || id === target) return;
      const from = current.order.indexOf(id), to = current.order.indexOf(target);
      current.order.splice(from, 1);
      current.order.splice(to, 0, id);
      selected = id;
      changed(labels.moved);
      if (focusSelector) {
        const card = cards.querySelector('[data-card="' + id + '"]');
        (card.querySelector(focusSelector) || card.querySelector('.card-pick')).focus();
      }
    }
    function moveButton(id, earlier, adjacent) {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'speech-button';
      node.textContent = earlier ? '↑' : '↓';
      node.dataset.move = earlier ? 'earlier' : 'later';
      node.setAttribute('aria-label', L(earlier ? labels.earlier : labels.later) + ' · ' + L(roles[id]));
      node.disabled = comparing || !adjacent;
      node.onclick = () => move(id, adjacent, '[data-move="' + node.dataset.move + '"]:enabled');
      return node;
    }
    function renderCards(state) {
      cards.replaceChildren();
      for (const [index, id] of state.order.entries()) {
        const parts = scripts[keyFor(id, state)];
        const li = document.createElement('li');
        li.dataset.card = id;
        li.dataset.selected = String(selected === id);
        li.draggable = !comparing;
        const pick = document.createElement('button');
        pick.type = 'button';
        pick.className = 'card-pick';
        pick.setAttribute('aria-pressed', String(selected === id));
        pick.textContent = L(roles[id]);
        pick.onclick = () => {
          selected = id;
          for (const card of cards.children) {
            const active = card.dataset.card === selected;
            card.dataset.selected = String(active);
            card.querySelector('.card-pick').setAttribute('aria-pressed', String(active));
          }
          renderEditor();
          view(position);
        };
        const order = document.createElement('div');
        order.className = 'card-order';
        order.append(moveButton(id, true, state.order[index - 1]), moveButton(id, false, state.order[index + 1]));
        const text = document.createElement('p');
        text.className = 'script-text';
        text.dataset.lineText = '';
        const chosen = markedIndex(id, state);
        const space = Lab.lang === 'en' ? ' ' : '';
        parts.forEach((part, index) => {
          if (index) text.append(space);
          const {stress, pause} = phraseMarks(state, id, index);
          const phrase = document.createElement(stress ? 'strong' : 'span');
          phrase.classList.toggle('focus', index === chosen);
          phrase.classList.toggle('stress', Boolean(stress));
          phrase.textContent = L(part);
          text.append(phrase);
          if (pause) {
            const slash = document.createElement('span');
            slash.setAttribute('aria-hidden', 'true');
            slash.textContent = ' /';
            text.append(slash);
          }
        });
        li.append(pick, order, text);
        cards.append(li);
      }
    }
    function renderEditor() {
      const state = draft(), marks = phraseMarks(state, selected, markedIndex(selected, state));
      say('focusLine', markedPhrase(state));
      $('markPhrase').value = markedIndex(selected, state);
      say('pauseMark', marks.pause ? labels.pauseOn : labels.pauseAdd);
      say('stressMark', marks.stress ? labels.stressOn : labels.stressAdd);
      $('pauseMark').setAttribute('aria-pressed', String(Boolean(marks.pause)));
      $('stressMark').setAttribute('aria-pressed', String(Boolean(marks.stress)));
      say('rewrite', state.clear ? labels.rewriteDense : labels.rewriteClear);
      say('rewriteTip', state.clear ? labels.tipClear : labels.tipDense);
      say('visualNote', {motion: labels.visualMotion, poster: labels.visualPoster, none: labels.visualNone}[state.visual]);
      say('purpose', state.audience === 'families' ? labels.purposeFamilies : labels.purposeGuides);
      say('compareTake', comparing ? labels.compareCurrent : labels.compareSaved);
      $('compareTake').disabled = !saved;
      for (const id of ['pauseMark', 'stressMark', 'rewrite', 'saveTake', 'audience', 'visualPick', 'markPhrase']) $(id).disabled = comparing;
      select.value = state.audience;
      selectVisual.value = state.visual;
    }
    function render() {
      buildTimeline();
      renderCards(draft());
      renderEditor();
      view(position);
      updateTransport();
    }
    function mark(type) {
      const target = markedIndex(selected, current);
      const card = current.marks[selected] ||= {};
      const phrases = card.phrases ||= {};
      const marks = phrases[target] ||= {};
      marks[type] = !marks[type];
      changed();
    }
    button('pauseMark', () => mark('pause'));
    button('stressMark', () => mark('stress'));
    button('rewrite', () => {
      current.clear = !current.clear;
      selected = 'example';
      changed();
    });
    button('studioPlay', () => running || starting ? stop() : play());
    button('studioRestart', () => { stop(); position = 0; play(); });
    button('studioMute', () => {
      const resume = running || starting;
      stop();
      mute = !mute;
      failed = false;
      updateTransport();
      if (resume) play();
    });
    button('saveTake', () => { saved = structuredClone(current); notice = labels.takeSaved; renderEditor(); updateTransport(); });
    button('compareTake', () => {
      comparing = !comparing;
      changed(comparing ? labels.viewingSaved : labels.viewingCurrent);
    });
    select.addEventListener('change', () => { current.audience = select.value; changed(); });
    selectVisual.addEventListener('change', () => { current.visual = selectVisual.value; changed(); });
    $('markPhrase').addEventListener('change', event => {
      current.marks[selected] ||= {};
      current.marks[selected].target = Number(event.target.value);
      changed();
    });
    seek.addEventListener('input', () => seekTo(Number(seek.value)));
    function clearDrop() { for (const card of cards.children) delete card.dataset.drop; }
    cards.addEventListener('dragstart', event => {
      const card = event.target.closest('[data-card]');
      if (!card || comparing) return;
      dragId = card.dataset.card;
      event.dataTransfer.setData('text/plain', dragId);
      event.dataTransfer.effectAllowed = 'move';
    });
    cards.addEventListener('dragover', event => {
      const card = event.target.closest('[data-card]');
      if (!dragId || !card) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      clearDrop();
      card.dataset.drop = 'true';
    });
    cards.addEventListener('drop', event => {
      const target = event.target.closest('[data-card]');
      if (!dragId || !target) return;
      event.preventDefault();
      move(dragId, target.dataset.card);
      dragId = undefined;
      clearDrop();
    });
    cards.addEventListener('dragend', () => { dragId = undefined; clearDrop(); });
    Lab.onLang(() => {
      stop();
      position = 0;
      hasPlayed = false;
      render();
    });
    return {stop};
  }

  function bridgePlayer() {
    const bridge = $('bridgeDemo'), slider = $('bridgeLoad');
    const loadLabels = [labels.bridgeNoLoad, labels.bridgeOne, labels.bridgeTwo, labels.bridgeThree];
    function draw() {
      const load = Number(slider.value);
      bridge.dataset.load = load;
      bridge.style.setProperty('--load', String(load));
      update($('bridgeValue'), `${load}/3`);
      say('bridgeLine', loadLabels[load]);
      slider.setAttribute('aria-valuetext', L(loadLabels[load]));
      $('bridgeScript').setAttribute('aria-label', L(labels.bridgeScript));
    }
    const stopIntro = showOnArrival(bridge, () => {
      slider.value = 2;
      draw();
    });
    slider.addEventListener('focus', stopIntro);
    slider.addEventListener('input', () => { stopIntro(); draw(); });
    Lab.onLang(draw);
  }

  function lessonQuiz() {
    const host = $('speechQuiz');
    Lab.quiz(host, questions, {count: questions.length, pool: questions});
    const feedback = host.querySelector('.feedback');
    const prompt = host.querySelector('.qtext');
    const next = host.querySelector('.qnext');
    feedback.setAttribute('role', 'status');
    prompt.tabIndex = -1;
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      else if (event.target === next) prompt.focus();
    });
  }

  function readingRows(pairs) {
    return pairs.flatMap(text => ['en', 'zh'].map(lang => [text[lang], lang]));
  }
  Lab.ready(() => {
    const rehearsal = rehearsalPlayer(() => archiveControl.pause());
    const archiveControl = archivePlayer(() => rehearsal.stop());
    bridgePlayer();
    lessonQuiz();
    const staticText = node => pair(node.dataset.en ?? node.textContent.trim(), node.dataset.zh);
    const staticTexts = Array.from(document.querySelectorAll('main [data-zh]'), staticText);
    const title = document.querySelector('.speech-hero h1');
    const template = document.createElement('template');
    template.innerHTML = title.dataset.zhHtml;
    staticTexts.push(pair(title.textContent, template.content.textContent));
    for (const item of document.querySelectorAll('.speech-map li, .bridge-script li')) {
      staticTexts.push(wholeCard(Array.from(item.children, staticText)));
    }
    const studioTexts = Object.values(scripts).flatMap(parts => [wholeCard(parts), ...parts]);
    const arrowLabels = Object.values(roles).flatMap(role => [labels.earlier, labels.later].map(action =>
      pair(`${action.en} · ${role.en}`, `${action.zh} · ${role.zh}`)));
    const interactive = [...Object.values(labels), ...Object.values(roles), ...studioTexts,
      ...arrowLabels, ...archive.flatMap(entry => [entry.text, entry.cue, entry.beat])];
    const draft = $('newDraft');
    staticTexts.push(pair(draft.placeholder, draft.dataset.zhPlaceholder));
    Lab.readAll(() => readingRows([...staticTexts, ...interactive]));
    Lab.registerPool(() => readingRows(questions.flatMap(q => [q.q, ...q.options, q.explain,
      pair('Not quite. Answer: ' + q.options[q.answer].en, '不对，正确答案：' + q.options[q.answer].zh)])));
    const quizChrome = [pair('Correct!', '答对了！'), pair('Next question', '下一题'), pair('Play again ↺', '再来一轮 ↺')];
    const total = questions.length;
    for (let score = 0; score <= total; score++) {
      quizChrome.push(pair(`Finished! You got ${score} of ${total} right.`, `完成！你答对了 ${score} / ${total} 题。`));
      if (score) quizChrome.push(pair(`Question ${score} of ${total}`, `第 ${score} 题 / 共 ${total} 题`));
    }
    Lab.readAll(() => readingRows(quizChrome));
  });
})();
