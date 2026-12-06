(() => {
  'use strict';

  const $ = Lab.$;
  const spoken = new Map();
  function words(en, zh) {
    spoken.set(en + '\0' + zh, {en, zh});
    return {en, zh};
  }
  const L = Lab.L;
  const join = (a, b) => ({en:a.en + ' · ' + b.en, zh:a.zh + ' · ' + b.zh});
  const say = (element, pair) => {
    const text = L(pair);
    if (element.dataset.bandText === text) return;
    element.dataset.bandText = text;
    element.textContent = text;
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
  const opening = [
    {name:words('Keys + tune', '键盘和旋律'), clips:[0,0,1,1]},
    {name:words('Full band', '全乐队'), clips:[2,2,1,1]}
  ];
  const studioModes = ['song', 'part', 'loop'];
  const text = {
    ready:words('Select a section to preview it.', '选一个段落，就能试听。'), finished:words('Playback finished. Try another edit.', '播放结束。再改一处试试。'),
    play:words('▶ Play song', '▶ 播放整首'), stop:words('■ Stop', '■ 停止'),
    preview:words('▷ Hear section', '▷ 试听选中段'), loop:words('↻ Loop section', '↻ 循环试听选中段'),
    playing:words('Playing the song', '正在播放整首'), opened:words('Demo restored. Try a new edit.', '示范曲已恢复。再改一处试试。'),
    openingNext:words('Now play the other opening. Listen for the drums and bass.', '再听另一种开场，留意鼓和贝斯的声音。'),
    openingRight:words('★ The full band sounds bigger. Drums and bass add two layers.', '★ 全乐队听起来更饱满。鼓和贝斯多加了两层声音。'),
    openingOther:words('★ Hear the difference? The keys and tune stay. Drums and bass fill out the sound.', '★ 听出变化了吗？键盘和旋律没变。加上鼓和贝斯，声音更饱满。'),
    panStart:words('Listen for the tune to move halfway through.', '留意旋律在中途移向哪边。'),
    panRight:words('★ There it goes! Pan sends more of the tune to the right speaker.', '★ 移过去了！声像让右边扬声器的旋律声更响。'),
    panOther:words('★ It moved right. Pan sends more of the tune to the right speaker.', '★ 它往右移了。声像让右边扬声器的旋律声更响。'),
    panReplay:words('▷ Hear the move again', '▷ 再听一次方向变化'),
    panTune:words('Tune in the center', '旋律在中间'),
    panMoved:words('Tune to the right', '旋律偏右'),
    moodStart:words('Pick Daylight or Twilight to hear the tune.', '选日光或暮色，听听旋律。'),
    listenAgain:words('Try the other backdrop. Watch which dots light up.', '再换个背景，看看哪些圆点会亮起来。'),
    guessedRight:words('★ You heard it! The tune stayed the same. The chords changed its feel.', '★ 听出来了！旋律没变，换了和弦，感觉就变了。'),
    guessedDifferent:words('★ Listen again. Both versions use the same tune notes. The chords underneath change.', '★ 再听一遍。两版的旋律音符相同，变的是下面的和弦。'),
    moodApplied:words('Your song now uses this backdrop and speed. Play it below.', '这组和弦和速度已用到你的歌里。到下方播放试听。'),
    center:words('Center', '居中'),
    codeReady:words('Code ready. Copy it from the box to share.', '作品码已生成。复制输入框里的内容就能分享。'),
    codeLoaded:words('Song opened. Press play to hear it.', '作品已打开。按播放键试听。'),
    codeError:words('That code didn’t open. Try pasting the whole Band Studio code.', '打不开这个作品码。请粘贴完整的工作室作品码。'),
    waveWorking:words('Making your stereo WAV…', '正在生成立体声 WAV……'),
    waveDone:words('Your stereo WAV is ready.', '立体声 WAV 已生成。'),
    waveError:words('WAV export failed in this browser. Your song code still works.', '这个浏览器没能导出 WAV。你仍可以生成作品码。'),
    audioError:words('Audio couldn’t start. You can still follow the pictures and change the tracks.', '声音没能播放。你仍可以看图和编辑音轨。'),
    previewing:words('Previewing', '正在试听'), playMap:words('Song sections', '歌曲段落'),
    tools:words('Studio tools', '工作室工具'), clipboard:words('Available clips', '可选音块'),
    trackPicker:words('Choose a track to mix', '选择要混音的音轨'),
    guess:words('Make a prediction', '先猜一猜'), moodPicker:words('Choose chords and listen', '选择和弦并试听'),
    challengePicker:words('Choose a challenge', '选择挑战'),
    photo:words('Rows of faders on a real mixing desk', '调音台上一排排的音量推子'),
    loaded:words('Practice setup loaded. Try a change and listen.', '练习片段已就绪。改一处，再听听看。'),
    challengeReady:words('Try your own song, or load the practice setup to hear the problem.', '可以用自己的歌试试，也可以载入练习片段，先听听问题。'),
    challengeJump:words('Back to the challenge', '返回挑战'),
    openingError:words('Audio couldn’t start. Two extra lights show the drums and bass joining in.', '声音没能播放。多亮的两盏灯表示鼓和贝斯加入了。'),
    panError:words('Audio couldn’t start. The picture still shows the tune moving right.', '声音没能播放。图上仍能看出旋律移向右边。'),
    moodError:words('Audio couldn’t start. Both backdrops still show the same tune notes.', '声音没能播放。两个背景中的旋律音符仍然相同。')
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
  let view = 'arrange';
  let selected = 2;
  let clipTrack = 3;
  let mixTrack = 2;
  let openingGuess, openingPlaying, openingFailed = false;
  const openingHeard = new Set();
  let panGuess, panShifted = false, panFailed = false;
  let choice, mood = 0, tempo = 104, moodFailed = false, moodApplied = false;
  const heard = new Set();
  let moodUnlocked = false;
  let challenge = 0;
  let challengeResult = text.challengeReady;
  let challengeWon = false;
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
      prompt:words('Can you fill the first chorus with all four parts? Leave a gap in the verse.', '能给第一段副歌配齐四个声部吗？让主歌少一个声部。'),
      prepare() { song.clips[1] = [1,1,1,0]; song.clips[2] = [1,0,0,1]; selected = 2; clipTrack = 1; },
      pass:() => stackCount(song.clips[2]) === 4 && stackCount(song.clips[1]) < 4,
      success:words('Star earned! All four parts arrive in the chorus after a thinner verse.', '拿到星星！主歌留出了空间，四个声部在副歌齐奏。'),
      hint:words('Give the first chorus all four parts. Leave a gap in the verse.', '给第一段副歌配齐四个声部。主歌可以少放一个声部。')
    },
    {
      name:words('Quiet intro', '安静开场'),
      prompt:words('Can you start with only one or two parts? Give the drums a rest.', '能只用一两个声部开场吗？先让鼓休息。'),
      prepare() { song.clips[0] = [2,1,1,1]; selected = 0; clipTrack = 0; },
      pass:() => song.clips[0][0] === 0 && [1,2].includes(stackCount(song.clips[0])),
      success:words('Star earned! A sparse intro makes room for the band to build.', '拿到星星！开场留白，后面的乐队声就能一层层叠起来。'),
      hint:words('Rest the drums. Keep one or two other tracks in the intro.', '先留空鼓组。前奏再留一两条其他音轨。')
    },
    {
      name:words('Clear the mix', '让混音更清楚'),
      prompt:words('The chords cover the tune. Can you make it clearer by turning down the chords?', '和弦盖住了旋律。你能调低和弦音量，让旋律更清楚吗？'),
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
  const openingButtons = opening.map(({clips}, index) => {
    const node = button($('#opening-choices'), 'opening-card', () => {
      if (playback === 'opening' && openingPlaying === index) {
        stopPlayback();
        return;
      }
      openingGuess ??= index;
      openingFailed = false;
      openingPlaying = index;
      const state = defaults();
      state.clips = [clips];
      startPlayback('opening', state);
    });
    const lights = el('span', 'opening-lights', node);
    lights.setAttribute('aria-hidden', 'true');
    tracks.forEach(({symbol}, track) => {
      const light = el('span', clips[track] ? 'lit' : '', lights);
      setTrackColor(light, track);
      light.textContent = symbol;
    });
    const name = el('b', '', node);
    const mark = el('span', 'play-mark', node);
    mark.setAttribute('aria-hidden', 'true');
    return {node, name, mark, lights};
  });
  function drawOpening() {
    openingButtons.forEach(({node, name, mark}, index) => {
      const active = playback === 'opening' && index === openingPlaying;
      pressed(node, active);
      say(name, opening[index].name);
      mark.textContent = active ? '■' : '▶';
      label(node, openingLabels[index][active ? 1 : 0]);
    });
    const feedback = openingFailed ? text.openingError
      : openingHeard.size === 2 ? (openingGuess === 1 ? text.openingRight : text.openingOther)
      : openingHeard.size ? text.openingNext : empty;
    say($('#opening-feedback'), feedback);
  }
  const soundLabels = ({name}) => [
    words('Play ' + name.en, '试听：' + name.zh), words('Stop ' + name.en, '停止试听：' + name.zh)
  ];
  const openingLabels = opening.map(soundLabels);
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
    const node = button($('#mix-tracks'), 'band-btn', () => { mixTrack = index; drawMix(); });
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
    const node = el('span', 'mood-note', $('#mood-picture'));
    node.style.setProperty('--x', (10 + at * 5.65) + '%');
    node.style.setProperty('--y', (76 - (note - 72) * 6) + '%');
    return node;
  });
  const moodButtons = moods.map((_, index) => button($(index < 2 ? '#mood-choices' : '#extra-moods'), 'band-btn', () => {
    if (playback === 'mood' && mood === index) {
      stopPlayback();
      return;
    }
    mood = index;
    moodFailed = false;
    moodApplied = false;
    hearMood();
  }));
  const challengeButtons = challenges.map((entry, index) => button($('#challenge-choices'), 'band-btn', () => {
    challenge = index;
    challengeWon = false;
    challengeResult = text.challengeReady;
    drawChallenge();
  }));

  function setClip(value) {
    song.clips[selected][clipTrack] = value;
    drawArrangement();
    drawMix();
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
  for (let value = 0; value <= 100; value += 5) percents.set(value, words(value + '%', value + '%'));
  const pans = new Map([[0, text.center]]);
  for (let value = 5; value <= 100; value += 5) {
    pans.set(-value, words(value + '% left', '左 ' + value + '%'));
    pans.set(value, words(value + '% right', '右 ' + value + '%'));
  }
  const tempos = new Map();
  for (let value = 72; value <= 144; value += 4) tempos.set(value, words(value + ' beats/min', value + ' 拍/分钟'));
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
    const testStage = !$('#mix-options').open && !studioModes.includes(playback);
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
    song.mix[mixTrack][key] = Number(event.target.value);
    BandAudio.updateMix(song.mix);
    drawMix();
  }));
  $('#mix-options').addEventListener('toggle', () => {
    if ($('#mix-options').open && playback === 'pan') stopPlayback();
    drawTransport();
    drawMix();
  });
  function soloMix(pan = 0) {
    return [
      {volume:0, pan:0, echo:0, reverb:0}, {volume:0, pan:0, echo:0, reverb:0},
      {volume:70, pan:0, echo:0, reverb:10}, {volume:75, pan, echo:0, reverb:0}
    ];
  }
  function hearPan() {
    $('#mix-options').open = false;
    panFailed = false;
    panShifted = false;
    startPlayback('pan', {tempo:104, mood:0, clips:[[0,0,0,1]], mix:soloMix(70)});
  }
  function drawPan() {
    $('#pan-guess').hidden = Boolean(panGuess);
    $('#pan-listen').hidden = !panGuess;
    say($('#pan-replay'), playback === 'pan' ? text.stop : text.panReplay);
    say($('#pan-feedback'), panFailed ? text.panError : panShifted ?
      (panGuess === 'right' ? text.panRight : text.panOther) : panGuess ? text.panStart : empty);
  }
  $('#pan-guess').addEventListener('click', event => {
    const target = event.target.closest('[data-side]');
    if (!target) return;
    panGuess = target.dataset.side;
    hearPan();
    $('#pan-replay').focus();
  });
  $('#pan-replay').addEventListener('click', () => playback === 'pan' ? stopPlayback() : hearPan());
  $('#pan-reset').addEventListener('click', () => {
    panGuess = undefined;
    panShifted = false;
    panFailed = false;
    if (playback === 'pan') stopPlayback();
    drawMix();
    drawPan();
    $('#pan-guess button').focus();
  });

  function drawMood() {
    $('#mood-controls').hidden = !choice;
    $('#mood-guess').hidden = Boolean(choice);
    $('#mood-more').hidden = !moodUnlocked;
    moodButtons.forEach((node, index) => {
      say(node, moods[index].name);
      pressed(node, playback === 'mood' && mood === index);
      label(node, moodLabels[index][playback === 'mood' && mood === index ? 1 : 0]);
    });
    $('#mood-picture').style.setProperty('--mood-sky', moods[mood].sky);
    $('#mood-picture').style.setProperty('--mood-glow', moods[mood].glow);
    const feedback = moodFailed ? text.moodError : heard.size >= 2 ?
      (choice === 'same' ? text.guessedRight : text.guessedDifferent) : heard.size ? text.listenAgain : text.moodStart;
    say($('#mood-feedback'), feedback);
    say($('#mood-applied'), moodApplied ? text.moodApplied : empty);
    $('#tempo').value = tempo;
    $('#tempo').setAttribute('aria-valuetext', L(tempos.get(tempo)));
    say($('#tempo-value'), tempos.get(tempo));
  }
  const moodLabels = moods.map(soundLabels);
  function hearMood() {
    startPlayback('mood', {tempo, mood, clips:[[0,0,1,1]], mix:soloMix()});
  }
  $('#mood-guess').addEventListener('click', event => {
    const target = event.target.closest('[data-guess]');
    if (!target) return;
    choice = target.dataset.guess;
    drawMood();
    moodButtons[0].focus();
  });
  $('#tempo').addEventListener('input', event => {
    tempo = Number(event.target.value);
    moodApplied = false;
    drawMood();
  });
  $('#tempo').addEventListener('change', () => {
    if (playback === 'mood') hearMood();
  });
  function resetMood() {
    choice = undefined;
    heard.clear();
    mood = song.mood;
    tempo = song.tempo;
    moodUnlocked = false;
    moodFailed = false;
    moodApplied = false;
    $('#mood-more').open = false;
    drawMood();
  }
  $('#mood-reset').addEventListener('click', () => {
    if (playback === 'mood') stopPlayback();
    resetMood();
    drawTransport();
    $('#mood-guess button').focus();
  });
  $('#mood-apply').addEventListener('click', () => {
    stopPlayback();
    song.mood = mood;
    song.tempo = tempo;
    moodApplied = true;
    drawMood();
    drawTransport();
  });

  function drawChallenge() {
    challengeButtons.forEach((node, index) => {
      say(node, challenges[index].name);
      pressed(node, index === challenge);
    });
    say($('#challenge-prompt'), challenges[challenge].prompt);
    say($('#challenge-feedback'), challengeResult);
    say($('#challenge-jump'), text.challengeJump);
    $('#challenge-feedback').classList.toggle('won', challengeWon);
  }
  $('#challenge-start').addEventListener('click', () => {
    stopPlayback();
    challenges[challenge].prepare();
    selectView(challenge === 2 ? 'mix' : 'arrange');
    if (challenge === 2) $('#mix-options').open = true;
    else $('#timeline').open = true;
    challengeWon = false;
    challengeResult = text.loaded;
    $('#challenge-jump').hidden = false;
    refresh();
    const focusTarget = challenge === 2 ? $('#volume') : laneNodes[clipTrack].slots[selected].node;
    focusTarget.focus();
  });
  $('#challenge-check').addEventListener('click', () => {
    const goal = challenges[challenge];
    challengeWon = goal.pass();
    challengeResult = challengeWon ? goal.success : goal.hint;
    drawChallenge();
  });

  function drawTransport() {
    const mixerOpen = view === 'mix' && $('#mix-options').open;
    const available = view === 'arrange' || mixerOpen || (view === 'mood' && moodApplied) || studioModes.includes(playback);
    $('#desk-transport').hidden = !available && $('#challenge-jump').hidden;
    $('.transport').hidden = !available;
    say($('#play-song'), playback === 'song' ? text.stop : text.play);
    say($('#preview'), ['part', 'loop'].includes(playback) ? text.stop : view === 'mix' ? text.loop : text.preview);
    $('#preview').hidden = view !== 'arrange' && !mixerOpen && !['part', 'loop'].includes(playback);
    $('#arrange-map').hidden = view !== 'arrange' && !mixerOpen;
    $('#transport-state').hidden = !available;
    say($('#transport-state'), transportMessage);
  }
  function clearPlayhead() {
    lastFrame = {};
    $('#song-map').classList.remove('running');
    partNodes.forEach(({node}) => node.classList.remove('now'));
    laneNodes.forEach(({slots}) => slots.forEach(({node}) => node.classList.remove('now')));
    tuneDots.forEach(dot => dot.classList.remove('current'));
    openingButtons.forEach(({lights}) => lights.classList.remove('on-beat'));
    drawMix();
  }
  function showFrame(mode, part, step, progress) {
    if (mode === 'opening' && step !== lastFrame.step) {
      openingButtons[openingPlaying].lights.classList.toggle('on-beat', step % 2 === 0);
    }
    if (mode === 'pan' && step >= 8 && !panShifted) {
      panShifted = true;
      drawMix();
      drawPan();
    }
    if (studioModes.includes(mode) && (!reduced.matches || part !== lastFrame.part)) {
      $('#song-map').classList.add('running');
      $('#song-map').style.setProperty('--progress', reduced.matches ? part / parts.length : progress);
    }
    if (mode === 'mood' && step !== lastFrame.step) {
      const next = BandAudio.tune.findIndex(([at]) => at > step);
      const note = next < 0 ? tuneDots.length - 1 : next - 1;
      tuneDots.forEach((dot, index) => dot.classList.toggle('current', index === note));
    } else if (studioModes.includes(mode) && part !== lastFrame.part) {
      partNodes.forEach(({node}, i) => node.classList.toggle('now', part === i));
      laneNodes.forEach(({slots}) => slots.forEach(({node}, i) => node.classList.toggle('now', part === i)));
      lastFrame.part = part;
      drawMix();
    }
    if (progress >= 1 && mode === 'opening' && !openingHeard.has(openingPlaying)) {
      openingHeard.add(openingPlaying);
      drawOpening();
    }
    if (progress >= 1 && mode === 'mood' && !heard.has(mood)) {
      heard.add(mood);
      moodUnlocked ||= heard.size >= 2;
      drawMood();
    }
    lastFrame.step = step;
  }
  function stopPlayback(message = text.ready) {
    playRequest++;
    BandAudio.stop();
    playback = '';
    transportMessage = message;
    clearPlayhead();
    drawTransport();
    drawOpening();
    drawMood();
    drawPan();
  }
  async function startPlayback(mode, state = song) {
    stopPlayback();
    const request = playRequest;
    const part = selected;
    playback = mode;
    transportMessage = mode === 'song' ? text.playing : mode === 'part' ? previewLabels[part] :
      mode === 'loop' ? loopLabels[part] : text.ready;
    drawTransport();
    drawOpening();
    drawMood();
    drawPan();
    drawMix();
    try {
      await BandAudio.play(state, mode, part, showFrame, () => stopPlayback(studioModes.includes(mode) ? text.finished : text.ready));
    } catch (_) {
      if (request !== playRequest) return;
      if (mode === 'opening') openingFailed = true;
      if (mode === 'pan') {
        panFailed = true;
        panShifted = true;
      }
      if (mode === 'mood') {
        moodFailed = true;
        moodUnlocked = true;
      }
      stopPlayback(text.audioError);
    }
  }
  $('#play-song').addEventListener('click', () => {
    if (playback === 'song') stopPlayback();
    else startPlayback('song');
  });
  $('#preview').addEventListener('click', () => ['part', 'loop'].includes(playback) ? stopPlayback() :
    startPlayback(view === 'mix' ? 'loop' : 'part'));
  document.addEventListener('visibilitychange', () => { if (document.hidden && playback) stopPlayback(); });
  window.addEventListener('pagehide', () => { if (playback) stopPlayback(); });
  const viewButtons = [...document.querySelectorAll('#studio-views button')];
  function selectView(name) {
    if (name !== 'mood' && playback === 'mood') stopPlayback();
    if (name !== 'mix' && ['pan', 'loop'].includes(playback)) stopPlayback();
    view = name;
    viewButtons.forEach(node => {
      const active = node.dataset.view === view;
      pressed(node, active);
      $('#' + node.dataset.view).hidden = !active;
    });
    drawTransport();
    drawMix();
  }
  viewButtons.forEach(node => {
    node.setAttribute('aria-controls', node.dataset.view);
    node.addEventListener('click', () => selectView(node.dataset.view));
  });
  $('#studio-tools').addEventListener('toggle', () => {
    if (!$('#studio-tools').open && playback && playback !== 'opening') stopPlayback();
  });
  $('#challenge-jump').addEventListener('click', () => {
    $('#challenges').open = true;
    $('#challenge-check').focus();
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
    mixTrack = 2;
    resetMood();
    openingHeard.clear();
    openingGuess = undefined;
    openingFailed = false;
    panGuess = undefined;
    panShifted = false;
    panFailed = false;
    $('#mix-options').open = false;
    $('#effects').open = false;
    $('#timeline').open = false;
    challenge = 0;
    challengeResult = text.challengeReady;
    challengeWon = false;
    $('#challenge-jump').hidden = true;
    updateSave(empty);
    selectView('arrange');
    refresh();
    $('#play-song').focus();
  });

  function refresh() {
    drawArrangement();
    drawMix();
    drawMood();
    drawPan();
    drawOpening();
    drawChallenge();
    drawTransport();
    updateSave(saveStatus);
  }

  function question(en, zh, options, why, reason) {
    return {q:{en, zh}, options:options.map(([en, zh]) => ({en, zh})), answer:0, explain:{en:why, zh:reason}};
  }
  const quiz = [
    question('The tune sounds lonely. Which track can add several pitches underneath it?', '旋律听起来有点单薄。哪条音轨能用几个音给旋律铺底？',
      [['Chords', '和弦'], ['Kick drum', '底鼓'], ['Metronome', '节拍器'], ['Handclaps', '拍手']],
      'Chords put several pitches together beneath the tune.', '和弦让几个不同的音同时响起，为旋律铺底。'),
    question('You want the chorus to feel fuller than the verse. What could help?', '怎样让副歌听起来比主歌更饱满？',
      [['Bring in an extra part at the chorus', '进副歌时再加一个声部'], ['Add the same part to every section', '每一段都加同一个声部'], ['Take a part out of the chorus', '从副歌删掉一个声部'], ['Rename the verse', '给主歌改名']],
      'The extra layer makes the chorus stand out after the verse.', '副歌多了一层声音，接在主歌后面就更鲜明。'),
    question('Which section can offer a fresh change before the chorus returns?', '副歌再次出现前，哪一段可以带来新变化？',
      [['Bridge', '过渡段'], ['Outro', '尾奏'], ['Intro', '前奏'], ['The chorus itself', '副歌本身']],
      'A bridge can bring in new material before a familiar part returns.', '过渡段可以先带来新鲜的声音，再回到熟悉的段落。'),
    question('The chords cover the melody. What is a good first move?', '和弦盖住了旋律。可以先怎么调？',
      [['Turn down the chord track', '调低和弦音轨的音量'], ['Turn up every track', '调高所有音轨的音量'], ['Slow down the whole song', '放慢整首歌'], ['Turn down the melody', '调低旋律音量']],
      'Lowering the chord volume helps the melody come through.', '把和弦音量调低，就比较容易听到旋律。'),
    question('Which control moves a sound toward the right speaker?', '什么控制能把声音移向右边的扬声器？',
      [['Pan', '声像'], ['Tempo', '速度'], ['Echo send', '回声发送量'], ['Reverb send', '混响发送量']],
      'Pan changes how much sound goes to each side.', '声像控制声音在左右两边各有多少。'),
    question('Which effect makes a note trail away like sound in a hall?', '什么效果让音符像在大厅里一样慢慢消散？',
      [['Reverb', '混响'], ['Panning', '调整声像'], ['A higher volume setting', '调高音量'], ['A higher tempo', '加快速度']],
      'Reverb blends many reflections into a fading tail.', '许多反射声混在一起，形成渐渐消散的余音。'),
    question('The notes and tempo stay the same. What can still change the tune’s feel?', '音符和速度都相同，什么还会改变旋律的感觉？',
      [['Play different chords underneath', '给旋律配上不同的和弦'], ['Rename the song file', '给歌曲文件改名'], ['Move the stop button', '挪动停止按钮'], ['Change the timeline colors', '改变时间线的颜色']],
      'A new chord can make the same melody feel different.', '换了和弦，同样的旋律也能带来不同的感觉。'),
    question('A friend wants to edit your mix. What should you send?', '朋友想接着编辑你的混音。你该发给对方什么？',
      [['The song code', '作品码'], ['Only the WAV recording', '只发 WAV 录音'], ['The name of the chorus', '副歌的名字'], ['A picture of the mixing desk', '调音台的照片']],
      'A song code keeps the clip choices and mix controls editable here.', '作品码保存了音块和混音设置，可以在这里继续修改。'),
    question('A clap comes back in clear, spaced repeats. Which effect made it?', '拍手声隔一会儿就清楚地重复一次。这是什么效果？',
      [['Echo', '回声'], ['Pan', '声像'], ['Bass', '贝斯'], ['Tempo', '速度']],
      'An echo repeats a sound after a short wait.', '声音隔一小会儿又响一遍，就是回声。'),
    question('You double the beats per minute. What happens to the time between beats?', '每分钟拍数翻倍，拍与拍的间隔会怎样？',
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
    document.querySelectorAll('.band-hero [data-zh], main [data-zh], .lab-nav .links [data-zh], .lab-nav .crumb [data-zh], .lab-footer .pn [data-zh]').forEach(node => {
      all.push({en:node.dataset.en ?? node.textContent, zh:node.dataset.zh});
    });
    all.push({en:'Band Studio', zh:'我的乐队工作室'});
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
      ['song-map', text.playMap], ['studio-views', text.tools], ['clip-palette', text.clipboard],
      ['mix-tracks', text.trackPicker], ['mood-guess', text.guess], ['mood-choices', text.moodPicker], ['extra-moods', text.moodPicker],
      ['challenge-choices', text.challengePicker]
    ].forEach(([id, message]) => label($('#' + id), message));
    $('#console-photo').alt = L(text.photo);
    $('#listening-guide').href = 'https://www.who.int' + (Lab.lang === 'zh' ? '/zh' : '') +
      '/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening';
    refresh();
    drawQuiz();
  });
  Lab.ready(() => {
    selectView('arrange');
    // The lesson’s bilingual curriculum credit is already shown above the shared navigation.
    $('.lab-footer > p')?.remove();
    document.querySelectorAll('.planned-link').forEach(link => {
      const id = link.getAttribute('href').split('.')[0];
      if (Lab.subject?.topics.some(topic => topic.id === id && !topic.soon)) link.hidden = false;
    });
  });
})();
