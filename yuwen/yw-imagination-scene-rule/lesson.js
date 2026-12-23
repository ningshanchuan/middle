/* Original story model. All fixed alternatives are included in the reading pool. */
(() => {
  'use strict';
  const pool = [];
  const B = (en, zh) => { const pair = {en, zh}; pool.push(pair); return pair; };
  const $ = s => document.querySelector(s);
  const L = pair => Lab.L(pair);
  const text = (id, pair) => { $(id).textContent = L(pair); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const UI = {
    pause:B('Ⅱ Pause', 'Ⅱ 暂停'), resume:B('▶ Play', '▶ 播放'),
    restart:B('↺ Play from the start', '↺ 从头播放'),
    playing:B('Playing the action cards in order.', '正在按顺序播放动作卡。'),
    paused:B('Paused. Change a rule or choose an action.', '已暂停。可以切换规则或选动作。'),
    finished:B('Sequence complete. Replay it or reorder the actions.', '播放完毕。可以重播或调整动作顺序。'),
    actions:B('Story actions', '故事中的动作'),
    rule:B('What the horse can move', '马能碰动什么'),
    inkValue:B('Drawn objects only', '仅能碰动墨画物件'),
    realValue:B('Drawn and real objects', '墨画和真实的物件'),
    title:B('A painted horse reaches toward an object', '画中的马伸蹄碰向物件'),
    description:B('Original illustration. A drawn gate can move under either rule. Real objects move only under the second rule.', '本站原创插图。两种规则都允许墨画的门移动。真实物件只在第二种规则下移动。'),
    hoofTitle:B('A bent leg suggests a next step', '弯起的腿让人想到下一步'),
    hoofText:B('The front leg bends, and the hoof is raised. That visible pose starts our invented movement.', '前腿弯曲，马蹄抬起。我们从这个可见的姿态，想象它接下来的动作。'),
    ropeTitle:B('The rope suggests a limit', '绳子让人想到限制'),
    ropeText:B('A line connects the horse to the post. It suggests being held back. A story can give that rope an invented condition.', '一条线连接马与柱子，让人想到牵制。写故事时，可以为这根绳子设一个虚构的条件。'),
    paintAlt:B('Night-Shining White: a horse tied to a post, with one front leg raised.', '《照夜白图》：一匹系在柱旁的马，一条前腿抬起。'),
    review:B('Use these checks to reread. They do not grade your writing.', '用这些提示回看草稿。它们不会自动评判文章。'),
    reviewed:B('☆ Review complete. Read both actions once more against your rule.', '☆ 回看完成。再用设定核对两个动作。'),
    cleared:B('Draft cleared. Use Undo clear to restore it.', '草稿已清空。点击“撤销清空”可以恢复。'),
    restored:B('Draft restored. You can continue writing.', '草稿已恢复，可以继续写作。'),
  };
  const actions = {
    gate: {
      title:B('Push the drawn gate', '推墨画的门'),
      kind:B('Ink-drawn object', '墨画的物件'),
      result:[B('The gate swings open.', '门转开了。'), B('The gate swings open.', '门转开了。')],
      reason:[B('The gate is drawn in ink. The horse can push it under the ink-only rule.', '这扇门由墨线画成。按“仅能碰动墨画物件”的规则，马能推开它。'),B('This rule permits contact with drawn and real objects. The ink-drawn gate still opens.', '这条规则允许马碰动画中和真实的物件。墨画的门仍然能被推开。')],
      story:[B('It pressed the ink-drawn gate. The gate opened, revealing a path across the paper.', '它抵住墨画的门。门转开了，纸上的小路露了出来。'), B('It pressed the ink-drawn gate. The gate opened, revealing a path across the paper.', '它抵住墨画的门。门转开了，纸上的小路露了出来。')]
    },
    bell: {
      title:B('Nudge the real bell', '碰桌上的真铃'),
      kind:B('Real object', '真实的物件'),
      result:[B('The hoof passes through. The bell stays silent.', '马蹄穿过去了。铃没有响。'),B('The bell swings and rings.', '铃晃动起来，发出了响声。')],
      reason:[B('The bell is real. The ink-only rule gives the horse no way to move its clapper.', '铃是真实物件。按“仅能碰动墨画物件”的规则，马无法拨动铃舌。'),B('This rule allows real contact. The horse nudges the bell, making its clapper move.', '这条规则允许马接触真实物件。马碰动铃身，铃舌随之摆动。')],
      story:[B('Its hoof passed through the bell. The clapper stayed still. Lin looked up at the moving horse.', '马蹄穿过铃身，铃舌没动。小林抬头，看见了正在走动的马。'),B('Its hoof nudged the bell. A chime sounded. Lin looked up when she heard it.', '马蹄碰动铃身，铃响了一声。小林听到声音，抬起头来。')]
    },
    ribbon: {
      title:B('Pull the real ribbon', '拉桌上的真丝带'),
      kind:B('Real object', '真实的物件'),
      result:[B('The hoof passes through. The ribbon stays still.', '马蹄穿过去了。丝带留在原处。'),B('The ribbon slides toward the horse.', '丝带被拉向了马。')],
      reason:[B('The ribbon is real. The horse can pass through it, but cannot pull it under this rule.', '丝带是真实物件。按这条规则，马能穿过它，却拉不动它。'),B('Real contact is allowed. The hoof catches the ribbon and pulls it across the table.', '这条规则允许接触真实物件。马蹄勾住丝带，把它沿桌面拉过来。')],
      story:[B('Its hoof passed through the ribbon. The fold stayed in place. It turned back toward the paper.', '马蹄穿过丝带，折痕留在原处。它转身朝纸面走去。'),B('It caught the ribbon with its hoof. The fold slid closer, leaving a bare strip of table.', '它用蹄子勾住丝带。折痕移近了，桌面露出了一条空隙。')]
    }
  };
  const revision = [
    {
      lines:[B('The painted horse could move only ink-drawn objects.', '画中的马只能碰动墨画的物件。'), B('It nudged the real bell. The bell rang.', '它碰了碰桌上的真铃，铃响了。'), B('Lin heard the bell and opened the window.', '小林听到铃声，打开了窗。')],
      title:B('The cause is missing', '铃响的原因缺失'),
      reason:B('The rule prevents real contact. Nothing else moves the clapper, so the ringing lacks a cause.', '规则不允许接触真实物件。文中也没有别的东西拨动铃舌，因此铃响缺少原因。'), mark:1
    },
    {
      lines:[B('The painted horse could move only ink-drawn objects.', '画中的马只能碰动墨画的物件。'), B('Its hoof passed through the real bell. Lin saw it waving beside the paper.', '马蹄穿过了真铃。小林看见它在纸旁挥动蹄子。'), B('Lin followed its gesture and opened the window.', '小林顺着它的示意，打开了窗。')],
      title:B('A visible gesture replaces the sound', '用看得见的动作代替铃声'),
      reason:B('The rule stays. The horse cannot ring the bell. Lin now responds to a gesture she sees.', '规则保留，马无法摇响真铃。小林改为看见示意后作出回应。'), mark:1
    },
    {
      lines:[B('The painted horse could move both ink-drawn and real objects.', '画中的马能碰动墨画和真实的物件。'), B('It nudged the real bell. The bell rang.', '它碰了碰桌上的真铃，铃响了。'), B('Lin heard the bell and opened the window.', '小林听到铃声，打开了窗。')],
      title:B('The earlier rule now permits the action', '前面的规则允许这次行动'),
      reason:B('The changed rule appears before the action. Contact moves the bell, so Lin can hear it.', '修改后的规则先于动作出现。接触让铃发声，小林因此能听见。'), mark:0
    }
  ];
  const DURATION = 3600;
  const state = {rule:0, order:['gate','bell','ribbon'], index:1, running:!reduced.matches, elapsed:0, inView:true, detail:0, version:0};
  const scene = $('#scene');
  let frame = 0, previous = 0;
  const complete = () => state.index === state.order.length - 1 && state.elapsed >= DURATION;
  function renderMotion(){
    // One clock drives every illustration animation and the progress bar.
    // CSS animations stay paused; their negative delay samples this clock.
    scene.style.setProperty('--scene-time', -state.elapsed + 'ms');
    $('#playProgress').style.width = Math.min(100, state.elapsed / DURATION * 100) + '%';
  }
  function syncPlayback(){
    cancelAnimationFrame(frame); frame=0;
    const active=state.running && state.inView && !document.hidden;
    scene.dataset.paused=String(!active);
    if(active){previous=performance.now();frame=requestAnimationFrame(tick);}
  }
  function tick(now){
    frame=0;
    if(!state.running || !state.inView || document.hidden)return;
    state.elapsed=Math.min(DURATION,state.elapsed+Math.min(now-previous,100));previous=now;
    if(state.elapsed>=DURATION){
      if(state.index<state.order.length-1){state.index++;state.elapsed=0;}
      else state.running=false;
      renderScene();return;
    }
    renderMotion();frame=requestAnimationFrame(tick);
  }
  function renderTimeline(){
    // Reuse the same buttons so language changes and playback preserve focus.
    state.order.forEach((key,i)=>{
      let b=$('#timeline [data-action="'+key+'"]');
      if(!b){
        b=document.createElement('button');b.type='button';b.className='event-card';b.dataset.action=key;
        b.innerHTML='<span class="number" data-read-live aria-hidden="true"></span><b></b><small></small>';
        $('#timeline').append(b);
      }
      b.dataset.index=i;b.setAttribute('aria-pressed',String(i===state.index));
      b.querySelector('.number').textContent=String(i+1).padStart(2,'0');
      b.querySelector('b').textContent=L(actions[key].title);
      b.querySelector('small').textContent=L(actions[key].kind);
      // Avoid moving an already correctly placed focused node.
      const at=$('#timeline').children[i];if(at!==b)$('#timeline').insertBefore(b,at||null);
    });
  }
  function renderScene(){
    const key = state.order[state.index], item = actions[key];
    const contact = key === 'gate' || state.rule === 1;
    scene.dataset.object = key;
    scene.dataset.contact = String(contact);
    scene.dataset.paused = String(!state.running);
    for (const name of ['gate','bell','ribbon']) $('#'+name+'Object').style.display = name === key ? '' : 'none';
    $('#rule').value = state.rule;
    $('#inkRule').setAttribute('aria-pressed', String(!state.rule));
    $('#realRule').setAttribute('aria-pressed', String(!!state.rule));
    $('#rule').setAttribute('aria-valuetext', L(state.rule ? UI.realValue : UI.inkValue));
    $('#rule').setAttribute('aria-label', L(UI.rule));
    text('#pause', state.running ? UI.pause : complete() ? UI.restart : UI.resume);
    text('#playbackStatus',state.running ? UI.playing : complete() ? UI.finished : UI.paused);
    text('#ruleValue',state.rule ? UI.realValue : UI.inkValue);
    text('#sceneTitle', UI.title); text('#sceneDescription', UI.description);
    text('#objectLabel', item.title); text('#effectLabel', item.result[state.rule]);
    text('#reason', item.reason[state.rule]); text('#storyLine', item.story[state.rule]);
    $('#movableCount').textContent = state.rule ? '3 / 3' : '1 / 3';
    $('#timeline').setAttribute('aria-label', L(UI.actions));
    renderTimeline();
    $('#earlier').disabled = state.index === 0;
    $('#later').disabled = state.index === state.order.length-1;
    renderMotion();syncPlayback();
  }
  function pause(){state.running=false;syncPlayback();}
  function setRule(value){Lab.stopSpeech();pause();state.elapsed=0;state.rule=Number(value);renderScene();}
  let rangeDrag=null;
  $('#rule').addEventListener('pointerdown',()=>{rangeDrag={rule:state.rule,running:state.running,elapsed:state.elapsed,index:state.index,cancelled:false};pause();renderScene();});
  function cancelRuleDrag(){
    if(!rangeDrag || rangeDrag.cancelled)return;
    rangeDrag.cancelled=true;
    Object.assign(state,{rule:rangeDrag.rule,running:rangeDrag.running,elapsed:rangeDrag.elapsed,index:rangeDrag.index});renderScene();
  }
  $('#rule').addEventListener('pointercancel',cancelRuleDrag);
  window.addEventListener('pointerup',()=>{rangeDrag=null;});
  $('#rule').addEventListener('keydown',e=>{if(e.key==='Escape')cancelRuleDrag();else rangeDrag=null;});
  $('#rule').addEventListener('input',e=>{if(rangeDrag?.cancelled){e.target.value=state.rule;return;}setRule(e.target.value);});
  $('#inkRule').onclick=()=>setRule(0); $('#realRule').onclick=()=>setRule(1);
  $('#timeline').onclick=e=>{const b=e.target.closest('button[data-index]');if(!b)return;Lab.stopSpeech();pause();state.index=+b.dataset.index;state.elapsed=0;renderScene();};
  $('#timeline').addEventListener('focusin',()=>{if(state.running){pause();renderScene();}});
  $('#pause').onclick=()=>{if(!state.running&&complete()){state.index=0;state.elapsed=0;}state.running=!state.running;renderScene();};
  $('#replay').onclick=()=>{Lab.stopSpeech();state.index=0;state.elapsed=0;state.running=true;renderScene();};
  $('#reset').onclick=()=>{Lab.stopSpeech();state.rule=0;state.order=['gate','bell','ribbon'];state.index=1;state.elapsed=0;state.running=false;renderScene();};
  $('#studio [data-read="storyLine"]').onclick=()=>{
    pause();renderScene();
    Lab.speak(L(actions[state.order[state.index]].story[state.rule]));
  };
  function move(delta){
    const other=state.index+delta;if(other<0||other>=state.order.length)return;
    const focused=document.activeElement;
    Lab.stopSpeech();pause();state.elapsed=0;[state.order[state.index],state.order[other]]=[state.order[other],state.order[state.index]];state.index=other;renderScene();
    // Keep keyboard focus on a usable control at the end of the row.
    if($('#earlier').disabled && focused===$('#earlier')) $('#later').focus();
    if($('#later').disabled && focused===$('#later')) $('#earlier').focus();
  }
  $('#earlier').onclick=()=>move(-1);$('#later').onclick=()=>move(1);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{state.inView=entries[0].isIntersecting;syncPlayback();},{threshold:.12}).observe(scene);
  document.addEventListener('visibilitychange',syncPlayback);
  reduced.addEventListener('change',e=>{if(e.matches){pause();renderScene();}});
  function renderDetail(){
    text('#detailTitle',state.detail ? UI.ropeTitle:UI.hoofTitle);
    text('#detailText',state.detail ? UI.ropeText:UI.hoofText);
    $('#hoofDetail').setAttribute('aria-pressed',String(!state.detail));$('#ropeDetail').setAttribute('aria-pressed',String(!!state.detail));
    $('#detailMarker').style.left=state.detail?'56%':'56.5%';$('#detailMarker').style.top=state.detail?'27%':'79%';
    $('.painting img').alt=L(UI.paintAlt);
  }
  $('#hoofDetail').onclick=()=>{state.detail=0;renderDetail();};$('#ropeDetail').onclick=()=>{state.detail=1;renderDetail();};
  $('.painting img').addEventListener('error',()=>{$('#detailMarker').hidden=true;});
  function renderRevision(){
    const v=revision[state.version],box=$('#revisionLines');box.replaceChildren();
    v.lines.forEach((line,i)=>{const p=document.createElement('p');if(i===v.mark || (state.version===1 && i===2)){const mark=document.createElement('mark');mark.textContent=L(line);if(state.version===0)mark.className='unexplained';p.append(mark);}else p.textContent=L(line);box.append(p);});
    text('#revisionTitle',v.title);text('#revisionReason',v.reason);
    document.querySelectorAll('[data-version]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.version===state.version)));
  }
  $('#revisionTabs').onclick=e=>{const b=e.target.closest('[data-version]');if(b){state.version=+b.dataset.version;renderRevision();}};
  $('#revisionReset').onclick=()=>{state.version=0;renderRevision();};
  let draftBackup=null,writingNotice=null;
  function renderWriting(){
    const checks=[...document.querySelectorAll('.checklist input')];
    text('#writingStatus',writingNotice|| (checks.every(c=>c.checked)?UI.reviewed:UI.review));
    $('#clearDraft').disabled=![...document.querySelectorAll('.writing-grid textarea')].some(el=>el.value)&&!checks.some(el=>el.checked);
  }
  function writingChanged(){writingNotice=null;draftBackup=null;$('#undoDraft').hidden=true;renderWriting();}
  document.querySelectorAll('.checklist input').forEach(c=>c.onchange=writingChanged);
  document.querySelectorAll('.writing-grid textarea').forEach(el=>el.addEventListener('input',writingChanged));
  $('#sample').onclick=()=>{$('#sampleBox').hidden=!$('#sampleBox').hidden;$('#sample').setAttribute('aria-expanded',String(!$('#sampleBox').hidden));};
  $('#sample').setAttribute('aria-controls','sampleBox');$('#sample').setAttribute('aria-expanded','false');
  $('#clearDraft').onclick=()=>{
    const fields=[...document.querySelectorAll('.writing-grid textarea')],checks=[...document.querySelectorAll('.checklist input')];
    if(!fields.some(el=>el.value)&&!checks.some(el=>el.checked))return;
    draftBackup={values:fields.map(el=>el.value),checks:checks.map(el=>el.checked)};
    fields.forEach(el=>el.value='');checks.forEach(el=>el.checked=false);
    writingNotice=UI.cleared;$('#undoDraft').hidden=false;renderWriting();$('#undoDraft').focus();
  };
  $('#undoDraft').onclick=()=>{
    if(!draftBackup)return;
    document.querySelectorAll('.writing-grid textarea').forEach((el,i)=>el.value=draftBackup.values[i]);
    document.querySelectorAll('.checklist input').forEach((el,i)=>el.checked=draftBackup.checks[i]);
    draftBackup=null;writingNotice=UI.restored;$('#undoDraft').hidden=true;renderWriting();$('#clearDraft').focus();
  };

  const QUIZ = [
    {q:B('Which detail can be directly observed in the painting?', '哪一项能从画面中直接观察到？'),options:[B('One front leg is raised.', '一条前腿抬起。'),B('The horse will ring a bell.', '马会摇响一只铃。'),B('The rope can catch shadows.', '绳子能套住影子。')],answer:0,explain:B('The raised leg is visible. Ringing bells and catching shadows belong to our invented stories.', '抬起的腿在画面中可见。摇铃和套住影子属于本课虚构的故事。')},
    {q:B('Which sentence gives a clear story rule?', '哪句话给出了明确的故事规则？'),options:[B('The horse was interesting.', '这匹马很有意思。'),B('The horse can move only ink-drawn objects.', '马只能碰动墨画的物件。'),B('The horse went somewhere later.', '后来马去了一个地方。')],answer:1,explain:B('The rule states what contact is allowed. Readers can use it to follow later actions.', '这句话限定了马能碰动的物件。读者可以据此理解后面的动作。')},
    {q:B('Under the ink-only rule, what happens when the horse nudges a real bell?', '按“仅能碰动墨画物件”的规则，马碰桌上的真铃，会怎样？'),options:[B('The bell rings because the horse wants it to.', '因为马想让它响，铃就响了。'),B('The bell becomes an ink drawing.', '真铃自动变成墨画。'),B('Its hoof passes through, and the bell stays silent.', '马蹄穿过铃身，铃保持无声。')],answer:2,explain:B('In this model, movement is allowed. Real contact is not, so the clapper cannot be moved.', '本模型允许马走动，但这条规则不允许接触真实物件，所以铃舌不会被拨动。')},
    {q:B('Why can the gate open under both rules in the scene?', '为什么场景里的门在两种规则下都能打开？'),options:[B('It is drawn in ink, which both rules allow the horse to move.', '它由墨线画成，两种规则都允许马碰动它。'),B('Every story object must behave the same way.', '故事里的所有物件都必须有一样的反应。'),B('The rule applies only to the final sentence.', '规则只对最后一句有效。')],answer:0,explain:B('Consistency means following a rule. Different kinds of objects can have different outcomes.', '一致性要求遵守规则。物件的种类不同，产生的结果可以不同。')},
    {q:B('A draft forbids real contact, then the horse rings a real bell. Which edit repairs the cause?', '草稿不允许马碰动真实物件，后面却写它摇响真铃。怎样修改能补全因果？'),options:[B('Add “suddenly” before the ringing.', '在“铃响了”前面加上“突然”。'),B('Describe the bell as very beautiful.', '说这只铃非常好看。'),B('State earlier that the horse can move real objects.', '在动作之前交代马能碰动真实物件。')],answer:2,explain:B('The earlier rule permits the later contact. “Suddenly” changes timing, not the cause.', '先交代的规则允许后面的接触。“突然”只表示时间上的突变，不能补出原因。')},
    {q:B('Which sentence shows a consequence through a specific detail?', '哪句话用具体细节写出了结果？'),options:[B('The horse felt something unusual.', '马觉得有些不一样。'),B('Its hoof passed through the bell; the clapper stayed still.', '马蹄穿过铃身，铃舌没动。'),B('A very special event happened.', '一件很特别的事情发生了。')],answer:1,explain:B('The still clapper lets readers see the result of failed contact.', '“铃舌没动”让读者看见马无法接触真铃的结果。')},
    {q:B('What should you do after changing a story rule?', '修改故事规则后，还应该做什么？'),options:[B('Check earlier and later actions against the revised rule.', '按修改后的规则核对前后的动作。'),B('Keep every later action without rereading.', '保留后面所有动作，不再回看。'),B('Remove all observed details.', '删去所有观察到的细节。')],answer:0,explain:B('Changing a condition can change several consequences. Check the whole chain of events.', '条件改变后，多处结果可能需要调整。应核对整段事件的因果关系。')},
    {q:B('How should we describe the moving-horse story on this page?', '应当怎样说明本页里马走出画面的故事？'),options:[B('It records an event from Han Gan’s life.', '它记录了韩干生活中的一件事。'),B('It proves what the painted horse was thinking.', '它证明了画中马的想法。'),B('It is an original story prompted by a visible detail.', '它是由画面细节引出的原创故事。')],answer:2,explain:B('A painting can prompt invention. The invention does not become historical evidence.', '绘画能引发想象。虚构出来的内容不能作为历史证据。')}
  ];
  Lab.quiz($('#quiz'),QUIZ,{count:8});
  // Local accessibility additions to the shared quiz, without changing shared files.
  const quiz=$('#quiz');
  quiz.querySelector('.feedback').setAttribute('role','status');
  quiz.querySelector('.feedback').setAttribute('aria-live','polite');
  const markQuizLive=()=>quiz.querySelectorAll('.qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(markQuizLive).observe(quiz,{childList:true,subtree:true});markQuizLive();
  quiz.addEventListener('click',e=>{
    if(e.detail!==0)return;
    if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus();
    else if(e.target.closest('.qnext'))(quiz.querySelector('.opt')||quiz.querySelector('.qnext')).focus();
  });
  B('✅ Correct!','✅ 答对了！');
  B('Next question ▶','下一题 ▶');B('Play again ↺','再来一轮 ↺');
  QUIZ.forEach(q=>B('❌ Not quite. Answer: '+q.options[q.answer].en,'❌ 不对，正确答案：'+q.options[q.answer].zh));
  // Inventory includes the entire fixed bank, not just the currently selected scene or quiz.
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const staticPairs=[...document.querySelectorAll('[data-zh]')]
      .filter(el=>!el.closest('[data-read-live]'))
      .flatMap(el=>[[el.dataset.en || el.textContent,'en'],[el.dataset.zh,'zh']]);
    const placeholders=[...document.querySelectorAll('[data-zh-placeholder]')]
      .flatMap(el=>[[el.placeholder,'en'],[el.dataset.zhPlaceholder,'zh']]);
    const writingExamples=[[$('#editZh').placeholder,'zh'],[$('#editEn').placeholder,'en']];
    Lab.registerPool([...pool.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]),...staticPairs,...placeholders,...writingExamples]);
  }
  Lab.onLang(()=>{renderScene();renderDetail();renderRevision();renderWriting();});
  renderScene();renderDetail();renderRevision();renderWriting();
})();
