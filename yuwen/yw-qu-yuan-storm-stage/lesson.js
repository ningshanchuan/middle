(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const L = pair => Lab.L(pair);
  const set = (el, value) => { if (el.textContent !== value) el.textContent = value; };
  const fixed = {
    play: B('▶ Play', '▶ 播放'), pause: B('Ⅱ Pause', 'Ⅱ 暂停'),
    soundOn: B('Sound on', '音效已开'), soundOff: B('Sound off', '音效已关'),
    noAudio: B('Audio unavailable; follow the gold rings.', '音效不可用；可看金色圆环。'),
    stageTitle: B('Qu Yuan faces the storm in a dark temple.', '屈原在昏暗的神殿中面对风暴。'),
    stageDesc: B('The actor takes small steps and raises both hands together. A dotted line marks the chosen gaze.', '演员小步移动，双手一同举起。虚线标出本页选择的视线方向。'),
    wind: B('W · Addressing wind', 'W · 向风呼告'),
    rest: B('W → T · Chosen pause', 'W → T · 自选停顿'),
    thunder: B('T · Addressing thunder', 'T · 向雷呼告'),
    lightning: B('E · Addressing lightning', 'E · 向电呼告'),
    end: B('End of this montage', '本页片段结束'),
    windLine: B('Wind! Roar! Roar!', '风！你咆哮吧！咆哮吧！'),
    thunderLine: B('Thunder!', '雷！'), lightningLine: B('Lightning!', '电！'),
    waiting: B('A pause before the next address.', '下一声呼告前的停顿。'),
    finished: B('Replay to compare another delivery.', '回放，比较另一种处理。'),
    hideLimits: B('Hide movement limits', '隐藏动作限制'),
    showLimits: B('Show movement limits', '显示动作限制'),
    limits: B('D: restricted steps and both hands moving together. The gaze path is our rehearsal choice.', 'D：步幅受限，双手同时动作。视线轨迹是本页的排演选择。'),
    limitsHidden: B('The scene keeps the movement restrictions from D throughout.', '舞台始终保留 D 处规定的动作限制。'),
    before: B('The sound cue comes before the address to thunder. It can draw attention to the environment first.', '雷声音效早于呼雷台词。观众可能先注意到环境。'),
    same: B('The sound cue coincides with the start of the thunder address in this model.', '在本模型中，雷声音效与呼雷台词同时开始。'),
    after: B('The sound cue follows the start of the thunder address. It can sound like a response.', '雷声音效晚于呼雷台词的开头，可以处理成回应。'),
    late: B('The sound arrives after attention has shifted to lightning. It now accompanies a different address.', '雷声出现时，注意力已移向电。它此时伴随另一处呼告。'),
    atWind: B('W · Wind paragraph', 'W · 呼风段'),
    atPause: B('Chosen pause after W', 'W 后的自选停顿'),
    atThunder: B('T · Thunder paragraph', 'T · 呼雷段'),
    atLightning: B('E · Lightning paragraph', 'E · 呼电段'),
    atEnd: B('Montage complete', '片段结束'),
    scrub: B('Rehearsal position', '排演位置'),
    voice: B('Read-aloud settings', '朗读设置'),
    directionsBtn: B('Mark movement restrictions from D', '标出 D 处的动作限制')
  };
  const questions = [
    {q:B('Which detail belongs to the stage directions?', '哪一项属于舞台说明？'), options:[B('His steps are restricted.', '他的步幅受到限制。'), B('He calls to wind.', '他向风呼告。'), B('He asks thunder to carry him away.', '他希望雷带自己远去。')], answer:0, explain:B('D describes how the actor moves. W and T are spoken addresses.', 'D 说明演员怎样行动。W 和 T 属于人物说出的台词。')},
    {q:B('Why is this passage a monologue?', '为什么这段台词属于独白？'), options:[B('It contains only weather facts.', '它只介绍天气知识。'), B('One character speaks at length, revealing inner thoughts.', '一个角色较长地发言，显露内心。'), B('The stage is completely empty.', '舞台上没有人物。')], answer:1, explain:B('Qu Yuan addresses natural forces without another character answering in turn.', '屈原向自然力量倾诉，没有另一个角色轮流接话。')},
    {q:B('What does addressing wind as a listener help express?', '把风当作倾诉对象，有什么作用？'), options:[B('A measured wind speed.', '测得的风速。'), B('A conversation between two actors.', '两个演员的对话。'), B('His urgent wish for change.', '他急切盼望改变的心情。')], answer:2, explain:B('Direct address lets him place hopes in the storm. It is a rhetorical choice.', '呼告让人物把愿望寄托于风暴。这是一种修辞表达。')},
    {q:B('Which feature is visible in the brief quotation at W?', 'W 处的短引文体现了哪种特点？'), options:[B('A repeated appeal.', '重复的呼唤。'), B('An exchange of speakers.', '说话人轮换。'), B('A precise sound-cue time.', '精确的音效时刻。')], answer:0, explain:B('The appeal to roar is repeated. The text gives no timing in seconds.', '呼唤风咆哮的词句反复出现。文字没有给出以秒计的时长。')},
    {q:B('What changes between preset A and preset B?', '预设 A 与预设 B 改变了什么？'), options:[B('The author’s words.', '作者的原句。'), B('Only the chosen pause length.', '只有自选停顿的时长。'), B('The time of the sound cue.', '雷声音效的时机。')], answer:1, explain:B('A and B keep the words and the six-second sound cue. The longer pause delays the next address.', 'A、B 保留相同台词，音效均在第 6 秒。长停顿使下一声呼告延后。')},
    {q:B('Which note clearly separates evidence from a performance choice?', '哪条记录分清了文字依据和排演选择？'), options:[B('The author requires a two-second pause.', '作者要求停两秒。'), B('The louder delivery must be correct.', '读得更响就一定正确。'), B('D restricts steps; I choose to pause after W.', 'D 限制步幅；我选择在 W 后停顿。')], answer:2, explain:B('The restriction is in the directions. The pause is a proposed treatment supported by the repeated appeal.', '动作限制来自舞台说明。停顿是根据反复呼唤提出的处理。')},
    {q:B('Why does the lightning-as-sword image matter?', '把电比作剑，强调了什么？'), options:[B('The wish to cut through darkness.', '劈开黑暗的愿望。'), B('The exact shape of a historical weapon.', '一件古代兵器的精确形状。'), B('A rule for where a lamp must stand.', '舞台灯的固定位置。')], answer:0, explain:B('The cutting action connects the image to the character’s desire for light and resistance to darkness.', '劈开的动作把形象与人物追求光明、反抗黑暗的愿望联系起来。')},
    {q:B('What can the museum’s script cover establish?', '馆藏剧本的封面可以说明什么？'), options:[B('The exact volume of every line.', '每句台词的准确音量。'), B('That rehearsal notes were written on the script.', '剧本上写有排练记录。'), B('That each event happened exactly as staged in ancient Chu.', '每件事都在古代楚国按演出情节发生过。')], answer:1, explain:B('The notes document rehearsal work. They cannot recover every spoken detail or prove the play’s events.', '这些笔迹记录排练活动，无法还原全部声音细节，也不能证明剧中事件。')}
  ];
  const state = {time:0, pause:1.5, cue:6, running:false, visible:true, limits:false, audio:false, audioUnavailable:false, playedCue:false, frame:0};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0, lastReadout = -1, audioContext = null, noiseBuffer = null, activeAudio = null;
  let drag = null;
  let audioRequest = 0;
  const total = () => 10 + state.pause;
  const phase = () => state.time >= total() ? 'end' : state.time < 3 ? 'wind' : state.time < 3 + state.pause ? 'rest' : state.time < 6 + state.pause ? 'thunder' : 'lightning';
  const units = value => value.toFixed(1) + (Lab.lang === 'zh' ? ' 秒' : ' s');
  const row = pairs => pairs.map(p => [p[Lab.lang], Lab.lang]);

  function stopAudio() {
    try { activeAudio?.stop(); } catch (_) { /* Already ended. */ }
    activeAudio = null;
  }
  function thunderSound() {
    if (!state.audio || !audioContext || audioContext.state !== 'running') return;
    stopAudio();
    const source = audioContext.createBufferSource(), filter = audioContext.createBiquadFilter(), gain = audioContext.createGain();
    source.buffer = noiseBuffer;
    filter.type = 'lowpass'; filter.frequency.value = 190;
    const now = audioContext.currentTime;
    gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(0.16, now + 0.12); gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    source.connect(filter).connect(gain).connect(audioContext.destination);
    activeAudio = source; source.start(); source.stop(now + 1.3);
  }
  async function toggleAudio() {
    const request = ++audioRequest;
    if (state.audio) { state.audio = false; stopAudio(); render(); return; }
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Audio unavailable');
      if (!audioContext) {
        audioContext = new Audio();
        noiseBuffer = audioContext.createBuffer(1, Math.floor(audioContext.sampleRate * 1.4), audioContext.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      await audioContext.resume();
      if (request !== audioRequest) return;
      state.audio = true; state.audioUnavailable = false;
    } catch (_) { if (request !== audioRequest) return; state.audio = false; state.audioUnavailable = true; }
    render();
  }
  function draw() {
    const p = phase();
    const x = !reduced.matches && p !== 'rest' && p !== 'end' ? Math.sin(state.time * 1.4) * 6 : 0;
    $('actor').setAttribute('transform', `translate(${x.toFixed(2)} 0)`);
    $('gaze').setAttribute('d', p === 'thunder' ? `M${400+x} 193L400 85` : p === 'lightning' || p === 'end' ? `M${400+x} 193L620 142` : `M${400+x} 193L170 140`);
    $('arms').setAttribute('transform', p === 'lightning' ? 'translate(0 -14)' : p === 'thunder' ? 'translate(0 -7)' : 'translate(0 0)');
    $('bolt').style.opacity = p === 'lightning' || p === 'end' ? '.85' : '.18';
    const cueAge = state.time - state.cue;
    $('thunder-ring').style.opacity = cueAge >= 0 && cueAge < 1.3 ? String((1 - cueAge / 1.3) * .9) : '0';
    $('thunder-ring').setAttribute('transform', `translate(400 96) scale(${cueAge >= 0 && cueAge < 1.3 && !reduced.matches ? 1+cueAge*.5 : 1}) translate(-400 -96)`);
    $('playhead').style.left = (state.time / total() * 100) + '%';
    $('theatre').classList.toggle('limits', state.limits);
    $('theatre').classList.toggle('still', !state.running || !state.visible || document.hidden);
  }
  function render() {
    const p = phase(), end = total(), startThunder = 3 + state.pause;
    const close = Math.abs(state.cue - startThunder) < 0.00001;
    set($('play'), L(state.running ? fixed.pause : fixed.play));
    $('play').setAttribute('aria-pressed', String(state.running));
    set($('sound'), L(state.audio ? fixed.soundOn : fixed.soundOff));
    $('sound').setAttribute('aria-pressed', String(state.audio));
    set($('directions'), L(state.limits ? fixed.hideLimits : fixed.showLimits));
    $('directions').setAttribute('aria-pressed', String(state.limits));
    set($('directionNote'), L(state.audioUnavailable ? fixed.noAudio : state.limits ? fixed.limits : fixed.limitsHidden));
    set($('stageTitle'), L(fixed.stageTitle)); set($('stageDesc'), L(fixed.stageDesc));
    set($('pauseValue'), units(state.pause)); set($('cueValue'), units(state.cue));
    $('pause').value = String(state.pause); $('cue').value = String(state.cue);
    set($('timingResult'), Lab.lang === 'zh' ? `呼雷从 ${units(startThunder)}开始；片段共 ${units(end)}。` : `Thunder address starts at ${units(startThunder)}; montage lasts ${units(end)}.`);
    set($('timingReason'), L(close ? fixed.same : state.cue < startThunder ? fixed.before : state.cue >= 6 + state.pause ? fixed.late : fixed.after));
    $('scrub').max = String(end);
    $('scrub').setAttribute('aria-label', L(fixed.scrub));
    $('pause').setAttribute('aria-valuetext', units(state.pause)); $('cue').setAttribute('aria-valuetext', units(state.cue));
    $('stageTitle').parentNode.setAttribute('aria-label', L(fixed.stageTitle));
    ['bandWind','bandPause','bandThunder','bandLightning'].forEach((id,i) => { $(id).style.width = [3,state.pause,3,4][i] / end * 100 + '%'; });
    $('soundMark').style.left = (state.cue / end * 100) + '%';
    $('versionA').setAttribute('aria-pressed', String(state.pause === .5 && state.cue === 6));
    $('versionB').setAttribute('aria-pressed', String(state.pause === 2.5 && state.cue === 6));
    renderTime(true); draw();
  }
  function renderTime(force = false) {
    const tenth = Math.floor(state.time * 10), p = phase();
    if (!force && tenth === lastReadout) return;
    lastReadout = tenth;
    set($('clock'), `${state.time.toFixed(1)} / ${units(total())}`);
    set($('position'), units(state.time));
    $('scrub').value = String(state.time);
    $('scrub').setAttribute('aria-valuetext', units(state.time) + ' · ' + L(fixed[{wind:'atWind',rest:'atPause',thunder:'atThunder',lightning:'atLightning',end:'atEnd'}[p]]));
    set($('lineTag'), L(fixed[p]));
    const line = p === 'rest' ? fixed.waiting : p === 'end' ? fixed.finished : fixed[p + 'Line'];
    if (['wind','thunder','lightning'].includes(p)) {
      $('spokenLine').dataset.readStyle = 'prose'; $('spokenLine').dataset.work = '屈原';
    } else { delete $('spokenLine').dataset.readStyle; delete $('spokenLine').dataset.work; }
    if ($('spokenLine').dataset.phase !== p || $('spokenLine').dataset.lang !== Lab.lang) {
      $('spokenLine').dataset.phase = p; $('spokenLine').dataset.lang = Lab.lang;
      $('spokenLine').textContent = L(line);
      if (p === 'wind') {
        const a = document.createElement('span'), b = document.createElement('span');
        a.textContent = Lab.lang === 'zh' ? '风！你咆哮吧！' : 'Wind! Roar! ';
        b.textContent = Lab.lang === 'zh' ? '咆哮吧！' : 'Roar!';
        $('spokenLine').replaceChildren(a,b);
      }
    }
    if (p === 'wind') Array.from($('spokenLine').children).forEach((span,i) => { span.className = i === (state.time < 1.5 ? 0 : 1) ? 'spoken-active' : 'spoken-muted'; });
    ['W','T','E'].forEach((letter,i) => {
      const active = ['wind','thunder','lightning'][i] === p || (letter === 'W' && p === 'rest');
      $('anchor'+letter).classList.toggle('on', active);
      $('anchor'+letter).setAttribute('aria-current', String(active));
    });
    $('anchorD').classList.toggle('on', state.limits);
  }
  function frame(now) {
    state.frame = 0;
    if (!state.running || !state.visible || document.hidden) { last = 0; return; }
    if (last) state.time = Math.min(total(), state.time + Math.min((now-last)/1000,.1));
    last = now;
    if (!state.playedCue && state.time >= state.cue) { state.playedCue = true; thunderSound(); }
    renderTime(); draw();
    if (state.time >= total()) { state.running = false; stopAudio(); render(); last = 0; return; }
    state.frame = requestAnimationFrame(frame);
  }
  function schedule() { if (state.running && state.visible && !document.hidden && !state.frame) { last = 0; state.frame = requestAnimationFrame(frame); } }
  function halt() { state.running = false; cancelAnimationFrame(state.frame); state.frame = 0; last = 0; stopAudio(); }
  function start() { if (state.time >= total()) { state.time = 0; state.playedCue = false; } state.running = true; render(); schedule(); }
  function rewind(run = false) { halt(); state.time = 0; state.playedCue = false; render(); if (run) start(); }
  function preset(pause) { state.pause = pause; state.cue = 6; $('pause').value = String(pause); $('cue').value = '6'; rewind(false); }

  // Native ranges keep keyboard/touch behavior. A cancelled pointer edit rolls back once.
  function cancelDrag() {
    if (!drag || drag.cancelled) return;
    halt(); Object.assign(state, drag.snapshot); state.running = false;
    drag.cancelled = true;
    $('pause').value = String(state.pause); $('cue').value = String(state.cue);
    render();
  }
  function editRange(id, update) {
    const el = $(id);
    el.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {id, pointerId:event.pointerId, cancelled:false, snapshot:{time:state.time, pause:state.pause, cue:state.cue, playedCue:state.playedCue}};
      halt(); render();
    });
    el.addEventListener('input', () => {
      if (drag?.id === id && drag.cancelled) { render(); return; }
      halt(); update(Number(el.value)); state.playedCue = state.time > state.cue; render();
    });
    el.addEventListener('pointercancel', () => { cancelDrag(); drag = null; });
    el.addEventListener('lostpointercapture', () => { if (drag?.id === id) { cancelDrag(); drag = null; } });
  }

  Lab.ready(() => {
    const statics = Array.from(document.querySelectorAll('main [data-zh]')).filter(el => !el.closest('[data-read-live]')).map(el => B(el.dataset.en || el.textContent, el.dataset.zh));
    for (const el of document.querySelectorAll('main [data-zh-html]')) {
      const copy = document.createElement('div'); copy.innerHTML = el.dataset.zhHtml;
      const english = document.createElement('div'); english.innerHTML = el.dataset.enHtml || el.innerHTML;
      statics.push(B(english.textContent, copy.textContent));
    }
    const quizPairs = questions.flatMap(q => [q.q,...q.options,q.explain]);
    const authored = [...statics,...Object.values(fixed)];
    authored.push(B($('myNote').dataset.enPh || $('myNote').placeholder, $('myNote').dataset.zhPlaceholder));
    authored.push(Lab.UI.right, Lab.UI.nextQ, Lab.UI.again);
    questions.forEach(q => authored.push(B(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)));
    Lab.readAll(() => row(authored));
    if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(['en','zh'].flatMap(lang => [...authored,...quizPairs].map(p => [p[lang],lang])));
    Lab.quiz($('quiz'), questions, {count:8});
    // Shared quiz counters are live data, never recording-pool entries.
    const markQuiz = () => {
      $('quiz').querySelectorAll('[data-noread]').forEach(el => el.setAttribute('data-read-live', ''));
      $('quiz').querySelector('.feedback').setAttribute('role', 'status');
    };
    new MutationObserver(markQuiz).observe($('quiz'), {childList:true, subtree:true}); markQuiz();
    $('play').addEventListener('click', () => { if (state.running) { halt(); render(); } else start(); });
    $('replay').addEventListener('click', () => rewind(true));
    $('reset').addEventListener('click', () => {
      audioRequest++;
      halt(); state.pause = 1.5; state.cue = 6; state.limits = false; state.audio = false; state.audioUnavailable = false;
      $('pause').value = '1.5'; $('cue').value = '6'; rewind(false);
    });
    $('sound').addEventListener('click', toggleAudio);
    editRange('pause', value => { state.pause = value; state.time = 3 + value; });
    editRange('cue', value => { state.cue = value; state.time = value; });
    editRange('scrub', value => { state.time = value; });
    document.addEventListener('pointerup', event => { if (drag?.pointerId === event.pointerId) drag = null; }, true);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') cancelDrag(); });
    window.addEventListener('blur', () => { cancelDrag(); drag = null; });
    $('versionA').addEventListener('click', () => preset(.5));
    $('versionB').addEventListener('click', () => preset(2.5));
    $('directions').addEventListener('click', () => { state.limits = !state.limits; render(); });
    $('seeD').addEventListener('click', () => { state.limits = true; render(); $('stage').scrollIntoView({behavior:reduced.matches?'auto':'smooth'}); });
    document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => {
      halt(); state.time = {wind:0,thunder:3+state.pause,lightning:6+state.pause}[button.dataset.jump]; state.playedCue = state.time > state.cue; render();
      $('stage').scrollIntoView({behavior:reduced.matches?'auto':'smooth'});
    }));
    const observe = new IntersectionObserver(entries => {
      state.visible = entries[0].isIntersecting;
      if (state.visible) schedule(); else { last = 0; stopAudio(); }
      draw();
    }, {threshold:.05});
    observe.observe($('theatre'));
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelDrag(); last = 0; stopAudio(); } else schedule(); draw(); });
    reduced.addEventListener('change', () => { if (reduced.matches) { halt(); render(); } });
    Lab.onLang(() => {
      render();
      const voice = document.querySelector('.lab-voice');
      if (voice) { voice.setAttribute('aria-label', L(fixed.voice)); voice.title = L(fixed.voice); }
    });
    render();
    if (!reduced.matches) start();
  });
})();
