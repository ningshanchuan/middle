(() => {
'use strict';
const { $, $$, L } = Lab;
const pair = (en, zh) => ({en, zh});
const copy = {
  title: pair('Recover the Salt Left in the Filter','回收滤渣中残留的食盐'),
  trapped: pair('Salt in the gaps','沙粒间的盐'),
  before: pair('Salt before this rinse','本次洗涤前残留的盐'),
  initial: pair('Try two 5 g rinses. Each time, fresh water carries some trapped salt through the paper.','试试每次用 5 g 水，洗两次。每次都有一部分残留的盐随水穿过滤纸。'),
  first: pair('Fresh water mixed with the trapped solution. Some salt drained out with it. Try another rinse.','清水和沙粒间的盐水混合，带出了一部分盐。再洗一次看看。'),
  last: pair('The second rinse collected less salt because less was left to wash out. Compare the two rows.','第二次洗涤前，沙粒间的盐已经少了。这次带出的盐也少了。对比表中的两次记录。'),
  washing: pair('Fresh water mixes with the salt water. Readings update after each drain.','清水正在与盐水混合。每次沥干后更新读数。'),
  frozen: pair('The readings show the last completed drain. Resume to finish this rinse.','读数对应上一次沥干时的状态。点继续，完成这次洗涤。'),
  start: pair('Choose up to two rinses.','选水量，最多洗两次。'),
  one: pair('One rinse left. Try either amount.','还可以再洗一次，水量任选。'),
  two: pair('Two rinses done. Undo or reset.','已洗两次。撤销或重置，再试一次。'),
  demoOne: pair('Demo · First 5 g rinse','演示 · 第一次洗涤，5 g 水'),
  demoTwo: pair('Demo · Second 5 g rinse','演示 · 第二次洗涤，5 g 水'),
  demoEnd: pair('Demo complete · Recovery','演示结束 · 回收率'),
  takeOver: pair('Choose a pour to start your own trial.','选择水量，开始自己的实验。'),
  draining: pair('Draining · Readings update at the end','正在洗涤 · 沥干后更新读数'),
  paused: pair('Paused','已暂停'),
  pause: pair('Pause','暂停'),
  resume: pair('Resume','继续'),
  replay: pair('Replay','重播'),
  replayed: pair('Replay complete. Compare the portions below.','重播完成。可以对比下方的收集记录。'),
  demo: pair('Demo','演示'),
  demoLabel: pair('Demo of two 5 g rinses','演示两次洗涤，每次用 5 克水'),
  gained: pair('Extra salt','多收的盐'),
  added: pair('Extra water','多收的水'),
  unavailable: pair('No browser voice is available. The results are shown above.','浏览器不支持语音朗读。请查看上方记录。'),
  comparison: pair('Water held','留下的水'),
  splitGain: pair('Extra salt from splitting the rinse','分两次洗，比一次洗多收的盐'),
  zoom: pair('Zoom to 2×','放大中心 2 倍'),
  fit: pair('Full photo','查看全图'),
  alt: pair('Fine lines meet along the diagonals of a square salt crystal inside a water bubble.','水团中的方形食盐晶体上，细纹沿对角线交汇。'),
  fail: pair('The photo could not load. Follow the credit link below to see the crystal.','照片未能加载。可点下方来源链接查看晶体。'),
  collected: pair('Salt collected','已收集的食盐'),
  remaining: pair('Salt left in the filter','滤渣间残留的食盐'),
  recovery: pair('Salt recovery','食盐回收率'),
  evaporate: pair('Water to evaporate','需蒸发的水')
};
const mass = value => value.toFixed(2) + ' g';
const percentage = fraction => Number((100 * fraction).toFixed(1)) + '%';
const original = 5.40, water = 25, held = 5;
// Track solvent mass separately from solute mass. Each fully mixed drain
// removes the same fraction of the salt as of the water.
function trial(retainedWater, doses) {
  let left = original * retainedWater / water;
  let load = water - retainedWater;
  const portions = doses.map(dose => {
    const salt = left * dose / (retainedWater + dose);
    left -= salt;
    load += dose;
    return {salt, water:dose};
  });
  const got = original - left;
  return {left, got, load, portions, ratio:got / original};
}

const ns = 'http://www.w3.org/2000/svg';
function svg(parent, tag, attrs) {
  const node = document.createElementNS(ns,tag);
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}
function grain(parent, x, y, angle, size) {
  svg(parent, 'use', { href:'#grain', transform:'translate('+x+' '+y+') rotate('+angle+') scale('+size+')' });
}
const rocks = $('#rocks'), sand = $('#sand');
for (let row = 0; row < 7; row++) {
  for (let j = 0; j < 12; j++) grain(sand, 46 + j*16 + row%2*8, 86 + 14*row, j*41 + row*67, .34);
}
const stones = [
  [-106,-99,30,1.2],[-34,-119,-13,1.17],[45,-108,72,1.25],[113,-76,46,1.06],
  [-135,-29,32,1.23],[-65,-46,103,1.17],[9,-42,20,1.04],[71,-20,-47,1.12],
  [142,1,30,1.14],[-99,26,63,1.13],[-33,20,-16,.99],[28,39,53,1.06],
  [101,55,66,1.34],[-116,100,53,1.4],[-54,93,68,1.23],[9,121,-33,1.3],[71,115,10,.96]
];
for (const [dx,dy,a,s] of stones) {
  const x=431+dx, y=172+dy;
  svg(rocks,'ellipse',{cx:x,cy:y+1,rx:32*s,ry:31*s,fill:'#0b4663',stroke:'#61dcd4','stroke-opacity':.65,'stroke-width':2});
  grain(rocks,x,y,a,s);
}
// Pick well-spaced positions in the water channels once. The first lights
// retained after a rinse are spread across the entire lens.
const candidates=[], lights=[];
for(let y=-125;y<=125;y+=5) for(let x=-125;x<=125;x+=5) {
  if(Math.hypot(x,y)>126) continue;
  const clearance=Math.min(...stones.map(([u,v,,s])=>Math.hypot(x-u,y-v)-30*s));
  if(clearance>4) candidates.push({x:x+431,y:y+172,score:clearance+9});
}
const idle=[];
for(let i=0;i<36;i++){
  const p=candidates.reduce((best,t)=>t.score>best.score?t:best);
  const light=svg($('#flecks'),'circle',{cx:p.x,cy:p.y,r:8.5,fill:'url(#star)'});
  lights.push(light);
  for(const t of candidates) t.score=Math.min(t.score,Math.hypot(t.x-p.x,t.y-p.y)*.56);
  idle.push(light.animate([
    {opacity:.59,transform:'translate(-1px,-2px)'},{opacity:1,transform:'translate(2px,0)'},{opacity:.79,transform:'translate(0,2px)'}
  ],{duration:2300+i%5*370,delay:-i*531,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}));
}
idle.push($('#bead').animate([{transform:'translateY(-4px)'},{transform:'translateY(2px)'}],{duration:1800,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}));
const rest=matchMedia('(prefers-reduced-motion: reduce)');
const message=$('#message'), change=$('#change');
let history=[], queue=[], washing=null, paused=false, frame=0, inside=true, demo=false, replayed=false;
const lightCount = t => Math.round(t.left/.03);
const liquidY = t => 352 - 2 * (t.load + t.got);
const set = (selector,value) => { const node=$(selector); if(node.textContent!==value) node.textContent=value; };
const flow=$('#flow'), pour=$('#pour'), sweep=$('#sweep'), ripple=$('#ripple');
const clamp = x => Math.min(1,Math.max(0,x));
const caught=lights.map((_,i)=>{
  const a=i*2.4, distance=Math.sqrt((i+.5)/36);
  return svg($('#catch'),'circle',{cx:134+55*distance*Math.cos(a),r:7,fill:'url(#star)'});
});

function syncMotion(){
  cancelAnimationFrame(frame);
  const running=!paused && !rest.matches && inside && !document.hidden;
  for (const a of idle) running ? a.play() : a.pause();
  if(washing){
    washing.last=null;
    if(running) frame=requestAnimationFrame(tick);
  }
}
function controls(){
  const busy=!!washing;
  set('#gap-label',L(busy?copy.before:copy.trapped));
  for (const button of $$('[data-dose]')) {
    button.setAttribute('aria-disabled',String(!demo && (busy || history.length===2)));
  }
  $('#undo').disabled=!history.length && !busy;
  $('#replay').disabled=busy && !demo;
  const example=demo || !history.length;
  set('#replay',L(example?copy.demo:copy.replay));
  $('#replay').setAttribute('aria-label',L(example?copy.demoLabel:copy.replay));
  $('#motion').hidden=rest.matches;
  $('.tools').style.gridTemplateColumns=rest.matches?'repeat(3,1fr)':'';
  set('#motion',L(paused?copy.resume:copy.pause));
  const stage=replayed ? copy.replayed : demo ? [copy.demoOne,copy.demoTwo,copy.demoEnd][history.length]
    : busy ? copy.draining : [copy.start,copy.one,copy.two][history.length];
  set('#stage',L(paused?copy.paused:stage));
  set('#demo-result',!paused && stage===copy.demoEnd?' '+$('#percent').textContent:'');
  message.textContent=L(busy?(paused?copy.frozen:copy.washing):[copy.initial,copy.first,copy.last][history.length]);
  syncMotion();
}

function drawBeaker(y,count){
  $('#surface').setAttribute('cy',y);
  $('#liquid').setAttribute('d','M68 '+y+'H204V349Q204 364 136 364T68 349Z');
  caught.forEach((light,i)=>{
    light.style.display=i<count?'':'none';
    if(i<count) light.setAttribute('cy',(y+362)/2+(340-y)/2*Math.sqrt((i+.5)/36)*Math.sin(i*2.4));
  });
}
function render(){
  const t=trial(held,history);
  set('#got',mass(t.got));
  set('#left',mass(t.left));
  set('#gap',mass(t.left));
  set('#percent',percentage(t.ratio));
  set('#load',t.load+' g');
  $('#saltFill').style.width=100*t.ratio+'%';
  $('#waterFill').style.width=100*t.load/40+'%';
  for(let i=0;i<2;i++){
    const portion=t.portions[i];
    set('#salt'+(i+1),portion?mass(portion.salt):'—');
    set('#water'+(i+1),portion?portion.water+' g':'—');
  }
  change.toggleAttribute('data-noread',!demo);
  change.textContent=demo ? L(copy.takeOver) : history.length ?
    L(copy.gained)+' +'+mass(t.got-4.32)+' · '+L(copy.added)+' +'+(t.load-20)+' g' : '';
  if(!washing){
    lights.forEach((light,i)=>light.style.display=i<lightCount(t)?'':'none');
    drawBeaker(liquidY(t),36-lightCount(t));
  }
  controls();
}

// Each marker belongs to exactly one view: the lens, the falling stream or
// the beaker. The ledger records whole portions only, after the last arrival.
function draw(progress){
  const {particles,y,endY,dose,initial}=washing;
  const w=clamp(progress*2.1);
  pour.setAttribute('opacity',Math.sqrt(Math.sin(w*Math.PI)));
  pour.setAttribute('transform','translate(136 0) scale('+(dose===5 ? .65 : 1.1)+' '+clamp(progress*7)+') translate(-136 0)');
  sweep.setAttribute('opacity',Math.sin(w*Math.PI));
  sweep.setAttribute('transform','translate(0 '+w*292+')');
  const level=y+(endY-y)*clamp((progress-.44)/.53);
  const wave=clamp((progress-.44)/.56);
  ripple.setAttribute('cy',level);
  ripple.setAttribute('rx',wave*62);
  ripple.setAttribute('ry',wave*9);
  ripple.setAttribute('opacity',Math.sin(wave*Math.PI));
  let landed=0;
  for(const [i,node] of particles.entries()){
    const u=clamp((progress-.18-.49*i/(particles.length-1))/.30);
    lights[initial-1-i].style.display=u>0?'none':'';
    node.style.display=u>0 && u<1?'':'none';
    if(u===1) landed++;
    else if(u>0){
      node.setAttribute('cx',136+Math.sin(i*12)*4+Math.sin(i*7)*35*clamp((u-.75)/.25));
      node.setAttribute('cy',144+(level+10-144)*u*u);
    }
  }
  drawBeaker(level,36-initial+landed);
}
function stop(){
  cancelAnimationFrame(frame);
  washing=null;
  for(const node of [pour,sweep,ripple]) node.setAttribute('opacity',0);
  flow.replaceChildren();
}
function tick(now){
  if(!washing || paused || !inside || document.hidden) return;
  const t=washing;
  if(t.last!==null) t.elapsed+=now-t.last;
  t.last=now;
  if(t.elapsed>=t.duration){
    stop();
    history.push(t.dose);
    advance();
  } else {
    draw(t.elapsed/t.duration);
    frame=requestAnimationFrame(tick);
  }
}
function advance(){
  if(rest.matches){
    history.push(...queue);
    queue=[];
  }
  if(queue.length){
    const dose=queue.shift();
    const current=trial(held,history),next=trial(held,[...history,dose]);
    const initial=lightCount(current);
    lights.forEach((light,i)=>light.style.display=i<initial?'':'none');
    const particles=Array.from({length:initial-lightCount(next)},()=>svg(flow,'circle',{r:8,fill:'url(#star)'}));
    washing={dose,particles,initial,y:liquidY(current),endY:liquidY(next),elapsed:0,last:null,duration:demo?3000:dose===5?1700:2050};
    draw(0);
  }
  render();
}
function start(doses=[],preview=false,replay=false){
  stop();
  replayed=rest.matches && replay;
  paused=false; history=[]; queue=doses; demo=preview;
  advance();
}
for (const button of $$('[data-dose]')) button.onclick=()=>{
  const dose=Number(button.dataset.dose);
  if(demo) return start([dose]);
  if(washing || history.length>=2) return;
  paused=false; replayed=false;
  queue=[dose];
  advance();
};
$('#motion').onclick=()=>{
  paused=!paused;
  controls();
};
$('#undo').onclick=()=>{
  if(!washing) history.pop();
  stop(); queue=[]; paused=false; demo=false; replayed=false; render();
};
$('#reset').onclick=()=>start();
$('#replay').onclick=()=>{
  if(demo || !history.length) start([5,5],true);
  else start([...history],false,true);
};
rest.addEventListener('change',()=>{
  paused=false; replayed=false;
  if(rest.matches && washing) {
    queue.unshift(washing.dose);
    stop();
    advance();
  } else controls();
});
new IntersectionObserver(([entry])=>{
  inside=entry.isIntersecting;
  syncMotion();
}).observe($('.bench'));
document.addEventListener('visibilitychange',syncMotion);
if(!rest.matches) start([5,5],true);

const listen=$('#listen');
listen.onclick=()=>{
  const values=[[copy.collected,'#got'],[copy.remaining,'#left'],[copy.recovery,'#percent'],[copy.evaporate,'#load']];
  const zh=Lab.lang==='zh';
  const lines=values.map(([label,selector])=>{
    const value=$(selector).textContent.replace(' g',zh?' 克':' grams');
    return L(label)+' '+value;
  });
  trial(held,history).portions.forEach(({salt,water},i)=>{
    lines.push(zh ? '第'+(i+1)+'次洗涤，食盐'+salt.toFixed(2)+'克，水'+water+'克'
      : 'Rinse '+(i+1)+', '+salt.toFixed(2)+' grams of salt and '+water+' grams of water');
  });
  Lab.speak(lines.join(zh?'。':'. '));
};

let sample=5;
function compare(){
  const rows=[[],[10],[5,5]].map(doses=>trial(sample,doses));
  for(const button of $$('[data-held]')){
    button.setAttribute('aria-pressed',Number(button.dataset.held)===sample);
    button.setAttribute('aria-label',button.dataset.held+L(pair(' grams',' 克')));
  }
  $$('.protocol').forEach((el,i)=>{
    const t=rows[i], [salt,ratio,water] = $$('[role=cell]',el);
    salt.textContent=mass(t.got);
    ratio.textContent=percentage(t.ratio);
    water.textContent=t.load+' g';
    $('.track div',el).style.width=100*t.ratio+'%';
  });
  set('#single',mass(rows[1].left));
  set('#split',mass(rows[2].left));
  $$('.strip i').forEach((bar,i)=>bar.style.width=100*rows[i+1].left/rows[0].left+'%');
  const gain=mass(rows[2].got-rows[1].got);
  set('#extra','+'+gain);
  $('.delta').setAttribute('aria-label',L(copy.comparison)+' '+sample+' g. '+L(copy.splitGain)+' '+gain);
}
for(const button of $$('[data-held]')) button.onclick=()=>{
  sample=Number(button.dataset.held); compare();
};

const photo=$('#crystal'), zoom=$('#zoom');
function photoLabel(){
  photo.alt=L(copy.alt);
  zoom.textContent=L(photo.classList.contains('large')?copy.fit:copy.zoom);
  if($('#missing')) set('#missing',L(copy.fail));
}
zoom.onclick=()=>{
  zoom.setAttribute('aria-pressed',photo.classList.toggle('large'));
  photoLabel();
};
photo.onerror=()=>{
  if($('#missing'))return;
  photo.hidden=true; zoom.hidden=true;
  const p=document.createElement('p');
  p.id='missing'; p.style.cssText='padding:25px;color:white';
  $('.window').append(p); photoLabel();
};
if(photo.complete && !photo.naturalWidth) photo.onerror();

const question=(q,options,answer,explain)=>({q,options,answer,explain});
const quiz=[
  question(pair('Which part contains most of the salt just after filtration?','刚过滤完，大部分食盐在哪里？'),[
    pair('The liquid in the beaker','烧杯中的滤液'),pair('The dry sand itself','沙粒本身'),pair('The glass funnel','玻璃漏斗中'),pair('The air above the beaker','烧杯上方的空气中')
  ],0,pair('Dissolved ions pass through filter paper with water. The first filtrate carries 4.32 g of salt.','溶解的离子随水穿过滤纸。初次收集的滤液含有 4.32 g 盐。')),
  question(pair('Why can the sand still hold salt when dripping stops?','不再滴水后，沙中为什么还有盐？'),[
    pair('Water turned into salt.','水变成了盐。'),pair('All the salt formed crystals.','盐全部结晶了。'),pair('Drops of solution remain between grains.','沙粒间还有小滴盐水。'),pair('Paper produced fresh salt.','滤纸产生了新的盐。')
  ],2,pair('The residue is insoluble sand. Small gaps can hold a little solution even after draining.','滤渣是不溶于水的沙。沥干后，细小的缝隙中仍会留有少量溶液。')),
  question(pair('Before filtering, sand lies under clear salt water. How do we classify the whole sample?','过滤前，清澈的盐水下有沙。整体属于哪一类？'),[
    pair('An element','单质'),pair('A uniform mixture','均匀混合物'),pair('A pure compound','纯净的化合物'),pair('An uneven mixture','不均匀混合物')
  ],3,pair('Salt water alone is uniform. A separate layer of solid sand makes the whole sample heterogeneous.','盐水本身是均匀的。另有一层固体沙，整个样品就不均匀了。')),
  question(pair('The beaker holds 5.13 g of the original 5.40 g of salt. How much remains behind?','原有食盐 5.40 g，烧杯中已收集到 5.13 g。还剩多少盐？'),[
    pair('0.54 g','0.54 g'),pair('0.27 g','0.27 g'),pair('1.08 g','1.08 g'),pair('10.53 g','10.53 g')
  ],1,pair('Fresh water adds no salt. The salt left is 5.40 g − 5.13 g = 0.27 g.','清水没有带入食盐。剩余食盐的质量是 5.40 g − 5.13 g = 0.27 g。')),
  question(pair('We collect 4.86 g of salt from 5.40 g. Which calculation gives recovery?','从 5.40 g 食盐中收回 4.86 g。怎样计算回收率？'),[
    pair('4.86 ÷ 5.40 × 100%','4.86 ÷ 5.40 × 100%'),pair('5.40 ÷ 4.86 × 100%','5.40 ÷ 4.86 × 100%'),pair('4.86 ÷ 25 × 100%','4.86 ÷ 25 × 100%'),pair('5.40 − 4.86','5.40 − 4.86')
  ],0,pair('Divide collected salt by starting salt. The result is 90%. Water never enters this ratio.','用收回的食盐质量除以原有食盐质量，得到 90%。计算时不计入水的质量。')),
  question(pair('Why do two 5 g rinses recover more salt than one 10 g rinse?','同样用 10 g 水，为什么分两次洗能多收盐？'),[
    pair('The second rinse makes salt.','第二次洗涤会生成盐。'),pair('The two rinses use more than 10 g of water.','两次用水超过了 10 g。'),pair('Fresh water mixes with what remains after the first drain.','第一次沥干后，清水又与剩余的盐水混合。'),pair('Each rinse dissolves sand.','每次都会溶解一些沙。')
  ],2,pair('With 5 g of water held, each small rinse halves the trapped salt. A quarter remains after two rinses. One large rinse leaves a third.','沙里留有 5 g 水时，每次用 5 g 水洗，残留的盐就减半。洗两次剩四分之一。一次用完 10 g 水则剩三分之一。')),
  question(pair('What is the cost of adding a rinse compared with stopping now?','与现在就停止相比，多洗一次有什么代价？'),[
    pair('More sand passes through intact paper.','更多沙粒穿过完好的滤纸。'),pair('More water must evaporate to recover dry salt.','要得到干盐，需要多蒸发一些水。'),pair('Salt changes into another substance.','盐变成了另一种物质。'),pair('The original salt mass increases.','原有食盐的质量增加。')
  ],1,pair('The collected rinse adds water to the beaker. Turning that extra water into vapor takes energy.','洗涤液使烧杯中的水增多。让这些水变成水蒸气需要能量。')),
  question(pair('Three trials give 96.8%, 95.0% and 92.9% recovery. Which claim fits?','三次回收率依次为 96.8%、95.0% 和 92.9%。哪种说法符合数据？'),[
    pair('Recovery always reaches 95%.','回收率总能达到 95%。'),pair('All three results are identical.','三次结果完全相同。'),pair('The first trial proves every future result.','第一次结果能代表今后每一次。'),pair('Two trials reach at least 95%. One falls short.','两次达到或超过 95%，一次未达到。')
  ],3,pair('One result below 95% rules out a guarantee. Check how much water the residue held each time.','有一次低于 95%，就不能保证每次都达标。还要看看每次滤渣里留下了多少水。'))
];
Lab.quiz($('#quiz'),quiz,{count:quiz.length,pool:quiz});
const quizBox=$('#quiz');
$('.feedback',quizBox).setAttribute('role','status');
$('.qtext',quizBox).tabIndex=-1;
quizBox.addEventListener('click',e=>{
  if(e.target.closest('.opt')) $('.qnext',quizBox).focus({preventScroll:true});
  if(e.target.closest('.qnext')) $('.qtext',quizBox).focus();
});
const rows=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const labels=$$('header [data-zh],main [data-zh]').map(el=>pair(el.dataset.en||el.textContent,el.dataset.zh));
const sections=$$('[data-nav]').map(el=>pair(el.dataset.nav,el.dataset.navZh));
const fixed=$$('.equation strong:not([id]),.ledger td:not([id]),.formula strong,.formula b,[data-held]')
  .map(el=>pair(el.textContent,el.textContent));
Lab.readAll(()=>rows([...labels,...sections,...fixed,...Object.values(copy),...['4','5','6'].map(n=>pair(n+' grams',n+' 克'))]));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  const feedback=quiz.map(item=>{
    const answer=item.options[item.answer];
    return pair(Lab.UI.wrong.en+answer.en,Lab.UI.wrong.zh+answer.zh);
  });
  const feedbackText=[...feedback,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
  Lab.registerPool(rows([...quiz.flatMap(q=>[q.q,...q.options,q.explain]),...feedbackText]));
}
Lab.ready(()=>{
  // The catalog hides upcoming titles until the publishing pass.
  const crumb=$('.lab-nav .crumb');
  if(crumb && !Lab.topic){
    const trail=document.createElement('span');
    trail.className='t';
    const title=document.createElement('span');
    title.dataset.zh=copy.title.zh;
    title.textContent=copy.title.en;
    trail.append(' / ',title);
    crumb.append(trail);
  }
});
Lab.onLang(()=>{
  document.title=L(copy.title)+' · '+L(Lab.UI.home);
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  if(!window.speechSynthesis){
    listen.disabled=true;
    listen.textContent=L(copy.unavailable);
  }
  render(); compare(); photoLabel();
});
})();
