(() => {
  "use strict";

  const $ = Lab.$;
  const $$ = Lab.$$;
  const o = (en, zh) => ({ en, zh });
  const L = Lab.L;
  const put = (id, text) => {
    const el = $(id);
    const value = L(text);
    if (el.dataset.rendered !== value) {
      el.dataset.rendered = value;
      el.textContent = value;
    }
  };
  const show = (id, visible = true) => $(id).toggleAttribute("hidden", !visible);
  const pressed = (button, value) => {
    if (button.getAttribute("aria-pressed") !== String(value)) button.setAttribute("aria-pressed", String(value));
  };
  const label = (element, text) => {
    const value = L(text);
    if (element.getAttribute("aria-label") !== value) element.setAttribute("aria-label", value);
  };
  const bi = pairs => Object.entries(pairs).flatMap(([lang, text]) => [[text, lang]]);
  const fixed = number => Number(number.toFixed(1));
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // These are teaching pitches in 12-tone equal temperament. Each pair is a third.
  const bells = [
    [84, 88], [79, 83], [76, 79],
    [69, 72], [60, 64], [67, 71],
    [55, 59], [52, 55], [48, 51]
  ];
  const pitchNames = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
  const jianpu = ["1", "♯1", "2", "♯2", "3", "4", "♯4", "5", "♯5", "6", "♯6", "7"];
  const staffSteps = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const strikeNames = [o("Center", "正鼓"), o("Side", "侧鼓")];
  const strikeMarks = [o("C", "正"), o("S", "侧")];
  const midiHz = midi => 440 * 2 ** ((midi - 69) / 12);
  const octave = midi => Math.floor(midi / 12) - 1;
  const noteName = midi => pitchNames[midi % 12] + octave(midi);
  const readNote = midi => {
    const name = noteName(midi);
    const number = jianpu[midi % 12];
    const hz = fixed(midiHz(midi));
    const register = octave(midi) > 4 ? o("high", "高音") : octave(midi) < 4 ? o("low", "低音") : o("middle", "中音");
    return o(`${name} · ${register.en} ${number} · ${hz} Hz`, `${name} · ${register.zh} ${number} · ${hz} 赫兹`);
  };
  const pairNote = spot => {
    const name = strikeNames[spot];
    const note = noteName(bells[featured][spot]);
    return o(`${name.en} · ${note}`, `${name.zh} · ${note}`);
  };
  const bellLabel = (index, spot) => {
    const tier = [o("Top", "上层"), o("Middle", "中层"), o("Bottom", "下层")][Math.floor(index / 3)];
    const position = [o("left bell", "左钟"), o("middle bell", "中钟"), o("right bell", "右钟")][index % 3];
    return o(`${tier.en} ${position.en}, ${strikeNames[spot].en.toLowerCase()}`, `${tier.zh}${position.zh}，${strikeNames[spot].zh}`);
  };
  const nextBellLabel = (index, spot) => {
    const name = bellLabel(index, spot);
    return o(`Next note: ${name.en}.`, `下一音：${name.zh}。`);
  };
  const rackText = {
    demo: o("Hear “Jasmine Flower”", "听《茉莉花》"),
    stopDemo: o("Stop the phrase", "停止播放"),
    stopSong: o("Stop song", "停止旋律"),
    lastNote: o("Strike a bell to see its pitch.", "敲一口钟，就能看到它的音高。"),
    playing: o("Listen and watch the strike points.", "边听边看亮起的敲击点。"),
    follow: o("Strike the outlined spot. Go at your own pace.", "敲带亮圈的点。按自己的节奏来。"),
    near: o("That bell rings too! Try the spot with the bright outline.", "这口钟也响了！再试试带亮圈的那个点。"),
    success: o("★ Phrase complete! You played the melody one strike at a time.", "★ 乐句完成！你一槌一槌敲出了旋律。"),
    songWait: o("Try a short phrase from a traditional Jiangsu folk song.", "试敲一段江苏民歌的旋律。"),
    songEnd: o("That was the opening phrase. Try playing it yourself.", "这就是开头的乐句。轮到你来敲了。"),
    recording: o("Recording. Make a pattern, like a game’s opening jingle.", "正在录音。敲一段自己的游戏开场曲吧。"),
    recorded: o("Take ready. Play it back or record again.", "录好了。可以回放，也可以重录。"),
    full: o("All 24 notes are saved for this visit. Try playing them back.", "24 个音已录满。本次打开页面期间可以回放。"),
    recordWait: o("Record bell notes and timing in this page.", "记录这页里的敲钟音符和节奏。"),
    replayEnd: o("Playback complete.", "回放结束。"),
    record: o("Record", "录音"),
    stopRecord: o("Stop recording", "结束录音"),
    stopPlay: o("Stop playback", "停止回放"),
    playBack: o("Play back", "回放"),
    unmute: o("Unmute", "取消静音"),
    mute: o("Mute", "静音")
  };
  const recordingCount = count => o(`${count} of 24 strikes recorded.`, `已录 ${count} 个音，最多 24 个。`);
  const songCount = count => o(`${count} of ${melody.length} strikes played.`, `已敲 ${count} 个音，共 ${melody.length} 个。`);
  const noteStatus = () => recording.active ? recordingCount(recording.notes.length) : rackText[recording.message];

  // A single audio graph. Independently decaying partials give the bell its metallic attack.
  let audio, master, muted = false;
  const activeVoices = new Set();
  function audioStatus(unavailable) {
    $$("[data-bz-audio-fallback]").forEach(el => el.toggleAttribute("hidden", !unavailable));
  }
  function initAudio() {
    if (audio) {
      if (audio.state !== "running") audio.resume().then(
        () => audioStatus(false), () => audioStatus(true)
      );
      return true;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) {
      audioStatus(true);
      return false;
    }
    try {
      audio = new Audio();
      master = audio.createGain();
      const compressor = audio.createDynamicsCompressor();
      master.gain.value = muted ? 0 : .68;
      master.connect(compressor).connect(audio.destination);
      audio.resume().then(() => audioStatus(false), () => audioStatus(true));
      return true;
    } catch {
      audio = undefined;
      audioStatus(true);
      return false;
    }
  }

  const bellPartials = [[1, .173, 1], [2.24, .049, .46], [2.91, .033, .28], [4.17, .021, .19], [5.43, .013, .12]];
  const pluckPartials = [[1, .17, 1], [2, .053, .51], [3, .027, .32], [4, .015, .2], [5, .01, .14]];
  const pianoPartials = [[1, .17, 1], [2.002, .05, .51], [3.008, .026, .34], [4.019, .014, .22]];
  function sound(frequency, partials, decay, strength = 1, group = null, hold = 0) {
    if (muted || !initAudio()) return;
    const start = audio.currentTime;
    const bus = audio.createGain();
    bus.connect(master);
    const voice = { bus, group, oscillators: [] };
    activeVoices.add(voice);
    for (const [ratio, level, duration] of partials) {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const end = start + hold + decay * duration;
      oscillator.frequency.value = frequency * ratio;
      envelope.gain.setValueAtTime(.0001, start);
      envelope.gain.linearRampToValueAtTime(level * strength, start + .008);
      if (hold) envelope.gain.setValueAtTime(level * strength, start + hold);
      envelope.gain.exponentialRampToValueAtTime(.0001, end);
      oscillator.connect(envelope).connect(bus);
      voice.oscillators.push(oscillator);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
        voice.oscillators.splice(voice.oscillators.indexOf(oscillator), 1);
        if (voice.oscillators.length === 0) {
          bus.disconnect();
          activeVoices.delete(voice);
        }
      };
      oscillator.start(start);
      oscillator.stop(end + .02);
    }
    if (activeVoices.size > 32) fadeVoice(activeVoices.values().next().value);
  }
  function fadeVoice(voice) {
    const now = audio.currentTime;
    activeVoices.delete(voice);
    voice.bus.gain.cancelScheduledValues(now);
    voice.bus.gain.setTargetAtTime(0, now, .012);
    voice.oscillators.forEach(oscillator => oscillator.stop(now + .07));
  }
  function stopGroup(group) {
    for (const voice of activeVoices) {
      if (voice.group === group) fadeVoice(voice);
    }
  }
  function chime(index, spot, group) {
    const pair = bells[index];
    const hz = midiHz(pair[spot]);
    const decay = Math.max(.87, 1.9 - hz / 1000);
    sound(hz, [...bellPartials, [midiHz(pair[1 - spot]) / hz, .012, .52]], decay, 1, group);
  }

  // Studio
  const featured = 4;
  const rack = { last: null };
  const song = { step: -1, message: "songWait", phase: "idle" };
  const recording = { notes: [], active: false, playback: -1, message: "recordWait", lastTime: 0 };
  let rackPlayback;
  const rackVoices = "rack";
  const songVoices = "song";
  const takeVoices = "take";
  const bellButtons = [];
  const bellTimers = [];
  let previewTimers = [];

  function stopPreview() {
    previewTimers.forEach(clearTimeout);
    previewTimers = [];
  }

  function onFirstView(element, preview) {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      if (!reducedMotion.matches) preview();
    }, { threshold: .35 });
    observer.observe(element);
  }

  function bellArt(index) {
    const isHigh = index < 3;
    const bellBody = "M39 28 Q60 22 81 28 Q85 34 84 46 Q84 68 101 92 L107 103 Q103 108 99 106 Q61 80 21 106 Q17 109 13 103 L19 92 Q36 68 36 46 Q35 34 39 28Z";
    const deco = [31, 43, 77, 89].map((x, column) => [43, 53, 63].map((y, row) => {
      const spread = (column === 0 ? -1 : column === 3 ? 1 : 0) * row * 2;
      return `<circle cx="${x + spread}" cy="${y}" r="${2.1 + row * .35}" fill="url(#bz-riv${index})" stroke="#3d3924" stroke-width=".6"/>`;
    }).join("")).join("");
    return `<svg viewBox="0 0 120 112" aria-hidden="true">
      <defs>
        <linearGradient id="bz-metal${index}">
          <stop stop-color="#443421"/><stop offset=".15" stop-color="#876b44"/><stop offset=".29" stop-color="#b89a60"/>
          <stop offset=".51" stop-color="#d5af71"/><stop offset=".76" stop-color="#86784a"/><stop offset=".91" stop-color="#57583b"/><stop offset="1" stop-color="#303c29"/>
        </linearGradient>
        <linearGradient id="bz-patina${index}" x2="0%" y2="100%">
          <stop stop-color="#244c3d" stop-opacity=".28"/><stop offset=".46" stop-color="#306449" stop-opacity="0"/><stop offset="1" stop-color="#304c39" stop-opacity=".47"/>
        </linearGradient>
        <radialGradient id="bz-riv${index}" cx=".36" cy=".28"><stop stop-color="#edca84"/><stop offset="1" stop-color="#6d5938"/></radialGradient>
        <clipPath id="bz-clip${index}"><path d="${bellBody}"/></clipPath>
      </defs>
      <g class="bz-bell-art">
        <path d="M60 1V8" stroke="#d5a66a" stroke-width="3"/>
        ${isHigh ? '<path d="M51 28V20C51 7 69 7 69 20V28Z" fill="none" stroke="#bc925a" stroke-width="4"/>' : '<path d="M53 27L49 12L68 8L72 27Z" fill="#a17e4f" stroke="#574936" stroke-width="2"/>'}
        <path d="M16 105Q63 78 104 105Q73 112 16 105Z" fill="#2e2d20" stroke="#9e8053"/>
        <path d="${bellBody}" fill="url(#bz-metal${index})" stroke="#4f492c" stroke-width="1.5"/>
        <path d="${bellBody}" fill="url(#bz-patina${index})"/>
        <g clip-path="url(#bz-clip${index})">
          <path d="M33 34Q60 26 87 34 M29 36Q60 31 91 36 M19 91Q60 66 101 91 M16 100Q60 72 104 100 M16 97Q60 69 104 97" fill="none" stroke="#f3d090" stroke-opacity=".58" stroke-width="1.4"/>
          <path d="M51 41Q60 36 69 41L66 67Q60 63 54 67Z" fill="#405641" fill-opacity=".32" stroke="#6a5938"/>
          <path d="M58 45H62L64 51L60 56L56 51Z M60 58V64 M43 70l-6 7m40-7l6 7" fill="none" stroke="#e9c784" stroke-opacity=".76" stroke-width="1.3"/>
          ${deco}
        </g>
        <circle class="bz-impact bz-impact-center" cx="60" cy="76" r="7"/>
        <circle class="bz-impact bz-impact-side" cx="83" cy="72" r="7"/>
      </g>
    </svg>`;
  }
  function buildRack() {
    const host = $("#bellRack");
    for (let start = 0; start < bells.length; start += 3) {
      const tier = document.createElement("div");
      tier.className = "bz-tier";
      for (let index = start; index < start + 3; index++) {
        const bell = document.createElement("div");
        bell.className = "bz-bell";
        bell.style.setProperty("--bell-width", `${[108, 150, 175][start / 3] + index % 3 * 6}px`);
        bell.toggleAttribute("data-featured", index === featured);
        bell.innerHTML = bellArt(index) + '<div class="bz-spots"></div>';
        const spots = $(".bz-spots", bell);
        const buttons = strikeMarks.map((_, spot) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "bz-spot";
          button.innerHTML = '<span aria-hidden="true"></span>';
          button.onclick = event => strikeRack(index, spot, event.detail === 0);
          spots.append(button);
          return button;
        });
        bellButtons.push({ bell, buttons });
        tier.append(bell);
      }
      host.append(tier);
    }
  }
  function renderRack() {
    put("#centerRead", pairNote(0));
    put("#sideRead", pairNote(1));
    put("#rackDemo", rackText[song.phase === "demo" ? "stopDemo" : "demo"]);
    put("#mute span:last-child", rackText[muted ? "unmute" : "mute"]);
    const target = song.phase === "follow" ? melody[song.step] : null;
    bellButtons.forEach(({ buttons }, index) => {
      buttons.forEach((button, spot) => {
        const targetOn = target?.index === index && target?.spot === spot;
        const mark = $("span", button);
        if (mark.textContent !== L(strikeMarks[spot])) mark.textContent = L(strikeMarks[spot]);
        label(button, targetOn ? nextBellLabel(index, spot) : bellLabel(index, spot));
        if (targetOn) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
        button.classList.toggle("bz-target", targetOn);
      });
    });
    const liveSong = song.phase === "follow" || song.phase === "complete";
    const liveTake = recording.active || rackPlayback?.group === takeVoices;
    show("#activeTake", liveSong || liveTake || recording.notes.length > 0);
    show("#activeTakeStop", liveTake || song.phase === "follow");
    show("#activeTakePlay", !liveSong && !liveTake && recording.notes.length > 0);
    put("#activeTakeStatus", target && song.message === "follow" ?
      nextBellLabel(target.index, target.spot) : liveSong ? rackText[song.message] : noteStatus());
    put("#activeTakeStop", rackText[liveSong ? "stopSong" : recording.active ? "stopRecord" : "stopPlay"]);
    renderNotation();
    renderSong();
    renderRecording();
  }
  function renderNotation() {
    const note = rack.last;
    const host = $("#numberNote");
    show("#staffMark", note !== null);
    if (note === null) {
      host.textContent = "—";
      put("#rackNote", rackText.lastNote);
      return;
    }
    const dots = "•".repeat(Math.abs(octave(note) - 4));
    const degree = jianpu[note % 12];
    host.innerHTML = `<small>${note >= 72 ? dots : ""}</small>${degree}<small>${note < 60 ? dots : ""}</small>`;
    const y = 73 - ((octave(note) - 4) * 7 + staffSteps[note % 12]) * 5;
    const ledger = [];
    for (let line = 73; line <= y; line += 10) ledger.push(`M64 ${line}H88`);
    for (let line = 13; line >= y; line -= 10) ledger.push(`M64 ${line}H88`);
    $("#staffLedger").setAttribute("d", ledger.join(" "));
    $("#staffNotehead").setAttribute("cy", y);
    $("#staffNotehead").setAttribute("transform", `rotate(-16 76 ${y})`);
    $("#staffAccidental").setAttribute("y", y + 6);
    $("#staffAccidental").toggleAttribute("hidden", !degree.includes("♯"));
    put("#rackNote", readNote(note));
  }
  function lightBell(index, spot) {
    const { bell, buttons } = bellButtons[index];
    const button = buttons[spot];
    clearTimeout(bellTimers[index]);
    buttons.forEach(b => b.classList.toggle("bz-hit", b === button));
    bell.removeAttribute("data-hit");
    if (!reducedMotion.matches) void bell.getBoundingClientRect();
    bell.setAttribute("data-hit", String(spot));
    bellTimers[index] = setTimeout(() => {
      bell.removeAttribute("data-hit");
      button.classList.remove("bz-hit");
    }, 460);
  }
  function hitBell(index, spot, group) {
    lightBell(index, spot);
    rack.last = bells[index][spot];
    chime(index, spot, group);
    renderNotation();
  }
  function strikeRack(index, spot, keyboard) {
    stopPreview();
    if (rackPlayback) cancelPlayback();
    hitBell(index, spot, rackVoices);
    let advanceFocus = false;
    if (song.phase === "follow") {
      const target = melody[song.step];
      const matched = target.index === index && target.spot === spot;
      if (matched) song.step++;
      song.message = matched ? "follow" : "near";
      if (song.step === melody.length) {
        song.phase = "complete";
        song.message = "success";
      } else {
        advanceFocus = matched && keyboard;
      }
    }
    if (recording.active) addRecordingNote(index, spot);
    renderRack();
    if (advanceFocus) {
      const { index: nextIndex, spot: nextSpot } = melody[song.step];
      bellButtons[nextIndex].buttons[nextSpot].focus();
    }
  }

  // Opening two bars in Barrow's 1804 version, transposed to C.
  const melodyMidi = [64, 64, 67, 69, 72, 72, 69, 67, 67, 69, 67];
  const beatOffsets = [0, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12];
  const melody = melodyMidi.map((midi, i) => {
    const index = bells.findIndex(pair => pair.includes(midi));
    return { index, spot: bells[index].indexOf(midi), ms: beatOffsets[i] * 260 };
  });
  function renderSequence(host, notes, current, done = 0) {
    const markup = notes.map(({ index, spot }, i) => {
      const name = noteName(bells[index][spot]);
      return `<li${i === current ? ' aria-current="step"' : ""}${i < done ? " data-done" : ""}>${name}</li>`;
    }).join("");
    if (host.innerHTML !== markup) host.innerHTML = markup;
  }
  function renderSong() {
    $("#songStop").disabled = song.phase !== "follow" && song.phase !== "demo";
    put("#songStatus", song.phase === "follow" && song.message === "follow" ? songCount(song.step) : rackText[song.message]);
    renderSequence($("#songScore"), melody, song.step, song.phase === "follow" || song.phase === "complete" ? song.step : 0);
  }
  function renderRecording() {
    show("#recordPlay", !recording.active && recording.notes.length > 0);
    show("#recordClear", !recording.active && recording.notes.length > 0);
    put("#recordPlay", rackText[rackPlayback?.group === takeVoices ? "stopPlay" : "playBack"]);
    put("#recordToggle", rackText[recording.active ? "stopRecord" : "record"]);
    put("#recordStatus", rackText[recording.message]);
    renderSequence($("#takeScore"), recording.notes, recording.playback);
  }
  function resetSong() {
    Object.assign(song, { phase: "idle", step: -1, message: "songWait" });
  }
  function cancelPlayback() {
    if (!rackPlayback) return;
    const { group, timers } = rackPlayback;
    timers.forEach(clearTimeout);
    stopGroup(group);
    rackPlayback = undefined;
    if (group === songVoices) resetSong();
    if (group === takeVoices) {
      recording.playback = -1;
      recording.message = "recorded";
    }
  }
  function playSequence(notes, group, onStep, onEnd, tail) {
    if (!muted) initAudio();
    const timers = notes.map(({ index, spot, ms }, i) => setTimeout(() => {
      hitBell(index, spot, group);
      onStep(i);
    }, ms));
    timers.push(setTimeout(() => {
      rackPlayback = undefined;
      onEnd();
    }, notes.at(-1).ms + tail));
    rackPlayback = { group, timers };
  }
  function addRecordingNote(index, spot) {
    const now = performance.now();
    const last = recording.notes.at(-1);
    const ms = last ? last.ms + Math.min(1800, Math.max(24, now - recording.lastTime)) : 0;
    recording.notes.push({ index, spot, ms });
    recording.lastTime = now;
    if (recording.notes.length === 24) {
      recording.active = false;
      recording.message = "full";
    }
  }
  function stopRecording() {
    if (!recording.active) return;
    recording.active = false;
    recording.message = recording.notes.length ? "recorded" : "recordWait";
  }
  function showSongInView() {
    $("#bellRack").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
    const first = melody[0];
    bellButtons[first.index].buttons[first.spot].focus({ preventScroll: true });
  }
  function setupRack() {
    buildRack();
    onFirstView($("#bellRack"), () => {
      if (rack.last !== null || rackPlayback || recording.active) return;
      const preview = [
        { index: featured, spot: 0, ms: 180 }, { index: featured, spot: 1, ms: 670 },
        ...melody.map(note => ({ ...note, ms: 1150 + note.ms * .85 }))
      ];
      previewTimers = preview.map(({ index, spot, ms }) => setTimeout(() => {
        if (!reducedMotion.matches) lightBell(index, spot);
      }, ms));
    });
    $("#mute").onclick = () => {
      muted = !muted;
      $("#mute").toggleAttribute("data-muted", muted);
      put("#mute span:last-child", rackText[muted ? "unmute" : "mute"]);
      if (master) master.gain.setTargetAtTime(muted ? 0 : .68, audio.currentTime, .02);
    };
    $("#songStart").onclick = () => {
      stopPreview();
      cancelPlayback();
      stopRecording();
      Object.assign(song, { phase: "follow", step: 0, message: "follow" });
      renderRack();
      showSongInView();
    };
    function playDemo(event) {
      stopPreview();
      const wasPlaying = song.phase === "demo";
      cancelPlayback();
      if (wasPlaying) {
        renderRack();
        return;
      }
      stopRecording();
      Object.assign(song, { phase: "demo", step: -1, message: "playing" });
      playSequence(melody, songVoices, i => {
        song.step = i;
        renderSong();
      }, () => {
        Object.assign(song, { phase: "idle", step: -1, message: "songEnd" });
        if (document.activeElement === $("#songStop")) $("#rackDemo").focus({ preventScroll: true });
        renderRack();
      }, 850);
      renderRack();
      if (event.currentTarget === $("#songHear")) {
        $("#bellRack").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
        $("#rackDemo").focus({ preventScroll: true });
      }
    }
    $("#songHear").onclick = $("#rackDemo").onclick = playDemo;
    $("#songStop").onclick = () => {
      cancelPlayback();
      resetSong();
      renderRack();
      $("#songStart").focus();
    };
    $("#recordToggle").onclick = () => {
      stopPreview();
      cancelPlayback();
      resetSong();
      if (recording.active) {
        stopRecording();
      } else {
        Object.assign(recording, { notes: [], active: true, playback: -1, message: "recording" });
        bellButtons[featured].buttons[0].focus();
      }
      renderRack();
    };
    function toggleTake() {
      const stagePlay = document.activeElement === $("#activeTakePlay");
      const wasPlaying = rackPlayback?.group === takeVoices;
      cancelPlayback();
      resetSong();
      if (!wasPlaying) {
        recording.message = "playing";
        playSequence(recording.notes, takeVoices, i => {
          recording.playback = i;
          renderRecording();
        }, () => {
          const returnToPlay = document.activeElement === $("#activeTakeStop");
          Object.assign(recording, { playback: -1, message: "replayEnd" });
          renderRack();
          if (returnToPlay) $("#activeTakePlay").focus({ preventScroll: true });
        }, 750);
      }
      renderRack();
      if (stagePlay) $("#activeTakeStop").focus();
    }
    $("#recordPlay").onclick = $("#activeTakePlay").onclick = toggleTake;
    $("#recordClear").onclick = () => {
      if (rackPlayback?.group === takeVoices) cancelPlayback();
      Object.assign(recording, { notes: [], active: false, playback: -1, message: "recordWait" });
      renderRack();
      $("#recordToggle").focus();
    };
    $("#activeTakeStop").onclick = () => {
      cancelPlayback();
      resetSong();
      stopRecording();
      renderRack();
      bellButtons[featured].buttons[0].focus();
    };
    $("#rackReset").onclick = () => {
      stopPreview();
      cancelPlayback();
      stopGroup(rackVoices);
      bellTimers.forEach(clearTimeout);
      bellButtons.forEach(({ bell, buttons }) => {
        bell.removeAttribute("data-hit");
        buttons.forEach(button => button.classList.remove("bz-hit"));
      });
      resetSong();
      Object.assign(recording, { notes: [], active: false, playback: -1, message: "recordWait" });
      rack.last = null;
      $("#songPanel").open = $("#recordPanel").open = false;
      $("#notation").open = false;
      renderRack();
      bellButtons[featured].buttons[0].focus();
    };
  }

  // Cross-sections and modes. The rotating pair is degenerate in the ideal round rim.
  const mode = { shape: "almond", spot: 0, frame: 0, start: 0, interacted: false };
  const modeText = {
    almondName: o("Almond-shaped rim.", "杏仁形钟口。"),
    roundName: o("Round rim.", "圆形钟口。"),
    almond: o("The center and side favor different pitches.", "正鼓和侧鼓各有一个更明显的音高。"),
    round: o("Both spots give the same pitch in this ideal round rim.", "在这个理想圆口上，两处敲出的音高相同。")
  };
  const modeHz = bells[featured].map(midiHz);
  const modeFrequency = () => mode.shape === "round" ? modeHz[0] : modeHz[mode.spot];
  function modePoint(angle, displacement = 0) {
    const x = Math.cos(angle), y = Math.sin(angle);
    // The almond outline is the overlap of two offset circles.
    const radius = mode.shape === "round" ? 94 : Math.sqrt(151 ** 2 - (85 * x) ** 2) - 85 * Math.abs(y);
    return [180 + (radius + displacement) * x, 126 + (radius + displacement) * y];
  }
  function modePath(phase, amplitude) {
    const orientation = Math.PI / 2 - mode.spot * Math.PI / 4;
    return Array.from({ length: 96 }, (_, i) => {
      const angle = i / 96 * 2 * Math.PI;
      const distance = amplitude * Math.cos(2 * (angle - orientation)) * phase;
      const [x, y] = modePoint(angle, distance);
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join("") + "Z";
  }
  function drawMode(phase = 1, amplitude = 10) {
    $("#modeBase").setAttribute("d", modePath(0, 0));
    $("#modeRing").setAttribute("d", modePath(phase, amplitude));
    $("#modeGhost").setAttribute("d", modePath(-1, 10));
    const orientation = Math.PI / 2 - mode.spot * Math.PI / 4;
    $("#modeNodes").innerHTML = Array.from({ length: 4 }, (_, i) => {
      const [x, y] = modePoint(orientation + Math.PI / 4 + i * Math.PI / 2);
      return `<circle cx="${x}" cy="${y}" r="5"/>`;
    }).join("");
    const [x, y] = modePoint(orientation);
    $("#modeStrike").setAttribute("cx", x);
    $("#modeStrike").setAttribute("cy", y);
  }
  function animateMode(now) {
    const elapsed = now - mode.start;
    if (elapsed >= 850 || reducedMotion.matches) {
      $("#modeRing").setAttribute("d", modePath(1, 10));
      return;
    }
    const settle = Math.max(0, (elapsed - 620) / 230) ** 2;
    const displacement = 16 * Math.cos(elapsed * .023) * Math.exp(-elapsed / 600);
    $("#modeRing").setAttribute("d", modePath(1, displacement * (1 - settle) + 10 * settle));
    mode.frame = requestAnimationFrame(animateMode);
  }
  function modeNote(shape, spot) {
    const hz = fixed(shape === "round" ? modeHz[0] : modeHz[spot]);
    return o(`${strikeNames[spot].en} · ${hz} Hz`, `${strikeNames[spot].zh} · ${hz} 赫兹`);
  }
  function renderMode() {
    put("#rimName", modeText[`${mode.shape}Name`]);
    put("#rimCenter", modeNote(mode.shape, 0));
    put("#rimSide", modeNote(mode.shape, 1));
    put("#modeWhy", modeText[mode.shape]);
    pressed($("#modeCenter"), mode.spot === 0);
    pressed($("#modeSide"), mode.spot === 1);
    pressed($("#shapeRound"), mode.shape === "round");
    pressed($("#shapeAlmond"), mode.shape === "almond");
    drawMode();
  }
  function moveRim() {
    cancelAnimationFrame(mode.frame);
    if (!reducedMotion.matches) {
      mode.start = performance.now();
      mode.frame = requestAnimationFrame(animateMode);
    }
  }
  function strikeMode(spot) {
    mode.spot = spot;
    mode.interacted = true;
    sound(modeFrequency(), bellPartials, mode.shape === "round" ? 2.2 : 1.25, 1, "rim");
    renderMode();
    moveRim();
  }
  const strengthText = strength => o(`${strength}%`, `${strength}%`);
  function drawWave() {
    const strength = $("#tapStrength").valueAsNumber;
    const curve = amplitude => Array.from({ length: 161 }, (_, i) =>
      `${i ? "L" : "M"}${i * 2},${(58 - amplitude * Math.sin(i / 20 * Math.PI)).toFixed(1)}`).join(" ");
    $("#waveLine").setAttribute("d", curve(18.5 * strength / 100));
    $("#waveBaseline").setAttribute("d", curve(18.5));
    put("#strengthValue", strengthText(strength));
    $("#tapStrength").setAttribute("aria-valuetext", L(strengthText(strength)));
  }
  function setupMode() {
    $("#modeCenter").onclick = () => strikeMode(0);
    $("#modeSide").onclick = () => strikeMode(1);
    $("#modeReset").onclick = () => {
      cancelAnimationFrame(mode.frame);
      stopGroup("rim");
      Object.assign(mode, { shape: "almond", spot: 0, interacted: true });
      renderMode();
      $("#modeCenter").focus();
    };
    [["#shapeRound", "round"], ["#shapeAlmond", "almond"]].forEach(([id, shape]) => {
      $(id).onclick = () => {
        if (mode.shape === shape) return;
        stopGroup("rim");
        Object.assign(mode, { shape, interacted: true });
        renderMode();
        moveRim();
      };
    });
    onFirstView($("#modeSvg"), () => {
      if (!mode.interacted) moveRim();
    });
    $("#tapStrength").oninput = drawWave;
    function playTap() {
      stopGroup("wave");
      sound(modeHz[0], bellPartials, 1.15, $("#tapStrength").valueAsNumber * .0036, "wave");
    }
    $("#hearTap").onclick = playTap;
    [["#softTap", 100], ["#firmTap", 200]].forEach(([id, strength]) => {
      $(id).onclick = () => {
        $("#tapStrength").value = strength;
        drawWave();
        playTap();
      };
    });
  }
  const degrees = [
    { step: 0, name: o("Gong", "宫"), number: 1 },
    { step: 2, name: o("Shang", "商"), number: 2 },
    { step: 4, name: o("Jue", "角"), number: 3 },
    { step: 1, name: o("Zhi", "徵"), number: 5 },
    { step: 3, name: o("Yu", "羽"), number: 6 }
  ];
  const pitchClasses = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  const luNames = [
    o("Huangzhong", "黄钟"), o("Dalü", "大吕"), o("Taicu", "太簇"), o("Jiazhong", "夹钟"),
    o("Guxian", "姑洗"), o("Zhonglü", "仲吕"), o("Ruibin", "蕤宾"), o("Linzhong", "林钟"),
    o("Yize", "夷则"), o("Nanlü", "南吕"), o("Wuyi", "无射"), o("Yingzhong", "应钟")
  ];
  // Keep each generated note in the starting octave.
  const stringStart = 81;
  const stringLengths = [stringStart];
  for (let i = 1; i < 12; i++) {
    const shortened = stringLengths[i - 1] * 2 / 3;
    stringLengths.push(shortened <= stringStart / 2 ? shortened * 2 : shortened);
  }
  const stringHz = length => midiHz(60) * stringStart / length;
  const tuning = {
    step: 0, length: stringStart, built: 5, key: 0, compared: "",
    previous: null, stringFrame: 0, melodyTimers: [], interacted: false
  };
  const tuneText = {
    restart: o("Return to 81 cm", "回到 81 厘米"),
    pianoHint: o("★ All twelve! The original bells also cover twelve pitches in their middle range.", "★ 十二律齐了！曾侯乙编钟的中间音区也能奏齐十二个半音。"),
    ancient: o("Playing the thirds-rule pitch.", "正在播放三分损益律的音。"),
    piano: o("Playing the equal-tempered pitch.", "正在播放十二平均律的音。"),
    both: o("The sound pulses. The two pitches are slightly apart.", "声音忽强忽弱。两个音的音高略有差别。"),
    unison: o("The sound stays steady. Both tunings start at the same C.", "声音没有起伏。两种定音方法都从同一个 C 音开始。")
  };
  const degreeLabel = note => o(`${note.name.en} · ${note.number}`, `${note.name.zh} · ${note.number}`);
  const lengthText = length => o(`${length} cm`, `${length} 厘米`);
  const stringPitch = length => o(`${fixed(stringHz(length))} Hz`, `${fixed(stringHz(length))} 赫兹`);
  const bridgeX = length => 46 + 246 * length / stringStart;
  function drawString(wave = 0) {
    const x = bridgeX(tuning.length);
    $("#stringBridge").setAttribute("transform", `translate(${x},0)`);
    $("#activeString").setAttribute("d", `M46 86Q${(46 + x) / 2} ${86 + wave} ${x} 86`);
  }
  function drawPreviousString() {
    show("#previousString", tuning.previous !== null);
    if (tuning.previous !== null) {
      const x = bridgeX(tuning.previous);
      $("#previousString").setAttribute("d", `M46 99H${x}V91`);
    }
  }
  function vibrateString() {
    cancelAnimationFrame(tuning.stringFrame);
    drawString(reducedMotion.matches ? 0 : 10);
    if (!reducedMotion.matches) {
      const start = performance.now();
      const animate = now => {
        const elapsed = now - start;
        const moving = elapsed < 480 && !reducedMotion.matches;
        drawString(moving ? 13 * Math.cos(elapsed * .09) * Math.exp(-elapsed / 155) : 0);
        if (moving) tuning.stringFrame = requestAnimationFrame(animate);
      };
      tuning.stringFrame = requestAnimationFrame(animate);
    }
  }
  function pluckString(length = tuning.length) {
    tuning.interacted = true;
    if (length !== tuning.length) tuning.previous = tuning.length;
    tuning.length = length;
    sound(stringHz(length), pluckPartials, 1.08, 1, "string");
    vibrateString();
    renderTuning();
  }
  function renderTuning() {
    const { step, length } = tuning;
    drawPreviousString();
    $("#stringLength").value = length;
    $("#stringLength").setAttribute("aria-valuetext", L(lengthText(length)));
    put("#lengthValue", lengthText(length));
    put("#tuneRead", stringPitch(length));
    put("#tuneStep", step === 4 ? tuneText.restart : bridgeStep(step + 1));
    $$("#fiveNotes button").forEach(button => {
      const note = degrees[+button.dataset.degree];
      pressed(button, stringLengths[note.step] === length);
      put(`#fiveNotes [data-degree="${button.dataset.degree}"]`, degreeLabel(note));
    });
  }
  function stopFive() {
    tuning.melodyTimers.forEach(clearTimeout);
    tuning.melodyTimers = [];
    stopGroup("string");
  }
  function pitchCount(count) {
    return o(`${count} of 12 pitches tuned.`, `已调出 ${count} 个音，共 12 个。`);
  }
  function bridgeStep(step) {
    const from = stringLengths[step - 1];
    const to = stringLengths[step];
    const move = to < from ? "−⅓" : "+⅓";
    return o(`${from} → ${to} cm (${move})`, `${from} → ${to} 厘米（${move}）`);
  }
  function twelveMove(step) {
    const from = fixed(stringLengths[step - 1]);
    const to = fixed(stringLengths[step]);
    return to < from ? o(`Subtract a third: ${from} cm → ${to} cm.`, `弦长减去三分之一：${from} 厘米 → ${to} 厘米。`) :
      o(`Add a third: ${from} cm → ${to} cm.`, `弦长加上三分之一：${from} 厘米 → ${to} 厘米。`);
  }
  function deltaText(key) {
    const modern = midiHz(60 + key);
    const ancient = stringHz(stringLengths[pitchClasses.indexOf(key)]);
    const cents = fixed(1200 * Math.log2(ancient / modern));
    const signed = cents > 0 ? `+${cents}` : `${cents}`;
    return o(
      `Thirds rule: ${fixed(ancient)} Hz. Piano: ${fixed(modern)} Hz. Difference: ${signed} cents.`,
      `三分损益律：${fixed(ancient)} 赫兹。钢琴：${fixed(modern)} 赫兹。相差 ${signed} 音分。`
    );
  }
  const pianoNote = key => o(`${luNames[key].en} · ${pitchNames[key]}`, `${luNames[key].zh} · ${pitchNames[key]}`);
  function drawBeat(key) {
    const difference = Math.abs(stringHz(stringLengths[pitchClasses.indexOf(key)]) - midiHz(60 + key));
    const points = Array.from({ length: 153 }, (_, i) => {
      const height = 31 * Math.abs(Math.cos(Math.PI * difference * i / 152));
      return [8 + 2 * i, height];
    });
    const edge = (points, side) => points.map(([x, height]) => `L${x} ${(38 + side * height).toFixed(1)}`).join("");
    $("#beatLine").setAttribute("d", `M8 7${edge(points, -1)}${edge(points.reverse(), 1)}Z`);
  }
  function renderPiano() {
    const count = tuning.built;
    $("#twelveStep").disabled = count === 12;
    put("#twelveStatus", count === 12 ? tuneText.pianoHint : pitchCount(count));
    put("#twelveMove", count > 5 ? twelveMove(count - 1) : "");
    const key = tuning.key;
    drawBeat(key);
    put("#pianoNote", pianoNote(key));
    put("#compareRead", deltaText(key));
    put("#compareSound", tuneText[tuning.compared || (key === 0 ? "unison" : "both")]);
    $$("#pianoKeys button").forEach(button => {
      const buttonKey = +button.dataset.key;
      label(button, pianoNote(buttonKey));
      button.disabled = pitchClasses.indexOf(buttonKey) >= count;
      pressed(button, key === buttonKey);
    });
  }
  function compareTuning(kind) {
    const key = tuning.key;
    const pianoHz = midiHz(key + 60);
    const thirdsHz = stringHz(stringLengths[pitchClasses.indexOf(key)]);
    stopGroup("compare");
    if (kind === "both") {
      const tone = [[1, .12, 1]];
      sound(thirdsHz, tone, .6, 1, "compare", 2);
      if (key !== 0) sound(pianoHz, tone, .6, 1, "compare", 2);
      tuning.compared = "";
    } else {
      sound(kind === "ancient" ? thirdsHz : pianoHz, kind === "ancient" ? pluckPartials : pianoPartials, 1.65, 1, "compare");
      tuning.compared = kind;
    }
    renderPiano();
  }
  function pickPitch(key) {
    tuning.key = key;
    tuning.compared = "ancient";
    stopGroup("compare");
    sound(stringHz(stringLengths[pitchClasses.indexOf(key)]), pluckPartials, 1.1, 1, "compare");
    renderPiano();
  }
  function buildPianoKey(key, gap, column) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bz-key" + (gap ? " bz-black" : "");
    button.dataset.key = key;
    if (gap) button.style.setProperty("--gap", gap);
    else button.style.gridColumn = column;
    button.textContent = pitchNames[key];
    button.onclick = () => pickPitch(key);
    $("#pianoKeys").append(button);
  }
  function setupTuning() {
    $("#stringLength").oninput = event => {
      stopFive();
      cancelAnimationFrame(tuning.stringFrame);
      tuning.interacted = true;
      tuning.previous = tuning.length;
      tuning.length = event.currentTarget.valueAsNumber;
      drawString();
      renderTuning();
    };
    onFirstView($("#stringSvg"), () => {
      if (!tuning.interacted) vibrateString();
    });
    degrees.forEach((note, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bz-button";
      button.dataset.degree = index;
      button.onclick = () => {
        stopFive();
        pluckString(stringLengths[note.step]);
      };
      $("#fiveNotes").append(button);
    });
    $("#pluck").onclick = () => {
      stopFive();
      pluckString();
    };
    $("#tuneStep").onclick = () => {
      stopFive();
      tuning.step = (tuning.step + 1) % degrees.length;
      pluckString(stringLengths[tuning.step]);
    };
    $("#tuneReset").onclick = () => {
      stopFive();
      cancelAnimationFrame(tuning.stringFrame);
      Object.assign(tuning, {
        step: 0, length: stringStart, previous: null, interacted: true
      });
      drawString();
      renderTuning();
      $("#pluck").focus();
    };
    $("#hearFive").onclick = () => {
      stopFive();
      if (!muted) initAudio();
      tuning.melodyTimers = degrees.map((note, index) => setTimeout(() => {
        pluckString(stringLengths[note.step]);
      }, index * 310));
    };
    const whites = [0, 2, 4, 5, 7, 9, 11];
    const blacks = [1, 3, 6, 8, 10];
    const gaps = [1, 2, 4, 5, 6];
    for (let key = 0; key < 12; key++) buildPianoKey(key, gaps[blacks.indexOf(key)], whites.indexOf(key) + 1);
    $("#twelveStep").onclick = () => {
      pickPitch(pitchClasses[tuning.built++]);
      if (tuning.built === 12) $(`#pianoKeys [data-key="${tuning.key}"]`).focus({ preventScroll: true });
    };
    $("#pianoReset").onclick = () => {
      stopGroup("compare");
      Object.assign(tuning, { built: 5, key: 0, compared: "" });
      $("#comparePanel").open = false;
      $("#compareDetails").open = false;
      renderPiano();
      $("#twelveStep").focus();
    };
    [["#hearAncient", "ancient"], ["#hearPiano", "piano"], ["#hearBoth", "both"]].forEach(([id, kind]) => {
      $(id).onclick = () => compareTuning(kind);
    });
  }

  const history = {
    dig: [
      o("Three tiers around a corner", "拐角处的三层钟架"),
      o("The rack turns at a right angle. Smaller bells hang above larger ones.", "钟架拐了一个直角。小钟挂在上方，大钟挂在下方。"),
      o("Players reached the large, low bells with long wooden poles.", "演奏者用长木棒敲下面发低音的大钟。")
    ],
    cast: [
      o("Bronze shaped in a mold", "用模具铸出的青铜钟"),
      o("Bronze is a metal mixture, mainly copper and tin. Makers poured it into molds to cast the bells.", "青铜主要由铜和锡混合而成。工匠把熔化的青铜倒进模具，铸成钟。"),
      o("Together, the bells weigh about 2.6 metric tons.", "这些钟加起来重约 2.6 吨。")
    ],
    words: [
      o("Pitch names in the bell inscriptions", "编钟铭文里的音名"),
      o("The set carries 3,755 written characters. Look for rows of writing on the bronze.", "整套编钟共有 3755 个字。看看青铜表面成行的文字。"),
      o("Some of these markings work like note labels in a music app.", "有些铭文就像音乐软件里的音符标签。")
    ]
  };
  let historyPick = "dig";
  function renderHistory() {
    const items = history[historyPick];
    ["#historyName", "#historyText", "#historyMore"].forEach((id, i) => put(id, items[i] || ""));
    $$("#historyChoices button").forEach(button => {
      pressed(button, button.dataset.history === historyPick);
    });
  }
  const quiz = [
    {
      q: o("How do you get two pitches from one model bell?", "怎样从模型中的同一口钟敲出两个音？"),
      options: [o("Strike its center and its side", "分别敲正鼓和侧鼓"), o("Strike the same spot twice", "连续敲同一个点"), o("Tap the rack and then the bell", "先敲钟架，再敲钟")],
      answer: 0, explain: o("Each spot favors a different vibration pattern.", "两个敲击点会让不同的振动方式更明显。")
    },
    {
      q: o("Which bell usually sounds lower when the shapes are similar?", "形状相近时，哪口钟的音通常更低？"),
      options: [o("The smaller bell", "较小的钟"), o("The shinier bell", "较亮的钟"), o("The larger bell", "较大的钟")],
      answer: 2, explain: o("Larger bells of similar shape usually vibrate more slowly. Slower vibrations mean lower pitch.", "形状相近时，大钟通常振动得更慢。振动越慢，音高越低。")
    },
    {
      q: o("What’s special about a vibration node on the rim?", "钟口上的振动节点有什么特点？"),
      options: [o("It moves the most", "它动得最厉害"), o("It barely moves in that pattern", "在这种振动方式里，它几乎不动"), o("It moves just as much as the rest of the rim", "它和钟口其他地方动得一样多")],
      answer: 1, explain: o("The hollow dots show the nearly still points in each pattern.", "图中的空心圆标出每种振动方式中几乎不动的点。")
    },
    {
      q: o("What happens to the note when the same string gets shorter?", "同一根弦发声的部分变短，音高会怎样？"),
      options: [o("The pitch rises", "音高升高"), o("The pitch falls", "音高降低"), o("The pitch stays the same", "音高不变")],
      answer: 0, explain: o("With the same tension, a shorter string vibrates more times each second.", "拉紧的程度相同，发声的弦越短，每秒振动的次数就越多。")
    },
    {
      q: o("Which numbers match Gong, Shang, Jue, Zhi, and Yu here?", "这个模型中，宫、商、角、徵、羽对应哪些简谱数字？"),
      options: [o("1, 2, 3, 4, 5", "1、2、3、4、5"), o("1, 2, 3, 5, 6", "1、2、3、5、6"), o("1, 3, 5, 6, 7", "1、3、5、6、7")],
      answer: 1, explain: o("Those five notes make the pentatonic scale you built.", "这五个音就是你用弦调出的五声音阶。")
    },
    {
      q: o("Which tuning divides an octave into twelve equal steps?", "哪种定音方法把一个八度均分为十二步？"),
      options: [o("The thirds rule", "三分损益法"), o("Equal temperament", "十二平均律"), o("Both methods", "两种方法都可以")],
      answer: 1, explain: o("Each equal-tempered step is 100 cents. The thirds rule gives slightly unequal steps.", "十二平均律的每一步都是 100 音分。三分损益律的步距略有不同。")
    },
    {
      q: o("What did some inscriptions tell musicians?", "有些编钟铭文记下了什么信息？"),
      options: [o("Pitch names and relationships", "音名和音高之间的关系"), o("The year 1978", "1978 年"), o("Piano key colors", "钢琴键的颜色")],
      answer: 0, explain: o("The marks preserve music theory from the early Warring States period.", "钟上的文字留下了战国早期的乐律知识。")
    },
    {
      q: o("In the same wave model, what if the amplitude doubles?", "同一波动模型里，振幅变为两倍时，波的能量怎样变化？"),
      options: [o("Energy stays the same", "保持不变"), o("Energy doubles", "变为两倍"), o("Energy quadruples", "变为四倍")],
      answer: 2, explain: o("Wave energy scales with amplitude squared. Two times two is four.", "波的能量随振幅的平方变化。二乘二等于四。")
    }
  ];

  function renderLanguage() {
    $$("[data-alt-zh]").forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === "zh" ? img.dataset.altZh : img.dataset.altEn;
    });
    label($("#songScore"), o("Jasmine Flower note sequence", "《茉莉花》的音符顺序"));
    label($("#takeScore"), o("Recorded note sequence", "录下的音符顺序"));
    const theme = $(".lab-theme");
    if (theme) {
      theme.title = L(Lab.UI.theme);
      theme.setAttribute("aria-label", theme.title);
    }
    const voice = $(".lab-voice");
    if (voice) {
      voice.title = L(o("Read-aloud voice", "朗读声音"));
      voice.setAttribute("aria-label", voice.title);
    }
    const home = $(".lab-nav .home");
    if (home) label(home, Lab.UI.home);
    const subjectLink = $(".lab-nav .crumb a");
    if (subjectLink && Lab.subject) label(subjectLink, Lab.subject);
    $$(".lab-lang button").forEach(button => pressed(button, button.dataset.lang === Lab.lang));
    if ($(".lab-footer > p")) {
      put(".lab-footer > p", curriculum);
    }
    renderRack();
    renderMode();
    drawWave();
    renderTuning();
    renderPiano();
    renderHistory();
  }
  const curriculum = o("Enrichment · Traditional Chinese instruments, Warring States culture, and sound.",
    "课外拓展 · 中国传统乐器、战国文化与声音。");
  function setupReadAloud() {
    const states = [
      ...Object.values(rackText), ...Object.values(modeText), ...Object.values(tuneText),
      ...Object.values(history).flat(), ...strikeMarks, curriculum,
      ...$$(".bz [data-nav]").map(el => o(el.dataset.nav, el.dataset.navZh)),
      ...Array.from({ length: 25 }, (_, i) => recordingCount(i)),
      ...Array.from({ length: melody.length }, (_, i) => songCount(i)),
      ...[0, 1].map(pairNote),
      ...bells.flatMap((pair, index) => pair.flatMap((midi, spot) => [readNote(midi), bellLabel(index, spot)])),
      ...melody.map(({ index, spot }) => nextBellLabel(index, spot)),
      ...["almond", "round"].flatMap(shape => strikeNames.map((_, spot) => modeNote(shape, spot))),
      ...degrees.map(degreeLabel),
      ...Array.from({ length: 41 }, (_, i) => [lengthText(41 + i), stringPitch(41 + i)]).flat(),
      ...Array.from({ length: 101 }, (_, i) => strengthText(100 + i)),
      ...Array.from({ length: 4 }, (_, i) => bridgeStep(i + 1)),
      ...pitchClasses.flatMap(key => [pianoNote(key), deltaText(key), o(pitchNames[key], pitchNames[key])]),
      ...[...new Set(bells.flat())].map(midi => o(noteName(midi), noteName(midi))),
      ...Array.from({ length: 7 }, (_, i) => pitchCount(i + 5)),
      ...Array.from({ length: 7 }, (_, i) => twelveMove(i + 5))
    ];
    // Shared read-aloud handles visible blocks. Register texts for states and panels that start hidden.
    const staticText = $$(":is(.bz, .bz-hero) :is([data-zh], [data-zh-html])").flatMap(el => {
      if (el.closest("[data-noread]")) return [];
      if (!el.dataset.zhHtml) return bi(o(el.dataset.en ?? el.textContent, el.dataset.zh));
      const template = document.createElement("template");
      template.innerHTML = el.dataset.zhHtml;
      const en = document.createElement("template");
      en.innerHTML = el.dataset.enHtml ?? el.innerHTML;
      en.content.querySelectorAll("small").forEach(small => small.before(" "));
      template.content.querySelectorAll("small").forEach(small => small.before(" "));
      return bi(o(en.content.textContent, template.content.textContent));
    });
    const quizTemplate = (pair, fields) => o(...["en", "zh"].map(lang =>
      pair[lang].replace(/\{(\w+)\}/g, (_, key) => fields[key])));
    const quizUI = [
      Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
      ...quiz.map((_, i) => quizTemplate(Lab.UI.q, { n: i + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, s) => quizTemplate(Lab.UI.done, { s, t: quiz.length })),
      ...quiz.map(({ options, answer }) => o(
        Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh
      ))
    ];
    const rows = [...staticText, ...states.flatMap(bi), ...quizUI.flatMap(bi)];
    const spokenRows = rows.flatMap(([text, lang]) => {
      // Match the shared reader's pronunciation of note names and omission of status icons.
      const plain = Lab.speechNorm(text.replace(/[★✓✗▶✅❌🎉]/gu, " "));
      const sharp = plain.replace(/\b([A-G])♯/g, (_, note) => lang === "zh" ? `升 ${note}` : `${note} sharp`);
      return [[plain, lang], [sharp, lang]].filter(([part]) => part !== text);
    });
    const rimCaptions = [modeText.almondName, modeText.roundName].flatMap(name => {
      const caption = $("#rimName + span");
      return bi(o(`${name.en} ${caption.dataset.en ?? caption.textContent}`, `${name.zh} ${caption.dataset.zh}`));
    });
    Lab.readAll(() => [...rows, ...spokenRows, ...rimCaptions]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain].flatMap(bi)));
    }
  }

  Lab.ready(() => {
    setupRack();
    setupMode();
    setupTuning();
    drawString();
    $$("#historyChoices button").forEach(button => {
      button.onclick = () => {
        historyPick = button.dataset.history;
        renderHistory();
      };
    });
    Lab.quiz($("#quiz"), quiz, { count: quiz.length });
    $("#quiz .qtext").tabIndex = -1;
    $("#quiz .qtext").setAttribute("role", "heading");
    $("#quiz .qtext").setAttribute("aria-level", "3");
    $("#quiz .feedback").setAttribute("role", "status");
    $("#quiz .explain").id = "quizExplanation";
    $("#quiz .qnext").setAttribute("aria-describedby", "quizExplanation");
    $("#quiz").addEventListener("click", event => {
      if (event.detail !== 0) return;
      if (event.target.closest(".opt")) $("#quiz .qnext").focus();
      if (event.target.closest(".qnext")) $("#quiz .qtext").focus();
    });
    setupReadAloud();
    Lab.onLang(renderLanguage);
  });
})();
