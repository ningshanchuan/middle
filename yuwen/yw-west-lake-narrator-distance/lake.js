(() => {
'use strict';
const $=id=>document.getElementById(id), B=(en,zh)=>({en,zh}), L=Lab.L;
const staticText=[...document.querySelectorAll('header [data-zh], main [data-zh]')].map(e=>B(e.textContent,e.dataset.zh));
for(const section of document.querySelectorAll('main [data-nav]'))staticText.push(B(section.dataset.nav,section.dataset.navZh));
const style={style:'wenyan',work:'湖心亭看雪'};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const set=(id,value)=>{$(id).textContent=L(value)};
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
const words={
 play:B('Play','播放'),pause:B('Pause','暂停'),resume:B('Resume','继续'),again:B('Replay ending','重播结尾'),
 unavailable:B('Audio is unavailable. Follow the text here or try Yang Bo’s recording below.','暂时无法播放。可以对照文字阅读，或试试下方杨波的朗读。'),
 loading:B('Preparing the Chinese reading…','正在准备朗读…'),
 playing:B('Chinese reading in progress…','正在朗读原文…'),
 paused:B('Reading paused.','朗读已暂停。'),
 photo:B('A covered boat and its reflection on West Lake. The hills fade into haze.','西湖上的游船和倒影，远山隐入雾中。'),
 missing:B('Photo unavailable. Compare the boat and its reflection in the illustrated lake above.','照片暂时无法显示。可以回到上面的插画，比较小船和倒影。'),
 wide:B('From shore, the dark hull and roof nearly merge. Zoom in on the boat.','从岸上望去，船身和船顶几乎连成一块。试着放大游船。'),
 close:B('At three times the size, you can see the individual rectangular windows. Look below for the gaps in their reflection.','放大三倍，可以看清一扇扇方形的舱窗。再看看下方水里断断续续的倒影。')
};
const views=[
 ['天与云与山与水，上下一白。',
 B('Sky and clouds and hills and water. All white.','天和云和山和水，上下一片雪白。'),
 B('The narrator takes in the whole lake.','“我”望向整个湖面。'),
 B('The narrator describes the scene.','叙述者“我”在写景。'),
 B('Sky and clouds and hills and water. Each 与 joins another layer until the edges disappear.','天与云与山与水。三个“与”连在一起，景物的边界也模糊了。'),
 B('A fine causeway, a tiny pavilion and a boat on a white lake.','雪湖上，一道长堤、一点亭影、一叶小舟。')],
 ['独往湖心亭看雪。',
 B('I went alone to see the snow at Mid-Lake Pavilion.','我独自去湖心亭看雪。'),
 B('The traveler sees snow from the boat.','“我”从船上看雪。'),
 B('The narrator says he went alone.','“我”说自己“独往”。'),
 B('Look beside the traveler. The later phrase “two or three grains” makes room for another person aboard.','看“我”身旁。下文把舟中人写成“两三粒”，已经暗示船上还有别人。'),
 B('Beside a glowing stove, a traveler in a red cloak shares a boat with a boatman.','一个披红衣的旅人围着火炉，身旁还有船夫。')],
 ['“湖中焉得更有此人！”',
 B('“Who knew there was another like us on the lake!”','“湖上竟还有这样的人！”'),
 B('Two visitors spot the arriving traveler.','亭中两人看见刚到的“我”。'),
 B('The visitors exclaim in delight.','亭中人惊喜地说。'),
 B('In their greeting, “I” becomes 此人, “this person.” Someone else came for the same view.','“我”成了别人嘴里的“此人”。他们惊喜地认出，又来了一个雪夜赏景的人。'),
 B('The traveler reaches the pavilion. Two visitors sit by a boy warming wine.','旅人来到亭前。亭中两人相对而坐，童子在旁温酒。')],
 ['“更有痴似相公者！”',
 B('“There are others just as smitten as you, sir.”','“还有跟您一样痴迷的人呢。”'),
 B('The boatman looks back on the meeting.','在舟子眼里，三人都是痴迷雪景的人。'),
 B('The boatman mutters the last words.','舟子低声说出末句。'),
 B('“You, sir” points back to “I.” The narrator lets someone else describe him. We never hear his reply.','“相公”指的正是“我”。叙述者让旁人来评说自己，没再写自己的回答。'),
 B('Back aboard, the boatman stands behind his passenger. The pavilion recedes.','回到船上，舟子站在旅人身后，亭影渐远。')]
];
const speakers=[B('Narrator · I','叙述者 · 余'),B('Narrator · alone','叙述者 · 独往'),B('Visitors · delight','亭中人 · 大喜'),B('Boatman','舟子 · 喃喃')];
$('trace').onclick=()=>{
 $('marker').hidden=!$('marker').hidden;
 pressed($('trace'),!$('marker').hidden);

};
// Static washes, ripples and flurries are built once per viewport size.
function draw(parent,tag,attrs){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 parent.append(el);return el;
}
let W,seed,journey=0,step=0,running=false,elapsed=0,frame=0,last=0,flakeTime=0,flakes=[];
const random=()=> (seed=seed*16807%2147483647)/2147483647;
const mix=(a,b,t)=>a+(b-a)*t;
function landscape(){
 const box=$('scene').getBoundingClientRect();
 const width=Math.round(Math.max(450,420*(box.width||1100)/(box.height||420)));
 if(W===width)return;
 W=width;
 $('scene').setAttribute('viewBox','0 0 '+W+' 420');
 seed=690;
 for(const id of ['hills','shore','snow','ripples'])$(id).replaceChildren();
 for(let layer=0;layer<5;layer++){
  let d='M-70 244',h=0;
  for(let x=-70;x<W+80;x+=4){
   const t=x/W;
   h=.8*h+5*(random()-.5);
   const peak=65*Math.pow(Math.abs(t-.48)*2,1.6)+16*Math.sin(t*14+layer*2.3)+8*Math.sin(t*33+layer*5)+h;
   d+='L'+x+' '+Math.min(241,172+layer*18-peak*.78).toFixed(1);
  }
  draw($('hills'),'path',{d:d+'V247Z',fill:'url(#wash)',opacity:.19+layer*.082});
 }
 const shore=$('shore');
 draw(shore,'path',{d:'M-10 249Q'+(.24*W)+' 248 '+(.64*W)+' 239L0 245Z',fill:'#58747c'});
 for(let i=0;i<36;i++){
  const t=random()*.56,s=(.16+random()*.47)*(1-t);
  draw(shore,'use',{href:'#pine',transform:'translate('+t*W+' '+(246-10*t)+') scale('+s+')',opacity:.6});
 }
 for(let i=0;i<110;i++){
  const x=random()*W,y=249+random()*171;
  draw($('ripples'),'path',{d:'M'+x+' '+y+'l'+(8+random()*130)+' -1 -17 2Z',fill:i%3?'#fff':'#729ba3',opacity:.1+random()*.4});
 }
 flakes=[];
 for(let layer=0;layer<3;layer++){
  const g=draw($('snow'),'g',{fill:'#fff',opacity:.61+.13*layer});
  const group=draw(g,'g',{id:'flurry'+layer});
  for(let i=0;i<W/6;i++)draw(group,'circle',{cx:random()*(W+40)-20,cy:random()*420,r:(.6+random())*(1+layer*.59)});
  draw(g,'use',{href:'#flurry'+layer,y:-420});flakes.push(g);
 }
 paint();snow();
}
function paint(){
 const k=Math.min(2,Math.floor(journey)),t=journey-k;
 const compact=Math.min(1,W/845);
 function place(id,shots){
  const [x,y,s]=shots[k].map((n,i)=>mix(n,shots[k+1][i],t));
  $(id).setAttribute('transform','translate('+x*W+' '+y+') scale('+s+')');
  if((id==='island')===(step===2)){
   const [dx,dy]=[[14,72],[14,72],[0,-2],[-124,93]][step];
   $('marker').style.left=(100*(x+dx*s/W))+'%';
   $('marker').style.top=(100*(y-dy*s)/420)+'%';
  }
 }
 place('island',[[.71,245,.21],[.8,236,.36],[.58,347,1.08*compact+.19],[.25,242,.26]]);
 place('boat',[[.38,310,.31],[.47,354,1.24*compact+.27],[.14,383,.53*compact],[.59,350,1.06*compact+.29]]);
 const ashore=Math.max(0,1-Math.abs(journey-2)*2);
 $('aboard').setAttribute('opacity',1-ashore);
 $('arrived').setAttribute('opacity',ashore);
 $('shore').setAttribute('transform','translate('+(-journey*W*.07)+' 0)');
 $('hills').setAttribute('transform','translate('+(-journey*18)+' 0)');
}
function snow(){
 flakes.forEach((g,i)=>g.setAttribute('transform','translate('+Math.sin(flakeTime*.0007+i)*16+' '+(flakeTime*(.014+.009*i)%420)+')'));
}
const stops=[...$('stops').children];
function describe(i){
 step=i;
 const [line,gloss,eye,voice,why,alt]=views[i];
 $('marker').classList.toggle('below',i===2);
 set('marker',speakers[i]);
 set('line',line);set('gloss',gloss);set('eye',eye);set('voice',voice);set('why',why);
 $('scene').setAttribute('aria-label',L(alt));
 $('distance').value=i;
 $('distance').setAttribute('aria-valuetext',stops[i].dataset[Lab.lang]+' · '+(i+1)+' / 4');
 $('position').textContent=(i+1)+' / 4';
 stops.forEach((button,k)=>pressed(button,k===i));
}
const hold=3500,travel=1500,cycle=hold+travel,finish=cycle*3+hold;
const ease=t=>t*t*(3-2*t);
let settling=false,drag=null;
function control(){
 set('go',running?words.pause:elapsed>0&&elapsed<finish?words.resume:words.play);
}
function halt(){
 cancelAnimationFrame(frame);
 running=false;settling=false;control();
}
function pose(pos){
 journey=pos;
 if(step!==Math.round(pos))describe(Math.round(pos));
 paint();
}
function tick(now){
 const dt=last?Math.min(80,now-last):0;last=now;
 elapsed=Math.min(finish,elapsed+dt);
 const k=Math.floor(elapsed/cycle);
 const pos=k+(motion.matches?0:ease(Math.max(0,(elapsed%cycle-hold)/travel)));
 if(journey!==pos)pose(pos);
 if(!motion.matches){flakeTime+=dt;snow()}
 if(elapsed>=finish){halt();return}
 frame=requestAnimationFrame(tick);
}
function start(){
 if(settling)pose(elapsed===finish?3:elapsed/cycle);
 halt();running=true;last=0;control();frame=requestAnimationFrame(tick);
}
function seek(i,animate=false){
 halt();
 elapsed=i===3?finish:i*cycle;
 control();
 const from=journey;
 // A jump across several views must not flash unrelated speakers.
 if(!animate||motion.matches||from===i||Math.abs(i-from)>1){pose(i);return}
 const t0=performance.now();
 settling=true;
 function slide(now){
  const t=Math.min(1,Math.max(0,(now-t0)/360));
  pose(mix(from,i,ease(t)));
  if(t<1)frame=requestAnimationFrame(slide);
  else settling=false;
 }
 frame=requestAnimationFrame(slide);
}
function reset(){
 seek(0);flakeTime=0;snow();
 $('marker').hidden=false;pressed($('trace'),true);
}
$('reset').onclick=reset;
$('replay').onclick=()=>{reset();start()};
$('go').onclick=()=>{if(running)halt();else{if(elapsed>=finish)reset();start()}};
stops.forEach((b,k)=>b.onclick=()=>seek(k,true));

// The native range is also the keyboard equivalent of dragging across the painting.
const scene=$('scene'),range=$('distance');
function beginDrag(e){
 if(drag||e.isPrimary===false||e.button>0)return;
 if(settling)seek(elapsed===finish?3:elapsed/cycle);
 drag={id:e.pointerId,scene:e.currentTarget===scene,x:e.clientX,step,running,elapsed,journey,flakeTime};
 halt();
 if(drag.scene)scene.setPointerCapture?.(e.pointerId);
}
function cancelDrag(e){
 if(!drag||e?.pointerId!=null&&e.pointerId!==drag.id)return;
 const old=drag;drag=null;
 halt();elapsed=old.elapsed;flakeTime=old.flakeTime;
 describe(old.step);pose(old.journey);snow();control();
 if(old.running&&!document.hidden)start();
}
scene.addEventListener('pointerdown',beginDrag);
range.addEventListener('pointerdown',beginDrag);
scene.addEventListener('pointermove',e=>{
 if(!drag?.scene||drag.id!==e.pointerId)return;
 const delta=(e.clientX-drag.x)*3/scene.getBoundingClientRect().width;
 pose(Math.max(0,Math.min(3,drag.journey+delta)));
});
range.oninput=()=>seek(Number(range.value));
window.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const old=drag;drag=null;
 if(old.scene)seek(step,true);
 else seek(Number(range.value));
});
for(const event of ['pointercancel','lostpointercapture','blur'])window.addEventListener(event,cancelDrag);
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
window.addEventListener('resize',landscape);
motion.addEventListener('change',()=>{if(motion.matches){cancelDrag();seek(step)}});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelDrag();if(settling)seek(step);else halt();pauseEnding();stopAudio()}
});
if(window.IntersectionObserver){
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting)continue;
   if(entry.target===scene&&running)halt();
   if(entry.target===$('ending'))pauseEnding();
  }
 });
 observer.observe(scene);observer.observe($('ending'));
}

// Each phrase is also a selectable reading unit. Punctuation follows the Grade 9 print text.
const phrases=[
 ['崇祯五年十二月，','崇祯五年农历十二月，','In the twelfth lunar month of the fifth Chongzhen year,',B('Chongzhen was a Ming reign title. The textbook dates its fifth year to 1632.','崇祯是明朝的年号。教材把崇祯五年注为公元1632年。')],
 ['余住西湖。','我住在西湖边。','I lived by West Lake.',B('余 means “I.” The narrator took part in the event.','余，我。讲述这段往事的人也是亲历者。')],
 ['大雪三日，','大雪连下了三天，','Heavy snow fell for three days.',B('Three days of snow prepare us for the silence on the lake.','“三日”写雪下得久，为后文湖上的寂静作铺垫。')],
 ['湖中人鸟声俱绝。','湖上人声、鸟声全消失了。','Voices and birdcalls fell silent across the lake.',B('俱 means “all.” 绝 means “cease.” He records an absence of sound. People can still be there.','俱，全。绝，消失。听不见人声，湖上仍可能有人。')],
 ['是日更定矣，','这天晚上八点左右，','That evening, around eight,',B('更定 (gēng dìng) marks the start of the first night watch. A watch was a division of the night.','是，这。更定（gēng dìng），指初更开始，约在晚上八时。古人把一夜分成五更。')],
 ['余拏一小舟，','我撑着一条小船，','I poled a little boat,',B('拏 (ná) means to push a boat along with a pole.','拏（ná），撑船。')],
 ['拥毳衣炉火，','裹着皮衣，围着火炉，','wrapped in fur beside a stove,',B('毳衣 (cuì yī) is a fur coat. One verb, 拥, does two jobs. He wraps himself in fur and huddles by the stove.','毳衣（cuì yī），皮衣。“拥”管两样东西，裹着皮衣，围着火炉。')],
 ['独往湖心亭看雪。','独自去湖心亭看雪。','and went alone to Mid-Lake Pavilion to see the snow.',B('独 marks how he set out. The narrator gives no hint of an arranged meeting.','独，独自。先写独往，后写偶遇。去看雪时没约同好。')],
 ['雾凇沆砀，','冰花周围弥漫着白汽，','White mist hung around the ice crystals.',B('雾凇 (wù sōng) means rime, ice that forms when fog droplets freeze on surfaces. 沆砀 (hàng dàng) describes white vapor spreading everywhere.','雾凇（wù sōng），雾滴在枝叶等物体上冻结成的冰晶。沆砀（hàng dàng），白汽弥漫的样子。')],
 ['天与云与山与水，','天和云和山和水，','Sky and clouds and hills and water,',B('Each 与 means “and.” Together they join sky, clouds, hills and water in one phrase.','三个“与”都是“和”，把天、云、山、水连成一句。')],
 ['上下一白。','从上到下全白了。','all white from top to bottom.',B('一 means “entirely” here. Soon it counts single marks in the white.','这里的“一”是全。下文“一痕”的“一”才表示数量。')],
 ['湖上影子，','湖上隐约可见的影子，','Only a few shapes showed on the lake.',B('The outline of each thing begins to emerge from the white.','“影子”指隐约可见的轮廓。从满眼白色转到几点暗影。')],
 ['惟长堤一痕、','只有长堤的一道浅痕、','The long causeway was a faint streak.',B('惟 means “only.” A causeway is a raised path across water. It has dwindled to one stroke.','惟，只有。长堤在雪里只隐隐露出一道痕迹。')],
 ['湖心亭一点、','湖心亭的一个小点、','The pavilion was a dot.',B('From far away the pavilion looks like a dot. The next paragraph describes what is inside.','远看湖心亭像一个小点。第二段写到了亭内的情形。')],
 ['与余舟一芥、','和我那草叶般的小船、','My boat was a blade of grass.',B('芥 (jiè) means a tiny grass plant. The narrator now pictures his own boat as part of the view.','芥（jiè），小草。写“余舟”，把自己的船也放进远景。')],
 ['舟中人两三粒而已。','船上两三个米粒般的人影罢了。','The people aboard were two or three grains. That was all.',B('粒 suggests the size of grains. 而已 means “that is all.” Pause here before the voices break in.','粒，像米粒一样小。而已，罢了。稍停一下，下一段就有人声了。')],
 ['到亭上，','到了亭里，','When I reached the pavilion,',B('The omitted subject is still “I.” Now the view is close enough to pick out a mat.','省略的主语是“余”。走近后，连铺的毡子都看得见了。')],
 ['有两人铺毡对坐，','有两个人铺着毛毡，相对而坐，','two men sat facing each other on felt mats.',B('毡 (zhān) is felt, a thick wool fabric. 对 tells us which way the men face.','毡（zhān），用兽毛压成的厚片。“对”写两人面对面坐着。')],
 ['一童子烧酒炉正沸。','一个小童在温酒，炉上的酒正沸腾。','A boy was heating wine. It bubbled on the stove.',B('Here 烧酒 means to heat wine. 炉正沸 tells us the wine on the stove is boiling.','这里的“烧酒”是温酒。“炉正沸”写炉上的酒正在沸腾。')],
 ['见余大喜曰：','他们见了我，十分高兴地说：','They were delighted to see me and cried,',B('The two visitors are the unspoken subject of 见 and 曰. Now the narrator is the person being seen.','“见”和“曰”的主语都是亭中两人。“余”成了被看见的人。')],
 ['“湖中焉得更有此人！”','“想不到湖上还有这样的人！”','“Who knew there was another like us on the lake!”',B('焉得 expresses surprise. 更 (gèng) means “also.” 此人 points to the narrator.','焉得，哪能。更（gèng），还。此人指张岱。反问里满是意外的惊喜。')],
 ['拉余同饮。','他们拉我一起喝酒。','They pulled me over to share their wine.',B('拉 means they pulled him over to share their wine. It shows how eager they were to welcome him. Zhang Dai asks their names later.','“拉”写出两人热情地邀张岱喝酒。几人先同饮，张岱后来才问姓名。')],
 ['余强饮三大白而别。','我尽力喝了三大杯酒，便告别了。','I managed three large cups of wine and said goodbye.',B('强 (qiǎng) means to make an effort. 白 here means a wine cup. Compare the color in 一白.','强（qiǎng），尽力。白，酒杯。和“上下一白”里的颜色义不同。')],
 ['问其姓氏，','我问他们的姓氏，','I asked their surnames.',B('The subject is “I.” 其 points to the visitors.','“问”的主语是“我”。“其”指亭中两人。')],
 ['是金陵人，客此。','他们是金陵人，客居在这里。','They were from Jinling and staying here as guests.',B('Jinling is present-day Nanjing. 客 acts as a verb, to stay away from home. We never learn their names.','金陵，今南京。客，客居，在这里作动词。文章写了籍贯，却没留下姓名。')],
 ['及下船，','等到回到船上，','As I went back down to the boat,',B('及 means “when.” Picture the step down from the pavilion to the boat.','及，等到。联系行程，是从亭上下来，回到船上。')],
 ['舟子喃喃曰：','船夫低声嘀咕道：','the boatman muttered,',B('舟子 is the boatman. 喃喃 (nán nán) suggests a low voice. Compare the visitors’ delighted cry.','舟子，船夫。喃喃（nán nán），低声念叨。跟亭中人的“大喜”对照着读。')],
 ['“莫说相公痴，','“别说您痴迷，','“Don’t say you’re the only one so smitten, sir.',B('相公 was a respectful way to address a gentleman. 痴 (chī) suggests unusual devotion.','相公，旧时对士人的尊称。痴（chī），这里可理解为痴迷于赏雪。')],
 ['更有痴似相公者！”','还有跟您一样痴迷的人呢！”','There are others just as smitten as you.”',B('者 means “those who.” 似 means “like.” The boatman says the two visitors love watching snow as much as the narrator does. The boatman has the final word.','者，……的人。“似”是相像，舟子说两位客人和“我”一样爱看雪。最后说话的是舟子。')]
];
const join=(a,b,k)=>phrases.slice(a,b).map(p=>p[k]).join(k===2?' ':'');
const paragraphs=[[0,16],[16,phrases.length]];
const full=paragraphs.map(([a,b])=>[join(a,b,0),join(a,b,1),join(a,b,2)]);
const units=[];
paragraphs.forEach(([a,b])=>{
 const part=document.createElement('div');
 for(let i=a;i<b;i++){
  const btn=document.createElement('button');
  btn.textContent=phrases[i][0];
  btn.onclick=()=>{
   stopAudio();select(i);
   if(window.innerWidth<=870){
    $('selected').focus({preventScroll:true});
    $('selected').scrollIntoView?.({block:'center'});
   }
  };
  part.append(btn);units.push(btn);
 }
 $('original').append(part);
});
// Break the two long translations at scene changes for natural read-aloud pauses.
const translations=[[0,9],[9,16],[16,25],[25,29]].map(([a,b])=>[null,join(a,b,1),join(a,b,2)]);
for(const k of [1,2]){
 const box=document.createElement('div');box.lang=k===1?'zh':'en';
 for(const p of translations){const node=document.createElement('p');node.textContent=p[k];box.append(node)}
 $('parallel').append(box);
}
let current=0;
function select(i){
 current=(i+phrases.length)%phrases.length;
 units.forEach((b,k)=>pressed(b,current===k));
 set('index',(current+1)+' / '+phrases.length);
 ['selected','modern','english','note'].forEach((id,k)=>set(id,phrases[current][k]));
}
$('prev').onclick=()=>{stopAudio();select(current-1)};
$('next').onclick=()=>{stopAudio();select(current+1)};
$('selected').tabIndex=-1;
$('returnPhrase').onclick=()=>{
 units[current].focus({preventScroll:true});
 units[current].scrollIntoView?.({block:'center'});
};

// Keep playback feedback local. An old callback must not clear a newer request.
let audioToken=0,audioStatus=null,audioCheck=0;
function stopAudio(){
 ++audioToken;clearInterval(audioCheck);
 if(audioStatus)audioStatus.textContent='';
 audioStatus=null;
 Lab.stopSpeech();
}
function listen(text,id){
 stopAudio();
 const token=audioToken;
 const status=audioStatus=$(id);
 status.textContent=L(words.loading);
 const done=ok=>{
  if(token!==audioToken)return;
  clearInterval(audioCheck);
  if(ok||Lab.speechHalted()){status.textContent='';audioStatus=null}
  else status.textContent=L(words.unavailable);
 };
 let request;
 try{request=Lab.speak(text,{lang:'zh',rate:.86,onend:done})}catch{done(false);return}
 if(!request){done(false);return}
 audioCheck=setInterval(()=>{
  if(!Lab.speaking()){done(!request.pending||!!window.speechSynthesis);return}
  const message=L(Lab.speechPaused()?words.paused:words.playing);
  if(status.textContent!==message)status.textContent=message;
 },400);
}
$('hear').onclick=()=>listen(phrases[current][0],'readStatus');
$('recite').onclick=()=>listen(join(0,phrases.length,0),'readStatus');
$('stop').onclick=stopAudio;

// Editing only affects this comparison. The original and the crossing always keep the complete ending.
const moments=[
 [19,21,B('Visitors · delight','亭中人 · 大喜'),B('They see “another” snow lover. Their surprise shows how unlikely a meeting seemed.','他们看到了另一位赏雪人。一声惊叹，可见这场相遇多么出人意料。')],
 [22,25,B('Narrator · farewell','叙述者 · 道别'),B('He asks for surnames but records only a place. They share a drink before we learn where they come from.','问的是姓氏，写下的却是籍贯。三人已经同饮，读者才知道客人从哪里来。')],
 [25,29,B('Boatman · a murmur','舟子 · 喃喃'),B('The last voice belongs to the boatman. He says the two strangers are “just as” smitten as the man who set out alone.','最后开口的是舟子。他用“似”来比较，说两位客人和独自出发的“我”一样爱看雪。')]
].map(([a,b,title,effect])=>({title,effect,line:join(a,b,0),gloss:B(join(a,b,2),join(a,b,1))}));
const edited=B('The narrator gets the last word. We know the strangers came from Jinling. We lose the boatman’s comparison and his word 痴.','故事停在“客此”，最后说话的是叙述者。这一版仍交代客人来自金陵，删去了舟子用“痴”来比较三人的话。');
let cut=false,beat=2,timer=0,remaining=0,due=0;
const timeline=[$('welcome'),$('leave'),$('aside')];
function edit(){
 const m=moments[beat];
 set('caption',m.title);set('excerpt',m.line);set('rendering',m.gloss);
 set('effect',cut&&beat===1?edited:m.effect);
 $('meeting').setAttribute('display',beat===2?'none':'inline');
 $('returning').setAttribute('display',beat===2?'inline':'none');
 pressed($('whole'),!cut);pressed($('cut'),cut);
 $('aside').hidden=cut;
 timeline.forEach((b,i)=>pressed(b,i===beat));
 set('run',timer?words.pause:remaining?words.resume:words.again);
 $('restartEnd').hidden=!timer&&!remaining;
}
function pauseEnding(){
 if(!timer)return;
 clearTimeout(timer);timer=0;remaining=Math.max(1,due-performance.now());edit();
}
function showMoment(i,delay=0){
 if(audioStatus===$('endStatus'))stopAudio();
 clearTimeout(timer);timer=remaining=0;beat=i;
 if(delay&&i<(cut?1:2)){
  due=performance.now()+delay;
  timer=setTimeout(()=>playEnding(i+1),delay);
 }
 edit();
}
function playEnding(i,delay=6400){showMoment(i,delay)}
$('run').onclick=()=>{
 if(timer)pauseEnding();
 else if(remaining)playEnding(beat,remaining);
 else playEnding(0);
};
$('restartEnd').onclick=()=>playEnding(0);
timeline.forEach((b,i)=>b.onclick=()=>showMoment(i));
$('whole').onclick=()=>{cut=false;showMoment(2)};
$('cut').onclick=()=>{cut=true;showMoment(1)};
$('listenEnd').onclick=()=>{
 showMoment(cut?1:2);
 listen(join(16,cut?25:29,0),'endStatus');
};
$('stopEnd').onclick=stopAudio;
let zoom=false,missing=false;
function photo(){
 $('real').alt=L(words.photo);
 $('frame').setAttribute('aria-label',L(words.photo)+' '+(zoom?$('far'):$('near')).dataset[Lab.lang]);
 pressed($('frame'),zoom);
 $('frame').hidden=missing;
 $('near').parentElement.hidden=missing;
 pressed($('near'),zoom);pressed($('far'),!zoom);
 $('real').classList.toggle('closeup',zoom);
 set('photoNote',missing?words.missing:zoom?words.close:words.wide);
}
$('frame').onclick=()=>{zoom=!zoom;photo()};
$('near').onclick=()=>{zoom=true;photo()};
$('far').onclick=()=>{zoom=false;photo()};
$('real').onerror=()=>{missing=true;photo()};
if($('real').complete&&!$('real').naturalWidth)missing=true;
const unit=B('Grade 9 Chinese · Unit 3 · Watching Snow at Mid-Lake Pavilion','统编语文九年级上册 · 第三单元 ·《湖心亭看雪》');
let first=true;
Lab.onLang(()=>{
 if(audioStatus)stopAudio();
 landscape();describe(step);control();select(current);edit();photo();
 const title=document.querySelector('h1').textContent;
 document.title=title+' · '+L(Lab.UI.home);
 document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 const crumb=document.querySelector('.lab-nav .crumb .t [data-zh]');
 if(crumb)crumb.textContent=title;
 const footer=document.querySelector('.lab-footer p');
 if(footer)footer.textContent=L(unit);
 units.forEach((b,i)=>{b.lang='zh';b.setAttribute('aria-label',phrases[i][0]);b.title=phrases[i][Lab.lang==='zh'?1:2]});
 if(first&&!motion.matches)start();
 first=false;
});
const quiz=[
 [B('Who tells the story from beginning to end?','从头到尾，谁在讲述这段往事？'),B('The traveler who calls himself 余','自称“余”的游湖人'),B('One of the two men from Jinling','两位金陵人中的一位'),B('The boy tending the stove','照看酒炉的童子'),B('余 means “I.” The traveler quotes other people inside his own account.','“余”是“我”。亭中人和舟子的话都由“我”引出。')],
 [B('What does 更定 tell us about the trip?','“更定”交代了什么？'),B('It begins around eight in the evening.','出发时大约是晚上八点。'),B('It takes all five night watches.','行程用了整整五更。'),B('The visitors arrange a new time.','客人重新约定时间。'),B('更 (gēng) is a night watch. The same character in 更有 reads gèng and means “also.”','更定的“更”读 gēng，指夜间的计时单位。“更有”的“更”读 gèng，是“还”的意思。')],
 [B('What happens when the boat becomes 一芥?','把船写成“一芥”，有什么效果？'),B('The boat looks as small as a blade of grass.','船像一根小草，显得极小。'),B('The narrator steps onto a grassy bank.','叙述者踏上了草地。'),B('A visitor takes over the narration.','亭中人接着讲故事。'),B('The narrator describes his boat as if seen from far away. 余舟 still means “my boat.”','“芥”是小草。叙述者把自己的船写得像从远处看到一样小。“余舟”依然是“我的船”。')],
 [B('Which reading of 独往 fits the whole story?','联系全文，怎样读“独往”更有依据？'),B('He set out without a friend to share the view.','出发时没有相约赏景的同伴。'),B('The boat carried exactly one person.','船上只有一个人。'),B('He refused to speak to anyone that night.','他那一夜不肯和任何人说话。'),B('The grains suggest more than one figure. The boatman later speaks. “Alone” can describe the lack of a companion who shares his passion.','“两三粒”已暗示同船有人，后来舟子还说了话。“独”可以从独自赏雪的兴致来理解。')],
 [B('Who is 此人 in the delighted greeting?','“湖中焉得更有此人”里的“此人”指谁？'),B('The arriving narrator','刚到的“我”'),B('The boy by the stove','炉边的童子'),B('The boatman on the return trip','归途中的舟子'),B('见余 means “they saw me.” The visitors now look at the person whose eyes we followed.','“见余”即看见我。刚才还在看景的“我”，成了亭中人眼里的“此人”。')],
 [B('Which details suggest a cold, hazy night?','哪两处分别写出御寒的衣物和弥漫的白汽？'),B('A fur coat and spreading mist','毳衣和沆砀'),B('A felt mat and three cups','毡和三大白'),B('The causeway and pavilion','长堤和湖心亭'),B('毳衣 means a fur coat. 沆砀 describes white mist spreading across the lake.','毳衣是皮衣，穿在身上御寒。沆砀写白汽弥漫的样子。')],
 [B('What do the visitors and boatman both notice?','亭中人和舟子都注意到什么？'),B('More than one person loves this snowy view.','痴迷这场雪景的还有别人。'),B('The traveler has forgotten their names.','游湖人忘记了客人的名字。'),B('Every visitor has the same hometown.','赏雪人都来自同一个地方。'),B('Both say 更有. The visitors welcome another snow lover. The boatman compares the narrator with the visitors.','两处都说“更有”。亭中人惊喜地欢迎同好，舟子把“我”和亭中人放在一起比较。')],
 [B('What would we lose by ending at 客此?','如果写到“客此”就收笔，会少掉什么？'),B('The boatman’s comparison of the three snow lovers','舟子对三位赏雪人的比较'),B('The news that the visitors came from Jinling','客人来自金陵的消息'),B('The image of people as grains','把人写成米粒的画面'),B('The boatman’s 痴 lets us see the narrator from outside. This is indirect characterization.','舟子用“痴”点出“我”赏雪入迷。这种侧面描写让读者从旁人的角度重新认识“我”。')]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 const target=$('quiz').querySelector(next?'.qtext':'.feedback');
 if(target&&(next||e.detail===0&&e.target.closest('.opt'))){target.tabIndex=-1;target.focus()}
});
const pairs=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const feedback=bank.map(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh));
const original=['湖心亭看雪 张岱',...phrases.map(p=>p[0]),...full.map(p=>p[0]),join(0,phrases.length,0),join(16,25,0),
 ...views.map(v=>v[0]),...moments.map(m=>m.line)];
Lab.readAll(()=>[
 ...pairs([...staticText,unit,...Object.values(words),...speakers,...views.flatMap(v=>v.slice(1)),...phrases.map(p=>p[3]),
  ...moments.flatMap(m=>[m.title,m.effect,m.gloss]),edited,...feedback,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]),
 ...original.map(t=>[t,'zh',style]),
 ...[...phrases,...translations].flatMap(p=>[[p[1],'zh'],[p[2],'en']])
]);
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(pairs(quiz.flat()));
})();
