(() => {
'use strict';
const $ = id => document.getElementById(id);
const {L} = Lab;
const entries = [], classical = new Set();
const B = (en,zh) => {const item = {en,zh}; entries.push(item); return item;};
const put = (id,item) => {$(id).textContent = L(item);};
const pressed = (el,on) => el.setAttribute('aria-pressed',String(on));
const style = {style:'wenyan',work:'诫子书'};
function quote(el,txt){
  el.lang = 'zh';
  el.dataset.nopy = '';
  el.dataset.readStyle = style.style;
  el.dataset.work = style.work;
  classical.add(txt);
  el.textContent = txt;
}
const tag = (parent,type,cls) => {
  const el = document.createElement(type);
  el.className = cls;
  parent.append(el);
  return el;
};
const standards = B('Chinese Language Arts · Grade 7, Volume 1, Unit 4 · Georgia 7.T.T.3','统编语文七年级上册第四单元 · 佐治亚州 7.T.T.3');
const title = B('Four Uses of 无以 in Zhuge Liang’s Letter','《诫子书》里四个“无以”');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

// The trace always starts at the goal. Lifting the negatives never changes that direction.
const lines = [
 ['淡泊','明志',B('Look past fame','看淡名利'),B('Set clear aims','明确志向'),B('Clarify','明确'),
  B('We can clarify our aims only if we care less about fame and wealth.','只有看淡名利，才能明确志向。'),
  'M727 114 C638 152 361 101 385 196 S553 240 348 327'],
 ['宁静','致远',B('Stay focused','内心专一'),B('Reach a goal','实现远大目标'),B('Reach','达到'),
  B('We can reach a distant goal only if we stay calm and focused.','只有内心宁静专一，才能实现远大目标。'),
  'M727 114 C510 179 448 135 418 181 S575 245 348 327'],
 ['学','广才',B('Study','学习'),B('Build ability','增长才干'),B('Build','增长'),
  B('Skills can grow only if a person studies.','只有学习，才能增长才干。'),
  'M727 114 C554 133 644 191 500 209 S431 288 348 327'],
 ['志','成学',B('Have a purpose','立定志向'),B('Learn well','学有所成'),B('Achieve','成就'),
  B('We can succeed in learning only if we have a purpose.','只有立定志向，才能学有所成。'),
  'M727 114 C587 178 471 118 500 197 S432 281 348 327']
].map(([need,goal,means,aim,verb,positive,path],i)=>{
 const phrase='非'+need+'无以'+goal;
 const reading=B('Follow the arrow from '+goal+' to '+need+'. '+positive.en,
  '沿箭头从“'+goal+'”读到“'+need+'”。'+positive.zh);
 const button=tag($(i<2?'purpose':'study'),'button','strip');
 const han=tag(button,'span','han pline');
 quote(han,phrase);
 han.innerHTML='<span class="rail">非</span>'+need+'<span class="rail two">无以</span><span class="tie" aria-hidden="true">←</span><b>'+goal[0]+'</b>'+goal[1];
 const gloss=tag(button,'span','gloss pline');
 button.onclick=()=>trace(i);
 classical.add(need); classical.add(goal); classical.add(need+goal);
 return {need,goal,means,aim,verb,positive,path,phrase,reading,button,gloss,han};
});
const frame=[
 B('Lift repeated words','揭开“非”和“无以”'),B('Restore words','放回“非”和“无以”'),
 B('Read the last two characters of each line. They name the goal.','读每句末尾的两个字。它们点出了目标。'),
 B('The underlined verbs come in pairs. 明 and 致 point to purpose. 广 and 成 describe learning.','看下划线标出的两对动词。明、致指向立志，广、成说的是治学。'),
 B('Next line','换下一句')
];
let chosen=1, lifted=false;
function trace(i,play=true){
 chosen=i;
 const line=lines[i];
 lines.forEach((d,j)=>{
  pressed(d.button,i===j);
  d.gloss.textContent=L(lifted?d.verb:d.aim);
  d.button.setAttribute('aria-label',(lifted?d.need+' ← '+d.goal:d.phrase)+' · '+L(lifted?d.verb:d.aim));
  d.han.querySelectorAll('.rail').forEach(s=>s.setAttribute('aria-hidden',String(lifted)));
 });
 document.querySelector('.desk').classList.toggle('lifted',lifted);
 for(const k of ['need','goal','means','aim','positive'])put(k,line[k]);
 put('original',line.phrase);
 put('lift',frame[+lifted]); put('frameNote',frame[2+Number(lifted)]);
 const art=$('painting');
 art.setAttribute('aria-label',L(frame[4])+' · '+line.phrase+' · '+L(line.aim)+' · '+L(line.means));
 art.querySelectorAll('.border,.ink,.spark').forEach(p=>p.setAttribute('d',line.path));
 art.classList.remove('draw');
 if(play && !motion.matches){
  void art.offsetWidth;
  art.classList.add('draw');
 }
}
$('lift').onclick=()=>{lifted=!lifted;trace(chosen,false);};
$('replay').onclick=()=>{
 trace(chosen);
 if(motion.matches)put('frameNote',lines[chosen].reading);
};
$('painting').onclick=()=>trace((chosen+1)%lines.length);
$('reset').onclick=()=>{lifted=false;trace(1);};

// Story bits are independent. Index 2 is focus without success, 1 is success without focus.
let promise=false, active=0;
const learners=[
 {name:B('Mei','小梅'),index:2},
 {name:B('Jun','小俊'),index:1}
];
const stories=[
 B('lost focus and couldn’t draw the bamboo from memory by term’s end.','练习时分了心，期末没能默画出竹子。'),
 B('lost focus but could draw the bamboo from memory by term’s end.','练习时一直分心，期末却能默画出竹子。'),
 B('stayed focused but couldn’t draw the leaves from memory by term’s end.','一直专心练习，期末却没能默画出竹叶。'),
 B('stayed focused and could draw the bamboo from memory by term’s end.','一直专心练习，期末能默画出整枝竹子。')
];
const outcomes=[
 B('Distracted, fell short','分心，未成功'),B('Distracted, succeeded','分心，成功'),
 B('Focused, fell short','专心，未成功'),B('Focused, succeeded','专心，成功')
];
for(const person of learners){
 person.stories=stories.map(s=>B(person.name.en+' '+s.en,person.name.zh+s.zh));
 person.rows=outcomes.map(s=>B(person.name.en+' · '+s.en,person.name.zh+' · '+s.zh));
}
const edits=[
 B('Focus · No','专心 · 否'),B('Focus · Yes','专心 · 是'),
 B('Goal · Missed','目标 · 未达成'),B('Goal · Reached','目标 · 已达成')
];
const words=[B('Only if','只有……才……'),B('If','只要……就……')];
const concepts=[B('Goal reached','达成目标'),B('Focused practice','专心练习')];
const claims=[
 B('You can reach the goal by term’s end only if you practice with focus.','只有专心练习，期末才可能达成目标。'),
 B('If you practice with focus, you’ll definitely reach the goal by term’s end.','只要专心练习，期末就一定能达成目标。')
];
const results=[B('The story fits','经历与译句相符'),B('The story contradicts this wording','经历与译句矛盾')];
const reasons=[
 [B('The goal was missed. The requirement only tells us what must be true when someone succeeds.','目标没有达成。原句只说，达成目标时一定具备这个条件。'),
  B('The learner succeeded without focus. That contradicts the requirement in this reading.','没有专心却达成了目标。这与译句提出的必要条件冲突。'),
  B('The learner focused. Nothing in the letter guarantees success from focus alone.','做到了专心。信中没有说单靠专心就能成功。'),
  B('The learner succeeded with focus. This fits the requirement. One case cannot prove the rule.','达成目标时具备了专心这个条件。这个例子符合原句，却不能证明原句总成立。')],
 [B('There was no focus. The promise only covers focused learners.','没有专心。这句话只对专心的人作了保证。'),
  B('The promise says nothing about distracted learners. They could still succeed.','这句话没说分心的人会怎样。分心的人也可能成功。'),
  B('The learner focused but fell short. One such case breaks the promise of certain success.','专心了却没成功。这一个反例就能打破“一定成功”的保证。'),
  B('Focus and success occurred together. This story fits both readings, so it cannot separate them.','既专心又成功，两种说法都能说得通。这个例子不能区分两者。')]
];
const compact=[B('Fits','相符'),B('Contradicts','矛盾')];
const flipLabels=[B('Switch to a promise','换成保证'),B('Return to the letter’s requirement','换回信中的必要条件')];
function contradicts(index){return index===(promise?2:1);}
function sketch(){
 const person=learners[active], index=person.index, mismatch=contradicts(index);
 const focus=Boolean(index&2), reached=Boolean(index&1);
 $('sketch').classList.toggle('focused',focus);
 $('sketch').classList.toggle('unfinished',!reached);
 pressed($('mei'),active===0); pressed($('jun'),active===1);
 pressed($('focus'),focus); pressed($('reach'),reached);
 put('focus',edits[+focus]); put('reach',edits[2+Number(reached)]);
 put('story',person.stories[index]); put('word',words[+promise]);
 put('from',concepts[+promise]); put('to',concepts[+!promise]);
 $('turn').setAttribute('aria-label',L(words[+promise])+' · '+L(flipLabels[+promise]));
 put('claimText',claims[+promise]); put('verdict',results[+mismatch]);
 $('verdict').classList.toggle('conflict',mismatch); put('because',reasons[+promise][index]);
 $('cases').replaceChildren();
 learners.forEach((learner,i)=>{
  const row=tag($('cases'),'div',i===active?'current':'');
  const conflict=contradicts(learner.index);
  tag(row,'span','pline').textContent=L(learner.rows[learner.index]);
  tag(row,'b','pline'+(conflict?' conflict':'')).textContent=L(compact[+conflict]);
 });
}
$('turn').onclick=()=>{promise=!promise;sketch();};
$('mei').onclick=()=>{active=0;sketch();};
$('jun').onclick=()=>{active=1;sketch();};
$('focus').onclick=()=>{learners[active].index^=2;sketch();};
$('sketch').onclick=$('reach').onclick=()=>{learners[active].index^=1;sketch();};
$('restore').onclick=()=>{
 promise=false;active=0;learners[0].index=2;learners[1].index=1;sketch();
};

// Reading desk. Printed punctuation is independent of the optional pauses.
const textRows=[
 ['夫/君子之行，静/以修身，俭/以养德。','fú jūn zǐ zhī xíng jìng yǐ xiū shēn jiǎn yǐ yǎng dé',
 B('A person of integrity grows through calm focus and builds character by living simply.','君子修养身心，要靠内心专一。培养品德，要靠生活节俭。'),
 B('夫 (fú) opens a thought. 行 means conduct. 以 points to the purpose of each practice.','夫（fú）用在句首，引出议论。行指操守。以引出目的。')],
 ['非淡泊/无以明志，非宁静/无以致远。','fēi dàn bó wú yǐ míng zhì fēi níng jìng wú yǐ zhì yuǎn',
 B('We cannot see our aims clearly unless we care less about fame and wealth. Without calm focus, there is no way to reach a distant goal.','不看淡名利，就无法明确志向。内心不宁静专一，就无法达到远大目标。'),
 B('淡泊 (dàn bó) means caring little for fame or wealth. 明 means to make clear. 致 means to reach.','淡泊（dàn bó）指不追求名利。明指明确、坚定。致指达到。')],
 ['夫/学须静也，才/须学也，','fú xué xū jìng yě cái xū xué yě',
 B('Learning requires stillness. Talent requires study.','学习需要专心。增长才干需要学习。'),
 B('须 means “must have.” The first clause says learning takes focus. The second says building skills takes study.','须是“必须有”。前一句说学习要专心，后一句说增长才干得靠学习。')],
 ['非学/无以广才，非志/无以成学。','fēi xué wú yǐ guǎng cái fēi zhì wú yǐ chéng xué',
 B('Without study, there is no way to build ability. Without purpose, there is no way to succeed in learning.','不学习就无法增长才干。不立志就无法学有所成。'),
 B('广 works as a verb meaning “increase.” 志 here means a settled aim. The original names no learner. “Without study” keeps that general meaning.','广在这里是动词，意思是增长。志是志向。原句没有指明某个学习的人，翻译时也可以省去主语。')],
 ['淫慢/则不能励精，险躁/则不能治性。','yín màn zé bù néng lì jīng xiǎn zào zé bù néng zhì xìng',
 B('Giving in to laziness makes it impossible to find the energy to act. Restlessness and impatience get in the way of building character.','放纵懈怠就无法振奋精神。轻薄浮躁就无法修养性情。'),
 B('淫 means giving in to impulses. 慢 means neglect here. 险 means frivolous. 躁 contrasts with 静. 治 means to cultivate.','淫是放纵，慢是懈怠。险是轻薄，躁是浮躁，与“静”相对。治是修养。')],
 ['年/与时驰，意/与日去，','nián yǔ shí chí yì yǔ rì qù',
 B('The years race by. Resolve fades with each passing day.','年华随时光飞逝，意志也随岁月消磨。'),
 B('驰 means to speed away. The clauses use the same pattern. One describes time passing, and the other describes resolve fading.','驰是疾行。两句句式相同，一句说年华飞逝，一句说意志消磨。')],
 ['遂/成枯落，多/不接世，','suì chéng kū luò duō bù jiē shì',
 B('Then a person withers like fallen leaves, often contributing little to the world.','于是人像草木一样衰残零落，大多不能为社会作贡献。'),
 B('遂 means “then.” 枯落 borrows an image from plants. 多 means “often.”','遂是“于是”。枯落借草木凋零比喻年老志衰。多是“大多”。')],
 ['悲守/穷庐，将复/何及！','bēi shǒu qióng lú jiāng fù hé jí',
 B('Left grieving in a humble home, how could anyone make up for lost time then!','到那时，只能悲伤地守着陋室，又怎么来得及呢！'),
 B('穷庐 is a humble house. 复 means “again” or “still.” 何及 implies that the chance has passed.','穷庐指简陋的屋子。复是“又”。何及是“怎么来得及”，暗含机会已经错过。')]
];
const hear=B('Hear line','听原句'), showAll=B('Open all notes','展开全部译注'), hideAll=B('Close all notes','收起全部译注');
const readingLabel=B('Yao Ke reads Zhuge Liang’s letter to his son','姚科朗读诸葛亮《诫子书》');
const stopLine=B('Stop reading','停止朗读');
let playingLine=null,lineId=0;
// A lookup can finish without an utterance when neither a clip nor a device voice exists.
function readChinese(text,rate,onend){
 let finished=false;
 const done=ok=>{if(!finished){finished=true;onend(ok);}};
 const request=Lab.speak(text,{lang:'zh',rate,onend:done});
 if(!request)done(false);
 else if(request.pending)setTimeout(()=>{
  if(!finished && !Lab.speaking())done(false);
 },2400);
}
function lineLabel(d){
 const label=L(d===playingLine?stopLine:hear);
 d.play.textContent=label;
 d.play.setAttribute('aria-label',label+' · '+d.text);
}
function endLine(cancel=true){
 const old=playingLine;
 playingLine=null;lineId++;
 if(old){
  lineLabel(old);
  if(cancel)Lab.stopSpeech();
 }
}
function hearLine(d){
 const wasPlaying=d===playingLine;
 endLine();stopRhythm();
 if(wasPlaying)return;
 $('recording').pause();
 const notice=$('noLine');
 notice.hidden=true;
 d.play.parentElement.after(notice);
 playingLine=d;lineLabel(d);
 const id=lineId;
 const finish=ok=>{
  if(id!==lineId || playingLine!==d)return;
  endLine(false);
  if(!ok)notice.hidden=false;
 };
 readChinese(d.text,.84,finish);
}
const book=textRows.map(([parts,py,translation,note],i)=>{
 const text=parts.replaceAll('/',''), syllables=py.split(' ');
 const line=tag($('book'),'article',''), head=tag(line,'div','lineHead');
 const source=tag(head,'button','source pline');
 quote(source,text);
 source.setAttribute('aria-label',text);
 source.replaceChildren();
 for(const part of parts.match(/[^，。！]+[，。！]/g)){
  const clause=tag(source,'span','clause');
  for(const c of part){
   if(c==='/') tag(clause,'span','break').setAttribute('aria-hidden','true');
   else if(/[，。！]/.test(c)) clause.append(c);
   else{
    const ch=tag(clause,'ruby','');
    ch.append(c);
    const rt=tag(ch,'rt','');
    rt.textContent=syllables.shift(); rt.hidden=true;
   }
  }
 }
 const play=tag(head,'button','key pline');
 play.onclick=()=>hearLine(book[i]);
 const anno=tag(line,'div','annotation');
 anno.id='line'+i;
 source.setAttribute('aria-controls',anno.id);
 const modern=tag(anno,'p',''), gloss=tag(anno,'p','small');
 source.onclick=()=>{unfold(i,anno.hidden);};
 return {source,play,anno,modern,gloss,translation,note,text};
});
function unfold(i,open){
 const line=book[i];
 line.anno.hidden=!open;
 line.source.setAttribute('aria-expanded',open);
 put('notes',book.every(d=>!d.anno.hidden)?hideAll:showAll);
}
book.forEach((_,i)=>unfold(i,i===1));
$('notes').onclick=()=>{
 const open=book.some(d=>d.anno.hidden);
 book.forEach((_,i)=>unfold(i,open));
};
let py=false,pauses=false;
function displayBook(){
 $('book').classList.toggle('showPause',pauses);
 $('book').querySelectorAll('rt').forEach(rt=>rt.hidden=!py);
 pressed($('py'),py);pressed($('pauses'),pauses);
 $('recording').setAttribute('aria-label',L(readingLabel));
 book.forEach(d=>{
  lineLabel(d);
  d.modern.textContent=L(d.translation); d.gloss.textContent=L(d.note);
 });
 put('notes',book.every(d=>!d.anno.hidden)?hideAll:showAll);
}
$('py').onclick=()=>{py=!py;displayBook();};
$('pauses').onclick=()=>{pauses=!pauses;displayBook();};
$('recording').onerror=()=>{$('audioFail').hidden=false;};
$('recording').onplay=()=>{
 endLine();stopRhythm();Lab.stopSpeech();
 $('audioFail').hidden=true;
};

// The silent highlighting is an independent reading guide, never a timecode for the CNR audio.
const strips=[
 ['淫慢则不能励精，',B('Neglect saps energy','懈怠难以振作')],
 ['险躁则不能治性。',B('Impatience harms character','浮躁难修性情')]
].map(([text,gloss],i)=>{
 const b=tag($('strips'),'button','strip');
 const mark=tag(b,'span','mark');mark.setAttribute('aria-hidden','true');
 const words=tag(b,'span','brush pline');quote(words,text);
 const explanation=tag(b,'span','gloss pline');
 const original=tag($('warnings'),'p','brush');quote(original,text);
 b.onclick=()=>{mask^=1<<i;renderEnding();};
 return {b,text,gloss,mark,original,explanation};
});
const echoes=[
 B('The years rush by.','年华飞逝。'),B('Resolve slips away.','意志消磨。'),
 B('We wither like leaves.','人像草木凋零。'),B('Few contribute to society.','大多无益于社会。'),
 B('Grieving in a poor home,','悲伤地守着陋室，'),B('how could we make up for lost time?','又怎么来得及呢！')
];
const beats=book.slice(-3).flatMap(d=>d.text.match(/[^，！]+[，！]/g)).map((text,i)=>{
 const el=tag($('beats'),'div','beat');
 quote(tag(el,'span','brush pline'),text);
 const echo=tag(el,'span','echo pline');
 return {text,el,echo,translation:echoes[i]};
});
const bridges=[
 B('The edited letter jumps from learning to lost time. The habits that could waste those years are missing.','删去两句，文章从求学跳到年华飞逝。读者还看不出哪些习惯会让岁月白白过去。'),
 B('Neglect drains the energy needed for study. The warning about impatience is still missing.','放纵懈怠让人提不起精神学习。还少了对浮躁的提醒。'),
 B('Impatience echoes the call for stillness by showing its opposite. The warning about neglect is missing.','浮躁与前文的宁静相反，照应了“静”。还少了对懈怠的提醒。'),
 B('Both warnings are back. The repeated “cannot” connects daily habits to the final fear of wasted years.','两句都放回了。两个“不能”点出坏习惯的后果。日复一日，便有了结尾对虚度年华的担忧。')
];
const tempos=[
 B('A longer pause after 穷庐 can make the question sound more regretful.','在“穷庐”后多停一会儿，后面的反问就容易读出惋惜。'),
 B('A quick turn into the question can sound urgent. Try both readings with the same punctuation.','“穷庐”后紧接反问，听来更急切。标点相同，也能读出不同的语气。')
];
let mask=0,rushed=false,timer=0,voiceId=0,sounding=false,preview;
function lightBeat(index){
 beats.forEach(({el},i)=>el.classList.toggle('lit',index===i));
 $('beats').parentElement.classList.toggle('reading',index>=0);
 $('stop').disabled=index<0;
}
function stopRhythm(){
 clearTimeout(timer);timer=0;
 voiceId++;
 if(sounding)Lab.stopSpeech();
 sounding=false;
 lightBeat(-1);
}
function renderEnding(){
 stopRhythm();
 strips.forEach(({b,mark,original,gloss,explanation,text},i)=>{
  const on=Boolean(mask&(1<<i));
  pressed(b,on);mark.textContent=on?'−':'+';
  original.hidden=!on;explanation.textContent=L(gloss);
  b.setAttribute('aria-label',text+' '+L(gloss));
 });
 beats.forEach(({echo,translation})=>echo.textContent=L(translation));
 put('transition',bridges[mask]);put('rhythm',tempos[+rushed]);
 pressed($('slow'),!rushed);pressed($('fast'),rushed);
}
function pulse(){
 preview?.disconnect();
 stopRhythm();
 let current=0;
 function step(){
  if(current===beats.length){stopRhythm();return;}
  lightBeat(current);
  const wait=rushed?700:(current===4?1950:1250);
  current++;timer=setTimeout(step,wait);
 }
 step();
}
$('slow').onclick=()=>{rushed=false;renderEnding();pulse();};
$('fast').onclick=()=>{rushed=true;renderEnding();pulse();};
$('pace').onclick=pulse;
$('stop').onclick=stopRhythm;
$('clear').onclick=()=>{preview?.disconnect();mask=0;rushed=false;renderEnding();$('silent').hidden=true;};
$('voice').onclick=()=>{
 preview?.disconnect();endLine();stopRhythm();$('recording').pause();$('silent').hidden=true;
 const id=voiceId;
 sounding=true;
 function speak(i){
  if(id!==voiceId)return;
  lightBeat(i);
  const fail=()=>{if(id===voiceId){$('silent').hidden=false;sounding=false;pulse();}};
  readChinese(beats[i].text,rushed?1.17:.78,ok=>{
   if(id!==voiceId)return;
   if(!ok)return fail();
   if(i===4)timer=setTimeout(()=>speak(5),rushed?30:780);
   else {sounding=false;stopRhythm();}
  });
 }
 speak(4);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){endLine();stopRhythm();$('recording').pause();}
});
if('IntersectionObserver' in window){
 preview=new IntersectionObserver(records=>{
  if(records.some(r=>r.isIntersecting)){
   preview.disconnect();
   if(!motion.matches && !sounding && !timer && !playingLine && $('recording').paused)pulse();
  }
 },{threshold:.45});
 preview.observe($('beats'));
}
const photoAlt=B('Bamboo shadows fall across a curved red wall under rows of gray roof tiles.','灰瓦下的红墙向远处弯去，墙上落着斑驳的竹影。');
function zoom(on){
 $('view').classList.toggle('detail',on);
 pressed($('zoom'),on);pressed($('wide'),!on);
}
$('zoom').onclick=()=>zoom(true);$('wide').onclick=()=>zoom(false);zoom(false);

const Q=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const quiz=[
 Q(B('In the line 非学无以广才, what is the meaning of 无以?','“非学无以广才”的“无以”怎么解释？'),
 B('Have no way to','没有办法'),B('Have no reason to','没有理由'),B('Have no wish to','不愿意'),
 B('Without study, there is no way to increase ability. The words describe what is possible.','不学习，就没有办法增长才干。“无以”说的是能不能做到。')),
 Q(B('Which two goals belong to the pair about study?','哪两个目标属于谈治学的那一组？'),
 B('Build ability and succeed in learning','广才、成学'),B('Clarify a purpose and go far','明志、致远'),B('Stay focused and live simply','宁静、节俭'),
 B('广才 and 成学 follow 无以 in the second pair. The first pair deals with direction in life.','第二组“无以”后面是广才、成学。第一组明志、致远说的是人生方向。')),
 Q(B('Which wording keeps the direction of 非志无以成学?','哪一句保留了“非志无以成学”的条件方向？'),
 B('We can succeed in learning only if we have a purpose.','只有立定志向，才可能学有所成。'),
 B('A purpose guarantees success in learning.','只要立志，就一定学有所成。'),
 B('We can have a purpose only if we succeed in learning.','只有学有所成，才能立定志向。'),
 B('A clear purpose is required for success here. The letter never says purpose alone is enough.','原句说学有所成离不开志向。“只要”却把志向当成了足够的保证。')),
 Q(B('Which case would break the promise “Focus guarantees success”?','哪个例子能推翻“只要专心就一定成功”？'),
 B('A focused learner falls short.','专心却没有成功。'),B('A distracted learner succeeds.','分心却成功了。'),B('A focused learner succeeds.','专心并且成功了。'),
 B('The promise says every focused learner succeeds. One focused learner who misses the goal disproves it.','反例要具备承诺中的条件，却没有得到承诺的结果。')),
 Q(B('Which word does the same job as 广 in the matching phrase 非志无以成学?','“非志无以成学”里，哪个字与“广才”的“广”作用相同？'),
 B('成 · achieve','成'),B('志 · purpose','志'),B('学 · learning','学'),
 B('Both verbs immediately follow 无以. 广 acts on 才 and 成 acts on 学.','“广”和“成”都紧跟“无以”，都是动词。“广”的是才，“成”的是学。')),
 Q(B('Which translation of 非学无以广才 keeps the person unnamed?','翻译“非学无以广才”，哪句既保留原意，又不添人物？'),
 B('Without study, there is no way to build ability.','不学习，就无法增长才干。'),
 B('He studied and built his skills.','他学习了，也增长了才干。'),
 B('My child will surely succeed through study.','我的孩子只要学习就一定成功。'),
 B('The original gives a general condition. It names no learner and reports no finished event.','原句讲一般的条件关系，没点出具体的人，也没说事情已经发生。')),
 Q(B('Which earlier word is most directly opposed to 躁 in 险躁?','“险躁”的“躁”跟前文哪个字正好相反？'),
 B('静 · calm focus','静'),B('才 · ability','才'),B('远 · far','远'),
 B('Restlessness pulls attention away. That echoes the need for stillness in 夫学须静也.','浮躁使人难以专心，正好从反面照应“夫学须静也”。')),
 Q(B('Why end with 将复何及！ after the image of withering leaves?','写过“枯落”之后，为什么用“将复何及！”收尾？'),
 B('The reader feels how late regret might come.','用反问让人感到，到那时后悔就晚了。'),B('The father wants an exact time.','父亲想知道确切的时刻。'),B('The father predicts that his son must fail.','父亲断定儿子一定失败。'),
 B('The question urges action while time remains. It warns about a possible future.','反问让人想到“来不及”，劝人趁早行动。这是警诫，仍留有改变的机会。'))
];

let firstRender=true;
Lab.onLang(()=>{
 const foot=document.querySelector('.lab-footer p');
 if(foot)foot.textContent=L(standards);
 // Pending entries aren't included in the navigation list until publication.
 if(!Lab.topic){
  const crumb=document.querySelector('.lab-nav .crumb');
  if(crumb)(crumb.querySelector('.t')||tag(crumb,'span','t')).textContent='/ '+L(title);
  document.title=L(title)+' · '+L(Lab.UI.home);
 }
 endLine();$('noLine').hidden=true;$('silent').hidden=true;
 $('bamboo').alt=L(photoAlt);
 trace(chosen,firstRender);firstRender=false;
 sketch();renderEnding();displayBook();
});
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const next=$('quiz').querySelector('.qnext'), feedback=$('quiz').querySelector('.feedback');
feedback.classList.add('pline');feedback.setAttribute('role','status');
next.classList.add('pline');
$('quiz').querySelector('.explain').id='explanation';
next.setAttribute('aria-describedby','explanation');
$('quiz').addEventListener('click',e=>{
 if(e.target.closest('.qnext')){
  const q=$('quiz').querySelector('.qtext');q.tabIndex=-1;q.focus();
 }else if(e.detail===0 && e.target.closest('.opt'))next.focus();
});

// Collect the two languages even for collapsed notes and alternate stories.
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>B(el.dataset.en??el.textContent,el.dataset.zh));
document.querySelectorAll('p[lang=zh]').forEach(el=>quote(el,el.textContent));
B('CC BY 2.0','CC BY 2.0');
document.querySelectorAll('section[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
const clean=s=>s.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu,' ').replace(/\s+/g,' ').trim();
const rows=items=>items.flatMap(i=>[[clean(i.en),'en'],[clean(i.zh),'zh']]);
const feedbacks=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(q=>({
 en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh
}))];
Lab.readAll(()=>[
 ...rows([...entries,...feedbacks]),
 ...Array.from(classical,s=>[s,'zh',style])
]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
})();
