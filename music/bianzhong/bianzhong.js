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
  const pairNote = (spot, heard) => {
    const name = strikeNames[spot];
    const note = heard ? noteName(bells[featured][spot]) : "—";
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
    welcome: o("Tap the glowing C to strike the bell’s center.", "敲亮着的“正”，也就是钟面中央的正鼓。"),
    guess: o("Now tap S to strike the side of the same bell.", "再敲“侧”，也就是靠边的侧鼓。"),
    first: o("Pitch means how high or low a note sounds.", "音高就是声音的高低。"),
    twoPlayed: o("Compare the two notes from this bell.", "听听同一口钟敲出的两个音。"),
    reveal: o("★ One bell, two pitches! The side note sounds higher.", "★ 一钟双音！这口钟的侧鼓音更高。"),
    revealSame: o("A surprise! The side note sounds higher on this same bell.", "没想到吧！同一口钟，侧鼓的音更高。"),
    revealDifferent: o("★ You called it! The side note sounds higher on this bell.", "★ 猜对了！这口钟的侧鼓音更高。"),
    open: o("Tap a small top bell and a big bottom bell.", "试敲上层的小钟，再敲下层的大钟。"),
    size: o("★ The big bells ring lower. Try making up a tune.", "★ 大钟的音更低。试着敲出自己的旋律吧。"),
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
  const rack = { open: false, guess: null, last: null, message: "", touched: new Set(), tiers: new Set() };
  const song = { step: -1, message: "songWait", phase: "idle" };
  const recording = { notes: [], active: false, playback: -1, message: "recordWait", lastTime: 0 };
  let rackPlayback;
  const rackVoices = "rack";
  const songVoices = "song";
  const takeVoices = "take";
  const bellButtons = [];
  const bellTimers = [];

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
        bellButtons.push({ bell, spots, buttons });
        tier.append(bell);
      }
      host.append(tier);
    }
  }
  function renderRack() {
    $("#bellRack").toggleAttribute("data-open", rack.open);
    show("#rackPreview", rack.touched.size === 0);
    show("#openRack", !rack.open && rack.touched.size === 2);
    show("#rackMore", rack.open);
    show("#rackReset", rack.touched.size > 0);
    show("#rackGuess", rack.touched.size === 1 && !rack.guess);
    show("#rackPrompt", !rack.open && rack.touched.size === 1 && !rack.guess);
    show("#rackPair", !rack.open && rack.touched.size > 0);
    show("#notation", rack.touched.size === 2);
    show("#rackNote", rack.touched.size === 2);
    put("#rackPrompt", rackPrompts.guess);
    put("#centerRead", pairNote(0, rack.touched.has(0)));
    put("#sideRead", pairNote(1, rack.touched.has(1)));
    put("#mute span:last-child", rackText[muted ? "unmute" : "mute"]);
    const target = song.phase === "follow" ? melody[song.step] : null;
    const lead = target ? nextBellLabel(target.index, target.spot) : rack.open ? rackText.open :
      rack.touched.size === 2 ? rackText.twoPlayed : rack.guess ? rackText.guess :
        rack.touched.size === 1 ? rackText.first : rackText.welcome;
    put("#rackLead", lead);
    bellButtons.forEach(({ spots, buttons }, index) => {
      spots.hidden = !rack.open && index !== featured;
      buttons.forEach((button, spot) => {
        button.hidden = !rack.open && index === featured && spot === 1 && !rack.guess;
        const targetOn = target?.index === index && target?.spot === spot;
        const mark = $("span", button);
        if (mark.textContent !== L(strikeMarks[spot])) mark.textContent = L(strikeMarks[spot]);
        label(button, targetOn ? nextBellLabel(index, spot) : bellLabel(index, spot));
        if (targetOn) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
        button.classList.toggle("bz-target", targetOn);
      });
    });
    $$("#rackGuess button").forEach(button => pressed(button, button.dataset.guess === rack.guess));
    put("#rackFeedback", rackText[rack.message]);
    const liveSong = song.phase !== "idle";
    const liveTake = recording.active || rackPlayback?.group === takeVoices;
    show("#activeTake", liveSong || liveTake || recording.notes.length > 0);
    show("#activeTakeStop", liveTake || (liveSong && song.phase !== "complete"));
    show("#activeTakePlay", !liveSong && !liveTake && recording.notes.length > 0);
    put("#activeTakeStatus", song.phase === "follow" && song.message === "follow" && song.step ?
      songCount(song.step) : liveSong ? rackText[song.message] : noteStatus());
    put("#activeTakeStop", liveSong ? rackPrompts.stopSong : rackText[recording.active ? "stopRecord" : "stopPlay"]);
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
      put("#rackNote", "");
      return;
    }
    const dots = "•".repeat(Math.abs(octave(note) - 4));
    const degree = jianpu[note % 12];
    host.innerHTML = `<small>${note >= 72 ? dots : ""}</small>${degree}<small>${note < 60 ? dots : ""}</small>`;
    const y = 73 - ((octave(note) - 4) * 7 + staffSteps[note % 12]) * 5;
    const ledger = [];
    for (let line = 73; line <= y; line += 10) ledger.push(`M64 ${line}H88`);
    for (let line = 13; line >= y; line -= 10) ledger.push(`M64 ${line}H88`);
    $("#noteStaff").setAttribute("viewBox", octave(note) === 3 ? "0 0 134 113" : octave(note) >= 6 ? "0 -15 134 100" : "0 0 134 86");
    $("#staffLedger").setAttribute("d", ledger.join(" "));
    $("#staffNotehead").setAttribute("cy", y);
    $("#staffNotehead").setAttribute("transform", `rotate(-16 76 ${y})`);
    $("#staffAccidental").setAttribute("y", y + 6);
    $("#staffAccidental").toggleAttribute("hidden", !degree.includes("♯"));
    put("#rackNote", readNote(note));
  }
  function hitBell(index, spot, group) {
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
    rack.last = bells[index][spot];
    chime(index, spot, group);
    renderNotation();
  }
  function strikeRack(index, spot, keyboard) {
    if (rackPlayback) cancelPlayback();
    hitBell(index, spot, rackVoices);
    if (!rack.open) {
      rack.touched.add(spot);
      rack.message = rack.touched.size === 2 ?
        ({ same: "revealSame", different: "revealDifferent" }[rack.guess] || "reveal") :
        "";
    } else {
      rack.tiers.add(Math.floor(index / 3));
      rack.message = rack.tiers.has(0) && rack.tiers.has(2) ? "size" : "";
    }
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
  const rackPrompts = {
    guess: o("Same bell, new spot. Will the pitch change?", "同一口钟，换个地方敲，音高会变吗？"),
    stopSong: o("Stop song", "停止旋律")
  };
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
    show("#songStop", song.phase === "follow" || song.phase === "demo");
    show("#songScore", song.phase !== "idle");
    put("#songStatus", rackText[song.message]);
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
    $$("#rackGuess button").forEach(button => {
      button.onclick = () => {
        rack.guess = button.dataset.guess;
        renderRack();
        bellButtons[featured].buttons[1].focus();
      };
    });
    $("#openRack").onclick = () => {
      rack.open = true;
      rack.message = "";
      renderRack();
      bellButtons[featured].buttons[0].focus();
    };
    $("#mute").onclick = () => {
      muted = !muted;
      $("#mute").toggleAttribute("data-muted", muted);
      put("#mute span:last-child", rackText[muted ? "unmute" : "mute"]);
      if (master) master.gain.setTargetAtTime(muted ? 0 : .68, audio.currentTime, .02);
    };
    $("#songStart").onclick = () => {
      cancelPlayback();
      stopRecording();
      Object.assign(song, { phase: "follow", step: 0, message: "follow" });
      renderRack();
      showSongInView();
    };
    $("#songHear").onclick = () => {
      cancelPlayback();
      stopRecording();
      Object.assign(song, { phase: "demo", step: -1, message: "playing" });
      playSequence(melody, songVoices, i => {
        song.step = i;
        renderSong();
      }, () => {
        Object.assign(song, { phase: "idle", step: -1, message: "songEnd" });
        const returnToRack = document.activeElement === $("#activeTakeStop");
        renderRack();
        if (returnToRack) bellButtons[featured].buttons[0].focus({ preventScroll: true });
      }, 850);
      renderRack();
      $("#bellRack").scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
      $("#activeTakeStop").focus({ preventScroll: true });
    };
    $("#songStop").onclick = () => {
      cancelPlayback();
      resetSong();
      renderRack();
      $("#songStart").focus();
    };
    $("#recordToggle").onclick = () => {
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
      cancelPlayback();
      stopGroup(rackVoices);
      bellTimers.forEach(clearTimeout);
      bellButtons.forEach(({ bell, buttons }) => {
        bell.removeAttribute("data-hit");
        buttons.forEach(button => button.classList.remove("bz-hit"));
      });
      resetSong();
      Object.assign(recording, { notes: [], active: false, playback: -1, message: "recordWait" });
      rack.touched.clear();
      rack.tiers.clear();
      Object.assign(rack, { open: false, guess: null, message: "", last: null });
      $("#songPanel").open = $("#recordPanel").open = false;
      $("#notation").open = false;
      renderRack();
      bellButtons[featured].buttons[0].focus();
    };
  }

  // Cross-sections and modes. The rotating pair is degenerate in the ideal round rim.
  const mode = { shape: "almond", spot: null, seen: new Set(), roundSeen: new Set(), guess: null, frame: 0, start: 0 };
  const modeText = {
    almondName: o("Almond-shaped rim.", "杏仁形钟口。"),
    roundName: o("Round rim.", "圆形钟口。"),
    wait: o("Now try the other spot. The hollow dots mark places that stay still.", "再试另一处。空心点标出几乎不动的位置。"),
    almond: o("The still points shifted. The rim bends more easily one way, so that pattern vibrates slower.", "空心点换了位置。钟口沿一个方向更容易变形，那种振动就更慢。"),
    round: o("★ Same pitch. The two patterns bend this ideal round rim equally easily.", "★ 音高相同。理想圆口沿这两个方向同样容易变形。"),
    roundSurprise: o("Surprise! Both are the same pitch. This ideal round rim flexes equally in both directions.", "没想到吧！两处音高相同。理想圆口在两个方向上的振动一样快。"),
    switch: o("Tap both spots on this rim.", "在这个钟口上，两处都敲一敲。"),
    waveStart: o("Start with a soft tap.", "先轻轻敲一下。"),
    waveSoft: o("Here’s the soft tap. Take a guess before trying a firm tap.", "这是轻敲的波形。先猜一猜，再试着重敲。"),
    waveTaller: o("★ You spotted it! The peaks are twice as tall. The pitch stays the same.", "★ 猜对了！波峰的高度变成两倍，音高没变。"),
    waveCloser: o("Look at the spacing. It stayed the same. The peaks are twice as tall.", "看看间距，它没变。波峰的高度变成两倍。"),
    waveGuess: o("Prediction set. Try a firm tap.", "猜好了。重敲试试。"),
    waveBoth: o("The solid line shows your soft tap. Compare it with the dashed firm tap.", "实线是轻敲的波形，虚线是重敲的。比一比。")
  };
  const modeHz = bells[featured].map(midiHz);
  const modeFrequency = () => mode.shape === "round" ? modeHz[0] : modeHz[mode.spot];
  let waveTap = 0, waveRevealed = false, waveGuess = null;
  function modePoint(angle, displacement = 0) {
    const x = Math.cos(angle), y = Math.sin(angle);
    // The almond outline is the overlap of two offset circles.
    const radius = mode.shape === "round" ? 94 : Math.sqrt(151 ** 2 - (85 * x) ** 2) - 85 * Math.abs(y);
    return [180 + (radius + displacement) * x, 126 + (radius + displacement) * y];
  }
  function modePath(phase, amplitude) {
    const orientation = Math.PI / 2 - (mode.spot || 0) * Math.PI / 4;
    return Array.from({ length: 96 }, (_, i) => {
      const angle = i / 96 * 2 * Math.PI;
      const distance = amplitude * Math.cos(2 * (angle - orientation)) * phase;
      const [x, y] = modePoint(angle, distance);
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join("") + "Z";
  }
  function drawMode(phase = 1, amplitude = 10) {
    $("#modeBase").setAttribute("d", modePath(0, 0));
    show("#modeRing", mode.spot !== null);
    show("#modeGhost", mode.spot !== null);
    show("#modeNodes", mode.spot !== null);
    show("#modeStrike", mode.spot !== null);
    if (mode.spot === null) return;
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
  function modeNote(shape, spot, heard = true) {
    const hz = fixed(shape === "round" ? modeHz[0] : modeHz[spot]);
    return o(`${strikeNames[spot].en} · ${heard ? hz + " Hz" : "—"}`,
      `${strikeNames[spot].zh} · ${heard ? hz + " 赫兹" : "—"}`);
  }
  function renderMode() {
    const heard = mode.shape === "round" ? mode.roundSeen : mode.seen;
    show("#modePair", heard.size > 0);
    put("#rimName", modeText[`${mode.shape}Name`]);
    [0, 1].forEach(spot => put(spot === 0 ? "#rimCenter" : "#rimSide", modeNote(mode.shape, spot, heard.has(spot))));
    show("#modeCompare", mode.seen.size === 2 && (mode.shape === "almond" || mode.roundSeen.size === 2));
    show("#shapeGuess", !mode.guess);
    show("#shapeButtons", !!mode.guess);
    show("#shapeAlmond", mode.roundSeen.size === 2);
    show("#modeGloss", mode.seen.size >= 1);
    show("#modeReset", mode.seen.size >= 1);
    const triedBoth = heard.size === 2;
    const why = mode.spot === null ? modeText.switch : triedBoth ?
      modeText[mode.shape === "round" && mode.guess === "different" ? "roundSurprise" : mode.shape] : modeText.wait;
    put("#modeWhy", mode.guess || mode.spot !== null ? why : "");
    $$("#shapeGuess button").forEach(button => pressed(button, button.dataset.guess === mode.guess));
    pressed($("#shapeRound"), mode.shape === "round");
    pressed($("#shapeAlmond"), mode.shape === "almond");
    drawMode();
  }
  function strikeMode(spot) {
    mode.spot = spot;
    (mode.shape === "almond" ? mode.seen : mode.roundSeen).add(spot);
    sound(modeFrequency(), bellPartials, mode.shape === "round" ? 2.2 : 1.25, 1, "rim");
    cancelAnimationFrame(mode.frame);
    renderMode();
    if (!reducedMotion.matches) {
      mode.start = performance.now();
      mode.frame = requestAnimationFrame(animateMode);
    }
  }
  function drawWave() {
    const curve = amplitude => Array.from({ length: 161 }, (_, i) =>
      `${i ? "L" : "M"}${i * 2},${(58 - amplitude * Math.sin(i / 20 * Math.PI)).toFixed(1)}`).join(" ");
    $("#waveLine").setAttribute("d", curve(waveTap === 2 ? 37 : waveTap === 1 ? 18.5 : 0));
    $("#waveBaseline").setAttribute("d", curve(waveTap === 1 ? 37 : 18.5));
    show("#waveBaseline", waveRevealed);
    show("#waveQuestion", waveTap === 1 && !waveGuess);
    show("#waveGuess", waveTap === 1 && !waveGuess && !waveRevealed);
    show("#firmTap", !!waveGuess);
    show("#waveReset", waveTap !== 0);
    pressed($("#softTap"), waveTap === 1);
    pressed($("#firmTap"), waveTap === 2);
    const feedback = waveTap === 0 ? "waveStart" :
      waveTap === 1 ? (waveRevealed ? "waveBoth" : waveGuess ? "waveGuess" : "waveSoft") :
        (waveGuess === "taller" ? "waveTaller" : "waveCloser");
    put("#waveRead", modeText[feedback]);
    show("#waveWhy", waveRevealed);
  }
  function setupMode() {
    $("#modeCenter").onclick = () => strikeMode(0);
    $("#modeSide").onclick = () => strikeMode(1);
    $("#modeReset").onclick = () => {
      cancelAnimationFrame(mode.frame);
      stopGroup("rim");
      Object.assign(mode, { shape: "almond", spot: null, guess: null });
      mode.seen.clear();
      mode.roundSeen.clear();
      renderMode();
      $("#modeCenter").focus();
    };
    $$("#shapeGuess button").forEach(button => {
      button.onclick = () => {
        mode.guess = button.dataset.guess;
        renderMode();
        $("#shapeRound").focus();
      };
    });
    [["#shapeRound", "round"], ["#shapeAlmond", "almond"]].forEach(([id, shape]) => {
      $(id).onclick = event => {
        if (mode.shape === shape) return;
        cancelAnimationFrame(mode.frame);
        Object.assign(mode, { shape, spot: null });
        renderMode();
        if (event.detail === 0 || !$(id).getClientRects().length) $("#modeCenter").focus();
      };
    });
    $$("#waveGuess button").forEach(button => {
      button.onclick = () => {
        waveGuess = button.dataset.guess;
        drawWave();
        $("#firmTap").focus();
      };
    });
    [["#softTap", 1], ["#firmTap", 2]].forEach(([id, level]) => {
      $(id).onclick = () => {
        waveTap = level;
        if (level === 2) waveRevealed = true;
        stopGroup("wave");
        sound(modeHz[0], bellPartials, 1.15, level * .36, "wave");
        drawWave();
      };
    });
    $("#waveReset").onclick = () => {
      stopGroup("wave");
      waveTap = 0;
      waveGuess = null;
      waveRevealed = false;
      drawWave();
      $("#softTap").focus();
    };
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
    step: 0, shown: 0, plucked: false, guessed: null, built: 5, key: null,
    compared: "", heardBoth: false, compareGuess: null, previous: null, stringFrame: 0, melodyTimers: []
  };
  const tuneText = {
    start: o("Pluck a string about as long as a small guitar.", "拨一拨这根弦。它差不多有一把小吉他长。"),
    predict: o("Shorter string. Higher or lower pitch?", "弦变短，音会更高还是更低？"),
    test: o("Move the bridge to test your guess.", "移琴码，试试你猜得对不对。"),
    build: o("Can you make five notes with the same string?", "一根弦能调出五个音吗？"),
    short: o("Under the same tension, the shorter string vibrates faster. That makes its pitch higher.", "弦拉得一样紧时，较短的弦振动更快，音更高。"),
    shortHigher: o("★ You called it! The shorter string vibrates faster and sounds higher.", "★ 猜对了！弦变短，振动更快，音就升高。"),
    shortLower: o("The pitch went up. The shorter string fits more vibrations into each second.", "音升高了。弦缩短后，每秒振动次数变多。"),
    long: o("Adding a third makes the string longer and its pitch lower.", "弦长加上三分之一，音就降低。"),
    five: o("★ Five pitches built! Play them like a five-note game jingle.", "★ 五音齐了！用它们拨一段游戏开场曲吧。"),
    rule: o("Taking away or adding a third is the thirds rule.", "弦长减去或加上三分之一，这叫三分损益法。"),
    first: o("Shorten by a third", "减去三分之一"),
    add: o("Lengthen by a third", "加上三分之一"),
    pianoHint: o("★ All twelve! The original bells also cover twelve pitches in their middle range.", "★ 十二律齐了！曾侯乙编钟的中间音区也能奏齐十二个半音。"),
    ancient: o("Playing the thirds-rule pitch.", "正在播放三分损益律的音。"),
    piano: o("Playing the equal-tempered pitch.", "正在播放十二平均律的音。"),
    both: o("The sound pulses. The two pitches are slightly apart.", "声音忽强忽弱。两个音的音高略有差别。"),
    bothSteady: o("See the little dips? The two pitches are slightly apart, so the sound pulses.", "看到曲线的起伏了吗？音高略有差别，声音就会忽强忽弱。"),
    bothPulse: o("★ You found the pulse! The pitches are slightly apart.", "★ 猜对了！两个音的音高略有差别，所以声音有起伏。"),
    unison: o("The sound stays steady. Both tunings start at the same C.", "声音没有起伏。两种定音方法都从同一个 C 音开始。"),
    unisonPulse: o("Try another key. Both tunings start at this same C, so there’s no pulse.", "换个键试试。两种定音方法的 C 音一样，所以声音没有起伏。"),
    compareReady: o("Prediction set. Play the two pitches together.", "猜好了。把两个音一起播放。"),
    choosePitch: o("Play any available key to pick a pitch.", "任选一个可拨的琴键，听听音高。")
  };
  const degreeLabel = note => o(`${note.name.en} · ${note.number}`, `${note.name.zh} · ${note.number}`);
  function tuneLength(step) {
    const length = stringLengths[step];
    const degree = degrees.find(item => item.step === step).name;
    return o(`${degree.en} · ${length} cm · ${fixed(stringHz(length))} Hz`, `${degree.zh} · ${length} 厘米 · ${fixed(stringHz(length))} 赫兹`);
  }
  function drawString(wave = 0) {
    const x = 46 + 246 * stringLengths[tuning.shown] / stringStart;
    $("#stringBridge").setAttribute("transform", `translate(${x},0)`);
    $("#activeString").setAttribute("d", `M46 86Q${(46 + x) / 2} ${86 + wave} ${x} 86`);
  }
  function drawPreviousString() {
    const step = tuning.previous;
    show("#previousString", step !== null);
    if (step !== null) {
      const x = 46 + 246 * stringLengths[step] / stringStart;
      $("#previousString").setAttribute("d", `M46 99H${x}V91`);
    }
  }
  function pluckString(step) {
    tuning.shown = step;
    $("#stringSvg").setAttribute("data-plucked", "");
    sound(stringHz(stringLengths[step]), pluckPartials, 1.08, 1, "string");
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
    renderTuning();
  }
  function renderTuning() {
    const step = tuning.step;
    drawPreviousString();
    show("#tuneGuess", tuning.plucked && step === 0 && !tuning.guessed);
    show("#tuneReset", tuning.plucked);
    show("#tuneStep", !!tuning.guessed && step < 4);
    show("#pluck", step === 0);
    show("#scaleTray", step === 4);
    show("#hearFive", step === 4);
    show("#fiveWhy", step === 4);
    show("#pianoPanel", step === 4);
    put("#tuneQuestion", tuneText[!tuning.plucked ? "start" : step === 0 ? (tuning.guessed ? "test" : "predict") :
      step < 4 ? "build" : "rule"]);
    put("#tuneRead", tuning.plucked ? tuneLength(tuning.shown) : "");
    put("#tuneStep", tuneText[step % 2 ? "add" : "first"]);
    const firstResult = tuning.guessed === "higher" ? "shortHigher" : "shortLower";
    const why = ["", firstResult, "long", "short", "five"][step];
    put("#tuneWhy", tuneText[why]);
    $$("#fiveNotes button").forEach(button => {
      const note = degrees[+button.dataset.degree];
      pressed(button, note.step === tuning.shown);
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
    show("#twelveStep", count < 12);
    put("#twelveStatus", count === 12 ? tuneText.pianoHint : pitchCount(count));
    put("#twelveMove", count > 5 ? twelveMove(count - 1) : "");
    const key = tuning.key;
    show("#comparePanel", key !== null);
    show("#pianoReset", key !== null || count > 5);
    show("#compareGuess", !tuning.heardBoth && !tuning.compareGuess);
    show("#hearBoth", !!tuning.compareGuess);
    show("#beatFigure", tuning.heardBoth);
    show("#compareDetails", tuning.heardBoth);
    put("#pianoNote", key === null ? tuneText.choosePitch : pianoNote(key));
    put("#compareRead", key === null ? "" : deltaText(key));
    put("#compareSound", tuneText[tuning.compared || (tuning.compareGuess ? "compareReady" : "")]);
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
      tuning.heardBoth = true;
      tuning.compared = key === 0 ? (tuning.compareGuess === "pulse" ? "unisonPulse" : "unison") :
        ({ steady: "bothSteady", pulse: "bothPulse" }[tuning.compareGuess] || "both");
      drawBeat(key);
    } else {
      sound(kind === "ancient" ? thirdsHz : pianoHz, kind === "ancient" ? pluckPartials : pianoPartials, 1.65, 1, "compare");
      tuning.compared = kind;
    }
    renderPiano();
  }
  function pickPitch(key) {
    if (key !== tuning.key) {
      Object.assign(tuning, { key, heardBoth: false, compareGuess: null });
      $("#compareDetails").open = false;
    }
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
    $$("#tuneGuess button").forEach(button => {
      button.onclick = () => {
        tuning.guessed = button.dataset.guess;
        renderTuning();
        $("#tuneStep").focus();
      };
    });
    degrees.forEach((note, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bz-button";
      button.dataset.degree = index;
      button.onclick = () => {
        stopFive();
        tuning.previous = tuning.shown;
        pluckString(note.step);
      };
      $("#fiveNotes").append(button);
    });
    $("#pluck").onclick = () => {
      stopFive();
      tuning.plucked = true;
      pluckString(tuning.shown);
    };
    $("#tuneStep").onclick = () => {
      stopFive();
      tuning.previous = tuning.shown;
      tuning.step++;
      pluckString(tuning.step);
      if (tuning.step === 4) $("#hearFive").focus({ preventScroll: true });
    };
    $("#tuneReset").onclick = () => {
      stopFive();
      stopGroup("compare");
      cancelAnimationFrame(tuning.stringFrame);
      Object.assign(tuning, {
        step: 0, shown: 0, plucked: false, guessed: null, built: 5, key: null,
        compared: "", heardBoth: false, compareGuess: null, previous: null
      });
      $("#pianoPanel").open = false;
      $("#comparePanel").open = false;
      $("#compareDetails").open = false;
      $("#stringSvg").removeAttribute("data-plucked");
      drawString();
      renderTuning();
      renderPiano();
      $("#pluck").focus();
    };
    $("#hearFive").onclick = () => {
      stopFive();
      if (!muted) initAudio();
      tuning.melodyTimers = degrees.map((note, index) => setTimeout(() => {
        tuning.previous = tuning.shown;
        pluckString(note.step);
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
      Object.assign(tuning, { built: 5, key: null, compared: "", heardBoth: false, compareGuess: null });
      $("#comparePanel").open = false;
      $("#compareDetails").open = false;
      renderPiano();
      $("#twelveStep").focus();
    };
    $$("#compareGuess button").forEach(button => {
      button.onclick = () => {
        tuning.compareGuess = button.dataset.guess;
        tuning.compared = "";
        renderPiano();
        $("#hearBoth").focus();
      };
    });
    [["#hearAncient", "ancient"], ["#hearPiano", "piano"], ["#hearBoth", "both"]].forEach(([id, kind]) => {
      $(id).onclick = () => compareTuning(kind);
    });
  }

  const history = {
    start: [
      o("Can you find all three clues?", "你能找齐三条线索吗？"),
      o("Pick the clue you’d look for first in the museum.", "如果你就在展厅，会先看哪条线索？")
    ],
    dig: [
      o("1978 · Suizhou, Hubei", "1978 年 · 湖北随州"),
      o("Archaeologists found 65 bells in the tomb of Marquis Yi of Zeng.", "考古人员在曾侯乙墓出土了 65 件钟。"),
      o("A bell from the king of Chu bears the date 433 BCE. That dates the burial to around then, early in the Warring States period.", "楚王赠送的钟，刻着相当于公元前 433 年的纪年。墓葬大约在那时，属于战国早期。")
    ],
    cast: [
      o("About 2.6 metric tons of bells", "钟体总重约 2.6 吨"),
      o("The bells weigh about as much as two small cars. Makers cast them by pouring melted bronze into molds.", "这些钟约有两辆小汽车那么重。工匠把熔化的青铜倒进模具，铸成钟。"),
      o("The shape and thickness affect how each bell flexes and rings.", "钟体的形状和厚度会影响钟的振动和声音。")
    ],
    words: [
      o("Notes written in bronze", "刻在青铜上的乐音"),
      o("The bells, rack, and hooks carry 3,755 characters. Some inscriptions name pitches and show how they relate.", "编钟、钟架和挂钩上共有 3755 个字。有些铭文记下音名和音高之间的关系。"),
      o("These pitch labels work a little like note names on a music app.", "这些音名有点像音乐软件上的音符标签。")
    ]
  };
  let historyPick = null;
  const historySeen = new Set();
  const historyProgress = count => count === 3 ?
    o("★ All three clues found!", "★ 三条线索都找齐了！") :
    o(`${count} of 3 clues found.`, `已找到 ${count} 条线索，共 3 条。`);
  function renderHistory() {
    const items = history[historyPick || "start"];
    ["#historyName", "#historyText", "#historyMore"].forEach((id, i) => put(id, items[i] || ""));
    $$("#historyChoices button").forEach(button => {
      pressed(button, button.dataset.history === historyPick);
      button.toggleAttribute("data-found", historySeen.has(button.dataset.history));
    });
    put("#historyProgress", historySeen.size ? historyProgress(historySeen.size) : "");
    show("#historyReset", historySeen.size > 0);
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
    label($("#historyChoices"), o("Museum clues", "博物馆线索"));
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
      ...Object.values(rackText), ...Object.values(rackPrompts), ...Object.values(modeText), ...Object.values(tuneText),
      ...Object.values(history).flat(), ...strikeMarks, curriculum,
      ...$$(".bz [data-nav]").map(el => o(el.dataset.nav, el.dataset.navZh)),
      ...Array.from({ length: 3 }, (_, i) => historyProgress(i + 1)),
      ...Array.from({ length: 25 }, (_, i) => recordingCount(i)),
      ...Array.from({ length: melody.length }, (_, i) => songCount(i)),
      ...[0, 1].flatMap(spot => [pairNote(spot, false), pairNote(spot, true), modeNote("almond", spot, false)]),
      ...bells.flatMap((pair, index) => pair.flatMap((midi, spot) => [readNote(midi), bellLabel(index, spot)])),
      ...melody.map(({ index, spot }) => nextBellLabel(index, spot)),
      ...["almond", "round"].flatMap(shape => strikeNames.map((_, spot) => modeNote(shape, spot))),
      ...degrees.flatMap((note, index) => [tuneLength(index), degreeLabel(note)]),
      ...pitchClasses.flatMap(key => [pianoNote(key), deltaText(key), o(pitchNames[key], pitchNames[key])]),
      ...[...new Set(bells.flat())].map(midi => o(noteName(midi), noteName(midi))),
      ...Array.from({ length: 7 }, (_, i) => pitchCount(i + 5)),
      ...Array.from({ length: 7 }, (_, i) => twelveMove(i + 5))
    ];
    // Shared read-aloud handles visible blocks. Register texts for states and panels that start hidden.
    const staticText = $$(":is(.bz, .bz-hero) :is([data-zh], [data-zh-html])").flatMap(el => {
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
      const caption = $("#modeSvg + figcaption span");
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
        historySeen.add(historyPick);
        renderHistory();
      };
    });
    $("#historyReset").onclick = () => {
      historyPick = null;
      historySeen.clear();
      renderHistory();
      $("#historyChoices button").focus();
    };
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
