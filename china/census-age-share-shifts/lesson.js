(() => {
'use strict';
const $ = id => document.getElementById(id);
const pair = (en,zh) => ({en,zh});
const L = Lab.L;
const tr = (en,zh) => L(pair(en,zh));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
// Keep the published hundredths of a percentage point as integers throughout.
const census = [
  {year:2010, shares:[1660,7014,1326,887], counts:[222459737,939616410,177648705], total:1339724852},
  {year:2020, shares:[1795,6335,1870,1350], counts:[253383938,894376020,264018766], total:1411778724}
];
const bands = [pair('0–14','0–14 岁'),pair('15–59','15–59 岁'),pair('60+','60 岁及以上')];
const headings=bands.map(b=>pair('Share of people aged '+b.en,b.zh+'人口占比'));
const keys = ['#c0b4ff','#6ae1c4','#ffc870'];
const muted = ['#686395','#306665','#90633a'];
const pct = n => (n/100).toFixed(2) + '%';
const number = n => (n/100).toFixed(2);
const pt = n => number(n) + tr(' percentage points',' 个百分点');
const count = n=>n.toLocaleString('en-US');
const state = {band:2, first:0, date:1};
const words = {
  nested:pair('The three main age groups add up to 100%. The striped 65+ group is already included in 60+.','三个年龄组的占比加起来是 100%。条纹标出的 65 岁及以上人口已经计入 60 岁及以上组。'),
  earlier:pair('This calculated share matches the 2010 report.','倒推的占比与 2010 年公报一致。'),
  progress:pair('Partway back. This is a calculation step. It tells us nothing about the years between censuses.','还在倒推中。这个计算值不代表中间某年的实际占比。'),
  later:pair('The published 2020 share is the starting point.','起点是公报中 2020 年的占比。'),
  left:pair('Drag left to subtract the gain.','向左拖，减去上升的部分。'),
  right:pair('Drag right to add the decrease back.','向右拖，加回下降的部分。'),
  returnRight:pair('Slide right to add the gain again.','向右拖，加回上升的部分。'),
  returnLeft:pair('Slide left to subtract the decrease again.','向左拖，再减去下降的部分。'),
  same:pair('This person is ten years older and is still in the same age group. The table gives only the age range for the group.','这个人长了十岁，仍在原来的年龄组里。表中只列出这个组的年龄范围。'),
  switch:pair('This person moved to a different age group. The tables do not list which people changed groups.','这个人归到了另一个年龄组。两张表没有列出哪些人换了组。'),
  sixty:pair('This person passed the 65 threshold within the 60+ group. Both rows now include them.','这个人已满 65 岁，仍属于 60 岁及以上组。现在两行都包含这个人。'),
  both:pair('This person joined the 60+ group and its 65+ subgroup. Count them only once.','这个人进入了 60 岁及以上组，也已满 65 岁。两行都有这个人，合计时只算一次。'),
  already:pair('Both years include this person in the 60+ and 65+ rows. Count them only once.','两次普查中，这个人都属于最后两行。合计时只算一次。'),
  sub:pair('Of which, 65+','其中，65 岁及以上'),
  alt:pair('People practicing tai chi beneath bare trees in Shanghai’s People’s Park.','上海人民公园里，人们在树下练太极拳。')
};
const fixed = [...document.querySelectorAll('header.hero [data-zh],main [data-zh], .totals span:not([data-zh]),.totals b,.chart b,.timeline b,.credit a:not([data-zh]),thead th:not([data-zh])')]
  .map(el => [el,pair(el.textContent.trim(),el.dataset.zh ?? el.textContent.trim())]);
// Add the lesson's own pronunciation hints to the shared 拼 toggle.
function vocabulary(){
  const terms = {'普查':'pǔ chá','重叠':'chóng dié','分母':'fēn mǔ','队列':'duì liè','斜纹':'xié wén'};
  for(const [word,py] of Object.entries(terms)){
    const el = fixed.find(([el,value])=>el.matches('p') && value.zh.includes(word))?.[0];
    if(!el) continue;
    const node=[...el.childNodes].find(n=>n.nodeType===3 && n.data.includes(word));
    if(!node) continue;
    const target=node.splitText(node.data.indexOf(word));
    target.splitText(word.length);
    const ruby=document.createElement('ruby'),rt=document.createElement('rt');
    ruby.className='term';rt.textContent=py;
    target.replaceWith(ruby);ruby.append(target,rt);
  }
}
function readable(el,text){
  if (text) {
    const data=JSON.stringify([text]);
    if(el.dataset.readPara!==data) el.dataset.readPara=data;
  }
  else delete el.dataset.readPara;
}
function put(el,value,live=false){
  if (typeof el==='string') el = $(el);
  const text = L(value);
  if(el.textContent!==text) el.textContent = text;
  el.toggleAttribute('data-read-live',live);
  readable(el,text);
}
const live = (el,value) => put(el,value,true);
function makeTabs(id,items,choose){
  items.forEach((label,i)=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    if (id==='bands') btn.style.setProperty('--key',keys[i]);
    btn.onclick = () => choose(i);
    $(id).append(btn);
    fixed.push([btn,label]);
  });
}
function select(id,index){
  [...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
// Keep native range keyboard semantics. Use the painted handle for pointer
// geometry so grabbing either edge of the large striped tile never jumps.
let cancelDrag=()=>{};
function range(id,draw,handle=0){
  const el = $(id);
  let drag;
  function end(cancel){
    if(!drag) return;
    const {id,before}=drag;
    drag=null;
    if(el.hasPointerCapture?.(id)) el.releasePointerCapture(id);
    if(cancel){el.value=before;draw();}
  }
  function move(e){
    if(!drag || drag.id!==e.pointerId) return;
    const next = Math.round((e.clientX-drag.origin)/drag.travel*el.max);
    const old=el.value;
    el.value=next;
    if(el.value!==old) draw();
  }
  el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    e.preventDefault();
    cancelDrag();
    const box=el.getBoundingClientRect();
    const width=handle || $('piece').getBoundingClientRect().width;
    const travel=box.width-width;
    if(travel<=0) return;
    const origin=box.left+width/2;
    const distance=e.clientX-origin-travel*el.value/el.max;
    drag={id:e.pointerId,before:el.value,travel,origin:origin+(Math.abs(distance)<=width/2?distance:0)};
    cancelDrag=()=>end(true);
    el.focus({preventScroll:true});
    if(el.setPointerCapture && el.hasPointerCapture && e.pointerId!=null){
      try{el.setPointerCapture(e.pointerId);}catch{end(true);return;}
    }
    move(e);
  });
  el.addEventListener('pointermove',move);
  el.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){move(e);end(false);}});
  for(const type of ['pointercancel','lostpointercapture'])
    el.addEventListener(type,e=>{if(drag?.id===e.pointerId) end(true);});
  el.addEventListener('keydown',e=>{if(drag && e.key==='Escape') end(true);});
  el.addEventListener('input',draw);
  return el;
}
window.addEventListener('blur',()=>cancelDrag());
document.addEventListener('click',e=>{if(e.target.closest('button')) cancelDrag();},true);
function chooseBand(i,animate){
  state.band=i;
  light(animate);
  setStrip();
}
makeTabs('bands',bands,i=>chooseBand(i,true));
makeTabs('mathBands',bands,i=>chooseBand(i,false));
makeTabs('captionBands',bands,i=>chooseBand(i,false));
makeTabs('dates',census.map(d=>String(d.year)),i=>{
  state.date=i; overlap();
});
for(const side of ['A','B']){
  const host = $('grid'+side);
  const panes=document.createDocumentFragment();
  for(let i=0;i<100;i++) panes.append(document.createElement('i'));
  host.append(panes);
}
// Each square spans 100 hundredths. Only two squares can straddle a boundary.
function tower(side,record,animate,swap){
  const b = state.band, order = [b,...[0,1,2].filter(k=>k!==b)];
  const n = record.shares[b], end = n+record.shares[order[1]];
  const common=Math.min(...census.map(d=>d.shares[b]));
  const grid = $('grid'+side);
  live('year'+side,String(record.year));
  live('num'+side,pct(n));
  live('parts'+side,Math.floor(n/100)+' + '+number(n%100));
  [...grid.children].forEach((el,i)=>{
    const x = i*100;
    const split = x<n ? n-x : end-x;
    const c = x<n ? keys[b] : muted[x<end?order[1]:order[2]];
    const next = muted[x<n?order[1]:order[2]];
    const paint = split>0 && split<100 ? `linear-gradient(90deg,${c} ${split}%,${next} ${split}%)` : c;
    const changed = el.style.getPropertyValue('--pane')!==paint;
    el.style.setProperty('--pane',paint);
    el.className = x<n ? 'lit' : '';
    const extra=x<n && x+100>common;
    const pane=grid.nextElementSibling.firstElementChild;
    for(const cell of (x<n && n<=x+100 ? [el,pane] : [el])){
      if(cell===pane) cell.style.setProperty('--pane',paint);
      cell.classList.toggle('extra',extra);
      if(extra){
        cell.style.setProperty('--begin',Math.max(0,common-x)+'%');
        cell.style.setProperty('--end',Math.max(0,x+100-n)+'%');
      }
    }
    if(!el.animate) return;
    for (const a of el.getAnimations()) a.cancel();
    if(animate && !reduce.matches && (!swap || changed)){
      const delay = extra ? 850+(i-Math.floor(common/100))*55 :
        (side==='A'?0:100) + (x<n?i*9:Math.floor(i/10)*25+(i%10)*12);
      el.animate([
        {transform:'scaleY(.12)',opacity:.25},
        {transform:'scaleY(1.06)',opacity:1,offset:.7},
        {transform:'scaleY(1)',opacity:1}
      ],{duration:changed?440:360,delay,easing:'ease-out',fill:'backwards'});
    }
  });
}
function light(animate,swap=false){
  const {first,band} = state, a=census[first], b=census[1-first];
  $('city').style.setProperty('--light',keys[band]);
  select('bands',band);
  select('captionBands',band);
  tower('A',a,animate,swap); tower('B',b,animate,swap);
  const delta=b.shares[band]-a.shares[band];
  live('diff',(delta>0?'+':'−')+pt(Math.abs(delta)));
  const group=L(bands[band]);
  live('why',tr(`People aged ${group} fill ${number(Math.abs(delta))} ${delta>0?'more':'fewer'} windows in ${b.year} than in ${a.year}.`,
    `${b.year} 年，${group}组比 ${a.year} 年${delta>0?'多':'少'}占了 ${number(Math.abs(delta))} 格。`));
  const example=`${count(b.counts[band])} ÷ ${count(b.total)} ≈ ${pct(b.shares[band])}`;
  live('division',tr(`Ages ${group} in ${b.year} · Group count ÷ total\n${example}`,
    `${b.year} 年${group}组 · 该组人数 ÷ 总人数\n${example}`));
  live('reference',tr('Ages ','')+group+'  ·  '+census.map(d=>d.year+'  '+pct(d.shares[band])).join('  →  '));
  rows.forEach((row,i)=>row.classList.toggle('selected',i===band));
}
$('reverse').onclick=()=>{state.first=1-state.first;light(true,true);};
$('replay').onclick=()=>light(true);
$('reset').onclick=()=>{state.first=0;chooseBand(2,true);};
reduce.addEventListener('change',()=>light(false));

const rows = [...bands,words.sub].map((label,i)=>{
  const row = $('tableBody').insertRow();
  const th = document.createElement('th'); th.scope='row'; row.append(th);
  fixed.push([th,label]);
  for (const d of census) live(row.insertCell(),pct(d.shares[i]));
  return row;
});
const slide = range('slide',overlap);
const span = Math.max(...census.map(d=>d.shares[2]+d.shares[3]));
const scale = v=>100*v/span+'%';
function overlap(){
  const {shares:s,year}=census[state.date], total=s[2], sub=s[3];
  const portion = +slide.value/100;
  const double = Math.round(portion*sub);
  select('dates',state.date);
  for (const row of rows) [0,1].forEach(i=>row.cells[i+1].classList.toggle('active',i===state.date));
  const style = $('nest').style;
  style.setProperty('--box',scale(total));
  style.setProperty('--piece',scale(sub));
  style.setProperty('--offset',scale(total-sub+double));
  style.setProperty('--extra',scale(double));
  $('ghost').hidden=!double;
  live('total60',tr(`60+   ${pct(total)}  ·  65+   ${pct(sub)}`,`60 岁及以上 ${pct(total)} · 65 岁及以上 ${pct(sub)}`));
  live('sum',pct(10000+double));
  const message=tr(`The extra count covers ${pct(double)} of the population`,`重复计算了总人口的 ${pct(double)}`);
  slide.setAttribute('aria-valuetext',message);
  if (double) live('duplicate',message+tr('. The original 60+ bar still includes them.','。原来的长条中已包含这些人。'));
  else put('duplicate',words.nested);
  live('leftover',tr(`In ${year}, the calculated share for ages 60–64 is ${pct(total)} − ${pct(sub)} = ${pct(total-sub)}.`,
    `据此算出 ${year} 年 60 至 64 岁人口占比为 ${pct(total)} − ${pct(sub)} = ${pct(total-sub)}。`));
}
$('pull').onclick=()=>{slide.value=100;overlap();};
$('put').onclick=()=>{slide.value=0;overlap();};

const subtract=range('subtract',moveStrip,44);
function setStrip(){
  const a=census[0].shares[state.band], b=census[1].shares[state.band];
  subtract.max=Math.abs(b-a);
  subtract.value=b>a?subtract.max:0;
  drawStrip();
}
function drawStrip(){
  const i=state.band, a=census[0].shares[i], b=census[1].shares[i], gain=b>a;
  const min=Math.min(a,b), max=Math.max(a,b);
  select('mathBands',i);
  put('chartHeading',headings[i]);
  const change=pt(max-min);
  const sign=gain?'+':'−';
  const from=census[0].counts[i],to=census[1].counts[i];
  const relative=(n,base)=>sign+(100*Math.abs(n)/base).toFixed(1)+'%';
  $('chart').style.setProperty('--common',100*min/max+'%');
  $('chart').classList.toggle('fall',!gain);
  live('barA',pct(a));live('barB',pct(b));
  live('points',pct(b)+' − '+pct(a)+' = '+sign+number(max-min)+tr(' pp',' 个百分点'));
  live('relative',sign+number(max-min)+' ÷ '+number(a)+' ≈ '+relative(b-a,a));
  live('headcounts',tr(`The count for ages ${L(bands[i])} went from ${count(from)} to ${count(to)}.`,
    `${L(bands[i])}组从 ${count(from)} 人变为 ${count(to)} 人。`)+
    '\n'+sign+count(Math.abs(to-from))+' ÷ '+count(from)+' ≈ '+relative(to-from,from));
  live('measure',tr(`The share for ages ${L(bands[i])} ${gain?'rose':'fell'} by ${change}.`,
    `${L(bands[i])}人口占比${gain?'上升':'下降'}了 ${change}。`));
  live('low',(gain?'2010':'2020')+' · '+pct(min));
  live('high',(gain?'2020':'2010')+' · '+pct(max));
  moveStrip();
}
function moveStrip(){
  const a=census[0].shares[state.band], b=census[1].shares[state.band], gain=b>a;
  const min=Math.min(a,b), max=Math.max(a,b);
  const current=min + Number(subtract.value), diff=Math.abs(b-current);
  put('direction',current===a?(gain?words.returnRight:words.returnLeft):(gain?words.left:words.right));
  $('ruler').style.setProperty('--from',gain?100*(current-min)/(max-min)+'%':'0%');
  $('ruler').style.setProperty('--to',gain?'0%':100*(max-current)/(max-min)+'%');
  live('equation',pct(b)+(gain?' − ':' + ')+number(diff)+tr(' pp',' 个百分点')+' = '+pct(current));
  subtract.setAttribute('aria-valuetext',tr(`${pct(current)}, ${pt(diff)} undone`,`当前占比 ${pct(current)}，已倒推 ${pt(diff)}`));
  put('progress',current===a?words.earlier:current===b?words.later:words.progress);
}
$('finish').onclick=()=>{subtract.value=census[1].shares[state.band]>census[0].shares[state.band]?0:subtract.max;drawStrip();};
$('start').onclick=setStrip;
const age=range('age',birthdays,24);
function birthdays(){
  const start=Number(age.value);
  const group=n=>n<15?0:n<60?1:2;
  ['A','B'].forEach((side,i)=>{
    const years=start+10*i, index=group(years);
    live('age'+side,tr('Age '+years,years+' 岁'));
    $('age'+side).parentElement.style.setProperty('--band',keys[index]);
    put('group'+side,bands[index]);
  });
  age.setAttribute('aria-valuetext',tr(start+' years',start+' 岁'));
  put('story',start>=65?words.already:start>=60?words.sixty:start>=55?words.both:
    group(start)!==group(start+10)?words.switch:words.same);
}
$('child').onclick=()=>{age.value=12;birthdays();};
$('adult').onclick=()=>{age.value=52;birthdays();};

const question = (q,options,answer,explain)=>({q,options,answer,explain});
const quiz = [
  question(pair('Which total should you divide by to find an age group’s share in 2020?','计算 2020 年各年龄组的占比，该用哪个总数作分母？'),
    [pair('The 2010 population','2010 年的总人口'),pair('The 2020 population in the same census table','2020 年同一张普查表中的总人口'),pair('The two totals added together','两次普查的总人数之和')],1,
    pair('Each share uses the same year and population scope as its group count.','分子和分母的年份、统计范围都要一致。')),
  question(pair('Which three rows count everyone once?','哪三组能把每个人都算一次，既不重复也不遗漏？'),
    [pair('0–14, 15–59, 60+','0 至 14 岁、15 至 59 岁、60 岁及以上'),pair('0–14, 15–59, 65+','0 至 14 岁、15 至 59 岁、65 岁及以上'),pair('0–14, 15–64, 60+','0 至 14 岁、15 至 64 岁、60 岁及以上')],0,
    pair('Starting new groups at 15 and 60 leaves no gaps or overlaps. A 62-year-old fits only in 60+.','以 15 岁和 60 岁为分界，不重不漏。比如，62 岁的人只归入 60 岁及以上组。')),
  question(pair('Why does adding all four 2020 rows give 113.50%?','为什么把 2020 年四行占比相加会得到 113.50%？'),
    [pair('The percentages were rounded.','占比做了四舍五入。'),pair('The population grew by 13.50%.','总人口增长了 13.50%。'),pair('The 65+ row was counted twice.','65 岁及以上的人被算了两次。')],2,
    pair('“Of which” marks a subgroup. The 13.50% already sits inside the 18.70%.','“其中”提示包含关系。18.70% 中已经包含了这 13.50%。')),
  question(pair('The 60+ share reached 18.70% after gaining 5.44 points. Where did it start?','60 岁及以上人口占比上升了 5.44 个百分点，达到 18.70%。原来是多少？'),
    ['24.14%','13.26%','13.50%'],1,
    pair('Subtract the gain from the later share. The earlier report confirms 13.26%.','从后来的占比中减去增加的部分。上一次普查公报也给出了 13.26%。')),
  question(pair('What does the calculation 5.44 ÷ 13.26 ≈ 41.0% measure?','5.44 除以 13.26 约等于 41.0%，算出的是什么？'),
    [pair('The relative increase in the 60+ share','60 岁及以上人口占比的相对增幅'),pair('The percentage point gain','增加的百分点数'),pair('The growth rate of the 60+ headcount','60 岁及以上人口数量的增长率')],0,
    pair('The divisor is the earlier share. To measure headcount growth, start with the earlier headcount.','这里除以原来的占比。计算人数的增长率时，要用原来的人数作分母。')),
  question(pair('What share was aged 60–64 in 2020, using the rounded table?','按表中的占比推算，2020 年 60 至 64 岁人口占多少？'),
    ['13.50%','32.20%','5.20%'],2,
    pair('Remove 13.50% for ages 65+ from 18.70% for ages 60+. That leaves 5.20%.','从 60 岁及以上的 18.70% 中减去 65 岁及以上的 13.50%，剩下 5.20%。')),
  question(pair('The 15–59 share fell from 70.14% to 63.35%. Which caption fits?','15 至 59 岁人口占比从 70.14% 降至 63.35%。哪条图注合适？'),
    [pair('Exactly 6.79 million people turned 60.','恰好有 679 万人满了 60 岁。'),pair('The share fell by 6.79 percentage points.','占比下降了 6.79 个百分点。'),pair('The headcount fell by 6.79%.','人数下降了 6.79%。')],1,
    pair('Subtract 63.35 from 70.14 to get a drop of 6.79 points. The group’s headcount fell by about 4.8%.','70.14 减去 63.35，得到相差的 6.79 个百分点。按公报中的人数计算，该组人数约减少了 4.8%。')),
  question(pair('A resident was 12 on census day in 2010. What follows ten years later?','一位居民在 2010 年普查时是 12 岁。十年后再统计这个人，能确定什么？'),
    [pair('At 22, this resident fits the 15–59 group.','这个人已满 22 岁，属于 15 至 59 岁组。'),pair('Everyone in the original 0–14 group is now 22.','当年 0 至 14 岁的人现在都满了 22 岁。'),pair('Both 0–14 rows contain the same children.','两次普查中的 0 至 14 岁组是同一批孩子。')],0,
    pair('A person ages ten years. A row keeps its age limits, so its members change.','人长了十岁。表中各组的年龄界限没有变，组里的成员会变。'))
];
const host=$('quiz');
Lab.quiz(host,quiz,{count:quiz.length});
const find = s=>host.querySelector(s);
find('.feedback').setAttribute('role','status');
find('.explain').tabIndex=find('.qtext').tabIndex=-1;
host.addEventListener('click',e=>{
  if(e.target.closest('.opt')) find('.explain').focus();
  if(e.target.closest('.qnext')) find('.qtext').focus();
});
function quizRead(){
  const counter=find('.qtext > :first-child');
  for(const el of [counter,find('.feedback'),find('.qnext'),...host.querySelectorAll('.opt')]){
    if(!el) continue;
    if(el.tagName!=='SMALL') el.removeAttribute('data-noread');
    readable(el,Lab.mixText(el));
  }
  const prompt=find('.qtext');
  const copy=prompt.cloneNode(true);
  copy.querySelectorAll('small,rt,rp').forEach(n=>n.remove());
  readable(prompt,copy.textContent);
}
new MutationObserver(quizRead).observe(host,{childList:true,subtree:true});
quizRead();
const clips = values=>values.map(v=>[L(v),Lab.lang]);
Lab.readAll(()=>clips([...fixed.map(item=>item[1]),...Object.values(words),...headings,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]));
if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(()=>{
  const list = quiz.flatMap((q,i)=>[q.q,...q.options,q.explain,L(Lab.UI.wrong)+L(q.options[q.answer]),
    L(Lab.UI.q).replace('{n}',i+1).replace('{t}',quiz.length)]);
  for(let i=0;i<=quiz.length;i++) list.push(L(Lab.UI.done).replace('{t}',quiz.length).replace('{s}',i));
  return clips(list);
});
let opening=true;
Lab.onLang(()=>{
  cancelDrag();
  // The shared reader otherwise guesses English for number-only options.
  document.querySelector('main').lang=Lab.lang==='zh'?'zh-CN':'en';
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  if(Lab.subject) document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  // Until publication the catalog keeps this entry out of the navigation list.
  if(!Lab.topic && Lab.subject){
    const topic=Lab.subject.all?.find(item=>item.id===document.body.dataset.topic);
    const crumb=document.querySelector('.lab-nav .crumb');
    if(topic && crumb){
      const title=crumb.querySelector('.t') || document.createElement('span');
      title.className='t'; title.textContent='/ '+L(topic);
      if(!title.isConnected) crumb.append(title);
      document.title=L(topic)+' · '+L(Lab.UI.home);
    }
  }
  for(const [el,value] of fixed) put(el,value);
  if(Lab.lang==='zh') vocabulary();
  $('photo').alt=L(words.alt);
  light(opening); opening=false;
  overlap(); drawStrip(); birthdays();
});
})();
