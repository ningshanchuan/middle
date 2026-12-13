(() => {
'use strict';
const $ = id => document.getElementById(id);
const B = (en,zh) => ({en,zh});
const L = Lab.L;
const style = {style:'wenyan',work:'记承天寺夜游'};
const labels = {
  begin:B('Play','播放'), play:B('Replay','重播'), pause:B('Pause','暂停'), resume:B('Resume','继续'),
  speak:B('Hear the scene in Mandarin','听写景句'), stop:B('Stop reading','停止播放'),
  recite:B('Hear all in Mandarin','听全文'), more:B('Show the left end','看卷尾'), start:B('Return to the right','回到卷首'),
  photo:B('Ink on paper. Su Shi’s poems begin on the right. Larger characters fill the left end.','纸本墨迹。右侧是苏轼的诗，左侧的字较大。'),
  silent:B('No audio available. Follow the highlighted words.','暂时没有声音，请跟着亮起的字读。'),
  unit:B('Grade 8, volume 1 · Unit 3 · A Night Walk at Chengtian Temple','八年级上册 · 第三单元 · 《记承天寺夜游》'),
  water:B('A moonlit courtyard looks like a pool. Two friends stand by the steps.','月下庭院仿佛一池水，两位朋友站在台阶旁。'),
  weeds:B('Crisscrossing water plants appear in the pool.','池水中浮现出交错的水草。'),
  shade:B('Bamboo and cypress shadows cross the moonlit paving.','竹柏影交错，落在月光照亮的石板上。'),
  wipe:B('Moonlit paving and shadows on the left, imagined water on the right.','左边是月光下的石板和树影，右边是想象中的池水。'),
  overlay:B('Moonlight spreads across the paving. The bamboo and cypress shadows are still visible.','月光照在石板上，竹柏影仍然可见。'),
  compare:B('Water and plants appear over the paving as comparisons for light and shadows.','想象中的水和水草叠在石板上，与月光和树影相对照。'),

};
const beats = [
 B('At home','在家中'),B('A change of plan','见月起行'),B('Looking for a friend','寻访朋友'),
 B('Side by side','相伴散步'),B('In the courtyard','庭中月色'),B('Looking back','月下感慨')
];
// Original, modern Chinese, close rendering, natural English, scene, reading note.
const lines = [
 ['元丰六年十月十二日夜，','元丰六年十月十二日夜里，','At night on the twelfth day of the tenth month of Yuanfeng’s sixth year,','It was the night of the twelfth day of the tenth lunar month in 1083.',0,
 B('Yuanfeng is the name of a reign period. The month follows the traditional Chinese calendar.','元丰是年号。这里的十月是农历十月。')],
 ['解衣欲睡，','我正脱衣服，准备睡觉，','Undoing my clothes, about to sleep,','I was getting ready for bed.',0,
 B('欲 means “about to” here. Su Shi is still awake when the light arrives.','“欲”是将要。他正要睡，还没入睡。')],
 ['月色入户，','月光从门口照进来，','Moonlight came in through the door,','Moonlight streamed in through the doorway.',1,
 B('户 means “door.” With 入, moonlight seems to come in like a visitor.','“户”指门。一个“入”字，写得月光仿佛来访的客人。')],
 ['欣然起行。','我高兴地起身出门。','I gladly rose and set out.','I got up happily and went out.',1,
 B('欣然 tells us he is pleased to see the moonlight. The verbs 起 and 行 tell us he gets up and goes out.','“欣然”写他见到月色的喜悦。“起”和“行”写他接着就起身出门。')],
 ['念无与为乐者，','想到没有人和我一起赏月取乐，','I thought I had no one to share this joy with,','There was no one here to enjoy the moonlight with me.',2,
 B('念 means “to think.” The missing companion gives him a reason to go farther.','“念”是想到。眼前缺个同游的人，才有了下文的“寻”。')],
 ['遂至承天寺寻张怀民。','于是就到承天寺去找张怀民。','so I went to Chengtian Temple to seek Zhang Huaimin.','So I went to Chengtian Temple to find my friend Zhang Huaimin.',2,
 B('遂 means “so” or “then.” It connects a thought with a decision.','“遂”是于是。前句写念头，这句写行动。')],
 ['怀民亦未寝，','怀民也还没有睡，','Huaimin also had not gone to bed,','Huaimin was still awake too.',3,
 B('亦 means “also.” A single word puts the friends in the same situation.','“亦”是也。一个字就写出两人都没睡。')],
 ['相与步于中庭。','我们一起在院子里散步。','and together we walked in the courtyard.','We took a walk together in the courtyard.',3,
 B('相与 means “together.” Read it as a unit. 步 means to walk here.','“相与”是共同、一起，连起来读。“步”在这里是散步。')],
 ['庭下如积水空明，','庭院里像有一池清澈透明的水，','The courtyard below was like pooled water, clear and bright,','The courtyard looked like a pool of clear water.',4,
 B('如 introduces a simile, a comparison using “like.” 空明 describes the water’s clarity.','“如”是像，引出比喻。“空明”写水的澄澈，让人感到月光清亮。')],
 ['水中藻、荇交横，','水里藻、荇交错纵横，','with strands of waterweed and floating heart crossing in the water,','Water plants crisscrossed beneath the surface.',4,
 B('藻 and 荇 (xìng) both grow in water. 交横 gives the image a pattern of crossing lines.','藻和荇（xìng）都是水生植物。“交横”写出线条纵横交错的样子。')],
 ['盖竹柏影也。','大概是竹子和柏树的影子吧。','probably the shadows of bamboo and cypress.','They were probably shadows of bamboo and cypress.',4,
 B('The textbook glosses 盖 as “probably.” It introduces an explanation. 影 names the shapes at last.','课本把“盖”注作“大概是”。它领出解释，读到“影”才知道那些线条是什么。')],
 ['何夜无月？','哪一夜没有月亮呢？','What night has no moon?','Isn’t there a moon every night?',5,
 B('A rhetorical question suggests its own answer. Su is stressing how familiar the moon is.','反问把答案含在问句里。这句强调月色常见。')],
 ['何处无竹柏？','什么地方没有竹子和柏树呢？','What place has no bamboo or cypress?','Aren’t bamboo and cypress everywhere?',5,
 B('The second question echoes the first. 夜 refers to nights, and 处 refers to places.','第二问照应第一问。“夜”问的是哪个夜晚，“处”问的是哪个地方。')],
 ['但少闲人如吾两人者耳。','只是少有像我们两个这样的闲人罢了。','Only a few people have leisure like us two, that is all.','It’s just that few people have time to spare like the two of us.',5,
 B('但 means “only.” 耳 softens the ending like “that’s all.” 如 now compares people.','“但”是只是。“耳”相当于“罢了”，收得很轻。这里的“如”用来比人。')]
];
const scene = lines.slice(8,11);
const clauseNames=[1,2,3].map(n=>B('Clause '+n,'第'+n+'小句'));
const versions = [
 scene.map(([text,, ,en],i)=>[text,B(en,['庭院里仿佛积了一池清水。','水中的藻和荇纵横交错。','大概是竹子和柏树的影子吧。'][i])]),
 [
  ['月下竹柏影交横，',B('Bamboo and cypress shadows crossed in the moonlight.','月下，竹子和柏树的影子纵横交错。')],
  ['庭下如积水空明，',B('The courtyard looked like a pool of clear water.','庭院里仿佛积了一池清水。')],
  ['影如水中藻、荇。',B('The shadows looked like plants in the water.','影子像水中的藻和荇。')]
 ]
];
const effects = [
 [
  B('如 means “like.” It invites you to imagine clear water on the ground.','“如”是像。先把一片清亮的月光想成水。'),
  B('“In the water” carries the comparison forward. The lines cross, but their source is still hidden.','“水中”顺着“积水”往下写。看见了交错的线条，还不知道它们从哪里来。'),
  B('盖 introduces an explanation. The pool was moonlight. The plants were shadows.','“盖”领出解释。原来清水是月光，水草是竹柏影。')
 ],[
  B('This rewrite names the shadows immediately. You already know what makes the dark lines.','改写开头就点出竹柏影。交错的暗纹一开始就有了来历。'),
  B('The pool now describes light around shadows you already recognize.','已经认出了影子，再说“一池清水”，读到的是影子周围的月光。'),
  B('In the last clause, the plants show what the shadows look like.','改写的末句用水草来写影子的形状。')
 ]
];
const echoes = [
 B('A rhetorical question suggests its own answer. With 何夜, Su Shi asks about any night. The moon can be hidden. Su’s point is how familiar moonlight feels.','反问把答案含在问句里。“何夜”问的是哪一个夜晚，问的范围不限于当晚。月亮并非夜夜可见，苏轼是在强调月色常见。'),
 B('Keep the rhythm of 何…无… from the first question. The repeated pattern makes another ordinary sight feel familiar.','再读一遍“何……无……”的节奏。两个反问句式相同，把竹柏也写成了寻常之景。'),
 B('The questions describe familiar sights. 少 tells us that few people have the time and interest to enjoy those sights together.','两问都说景物常见。下句用“少”字说有空也有兴致一起赏景的人很少。')
];
const staticCopy = [...document.querySelectorAll('header [data-zh],main [data-zh]')].map(e=>B(e.textContent,e.dataset.zh));
const clauses = [...$('clauses').children], orders = [...$('order').children];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let rewrite=0, position=0, selected=0, echo=2;
let cycle=0, playing='', timer=0, frame=0, elapsed=0, held=false;
const span = (text,lang) => Object.assign(document.createElement('span'),{textContent:text,lang});
const set = (id,t) => { if ($(id).dataset.copy!==t) { $(id).textContent=t; $(id).dataset.copy=t; } };
const original = lines.map(([text],i)=>{
 const b=document.createElement('button');
 b.dataset.i=i;
 b.setAttribute('aria-controls','notes');
 b.append(span(text,'zh'));
 b.onclick=()=>{stop();select(i)};
 $('original').append(b);
 return b;
});
function select(i){
 selected=(i+lines.length)%lines.length;
 const [source,modern,literal,natural,beat,note]=lines[selected];
 original.forEach((b,k)=>b.setAttribute('aria-current',String(k===selected)));
 set('beat',L(beats[beat]));
 set('count',(selected+1)+' / '+lines.length);
 for(const [id,value] of Object.entries({source,modern,literal,natural,word:L(note)}))set(id,value);
}
function interpret(i){
 echo=i;
 [...$('echo').children].forEach((b,j)=>{
  const line=lines[11+j];
  b.setAttribute('aria-pressed',String(j===i));
  b.replaceChildren(span(line[0],'zh'));
  b.setAttribute('aria-label',Lab.lang==='zh'?line[0]:line[0]+' '+line[3]);
  b.onclick=()=>interpret(j);
 });
 const line=lines[11+i];
 set('echoLine',Lab.lang==='zh'?line[1]:line[3]);
 set('echoNote',L(echoes[i]));
}
function controls(){
 set('play',L(playing==='film'?labels.pause:held?labels.resume:position===0?labels.begin:labels.play));
 set('hear',L(playing==='voice'?labels.stop:labels.speak));
 set('recite',L(playing==='text'?labels.stop:labels.recite));
 $('art').classList.toggle('still',playing!=='film'&&playing!=='voice');
 $('now').setAttribute('aria-live',playing==='voice'?'off':'polite');
 $('word').setAttribute('aria-live',playing==='text'?'off':'polite');
}
function seconds(){
 set('seconds', $('breath').value+(Lab.lang==='zh'?' 秒':' s'));
 $('breath').setAttribute('aria-valuetext',$('seconds').textContent);
}
let stamp='',crop=0;
function show(value,force=false){
 position=Math.max(0,Math.min(100,value));
 $('reveal').value=position;
 const step=position===0?0:position<=50?1:2;
 const fraction=Math.min(1,position/50), reveal=Math.max(0,(position-50)/50);
 const width=rewrite?100:100*reveal;
 const inset=100-width;
 // Clip the paving in the SVG's own coordinates, including when the phone crops the sides.
 const edge=width===0?100:width===100?0:(crop+inset/100*(1200-2*crop))/12;
 $('stones').style.clipPath='inset(0 '+edge+'% 0 0)';
 $('seam').hidden=width===0||width===100;
 $('seam').style.left=width+'%';
 $('stones').style.opacity=rewrite?1-.48*fraction:1;
 $('weeds').style.opacity=rewrite?reveal:Math.sqrt(fraction);
 const id=rewrite?(step===2?'compare':step===1?'overlay':'shade'):step===0?'water':step===1?'weeds':position===100?'shade':'wipe';
 const info=versions[rewrite][step];
 const shown=L(clauseNames[step]);
 const percent=$('reveal').value+'%';
 set('progress',(step+1)+' / 3 · '+percent);
 $('reveal').setAttribute('aria-valuetext',shown+' · '+percent+' · '+L(labels[id]));
 $('art').setAttribute('aria-label',L(labels[id]));
 if(!force&&stamp===rewrite+'-'+step)return;
 stamp=rewrite+'-'+step;
 if(rewrite)$('clauses').removeAttribute('data-read-style');
 else $('clauses').dataset.readStyle='wenyan';
 clauses.forEach((b,i)=>{
  const [text,reading]=versions[rewrite][i];
  b.setAttribute('aria-current',String(i===step));
  const title=L(clauseNames[i]);
  b.replaceChildren(span(i<=step?text:title,i<=step?'zh':Lab.lang));
  b.setAttribute('aria-label',title+(i<=step?' '+text+(Lab.lang==='zh'?'':' '+L(reading)):''));
  b.setAttribute('aria-controls','art now');
 });
 orders.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===rewrite)));
 set('meaning',L(info[1]));set('effect',L(effects[rewrite][step]));
 controls();
}
function stop(){
 cycle++;clearTimeout(timer);cancelAnimationFrame(frame);
 if(playing==='voice'||playing==='text')Lab.stopSpeech();
 $('sceneStatus').hidden=$('readingStatus').hidden=true;
 playing='';held=false;controls();
}
function film(resume=false){
 stop();if(!resume){elapsed=0;show(0)}
 playing='film';controls();
 let last=performance.now();
 const tick=now=>{
  if(!document.hidden)elapsed+=Math.max(0,Math.min(100,now-last));
  last=now;
  const endPause=5400+1000*Number($('breath').value);
  const sweep=(start,length)=>{
   const t=Math.min(1,(elapsed-start)/length);
   return reduced.matches||t===1?50:Math.min(49.49,Math.max(.51,50*t*t*(3-2*t)));
  };
  const v=elapsed<2500?0:elapsed<endPause?sweep(2500,1150):50+sweep(endPause,2100);
  if(position!==v)show(v);
  if(elapsed>=endPause+2100)stop();
  else frame=requestAnimationFrame(tick);
 };
 frame=requestAnimationFrame(tick);
}
function read(mode,one=false){
 stop();
 Lab.unhalt();
 const token=cycle, isScene=mode==='voice';
 const list=isScene?versions[rewrite]:one?[lines[selected]]:lines;
 const status=$(isScene?'sceneStatus':'readingStatus');
 playing=mode;controls();
 function at(i){
  if(token!==cycle)return;
  // A shared read-aloud may have started during the gap between phrases.
  if(i&&Lab.speaking()){playing='';stop();return}
  if(i===list.length||Lab.speechHalted()){stop();return}
  if(isScene)show(i*50);else if(!one)select(i);
  const text=list[i][0];
  // Keep the visual reading usable when no voice is installed.
  const ms=Math.max(1650,text.length*320);
  let done=false;
  const next=(ok)=>{
   if(token!==cycle||done)return;
   done=true;clearTimeout(timer);
   if(Lab.speechHalted()){stop();return}
   // A replacement narration owns the player now. Never restart over it.
   if(!ok&&Lab.speaking()){playing='';stop();return}
   status.hidden=!!ok;
   if(!ok)set(status.id,L(labels.silent));
   const pause=isScene&&i===1?1000*Number($('breath').value):0;
   timer=setTimeout(()=>at(i+1),(ok?180:ms)+pause);
  };
  // Some speech engines omit the completion event. Allow slow voices
  // to finish, and never spend the timeout while the player is paused.
  let remaining=ms*4+4000;
  function watch(){
   if(token!==cycle||done)return;
   if(Lab.speechHalted()){stop();return}
   if(!Lab.speechPaused())remaining-=250;
   if(remaining<=0||!Lab.speaking()){
    if(remaining<=0)Lab.stopSpeech();
    next(false);return;
   }
   timer=setTimeout(watch,250);
  }
  try{
   const audio=Lab.speak(text,{lang:'zh',rate:.86,onend:next});
   if(!audio)next(false);
   else if(!done)timer=setTimeout(watch,250);
  }catch{next(false)}
 }
 at(0);
}
$('play').onclick=()=>{
 if(playing==='film'){stop();held=true;controls()}else film(held);
};
$('reset').onclick=()=>{stop();rewrite=0;$('breath').value=1;seconds();show(0);controls()};
$('hear').onclick=()=>playing==='voice'?stop():read('voice');
$('recite').onclick=()=>playing==='text'?stop():read('text');
$('single').onclick=()=>read('text',true);
$('next').onclick=()=>{stop();select(selected+1)};
$('back').onclick=()=>{stop();select(selected-1)};
orders.forEach((b,i)=>b.onclick=()=>{stop();rewrite=i;show(0,true);controls()});
clauses.forEach((b,i)=>b.onclick=()=>{stop();show(i*50);controls()});
function unfold(value){
 $('unfold').value=value;
 const fraction=Number($('unfold').value)/100;
 const travel=Math.max(0,$('writing').clientWidth-$('scrollFrame').clientWidth);
 $('writing').style.transform='translateX('+(fraction*travel)+'px)';
 set('extent',$('unfold').value+'%');
 $('writing').alt=L(labels.photo);
 set('unroll',L(fraction===1?labels.start:labels.more));
}
$('unroll').onclick=()=>unfold($('unfold').value==='100'?0:100);
$('writing').onload=()=>unfold($('unfold').value);

// Leave range keyboard handling to the browser. A touch that becomes
// a page scroll, loss of capture or Escape must undo the preview.
let drag=null;
function cancelDrag(){
 if(!drag||drag.cancelled)return;
 const d=drag;
 d.cancelled=true;
 if(d.el===$('unfold'))unfold(d.value);
 else{
  $('breath').value=d.pause;seconds();show(d.pos);
  held=d.paused;controls();
 }
}
function finishDrag(e){
 if(!drag||e.pointerId!==drag.pointer)return;
 if(e.type!=='pointerup')cancelDrag();
 drag=null;
}
for(const id of ['art','reveal','breath','unfold']){
 const el=$(id);
 const move=e=>{
  const r=el.getBoundingClientRect();
  if(!r.width)return;
  const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));
  // Drag the dividing line itself in the original. The range below
  // also lets the reader fade in the plants before moving that line.
  show(rewrite?Math.round(x*100):50+Math.round(x*50));
 };
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  drag={el,pointer:e.pointerId,value:el.value,pos:position,pause:$('breath').value,paused:held||playing==='film'};
  if(id!=='unfold')stop();
  if(id==='art'){el.setPointerCapture(e.pointerId);move(e)}
 };
 el.onpointermove=e=>{
  if(id==='art'&&drag?.pointer===e.pointerId&&!drag.cancelled)move(e);
 };
 el.onlostpointercapture=finishDrag;
 if(id!=='art')el.oninput=()=>{
  if(drag?.el===el&&drag.cancelled){el.value=drag.value;return}
  if(id==='unfold'){unfold(el.value);return}
  stop();
  if(id==='reveal')show(+el.value);
  else seconds();
 };
}
for(const type of ['pointerup','pointercancel'])window.addEventListener(type,finishDrag,true);
function abandonDrag(){cancelDrag();drag=null}
window.addEventListener('blur',abandonDrag);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(drag)cancelDrag();
  else stop();
 }
});
function localizePage(){
 // Unpublished topics have no generated title or topic breadcrumb yet.
 if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
 const home=document.querySelector('.lab-nav .home');
 if(home)home.setAttribute('aria-label',L(Lab.UI.home));
 for(const b of document.querySelectorAll('.lab-lang button')){
  b.setAttribute('aria-label',b.dataset.lang==='en'?L(B('English (EN)','英语（EN）')):L(B('Chinese (中文)','中文')));
 }
 // The shared footer inserts the catalog's raw Chinese unit in both modes.
 const p=document.querySelector('.lab-footer p');
 if(p&&p.lastChild?.nodeType===Node.TEXT_NODE)p.lastChild.nodeValue=L(labels.unit);
}
function resize(){
 const art=$('art');
 crop=Math.max(0,(1200-446*art.clientWidth/(art.clientHeight||1))/2);
 unfold($('unfold').value);
 show(position);
}
$('writing').onerror=()=>{
 $('scrollFrame').hidden=$('scrollControl').hidden=$('unroll').hidden=true;
};
if($('writing').complete&&!$('writing').naturalWidth)$('writing').onerror();
window.addEventListener('resize',resize);
window.addEventListener('pagehide',()=>{abandonDrag();stop()});
reduced.addEventListener('change',()=>{if(reduced.matches)stop()});
let first=true;
Lab.onLang(()=>{
 abandonDrag();stop();select(selected);interpret(echo);seconds();resize();show(position,true);localizePage();
 original.forEach((b,k)=>b.setAttribute('aria-label',lines[k][0]+(Lab.lang==='zh'?'':' '+lines[k][3])));
 if(first&&!reduced.matches)film();
 first=false;
});
const quiz=[
 [B('What makes Su Shi change his bedtime plans?','什么让苏轼改变了入睡的打算？'),
  B('Moonlight comes through the door.','月光照进门来。'),B('Zhang knocks on his door.','张怀民来敲门。'),B('He hears water in the courtyard.','他听到院子里有水声。'),
  B('He is about to sleep. Then 月色入户 brings light through the doorway, and he gets up gladly.','“解衣欲睡”时，月色入户。“户”是门。他见了月色，便“欣然起行”。')],
 [B('What happens between getting up and walking together?','从起身到一同散步，中间发生了什么？'),
  B('He thinks of sharing the delight and seeks Zhang.','他想到无人同乐，便去找张怀民。'),B('He goes to sleep and wakes at dawn.','他先睡下，天亮才醒。'),B('Zhang writes to invite him.','张怀民写信邀他出游。'),
  B('念 introduces a thought. 遂 connects it to his trip to find a friend.','“念”是想到。“遂”把这个念头和去承天寺寻友的行动连起来。')],
 [B('Which phrase shows that both friends take the walk?','哪个词说明两人一同散步？'),
  B('相与 · together','相与'),B('欣然 · with joy','欣然'),B('空明 · clear and bright','空明'),
  B('相与 belongs together as you read. It shows both friends taking the walk.','“相与”要连读，意思是共同、一起。两人在中庭散步。')],
 [B('What does the crisscrossing pattern of water plants help us picture?','“藻、荇交横”让人想见什么？'),
  B('Overlapping shadows of bamboo and cypress','交错的竹柏影'),B('The doorway of the temple','寺院的门口'),B('Clouds hiding the moon','遮住月亮的云'),
  B('The light suggests clear water. Dark lines suggest plants. The last clause identifies those lines as shadows.','清亮的月光像水，交错的暗纹像水草。末句点明暗纹是竹柏影。')],
 [B('Why does the writer wait until 盖 to explain the scene?','把“盖竹柏影也”放在末尾，有什么效果？'),
  B('Readers can picture a pool before recognizing the shadows.','让人先想象清水，再认出竹柏影。'),B('Readers learn how the water got into the courtyard.','交代庭院里为什么有积水。'),B('It explains why the friends started walking.','解释两人为什么出门散步。'),
  B('盖 means “probably” here. It introduces the explanation after readers have pictured the water.','“盖”在这里是“大概是”。读者先想到水景，再读到“盖”引出的解释。')],
 [B('What changes when the rewrite names the shadows first?','改写先点明竹柏影，读起来有什么不同？'),
  B('We know what makes the lines before we picture plants.','还没想到水草，就知道暗纹的来历。'),B('The two friends walk at different times.','两人散步的时间错开了。'),B('The comparison to water disappears.','水的比喻消失了。'),
  B('Both versions compare the scene to water. Only the original holds back the name of the shadows.','两种写法都用了水的比喻。原文把“影”留在后面才说。')],
 [B('What do the two closing questions do together?','结尾两个反问连用，有什么作用？'),
  B('They contrast familiar sights with the rarity of such companions.','以景物的常见衬托闲人的难得。'),B('They ask which night and place are best for a walk.','询问何时、何地最适合散步。'),B('They suggest the friends saw no moon.','暗示两人没有看见月亮。'),
  B('Both questions imply that the sights are common. 少 then shifts our attention to people.','两问暗含月与竹柏常见的意思。“少”却把视线转到赏景的人身上。')],
 [B('Which reading best fits 闲人 and the final word 耳?','怎样理解“闲人”和句末的“耳”最有依据？'),
  B('He gently calls them people with time to notice beauty.','他轻轻说，两人是有闲心赏景的人罢了。'),B('He complains that Zhang is wasting his time.','他埋怨张怀民浪费时间。'),B('He says the men hear a sound by the pool.','他说两人听见了池边的声音。'),
  B('耳 here means “that’s all.” Their shared walk suggests affection and perhaps a little teasing in 闲人.','“耳”相当于“罢了”。两人相伴赏月，“闲人”里有自得，也可能含着自嘲。')]
];

const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').addEventListener('click',e=>{
 if(!e.target.closest('.opt,.qnext'))return;
 const next=e.target.closest('.qnext');
 const target=$('quiz').querySelector(next?'.qtext':'.explain');
 if(next||e.detail===0){target.tabIndex=-1;target.focus({preventScroll:!next})}
});
const pairs=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const feedback=bank.map(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh));
const textPairs=[...staticCopy,...Object.values(labels),...clauseNames,...beats,...effects.flat(),...echoes,
 ...lines.map(l=>l[5]),...versions.flat().map(v=>v[1]),...feedback,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
const work=['记承天寺夜游 苏轼',...lines.map(l=>l[0]),lines.map(l=>l[0]).join('')];
Lab.readAll(()=>[
 ...pairs(textPairs),
 ...work.map(t=>[t,'zh',style]),
 ...versions[1].map(v=>[v[0],'zh']),
 ...lines.flatMap(l=>[[l[1],'zh'],[l[2],'en'],[l[3],'en']])
]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(pairs(quiz.flat()));
}
})();
