(() => {
  'use strict';

  const $ = Lab.$;
  const spoken = new Map();
  const pair = (en, zh) => ({en, zh});
  function words(en, zh) {
    const label = pair(en, zh);
    spoken.set(en + '\0' + zh, label);
    return label;
  }
  const L = Lab.L;
  const join = (a, b) => ({en:a.en + ' · ' + b.en, zh:a.zh + ' · ' + b.zh});
  const say = (element, pair) => {
    const text = L(pair);
    if (element.dataset.bandText === text) return;
    element.dataset.bandText = text;
    if (Lab.lang === 'zh' && pair?.zhPhrases) {
      const nodes = pair.zhPhrases.flatMap((phrase, index) => {
        const span = document.createElement('span');
        span.className = 'quiz-phrase';
        span.textContent = phrase;
        return index === 0 ? [span] : [document.createElement('wbr'), span];
      });
      element.replaceChildren(...nodes);
    } else {
      element.textContent = text;
    }
  };
  const empty = words('', '');
  const rest = words('Rest', '留空');
  const parts = [
    {name:words('Intro', '前奏'), color:'#92d9e7'},
    {name:words('Verse', '主歌'), color:'#b4e6b1'},
    {name:words('Chorus 1', '副歌 1'), color:'#f6c2ff'},
    {name:words('Bridge', '过渡段'), color:'#ffe09d'},
    {name:words('Chorus 2', '副歌 2'), color:'#f6c2ff'},
    {name:words('Outro', '尾奏'), color:'#fbb6ad'}
  ];
  const partTitles = parts.map(({name}, i) => {
    if (i === 2) return words('First chorus', '第一段副歌');
    if (i === 4) return words('Final chorus', '最后一段副歌');
    return name;
  });
  const tracks = [
    {name:words('Drums', '鼓组'), symbol:'◉', clips:[rest, words('Soft beat', '轻拍'), words('Full beat', '强拍')]},
    {name:words('Bass', '贝斯'), symbol:'≈', clips:[rest, words('Steady bass', '平稳低音'), words('Bouncy bass', '跳跃低音')]},
    {name:words('Chords', '和弦'), symbol:'▤', clips:[rest, words('Glowing pad', '柔和铺底'), words('Short stabs', '短促和弦')]},
    {name:words('Melody', '旋律'), symbol:'✦', clips:[rest, words('Main hook', '主旋律'), words('Higher hook', '高音变奏')]}
  ];
  const moods = [
    {name:words('Daylight', '明亮日光'), sky:'#865559', glow:'#de936a'},
    {name:words('Twilight', '静静暮色'), sky:'#26376e', glow:'#526ba9'},
    {name:words('Epic', '壮阔'), sky:'#572e5a', glow:'#bb5f83'},
    {name:words('Chill', '松弛'), sky:'#255458', glow:'#4b9d8b'}
  ];
  const opening = [[0,0,1,1], [2,2,1,1]];
  const studioModes = ['song', 'part', 'loop'];
  const text = {
    ready:words('Select a section to preview it.', '选一个段落，就能试听。'), finished:words('Playback finished. Try another edit.', '播放结束。再改一处试试。'),
    play:words('▶ Play song', '▶ 播放整首'), stop:words('■ Stop', '■ 停止'),
    preview:words('▷ Hear section', '▷ 试听选中段'),
    playing:words('Playing the song', '正在播放整首'), opened:words('Demo restored. Try a new edit.', '示范曲已恢复。再改一处试试。'),
    liveSound:words('▶ Play with sound', '▶ 开启声音'),
    liveStop:words('■ Stop sound', '■ 关闭声音'),
    lightsPause:words('Pause lights', '暂停灯光'),
    lightsResume:words('Animate lights', '播放灯光'),
    liveParts:words('Bring band parts in or out', '让乐队声部加入或休息'),
    mixLoop:words('↻ Loop this mix', '↻ 循环试听混音'),
    panReplay:words('▷ Hear the tune move right', '▷ 听旋律向右移'),
    panStart:words('The tune starts in the center.', '旋律先从中央响起。'),
    panTune:words('Tune in the center', '旋律在中间'),
    panMoved:words('Tune to the right', '旋律偏右'),
    panShift:words('The tune has moved right.', '旋律移到了右边。'),
    moodApplied:words('Chords and tempo applied. Play your song in the arrangement.', '和弦与速度已应用。到编曲区播放整首歌。'),
    center:words('Center', '居中'),
    codeReady:words('Code ready. Copy it from the box to share.', '作品码已生成。复制输入框里的内容就能分享。'),
    codeLoaded:words('Song opened. Press play to hear it.', '作品已打开。按播放键试听。'),
    codeError:words('That code didn’t open. Try pasting the whole Band Studio code.', '打不开这个作品码。请粘贴完整的工作室作品码。'),
    waveWorking:words('Making your stereo WAV…', '正在生成立体声 WAV……'),
    waveDone:words('Your stereo WAV is ready.', '立体声 WAV 已生成。'),
    waveError:words('WAV export failed in this browser. Your song code still works.', '这个浏览器没能导出 WAV。你仍可以生成作品码。'),
    audioError:words('Audio couldn’t start. You can still follow the pictures and change the tracks.', '声音没能播放。你仍可以看图和编辑音轨。'),
    previewing:words('Previewing', '正在试听'), playMap:words('Song sections', '歌曲段落'),
    clipboard:words('Available clips', '可选音块'),
    trackPicker:words('Choose a track to mix', '选择要混音的音轨'),
    moodPicker:words('Choose chords and listen', '选择和弦并试听'),
    challengePicker:words('Choose a challenge', '选择挑战'),
    photo:words('Rows of faders on a real mixing desk', '调音台上一排排的音量推子'),
    loaded:words('Practice setup loaded. Try a change and listen.', '练习片段已就绪。改一处，再听听看。'),
    challengeReady:words('Try your own song, or load the practice setup to hear the problem.', '可以用自己的歌试试，也可以载入练习片段，先听听问题。'),
  };
  const mixKeys = ['volume', 'pan', 'echo', 'reverb'];
  const defaults = () => ({
    v:1, mood:0, tempo:104,
    clips:[[0,0,1,1], [1,1,1,0], [2,2,2,1], [0,0,1,2], [2,2,2,2], [0,0,1,1]],
    mix:[
      {volume:75, pan:0, echo:0, reverb:5},
      {volume:65, pan:0, echo:0, reverb:0},
      {volume:55, pan:-30, echo:0, reverb:20},
      {volume:75, pan:20, echo:10, reverb:15}
    ]
  });
  let song = defaults();
  let selected = 2;
  let clipTrack = 3;
  let mixTrack = 3;
  let panShifted = false;
  let choice = 0, tempo = 104;
  let moodStatus = empty, mixStatus = empty, liveStatus = empty;
  let moodTimer;
  let challenge = 0;
  let challengeResult = text.challengeReady;
  let challengeActive = false, challengeWon = false;
  let saveStatus = empty;
  let playback = '';
  let transportMessage = text.ready;
  let lastFrame = {};
  let playRequest = 0;
  let exporting = false;
  let drag = null;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stackCount = clips => clips.filter(Boolean).length;
  const pressed = (element, value) => element.setAttribute('aria-pressed', String(value));
  const label = (element, pair) => element.setAttribute('aria-label', L(pair));

  const challenges = [
    {
      name:words('Big chorus', '让副歌更饱满'),
      prompt:words('Fill the first chorus with all four parts. Leave a gap in the verse.', '给第一段副歌配齐四个声部。主歌至少留空一个声部。'),
      prepare() { song.clips[1] = [1,1,1,0]; song.clips[2] = [1,0,0,1]; selected = 2; clipTrack = 1; },
      pass:() => stackCount(song.clips[2]) === 4 && stackCount(song.clips[1]) < 4,
      success:words('Star earned! All four parts arrive in the chorus after a thinner verse.', '拿到星星！主歌留出了空间，四个声部在副歌齐奏。'),
      hint:words('Give the first chorus all four parts. Leave a gap in the verse.', '给第一段副歌配齐四个声部。主歌可以少放一个声部。')
    },
    {
      name:words('Quiet intro', '安静开场'),
      prompt:words('Start with one or two parts. Give the drums a rest.', '用一两个声部开场。先让鼓休息。'),
      prepare() { song.clips[0] = [2,1,1,1]; selected = 0; clipTrack = 0; },
      pass:() => song.clips[0][0] === 0 && [1,2].includes(stackCount(song.clips[0])),
      success:words('Star earned! A sparse intro makes room for the band to build.', '拿到星星！开场留白，后面的乐队声就能一层层叠起来。'),
      hint:words('Rest the drums. Keep one or two other tracks in the intro.', '先留空鼓组。前奏再留一两条其他音轨。')
    },
    {
      name:words('Clear the mix', '让混音更清楚'),
      prompt:words('Turn down the chords until the tune comes through.', '调低和弦的音量，让旋律更清楚。'),
      prepare() {
        song.clips[2] = [2,2,1,1];
        song.mix[2] = {volume:100, pan:0, echo:0, reverb:15};
        song.mix[3] = {volume:75, pan:20, echo:10, reverb:15};
        selected = 2;
        mixTrack = 2;
      },
      pass:() => Boolean(song.clips[2][2] && song.clips[2][3])
        && song.mix[2].volume >= 20 && song.mix[2].volume <= 55 && song.mix[3].volume > song.mix[2].volume,
      success:words('Star earned! The chords still play. With less chord volume, the tune comes through.', '拿到星星！和弦还在。调低和弦音量后，旋律更容易听清。'),
      hint:words('Keep both parts in the first chorus. Set chords to 20–55%, below the melody.', '第一段副歌保留两个声部。把和弦音量调到 20% 至 55%，低于旋律音量。')
    }
  ];

  function el(tag, className, parent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    parent.append(node);
    return node;
  }
  function button(parent, classes, click) {
    const node = el('button', classes, parent);
    node.type = 'button';
    node.addEventListener('click', click);
    return node;
  }
  function setTrackColor(node, index) {
    node.style.setProperty('--track-color', 'var(--track-' + index + ')');
  }
  let liveClips = opening.map(row => [...row]);
  let liveManual = false;
  let liveScene = 0;
  let liveStep = -1;
  let lights = !reduced.matches;
  let liveInView = false;
  let liveFrame = 0;
  let liveStart = 0;
  const liveDisplay = $('#live-display');
  const liveGrid = $('#live-tracks');
  const liveTracks = tracks.map((track, index) => {
    const node = button(liveGrid, 'live-track', () => {
      const current = [...liveClips[liveScene]];
      current[index] = current[index] ? 0 : opening[1][index];
      liveManual = true;
      liveClips.forEach(row => current.forEach((clip, i) => { row[i] = clip; }));
      if (playback === 'hero') BandAudio.updateMix(heroMix(current), 'hero');
      showLive(liveScene, liveStep);
    });
    setTrackColor(node, index);
    const icon = el('span', 'live-icon', node);
    icon.textContent = track.symbol;
    icon.setAttribute('aria-hidden', 'true');
    const name = el('span', 'live-name', node);
    const grid = el('span', 'live-notes', node);
    grid.setAttribute('aria-hidden', 'true');
    const notes = Array.from({length:16}, () => el('i', '', grid));
    return {node, name, notes};
  });
  const heroOnsets = [
    Array.from({length:16}, (_, i) => i),
    [0,3,4,7,8,11,12,15],
    [0,8],
    BandAudio.tune.map(([at]) => at)
  ];
  liveTracks.forEach(({notes}, track) => {
    heroOnsets[track].forEach(i => {
      notes[i].classList.add('onset');
      const pitch = track === 3 ? BandAudio.tune.find(([at]) => at === i)[1] - 72 : 4;
      notes[i].style.setProperty('--note-level', pitch);
    });
  });

  function heroMix(clips) {
    const mix = defaults().mix;
    mix.forEach((track, i) => { if (!clips[i]) track.volume = 0; });
    return mix;
  }
  function showLive(scene, step) {
    liveScene = scene;
    liveStep = step;
    liveDisplay.dataset.scene = liveManual ? 'custom' : scene;
    liveTracks.forEach(({node, notes}, index) => {
      const on = Boolean(liveClips[scene][index]);
      pressed(node, on);
      notes.forEach((note, i) => note.classList.toggle('now', lights && i === step));
    });
  }
  function animateLive(now) {
    if (!liveStart) liveStart = now;
    const step = Math.floor((now - liveStart) * 104 / 30000);
    const scene = Math.floor(step / 16) % opening.length;
    if (scene !== liveScene || step % 16 !== liveStep) showLive(scene, step % 16);
    liveFrame = requestAnimationFrame(animateLive);
  }
  function syncLights() {
    cancelAnimationFrame(liveFrame);
    if (!lights) showLive(liveScene, liveStep);
    if (liveInView && lights && playback !== 'hero' && !document.hidden) {
      liveStart = 0;
      liveFrame = requestAnimationFrame(animateLive);
    }
  }
  function drawLiveControls() {
    say($('#live-play'), playback === 'hero' ? text.liveStop : text.liveSound);
    say($('#live-motion'), lights ? text.lightsPause : text.lightsResume);
    say($('#live-status'), liveStatus);
  }
  const stageWatch = new IntersectionObserver(([entry]) => {
    liveInView = entry.isIntersecting;
    if (!liveInView && playback === 'hero') stopPlayback();
    syncLights();
  });
  stageWatch.observe(liveDisplay);
  reduced.addEventListener('change', () => {
    lights = !reduced.matches;
    syncLights();
    drawLiveControls();
  });
  $('#live-motion').addEventListener('click', () => {
    lights = !lights;
    syncLights();
    drawLiveControls();
  });
  $('#live-play').addEventListener('click', () => {
    if (playback === 'hero') { stopPlayback(); return; }
    const state = defaults();
    state.clips = liveClips;
    if (liveManual) state.mix = heroMix(liveClips[0]);
    startPlayback('hero', state);
  });
  showLive(0, 0);

  const partNodes = parts.map(({color}, index) => {
    const node = button($('#song-map'), 'part', () => selectClip(index, clipTrack));
    node.style.setProperty('--section-color', color);
    const name = el('span', 'part-name', node);
    const stack = el('span', 'part-stack', node);
    stack.setAttribute('aria-hidden', 'true');
    const bars = Array.from({length:4}, () => el('i', '', stack));
    return {node, name, bars};
  });

  const laneNodes = tracks.map((track, index) => {
    const lane = el('div', 'lane', $('#lanes'));
    setTrackColor(lane, index);
    const heading = el('h3', '', lane);
    const dot = el('span', 'track-dot', heading);
    dot.textContent = track.symbol;
    dot.setAttribute('aria-hidden', 'true');
    const name = el('span', '', heading);
    const slots = parts.map((_, section) => {
      const node = button(lane, 'slot', () => selectClip(section, index));
      const mark = el('span', 'slot-mark', node);
      mark.setAttribute('aria-hidden', 'true');
      node.addEventListener('dragstart', event => {
        if (!song.clips[section][index]) { event.preventDefault(); return; }
        beginDrag(event, index, song.clips[section][index]);
      });
      node.addEventListener('dragover', event => {
        if (!drag || drag.track !== index) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        node.classList.add('drop-target');
      });
      node.addEventListener('dragleave', () => node.classList.remove('drop-target'));
      node.addEventListener('drop', event => {
        if (!drag || drag.track !== index) return;
        event.preventDefault();
        selectClip(section, index);
        setClip(drag.value);
        clearDrag();
      });
      return {node, mark};
    });
    return {name, slots};
  });
  function beginDrag(event, track, value) {
    drag = {track, value};
    event.dataTransfer.effectAllowed = 'copy';
    event.dataTransfer.setData('text/plain', L(tracks[track].clips[value]));
  }
  function clearDrag() {
    drag = null;
    document.querySelectorAll('.drop-target').forEach(node => node.classList.remove('drop-target'));
  }
  $('#lanes').addEventListener('dragend', clearDrag);
  $('#clip-palette').addEventListener('dragend', clearDrag);
  const clipButtons = [0,1,2].map(value => {
    const node = button($('#clip-palette'), 'band-btn', () => setClip(value));
    node.draggable = value > 0;
    node.addEventListener('dragstart', event => beginDrag(event, clipTrack, value));
    return node;
  });
  const pickerButtons = tracks.map((track, index) => {
    const node = button($('#mix-tracks'), 'band-btn', () => {
      if (playback === 'pan') stopPlayback();
      mixTrack = index;
      drawMix();
    });
    setTrackColor(node, index);
    return node;
  });
  const players = tracks.map((track, index) => {
    const node = el('div', 'performer', $('#performers'));
    setTrackColor(node, index);
    node.style.setProperty('--row', (16 + index * 20) + '%');
    el('b', '', node).textContent = track.symbol;
    return node;
  });
  const tuneDots = BandAudio.tune.map(([at, note]) => {
    const node = el('span', 'mood-note', $('#mood-notes'));
    node.style.setProperty('--x', (at + .5) / 16 * 100 + '%');
    node.style.setProperty('--y', (74 - (note - 72) * 5) + '%');
    return node;
  });
  const chordLabels = [
    [words('Cmaj7', 'C 大七'), words('Fmaj7', 'F 大七')],
    [words('Am7', 'A 小七'), words('Dm7', 'D 小七')],
    [words('Am7', 'A 小七'), words('F', 'F 大三')],
    [words('Dm9', 'D 小九'), words('Gsus4(add9)', 'G 挂四（加九音）')]
  ];
  const chordBands = chordLabels[0].map(() => el('b', '', $('#chord-bands')));
  const moodButtons = moods.map((_, index) => button($('#mood-choices'), 'band-btn', () => {
    if (playback === 'mood' && choice === index) {
      stopPlayback();
      return;
    }
    choice = index;
    hearMood();
  }));
  const challengeButtons = challenges.map((entry, index) => button($('#challenge-choices'), 'band-btn', () => {
    challenge = index;
    challengeActive = false;
    challengeWon = false;
    challengeResult = text.challengeReady;
    drawChallenge();
  }));

  function setClip(value) {
    song.clips[selected][clipTrack] = value;
    drawArrangement();
    drawMix();
    checkChallenge();
  }
  function selectClip(section, track) {
    if (selected !== section && ['part', 'loop'].includes(playback)) stopPlayback();
    selected = section;
    clipTrack = track;
    drawArrangement();
    drawMix();
  }
  const titles = partTitles.map(part => tracks.map(track => {
    const {en, zh} = join(part, track.name);
    return words(en, zh);
  }));
  const slotNames = titles.map(row => row.map((title, track) => tracks[track].clips.map(clip => join(title, clip))));
  const counts = [0,1,2,3,4].map(value => ({en:value === 1 ? '1 part' : value + ' parts', zh:value + ' 个声部'}));
  const stackLabels = partTitles.map(part => counts.map(count => join(part, count)));
  const previewLabels = partTitles.map(part => {
    const {en, zh} = join(text.previewing, part);
    return words(en, zh);
  });
  const loopLabels = partTitles.map(part => words('Looping ' + part.en.toLowerCase(), '正在循环试听' + part.zh));
  function drawArrangement() {
    partNodes.forEach(({node, name, bars}, index) => {
      const count = stackCount(song.clips[index]);
      say(name, parts[index].name);
      label(node, stackLabels[index][count]);
      pressed(node, index === selected);
      bars.forEach((bar, i) => bar.classList.toggle('on', i < count));
    });
    laneNodes.forEach(({name, slots}, track) => {
      say(name, tracks[track].name);
      slots.forEach(({node, mark}, section) => {
        const clip = song.clips[section][track];
        label(node, slotNames[section][track][clip]);
        pressed(node, selected === section && clipTrack === track);
        node.classList.toggle('filled', Boolean(clip));
        node.draggable = Boolean(clip);
        if (mark.dataset.value === String(clip)) return;
        mark.dataset.value = clip;
        mark.replaceChildren();
        if (!clip) { mark.textContent = '+'; return; }
        const heights = clip === 1 ? [5,12,8,15] : [7,16,10,19,12,17];
        heights.forEach(height => el('i', '', mark).style.setProperty('--note-height', height + 'px'));
      });
    });
    say($('#clip-title'), titles[selected][clipTrack]);
    clipButtons.forEach((node, value) => {
      say(node, tracks[clipTrack].clips[value]);
      pressed(node, song.clips[selected][clipTrack] === value);
    });
  }

  const percents = new Map();
  for (let value = 0; value <= 100; value += 5) percents.set(value, pair(value + '%', value + '%'));
  const pans = new Map([[0, text.center]]);
  for (let value = 5; value <= 100; value += 5) {
    pans.set(-value, pair(value + '% left', '左 ' + value + '%'));
    pans.set(value, pair(value + '% right', '右 ' + value + '%'));
  }
  const tempos = new Map();
  for (let value = 72; value <= 144; value += 4) tempos.set(value, pair(value + ' beats/min', value + ' 拍/分钟'));
  function drawMix() {
    pickerButtons.forEach((node, index) => {
      say(node, tracks[index].name);
      pressed(node, index === mixTrack);
    });
    mixKeys.forEach(key => {
      const field = $('#' + key);
      field.value = song.mix[mixTrack][key];
      const value = (key === 'pan' ? pans : percents).get(Number(field.value));
      say($('#' + key + '-value'), value);
      field.setAttribute('aria-valuetext', L(value));
    });
    const section = lastFrame.part ?? selected;
    const testStage = playback === 'pan';
    players.forEach((node, index) => {
      const {pan, volume, reverb} = song.mix[index];
      const position = testStage ? (index === 3 && panShifted ? .773 : .5) * 100 : 50 + pan * .39;
      node.style.setProperty('--position', position / 100);
      node.style.setProperty('--size', testStage ? 1 : .73 + volume * .0038);
      node.style.setProperty('--room-glow', (testStage ? 0 : reverb * .23) + 'px');
      node.style.setProperty('--echo', testStage ? 0 : song.mix[index].echo / 100);
      node.classList.toggle('active', index === (testStage ? 3 : mixTrack));
      node.classList.toggle('quiet', testStage ? index !== 3 : volume === 0 || !song.clips[section][index]);
    });
    const positions = tracks.map((track, index) => L(track.name) + ' ' + L(pans.get(song.mix[index].pan)));
    $('#band-stage').setAttribute('aria-label', testStage ? L(panShifted ? text.panMoved : text.panTune) :
      positions.join(Lab.lang === 'zh' ? '，' : ', '));
  }
  mixKeys.forEach(key => $('#' + key).addEventListener('input', event => {
    const value = Number(event.target.value);
    if (playback === 'pan') stopPlayback();
    song.mix[mixTrack][key] = value;
    BandAudio.updateMix(song.mix);
    drawMix();
    checkChallenge();
  }));
  function soloMix(pan = 0) {
    return [
      {volume:0, pan:0, echo:0, reverb:0}, {volume:0, pan:0, echo:0, reverb:0},
      {volume:70, pan:0, echo:0, reverb:10}, {volume:75, pan, echo:0, reverb:0}
    ];
  }
  $('#pan-replay').addEventListener('click', () => {
    if (playback === 'pan') { stopPlayback(); return; }
    startPlayback('pan', {tempo:104, mood:0, clips:[[0,0,0,1]], mix:soloMix(70)});
  });

  function drawMood() {
    moodButtons.forEach((node, index) => {
      say(node, moods[index].name);
      pressed(node, choice === index);
      node.classList.toggle('auditioning', playback === 'mood' && choice === index);
      label(node, moodLabels[index][playback === 'mood' && choice === index ? 1 : 0]);
    });
    const {sky, glow} = moods[choice];
    $('#mood-picture').style.setProperty('--mood-sky', sky);
    $('#mood-picture').style.setProperty('--mood-glow', glow);
    chordBands.forEach((node, index) => say(node, chordLabels[choice][index]));
    say($('#mood-status'), moodStatus);
    $('#tempo').value = tempo;
    $('#tempo').setAttribute('aria-valuetext', L(tempos.get(tempo)));
    say($('#tempo-value'), tempos.get(tempo));
  }
  const moodLabels = moods.map(({name}) => [
    words('Play ' + name.en, '试听：' + name.zh), words('Stop ' + name.en, '停止试听：' + name.zh)
  ]);
  function hearMood() {
    startPlayback('mood', {tempo, mood:choice, clips:[[0,0,1,1]], mix:soloMix()});
  }
  $('#tempo').addEventListener('input', event => {
    tempo = Number(event.target.value);
    moodStatus = empty;
    drawMood();
    if (playback === 'mood') {
      clearTimeout(moodTimer);
      moodTimer = setTimeout(hearMood, 150);
    }
  });
  $('#tempo').addEventListener('change', () => {
    if (playback === 'mood') hearMood();
  });
  function resetMood() {
    choice = song.mood;
    tempo = song.tempo;
    moodStatus = empty;
    drawMood();
  }
  $('#mood-apply').addEventListener('click', () => {
    stopPlayback();
    song.mood = choice;
    song.tempo = tempo;
    moodStatus = text.moodApplied;
    drawMood();
  });

  function drawChallenge() {
    challengeButtons.forEach((node, index) => {
      say(node, challenges[index].name);
      pressed(node, index === challenge);
    });
    say($('#challenge-prompt'), challenges[challenge].prompt);
    say($('#challenge-feedback'), challengeResult);
    $('#challenge-feedback').classList.toggle('won', challengeWon);
    const stageStatus = challenge === 2 ? '#mix-challenge' : '#arrange-challenge';
    for (const id of ['#mix-challenge', '#arrange-challenge']) {
      say($(id), challengeActive && id === stageStatus ? challengeResult : empty);
      $(id).classList.toggle('won', challengeWon && id === stageStatus);
    }
  }
  function checkChallenge() {
    if (!challengeActive) return;
    const goal = challenges[challenge];
    const won = goal.pass();
    if (won === challengeWon) return;
    challengeWon = won;
    challengeResult = won ? goal.success : goal.hint;
    drawChallenge();
  }
  function focusChallengeControls() {
    if (challenge === 2) {
      mixTrack = 2;
      drawMix();
      $('#volume').focus();
    } else laneNodes[clipTrack].slots[selected].node.focus();
  }
  $('#challenge-start').addEventListener('click', () => {
    stopPlayback();
    challenges[challenge].prepare();
    challengeActive = true;
    challengeWon = false;
    challengeResult = text.loaded;
    refresh();
    focusChallengeControls();
  });
  $('#challenge-edit').addEventListener('click', () => {
    challengeActive = true;
    challengeWon = false;
    challengeResult = challenges[challenge].hint;
    if (challenge === 2) selectClip(2, 2);
    else selectClip(challenge === 0 ? 2 : 0, challenge === 0 ? 1 : 0);
    checkChallenge();
    drawChallenge();
    focusChallengeControls();
  });

  function drawTransport() {
    say($('#play-song'), playback === 'song' ? text.stop : text.play);
    say($('#finish-preview'), playback === 'song' ? text.stop : text.play);
    say($('#preview'), playback === 'part' ? text.stop : text.preview);
    say($('#mix-play'), playback === 'loop' ? text.stop : text.mixLoop);
    say($('#pan-replay'), playback === 'pan' ? text.stop : text.panReplay);
    say($('#transport-state'), transportMessage);
    say($('#mix-status'), playback === 'pan' ? (panShifted ? text.panShift : text.panStart) :
      playback === 'loop' ? transportMessage : mixStatus);
  }
  function clearPlayhead() {
    lastFrame = {};
    $('#song-map').classList.remove('running');
    partNodes.forEach(({node}) => node.classList.remove('now'));
    laneNodes.forEach(({slots}) => slots.forEach(({node}) => node.classList.remove('now')));
    tuneDots.forEach(dot => dot.classList.remove('current'));
    chordBands.forEach(node => node.classList.remove('current'));
    drawMix();
  }
  function showFrame(mode, part, step, progress) {
    if (mode === 'hero' && (step !== lastFrame.step || part !== lastFrame.part)) {
      if (lights) showLive(part, step);
      else if (part !== liveScene) showLive(part, -1);
      lastFrame.part = part;
    }
    if (mode === 'pan' && step >= 8 && !panShifted) {
      panShifted = true;
      drawMix();
      drawTransport();
    }
    if (studioModes.includes(mode) && (!reduced.matches || part !== lastFrame.part)) {
      $('#song-map').classList.add('running');
      $('#song-map').style.setProperty('--progress', reduced.matches ? part / parts.length : progress);
    }
    if (mode === 'mood' && step !== lastFrame.step) {
      const next = BandAudio.tune.findIndex(([at]) => at > step);
      const note = next < 0 ? tuneDots.length - 1 : next - 1;
      tuneDots.forEach((dot, index) => dot.classList.toggle('current', index === note));
      chordBands.forEach((node, index) => node.classList.toggle('current', index === Math.floor(step / 8)));
    } else if (studioModes.includes(mode) && part !== lastFrame.part) {
      partNodes.forEach(({node}, i) => node.classList.toggle('now', part === i));
      laneNodes.forEach(({slots}) => slots.forEach(({node}, i) => node.classList.toggle('now', part === i)));
      lastFrame.part = part;
      drawMix();
    }
    lastFrame.step = step;
  }
  function stopPlayback(message = text.ready) {
    clearTimeout(moodTimer);
    playRequest++;
    BandAudio.stop();
    const wasHero = playback === 'hero';
    playback = '';
    transportMessage = message;
    clearPlayhead();
    drawTransport();
    drawLiveControls();
    drawMood();
    if (wasHero) syncLights();
  }
  async function startPlayback(mode, state = song) {
    stopPlayback();
    const request = playRequest;
    const part = selected;
    playback = mode;
    if (mode === 'hero') {
      liveStatus = empty;
      showLive(0, 0);
      syncLights();
    }
    if (mode === 'pan') panShifted = false;
    if (mode === 'pan' || mode === 'loop') mixStatus = empty;
    if (mode === 'mood') moodStatus = empty;
    transportMessage = mode === 'song' ? text.playing : mode === 'part' ? previewLabels[part] :
      mode === 'loop' ? loopLabels[part] : text.ready;
    drawTransport();
    drawLiveControls();
    drawMood();
    drawMix();
    try {
      await BandAudio.play(state, mode, part, showFrame, () => {
        if (mode === 'pan') mixStatus = text.panShift;
        stopPlayback(mode === 'song' || mode === 'part' ? text.finished : text.ready);
      });
    } catch (_) {
      if (request !== playRequest) return;
      if (mode === 'hero') liveStatus = text.audioError;
      if (mode === 'pan' || mode === 'loop') mixStatus = text.audioError;
      if (mode === 'mood') moodStatus = text.audioError;
      stopPlayback(studioModes.includes(mode) ? text.audioError : text.ready);
    }
  }
  for (const id of ['play-song', 'finish-preview']) {
    $('#' + id).addEventListener('click', () => playback === 'song' ? stopPlayback() : startPlayback('song'));
  }
  $('#preview').addEventListener('click', () => playback === 'part' ? stopPlayback() : startPlayback('part'));
  $('#mix-play').addEventListener('click', () => playback === 'loop' ? stopPlayback() : startPlayback('loop'));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && playback) stopPlayback();
    syncLights();
  });
  window.addEventListener('pagehide', () => {
    if (playback) stopPlayback();
    cancelAnimationFrame(liveFrame);
  });

  function validSong(data) {
    const integerIn = (n, min, max) => Number.isInteger(n) && min <= n && n <= max;
    return data && data.v === 1 && integerIn(data.mood, 0, moods.length - 1)
      && tempos.has(data.tempo) && Array.isArray(data.clips) && data.clips.length === parts.length
      && data.clips.every(row => Array.isArray(row) && row.length === tracks.length && row.every(n => integerIn(n, 0, 2)))
      && Array.isArray(data.mix) && data.mix.length === tracks.length
      && data.mix.every(row => row && mixKeys.every(key =>
        integerIn(row[key], key === 'pan' ? -100 : 0, 100) && row[key] % 5 === 0));
  }
  function updateSave(message) {
    saveStatus = message;
    say($('#save-status'), message);
  }
  $('#make-code').addEventListener('click', () => {
    const field = $('#song-code');
    field.value = 'BS1.' + btoa(JSON.stringify(song)).replace(/=+$/, '');
    field.focus();
    field.select();
    updateSave(text.codeReady);
  });
  $('#load-code').addEventListener('click', () => {
    try {
      const raw = $('#song-code').value.trim();
      if (!/^BS1\.[A-Za-z0-9+/]{1,1019}$/.test(raw)) throw new Error('Invalid code');
      const parsed = JSON.parse(atob(raw.slice(4)));
      if (!validSong(parsed)) throw new Error('Invalid song');
      stopPlayback();
      song = {
        v:1, mood:parsed.mood, tempo:parsed.tempo, clips:parsed.clips,
        mix:parsed.mix.map(row => Object.fromEntries(mixKeys.map(key => [key, row[key]])))
      };
      resetMood();
      challengeActive = false;
      challengeResult = text.challengeReady;
      challengeWon = false;
      updateSave(text.codeLoaded);
      refresh();
    } catch (_) {
      updateSave(text.codeError);
    }
  });
  $('#save-wav').addEventListener('click', async () => {
    const node = $('#save-wav');
    if (exporting) return;
    exporting = true;
    node.disabled = true;
    updateSave(text.waveWorking);
    try {
      const blob = await BandAudio.renderWav(JSON.parse(JSON.stringify(song)));
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'band-studio.wav';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      updateSave(text.waveDone);
    } catch (_) {
      updateSave(text.waveError);
    } finally {
      exporting = false;
      node.disabled = false;
    }
  });
  $('#reset').addEventListener('click', () => {
    stopPlayback(text.opened);
    song = defaults();
    selected = 2;
    clipTrack = 3;
    mixTrack = 3;
    resetMood();
    liveManual = false;
    liveClips = opening.map(row => [...row]);
    showLive(0, 0);
    liveStatus = mixStatus = empty;
    $('#effects').open = false;
    challengeActive = false;
    challenge = 0;
    challengeResult = text.challengeReady;
    challengeWon = false;
    updateSave(empty);
    refresh();
    $('#finish-preview').focus();
  });

  function refresh() {
    drawArrangement();
    drawMix();
    drawMood();
    drawLiveControls();
    drawChallenge();
    drawTransport();
    updateSave(saveStatus);
  }

  function question(en, zhPhrases, options, why, reason) {
    return {q:{en, zh:zhPhrases.join(''), zhPhrases}, options:options.map(([en, zh]) => ({en, zh})), answer:0, explain:{en:why, zh:reason}};
  }
  const quiz = [
    question('Which track can accompany the melody with several notes that sound together?', ['哪条音轨能用几个同时响起的音','为旋律伴奏？'],
      [['Chords', '和弦'], ['Kick drum', '底鼓'], ['Metronome', '节拍器'], ['Handclaps', '拍手']],
      'Chords put several pitches together beneath the tune.', '和弦让几个不同的音同时响起，为旋律铺底。'),
    question('You want the chorus to feel fuller than the verse. What could help?', ['怎样让副歌听起来','比主歌更饱满？'],
      [['Bring in an extra part at the chorus', '进副歌时再加一个声部'], ['Add the same part to every section', '每一段都加同一个声部'], ['Take a part out of the chorus', '从副歌删掉一个声部'], ['Rename the verse', '给主歌改名']],
      'The extra layer makes the chorus stand out after the verse.', '副歌多了一层声音，接在主歌后面就更鲜明。'),
    question('Which section can use a new tune or rhythm between two choruses?', ['在两段副歌之间，','哪一段可以用新的曲调或节奏？'],
      [['Bridge', '过渡段'], ['Outro', '尾奏'], ['Intro', '前奏'], ['The chorus itself', '副歌本身']],
      'A bridge can bring in new material before a familiar part returns.', '过渡段可以用一段新的音乐，再回到熟悉的段落。'),
    question('The chords cover the melody. What is a good first move?', ['和弦盖住了旋律。','可以先怎么调？'],
      [['Turn down the chord track', '调低和弦音轨的音量'], ['Turn up every track', '调高所有音轨的音量'], ['Slow down the whole song', '放慢整首歌'], ['Turn down the melody', '调低旋律音量']],
      'Lowering the chord volume helps the melody come through.', '把和弦音量调低，就比较容易听到旋律。'),
    question('Which control moves a sound toward the right speaker?', ['什么控制能把声音','移向右边的扬声器？'],
      [['Pan', '声像'], ['Tempo', '速度'], ['Echo send', '回声发送量'], ['Reverb send', '混响发送量']],
      'Pan changes how much sound goes to each side.', '声像控制声音在左右两边各有多少。'),
    question('Which effect makes a note trail away like sound in a hall?', ['什么效果让音符','像在大厅里一样慢慢消散？'],
      [['Reverb', '混响'], ['Panning', '调整声像'], ['A higher volume setting', '调高音量'], ['A higher tempo', '加快速度']],
      'Reverb blends many reflections into a fading tail.', '许多反射声混在一起，形成渐渐消散的余音。'),
    question('The notes and tempo stay the same. What can still change the tune’s feel?', ['音符和速度都相同，','什么还会改变旋律的感觉？'],
      [['Play different chords underneath', '给旋律配上不同的和弦'], ['Rename the song file', '给歌曲文件改名'], ['Move the stop button', '挪动停止按钮'], ['Change the timeline colors', '改变时间线的颜色']],
      'A new chord can make the same melody feel different.', '换了和弦，同样的旋律也能带来不同的感觉。'),
    question('A friend wants to edit your mix. What should you send?', ['朋友想接着编辑你的混音。','你该发给对方什么？'],
      [['The song code', '作品码'], ['Only the WAV recording', '只发 WAV 录音'], ['The name of the chorus', '副歌的名字'], ['A picture of the mixing desk', '调音台的照片']],
      'A song code keeps the clip choices and mix controls editable here.', '作品码保存了音块和混音设置，可以在这里继续修改。'),
    question('A clap comes back in clear, spaced repeats. Which effect made it?', ['拍手声隔一会儿就清楚地重复一次。','这是什么效果？'],
      [['Echo', '回声'], ['Pan', '声像'], ['Bass', '贝斯'], ['Tempo', '速度']],
      'An echo repeats a sound after a short wait.', '声音隔一小会儿又响一遍，就是回声。'),
    question('You double the beats per minute. What happens to the time between beats?', ['每分钟拍数翻倍，','拍与拍的间隔会怎样？'],
      [['It halves', '缩短一半'], ['It doubles', '延长一倍'], ['It stays the same', '不变'], ['It becomes zero', '变成零']],
      'Twice as many beats fit into a minute. Each one takes half as long.', '一分钟内能打两倍的拍数，每拍只用原来一半的时间。')
  ];

  const quizSize = 8;
  const quizText = {
    correct:words('✓ Nice catch!', '✓ 答对了！'),
    next:words('Next puzzle', '下一题'), result:words('See results', '查看结果'),
    replay:words('Play another round', '再来一轮'),
    scores:Array.from({length:quizSize + 1}, (_, score) => words(
      'Soundcheck complete. ' + score + ' of ' + quizSize + ' solved.',
      '试音完成。答对了 ' + score + ' 道，共 ' + quizSize + ' 道。'
    )),
    steps:Array.from({length:quizSize}, (_, i) => words('Puzzle ' + (i + 1) + ' of ' + quizSize, '第 ' + (i + 1) + ' 题，共 ' + quizSize + ' 题')),
    answers:quiz.map(item => words('Try “' + item.options[item.answer].en + '”.', '可以选“' + item.options[item.answer].zh + '”。'))
  };
  const quizHost = $('#quiz');
  const progress = el('div', 'qprog', quizHost);
  progress.setAttribute('aria-hidden', 'true');
  const progressFill = el('div', '', progress);
  const quizStep = el('p', 'quiz-step', quizHost);
  const quizPrompt = el('h3', 'qtext', quizHost);
  quizPrompt.tabIndex = -1;
  const options = el('div', 'opts', quizHost);
  const quizStatus = el('div', 'quiz-response', quizHost);
  quizStatus.setAttribute('role', 'status');
  const feedback = el('p', 'feedback', quizStatus);
  const explain = el('p', 'explain', quizStatus);
  const next = button(quizHost, 'btn qnext', () => advanceQuiz());
  const answerButtons = [0, 1, 2, 3].map(index => button(options, 'opt', () => answerQuiz(index)));
  let round, answerOrder, quizIndex, score, picked;
  function beginQuiz() {
    round = Lab.shuffle(quiz.map((_, index) => index)).slice(0, quizSize);
    quizIndex = 0;
    score = 0;
    newQuestion();
  }
  function newQuestion() {
    answerOrder = Lab.shuffle([0, 1, 2, 3]);
    picked = null;
    drawQuiz();
  }
  function advanceQuiz() {
    if (quizIndex === quizSize) beginQuiz();
    else if (++quizIndex < quizSize) newQuestion();
    else drawQuiz();
    quizPrompt.focus({preventScroll:true});
    quizPrompt.scrollIntoView({block:'nearest'});
  }
  function answerQuiz(position) {
    if (picked !== null) return;
    picked = answerOrder[position];
    if (picked === quiz[round[quizIndex]].answer) score++;
    drawQuiz();
    next.focus({preventScroll:true});
    next.scrollIntoView({block:'nearest'});
  }
  function drawQuiz() {
    const done = quizIndex === quizSize;
    const item = quiz[round[quizIndex]];
    const marked = !done && picked !== null;
    const correct = marked && picked === item.answer;
    progressFill.style.width = ((quizIndex + Number(marked)) / quizSize * 100) + '%';
    say(quizStep, done ? empty : quizText.steps[quizIndex]);
    say(quizPrompt, done ? quizText.scores[score] : item.q);
    options.hidden = done;
    if (!done) answerButtons.forEach((node, index) => {
      const option = answerOrder[index];
      say(node, item.options[option]);
      node.disabled = marked;
      node.classList.toggle('right', marked && option === item.answer);
      node.classList.toggle('wrong', marked && option === picked && !correct);
    });
    say(feedback, marked ? correct ? quizText.correct : quizText.answers[round[quizIndex]] : empty);
    say(explain, marked ? item.explain : empty);
    next.hidden = !done && !marked;
    say(next, done ? quizText.replay : quizIndex === quizSize - 1 ? quizText.result : quizText.next);
  }
  beginQuiz();

  function speechRows() {
    const all = [...spoken.values()];
    const template = document.createElement('template');
    const textFromHtml = html => {
      template.innerHTML = html;
      return template.content.textContent;
    };
    document.querySelectorAll('.band-hero :is([data-zh],[data-zh-html]), main [data-zh], .lab-nav .links [data-zh], .lab-nav .crumb [data-zh], .lab-footer .pn [data-zh]').forEach(node => {
      if (node.closest('[data-noread]')) return;
      if (node.dataset.zhHtml != null) {
        all.push({en:textFromHtml(node.dataset.enHtml ?? node.innerHTML), zh:textFromHtml(node.dataset.zhHtml)});
      } else {
        all.push({en:node.dataset.en ?? node.textContent, zh:node.dataset.zh});
      }
    });
    all.push({en:'Paste or copy the song code here', zh:'在这里粘贴或复制作品码'});
    return all.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  }
  if (Lab.readAll) Lab.readAll(speechRows);
  if (Lab.collectAll) {
    Lab.registerPool(quiz.flatMap(item => [item.q, ...item.options, item.explain]
      .flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']])));
  }

  Lab.onLang(() => {
    [
      ['song-map', text.playMap], ['live-tracks', text.liveParts], ['clip-palette', text.clipboard],
      ['mix-tracks', text.trackPicker], ['mood-choices', text.moodPicker],
      ['challenge-choices', text.challengePicker]
    ].forEach(([id, message]) => label($('#' + id), message));
    $('#console-photo').alt = L(text.photo);
    $('#listening-guide').href = 'https://www.who.int' + (Lab.lang === 'zh' ? '/zh' : '') +
      '/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening';
    liveTracks.forEach(({node, name}, index) => { say(name, tracks[index].name); label(node, tracks[index].name); });
    refresh();
    drawQuiz();
  });
  Lab.ready(() => {
    // The lesson’s bilingual curriculum credit is already shown above the shared navigation.
    $('.lab-footer > p')?.remove();
    document.querySelectorAll('.planned-link').forEach(link => {
      const id = link.getAttribute('href').split('.')[0];
      if (Lab.subject?.topics.some(topic => topic.id === id && !topic.soon)) link.hidden = false;
    });
    // Reveal after the shared navigation and translated ruby annotations have settled.
    requestAnimationFrame(() => {
      window.LabPinyin?.refresh();
      document.documentElement.classList.remove('band-booting');
    });
  });
})();
