(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = sel => [...document.querySelectorAll(sel)];
const pairs = [];
function t(en,zh){ const pair={en,zh}; pairs.push(pair); return pair; }
const L = pair => pair[Lab.lang];
const put = (id,pair) => $(id).textContent=L(pair);
const label = (el,pair) => el.setAttribute('aria-label',L(pair));
const press = (el,on) => el.setAttribute('aria-pressed',String(on));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const root='yw-scroll-description-scale/';
// Frames in pixels of the Commons source. The unmounted panorama begins at x=810.
// The 2:1 window never extends past the painted field.
const views=[
 {at:[34200,900,3600],n:134,name:t('Fields','城郊'),kind:t('Opening · Wide view','开卷 · 远景'),
 title:t('A path into town','一条进城的小路'),start:'画面开卷处',cue:'画面开卷处',gloss:t('At the opening of the scroll','“开卷处”点明从哪里看起。'),
 note:t('A path winds through sparse trees. Mao describes villagers driving donkeys toward town. The verb “drive” tells us how the villagers get the donkeys to move toward town.','疏疏的树枝间，露出一条路。毛宁写乡人赶着驴队进城。“驱赶”写出了乡人怎样让驴队往城里走。')},
 {at:[24550,900,3360],n:86,name:t('River','汴河'),kind:t('Middle · Both banks','中段 · 两岸'),
 title:t('The river carries grain','汴河运粮忙'),start:'画面中段',cue:'画面中段',gloss:t('In the middle of the picture','“中段”把目光移到汴河两岸。'),
 note:t('Boats line the river. Mao describes two jobs. Some workers unload grain. Others haul boats upstream from the bank.','船只一艘接一艘。船工卸下粮包，纤夫在岸上拖船逆水而行。“卸”和“拖”让人看懂汴河怎样运粮。')},
 {at:[19530,578,2270],n:49,name:t('Bridge','拱桥'),kind:t('Middle · One crossing','中段 · 一座桥'),
 title:t('A wooden rainbow','木头架出的飞虹'),start:'汴河上有',cue:'其桥无柱',gloss:t('That bridge has no piers.','“其”回指刚写到的拱桥。'),
 note:t('Look through the arch. No pier divides the water. Mao compares the span to a rainbow. Its two ends lead our eyes back to the markets.','顺着桥弧看，水面上没有桥墩。“架”写木梁横跨两岸。“飞虹”让人看见桥的弧度。再看桥两端，街市连了起来。')},
 {at:[19810,556,932],n:103,name:t('Boat','漕船'),kind:t('Middle · Hands on deck','中段 · 船上特写'),
 title:t('Hands on deck','拱桥下的漕船'),start:'一艘准备',cue:'握篙盘索',gloss:t('Grip the pole, coil the rope.','“握”和“盘”写船夫怎样用手。'),
 note:t('A grain boat approaches the arch. The crew lowers the mast to fit underneath. “Grip” and “coil” show how the crew handles the poles and rope.','这艘漕船运的是粮食。船夫要放倒桅杆，船才能从桥下通过。“握”和“盘”写出了船夫怎样拿篙、收绳。')},
 {at:[6120,892,3500],n:115,name:t('Streets','街市'),kind:t('Final stretch · City streets','后段 · 城内街市'),
 title:t('Beyond the gate','穿过城门'),start:'后段描写',cue:'后段描写',gloss:t('The final section depicts…','“后段”提示我们跟着画卷进城。'),
 note:t('The view opens again. Streets cross and houses line them. Mao lists teahouses, butchers and cart repair shops. The list shows how many trades flourished here.','视野又打开了。街道交错，房屋密密排开。毛宁列举茶坊、肉铺和修理大车的铺子。这串清单让人看出行当之多。')}
];
const total=views.reduce((n,v)=>n+v.n,0);
const moves=views.slice(1).map(v=>t('To '+v.name.en,'前往'+v.name.zh));
const percent=f=>(100*f).toFixed(1)+'%';
const span=v=>percent(v.at[2]/36798);
const play=t('Play','播放'), pause=t('Pause','暂停'),resume=t('Continue','继续');
const replay=t('Replay','重播');
const crossingName=t('A crowded wooden arch above a grain boat. Onlookers line the bank.','漕船驶近木拱桥，桥上人群密集，岸边有人围观。');
const audioName=t('Full Mandarin reading of Dream of Past Splendor','《梦回繁华》原文朗读');
const reviewName=t('Play back your guide','回听导览录音');
// The opening zoom ends at the boat. The five-stop tour follows the essay in order.
let chosen=2,preview=true,finished=false,playing=false,elapsed=0,last=0,frame=0,visible=true,drag=null,voice=0;
const durations=[4300,4700,4200,7500,0], travels=[4200,3000,2900,4600,0];
const hold=()=>preview?300:durations[chosen];
const journey=()=>motion.matches?0:preview?3800:travels[chosen];
const stops=views.map((v,i)=>{
 const b=document.createElement('button');
 b.onclick=()=>select(i);
 $('stops').append(b);
 return b;
});
function camera([x,y,w]){
 const scale=$('stage').getBoundingClientRect().width/w;
 const width=percent(w/36798);
 if($('span').textContent!==width){
   $('span').textContent=width;
   $('widthBar').style.width=width;
 }
 const place=(id,start,ratio)=>$(id).style.transform='translate3d('+((start-x+w/2)*scale)+'px,'+((w/4-y)*scale)+'px,0) scale('+(ratio*scale)+')';
 if(!$('pan').naturalWidth)place('proof',810,36798/2044);
 place('pan',810,3);
 place('hd',17800,1);
 $('hd').style.visibility=x+w/2>=17800 && x-w/2<=21400?'visible':'hidden';
 $('window').style.left=percent((x-w/2-810)/36798);
 $('window').style.width=percent(w/36798);
}
function renderCamera(){
 const v=views[chosen];
 if(!journey()||elapsed<=hold()){
  $('travel').hidden=true;camera(v.at);return;
 }
 const f=Math.min(1,(elapsed-hold())/journey());
 const k=f*f*(3-2*f);
 $('travel').hidden=false;
 const next=views[chosen+1].at;
 camera(v.at.map((a,i)=>a+(next[i]-a)*k));
}
function controls(){
 put('run',playing?pause:finished?replay:elapsed?resume:play);
}
function renderView(){
 const v=views[chosen];
 stops.forEach((b,i)=>{b.textContent=L(views[i].name);press(b,i===chosen);});
 $('lens').value=chosen;
 $('lens').setAttribute('aria-valuetext',L(v.name));
 put('kind',v.kind);put('viewTitle',v.title);put('gloss',v.gloss);put('viewNote',v.note);
 $('cue').textContent=v.cue;
 if(chosen<4)put('travel',moves[chosen]);
 $('count').textContent=v.n+' / '+total+' · '+percent(v.n/total);
 $('textBar').style.width=percent(v.n/total);
 $('rows').innerHTML=views.map((d,i)=>'<tr aria-current="'+(i===chosen)+'"><td>'+L(d.name)+'</td><td lang="zh-CN">'+d.start+'</td><td>'+span(d)+'</td><td>'+d.n+'</td></tr>').join('');
 controls();renderCamera();
}
function cancelVoice(){
 if(voice){voice=0;Lab.stopSpeech();}
 $('voiceFail').hidden=true;
}
function schedule(){
 cancelAnimationFrame(frame);last=0;
 if(preview&&!$('hd').complete&&!$('pan').complete)return;
 if(visible&&playing&&!document.hidden)frame=requestAnimationFrame(tick);
}
for(const image of [$('hd'),$('pan')]){
 image.addEventListener('load',schedule);
 image.addEventListener('error',schedule);
}
function tick(now){
 elapsed+=last?Math.min(90,now-last):0;last=now;
 if(elapsed>=hold()+journey()){
   chosen++;elapsed=0;
   finished=chosen===(preview?3:4);
   if(finished)playing=false;
   renderView();
 }else if(elapsed>hold())renderCamera();
 if(playing)frame=requestAnimationFrame(tick);
}
function select(i,run=false,opening=false){
 cancelVoice();chosen=i;preview=opening;finished=i===4||(opening&&i===3);
 playing=run&&!finished;elapsed=0;renderView();schedule();
}
$('run').onclick=()=>{
 if(finished){select(preview?2:0,true,preview);return;}
 cancelVoice();playing=!playing;controls();schedule();
};
$('again').onclick=()=>select(0,true);
$('reset').onclick=()=>select(2,false,true);

function beginDrag(e){
 if(!e.isPrimary||e.button!==0||drag)return;
 drag={chosen,elapsed,playing,preview,finished,x:e.clientX,id:e.pointerId,target:e.currentTarget};
 e.currentTarget.setPointerCapture(e.pointerId);
 if(e.currentTarget===$('lens')){
  // Keep the native keyboard input. Own the whole pointer gesture so Escape also ends it.
  e.preventDefault();
  $('lens').focus({preventScroll:true});
  slide(e);
 }
 playing=false;schedule();controls();
}
function cancelDrag(e){
 if(!drag||(e?.pointerId!=null&&drag.id!==e.pointerId))return;
 const snapshot=drag;
 drag=null;
 ({chosen,elapsed,playing,preview,finished}=snapshot);
 if(snapshot.target.hasPointerCapture(snapshot.id))snapshot.target.releasePointerCapture(snapshot.id);
 renderView();schedule();
}
for(const el of [$('stage'),$('lens')]){
 el.onpointerdown=beginDrag;
 el.onpointercancel=el.onlostpointercapture=cancelDrag;
 el.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;select(el===$('lens')?+el.value:chosen);
 };
}
function slide(e){
 if(drag?.id!==e.pointerId)return;
 const box=$('lens').getBoundingClientRect();
 const i=Math.min(4,Math.max(0,Math.round(4*(e.clientX-box.left-8)/(box.width-16))));
 if(i!==chosen)select(i);
}
$('lens').onpointermove=slide;
$('lens').oninput=e=>select(+e.target.value);
$('stage').onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const step=Math.max(50,$('stage').clientWidth/6);
 const i=Math.min(4,Math.max(0,drag.chosen+Math.round((e.clientX-drag.x)/step)));
 if(i!==chosen)select(i);
};
window.addEventListener('blur',()=>cancelDrag());
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag();});
new ResizeObserver(renderCamera).observe($('stage'));
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();}).observe($('stage'));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelDrag();halt();renderAction();}
 schedule();
});
$('hear').onclick=()=>{
 playing=false;controls();schedule();cancelVoice();$('reading').pause();$('review').pause();
 const token=voice=Date.now();
 const done=ok=>{if(token===voice){voice=0;$('voiceFail').hidden=!!ok;}};
 try{if(!Lab.speak(views[chosen].cue,{lang:'zh',onend:done}))done(false);}catch{done(false);}
};
$('reading').onerror=()=>{$('audioFail').hidden=false;};
$('reading').onplay=()=>{$('audioFail').hidden=true;cancelVoice();$('review').pause();};
$('review').onplay=()=>{cancelVoice();$('reading').pause();};

// Percent positions refer to the same 3600 × 1800 tile used in the opening.
const actions=[
 [57,33,t('On deck','船上'),t('The crew calls out, grips poles and coils rope.','船夫喊起来，握紧长篙，盘起绳索。'),t('Look for the long poles. “Grip” holds one steady. “Coil” winds loose rope into loops.','找找斜伸的长篙。“握”是抓牢长篙，“盘”是把绳索一圈圈收好。')],
 [43,14,t('On the bridge','桥上'),t('People on the bridge call back.','桥上的人高声回应。'),t('“Answer” tells us that the people on the bridge are responding to the crew’s call.','“回应”说明桥上的人在回答船夫的呼喊。')],
 [59,60,t('On the bank','岸边'),t('People wave from the bank.','岸边的人挥起手臂。'),t('Look for an outstretched arm near the water. Mao describes a wave of encouragement. The wave shows how people on the bank encourage the crew.','看水边伸出的手臂。毛宁写岸上的人挥臂助阵。“挥”写出了岸上的人怎样给船夫助阵。')],
 [21,57,t('Near the bridge','桥头'),t('Some stop. A porter hurries past.','有人停下围看，挑担人还在赶路。'),t('Mao sets watchers beside workers who hurry past. The painting alone cannot tell us what anyone was thinking.','围观的人停住脚，忙着干活的人却顾不上看。仅凭画面，我们无法断定每个人在想什么。')]
];
const playChain=t('Follow all four','连看四处动作'),stopChain=t('Pause here','停在这里');
const continueChain=t('Continue','接着看'),againChain=t('Replay all four','重看四处动作');
const compress=t('Try just “busy”','只写一个“忙”'),expand=t('Bring back the verbs','还原动词');
const busy=[t('Summary','概括'),t('Everyone seems busy.','桥边一片忙碌。'),t('The summary names a mood. It leaves out who answers whom and who walks on.','概括写出了气氛，却看不出谁回应谁，也看不出谁还在赶路。')];
let focus=0,brief=false,timer=0,suspended=false;
const points=actions.map(([x,y],i)=>{
 const b=document.createElement('button'),line=document.createElement('button');
 b.textContent=i+1;b.style.left=x+'%';b.style.top=y+'%';
 b.onclick=line.onclick=()=>{halt();suspended=false;focus=i;brief=false;renderAction();};
 $('pins').append(b);$('chain').append(line);
 return [b,line];
});
function renderAction(){
 const [place,action,why]=brief?busy:actions[focus].slice(2);
 put('who',place);put('action',action);put('actionWhy',why);
 const [x,y]=actions[focus];
 // At 4×, the middle of a 25% crop sits 12.5% from either edge.
 $('zoom').style.backgroundPosition=brief?'center':((x-12.5)/.75)+'% '+((y-12.5)/.75)+'%';
 $('zoom').classList.toggle('wide',brief);
 put('flow',timer?stopChain:suspended?continueChain:focus===3&&!brief?againChain:playChain);put('collapse',brief?expand:compress);
 $('pins').hidden=$('chain').hidden=$('chainTitle').hidden=brief;
 points.forEach(([b,line],i)=>{
  const a=actions[i];
  b.setAttribute('aria-label',(i+1)+' · '+L(a[2]));
  line.innerHTML='<b>'+(i+1)+' · '+L(a[2])+'</b>'+L(a[3]);
  press(b,i===focus);press(line,i===focus);
 });
}
function halt(){if(timer)suspended=focus<3;clearInterval(timer);timer=0;}
$('flow').onclick=()=>{
 if(timer)halt();
 else{
  brief=false;if(!suspended)focus=0;suspended=false;
  timer=setInterval(()=>{focus++;if(focus===3)halt();renderAction();},5200);
 }
 renderAction();
};
$('collapse').onclick=()=>{halt();suspended=false;brief=!brief;renderAction();};
motion.addEventListener('change',()=>{if(motion.matches){cancelDrag();select(chosen,false,preview);halt();renderAction();}});

// Arrange two complete clauses. Only the noun phrases change when repairing the cut.
const draft=[
 t('Grain boats travel along the Bian River.','汴河上，运粮的船来来往往。'),
 t('<mark>An arched bridge</mark> links the markets on both banks.','<mark>一座拱桥</mark>连着两岸的街市。'),
 t('The crew lowers the mast to pass under <mark>that bridge</mark>.','船夫放倒桅杆，准备驶过<mark>那座桥</mark>。'),
 t('Near <mark>an arched bridge on the Bian River</mark>, the crew lowers the mast.','<mark>汴河的一座拱桥</mark>旁，船夫正把桅杆放倒。'),
 t('<mark>This bridge</mark> links the markets on both banks.','<mark>这座桥</mark>连着两岸的街市。')
];
const moveBoat=t('Move boat earlier','船句提前'), moveBack=t('Move bridge earlier','桥句提前');
const nameIt=t('Name the bridge in the boat line','在船句中点明拱桥'),undoName=t('Name it in the bridge line','在桥句中点明拱桥');
const effects=[
 t('“An arched bridge” introduces the crossing. “That bridge” now points to a place we know.','“一座拱桥”先介绍地点。“那座桥”就有了明确的所指。'),
 t('“This bridge” now comes first. The river line names no bridge. Move the boat ahead to introduce it.','“这座桥”跑到了前面。上一句只提到汴河。把船句提前，就能先交代桥。'),
 t('“That bridge” arrives before any bridge has appeared. Try naming the bridge in the boat line.','“那座桥”出现时，上文还没写桥。试着在船句中先点明是哪座桥。'),
 t('Now the boat line introduces an arched bridge. The next sentence uses “this bridge” to refer to the same bridge and then describes the markets on both banks.','现在船句先点出汴河上的拱桥。下句用“这座桥”指同一座桥，再接着介绍两岸的街市。')
];
let earlier=false,named=false;
function tile(i,pair){
 const v=views[i];
 const bridge=i===2||i===3;
 const size=bridge?3600:36798;
 const center=(v.at[0]-(bridge?17800:810))/size;
 const height=bridge?(i===2?145:240):110;
 const y=bridge?(i===2?39:32):50;
 return '<article><div class="slice" aria-hidden="true"><img alt="" src="'+root+(bridge?'bridge':'handscroll')+'.jpg" style="height:'+height+'%;transform:translate(-'+100*center+'%,-'+y+'%)"></div><div><p class="over">'+L(v.name)+'</p><p>'+L(pair)+'</p></div></article>';
}
function renderCut(){
 const order=earlier?[1,3,2]:[1,2,3];
 const lines=[null,draft[0],draft[named?4:1],draft[named?3:2]];
 $('strips').innerHTML=order.map(i=>tile(i,lines[i])).join('');
 put('effect',effects[2*Number(earlier)+Number(named)]);
 put('move',earlier?moveBack:moveBoat);put('repair',named?undoName:nameIt);
}
$('move').onclick=()=>{earlier=!earlier;renderCut();};
$('repair').onclick=()=>{named=!named;renderCut();};
$('restore').onclick=()=>{earlier=false;named=false;renderCut();};
const guide=[
 t('A path slips between the trees toward town.','小路从树间穿过，向城里伸去。'),
 t('I’m stopping at the grain boat so we can see someone on the bank waving to encourage the crew.','我在漕船旁停一停，好让大家看看岸上的人怎样挥手给船夫助阵。'),
 t('Through the gate, rooftops crowd the street.','穿过城门，街两旁的屋顶挤在一起。')
];
// Undo only untouched examples. Switching languages never replaces a student's words.
const fields=all('.draft textarea');
const inserted=new Map();
function syncExamples(){
 $('example').disabled=fields.every(field=>field.value.trim());
 $('undo').hidden=!inserted.size;
 if(status===4&&fields.some(field=>field.value.trim())){status=clip?2:0;updateMic();}
}
fields.forEach(field=>field.oninput=()=>{inserted.delete(field);syncExamples();});
$('example').onclick=()=>{
 fields.forEach((field,i)=>{
  if(field.value.trim())return;
  inserted.set(field,i);
  field.value=L(guide[i]);
 });
 syncExamples();
 fields.find(field=>inserted.has(field))?.focus();
};
$('undo').onclick=()=>{
 for(const field of inserted.keys())field.value='';
 inserted.clear();syncExamples();
 $('example').focus();
};
const record=t('Record guide','开始录音'),stop=t('Stop recording','停止录音'),waiting=t('Cancel request','取消请求'),preparing=t('Preparing…','处理中……');
const notes=[
 t('Read your lines aloud, or allow microphone access to record.','试着读一遍。也可以允许使用麦克风来录音。'),
 t('Recording on this device. Stop when you finish.','正在本机录音。读完后请点停止录音。'),
 t('Listen back below. Download before making a new recording.','可以在下方回听。再次录音前请先下载想保留的录音。'),
 t('The microphone is unavailable. Rehearse aloud or download your script.','麦克风暂不可用。可以直接朗读，或下载讲稿。'),
 t('Write at least one line to save a script.','先写一句，就可以保存讲稿。'),
 t('Finish the microphone prompt to begin.','请先在浏览器里选择是否允许使用麦克风。'),
 t('Preparing playback…','正在准备回放……')
];
let recorder=null,clip='',status=0,request=0;
function updateMic(){
 put('mic',status===1?stop:status===5?waiting:status===6?preparing:record);
 $('mic').disabled=status===6;
 put('recNote',notes[status]);$('save').disabled=[1,5,6].includes(status);
}
function release(r){r?.stream.getTracks().forEach(track=>track.stop());}
$('mic').onclick=async()=>{
 const token=++request;
 if(status===5){status=clip?2:0;updateMic();return;}
 if(recorder?.state==='recording'){status=6;updateMic();recorder.stop();release(recorder);return;}
 let stream;
 try{
  if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error();
  status=5;updateMic();
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==request){stream.getTracks().forEach(track=>track.stop());return;}
  $('review').pause();$('reading').pause();Lab.stopSpeech();
  const r=recorder=new MediaRecorder(stream),chunks=[];
  r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  r.onerror=()=>{release(r);if(recorder===r){status=3;updateMic();}};
  r.onstop=()=>{
   release(r);
   if(recorder!==r)return;
   recorder=null;
   if(chunks.length&&status!==3){
    if(clip)URL.revokeObjectURL(clip);
    const mime=r.mimeType||chunks[0].type;
    clip=URL.createObjectURL(new Blob(chunks,{type:mime}));
    $('review').src=$('download').href=clip;
    $('download').download='qingming.'+(mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm');
    $('review').hidden=$('download').hidden=false;
    status=2;
   }else status=3;
   updateMic();
  };
  r.start();status=1;
 }catch{stream?.getTracks().forEach(track=>track.stop());if(request!==token)return;status=3;}
 updateMic();
};
window.addEventListener('pagehide',e=>{
 ++request;
 if(status===5){status=clip?2:0;updateMic();}
 cancelVoice();halt();renderAction();
 if(recorder?.state==='recording')recorder.stop();
 release(recorder);
 if(clip&&!e.persisted)URL.revokeObjectURL(clip);
});
$('save').onclick=()=>{
 const text=all('.draft textarea').map(a=>a.value.trim()).filter(Boolean).join('\n\n');
 if(!text){status=4;updateMic();return;}
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
 a.download='qingming.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 if(status===4){status=clip?2:0;updateMic();}
};
const pageTitle=t('How Does Mao Ning Describe the Bridge and the Boat?','《梦回繁华》怎样写桥和船？');
function render(){
 cancelVoice();renderView();renderAction();renderCut();updateMic();
 label(document.querySelector('.lab-nav .home'),Lab.UI.home);
 const subject=document.querySelector('.lab-nav .crumb a');
 if(subject&&Lab.subject)label(subject,Lab.subject);
 for(const [field,i] of inserted)field.value=L(guide[i]);
 syncExamples();
 if(!Lab.topic)document.title=L(pageTitle)+' · '+L(Lab.UI.home);
 $('crossing').alt=L(crossingName);
 label($('reading'),audioName);label($('review'),reviewName);
 $('trip').innerHTML=guide.map((v,i)=>tile([0,3,4][i],v)).join('');
}
Lab.onLang(render);
Lab.ready(()=>{
 const crumb=document.querySelector('.lab-nav .crumb');
 if(crumb&&!Lab.topic){
  const title=document.createElement('span');title.className='t';
  title.innerHTML='/ <span data-zh="《梦回繁华》怎样写桥和船？">How Does Mao Ning Describe the Bridge and the Boat?</span>';
  crumb.append(title);
 }
 select(2,!motion.matches,true);
});
const question=(q,...answers)=>({q,explain:answers.pop(),options:answers,answer:0});
const quiz=[
 question(t('Which route follows Mao’s description of the painting?','哪条路线符合毛宁介绍画面的顺序？'),
 t('Outskirts → river → streets','城郊 → 汴河 → 街市'),t('River → outskirts → streets','汴河 → 城郊 → 街市'),t('Gate → river → fields','城门 → 汴河 → 田野'),
 t('Mao describes the outskirts first, then the Bian River and finally the city streets.','毛宁先写城郊，再写汴河，最后写城里的街市。')),
 question(t('In “that bridge has no piers,” what does “that” point back to?','“其桥无柱”的“其”回指什么？'),
 t('The arch just introduced over the Bian River','刚介绍的汴河拱桥'),t('The grain boat below','桥下的漕船'),t('The city gate ahead','前方的城门'),
 t('The earlier noun names the bridge. The next clause describes its structure.','前面先说汴河上有一座拱桥，后面接着说这座桥的结构。')),
 question(t('Which sequence brings the reader steadily closer?','哪一组让读者的目光一步步靠近？'),
 t('Riverbanks → arch → hands on a rope','汴河两岸 → 拱桥 → 盘索的手'),t('Rope → boat → river','绳索 → 漕船 → 汴河'),t('Fields → river → streets','田野 → 汴河 → 街市'),
 t('Each step singles out a smaller part of the previous scene.','从两岸选出一座桥，再聚焦桥下的手。范围越来越小。')),
 question(t('Why keep both “grip” and “coil” in the boat description?','写船夫时，为什么要保留“握”和“盘”？'),
 t('Each shows a different action with a different object.','两个动作各有对象，让人看见手怎样忙。'),t('They tell us how heavy the boat is.','可以说明船有多重。'),t('They prove that the boat passed safely.','可以证明船已平安过桥。'),
 t('The two verbs show how the crew grips the poles and coils the rope.','两个动词分别写船夫怎样握住长篙、怎样收起绳索。')),
 question(t('What does comparing the scroll to music explain?','把长卷比作乐章，说明了什么？'),
 t('Changes in the density and pace of scenes','画面疏密和节奏的变化'),t('The song the crew sang','船夫唱的曲子'),t('The exact speed for unrolling the silk','展开手卷的准确速度'),
 t('A slow opening and quicker beats help us imagine a change in visual rhythm.','由舒缓到急促的节拍，能让人感受到画面节奏的变化。')),
 question(t('The boat gets 103 characters and the bridge gets 49. What does that support?','写船用103字，写桥用49字。这能说明什么？'),
 t('Mao spends more words on the boat scene.','作者用更多笔墨写船边这一幕。'),t('The boat takes twice as long to read about.','读船这一部分一定要用两倍时间。'),t('The boat is twice as wide as the bridge.','船的宽度是桥的两倍。'),
 t('Counts show the space given to each passage. Reading speed and real sizes need other evidence.','字数能帮助比较详略。朗读速度和实物大小都需要别的证据。')),
 question(t('The boat line now comes first. Which opening gives “this bridge” a clear reference later?','把船句放到前面后，怎样开头能让下文的“这座桥”有所指？'),
 t('A boat nears an arched bridge on the Bian River.','一艘船驶近汴河上的一座拱桥。'),t('A boat nears that place.','一艘船向那里驶去。'),t('A boatman coils rope.','一个船夫正在盘绳。'),
 t('Giving the bridge a name and location helps readers follow the next sentence.','先交代拱桥和它的位置，下一句就能顺着写下去。')),
 question(t('Which guide line uses a detail to explain why the crossing feels crowded?','哪句导览词用细节说明了桥头的拥挤？'),
 t('Onlookers stop as porters press past them.','看客停下脚步，挑担人从身边挤过。'),t('This is the busiest bridge in the world.','这是世上最热闹的桥。'),t('Everyone is afraid the boat will sink.','人人都害怕船会沉。'),
 t('The onlookers and the porters squeezing past them share a small space at the bridge.','停下围观的人和从他们身边挤过的挑担人，都在桥头这一小块地方。'))
];
Lab.quiz($('questions'),quiz);
const quizBox=$('questions');
quizBox.querySelector('.feedback').setAttribute('role','status');
quizBox.querySelector('.qtext').tabIndex=-1;
quizBox.addEventListener('click',e=>{
 if(e.target.matches('.opt'))quizBox.querySelector('.qnext').focus({preventScroll:true});
 if(e.target.matches('.qnext'))quizBox.querySelector('.qtext').focus();
});
// Register both languages, including inactive edits, audio states and every quiz option.
const plain=s=>s.replace(/<\/?mark>/g,'');
const texts=pairs.flatMap(pair=>['zh','en'].map(lang=>[plain(pair[lang]),lang]));
views.forEach(v=>texts.push([v.cue,'zh',{style:'prose',work:'梦回繁华'}],[v.start,'zh']));
for(const lang of ['zh','en']){
 for(const key of ['right','nextQ','again'])texts.push([Lab.UI[key][lang],lang]);
 for(const q of quiz)texts.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
 for(const section of all('#walk [data-nav]'))texts.push([lang==='zh'?section.dataset.navZh:section.dataset.nav,lang]);
}
actions.forEach((a,i)=>['zh','en'].forEach(lang=>{
 const name=(i+1)+' · '+a[2][lang];
 texts.push([name,lang],[name+' '+a[3][lang],lang]);
}));
all('#walk [data-zh],#walk [data-zh-placeholder]').forEach(el=>{
 texts.push([el.dataset.en||el.placeholder||el.textContent,'en'],[el.dataset.zh||el.dataset.zhPlaceholder,'zh']);
});
Lab.readAll(()=>texts);
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(a=>[[a.en,'en'],[a.zh,'zh']])));
})();
