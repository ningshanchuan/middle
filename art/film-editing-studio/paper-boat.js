(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const words = (en, zh) => ({en, zh});
  const text = {
    cuts: words('Cuts', '剪辑版本'),
    play: words('Play', '播放'),
    pause: words('Pause', '暂停'),
    replay: words('Replay', '重播'),
    paused: words('Preview paused.', '预览已暂停。'),
    ended: words('End of preview.', '预览已结束。'),
    mute: words('Mute preview', '预览静音'),
    captions: words('Captions', '字幕'),
    muted: words('Muted preview. The mix settings are kept.', '当前预览已静音，混音设置已保留。'),
    reviewing: words('Picture-only review. Sound and captions are off for this playback.', '正在只看画面。本次播放暂时关闭声音和字幕。'),
    finished: words('Picture-only review complete. Compare the cuts below.', '已看完整个画面。往下对照两个版本。'),
    silentTodo: words('Ready for a silent review', '等待静音复看'),
    silentDone: words('Silent review complete', '已完成静音复看'),
    review: words('Review picture only', '只看画面'),
    viewerLabel: words('What seemed to move the boat?', '看起来是什么让纸船动了？'),
    pick: words('Choose your reading', '选择你的判断'),
    windReading: words('The wind', '风吹动了纸船'),
    handReading: words('The hand', '手碰动了纸船'),
    unsure: words('The cause was unclear', '原因还不清楚'),
    adjacentWind: words('The moving leaves cut straight to the sliding boat. That puts the wind clue right before the effect.', '树叶一动，紧接着纸船滑动。风的线索刚好出现在结果之前。'),
    adjacentHand: words('The reaching hand cuts straight to the sliding boat. Their closeness can suggest a push, even though the cut never shows contact.', '一伸手，紧接着纸船就滑动。两个镜头挨得近，容易让人想到手推了纸船，但画面没有拍到接触。'),
    handBefore: words('The hand appears before the slide. Try placing the reach right next to the slide and see if the connection feels stronger.', '手先出现了。试着把伸手和纸船滑动紧挨着放，看看它们的联系是否更明显。'),
    windBefore: words('The wind clue is already visible. Try putting it right before the slide to test how a closer cut changes the reading.', '风的线索已经出现。试着把它放到纸船滑动之前，看看两个镜头紧挨着时，你的判断会不会变。'),
    bothBefore: words('You see both the gust and the hand before the slide. Try moving one of them after the slide and see whether your reading changes.', '纸船滑动前，风和手都出现了。试着把其中一个移到纸船滑动之后，看看你的判断会不会变。'),
    revealLate: words('The boat starts sliding before either clue appears. This keeps the cause open until the later shots.', '纸船滑动时，手和风的线索还没出现。观众要等后面的镜头才有更多依据。'),
    lookForWind: words('Look for when the gust appears. A clue before the slide may feel like a cause. A clue after it may make you rethink what you saw.', '留意起风镜头的位置。线索放在滑动前，像是在交代原因；放在滑动后，可能会让你重新理解刚才的画面。'),
    lookForHand: words('Look for when the hand reaches in. The reach and slide are separate shots, so this edit can suggest contact without showing it.', '留意手在哪个时候伸进画面。伸手和滑动是两个镜头，所以剪辑可以暗示手碰到了船，画面却没有直接拍到接触。'),
    lookForTiming: words('It is reasonable to leave the cause open. Try moving just one clue closer to the slide and see whether your reading changes.', '原因可以暂时保留。试着只把一个线索移到更靠近滑动的位置，看看你的判断是否改变。'),
    continuity: words('The catch comes before the reach. Try switching those two beats to make the action easier to follow.', '接住纸船出现在伸手之前。试试调整这两个镜头，让动作更容易看懂。'),
    earlyCatch: words('The catch comes before the slide. Try putting the catch after the slide so viewers can follow what happens to the boat.', '接住纸船出现在滑动之前。试试把接住的镜头放在滑动之后，让观众看懂纸船是怎么被接住的。'),
    noAudio: words('Sound unavailable. You can still edit and test picture and captions.', '当前无法播放声音。你仍然可以剪辑并测试画面和字幕。'),
    example: words('Starter shot order restored. Your timings, mix and captions are kept.', '已恢复初始镜头顺序，并保留时长、混音和字幕。'),
    alreadyExample: words('The shots are already in the starter order.', '目前已经是初始镜头顺序。'),
    moved: words('Shot moved. Play the cut to see how it reads.', '镜头已移动。播放这一版，看看故事有没有变化。'),
    durationChanged: words('Shot length updated.', '镜头时长已更新。'),
    noMix: words('No sound selected', '未选择声音'),
    noCaptions: words('No captions in this language yet', '当前语言还没有字幕'),
    credits: words('End credits', '片尾署名'),
    creditNatural: words('Sound effects · Original synthesis', '音效 · 原创合成'),
    creditScore: words('Music · Original synthesis', '配乐 · 原创合成'),
    creditBoth: words('Sound effects and music · Original synthesis', '音效与配乐 · 原创合成'),
    creditSilent: words('Silent cut', '无声版本'),
    score: words('Suspense music', '悬念配乐'),
    rustle: words('Leaves', '树叶声'),
    scrape: words('Paper', '纸声'),
    captionTag: words('CC', '字幕'),
    windCaption: words('[Leaves rustle]', '[树叶沙沙响]'),
    slipCaption: words('[Paper scrapes]', '[纸船擦过木板]'),
    musicCaption: words('[Low music pulses]', '[低沉的配乐响起]'),
    noCue: words('There is no new sound cue on this shot with this mix.', '按当前混音设置，这个镜头没有新出现的声音线索。'),
    sampleKept: words('Your caption is still here. Clear the field to try the sample.', '已保留你写的字幕。清空输入框后就可以试用参考字幕。'),
    tryLonger: words('Try a shorter line or hold the shot longer so viewers have time to read.', '试着缩短字幕，或延长镜头，让观众有时间读完。'),
    rewatch: words('Watch this shot muted to check the timing.', '静音看一遍，检查字幕来不来得及读完。'),
    railAlt: words('Figures beside a train on curving railway tracks', '弯曲的铁轨上停着列车，车旁有人'),
    woodsAlt: words('People and horses among trees', '树林里有人和马'),
    filmTitle: words('The Great Train Robbery (1903) · Library of Congress', '《火车大劫案》（1903） · 美国国会图书馆'),
    filmUnavailable: words('The player could not load the film. Try the links below or use the two stills above.', '播放器未能加载影片。可以试试下方的链接，或用上面的两张剧照完成观察。'),
    theme: words('Toggle dark mode', '切换深色模式'),
    voice: words('Read-aloud voice', '朗读声音')
  };

  const shots = {
    wide: {name: words('Bench', '长椅'), detail: words('A wide shot locates the bench next to the pond.', '全景交代了长椅在池塘旁边。'), still: .25},
    boat: {name: words('Boat', '纸船'), detail: words('The paper boat sits on the bench.', '纸船放在长椅上。'), still: .3},
    wind: {name: words('Gust', '起风'), detail: words('Leaves whip to one side in a gust.', '一阵风吹来，树叶猛地倒向一边。'), still: .48, cue: text.rustle, caption: text.windCaption},
    slip: {name: words('Slide', '滑动'), detail: words('The paper boat slides over the edge.', '纸船滑出了长椅边缘。'), still: .9, cue: text.scrape, caption: text.slipCaption},
    reach: {name: words('Reach', '伸手'), detail: words('A hand reaches toward the paper boat.', '一只手伸向纸船。'), still: .75},
    catch: {name: words('Catch', '接住'), detail: words('The hand holds the paper boat above the water.', '那只手在水面上方接住了纸船。'), still: .65}
  };
  const order = Object.keys(shots);
  const cutNames = {doc: words('Documentary', '纪实版'), suspense: words('Suspense', '悬念版')};
  const exampleOrder = {doc: order, suspense: ['wide', 'boat', 'reach', 'slip', 'wind', 'catch']};
  const makeCut = key => ({
    clips: exampleOrder[key].map(id => ({id, length: 2.5, captions: words('', '')})),
    location: true, score: false, credits: false, reviewed: false, reading: ''
  });
  const cuts = {doc: makeCut('doc'), suspense: makeCut('suspense')};
  const creditLength = 4;

  function drawStill(canvas, id) {
    FilmScene.draw(canvas, id, shots[id].still);
  }

  // Scheduling against the same timeline keeps sound cues aligned after cuts are moved or shortened.
  let context, soundBus, voices = [], noise;
  function stopSound() {
    if (!soundBus) return;
    const bus = soundBus;
    bus.gain.setTargetAtTime(0, context.currentTime, .012);
    for (const voice of voices) voice.stop(context.currentTime + .06);
    setTimeout(() => bus.disconnect(), 100);
    soundBus = null;
    voices = [];
  }

  function soundFor(cut, segments, offset, failed) {
    stopSound();
    if (!cut.score && !cut.location) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return failed();
    try {
      context ||= new Audio();
      soundBus = context.createGain();
      const bus = soundBus;
      const didFail = () => {
        if (soundBus !== bus) return;
        stopSound();
        failed();
      };
      if (context.state !== 'running') {
        const timer = setTimeout(() => { if (context.state !== 'running') didFail(); }, 1800);
        context.resume().then(() => clearTimeout(timer), () => {
          clearTimeout(timer);
          didFail();
        });
      }
      soundBus.gain.value = .7;
      soundBus.connect(context.destination);
      const start = context.currentTime + .02;
      const pictureEnd = segments[segments.length - 1].end;
      if (cut.score) {
        for (let beat = Math.floor(offset / .63); beat * .63 < pictureEnd; beat++) {
          const time = beat * .63;
          const duration = Math.min(.53, pictureEnd - time);
          const elapsed = Math.max(0, offset - time);
          const remaining = duration - elapsed;
          if (remaining < .02) continue;
          const at = start + Math.max(0, time - offset);
          const note = context.createOscillator();
          const volume = context.createGain();
          note.type = 'triangle';
          note.frequency.value = [110, 110, 130.81, 103.83][beat % 4];
          volume.gain.setValueAtTime(.001, at);
          volume.gain.exponentialRampToValueAtTime(.18, at + Math.min(.045, remaining / 2));
          volume.gain.exponentialRampToValueAtTime(.001, at + remaining);
          note.connect(volume).connect(soundBus);
          voices.push(note);
          note.start(at);
          note.stop(at + remaining);
        }
      }
      if (cut.location) {
        if (!noise) {
          noise = context.createBuffer(1, 2 * context.sampleRate, context.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
        }
        for (const {clip, begin, end} of segments) {
          if (!shots[clip.id].cue || end <= offset + .12) continue;
          const at = start + Math.max(0, begin - offset);
          const duration = end - Math.max(begin, offset);
          const air = context.createBufferSource();
          const filter = context.createBiquadFilter();
          const volume = context.createGain();
          const wind = clip.id === 'wind';
          air.buffer = noise;
          air.loop = true;
          filter.type = 'bandpass';
          filter.frequency.value = wind ? 620 : 2280;
          filter.Q.value = wind ? .35 : 1.3;
          volume.gain.setValueAtTime(.013, at);
          volume.gain.linearRampToValueAtTime(wind ? .38 : .42, at + duration * .42);
          volume.gain.linearRampToValueAtTime(.001, at + duration);
          air.connect(filter).connect(volume).connect(soundBus);
          voices.push(air);
          air.start(at);
          air.stop(at + duration);
        }
      }
    } catch {
      stopSound();
      failed();
    }
  }

  function question(en, zh, options, answer, explainEn, explainZh) {
    return {q: words(en, zh), options: options.map(pair => words(...pair)), answer, explain: words(explainEn, explainZh)};
  }
  const quiz = [
    question('Which order makes it easiest to follow the action?', '哪种顺序最容易让观众看懂动作？', [
      ['Catch → bench → slide', '接住 → 长椅 → 滑动'],
      ['Slide → reach → catch', '滑动 → 伸手 → 接住'],
      ['Reach → catch → boat at rest', '伸手 → 接住 → 静止的纸船']
    ], 1, 'The boat slides, a hand reaches out, and the hand catches it. The shots follow the action in order.', '这组镜头按纸船滑动、伸手、接住的顺序呈现，动作连贯。'),
    question('The reach cuts straight to the boat sliding. What can that suggest?', '“伸手”之后紧接着“纸船滑动”，可能让观众怎么想？', [
      ['The hand might have made the boat move.', '可能是手碰动了纸船。'],
      ['The clip proves the hand touched the boat.', '这两个镜头证明了手碰到纸船。'],
      ['The cut proves both shots were filmed at the same instant.', '这个切换证明了两个镜头是同时拍摄的。']
    ], 0, 'Putting two shots together can suggest cause and effect. Here the actual contact is still unseen.', '两个镜头先后出现可以暗示因果，但画面没有直接拍到手碰船。'),
    question('A film cuts from people by the railway to their arrival in the woods. What might the cut do?', '影片从铁轨旁的人切到他们抵达树林。这个切换可能起到什么作用？', [
      ['Show every moment of the trip.', '交代路上的每一刻。'],
      ['Turn the scene into a documentary.', '把这个场景变成纪录片。'],
      ['Jump over part of the trip.', '略去路上的一段过程。']
    ], 2, 'An edit can move to a new place or time and let viewers infer what happened in between.', '剪辑可以切到新的时间或地点，让观众自己推想中间发生了什么。'),
    question('How can you test whether the music changes the mood?', '怎样检验配乐是否改变了气氛？', [
      ['Change the order and add music in one step.', '同时换镜头顺序并加配乐。'],
      ['Replay the same picture and location sound with music on and off.', '保持画面和现场音效相同，对照有无配乐。'],
      ['Compare the music track with two different films.', '把这段配乐放到两部不同影片里对照。']
    ], 1, 'Changing only the music lets you connect any change in mood to that choice.', '只改变配乐，才容易判断气氛的变化是不是由配乐带来的。'),
    question('The gust is an important sound clue. Which caption helps a viewer follow it?', '风声是重要线索，哪条字幕能帮助观众跟上情节？', [
      ['[Leaves rustle], timed with the sound.', '在声音响起时显示“[树叶沙沙响]”。'],
      ['Someone stole the boat!, before the gust.', '风声之前显示“有人偷走了纸船！”'],
      ['[Sound], after the end credits.', '片尾署名之后显示“[有声音]”。']
    ], 0, 'A caption names the meaningful sound and appears when it can help the viewer make the connection.', '字幕应写清有意义的声音，并在声音出现时显示，帮助观众理解线索。'),
    question('You can watch a clip online. What should you check before re-editing and posting it?', '你在网上看到了一个片段。重新剪辑并发布之前，该查什么？', [
      ['Whether it has many views.', '播放量高不高。'],
      ['Whether you can add the filename to the credits.', '能不能把文件名写进片尾。'],
      ['Whether the source allows editing and sharing, and which credit is required.', '来源是否允许改编与发布，以及是否有署名要求。']
    ], 2, 'Look up the rights for that specific asset. Credit identifies a source and does not grant permission by itself.', '应当查清这项素材的使用条件。署名能说明来源，不能代替授权。'),
    question('Viewers miss the wind clue in the documentary draft. How could you test whether moving a shot makes the clue easier to see?', '观众没看出纪实版里起风的线索。怎样检验换个镜头位置能不能让这个线索更明显？', [
      ['Move the gust just before the slide and test a silent replay.', '把起风紧挨着放到滑动之前，再静音复看。'],
      ['Keep the order and add much louder suspense music.', '保持顺序，加上更响的悬念配乐。'],
      ['Remove the gust and add only an end credit.', '删掉起风镜头，只加片尾署名。']
    ], 0, 'Move the gust just before the slide and replay without sound. See whether viewers can connect the gust to the boat’s movement from the picture alone.', '把起风镜头移到纸船滑动之前，再静音复看，看看观众能不能只凭画面把风和纸船滑动联系起来。'),
    question('An archive film was silent. You add a new score for a historical project. How should you label it?', '一部档案影片原是默片，你为历史题材作品加了新配乐。该怎样标注？', [
      ['List the score as part of the original recording.', '把配乐标成原始录音的一部分。'],
      ['Name the original film and date, and credit the score as a later addition.', '写明原片和年代，并注明后来添加的配乐及其来源。'],
      ['Give a new title and remove the source.', '换一个片名，删掉原始出处。']
    ], 1, 'A clear credit helps viewers distinguish the historical record from your editing choices.', '清楚的署名能帮助观众分清原始档案和你后来做的剪辑处理。')
  ];

  Lab.ready(() => {
    const clipHost = $('#pictureTrack'), soundHost = $('#audioTrack'), captionHost = $('#captionTrack');
    const seek = $('#filmSeek'), playButton = $('#playCut'), muteButton = $('#muteCut'), ccButton = $('#toggleCC');
    const captionInput = $('#captionInput'), comparison = $('#comparison');
    const earlier = $('#moveEarlier'), later = $('#moveLater');
    const preview = $('#shotCanvas'), endCard = $('#endCard'), frameCaption = $('#frameCaption');
    const archiveDetails = $('.film-archive-details');
    const archiveVideo = $('#archiveVideo'), archiveStatus = $('#archiveStatus');
    // The shared footer prints the catalog's standards as plain text. The lesson has bilingual standards above it.
    $('.lab-footer > p')?.remove();
    let current = 'doc', selected = 'wide', position = 0, muted = false, showCaptions = true;
    let segments, pictureEnd, total, animation, playing = false, pictureOnly = false;
    let message = null, editMessage = null, orderMessage = null, captionMessage = null;
    let previousFrame = '', previousPlaying = false, previousClock = '', dragged = null;
    const cut = () => cuts[current];
    const selection = () => cut().clips.find(clip => clip.id === selected);
    const write = (selector, pair) => { $(selector).textContent = L(pair); };
    const press = (element, value) => element.setAttribute('aria-pressed', String(value));

    function makeTimeline() {
      pictureEnd = 0;
      segments = cut().clips.map(clip => {
        const begin = pictureEnd;
        pictureEnd += clip.length;
        return {clip, begin, end: pictureEnd};
      });
      total = pictureEnd + (cut().credits ? creditLength : 0);
      seek.max = total;
      $('#creditMark').hidden = !cut().credits;
      $('.film-timeline').style.setProperty('--film-columns',
        segments.map(({clip}) => `minmax(44px,${clip.length}fr)`).join(' '));
    }

    function frameAt(time) {
      if (cut().credits && time >= pictureEnd) return null;
      return segments.find(item => time < item.end) || segments[segments.length - 1];
    }

    function clock(time) {
      const halfSeconds = Math.floor(time * 2 + .001);
      return `0:${String(Math.floor(halfSeconds / 2)).padStart(2, '0')}${halfSeconds % 2 ? '.5' : ''}`;
    }

    function creditsFor(draft) {
      if (draft.location && draft.score) return text.creditBoth;
      if (draft.location) return text.creditNatural;
      return draft.score ? text.creditScore : text.creditSilent;
    }

    function drawPreview() {
      const frame = frameAt(position);
      const id = frame?.clip.id || '';
      if (frame) {
        const progress = Math.max(0, Math.min(1, (position - frame.begin) / frame.clip.length));
        FilmScene.draw(preview, id, progress);
      }
      endCard.hidden = !!frame;
      const caption = (showCaptions && !pictureOnly && frame?.clip.captions[Lab.lang]) || '';
      if (frameCaption.textContent !== caption) frameCaption.textContent = caption;
      frameCaption.hidden = !caption;
      if (previousFrame !== id || previousPlaying !== playing || !playing) {
        write('#frameDescription', frame ? shots[id].detail : text.credits);
        for (const cell of $$('.film-studio [data-track-id]')) cell.classList.toggle('is-playing', cell.dataset.trackId === id && playing);
        previousFrame = id;
        previousPlaying = playing;
      }
      seek.value = position;
      const elapsed = clock(position), duration = clock(total);
      const time = Lab.lang === 'zh' ? `${elapsed}，共 ${duration}` : `${elapsed} of ${duration}`;
      if (previousClock !== time) {
        $('#filmElapsed').textContent = elapsed;
        $('#filmTotal').textContent = duration;
        seek.setAttribute('aria-valuetext', time);
        previousClock = time;
      }
    }

    function transport() {
      write('#playCut', playing ? text.pause : position >= total ? text.replay : text.play);
      write('#muteCut', text.mute);
      write('#toggleCC', text.captions);
      press(muteButton, muted || pictureOnly);
      press(ccButton, showCaptions && !pictureOnly);
      muteButton.disabled = ccButton.disabled = pictureOnly;
      const status = message || (pictureOnly ? text.reviewing : muted ? text.muted : null);
      if ($('#previewStatus').textContent !== L(status)) write('#previewStatus', status);
    }

    function editStatus() {
      for (const [selector, status] of [['#orderStatus', orderMessage], ['#editStatus', editMessage]]) {
        $(selector).hidden = !status;
        write(selector, status);
      }
    }

    function captionHint() {
      const clip = selection();
      const value = clip.captions[Lab.lang];
      const limit = (Lab.lang === 'zh' ? 7 : 16) * clip.length;
      const hint = value ? (value.length > limit ? text.tryLonger : text.rewatch) : null;
      write('#captionAdvice', captionMessage === text.sampleKept && !value ? hint : captionMessage || hint);
    }

    function inspector() {
      const clip = selection(), source = shots[selected];
      const index = cut().clips.indexOf(clip);
      write('#shotTitle', source.name);
      write('#shotDescription', source.detail);
      earlier.disabled = index === 0;
      later.disabled = index === order.length - 1;
      $('#clipLength').value = clip.length;
      $('#naturalSound').checked = cut().location;
      $('#scoreSound').checked = cut().score;
      $('#creditToggle').checked = cut().credits;
      captionInput.value = clip.captions[Lab.lang];
      captionHint();
      editStatus();
      write('#creditSound', creditsFor(cut()));
    }

    function timelineCell(id, label = '', type = '') {
      const cell = document.createElement('div');
      cell.className = `film-track-cell ${type}`;
      if (id) cell.dataset.trackId = id;
      cell.textContent = label;
      return cell;
    }

    function drawCaptions() {
      captionHost.replaceChildren(...cut().clips.map(clip => {
        const present = clip.captions[Lab.lang].trim();
        return timelineCell(clip.id, present ? L(text.captionTag) : '', present ? 'is-caption' : '');
      }));
      if (!cut().clips.some(clip => clip.captions[Lab.lang].trim())) {
        captionHost.replaceChildren(timelineCell('', L(text.noCaptions), 'film-track-empty'));
      }
    }

    function drawTimeline() {
      previousFrame = '';
      const focusedShot = clipHost.contains(document.activeElement) ? document.activeElement.dataset.trackId : '';
      clipHost.innerHTML = cut().clips.map(clip => `<li>
        <button type="button" class="film-clip" data-track-id="${clip.id}" draggable="true" aria-pressed="${clip.id === selected}">
          <canvas class="film-thumb" width="160" height="90" aria-hidden="true"></canvas>
          <span class="film-clip-name">${L(shots[clip.id].name)}</span>
          <span class="film-clip-time">${clip.length}${Lab.lang === 'zh' ? ' 秒' : ' s'}</span>
        </button></li>`).join('');
      for (const tile of $$('button', clipHost)) drawStill($('canvas', tile), tile.dataset.trackId);
      if (focusedShot) $(`[data-track-id="${focusedShot}"]`, clipHost)?.focus({preventScroll: true});
      soundHost.replaceChildren();
      if (cut().location) {
        for (const {id} of cut().clips) {
          const cue = shots[id].cue;
          soundHost.append(timelineCell(id, cue ? L(cue) : '', cue ? 'is-sound' : ''));
        }
      }
      if (cut().score) soundHost.append(timelineCell('', L(text.score), 'film-score-cell'));
      if (!cut().location && !cut().score) soundHost.append(timelineCell('', L(text.noMix), 'film-track-empty'));
      drawCaptions();
    }

    function orderEvidence(draft) {
      const sequence = draft.clips.map(clip => clip.id);
      const slide = sequence.indexOf('slip');
      const prior = sequence[slide - 1];
      const wind = sequence.indexOf('wind'), reach = sequence.indexOf('reach');
      const cues = prior === 'wind' ? text.adjacentWind : prior === 'reach' ? text.adjacentHand
        : wind < slide && reach < slide ? text.bothBefore
        : wind < slide ? text.windBefore
        : reach < slide ? text.handBefore : text.revealLate;
      const catchIndex = sequence.indexOf('catch');
      const continuity = catchIndex < reach ? text.continuity : catchIndex < slide ? text.earlyCatch : null;
      return {pair: prior ? [prior, 'slip'] : ['slip', sequence[1]], cues, continuity};
    }

    function drawComparison() {
      const readings = [text.pick, text.windReading, text.handReading, text.unsure];
      const focused = comparison.contains(document.activeElement) ? document.activeElement : null;
      comparison.innerHTML = Object.entries(cuts).map(([key, draft]) => {
        const evidence = orderEvidence(draft);
        const frames = evidence.pair.map(id => `<figure><canvas data-review-frame="${id}" width="160" height="90" aria-hidden="true"></canvas><figcaption>${L(shots[id].name)}</figcaption></figure>`);
        return `<article class="film-compare-card" id="film-review-${key}">
          <h4>${L(cutNames[key])}</h4>
          <p class="film-test-status" id="film-review-status-${key}" data-review-status="${key}">${L(draft.reviewed ? text.silentDone : text.silentTodo)}</p>
          <button type="button" data-audition="${key}">${L(text.review)}</button>
          <label><span>${L(text.viewerLabel)}</span><select data-reading="${key}" ${draft.reviewed ? '' : 'disabled'} aria-describedby="film-review-status-${key}">
            ${readings.map((entry, index) => `<option value="${index || ''}" ${String(index || '') === draft.reading ? 'selected' : ''}>${L(entry)}</option>`).join('')}
          </select></label>
          <div class="film-review-frames" hidden>${frames.join('<span aria-hidden="true">→</span>')}</div>
          <div class="film-review-feedback" data-review-feedback="${key}" role="status"></div>
        </article>`;
      }).join('');
      for (const canvas of $$('canvas', comparison)) drawStill(canvas, canvas.dataset.reviewFrame);
      for (const key of Object.keys(cuts)) readingFeedback(key);
      if (focused?.dataset.reading) $(`[data-reading="${focused.dataset.reading}"]`).focus({preventScroll: true});
      if (focused?.dataset.audition) $(`[data-audition="${focused.dataset.audition}"]`).focus({preventScroll: true});
    }

    function readingFeedback(key) {
      const draft = cuts[key];
      const feedback = $(`[data-review-feedback="${key}"]`);
      const response = [null, text.lookForWind, text.lookForHand, text.lookForTiming][Number(draft.reading)];
      const evidence = orderEvidence(draft);
      $('.film-review-frames', feedback.parentElement).hidden = !response;
      feedback.replaceChildren();
      if (!response) return;
      for (const pair of [response, evidence.cues, evidence.continuity].filter(Boolean)) {
        const p = document.createElement('p');
        p.textContent = L(pair);
        feedback.append(p);
      }
    }

    function render() {
      for (const button of $$('[data-cut]')) press(button, button.dataset.cut === current);
      drawTimeline();
      inspector();
      drawPreview();
      transport();
      drawComparison();
    }

    function stop() {
      playing = false;
      cancelAnimationFrame(animation);
      stopSound();
    }

    function play() {
      if (position >= total) position = 0;
      Lab.stopSpeech();
      archiveVideo.pause();
      playing = true;
      message = null;
      updateAudio();
      transport();
      const initial = position, started = performance.now();
      function tick(now) {
        position = Math.min(total, initial + Math.max(0, now - started) / 1000);
        drawPreview();
        if (position < total) {
          animation = requestAnimationFrame(tick);
          return;
        }
        stop();
        if (pictureOnly) {
          cut().reviewed = true;
          message = text.finished;
          write(`[data-review-status="${current}"]`, text.silentDone);
          $(`[data-reading="${current}"]`).disabled = false;
        } else message = text.ended;
        pictureOnly = false;
        drawPreview();
        transport();
      }
      animation = requestAnimationFrame(tick);
    }

    function updateAudio() {
      if (playing && !muted && !pictureOnly) {
        soundFor(cut(), segments, position, () => {
          message = text.noAudio;
          transport();
        });
      } else stopSound();
    }

    function jump(time, selectFrame = true) {
      stop();
      pictureOnly = false;
      message = null;
      editMessage = null;
      orderMessage = null;
      captionMessage = null;
      position = time;
      const frame = frameAt(time);
      if (selectFrame && frame) selected = frame.clip.id;
      for (const tile of $$('button', clipHost)) press(tile, tile.dataset.trackId === selected);
      inspector();
      drawPreview();
      transport();
    }

    function switchCut(key) {
      current = key;
      selected = cut().clips[0].id;
      makeTimeline();
      jump(0);
      render();
    }

    function updatePicture() {
      cut().reviewed = false;
      cut().reading = '';
      makeTimeline();
      const segment = segments.find(item => item.clip.id === selected);
      jump(segment.begin);
      render();
    }

    function move(id, targetIndex) {
      const clips = cut().clips;
      const from = clips.findIndex(clip => clip.id === id);
      if (targetIndex < 0 || targetIndex >= clips.length || targetIndex === from || from < 0) return;
      selected = id;
      const [clip] = clips.splice(from, 1);
      clips.splice(targetIndex, 0, clip);
      updatePicture();
      editMessage = text.moved;
      editStatus();
    }

    $('#cutSwitcher').addEventListener('click', event => {
      const button = event.target.closest('[data-cut]');
      if (button && button.dataset.cut !== current) switchCut(button.dataset.cut);
    });
    $('#example').onclick = () => {
      const clips = cut().clips;
      const original = exampleOrder[current];
      const changed = clips.some((clip, index) => clip.id !== original[index]);
      if (changed) {
        cut().clips = original.map(id => clips.find(clip => clip.id === id));
        selected = original[0];
        updatePicture();
      }
      orderMessage = changed ? text.example : text.alreadyExample;
      editStatus();
    };
    clipHost.addEventListener('click', event => {
      const tile = event.target.closest('[data-track-id]');
      if (tile) jump(segments.find(item => item.clip.id === tile.dataset.trackId).begin);
    });
    for (const [button, offset] of [[earlier, -1], [later, 1]]) {
      button.onclick = () => {
        const focused = document.activeElement === button;
        move(selected, cut().clips.indexOf(selection()) + offset);
        if (focused && button.disabled) $(`[data-track-id="${selected}"]`, clipHost).focus({preventScroll: true});
      };
    }
    clipHost.addEventListener('dragstart', event => {
      const tile = event.target.closest('[data-track-id]');
      if (!tile) return;
      dragged = tile.dataset.trackId;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', dragged);
    });
    clipHost.addEventListener('dragover', event => {
      const tile = event.target.closest('[data-track-id]');
      if (!dragged || !tile) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      for (const button of $$('button', clipHost)) button.classList.toggle('drop-target', button === tile);
    });
    const clearDrag = () => {
      dragged = null;
      for (const tile of $$('button', clipHost)) tile.classList.remove('drop-target');
    };
    clipHost.addEventListener('dragend', clearDrag);
    clipHost.addEventListener('drop', event => {
      const tile = event.target.closest('[data-track-id]');
      if (!dragged || !tile) return;
      event.preventDefault();
      const id = dragged;
      clearDrag();
      move(id, cut().clips.findIndex(clip => clip.id === tile.dataset.trackId));
    });
    $('#clipLength').onchange = event => {
      selection().length = Number(event.target.value);
      updatePicture();
      editMessage = text.durationChanged;
      editStatus();
    };
    playButton.onclick = () => {
      if (!playing) return play();
      stop();
      message = text.paused;
      drawPreview();
      transport();
    };
    $('#startCut').onclick = () => jump(0);
    seek.oninput = () => jump(Number(seek.value));
    muteButton.onclick = () => {
      muted = !muted;
      message = null;
      updateAudio();
      transport();
    };
    ccButton.onclick = () => {
      showCaptions = !showCaptions;
      drawPreview();
      transport();
    };
    for (const [selector, key] of [['#naturalSound','location'], ['#scoreSound','score']]) {
      $(selector).onchange = event => {
        cut()[key] = event.target.checked;
        message = null;
        captionMessage = null;
        captionHint();
        updateAudio();
        write('#creditSound', creditsFor(cut()));
        drawTimeline();
        drawPreview();
        transport();
      };
    }
    captionInput.oninput = () => {
      captionMessage = null;
      selection().captions[Lab.lang] = captionInput.value.trim();
      drawCaptions();
      drawPreview();
      captionHint();
    };
    $('#suggestCaption').onclick = () => {
      const clip = selection();
      if (clip.captions[Lab.lang]) {
        captionMessage = text.sampleKept;
        return captionHint();
      }
      const parts = [];
      if (cut().score && cut().clips[0].id === selected) parts.push(text.musicCaption);
      if (cut().location && shots[selected].caption) parts.push(shots[selected].caption);
      captionMessage = parts.length ? null : text.noCue;
      if (!parts.length) return captionHint();
      for (const lang of ['en','zh']) {
        if (!clip.captions[lang]) clip.captions[lang] = parts.map(part => part[lang]).join(' ');
      }
      captionInput.value = clip.captions[Lab.lang];
      drawCaptions();
      drawPreview();
      captionHint();
    };
    $('#creditToggle').onchange = event => {
      cut().credits = event.target.checked;
      makeTimeline();
      jump(Math.min(position, total), false);
    };
    comparison.addEventListener('click', event => {
      const button = event.target.closest('[data-audition]');
      if (!button) return;
      switchCut(button.dataset.audition);
      pictureOnly = true;
      playButton.focus({preventScroll: true});
      $('.film-studio').scrollIntoView({block: 'start'});
      play();
    });
    comparison.addEventListener('change', event => {
      const key = event.target.dataset.reading;
      if (!key) return;
      cuts[key].reading = event.target.value;
      readingFeedback(key);
    });
    $('#goComparison').onclick = event => {
      event.preventDefault();
      if (playing) playButton.click();
      const target = $(`[data-${cut().reviewed ? 'reading' : 'audition'}="${current}"]`);
      target.focus({preventScroll: true});
      target.closest('.film-compare-card').scrollIntoView({block: 'start'});
    };
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden || !playing) return;
      stop();
      drawPreview();
      transport();
    });

    archiveDetails.addEventListener('toggle', () => {
      if (!archiveDetails.open) return archiveVideo.pause();
      const sources = $$('source[data-src]', archiveVideo);
      if (!sources.length) return;
      for (const source of sources) {
        source.src = source.dataset.src;
        delete source.dataset.src;
      }
      archiveVideo.load();
    });
    function archiveUnavailable() {
      write('#archiveStatus', text.filmUnavailable);
      archiveStatus.hidden = false;
    }
    archiveVideo.addEventListener('error', archiveUnavailable);
    $('source:last-of-type', archiveVideo).addEventListener('error', archiveUnavailable);
    archiveVideo.addEventListener('loadeddata', () => { archiveStatus.hidden = true; });
    archiveVideo.addEventListener('play', () => {
      Lab.stopSpeech();
      if (playing) playButton.click();
    });
    const prerequisite = $('#shotLesson');
    if (location.protocol === 'file:' || Lab.subject?.topics.some(topic => topic.id === 'film-shot-language')) {
      prerequisite.hidden = false;
    } else if (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
      fetch('film-shot-language.html', {method: 'HEAD'}).then(response => {
        if (response.ok) prerequisite.hidden = false;
      }).catch(() => {});
    }

    FilmScene.draw($('#filmHero'), 'hero', .34);
    makeTimeline();
    Lab.onLang(() => {
      $('#cutSwitcher').setAttribute('aria-label', L(text.cuts));
      $('#railStill').alt = L(text.railAlt);
      $('#woodsStill').alt = L(text.woodsAlt);
      archiveVideo.setAttribute('aria-label', L(text.filmTitle));
      if (!archiveStatus.hidden) write('#archiveStatus', text.filmUnavailable);
      for (const [selector, label] of [['.lab-theme', text.theme], ['.lab-voice', text.voice]]) {
        const control = $(selector);
        if (!control) continue;
        control.setAttribute('aria-label', L(label));
        control.title = L(label);
      }
      for (const button of $$('.lab-lang [data-lang]')) press(button, button.dataset.lang === Lab.lang);
      previousFrame = '';
      render();
    });
    Lab.quiz($('#filmQuiz'), quiz, {count: quiz.length});

    const quizHost = $('#filmQuiz');
    $('.feedback', quizHost).setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quizHost).focus({preventScroll: true});
      else if (event.target.closest('.qnext')) $('.qtext', quizHost).focus();
    });
    $('.qtext', quizHost).tabIndex = -1;
    $('.qnext', quizHost).setAttribute('aria-describedby', 'filmQuizExplain');
    $('.explain', quizHost).id = 'filmQuizExplain';

    const rows = pairs => pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
    const staticText = $$('main [data-zh], .film-hero [data-zh], .film-skip, .lab-nav [data-zh], .lab-footer [data-zh]')
      .map(node => words(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
    const title = words('Edit a Scene for Two Meanings', '影视制作：剪辑、声音与字幕');
    const clipText = Object.values(shots).flatMap(shot => [shot.name, shot.detail]);
    const samples = [text.windCaption, text.slipCaption].map(cue =>
      words(`${text.musicCaption.en} ${cue.en}`, `${text.musicCaption.zh} ${cue.zh}`));
    const lengths = [1.5, 2.5, 4].map(value => words(`${value} s`, `${value} 秒`));
    const clockText = Array.from({length: 2 * (4 * order.length + creditLength) + 1}, (_, tick) => {
      const time = clock(tick / 2);
      return words(time, time);
    });
    const quizUI = ['right', 'nextQ', 'again'].map(key => Lab.UI[key]);
    function quizCount(pair, name, value) {
      const fill = lang => pair[lang].replace(`{${name}}`, value).replace('{t}', quiz.length);
      return words(fill('en'), fill('zh'));
    }
    for (let n = 0; n <= quiz.length; n++) {
      if (n) quizUI.push(quizCount(Lab.UI.q, 'n', n));
      quizUI.push(quizCount(Lab.UI.done, 's', n));
    }
    Lab.readAll(() => rows([
      ...staticText, title, words(captionInput.dataset.enPh, captionInput.dataset.zhPlaceholder),
      ...Object.values(text), ...clipText, ...lengths, ...clockText, ...samples, ...quizUI,
      ...Object.values(cuts).flatMap(draft => draft.clips.map(clip => clip.captions))
    ]));
    if (Lab.collectAll) Lab.registerPool(rows(quiz.flatMap(item => {
      const right = item.options[item.answer];
      return [item.q, ...item.options, item.explain,
        words(Lab.UI.wrong.en + right.en, Lab.UI.wrong.zh + right.zh)];
    })));

    function currentText(node) {
      if (!node?.getClientRects().length || getComputedStyle(node).visibility === 'hidden') return '';
      const copy = node.cloneNode(true);
      for (const mark of $$('rt, rp, .py, [aria-hidden="true"]', copy)) mark.remove();
      return copy.textContent.replace(/\s+/g, ' ').trim();
    }

    const readScopes = {
      studio: '#studio > .sec-head [data-zh], #studio .film-studio [data-zh]:not(option), .film-studio-credit, #playCut, #muteCut, #toggleCC, #filmElapsed, #filmTotal, #clipLength, #frameCaption, #frameDescription, #shotTitle, #shotDescription, #creditSound, #previewStatus, #orderStatus, #editStatus, #captionAdvice, .film-clip-name, .film-clip-time, .film-track-cell',
      review: '#film-review [data-zh], .film-compare-card h4, .film-review-frames figcaption, .film-compare-card label span, .film-compare-card select, .film-compare-card p, .film-compare-card button',
      choices: '#choices [data-zh]',
      archive: '#archive [data-zh], #archive img, #archiveStatus',
      footer: '.film-footer [data-zh], .lab-footer [data-zh]'
    };
    function quizScreen() {
      const questionNode = $('.qtext', quizHost);
      const counter = $('small', questionNode);
      const heading = currentText(questionNode);
      const question = counter ? heading.slice(currentText(counter).length).trim() : heading;
      return [currentText(counter), question, ...$$('.opt,.feedback,.explain,.qnext', quizHost).map(currentText)];
    }
    for (const button of $$('[data-film-read]')) {
      button.onclick = () => {
        if (playing) playButton.click();
        archiveVideo.pause();
        Lab.stopSpeech();
        const scope = button.dataset.filmRead;
        const parts = (scope === 'quiz' ? quizScreen() : $$(readScopes[scope])
          .filter(node => !node.matches('[data-film-read]'))
          .flatMap(node => {
            if (!node.getClientRects().length) return [];
            if (node instanceof HTMLImageElement) return node.alt;
            if (node instanceof HTMLSelectElement) return node.selectedOptions[0].textContent;
            return currentText(node);
          })).filter(Boolean);
        const lang = Lab.lang;
        let index = 0;
        const next = () => {
          if (lang !== Lab.lang || index >= parts.length) return;
          Lab.speak(parts[index++], {lang, onend: ok => { if (ok) next(); }});
        };
        next();
      };
    }
  });
})();
