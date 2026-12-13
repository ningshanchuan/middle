(() => {
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const pair = (en,zh) => ({en,zh});
const L = Lab.L;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ids = ['A','B','C','D'];
const traits = [pair('Paired eyes','双眼'), pair('Side spines','侧刺'), pair('Forked tail','叉尾')];
const tints = ['var(--mint)','var(--blue)','var(--gold)'];
const data = [[1,0,0],[1,1,0],[1,1,1],[1,1,1]];
const words = [pair('Absent','无'),pair('Present','有'),pair('Unknown','未知'),pair('Blank','未记录')];
const glyph = ['−','+','?','·'];
const pressed = (el,v) => el.setAttribute('aria-pressed',String(v));
const label = (el,v) => el.setAttribute('aria-label',v);
const text = (selector,v) => $(selector).textContent=L(v);
const range = n => Array.from({length:n},(_,i)=>i);
const diagramOrder = [0,1,2,3];

// All views use the same relief. Model coordinates are 160 by 210, with the tail below y=151.
function relief(i){
  const [,spiky,fork] = data[i];
  const w = [0.89,1.04,.93,1.08][i];
  const mirror = art => art+'<g transform="translate(160 0) scale(-1 1)">'+art+'</g>';
  const ribs = range(8).map(k=>{
    const y=68+11*k, side=34+k*k*.39;
    return `<path d="M80 ${y} Q${side+12} ${y-5} ${side} ${y+7} Q${side-3} ${y+11} ${side+1} ${y+16} Q${side+12} ${y+7} 80 ${y+12}Z" fill="url(#rib)" stroke="#593617" stroke-width="1.2"/>
    <path d="M${side+2} ${y+7} Q${side+12} ${y-2} 73 ${y+2}" fill="none" stroke="#ffe7a8" stroke-width="1.35"/>`;
  }).join('');
  const spine = spiky ? `<path d="M41 80 Q27 91 10 108 Q32 104 43 99Z M43 104 Q28 120 16 137 Q38 128 48 122Z" fill="url(#amber)" stroke="#5a3d23" stroke-width="1.5"/>
  <path d="M37 86L14 105M41 109L20 133" stroke="#ffedbb" stroke-width="2"/>` : '';
  const cap = ['M30 74Q30 21 80 21Q130 21 130 74Q80 61 30 74',
    'M30 74Q32 30 80 19Q128 30 130 74Q80 61 30 74',
    'M30 74Q23 20 80 25Q137 20 130 74Q80 61 30 74',
    'M30 74Q36 21 80 17Q124 21 130 74Q80 61 30 74'][i];
  const tail = fork ? 'M53 149Q80 137 107 149L110 194L80 172L50 194Z' : 'M53 149Q80 137 107 149Q111 187 80 187Q49 187 53 149';
  const axial = range(8).map(k=>`<path d="M-${17-k*.8} 0Q0 -6 ${17-k*.8} 0L${16-k*.8} 10Q0 14 -${16-k*.8} 10Z" transform="translate(80 ${69+k*11})" stroke="#634025" fill="url(#amber)"/>`).join('');
  return `<g id="animal${i}">
  <g transform="translate(80 0) scale(${w} 1) translate(-80 0)">
    <path d="${tail}" fill="url(#amber)" stroke="#422d1c" stroke-width="2"/>
    ${mirror(`<path d="M60 153Q68 157 ${fork?'55 185':'65 177'}" stroke="#ffdc8a" stroke-width="2.4" fill="none"/>${spine}${ribs}`)}
    ${axial}
    <path d="${cap}" fill="url(#head)" stroke="#56381c" stroke-width="2"/>
    <path d="M66 67C56 32 76 29 80 29C84 29 104 32 94 67Q80 62 66 67" fill="url(#amber)" stroke="#936533" stroke-width="1.6"/>
    ${mirror(`<path d="M35 66Q39 35 66 28M35 70L56 65" fill="none" stroke="#ffe7a3" stroke-width="2"/>
      <ellipse cx="49" cy="51" rx="10" ry="12" fill="#805321" stroke="#fbe4a2" stroke-width="2"/>
      <ellipse cx="49" cy="51" rx="7" ry="9" fill="#10292c"/><circle cx="47" cy="48" r="2.6" fill="#c8ffeb"/>`)}
    <path d="M80 25V21" stroke="#ffe8a8" stroke-width="2"/>
  </g></g>`;
}

function buildArt(){
  const defs = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <linearGradient id="amber"><stop stop-color="#82542e"/><stop offset=".16" stop-color="#e9ab61"/><stop offset=".37" stop-color="#ffe6a3"/><stop offset=".64" stop-color="#dca04d"/><stop offset="1" stop-color="#7c4926"/></linearGradient>
    <radialGradient id="head" cx=".41" cy=".22" r=".85"><stop stop-color="#fff0b9"/><stop offset=".5" stop-color="#edb161"/><stop offset=".85" stop-color="#ae7231"/><stop offset="1" stop-color="#704529"/></radialGradient>
    <linearGradient id="rib" x2=".1" y2="1"><stop stop-color="#d0954a"/><stop offset=".34" stop-color="#f6c375"/><stop offset=".67" stop-color="#ae7338"/><stop offset="1" stop-color="#533625"/></linearGradient>
    <linearGradient id="slate" x2=".65" y2="1"><stop stop-color="#758a81"/><stop offset=".33" stop-color="#435959"/><stop offset=".79" stop-color="#283940"/><stop offset="1" stop-color="#526465"/></linearGradient>
    <pattern id="grit" width="43" height="57" patternUnits="userSpaceOnUse">
      <path d="M0 15L23 6L32 7L43 3M4 55L22 48L32 48" stroke="#a8b5a9" opacity=".27" fill="none"/>
      <path d="M2 28l14 -5l-3 4zM34 33l6 -3l-2 4z" fill="#16282c" opacity=".46"/>
      <circle cx="31" cy="18" r="1.5" fill="#d1cfaf" opacity=".45"/><circle cx="9" cy="44" r="1" fill="#e9d996" opacity=".6"/>
    </pattern>
    <path id="chip" d="M-8 162L31 152L61 160L82 156L115 161L139 150L168 148V234H-8Z"/>
    ${ids.map((_,i)=>relief(i)).join('')}
  </defs></svg>`;
  document.body.insertAdjacentHTML('beforeend',defs);
}
const slab = ['M12 21L33 7L119 4L148 21L154 162L135 201L54 205L8 186L3 79Z',
  'M7 43L24 11L101 2L147 18L156 133L144 191L126 201L25 205L5 169Z',
  'M4 28L53 3L134 10L151 35L155 172L138 201L35 206L6 188Z',
  'M9 16L112 3L147 20L155 99L148 187L121 204L19 200L5 158Z'];
function fossil(i,region=-1,rock=false){
  const box=['21 18 118 62','-5 75 170 68','13 141 134 65'][region] || '0 0 160 210';
  return `<svg viewBox="${box}" aria-hidden="true">
    <path d="${slab[i]}" fill="#0c2027" transform="translate(0 4)"/>
    <path d="${slab[i]}" fill="url(#slate)" stroke="#94a797" stroke-width="1.3"/>
    <path d="${slab[i]}" fill="url(#grit)"/>
    <use href="#animal${i}" transform="translate(0 3)" opacity=".42"/>
    <use href="#animal${i}"/>
    ${region===2&&i===1?'<g class="rock"'+(rock?'':' data-lifted')+'><use href="#chip" fill="url(#slate)" stroke="#b0ba9f" stroke-width="1.3"/><use href="#chip" fill="url(#grit)"/></g>':''}
  </svg>`;
}

// Each supported set becomes a node. Equal sets share a node, and unsupported splits collapse.
function drawTree(host,order,enabled,focus,includeB=false,rotate=false){
  const x = id=>100+200*order.indexOf(id);
  const group = (members,y,keys,kids=members.map(id=>({x:x(id),y:0,members:[id]}))) =>
    ({members,y,keys,kids,x:kids.reduce((sum,k)=>sum+k.x,0)/kids.length});
  const leaf = id=>({members:[id],x:x(id),y:0});
  let kids=ids.map((_,i)=>leaf(i));
  if(enabled[2]&&!includeB) kids.splice(2,2,group([2,3],31,[2]));
  if(enabled[1]) kids.splice(1,3,group([1,2,3],includeB?48:77,includeB?[1,2]:[1],kids.slice(1)));
  const root=group([0,1,2,3],125,enabled[0]?[0]:[],kids);
  let paths='',dots='',pins='';
  function edge(node,px,py){
    const color = node.keys?.length?tints[node.keys[0]]:'#b9d6db';
    const active = focus==null || node.members.includes(focus);
    const d = `M${px} ${py} H${node.x} V${node.y}`;
    paths+=`<path d="${d}" stroke="${color}" stroke-opacity="${active?1:.46}" stroke-width="${active?3.6:2.2}" vector-effect="non-scaling-stroke"/>`;
    if(!node.kids)return;
    dots+=`<i class="branchKey" style="left:${node.x/8}%;top:${node.y/1.7}%;width:11px;height:11px;background:${color}"></i>`;
    node.keys.forEach((key,j)=>{
      const pos=node.y+(py-node.y)*((j+.5)/node.keys.length);
      pins+=`<span class="branchKey" style="--tint:${tints[key]};left:${node.x/8}%;top:${pos/1.7}%">${key+1}</span>`;
    });
    node.kids.forEach(k=>edge(k,node.x,node.y));
  }
  edge(root,root.x,170);
  // Node order stays fixed on rotation. Keep the strands attached to the sliding cards.
  const moving=rotate&&!motion.matches&&host.animate;
  const old=moving?[...host.querySelectorAll('path,.branchKey')].map(el=>{
    const style=getComputedStyle(el);
    return el.matches('path')?style.d:style.left;
  }):[];
  host.innerHTML=`<svg viewBox="0 0 800 170" preserveAspectRatio="none" fill="none" stroke-linejoin="round" stroke-linecap="round">${paths}</svg>${dots}${pins}`;
  if(moving)host.querySelectorAll('path,.branchKey').forEach((el,i)=>{
    const before=old[i];
    if(!before)return;
    if(el.matches('path')){
      if(!CSS.supports('d','path("M0 0")'))return;
      el.animate([{d:before},{d:'path("'+el.getAttribute('d')+'")'}],{duration:600,easing:'ease'});
    }else el.animate([{left:before},{left:el.style.left}],{duration:600,easing:'ease'});
  });
}

const reasons = [
 pair('No traits are on. The diagram leaves all four together without a closer grouping.','还没有启用性状。四种动物暂时无法细分。'),
 pair('All four have two eyes. Eyes alone cannot pick out a closer pair.','四种动物都有双眼。只看双眼，分不出哪两种更近。'),
 pair('Spines unite B, C and D. This single trait leaves their branching order open.','侧刺把 B、C、D 归在一起。只看侧刺，分不出这三种的亲疏。'),
 pair('All four have eyes. Spines narrow the group to B, C and D.','四种都有双眼。其中 B、C、D 还有侧刺。'),
 pair('Only C and D have a fork. With just this trait, B has no special link to them.','只有 C、D 有叉尾。只看叉尾，看不出 B 与它们有什么特别的联系。'),
 pair('C and D share a fork. Without spines, the diagram cannot place B closer to them than A.','C 和 D 共享叉尾。忽略侧刺，就无法判断 B 是否比 A 更接近它们。'),
 pair('The two forked animals fit inside the three with spines.','有叉尾的两种动物，都在有侧刺的三种动物之中。')
];
const rotated = pair('The tips moved. The same branches still meet.','枝端换了位置，枝条的汇合关系没变。');
const inspect = pair('Trace specimen','追踪标本');
const portraits=[
  pair('A has smooth sides and a rounded tail. Its eyes link it to the other three.','A 的两侧平滑，尾端圆润。它和另外三种都有双眼。'),
  pair('B shares spines with C and D. Its round tip keeps it outside the forked group.','B 和 C、D 一样有侧刺。但 B 的尾端是圆的，所以它不在叉尾组里。'),
  pair('Only D shares all three traits with C. Their forked tails mark the smallest group.','只有 D 和 C 的三种性状完全相同。它们都有叉尾，自成一小组。'),
  pair('D and C have forked tails. Both also belong to the larger group with spines.','D 和 C 的尾端都分叉。它们也都属于有侧刺的大组。')
];
const playWords = [
  pair('Replay opening','重播开场'),
  pair('Pause opening','暂停开场'),
  pair('Resume opening','继续播放')
];
const stage = $('#stage');
let enabled,focus,tree,flip,rotatedLast=false;
let opening=false,paused=false,inView=false;
function renderGallery(geometry=true,rotation=false){
  const order = flip ? [0,2,3,1] : diagramOrder;
  stage.classList.toggle('unfold',tree);
  pressed($('#sets'),!tree);
  pressed($('#tree'),tree);
  $$('.fossil').forEach((b,i)=>{
    b.style.left=(1+25*order.indexOf(i))+'%';
    label(b,L(inspect)+' '+ids[i]);
    pressed(b,i===focus);
  });
  $$('.bag').forEach((bag,k)=>{
    const b=$$('.trait')[k];
    pressed(b,enabled[k]);
    b.querySelector('span').textContent=L(traits[k]);
    bag.hidden=!enabled[k];
    bag.classList.toggle('dim',!data[focus][k]);
    const places=order.flatMap((id,pos)=>data[id][k]?[pos]:[]);
    bag.style.left=`calc(${places[0]*25}% + ${k*2}px)`;
    bag.style.right=`calc(${(3-places.at(-1))*25}% + ${k*3}px)`;
    bag.querySelector('span').textContent=`${L(traits[k])} · ${places.length}`;
  });
  if(geometry)drawTree($('#branches'),order,enabled,focus,false,rotation);
  const active = traits.filter((t,k)=>enabled[k]&&data[focus][k]);
  const count=enabled.filter(Boolean).length;
  const list=active.map(L).join(' · ');
  text('#members',pair(`${ids[focus]} · ${active.length} of ${count} selected traits${list?'  /  '+list:''}`,`${ids[focus]} · 具备所选性状中的 ${active.length} 项（共 ${count} 项）${list?'  /  '+list:''}`));
  const mask=enabled.reduce((n,v,k)=>n+(v?1<<k:0),0);
  text('#reason',rotatedLast?rotated:mask===7?portraits[focus]:reasons[mask]);
  text('#play',playWords[opening?(paused?2:1):0]);
}
function syncPlayback(){
  stage.classList.toggle('paused',paused||!inView||document.hidden);
  text('#play',playWords[opening?(paused?2:1):0]);
}
function halt(){
  opening=false;
  paused=false;
  stage.classList.remove('intro');
  syncPlayback();
}
function begin(play){
  halt();
  enabled=[true,true,true];focus=2;tree=play&&motion.matches;flip=false;rotatedLast=false;
  if(play&&!motion.matches){
    opening=true;
    stage.classList.add('snap');
    renderGallery();
    void stage.offsetHeight;
    stage.classList.remove('snap');
    stage.classList.add('intro');
    syncPlayback();
  }else{
    renderGallery();
  }
}
function unfold(){
  if(!opening)return;
  halt();
  tree=true;
  renderGallery();
}
function initGallery(){
  $('#traits').innerHTML=traits.map((t,k)=>`<button class="trait" style="--tint:${tints[k]}"><b aria-hidden="true">${k+1}</b><span></span></button>`).join('');
  $('#bags').innerHTML=traits.map((t,k)=>`<div class="bag" style="--tint:${tints[k]};--lag:${k*.2}s;top:${k*31}px;bottom:${k*7}px"><b>${k+1}</b><span></span></div>`).join('');
  $('#specimens').innerHTML=ids.map((id,i)=>`<button class="fossil" style="--lag:${i*.12}s">${fossil(i)}<span>${id}</span></button>`).join('');
  $('#gallery').addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;
    if(b.id==='play'){
      if(!opening)return begin(true);
      paused=!paused;
      return syncPlayback();
    }
    halt();
    if(b.id==='reset')return begin(false);
    if(b.id==='sets'||b.id==='tree'){
      tree=b.id==='tree';
      if(!tree)flip=false;
    }
    if(b.id==='turn'){tree=true;flip=!flip;}
    if(b.matches('.trait')){const i=$$('.trait').indexOf(b);enabled[i]=!enabled[i];}
    if(b.matches('.fossil'))focus=$$('.fossil').indexOf(b);
    rotatedLast=b.id==='turn';
    renderGallery(true,rotatedLast);
  });
  stage.addEventListener('animationend',ev=>{
    if(ev.target===stage&&ev.animationName==='gallery-sweep')unfold();
  });
  const observer = new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    syncPlayback();
  },{threshold:.25});
  observer.observe(stage);
  document.addEventListener('visibilitychange',syncPlayback);
  motion.addEventListener('change',()=>{if(motion.matches)unfold()});
  begin(!motion.matches&&!Lab.collectAll);
}

const observations=[
  [null,pair('Two dark eyes sit on the head, one on each side.','头部左右两侧各有一只深色的眼睛。')],
  [pair('The edges are intact and smooth. No spines project from them.','两侧边缘完整而平滑，没有伸出的侧刺。'),
   pair('Two sharp spines project from each side of the body.','身体两侧各伸出两根尖刺。')],
  [pair('The whole tip forms one smooth curve. There is no fork.','整个尾端呈一条光滑的弧线，没有分叉。'),
   pair('A deep notch divides the tip into two points.','尾端有一道深凹口，分成两个尖头。'),
   pair('Rock covers the tip. Either shape could lie beneath it.','碎石遮住了尾端。下面可能是圆尾，也可能是叉尾。')]
];
const coverWords = [pair('Cover B’s tail','遮住 B 的尾端'), pair('Lift the chip','移开尾端的碎石')];
const stampWords=[pair('Stamp − Absent','盖章 − 无'),pair('Stamp + Present','盖章 + 有'),pair('Stamp ? Unknown','盖章 ？未知')];
const keepTail=pair('Keep the tail record','保留尾端记录');
const recordNotes=[
  pair('The table still records B’s rounded tip from the earlier view.','表格保留了先前看清的圆形尾端。'),
  pair('B’s tip is visible now. Stamp its cell again to update the table.','现在能看清 B 的尾端了。再盖一次章，更新记录。')
];
const reports=[
  pair('Select a cell for a close-up. Use the stamp to record your observation in the table.','点一个格子看特写，再把观察结果盖章记在表里。'),
  pair('The groups list the recorded members so far. A blank means the observation is still missing.','这里列出已记录的成员。空格表示还没记。'),
  pair('B, C and D share spines. C and D have forks. B’s membership in the forked group is still open.','B、C、D 都有侧刺。C、D 都有叉尾。B 是否属于叉尾组还不确定。'),
  pair('C and D share spines and forked tails. B has spines and a round tip. The tree places C and D together.','C 和 D 都有侧刺和叉尾。B 有侧刺，尾端是圆的。树上把 C、D 归成一小组。')
];
const ways=[
 pair('1 placement fits','1 种分组符合观察'),
 pair('2 placements fit','2 种分组都可能')
];
const why=[
 pair('The tip is smooth and complete. B stays outside the forked group.','尾端完整，呈光滑的弧形。B 在叉尾组外。'),
 pair('The chip hides B’s tail tip. Both shapes fit the visible evidence.','碎石遮住了 B 的尾端。两种尾形都和可见证据相符。')
];
const fits=[
  pair('Still possible','仍有可能'),
  pair('Matches the visible tip','与看见的尾端相符'),
  pair('Ruled out by the round tip','被圆形尾端排除')
];
const treeWords = [
  pair('No supported groups yet. The branching order is open.','暂时没有证据支持分组，分支顺序待定。'),
  pair('Paired eyes group A, B, C and D.','A、B、C、D 都有双眼。'),
  pair('Side spines group B, C and D.','B、C、D 都有侧刺。'),
  pair('A forked tail groups C and D.','C、D 都有叉尾。'),
  pair('B, C and D also share a forked tail. Their branching order is open.','B、C、D 也都有叉尾。这三种的分支顺序待定。')
];
const missing=5;
let covered=true,chosen=missing,marks=Array(12).fill(3);
const observe = index=>covered&&index===missing?2:data[Math.floor(index/3)][index%3];
const cellName = (i,k)=>ids[i]+' · '+L(traits[k]);
const keepKnown = index=>index===missing&&covered&&marks[index]===0;
const record = index=>{if(!keepKnown(index))marks[index]=observe(index)};
let lastRegion=-1;
function describeTree(host,complete,guessFork=false){
  const groups=treeWords.slice(1,4).map((word,k)=>k===2&&guessFork?treeWords[4]:word);
  label(host,complete.some(Boolean)?groups.filter((_,k)=>complete[k]).map(L).join(' '):L(treeWords[0]));
}
function renderBook(){
  const row=Math.floor(chosen/3),col=chosen%3,v=observe(chosen);
  const title=cellName(row,col);
  if(chosen!==lastRegion)$('#detail').innerHTML=fossil(row,col,v===2);
  lastRegion=chosen;
  $('#detail .rock')?.toggleAttribute('data-lifted',!covered);
  label($('#detail'),title+' · '+L(observations[col][v]));
  $('#lensTitle').textContent=title;
  text('#seen',observations[col][v]);
  text('#stamp',keepKnown(chosen)?keepTail:stampWords[v]);
  $$('#cells button').forEach((b,index)=>{
    const val=marks[index];
    pressed(b,index===chosen);
    label(b,cellName(Math.floor(index/3),index%3)+' · '+L(words[val]));
    if(b.textContent!==glyph[val])b.textContent=glyph[val];
    b.className=['negative','positive','unknown','blank'][val];
  });
  const n=marks.filter(v=>v!==3).length;
  text('#count',pair(`${n} / 12 recorded`,`已记录 ${n} / 12 格`));
  $('#fill').setAttribute('aria-disabled',String(n===marks.length));
  $('#recorded').innerHTML=traits.map((t,k)=>{
    const present=ids.filter((id,i)=>marks[i*3+k]===1);
    return `<div><b>${k+1} · ${L(t)} · ${present.length}</b>${present.join(' · ')||'—'}</div>`;
  }).join('');
  const complete=traits.map((_,k)=>ids.every((_,i)=>marks[i*3+k]<2));
  drawTree($('#built .diagram'),diagramOrder,complete,null);
  describeTree($('#built'),complete);
  text('#report',reports[n===0?0:n<12?1:marks[missing]===2?2:3]);
  $('#recordNote').textContent=keepKnown(missing)?L(recordNotes[0]):
    !covered&&marks[missing]===2?L(recordNotes[1]):'';
}
function renderAlternatives(){
  $('#notebook .cover').textContent=L(coverWords[+covered]);
  $('.cover-word').textContent=L(coverWords[+covered]);
  $('#tailView .rock').toggleAttribute('data-lifted',!covered);
  text('#ways',ways[+covered]);text('#why',why[+covered]);
  text('#fits0',fits[covered?0:1]);text('#fits1',fits[covered?0:2]);
  $('#inside').parentElement.classList.toggle('ruled',!covered);
  const complete=traits.map(()=>true);
  describeTree($('#outside'),complete);
  describeTree($('#inside'),complete,true);
}
function initBook(){
  $('#cells').innerHTML=ids.map(id=>`<tr><th scope="row">${id}</th>${'<td><button></button></td>'.repeat(3)}</tr>`).join('');
  $$('#cells button').forEach((b,i)=>b.onclick=()=>{chosen=i;renderBook()});
  $('#stamp').onclick=()=>{
    const previous=chosen;
    record(chosen);
    // Find the next unrecorded cast in this column first.
    const path=range(12).map(j=>(j%4)*3+Math.floor(j/4));
    const offset=path.indexOf(chosen)+1;
    chosen=path.slice(offset).concat(path.slice(0,offset)).find(i=>marks[i]===3)??chosen;
    renderBook();
    $$('#cells button')[previous].classList.add('ink');
  };
  $('#column').onclick=()=>{
    const col=chosen%3;
    const column=ids.map((_,i)=>i*3+col);
    column.forEach(record);
    renderBook();
    column.forEach(j=>$$('#cells button')[j].classList.add('ink'));
  };
  $('#fill').onclick=()=>{
    if(!marks.includes(3))return;
    marks=marks.map((mark,i)=>mark===3?observe(i):mark);
    renderBook();
  };
  $('#clear').onclick=()=>{covered=true;chosen=missing;marks.fill(3);renderBook();renderAlternatives()};
  $$('.cover').forEach(b=>b.onclick=()=>{
    covered=!covered;
    if(b.closest('#notebook'))chosen=missing;
    renderBook();renderAlternatives();
  });
  $('#tailView').innerHTML=fossil(1,2,true);
  $$('.map').forEach(m=>{
    m.setAttribute('role','img');
    m.innerHTML='<div class="tips" aria-hidden="true"><b>A</b><b>B</b><b>C</b><b>D</b></div><div class="diagram" aria-hidden="true"></div>';
    if(m.id!=='built')drawTree(m.lastChild,diagramOrder,traits.map(()=>true),null,m.id==='inside');
  });
}

const photoText=[
 pair('Look for the curved ridges across the middle. Each belongs to a body segment.','留意中间一排弯曲的横脊。每一道横脊都属于一个体节。'),
 pair('Follow a ridge across the raised central strip. Its edges curve toward the sides.','沿着一道横脊，越过隆起的中轴。留意它向两侧弯曲的轮廓。')
];
const alt=pair('Golden-brown trilobite with a wide head and rows of curved segments.','金褐色的三叶虫，头部宽大，体节呈一排弧形。');
let zoom=false;
function renderPhoto(){
  $('.photo img').alt=L(alt);
  $('.photo').classList.toggle('zoomed',zoom);
  $$('#zoom button').forEach((b,i)=>pressed(b,i===+zoom));
  text('#zoomText',photoText[+zoom]);
}
function question(q,options,explain){
  return {q:pair(...q),options:options.map(o=>pair(...o)),answer:0,explain:pair(...explain)};
}
const quiz=[
  question(['A fossil’s tail tip broke off. What belongs in the fork column?','一件化石的尾端断掉了。叉尾这一格应记什么？'],
    [['? Unknown','？未知'],['− Absent','− 无'],['+ Present','＋ 有']],
    ['The break removes the part that could show the fork. Both tail shapes remain possible.','断掉的正是能显示分叉的部位。两种尾形都有可能。']),
  question(['What lets you record a fork as absent in this model?','在这个模型里，什么证据能说明没有叉尾？'],
    [['A complete, smoothly rounded tail tip','尾端完整，呈光滑的弧形'],['A tail hidden under rock','尾端被岩石盖住'],['A close-up of the head','头部的特写']],
    ['An intact edge lets you check the whole area where a notch could appear.','边缘完整，才能检查所有可能出现凹口的地方。']),
  question(['Which group fits entirely inside the spiny group on the complete slabs?','在完整标本中，哪一组完全包含在侧刺组里？'],
    [['The forked animals, C and D','有叉尾的 C 和 D'],['All four animals with eyes','有双眼的四种动物'],['The round-tailed animals, A and B','圆尾的 A 和 B']],
    ['C and D both have spines. A has eyes and a round tail but lacks spines.','C 和 D 都有侧刺。A 有双眼和圆尾，却没有侧刺。']),
  question(['What evidence links C and D more closely to each other than to B?','哪条证据支持 C、D 彼此更近？'],
    [['All three have spines. Only C and D have forks.','三种都有侧刺，只有 C 和 D 有叉尾。'],['C is next to D in the drawing.','图上 C 紧挨着 D。'],['All four have eyes.','四种都有双眼。']],
    ['The spines support a larger group. Within it, the fork distinguishes the smaller pair.','侧刺支持把三种归为一大组。其中的叉尾又能区分出一个小组。']),
  question(['B’s tail is covered. Which new view could settle its placement in the forked group?','B 的尾端被遮住了。补看哪里，能判断它是否属于叉尾组？'],
    [['The complete tail tip of B','B 的完整尾端'],['The eyes of B','B 的双眼'],['The spines of D','D 的侧刺']],
    ['Both proposed placements agree about eyes and spines. They differ only in B’s tail shape.','两种分组对双眼和侧刺的记录相同。差别只在 B 的尾形。']),
  question(['You rotate a branch around its fork. What stays the same?','绕分叉点旋转一支，什么保持不变？'],
    [['Which tips share that fork','哪些枝端从这个点分出'],['The left-to-right order of every tip','所有枝端的左右顺序'],['The screen position of every letter','所有字母在屏幕上的位置']],
    ['Rotation changes the layout. Trace the branches back and they still meet at the same forks.','旋转改变了图的布局。沿枝条往回走，还是在原来的分叉点相遇。']),
  question(['Suppose B, C and D all had forked tails and side spines. What could these traits show?','假设 B、C、D 都有叉尾和侧刺。这些性状能说明什么？'],
    [['They form a group, but the closest pair is unclear.','三种可归为一组，但哪两种更近还不清楚。'],['B must be the ancestor of C.','B 一定是 C 的祖先。'],['C and D must be the closest pair.','C 和 D 一定最接近。']],
    ['All three would have identical entries. Another trait might separate a pair.','三种的记录就完全相同了。另一个性状也许能区分出其中两种。']),
  question(['What does a branch point in this diagram represent?','这张分支图中的分叉点代表什么？'],
    [['A proposed common ancestor','推测的共同祖先'],['A measured number of years','测得的年数'],['The largest fossil','最大的那件化石']],
    ['Branches show a hypothesis about ancestry. This diagram has no time or body-size scale.','分支表示对亲缘关系的推测。图中没有时间或体长的比例尺。'])
];

// The shared quiz registers questions, options and explanations through its renderer.
// Its interface text and all finite feedback states also need inventory entries.
function quizReading(){
  const english=Lab.lang==='en';
  const wrong=english?'❌ Not quite. Answer: ':'❌ 不对，正确答案：';
  const cues=english?['✅ Correct!','Next question ▶','Play again ↺']:['✅ 答对了！','下一题 ▶','再来一轮 ↺'];
  const total=quiz.length;
  return cues.concat(
    quiz.map(q=>wrong+L(q.options[q.answer])),
    range(total).map(i=>english?`Question ${i+1} of ${total}`:`第 ${i+1} 题 / 共 ${total} 题`),
    range(total+1).map(i=>english?`🎉 Finished! You got ${i} of ${total} right.`:`🎉 完成！你答对了 ${i} / ${total} 题。`)
  );
}

// Register discrete copy, including folded notes. Live counts and membership stay on demand.
function readingList(){
  const extras=[...traits,...words,...reasons,...portraits,rotated,...observations.flat().filter(Boolean),
    ...coverWords,...stampWords,keepTail,...recordNotes,...reports,...ways,...why,...fits,...treeWords,...photoText,alt,inspect,...playWords];
  const clips=extras.map(L).concat(quizReading(),ids,ids.flatMap((_,i)=>traits.map((_,k)=>cellName(i,k))));
  const nodes=$$('header.hero [data-zh],header.hero h1,main [data-zh],main summary,main details li,.lab-nav .crumb .t [data-zh]');
  for(const el of nodes){
    const units=Lab.readUnits?.(el);
    if(units)clips.push(...units.parts);
    const clone=el.cloneNode(true);
    clone.querySelectorAll('rt,rp,.py').forEach(n=>n.remove());
    clips.push(Lab.speechNorm(clone.textContent));
  }
  return [...new Set(clips)].filter(Boolean).map(t=>[t,Lab.lang]);
}
Lab.ready(()=>{
  // The catalog temporarily hides upcoming entries until publication.
  if(!Lab.topic && $('.lab-nav .crumb')){
    $('.lab-nav .crumb').insertAdjacentHTML('beforeend','<span class="t" aria-current="page">/ <span data-zh="用共同性状给化石分组">Group Fossils by Shared Traits</span></span>');
  }
  buildArt();initGallery();initBook();
  $$('#zoom button').forEach((b,i)=>b.onclick=()=>{zoom=!!i;renderPhoto()});
  const photo=$('.photo img');
  function failed(){photo.hidden=true;$('.photo p').hidden=false;$('#zoom').hidden=true;$('#zoomText').hidden=true}
  photo.onerror=failed;
  if(photo.complete&&!photo.naturalWidth)failed();
  Lab.quiz($('#quiz'),quiz,{count:quiz.length,pool:quiz});
  $('#quiz .qtext').tabIndex=-1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').id='explanation';
  $('#quiz .qnext').setAttribute('aria-describedby','explanation');
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt'))$('#quiz .qnext').focus();
    if(e.target.closest('.qnext'))$('#quiz .qtext').focus();
  });
  Lab.onLang(()=>{
    if(!Lab.topic) document.title=L(pair('Group Fossils by Shared Traits · Genius Classroom','用共同性状给化石分组 · 天才课堂'));
    renderGallery(false);
    renderBook();
    renderAlternatives();
    renderPhoto();
  });
  Lab.readAll(readingList);
});
})();
