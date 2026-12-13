(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const copy = {
    play: B('Play scene', '播放画面'),
    pause: B('Pause scene', '暂停画面'),
    replay: B('Replay scene', '重播画面'),
    readPoem: B('Hear the original', '听原诗'),
    readEnding: B('Hear this pause', '听这种停顿'),
    stopReading: B('Stop reading', '停止朗读'),
    audioUnavailable: B('Audio is unavailable. You can read the poem aloud.', '暂时无法播放。可以自己朗读。'),
    record: B('Start recording', '开始录音'),
    cancelMic: B('Cancel recording request', '取消录音请求'),
    requestMic: B('Waiting for microphone permission…', '等待麦克风授权…'),
    stopRecording: B('Stop recording', '停止录音'),
    playTake: B('Play recording', '播放录音'),
    pauseTake: B('Pause recording', '暂停录音'),
    takeError: B('The recording could not play. You can record another take.', '录音无法播放。你可以再录一次。'),
    micReady: B('Your recording stays on this page until you leave.', '录音只保留在当前页面，离开后即清除。'),
    micOn: B('Recording… Read the last two lines, then explain your pause.', '正在录音。读完末两句，再说说这样停顿的理由。'),
    micSaving: B('Preparing your recording…', '正在准备录音…'),
    micDone: B('Listen for the pause after the question.', '回听时，留意问句之后的停顿。'),
    micError: B('Recording is unavailable. You can still practice aloud.', '暂时无法录音。你仍可自己练习朗读。'),
    translation: B('English translation of lines 6 and 7', '第 6、7 句的英译')
  };

  const stages = [
    {
      lines: [0, 1],
      name: B('The tree in bloom', '庭中花开'),
      next: B('Pick the flower', '折花'),
      note: B('The poem opens with green leaves and blossoms. 华 here means “flower.”', '开头写绿叶和繁花。「华」在这里指花。')
    },
    {
      lines: [2, 3],
      name: B('A flower to give', '折花赠人'),
      next: B('See the scented sleeve', '看满袖花香'),
      note: B('The speaker picks a flower for someone they miss. The word 将 shows what they intend to do.', '诗中人摘下一朵花，想送给思念的人。「将」写的是打算。')
    },
    {
      lines: [4],
      name: B('Scent in the sleeve', '花香满袖'),
      next: B('Trace the route', '沿路看看'),
      note: B('The scent fills the speaker’s robe. The flower is still close enough to smell.', '花香充满衣襟和衣袖。花还在身边，闻得到香气。')
    },
    {
      lines: [5],
      name: B('The road is too long', '路远难寄'),
      next: B('Read the ending', '读末两句'),
      note: B('Distance keeps the flower from reaching the person. In “deliver it,” “it” means the picked flower.', '路太远，花送不到。「莫致之」的「之」指摘下的花。')
    },
    {
      lines: [6, 7],
      name: B('Time apart', '久别'),
      next: B('Back to the tree', '回到树下'),
      note: B('The speaker questions the gift’s worth. The final line says they have been apart a long time.', '诗中人自问花有何可贵，接着说起两人已经分别很久。')
    }
  ];

  const verse = [
    { phrases: [['庭中', 'tíng zhōng'], ['有奇树', 'yǒu qí shù']], end: '，', en: 'In the courtyard grows a lovely tree,', zh: '庭院中有一棵佳美的树。' },
    { phrases: [['绿叶', 'lǜ yè'], ['发华滋', 'fā huā zī']], end: '。', en: 'with green leaves and flowers in full bloom.', zh: '绿叶间开满了花。', spoken: '绿叶发花滋。' },
    { phrases: [['攀条', 'pān tiáo'], ['折其荣', 'zhé qí róng', 'flower']], end: '，', en: 'I reach for a branch and pick a flower,', zh: '我攀住枝条，摘下花朵。' },
    { phrases: [['将以', 'jiāng yǐ'], ['遗所思', 'wèi suǒ sī']], end: '。', en: 'to give to the person I miss.', zh: '我想把花送给思念的人。', spoken: '将以喂所思。' },
    { phrases: [['馨香', 'xīn xiāng'], ['盈怀袖', 'yíng huái xiù']], end: '，', en: 'Its scent fills the folds and sleeves of my robe.', zh: '花香充满了我的衣襟和衣袖。' },
    { phrases: [['路远', 'lù yuǎn'], ['莫致', 'mò zhì'], ['之', 'zhī', 'it']], end: '。', en: 'The road is too long to deliver it.', zh: '路太远，花送不到。' },
    { phrases: [['此物', 'cǐ wù', 'this'], ['何足贵', 'hé zú guì']], end: '？', en: 'Why call this thing precious?', zh: '这花有什么可珍贵的呢？' },
    { phrases: [['但感', 'dàn gǎn'], ['别经时', 'bié jīng shí']], end: '。', en: 'I only feel how long we’ve been apart.', zh: '只是感叹已经分别很久了。' }
  ];
  const original = line => line.phrases.map(([text]) => text).join('') + line.end;

  const references = [
    B('Select a word to trace it back to the picked flower.', '选择一个词，查看它怎样指向摘下的花。'),
    B('“It” stands for the picked flower. The flower is what the speaker cannot deliver.',
      '「之」指摘下的花。诗中人送不到的正是这朵花。'),
    B('“This thing” is the same flower. The speaker asks what makes it worth treasuring.',
      '「此物」也指这朵花。诗中人问它有什么可珍贵的。'),
    B('Both links lead to the picked flower. Read line 6 as “The road is too long to deliver the flower.”',
      '两条线都指向摘下的花。把「之」换成「花」，第 6 句就是「路太远，花送不到」。')
  ];
  const versions = [
    {
      lines: ['The road is too long to deliver <mark>it</mark>.', 'Why call <mark>this thing</mark> precious?'],
      note: B('“It” and “this thing” keep the original references. Line 3 tells the reader they mean the flower.',
        'it 和 this thing 保留了原文的指代。第 3 句告诉读者这两个词指的是花。')
    },
    {
      lines: ['The road is too long to deliver <mark>the flower</mark>.', 'Why call <mark>this flower</mark> precious?'],
      note: B('Naming the flower makes these two lines clear on their own.',
        '直接点出花，单读这两句也能明白。')
    }
  ];
  const pauses = [
    {
      ms: 290,
      note: B('Say the word 贵 clearly. A short pause keeps the question close to the reason in the next line.',
        '「贵」字读清楚。问句后稍停，接着读出下一句写的缘由。')
    },
    {
      ms: 1050,
      note: B('Say the word 贵 clearly. A longer pause gives listeners time to think about the question.',
        '「贵」字读清楚。问句后多停一会儿，让听者想一想，再读下一句。')
    }
  ];

  const Q = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    Q(B('What does 华 (huā) mean in line 2?', '第 2 句中的「华」（huā）是什么意思？'),
      [B('Flower', '花'), B('Road', '路'), B('Sleeve', '衣袖'), B('Fragrance', '香气')], 0,
      B('华 names the blossoms among the green leaves. 荣 in line 3 also means flower.', '「华」指绿叶间的花。第 3 句的「荣」也指花。')),
    Q(B('What does 将 tell us about giving the flower?', '「将以遗所思」的「将」说明了什么？'),
      [B('The flower has arrived.', '花已经送到。'), B('The speaker plans to give it.', '诗中人打算送花。'), B('The person has sent a reply.', '对方已经回信。'), B('The flower has been sent back.', '花已被送回。')], 1,
      B('将 marks what the speaker intends. Line 6 shows that distance keeps the gift from arriving.', '「将」写的是打算。第 6 句说路远，花送不到。')),
    Q(B('What does 之 refer to in the line “路远莫致之”?', '「路远莫致之」的「之」指什么？'),
      [B('The person far away', '远方的人'), B('The tree', '树'), B('The picked flower', '摘下的花'), B('The courtyard', '庭院')], 2,
      B('The flower is what the speaker wants to deliver. The person far away is the intended receiver.', '花是要送的东西，远方的人是原本要收花的人。')),
    Q(B('Which pair of details shows the flower is near and the person is far?', '哪两处细节分别写出了花在身边、人却相隔很远？'),
      [B('The green leaves and the courtyard', '绿叶和庭院'), B('The question and the green leaves', '问句和绿叶'), B('The leaves and the act of picking', '绿叶和折花'), B('The scent in the sleeves and the long road', '袖中的花香和遥远的路')], 3,
      B('The scent reaches the speaker’s sleeves. The long road keeps the gift from reaching the other person.', '贴近衣袖的花闻得到香气。相隔太远，花送不到对方手中。')),
    Q(B('What do 之 and 此物 point to?', '「之」和「此物」分别指什么？'),
      [B('Both point to the picked flower.', '都指摘下的花。'), B('Both point to the person far away.', '都指远方的人。'), B('The tree, then the sleeve', '先指树，后指衣袖。'), B('The sleeve, then the courtyard', '先指衣袖，后指庭院。')], 0,
      B('Line 6 says the flower cannot reach its receiver. Line 7 calls that flower “this thing.”', '第 6 句说花送不到。第 7 句用「此物」指这朵花。')),
    Q(B('Which translation names the gift in the line itself?', '哪句英译直接说出了要送的礼物是什么？'),
      [B('“The road is too long to deliver it.”', '含 it 的译句（The road is too long to deliver it.）'), B('“The road is too long to deliver the flower.”', '点明 the flower 的译句（The road is too long to deliver the flower.）'), B('“The road is too long to deliver this.”', '含 this 的译句（The road is too long to deliver this.）'), B('“The road is long.”', '只说路远的译句（The road is long.）')], 1,
      B('The noun “flower” identifies the gift. A pronoun such as “it” depends on earlier words.', 'the flower 点明礼物是花。it 这样的代词需要联系上文理解。')),
    Q(B('What does the rhetorical question in line 7 do?', '第 7 句的反问有什么作用？'),
      [B('It asks the reader to name the tree species.', '请读者说出树种。'), B('It asks for the flower’s price.', '询问花的价钱。'), B('It questions the gift’s worth before naming the long separation.', '先问花有何可贵，再说出离别已久。'), B('It announces that the flower arrived.', '说明花已经送到。')], 2,
      B('A rhetorical question makes a point. Here the ending turns from the flower’s value to time apart.', '反问是用问句表达意思。这里的话头由花是否可贵转到离别已久。')),
    Q(B('What can a longer pause after line 7 bring out?', '在第 7 句后多停一会儿，可以突出什么？'),
      [B('The exact length of the road', '路到底有多远'), B('The first blossom’s color', '第一朵花的颜色'), B('A reply from the person far away', '远方那人的回话'), B('The speaker’s doubt about the value of the flower', '诗中人对花是否可贵的自问')], 3,
      B('A longer pause gives the listener time to consider the question. The next line explains why the speaker picked the flower.', '多停一会儿，听者可以想一想这个问题。下一句再说出折花的缘由。'))
  ];

  function verseHTML(line) {
    return line.phrases.map(([text, pinyin, key], index) => {
      const pause = index === 1 ? '<span class="court-slash" aria-hidden="true">/</span>' : '';
      const target = key ? ' data-word="' + key + '"' : '';
      return pause + '<ruby class="court-phrase"' + target + '>' + text +
        '<rt aria-hidden="true">' + pinyin + '</rt></ruby>';
    }).join('') + line.end;
  }

  function buildLesson() {
    const { L } = Lab;
    const show = (id, wording) => {
      const element = $(id);
      const text = L(wording);
      if (element.textContent !== text) element.textContent = text;
    };
    const scene = $('court-scene');
    const sceneText = document.querySelector('.court-step');
    const stageVerse = $('court-stage-verse');
    const slider = $('court-range');
    const poemLines = $('court-poem-lines');
    const play = $('court-play');
    const position = $('court-position');
    const pauseMark = $('court-pause-mark');
    const take = $('court-take');
    const takeControls = $('court-take-controls');
    const takePlay = $('court-take-play');
    const takePosition = $('court-take-position');
    const takeTime = $('court-take-time');
    const poemButton = $('court-read-poem');
    const endingButton = $('court-read-ending');
    const micButton = $('court-record');
    const deleteButton = $('court-delete');
    const refButtons = all('[data-reference]');
    const versionButtons = all('[data-version]');
    const pauseButtons = all('[data-pause]');
    const finalLines = [$('court-final-one'), $('court-final-two')];
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let stageIndex = 0;
    let sceneTimer = null;
    let sceneStarted = false;
    let drag = null;
    let refMask = 3;
    let version = 0;
    let pause = 0;
    let reading = null;
    let voiceNote = null;
    let renderedLang = Lab.lang;
    let mic = { state: 'ready', note: copy.micReady };
    let takeUrl = '';

    poemLines.innerHTML = verse.map((line, index) => `
      <li><button type="button" data-verse="${index}">
        <span class="court-line-number" aria-hidden="true">${index + 1}</span>
        <span class="court-verse pline" lang="zh-CN" data-nopy>${verseHTML(line)}</span>
        <span class="court-line-gloss pline"></span>
      </button></li>`).join('');
    const lineButtons = all('[data-verse]');
    finalLines.forEach((el, index) => { el.innerHTML = verseHTML(verse[index + 6]); });
    lineButtons.forEach((button, index) => {
      button.addEventListener('click', () => moveTo(stages.findIndex(stage => stage.lines.includes(index))));
    });

    function renderScene() {
      const stage = stages[stageIndex];
      const first = stage.lines[0] + 1;
      const last = stage.lines.at(-1) + 1;
      const span = first === last ? String(first) : first + '–' + last;
      if (scene.dataset.stage !== String(stageIndex) || !stageVerse.hasChildNodes()) {
        stageVerse.replaceChildren(...stage.lines.map(index => {
          const line = document.createElement('span');
          line.className = 'pline';
          line.textContent = original(verse[index]);
          return line;
        }));
      }
      scene.dataset.stage = stageIndex;
      scene.toggleAttribute('data-playing', sceneTimer !== null);
      sceneText.setAttribute('aria-live', sceneTimer !== null || reading?.mode === 'poem' || drag ? 'off' : 'polite');
      show('court-stage-name', stage.name);
      $('court-scene-label').hidden = stageIndex < 3;
      show('court-stage-note', stage.note);
      show('court-lines', first === last ? B('Line ' + span, '第 ' + span + ' 句') : B('Lines ' + span, '第 ' + span + ' 句'));
      show('court-next', stage.next);
      show('court-play', sceneTimer !== null ? copy.pause : stageIndex === stages.length - 1 ? copy.replay : copy.play);
      slider.value = stageIndex;
      slider.setAttribute('aria-valuetext', L(stage.name) + ' · ' + (stageIndex + 1) + ' / ' + stages.length);
      position.value = (stageIndex + 1) + ' / ' + stages.length;
      lineButtons.forEach((btn, index) => {
        btn.classList.toggle('is-current', stage.lines.includes(index));
        if (index === stage.lines[0]) btn.setAttribute('aria-current', 'step');
        else btn.removeAttribute('aria-current');
      });
    }

    function stopScene() {
      clearTimeout(sceneTimer);
      sceneTimer = null;
    }

    function moveTo(index) {
      sceneStarted = true;
      stopScene();
      stopReading();
      stageIndex = index;
      renderScene();
    }

    function queueScene(delay = 3100) {
      sceneTimer = setTimeout(() => {
        stageIndex += 1;
        if (stageIndex < stages.length - 1) queueScene();
        else stopScene();
        renderScene();
      }, delay);
    }

    $('court-next').onclick = () => moveTo((stageIndex + 1) % stages.length);
    $('court-reset').onclick = () => moveTo(0);
    play.onclick = () => {
      sceneStarted = true;
      stopReading();
      if (sceneTimer !== null) stopScene();
      else {
        if (stageIndex === stages.length - 1) stageIndex = 0;
        queueScene(stageIndex === 0 ? 1450 : undefined);
      }
      renderScene();
    };
    slider.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { pointer: event.pointerId, start: stageIndex, cancelled: false };
      moveTo(stageIndex);
    });
    function cancelDrag() {
      if (!drag || drag.cancelled) return;
      drag.cancelled = true;
      moveTo(drag.start);
    }
    function finishDrag(event) {
      if (drag?.pointer !== event.pointerId) return;
      if (event.type === 'pointercancel') cancelDrag();
      drag = null;
      renderScene();
    }
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    slider.addEventListener('input', () => {
      if (drag?.cancelled) slider.value = stageIndex;
      else moveTo(Number(slider.value));
    });
    slider.addEventListener('keydown', event => {
      if (event.key === 'Escape') cancelDrag();
    });
    function pauseScene() {
      if (sceneTimer === null) return;
      stopScene();
      renderScene();
    }
    function autoPlayScene() {
      if (sceneStarted || reducedMotion.matches || document.hidden) return;
      sceneStarted = true;
      queueScene(1450);
      renderScene();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) autoPlayScene();
        else pauseScene();
      }, { threshold: .15 }).observe(scene);
    } else autoPlayScene();
    reducedMotion.addEventListener('change', event => { if (event.matches) pauseScene(); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelDrag();
        drag = null;
        pauseScene();
        if (reading) stopReading();
      }
    });

    function renderReferences() {
      refButtons.forEach((button, index) => {
        const active = Boolean(refMask & (1 << index));
        button.setAttribute('aria-pressed', String(active));
        $('court-link-' + index).classList.toggle('on', active);
      });
      poemLines.querySelector('[data-word="flower"]').classList.toggle('court-marked', refMask !== 0);
      poemLines.querySelector('[data-word="it"]').classList.toggle('court-marked', Boolean(refMask & 1));
      poemLines.querySelector('[data-word="this"]').classList.toggle('court-marked', Boolean(refMask & 2));
      show('court-reference-note', references[refMask]);
    }
    refButtons.forEach((button, index) => {
      button.onclick = () => { refMask ^= 1 << index; renderReferences(); };
    });

    function renderTranslation() {
      const selected = versions[version];
      versionButtons.forEach((btn, index) => btn.setAttribute('aria-pressed', String(index === version)));
      $('court-translation').innerHTML = selected.lines.map(line => '<span>' + line + '</span>').join(' ');
      $('court-translation').dataset.readPara = JSON.stringify(selected.lines.map(plain));
      $('court-translation').setAttribute('aria-label', L(copy.translation));
      show('court-translation-note', selected.note);
    }
    versionButtons.forEach((btn, index) => {
      btn.onclick = () => { version = index; renderTranslation(); };
    });

    function renderReading() {
      pauseButtons.forEach((btn, index) => btn.setAttribute('aria-pressed', String(index === pause)));
      pauseMark.toggleAttribute('data-long', pause === 1);
      pauseMark.style.setProperty('--court-pause', pauses[pause].ms + 'ms');
      pauseMark.classList.toggle('is-reading', reading?.mode === 'ending' && reading.waiting);
      show('court-pause-note', pauses[pause].note);
      show('court-read-poem', reading?.mode === 'poem' ? copy.stopReading : copy.readPoem);
      show('court-read-ending', reading?.mode === 'ending' ? copy.stopReading : copy.readEnding);
      lineButtons.forEach((btn, index) => btn.classList.toggle('is-reading', reading?.mode === 'poem' && reading.line === index));
      finalLines.forEach((el, index) => el.parentElement.classList.toggle('is-reading', reading?.mode === 'ending' && !reading.waiting && reading.line === index + 6));
      $('court-voice-note').hidden = !voiceNote;
      show('court-voice-note', voiceNote || B('', ''));
    }

    function stopReading(cancelSpeech = true) {
      if (!reading) return;
      clearTimeout(reading.timer);
      reading = null;
      if (cancelSpeech) Lab.stopSpeech();
      renderReading();
      renderScene();
    }

    function readLine(run) {
      if (reading !== run) return;
      run.waiting = false;
      if (run.mode === 'poem') {
        stageIndex = stages.findIndex(stage => stage.lines.includes(run.line));
        renderScene();
      }
      renderReading();
      const line = verse[run.line];
      const advance = () => {
        if (run.line === verse.length - 1) { stopReading(false); return; }
        run.waiting = true;
        renderReading();
        run.timer = setTimeout(() => {
          run.line += 1;
          readLine(run);
        }, run.mode === 'ending' ? pauses[pause].ms : 310);
      };
      const unavailable = () => {
        if (reading !== run || run.silent) return;
        if (Lab.speechPaused?.()) {
          run.timer = setTimeout(unavailable, 1000);
          return;
        }
        voiceNote = copy.audioUnavailable;
        if (run.mode === 'ending') {
          run.silent = true;
          Lab.stopSpeech();
          renderReading();
          run.timer = setTimeout(advance, 1600);
        } else stopReading();
      };
      if (run.silent) { run.timer = setTimeout(advance, 1600); return; }
      run.timer = setTimeout(unavailable, 12000);
      // Homophones give browser voices the correct readings of these two polyphonic characters.
      Lab.speak(line.spoken || original(line), {
        lang: 'zh',
        inner: true,
        onend(ok) {
          if (reading !== run || run.silent) return;
          clearTimeout(run.timer);
          if (!ok) { unavailable(); return; }
          advance();
        }
      });
    }

    function startReading(mode) {
      const sameMode = reading?.mode === mode;
      stopReading();
      if (sameMode) return;
      voiceNote = null;
      if (mic.state !== 'ready') return;
      sceneStarted = true;
      stopScene();
      renderScene();
      take.pause();
      reading = { mode, line: mode === 'poem' ? 0 : 6, timer: null, waiting: false };
      readLine(reading);
    }
    poemButton.onclick = () => startReading('poem');
    endingButton.onclick = () => startReading('ending');
    take.addEventListener('play', () => { stopReading(); Lab.stopSpeech(); });
    document.addEventListener('click', event => {
      if (event.target.closest('.lab-player [data-a="st"]')) stopReading();
    }, true);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') stopReading();
    }, true);
    pauseButtons.forEach((btn, index) => {
      btn.onclick = () => { stopReading(); pause = index; renderReading(); };
    });

    function renderMic() {
      const busy = mic.state !== 'ready';
      show('court-record', mic.state === 'recording' || mic.state === 'saving' ? copy.stopRecording :
        mic.state === 'pending' ? copy.cancelMic : copy.record);
      micButton.setAttribute('aria-disabled', String(mic.state === 'saving'));
      endingButton.disabled = poemButton.disabled = busy;
      deleteButton.hidden = busy || !takeUrl;
      takeControls.hidden = busy || !takeUrl;
      show('court-mic-note', mic.note);
      renderTake();
    }

    function renderTake() {
      show('court-take-play', take.paused ? copy.playTake : copy.pauseTake);
      const seconds = Math.floor(take.currentTime);
      takeTime.value = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      const duration = Number.isFinite(take.duration) ? take.duration : 0;
      takePosition.hidden = duration <= 0;
      takePosition.disabled = duration <= 0;
      takePosition.max = duration;
      takePosition.value = take.currentTime;
      takePosition.setAttribute('aria-valuetext', takeTime.value);
    }
    takePlay.onclick = async () => {
      if (!take.paused) { take.pause(); return; }
      try { await take.play(); }
      catch (error) {
        if (error.name === 'AbortError' || !takeUrl) return;
        mic.note = copy.takeError;
        renderMic();
      }
    };
    takePosition.oninput = () => { take.currentTime = Number(takePosition.value); };
    ['play', 'pause', 'ended', 'durationchange', 'timeupdate'].forEach(event => take.addEventListener(event, renderTake));

    function discardTake() {
      if (!takeUrl) return;
      take.pause();
      take.removeAttribute('src');
      take.load();
      URL.revokeObjectURL(takeUrl);
      takeUrl = '';
    }

    const releaseTracks = stream => stream?.getTracks().forEach(track => track.stop());
    function finishMic(session, blob) {
      clearTimeout(session.limit);
      releaseTracks(session.stream);
      if (mic !== session) return;
      if (blob?.size) {
        discardTake();
        takeUrl = URL.createObjectURL(blob);
        take.src = takeUrl;
      }
      mic = { state: 'ready', note: blob?.size ? copy.micDone : copy.micError };
      renderMic();
    }

    function stopMic(session) {
      if (mic !== session || session.state !== 'recording') return;
      clearTimeout(session.limit);
      session.state = 'saving';
      session.note = copy.micSaving;
      renderMic();
      try { session.recorder.stop(); }
      catch { finishMic(session); }
    }

    async function recordTake() {
      if (mic.state === 'recording') { stopMic(mic); return; }
      if (mic.state === 'pending') {
        mic = { state: 'ready', note: copy.micReady };
        renderMic();
        return;
      }
      if (mic.state !== 'ready') return;
      stopReading();
      Lab.stopSpeech();
      take.pause();
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        mic.note = copy.micError;
        renderMic();
        return;
      }
      const session = mic = { state: 'pending', note: copy.requestMic };
      renderMic();
      try {
        session.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (mic !== session) { releaseTracks(session.stream); return; }
        session.recorder = new MediaRecorder(session.stream);
        const chunks = [];
        session.recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
        session.recorder.onstop = () => finishMic(session, new Blob(chunks, { type: session.recorder.mimeType || chunks[0]?.type }));
        session.recorder.onerror = () => finishMic(session);
        session.recorder.start();
        session.state = 'recording';
        session.note = copy.micOn;
        session.limit = setTimeout(() => stopMic(session), 60000);
        renderMic();
      } catch {
        finishMic(session);
      }
    }
    micButton.onclick = recordTake;
    deleteButton.onclick = () => { discardTake(); mic.note = copy.micReady; renderMic(); micButton.focus(); };
    window.addEventListener('pagehide', () => {
      drag = null;
      stopScene();
      stopReading();
      releaseTracks(mic.stream);
      clearTimeout(mic.limit);
      mic = { state: 'ready', note: copy.micReady };
      discardTake();
      renderMic();
      renderScene();
    });

    const art = $('court-art');
    const artFallback = () => { art.hidden = true; $('court-art-fallback').hidden = false; };
    art.addEventListener('error', artFallback);
    if (art.complete && !art.naturalWidth) artFallback();

    const quizHost = $('court-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    const question = quizHost.querySelector('.qtext');
    const nextQuiz = quizHost.querySelector('.qnext');
    question.tabIndex = -1;
    feedback.id = 'court-quiz-feedback';
    feedback.classList.add('pline');
    explanation.id = 'court-quiz-explanation';
    nextQuiz.setAttribute('aria-describedby', feedback.id + ' ' + explanation.id);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) nextQuiz.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizReadAloud);

    Lab.onLang(() => {
      if (renderedLang !== Lab.lang) {
        renderedLang = Lab.lang;
        if (reading) {
          voiceNote = null;
          stopReading();
        }
      }
      lineButtons.forEach((button, index) => {
        const line = verse[index];
        button.lastElementChild.textContent = L(line);
        const number = Lab.lang === 'zh' ? '第 ' + (index + 1) + ' 句' : 'Line ' + (index + 1);
        button.setAttribute('aria-label', number + ' · ' + (Lab.lang === 'zh' ? original(line) + ' ' + line.zh : line.en));
      });
      show('court-ending-gloss-one', verse[6]);
      show('court-ending-gloss-two', verse[7]);
      art.alt = L(B('Pale pear blossoms on a brown branch', '褐色枝条上的浅色梨花'));
      renderScene();
      renderReferences();
      renderTranslation();
      renderReading();
      renderMic();
    });
    Lab.readAll(collectReadAloud);
  }

  function plain(html) {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  }

  function quizReadAloud() {
    const block = document.createElement('span');
    return ['en', 'zh'].flatMap(lang => quiz.flatMap(item => {
      const incorrect = Lab.UI.wrong[lang].replace(/^❌\s*/, '') + item.options[item.answer][lang];
      return [...[item.q, ...item.options, item.explain].map(text => text[lang]), incorrect].flatMap(text => {
        block.textContent = text;
        const units = Lab.readUnits?.(block);
        return units ? units.parts.map(part => [part, units.lang]) : [[text, lang]];
      });
    }));
  }

  function collectReadAloud() {
    const verseStyle = { style: 'verse', work: '庭中有奇树' };
    const paired = [
      ...Object.entries(copy).filter(([key]) => key !== 'translation').map(([, text]) => text),
      ...stages.flatMap(({ name, next, note }) => [name, next, note]),
      ...verse.map(({ en, zh }) => B(en, zh)),
      ...references,
      ...versions.map(({ note }) => note),
      ...pauses.map(({ note }) => note)
    ];
    const staticCopy = all('.courtyard [data-zh], .courtyard [data-zh-html], .courtyard [data-nav]').filter(el =>
      !el.classList.contains('court-sr')).flatMap(el => {
      const { en, zh, enHtml, zhHtml, nav, navZh } = el.dataset;
      const label = text => text.replace(/\s*↗$/, '');
      return [
        zh ? B(label(en ?? el.textContent), label(zh)) : null,
        zhHtml ? B(plain(enHtml ?? el.innerHTML), plain(zhHtml)) : null,
        nav ? B(nav, navZh) : null
      ].filter(Boolean);
    });
    return [
      ...[...paired, ...staticCopy].flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]),
      ...['en', 'zh'].flatMap(lang => [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(text =>
        [text[lang].replace(/[✅▶↺]/gu, '').trim(), lang])),
      ...verse.flatMap(line => [
        [original(line), 'zh', verseStyle],
        ...(line.spoken ? [[line.spoken, 'zh', verseStyle]] : [])
      ]),
      ['折其荣', 'zh', verseStyle],
      ...versions.flatMap(({ lines }) => lines.map(line => [plain(line), 'en']))
    ];
  }

  Lab.ready(buildLesson);
})();
