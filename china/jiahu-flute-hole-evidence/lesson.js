(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const fixed = {
    closed:B('All holes are covered. The air column reaches the tube’s far end.', '全部盖住时，空气柱延伸到管子末端。'),
    open:B('The first open hole shortens the effective air column. A shorter column has a higher model frequency.', '最先遇到的开孔缩短了有效空气柱。空气柱越短，模型频率越高。'),
    downstream:B('The nearest open hole sets this model’s length. Toggling holes farther along leaves its frequency unchanged.', '这个模型由最近的开孔决定长度。开闭更远的孔，频率保持不变。'),
    soundOn:B('Sound off', '关闭声音'), soundOff:B('Sound on', '开启声音'),
    audioNote:B('This flute-like sound is computer-made, not a recording of the real flute. With sound off, follow the wave and frequency.', '这是电脑合成的笛声，不是真骨笛的录音。关闭声音也能看波形和频率。'),
    soundUnavailable:B('Audio is unavailable. The line and frequency still show every change.', '声音暂时无法播放。线段和频率仍会显示每次变化。'),
    photoUnavailable:B('The photo is unavailable. Continue with the teaching model, or open the Commons file page.', '照片暂时无法显示。可用上方教学模型继续学习，并打开 Commons 文件页核对原图。'),
    pause:B('Pause model', '暂停模型'), resume:B('Resume model', '继续模型'),
    repairPause:B('Pause joining', '暂停缀合'), repairResume:B('Continue joining', '继续缀合'),
    textbook:B('Chinese History, Grade 7, Volume 1 (2024), Unit 1: prehistoric society and Chinese civilization’s origins.', '2024 年版统编《中国历史》七年级上册，第一单元“史前时期：原始社会与中华文明的起源”。'),
    compare:B('Compare: all covered', '对比：全部盖住'), restore:B('Return to my holes', '返回我的开孔状态'),
    start:B('Blowing end', '吹奏端'), end:B('Open end', '开口端'),
    large:B('A larger opening has a dark center and a visible rim. The photo shows shape, not its measured pitch.', '较大开孔有深色中心和可见孔缘。照片能显示外形，不能给出测得的音高。'),
    small:B('Small openings cluster beside larger ones. Their location is visible; a repair claim needs the matching object record.', '较大开孔旁有小孔群。能看到其位置；判定修补用途还需核对器物记录。'),
    hollow:B('The left end reveals a hollow bore. The bore gives air room to vibrate. Its actual diameter needs measurement.', '左端可见中空管腔。空气可以在其中振动。真实管径需要测量。'),
    scan:B('The lens follows the tube. Reflections and the viewing angle can hide part of a hole.', '放大镜沿着骨管移动。反光和观察角度可能遮住孔的一部分。'),
    loose:B('The pieces are separated. The illustrated thread hangs loosely between paired holes.', '两段骨管分开。示意线松垂在成对的小孔之间。'),
    joining:B('As the thread tightens, the illustrated pieces move closer. Each bridge links a hole on either side.', '示意线收紧时，两段骨管逐渐靠近。每段连线连接断口两侧的小孔。'),
    joined:B('The illustrated pieces meet. The thread bridges the break.', '示意图中的两段骨管接合，细线跨过断口。'),
    playReady:B('Play the rising notes, or try the example below.', '先从低到高吹一遍，或试吹下面的示例。'),
    playStopped:B('Stopped. Play again whenever you like.', '已停止。想吹时可以再来。'),
    playDone:B('Finished. Try changing a note in your tune.', '吹完了。试着改一改曲子里的音。'),
    earReady:B('Play a note to start. The wave is your clue when sound is off.', '先出一个音。关闭声音时，可以看波形来猜。'),
    earListen:B('Which hole matches this note? You can listen again or look at the wave.', '这个音对应哪个孔？可以再听一次，也可以看波形。'),
    tuneEmpty:B('Your boxes are empty. Choose some notes first.', '方格还是空的。先选几个音。')
  };
  const positions = [25,28,31,34,37,40,43];
  const photoHoles = [[672,695],[780,680],[888,666],[1007,650],[1098,630],[1203,609],[1298,591]];
  let holes = [false,false,false,false,false,false,true]; // true means open
  let compared = false, storedHoles = null, paused = false, sound = false, audioFailed = false;
  let context = null, fluteWave = null, breathBuffer = null;
  const voices = new Set();
  let explicitlyMuted = false;
  let playTimer = 0, playRun = 0, playing = false, activeSlot = -1;
  const exampleTune = [0,1,3,5,7,5,3,0]; // Original up-and-down exercise made for this page.
  let tune = exampleTune.slice(), selectedSlot = 0;
  let playMessage = fixed.playReady, earNote = null, earGuess = null;
  let phase = 0, lastTime = 0, frame = 0, visible = true;
  let repairFrame = 0, repairLast = 0, repairProgress = 0;
  let repairPlaying = false, repairVisible = false, repairSeen = false;
  let audioRequest = 0, audioPending = false;
  let tubeMessage = fixed.open;
  let lensKind = 'small';
  const marks = Array(7).fill(false);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const L = words => Lab.L(words);
  const setFixed = (id, words) => {
    const el = $(id);
    if(el.dataset.en===words.en && el.dataset.zh===words.zh && el.dataset.jhLang===Lab.lang) return;
    el.dataset.zh = words.zh;
    el.dataset.en = words.en;
    el.dataset.jhLang = Lab.lang;
    el.textContent = L(words);
  };
  function tubeState() {
    const first = holes.findIndex(Boolean);
    const cm = first < 0 ? 50 : positions[first];
    return {first, cm, hz:343 / (2 * cm / 100)};
  }
  function renderTube(reason) {
    const s = tubeState();
    $('lengthValue').textContent = s.cm + L(B(' cm', ' 厘米'));
    $('frequencyValue').textContent = Math.round(s.hz) + ' Hz';
    $('firstValue').textContent = s.first < 0 ? L(B('Tube end', '管子末端')) : L(B('Hole ', '第 ')) + (s.first + 1) + (Lab.lang === 'zh' ? ' 孔' : '');
    $('holeControls').setAttribute('aria-label', L(B('Model holes; pressed means covered', '模型音孔；按下表示盖住')));
    $('holeControls').innerHTML = holes.map((open,i) => `<button class="jh-hole-button" type="button" data-hole="${i}" aria-pressed="${!open}" aria-label="${Lab.lang === 'zh' ? '第 '+(i+1)+' 孔，距吹奏端 '+positions[i]+' 厘米；'+(open?'已打开，点击盖住':'已盖住，点击打开') : 'Hole '+(i+1)+', '+positions[i]+' cm from blowing end; '+(open?'open, press to cover':'covered, press to open')}">${i+1}</button>`).join('');
    $('tubeHoles').innerHTML = holes.map((open,i) => {
      const x = 85 + positions[i] / 50 * 805;
      const y = 124 - i * .45;
      return `<ellipse class="${i===s.first?'jh-active-hole':''}" cx="${x}" cy="${y}" rx="13" ry="10" fill="${open?'#1b3028':'#eeddb6'}" stroke="${open?'#87e4c9':'#9f8053'}" stroke-width="${i===s.first?5:open?3:2}"/><text class="jh-hole-number" x="${x}" y="176" text-anchor="middle" fill="#d7dfc9" font-family="system-ui,sans-serif" font-size="17">${i+1}</text>`;
    }).join('');
    const endX = 85 + s.cm / 50 * 805;
    $('airLength').setAttribute('d', `M85 208H${endX}`);
    $('exitArrow').setAttribute('d', s.first < 0 ? `M${endX} 128h22m-8 -7l8 7l-8 7` : `M${endX} 109V69m-7 8l7 -8l7 8`);
    if(reason) tubeMessage=reason;
    setFixed('tubeReason', tubeMessage);
    setFixed('tubeStartLabel', fixed.start); setFixed('tubeEndLabel', fixed.end);
    setFixed('soundToggle', sound ? fixed.soundOn : fixed.soundOff);
    $('soundToggle').setAttribute('aria-pressed', String(sound));
    setFixed('pauseWave', paused ? fixed.resume : fixed.pause);
    $('pauseWave').setAttribute('aria-pressed', String(paused));
    setFixed('compareTube', compared ? fixed.restore : fixed.compare);
    setFixed('audioNote',audioFailed?fixed.soundUnavailable:fixed.audioNote);
    drawWave();
  }
  function drawWave() {
    const s = tubeState(), endX = 85 + s.cm / 50 * 805;
    // Schematic pressure standing wave: zero pressure variation at ideal open ends.
    let d = '';
    for(let i=0;i<=90;i++) {
      const u=i/90, x=85+(endX-85)*u;
      const y=208-24*Math.sin(Math.PI*u)*Math.cos(phase);
      d += (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
    }
    $('tubeWave').setAttribute('d',d);
  }
  function animate(now) {
    frame = 0;
    if(!visible || paused || reduced.matches || document.hidden) return;
    if(lastTime) phase += Math.min((now-lastTime)/1000,.05) * 3 * tubeState().hz/343;
    lastTime=now; drawWave(); frame=requestAnimationFrame(animate);
  }
  function scheduleWave() {
    if(frame) cancelAnimationFrame(frame);
    frame=0; lastTime=0;
    if(visible && !paused && !reduced.matches && !document.hidden) frame=requestAnimationFrame(animate);
  }
  function mute() {
    audioRequest++;
    sound=false;
    silence();
  }
  function silence() {
    if(!context) return;
    for(const voice of voices) {
      voice.envelope.gain.cancelScheduledValues(context.currentTime);
      voice.envelope.gain.setTargetAtTime(0,context.currentTime,.012);
      for(const source of voice.sources) { try {source.stop(context.currentTime+.06);} catch(_) {} }
    }
  }
  async function enableSound() {
    if(sound || explicitlyMuted || audioPending) return;
    const request=++audioRequest;
    audioPending=true;
    try {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if(!Audio) throw new Error('Audio unsupported');
        if(!context) {
          context=new Audio();
          fluteWave=context.createPeriodicWave(new Float32Array(5),new Float32Array([0,1,.17,.065,.025]));
          breathBuffer=context.createBuffer(1,Math.ceil(context.sampleRate),context.sampleRate);
          const noise=breathBuffer.getChannelData(0);
          for(let i=0;i<noise.length;i++) noise[i]=Math.random()*2-1;
        }
        await context.resume();
        if(request!==audioRequest || !visible || document.hidden) return;
        if(context.state !== 'running') throw new Error('Audio suspended');
        if(paused){paused=false;scheduleWave();}
        audioFailed=false;
        sound=true;
    } catch(_) {mute();audioFailed=true;}
    finally {audioPending=false;}
    renderTube();
  }
  function playTone(hz, duration=.46) {
    if(!sound || !context || document.hidden) return;
    silence();
    const now=context.currentTime, oscillator=context.createOscillator();
    oscillator.setPeriodicWave(fluteWave);oscillator.frequency.value=hz;
    const envelope=context.createGain();envelope.gain.setValueAtTime(0,now);
    envelope.gain.linearRampToValueAtTime(.07,now+.055);
    envelope.gain.linearRampToValueAtTime(.055,now+duration-.10);
    envelope.gain.linearRampToValueAtTime(0,now+duration);
    const noise=context.createBufferSource();noise.buffer=breathBuffer;noise.loop=true;
    const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz*2.6;filter.Q.value=.7;
    const breath=context.createGain();breath.gain.value=.045;
    oscillator.connect(envelope);noise.connect(filter);filter.connect(breath);breath.connect(envelope);envelope.connect(context.destination);
    const voice={envelope,sources:[oscillator,noise]};voices.add(voice);
    oscillator.onended=()=>{voices.delete(voice);oscillator.disconnect();noise.disconnect();filter.disconnect();breath.disconnect();envelope.disconnect();};
    oscillator.start(now);noise.start(now);oscillator.stop(now+duration+.02);noise.stop(now+duration+.02);
  }
  async function toggleSound() {
    if(sound || audioPending){explicitlyMuted=true;mute();}
    else {explicitlyMuted=false;await enableSound();playTone(tubeState().hz);}
    renderTube();
  }
  const noteHole = note => note===0 ? -1 : 7-note;
  const noteWords = note => note===0 ? B('All covered','全盖住') : B('Hole '+(8-note),'第 '+(8-note)+' 孔');
  function chooseNote(note, cumulative=true) {
    const first=noteHole(note);
    holes=positions.map((_,i)=>first>=0 && (cumulative ? i>=first : i===first));
    compared=false;storedHoles=null;phase=0;
    renderTube(first<0?fixed.closed:fixed.open);
  }
  function renderMusic() {
    setFixed('playStatus',playMessage);
    $('stopNotes').disabled=!playing;
    $('playScale').setAttribute('aria-pressed',String(playing && activeSlot<0));
    $('playTune').setAttribute('aria-pressed',String(playing && activeSlot>=0));
    $('notePalette').setAttribute('aria-label',L(B('Choose a note for the selected box','为选中的方格选音')));
    $('tuneSlots').setAttribute('aria-label',L(B('My eight notes','我的八个音')));
    document.querySelectorAll('[data-note]').forEach(b=>setFixed(b.id,noteWords(+b.dataset.note)));
    document.querySelectorAll('[data-slot]').forEach((b,i)=>{
      const words=tune[i]===null?B('Empty','空'):noteWords(tune[i]);
      setFixed(b.id,words);b.setAttribute('aria-pressed',String(i===selectedSlot));
      b.setAttribute('aria-label',L(B('Box '+(i+1)+': '+words.en+'; select to change','第 '+(i+1)+' 格：'+words.zh+'；点此修改')));
      b.classList.toggle('jh-playing',i===activeSlot);
    });
    $('clearTune').disabled=tune.every(n=>n===null);
  }
  function stopNotes(message=fixed.playStopped) {
    ++playRun;clearTimeout(playTimer);playTimer=0;playing=false;activeSlot=-1;
    silence();playMessage=message;renderMusic();
  }
  async function playSequence(notes, isTune=false) {
    stopNotes(fixed.playReady);
    if(notes.every(n=>n===null)){playMessage=fixed.tuneEmpty;renderMusic();return;}
    const run=playRun;
    // This is reached only from an explicit Play click. Muting remains the student's choice.
    await enableSound();
    if(run!==playRun || document.hidden || !visible) return;
    paused=false;scheduleWave();playing=true;
    let index=0;
    function step() {
      if(run!==playRun) return;
      if(index>=notes.length){stopNotes(fixed.playDone);return;}
      const note=notes[index];activeSlot=isTune?index:-1;
      if(note!==null){chooseNote(note);playTone(tubeState().hz);}
      else silence();
      const words=note===null?B('Rest','停半拍'):noteWords(note);
      playMessage=B('Note '+(index+1)+' / '+notes.length+': '+words.en,'第 '+(index+1)+' / '+notes.length+' 个音：'+words.zh);
      renderMusic();index++;playTimer=setTimeout(step,520);
    }
    step();
  }
  function renderEar() {
    $('replayEar').disabled=earNote===null;
    $('earChoices').setAttribute('aria-label',L(B('Choose the open hole','选择开着的孔')));
    document.querySelectorAll('[data-ear]').forEach(b=>{
      setFixed(b.id,noteWords(+b.dataset.ear));b.disabled=earNote===null;
      b.setAttribute('aria-pressed',String(earGuess===+b.dataset.ear));
    });
    const cm=earNote===null?50:positions[noteHole(earNote)];
    let wave='';
    for(let x=8;x<=292;x+=2) wave+=(x===8?'M':'L')+x+' '+(32-22*Math.sin((x-8)/(cm*3.5)*Math.PI*2)).toFixed(2);
    $('earWavePath').setAttribute('d',earNote===null?'':wave);
    const clue=earNote===1?B('Long wave: lower note','长波：低音'):earNote===4?B('Medium wave: middle note','中等长的波：中音'):B('Short wave: higher note','短波：高音');
    $('earWave').setAttribute('aria-label',earNote===null?L(fixed.earReady):L(clue));
    $('earFlute').toggleAttribute('hidden',earGuess===null);
    if(earGuess===null) setFixed('earAnswer',earNote===null?fixed.earReady:fixed.earListen);
    else {
      const correct=earGuess===earNote, number=8-earNote;
      setFixed('earAnswer',B((correct?'You found it! ':'Listen again if you like. ')+'It was hole '+number+': a longer air column makes a lower note.',(correct?'听出来了！':'想听的话可以再听一次。')+'刚才开的是第 '+number+' 孔：空气柱越长，音越低。'));
      $('earFlute').setAttribute('aria-label',L(B('Answer: hole '+number+' open; air column '+cm+' cm','答案：第 '+number+' 孔打开；空气柱长 '+cm+' 厘米')));
      $('earHoles').innerHTML=positions.map((p,i)=>`<circle cx="${18+p/50*304}" cy="45" r="7" fill="${i===number-1?'#173c30':'#f5dfb7'}" stroke="${i===number-1?'#81d9c4':'#87613c'}" stroke-width="2"/><text x="${18+p/50*304}" y="20" text-anchor="middle" fill="#ecf4e9" font-size="12">${i+1}</text>`).join('');
      $('earAir').setAttribute('d',`M18 83H${18+cm/50*304}`);
    }
  }
  async function playEar(fresh) {
    stopNotes();
    if(fresh){earNote=[1,4,7][Math.floor(Math.random()*3)];earGuess=null;}
    renderEar();const run=playRun;
    await enableSound();
    if(run===playRun) playTone(343/(2*positions[noteHole(earNote)]/100),.65);
  }
  function updateLens() {
    const x=+$('lensPosition').value;
    // Follow the photographed tube’s sloping centerline; these are image pixels, not artifact measurements.
    const y=775-(x-240)*.15;
    const left=x-145, top=y-108.75;
    $('lensSvg').setAttribute('viewBox',`${left} ${top} 290 217.5`);
    $('lensBox').setAttribute('x',left); $('lensBox').setAttribute('y',top);
    const words = lensKind === 'small' ? fixed.small : lensKind === 'large' ? fixed.large : lensKind === 'hollow' ? fixed.hollow : fixed.scan;
    setFixed('lensCaption',words);
    document.querySelectorAll('[data-focus]').forEach(b=>b.setAttribute('aria-pressed',String((+b.dataset.focus===x))));
    const percent=Math.round((x-240)/1275*100)+'%';
    $('lensValue').textContent=percent;
    $('lensPosition').setAttribute('aria-valuetext',L(B('Position along the photographed bone','照片中沿骨管的位置'))+' '+percent);
  }
  function renderMarks() {
    $('markControls').setAttribute('aria-label',L(B('Mark larger openings in photo P','标记照片 P 中的较大开孔')));
    $('markControls').innerHTML=marks.map((on,i)=>`<button class="jh-button" type="button" data-mark="${i}" aria-pressed="${on}" aria-label="${L(B('Mark opening ','标记开孔 '))+(i+1)}">${i+1}${on?' ✓':''}</button>`).join('');
    $('photoMarks').innerHTML=photoHoles.map(([x,y],i)=>marks[i]?`<circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y-32}" font-size="28" font-family="system-ui,sans-serif" text-anchor="middle" fill="#b7ffee" stroke="#193f31" stroke-width="1">${i+1}</text>`:'').join('');
    const n=marks.filter(Boolean).length;
    $('markCount').textContent=Lab.lang==='zh'?`已标记 ${n} / 7 个较大开孔`:`${n} / 7 larger openings marked`;
  }
  function renderRepair() {
    const t=+$('threadTension').value/100, gap=42*(1-t);
    $('repairLeft').setAttribute('transform',`translate(${-gap},0)`);
    $('repairRight').setAttribute('transform',`translate(${gap},0)`);
    $('repairThreads').innerHTML=Array.from({length:7},(_,i)=>{
      const y=125+i*11, x1=382-gap, x2=446+gap, sag=8+38*(1-t);
      return `<path d="M${x1} ${y}Q${(x1+x2)/2} ${y+sag} ${x2} ${y+1}"/>`;
    }).join('');
    $('tensionValue').textContent=Math.round(t*100)+'%';
    $('threadTension').setAttribute('aria-valuetext',Math.round(t*100)+L(B(' percent, illustration only','%，仅为示意')));
    setFixed('repairState',t<.15?fixed.loose:t>=.99?fixed.joined:fixed.joining);
    syncRepairButton();
  }
  function haltRepair() {
    if(repairFrame) cancelAnimationFrame(repairFrame);
    repairFrame=0;repairLast=0;
  }
  function syncRepairButton() {
    setFixed('repairPause',repairPlaying?fixed.repairPause:fixed.repairResume);
    $('repairPause').setAttribute('aria-pressed',String(!repairPlaying));
    $('repairPause').disabled=!repairPlaying && +$('threadTension').value>=100;
  }
  function stopRepair() {haltRepair();repairPlaying=false;syncRepairButton();}
  function scheduleRepair() {
    haltRepair();
    if(!repairPlaying || !repairVisible || document.hidden || reduced.matches) return;
    function step(now) {
      if(repairLast) repairProgress=Math.min(1,repairProgress+(now-repairLast)/2200);
      repairLast=now;
      $('threadTension').value=Math.round(repairProgress*100);renderRepair();
      if(repairProgress<1) repairFrame=requestAnimationFrame(step);else stopRepair();
    }
    repairFrame=requestAnimationFrame(step);
  }
  function replayRepair() {
    stopRepair();repairSeen=true;repairProgress=0;
    $('threadTension').value=0;renderRepair();
    if(reduced.matches) {$('threadTension').value=100;renderRepair();syncRepairButton();return;}
    repairPlaying=true;syncRepairButton();scheduleRepair();
  }
  const question=(q,correct,b,c,explain)=>({q,options:[correct,b,c],answer:0,explain});
  const quiz=[
    question(B('Where is Jiahu?','贾湖遗址在哪里？'),B('Wuyang, Henan, in the upper Huai River basin','河南舞阳，淮河上游流域'),B('At the mouth of the Pearl River','珠江入海口'),B('On the Tibetan Plateau','青藏高原上'),B('The museum locates Jiahu in Wuyang, Henan, in the upper Huai River basin.','馆方记载，贾湖位于河南舞阳，地处淮河上游流域。')),
    question(B('Which feature is directly visible in photo P?','照片 P 直接显示了什么？'),B('A row of larger openings','一排较大开孔'),B('The tune played in antiquity','古人演奏的曲调'),B('The maker’s name','制作者姓名'),B('The camera records the openings’ appearance. Names and note sequences require other evidence.','照片记录开孔的外观。姓名与音符顺序需要其他证据。')),
    question(B('What must be checked before assigning a museum measurement to photo P?','把馆方尺寸用于照片 P 之前，应先核对什么？'),B('Whether the photograph and record show the same object','照片和记录是否对应同一件器物'),B('Whether their background colors match','背景颜色是否相同'),B('Whether both websites mention music','两个网站是否都提到音乐'),B('Different Jiahu flutes have different features. A matching object number connects a measurement to a photograph.','不同骨笛的特征各异。藏品编号相符，才能把尺寸与照片可靠对应。')),
    question(B('Which object has fourteen repair holes in the museum description?','馆方记载哪支骨笛有十四个修补孔？'),B('M282:21','M282:21'),B('Every Jiahu flute','每一支贾湖骨笛'),B('Every object visible in photo P','照片 P 中的每件器物'),B('The museum ties the fourteen holes and joining repair specifically to M282:21.','馆方把十四个小孔与缀合修补的说明对应到 M282:21。')),
    question(B('How should the extra small hole on M282:20 be described?','怎样描述 M282:20 上的额外小孔较妥当？'),B('Its origin has competing explanations','其成因有不同解释'),B('It certainly served the same repair as M282:21','一定与 M282:21 的修补作用相同'),B('Its shape reveals the original tune','外形能显示原来的曲调'),B('The museum mentions natural and tuning explanations. The 1999 study supports tuning; shape alone cannot settle intention.','馆方提到天然孔和调音孔的解释。1999 年研究支持调音；仅凭外形还不能确定意图。')),
    question(B('In this ideal model, what happens when effective length falls from 50 cm to 25 cm?','本页理想模型中，有效长度从 50 厘米缩为 25 厘米，会怎样？'),B('Frequency rises from 343 Hz to 686 Hz','频率由 343 Hz 升为 686 Hz'),B('Frequency falls from 343 Hz to 172 Hz','频率由 343 Hz 降为 172 Hz'),B('Frequency always stays at 343 Hz','频率始终保持 343 Hz'),B('Half the effective length doubles the fundamental frequency. See “How the model works” for the calculation.','有效长度减半，基频加倍。计算过程见“模型怎样计算”。')),
    question(B('What sound does this page generate?','本页生成的声音是什么？'),B('A flute-like sound from a teaching model','教学模型合成的笛声'),B('A recording of photo P’s flute','照片 P 中骨笛的录音'),B('A recovered prehistoric song','复原的史前歌曲'),B('The computer uses the model frequency, a few harmonics, and a little breath noise to make the sound.','电脑根据模型频率，加上几个泛音和少量气息声来合成笛声。')),
    question(B('What remains unknown even if an original flute produces several measured tones?','即使原件能发出多个测得的音，仍不能据此知道什么？'),B('The ancient note order and rhythm','古代曲调的音符顺序与节奏'),B('Whether it can produce more than one tone during that test','该次测音中它能否发出多个音'),B('The frequencies recorded during that test','该次测音记录的频率'),B('Acoustic tests show possible tones under test conditions. An ancient melody also needs note order and rhythm.','测音显示特定条件下能发出的音。古代曲调还需要音符顺序与节奏的证据。'))
  ];
  Lab.ready(()=>{
    // The catalog still carries its planning label. Keep this public footer bilingual.
    const footerCitation=document.querySelector('.lab-footer>p');
    if(footerCitation) footerCitation.id='jiahuFooterCitation';
    $('notePalette').innerHTML=Array.from({length:8},(_,i)=>`<button type="button" class="jh-button" id="notePick${i}" data-note="${i}"></button>`).join('');
    $('tuneSlots').innerHTML=tune.map((_,i)=>`<button type="button" class="jh-button jh-tune-slot" id="tuneSlot${i}" data-slot="${i}"></button>`).join('');
    $('earChoices').innerHTML=[1,4,7].map(n=>`<button type="button" class="jh-button" id="earChoice${n}" data-ear="${n}"></button>`).join('');
    $('playScale').addEventListener('click',()=>playSequence([0,1,2,3,4,5,6,7]));
    $('playTune').addEventListener('click',()=>playSequence(tune.slice(),true));
    $('stopNotes').addEventListener('click',()=>stopNotes());
    $('tuneSlots').addEventListener('click',e=>{
      const b=e.target.closest('[data-slot]');if(!b)return;
      stopNotes();selectedSlot=+b.dataset.slot;renderMusic();
    });
    $('notePalette').addEventListener('click',async e=>{
      const b=e.target.closest('[data-note]');if(!b)return;
      stopNotes();const run=playRun, note=+b.dataset.note;
      tune[selectedSlot]=note;selectedSlot=(selectedSlot+1)%tune.length;
      chooseNote(note);renderMusic();await enableSound();
      if(run===playRun)playTone(tubeState().hz);
    });
    $('clearTune').addEventListener('click',()=>{stopNotes();tune.fill(null);selectedSlot=0;renderMusic();});
    $('loadExample').addEventListener('click',()=>{stopNotes();tune=exampleTune.slice();selectedSlot=0;renderMusic();});
    $('newEarNote').addEventListener('click',()=>playEar(true));
    $('replayEar').addEventListener('click',()=>playEar(false));
    $('earChoices').addEventListener('click',e=>{
      const b=e.target.closest('[data-ear]');if(!b || earNote===null)return;
      stopNotes();earGuess=+b.dataset.ear;chooseNote(earNote,false);renderEar();
    });
    $('holeControls').addEventListener('click',e=>{
      const b=e.target.closest('[data-hole]');if(!b)return;
      stopNotes();
      const old=tubeState().first;
      if(compared){compared=false;storedHoles=null;}
      holes[+b.dataset.hole]=!holes[+b.dataset.hole];
      const index=+b.dataset.hole, same=old===tubeState().first && old>=0 && index>old;
      renderTube(same?fixed.downstream:(tubeState().first<0?fixed.closed:fixed.open));
      playTone(tubeState().hz);
      // Keep keyboard focus when the stateful button row is rebuilt.
      $('holeControls').querySelector(`[data-hole="${index}"]`).focus({preventScroll:true});
    });
    $('soundToggle').addEventListener('click',toggleSound);
    $('pauseWave').addEventListener('click',()=>{paused=!paused;if(paused){stopNotes();mute();}renderTube();scheduleWave();});
    $('compareTube').addEventListener('click',()=>{
      stopNotes();
      if(compared){holes=storedHoles.slice();storedHoles=null;compared=false;}
      else{storedHoles=holes.slice();holes.fill(false);compared=true;}
      renderTube(tubeState().first<0?fixed.closed:fixed.open);
      playTone(tubeState().hz);
    });
    $('resetTube').addEventListener('click',()=>{
      stopNotes();holes=[false,false,false,false,false,false,true];compared=false;storedHoles=null;paused=false;phase=0;mute();renderTube(fixed.open);scheduleWave();
    });
    document.querySelectorAll('[data-focus]').forEach(b=>b.addEventListener('click',()=>{
      $('lensPosition').value=b.dataset.focus;
      lensKind=b.dataset.focus==='240'?'hollow':b.dataset.focus==='790'?'small':'large';updateLens();
    }));
    $('markControls').addEventListener('click',e=>{
      const b=e.target.closest('[data-mark]');if(!b)return;
      const i=+b.dataset.mark;marks[i]=!marks[i];renderMarks();
      $('markControls').querySelector(`[data-mark="${i}"]`).focus({preventScroll:true});
    });
    $('resetLens').addEventListener('click',()=>{$('lensPosition').value=790;lensKind='small';marks.fill(false);renderMarks();updateLens();});
    $('leftRepairHoles').innerHTML=Array.from({length:7},(_,i)=>`<circle cx="382" cy="${125+i*11}" r="3.8" fill="#453a2e"/>`).join('');
    $('rightRepairHoles').innerHTML=Array.from({length:7},(_,i)=>`<circle cx="446" cy="${126+i*11}" r="3.8" fill="#453a2e"/>`).join('');
    // Restore cancelled gestures and ignore any late input from that gesture.
    for(const [id,refresh] of [['lensPosition',updateLens],['threadTension',renderRepair]]) {
      const input=$(id);let initial=null, initialKind=null, cancelled=false, restored=null;
      input.addEventListener('pointerdown',()=>{
        if(id==='threadTension'){repairSeen=true;stopRepair();}
        cancelled=false;initial=input.value;initialKind=lensKind;
      });
      input.addEventListener('keydown',()=>{cancelled=false;});
      input.addEventListener('pointerup',()=>{initial=null;});
      input.addEventListener('pointercancel',()=>{if(initial!==null){restored=initial;input.value=initial;lensKind=initialKind;initial=null;cancelled=true;refresh();}});
      input.addEventListener('input',()=>{
        if(cancelled){input.value=restored;refresh();return;}
        if(id==='threadTension'){repairSeen=true;stopRepair();}
        else lensKind='scan';
        refresh();
        if(id==='threadTension') syncRepairButton();
      });
    }
    $('repairReplay').addEventListener('click',replayRepair);
    $('repairPause').addEventListener('click',()=>{
      repairSeen=true;
      if(repairPlaying) stopRepair();
      else if(reduced.matches){$('threadTension').value=100;renderRepair();syncRepairButton();}
      else {repairProgress=+$('threadTension').value/100;repairPlaying=true;syncRepairButton();scheduleRepair();}
    });
    $('repairReset').addEventListener('click',()=>{repairSeen=true;stopRepair();$('threadTension').value=65;renderRepair();syncRepairButton();});
    $('clearLabel').addEventListener('click',()=>{$('artifactLabel').value='';$('artifactLabel').focus();});
    const photo=new Image();photo.onerror=()=>{document.querySelector('.jh-photo-fallback').hidden=false;};
    photo.src='jiahu-flute-hole-evidence/neolithic-bone-flute.jpg';
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){stopNotes();mute();}renderTube();scheduleWave();},{threshold:.05});
    observer.observe($('tubeExhibit'));
    const repairObserver=new IntersectionObserver(entries=>{
      repairVisible=entries[0].isIntersecting;
      if(repairVisible && !repairSeen){repairSeen=true;if(!reduced.matches) replayRepair();}
      scheduleRepair();
    },{threshold:.2});
    repairObserver.observe($('repairSvg'));
    document.addEventListener('visibilitychange',()=>{if(document.hidden){stopNotes();mute();}renderTube();scheduleWave();scheduleRepair();});
    window.addEventListener('pagehide',()=>{stopNotes();mute();});
    reduced.addEventListener('change',()=>{stopRepair();scheduleWave();});
    Lab.onLang(()=>{
      document.title=L(B('What a Jiahu flute’s holes reveal | Genius Classroom','贾湖骨笛音孔留下的证据 | 天才课堂'));
      if(footerCitation) setFixed('jiahuFooterCitation',fixed.textbook);
      renderTube();renderMusic();renderEar();renderMarks();updateLens();renderRepair();syncRepairButton();
    });
    Lab.quiz($('jiahuQuiz'),quiz,{count:8});
    const quizHost=$('jiahuQuiz');
    quizHost.querySelector('.feedback').setAttribute('aria-live','polite');
    quizHost.querySelector('.explain').setAttribute('aria-live','polite');
    const quizLive=()=>quizHost.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
    new MutationObserver(quizLive).observe(quizHost,{childList:true,subtree:true});quizLive();
    quizHost.addEventListener('click',e=>{
      if(e.target.closest('.opt')) quizHost.querySelector('.qnext').focus({preventScroll:true});
      else if(e.target.closest('.qnext')){
        const target=quizHost.querySelector('.opt') || quizHost.querySelector('.qtext');
        if(!target.matches('button')) target.tabIndex=-1;
        target.focus({preventScroll:true});
      }
    });
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      Lab.registerPool(Object.values(fixed).flatMap(p=>[[p.en,'en'],[p.zh,'zh']]));
      Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(p=>[[p.en,'en'],[p.zh,'zh']])));
      Lab.registerPool([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
        ...quiz.map(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh))]
        .flatMap(p=>[[p.en,'en'],[p.zh,'zh']]));
      // Captions, control labels and tags are fixed teaching text too.
      Lab.registerPool(()=>Array.from(document.querySelectorAll('.jh-hero [data-zh],.jh-section [data-zh]'))
        .filter(el=>!el.closest('[data-read-live]'))
        .flatMap(el=>[[el.dataset.en || el.textContent,'en'],[el.dataset.zh,'zh']]));
    }
    renderTube();renderMusic();renderEar();renderMarks();updateLens();renderRepair();syncRepairButton();scheduleWave();
  });
})();
