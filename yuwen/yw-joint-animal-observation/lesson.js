/* Original teaching scenario. No observation is attributed to the photographer. */
(() => {
 'use strict';
 const pool=[];
 const B=(en,zh)=>{const o={en,zh};pool.push(o);return o;};
 const live=(en,zh)=>({en,zh});
 const $=s=>document.querySelector(s);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const L=o=>Lab.L(o);
 const span=(o,tag='span')=>`<${tag} data-en="${esc(o.en)}" data-zh="${esc(o.zh)}">${esc(L(o))}</${tag}>`;
 const T={
  observers:[B('A · west','A · 西侧'),B('B · east','B · 东侧'),B('C · south','C · 南侧')],
  photoButtons:[B('Whole photo','完整照片'),B('Front legs','前足'),B('Antennae','触角')],
  pauseTour:B('Pause photo tour','暂停照片演示'),playTour:B('Play photo tour','播放照片演示'),
  photoNotes:[
   B('A photograph holds one posture still. Try the detail buttons to inspect the legs and antennae.','照片留住了一个姿态。点细节按钮，看看前足和触角。'),
   B('The front legs fold at their joints. Their visible spines give “spiny front legs” a concrete basis.','前足在关节处折起。照片中能看见刺，可据此写“带刺的前足”。'),
   B('Two slender antennae extend above the head. A still photograph cannot show how often they moved.','头部上方伸出两根细长触角。单张照片无法显示它们摆动了几次。')],
  photoFail:B('The photograph could not load. The simplified drawing shows the general posture; it supplies no observation evidence.','照片未能加载。简图只示意大致姿态，不能充当观察证据。'),
  photoAlt:B('A green European mantis with folded, spiny front legs against a blue sky.','蓝天前，一只绿色欧洲螳螂折着带刺的前足。'),
  sourcePrompt:B('Tap a source tag beneath a passage. Its original note will appear here.','点语句下的来源标签，这里就会显示对应手记。'),
  sourceTitle:B('Original notes for this passage','这段话对应的原始手记'),
  previewTitle:B('This passage now reads','这段话现在写成'),
  unsupported:B('These notes are being checked. A source tag does not make the unchecked wording accurate.','这些手记用于核对。标出来源，不代表初稿的说法已经准确。'),
  supported:B('Read each original note. Check which detail it supports and which conditions belong with it.','逐条看原话，核对它支持的细节，并保留对应的观察条件。'),
  draftWarning:B('Unchecked draft: some claims exceed the notes. Each edit below addresses one passage.','待核对初稿：部分说法超出手记。每项修改处理一段话。'),
  draftPartial:B('Editing in progress. Passages with dashed borders still need checking.','合编中。虚线边框标出的语句仍需核对。'),
  draftDone:B('Revised draft. Source tags preserve the route back to each notebook.','修改完成。来源标签保留了回查各本手记的路径。'),
  originalView:B('Original draft comparison. Your applied edits are kept. Press again to return.','正在对照初稿。已做的修改仍保留，再点一次返回。'),
  emptyLog:B('Apply an edit to see its reason here.','应用一项修改，这里会出现对应理由。'),
  complete:B('★ Four edits applied. The account keeps its uncertainty and names its sources.','★ 四项修改已应用。合编稿保留了不确定处，也标明了来源。'),
  undone:B('The last editing action was undone.','已撤回上次编辑操作。'),
  removed:B('This edit was reversed. The passage shows its unchecked wording again.','已撤回这项修改。对应语句恢复为待核对的初稿。'),
  noUndo:B('There is no editing action to undo yet.','目前没有可撤回的编辑操作。'),
  reset:B('The editing desk is back at its starting state. Your separate writing draft is kept.','合编台已恢复起点。下面自行写作的文字仍保留。'),
  allEdits:B('All four sample edits are now visible. Tap any edit to reverse it.','已显示四项示范修改。再点任一修改，即可撤回该项。'),
  blank:B('Write an account first, or use the sample.','先写一段记录，或填入示范。'),
  loaded:B('The sample replaced the draft in this language. You can revise it now.','示范已填入当前语言的草稿，可以继续修改。'),
  cleared:B('The draft in this language was cleared.','已清空当前语言的草稿。'),
  restored:B('The previous writing in this language was restored.','已恢复当前语言替换前的文字。'),
  noRestore:B('There is no replaced writing to restore yet.','目前没有被替换的文字可恢复。'),
  saved:B('Bilingual notes were prepared for download, including both drafts and the edit reasons.','已准备下载双语记录，包含两种语言的草稿和修改理由。'),
  labels:{photo:B('Photo details','照片细节'),observers:B('Observer notebooks','观察者手记'),edits:B('Draft edits','合编修改'),links:B('Related lessons','相关课程')},
  countTemplate:live('Applied edits: {n} / 4','已应用修改：{n} / 4'),
  wordTemplate:live('{n} words','{n} 字符（不计空白）'),
  sampleTitle:B('Sample account · Teaching scenario','合编示范 · 教学情境'),
  ownTitle:B('Personal draft','自写草稿'),ownReasonsTitle:B('Personal editing reasons','自写修改理由'),reasonsTitle:B('Applied editing reasons','已应用的修改理由')
 };
 const notes=[
  {id:'A1',who:'A',time:'14:00',site:'S1',text:B('A green mantis rested on the rose stem.','月季茎上停着一只绿色螳螂。')},
  {id:'A2',who:'A',time:'14:02',site:'S1',text:B('Its head pointed left in my view.','从我这里看，它的头朝左。')},
  {id:'A3',who:'A',time:'14:03',site:'S1',text:B('I saw its antennae sweep twice.','我看到它的触角摆动了两次。')},
  {id:'B1',who:'B',time:'14:00',site:'S1',text:B('The mantis had its front legs folded.','螳螂的前足折起。')},
  {id:'B2',who:'B',time:'14:02',site:'S1',text:B('Its head pointed right in my view.','从我这里看，它的头朝右。')},
  {id:'B3',who:'B',time:'14:04',site:'S1',text:B('A fly passed. The mantis stayed on the stem.','一只苍蝇飞过，螳螂仍停在茎上。')},
  {id:'C1',who:'C',time:'14:05',site:'S1',text:B('I saw a green mantis on the rose stem.','我在月季茎上看到一只绿色螳螂。')},
  {id:'C2',who:'C',time:'14:06',site:'S2',text:B('I saw a green mantis on a nearby leaf. I noted no identifying mark.','我在旁边的叶片上看到一只绿色螳螂，未记个体标记。')},
  {id:'C3',who:'C',time:'14:04',site:'S1',text:B('My interpretation: “It wanted to befriend the fly.”','我的推测：“它想和苍蝇交朋友。”')}
 ];
 const garden=window.ObservationGarden({B,notes,span,L,esc});
 const edits=[
  {title:B('Combine compatible details','合并互补细节'),hint:B('Bring A1 and B1 into one sourced passage.','把A1与B1的细节放进同一段。'),
   before:B('At 14:00, a green mantis rested on S1’s rose stem.','14:00，S1月季茎上停着一只绿色螳螂。'),
   after:B('At 14:00, A saw a green mantis on S1’s rose stem. B recorded its folded front legs.','14:00，A看到S1月季茎上有一只绿色螳螂；B看到它的前足折起。'),
   refs:['A1','B1'],beforeRefs:['A1'],
   reason:B('Now the passage includes B’s folded-leg detail. A1 and B1 describe the same mantis at 14:00 in this exercise.','现在这段话加上了B看到的前足姿态。练习里，A1、B1描述14:00的同一只螳螂。')},
  {title:B('Separate sightings from animals','区分目击记录与个体'),hint:B('Keep the records; remove the unsupported animal total.','保留目击记录，删去无依据的个体总数。'),
   before:B('Four mantises were present.','这里共有四只螳螂。'),
   after:B('C also recorded sightings at 14:05 in S1 and 14:06 in S2. The individual total is unknown.','C在14:05的S1和14:06的S2也有目击记录。个体总数不确定。'),refs:['A1','B1','C1','C2'],
   reason:B('The sightings are kept. The unsupported total is gone. Both garden stories fit, so four notes cannot establish four animals.','目击记录留下了，无依据的总数删去了。花园里的两种故事都说得通，四条手记无法证明有四只。')},
  {title:B('Retain the disagreement','保留朝向分歧'),hint:B('Attach viewpoints to A2 and B2.','给A2、B2的说法补上观察位置。'),
   before:B('At 14:02, everyone saw its head pointing left.','14:02，所有人都看到它的头朝左。'),
   after:B('At 14:02, A recorded left from the west; B recorded right from the east. Direction needs checking.','14:02，A从西侧记为向左；B从东侧记为向右。朝向待核实。'),refs:['A2','B2'],
   reason:B('Now each direction has its viewpoint beside it. The notes lack a shared compass reference, so keep both accounts.','现在每个方向旁都写明了观察位置。手记缺少统一方位基准，先保留双方说法。')},
  {title:B('Write the visible action','改写为可见动作'),hint:B('Replace C3’s inferred intention with B3’s observation.','用B3的观察替换C3的意图推测。'),
   before:B('At 14:04, it wanted to befriend the fly.','14:04，它想和苍蝇交朋友。'),
   after:B('At 14:04, B saw a fly pass. The mantis stayed on the stem.','14:04，B看到苍蝇飞过，螳螂仍停在茎上。'),refs:['B3','C3'],beforeRefs:['C3'],afterRefs:['B3'],
   reason:B('Now the passage reports what B saw. Staying on the stem cannot tell us whether the mantis wanted a friend.','现在这段话写的是B看见的情况。螳螂留在茎上，无法说明它是否想交朋友。')}
 ];
 const sample=B(
  'On September 18 at 14:00, A saw a green mantis on the rose stem at S1 (A1). B recorded its folded front legs (B1). At 14:02, A recorded left from the west; B recorded right from the east (A2, B2). Direction needs checking. At 14:03, A saw two antenna sweeps (A3). At 14:04, a fly passed; the mantis stayed on the stem (B3). C recorded sightings at S1 at 14:05 and on a leaf at S2 at 14:06 (C1, C2). Without identifying marks, the number of individual mantises remains uncertain. C3’s inferred wish to befriend the fly is excluded because it lacks evidence.',
  '9月18日14:00，A从西侧看到S1月季茎上有一只绿色螳螂（A1）；B从东侧看到它的前足折起（B1）。14:02，A记为头朝左，B记为头朝右，朝向待核实（A2、B2）。14:03，A记下触角摆动两次（A3）。14:04，苍蝇飞过，螳螂仍停在茎上（B3）。C于14:05在S1、14:06在S2叶片上各有一次目击（C1、C2）。这些记录缺少个体标记，无法确定螳螂总数。C3的“想交朋友”缺少依据，未写入。'
 );
 const quiz=[
  {q:B('Which information best helps readers check a shared observation?','哪组信息最有助于核对合编记录？'),options:[B('Observer, time, location, and viewpoint','观察者、时间、地点和观察位置'),B('Only the final writer’s name','只留最后执笔者的姓名'),B('Only the animal’s color','只留动物颜色')],answer:0,explain:B('These conditions show who observed what, when, and from where. They help readers compare accounts.','这些条件交代谁在何时、何处看到了什么，方便读者比较手记。')},
  {q:B('Why can A1 and B1 share one passage?','A1和B1为什么可以合并？'),options:[B('Their details fit the same mantis, time, and place in the scenario','情境中，它们描述同一只螳螂的互补细节'),B('All notes about one species must be merged','同一物种的手记都应该合并'),B('One observer is more reliable by definition','一位观察者必然更可靠')],answer:0,explain:B('A1 contributes color and location. B1 contributes posture. The scenario states that both concern the same mantis.','A1写颜色和位置，B1写姿态。情境明确设定两人看的是同一只螳螂。')},
  {q:B('What do A1, B1, C1, and C2 establish about individual numbers?','A1、B1、C1、C2能确定个体总数吗？'),options:[B('The exact number remains unknown','仍无法确定准确总数'),B('Exactly four mantises','恰好四只'),B('Exactly three mantises','恰好三只')],answer:0,explain:B('Four notes form three time-and-place groups. Repeat sightings remain possible because individual identification is missing.','四条手记按时间和地点分为三组。缺少个体识别信息，重复目击仍有可能。')},
  {q:B('How should the editor handle A2’s “left” and B2’s “right”?','A2写“左”，B2写“右”，应怎样合编？'),options:[B('Keep both with viewpoints and mark direction for checking','保留双方位置，注明朝向待核实'),B('Keep only the first note','只保留先写下的记录'),B('Average them into “straight ahead”','折中写成“朝正前方”')],answer:0,explain:B('Opposite viewpoints can produce different relative directions. The notes cannot establish a shared direction or choose a winner.','相对两侧的观察者可能使用不同的相对方向。现有手记不能确定统一朝向，也无法判定谁对。')},
  {q:B('Which sentence is supported by B3?','哪句话得到B3的支持？'),options:[B('A fly passed; the mantis stayed on the stem','苍蝇飞过，螳螂仍停在茎上'),B('The mantis trusted the fly','螳螂信任苍蝇'),B('The mantis decided to make a friend','螳螂决定交朋友')],answer:0,explain:B('B3 records an event and a visible position. It provides no evidence of trust or a decision.','B3记录了事件和可见位置，没有提供信任或决定的依据。')},
  {q:B('What can this lesson’s real photograph establish?','本课的真实照片能说明什么？'),options:[B('Visible appearance during one exposure','一次曝光中可见的外形'),B('The events in all nine fictional notes','九条虚构手记中的事件'),B('The mantis stayed there for six minutes','螳螂在那里停留六分钟')],answer:0,explain:B('The image shows a single posture. The fictional notes have no connection to the photographed event.','照片展示一个瞬间的姿态。虚构手记与照片中的事件没有关系。')},
  {q:B('A passage uses A1 and B1. Which attribution is appropriate?','一段话同时用了A1和B1，怎样标注来源？'),options:[B('Keep A1 and B1 beside the supported details','在对应细节旁保留A1和B1'),B('Credit only the editor','只署执笔者的姓名'),B('Remove sources after combining','合并后删去来源')],answer:0,explain:B('Each observer contributes a different detail. Keeping both tags allows readers to trace the combined passage.','两位观察者各提供了不同细节。保留两个标签，读者才能回查合编语句。')},
  {q:B('Which follow-up record would help resolve the direction disagreement?','哪种后续记录更有助于核实朝向分歧？'),options:[B('Record the time and head direction using an agreed compass reference','约定方位基准，同时记录时刻与头部朝向'),B('Ask who is more confident','询问谁更有把握'),B('Decide by majority vote','按人数多少表决')],answer:0,explain:B('A shared reference makes directions comparable. Confidence and votes cannot replace a directional observation.','统一方向基准才能比较朝向。信心和票数不能替代朝向记录。')}
 ];
 const sampleReasons=B('1. Combine A1 and B1: both describe the same mantis at the same time and place. Keep both sources.\n2. Replace C3 with B3: B3 records visible behavior. C3 supplies an intention without supporting evidence.','1. 合并A1和B1：两人同时同地观察同一只螳螂。保留双方来源。\n2. 用B3替换C3：B3记下可见行为，C3推测意图却没有依据。');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const state={observer:'A',detail:0,tour:!motion.matches,applied:[false,false,false,false],compare:false,changes:true,source:null,sourceRecord:null,history:[],own:{en:'',zh:''},ownReasons:{en:'',zh:''},previousOwn:{en:[],zh:[]},ownLang:Lab.lang,feedback:null,writeStatus:null};
 let failed=false,tourTimer=null,photoVisible=false;
 const noteMeta=n=>({en:`${n.id} · ${n.time} · ${n.site} · ${T.observers['ABC'.indexOf(n.who)].en}`,zh:`${n.id} · ${n.time} · ${n.site} · ${T.observers['ABC'.indexOf(n.who)].zh}`});
 const count=()=>state.applied.filter(Boolean).length;
 function recordHTML(n){return `<article class="ob-record" data-observer="${n.who}">${span(noteMeta(n),'p').replace('<p ','<p class="ob-meta" ')}${span(n.text,'p')}</article>`;}
 function tourSchedule(){
  clearTimeout(tourTimer);tourTimer=null;
  if(!state.tour||failed||document.hidden||!photoVisible)return;
  tourTimer=setTimeout(()=>{if(!Lab.speaking?.()&&!Lab.speechPaused?.()){state.detail=(state.detail+1)%3;photoRender();}tourSchedule();},4800);
 }
 function photoRender(){
  $('#photo').dataset.detail=state.detail;
  if(!$('#photo-tools').children.length)$('#photo-tools').innerHTML=T.photoButtons.map((o,i)=>`<button type="button" class="ob-btn" data-detail="${i}"></button>`).join('');
  $('#photo-tools').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(state.detail===i));b.innerHTML=span(T.photoButtons[i]);});
  $('#photo-note').innerHTML=span(failed?T.photoFail:T.photoNotes[state.detail]);
  $('#mantis-photo').alt=L(T.photoAlt);
  $('#photo-note').setAttribute('aria-live',state.tour?'off':'polite');
  $('#photo-tour').innerHTML=span(state.tour?T.pauseTour:T.playTour);
  $('#photo-tour').setAttribute('aria-pressed',String(state.tour));
  $('#photo-tour').disabled=failed;
 }
 function notebookRender(){
  $('#observer-tabs').innerHTML=T.observers.map((o,i)=>`<button type="button" class="ob-btn" data-who="${'ABC'[i]}" aria-pressed="${state.observer==='ABC'[i]}"><i class="ob-tab-dot" aria-hidden="true"></i>${span(o)}</button>`).join('');
  $('#notes').innerHTML=notes.filter(n=>n.who===state.observer).map(recordHTML).join('');
 }
 function sourceRender(){
  const el=$('#source-preview');
  if(state.source===null){el.innerHTML=span(T.sourcePrompt,'p');return;}
  const e=edits[state.source],on=state.applied[state.source]&&!state.compare;
  el.innerHTML=span(T.sourceTitle,'strong')+span(on?T.supported:T.unsupported,'p')+e.refs.map(id=>recordHTML(notes.find(n=>n.id===id)).replace('class="ob-record"','class="ob-record'+(state.sourceRecord===id?' chosen':'')+'"')).join('');
 }
 function draftRender(){
  $('#edit-count').textContent=L(T.countTemplate).replace('{n}',count());
  $('#draft-label').innerHTML=span(state.compare?T.originalView:count()===4?T.draftDone:count()?T.draftPartial:T.draftWarning);
  $('#compare').setAttribute('aria-pressed',String(state.compare));
  $('#changes').setAttribute('aria-pressed',String(state.changes));
  $('#draft').innerHTML=[0,2,3,1].map(i=>{const e=edits[i];
   const on=state.applied[i]&&!state.compare,refs=on?(e.afterRefs||e.refs):(e.beforeRefs||e.refs);
   return `<article class="ob-clause${on?'':' unchecked'}">${on&&state.changes?span(e.before,'del'):''}<p>${span(on?e.after:e.before,on?'ins':'span')}</p><div>${refs.map(id=>`<button type="button" class="ob-ref" data-source="${i}" data-note="${id}" aria-label="${esc(L(T.sourceTitle))} ${id}" aria-controls="source-preview">↳ ${id}</button>`).join('')}</div></article>`;
  }).join('');
  $('#edit-controls').innerHTML=edits.map((e,i)=>`<button type="button" class="ob-op" data-edit="${i}" aria-pressed="${state.applied[i]}"><span class="ob-num" aria-hidden="true">${i+1}</span><span>${span(e.title,'b')}${span(e.hint,'small')}</span><span class="ob-check" aria-hidden="true">${state.applied[i]?'✓':'+'}</span></button>${state.source===i?`<div class="ob-mini-preview" role="status">${span(state.compare?T.originalView:T.previewTitle,'strong')}${span(state.applied[i]&&!state.compare?e.after:e.before,'p')}${span(state.applied[i]&&!state.compare?e.reason:T.unsupported,'p')}</div>`:''}`).join('');
  $('#edit-log').innerHTML=count()?edits.filter((e,i)=>state.applied[i]).map(e=>span(e.reason,'li')).join(''):span(T.emptyLog,'li');
  $('#completion').innerHTML=count()===4?span(T.complete):'';
  $('#edit-feedback').innerHTML=state.feedback?span(state.feedback):'';
  sourceRender();
 }
 function writingRender(){
  $('#sample-account').innerHTML=span(sample,'p');
  $('#own-account').value=state.own[Lab.lang];state.ownLang=Lab.lang;wordCount();
  $('#own-reasons').value=state.ownReasons[Lab.lang];
  $('#restore-own').disabled=!state.previousOwn[Lab.lang].length;
  $('#write-status').innerHTML=state.writeStatus?span(state.writeStatus):'';
 }
 function wordCount(){const text=state.own[Lab.lang];const n=Lab.lang==='zh'?Array.from(text.replace(/\s/g,'')).length:(text.trim()?text.trim().split(/\s+/).length:0);$('#word-count').textContent=L(T.wordTemplate).replace('{n}',n);}
 function render(){photoRender();notebookRender();draftRender();writingRender();
  $('#photo-tools').setAttribute('aria-label',L(T.labels.photo));$('#observer-tabs').setAttribute('aria-label',L(T.labels.observers));$('#edit-controls').setAttribute('aria-label',L(T.labels.edits));$('.ob-links').setAttribute('aria-label',L(T.labels.links));
 }
 function snapshot(){state.history.push(state.applied.slice());if(state.history.length>60)state.history.shift();}
 function focusEdit(i){$('#edit-controls [data-edit="'+i+'"]').focus({preventScroll:true});}
 Lab.ready(()=>{
  garden.init();
  $('#photo-tools').addEventListener('click',e=>{const b=e.target.closest('[data-detail]');if(!b)return;state.tour=false;state.detail=+b.dataset.detail;photoRender();tourSchedule();$('#photo-tools [data-detail="'+state.detail+'"]').focus({preventScroll:true});});
  $('#photo-tour').onclick=()=>{state.tour=!state.tour;photoRender();tourSchedule();};
  $('#photo-tools').addEventListener('focusin',()=>{state.tour=false;$('#photo-tour').innerHTML=span(T.playTour);$('#photo-tour').setAttribute('aria-pressed','false');$('#photo-note').setAttribute('aria-live','polite');tourSchedule();});
  new IntersectionObserver(entries=>{photoVisible=entries[0].isIntersecting;tourSchedule();},{threshold:.15}).observe($('#photo'));
  document.addEventListener('visibilitychange',tourSchedule);
  motion.addEventListener('change',()=>{if(motion.matches)state.tour=false;photoRender();tourSchedule();});
  $('#observer-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-who]');if(!b)return;state.observer=b.dataset.who;notebookRender();$('#observer-tabs [data-who="'+state.observer+'"]').focus({preventScroll:true});});
  $('#edit-controls').addEventListener('click',e=>{const b=e.target.closest('[data-edit]');if(!b)return;const i=+b.dataset.edit;snapshot();state.applied[i]=!state.applied[i];state.compare=false;state.source=i;state.sourceRecord=null;state.feedback=state.applied[i]?edits[i].reason:T.removed;draftRender();focusEdit(i);});
  $('#draft').addEventListener('click',e=>{const b=e.target.closest('[data-source]');if(!b)return;state.source=+b.dataset.source;state.sourceRecord=b.dataset.note;draftRender();$('#source-preview').focus();});
  $('#changes').onclick=()=>{state.changes=!state.changes;draftRender();};
  $('#compare').onclick=()=>{state.compare=!state.compare;draftRender();};
  $('#sample-edits').onclick=()=>{snapshot();state.applied=[true,true,true,true];state.compare=false;state.feedback=T.allEdits;draftRender();};
  $('#undo').onclick=()=>{const previous=state.history.pop();if(previous){state.applied=previous;state.compare=false;state.feedback=T.undone;}else state.feedback=T.noUndo;draftRender();};
  $('#reset').onclick=()=>{state.applied=[false,false,false,false];state.compare=false;state.changes=true;state.source=null;state.sourceRecord=null;state.observer='A';state.detail=0;state.tour=false;state.history=[];state.feedback=T.reset;render();tourSchedule();};
  $('#own-account').addEventListener('input',e=>{state.own[state.ownLang]=e.target.value;state.writeStatus=null;$('#write-status').textContent='';wordCount();});
  $('#own-reasons').addEventListener('input',e=>{state.ownReasons[state.ownLang]=e.target.value;state.writeStatus=null;$('#write-status').textContent='';});
  const saveWriting=()=>{const history=state.previousOwn[Lab.lang];history.push({account:state.own[Lab.lang],reasons:state.ownReasons[Lab.lang]});if(history.length>20)history.shift();};
  $('#load-sample').onclick=()=>{if(state.own[Lab.lang]!==L(sample)||state.ownReasons[Lab.lang]!==L(sampleReasons))saveWriting();state.own[Lab.lang]=L(sample);state.ownReasons[Lab.lang]=L(sampleReasons);state.writeStatus=T.loaded;writingRender();};
  $('#clear-own').onclick=()=>{if(state.own[Lab.lang]||state.ownReasons[Lab.lang])saveWriting();state.own[Lab.lang]='';state.ownReasons[Lab.lang]='';state.writeStatus=T.cleared;writingRender();};
  $('#restore-own').onclick=()=>{const old=state.previousOwn[Lab.lang].pop();if(old){state.own[Lab.lang]=old.account;state.ownReasons[Lab.lang]=old.reasons;state.writeStatus=T.restored;}else state.writeStatus=T.noRestore;writingRender();};
  $('#read-own').onclick=()=>{const text=[state.own[Lab.lang],state.ownReasons[Lab.lang]].filter(s=>s.trim()).join('\n');if(text)Lab.speak(text,{live:true});else{state.writeStatus=T.blank;writingRender();}};
  $('#download').onclick=()=>{
   const exportText=['Teaching scenario / 教学情境','',T.sampleTitle.en,sample.en,'',T.sampleTitle.zh,sample.zh,'',T.ownTitle.en,state.own.en,T.ownReasonsTitle.en,state.ownReasons.en,'',T.ownTitle.zh,state.own.zh,T.ownReasonsTitle.zh,state.ownReasons.zh,'',T.reasonsTitle.en,...edits.filter((e,i)=>state.applied[i]).map(e=>e.reason.en),'',T.reasonsTitle.zh,...edits.filter((e,i)=>state.applied[i]).map(e=>e.reason.zh)].join('\n');
   const url=URL.createObjectURL(new Blob(['\uFEFF'+exportText],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='shared-animal-observation.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);state.writeStatus=T.saved;writingRender();
  };
  $('#mantis-photo').addEventListener('error',()=>{failed=true;state.tour=false;$('#mantis-photo').hidden=true;photoRender();tourSchedule();});
  if($('#mantis-photo').complete&&!$('#mantis-photo').naturalWidth){failed=true;state.tour=false;$('#mantis-photo').hidden=true;}
  Lab.quiz($('#quiz-box'),quiz,{count:8});
  const questionText=$('#quiz-box .qtext'),quizExplanation=$('#quiz-box .explain');
  questionText.tabIndex=-1;quizExplanation.tabIndex=-1;$('#quiz-box .feedback').setAttribute('role','status');
  $('#quiz-box').addEventListener('click',e=>{
   if(e.target.closest('.opt')&&quizExplanation.textContent)quizExplanation.focus();
   else if(e.target.closest('.qnext'))questionText.focus();
  });
  const quizLive=()=>$('#quiz-box').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(quizLive).observe($('#quiz-box'),{childList:true,subtree:true});quizLive();
  Lab.onLang(render);
  render();
 });
 // Fixed alternate views, every notebook, and the entire shuffled quiz pool.
 // Fixed record metadata and non-paragraph diagrams are teaching text too.
 // Live counts and user writing are deliberately excluded.
 if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  const quizFeedback=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(q=>({en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh}))];
  Lab.registerPool([...pool,...notes.map(noteMeta),...quizFeedback].flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
  Lab.readAll(()=>Array.from(document.querySelectorAll('[data-zh],[data-zh-html]')).filter(el=>!el.closest('[data-read-live]')).flatMap(el=>[
   [(el.dataset.enHtml||el.dataset.en||el.textContent).replace(/<br\s*\/?\s*>/gi,' ').replace(/<[^>]*>/g,''),'en'],
   [(el.dataset.zhHtml||el.dataset.zh||'').replace(/<br\s*\/?\s*>/gi,' ').replace(/<[^>]*>/g,''),'zh']
  ]).concat(Array.from(document.querySelectorAll('[data-zh-placeholder]')).flatMap(el=>[[el.dataset.enPh||el.placeholder,'en'],[el.dataset.zhPlaceholder,'zh']])));
 }
})();
