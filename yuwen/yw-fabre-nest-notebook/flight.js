/* The plate is a reading aid. Coordinates and elapsed time are illustrative. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const art = $('#art');
const use = (id,x,y,scale=1,angle=0) => `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`;
const row = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const holes = [[-43,-29],[-21,-46],[6,-50],[33,-39],[50,-20],[23,-17],[-6,-24],[-22,-9]];
const sprig = row(8,i=>use('pair',0,-15*i,1-i*.06,i%2?7:-5)) + row(6,i=>use('petals',i%2?5:-5,-108-i*7,1-i*.08, i%2?25:-25));
art.innerHTML = `<svg viewBox="0 0 760 430" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a7d6d3"/><stop offset=".45" stop-color="#f9ecbf"/><stop offset="1" stop-color="#ecc48b"/></linearGradient>
<radialGradient id="sun"><stop offset=".62" stop-color="#fffbd6"/><stop offset=".64" stop-color="#fff3c4" stop-opacity=".72"/><stop offset="1" stop-color="#fff0b6" stop-opacity="0"/></radialGradient>
<linearGradient id="soil" x2=".15" y2="1"><stop stop-color="#d2af72"/><stop offset=".54" stop-color="#f9dfad"/><stop offset="1" stop-color="#d6a370"/></linearGradient>
<linearGradient id="stone" x1=".25" y1="0" x2=".6" y2="1"><stop stop-color="#fff5d6"/><stop offset=".32" stop-color="#ded8c0"/><stop offset=".78" stop-color="#adaba4"/><stop offset="1" stop-color="#747577"/></linearGradient>
<linearGradient id="clay"><stop stop-color="#8e4c32"/><stop offset=".23" stop-color="#ecae69"/><stop offset=".64" stop-color="#bc7148"/><stop offset="1" stop-color="#784131"/></linearGradient>
<linearGradient id="wing" x2=".3" y2="1"><stop stop-color="#463161"/><stop offset=".5" stop-color="#9485d0"/><stop offset=".81" stop-color="#69588e"/><stop offset="1" stop-color="#3c3256"/></linearGradient>
<radialGradient id="velvet" cx=".35" cy=".28" r=".7"><stop stop-color="#606079"/><stop offset=".5" stop-color="#312d40"/><stop offset="1" stop-color="#171421"/></radialGradient>
<pattern id="grain" patternUnits="userSpaceOnUse" width="47" height="31"><path stroke="#73442c" stroke-width="1.4" stroke-linecap="round" d="M8 12h2m20 6h1m-6 9h4M43 5h1M1 26h1M13 3h1"/><path stroke="#fff9ce" stroke-width="2" d="M16 19h4M34 4h1M4 5h3M42 25h2"/></pattern>
<g id="tree"><path d="M0 5q-16 -7 0 -79Q18 -16 0 5" fill="#456660"/><path d="M0 5v-72q-19 69 0 72" fill="#64826a"/></g>
<g id="pair"><path d="M0 2Q-22 1 -23 -14Q-6 -14 0 2M0 0Q10 -18 24 -15Q22 -4 0 0" fill="#4c7659"/><path d="M-20 -12L0 0L20 -13" stroke="#a5b87e" fill="none" stroke-width="1.3"/></g>
<g id="petals"><path fill="#86608e" d="M0 8Q-22 0 -6 -6Q-3 -22 6 -8Q22 0 0 8"/><path fill="#d8b3ca" d="M0 4Q-9 -5 0 -9Q10 -5 0 4"/><circle cy="4" r="3" fill="#ffd577"/></g>
<g id="thyme"><path d="M0 0V-145" stroke="#506947" stroke-width="3"/>${sprig}</g>
<g id="broom"><path d="M0 0Q5 -57 0 -125" stroke="#61703c" fill="none" stroke-width="3"/>
${row(6,i=>`<g transform="translate(2 ${-20-i*20}) scale(${i%2?-1:1} 1)"><path d="M0 0Q-24 -1 -24 -17Q-5 -19 0 0" fill="#78824a"/><path d="M0 0C23 -5 35 -32 19 -35Q5 -38 8 -17Q-9 -24 0 0" fill="#f4ae25"/><path d="M9 -16Q12 -37 22 -28Q28 -22 9 -16" fill="#ffdc58"/></g>`)}
</g>
<g id="chip"><path fill="#9e6b4a" d="M-8 0l4 -6 10 1 4 5 -3 4 -13 1z"/><path fill="#efcb96" d="M-8 0l4 -6 10 1 2 3 -7 3z"/></g>
<g id="base">
<path d="M-106 5C-116 -18 -67 -39 -13 -36S84 -40 104 -5C122 27 66 42 -4 40S-96 31 -106 5" fill="url(#stone)" stroke="#675b53" stroke-width="2"/>
<path d="M-101 -4Q-38 29 19 14T100 -10M-91 16Q-23 45 54 23" fill="none" stroke="#fff2cc" stroke-width="3" opacity=".5"/>
<ellipse rx="67" ry="17" cy="-10" fill="#6b5148" opacity=".5"/>
</g>
<g id="cell">
<path d="M-31 -7Q-25 -29 -27 -68Q0 -83 26 -68L32 -9Q13 6 -31 -7" fill="url(#clay)" stroke="#79432d" stroke-width="2.5"/>
${row(4,i=>row(3,j=>use('chip',j*18-19+i%2*5,-13-i*14,.8+((i+j)%3)*.14, i*35+j*14)))}
<ellipse cy="-68" rx="27" ry="11" fill="#522e27" stroke="#d88b52" stroke-width="5"/>
<path d="M-26 -70Q-5 -86 24 -70" stroke="#ffcf8a" stroke-width="3" fill="none"/>
</g>
<g id="dome">
<path d="M-70 -12Q-64 -68 -2 -67Q61 -68 71 -12Q24 12 -70 -12" fill="url(#clay)" stroke="#773f2e" stroke-width="2"/>
<path d="M-70 -12Q-64 -68 -2 -67Q61 -68 71 -12Q24 12 -70 -12" fill="url(#grain)" opacity=".6"/>
${holes.map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="7.5" fill="#482921" stroke="#f0b06e" stroke-width="2.5"/>`).join('')}
</g>
<g id="w"><path d="M-1 1C-7 -22 -50 -52 -68 -44Q-85 -21 -1 1Z" fill="url(#wing)" fill-opacity=".83" stroke="#382845" stroke-width="1.8"/><path d="M-2 0L-42 -28L-68 -42M-26 -16L-54 -17M-42 -28L-38 -39M-46 -18L-64 -26L-61 -38" stroke="#dcd4ef" stroke-width="1" fill="none"/></g>
<g id="insect">
<g stroke="#201928" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"><path d="M-5 3l-18 16 -18 4M4 9l-8 15 -11 2M10 7l17 13 11 -4" transform="translate(4 -4)"/><path d="M-5 3l-18 16 -18 4M4 9l-8 15 -11 2M10 7l17 13 11 -4"/></g>
<path d="M-10 0C-16 -24 -58 -11 -61 0Q-43 16 -18 10Z" fill="url(#velvet)"/>
<path d="M-46 -9q-5 9 1 17M-36 -12q-7 11 0 22M-25 -11q-5 11 0 21" fill="none" stroke="#80758c" stroke-width="1.6"/>
<ellipse rx="19" ry="17" fill="url(#velvet)"/>
<path stroke="#1d1726" stroke-width="1.8" d="M27 -9Q36 -27 48 -20M29 -6Q46 -18 53 -13" fill="none"/>
<ellipse cx="24" cy="-2" rx="14" ry="15" fill="url(#velvet)"/>
<ellipse cx="27" cy="-4" rx="6" ry="9" fill="#0f1020" stroke="#6b7084"/>
<circle cx="29" cy="-8" r="2" fill="#fff"/>
</g>
</defs>
<rect width="760" height="430" fill="url(#sky)"/>
<circle cx="602" cy="90" r="90" fill="url(#sun)"/>
<path d="M0 130L92 107 161 125 254 91 305 102 367 84 431 107 471 102 630 143 760 111V250H0" fill="#9fb8aa"/>
<path d="M0 145Q114 97 285 162Q441 198 599 143T760 130V250H0" fill="#779783"/>
<path d="M0 189Q174 119 345 167T760 152V240H0" fill="#acb172"/>
<path d="M0 168Q130 205 304 177T760 183V239H0" fill="#d8be70"/>
${[44,66,93,103,630,661,680,719].map((x,i)=>use('tree',x,181+Math.sin(i)*7,.55+(i%3)*.36)).join('')}
<path d="M0 217Q180 178 365 207T760 197V430H0" fill="url(#soil)"/>
<path d="M0 217Q180 178 365 207T760 197V430H0" fill="url(#grain)" opacity=".32"/>
${row(41,i=>use('chip',15+i*91%739,216+i*67%211,.35+i%5*.15,i%2*12))}
${row(6,i=>use('thyme',i*10,340+i*17,1+i%3*.25,-15+i*10))}
${row(5,i=>use('broom',738-i*14,340+i*25,1+i%2*.45,12-i*11))}
<ellipse cx="237" cy="305" rx="121" ry="53" fill="#fff3ce" fill-opacity=".48" stroke="#704230" stroke-width="3.5" stroke-dasharray="9 7"/>
<g id="nestA"><use href="#base"/><use href="#cell" y="-7"/><g id="foodA" fill="#ffbc3a"><ellipse cy="-73" rx="14" ry="4"/></g></g>
<g id="nestB"><use href="#base"/><use href="#dome" y="-6"/><g id="foodB"><ellipse cx="23" cy="-22" rx="7" ry="3.5" fill="#ffbc3a"/></g></g>
<path id="trail" fill="none" stroke="#4a3749" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 10"/>
<g id="fly">
<use id="farWing" href="#w"/>
<path id="pollen" d="M-11 2Q-16 24 -46 10Q-66 5 -50 -3" fill="#e4a437"/>
<use href="#insect"/><use id="nearWing" href="#w"/>
</g>
</svg><span class="location"></span><span class="other"></span>`;
const o = (en,zh)=>({en,zh});
const copy = [
 [o('I  /  The Mason-Bees','第一章  /  石蜂'),o('A cup of clay','卵石上的小泥杯'),
 o('A cell is one room in the nest. Fabre describes walls 2–3 cm high. Gravel studs the outside. The bee lines the inside with plain mortar.','巢室是巢里的一个小房间。法布尔写它高约二至三厘米。外壁嵌着碎石，内壁只抹一层不掺碎石的泥浆。'),
 o('The bee has built a cell on a rounded pebble.','石蜂在圆卵石上砌好了一个巢室。'),
 o('She returns carrying honey and pollen. The stone stays put.','蜂带着蜜和花粉飞回来。石头还在原处。'),
 o('She enters head first to leave honey.','它先把头探进巢室，吐出蜜。'),
 o('She backs in to brush pollen from her belly. The cell now holds food.','它又倒着进去，刷下腹部的花粉。巢室里有了食物。')],
 [o('III  /  Exchanging the Nests','第三章  /  交换蜂巢'),o('The mark left by the pebble','移走卵石后留下的印子'),
 o('Fabre moves the pebble two yards (about 1.83 m). The cell, a little room made of mud, stays intact. Only the location changes.','法布尔把卵石搬了两码，约合1.83米。石头上的泥房间叫巢室。巢室完好，变的只是地点。'),
 o('While the bee is away, Fabre shifts the pebble with its nest.','趁蜂外出，法布尔连石带巢一起搬。'),
 o('She flies straight to the place the stone occupied.','蜂径直飞向原先放石头的地方。'),
 o('She hovers, lands on the bare patch and takes off again.','它在空地上方悬停，落地，又飞开。'),
 o('She comes back and searches the same patch again.','它飞回来，又在同一块地上寻找。')],
 [o('III  /  Exchanging the Nests','第三章  /  交换蜂巢'),o('Swapping a single cell and an eight-opening nest','单室新巢和八孔旧巢互换'),
 o('The nests were less than three feet apart. Both bees were storing food. A gold dot marks each cell with food.','两巢相距不到三英尺，也就是不到一米。两只蜂都在储粮。金点标出已有食物的巢室。'),
 o('Fabre trades a single new cell for an old dome with eight openings.','法布尔把一个新巢室和有八个孔的旧巢对调。'),
 o('The bee from the single cell returns to her usual spot.','原来只有一个巢室的蜂飞回了老地方。'),
 o('She inspects cells one by one in the unfamiliar dome.','它在陌生的圆顶巢里逐个探查巢室。'),
 o('She finds a cell with food and keeps stocking it in the other bee’s nest.','它找到已有食物的巢室，继续在别的蜂的巢里储粮。')]
];
const ui = [o('Play','播放'),o('Pause','暂停'),o('Rewind','倒回'),o('Original site','原址'),o('Moved nest','移走的巢'),o('Single cell','单个巢室'),o('Hide comparison','收起比较'),o('Compare side by side','并排比较')];
// Each stop holds an illustration inside its caption's time interval.
const beats=[
 [[0,.06,o('Cell','巢室')],[.23,.45,o('Return','飞回')],[.59,.67,o('Honey','吐蜜')],[.78,.87,o('Pollen','刷花粉')]],
 [[0,.12,o('Move','移巢')],[.23,.49,o('Return','飞回')],[.57,.71,o('Land','落地')],[.81,1,o('Search','再找')]],
 [[0,.13,o('Swap','换巢')],[.23,.48,o('Return','飞回')],[.56,.72,o('Inspect','探查')],[.81,.92,o('Store','储粮')]]
];
const summaries = [
 o('The bee returns to her usual spot and adds food to her own nest. Compare this with the next two scenes.','蜂回到原地，往自己的巢里储粮。后两幕可以跟这种情形对照。'),
 o('After the nest is moved, the bee searches the old spot. In a one-yard move she visits the stone but leaves the work unfinished.','移巢后，蜂仍在原地寻找。另一次只搬了一码，蜂去过那块石头，却没接着干活。'),
 o('The bee returns to her usual spot and keeps storing food in the replacement nest. The swap suggests that the place helps her get back. The exact cue is still unknown.','蜂回到原地，在换来的巢里继续储粮。从这次换巢可以推想，原来的地点有助于它归巢。具体靠什么线索，还不知道。')
];
Lab.readAll(()=>[...copy.flat(),...ui,...summaries,...beats.flat().map(b=>b[2])].flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
const L=Lab.L, reduce=matchMedia('(prefers-reduced-motion: reduce)');
let scene=1, t=reduce.matches?1:0, playing=!reduce.matches, last=0, frame=0, phase=-1;
const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
const tracks=[
 [[0,91,148,15],[.23,109,112,-5],[.42,161,86,-6],[.6,218,193,54],[.67,232,211,75],[.74,223,164,15],[.82,241,178,-75],[.91,241,176,-75],[1,314,139,-12]],
 [[0,91,148,15],[.23,109,112,-5],[.42,161,86,-6],[.58,250,219,15],[.63,249,223,6],[.71,221,280,6],[.74,263,279,2],[.81,402,96,-17],[.87,333,116,8],[.94,175,215,10],[1,242,277,7]],
 [[0,91,148,15],[.23,109,112,-5],[.42,161,86,-6],[.59,181,246,58],[.66,208,230,71],[.72,234,230,70],[.81,253,252,75],[.88,266,226,-68],[.92,266,232,-85],[1,363,133,-14]]
];
function position(x) {
 const points=tracks[scene];
 let i=1;
 while(i<points.length-1 && x>points[i][0])i++;
 const a=points[i-1],b=points[i],u=ease((x-a[0])/(b[0]-a[0]));
 return a.slice(1).map((v,k)=>v+(b[k+1]-v)*u);
}
const at=(id,v)=>$(id).setAttribute('transform',v);
function draw(){
 const d=scene===0?0:ease(t/.23), x=284*d, lift=d===1?0:Math.sin(Math.PI*d);
 at('#nestA',`translate(${237+x} ${305-97*lift})`);
 at('#nestB',`translate(${521-x} ${305+39*lift})`);
 $('#nestB').style.display=scene===2?'':'none';
 const delivered=ease((t-(scene===0 ? .82 : .9))/.06);
 $('#pollen').style.opacity=scene===1?1:1-delivered;
 $('#foodA').style.opacity=scene===0 ? ease((t-.64)/.04) : scene===2 ? .8 : 0;
 $('#foodB').style.opacity=.5+.5*delivered;
 const [bx,by,a]=position(t);
 at('#fly',`translate(${bx} ${by}) rotate(${a}) scale(${scene===1 && t>.81 && t<.94?-1:1} 1)`);
 const flap=reduce.matches?0:Math.sin(t*242)*14;
 at('#nearWing',`rotate(${flap})`);at('#farWing',`rotate(${40+flap*.6})`);
 let path='';
 for(let i=0;i<=36;i++){
   const [u,v]=position(t-.19+i*.19/36);
   path+=(i?'L':'M')+u.toFixed(1)+' '+v.toFixed(1);
 }
 $('#trail').setAttribute('d',path);
 const f=beats[scene].reduce((current,[start],i)=>t>=start?i:current,0);
 $('.other').hidden=scene===0||t<.23;
 if(f!==phase){
   phase=f;
   document.querySelectorAll('#beats button').forEach((b,i)=>b.setAttribute('aria-current',i===f?'step':'false'));
   $('#action').textContent=L(copy[scene][3+f]);
   art.setAttribute('aria-label',L(copy[scene][1])+' · '+L(copy[scene][3+f]));
 }
 const pct=Math.floor(t*100+1e-6);
 if(+$('#scrub').value!==pct)$('#scrub').value=pct;
 if($('#percent').value!==pct+'%')$('#percent').value=pct+'%';
}
function tick(now){
 if(!playing)return;
 if(last)t=Math.min(1,t+Math.min(80,now-last)/9000);
 last=now; draw();
 if(t>=1) run(false);
 else frame=requestAnimationFrame(tick);
}
function run(go){
 cancelAnimationFrame(frame);last=0;playing=go;
 $('#play').textContent=L(ui[go?1:t>=1?2:0]);
 if(go)frame=requestAnimationFrame(tick);
}
// Reuse the field plate's symbols without copying its IDs or changing the live scene.
function sketch(i){
 const nest=(x,shape)=>use('base',x,207)+use(shape,x,200);
 return `<svg viewBox="0 0 560 280" aria-hidden="true">
 <rect width="560" height="280" rx="16" fill="#f5deb4"/>
 <ellipse cx="149" cy="207" rx="121" ry="53" fill="#fff3ce" stroke="#704230" stroke-width="4" stroke-dasharray="9 7"/>
 ${i!==1?nest(149,i===0?'cell':'dome'):''}
 ${i!==0?nest(414,'cell'):''}
 <path d="M450 52Q250 6 177 ${i===1?178:83}" stroke="#64484c" stroke-width="4" stroke-dasharray="6 8" fill="none"/>
 <g transform="translate(159 ${i===1?183:94}) scale(-1 1)">${use('w',0,0,1,38)}${use('insect',0,0)}${use('w',0,0)}</g>
 </svg>`;
}
function render(){
 phase=-1;
 $('#beats').innerHTML=beats[scene].map(([,,label])=>`<button>${L(label)}</button>`).join('');
 document.querySelectorAll('#beats button').forEach((b,i)=>b.onclick=()=>seek(beats[scene][i][1]));
 document.querySelectorAll('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',i===scene));
 ['#folio','#sceneTitle','#clue'].forEach((id,i)=>$(id).textContent=L(copy[scene][i]));
 $('.location').textContent=L(ui[3]);$('.other').textContent=L(ui[scene===1?4:5]);
 $('#comparison').innerHTML=summaries.map((s,i)=>`<article>${sketch(i)}<h3>${L(copy[i][1])}</h3><p>${L(s)}</p></article>`).join('');
 $('#compare').textContent=L(ui[$('#comparison').hidden?7:6]);
 draw();run(playing);
}
function start(i,replay=false){
 scene=i;t=reduce.matches&&!replay?1:0;playing=replay||!reduce.matches;render();
}
document.querySelectorAll('[data-scene]').forEach((b,i)=>b.onclick=()=>start(i));
$('#replay').onclick=()=>start(scene,true);
$('#reset').onclick=()=>{ $('#comparison').hidden=true; $('#compare').setAttribute('aria-expanded','false'); start(1); };
$('#play').onclick=()=>{
 if(t>=1){t=0;draw();run(false)}
 else run(!playing);
};
function seek(value){t=value;draw();run(false)}
const scrub=$('#scrub');
let original=null;
scrub.addEventListener('pointerdown',e=>{
 if(original || e.button!==0 || !e.isPrimary)return;
 original={id:e.pointerId,t,playing};
 run(false);
});
function cancelScrub(e){
 if(!original || (e.pointerId!=null && e.pointerId!==original.id))return;
 const before=original;
 original=null;
 t=before.t;draw();run(before.playing);
}
window.addEventListener('pointerup',e=>{if(original?.id===e.pointerId)original=null},true);
window.addEventListener('pointercancel',cancelScrub,true);
scrub.addEventListener('lostpointercapture',cancelScrub);
window.addEventListener('blur',cancelScrub);
scrub.oninput=()=>seek(+scrub.value/100);
// A different control supersedes any gesture still in progress.
document.addEventListener('click',e=>{if(e.target!==scrub)original=null},true);
$('#compare').onclick=()=>{
 const box=$('#comparison');box.hidden=!box.hidden;
 $('#compare').setAttribute('aria-expanded',!box.hidden);
 $('#compare').textContent=L(ui[box.hidden?7:6]);
};
reduce.addEventListener('change',()=>{if(reduce.matches){original=null;run(false)}});
Lab.onLang(render);
})();
