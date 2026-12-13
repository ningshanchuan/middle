(() => {
'use strict';
const {$,$$,L} = Lab, book = window.stoneBook;
const texts = [];
function t(en,zh){const pair={en,zh};texts.push(pair);return pair}
const set=(id,pair)=>$(id).textContent=L(pair);
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const chapters = [
 [t('01 · Rock breaks apart','01 · 岩石破碎'),t('A cliff crumbles into grains','山崖怎样碎成泥沙'),
 t('A crack widens. Fragments fall and wear down. Flowing water can carry the smaller grains far away.','裂缝扩大，石块崩落，越磨越小。流水能把细小的颗粒带到很远的地方。')],
 [t('02 · The process','02 · 过程'),t('How grains form rock layers','泥沙怎样形成岩层'),
 t('Grains settle in layers. Buried grains pack closer together. Minerals can bind them into rock.','泥沙一层层沉积，下面的颗粒逐渐压紧。矿物质能把颗粒胶结在一起，形成岩石。')],
 [t('03 · The record','03 · 记录'),t('What do trilobite fossils and ripple marks tell us?','三叶虫化石和波痕说明了什么'),
 t('A trilobite fossil tells us about ancient sea life. Ripple marks can give clues about how water once moved. At this point Tao starts explaining what traces like these can tell us.','三叶虫化石记录了古代海洋里的生命。波痕能帮助人们判断水曾怎样流动。写到这里，陶世龙开始解释这些痕迹能说明什么。')]
];
const edges=[
 t('Try placing the transition after breakup','试把过渡段放在破碎后'),
 t('Try placing the transition after layer order','试把过渡段放在层序后'),
 t('See what “far more traces” introduces','看“多得多的历史痕迹”引出了什么')
];
const pause=t('Pause','暂停'), play=t('Open','翻开'), replay=t('Replay','重播');
const english=t('English','英语'),chinese=t('Chinese','中文');
const turn=$('#turn');
let frame=0, phase=-1, last=0, progress=0;
function paint(v,force=false){
  progress=v;
  const percent=v===100?100:Math.min(99,Math.round(v));
  if(turn.value!==String(percent))turn.value=percent;
  if($('#amount').textContent!==percent+'%'){
    $('#amount').textContent=percent+'%';
    turn.setAttribute('aria-valuetext',percent+'%');
  }
  book.draw(v);
  const index=percent<30?0:percent<72?1:2;
  if(force || index!==phase){
    phase=index;
    set('#edgeText',edges[index]);
    ['#phase','#sceneTitle','#sceneBody'].forEach((id,i)=>set(id,chapters[index][i]));
    $$('#stops button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  }
  const action=frame?pause:v>=100?replay:play;
  if($('#play').textContent!==L(action))set('#play',action);
}
function freeze(value=progress){
  cancelAnimationFrame(frame);frame=0;paint(value);
}
function advance(now){
  const v=Math.min(100,progress+Math.max(0,Math.min(80,now-last))/80);
  last=now;
  if(v>=100){freeze(100);return}
  paint(v);frame=requestAnimationFrame(advance);
}
function start(){
  if(progress>=100)progress=0;
  last=performance.now();frame=requestAnimationFrame(advance);paint(progress);
}
$('#play').onclick=()=>frame?freeze():start();
$('#rewind').onclick=()=>freeze(0);
$$('#stops button').forEach(btn=>btn.onclick=()=>freeze(+btn.dataset.at));
motion.addEventListener('change',()=>{if(motion.matches)freeze(100)});
const original=$('.passage blockquote').textContent;
const recording=$('#cnr');
let voiceRequest=0;
recording.onplay=()=>{voiceRequest++;Lab.stopSpeech()};
recording.onerror=()=>{$('#offline').hidden=false};
recording.onplaying=()=>{$('#offline').hidden=true;$('#voiceHint').hidden=true};
$('#recording').ontoggle=()=>{if(!$('#recording').open)recording.pause()};
$('#hear').onclick=()=>{
 recording.pause();
 const request=++voiceRequest;
 $('#voiceHint').hidden=true;
 const report=ok=>{
   if(request!==voiceRequest)return;
   voiceRequest++;
   $('#voiceHint').hidden=!!ok;
 };
 const result=Lab.speak(original,{lang:'zh',onend:report});
 if(!result)report(false);
 // When both the recording and the speech engine are absent, the shared
 // player can finish its manifest lookup without creating an utterance.
 if(result?.pending&&!window.speechSynthesis)setTimeout(()=>{
   if(!Lab.speaking())report(false);
 },2300);
};

const links=[
 [t('Back · The grains are still moving. We haven’t read about the order of layers yet.','承上断开 · 刚写到搬运，还没写层序怎样记录时间。'),
 t('Ahead · “More” promises new clues. The next paragraph still explains how rock forms.','启下断开 · “更多”引人去找新线索，下一段却还在写成岩。')],
 [t('Back · “What we just read” points to the order of layers as a record of time.','承上接通 · “上面所说的”回指岩层先后所记录的年代。'),
 t('Ahead · “More” leads straight to a new clue, rounded pebbles in rock.','启下接通 · “更多”引出新线索，砾岩里的鹅卵石。')],
 [t('Back · The examples now separate the transition from the order of layers.','承上错位 · 过渡段和层序之间，隔了一段例子。'),
 t('Ahead · The examples came first. Nothing follows “more” in this outline.','启下断开 · 例子已经讲完。提纲里“更多”后面没有新线索了。')]
];
const positions=[t('After breakup','破碎后'),t('After layer order','层序后'),t('After examples','例子后')];
const preview=[
 t('Breakup → more traces → new rock. The turn interrupts a process.','破碎 → 更多痕迹 → 成岩。过渡段插进了还没讲完的过程。'),
 t('Layer order → more traces → pebbles. The first new example follows the transition.','层序 → 更多痕迹 → 鹅卵石。新例子紧接在过渡段后面。'),
 t('Examples → more traces → end. The promise comes after the examples.','举例 → 更多痕迹 → 结束。例子讲完了，才说还有更多。')
];
const captions=[t('Trilobite fossil · A clue to ancient sea life.','三叶虫化石 · 古代海洋生物的线索。'),t('Ripple marks · A clue to moving water or wind.','波痕 · 水或风留下的运动痕迹。')];
const added=[
 t('A pebble is already on the page. Add a trace of life or movement.','已有鹅卵石的例子。再添上生命或运动的痕迹吧。'),
 t('Two kinds of clues now share one paragraph. Add the other caption to compare.','两类线索写在了一起。再添一条，放在一起读。'),
 t('Fossil, then ripples. Try swapping them. Both show how rock preserves the past.','先写化石，再写波痕。对调试试，它们都能说明岩石保存了往事。'),
 t('Ripples, then fossil. Either order shows how rock preserves the past.','先写波痕，再写化石。两种次序都能说明岩石保存了往事。')
];
const actions=[t('Add to the clues','加入读史段'),t('Return caption','取回图注')];
const pos=$('#position'), stack=$('#stack'), pivot=$('#pivot'), tray=$('#tray'), clues=$('#clues');
const cards=captions.map((_,i)=>{
 const c=document.createElement('button');c.className='clue';c.type='button';
 c.setAttribute('aria-describedby','guidance');
 c.innerHTML=book.icon(i)+'<span></span>';tray.append(c);
 return c;
});
function threads(){
 const svg=$('#threads'),box=svg.getBoundingClientRect(), w=box.width;
 if(!w)return;
 const center=el=>{const b=el.getBoundingClientRect();return b.top-box.top+b.height/2};
 const pad=stack.getBoundingClientRect().left-box.left;
 svg.innerHTML=['#form','#read'].map((id,i)=>{
   const good=+pos.value===1, x=i?w-pad:pad, edge=i?w-4:4;
   const y=center(pivot)+(i?11:-11), end=good?center($(id)):y+(i?41:-41);
   const d=good?`M${x} ${y} Q${edge} ${y} ${edge} ${y+(i?16:-16)} V${end+(i?-16:16)} Q${edge} ${end} ${x} ${end}`:
   `M${x} ${y}C${edge} ${y} ${edge} ${end} ${(edge+x)/2} ${end}`;
   return `<g style="color:var(--${i?'rust':'teal'})"><path d="${d}" stroke="currentColor" stroke-width="2.5" fill="none" ${good?'':'stroke-dasharray="4 5"'}/><circle cx="${x}" cy="${y}" r="4" fill="currentColor"/><circle cx="${good?x:(edge+x)/2}" cy="${end}" r="4" stroke="currentColor" stroke-width="2" fill="${good?'currentColor':'var(--surface)'}"/></g>`;
 }).join('');
}
function arrange(animate=false){
 const n=+pos.value, next=[$('#form'),$('#read'),null][n];
 if(pivot.nextElementSibling!==next){
   stack.insertBefore(pivot,next);
   if(animate&&!motion.matches)pivot.animate([{opacity:.45,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:260});
 }
 pos.setAttribute('aria-valuetext',L(positions[n]));
 $$('.ticks button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===n)));
 set('#preview',preview[n]);
 $('#slot').textContent=(n+1)+' / 3';
 $('#count').textContent=(n===1?2:0)+' / 2';
 ['#back','#forth'].forEach((id,i)=>{set(id,links[n][i]);$(id).classList.toggle('loose',n!==1)});
 threads();
}
function describe(){
 cards.forEach((c,i)=>{
   c.querySelector('span').textContent=L(captions[i]);
   c.setAttribute('aria-label',L(actions[Number(c.parentNode===clues)])+' · '+L(captions[i]));
 });
 const n=clues.childElementCount;
 $('#swap').hidden=n!==2;
 set('#collected',added[n===2&&clues.firstElementChild===cards[1]?3:n]);threads();
}
$('#swap').onclick=()=>{
 if(clues.childElementCount!==2)return;
 clues.append(clues.firstElementChild);describe();
 if(!motion.matches)clues.animate([{opacity:.35},{opacity:1}],{duration:230});
};
function move(c,keyboard=false){
 const to=c.parentNode===tray?clues:tray;
 const focused=document.activeElement===c;
 to.append(c);describe();
 if(focused)c.focus({preventScroll:!keyboard});
 if(!motion.matches)c.animate([{opacity:.35},{opacity:1}],{duration:260});
}
let drag=null, suppress=null;
function cancel(){
 if(!drag)return;
 suppress=drag.c;
 drag.copy?.remove();drag.target.classList.remove('over');
 const old=drag;drag=null;
 if(old.c.hasPointerCapture(old.id))old.c.releasePointerCapture(old.id);
}
function hits(e){
 const r=drag.target.getBoundingClientRect();
 return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;
}
cards.forEach(c=>{
 c.onclick=e=>{if(drag || ((e.detail||e.pointerType)&&suppress===c))return;move(c,e.detail===0)};
 c.addEventListener('pointerdown',e=>{
   if(drag||e.button!==0||!e.isPrimary)return;
   suppress=null;
   drag={c,id:e.pointerId,x:e.clientX,y:e.clientY,target:c.parentNode===tray?$('#read'):$('.margin')};
   c.setPointerCapture(e.pointerId);
 });
 c.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.copy){
     if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
     suppress=c;const clone=drag.copy=c.cloneNode(true);
     clone.classList.add('ghostCard');clone.setAttribute('aria-hidden','true');clone.tabIndex=-1;
     $('#rock').append(clone);
   }
   const half=Math.min(135,innerWidth/2);
   drag.copy.style.left=Math.max(half,Math.min(innerWidth-half,e.clientX))+'px';
   drag.copy.style.top=e.clientY+'px';
   drag.target.classList.toggle('over',hits(e));
 });
 c.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const moved=!!drag.copy, drop=moved&&hits(e);
   cancel();
   if(!moved)suppress=null;
   if(drop)move(c);
 });
 for(const event of ['lostpointercapture','pointercancel']){
   c.addEventListener(event,e=>{if(drag?.id===e.pointerId)cancel()});
 }
});
$$('.ticks button').forEach(btn=>btn.onclick=()=>{cancel();pos.value=btn.dataset.slot;arrange(true)});
$('#reset').onclick=()=>{cancel();pos.value=1;tray.append(...cards);describe();arrange(true)};
new ResizeObserver(threads).observe(stack);
const bedLabels=[t('Tilt the layers','让岩层倾斜'),t('Level the layers','把岩层放平')];
const bedNotes=[
 t('The lower layer formed first. The upper layer settled on top of it.','下层先形成，上层后来才沉积在它上面。'),
 t('Both layers tilted together without turning over. The lower layer is still older.','两层一起倾斜，没有倒转。下层仍然较老。')
];
let tilted=0;
function showBeds(){
 $('#beds').classList.toggle('tilted',!!tilted);
 set('#tilt',bedLabels[tilted]);set('#bedNote',bedNotes[tilted]);
}
$('#tilt').onclick=()=>{tilted=1-tilted;showBeds()};
const claims=[
 {source:'很可能', meaning:t('very likely · confidence','表示把握程度'), words:[t('definitely','一定'),t('very likely','很可能')], versions:[
 t('A glacier definitely passed here long ago.','从前这里一定有冰河经过。'),
 t('A glacier very likely passed here long ago.','从前这里很可能有冰河经过。')],
 reasons:[t('“Definitely” rules out other causes. Scratches alone cannot give that certainty.','“一定”排除了其他成因。只凭擦痕，还不能这样断定。'),
 t('“Very likely” marks a strong inference. Tao leaves room to check other clues.','“很可能”说明把握较大，还留有余地，可以再查别的证据。')]},
 {source:'常常是这样的',meaning:t('often like this · frequency','表示出现的频率'),words:[t('always','总是'),t('often','常常')],versions:[
 t('Layers near shores always form on a slope.','岸边的岩层形成时总是倾斜的。'),
 t('Layers near shores often form on a slope.','岸边的岩层形成时常常是倾斜的。')],
 reasons:[t('“Always” covers every shore. Even one flat bed would challenge that claim.','“总是”把所有岸边都算进去了。有一处平坦的沉积面，就会动摇这种说法。'),
 t('“Often” allows exceptions. “Like this” refers to sediment following the slope of the bottom.','“常常”允许有例外。“这样”指沉积物顺着倾斜的底面堆积。')]}
];
const edit=[t('Restore the qualifier','恢复原来的限定词'),t('Make it absolute','改成绝对的说法')];
let kind=0,limited=1;
function compare(){
 const item=claims[kind];
 $('#source').textContent='“'+item.source+'”';
 set('#meaning',item.meaning);
 const word=L(item.words[limited]), [before,after]=L(item.versions[limited]).split(word);
 const mark=document.createElement('mark');mark.textContent=word;
 $('#claim').replaceChildren(before,mark,after);
 set('#qualify',edit[limited]);set('#effect',item.reasons[limited]);
 pressed('#ice',kind===0);pressed('#shore',kind===1);
}
$('#qualify').onclick=()=>{limited=1-limited;compare()};
['#ice','#shore'].forEach((id,i)=>$(id).onclick=()=>{kind=i;limited=1;compare()});
const zoom=$('#zoom');
function magnify(){
 const v=+zoom.value/10;
 $('#photo').style.transform='scale('+v+')';
 $('#mag').textContent=v.toFixed(1)+'×';
 zoom.setAttribute('aria-valuetext',$('#mag').textContent);
}
$('#whole').onclick=()=>{zoom.value=10;magnify()};
// Native sliders give live previews. Roll back even if the browser cancels
// the gesture to scroll, or Escape arrives before the final input event.
let scrub=null;
function rollback(keep=false){
 if(!scrub)return;
 const s=scrub;s.cancelled=true;
 if(!keep)scrub=null;
 s.input.value=s.before;s.update();
}
function slider(input,update){
 input.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   rollback();cancel();
   if(input===turn)freeze();
   scrub={input,id:e.pointerId,before:input.value,update};
 });
 input.addEventListener('lostpointercapture',e=>{
   if(scrub?.id===e.pointerId&&scrub.input===input)rollback();
 });
 input.oninput=()=>{
   if(scrub?.input===input&&scrub.cancelled)input.value=scrub.before;
   update();
 };
}
slider(turn,()=>freeze(+turn.value));
slider(pos,()=>arrange(true));
slider(zoom,magnify);
window.addEventListener('pointerup',e=>{if(scrub?.id===e.pointerId)scrub=null},true);
window.addEventListener('pointercancel',e=>{if(scrub?.id===e.pointerId)rollback()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){cancel();rollback(true)}});
window.addEventListener('blur',()=>{cancel();rollback()});
const alt=t('Parallel ripple marks on a slab of sandstone.','一块砂岩上有一道道近乎平行的波痕。');
function translate(){
 voiceRequest++;
 cancel();rollback();paint(progress,true);describe();arrange();compare();magnify();showBeds();$('#photo').alt=L(alt);
 if(!Lab.topic)document.title=$('#book h1').textContent+' · '+L(Lab.UI.home);
 $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 $('.crumb a')?.setAttribute('aria-label',L(Lab.subject));
 $('.lab-lang [data-lang=en]')?.setAttribute('aria-label',L(english));
 $('.lab-lang [data-lang=zh]')?.setAttribute('aria-label',L(chinese));
}
Lab.ready(()=>{
 // Before publication the shared catalog filters out forthcoming titles.
 const pending=Lab.subject?.soon?.find(topic=>topic.id===document.body.dataset.topic);
 if(!Lab.topic && pending && $('.crumb')){
   const part=document.createElement('span'), name=document.createElement('span');
   part.className='t';name.dataset.zh=pending.zh;name.textContent=pending.en;
   part.append('/ ',name);$('.crumb').append(part);
 }
 const footer=$('.lab-footer p');
 if(footer)footer.replaceWith($('#standards'));
});
Lab.onLang(translate);translate();
if(motion.matches)freeze(100);else start();

// Lab.quiz shuffles both questions and answer positions.
function q(question,correct,b,c,explain){return {q:question,options:[correct,b,c],answer:0,explain}}
const bank=[
 q(t('What makes “footprints” a metaphor in the title?','题目里的“脚印”为什么是比喻？'),
   t('Traces let us follow the past like a trail.','过去留下痕迹，像脚印一样可以追寻。'),
   t('Only tracks made by feet count as records.','只有脚踩出的印子才算记录。'),
   t('Each rock layer records a single footstep.','每一层岩石都记录了人走的一步。'),
   t('Ripple marks, like footprints, are traces left behind. People can use them to work out what may have happened in the past.','波痕像脚印一样，是留下来的痕迹。人们可以根据波痕推测过去发生了什么。')),
 q(t('Which pair needs to stay in process order?','哪一组要按形成过程的先后来写？'),
   t('Grains settle, then the layers above press them closer.','泥沙先沉积，再被上层的泥沙压紧。'),
   t('A trilobite, then a surface ripple.','先出现三叶虫，再出现波痕。'),
   t('A pebble clue, then a fossil clue.','先有鹅卵石的线索，再有化石的线索。'),
   t('The buried grains have to be there before later layers can press on them.','泥沙得先沉积下来，后来的沉积物才能压在上面。')),
 q(t('In the transition, what does “those described above” point back to?','过渡段的“上面所说的”回指什么？'),
   t('Records already explained, especially the order of layers.','已经讲过的记录，尤其是岩层的先后顺序。'),
   t('The trilobite example still to come.','后面将写到的三叶虫。'),
   t('Only the top rock layer.','只指最上面的一层岩石。'),
   t('“Above” points to earlier writing. The relative ages of layers are the closest example.','“上面”指前面的文字。最近的例子就是从岩层先后看年代早晚。')),
 q(t('Why give the sentence about “more traces” its own paragraph?','把写“更多痕迹”的一句话独立成段，有什么作用？'),
   t('The pause signals a change from formation to interpretation.','停顿提醒读者，文章从写成岩转向解读痕迹。'),
   t('The pause marks the end of all examples.','停顿表示所有例子已经讲完。'),
   t('The break turns the sentence into a quotation.','分段就表示这句话引用自别人。'),
   t('Its position and short length draw attention to both sides of the turn.','这个短段恰好放在两部分之间，突出了承上启下的作用。')),
 q(t('A new draft puts “more traces” before the grains have settled. What would improve it?','改稿把“更多痕迹”放在泥沙沉积之前。怎样调整更顺？'),
   t('Move it between layer order and the pebble example.','移到层序和砾岩例子之间。'),
   t('Move it after all the clues.','放到所有线索之后。'),
   t('Move it before the opening about time.','放到开头写时间之前。'),
   t('Layer order supplies an earlier record. Pebbles immediately fulfill the promise of “more.”','层序提供了前面讲过的记录。鹅卵石紧跟着，回应“更多”。')),
 q(t('What can the ripple photograph support by itself?','只看这张波痕照片，能直接确认什么？'),
   t('Several ridges run alongside each other.','几道凸起大致并排延伸。'),
   t('The exact year the marks formed.','波痕形成的确切年份。'),
   t('A glacier definitely scratched this rock.','这块石头一定被冰河擦过。'),
   t('We can observe the ridges directly. Dating the rock requires other evidence.','凸起可以直接看见。判断岩石的年代还需要别的证据。')),
 q(t('What changes if an editor replaces “very likely” with “definitely”?','把“很可能”换成“一定”，哪一点变了？'),
   t('The writer claims more certainty from the same clue.','证据没变，语气却更肯定了。'),
   t('The scratches become easier to see.','擦痕变得更清晰。'),
   t('The writer is counting how often glaciers pass.','作者在统计冰河经过的频率。'),
   t('“Very likely” allows other explanations. A stronger word adds no evidence.','“很可能”给其他解释留了余地。换个更肯定的词，并没有增加证据。')),
 q(t('Which detail connects the ending to the title?','结尾哪个细节呼应了题目？'),
   t('People can follow traces to look for minerals.','人们能循着痕迹寻找矿藏。'),
   t('Water drips between two containers.','水从一个壶滴到另一个壶。'),
   t('A cliff begins to crack.','山崖开始出现裂缝。'),
   t('The ending mentions footprints again and explains how traces in rocks can help people look for minerals.','结尾重提脚印，说明人们可以根据岩石留下的痕迹寻找矿藏。'))
];
const quiz=$('#questions');
Lab.quiz(quiz,bank,{count:bank.length});
const question=$('.qtext',quiz);
question.tabIndex=-1;
$('.feedback',quiz).setAttribute('role','status');
$('.explain',quiz).setAttribute('aria-live','polite');
quiz.addEventListener('click',e=>{
 if(e.target.closest('.qnext'))question.focus();
});
// Include alternative states, hidden readings and button text. Numeric outputs stay live.
function readings(){
 const rows=[[original,'zh'],...claims.map(c=>['“'+c.source+'”','zh'])];
 for(const lang of ['en','zh']){
   for(const pair of [...texts,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])rows.push([pair[lang],lang]);
   for(const item of bank)rows.push([Lab.UI.wrong[lang]+item.options[item.answer][lang],lang]);
   for(const caption of captions)for(const action of actions)rows.push([action[lang]+' · '+caption[lang],lang]);
 }
 for(const el of $$('#rock [data-zh],#rock [data-zh-html],#rock [data-zh-placeholder],.lab-footer [data-zh],.lab-nav [data-zh]')){
   const d=el.dataset;
   for(const [raw,lang] of [[d.enHtml??d.enPh??d.en,'en'],[d.zhHtml??d.zhPlaceholder??d.zh,'zh']]){
     if(raw)rows.push([raw.replace(/<[^>]+>/g,''),lang]);
   }
 }
 return rows;
}
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(readings);
else Lab.readAll(readings);
})();
