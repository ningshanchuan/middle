(()=>{
'use strict';
const $=id=>document.getElementById(id),L=Lab.L,clips=[];
const B=(en,zh)=>{clips.push([en,'en'],[zh,'zh']);return {en,zh}};
const put=(el,p)=>{if(typeof el==='string')el=$(el);el.textContent=L(p)};
const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
const btn=(host,fn)=>{
 const b=document.createElement('button');b.className='pline';b.type='button';b.onclick=fn;host.append(b);return b;
};
// While the catalog hides the upcoming topic, complete the subject breadcrumb locally.
Lab.ready(()=>{
 const crumb=document.querySelector('.lab-nav .crumb');
 if(!Lab.topic&&crumb&&!crumb.querySelector('.t')){
  const tip=document.createElement('span');tip.className='t';
  const name=document.createElement('span'),title=document.querySelector('h1');
  name.textContent=title.textContent;name.dataset.zh=title.dataset.zh;
  tip.append('/ ',name);crumb.append(tip);
 }
});
document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('header button,main button,summary,main a').forEach(el=>el.classList.add('pline'));
clips.push([document.querySelector('.sourceLine').textContent,'zh']);
const credits=Array.from(document.querySelectorAll('figcaption .pline'));
B(credits.map(el=>el.textContent).join(' '),credits.map(el=>el.dataset.zh).join(' '));
const stages=[B('Takeoff','起跳'),B('Rotation','翻腾'),B('Entry','入水')];
const lines=[
 [B('Lü pushes off.','吕伟蹬台而起。'),B('She rises into the blue.','她向蓝天飞去。'),B('The air seems to hold her up.','一刹那，空气仿佛托住了她。')],
 [B('She turns forward.','她向前翻腾。'),B('At the same time, she twists.','同时，她飞快地转体。'),B('A line runs from fingers to toes.','从手指到足尖，连成一道线。')],
 [B('She enters the water.','她入水了。'),B('A few white bubbles follow.','几串白色气泡跟了上来。'),B('The surface barely stirs.','水面几乎没有溅起水花。')]
];
const reasons=[
 [B('One push, then straight to the turn.','起跳只留一蹬，下一拍就写翻腾。'),B('The extra phrase describes Lü Wei rising between takeoff and the somersault.','加一句写吕伟腾空，就能读到起跳之后、翻腾之前的动作。'),B('The air seems to hold her up. This image delays the turn by one beat.','空气仿佛托住了她。这个画面让翻腾晚一拍出现。')],
 [B('This beat describes the somersault and leaves out the twist.','这一拍只写翻腾，省去了转体。'),B('Two phrases separate movements that happen together.','本来同时做的动作，分成两拍来读。'),B('The phrase about Lü Wei’s straight body adds a third beat to this part of the dive.','加一句写吕伟伸直的身体，翻腾这段就多了一拍。')],
 [B('The last verb ends the scene at the water.','读到入水，画面就收住了。'),B('The bubbles keep your gaze on the water for an extra beat.','多写一拍气泡，目光就在水面多停一会儿。'),B('A quiet surface gives the reader one more beat after the bubbles.','气泡之后再写平静的水面，结尾又延长了一拍。')]
];
const play=B('Play','播放'),pause=B('Pause','暂停'),seek=B('Scrub through the retelling','拖动查看改写进度');
const defaults=[3,2,1], motion=matchMedia('(prefers-reduced-motion: reduce)');
let counts=defaults.slice(),time=0,playing=!motion.matches,raf=0,last=null,prev=-1,visible=true;
const total=()=>counts.reduce((a,b)=>a+b)*2;
const currentBeat=()=>Math.min(Math.floor(time/2),total()/2-1);
const sec=n=>Lab.lang==='zh'?n+' 秒':n+' s';
const displayTime=(n,end)=>sec((Math.floor(Math.min(n,end)*10)/10).toFixed(1)+' / '+end.toFixed(1));
const sliders=stages.map((stage,i)=>{
 const label=document.createElement('label');
 label.htmlFor='pace'+i;
 label.innerHTML='<span class="pline"></span><input type="range" min="1" max="3" step="1" id="pace'+i+'"><output data-read-live for="pace'+i+'"></output>';
 $('sliders').append(label);
 const input=label.children[1];
 input.oninput=()=>{
  playing=false;counts[i]=+input.value;
  time=2*counts.slice(0,i+1).reduce((a,b)=>a+b)-1;
  refresh();
 };
 return label;
});
function paint(){
 const live=playing?'off':'polite';
 if($('phrase').getAttribute('aria-live')!==live)$('phrase').setAttribute('aria-live',live);
 const duration=total();
 const beat=currentBeat();
 const i=beat<counts[0]?0:beat<counts[0]+counts[1]?1:2;
 const start=i===0?0:i===1?counts[0]:counts[0]+counts[1];
 // The last half-second of the entry shows the water closing over her.
 const elapsed=time-2*start;
 const phase=Math.min(1,elapsed/(i===2?1.5:counts[i]*2));
 const after=i===2?Math.max(0,elapsed-1.5):0;
 DiveArt.draw(time,i,phase,after);
 if(prev!==beat){
  put('stageName',stages[i]);put('phrase',lines[i][beat-start]);prev=beat;
  const reason=L(reasons[i][counts[i]-1]);
  if($('reason').textContent!==reason)$('reason').textContent=reason;
  $('backBeat').disabled=beat===0;
  $('nextBeat').disabled=beat===duration/2-1;
  sliders.forEach((row,n)=>row.classList.toggle('current',n===i));
 }
 $('eventBar').style.transform='scaleX('+Math.min(1,time/1.7)+')';
 $('readBar').style.transform='scaleX('+time/duration+')';
 $('seek').value=time;
 const a=displayTime(time,1.7),b=displayTime(time,duration);
 if($('eventTime').textContent!==a)$('eventTime').textContent=a;
 if($('readTime').textContent!==b)$('readTime').textContent=b;
 const desc=L(stages[i])+' · '+L(lines[i][beat-start])+' '+b;
 if($('seek').getAttribute('aria-valuetext')!==desc)$('seek').setAttribute('aria-valuetext',desc);
}
function tick(now){
 raf=0;
 if(last!==null)time=Math.min(total(),time+(now-last)/1000);
 last=now;paint();
 if(time>=total()){playing=false;run()}else raf=requestAnimationFrame(tick);
}
function run(){
 cancelAnimationFrame(raf);last=null;
 put('play',playing?pause:play);
 if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(tick);
}
function refresh(){
 sliders.forEach((el,i)=>{
  const input=el.children[1],label=sec(counts[i]*2);
  put(el.firstChild,stages[i]);input.value=counts[i];input.setAttribute('aria-label',L(stages[i]));
  input.setAttribute('aria-valuetext',label);el.lastChild.textContent=label;
 });
 $('storyTrack').querySelectorAll('b').forEach(el=>el.remove());
 for(let n=1;n<total()/2;n++){
  const divider=document.createElement('b');divider.style.left=200*n/total()+'%';
  if(n!==counts[0]&&n!==counts[0]+counts[1])divider.style.height='42%';
  $('storyTrack').append(divider);
 }
 $('seek').max=total();$('seek').setAttribute('aria-label',L(seek));
 prev=-1;paint();run();
}
function stepBeat(direction){
 playing=false;
 time=2*(currentBeat()+direction)+1;
 paint();run();
 const used=$(direction>0?'nextBeat':'backBeat');
 if(used.disabled)$(direction>0?'backBeat':'nextBeat').focus({preventScroll:true});
}
$('backBeat').onclick=()=>stepBeat(-1);
$('nextBeat').onclick=()=>stepBeat(1);
$('seek').oninput=e=>{time=+e.target.value;playing=false;paint();run()};
$('play').onclick=()=>{if(time>=total())time=0;playing=!playing;paint();run()};
$('replay').onclick=()=>{time=0;playing=true;paint();run()};
$('reset').onclick=()=>{counts=defaults.slice();time=0;playing=false;refresh()};
// A range thumb can finish outside its track. Only commit a completed gesture.
for(const el of document.querySelectorAll('.show input')){
 let save=null;
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false)return;
  save={counts:counts.slice(),time,playing,id:e.pointerId};
  playing=false;run();
 });
 window.addEventListener('pointerup',e=>{
  if(save&&save.id===e.pointerId)save=null;
 },true);
 function cancel(e){
  if(!save||(e.type==='pointercancel'&&e.pointerId!==save.id))return;
  ({counts,time,playing}=save);save=null;refresh();
 }
 window.addEventListener('pointercancel',cancel,true);
 window.addEventListener('blur',cancel);
}
motion.addEventListener('change',()=>{if(motion.matches){playing=false;run()}});
document.addEventListener('visibilitychange',run);
if(window.IntersectionObserver)new IntersectionObserver(entries=>{
 visible=entries[0].isIntersecting;run();
}).observe(document.querySelector('.show'));

const verbs=[
 [B('Reach','舒'),B('舒 · Stretch out both arms','舒　·　舒展双臂'),B('Her arms open. We can follow the movement before her feet even leave the platform.','先舒展双臂。一个“舒”字，让我们在离台前就看清了动作。')],
 [B('Push','蹬'),B('蹬 · Push off','蹬　·　脚下发力'),B('“Push off” suggests a burst of force from her feet. “Lightly” makes it look effortless.','“蹬”写脚下发力。“轻轻”又让这个动作显得毫不费力。')],
 [B('Turn','翻腾'),B('翻腾 · Somersault forward','翻腾　·　向前翻转'),B('She turns forward through the air. Counting the turns helps us picture how far she rotates.','“翻腾”写出身体在空中向前翻转。再加上圈数，读者就能想象翻了多少。')],
 [B('Open','展开'),B('展开 · Open out','展开　·　舒展身体'),B('“Open out” describes Lü Wei straightening her body after the turn.','“展开”写吕伟翻转后把身体伸直。')],
 [B('Pierce','插进'),B('插进 · Pierce the water','插进　·　直入水中'),B('“Pierce” gives a direction and a sharp edge. “Go in” would tell us less about the entry.','“插进”写出笔直、利落的劲儿。换成“进去”，这样的感觉就淡了。')]
];
// Separate sentence clips work in all 120 arrangements.
const sentences=[
 B('She stretches out her arms.','她舒展双臂。'),B('She pushes off.','她轻轻一蹬。'),
 B('She turns forward.','她向前翻腾。'),B('She opens out.','她展开身体。'),
 B('She pierces the water.','她笔直地插进水中。')
];
const rewind=B('A moment earlier, she’s on the platform, arms outstretched.','就在刚才，她站在台上，舒展双臂。');
const orders=[
 B('The draft describes the movements in the order they happen.','稿子按动作发生的顺序来写。'),
 B('Entry comes first. “A moment earlier” takes us back to the platform. That return is a flashback.','先写入水，再用“就在刚才”回到跳台。先写结尾，再回头讲经过，这种写法叫倒叙。'),
 B('The numbers jump in time. Add a time cue where the story jumps back, or restore the sequence.','序号有了跳跃。倒回去的地方可以补个时间词，也可以恢复动作顺序。')
];
let sequence=[0,1,2,3,4],selected=1;
const left=B('← Earlier','← 前移'),right=B('Later →','后移 →');
const moves=[left,right].map((name,i)=>{
 const b=btn($('forward').parentNode,()=>{
  const p=sequence.indexOf(selected),q=p+(i?1:-1);
  if(q<0||q>4)return;
  [sequence[p],sequence[q]]=[sequence[q],sequence[p]];renderFrames();
  if(b.disabled)moves[1-i].focus();
 });return b;
});
const frames=sequence.map((_,i)=>btn($('frames'),()=>{selected=sequence[i];renderFrames()}));
function renderFrames(){
 const p=sequence.indexOf(selected);
 frames.forEach((el,pos)=>{
  const i=sequence[pos];
  el.innerHTML=DiveArt.frame(i)+'<small aria-hidden="true">0'+(i+1)+'</small><span>'+L(verbs[i][0])+'</span>';
  el.setAttribute('aria-label',L(verbs[i][0])+(Lab.lang==='zh'?'，原顺序第 ':' · original position ')+(i+1));
  press(el,i===selected);
 });
 put(moves[0],left);put(moves[1],right);moves[0].disabled=p===0;moves[1].disabled=p===4;
 put('verb',verbs[selected][1]);put('force',verbs[selected][2]);
 const pattern=sequence.join('');
 $('sequenceText').replaceChildren();
 for(const i of sequence){
  const line=document.createElement('span');
  line.className='pline'+(selected===i?' selected':'');
  put(line,i===0&&pattern==='40123'?rewind:sentences[i]);
  $('sequenceText').append(line,Lab.lang==='zh'?'':' ');
 }
 put('order',orders[pattern==='01234'?0:pattern==='40123'?1:2]);
 $('position').textContent=Lab.lang==='zh'?'当前第 '+(p+1)+' 格，共 5 格':'Current position '+(p+1)+' of 5';
}
$('lastFirst').onclick=()=>{sequence=[4,0,1,2,3];selected=4;renderFrames()};
$('forward').onclick=()=>{sequence=[0,1,2,3,4];selected=1;renderFrames()};
const variants=[
 [B('She rises. She turns.','她腾空。她翻腾。'),B('The two verbs appear in back-to-back sentences. We move straight from lift to turn.','两个动词紧挨着。刚写完腾空，就写翻腾。')],
 [B('She rises like a dancer in a Dunhuang mural. She turns.','她腾空，像敦煌壁画里的飞天。她翻腾。'),B('The comparison slips between two actions. We picture a mural before we see her turn.','比喻插在两个动作之间。先想象壁画中的身影，再看她翻腾。')]
];
let simile=1;
function image(){
 put('variant',variants[simile][0]);put('effect',variants[simile][1]);
 press($('full'),!!simile);press($('bare'),!simile);
}
$('bare').onclick=()=>{simile=0;image()};$('full').onclick=()=>{simile=1;image()};
const alt=B('Two flying figures float among curling bands of blue, black and white.','两身飞天在蓝、黑、白相间的飘带间飞舞。');
$('mural').onerror=()=>{$('mural').hidden=true};
const sound=B('Lin Xi reads the feature in Mandarin','林溪用普通话朗读这篇特写');
$('audio').onerror=()=>{$('offline').hidden=false};
$('audio').onplaying=()=>{$('offline').hidden=true};
const views=[
 [B('Pool','水池'),B('At the water · direct observation','水池　·　直接观察'),B('The writers describe bubbles and very little splash. We can follow their gaze down to the pool.','作者写到气泡和几乎没有溅起的水花。顺着他们的目光，我们看到了水面。')],
 [B('Writers','作者身旁'),B('Beside the writers · who spoke','作者身旁　·　赞叹来自谁'),B('The bracket links the two writers. The reporter to their left jumps up and praises the dive. Attribution means telling readers who spoke. We learn his job, but never his name.','短横线连着两位作者。图中左边的记者跳起来赞叹。交代引语的出处，就是告诉读者谁说了这句话。我们知道他的职业，文中没有写他的姓名。')],
 [B('Stands','看台'),B('In the stands · spectators’ reactions','看台　·　观众的反应'),B('The crowd applauds. Later, one Indian spectator marvels at how much talent China has. That comment belongs to one person.','观众鼓掌欢呼。后来，一名印度观众感叹中国人才之多。一个人的感叹不能代表全场每个人的想法。')]
];
let spot=1;
const spots=views.map((v,i)=>btn($('viewpoints'),()=>{spot=i;showSpot()}));
// The same three controls also respond to taps on the picture below them.
$('map').onclick=e=>{
 const rect=$('map').getBoundingClientRect();
 const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
 spots[y<.59?0:x>=.45&&x<.66?1:2].click();
};
function showSpot(){
 spots.forEach((b,i)=>{
  put(b,views[i][0]);press(b,i===spot);
  $('focusRings').children[i].style.opacity=i===spot?1:0;
 });
 put('whose',views[spot][1]);put('evidence',views[spot][2]);
}

// A fixed second draft keeps the two cuts independent from the timing model.
const pieces=[
 [B('Lü Wei pushes off.','吕伟蹬台而起。'),B('Pushes off','蹬台而起'),B('The first verb isolates the instant her feet leave the platform.','一个“蹬”把离台的瞬间单独写了出来。')],
 [B('She rises like a dancer in a Dunhuang mural.','她腾空，像敦煌壁画里的飞天。'),B('Like a dancer','像敦煌壁画里的飞天'),B('After Lü Wei rises, the draft compares her to a figure in a mural. The next sentence describes her turn.','写完腾空，稿子用飞天作比，下一句才写翻腾。')],
 [B('She turns, opens out and slips into the water.','她翻腾，展开身体，滑入水中。'),B('Turns, opens out, slips in','翻腾、展开、滑入'),B('Three verbs divide one movement into three steps. Reading them together also gives the ending speed.','三个动词把动作分了三步。连起来读，又让结尾有了速度。')],
 [B('The stands erupt in applause.','看台上响起一片掌声。'),B('Applause','掌声'),B('We hear the response before we learn the result.','我们先听到反应，再得知结果。')],
 [B('She rises.','她腾空。'),B('Rises','腾空'),B('With the simile removed, the turn comes right after “rises.”','删去飞天的比喻，“腾空”的下一句就写“翻腾”。')]
];
for(const [,head,note] of pieces)B(head.en+' '+note.en,head.zh+' '+note.zh);
const result=B('She wins gold.','她夺得金牌。');
const crowdText=[B('Restore applause','添回掌声'),B('Cut applause','删去掌声')];
const imageText=[B('Restore simile','添回比喻'),B('Use a plain verb','换成动词')];
const effects=[
 B('Only the movements and result remain. The win still comes last.','只留下动作和结果。夺冠仍写在最后。'),
 B('The simile comes before the turn. With the applause removed, the result comes right after the dive.','飞天的比喻写在翻腾之前。删去掌声后，入水之后直接写夺金。'),
 B('The turn follows “rises” immediately. Applause still delays the result.','“腾空”之后马上写翻腾。掌声仍在结果之前。'),
 B('A mural delays the turn. Applause delays the news of gold.','壁画让翻腾稍后出现，掌声让夺冠消息稍后出现。')
];
const empty=B('Select a phrase above to see how it shapes the pace.','点上面的词句，看看它怎样改变节奏。');
const targets=[
 /pushes off|蹬台而起/gi,/like a dancer in a Dunhuang mural|像敦煌壁画里的飞天/gi,
 /turns|opens out|slips|翻腾|展开|滑入/gi,/erupt in applause|响起一片掌声/gi,/rises|腾空/gi
];
let crowd=true,picture=true,marked=new Set();
const fragments=pieces.map((p,i)=>{
 const b=document.createElement('button');b.className='pline';
 b.onclick=()=>{if(marked.has(i))marked.delete(i);else marked.add(i);showMarks()};
 return b;
});
function showMarks(){
 $('marks').replaceChildren();
 for(const i of [0,picture?1:4,2,...(crowd?[3]:[])]){
  press(fragments[i],marked.has(i));
  // Only the fixed bilingual examples are marked up. The two writing fields stay private.
  const text=L(pieces[i][0]);
  fragments[i].innerHTML=marked.has(i)?text.replace(targets[i],'<mark>$&</mark>'):text;
  if(!marked.has(i))continue;
  const row=document.createElement('p');
  row.innerHTML='<b class="pline">'+L(pieces[i][1])+'</b>　<span class="pline">'+L(pieces[i][2])+'</span>';
  $('marks').append(row);
 }
 if(!$('marks').childElementCount){
  const tip=document.createElement('p');put(tip,empty);$('marks').append(tip);
 }
}
function draft(){
 put('crowd',crowdText[+crowd]);put('picture',imageText[+picture]);put('editNote',effects[2*crowd+Number(picture)]);
 $('copy').replaceChildren();
 for(const i of [0,picture?1:4,2,...(crowd?[3]:[])]){
  put(fragments[i],pieces[i][0]);$('copy').append(fragments[i],Lab.lang==='zh'?'':' ');
 }
 const end=document.createElement('span');end.className='pline';put(end,result);$('copy').append(end);
 showMarks();
}
$('crowd').onclick=()=>{crowd=!crowd;draft()};
$('picture').onclick=()=>{picture=!picture;draft()};
$('markAll').onclick=()=>{marked=new Set([0,picture?1:4,2,...(crowd?[3]:[])]);showMarks()};
$('clear').onclick=()=>{crowd=true;picture=true;marked.clear();draft()};
Lab.onLang(()=>{
 if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
 const home=document.querySelector('.lab-nav .home');
 if(home)home.setAttribute('aria-label',L(Lab.UI.home));
 $('mural').alt=L(alt);$('audio').setAttribute('aria-label',L(sound));
 refresh();renderFrames();image();showSpot();draft();
});

const pool=[
 [B('Which opening suits a dispatch about the final?','哪句适合用作决赛消息的开头？'),
 B('Lü Wei won gold in the women’s 10-meter platform event.','吕伟夺得女子十米跳台跳水金牌。'),B('A bird passed the silent platform.','一只鸟飞过寂静的跳台。'),B('A reporter leaped to his feet.','一名记者跳了起来。'),
 B('A dispatch gives the main result early. The bird or the reporter could open a feature.','消息先交代主要结果。飞鸟或记者的动作可以用来引出特写。')],
 [B('The reading strip grows from 8 to 14 seconds. What changes?','阅读条从 8 秒变为 14 秒。什么变了？'),
 B('The model gives readers three more phrases.','示范稿多给了读者三个短句。'),B('The dive lasts six seconds longer.','跳水多用了六秒。'),B('The actual turn takes twice as long.','实际翻腾时间变成了两倍。'),
 B('Each phrase gets two seconds here. Six extra seconds means three more phrases. The report still gives 1.7 seconds.','这里每个短句用两秒。多出的六秒对应三个短句。报道写的仍是 1.7 秒。')],
 [B('Which order follows the movement in the report?','哪一组符合报道中的动作顺序？'),
 B('Push off, somersault, open out, pierce the water.','蹬台、翻腾、展开、插进水中。'),B('Push off, open out, enter, somersault.','蹬台、展开、入水、翻腾。'),B('Somersault, push off, enter, open out.','翻腾、蹬台、入水、展开。'),
 B('The push starts the flight. She opens out after turning and enters in a straight line.','蹬台后腾空，翻腾后展开身体，最后笔直入水。')],
 [B('Where do the writers bring in the flying figure from Dunhuang?','作者在哪里写到了敦煌飞天？'),
 B('Between takeoff and the description of the turn.','在起跳之后、写翻腾之前。'),B('During the applause.','在观众鼓掌时。'),B('After reporting the gold medal.','在交代夺冠之后。'),
 B('The simile holds the airborne pose in our minds before the next action.','这个明喻让腾空的姿态在脑海中多停片刻，再接下一个动作。')],
 [B('What does “beside us” reveal?','“我们旁边”透露了什么？'),
 B('The writers could observe the other reporter up close.','作者能就近观察那名记者。'),B('The writers were looking through Lü’s eyes.','作者是从吕伟眼里看比赛的。'),B('All spectators stood in the same spot.','全场观众都站在同一处。'),
 B('The phrase locates the observers. It gives them a view of a neighbor’s reaction.','这个短语点明了观察者的位置。他们能看见身旁人的反应。')],
 [B('Which sentence attributes a reaction carefully?','哪句把反应的来源交代得最清楚？'),
 B('A reporter beside the writers praised the dive.','作者身旁的一名记者赞叹这次跳水。'),B('Everyone thought exactly the same thing.','所有人想的都一样。'),B('The applause proved the final score.','掌声证明了最后的得分。'),
 B('We can identify the speaker. Praise tells us his response. A result needs separate evidence.','这句话交代了说话的人。赞叹只是他的反应，比赛结果还得另有依据。')],
 [B('Which detail describes Lü indirectly?','哪一处是对吕伟的侧面描写？'),
 B('A reporter jumps up to praise her.','一名记者跳起来赞叹。'),B('She stretches her arms.','她舒展双臂。'),B('She turns forward.','她向前翻腾。'),
 B('The reporter jumping up to praise Lü Wei shows his reaction to the dive. The other details show her own movements.','记者跳起来赞叹，写的是他对吕伟这一跳的反应。另两处直接写她的动作。')],
 [B('A runner crosses the finish line. Which revision slows that instant with small actions?','一名选手冲过终点。哪句用分解动作的办法放慢了这一刻？'),
 B('She leans forward. Her chest meets the tape. The ribbon curls behind her.','她身体前倾，胸口触线，彩带在身后卷起。'),B('She wins the race.','她赢得了比赛。'),B('The race took place on Friday.','比赛在星期五举行。'),
 B('Three images unpack one crossing. A reader can follow the lean, the contact and the curling tape.','一个冲线动作分成三个画面。读者能逐一看清前倾、触线和彩带卷起。')]
];
const bank=pool.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
for(const el of $('quiz').querySelectorAll('.explain,.feedback,.qnext')){
 el.classList.add('pline');
 if(!el.matches('button'))el.setAttribute('aria-live','polite');
}
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next&&!(e.detail===0&&e.target.closest('.opt')))return;
 const target=$('quiz').querySelector(next?'.qtext':'.feedback');target.tabIndex=-1;target.focus();
});
const clean=s=>s.replace(/[✅❌▶]/gu,'').trim();
for(const q of bank)B(clean(Lab.UI.wrong.en+q.options[0].en),clean(Lab.UI.wrong.zh+q.options[0].zh));
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(clean(t.en),clean(t.zh));
Lab.readAll(()=>clips);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 Lab.registerPool(pool.flat().flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
})();
