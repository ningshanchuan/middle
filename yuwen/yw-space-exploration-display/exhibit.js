(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const say = text => Lab.L(text);
  const missionURL = 'https://www.cmse.gov.cn/fxrw/szwh/jchg_193/200809/t20080917_23552.html';
  const memoirURL = 'https://www.pep.com.cn/products/search/?cid=2,301,440';
  const sources = {
    memoir: { title: pair('First-person account', '第一人称回忆'), credit: pair('A Day in Space · Yang Liwei', '杨利伟《太空一日》'), url: memoirURL },
    mission: { title: pair('Mission record', '任务记录'), credit: pair('Shenzhou 5 mission summary · China Manned Space Agency', '中国载人航天工程网《神舟五号载人航天飞行任务基本情况》'), url: missionURL }
  };
  const route = [
    { value: pair('09:00', '09:00'), label: pair('October 15 · Beijing time', '10 月 15 日 · 北京时间'),
      detail: pair('The Long March 2F lifts off from Jiuquan Satellite Launch Center. Yang Liwei is aboard Shenzhou 5.', '长征二号F运载火箭从酒泉卫星发射中心升空。杨利伟乘坐神舟五号飞船。') },
    { value: pair('+200 s', '200 秒'), label: pair('Time since liftoff', '距发射的时间'),
      detail: pair('The fairing, a protective cover, comes away. Yang recalls sunlight pouring through the window.', '保护飞船的整流罩分离。杨利伟回忆，阳光照进了舷窗。') },
    { value: pair('343 km', '343 千米'), label: pair('Altitude after the orbit change', '变轨后的高度'),
      detail: pair('On its fifth trip around Earth, Shenzhou 5 changes its orbit to a circular path.', '神舟五号绕地球飞行到第 5 圈时，变轨进入圆轨道。') },
    { value: pair('06:23', '06:23'), label: pair('October 16 · Beijing time', '10 月 16 日 · 北京时间'),
      detail: pair('The capsule lands. The mission summary records 21 hours and 23 minutes of flight.', '返回舱着陆。任务记录记载，飞行历时 21 小时 23 分。') }
  ];

  const exhibits = {
    ascent: {
      phase: 1,
      memoir: { title: pair('A blink in sunlight', '阳光下的一次眨眼'),
        text: pair('Yang recalls blinking when sunlight poured through the window. People watching on the ground cheered.', '杨利伟回忆，阳光照进舷窗时，他眨了一下眼。地面大厅的人欢呼起来。') },
      mission: { title: pair('The fairing comes away', '整流罩分离'),
        text: pair('The mission record places fairing separation 200 seconds after liftoff.', '任务记录记载，整流罩在起飞 200 秒后分离。') },
      why: {
        memoir: pair('Visitors start with what Yang did when sunlight reached the cabin.', '参观者先读到阳光照进舱内时杨利伟的反应。'),
        mission: pair('Visitors start with the time of fairing separation.', '参观者先读到整流罩分离的时间。')
      }
    },
    orbit: {
      phase: 2,
      memoir: { title: pair('A curve in the window', '舷窗外的弧线'),
        text: pair('Yang Liwei recalls seeing Earth’s edge as an arc through the spacecraft window.', '杨利伟回忆，从飞船舷窗望出去，地球边缘呈弧形。') },
      mission: { title: pair('A circular path', '绕地球飞行的圆轨道'),
        text: pair('On its fifth orbit, Shenzhou 5 changed to a circular orbit 343 km above Earth.', '神舟五号在第 5 圈变轨，进入距地面 343 千米的圆轨道。') },
      why: {
        memoir: pair('Visitors start with Yang’s view. The second caption gives the orbit height.', '参观者先读杨利伟在舷窗外的所见，再看轨道高度。'),
        mission: pair('Visitors start with the height of the circular orbit.', '参观者先读到圆轨道的高度。')
      }
    }
  };

  const extracts = {
    flight: { quote: '“我的眼睛忍不住眨了一下。”', translation: '“I couldn’t help blinking.”',
      note: pair('Yang describes his reaction inside the spacecraft after the fairing separated.', '这是整流罩分离后，杨利伟在飞船里的反应。') },
    later: { quote: '“我激动得说不出任何话来。”', translation: '“I was too moved to say a word.”',
      note: pair('He describes his reaction when he watched the flight video after returning.', '这是杨利伟返回地球后，重看飞行录像时的感受。') }
  };

  const labels = {
    playFlight: pair('Play flight', '播放飞行路线'), pauseFlight: pair('Pause flight', '暂停飞行路线'),
    play: pair('Play visitor tour', '播放参观导览'), pause: pair('Pause tour', '暂停导览'), resume: pair('Resume tour', '继续导览'),
    first: pair('First stop.', '第一站。'), second: pair('Second stop.', '第二站。'),
    paused: pair('Tour paused.', '导览已暂停。'), finished: pair('Tour complete. Both records are on the display.', '导览结束。展板上有两份记录。'),
    draft: pair('Your draft', '自写图注'), model: pair('Model caption', '参考图注'),
    draftFirst: pair('Visitors start with your draft caption.', '参观者先读你写的图注。'),
    read: pair('Read caption', '朗读图注'), noSpeech: pair('Read-aloud is unavailable for this caption.', '这条图注暂时无法朗读。'),
    placed: pair('Draft placed on the orbit display.', '草稿已放上轨道展板。'),
    blank: pair('Write a caption to place it on the display.', '先写一句图注，再放上展板。'),
    example: pair('Sample caption added to the draft.', '参考图注已填入草稿。'),
    starting: pair('Waiting for microphone permission.', '正在等待麦克风授权。'),
    canceled: pair('Recording canceled.', '录音已取消。'),
    recording: pair('Recording in progress.', '正在录音。'), practice: pair('The practice timer is running.', '练习计时中。'),
    unavailable: pair('Microphone recording is unavailable. You can use the practice timer.', '麦克风录音不可用。可以使用练习计时。'),
    denied: pair('The microphone did not open. You can use the practice timer.', '未能开启麦克风。可以使用练习计时。'),
    saving: pair('Preparing the recording.', '正在生成录音。'), recorded: pair('The recording is ready to play.', '录音已完成，可以试听。'),
    practiceDone: pair('Practice time is shown above.', '练习时长见上方。'),
    failed: pair('The recording could not be completed.', '录音未能完成。'),
    audioFailed: pair('Playback failed. Download the recording to try another player.', '试听失败。可以下载录音，用其他播放器播放。'),
    deleted: pair('Recording deleted.', '录音已删除。'),
    playTake: pair('Play recording', '试听录音'), pauseTake: pair('Pause recording', '暂停试听')
  };

  const badDraft = pair('Every astronaut sees the same view of Earth that Yang saw.', '每位航天员看到的地球都和杨利伟看到的一样。');
  const drafts = { ...badDraft };
  const applied = { en: '', zh: '' };
  const phaseButtons = [...document.querySelectorAll('button[data-phase]')];
  const audienceButtons = [...document.querySelectorAll('button[data-audience]')];
  const timeButtons = [...document.querySelectorAll('button[data-time]')];
  const startPhase = 1;
  const flightMs = 6200;
  const tourMs = 9000;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { phase: startPhase, audience: 'ascent', order: ['memoir', 'mission'], dual: false, time: 'flight', draftStatus: null };
  const flight = { timer: 0, until: 0, remaining: flightMs, playing: false, visited: false };
  const tour = { index: -1, timer: 0, until: 0, remaining: tourMs, mode: 'idle', speech: 0, speechStatus: null };

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function toggle(buttons, key, value) {
    buttons.forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset[key] === String(value)));
      b.setAttribute('aria-label', Lab.lang === 'zh' ? b.dataset.zh : b.dataset.en || b.textContent);
    });
  }

  function renderRoute() {
    const phase = route[state.phase];
    $('routeTrack').dataset.phase = state.phase;
    $('flightScene').dataset.phase = state.phase;
    toggle(phaseButtons, 'phase', state.phase);
    const title = phaseButtons[state.phase].getAttribute('aria-label');
    $('sceneTitle').textContent = title;
    if (Number($('flightScrub').value) !== state.phase) $('flightScrub').value = state.phase;
    $('flightScrub').setAttribute('aria-valuetext', `${title}, ${say(phase.value)}`);
    $('playFlight').textContent = say(flight.playing ? labels.pauseFlight : labels.playFlight);
    $('routeValue').textContent = say(phase.value);
    $('routeLabel').textContent = say(phase.label);
    $('routeDetail').textContent = say(phase.detail);
  }

  function pauseFlight() {
    if (!flight.playing) return;
    clearTimeout(flight.timer);
    flight.remaining = Math.max(0, flight.until - performance.now());
    flight.playing = false;
    renderRoute();
  }

  function selectPhase(index, announce = true) {
    flight.visited = true;
    pauseFlight();
    flight.remaining = flightMs;
    state.phase = index;
    $('routeResult').setAttribute('aria-live', announce ? 'polite' : 'off');
    renderRoute();
  }

  function playFlight(index, duration = flightMs) {
    clearTimeout(flight.timer);
    flight.visited = true;
    flight.remaining = flightMs;
    state.phase = index;
    flight.playing = index < route.length - 1;
    $('routeResult').setAttribute('aria-live', 'off');
    renderRoute();
    if (flight.playing) {
      flight.until = performance.now() + duration;
      flight.timer = setTimeout(() => playFlight(index + 1), duration);
    }
  }

  function setupFlight() {
    const scrub = $('flightScrub');
    let dragStart = null;
    function cancelDrag() {
      if (dragStart === null) return;
      selectPhase(dragStart.phase, false);
      dragStart = null;
    }
    phaseButtons.forEach(button => button.addEventListener('click', () => selectPhase(Number(button.dataset.phase))));
    scrub.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      dragStart = { phase: state.phase, pointer: event.pointerId };
      flight.visited = true;
      pauseFlight();
    });
    scrub.addEventListener('input', () => selectPhase(Number(scrub.value), dragStart === null));
    window.addEventListener('pointerup', event => {
      if (event.pointerId === dragStart?.pointer) dragStart = null;
    }, true);
    window.addEventListener('pointercancel', event => {
      if (event.pointerId === dragStart?.pointer) cancelDrag();
    }, true);
    $('playFlight').addEventListener('click', () => {
      if (flight.playing) pauseFlight();
      else if (state.phase === route.length - 1) playFlight(0);
      else playFlight(state.phase, flight.remaining);
    });
    $('replayFlight').addEventListener('click', () => playFlight(0));
    $('resetFlight').addEventListener('click', () => selectPhase(startPhase));
    reducedMotion.addEventListener('change', event => { if (event.matches) pauseFlight(); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      pauseFlight();
      cancelDrag();
    });
    window.addEventListener('pagehide', pauseFlight);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) pauseFlight();
        else if (!flight.visited && !document.hidden && !reducedMotion.matches) playFlight(startPhase);
      });
      observer.observe($('flightRoute'));
    } else if (!document.hidden && !reducedMotion.matches) playFlight(startPhase);
  }

  function panelDraft(kind, lang) {
    return state.audience === 'orbit' && kind === 'memoir' ? applied[lang] : '';
  }

  function caption(kind, lang) {
    return panelDraft(kind, lang) || exhibits[state.audience][kind].text[lang];
  }

  function panel(kind, index) {
    const source = sources[kind];
    const lang = Lab.lang;
    const node = element('li', '', 'panel-card');
    node.dataset.kind = kind;
    const heading = element('div', '', 'panel-top');
    const number = element('b', String(index + 1), 'panel-index');
    number.setAttribute('aria-hidden', 'true');
    heading.append(number, element('p', say(source.title), 'panel-slot'));
    const text = element('p', caption(kind, lang));
    node.append(heading, element('h3', say(exhibits[state.audience][kind].title)), text);
    if (panelDraft(kind, lang)) {
      node.setAttribute('data-read-live', '');
      node.append(element('p', say(labels.draft), 'draft-mark'));
    }
    if (state.dual) {
      const other = lang === 'en' ? 'zh' : 'en';
      const translation = element('p', exhibits[state.audience][kind].text[other], 'panel-translation');
      translation.lang = other === 'zh' ? 'zh-CN' : 'en';
      if (panelDraft(kind, lang)) node.append(element('p', say(labels.model), 'draft-mark'));
      node.append(translation);
    }
    const ref = element('p', '', 'panel-ref');
    const link = element('a', kind === 'memoir' ? say(pair('PEP textbook directory', '人教社教材目录')) : say(source.credit));
    link.href = source.url;
    if (kind === 'memoir') ref.append(document.createTextNode(say(source.credit) + ' · '));
    ref.append(link);
    const read = element('button', say(labels.read), 'flight-button quiet panel-read');
    read.type = 'button';
    read.setAttribute('aria-describedby', `caption-${kind}`);
    text.id = `caption-${kind}`;
    read.addEventListener('click', () => readCaption(kind, index));
    node.append(ref, read);
    return node;
  }

  function renderBoard(animate = false) {
    toggle(audienceButtons, 'audience', state.audience);
    $('translations').setAttribute('aria-pressed', String(state.dual));
    const list = $('panels');
    list.replaceChildren(...state.order.map(panel));
    if (animate) {
      const board = list.closest('.board');
      board.classList.remove('play-in');
      requestAnimationFrame(() => board.classList.add('play-in'));
    }
    const first = state.order[0];
    $('boardResult').textContent = say(panelDraft(first, Lab.lang) ? labels.draftFirst : exhibits[state.audience].why[first]);
    const notes = state.order.map(kind => {
      const li = element('li');
      const text = element('p', caption(kind, Lab.lang));
      if (panelDraft(kind, Lab.lang)) li.setAttribute('data-read-live', '');
      li.append(text, element('p', say(sources[kind].credit), 'source-note'));
      return li;
    });
    $('tourNotes').replaceChildren(...notes);
    renderTour();
  }

  function renderExtract() {
    toggle(timeButtons, 'time', state.time);
    const record = extracts[state.time];
    $('extract').textContent = record.quote;
    $('extractTranslation').textContent = record.translation;
    $('extractTranslation').hidden = Lab.lang === 'zh';
    $('extractNote').textContent = say(record.note);
  }

  function renderTour() {
    const active = tour.mode === 'running' || tour.mode === 'paused';
    [...$('panels').children].forEach((card, i) => {
      if (active && i === tour.index) card.setAttribute('aria-current', 'step');
      else card.removeAttribute('aria-current');
    });
    $('playTour').textContent = say(tour.mode === 'running' ? labels.pause : tour.mode === 'paused' ? labels.resume : labels.play);
    const status = tour.speechStatus || (tour.mode === 'running' ? activeStop() : { paused: labels.paused, finished: labels.finished }[tour.mode]);
    $('tourStatus').textContent = status ? say(status) : '';
  }

  function tourStop(index, title) {
    const stop = index === 0 ? labels.first : labels.second;
    return pair(`${stop.en} ${title.en}`, `${stop.zh}${title.zh}`);
  }

  function activeStop() {
    const kind = state.order[Math.max(0, tour.index)];
    return tourStop(tour.index, exhibits[state.audience][kind].title);
  }

  function stopCaptionSpeech() {
    tour.speech++;
    tour.speechStatus = null;
    Lab.stopSpeech();
  }

  function readCaption(kind, index) {
    if (tour.mode === 'running') pauseTour();
    stopCaptionSpeech();
    if (index !== tour.index) tour.remaining = tourMs;
    tour.index = index;
    const text = caption(kind, Lab.lang);
    if (!window.speechSynthesis && !Lab.recordingUrl(text, Lab.lang)) {
      tour.speechStatus = labels.noSpeech;
      renderTour();
      return;
    }
    renderTour();
    const request = tour.speech;
    Lab.speak(text, {
      lang: Lab.lang,
      onend: ok => {
        if (ok || request !== tour.speech) return;
        tour.speechStatus = labels.noSpeech;
        renderTour();
      }
    });
  }

  function stopTour() {
    clearTimeout(tour.timer);
    tour.mode = 'idle';
    tour.index = -1;
    stopCaptionSpeech();
    renderTour();
  }

  function pauseTour() {
    clearTimeout(tour.timer);
    tour.remaining = Math.max(0, tour.until - performance.now());
    tour.mode = 'paused';
    stopCaptionSpeech();
    renderTour();
  }

  function runTour(index, duration = tourMs) {
    clearTimeout(tour.timer);
    stopCaptionSpeech();
    tour.mode = 'running';
    tour.index = index;
    tour.until = performance.now() + duration;
    renderTour();
    tour.timer = setTimeout(() => {
      if (tour.index === 0) runTour(1);
      else {
        tour.mode = 'finished';
        renderTour();
      }
    }, duration);
  }

  function showDraftStatus(message) {
    state.draftStatus = message;
    $('draftStatus').textContent = message ? say(message) : '';
  }

  function chooseAudience(audience) {
    stopTour();
    state.audience = audience;
    selectPhase(exhibits[audience].phase);
    renderBoard(true);
  }

  function setupDisplay() {
    audienceButtons.forEach(button => button.addEventListener('click', () => chooseAudience(button.dataset.audience)));
    timeButtons.forEach(button => button.addEventListener('click', () => {
      state.time = button.dataset.time;
      renderExtract();
    }));
    $('swap').addEventListener('click', () => {
      stopTour();
      state.order.reverse();
      renderBoard(true);
    });
    $('translations').addEventListener('click', () => {
      state.dual = !state.dual;
      renderBoard();
    });
    $('playTour').addEventListener('click', () => {
      if (tour.mode === 'running') pauseTour();
      else if (tour.mode === 'paused') runTour(tour.index, tour.remaining);
      else runTour(0);
    });
    $('replayTour').addEventListener('click', () => runTour(0));
    $('resetBoard').addEventListener('click', () => {
      state.order = ['memoir', 'mission'];
      state.dual = false;
      applied.en = '';
      applied.zh = '';
      showDraftStatus(null);
      chooseAudience('ascent');
    });
    $('draft').addEventListener('input', () => {
      drafts[Lab.lang] = $('draft').value;
      showDraftStatus(null);
    });
    $('exampleCaption').addEventListener('click', () => {
      $('draft').value = drafts[Lab.lang] = say(exhibits.orbit.memoir.text);
      showDraftStatus(labels.example);
    });
    $('placeCaption').addEventListener('click', () => {
      const draft = drafts[Lab.lang].trim();
      if (!draft) {
        showDraftStatus(labels.blank);
        $('draft').focus();
        return;
      }
      applied[Lab.lang] = draft;
      chooseAudience('orbit');
      showDraftStatus(labels.placed);
    });
  }

  function setupRecording() {
    let mode = 'idle';
    let started = 0;
    let clockTimer = 0;
    let status = null;
    let attempt = 0;
    let session = null;
    let takeURL = '';
    const audio = $('takeAudio');

    function message(text) {
      status = text;
      $('micStatus').textContent = text ? say(text) : '';
    }

    function controls() {
      $('record').disabled = mode !== 'idle';
      $('practice').disabled = mode !== 'idle';
      $('zeroClock').disabled = mode !== 'idle';
      $('stopRecording').hidden = !['pending', 'recording', 'practice'].includes(mode);
    }

    function playbackLabel() {
      $('playTake').textContent = say(audio.paused ? labels.playTake : labels.pauseTake);
    }

    function playTake() {
      Lab.stopSpeech();
      audio.play().catch(() => { if (takeURL) message(labels.audioFailed); });
      playbackLabel();
    }

    function showClock(seconds) {
      $('clock').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }

    function tick() { showClock(Math.floor((performance.now() - started) / 1000)); }

    function startClock() {
      started = performance.now();
      showClock(0);
      clockTimer = setInterval(tick, 250);
    }

    function clearTake() {
      audio.pause();
      audio.removeAttribute('src');
      if (takeURL) URL.revokeObjectURL(takeURL);
      takeURL = '';
      audio.load();
      $('saveTake').removeAttribute('href');
      $('take').hidden = true;
    }

    function saveTake() {
      if (!session) return;
      const { recorder, stream, chunks } = session;
      stream.getTracks().forEach(track => track.stop());
      session = null;
      const type = recorder.mimeType || (chunks[0] && chunks[0].type) || 'audio/webm';
      if (chunks.length) {
        clearTake();
        takeURL = URL.createObjectURL(new Blob(chunks, { type }));
        audio.src = takeURL;
        $('saveTake').href = takeURL;
        const subtype = type.split(';', 1)[0].split('/')[1];
        const ext = subtype === 'mp4' ? 'm4a' : subtype || 'webm';
        $('saveTake').download = `shenzhou-5-tour.${ext}`;
        $('take').hidden = false;
      }
      mode = 'idle';
      message(chunks.length ? labels.recorded : labels.failed);
      controls();
      if (document.activeElement === document.body && !document.hidden) {
        $(chunks.length ? 'playTake' : 'record').focus({ preventScroll: true });
      }
    }

    function stop() {
      if (mode === 'recording' || mode === 'practice') tick();
      clearInterval(clockTimer);
      if (mode === 'pending') {
        attempt++;
        mode = 'idle';
        message(labels.canceled);
      } else if (mode === 'recording') {
        mode = 'saving';
        message(labels.saving);
        if (session.recorder.state !== 'inactive') session.recorder.stop();
        session.stream.getTracks().forEach(track => track.stop());
      } else if (mode === 'practice') {
        mode = 'idle';
        message(labels.practiceDone);
      }
      controls();
    }

    $('record').addEventListener('click', async () => {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        message(labels.unavailable);
        return;
      }
      const request = ++attempt;
      mode = 'pending';
      message(labels.starting);
      controls();
      $('stopRecording').focus({ preventScroll: true });
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (request !== attempt) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        const recorder = new MediaRecorder(stream);
        const chunks = [];
        session = { stream, recorder, chunks };
        recorder.addEventListener('dataavailable', event => { if (event.data.size) chunks.push(event.data); });
        recorder.addEventListener('stop', () => {
          if (session?.recorder !== recorder) return;
          if (mode === 'recording') tick();
          clearInterval(clockTimer);
          saveTake();
        });
        recorder.addEventListener('error', () => {
          if (session?.recorder !== recorder) return;
          clearInterval(clockTimer);
          stream.getTracks().forEach(track => track.stop());
          session = null;
          mode = 'idle';
          message(labels.failed);
          controls();
          $('record').focus({ preventScroll: true });
        });
        recorder.start(1000);
        Lab.stopSpeech();
        mode = 'recording';
        startClock();
        message(labels.recording);
        controls();
      } catch {
        stream?.getTracks().forEach(track => track.stop());
        if (request !== attempt) return;
        session = null;
        mode = 'idle';
        message(stream ? labels.unavailable : labels.denied);
        controls();
        if (document.activeElement === document.body) $('practice').focus({ preventScroll: true });
      }
    });
    $('practice').addEventListener('click', () => {
      mode = 'practice';
      startClock();
      message(labels.practice);
      controls();
      $('stopRecording').focus({ preventScroll: true });
    });
    $('stopRecording').addEventListener('click', () => {
      stop();
      if (mode === 'idle') $('practice').focus();
    });
    $('zeroClock').addEventListener('click', () => {
      showClock(0);
      message(null);
    });
    $('deleteTake').addEventListener('click', () => {
      clearTake();
      message(labels.deleted);
      if (mode === 'idle') $('record').focus();
    });
    $('playTake').addEventListener('click', () => {
      if (audio.paused) playTake();
      else audio.pause();
    });
    $('replayTake').addEventListener('click', () => {
      audio.pause();
      audio.currentTime = 0;
      playTake();
    });
    ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, playbackLabel));
    audio.addEventListener('error', () => { if (takeURL) message(labels.audioFailed); });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) return;
      if (tour.mode === 'running') pauseTour();
      stop();
    });
    window.addEventListener('pagehide', event => {
      stop();
      if (!event.persisted && takeURL) clearTake();
    });
    return () => {
      message(status);
      playbackLabel();
    };
  }

  const quiz = [
    { q: pair('Which source describes how Yang reacted to the sunlight?', '哪份资料写到杨利伟被阳光照到时的反应？'),
      options: [pair('The photo of the museum display', '博物馆展览照片'), pair('Yang’s first-person account', '杨利伟的第一人称回忆'), pair('The mission summary’s flight times', '任务概况里的飞行时间')], answer: 1,
      explain: pair('Yang recalls what he saw and did inside the spacecraft.', '杨利伟在回忆中写了自己在舱内的所见和反应。') },
    { q: pair('What happened 200 seconds after liftoff, according to the mission summary?', '根据任务概况，发射 200 秒后发生了什么？'),
      options: [pair('The capsule landed.', '返回舱着陆。'), pair('The spacecraft reached its fifth orbit.', '飞船飞到第 5 圈。'), pair('The fairing separated.', '整流罩分离。')], answer: 2,
      explain: pair('The flight record counts the time from liftoff to fairing separation.', '任务记录中的 200 秒，是从发射到整流罩分离的时间。') },
    { q: pair('When was Yang too moved to speak, according to his account?', '根据回忆，杨利伟什么时候激动得说不出话？'),
      options: [pair('When he watched the recording after returning', '返回地球后看录像时'), pair('When sunlight first reached the window', '阳光刚照进舷窗时'), pair('During the museum display in 2023', '2023 年展出返回舱时')], answer: 0,
      explain: pair('His reaction to the video happened after the flight. The blink happened during it.', '看录像后的感受发生在返回之后。眨眼发生在飞行当时。') },
    { q: pair('What happened on September 17, 2008, according to the mission page?', '任务网页上的 2008 年 9 月 17 日指什么？'),
      options: [pair('The launch', '发射日期'), pair('The landing', '着陆日期'), pair('The posting of the summary', '任务概况的发布日期')], answer: 2,
      explain: pair('The website posted the summary in 2008. The launch and landing were in October 2003.', '官网在 2008 年发布概况。发射和着陆均发生在 2003 年 10 月。') },
    { q: pair('Which caption stays within the evidence from Yang’s account?', '哪句图注符合杨利伟回忆中提供的证据？'),
      options: [pair('Yang recalls seeing Earth’s edge as a curve.', '杨利伟回忆，自己看到的地球边缘呈弧形。'), pair('Everyone in orbit sees an identical view.', '在轨道上的每个人都看到完全相同的画面。'), pair('Yang took this International Space Station photo.', '这张国际空间站照片是杨利伟拍摄的。')], answer: 0,
      explain: pair('The account supports a claim about Yang’s own view. The photograph comes from a separate flight.', '回忆能说明杨利伟本人的所见。照片来自另一次飞行。') },
    { q: pair('Which detail fits a visitor who wants to understand the orbit?', '参观者想了解飞船轨道，哪条信息最合适？'),
      options: [pair('Yang’s blink', '杨利伟眨了一下眼'), pair('The 343 km circular orbit', '距地面 343 千米的圆轨道'), pair('The museum photo’s date', '博物馆照片的拍摄日期')], answer: 1,
      explain: pair('The altitude states how high the circular orbit was above Earth.', '轨道高度说明了圆轨道离地面有多远。') },
    { q: pair('What can visitors read from the schematic flight path?', '参观者可以从飞行路线示意图上读出什么？'),
      options: [pair('The order of the selected events', '图中几个事件的先后顺序'), pair('Exact distances from the space between markers', '用标记间距算出的准确距离'), pair('Yang’s feelings at every point', '杨利伟在每个时刻的感受')], answer: 0,
      explain: pair('The diagram groups events in flight order. Its drawn distances and heights are schematic.', '示意图按飞行顺序排列事件。图上间距和高度是示意性的。') },
    { q: pair('What changes when you put the first-person caption first?', '把第一人称回忆放在第一张图注上，会有什么变化？'),
      options: [pair('The time of the event changes.', '事件发生的时间变了。'), pair('Visitors begin with what Yang experienced.', '参观者先读到杨利伟的经历。'), pair('Both captions now come from the memoir.', '两张图注都变成了回忆录里的内容。')], answer: 1,
      explain: pair('Reading order changes the visitor’s starting point. Each caption keeps its source.', '阅读顺序改变了参观者先读到的内容。每张图注的出处仍然保留。') }
  ];

  function setupQuiz() {
    const host = $('quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = host.querySelector('.qtext');
    question.tabIndex = -1;
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const answer = element('div');
    answer.setAttribute('role', 'status');
    answer.setAttribute('aria-atomic', 'true');
    feedback.before(answer);
    answer.append(feedback, explanation);
    const next = host.querySelector('.qnext');
    host.addEventListener('click', event => {
      if (event.target === next) requestAnimationFrame(() => question.focus());
      else if (event.detail === 0 && event.target.matches('.opt')) {
        requestAnimationFrame(() => next.focus());
      }
    }, true);
  }

  function registerReadAloud() {
    const texts = pairs => pairs.flatMap(text => [['en', text.en], ['zh', text.zh]]
      .filter(([, value]) => value).map(([lang, value]) => [value, lang]));
    const content = [
      ...Object.values(labels),
      ...route.flatMap(phase => [phase.label, phase.detail]),
      ...Object.values(sources).flatMap(source => [source.title, source.credit]),
      ...Object.values(exhibits).flatMap(exhibit => [exhibit.memoir.title, exhibit.memoir.text, exhibit.mission.title, exhibit.mission.text, ...Object.values(exhibit.why)]),
      ...Object.values(exhibits).flatMap(exhibit => [exhibit.memoir.title, exhibit.mission.title].flatMap(title => [tourStop(0, title), tourStop(1, title)])),
      ...Object.values(extracts).flatMap(record => [record.note, { en: record.translation }]),
      // The shared block reader reads each credit line as a single paragraph.
      ...[...document.querySelectorAll('main [data-zh]:not(.sr-only, .media-credit *, .flight-curriculum *)')]
        .map(node => pair(node.textContent.trim(), node.dataset.zh)),
      ...[...document.querySelectorAll('main [data-zh-html]')].map(node => {
        const translated = element('div');
        translated.innerHTML = node.dataset.zhHtml;
        translated.querySelectorAll('rt').forEach(ruby => ruby.remove());
        return pair(node.textContent.trim(), translated.textContent.trim());
      }),
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.map(question => pair(
        Lab.UI.wrong.en + question.options[question.answer].en,
        Lab.UI.wrong.zh + question.options[question.answer].zh
      ))
    ];
    Lab.readAll(() => [
      ...texts(content),
      ...Object.values(extracts).map(record => [record.quote, 'zh', { style: 'prose', work: '太空一日' }]),
      ['“只是一段弧”', 'zh', { style: 'prose', work: '太空一日' }],
      [$('arcTranslation').textContent, 'en']
    ]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(texts(quiz.flatMap(question => [question.q, ...question.options, question.explain])));
    }
  }

  Lab.ready(() => {
    registerReadAloud();
    setupFlight();
    setupDisplay();
    const refreshRecording = setupRecording();
    setupQuiz();
    Lab.onLang(() => {
      renderRoute();
      renderBoard();
      renderExtract();
      $('arcTranslation').hidden = Lab.lang === 'zh';
      $('draft').value = drafts[Lab.lang];
      showDraftStatus(state.draftStatus);
      refreshRecording();
      document.querySelectorAll('[data-alt-zh]').forEach(img => {
        img.dataset.altEn ||= img.alt;
        img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
      });
    });
    const board = $('panels').closest('.board');
    if ('IntersectionObserver' in window) {
      const arrival = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        board.classList.add('play-in');
        arrival.disconnect();
      }, { threshold: .15 });
      arrival.observe(board);
    }
  });
})();
