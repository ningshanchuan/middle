(() => {
'use strict';
const { $, $$, L } = Lab;
const inventory = new Map();
const b = (en, zh) => { const value = {en, zh}; inventory.set(en + '\u0000' + zh, value); return value; };
const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text = value => esc(L(value));
const T = {
 mantisKey:b('1 · Head   2 · Bent forelegs','1 · 头部　2 · 弯曲的前足'),
 cicadaKey:b('1 · Body   2 · Small ant','1 · 身体　2 · 小蚂蚁'),
 modeHint:b('Switch to Compare or Literary to annotate a phrase.','切到“两层对照”或“文学表达”可批注词语。'),
 ready:b('Notes and rewrites are ready to edit.','可以批注词语，也可以改写动作。'),
 reset:b('Notes and rewrites reset.','批注和改写已重置。'),
 used:b('Model rewrite added. You can edit it below.','已填入参考改写，可在下方修改。'),
 cleared:b('Rewrite cleared.','改写已清空。'),
 noted:b('Action note attached to the selected phrase.','动作笔记已附到选中的词语旁。'),
 removed:b('Action note removed.','动作笔记已移除。'),
 play:b('▶ Play sequence','▶ 播放动作'), pause:b('Ⅱ Pause sequence','Ⅱ 暂停动作'),
 speciesLabel:b('Choose insect','选择昆虫'), lensLabel:b('Reading lens','阅读视角'),
 artTitle:b('An insect on a branch','树枝上的昆虫'),
 artDesc:b('A simplified illustration of body position and visible movement.','昆虫姿态与可见动作的简化示意图。'),
 source:b('Source phrases','原书短语'), locator:b('Find the edition and pages below ↓','查看下方版本与页码 ↓'), read:b('🔊 Read source phrases','🔊 朗读原书短语'),
 literary:b('Literary wording · lesson-authored','文学表达 · 本页编写'), observation:b('Observation rewrite · lesson-authored','动作改写 · 本页编写'),
 tap:b('Tap an underlined phrase to inspect its meaning.','点击带下划线的词语，查看它的含义。'),
 attach:b('Attach a visible-action note','附上可见动作笔记'),
 attached:b('Attached action note','已附动作笔记'), attachedTo:b('Phrase','对应词语'),
 noNote:b('Choose an action below to attach it to the selected phrase.','选择下方动作，附在当前词语旁。'),
 draft:b('My observation-only rewrite','我的动作改写'),
 use:b('Use the model rewrite','填入参考改写'), clear:b('Clear rewrite','清空改写'),
 remove:b('Remove action note','移除动作笔记'),
 draftHint:b('Record the movement. Leave motives uncertain.','写下动作，对动机保留判断。'),
 zoom:b('Enlarge forelegs ×2','放大前足 ×2'), unzoom:b('Restore full photo','还原完整照片'),
 photoAlt:b('A green European mantis with folded, spined forelegs.','一只绿色欧洲螳螂，弯曲的前足上排列着尖刺。'),
 editionHint:b('Translator · publisher · year · passage titles · pages','译者 · 出版社 · 出版年 · 篇名 · 页码'),
 compareHint:b('Cicada: action and wording. Mantis: action and wording. Explain their different effects.','蝉的动作与用语；螳螂的动作与用语。比较表达效果。'),
 comparison:b('The cicada raises its body; “kindly” adds human generosity. The mantis raises its forelegs; “praying” adds a human action. Both word choices give the insects human qualities. These movements alone leave their intentions uncertain.','蝉抬高身体，“好心地”赋予它人的善意。螳螂抬起前足，“祈祷”赋予它人的行为。两处拟人都把昆虫写得像人。仅凭这些动作，仍难确定它们的意图。')
};
const DATA = [
 {
 id:'cicada', name:b('Cicada','蝉'), location:b('Chapter I · printed p. 11','第一章 · 原印本第11页'), hash:'pb11',
 anchor:b('good-naturedly raises himself on his legs','好心地用足撑高身体'),
 sceneHeading:b('A passage under the body','身体下方出现空隙'),
 captions:[b('The cicada rests on the branch. A small visitor approaches.','蝉停在树枝上。一只小昆虫靠近。'),b('Its body rises above the branch. The space below increases.','蝉撑高身体，身下的空隙变大。'),b('An ant passes underneath. The sequence shows movement and position.','一只蚂蚁从身下通过。示意图呈现动作和位置。')],
 sentence:[b('The cicada ','蝉'),b('kindly ','好心地'),b('raises its body ','抬高身体，'),b('to make way.','给来客让路。')],
 targets:[1,3],
 explanations:[
 b('“Kindly” gives the movement human generosity. This is personification.','“好心地”把人的善意赋予这个动作，运用了拟人。'),
 b('“To make way” supplies a purpose. The action alone leaves that purpose uncertain.','“给来客让路”补上了目的。仅凭动作还难确定这个目的。')],
 headings:[b('Personification: a human quality','拟人：赋予人的品性'),b('Inference: a proposed purpose','推断：解释动作的目的')],
 notes:[b('The body rises above the branch.','身体高于树枝，身下空隙变大。'),b('An ant passes underneath.','一只蚂蚁从身体下方通过。')],
 rewrite:b('The cicada raises its body. A small ant passes underneath.','蝉用足撑高身体。一只小蚂蚁从它身下通过。'),
 effect:b('The rewrite keeps movement and sequence. The friendly tone becomes weaker.','改写保留了动作与先后关系，亲切的口吻减弱了。')
 },
 {
 id:'mantis', name:b('Mantis','螳螂'), location:b('Chapter VI · printed pp. 114–115','第六章 · 原印本第114—115页'), hash:'pb114',
 anchor:b('a gesture of invocation','祈祷的姿态'),context:b('she inspects and examines','它察看、端详'),
 sceneHeading:b('Forelegs held in front','前足举在身体前方'),
 captions:[b('The mantis holds its bent forelegs in front of its body.','螳螂弯曲的前足举在身体前方。'),b('Its head turns. Track the change in direction.','螳螂转动头部。留意朝向的变化。'),b('Its forelegs lift. “Praying” is a human reading of this pose.','螳螂抬起前足。“祈祷”是对这个姿态的人化表达。')],
 sentence:[b('The mantis ','螳螂'),b('lifts its forelegs ','抬起前足，'),b('as though praying.','像在祈祷。')],
 targets:[1,2],
 explanations:[
 b('“Lifts its forelegs” identifies a visible action. Check the position before and after.','“抬起前足”写出可见的动作，可以比较前后的位置。'),
 b('“Praying” assigns a human action to the pose. The source’s “invocation” names that human activity.','“祈祷”把人的行为赋予这个姿态。原书的“invocation”也指这种人的活动。')],
 headings:[b('Observation: a visible movement','观察：可见的动作'),b('Personification: a human action','拟人：赋予人的行为')],
 notes:[b('The forelegs are bent in front of the body.','前足弯曲，举在身体前方。'),b('The head changes direction.','头部改变朝向。')],
 rewrite:b('The mantis holds its bent forelegs in front of its body. Its head turns.','螳螂弯曲的前足举在身体前方。它转动头部。'),
 effect:b('The rewrite gives positions and movement. The resemblance to a human worshipper becomes weaker.','改写写明位置和动作，像人在祈祷的意味减弱了。')
 }
];
DATA.forEach(d=>{
 d.fullSentence=b(d.sentence.map(s=>s.en).join(''),d.sentence.map(s=>s.zh).join(''));
 d.sourceSpoken=b(d.anchor.en+(d.context?'. '+d.context.en:''),d.anchor.zh+(d.context?'。'+d.context.zh:''));
 d.attachedLabels=d.targets.map(i=>b('Phrase: '+d.sentence[i].en,'对应词语：'+d.sentence[i].zh));
});
const QUIZ = [
 {q:b('Which sentence records a visible action?','哪一句记录了可见的动作？'),options:[b('The mantis is planning a trick.','螳螂正在谋划计策。'),b('The mantis turns its head.','螳螂转动头部。'),b('The mantis feels proud.','螳螂感到自豪。')],answer:1,explain:b('A change in head direction can be observed. Plans and pride require further evidence.','头部朝向的变化可以观察。计策和自豪感需要更多证据。')},
 {q:b('What does “kindly” add to the cicada’s movement?','“好心地”给蝉的动作添加了什么？'),options:[b('An exact body measurement','精确的体长数据'),b('A human quality of generosity','人的善意'),b('A date of observation','观察日期')],answer:1,explain:b('The word gives a human quality to the insect. It shapes the reader’s impression.','这个词赋予昆虫人的品性，影响读者对它的印象。')},
 {q:b('Which rewrite keeps the action while removing an attributed motive?','哪一种改写保留动作，删去了推测的动机？'),options:[b('It kindly helps its friends.','它好心帮助朋友。'),b('It is a generous host.','它是慷慨的主人。'),b('It raises its body; an ant passes below.','它抬高身体，蚂蚁从下方通过。')],answer:2,explain:b('The rewrite names movement and sequence. It leaves the insect’s purpose uncertain.','改写写出了动作和先后关系，对昆虫的目的保留判断。')},
 {q:b('“Its forelegs fold like a pocketknife” mainly compares what?','“前足像折叠的小刀”主要比较什么？'),options:[b('Shape and movement','形状和动作'),b('Human kindness','人的善意'),b('An insect’s beliefs','昆虫的信念')],answer:0,explain:b('A shared shape supports this comparison. It does not give the insect a human intention.','形状的相似支持这一比喻；句子没有赋予昆虫人的意图。')},
 {q:b('What can this modern mantis photo support?','这张现代螳螂照片能支持哪种说明？'),options:[b('The exact sequence Fabre witnessed','法布尔当年观察的完整过程'),b('A description of visible foreleg spines','对前足上可见尖刺的描述'),b('A claim that the mantis is praying','螳螂正在祈祷的判断')],answer:1,explain:b('The photo shows structure. It cannot establish a historical sequence or an inner intention.','照片呈现外形结构，无法证明历史过程或内心意图。')},
 {q:b('How should you locate the cicada passage in another Chinese edition?','换一本中文译本，怎样查找蝉的这段文字？'),options:[b('Assume its Chapter I matches the English selection.','认定其第一章与英译选集相同。'),b('Use the English book’s printed page 11 directly.','直接翻到英译本标出的第11页。'),b('Check the edition, then match the title and event.','记录版本，再按篇名和情节查找。')],answer:2,explain:b('Selections and pagination differ. Chapter numbers belong to the named edition.','选篇和页码可能不同。章序只对应具体版本。')},
 {q:b('What makes a useful comparison of the two accounts?','哪一种比较能把两段文字说清楚？'),options:[b('Cite one movement and one word choice for each insect.','各举一个动作和一处用语，说明作用。'),b('Give both insects the same actions.','给两种昆虫安排相同动作。'),b('Call every action word personification.','把所有动作词都叫作拟人。')],answer:0,explain:b('Pair each species with its own evidence. Explain how the wording affects its portrayal.','证据要对应各自的昆虫，再说明用语如何影响形象。')},
 {q:b('Why can “it kindly makes way” involve two levels?','为什么“它好心地让路”可以有两个分析层次？'),options:[b('It measures both speed and length.','它同时测量了速度和长度。'),b('It infers a purpose and assigns human generosity.','它推测目的，也赋予人的善意。'),b('It proves insects think exactly like people.','它证明昆虫与人的想法完全相同。')],answer:1,explain:b('Inference explains a possible purpose. Personification supplies a human quality. A phrase can do both.','推断解释可能的目的；拟人赋予人的品性。一句话可以兼有这两层。')}
];
const freshNotes = () => ({cicada:{selected:0,note:null,anchor:0,drafts:{en:'',zh:''}},mantis:{selected:1,note:null,anchor:1,drafts:{en:'',zh:''}}});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const state = {species:'mantis',pose:0,playing:!reduced.matches,visible:true,lens:'compare',notes:freshNotes(),edition:{en:'',zh:''},comparison:{en:'',zh:''},zoom:false,status:T.ready};
let timer = null;
const accountData = id => DATA.find(d=>d.id===id);
function setText(el, value){ el.textContent=L(value); }
function renderScene(){
 const data=accountData(state.species),isMantis=state.species==='mantis';
 $('#mantisDrawing').style.display=isMantis?'':'none';
 $('#cicadaDrawing').style.display=isMantis?'none':'';
 $('#mantisLabels').style.display=isMantis?'':'none';$('#cicadaLabels').style.display=isMantis?'none':'';
 setText($('#diagramKey'),isMantis?T.mantisKey:T.cicadaKey);
 // SVG hidden attributes are inconsistent across browsers; display is explicit.
 $('#cicadaDrawing').removeAttribute('hidden');
 $('#mantisHead').style.transform=state.pose===1?'rotate(-17deg)':'rotate(0deg)';
 $('#forelegs').style.transform=state.pose===2?'rotate(43deg)':'rotate(0deg)';
 $('#cicadaBody').style.transform=state.pose===0?'translateY(0)':'translateY(-21px)';
 $('#ant').style.transform=state.pose===2?'translateX(83px)':'translateX(0)';
 setText($('#sceneSpecies'),data.name);setText($('#sceneHeading'),data.sceneHeading);setText($('#sceneCaption'),data.captions[state.pose]);
 $('#frame').textContent=Lab.lang==='zh'?`动作 ${state.pose+1} / 3`:`Frame ${state.pose+1} / 3`;
 $('#pose').value=state.pose;
 $('#pose').setAttribute('aria-valuetext',L(data.captions[state.pose]));
 setText($('#play'),state.playing?T.pause:T.play);
 $('#scene').classList.toggle('running',state.playing&&state.visible&&!document.hidden);
 $$('#speciesControls button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.species===state.species)));
 $('#speciesControls').setAttribute('aria-label',L(T.speciesLabel));
 setText($('#artTitle'),T.artTitle);setText($('#artDesc'),T.artDesc);
}
function schedule(){
 clearInterval(timer);timer=null;
 if(state.playing&&state.visible&&!document.hidden){timer=setInterval(()=>{state.pose=(state.pose+1)%3;renderScene()},3300)}
}
function pause(){state.playing=false;schedule();}
const icons={
 cicada:'<ellipse cx="26" cy="29" rx="8" ry="17"/><path d="M22 17Q2 30 15 43L25 24M28 17Q48 30 35 43L25 24M20 30 9 32M30 30 41 32"/><circle cx="25" cy="13" r="7"/>',
 mantis:'<path d="M35 42 25 28 17 13 9 14 14 7 20 11M26 28 19 34 15 44M28 30 39 32 44 44M21 19 15 25 6 24 10 31M14 8 8 2M18 9 23 2"/><path d="M26 27Q42 31 42 42Q31 40 26 27Z"/>'
};
function renderAccounts(focus){
 $('#lensControls').setAttribute('aria-label',L(T.lensLabel));
 $$('#lensControls button').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lens===state.lens)));
 $('#accounts').innerHTML=DATA.map(data=>{
  const n=state.notes[data.id],selectedIndex=data.targets[n.selected];
  const sentence=data.sentence.map((part,index)=>data.targets.includes(index)?`<button type="button" class="phrase" data-phrase="${data.targets.indexOf(index)}" data-account="${data.id}" aria-pressed="${index===selectedIndex}" id="${data.id}-phrase-${data.targets.indexOf(index)}">${text(part)}</button>`:text(part)).join('');
  return `<article class="account" id="account-${data.id}">
  <div class="account-heading"><svg class="insect-icon" viewBox="0 0 50 50" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[data.id]}</svg><div><h3>${text(data.name)}</h3><p class="fine">${text(data.location)}</p></div></div>
  <div class="source-phrase"><strong>${text(T.source)}</strong><q>${text(data.anchor)}</q>${data.context?`<q>${text(data.context)}</q>`:''}<a href="#edition">${text(T.locator)}</a><button class="read-source" type="button" data-read-source="${data.id}">${text(T.read)}</button></div>
  <div class="sentence-box literary-version" ${state.lens==='observation'?'hidden':''}><strong class="label">${text(T.literary)}</strong><div class="sentence" data-read-para="${esc(JSON.stringify([L(data.fullSentence)]))}">${sentence}</div><p class="fine">${text(T.tap)}</p></div>
  <div class="sentence-box observation-version" ${state.lens==='literary'?'hidden':''}><strong class="label">${text(T.observation)}</strong><p class="sentence">${text(data.rewrite)}</p><p class="fine">${text(data.effect)}</p></div>
  ${state.lens==='observation'?`<p class="fine">${text(T.modeHint)}</p>`:''}<div class="annotation" ${state.lens==='observation'?'hidden':''}><h4>${text(data.headings[n.selected])}</h4><p>${text(data.explanations[n.selected])}</p><strong class="fine">${text(T.attach)}</strong><div class="note-choices">${data.notes.map((note,i)=>`<button type="button" data-note="${i}" data-account="${data.id}" id="${data.id}-note-${i}" aria-pressed="${n.note===i&&n.anchor===n.selected}">${text(note)}</button>`).join('')}</div>
  ${n.note===null?`<p class="fine">${text(T.noNote)}</p>`:`<div class="attached"><strong>${text(T.attached)}</strong><p>${text(data.notes[n.note])}</p><p class="fine">${text(data.attachedLabels[n.anchor])}</p><button data-remove="${data.id}" type="button">${text(T.remove)}</button></div>`}</div>
  <label for="${data.id}-draft">${text(T.draft)}</label><textarea id="${data.id}-draft" data-draft="${data.id}" data-read-live rows="3" placeholder="${text(T.draftHint)}"></textarea><div class="draft-actions"><button data-use="${data.id}" type="button" id="${data.id}-use">${text(T.use)}</button><button data-clear="${data.id}" type="button" id="${data.id}-clear">${text(T.clear)}</button></div></article>`;
 }).join('');
 DATA.forEach(d=>{$(`#${d.id}-draft`).value=state.notes[d.id].drafts[Lab.lang]});
 const count=DATA.filter(d=>state.notes[d.id].note!==null).length;
 $('#attachedCount').textContent=Lab.lang==='zh'?`已附动作笔记：${count} / 2 份记录`:`Action notes attached: ${count} / 2 accounts`;
 if(focus)document.getElementById(focus)?.focus({preventScroll:true});
 setText($('#workshopStatus'),state.status);
 window.LabPinyin?.annotate($('#accounts'));
}
$('#speciesControls').addEventListener('click',e=>{
 const button=e.target.closest('button[data-species]');if(!button)return;
 state.species=button.dataset.species;state.pose=0;renderScene();schedule();
});
$('#stepScene').addEventListener('click',()=>{pause();state.pose=(state.pose+1)%3;renderScene()});
 // Native range input supports touch and keys. Cancelled gestures restore their starting pose.
 let gesture=null;
 $('#pose').addEventListener('pointerdown',e=>{gesture={id:e.pointerId,pose:state.pose};pause();renderScene()});
 $('#pose').addEventListener('pointerup',()=>{gesture=null});
 $('#pose').addEventListener('pointercancel',()=>{if(gesture){state.pose=gesture.pose;gesture=null;pause();renderScene()}});
 $('#pose').addEventListener('lostpointercapture',()=>{if(gesture){state.pose=gesture.pose;gesture=null;pause();renderScene()}});
 $('#pose').addEventListener('input',e=>{pause();state.pose=+e.target.value;renderScene()});
$('#play').addEventListener('click',()=>{state.playing=!state.playing;schedule();renderScene()});
$('#readScene').addEventListener('click',()=>{pause();renderScene();Lab.speak(L(accountData(state.species).captions[state.pose]))});
$('#replay').addEventListener('click',()=>{state.pose=0;state.playing=!reduced.matches;schedule();renderScene()});
$('#lensControls').addEventListener('click',e=>{const button=e.target.closest('button[data-lens]');if(button){state.lens=button.dataset.lens;renderAccounts()}});
$('#accounts').addEventListener('input',e=>{if(e.target.matches('[data-draft]'))state.notes[e.target.dataset.draft].drafts[Lab.lang]=e.target.value});
$('#accounts').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.dataset.readSource){Lab.speak(L(accountData(el.dataset.readSource).sourceSpoken))}
 else if(el.dataset.phrase!==undefined){state.notes[el.dataset.account].selected=+el.dataset.phrase;renderAccounts(el.id)}
 else if(el.dataset.note!==undefined){const n=state.notes[el.dataset.account];n.note=+el.dataset.note;n.anchor=n.selected;state.status=T.noted;renderAccounts(el.id)}
 else if(el.dataset.remove){state.notes[el.dataset.remove].note=null;state.status=T.removed;renderAccounts(`${el.dataset.remove}-note-0`)}
 else if(el.dataset.use){const id=el.dataset.use;state.notes[id].drafts[Lab.lang]=L(accountData(id).rewrite);$(`#${id}-draft`).value=state.notes[id].drafts[Lab.lang];state.status=T.used;setText($('#workshopStatus'),state.status)}
 else if(el.dataset.clear){const id=el.dataset.clear;state.notes[id].drafts[Lab.lang]='';$(`#${id}-draft`).value='';state.status=T.cleared;setText($('#workshopStatus'),state.status)}
});
$('#resetWorkshop').addEventListener('click',()=>{state.notes=freshNotes();state.lens='compare';state.status=T.reset;renderAccounts()});
$('#zoom').addEventListener('click',()=>{state.zoom=!state.zoom;renderPhoto()});
function renderPhoto(){
 $('#photoWindow').classList.toggle('zoom',state.zoom);setText($('#zoom'),state.zoom?T.unzoom:T.zoom);
 $('#zoom').setAttribute('aria-pressed',String(state.zoom));$('#mantisPhoto').alt=L(T.photoAlt);
}
$('#mantisPhoto').addEventListener('error',()=>{$('#mantisPhoto').hidden=true;$('#photoFallback').hidden=false;$('#zoom').disabled=true});
['edition','comparison'].forEach(key=>{
 const el=$('#'+(key==='edition'?'editionNote':'comparisonNote'));
 el.addEventListener('input',()=>{state[key][Lab.lang]=el.value});
});
$('#exampleCompare').addEventListener('click',()=>{state.comparison[Lab.lang]=L(T.comparison);$('#comparisonNote').value=state.comparison[Lab.lang]});
$('#clearCompare').addEventListener('click',()=>{state.comparison[Lab.lang]='';$('#comparisonNote').value=''});
function render(){
 renderScene();renderAccounts();renderPhoto();
 $('#editionNote').placeholder=L(T.editionHint);$('#comparisonNote').placeholder=L(T.compareHint);
 $('#editionNote').value=state.edition[Lab.lang];$('#comparisonNote').value=state.comparison[Lab.lang];
}
document.addEventListener('visibilitychange',()=>{schedule();renderScene()});
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;schedule();$('#scene').classList.toggle('running',state.playing&&state.visible)},{threshold:.1}).observe($('#scene'))}
reduced.addEventListener('change',()=>{if(reduced.matches){pause();renderScene()}});
Lab.quiz($('#quiz'),QUIZ,{count:8});
// Shared quiz scores are live values. Keep feedback and the next keyboard step accessible.
$('#quiz .feedback').setAttribute('role','status');
$('#quiz').addEventListener('click',e=>{if(e.target.closest('.qnext'))($('#quiz .opt')||$('#quiz .qnext')).focus({preventScroll:true})});
new MutationObserver(()=>{const score=$('#quiz .qtext [data-noread]');if(score&&!$('#quiz .opts button'))score.setAttribute('data-read-live','')}).observe($('#quiz'),{childList:true,subtree:true});
// Include closed reading notes and the image fallback, as well as visible teaching text.
// Capture the English HTML before the shared runtime applies its first translation.
const staticRows=[];
$$('header [data-zh],main [data-zh],header [data-zh-html],main [data-zh-html]').forEach(el=>{
 if(el.closest('[data-read-live]'))return;
 const copy=document.createElement('div');
 copy.innerHTML=el.dataset.zhHtml||'';
 const en=el.textContent.trim(),zh=el.dataset.zh||copy.textContent.trim();
 if(en&&zh)staticRows.push([en,'en'],[zh,'zh']);
});
// The reader speaks each credit/locator block as a whole. Register the actual
// rendered blocks, including both languages, rather than only their child spans.
const compositeRows=[];
[$('#photo figcaption'),...$$('.locator p').filter(el=>el.querySelector('b'))].forEach(el=>{
 const host=document.createElement('div');host.className=el.parentElement.className;
 host.style.cssText='position:absolute;left:-10000px;top:0;width:600px';
 document.body.appendChild(host);
 try{
  ['en','zh'].forEach(lang=>{
   const copy=el.cloneNode(true);copy.lang=lang;
   if(lang==='zh')copy.querySelectorAll('[data-zh]').forEach(node=>{node.textContent=node.dataset.zh});
   host.replaceChildren(copy);
   Lab.readUnits(copy)?.parts.forEach(part=>compositeRows.push([part,lang]));
  });
 }finally{host.remove()}
});
// Fixed alternate states are registered. Live counters and learners’ drafts never enter this inventory.
Lab.readAll(()=>[...staticRows,...compositeRows,...Array.from(inventory.values()).flatMap(v=>[[v.en,'en'],[v.zh,'zh']])]);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 Lab.registerPool([
  ...QUIZ.flatMap(q=>[q.q,...q.options,q.explain].flatMap(v=>[[v.en,'en'],[v.zh,'zh']])),
  ...['en','zh'].flatMap(lang=>[
   ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].map(v=>[v[lang],lang]),
   ...QUIZ.map(q=>[Lab.UI.wrong[lang]+q.options[q.answer][lang],lang])
  ])
 ]);
}
Lab.onLang(render);
render();schedule();
})();
