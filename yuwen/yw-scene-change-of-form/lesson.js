(() => {
  'use strict';
  const fixed = [];
  const B = (en, zh) => { const p = {en, zh}; fixed.push(p); return p; };
  const $ = s => document.querySelector(s);
  const L = p => Lab.L(p);
  const source = [
    B('At 14:10 today, someone left a blue canvas bag on the bench by the east window.', '今天十四点十分，一位旅客把蓝色帆布包落在东窗旁的长椅上。'),
    B('Rain tapped the glass.', '雨点敲着玻璃。'),
    B('I watched the passenger walk out of the waiting room.', '我看着那位旅客走出候车室。'),
    B('A staff member took the bag to the service desk on the waiting room’s north side.', '工作人员把包送到候车室北侧的服务台。'),
    B('Standing beside the desk, the staff member said, “The owner can collect it here before 18:00 today.”', '工作人员站在服务台旁说：“失主今天十八点前可以来这里领取。”'),
    B('I wondered whether the owner was worried.', '我想，失主会不会很着急。')
  ];
  const model = [
    B('A blue canvas bag was found on a bench beside the east window at 14:10 today.', '今天十四点十分，在东窗旁的长椅上拾得一个蓝色帆布包。'),
    B('The owner may collect it at the service desk on the north side of the waiting room.', '请失主到候车室北侧服务台领取。'),
    B('Please collect it before 18:00 today.', '请于今天十八点前领取。')
  ];
  const cards = [
    {id:'item', label:B('Bag description', '物品特征'), detail:B('A blue canvas bag', '一个蓝色帆布包'), line:B('A blue canvas bag has been found.', '拾得一个蓝色帆布包。')},
    {id:'found', label:B('Finding details', '拾包信息'), detail:B('Today, 14:10 · Bench by the east window', '今天十四点十分 · 东窗旁长椅'), line:B('It was found at 14:10 today on a bench beside the east window.', '包是在今天十四点十分，于东窗旁的长椅上拾得的。')},
    {id:'action', label:B('Collection instruction', '领包指令'), detail:B('Where the owner should go', '失主到哪里领取'), line:B('The owner may collect it here.', '请失主来这里领取。')},
    {id:'deadline', label:B('Collection deadline', '领取截止时间'), detail:B('Before 18:00 today', '今天十八点前'), line:model[2]},
    {id:'rain', label:B('Setting detail', '环境描写'), detail:B('Rain tapped the glass.', '雨点敲着玻璃。'), line:source[1]},
    {id:'guess', label:B('Narrator’s inference', '旁观者的推测'), detail:B('The owner must be worried.', '失主一定很着急。'), line:B('The owner must be worried.', '失主一定很着急。')}
  ];
  const clearLine = model[1];
  const text = {
    storyName:B('Fictional scene excerpt · A bystander speaks', '虚构故事节选 · 旁观者讲述'),
    noticeName:B('New form · Station staff speak', '改写稿 · 车站工作人员广播'),
    storyPurpose:B('Purpose: recount the event and the observer’s experience.', '目的：讲述事件经过与旁观者的所见所想。'),
    noticePurpose:B('Purpose: help the owner recognize and collect the bag.', '目的：帮助失主辨认并领取帆布包。'),
    remove:B('Remove', '移出'), up:B('Move this line up', '将本句上移'), down:B('Move this line down', '将本句下移'), add:B('Add detail', '加入信息'), included:B('Included', '已加入'),
    empty:B('Add a detail card to begin the script.', '点选信息卡，加入广播稿。'),
    ready:B('Replay the script to follow the listener’s information.', '回放文稿，查看听众依次收到的信息。'),
    finished:B('Playback finished. Revise a line or replay the same draft.', '回放结束。可以修改一句，或重播当前文稿。'),
    edited:B('The script changed. Replay starts again from its first line.', '文稿已修改。再次回放将从第一句开始。'),
    clearer:B('The destination now uses the staff member’s confirmed location.', '指令现在写明了工作人员确认的领包地点。'),
    ambiguous:B('“Here” refers to the staff member’s position. Distant listeners may not know that position.', '“这里”指工作人员所在的位置。远处的听众可能不知道这个位置。'),
    missingAction:B('Add the collection instruction card to use this wording.', '加入“领包指令”卡片后，才能使用这句说法。'),
    preview:B('Draft preview', '文稿预览'), heard:B('Information received so far', '目前已收到的信息'),
    itemYes:B('Identification: the bag’s color and material are stated.', '辨认：已说明包的颜色和材质。'),
    itemNo:B('Identification: no bag description has been stated.', '辨认：尚未说明包的特征。'),
    foundYes:B('Source detail: today’s finding time and the east-window bench are stated.', '来源细节：已说明今天的拾包时间和东窗旁长椅。'),
    foundNo:B('Source detail: the finding time and bench location have not been stated.', '来源细节：尚未说明拾包时间和长椅位置。'),
    actionYes:B('Destination: the listener can identify the north-side service desk.', '目的地：听众可确定是候车室北侧服务台。'),
    actionVague:B('Destination: “here” leaves the collection desk unspecified. The listener waits for a location.', '目的地：“这里”没有写明领包服务台。听众仍需知道具体地点。'),
    actionNo:B('Destination: no collection instruction has been stated.', '目的地：尚未说明领包指令。'),
    deadlineYes:B('Deadline: collection must be before 18:00 today.', '截止时间：今天十八点前领取。'),
    deadlineNo:B('Deadline: no collection deadline has been stated.', '截止时间：尚未说明领取截止时间。'),
    rain:B('Rain describes the setting. It does not help the owner locate the bag.', '雨声交代了环境，没有帮助失主找到包。'),
    guess:B('“Must be worried” strengthens a guess into certainty. The story does not confirm the owner’s feelings.', '“一定很着急”把推测说成了确定事实。原故事没有证实失主的心情。'),
    order:B('“It” appears before the bag is named. Naming the bag first makes the reference clearer.', '“包”的特征出现在拾包信息之后。先说物品特征，听众更容易辨认。'),
    noReferent:B('No bag description has been received before “it.” Put the identification line before this sentence.', '听众还没收到包的特征。把物品特征放在拾包信息之前，便于辨认。'),
    compare:B('Compare example', '对照示例'), back:B('Return to saved draft', '返回保存的文稿'),
    pause:B('Pause', '暂停'), resume:B('Continue', '继续'),
    desk:B('Service desk', '服务台'), east:B('East window', '东窗'), bench:B('Bench', '长椅'), north:B('N ↑', '北 ↑'),
    audioFallback:B('Audio is unavailable. Captions continue in script order.', '声音暂不可用。字幕继续按文稿顺序播放。'),
    nameDesk:B('Name the collection desk', '写明领包服务台'),
    useHere:B('Try “here” again', '再试试“这里”'),
    demoPause:B('Pause demo', '暂停演示'), demoResume:B('Continue demo', '继续演示'),
    listener:B('Listener', '听众'), named:B('Destination named', '已写明目的地'), unnamed:B('Destination unclear', '目的地不明确'),
    copied:B('Source story inserted. Your other writing is unchanged.', '已填入原故事。其他写作内容保持原样。'),
    removed:B('Detail removed from the current script.', '已从当前文稿移出这条信息。')
  };
  const q = (question, options, answer, explain) => ({q:question,options,answer,explain});
  const questions = [
    q(B('Which event must remain the same in both versions?', '两种文本中的哪件事必须保持一致？'), [B('A blue canvas bag was left and taken to the service desk.', '蓝色帆布包被遗落，随后送到服务台。'),B('A train arrived late.', '一列火车晚点了。'),B('A passenger bought a new bag.', '旅客买了一个新包。')], 0, B('The bag and its handover are source facts. Changing them changes the event.', '包被遗落和送交服务台都是原故事的事实。改动它们就改变了事件。')),
    q(B('What is this station announcement mainly trying to do?', '这则车站广播的主要目的是什么？'),[B('Describe the weather.', '描写天气。'),B('Help the owner identify and collect the bag.', '帮助失主辨认并领取包。'),B('Explain the history of the room.', '介绍候车室的历史。')],1,B('The audience needs a recognizable item and a clear collection instruction.', '听众需要能辨认的物品特征，以及明确的领取指令。')),
    q(B('Which detail can station staff state as confirmed?', '工作人员可以把哪项信息作为已确认事实发布？'),[B('The owner feels frightened.', '失主很害怕。'),B('The owner is a student.', '失主是学生。'),B('The bag is at the north-side service desk.', '包在候车室北侧服务台。')],2,B('The story confirms where staff took the bag. It gives no owner’s age or feelings.', '原故事说明了工作人员把包送到哪里，没有确认失主的年龄或心情。')),
    q(B('Why replace “here” in a room-wide broadcast?', '向整个候车室广播时，为什么要修改“这里”？'),[B('Listeners may not see where the speaker stands.', '听众可能看不到说话人的位置。'),B('Announcements cannot contain short words.', '广播词不能使用短词。'),B('“Here” always means the east window.', '“这里”总是指东窗旁。')],0,B('The direct quotation worked beside the desk. A broadcast needs a named destination.', '在服务台旁说话时，“这里”有所指。广播需要写明目的地。')),
    q(B('Which instruction stays closest to the source?', '哪条指令最符合原故事？'),[B('Collect it at the west exit tomorrow.', '明天到西出口领取。'),B('Collect it at the north-side service desk before 18:00 today.', '今天十八点前，到候车室北侧服务台领取。'),B('Collect it from the bench whenever convenient.', '方便时到长椅上领取。')],1,B('The source provides the north-side service desk and today’s 18:00 deadline.', '原故事交代了北侧服务台和今天十八点前的截止时间。')),
    q(B('Which reason best explains removing the rain detail?', '删去雨声描写，哪条理由最合适？'),[B('Rain never belongs in writing.', '写作中永远不能写雨。'),B('It is impossible for the narrator to hear rain.', '旁观者不可能听到雨声。'),B('This announcement needs collection information more than atmosphere.', '这则广播更需要领包信息，雨声描写可省略。')],2,B('Detail choices depend on purpose. Rain can still help establish the setting in the narrative.', '删留细节要看目的。雨声仍可用于交代记叙文中的环境。')),
    q(B('What does replay help a writer check?', '回放能帮助作者检查什么？'),[B('Whether listeners receive a usable location and deadline.', '听众是否收到明确的地点和截止时间。'),B('Whether the owner really feels worried.', '失主是否真的很着急。'),B('Whether the photograph proves the fictional event.', '照片是否证实虚构事件发生过。')],0,B('Replay reveals the script’s information and order. It cannot establish unknown facts.', '回放可以呈现文稿的信息和顺序，无法证实未知事实。')),
    q(B('What can the historic photograph establish?', '这张历史照片能提供什么依据？'),[B('The exact location of the fictional blue bag.', '虚构蓝色包的准确位置。'),B('How this photographed waiting room looked.', '照片中候车室当时的样貌。'),B('The owner’s identity.', '失主的身份。')],1,B('The archive documents the room. This page labels the bag story as fictional.', '档案照片记录了候车室。本页明确说明丢包故事是虚构的。'))
  ];

  let order = ['item','found','action','deadline'];
  let clear = false, form = 'story', saved = null;
  let playing = false, paused = false, step = -1, heard = new Set(), timer = null;
  let deadline = 0, remaining = 0, generation = 0, utterance = null;
  let receiving = false;
  let editNote = null;
  let demoTimer = null, demoPaused = false, demoRemaining = 1800, demoDeadline = 0;
  function stopDemo() {
    clearTimeout(demoTimer); demoTimer=null; demoPaused=false;
    $('#demo-pause').disabled=true; $('#demo-pause').textContent=L(text.demoPause);
  }
  function scheduleDemo() {
    demoDeadline=performance.now()+demoRemaining;
    demoTimer=setTimeout(()=>{clear=true;stopDemo();changed();},demoRemaining);
  }
  function startDemo() {
    stopDemo(); order=order.includes('action')?order:[...order,'action']; clear=false;
    changed(); demoRemaining=1800; $('#demo-pause').disabled=false; scheduleDemo();
  }
  function pauseDemo() {
    if(!demoTimer&&!demoPaused)return;
    demoPaused=!demoPaused;
    if(demoPaused){demoRemaining=Math.max(100,demoDeadline-performance.now());clearTimeout(demoTimer);demoTimer=null;}
    else scheduleDemo();
    $('#demo-pause').textContent=L(demoPaused?text.demoResume:text.demoPause);
  }
  const card = id => cards.find(c => c.id === id);
  const line = id => id === 'action' && clear ? clearLine : card(id).line;
  const paragraph = (p, host) => { const el=document.createElement('p'); el.textContent=L(p); host.append(el); };
  function attrs() {
    document.querySelectorAll('[data-label-zh]').forEach(el => {
      if (!el.dataset.labelEn) el.dataset.labelEn=el.getAttribute('aria-label');
      el.setAttribute('aria-label', Lab.lang==='zh' ? el.dataset.labelZh : el.dataset.labelEn);
    });
    document.querySelectorAll('[data-alt-zh]').forEach(el => {
      if (!el.dataset.altEn) el.dataset.altEn=el.alt;
      el.alt=Lab.lang==='zh'?el.dataset.altZh:el.dataset.altEn;
    });
  }
  function renderOpening() {
    document.querySelectorAll('[data-form]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.form===form)));
    $('#form-name').textContent=L(form==='story'?text.storyName:text.noticeName);
    const host=$('#opening-text'); host.replaceChildren();
    (form==='story' ? [source[0],source[2],source[3]] : model).forEach(p=>paragraph(p,host));
    $('#form-purpose').textContent=L(form==='story'?text.storyPurpose:text.noticePurpose);
  }
  function stop({preview=true}={}) {
    clearTimeout(timer); timer=null; generation++;
    if (utterance && window.speechSynthesis) speechSynthesis.cancel();
    utterance=null; playing=false; paused=false; step=-1; heard.clear(); receiving=!preview;
    $('#room-map').classList.remove('routing','paused'); $('#listener').style.transform='';
    $('#pause').disabled=true; $('#pause').textContent=L(text.pause);
  }
  function changed(focusId, note=null) {
    editNote=note;
    stop(); $('#replay-caption').textContent=L(text.edited); $('#replay-count').textContent='';
    render();
    if (focusId) {
      const target=document.getElementById(focusId);
      (target?.disabled ? document.getElementById('card-'+focusId.split('-')[1]) : target)?.focus();
    }
  }
  function render() {
    attrs();
    $('#edit-feedback').textContent=editNote?L(editNote):'';
    const explicit=order.includes('action')&&clear;
    $('#wording-demo').classList.toggle('named',explicit);
    $('#demo-line').textContent=L(order.includes('action')?line('action'):text.missingAction);
    $('#demo-toggle').textContent=L(explicit?text.useHere:text.nameDesk);
    $('#demo-desk').textContent=L(text.desk); $('#demo-listener').textContent=L(text.listener);
    $('#demo-state').textContent=L(explicit?text.named:text.unnamed);
    $('#example').textContent=L(saved?text.back:text.compare);
    $('#example').setAttribute('aria-pressed',String(!!saved));
    const tray=$('#detail-tray'); tray.replaceChildren();
    cards.forEach(c=>{
      const b=document.createElement('button'); b.type='button'; b.className='detail-card'; b.id='card-'+c.id;
      const on=order.includes(c.id); b.setAttribute('aria-pressed',String(on));
      const top=document.createElement('span');top.className='card-top';
      const label=document.createElement('span'); label.textContent=L(c.label);top.append(label);
      const mark=document.createElement('span');mark.textContent=on?'✓':'+';mark.setAttribute('aria-hidden','true');top.append(mark);
      const detail=document.createElement('span'); detail.className='detail-copy';detail.textContent=L(c.detail);
      b.append(top,detail);b.setAttribute('aria-label',L(c.label)+': '+L(c.detail)+' · '+L(on?text.included:text.add));
      b.onclick=()=>{order=on?order.filter(id=>id!==c.id):[...order,c.id];
        const note=on?text.removed:({item:text.itemYes,found:text.foundYes,action:clear?text.actionYes:text.actionVague,deadline:text.deadlineYes,rain:text.rain,guess:text.guess})[c.id];
        changed('card-'+c.id,note);};tray.append(b);
    });
    const script=$('#script');script.replaceChildren();
    if (!order.length) {const p=document.createElement('p');p.className='empty';p.textContent=L(text.empty);script.append(p);}
    order.forEach((id,i)=>{
      const li=document.createElement('li'); li.dataset.id=id;li.classList.toggle('active',receiving&&i===step);
      const p=document.createElement('p');p.textContent=L(line(id));li.append(p);
      const tools=document.createElement('div');tools.className='line-tools';
      [[-1,'↑',text.up],[1,'↓',text.down],[0,L(text.remove),text.remove]].forEach(([delta,symbol,label])=>{
        const b=document.createElement('button');b.type='button';b.textContent=symbol;b.id='move-'+id+'-'+delta;
        b.setAttribute('aria-label',L(label)+' · '+L(card(id).label));
        b.disabled=delta<0?i===0:delta>0?i===order.length-1:false;
        b.onclick=()=>{if(delta){[order[i],order[i+delta]]=[order[i+delta],order[i]];}else{order.splice(i,1);}changed(delta?b.id:'card-'+id);};tools.append(b);
      });li.append(tools);script.append(li);
    });
    $('#vague').setAttribute('aria-pressed',String(!clear)); $('#clear').setAttribute('aria-pressed',String(clear));
    $('#vague').disabled=$('#clear').disabled=!order.includes('action');
    $('#revision-note').textContent=L(!order.includes('action')?text.missingAction:clear?text.clearer:text.ambiguous);
    $('#fact-count').textContent=(Lab.lang==='zh'?'已写明 ':'Explicit ')+count(new Set(order))+'/4';
    $('#source-story').replaceChildren();source.forEach(p=>paragraph(p,$('#source-story')));
    $('#three-sentences').replaceChildren();model.forEach(p=>paragraph(p,$('#three-sentences')));
    $('#desk-label').textContent=L(text.desk);$('#window-label').textContent=L(text.east);$('#bench-label').textContent=L(text.bench);$('#north-label').textContent=L(text.north);
    feedback();
  }
  function count(ids){return Number(ids.has('item'))+Number(ids.has('found'))+Number(ids.has('action')&&clear)+Number(ids.has('deadline'));}
  function feedback() {
    const ids=receiving?heard:new Set(order), host=$('#listener-feedback');host.replaceChildren();
    const title=document.createElement('p');title.className='feedback-line';const b=document.createElement('b');b.textContent=L(receiving?text.heard:text.preview);title.append(b);host.append(title);
    const rows=[ids.has('item')?text.itemYes:text.itemNo,ids.has('found')?text.foundYes:text.foundNo,ids.has('action')?(clear?text.actionYes:text.actionVague):text.actionNo,ids.has('deadline')?text.deadlineYes:text.deadlineNo];
    if(ids.has('rain'))rows.push(text.rain);if(ids.has('guess'))rows.push(text.guess);
    if(ids.has('found')&&!ids.has('item'))rows.push(text.noReferent);
    else if(ids.has('found')&&order.indexOf('found')<order.indexOf('item'))rows.push(text.order);
    rows.forEach(p=>{const e=document.createElement('p');e.className='feedback-line';e.textContent=L(p);host.append(e);});
    const map=$('#room-map'); const arrived=ids.has('action')&&clear;
    map.classList.toggle('arrived',arrived);map.classList.toggle('uncertain',ids.has('action')&&!clear);
    map.classList.toggle('routing',playing&&arrived);
    map.classList.toggle('paused',paused);
    $('#route').setAttribute('opacity',arrived?'1':'0');$('#bag-mark').setAttribute('opacity',ids.has('found')?'1':'0');
  }
  function schedule(ms, fn) {
    remaining=ms;deadline=performance.now()+ms;clearTimeout(timer);timer=setTimeout(fn,ms);
  }
  function next() {
    if(!playing||paused)return;
    clearTimeout(timer);timer=null;
    const token=++generation;
    if(utterance&&window.speechSynthesis)speechSynthesis.cancel();utterance=null;
    step++;
    if(step>=order.length){playing=false;$('#pause').disabled=true;$('#room-map').classList.remove('routing');$('#replay-caption').textContent=L(text.finished);$('#replay-count').textContent='';document.querySelectorAll('#script li').forEach(li=>li.classList.remove('active'));feedback();return;}
    const id=order[step];heard.add(id);
    const sentence=L(line(id));$('#replay-caption').textContent=sentence;
    $('#replay-count').textContent=Lab.lang==='zh'?`第 ${step+1} 句，共 ${order.length} 句`:`Line ${step+1} of ${order.length}`;
    document.querySelectorAll('#script li').forEach(li=>li.classList.toggle('active',li.dataset.id===id));feedback();
    const captionsMs=Math.max(2600,Math.min(6500,sentence.length*(Lab.lang==='zh'?120:44)));
    const advance=()=>{if(token!==generation||!playing)return;if(paused){remaining=100;return;}next();};
    if($('#with-audio').checked&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
      utterance=new SpeechSynthesisUtterance(sentence);utterance.lang=Lab.lang==='zh'?'zh-CN':'en-US';utterance.rate=.9;
      utterance.onend=advance;utterance.onerror=()=>{if(token!==generation)return;$('#replay-caption').textContent=sentence+' '+L(text.audioFallback);schedule(captionsMs,advance);};
      speechSynthesis.speak(utterance);schedule(Math.max(15000,captionsMs*3),advance);
    }else {
      if($('#with-audio').checked) $('#replay-caption').textContent=sentence+' '+L(text.audioFallback);
      schedule(captionsMs,advance);
    }
  }
  function pauseToggle(){
    if(!playing)return;
    paused=!paused;$('#pause').textContent=L(paused?text.resume:text.pause);
    if(paused){remaining=Math.max(100,deadline-performance.now());clearTimeout(timer);if(utterance)speechSynthesis.pause();
      const transform=getComputedStyle($('#listener')).transform;$('#listener').style.transform=transform;
    }else{if(utterance)speechSynthesis.resume();$('#listener').style.transform='';schedule(remaining,()=>next());}
    feedback();
  }
  Lab.ready(()=>{
    // Any edit takes over from the opening demonstration. No trusted-event gate.
    document.querySelector('.hero').addEventListener('click',e=>{
      if(e.target.closest('button')&&!e.target.closest('#demo-pause,#demo-replay'))stopDemo();
    });
    $('#studio').addEventListener('click',e=>{if(e.target.closest('button,input'))stopDemo();},true);
    $('#demo-toggle').onclick=()=>{order=order.includes('action')?order:[...order,'action'];clear=!clear;changed('demo-toggle');};
    $('#demo-replay').onclick=startDemo; $('#demo-pause').onclick=pauseDemo;
    document.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>{form=b.dataset.form;renderOpening();});
    $('#vague').onclick=()=>{clear=false;changed('vague');};$('#clear').onclick=()=>{clear=true;changed('clear');};
    $('#example').onclick=()=>{if(saved){order=[...saved.order];clear=saved.clear;saved=null;}else{saved={order:[...order],clear};order=['item','found','action','deadline'];clear=true;}changed('example');};
    $('#reset').onclick=()=>{saved=null;editNote=null;order=['item','found','action','deadline'];clear=false;stop();$('#replay-caption').textContent=L(text.ready);$('#replay-count').textContent='';render();};
    $('#replay').onclick=()=>{stop({preview:false});if(!order.length){$('#replay-caption').textContent=L(text.empty);feedback();return;}playing=true;$('#pause').disabled=false;next();};
    $('#pause').onclick=pauseToggle;
    $('#with-audio').onchange=()=>{if(playing)changed('with-audio');};
    $('#copy-story').onclick=()=>{$('#own-story').value=source.map(L).join(Lab.lang==='zh'?'':' ');$('#writing-status').textContent=L(text.copied);};
    document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing&&!paused)pauseToggle();if(demoTimer&&!demoPaused)pauseDemo();}});
    window.addEventListener('pagehide',()=>{stopDemo();stop();});
    Lab.onLang(()=>{stopDemo();stop();renderOpening();render();$('#replay-caption').textContent=L(text.ready);$('#replay-count').textContent='';$('#writing-status').textContent='';});
    Lab.quiz($('#quiz'),questions,{count:8});
    $('#quiz .feedback').setAttribute('role','status');
    const markLive=()=>$('#quiz').querySelectorAll('[data-noread]').forEach(e=>e.setAttribute('data-read-live',''));
    markLive();new MutationObserver(markLive).observe($('#quiz'),{childList:true,subtree:true});
    // Fixed sentences and control labels only. No counts, generated readouts, or draft combinations.
    if(window.Lab&&Lab.collectAll&&Lab.registerPool){
      const staticPairs=Array.from(document.querySelectorAll('[data-zh]')).filter(e=>!e.closest('[data-read-live]')).map(e=>({en:e.dataset.en||e.textContent,zh:e.dataset.zh}));
      const placeholders=Array.from(document.querySelectorAll('[data-zh-placeholder]')).map(e=>({en:e.dataset.enPh||e.getAttribute('placeholder'),zh:e.dataset.zhPlaceholder}));
      const feedbackPairs=[Lab.UI.right,...questions.map(q=>({en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh}))];
      const audioPairs=[...cards.map(c=>c.line),clearLine].map(p=>({en:p.en+' '+text.audioFallback.en,zh:p.zh+' '+text.audioFallback.zh}));
      Lab.registerPool([...fixed,...staticPairs,...placeholders,...feedbackPairs,...audioPairs].flatMap(p=>[[p.en,'en'],[p.zh,'zh']]));
      Lab.registerPool(()=>Array.from(document.querySelectorAll('.sources li,.archive figcaption')).flatMap(e=>{
        const u=Lab.readUnits?.(e);return u?u.parts.map(s=>[s,u.lang]):[];
      }));
      // Read the actual card block, including both its label and detail.
      Lab.registerPool(()=>cards.flatMap(c=>[true,false].flatMap(on=>{
        const original=$('#card-'+c.id),e=original.cloneNode(true);e.removeAttribute('id');
        e.querySelector('.card-top>span:last-child').textContent=on?'✓':'+';
        original.after(e);const u=Lab.readUnits?.(e);e.remove();return u?u.parts.map(s=>[s,u.lang]):[];
      })));
    }
    // A single silent revision starts immediately; reduced-motion users choose when to play.
    queueMicrotask(()=>{if(!matchMedia('(prefers-reduced-motion: reduce)').matches)startDemo();});
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change',e=>{if(e.matches)stopDemo();});
  });
})();
