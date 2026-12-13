(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clips=new Map(), style={style:'wenyan',work:'送东阳马生序'};
function add(t,lang,voice){
 // The shared block reader removes decorative symbols before looking up a clip.
 const spoken=t.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,' ').replace(/\s+/g,' ').trim();
 if(voice||!clips.has(lang+spoken))clips.set(lang+spoken,voice?[spoken,lang,voice]:[spoken,lang]);
 return t;
}
const B=(en,zh)=>({en:add(en,'en'),zh:add(zh,'zh')});
const Z=t=>add(t,'zh',style);
const set=(id,t)=>{$(id).textContent=typeof t==='string'?t:L(t)};
const buttons=id=>[...$(id).querySelectorAll('button')];
const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
const select=(id,n)=>buttons(id).forEach((b,i)=>press(b,i===n));
const bind=(id,fn)=>buttons(id).forEach((b,i)=>{b.onclick=()=>fn(i)});
const standard=B('Chinese language arts · Grade 9, second volume, Unit 3 · Georgia 7.T.SS.1','统编语文九年级下册第三单元 · 佐治亚州 7.T.SS.1');
// Keep the shared navigation usable even on devices without an emoji font.
function navIcons(){
 const icons=[
  ['.home','M3 11 12 3l9 8M5 10v11h5v-7h4v7h5V10'],
  ['.crumb a','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14'],
  ['.lab-voice','M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8M19 5q7 7 0 14'],
  ['.lab-theme','M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z']
 ];
 for(const [selector,d] of icons){
  const el=document.querySelector('.lab-nav '+selector);
  const node=el?.firstChild;
  if(!node||node.nodeType!==3)continue;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  path.setAttribute('d',d);svg.append(path);node.replaceWith(svg);
 }
}
Lab.ready(()=>{
 navIcons();
 const foot=document.querySelector('.lab-footer p');
 if(foot){foot.dataset.zh=standard.zh;foot.textContent=standard.en}
 document.querySelectorAll('[data-zh]').forEach(e=>B(e.textContent,e.dataset.zh));
 add(document.querySelector('.model').textContent,'en');
});
const pairs=[
 [B('Copy by hand','手自笔录'),B('Books at hand','皆集于此'),B('Books','书籍'),
  Z('手自笔录 · 不必若余之手录'),
  B('Song copies borrowed books. His readers at the imperial academy have every book they need. 手录, “copy by hand,” refers back to the copying at the start of the essay.','宋濂借来书，亲手抄。太学是京城的最高学府，书一应俱全。“手录”照应篇首抄书的事。'),
  B('Books come last. Just before Song urges students to focus, 手录 refers back to the copying at the start of the essay.','书放在最后。劝人专心的议论前一句，用“手录”照应了篇首抄书的事。'),
  'M3 6q7 -2 13 2 6 -4 13 -2v20q-7 -2 -13 1 -6 -3 -13 -1ZM16 8v19M6 11l6 1m-6 4 6 1m8 -5 6 -1m-6 6 6 -1','#176758'],
 [B('Wait to ask','俟其欣悦'),B('Teachers reply','未有问而不告'),B('Teachers','求师'),
  Z('则又请焉 · 未有问而不告'),
  B('Song waits for his teacher’s mood to improve and asks again. Academy teachers answer every question. 未有 rules out an unanswered request.','宋濂等老师高兴了再问。太学生提问，老师总会回答。“未有”否定了“问而不告”的情形。'),
  B('Teachers come last. The ready answers now lead into the appeal for focus. The echo of copying comes earlier.','求师放在最后。读到“专”之前，刚写的是有问必答。抄书的照应提前了。'),
  'M3 5h20v14H13l-6 5v-5H3ZM8 10h10M8 14h6m13 -4h2v15h-4v4l-6 -4h-5','#93421e'],
 [B('Cross valleys','行深山巨谷中'),B('Sit in a hall','坐大厦之下'),B('The journey','奔走'),
  Z('行深山巨谷中 · 无奔走之劳矣'),
  B('Song walks through snow with a box on his back. Students sit and recite indoors. Two verbs carry the contrast, 行 and 坐.','宋濂背书箱踏雪赶路。太学生坐在大屋里读书。一个“行”，一个“坐”，境况大不相同。'),
  B('Travel comes last. Song describes the academy students reading in a large hall just before he urges them to focus.','奔走放在最后。写完太学生坐在大屋里读书，宋濂接着就谈专心。'),
  'M1 26L12 5l7 13 4 -7 8 15ZM8 13l4 2 3 -3M15 26l4 -8','#42528d'],
 [B('Plain meals','主人日再食'),B('Food and clothes','无冻馁之患矣'),B('Food and clothing','衣食'),
  Z('主人日再食 · 无冻馁之患矣'),
  B('The innkeeper feeds Song twice a day (再). Academy students get grain from the court and clothes from home.','店主一天给宋濂两顿饭。太学生有朝廷供粮，父母送衣。“再”在这里是两次。'),
  B('Food and clothing come last. We reach the appeal for focus thinking about comfort. The book echo has moved up.','衣食放在最后。谈到专心前，读者刚想到的是温饱。与篇首借书照应的句子提前了。'),
  'M3 14h26q-2 11 -13 11T3 14ZM11 27h10M10 10Q6 7 10 4m6 6q-4 -3 0 -6m6 6q-4 -3 0 -6','#9b3245']
];
const turns=[
 [B('How does Song explain why some students fall short?','宋濂怎样解释学业不精？'),Z('非天质之卑，则心不若余之专耳，岂他人之过哉？'),
 B('Song suggests two reasons for falling short. He mentions natural ability, then concentration. His question invites students to consider their own effort.','列完条件，宋濂转入议论。“非……则……”列出天资和用心两个原因。他用反问提醒学生反思自己的努力。')],
 [B('Song introduces Ma Junze','宋濂写到马君则'),Z('东阳马生君则，在太学已二年'),
 B('Now we meet Ma Junze, two years into his studies. His peers praise him. Here Song names the student he wrote the farewell for.','马君则在太学已读了两年，同伴都称赞他。宋濂在这里点明了赠序是写给谁的。')]
];
const labels={
 pause:B('Pause','暂停'),resume:B('Resume','继续'),hear:B('Hear','听读'),stop:B('Stop','停止'),
 original:B('Song’s order','原文顺序'),forward:B('Forward rewrite','顺序改写'),custom:B('Your rewrite','你的改排'),
 supply:B('Show implied words','补出省略成分'),hide:B('Hide supplied words','隐去补词'),
 unavailable:B('Audio is unavailable. Try the CNR reading below.','暂时无法播放。可试试下方的央广网诵读。'),
 alt:B('Portrait of Song Lian in a black hat and red robe','画像中的宋濂戴黑帽，穿红袍')
};
const initial=[3,2,1,0], straight=[0,1,2,3];
let order=initial.slice(),active=0,stage=0,step=-1,paused=false,timer,frame;
const nodes=[[],[]],paths=[];
const ns='http://www.w3.org/2000/svg';
for(const side of [0,1]){
 pairs.forEach((p,i)=>{
  const b=document.createElement('button');
  b.style.setProperty('--dye',p[7]);
  b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+p[6]+'"/></svg><span></span>';
  b.onclick=()=>{cancelDrag();stop();active=i;stage=0;show(true,side)};
  if(side)b.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
  if(side)b.onkeydown=e=>{
   if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;
   e.preventDefault();cancelDrag();stop();active=i;stage=0;
   move(e.key==='ArrowUp'?-1:1);
   b.focus({preventScroll:true});
  };
  nodes[side].push(b);
  $(side?'later':'early').append(b);
 });
}
for(let i=0;i<4;i++){
 const g=document.createElementNS(ns,'g');
 for(const [color,width] of [['#f9f2df',8],[pairs[i][7],3],['#ffdc8b',2]]){
  const p=document.createElementNS(ns,'path');
  p.setAttribute('stroke',color);p.setAttribute('stroke-width',width);
  p.setAttribute('pathLength','100');g.append(p);
 }
 $('threadsArt').append(g);paths.push(g);
}
function layout(){
 const box=$('loom').getBoundingClientRect();
 const coords=nodes.map(list=>list.map(el=>el.getBoundingClientRect()));
 paths.forEach((g,i)=>{
  const a=coords[0][i], b=coords[1][i], x=a.right-box.left,y=a.top+a.height/2-box.top;
  const u=b.left-box.left,v=b.top+b.height/2-box.top;
  const bend=(u-x)*(.28+i*.11);
  const d='M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(x+bend)+' '+v+' '+u+' '+v;
  for(const p of g.children)p.setAttribute('d',d);
 });
}
const observer=new ResizeObserver(layout);
observer.observe($('loom'));nodes.flat().forEach(n=>observer.observe(n));
function reposition(animate){
 cancelAnimationFrame(frame);
 const right=nodes[1],old=right.map(b=>b.getBoundingClientRect().top);
 right.forEach(b=>b.style.transform='');
 if(order.some((id,k)=>$('later').children[k]!==right[id])){
  $('later').append(...order.map(id=>right[id]));
 }
 const delta=right.map((b,i)=>old[i]-b.getBoundingClientRect().top);
 if(!animate||reduce.matches){layout();return}
 const start=performance.now();
 function tick(t){
  const rest=Math.max(0,1-Math.max(0,t-start)/440)**3;
  right.forEach((b,i)=>b.style.transform=rest?'translateY('+delta[i]*rest+'px)':'');
  layout();
  if(rest)frame=requestAnimationFrame(tick);
 }
 tick(start);
}
function show(trace=false,fromRight=1,unroll=false){
 const mode=order.join('')==='3210'?0:order.join('')==='0123'?1:-1;
 select('orders',mode);select('track',stage);
 $('rise').disabled=order[0]===active;$('fall').disabled=order[3]===active;
 nodes.forEach(list=>list.forEach((b,i)=>press(b,i===active)));
 paths.forEach((g,i)=>{
  g.children[1].setAttribute('stroke-width',i===active?6:2.7);
  g.children[1].setAttribute('opacity',i===active?1:.72);
  const glow=g.lastChild,stroke=g.children[1];
  g.getAnimations?.({subtree:true}).forEach(a=>a.cancel());
  glow.setAttribute('stroke-dasharray','9 101');
  glow.setAttribute('stroke-dashoffset','10');
  if((i===active||unroll)&&trace&&!reduce.matches&&stroke.animate){
   const flow=fromRight?'reverse':'normal';
   const delay=unroll?order.indexOf(i)*210:0;
   stroke.animate([
    {strokeDasharray:'0 101',strokeDashoffset:fromRight?-100:0},
    {strokeDasharray:'100 101',strokeDashoffset:0}
   ],{duration:unroll?1150:710,delay,fill:'backwards',easing:'ease-out'});
   glow.animate([{strokeDashoffset:10},{strokeDashoffset:-100}],{duration:unroll?1400:920,delay,easing:'ease-in-out',direction:flow});
  }
 });
 $('threadsArt').append(paths[active]);
 const [title,quote,why]=stage?turns[stage-1]:pairs[active].slice(2,5);
 set('moment',title);set('echo',quote);set('reason',why);
 set('orderNote',orderNotes[mode+1][order[3]]);
 draft(mode);
}
const orderNotes=[labels.custom,labels.original,labels.forward].map(prefix=>pairs.map(p=>B(prefix.en+' · '+p[5].en,prefix.zh+' · '+p[5].zh)));
function change(list){
 cancelDrag();stop();stage=0;order=list.slice();reposition(true);show(true);
}
// Preview a drag with transforms only. Commit a new order on a valid release.
let drag=null;
function cancelDrag(){
 if(!drag)return;
 const {b,id,running}=drag;drag=null;
 if(b.hasPointerCapture(id))b.releasePointerCapture(id);
 nodes[1].forEach(el=>el.classList.remove('dragging','target'));
 b.style.transform='';layout();
 if(running&&step>=0&&paused&&!document.hidden)togglePause();
}
nodes[1].forEach((b,i)=>{
 let suppress=false;
 b.addEventListener('click',e=>{
  if(suppress&&e.detail){e.stopImmediatePropagation();suppress=false}
 },true);
 b.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary||drag)return;
  // Only a completed tap may pass through to the native click handler.
  suppress=true;
  const running=step>=0&&!paused;
  if(running)togglePause();
  reposition(false);
  const rects=order.map(j=>nodes[1][j].getBoundingClientRect());
  drag={b,id:e.pointerId,x:e.clientX,y:e.clientY,rects,to:-1,running,moved:false};
  b.setPointerCapture(e.pointerId);
 };
 function preview(e){
  if(drag?.b!==b||drag.id!==e.pointerId)return;
  const offset=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,offset)<7)return;
  drag.moved=true;
  const rects=drag.rects,own=rects[order.indexOf(i)],y=e.clientY;
  const near=e.clientX>=own.left&&e.clientX<=own.right&&y>=rects[0].top&&y<=rects[3].bottom;
  drag.to=near?rects.reduce((best,r,k)=>Math.abs(r.top+r.height/2-y)<Math.abs(rects[best].top+rects[best].height/2-y)?k:best,0):-1;
  b.classList.add('dragging');
  b.style.transform='translateY('+Math.max(rects[0].top-own.top,Math.min(offset,rects[3].bottom-own.bottom))+'px)';
  order.forEach((j,n)=>nodes[1][j].classList.toggle('target',j!==i&&n===drag.to));
  layout();
 }
 b.onpointermove=preview;
 b.onpointerup=e=>{
  if(drag?.b!==b||drag.id!==e.pointerId)return;
  preview(e);
  const {to,moved}=drag;
  if(to>=0)drag.running=false;
  cancelDrag();
  if(!moved){suppress=false;return}
  if(to>=0){
   active=i;
   const next=order.filter(j=>j!==i);next.splice(to,0,i);change(next);
   b.focus({preventScroll:true});
  }
 };
 b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
});
window.addEventListener('blur',cancelDrag);
window.addEventListener('resize',cancelDrag);
window.addEventListener('scroll',cancelDrag,{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
bind('orders',i=>change(i?straight:initial));
function move(by){
 const to=order.indexOf(active)+by;
 if(to<0||to>3){show();return}
 const next=order.filter(i=>i!==active);next.splice(to,0,active);change(next);
 if(document.activeElement===document.body)$(by===1?'rise':'fall').focus({preventScroll:true});
}
$('rise').onclick=()=>move(-1);
$('fall').onclick=()=>move(1);
bind('track',i=>{cancelDrag();stop();stage=i;if(i)active=order[3];show(true)});
let remaining=0,due=0;
function stop(){
 clearTimeout(timer);step=-1;paused=false;$('hold').hidden=true;
}
function schedule(){
 due=performance.now()+remaining;
 timer=setTimeout(()=>{step++;advance()},remaining);
}
function advance(){
 if(step<0||paused)return;
 stage=Math.max(0,step-3);
 active=order[Math.min(3,step)];
 show(!stage,1,step===0);
 if(step===5){stop();return}
 remaining=step===4?8200:6100;
 schedule();
}
function replay(){
 cancelDrag();stop();reposition(false);
 step=0;$('hold').hidden=false;set('hold',labels.pause);advance();
}
function togglePause(){
 if(step<0)return;
 paused=!paused;clearTimeout(timer);
 set('hold',paused?labels.resume:labels.pause);
 const animations=$('threadsArt').getAnimations?.({subtree:true})||[];
 if(paused){
  remaining=Math.max(0,due-performance.now());
  animations.forEach(a=>a.pause());
 }else{
  animations.forEach(a=>a.play());schedule();
 }
}
$('hold').onclick=togglePause;
$('replay').onclick=replay;
$('reset').onclick=()=>{active=0;change(initial)};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelDrag();if(step>=0&&!paused)togglePause()}
});
reduce.addEventListener('change',()=>{
 if(reduce.matches){
  cancelDrag();stop();reposition(false);show();
  $('flight').firstChild.getAnimations?.().forEach(a=>a.cancel());
 }
});
// The second comparison stays within Song’s own generation.
const scenes=[
 [Z('同舍生皆被绮绣，……余则缊袍敝衣处其间，略无慕艳意'),
 B('My fellow lodgers wear fine silk. I stand among them in worn clothes without a trace of envy.','同住的人穿着锦绣衣服。我穿着破旧的衣服，置身其间，毫不羡慕。'),
 B('What do Song and the other lodgers wear?','宋濂和同舍生穿什么？'),
 B('Learning brings Song such joy that fine clothes lose their appeal. The contrast in clothing shows that Song values learning more than fine clothes. Both belong to his youth, outside the four comparisons across time.','宋濂“略无慕艳意”。内心有求学的快乐，就不羡慕华服。这里用衣着的对比写宋濂更看重读书。它在回忆之中，并没有多出第五组今昔对照。')],
 [Z('未有所成，犹幸预君子之列'),
 B('I have achieved little, yet I was lucky enough to hold office.','我还没什么成就，幸而能做官。'),
 B('A risk in telling a success story','讲成就也可能引来误会'),
 B('Song calls himself fortunate, then mentions serving the emperor. The example gives younger readers hope. A listener might still hear boasting.','宋濂自称幸运，接着写侍奉皇帝的经历。这样的例子能给后学信心，也可能被听成炫耀。')],
 [Z('其将归见其亲也，余故道为学之难以告之。'),
 B('As Ma leaves to see his parents, I tell him about the hardships of study.','马生将回家探望父母，我特意讲求学的艰难给他听。'),
 B('Why does Song write a farewell for Ma?','宋濂为什么给马生写赠序？'),
 B('Ma brought a long letter on his first visit. Song praises him as a good learner and writes about his own years of study to encourage Ma before he leaves.','初次拜见时，马生送上长信。宋濂称赞他“善学”，临别时又写下自己的求学经历来勉励他。')],
 [Z('谓余勉乡人以学者，余之志也；诋我夸际遇之盛而骄乡人者，岂知予者哉？'),
 B('I want to encourage people from home to study. Could anyone who hears only boasting really know me?','我想劝同乡努力学习。说我炫耀自己、向同乡摆架子的人，难道了解我吗？'),
 B('How does Song respond to a possible charge of boasting?','宋濂怎样回应可能有的指责？'),
 B('“My aim” states the purpose. The final question challenges a possible misreading of his honors. The text never says Ma made that accusation.','“余之志也”正面点明用意。末句反问，回应夸耀际遇的误解。文中没有说马生曾这样指责他。')]
];
let scene=0;
function gift(i){
 scene=i;select('voices',i);
 ['witness','rendering','lens','reading'].forEach((id,k)=>set(id,scenes[i][k]));
 $('backGift').disabled=!i;
}
bind('voices',gift);$('backGift').onclick=()=>gift(0);
function unavailable(){$('song').hidden=true;$('missing').hidden=false}
$('song').onerror=unavailable;
if($('song').complete&&!$('song').naturalWidth)unavailable();
const loans=[
 [Z('每假借于藏书之家，手自笔录，计日以还。'),Z('［余］每假借于藏书之家，手自笔录，计日以还。'),
 B('I often borrowed books from families with libraries. I copied them by hand and made sure to return them on time.','我常向藏书的人家借书，亲手抄写，算好日子归还。'),
 B('The opening 余 supplies “I” for all three actions. 于 marks the source. 笔 means “with a brush” here.','从开头补出“余”。借、抄、还的都是宋濂。“于”引出向谁借。“笔”在这里指用笔。')],
 [Z('以是人多以书假余，余因得遍观群书。'),Z('以是人多以书假余，余因得遍观群书。'),
 B('That is why so many people lent me books. I could then read widely.','因此，许多人借书给我。我于是能广泛阅读。'),
 B('人 already names the lenders. The first 余 receives the books. The next 余 does the reading. No subject needs adding.','“人”已经点明谁借出书。前一个“余”接到书，后一个“余”读书。这句不用补主语。')],
 [Z('不必若余之手录，假诸人而后见也。'),Z('［诸生］不必若余之手录，假［之于］人而后见也。'),
 B('Students need not copy by hand like me or borrow from others before they can read.','学生们不必像我那样亲手抄书，向别人借来才能读到。'),
 B('The books are already there. Supply 诸生 as the subject. Expand 诸 into 之 (books) and 于 (from).','太学的书已备齐。补出主语“诸生”。再拆开“诸”，用“之”指书，用“于”引出向谁借。')]
];
let loan=0,supplied=false;
const owners=B('Book owners','藏书人家'),song=B('Song Lian','宋濂');
const routes=[
 [owners,song,B('Song is the subject. He borrows the book from its owners.','宋濂是主语。他向藏书人家借来书。')],
 [owners,song,B('The owners lend. The subject changes, but the book still goes to Song.','主语换成了藏书人。书仍然到了宋濂手里。')],
 [B('Academy library','太学藏书'),B('Students','太学生'),B('The books are already here. Students can read without borrowing from other families.','书就在太学。学生不用再向别人借书。')]
];
function borrowing(i,animate=false){
 loan=i;select('loan',i);const l=loans[i];
 ['source','person','viewpoint'].forEach((id,k)=>set(id,routes[i][k]));
 $('source').classList.toggle('subject',i===1);
 $('person').classList.toggle('subject',i!==1);
 set('clause',l[+supplied]);set('modern',l[2].zh);set('english',l[2].en);set('parse',l[3]);
 $('supply').hidden=i===1;press($('supply'),supplied);
 set('supply',supplied?labels.hide:labels.supply);
 $('flight').classList.toggle('closed',i===2);
 const book=$('flight').firstChild;
 book.getAnimations?.().forEach(a=>a.cancel());
 if(animate&&!reduce.matches&&i!==2){
  const dx=book.offsetWidth+8-$('flight').clientWidth;
  book.animate?.([{transform:'translateX('+dx+'px) rotate(10deg)'},{transform:'rotate(-12deg)'}],{duration:820,easing:'ease-in-out'});
 }
}
bind('loan',i=>borrowing(i,true));
$('supply').onclick=()=>{supplied=!supplied;borrowing(loan)};
$('restartLoan').onclick=()=>{supplied=false;borrowing(0,true)};

// Every reading segment keeps its source punctuation and a separate syllable track.
const lines=songLines.map(([chapter,marked,pinyin,zh,en,zhNote,enNote])=>({
 chapter,marked,text:Z(marked.replaceAll('/','')),sounds:pinyin.split(' '),
 meaning:B(en,zh),note:B(enNote,zhNote)
}));
// Only the four linked clauses move. Keep the framing sentence and the claim in place.
const opening=B('Today students attend the imperial academy.',Z('今诸生学于太学，'));
const clauses=lines.filter(line=>line.chapter===2).slice(0,4).reverse().map(({text,meaning})=>{
 const body=text.replace(opening.zh,'').slice(0,-1);
 const en=meaning.en.replace(opening.en,'').trim();
 return [B(en,Z(body+'；')),B(en,Z(body+'。'))];
});
const transition=lines.filter(line=>line.chapter===2).slice(-1).concat(lines.find(line=>line.chapter===3))
 .map(line=>B(line.meaning.en,line.text));
function draft(mode){
 set('draftTitle',[labels.custom,labels.original,labels.forward][mode+1]);
 const parts=[opening,...order.map((i,n)=>clauses[i][+(n===3)]),...transition];
 $('newOrder').replaceChildren(...parts.map((t,n)=>{
  const p=document.createElement('p');
  if(Lab.lang==='zh'){p.className='classic';p.dataset.nopy='';p.dataset.readStyle='wenyan';p.dataset.work=style.work}
  if((!stage&&order[n-1]===active)||(stage&&n===4+stage))p.classList.add('lit');
  p.textContent=L(t);return p;
 }));
}
const headings=buttons('chapters').map(b=>B(b.textContent,b.dataset.zh));
let chapter=0, display,playing=null,watch;
function clearVoice(){
 clearInterval(watch);
 if(!playing)return;
 playing.closest('article').classList.remove('playing');playing.textContent=L(labels.hear);playing=null;
}
function silence(){clearVoice();Lab.stopSpeech()}
function speak(b,t){
 const old=playing;silence();if(old===b)return;
 $('audioStatus').hidden=true;
 const failed=()=>{
  clearVoice();set('audioStatus',labels.unavailable);$('audioStatus').hidden=false;
  b.closest('article').append($('audioStatus'));
 };
 playing=b;b.textContent=L(labels.stop);b.closest('article').classList.add('playing');
 const audio=Lab.speak(t,{lang:'zh',rate:.84,onend:ok=>{if(playing===b)ok===false&&!window.speechSynthesis?failed():clearVoice()}});
 if(!audio&&playing===b)failed();
 else if(playing)watch=setInterval(()=>{if(!Lab.speaking()&&!Lab.speechPaused())window.speechSynthesis?clearVoice():failed()},1500);
}
function typeset(line){
 let k=0;
 return [...line.marked].map(c=>{
  if(c==='/')return display.pauses?'<span aria-hidden="true" class="gap">/</span>':'';
  if(!display.py||!/[一-龥]/.test(c))return c;
  return '<ruby>'+c+'<rt>'+line.sounds[k++]+'</rt></ruby>';
 }).join('');
}
function reader(){
 silence();select('chapters',chapter);
 $('audioStatus').hidden=true;$('paper').before($('audioStatus'));
 for(const key in display)press($(key),display[key]);
 $('prev').disabled=chapter===0;$('next').disabled=chapter>=3;
 $('prev').parentElement.hidden=chapter===4;
 let section=-1;
 $('paper').replaceChildren();
 lines.forEach((line,i)=>{
  if(chapter!==4&&chapter!==line.chapter)return;
  if(chapter===4&&section!==line.chapter){
   section=line.chapter;
   const title=document.createElement('h3');title.textContent=L(headings[section]);$('paper').append(title);
  }
  const row=document.createElement('article');
  row.innerHTML='<div class="line"><p id="verse'+i+'" data-nopy lang="zh-CN" data-read-style="wenyan" data-work="送东阳马生序" class="classic '+(display.py?'marked':'')+'">'+typeset(line)+'</p>'+
   '<button data-speak aria-describedby="verse'+i+'">'+L(labels.hear)+'</button></div>'+
   (display.cn?'<p lang="zh-CN">'+line.meaning.zh+'</p>':'')+
   (display.en?'<p lang="en">'+line.meaning.en+'</p>':'')+
   (display.notes?'<p class="gloss">'+L(line.note)+'</p>':'');
  const btn=row.querySelector('button');btn.onclick=()=>speak(btn,line.text);
  $('paper').append(row);
 });
}
function defaults(){return {py:false,pauses:false,notes:true,cn:Lab.lang==='zh',en:Lab.lang==='en'}}
bind('chapters',i=>{chapter=i;reader()});
for(const id in defaults())$(id).onclick=()=>{display[id]=!display[id];reader()};
$('resetRead').onclick=()=>{chapter=0;display=defaults();reader()};
function jump(n){
 chapter+=n;reader();buttons('chapters')[chapter].focus({preventScroll:true});
 $('text').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
}
$('prev').onclick=()=>jump(-1);$('next').onclick=()=>jump(1);
function q(question,correct,a,b,why){return {q:question,options:[correct,a,b],answer:0,explain:why}}
const quiz=[
 q(B('What makes this a farewell preface?','从哪里看出这是赠序？'),
 B('Song offers advice as Ma leaves to visit his parents.','马生将归家探亲，宋濂写文章勉励他。'),B('Song explains how he selected chapters for a book.','宋濂说明一本书如何选篇。'),B('Ma introduces a collection of letters.','马生介绍一部书信集。'),
 B('其将归 places the gift at a departure. A book preface generally introduces a work.','“其将归”交代送别的时机。书序通常介绍一部著作。')),
 q(B('In what order does Song describe life at the academy?','原文按什么顺序写太学的条件？'),
 B('Supplies, hall, teachers, books','衣食、大厦、老师、书籍'),B('Books, teachers, hall, supplies','书籍、老师、大厦、衣食'),B('Teachers, supplies, books, hall','老师、衣食、书籍、大厦'),
 B('The list starts with grain and clothing. It ends by returning to hand copying.','从廪稍、裘葛起笔，最后用“手录”照应篇首。')),
 q(B('Which detail answers the journey through snowy valleys?','哪句照应宋濂踏雪穿过深山巨谷？'),
 B('They sit in a large hall to read.','坐大厦之下而诵诗书。'),B('Their parents send seasonal clothing.','父母岁有裘葛之遗。'),B('Teachers respond to requests.','未有问而不告、求而不得者也。'),
 B('无奔走之劳 makes the link clear. Sitting in the hall contrasts with walking the mountain path.','“无奔走之劳”点明照应。“坐”与上文的“行”相对。')),
 q(B('Who copies the books in 手自笔录?','“手自笔录”的主语是谁？'),
 B('Song Lian','宋濂'),B('The families with books','藏书的人家'),B('The academy teachers','太学的老师'),
 B('The subject 余 comes from the first sentence. The families who own the books lend them to Song.','主语“余”可以从“余幼时即嗜学”补出。藏书人家把书借给了宋濂。')),
 q(B('How should we read 假诸人?','“假诸人”是什么意思？'),
 B('Borrow the books from others.','向别人借书。'),B('Lend books to all the students.','借书给所有学生。'),B('Ask many people to copy them.','请许多人代抄。'),
 B('Here 诸 is short for 之于. The books are the object and people are the source.','这里的“诸”相当于“之于”。“之”代书，“于”引出向谁借。')),
 q(B('Why describe silk robes beside worn clothes?','同舍生的锦绣和宋濂的旧袍放在一起，有什么作用？'),
 B('Song’s lack of envy reveals his joy in learning.','用毫不羡慕的态度表现求学之乐。'),B('The clothes mark two different centuries.','用衣着区分两个世纪。'),B('The clothes show which students studied hardest.','凭衣着判断谁最勤奋。'),
 B('The lodgers live together. 以中有足乐者 explains Song’s response to their fine clothes.','他们住在一起。“以中有足乐者”说明宋濂为何不羡慕华服。')),
 q(B('What changes at 东阳马生君则?','从“东阳马生君则”起，叙述对象有什么变化？'),
 B('The group gives way to one named student.','从太学诸生转到马生个人。'),B('The writer returns to his first teacher.','重新介绍求教的前辈。'),B('Ma starts narrating the essay.','马生接过叙述的口吻。'),
 B('Song now describes Ma’s letter, conversation and study habits. He calls Ma a good learner.','这里写马生的长信、谈吐和用功经历，称他为“善学者”。')),
 q(B('What changes when a rewrite puts books first?','把太学的书籍放到最先写，效果怎样？'),
 B('The echo of copying moves farther from the appeal for focus.','抄书的照应离劝人专心的话远了。'),B('The students lose access to the books.','太学生无书可读了。'),B('The essay becomes a flashback.','全文变成了倒叙。'),
 B('The four conditions stay the same. When books come first, there are more lines between that detail and Song’s advice about focusing.','四项条件没有变。换序后，太学藏书这一项就离宋濂劝学生专心的话远了。')),
 q(B('Why end with 岂知予者哉？','结尾为什么说“岂知予者哉”？'),
 B('Song challenges the idea that he wrote to show off.','用反问回应“他在炫耀”的误解。'),B('Song asks whether Ma knows his name.','宋濂想知道马生是否认识自己。'),B('Song says Ma had accused him of boasting.','宋濂说马生曾指责他自夸。'),
 B('勉乡人以学 states his aim. Mentioning his honors could sound boastful, so he addresses that reading.','“勉乡人以学”点明心意。前文写受宠遇，可能引起误解，末句特意回应。'))
];
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const box=$('quiz'),next=box.querySelector('.qnext'),question=box.querySelector('.qtext');
question.tabIndex=-1;
box.querySelector('.feedback').setAttribute('role','status');
next.addEventListener('click',()=>question.focus());
box.addEventListener('click',e=>{if(e.target.closest('.opt'))next.focus({preventScroll:true})});
if(Lab.UI){
 const u=Lab.UI;
 [u.right,u.again,u.nextQ].forEach(t=>B(t.en,t.zh));
 quiz.forEach(t=>B(u.wrong.en+t.options[0].en,u.wrong.zh+t.options[0].zh));
 for(let i=0;i<=quiz.length;i++){
  const fmt=(t,lang)=>t[lang].replace('{n}',i).replace('{s}',i).replace('{t}',quiz.length);
  if(i)B(fmt(u.q,'en'),fmt(u.q,'zh'));
  B(fmt(u.done,'en'),fmt(u.done,'zh'));
 }
}
Lab.readAll(()=>[...clips.values()]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(t=>[t.q,...t.options,t.explain].flatMap(x=>[[x.en,'en'],[x.zh,'zh']])));
}
let first=true;
Lab.onLang(()=>{
 cancelDrag();$('song').alt=L(labels.alt);
 document.querySelectorAll('.lab-nav .home,.lab-nav .crumb a').forEach(a=>{
  const name=a.querySelector('span');
  if(name)a.setAttribute('aria-label',name.textContent);
 });
 if(step>=0)set('hold',paused?labels.resume:labels.pause);
 nodes.forEach((list,side)=>list.forEach((b,i)=>b.lastChild.textContent=L(pairs[i][side])));
 reposition(false);show();gift(scene);borrowing(loan);
 if(!display)display=defaults();
 else if(display.cn!==display.en){
  display.cn=Lab.lang==='zh';display.en=!display.cn;
 }
 reader();
 if(first&&!reduce.matches&&!document.hidden&&(!location.hash||location.hash==='#threads'))replay();
 first=false;
});
window.addEventListener('pagehide',()=>{stop();silence()});
})();
