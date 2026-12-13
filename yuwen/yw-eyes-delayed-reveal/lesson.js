(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L;
const words = [];
function B(en,zh) {
  const item = {en,zh};
  words.push(item);
  return item;
}
document.querySelectorAll('[data-zh]').forEach(el => B(el.textContent.trim(),el.dataset.zh));
const labels = {
  unit:B('Chinese · Grade 7, second semester · Unit 6 · Science fiction','七年级下册 · 第六单元 · 科幻阅读'),
  home:B('Genius Classroom','天才课堂'), subject:B('Chinese language arts','语文'),
  landscape:B('Meadow with wildflowers, a winding stream and snowy peaks','雪山下的草原，野花盛开，小溪蜿蜒'),
  night:B('Moonlight shimmers on the stream below the snowy peaks','雪山下，月光在溪水中闪动'),
  marked:B('Collected','已收集'),
  reader:B('Reader finds out','读者得知地点'),
  ahead:B('Reader knows more','读者比“我”多知道'),
  same:B('Location still hidden','地点尚未揭晓'),
  reveal:B('Reveal her location','揭晓她在哪里'),
  hide:B('Return to the first reading','回到初读'),
  replay:B('Replay this clue','重听这条线索'),
  stop:B('Stop reading','停止朗读'),
  listen:B('Hear both lines','听两句'),
  motion:B('Pause motion','暂停动画'),
  resume:B('Resume motion','继续动画'),
  show:B('Float the pencil over Earth','把铅笔叠到地球上'),
  remove:B('Remove the pencil','移开铅笔'),
  earth:B('Clouds curl over the oceans in a view of Earth from Apollo 17.','阿波罗17号拍摄的地球，海洋上空云带卷曲。'),
  plain:B('This real view shows the outside of Earth. It cannot locate a fictional craft.','这张实拍照片展示了地球的外表。单凭它，无法确定小说里飞船的位置。'),
  layer:B('The pencil is our drawing. Try looking inward from the rim of the globe. That shift in direction helps the narrator reconsider the clue.','铅笔是后加的插图。试着从地球边缘往中心看。换个方向，“我”才重新理解了这条线索。'),
  original:B('First read · Same detail','初读 · 留意这一处'),
  changed:B('Reread · Same detail','重读 · 还是这一处'),
  first:B('Flower','野花'),water:B('Stream','溪水'),moon:B('Moon','月亮'),
  photoError:B('The photograph is unavailable. It shows the blue Earth against the black of space.','照片暂时无法显示。图中是黑色太空背景下的蓝色地球。')
};
const scenes = [
  {
    title:labels.first, x:420,y:280,
    first:B('I crouch down. Then I lie on the grass to smell the flower.','我先蹲下，又趴到草地上去闻花香。'),
    second:B('“Could we look a little closer at that flower?”','“能近些看看那朵花吗？”'),
    note:B('She wants to smell the flower but asks the narrator to leave it growing. The narrator lies on the grass so she can smell the flower through the glasses.','她想闻花香，又舍不得把花拔下来。“我”趴到草地上，她就能通过眼镜闻到花香。'),
    again:B('She can keep the flower in memory. Even at the end, she still sees it when she closes her eyes.','她能把花留在记忆里。直到最后，闭上眼睛，她依然看得见小花。')
  },{
    title:labels.water,x:691,y:310,
    first:B('I dip my hand in. A breeze cools my wet skin.','我把手伸进水里。风一吹，湿漉漉的手凉丝丝的。'),
    second:B('“I’d love to put my hand in that stream.”','“我真想把手伸到小河里。”'),
    note:B('She asks the narrator to hold both hands in the breeze until they dry. The narrator remembers her heavily insulated suit.','她还要“我”把双手举在风里，一直吹到干。“我”想起她那身隔热性能特别好的太空服。'),
    again:B('In her hot cabin, she cannot dip her own hand in a stream. With the glasses, she can feel the breeze until the narrator’s hands are dry.','她在闷热的舱里，没法亲手去摸溪水。借着眼镜，她能感受凉风，直到“我”的手吹干。')
  },{
    title:labels.moon,x:808,y:93,
    first:B('I’ve barely fallen asleep. I drag myself outside.','我刚睡着，又不情愿地爬起来，走到屋外。'),
    second:B('“Let’s go see the moon. It should be rising now!”','“我们去看月亮，月亮该升起来了！”'),
    note:B('The narrator expects her to see the moon from her ship. Listen for the gap between that guess and her request.','“我”以为她从飞船上也能看见月亮。对照她的请求，留意这个猜想中说不通的地方。'),
    again:B('The narrator loses a little sleep by going outside so she can see the sky through the glasses. She cannot see it from her cabin.','“我”少睡了一会儿，出门让她借眼镜看夜空。她在舱里看不见夜空。')
  }
];
// Short quotes use the CNR school text. Unquoted details are paraphrases.
const clues = [
 {
  title:B('Pencil','铅笔'),
  fact:B('On the screen, a pencil floats in front of her.','屏幕上，一支铅笔悬在她面前。'),
  known:B('The narrator sees the pencil and a spacesuit. That combination suggests space.','“我”看见铅笔和太空服，自然联想到太空。'),
  guess:B('She seems to be weightless. That alone cannot tell us where she is.','她似乎处在失重状态。仅凭这一点，还说不出她在哪里。'),
  later:B('The director names her ship. In the story, the craft at Earth’s center is weightless too.','主任说出了飞船的名字。按小说的设定，地心的飞船里也会失重。'),
  now:B('The narrator saw the pencil floating. On a reread, weightlessness at Earth’s center also explains what the narrator saw.','铅笔悬空是“我”看到的。重读时，这个细节也能用地心失重来解释。')
 },{
  title:B('Flower','野花'),scene:0,
  fact:B('She wants to smell the flower and keep it in the ground.','她想闻花香，又要把花留在地上。'),
  known:B('The narrator has to lie down and finds her excitement unusual.','“我”得趴到地上去，觉得她对草原的一切都兴奋得出奇。'),
  guess:B('Perhaps she wants the flower to go on growing. We have no idea when she might visit again.','也许她想让花继续生长。我们还不知道她什么时候能再来。'),
  later:B('She cannot return. In her last message, she describes the flowers from memory.','她回不来了。在最后的留言中，她还记得草原上的花。'),
  now:scenes[0].again
 },{
  title:B('Wet hands','湿手'),scene:1,
  fact:B('She asks for the breeze to blow on both wet hands until they dry.','她要“我”举起双手，让风把手吹干。'),
  known:B('She says it is hot. The narrator remembers the cramped cabin and insulated suit.','她说那里很热。“我”记得舱很小，衣服的隔热系统很特别。'),
  guess:B('She may miss cool air. Heat tells us about her surroundings, but gives no exact location.','她也许很想吹吹凉风。热是环境的线索，还不足以确定地点。'),
  later:B('She has less than ten cubic meters of space to move around in. She will spend her life there.','她能活动的空间还不到十立方米。她将在这里度过余生。'),
  now:scenes[1].again
 },{
  title:B('Moonrise','月升'),scene:2,
  fact:B('Asked for her ship’s position, she hums a tune instead of answering.','“我”问飞船的方位，她没有回答，轻轻哼起曲子。'),
  known:B('The narrator searches the night sky and hears her hum. She gives no direction.','“我”望着夜空，听见她在哼唱。她没说该往哪个方向看。'),
  guess:B('She does not say where the ship is. She may just want to look at the Moon. We cannot tell yet.','她没说飞船在哪里。也许她只想赏月，此时还说不准。'),
  later:B('The ship lies far beneath the meadow. Looking up could never find it.','飞船在草原下方很深的地方。仰头寻找，当然找不到。'),
  now:scenes[2].again
 },{
  title:B('Rain','细雨'),
  fact:B('Rain hides the sunrise. She catches the first birdcall of the day.','雨幕遮住了日出，她却听见了清晨第一声鸟鸣。'),
  known:B('The narrator hears her sigh and then notice a bird. The trip is ending.','“我”听见她先是叹息，随即留意到鸟叫。假期快结束了。'),
  guess:B('She may be finding something to enjoy in a disappointment. Another sunrise seems possible.','她似乎在失望中找到了乐趣。日出，似乎还能下次再看。'),
  later:B('The connection failed on the journey home. She never saw the surface again.','返程途中，通信中断。她再也看不到地面了。'),
  now:B('This was her last chance to see a sunrise on the surface. She missed it that morning and was glad to hear a bird call.','这是她最后一次有机会看地面的日出。那天早晨，她错过了日出，听见鸟鸣又高兴起来。')
 }
];
const beats = [
 B('A pencil floats on screen.','铅笔浮在屏幕里。'),
 B('The wind dries two hands.','风吹干了双手。'),
 B('She hums under a shared moon.','两人赏月，她哼起曲子。')
];
const secret = B('She is at Earth’s center.','她在地心。');
const readings = [
 [B('We know more than the narrator','读者先知道了'),
 B('Even the pencil has an explanation from the start. When the narrator looks up, we already know to look down. That gap is dramatic irony.','开篇就能解释铅笔。等“我”抬头找飞船，读者早知道该往下看了。读者比人物多知道一步，这里就有了戏剧性反讽。')],
 [B('Her location comes just after the pencil scene','铅笔出现后就交代地点'),
 B('The pencil briefly suggests space. By the stream, we already know how far she is from the water. The narrator still pictures her in space.','铅笔刚把人引向太空，地点就揭晓了。读到溪水时，我们已知道她离水面有多远。“我”却还以为她在太空。')],
 [B('A surprise between water and moonlight','在溪水和月光之间揭晓'),
 B('The wet hands get a second meaning right away. At moonrise we wait for the narrator to catch up with us.','湿手的描写马上有了另一层意思。到了月升时，我们等着“我”也发现真相。')],
 [B('The story keeps us beside the narrator','原作让我们跟着“我”走'),
 B('We have time to share the guess about space. Her humming at moonrise keeps the puzzle open. The late answer sends us back to all three details.','我们有时间和“我”一样，认定她在太空。月升时她避而不答，悬念还在。等到揭晓，三处细节都值得回头再读。')]
];
// Draw fixed scenery once. Only a few groups animate.
const NS='http://www.w3.org/2000/svg';
function shape(parent,tag,attrs) {
  const el=document.createElementNS(NS,tag);
  for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
  $(parent).append(el);
}
let seed=94;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let n=0;n<90;n++){
  shape('stars','circle',{cx:random()*1200,cy:random()*175,r:random()*1.45+.4,opacity:.45+random()*.55});
}
for(let n=0;n<145;n++){
  const x=n*8.5, side=Math.abs(x-600)/600;
  const y=223-side*side*11+Math.sin(n/5)*3;
  shape('forest','use',{href:'#pine',transform:'translate('+x+' '+y+') scale('+(.2+random()*.5+side*side*1.34)+')',fill:['#23595a','#366e5e','#305f63'][n%3]});
}
for(let n=0;n<290;n++){
  const x=random()*1200,t=random(),y=228+177*t;
  if(x>480 && x<870) continue;
  const color=['#fcbb68','#fffbd1','#fffbea','#f38361','#bbacf1'][n%5];
  if (t>.56 && n%3===0) {
    shape('field','path',{d:'M0 0q-4 -21 -13 -31q14 9 16 28q3 -35 12 -40L5 0Z',transform:'translate('+x+' '+y+') scale('+t+')',fill:n%2?'#90b235':'#1e6451'});
  } else {
    const scale=(.04+t*t*.34)*(.58+random()*.9);
    shape('field','use',{href:'#bloom',color,transform:'translate('+x+' '+y+') scale('+scale+') rotate('+n+')'});
  }
}
for(const x of [48,110,133,280,927,973,1053,1132,1171]){
  shape('field','use',{href:'#sprig',color:x%2?'#ff987a':'#fff7ba',transform:'translate('+x+' 410) rotate('+(random()*44-22)+') scale('+(random()*1.1+.52)+')'});
}
for(let n=0;n<24;n++) shape('motes','circle',{cx:random()*1200,cy:random()*135+226,r:.8+random()*1.9,opacity:random()*.7+.25});

// Reading state. Notes stay with the clue when changing language or perspective.
const buttons=id=>Array.from($(id).querySelectorAll('button'));
const text=(id,t)=>$(id).textContent=L(t);
const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
let sight=0, selected=0, open=false, paused=false, overlay=false;
const saved=new Set([0]),notes=clues.map(()=> '');
const spots=buttons('spots'),tabs=buttons('scenes');
const cards=clues.map(()=> $('clues').appendChild(document.createElement('button')));
const voices=[...document.querySelectorAll('.voices>div')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// A single, silent journey to moonrise. Leave the reader in control after any action.
let touring=!reduced.matches, inView=false, tourTimer;
function scheduleTour(){
  clearTimeout(tourTimer);
  if(!touring||paused||reduced.matches||!inView||document.hidden)return;
  tourTimer=setTimeout(()=>{
    if(Lab.speaking()){scheduleTour();return}
    sight++;
    if(sight===scenes.length-1)finishTour();
    paintScene();
    scheduleTour();
  },6500);
}
function finishTour(){
  clearTimeout(tourTimer);
  touring=false;
  document.querySelector('.voices').setAttribute('aria-live','polite');
}
if(touring)document.querySelector('.voices').setAttribute('aria-live','off');
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;
  scheduleTour();
},{threshold:.4}).observe($('sky'));
document.addEventListener('visibilitychange',scheduleTour);
reduced.addEventListener('change',()=>{finishTour();paused=false;paintScene()});
function placeSpots(){
  const m=$('land').getScreenCTM();
  if(!m) return;
  const box=$('sky').getBoundingClientRect();
  scenes.forEach(({x,y},i)=>{
    const p=new DOMPoint(x,y).matrixTransform(m);
    spots[i].style.left=(p.x-box.left)+'px';
    spots[i].style.top=(p.y-box.top)+'px';
  });
}
new ResizeObserver(placeSpots).observe($('sky'));
function paintScene(){
  const s=scenes[sight];
  $('sky').classList.toggle('night',sight===2);
  $('land').setAttribute('aria-label',L(sight===2?labels.night:labels.landscape));
  $('focus').style.transform='translate('+s.x+'px,'+s.y+'px)';
  scenes.forEach(({title},i)=>{
    tabs[i].textContent=L(title);
    spots[i].setAttribute('aria-label',L(title));
    press(tabs[i],i===sight);press(spots[i],i===sight);
  });
  text('first',s.first);text('second',s.second);text('lensNote',open?s.again:s.note);
  text('motion',paused?labels.resume:labels.motion);
  $('motion').setAttribute('aria-label',$('motion').textContent);
  document.body.classList.toggle('paused',paused);
}
function paintPage(){
  const c=clues[selected];
  cards.forEach((b,i)=>{
    b.textContent=L(clues[i].title);
    b.setAttribute('aria-label',b.textContent+(saved.has(i)?' · '+L(labels.marked):''));
    b.classList.toggle('saved',saved.has(i));press(b,i===selected);
  });
  $('count').textContent=saved.size+' / '+clues.length;
  text('pageName',c.title);
  for(const field of ['fact','known','guess','later','now']) text(field,c[field]);
  $('journal').value=notes[selected];
  $('sealed').hidden=open;
  $('answer').hidden=$('reread').hidden=$('aftermath').hidden=!open;
  $('reveal').setAttribute('aria-expanded',String(open));
  text('reveal',open?labels.hide:labels.reveal);
  document.querySelectorAll('.lab-nav .links a').forEach(a=>{
    a.hidden=!open && a.hash!=='#notebook';
  });
  const s=scenes[c.scene];
  text('echoTitle',open?labels.changed:labels.original);
  text('line',s?s.second:c.fact);
  text('echoNote',open?c.now:c.guess);
}
function paintOrder(){
  const n=Number($('order').value),order=beats.slice();
  order.splice(n-1,0,secret);
  $('strip').replaceChildren();
  order.forEach((step,i)=>{
    const tile=document.createElement('div'),num=document.createElement('b'),line=document.createElement('p');
    const tag=document.createElement('span');
    tile.setAttribute('role','listitem');
    tag.className='pline';
    tag.textContent=L(step===secret?labels.reader:i<n-1?labels.same:labels.ahead);
    tile.className=step===secret?'secret':i<n-1?'unknown':'ahead';
    num.textContent=String(i+1).padStart(2,'0');line.textContent=L(step);
    tile.append(num,line,tag);$('strip').append(tile);
  });
  $('position').textContent=n+' / 4';
  $('order').setAttribute('aria-valuetext',n+' / 4 · '+L(readings[n-1][0]));
  text('paceTitle',readings[n-1][0]);text('pace',readings[n-1][1]);
}
function paintPhoto(){
  $('earth').alt=L(labels.earth);
  $('photo').classList.toggle('active',overlay);
  press($('overlay'),overlay);
  text('overlay',overlay?labels.remove:labels.show);
  text('overlayNote',$('earth').hidden?labels.photoError:overlay?labels.layer:labels.plain);
}
function missingPhoto(){
  $('earth').hidden=true;
  $('photo').style.aspectRatio='1';
  paintPhoto();
}
$('earth').addEventListener('error',missingPhoto);
if($('earth').complete&&!$('earth').naturalWidth)missingPhoto();

// The highlight follows each line. A silent browser still gives a visual replay.
let session=0,timer,reading='';
function stop(cancelAudio=true){
  session++;
  clearTimeout(timer);
  if(reading&&cancelAudio) Lab.stopSpeech();
  if(reading)$(reading).classList.remove('running');
  $('listenSilent').hidden=$('replaySilent').hidden=true;
  reading='';
  [...voices,$('echo')].forEach(el=>el.classList.remove('playing'));
  text('listen',labels.listen);text('replay',labels.replay);
}
function play(id,items){
  finishTour();
  const was=reading===id;
  stop();
  if(was)return;
  Lab.unhalt();
  const token=session;
  reading=id;
  $(id).classList.add('running');
  text(id,labels.stop);
  function say(i){
    if(token!==session)return;
    if(i===items.length){stop(false);return}
    const [el,t,rate]=items[i];
    el.classList.add('playing');
    const start=Date.now();
    let advanced=false;
    function advance(){
      if(advanced||token!==session)return;
      advanced=true;
      clearTimeout(timer);
      el.classList.remove('playing');
      say(i+1);
    }
    function check(){
      if(token!==session||advanced)return;
      if(Lab.speechHalted()){stop(false);return}
      if(Lab.speechPaused() || (Lab.speaking() && Date.now()-start<30000))timer=setTimeout(check,250);
      else advance();
    }
    timer=setTimeout(check,2800);
    const highlightOnly=()=>{
      if(token===session&&!advanced)$(id+'Silent').hidden=false;
    };
    const voice=Lab.speak(L(t),{lang:Lab.lang,rate,onend:ok=>{
      if(token!==session||advanced)return;
      if(ok)advance();
      else if(Lab.speechHalted()||Lab.speaking())stop(false);
      else highlightOnly();
    }});
    if(!voice||(voice.pending&&!Lab.speaking()))highlightOnly();
  }
  say(0);
}
$('listen').onclick=()=>{
  const s=scenes[sight];
  play('listen',[[voices[0],s.first,1],[voices[1],s.second,.87]]);
};
$('replay').onclick=()=>{
  $('echo').hidden=false;
  $('echo').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
  const c=clues[selected];
  play('replay',[[$('echo'),scenes[c.scene]?.second||c.fact,.9]]);
};
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
// Also stop the visual sequence if the shared player takes over or is dismissed.
document.addEventListener('click',e=>{
  if(reading && e.target.closest('.lab-player [data-a=st],.lab-hsay,.lab-vtest'))stop(false);
},true);
$('motion').onclick=()=>{paused=!paused;paintScene();scheduleTour()};
scenes.forEach((s,i)=>{
  spots[i].onclick=tabs[i].onclick=()=>turn(clues.findIndex(c=>c.scene===i));
});
function turn(i){
  finishTour();
  stop();
  selected=i;saved.add(i);
  $('echo').hidden=true;
  if(clues[i].scene!=null){sight=clues[i].scene;paintScene()}
  paintPage();
}
$('journal').oninput=e=>notes[selected]=e.target.value;
let drag=null;
function endDrag(cancel=true){
  if(!drag)return;
  const {button,id,ghost,suppress}=drag;
  if(cancel)suppress();
  drag=null;
  ghost?.remove();
  $('page').classList.remove('over');
  if(button.hasPointerCapture(id))button.releasePointerCapture(id);
}
function inside(e){
  const r=$('page').getBoundingClientRect();
  return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
}
cards.forEach((b,i)=>{
  let ignore=false;
  b.onclick=e=>{if(!ignore||!e.detail)turn(i);ignore=false};
  b.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    ignore=false;
    b.setPointerCapture(e.pointerId);
    drag={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,suppress:()=>{ignore=true}};
  };
  b.onpointermove=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    if(!drag.ghost){
      if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7)return;
      ignore=true;
      drag.ghost=document.createElement('div');
      drag.ghost.className='ghost-note';
      drag.ghost.setAttribute('aria-hidden','true');
      drag.ghost.textContent=L(clues[i].title);
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left=e.clientX+'px';
    drag.ghost.style.top=e.clientY+'px';
    $('page').classList.toggle('over',inside(e));
  };
  b.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const commit=drag.ghost&&inside(e);
    endDrag(false);
    if(commit)turn(i);
  };
  b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)endDrag()};
});
window.addEventListener('blur',endDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')endDrag()});
$('compare').onclick=()=>{
  $('page').focus({preventScroll:true});
  $('page').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
};
$('reveal').onclick=()=>{
  finishTour();stop();open=!open;
  $('echo').hidden=true;
  paintPage();paintScene();
  const target=$(open?'answer':'page');
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
};
// Native range inputs preview immediately. Restore the previous page on cancellation.
const slider=$('order');
let preview=null;
function cancelOrder(){
  if(!preview)return;
  slider.value=preview.value;
  preview=null;
  paintOrder();
}
slider.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0)preview={id:e.pointerId,value:slider.value};
});
window.addEventListener('pointerup',e=>{if(preview?.id===e.pointerId)preview=null},true);
window.addEventListener('pointercancel',cancelOrder,true);
window.addEventListener('blur',cancelOrder);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&preview){
    preview.cancelled=true;
    slider.value=preview.value;
    paintOrder();
  }
});
slider.oninput=()=>{
  if(preview?.cancelled)slider.value=preview.value;
  paintOrder();
};
$('early').onclick=()=>{slider.value=1;paintOrder()};
$('late').onclick=()=>{slider.value=4;paintOrder()};
$('overlay').onclick=()=>{overlay=!overlay;paintPhoto()};
function paintAll(){
  stop();endDrag();cancelOrder();paintScene();paintPage();paintOrder();paintPhoto();placeSpots();
  document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
  const footer=document.querySelector('.lab-footer p');
  if(footer)footer.textContent=L(labels.unit);
  document.querySelector('.lab-nav .home').setAttribute('aria-label',L(labels.home));
  document.querySelector('.lab-nav .crumb a').setAttribute('aria-label',L(labels.subject));
}
$('reset').onclick=()=>{
  sight=selected=0;open=paused=overlay=false;
  saved.clear();saved.add(0);$('order').value=4;
  $('echo').hidden=true;
  document.querySelector('#timing details').open=false;
  paintAll();
  touring=!reduced.matches;
  if(touring)document.querySelector('.voices').setAttribute('aria-live','off');
  scheduleTour();
};
Lab.onLang(paintAll);

const quiz=[
 [
  B('On the first screen, which detail can the narrator actually see?','初见姑娘时，哪一项是“我”从屏幕上直接看到的？'),
  B('A pencil floating near her','一支铅笔浮在她身边'),
  B('Her craft circling Earth','她的飞船绕地球飞行'),
  B('A broken engine falling away','断裂的发动机正在脱落'),
  B('The pencil is visible. The narrator guesses the location and learns about the accident much later.','铅笔看得见。地点靠猜，事故经过则是后来才知道的。')
 ],[
  B('Which pair best captures the two meanings of “eyes” in the title?','哪一组最能说明题目中“眼睛”的两层含义？'),
  B('Sensor glasses and her way of noticing ordinary things','传感眼镜和她留心日常事物的目光'),
  B('A camera and a map of the journey','照相机和旅途地图'),
  B('Her spacesuit and the narrator’s wish to travel','她的太空服和“我”旅行的愿望'),
  B('The glasses transmit sensations. Later the narrator notices the evening breeze without her prompting.','眼镜传递感觉。后来不用她提醒，“我”也会留意晚风。')
 ],[
  B('Why does the narrator’s guess about space feel convincing at first?','为什么初读时，“我”对太空的猜想很有说服力？'),
  B('The suit and pencil fit a familiar picture, and we share a limited view.','太空服和铅笔让人联想到熟悉的画面，读者的视角也受限。'),
  B('The director has already given the ship’s position.','主任已经报出了飞船的位置。'),
  B('She points to the meadow from a window in orbit.','她从轨道上的舷窗指向草原。'),
  B('A familiar explanation fills a gap in our knowledge. We have not seen the whole setting.','我们用熟悉的解释填补了空白。此时还看不到环境的全貌。')
 ],[
  B('Which later moment calls back to the opening pencil?','后文哪一处与开头的铅笔直接照应？'),
  B('Its image appears in the narrator’s mind over a mural of Earth.','“我”脑海中的铅笔和地球壁画叠在了一起。'),
  B('A robot looks after a small inn.','机器人照看着小旅店。'),
  B('The narrator crouches to smell a flower.','“我”俯身去闻花香。'),
  B('The same detail returns in a new setting. It helps the narrator reconsider where weightlessness might occur in the story.','同一细节换了背景再次出现。“我”开始重新思考小说中哪里还可能失重。')
 ],[
  B('Why might the slow drying of the narrator’s hands matter more on a second reading?','重读时，为什么让风慢慢吹干双手的细节格外动人？'),
  B('She can enjoy cool air for a little longer in a hot, enclosed world.','在闷热封闭的环境里，她能多感受一会儿清凉。'),
  B('She is timing the wind for the director.','她正替主任测风吹了多久。'),
  B('She needs to know when rain will arrive.','她需要预测什么时候下雨。'),
  B('The hot cabin gives her request a new context. Nothing in the scene mentions measuring weather.','闷热的舱室让人重新理解她的请求。这一幕没有提到气象测量。')
 ],[
  B('In our edit, only readers learn her location on page one. What changes at moonrise?','假如开篇只告诉读者她的位置，赏月时会有什么变化？'),
  B('We know why searching the sky will fail before the narrator does.','我们先于“我”明白，往天上找是找不到的。'),
  B('The narrator now knows her position too.','“我”也就同时知道她的位置了。'),
  B('She no longer needs the glasses to see the moon.','她不用眼镜也能看到月亮了。'),
  B('Changing when readers learn a fact can create a gap between readers and a character. The events stay the same.','提前告诉读者，读者和人物之间就有了信息差。事情的经过没有变。')
 ],[
  B('Which detail makes the rainy morning especially moving on a reread?','哪件事让重读时的雨天清晨格外动人？'),
  B('The link fails on the way home, making this her last view of the surface.','返程时通信中断，这竟是她最后一次看到地面。'),
  B('The narrator already knows this is their last morning together.','当时“我”就知道这是两人最后一个共同的清晨。'),
  B('She decides to return for sunrise the next day.','她决定第二天再来看日出。'),
  B('A missed sunrise first seems like a small disappointment. The later news rules out another chance.','错过日出本来像是小小的遗憾。读到后文才知道，再也没有机会了。')
 ],[
  B('Which sentence keeps an inference separate from an observation?','哪句话分清了观察和推断？'),
  B('She hums. Perhaps she wants to stay with the music a little longer.','她在哼唱。也许她想再沉浸在乐曲里一会儿。'),
  B('She hums, so she has certainly forgotten the question.','她哼起曲子，可见她一定忘了问题。'),
  B('She hums because the director ordered her to.','她哼唱是因为主任这样命令她。'),
  B('We can hear the humming. “Perhaps” leaves room for another explanation of her motive.','哼唱是听得见的。“也许”给她的动机留出了别的解释。')
 ]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').addEventListener('click',e=>{
  const next=e.target.closest('.qnext');
  if(!next&&!e.target.closest('.opt'))return;
  const el=$('quiz').querySelector(next?'.qtext':'.explain');
  if(next||e.detail===0){
    el.tabIndex=-1;el.focus({preventScroll:true});
  }
  el.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
});
const pairs=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
if(Lab.UI){
  // Match the shared block reader, which strips decorative symbols before speaking.
  const spoken=s=>s.replace(/[✅❌▶]/gu,'').trim();
  for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(spoken(t.en),spoken(t.zh));
  bank.forEach(q=>B(spoken(Lab.UI.wrong.en+q.options[0].en),spoken(Lab.UI.wrong.zh+q.options[0].zh)));
}
Lab.readAll(()=>pairs(words));
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(pairs(quiz.flat()));
})();
