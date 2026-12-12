(() => {
  'use strict';

  const pair = (en, zh) => ({en, zh});
  const words = {
    playFilm: pair('▶ Play full film', '▶ 播放完整短片'),
    playHere: pair('▶ Play from here', '▶ 从此处播放'),
    pauseTeaser: pair('Ⅱ Pause preview', 'Ⅱ 暂停片段'),
    play: pair('▶ Resume', '▶ 继续播放'),
    pause: pair('Ⅱ Pause', 'Ⅱ 暂停'),
    replay: pair('↻ Replay', '↻ 重播'),
    preview: pair('▶ Play storyboard', '▶ 播放分镜'),
    pausePreview: pair('Ⅱ Pause preview', 'Ⅱ 暂停预览'),
    playback: pair('Playback', '播放选项'),
    panels: pair('Jump to a storyboard panel', '跳到选定的分镜'),
    related: pair('Related lessons', '相关课程'),
    description: pair('Description', '解说'),
    caption: pair('Caption', '字幕'),
    bell: pair('[Bell rings]', '［铃声］'),
    original: pair('Original', '原声版'),
    sample: pair('Described', '解说示范'),
    draft: pair('My storyboard', '我的分镜'),
    silence: pair('A quiet moment in the soundtrack.', '这一刻原声很安静。'),
    teaser: pair('Silent preview', '静音片段'),
    stars: pair('Three stars float out of the moon door.', '三颗星星从月亮门里飘出来。'),
    loading: pair('Preparing sound…', '正在准备声音…'),
    voiceError: pair('Voice unavailable. Follow the written lines on the monitor.', '暂时无法播放解说。可以阅读预览中的解说词。'),
    soundError: pair('Sound unavailable. Follow the written lines on the monitor.', '暂时无法播放声音。可以阅读预览中的文字。'),
    trackError: pair('Sound unavailable. The examples are written above.', '暂时无法播放声音。上方有文字示例。'),
    trackLine: pair('Playing the spoken description.', '正在播放口述影像。'),
    trackBell: pair('Playing the original bell sound.', '正在播放原声里的铃声。'),
    duration: pair('Line length (seconds)', '解说时长（秒）'),
    estimate: pair('Estimated line length (seconds)', '预计解说时长（秒）'),
    overlapsBell: pair('♪ Overlaps the bell', '♪ 与铃声重叠'),
    overlapsLine: pair('Overlaps another line', '与另一句解说重叠'),
    runsLong: pair('Continues past the last frame', '超出影片结尾'),
    clear: pair('No overlap at this cue', '这一句没有时间重叠'),
    empty: pair('No line at this cue', '此处没有解说词'),
    film: pair('The Moon Door', '月亮门'),
    header: pair('Audio description storyboard', '口述影像分镜'),
    timing: pair('Cue time (seconds)', '解说开始时间（秒）'),
    sound: pair('Sound to keep clear', '需要保留的原声'),
    download: pair('Storyboard download started.', '已开始下载分镜。'),
    archivePlay: pair('▶ Play excerpt', '▶ 播放片段'),
    archiveError: pair('Excerpt unavailable. The full film is linked alongside it.', '暂时无法播放片段。可通过旁边的链接观看全片。'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    workedDraft: pair('3.20–6.85 seconds · overlaps the bell', '3.20 至 7.39 秒 · 与铃声重叠'),
    workedShort: pair('4.10–5.43 seconds · ends before the bell', '4.10 至 5.46 秒 · 铃响前结束')
  };

  const clipEnd = 12;
  const bell = {start: 5.6, end: 6.55};
  const presets = [
    {id: 'carry', line: pair('A paper fox carries a key.', '一只纸狐狸叼着钥匙。'), length: {en: 1.815, zh: 2.003}},
    {id: 'turn', line: pair('The fox turns the key.', '狐狸转动钥匙。'), length: {en: 1.332, zh: 1.363}},
    {id: 'stars', line: pair('Three stars drift out of the door.', '三颗星星从门里飘出来。'), length: {en: 2.108, zh: 2.332}},
    {id: 'draft', line: pair('The orange fox slowly turns the shiny brass key.', '橙色的小狐狸慢慢转动亮闪闪的黄铜钥匙。'), length: {en: 3.647, zh: 4.191}}
  ];
  const beats = [
    {label: pair('Carry the key', '叼钥匙'), time: 1.45, start: .65},
    {label: pair('Turn the key', '转钥匙'), time: 4.8, start: 3.2},
    {label: pair('Stars float out', '星星飘出'), time: 9.6, start: 7.8}
  ];
  const lineLabels = [
    pair('Line 1 · Carry the key', '第 1 句 · 叼钥匙'),
    pair('Line 2 · Turn the key', '第 2 句 · 转钥匙'),
    pair('Line 3 · Stars float out', '第 3 句 · 星星飘出')
  ];
  const sample = beats.map((beat, i) => ({start:i === 1 ? 4.1 : beat.start, line: presets[i].line}));
  const originalDraft = i => ({start: beats[i].start, line: {...presets[i === 1 ? 3 : i].line}});
  const draft = beats.map((_, i) => originalDraft(i));
  const $ = id => document.getElementById(id);
  const shownText = new WeakMap();
  function set(el, value) {
    if (shownText.get(el) === value) return; // Preserve ruby inserted by the shared pinyin tool.
    shownText.set(el, value);
    el.textContent = value;
  }
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const overlaps = (a, b) => a.start < b.end && b.start < a.end;
  const pct = time => (time / clipEnd * 100) + '%';
  const timeText = time => time.toFixed(1);
  const presetFor = (line, lang) => presets.find(preset => preset.line[lang] === line);

  function describe(cue, lang) {
    const line = cue.line[lang].trim();
    const preset = presetFor(line, lang);
    const units = lang === 'zh'
      ? (line.match(/[\p{L}\p{N}]/gu) || []).length
      : (line.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || []).length;
    const length = preset ? preset.length[lang] : units ? Math.max(.7, units / (lang === 'zh' ? 4.65 : 2.7) + .12) : 0;
    return {line, preset, start:cue.start, length, end:cue.start + length};
  }

  function init() {
    const draw = window.createMoonDoorScene();
    const desk = $('workshop');
    const scrub = $('ad-scrub');
    const play = $('ad-play');
    const preview = $('ad-preview');
    const teaser = $('ad-teaser');
    const lane = $('ad-voice-lane');
    const script = $('ad-script');
    const start = $('ad-start');
    const status = $('ad-status');
    const clipButtons = [...lane.querySelectorAll('[data-cue]')];
    const frameButtons = [...desk.querySelectorAll('[data-beat]')];
    const versionButtons = [...document.querySelectorAll('[data-version]')];
    const trackButtons = [$('ad-hear-line'), $('ad-hear-bell')];
    const archive = $('ad-archive-video');
    const archivePlay = $('ad-archive-play');
    const archiveSeek = $('ad-archive-seek');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const film = {
      canvas: $('ad-canvas'), label: $('ad-line-label'), line: $('ad-line-text'),
      bell: $('ad-film-bell'), note: $('ad-voice-error'),
      version: 'original', time: 10.2, summary: true
    };
    const workshop = {
      canvas: $('ad-mini-canvas'), label: $('ad-desk-line-label'), line: $('ad-desk-line-text'),
      bell: $('ad-monitor-bell'), note: $('ad-desk-voice-error'),
      version: 'draft', time: beats[1].time
    };
    const teaserStart = 6.55;
    let language = Lab.lang;
    let selected = 1;
    let active = null;
    let track = null;
    let trackNote = null;
    let trackRun = null;
    let trackTimeout = 0;
    let raf = 0;
    let dragging = null;
    let context;
    let utterance;
    let exported = false;
    let archiveError = false;
    let previewSeen = false;
    let previousStatus = '';
    let draftRows = [];
    let sampleRows = [];
    const audio = new Map();
    const soundNodes = new Set();
    const local = text => text[language];
    const currentCues = player => player.version === 'draft' ? draftRows : player.version === 'sample' ? sampleRows : [];

    function showPlayer(player) {
      if (!player.hidden && player.time !== player.drawn) {
        draw(player.canvas, player.time);
        player.drawn = player.time;
      }
      const ringing = player.time >= bell.start && player.time < bell.end;
      const voice = currentCues(player).find(cue => cue.length && player.time >= cue.start && player.time < cue.end);
      let label = words[player.version];
      let line = words.silence;
      if (player.summary) {
        label = words.teaser;
        line = words.stars;
      } else if (voice) {
        label = words.description;
        line = voice.preset ? voice.preset.line : null;
      } else if (ringing) {
        label = words.caption;
        line = words.bell;
      }
      set(player.label, local(label));
      set(player.line, line ? local(line) : voice.line);
      // Only prerecorded lines belong in the static read-aloud pool.
      player.line.toggleAttribute('data-noread', Boolean(voice && !voice.preset));
      player.bell.hidden = !(voice && ringing);
      if (player === workshop) {
        const pos = timeText(player.time);
        if (scrub.value !== pos) scrub.value = pos;
        set($('ad-time'), pos + ' / 12.0');
        desk.style.setProperty('--cursor', pct(player.time));
      }
      if (player === film) $('ad-blackout').classList.toggle('is-sounding', active?.player === film && !active.loading && Boolean(voice || ringing));
    }

    function paintControls() {
      const playingFilm = active?.player === film && !active.teaser;
      const playingDesk = active?.player === workshop;
      set(play, local(playingFilm ? words.pause : film.summary ? words.playFilm : film.time >= clipEnd ? words.replay : words.play));
      set(preview, local(playingDesk ? words.pausePreview : workshop.resume ? words.play : workshop.seeked ? words.playHere : words.preview));
      set(teaser, local(words.pauseTeaser));
      teaser.hidden = !active?.teaser;
      for (const button of versionButtons) button.setAttribute('aria-pressed', String(film.version === button.dataset.version));
      $('ad-audio-only').setAttribute('aria-pressed', String(Boolean(film.hidden)));
      $('ad-draft-only').setAttribute('aria-pressed', String(Boolean(workshop.hidden)));
      $('ad-blackout').hidden = !film.hidden;
      film.canvas.setAttribute('aria-hidden', String(Boolean(film.hidden)));
      workshop.canvas.setAttribute('aria-hidden', String(Boolean(workshop.hidden)));
      desk.classList.toggle('is-audio-only', Boolean(workshop.hidden));
      for (const player of [film, workshop]) set(player.note, player.error ? local(player.error) : '');
      trackButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(track === index)));
      set($('ad-track-status'), trackNote ? local(trackNote) : '');
      set(archivePlay, local(archive.paused ? archive.ended ? words.replay : words.archivePlay : words.pause));
      set($('ad-archive-note'), archiveError ? local(words.archiveError) : '');
    }

    function cueMessages(cue, index) {
      if (!cue.length) return [words.empty];
      const messages = [];
      if (overlaps(cue, bell)) messages.push(words.overlapsBell);
      if (draftRows.some((other, i) => i !== index && other.length && overlaps(cue, other))) messages.push(words.overlapsLine);
      if (cue.end > clipEnd) messages.push(words.runsLong);
      return messages.length ? messages : [words.clear];
    }

    function updateEditor({replaceText = false} = {}) {
      draftRows = draft.map(cue => describe(cue, language));
      draftRows.forEach((cue, i) => {
        const button = clipButtons[i];
        const row = button.parentElement;
        const messages = cueMessages(cue, i);
        row.style.setProperty('--cue-start', pct(cue.start));
        row.style.setProperty('--cue-width', pct(Math.min(clipEnd - cue.start, cue.length)));
        button.setAttribute('aria-pressed', String(i === selected));
        button.setAttribute('aria-label', local(lineLabels[i]));
        row.classList.toggle('is-clash', messages[0] !== words.clear && messages[0] !== words.empty);
        row.classList.toggle('is-empty', !cue.length);
        frameButtons[i].setAttribute('aria-pressed', String(i === selected));
      });
      const cue = draftRows[selected];
      set($('ad-editor-title'), local(lineLabels[selected]));
      start.value = cue.start;
      set($('ad-start-time'), timeText(cue.start));
      if (replaceText && script.value !== draft[selected].line[language]) script.value = draft[selected].line[language];
      script.lang = language === 'zh' ? 'zh-CN' : 'en';
      set($('ad-duration-label'), local(cue.preset || !cue.length ? words.duration : words.estimate));
      set($('ad-duration'), timeText(cue.length));
      // Keep focus on the shortcut after using it. Reapplying a preset is harmless.
      const messages = cueMessages(cue, selected);
      const texts = messages.map(local);
      const nextStatus = texts.join('\n');
      if (previousStatus !== nextStatus) {
        previousStatus = nextStatus;
        status.replaceChildren(...texts.map(text => {
          const item = document.createElement('span');
          item.textContent = text;
          return item;
        }));
      }
      status.classList.toggle('is-clash', messages[0] !== words.clear && messages[0] !== words.empty);
    }

    function preload(lang) {
      const OfflineAudio = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OfflineAudio) return;
      const decoder = new OfflineAudio(1, 1, 44100);
      for (const preset of presets) {
        const key = lang + '-' + preset.id;
        const request = new AbortController();
        const timer = setTimeout(() => request.abort(), 4500);
        audio.set(key, fetch('audio-description-storyboards/' + key + '.wav', {signal:request.signal})
          .then(response => {
            if (!response.ok) throw new Error('Recording unavailable');
            return response.arrayBuffer();
          })
          .then(data => decoder.decodeAudioData(data))
          .catch(() => null)
          .finally(() => clearTimeout(timer)));
      }
    }

    async function prepareSound() {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return false;
      let timeout;
      try {
        if (!context || context.state === 'closed') context = new AudioEngine();
        if (context.state !== 'running') {
          await Promise.race([context.resume(), new Promise(resolve => { timeout = setTimeout(resolve, 1600); })]);
        }
        return context.state === 'running';
      } catch {
        return false;
      } finally {
        clearTimeout(timeout);
      }
    }

    function schedule(node, when, offset = 0) {
      soundNodes.add(node);
      node.onended = () => {
        soundNodes.delete(node);
        node.disconnect();
      };
      node.start(when, offset);
    }

    function ring(offset = 0) {
      // Start inside the same decay envelope when resuming partway through the bell.
      const onset = context.currentTime + .008;
      for (const [freq, amplitude, fade] of [[784, .09, .91], [1568, .055, .66], [2357, .025, .42], [3106, .012, .19]]) {
        if (offset >= fade) continue;
        const tone = context.createOscillator();
        const gain = context.createGain();
        tone.frequency.value = freq;
        const peak = .012;
        const remaining = Math.max(0, peak - offset);
        const volume = remaining ? amplitude * offset / peak :
          amplitude * (.0001 / amplitude) ** ((offset - peak) / (fade - peak));
        gain.gain.setValueAtTime(volume, onset);
        if (remaining) gain.gain.linearRampToValueAtTime(amplitude, onset + remaining);
        gain.gain.exponentialRampToValueAtTime(.0001, onset + fade - offset);
        tone.connect(gain).connect(context.destination);
        soundNodes.add(tone);
        tone.onended = () => {
          soundNodes.delete(tone);
          tone.disconnect();
          gain.disconnect();
        };
        tone.start(onset);
        tone.stop(onset + fade - offset);
      }
    }

    function stopVoice() {
      if (!utterance) return;
      utterance = null;
      speechSynthesis.cancel();
    }

    function browserVoice(line, player) {
      const fail = () => {
        player.error = words.voiceError;
        paintControls();
      };
      if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return fail();
      stopVoice();
      const next = new SpeechSynthesisUtterance(line);
      next.lang = language === 'zh' ? 'zh-CN' : 'en-US';
      const voices = speechSynthesis.getVoices();
      next.voice = voices.find(v => v.lang.toLowerCase() === next.lang.toLowerCase()) ||
        voices.find(v => v.lang.toLowerCase().startsWith(language)) || null;
      next.onend = () => { if (utterance === next) utterance = null; };
      next.onerror = () => {
        if (utterance !== next) return;
        utterance = null;
        fail();
      };
      utterance = next;
      speechSynthesis.speak(next);
    }

    function narrate(cue, player, buffers, offset) {
      const buffer = cue.preset && buffers.get(cue.preset.id);
      if (buffer && offset < buffer.duration) {
        const voice = context.createBufferSource();
        voice.buffer = buffer;
        voice.connect(context.destination);
        schedule(voice, context.currentTime, offset);
      } else if (!buffer) {
        browserVoice(cue.line, player);
      }
    }

    function stop() {
      active = null;
      track = null;
      trackRun = null;
      trackNote = null;
      clearTimeout(trackTimeout);
      cancelAnimationFrame(raf);
      stopVoice();
      for (const node of soundNodes) {
        try { node.stop(); } catch {}
      }
      soundNodes.clear();
      for (const player of [film, workshop]) {
        if (player.error === words.loading) player.error = null;
      }
      paintControls();
      $('ad-blackout').classList.remove('is-sounding');
    }

    function advance(run, previous) {
      if (!run.sound) return;
      const {player, buffers} = run;
      const time = player.time;
      if (previous < bell.start && time >= bell.start && time < bell.end) ring(time - bell.start);
      for (const cue of currentCues(player)) {
        if (cue.length && previous < cue.start && time >= cue.start && time < cue.end) narrate(cue, player, buffers, time - cue.start);
      }
    }

    function frame(now) {
      const run = active;
      if (!run) return;
      const {player} = run;
      const previous = player.time;
      player.time = Math.min(clipEnd, run.position + (now - run.started) / 1000);
      advance(run, previous);
      if (player.time >= clipEnd) {
        if (player === workshop) workshop.resume = false;
        stop();
      }
      showPlayer(player);
      if (active) raf = requestAnimationFrame(frame);
    }

    async function begin(player, position, silent = false) {
      stop();
      archive.pause();
      player.time = position;
      player.summary = silent;
      player.error = null;
      player.resume = !silent;
      player.seeked = false;
      const run = active = {player, position, teaser:silent, loading:!silent};
      showPlayer(player);
      paintControls();
      if (!silent) {
        player.error = words.loading;
        paintControls();
        // Only prerecorded cues need decoded buffers before the clock starts.
        const recordings = [...new Set(currentCues(player).filter(cue => cue.preset).map(cue => cue.preset.id))];
        const [ok, decoded] = await Promise.all([
          prepareSound(),
          Promise.all(recordings.map(async id => [id, await audio.get(language + '-' + id)]))
        ]);
        if (active !== run) return;
        Object.assign(run, {buffers:new Map(decoded), sound:ok, loading:false});
        player.error = ok ? null : words.soundError;
        paintControls();
      }
      run.started = performance.now();
      advance(run, -1);
      raf = requestAnimationFrame(frame);
    }

    function seek(position) {
      stop();
      workshop.time = position;
      workshop.error = null;
      workshop.resume = false;
      workshop.seeked = true;
      paintControls();
      showPlayer(workshop);
    }

    function select(i) {
      selected = i;
      updateEditor({replaceText:true});
    }

    function moveSelected(position) {
      const next = clamp(Math.round(position * 10) / 10, 0, 11.5);
      if (draft[selected].start === next) return;
      draft[selected].start = next;
      updateEditor();
      seek(next);
    }

    function flipPicture(player) {
      player.hidden = !player.hidden;
      if (player === film && active?.teaser && player.hidden) stop();
      paintControls();
      showPlayer(player);
    }

    const still = document.createElement('canvas');
    still.width = 360;
    still.height = 198;
    frameButtons.forEach((button, i) => {
      draw(still, beats[i].time);
      button.querySelector('img').src = still.toDataURL('image/webp', .85);
      button.onclick = () => {
        select(i);
        seek(beats[i].time);
      };
    });
    $('ad-track-image').src = frameButtons[1].querySelector('img').src;
    const bellClip = $('ad-bell-clip');
    bellClip.style.left = pct(bell.start);
    bellClip.style.width = pct(bell.end - bell.start);
    play.onclick = () => {
      previewSeen = true;
      if (active?.player === film && !active.teaser) stop();
      else begin(film, film.summary || film.time >= clipEnd ? 0 : film.time);
    };
    teaser.onclick = () => {
      stop();
      play.focus();
    };
    preview.onclick = () => {
      if (active?.player === workshop) stop();
      else begin(workshop, (workshop.resume || workshop.seeked) && workshop.time < clipEnd ? workshop.time : 0);
    };
    $('ad-restart').onclick = () => begin(workshop, 0);
    versionButtons.forEach(button => { button.onclick = () => {
      previewSeen = true;
      film.version = button.dataset.version;
      begin(film, 0);
    }; });
    $('ad-audio-only').onclick = () => flipPicture(film);
    $('ad-draft-only').onclick = () => flipPicture(workshop);
    scrub.oninput = () => seek(+scrub.value);
    start.oninput = () => moveSelected(+start.value);
    script.oninput = () => {
      draft[selected].line[language] = script.value;
      updateEditor();
      seek(draft[selected].start);
    };
    $('ad-short').onclick = () => {
      draft[selected].line[language] = presets[selected].line[language];
      updateEditor({replaceText:true});
      seek(draft[selected].start);
    };
    $('ad-reset').onclick = () => {
      const baseline = originalDraft(selected);
      draft[selected].line[language] = baseline.line[language];
      draft[selected].start = baseline.start;
      updateEditor({replaceText:true});
      seek(baseline.start);
    };

    const timelineDelta = {ArrowLeft:-.1, ArrowRight:.1, PageDown:-1, PageUp:1};
    clipButtons.forEach((button, i) => {
      button.onkeydown = event => {
        if (!(event.key in timelineDelta)) return;
        event.preventDefault();
        select(i);
        moveSelected(draft[i].start + timelineDelta[event.key]);
      };
      button.onclick = event => {
        if (event.detail > 0) return;
        select(i);
        seek(draft[i].start);
      };
      button.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0) return;
        select(i);
        seek(draft[i].start);
        dragging = {id:event.pointerId, x:event.clientX, start:draft[i].start};
        button.setPointerCapture(event.pointerId);
      };
      button.onpointermove = event => {
        if (dragging?.id !== event.pointerId) return;
        const delta = (event.clientX - dragging.x) / lane.clientWidth * clipEnd;
        moveSelected(dragging.start + delta);
      };
      button.onlostpointercapture = () => { dragging = null; };
    });

    trackButtons.forEach((button, index) => {
      button.onclick = async () => {
        const wasPlaying = track === index;
        stop();
        if (wasPlaying) return;
        archive.pause();
        const run = trackRun = {};
        track = index;
        trackNote = words.loading;
        paintControls();
        const cue = index === 0 ? sampleRows[1] : null;
        const [ready, buffer] = await Promise.all([prepareSound(), cue && audio.get(language + '-turn')]);
        if (trackRun !== run) return;
        trackNote = ready && (!cue || buffer) ? index ? words.trackBell : words.trackLine : words.trackError;
        if (trackNote === words.trackError) {
          track = null;
        } else {
          if (cue) narrate(cue, film, new Map([['turn', buffer]]), 0);
          else ring();
          trackTimeout = setTimeout(() => {
            track = null;
            trackNote = null;
            paintControls();
          }, (cue?.length || bell.end - bell.start) * 1000);
        }
        paintControls();
      };
    });

    const showArchiveTime = () => {
      if (!Number.isFinite(archive.duration)) return;
      archiveSeek.max = archive.duration;
      archiveSeek.value = archive.currentTime;
      archiveSeek.disabled = false;
      set($('ad-archive-time'), timeText(archive.currentTime) + ' / ' + timeText(archive.duration));
    };
    archivePlay.onclick = async () => {
      if (!archive.paused) {
        archive.pause();
        return;
      }
      stop();
      archiveError = false;
      try { await archive.play(); }
      catch (error) { archiveError = error.name !== 'AbortError'; }
      paintControls();
    };
    archiveSeek.oninput = () => {
      if (!Number.isFinite(archive.duration)) return;
      archive.pause();
      archive.currentTime = +archiveSeek.value;
      showArchiveTime();
    };
    for (const name of ['loadedmetadata', 'timeupdate', 'seeked']) archive.addEventListener(name, showArchiveTime);
    for (const name of ['play', 'pause', 'ended']) archive.addEventListener(name, paintControls);
    archive.addEventListener('error', () => {
      archiveError = true;
      archiveSeek.disabled = true;
      paintControls();
    });
    showArchiveTime();

    $('ad-export').onclick = () => {
      const bilingual = text => text.en + ' / ' + text.zh;
      const sheet = document.implementation.createHTMLDocument(bilingual(words.film));
      sheet.documentElement.lang = 'en';
      const meta = sheet.createElement('meta');
      meta.setAttribute('charset', 'utf-8');
      sheet.head.prepend(meta);
      const viewport = sheet.createElement('meta');
      viewport.name = 'viewport';
      viewport.content = 'width=device-width, initial-scale=1';
      sheet.head.append(viewport);
      function add(parent, tag, value, lang) {
        const el = sheet.createElement(tag);
        el.textContent = value;
        if (lang) el.lang = lang;
        parent.append(el);
        return el;
      }
      add(sheet.head, 'style',
        'body{max-width:900px;margin:24px auto;padding:0 16px;font:16px/1.5 system-ui;color:#152c2a;background:#fffaf0}' +
        'h1,p{margin:0 0 10px}main{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr))}' +
        'article{border:1px solid #afbead;border-radius:12px;padding:10px;background:#fff;break-inside:avoid;overflow-wrap:anywhere}' +
        'img{display:block;width:100%;height:auto;border-radius:7px}h2{font-size:1.03rem;margin:10px 0 6px}');
      add(sheet.body, 'p', bilingual(words.header));
      add(sheet.body, 'h1', bilingual(words.film));
      add(sheet.body, 'p', bilingual(words.sound) + ' · 5.60–6.55 · ' + bilingual(words.bell));
      const panels = add(sheet.body, 'main', '');
      draft.forEach((cue, i) => {
        const panel = add(panels, 'article', '');
        const img = add(panel, 'img', '');
        img.src = frameButtons[i].querySelector('img').src;
        img.alt = bilingual(beats[i].label);
        add(panel, 'h2', bilingual(lineLabels[i]));
        add(panel, 'p', bilingual(words.timing) + ' · ' + timeText(cue.start));
        add(panel, 'p', cue.line.en.trim() || words.empty.en, 'en');
        add(panel, 'p', cue.line.zh.trim() || words.empty.zh, 'zh-CN');
      });
      const file = '<!doctype html>\n' + sheet.documentElement.outerHTML;
      const url = URL.createObjectURL(new Blob([file], {type:'text/html;charset=utf-8'}));
      const download = document.createElement('a');
      download.href = url;
      download.download = 'moon-door-storyboard.html';
      document.body.appendChild(download);
      download.click();
      download.remove();
      set($('ad-export-status'), local(words.download));
      exported = true;
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    function workedExample() {
      const long = describe(originalDraft(1), language);
      const short = sampleRows[1];
      const bars = [[$('ad-worked-draft'), long], [$('ad-worked-short'), short]];
      for (const [bar, cue] of bars) {
        bar.style.left = (cue.start - 3) * 20 + '%';
        bar.style.width = cue.length * 20 + '%';
      }
      set($('ad-worked-draft-time'), local(words.workedDraft));
      set($('ad-worked-short-time'), local(words.workedShort));
    }

    preload('en');
    preload('zh');
    Lab.onLang(lang => {
      if (language !== lang && !active?.teaser) stop();
      language = lang;
      film.error = workshop.error = null;
      sampleRows = sample.map(cue => describe(cue, language));
      paintControls();
      updateEditor({replaceText:true});
      showPlayer(film);
      showPlayer(workshop);
      workedExample();
      document.querySelectorAll('[data-ad-label]').forEach(el => el.setAttribute('aria-label', local(words[el.dataset.adLabel])));
      set($('ad-export-status'), exported ? local(words.download) : '');
    });

    const staticTexts = [...document.querySelectorAll('main [data-zh], main [data-zh-html]')];
    Lab.readAll(() => {
      const plain = document.createElement('template');
      return staticTexts.flatMap(element => {
        if (element.hasAttribute('data-zh')) return [[element.dataset.en, 'en'], [element.dataset.zh, 'zh']];
        plain.innerHTML = element.dataset.enHtml;
        const en = plain.content.textContent;
        plain.innerHTML = element.dataset.zhHtml.replace(/<\/span><span>/g, '</span> <span>');
        return [[en, 'en'], [plain.content.textContent, 'zh']];
      });
    });
    const readables = [...Object.values(words), ...presets.map(preset => preset.line), ...lineLabels];
    const quizFeedback = [
      pair('✅ Correct!', '✅ 答对了！'),
      pair('Next question ▶', '下一题 ▶'),
      pair('Play again ↺', '再来一轮 ↺')
    ];
    readables.push(...quizFeedback);
    Lab.readAll(() => readables.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]));
    if (Lab.collectAll) {
      Lab.registerPool(quiz.flatMap(question => {
        const answer = question.options[question.answer];
        const wrong = pair('❌ Not quite. Answer: ' + answer.en, '❌ 不对，正确答案：' + answer.zh);
        return [question.q, ...question.options, question.explain, wrong]
          .flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
      }));
    }
    const quizHost = $('ad-quiz');
    Lab.quiz(quizHost, quiz, {count:quiz.length});
    const feedback = quizHost.querySelector('.feedback');
    feedback.setAttribute('role', 'status');
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.addEventListener('click', event => {
      if (event.target.matches('.qnext')) question.focus();
      if (event.target.matches('.opt')) quizHost.querySelector('.qnext').focus();
    });

    const startTeaser = () => {
      if (previewSeen || reduced.matches || film.hidden || document.hidden || active || track !== null) return;
      previewSeen = true;
      begin(film, teaserStart, true);
    };
    if ('IntersectionObserver' in window) {
      const visibility = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) startTeaser();
        else if (active?.teaser) stop();
      }, {threshold:.2});
      visibility.observe(film.canvas);
    } else {
      startTeaser();
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stop();
        archive.pause();
      }
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches && active?.teaser) stop();
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return;
      if (active || track !== null) stop();
      if (!archive.paused) archive.pause();
    });
  }

  function question(q, options, answer, explain) {
    return {q:pair(...q), options:options.map(option => pair(...option)), answer, explain:pair(...explain)};
  }

  const quiz = [
    question(['Which line explains how the fox opens the door?', '哪句解说能说明狐狸怎样打开门？'],
      [['The path is green.', '小路是绿色的。'], ['The fox turns a key in the lock.', '狐狸转动插在锁里的钥匙。'], ['The fox is probably nervous.', '狐狸大概很紧张。']], 1,
      ['Turning the key is the visible action that leads to the door opening.', '转动钥匙是画面中看得见的动作，也是门打开的原因。']),
    question(['The bell starts at 5.6 seconds. A line starts at 3.2 and lasts 2.8 seconds. What happens?', '铃声从 5.6 秒开始。解说从 3.2 秒开始，持续 2.8 秒。会发生什么？'],
      [['The line ends before the bell.', '解说在铃响前结束。'], ['The line starts after the bell.', '解说在铃响后开始。'], ['The line covers the first 0.4 seconds of the bell.', '解说盖住铃声开头的 0.4 秒。']], 2,
      ['The line ends at 6.0 seconds. The bell starts 0.4 seconds earlier.', '解说在 6.0 秒结束。铃声早了 0.4 秒响起。']),
    question(['Which text is a caption for the original soundtrack?', '哪段文字可以作为原声的无障碍字幕？'],
      [['[Bell rings]', '［铃声］'], ['The door is round.', '门是圆形的。'], ['Three stars float out.', '三颗星星飘出来。']], 0,
      ['A caption puts a meaningful sound into writing. The bell is part of the original soundtrack.', '无障碍字幕用文字呈现重要的声音。铃声是原声的一部分。']),
    question(['Which revision keeps the action and makes more room for the bell?', '怎样修改既能保留动作，又能给铃声留出更多时间？'],
      [['“The little fox is orange and small.”', '「这只小狐狸是橙色的，小小的。」'], ['“The fox does something.”', '「狐狸做了一个动作。」'], ['“The fox turns the key.”', '「狐狸转动钥匙。」']], 2,
      ['The verb “turns” names the key action. Cutting the extra details makes the line shorter.', '「转动」说清了关键动作。去掉多余的细节，解说就变短了。']),
    question(['Where does the line about the floating stars make sense?', '解说星星飘出时，放在哪里比较合适？'],
      [['As the stars emerge from the door', '星星正从门里飘出时'], ['Before the door opens', '门还没开时'], ['As the fox first enters with the key', '狐狸刚叼着钥匙出现时']], 0,
      ['Describe the stars near their entrance so the listener follows the same sequence as the picture.', '在星星出现时解说，听众就能按画面的顺序理解故事。']),
    question(['What can an audio-only preview help an editor notice?', '只听声音预览，能帮剪辑者发现什么？'],
      [['Whether the picture is sharp', '画面是否清晰'], ['Whether the story is understandable from the sounds and spoken lines', '只凭原声和解说能不能听懂故事'], ['Whether the door is circular', '门是否是圆形的']], 1,
      ['With the picture hidden, you can check which links in the story come through in sound.', '隐藏画面后，可以检查故事里哪些情节能靠声音听明白。']),
    question(['A note on screen reveals where a character went. How can an audio description help?', '屏幕上的便条交代了角色去了哪里。口述影像可以怎样帮助观众？'],
      [['Read the note during an available pause.', '找一段声音空隙，读出便条内容。'], ['Describe every color in the room first.', '先描述房间里每一种颜色。'], ['Add words that were never on the note.', '给便条补上原来没有的内容。']], 0,
      ['Important on-screen text can carry a story clue. Use a gap so the clue can be heard clearly.', '重要的屏幕文字也可能藏着情节线索。利用声音的空隙，可以把线索说清楚。']),
    question(['What belongs in a description storyboard?', '口述影像分镜里应该记下什么？'],
      [['Only the film’s title', '只有片名'], ['Only the names of the people who made it', '只有制作人员的姓名'], ['Key pictures or actions, the sound to keep, and timed lines', '关键画面或动作、需要保留的声音，以及每句解说的时间']], 2,
      ['The storyboard connects the sequence of images with the original sounds and the planned description.', '分镜把画面顺序、影片原声和计划加入的解说对应起来。'])
  ];
  Lab.ready(init);
})();
