(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const {L} = Lab;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pair = (en,zh) => ({en,zh});
const words = [];
const line = (en,zh) => { const p = pair(en,zh); words.push(p); return p; };
const say = (el,s) => {
  const t = L(s);
  if (el.dataset.copy !== t) { el.textContent = t; el.dataset.copy = t; }
};
const write = (sel,s) => say($(sel),s);
const pressed = (b,on) => b.setAttribute('aria-pressed',String(on));
const each = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

// A small illustrated family, kept separate from the real dogs in the photograph.
function portrait(kind) {
  const long=kind==='long', dark=kind==='dark';
  const coat=dark?'#3c3540':'#d47a3d', ear=dark?'#211f2c':'#853f29', blaze=dark?'#d98750':'#ffcf8b';
  return `<svg viewBox="0 0 160 140" aria-hidden="true">
    <circle cx="80" cy="70" r="65" fill="${long?'#ffdfac':dark?'#cee6ed':'#d0ede5'}"/>
    <path fill="${coat}" d="M49 99Q42 109 38 120Q80 151 122 120L111 99Z"/>
    <path fill="#158579" d="M46 101Q80 111 114 101L118 114Q80 128 42 114Z"/>
    <circle cx="80" cy="124" r="9" fill="#ffc35e" stroke="#ba7227" stroke-width="2"/>
    ${each(2,i=>`<g transform="${i?'translate(160 0) scale(-1 1)':''}">
      <path fill="${ear}" d="M57 22C34 15 12 34 10 62Q6 111 32 108Q48 106 56 65Z"/>
      <path fill="${long?'#b25932':coat}" d="${long?'M49 24Q11 18 7 58L1 96 11 88 7 113 18 103 20 124 30 110 38 121 52 79Z':'M45 26Q11 34 16 84Q19 59 33 47Z'}"/>
      ${long?'<path fill="none" stroke="#eea760" stroke-width="3" stroke-linecap="round" d="M26 45Q12 66 15 88M36 49Q25 73 26 103M47 54L39 95"/>':''}
    </g>`)}
    <path fill="${coat}" d="M80 11C112 10 131 29 125 67Q121 107 81 112Q36 109 35 65C29 33 46 10 80 11"/>
    <path fill="${blaze}" d="M80 12Q78 39 69 60L90 62Q81 32 89 12Z"/>
    ${each(2,i=>`<g transform="translate(${54+52*i} 54)">
      <ellipse cy="-13" rx="8" ry="4" fill="${blaze}"/>
      <ellipse rx="7.5" ry="9" fill="#221d2b"/><circle cx="-2" cy="-3" r="3" fill="white"/>
    </g>`)}
    <path fill="#49242b" d="M59 86Q76 129 101 86Z"/>
    <path fill="#fa8280" d="M70 96Q82 90 90 96V106C90 123 70 123 70 106Z"/>
    <path fill="#fff0d1" d="M80 54C47 54 37 97 62 98Q74 100 80 92C101 110 123 90 100 64Q92 53 80 54"/>
    <path fill="#231e29" d="M65 69C64 59 95 59 95 69Q80 94 65 69"/>
    <ellipse cx="76" cy="66" rx="6" ry="2" fill="#78717b"/>
    <path stroke="#49242b" fill="none" stroke-width="2" d="M80 78V92Q73 102 62 96M80 92Q88 101 98 96"/>
    <path fill="#fff9de" d="M133 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>
  </svg>`;
}
all('[data-dog]').forEach(el=>el.innerHTML=portrait(el.dataset.dog));

const hues=['#ffbe60','#70efd3'];
function root(i){
  const x=145+i*250;
  return `<g transform="translate(${x} 202)">
    <path d="M-15 3Q-8 21 -19 45C-34 88 35 88 19 45Q10 20 15 3" fill="#713b51" stroke="#ffc4a4" stroke-width="3"/>
    <path d="M-6 0L-9 39Q-22 66 0 64Q21 66 9 39L6 0" fill="url(#fiber${i})"/>
    <g id="cells${i}">${each(8,j=>`<circle cx="${Math.cos(Math.PI*j/7)*13}" cy="${49+Math.sin(Math.PI*j/7)*14}" r="3.5" fill="#fff2c3"/>`)}</g>
    <path d="M-37 90Q-12 90 -6 69T7 72T44 88" fill="none" stroke="#f88077" stroke-width="5"/>
  </g>`;
}
$('#hairs').innerHTML=`<defs>
  <linearGradient id="tissue" x2="0" y2="1"><stop stop-color="#ed9a7e"/><stop offset="1" stop-color="#8c4055"/></linearGradient>
  ${hues.map((color,i)=>`<linearGradient id="fiber${i}"><stop stop-color="${color}"/><stop offset=".37" stop-color="#fff6de"/><stop offset=".75" stop-color="${color}"/><stop offset="1" stop-color="${i?'#29b2b3':'#cf722b'}"/></linearGradient>`).join('')}
  <pattern id="collagen" width="67" height="33" patternUnits="userSpaceOnUse"><path d="M-4 13Q18 0 34 11T70 12M17 26Q35 16 55 28" fill="none" stroke="#ffc2a4" stroke-width="3" opacity=".36"/><ellipse cx="8" cy="24" rx="5" ry="3" fill="#743d54" opacity=".4"/></pattern>
  </defs>
  ${each(6,j=>`<path d="M14 ${202-j*30}H526" stroke="#addfe3" opacity=".22" stroke-dasharray="3 7"/>`)}
  <path d="M270 14V189" stroke="#adccda" stroke-opacity=".32"/>
  ${each(19,j=>`<path d="M${270-(j%5?3:8)} ${202-j*10}h${j%5?6:16}" stroke="#d5eeee" opacity=".65"/>`)}
  <path d="M0 203Q60 191 145 202T395 202Q450 194 540 203V300H0Z" fill="url(#tissue)"/>
  <path d="M0 215H540V300H0Z" fill="url(#collagen)"/>
  <path d="M0 203Q60 191 145 202T395 202Q450 194 540 203" fill="none" stroke="#ffceb0" stroke-width="10"/>
  <path d="M0 285Q70 270 108 292T250 283T358 292T540 282" stroke="#f88077" stroke-width="5" fill="none"/>
  ${root(0)}${root(1)}
  ${hues.map((h,i)=>`<g transform="translate(${145+i*250} 202)">
    <g id="strand${i}">
      <path d="M-7 1C-12 -66 -19 -127 32 -180C5 -121 5 -76 7 1Z" fill="url(#fiber${i})"/>
      <path d="M-3 0C-8 -89 -11 -116 32 -180" fill="none" stroke="#fffce4" stroke-width="2"/>
      <path d="M3 0C0 -66 -5 -119 32 -180" fill="none" stroke="${h}" stroke-width="2"/>
    </g>
    <g id="tip${i}"><path d="M-91 0H84" stroke="${h}" stroke-opacity=".75" stroke-width="1.6" stroke-dasharray="${i?'5 5':'none'}"/>
    <circle class="spark" cx="32" r="10" fill="${h}" opacity=".22"/><circle cx="32" r="4" fill="#fff9e3" stroke="${h}" stroke-width="2"/></g>
  </g>`).join('')}
  <path id="gapArrow" fill="none" stroke="#fff7d7" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/>`;
$('#bulb').innerHTML=`<defs><linearGradient id="papilla" x2="0" y2="1"><stop stop-color="#ffe2b9"/><stop offset="1" stop-color="#cf695f"/></linearGradient></defs>
  <path fill="#663e53" d="M0 78H400V258Q400 275 384 275H16Q0 275 0 259Z"/>
  <path stroke="#f4b197" fill="none" stroke-width="14" d="M0 77Q58 68 117 76T237 75T400 76"/>
  <path d="M0 89H400" stroke="#d78175" stroke-width="6" stroke-dasharray="8 2"/>
  <path d="M146 78C173 115 125 154 143 202C157 244 246 242 253 195Q262 172 237 129L221 77" stroke="#ef997c" stroke-width="7" fill="#a3535f"/>
  <path d="M161 76Q186 122 157 168C120 238 278 235 232 158Q213 117 208 74" fill="url(#papilla)"/>
  <path d="M172 7Q160 35 192 165L211 165Q174 39 172 7" fill="#ffcc81" stroke="#a65d38" stroke-width="3"/>
  ${each(3,j=>each(9,i=>`<g transform="translate(${163+i*9+j*2} ${163+j*14+Math.abs(i-4)*3})"><ellipse rx="4.4" ry="6" fill="#ffd3b6"/><circle r="2.6" fill="#80405c"/></g>`))}
  <path d="M179 227Q200 188 221 227" fill="#663e53"/>
  <path d="M0 266Q42 247 151 248Q183 247 195 218Q202 204 207 222Q214 252 255 249T400 260" fill="none" stroke="#ff857a" stroke-width="6"/>
  <path d="M0 274Q60 261 152 258T218 234Q224 267 276 260T400 271" fill="none" stroke="#69d5ec" stroke-width="5"/>
  <path d="M103 33L169 33M282 65L306 76M101 135L152 135M298 190H250M122 236L151 249" stroke="white" fill="none" stroke-width="1.8"/>
  <ellipse id="locator" fill="none" stroke="#fff4a0" stroke-width="3" stroke-dasharray="5 5"/>
  <g id="supply" fill="#ffea82">${each(4,i=>`<circle r="3.7" cx="${192+i*5}" cy="${204+i%2*4}">${reduced.matches?'':`<animateMotion path="M 0 12 Q ${i*2} 0 ${(i-1.5)*9} -18" begin="indefinite" dur="2s" repeatCount="2"/>`}</circle>`)}</g>`;

const running=line('Pause','暂停'), paused=line('Play','播放'), again=line('Play again','再播放');
const active=line('Growing','生长中'), stopped=line('Growth ended','已停止伸长'), start=line('Ready','准备生长');
const equal=line('Match A','设为 30 天'), undo=line('Restore B','恢复 B');
const reasons=[
 line('Both start at zero. Neither hair has gained length yet.','两根毛都从零开始，还没有新增长度。'),
 line('Both have grown for the same number of days so far.','到这一天，两根毛实际生长的天数相同。'),
 line('Equal growing times at the same rate give equal lengths.','生长速度和生长时间都相同，新增长度也相同。'),
 line('A grew for more days at the same rate.','生长速度相同，A 实际生长的天数更多。'),
 line('B grew for more days at the same rate.','生长速度相同，B 实际生长的天数更多。')
];
const chartName=line('Growth of A (solid) and B (dashed) in millimeters over 90 days.','90 天内 A（实线）和 B（虚线）的新增长度，单位为毫米。');
let day=reduced.matches?90:12, duration=70, previous=70, playing=!reduced.matches;
const range=$('#day'), phase=$('#duration');
const days=n=>Lab.lang==='zh'?n+' 天':n+(n===1?' day':' days');
const mm=n=>n.toFixed(1)+(Lab.lang==='zh'?' 毫米':' mm');
const timing=d=>Math.min(day,d);
const length=d=>timing(d)*.4;
// Keep ticks and gridlines in place. Both views use the same day and duration.
const graphX=d=>32+d*3.35, graphY=d=>97-d*.92;
const graphs=[$('#trace'),$('#sketch')].map(el=>{
  el.innerHTML=`<svg viewBox="0 0 350 122" role="img" fill="currentColor">
    ${[0,30,60,90].map(d=>`<text x="24" y="${graphY(d)+5}" text-anchor="end">${d*.4}</text>
    <path d="M32 ${graphY(d)}H334" stroke="currentColor" opacity=".18"/><text x="${graphX(d)}" y="117" text-anchor="middle">${d}</text>`).join('')}
    <path class="cursor" stroke="currentColor" stroke-dasharray="2 3" opacity=".6"/>
    <path class="a" stroke="var(--amber)" fill="none" stroke-width="6"/>
    <path class="b" stroke="var(--fern)" fill="none" stroke-dasharray="7 4" stroke-width="4"/>
    <circle r="5" fill="var(--amber)"/>
    <rect x="-3.5" y="-3.5" width="7" height="7" fill="var(--fern)"/>
  </svg>`;
  return el.firstElementChild;
});
function chart(){
  const x=graphX(day);
  const path=d=>'M32 97 L'+graphX(timing(d))+' '+graphY(timing(d))+' H'+x;
  for(const svg of graphs){
    svg.setAttribute('aria-label',L(chartName));
    svg.querySelector('.cursor').setAttribute('d','M'+x+' 7V97');
    svg.querySelector('.a').setAttribute('d',path(30));
    svg.querySelector('.b').setAttribute('d',path(duration));
    svg.querySelector('circle').setAttribute('transform','translate('+x+' '+graphY(timing(30))+')');
    svg.querySelector('rect').setAttribute('transform','translate('+x+' '+graphY(timing(duration))+')');
  }
}
function draw(){
  const zh=Lab.lang==='zh';
  range.value=day;
  $('#less').disabled=duration===10;
  $('#more').disabled=duration===90;
  phase.value=duration;
  range.setAttribute('aria-valuetext',zh?'第 '+day+' 天':'Day '+day);
  phase.setAttribute('aria-valuetext',days(duration));
  write('#clock',day+' / 90');
  write('#days',days(duration));
  write('#durationB','B · '+days(duration));
  write('#match',duration===30?undo:equal);
  write('#play',playing?running:day===90?again:paused);
  [30,duration].forEach((d,i)=>{
    const id=i?'B':'A';
    write('#len'+id,mm(length(d)));
    write('#time'+id,String(timing(d)));
    write('#gain'+id,mm(length(d)));
    write('#status'+id,day===0?start:day>=d?stopped:active);
    const t=timing(d);
    // Bend the short sprout less, keeping its tip on the guide.
    const shift=32*Math.min(1,t/30);
    $('#strand'+i).setAttribute('transform','matrix(1 0 '+(32-shift)/180+' '+t/90+' 0 0)');
    $('#strand'+i).style.display=t?'':'none';
    $('#tip'+i).setAttribute('transform','translate('+(shift-32)+' '+(-2*t)+')');
    $('#tip'+i).style.display=day?'':'none';
    $('#cells'+i).setAttribute('opacity',day>=d?'.32':'1');
  });
  const delta=timing(duration)-timing(30);
  const top=202-2*Math.max(timing(30),timing(duration)), bottom=top+2*Math.abs(delta);
  const wing=Math.min(6,Math.abs(delta)*.55);
  $('#gapArrow').setAttribute('d',delta?
    `M270 ${top}V${bottom} M${270-wing} ${top+wing}L270 ${top}l${wing} ${wing} M${270-wing} ${bottom-wing}L270 ${bottom}l${wing} -${wing}`:'');
  const gap=mm(Math.abs(delta)*.4);
  write('#gap',gap);
  write('#difference',(zh?'长度差　':'Length gap　')+gap);
  const reason=reasons[day===0?0:duration===30?2:delta===0?1:delta>0?4:3];
  write('#reason',reason);
  write('#cycleCaption',reason);
  write('#snapshot',zh?'第 '+day+' 天，生长期内每天 0.4 毫米':'Day '+day+' · 0.4 mm per active day');
  chart();
}
let tick;
function run(on){
  clearInterval(tick);
  playing=on;
  $('.garden').classList.toggle('live',on);
  draw();
  if(on) tick=setInterval(()=>{
    if(document.hidden)return;
    day++;
    if(day>=90){run(false);return;}
    draw();
  },118);
}
$('#play').onclick=()=>{if(day===90)day=0;run(!playing);};
$('#replay').onclick=()=>{day=0;run(true);};
$('#reset').onclick=()=>{day=0;duration=previous=70;run(false);};
$('#example').onclick=()=>{
  day=50;duration=previous=70;run(false);
  range.focus({preventScroll:true});
  $('.garden').scrollIntoView({block:'center'});
};
$('#match').onclick=()=>{
  if(duration===30) duration=previous;
  else {previous=duration;duration=30;}
  day=90;run(false);
};
// Use one transaction for both native sliders. A touch scroll can cancel
// after an input event, before the normal pointerup.
let drag=null;
function finishDrag(event,cancel){
  if(!drag || (event.pointerId!=null && event.pointerId!==drag.id))return;
  const saved=drag;
  drag=null;
  if(cancel || saved.cancelled){
    ({day,duration,previous}=saved);
    run(saved.playing);
  }
}
function bindRange(input,change){
  input.addEventListener('pointerdown',e=>{
    if(drag || e.button>0){e.preventDefault();return;}
    drag={id:e.pointerId,day,duration,previous,playing};
    if(playing)run(false);
  });
  input.oninput=()=>{
    if(drag?.cancelled){draw();return;}
    change(+input.value);
    run(false);
  };
}
window.addEventListener('keydown',e=>{
  if(drag && e.key==='Escape'){
    drag.cancelled=true;
    ({day,duration,previous}=drag);
    run(false);
  }
});
window.addEventListener('pointerup',e=>finishDrag(e,false),true);
window.addEventListener('pointercancel',e=>finishDrag(e,true),true);
window.addEventListener('blur',e=>finishDrag(e,true));
function setDuration(value){
  if(duration!==30)previous=duration;
  duration=value;
  day=90;
}
bindRange(range,d=>day=d);
bindRange(phase,setDuration);
for(const [id,step] of [['less',-5],['more',5]]){
  $('#'+id).onclick=()=>{
    setDuration(duration+step);
    run(false);
    if($('#'+id).disabled)phase.focus({preventScroll:true});
  };
}
reduced.addEventListener('change',()=>{
  if(reduced.matches){
    run(false);
    all('#supply animateMotion').forEach(anim=>anim.endElement?.());
  }
});

const lenses=[
 [1,0,0,0,0,0,0,
 line('A pocket in the skin','皮肤里的小囊'),
 line('The follicle surrounds the root. The diagram straightens the tilted follicle to show its layers.','毛囊包围着毛根。示意图把倾斜的毛囊画直，便于看清各层结构。'),
 line('The follicle is a pocket of tissue in the skin. It surrounds the hair root.','毛囊位于皮肤中，包围着毛根。')],
 [2.2,.46,.25,188,116,24,39,
 line('From root to shaft','从毛根到毛干'),
 line('The pale strand inside the skin is the root. In the diagram it continues above the skin as the shaft. Its dead cells are packed with keratin, a tough protein.','皮肤里的浅色细条是毛根。看示意图，露出皮肤的部分叫毛干。毛干由充满角蛋白的死细胞构成。角蛋白是一种坚韧的蛋白质。'),
 line('The exposed shaft consists of dead, keratin-filled cells. Growth starts deeper down.','毛干由富含角蛋白的死细胞构成。生长从更深处开始。')],
 [2.1,.73,.67,199,185,53,37,
 line('A crowded bulb','毛球里密密的小点'),
 line('Look for dark dots in the bulb. Stain helps reveal cell nuclei. The diagram shows the growth zone, or matrix. A single image cannot show how fast cells divide.','留意毛球里的深色小点。染色让细胞核更容易辨认。示意图圈出毛球里的生长区，叫毛母质。一张照片不能说明细胞分裂有多快。'),
 line('Living matrix cells divide in the bulb. Older cells are pushed upward.','毛球里的毛母质细胞分裂，先形成的细胞被推向上方。')],
 [2.1,.73,.67,203,231,44,26,
 line('Capillaries near the bulb','毛球附近的毛细血管'),
 line('Follow the loop of tiny blood vessels called capillaries in the diagram. Oxygen and nutrients move into nearby tissue. The slide alone cannot show that movement.','看示意图下方的微小血管，叫毛细血管。氧和营养物质进入附近组织。单看切片，无法看出这种移动。'),
 line('Nearby capillaries supply living cells with oxygen and nutrients. The shaft has no blood supply.','附近的毛细血管给活细胞提供氧和营养物质。毛干里没有血管。')]
];
const lensLabel=line('Microscope views','切片与示意图观察方式');
const draftLink=line('Go to the family caption','前往家系说明');
const savedLink=line('View the revised caption','查看修订稿');
const slideAlt=line('A stained human follicle runs diagonally to a pink bulb at lower right.','染色的人体毛囊斜向右下方，末端是粉红色的毛球。');
const dogAlt=line('Long-haired brown dachshund on the left and short-haired black-and-tan dachshund on the right.','左侧是棕色长毛腊肠犬，右侧是黑褐色短毛腊肠犬。');
let lens=0;
function zoom(){
  const [scale,x,y,cx,cy,rx,ry,title,explain,caption]=lenses[lens];
  $('#lenses').setAttribute('aria-label',L(lensLabel));
  all('#lenses button').forEach((b,i)=>pressed(b,i===lens));
  all('.slide').forEach(el=>{
    el.dataset.lens=lens;
    const img=el.querySelector('img');
    img.alt=L(slideAlt);
    img.style.transform=scale===1?'none':`translate(${50-x*scale*100}%,${50-y*scale*100}%) scale(${scale})`;
  });
  $('#dogs').alt=L(dogAlt);
  Object.entries({cx,cy,rx,ry}).forEach(([k,v])=>$('#locator').setAttribute(k,v));
  $('#supply').style.opacity=lens===3?'1':'0';
  if(lens===3&&!reduced.matches) all('#supply animateMotion').forEach(anim=>anim.beginElement?.());
  write('#lensTitle',title);write('#lensText',explain);write('#microCaption',caption);
}
all('#lenses button').forEach((b,i)=>b.onclick=()=>{lens=i;zoom();});

const F={
  record:line('Sibling record','同窝记录'),sib:line('Maple · long','枫枫 · 长毛'),
  before:line('Open the sibling record','打开同窝记录'),after:line('Compare with earlier evidence','回看原有证据'),
  unknown:line('All four pairings can produce a short-haired pup like Bean. Each parent could have AA or Aa.','豆豆是短毛。四种配对都可能生出短毛幼犬。双亲各自都可能是 AA 或 Aa。'),
  known:line('Maple is aa. Each parent passed down a. Both parents have short hair, so each must also have A. Bean could still be AA or Aa.','枫枫是 aa，双亲各传了一个 a。双亲都是短毛，所以各自还带有 A。豆豆仍可能是 AA 或 Aa。'),
  test:line('Switch either parent’s pair. Watch which combinations can produce a long-haired pup.','改变任一亲本的基因组合。留意哪些配对能产生长毛幼犬。'),
  fixed:line('Only Aa × Aa fits the full record. Compare with earlier evidence to try other pairings.','只有 Aa × Aa 符合全部记录。回看原有证据，可以再试其他配对。'),
  short:line('Short','短毛'),long:line('Long','长毛'),
  axes:line('Mother ↓ Father →','母犬 ↓ 父犬 →'),
  odds0:line('Long hair · 0 out of 4. An AA parent always passes A.','长毛概率为 0。基因组合为 AA 的亲本只能传递 A。'),
  odds1:line('Long hair · 1 in 4 (25%). Both parents must pass a to the same pup.','长毛概率为四分之一（25%）。幼犬要从双亲各得到一个 a 才会长毛。'),
  draft:line('First draft · one pup','初稿 · 一只幼犬'),saved:line('Revised · two pups','修订稿 · 两只幼犬'),
  text1:line('Both parents and Bean have short hair. Each could be AA or Aa. We cannot yet tell which parents carry a.','双亲和豆豆都是短毛，都可能是 AA 或 Aa。还不能确定谁带有 a。'),
  text2:line('Maple has long hair (aa). Both short-haired parents must be Aa because each passed on a. Bean’s pair remains uncertain. The growth and tissue evidence still stands.','枫枫是长毛（aa）。短毛双亲各传了一个 a，所以都是 Aa。豆豆的组合仍不确定。生长曲线和组织切片的证据不变。'),
  revise:line('Revise the family caption','修订家系说明'),original:line('Show first draft','查看初稿'),
  pending:line('Maple has long hair (aa). Each parent passed on a. Your first draft is still here.','枫枫是长毛（aa），双亲各传了一个 a。下方按钮可以修订初稿。'),
  key:line('A pup inherits one allele from each parent.','幼犬从双亲各获得一个等位基因。'),
  mother:line('Mother','母犬'),father:line('Father','父犬'),
  AA:line('AA, two capital letters','AA，两个大写字母'),
  Aa:line('Aa, one capital and one lowercase letter','Aa，一个大写字母和一个小写字母')
};
let revealed=false, revised=false, parents=['AA','Aa'];
function family(){
  const pairs=revealed?['Aa','Aa']:parents;
  $('#reveal').setAttribute('aria-expanded',String(revealed));
  all('.parentPair').forEach(el=>say(el,revealed?'Aa':'AA / Aa'));
  $('#sib').classList.toggle('sealed',!revealed);
  write('#sibText',revealed?F.sib:F.record);write('#sibPair',revealed?'aa':'—');
  write('#reveal',revealed?F.after:F.before);
  write('#evidence',revealed?F.known:F.unknown);
  write('#pairPrompt',revealed?F.fixed:F.test);
  all('[data-parent]').forEach(b=>{
    const i=Number(b.dataset.parent);
    b.disabled=revealed;
    b.setAttribute('aria-label',L(i?F.father:F.mother)+' '+L(F[b.dataset.value]));
    pressed(b,pairs[i]===b.dataset.value);
  });
  const [m,f]=pairs;
  let grid='<thead><tr><th>'+L(F.axes)+'</th><th scope="col">'+f[0]+'</th><th scope="col">'+f[1]+'</th></tr></thead><tbody>';
  let count=0;
  for(const a of m){
    grid+='<tr><th scope="row">'+a+'</th>';
    for(const b of f){
      const g=[a,b].sort().join('');
      if(g==='aa') count++;
      grid+='<td class="'+(g==='aa'?'long':'')+'">'+g+' <small>'+L(g==='aa'?F.long:F.short)+'</small></td>';
    }
    grid+='</tr>';
  }
  $('#cross').setAttribute('aria-label',L(F.key));
  $('#cross').innerHTML=grid+'</tbody>';
  write('#chance',count?F.odds1:F.odds0);
  $('#printedSib').hidden=!revised;
  write('#pending',revealed&&!revised?F.pending:'');
  $('#toDraft').hidden=!revealed;
  write('#toDraft',revised?savedLink:draftLink);
  $('#revision').classList.toggle('earned',revised);
  write('#revision',revised?F.saved:F.draft);
  write('#familyCaption',revised?F.text2:F.text1);
  write('#revise',revised?F.original:revealed?F.revise:F.before);
}
all('[data-parent]').forEach(b=>b.onclick=()=>{
  parents[b.dataset.parent]=b.dataset.value; family();
});
$('#reveal').onclick=()=>{revealed=!revealed;family();};
$('#restart').onclick=()=>{revealed=revised=false;parents=['AA','Aa'];family();};
$('#toDraft').onclick=()=>{
  $('#revise').focus({preventScroll:true});
  $('#familyCaption').scrollIntoView({block:'center'});
};
$('#revise').onclick=()=>{
  if(!revised&&!revealed) revealed=true;
  else {
    revised=!revised;
    revealed=true;
  }
  family();
};
$('#familyCaption').setAttribute('aria-live','polite');
all('textarea').forEach(t=>{
  const note=document.createElement('div');
  note.className='print-note';
  t.after(note);
  t.addEventListener('input',()=>note.textContent=t.value);
});
window.addEventListener('beforeprint',()=>{
  if(playing)run(false);
  all('textarea').forEach(t=>t.nextElementSibling.textContent=t.value);
});
$('#print').onclick=()=>window.print();

const quiz=[
  {q:pair('Where do cells divide to make a growing hair?','毛生长时，哪里的细胞分裂形成毛干？'),
   options:[pair('At the exposed tip','露在外面的毛尖'),pair('In the matrix of the bulb','毛球里的毛母质'),pair('Inside red blood cells','红细胞内')],answer:1,
   explain:pair('Living matrix cells divide at the base. Older cells move upward and fill with keratin.','毛根底部的毛母质细胞分裂。先形成的细胞向上移动，逐渐充满角蛋白。')},
  {q:pair('A dog gets a trim. Why can the hair keep growing?','给犬剪短毛后，毛为什么还能继续长？'),
   options:[pair('The cut end starts dividing.','剪口处的细胞开始分裂。'),pair('Blood flows into the cut tip.','血液流入剪过的毛尖。'),pair('The living growth zone remains in the skin.','活跃的生长区仍在皮肤里。')],answer:2,
   explain:pair('A trim removes part of the shaft. Cells at the base can keep dividing during growth.','剪去的是一部分毛干。生长期内，根部细胞仍能分裂。')},
  {q:pair('Which example shows two organ systems working together?','哪个例子体现了两个器官系统的配合？'),
   options:[pair('Capillaries supply oxygen to living follicle cells.','毛细血管给毛囊里的活细胞输送氧。'),pair('Two hairs have the same color.','两根毛颜色相同。'),pair('A shaft bends in the wind.','毛干随风弯曲。')],answer:0,
   explain:pair('The circulatory system supplies cells of the integumentary system. Skin is an organ made of several tissues.','循环系统为皮肤系统的细胞输送物质。皮肤是由多种组织构成的器官。')},
  {q:pair('A hair grows 0.4 mm daily for 25 days, then stops. How much has it added by day 40?','一根毛每天长 0.4 毫米，长了 25 天就停止。到第 40 天共长了多少？'),
   options:[pair('16 mm','16 毫米'),pair('10 mm','10 毫米'),pair('6 mm','6 毫米')],answer:1,
   explain:pair('Only 25 days count toward growth. Multiplying 0.4 by 25 gives 10 mm.','实际生长了 25 天。0.4 乘以 25，得到 10 毫米。')},
  {q:pair('Two hairs grow at the same daily rate. B grows for 15 extra days. How do their graphs differ?','两根毛每天长得一样快。B 多长了 15 天。图上有什么变化？'),
   options:[pair('B’s rising line is steeper.','B 的上升线段更陡。'),pair('B stops earlier.','B 更早停止生长。'),pair('B’s line rises just as steeply, but for longer.','B 的上升线段一样陡，但上升时间更长。')],answer:2,
   explain:pair('The steepness, or slope, shows daily gain. The rising section lasts 15 days longer for B.','这里的斜率表示每天增加的长度。B 的上升段多持续了 15 天。')},
  {q:pair('In our model, two short-haired parents have an aa pup. Which pairing fits?','在模型中，两只短毛犬生出一只 aa 幼犬。哪种配对符合记录？'),
   options:[pair('AA × Aa','AA × Aa'),pair('Aa × Aa','Aa × Aa'),pair('AA × AA','AA × AA')],answer:1,
   explain:pair('Each parent passed a. Both show short hair, so each also has A.','双亲各传了一个 a。双亲都表现为短毛，所以各自还带有 A。')},
  {q:pair('Two Aa parents have three short-haired pups. What is the chance of long hair for the next pup?','两只 Aa 犬已有三只短毛幼犬。下一只幼犬是长毛的概率是多少？'),
   options:[pair('25%','25%'),pair('100%','100%'),pair('0%','0%')],answer:0,
   explain:pair('Each pup inherits independently. Only one of four equally likely combinations is aa.','每只幼犬的遗传组合相互独立。四种等可能的组合中，只有一种是 aa。')},
  {q:pair('What can a single follicle micrograph support on its own?','仅凭一张毛囊显微照片，可以说明什么？'),
   options:[pair('The exact growth time','生长期的准确天数'),pair('The gene pair of each parent','双亲各自的基因组合'),pair('The shape of the bulb in this slice','切片中毛球的形状')],answer:2,
   explain:pair('The image records structure at one moment. Growth needs repeated observations. Inheritance needs other evidence.','照片记录某一时刻的结构。研究生长需要连续观察。推断遗传还需要其他证据。')},
  {q:pair('Why use caution when applying the family model to a real dog?','为什么把家系模型用于真实犬只时要谨慎？'),
   options:[pair('Real dogs have more variants and other genes affecting coats.','真实犬群中有更多变异，还有其他基因影响被毛。'),pair('Every long coat has the same gene pair.','所有长毛犬的基因组合都相同。'),pair('A photograph shows the growth rate.','照片能显示生长速度。')],answer:0,
   explain:pair('Our model tracks just two alleles. Researchers have found several long-hair variants of FGF5.','模型只考虑两个等位基因。研究人员已发现 FGF5 的多种变异与长毛有关。')}
];

const clips=[];
function addPair(p){for(const lang of ['en','zh']) clips.push([p[lang],lang]);}
words.forEach(addPair);
const credit=$('.scope .credit');
addPair(pair(credit.textContent,credit.firstElementChild.dataset.zh+' CC BY 4.0'));
addPair(pair('Length gap','长度差'));
for(const g of ['AA','Aa','aa']){
  const kind=g==='aa'?F.long:F.short;
  addPair(pair(g+' '+kind.en,g+' '+kind.zh));
}
for(const symbol of ['A','a'])addPair(pair(symbol,symbol));
for(const parent of [F.mother,F.father])for(const g of [F.AA,F.Aa]){
  addPair(pair(parent.en+' '+g.en,parent.zh+' '+g.zh));
}
for(const key of ['q','done']){
  for(const lang of ['en','zh']){
    const first=key==='q'?1:0;
    for(let i=first;i<=quiz.length;i++){
      clips.push([Lab.UI[key][lang].replace('{n}',i).replace('{s}',i).replace('{t}',quiz.length),lang]);
    }
  }
}
addPair(pair('0.4 mm per active day','生长期内每天 0.4 毫米'));
for(const el of all('[data-zh]')) addPair(pair(el.textContent,el.dataset.zh));
for(const el of all('[data-zh-html]')) addPair(pair(el.textContent,el.dataset.zhHtml.replace(/<[^>]*>/g,'')));
for(const el of all('[data-nav]')) addPair(pair(el.dataset.nav,el.dataset.navZh));
for(const value of ['AA','Aa','aa','AA / Aa','CC BY 4.0']) addPair(pair(value,value));
for(const key of ['right','nextQ','again'])addPair(Lab.UI[key]);
const pool=[];
for(const q of quiz){
  for(const lang of ['en','zh']){
    for(const p of [q.q,...q.options,q.explain])pool.push([p[lang],lang]);
    clips.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
  }
}
Lab.readAll(()=>clips);
if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(pool);
Lab.ready(()=>{
  const topic=Lab.topic||Lab.subject?.soon?.find(t=>t.id===document.body.dataset.topic);
  if(!Lab.topic && topic && $('.crumb')){
    const crumb=document.createElement('span');
    crumb.className='t';crumb.innerHTML='/ <span></span>';
    const name=crumb.lastElementChild;
    name.textContent=topic.en;name.dataset.zh=topic.zh;
    $('.crumb').append(crumb);
  }
  if(topic) addPair(topic);
  if(Lab.subject)addPair(Lab.subject);
  addPair(Lab.UI.home);
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').id='whyAnswer';
  $('#quiz .qnext').setAttribute('aria-describedby','whyAnswer');
  $('#quiz .qtext').tabIndex=-1;
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt'))$('#quiz .qnext').focus();
    if(e.target.closest('.qnext'))$('#quiz .qtext').focus();
  });
  Lab.onLang(()=>{
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if(Lab.subject)$('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    if(topic)document.title=L(topic)+' · '+L(Lab.UI.home);
    zoom(); family(); draw();
  });
  run(playing);
});
})();
