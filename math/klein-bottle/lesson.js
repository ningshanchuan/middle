/* State and bilingual controls. Live numbers never enter the recording pool. */
(()=>{'use strict';
 const $=id=>document.getElementById(id),G=KleinGeometry,pool=[];
 const B=(en,zh)=>{const s={en,zh};pool.push(s);return s;},L=s=>Lab.L(s),put=(id,s)=>{const e=$(id),t=L(s);if(e.textContent!==t)e.textContent=t;};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const S=window.KleinState={hero:{lap:0,run:!reduced.matches,show:false},sheet:{kind:'klein',p:reduced.matches?1:0,run:!reduced.matches},four:0,cut:{gap:0,run:false,edge:0,path:0,trace:false,half:0},world:'klein',lit:new Array(96).fill(0),ship:{x:.25,y:.55,flip:false},stars:[],map:0,demo:false,held:null,flash:0,notice:0};
 const PLAY=B('Play','播放'),PAUSE=B('Pause','暂停');
 const CONSTRUCT=B('Play construction','播放制作过程');
 const TRACE=B('Play both traces','播放描边与行走');
 const routes={klein:B('The demo crosses the top. One quarter across joins three quarters across the bottom.','演示从上边飞出去。上边四分之一处，接到下边四分之三处。'),mobius:B('The demo crosses the top, and the R comes back mirrored, just as in Klein world. “Follow the edge” flies along the left side for two laps.','演示从上边飞出去，R 变成镜像回来，和克莱因世界一样。“沿着边飞”会从左边出发，贴着边飞两圈。'),torus:B('The demo crosses the top. One quarter across joins one quarter across the bottom. R stays unchanged.','演示从上边飞出去。上边四分之一处，接到下边四分之一处。R 保持原样。')};
 const WALK1=B('First lap: the firefly starts on the outside of the round body.','第一圈：萤火虫从圆肚子的外面出发。'),WALK2=B('Second lap: now it walks on the inside of the same glass.','第二圈：现在它走在同一片玻璃的里面。');
 const reasons={ring:B('No twist: the ring has two separate edges, one on each rim.','没有扭转：纸环有两条分开的边，一边一条。'),mobius:B('The arrows point opposite ways, so one end needs a half twist before it is glued. Look at the join: the blue-green side runs straight into the gold side. The strip has only one side and one edge.','两边的箭头方向相反，所以要先把一端扭半圈再粘。看接缝处：青绿色的一面直接连到了金色的一面。这条带子只有一个面、一条边。'),torus:B('The arrows on the two ends already match, so the tube simply bends round and closes.','管子两端的箭头本来就对得上，弯过来接上就行。'),klein:B('The arrows on the two ends point opposite ways. To match them, the neck goes through the side and meets the base from inside.','管子两端的箭头方向相反。要让它们对上，瓶颈得穿过侧面，从里面接到瓶底。')};
 const stages=[B('Flat sheet','平片'),B('Rolling into a tube','卷成管'),B('Bending the tube','弯曲管子'),B('Joined','粘合完成')];
 const labels={left:B('LEFT ↔ RIGHT','左右相通'),sides:B('LEFT AND RIGHT: REAL EDGES','左右是真正的边，飞不出去'),bump:B('This side is a real edge, so the ship stops here. Fly up or down along it.','这里是真正的边，飞船只能停下。沿着它往上或往下飞试试。'),edgeDone:B('The whole edge is lit. Left and right turned out to be one edge!','整条边都亮了。原来左边和右边是同一条边！'),topK:B('TOP → MIRROR → BOTTOM','上边 → 镜像 → 下边'),topT:B('TOP ↔ BOTTOM','上下同向相通'),flip:B('Mirrored R','镜像 R'),normal:B('Usual R','原样 R'),need:B('Flipped ship','翻面后收集'),complete:B('All four collected. Try another map, or visit another world.','四颗都收集到了。换张星图，或去另一个世界看看。'),needFlip:B('This outlined star needs the mirrored R. Cross the top or bottom once.','这颗空心星需要镜像 R。先跨过一次上边或下边。'),crossK:B('Across the join: left and right exchanged.','跨过接缝：左右交换了。'),crossT:B('Across the join: left and right stayed the same.','跨过接缝：左右保持原样。'),road:B('One road rises above the other','一条路从另一条上方经过'),flat:B('Both roads share the crossing','两条路在交叉处相遇'),body:B('○ Body','○ 瓶身'),neck:B('+ Neck','＋ 瓶颈'),fourSame:B('Same place in the fourth direction: the two parts meet.','在第四个方向上位置相同：两部分碰在一起。'),fourApart:B('Different places in the fourth direction: the two parts do not touch.','在第四个方向上位置不同：两部分没有碰到。')};
 const quiz=[
 [B('How many edges does a mathematical Klein bottle have?','数学上的克莱因瓶有几条边？'),[B('None','没有边'),B('One','一条'),B('Two','两条')],0,B('Both pairs of square edges are joined. No free edge remains. The crossing is not an edge.','方片的两对边都已粘合，没有留下自由边。自交线也不是边。')],
 [B('A ship crosses the top of Klein world once. What changes?','飞船跨过克莱因世界的上边一次，什么发生变化？'),[B('Only its speed','只有速度'),B('Its left-right pattern is mirrored','左右图案成为镜像'),B('Its size','大小')],1,B('The top joins the bottom in reverse. A quarter across becomes three quarters; R is mirrored.','上下边反向接合。四分之一处接到四分之三处，R 也成为镜像。')],
 [B('What happens after crossing that join twice?','跨过这条接缝两次后，会怎样？'),[B('The ship vanishes','飞船消失'),B('Its left-right pattern is restored','左右图案复原'),B('It keeps only one wing','只剩一片机翼')],1,B('One reflection swaps left and right. A second reflection swaps them back.','第一次反射交换左右，第二次把左右交换回来。')],
 [B('Which world preserves R on every trip around it?','在哪个世界里绕行，R 总保持原样？'),[B('Klein world','克莱因世界'),B('Möbius world','莫比乌斯世界'),B('Torus world','环面世界')],2,B('In torus world, both joins keep left and right as they are. In Klein world and Möbius world, crossing the top or bottom mirrors the R.','环面世界的两处接缝都不改变左右。在克莱因世界和莫比乌斯世界，跨过上边或下边，R 就成了镜像。')],
 [B('In Möbius world you fly up along the left side and go over the top. Where do you come back?','在莫比乌斯世界，你贴着左边往上飞，从上边飞出去。你会从哪里回来？'),[B('Along the left side','贴着左边'),B('In the middle','在正中间'),B('Along the right side','贴着右边')],2,B('The join swaps left and right, so the left side continues into the right side. The two sides are one long edge.','接缝交换了左右，所以左边接着右边。两边连成了一条长长的边。')],
 [B('You cut a Klein bottle straight down the middle. What do you get?','把克莱因瓶从正中间竖着切开，会得到什么？'),[B('Two mirror-image Möbius strips','两条互为镜像的莫比乌斯带'),B('Two spheres','两个球'),B('One ordinary ring','一个普通环')],0,B('Each half has a half twist. Its two cut lines join into one long edge, and it has only one side.','每一半都扭了半圈。两段剪口连成一条长边，带子只有一个面。')],
 [B('In four dimensions, what keeps the neck and the side apart?','在四维空间里，是什么让瓶颈和瓶壁碰不到一起？'),[B('Thicker glass','更厚的玻璃'),B('Different places in the fourth direction','在第四个方向上的位置不同'),B('Their names','各自的名字')],1,B('Two points with different fourth numbers are different points, even if the other three match. The colours only show that difference.','前三个数相同，第四个数不同，就是两个不同的点。颜色只是用来表示这个差别。')],
 [B('Why can a real glass model hold some water?','真实玻璃模型为什么能盛一些水？'),[B('Mathematical surfaces have thick walls','数学曲面有厚壁'),B('Water has four spatial directions','水有四个空间方向'),B('Its glass is solid and sealed around the neck','玻璃是实在的，瓶颈周围也封好了')],2,B('The tube goes through a hole in the side, and the glass is sealed around it. Water collects in the round body, around the tube.','管子从侧面的孔穿过去，周围的玻璃封好了。水就积在圆肚子里、管子的周围。')],
 [B('Which map-colouring statement is correct?','哪项地图染色结论正确？'),[B('Every torus map needs seven colours','每张环面地图都要七色'),B('Six colours suffice for every Klein-bottle map','每张克莱因瓶地图至多需六色'),B('Only point contacts require different colours','只有点接触才需不同颜色')],1,B('Franklin proved the six-colour upper limit in 1934. Some torus maps need seven; many need fewer.','富兰克林在 1934 年证明了六色上限。环面有些地图需七色，许多地图用得更少。')]
 ].map(([q,options,answer,explain])=>({q,options,answer,explain}));
 const invalidate=()=>window.KleinView?.invalidate();
 function newMap(){
  const maps=[[[.2,.3],[.73,.25],[.48,.6],[.75,.78]],[[.82,.22],[.23,.72],[.6,.46],[.25,.8]],[[.15,.8],[.8,.6],[.52,.25],[.7,.15]]];
  S.stars=maps[S.map%maps.length].map(([x,y],i)=>({x,y,flip:i===3,got:false}));S.ship={x:.25,y:.55,flip:false};S.demo=false;S.held=null;S.notice=0;S.flash=0;S.lit.fill(0);refresh();drawGame();invalidate();
 }
 function move(dx,dy){
  // Short steps, so a fast drag neither jumps over a star nor leaves gaps in the lit edge.
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/.02));
  for(let i=0;i<steps;i++)step(dx/steps,dy/steps);
  drawGame();refreshGame();invalidate();
 }
 function step(dx,dy){
  S.ship.x+=dx;S.ship.y+=dy;const n=G.wrap(S.ship,S.world);
  if(n){S.flash=1;S.notice=S.world==='torus'?2:S.lit.every(Boolean)?5:1;}
  else if(S.ship.bump&&!S.lit.every(Boolean))S.notice=4;
  if(S.world==='mobius'&&(S.ship.x<.05||S.ship.x>.95)&&!S.lit.every(Boolean)){
   const side=S.ship.x>.5?48:0;for(let i=0;i<48;i++)if(Math.abs((i+.5)/48-S.ship.y)<.03)S.lit[side+i]=1;
   if(S.lit.every(Boolean))S.notice=5;
  }
  for(const star of S.stars){if(star.got||Math.hypot(S.ship.x-star.x,S.ship.y-star.y)>.052)continue;
   if(star.flip&&S.world!=='torus'&&!S.ship.flip){S.notice=3;continue;}star.got=true;
  }
 }
 // Lit stretches of the strip's edge as [from, to, side]; the 3D view draws the same ones.
 window.KleinLit=()=>{const out=[];for(const side of [0,1])for(let i=0;i<48;i++){if(!S.lit[side*48+i])continue;const a=i;while(i<48&&S.lit[side*48+i])i++;out.push([a/48,i/48,side]);}return out;};
 function refreshGame(){
  const count=S.stars.filter(x=>x.got).length,normal=L(S.ship.flip?labels.flip:labels.normal);
  const note=S.notice?L([null,labels.crossK,labels.crossT,labels.needFlip,labels.bump,labels.edgeDone][S.notice]):'',lit=Math.round(S.lit.reduce((a,b)=>a+b,0)/.96);
  const tail=(S.world==='mobius'?(Lab.lang==='zh'?`边亮了 ${lit}%`:`edge lit ${lit}%`)+(count===4||note?' · ':''):'')+(S.notice===5?note:count===4?L(labels.complete):note);
  const text=Lab.lang==='zh'?`${count} / 4 颗星 · ${normal}${tail?' · '+tail:''}`:`${count} / 4 stars · ${normal}${tail?' · '+tail:''}`;
  if($('game-read').textContent!==text)$('game-read').textContent=text;
 }
 function refresh(){
  put('kb-hero-play',S.hero.run?PAUSE:PLAY);$('walk').value=S.hero.lap;
  $('walk-value').textContent=Lab.lang==='zh'?`${S.hero.lap.toFixed(2)} 圈`:`${S.hero.lap.toFixed(2)} laps`;
  put('walk-state',S.hero.lap<1?WALK1:WALK2);
  $('bend').value=S.sheet.p;const k=S.sheet.p===1?3:S.sheet.p<.01?0:S.sheet.p<.48?1:2;
  const stage=(S.sheet.kind==='ring'||S.sheet.kind==='mobius')&&k===1?BendWord:stages[k];
  $('bend-value').textContent=`${Math.round(S.sheet.p*100)}% · ${L(stage)}`;
  put('shape-reason',reasons[S.sheet.kind]);$('cut-gap').value=S.cut.gap;$('kb-cut-value').textContent=`${Math.round(S.cut.gap*100)}%`;
  put('bend-play',S.sheet.run?PAUSE:CONSTRUCT);put('trace-show',S.cut.trace?PAUSE:TRACE);put('route-reason',routes[S.world]);$('cut-half').setAttribute('aria-pressed',S.cut.half===1);
  $('edge-trace').value=S.cut.edge;$('edge-value').textContent=`${Math.round(S.cut.edge*100)}%`;
  $('surface-trace').value=S.cut.path;$('surface-value').textContent=Lab.lang==='zh'?`${S.cut.path.toFixed(2)} 圈`:`${S.cut.path.toFixed(2)} laps`;
  $('four-value').textContent=S.four.toFixed(2);put('four-state',S.four===0?labels.fourSame:labels.fourApart);$('world-klein').setAttribute('aria-pressed',S.world==='klein');$('world-torus').setAttribute('aria-pressed',S.world==='torus');$('world-mobius').setAttribute('aria-pressed',S.world==='mobius');$('game-edge').hidden=S.world!=='mobius';refreshGame();
 }
 const BendWord=B('Bending','弯曲');
 function edgeMap(){
  const k=S.sheet.kind,all=k==='torus'||k==='klein',flip=k==='mobius'||k==='klein';
  const arrow=(x,y,right,color)=>`<path d="M${x+(right?0:45)} ${y}h${right?45:-45}m${right?-9:9} -6l${right?9:-9} 6 ${right?-9:9} 6" stroke="${color}" stroke-width="3" fill="none"/>`;
  $('edge-map').innerHTML=`<rect x="40" y="25" width="220" height="100" rx="3" fill="#62aeb318" stroke="currentColor" opacity=".4"/><path d="M40 25H260M40 125H260" stroke="#c68c47" stroke-width="4"/><path d="M40 25V125M260 25V125" stroke="${all?'#3296a0':'#a1a7ad'}" stroke-width="4"/>${arrow(120,25,true,'#c68c47')}${arrow(120,125,!flip,'#c68c47')}${all?'<path d="M40 100V55l-6 9m6-9 6 9M260 100V55l-6 9m6-9 6 9" fill="none" stroke="#3296a0" stroke-width="3"/>':''}`;
 }
 function setupCanvas(id){const e=$(id),r=e.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5),w=r.width,h=r.height;if(!w||!h)return null;if(e.width!==Math.round(w*d)||e.height!==Math.round(h*d)){e.width=Math.round(w*d);e.height=Math.round(h*d);}const c=e.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,w,h};}
 let gridTile=null;
 function starPath(c,x,y,r){c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.43:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();}
 function drawGame(){
  const a=setupCanvas('game');if(!a)return;const {c,w,h}=a,ox=29,oy=52,ww=w-58,hh=h-95;
  c.fillStyle='#10242e';c.fillRect(0,0,w,h);
  if(!gridTile){gridTile=document.createElement('canvas');gridTile.width=gridTile.height=36;const g=gridTile.getContext('2d');g.strokeStyle='#82c4c615';g.strokeRect(.5,.5,35.5,35.5);g.fillStyle='#a2d4d944';g.fillRect(17,17,2,2);}
  c.fillStyle=c.createPattern(gridTile,'repeat');c.fillRect(ox,oy,ww,hh);
  c.lineWidth=2;c.strokeStyle='#439ba3';c.strokeRect(ox,oy,ww,hh);
  if(S.world==='mobius'){c.lineCap='butt';for(const x of [ox,ox+ww]){c.lineWidth=6;c.strokeStyle='#a8607c';c.beginPath();c.moveTo(x,oy);c.lineTo(x,oy+hh);c.stroke();}for(const [a,b,side] of window.KleinLit()){c.lineWidth=9;c.strokeStyle='#ff9dbb';c.beginPath();c.moveTo(ox+side*ww,oy+a*hh);c.lineTo(ox+side*ww,oy+b*hh);c.stroke();}c.lineWidth=2;}
  c.strokeStyle=S.world==='torus'?'#439ba3':'#e2b15c';
  for(const yy of [oy,oy+hh]){c.beginPath();c.moveTo(ox,yy);c.lineTo(ox+ww,yy);c.stroke();for(const f of [.2,.5,.8]){const x=ox+ww*f,dir=yy===oy||S.world==='torus'?1:-1;c.beginPath();c.moveTo(x-dir*10,yy-5);c.lineTo(x,yy);c.lineTo(x-dir*10,yy+5);c.stroke();}}
  c.font='700 14px system-ui';c.fillStyle='#d8e8e8';c.textAlign='center';c.fillText(L(S.world==='torus'?labels.topT:labels.topK),w/2,27);c.font='14px system-ui';c.fillStyle='#a8cecf';c.fillText(L(S.world==='mobius'?labels.sides:labels.left),w/2,h-14);
  for(const s of S.stars){const x=ox+s.x*ww,y=oy+s.y*hh;starPath(c,x,y,13);c.lineWidth=2.5;c.strokeStyle=s.got?'#507477':'#f0c66c';c.fillStyle=s.got?'#35555c':s.flip&&S.world!=='torus'?'#10242e':'#f0c66c';c.fill();c.stroke();if(s.flip&&S.world!=='torus'&&!s.got){c.fillStyle='#f0cf86';c.font='14px system-ui';c.textAlign='center';c.fillText('↔',x,y+5);c.font='14px system-ui';const tx=Math.max(ox+55,Math.min(ox+ww-55,x));c.fillText(L(labels.need),tx,y-23);}}
  function ship(x,y,flip,alpha=1){c.save();c.translate(x,y);c.scale(flip?-1:1,1);c.globalAlpha=alpha;
   c.fillStyle='#8ac7d1';c.beginPath();c.moveTo(-9,7);c.lineTo(-24,17);c.lineTo(-20,-5);c.lineTo(-7,-13);c.fill();
   c.fillStyle='#edaa69';c.beginPath();c.moveTo(9,7);c.lineTo(24,17);c.lineTo(20,-5);c.lineTo(7,-13);c.fill();
   c.fillStyle='#e5f1e6';c.beginPath();c.moveTo(0,-27);c.quadraticCurveTo(14,-8,11,19);c.lineTo(-11,19);c.quadraticCurveTo(-14,-8,0,-27);c.fill();c.strokeStyle='#0c313b';c.lineWidth=1;c.stroke();
   c.fillStyle='#173c47';c.font='bold 17px system-ui';c.textAlign='center';c.fillText('R',0,10);c.fillStyle='#79bfc9';c.beginPath();c.ellipse(0,-11,5,7,0,0,G.T);c.fill();c.restore();
  }
  ship(ox+S.ship.x*ww,oy+S.ship.y*hh,S.ship.flip);
  if(S.flash>0){c.strokeStyle=`rgba(237,181,96,${S.flash})`;c.lineWidth=5;c.strokeRect(ox+3,oy+3,ww-6,hh-6);}
 }
 function drawRoad(){
  const a=setupCanvas('roads');if(!a)return;const {c,w,h}=a,t=+$('road-lift').value;c.clearRect(0,0,w,h);
  const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
  c.fillStyle=dark?'#162d3d':'#e6efed';c.fillRect(0,0,w,h);const cx=w/2,cy=h*.6,road=(pts,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.lineJoin='round';c.lineCap='butt';c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
  // The second road is one line on the ground; the slider adds a hump, and both ends stay on the ground.
  const rx=w*.42,ry=h*.24,line=lift=>Array.from({length:61},(_,i)=>{const s=i/30-1,q=Math.max(0,1-Math.abs(s)/.92),b=q*q*(3-2*q);return [cx+s*rx,cy+ry*-s-lift*b];}),up=h*.34*t,deck=line(up);
  if(t>.02)road(line(0),dark?'#0b1d2a88':'#8fa5a455',34);
  road([[0,cy-h*.1],[w,cy+h*.1]],'#3c8392',36);road([[0,cy-h*.1],[w,cy+h*.1]],'#d7e6e6',2);
  if(t>.02)for(const i of [19,41]){const [x,y]=deck[i],g=line(0)[i][1];c.strokeStyle='#688996';c.lineWidth=9;c.beginPath();c.moveTo(x,y);c.lineTo(x,g+4);c.stroke();}
  road(deck,'#a87840',36);road(deck.map(([x,y])=>[x,y-4]),'#ca9758',33);road(deck.map(([x,y])=>[x,y-4]),'#fff0c5',2);
  c.fillStyle=dark?'#d6e9ec':'#173946';c.font='14px system-ui';c.textAlign='center';c.fillText(L(t>.15?labels.road:labels.flat),cx,27);$('road-value').textContent=`${Math.round(t*100)}%`;
 }
 // Both water pictures are the middle slice of the same bottle surface as the 3D models.
 const sx=x=>(218+66*x).toFixed(1),sy=y=>(200-66*y).toFixed(1),trace=(v,a,b,out=0)=>Array.from({length:91},(_,i)=>{const u=(a+(b-a)*i/90)*G.T,p=G.point(u,v),q=G.point(u,v+Math.PI),d=Math.hypot(p[0]-q[0],p[1]-q[1])||1;return [p[0]+(p[0]-q[0])/d*out,p[1]+(p[1]-q[1])/d*out];}),path=pts=>'M'+pts.map(p=>sx(p[0])+' '+sy(p[1])).join('L'),tube=(a,b)=>path([...trace(0,a,b),...trace(Math.PI,a,b).reverse()])+'Z';
 function waterArt(){
  const body=tube(0,.5),back=tube(.5,1),walls=[path(trace(0,0,1)),path(trace(Math.PI,0,1))],gold=trace(Math.PI,.13,.93,.13),A=gold[0],Z=gold.at(-1);
  const dot=(p,n)=>`<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="11" fill="#c98324"/><text x="${sx(p[0])}" y="${+sy(p[1])+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${n}</text>`;
  $('water-glass').innerHTML=`<defs><clipPath id="basin"><path d="${body}"/></clipPath></defs><path d="${body}" fill="#62b5bb22"/><rect id="water-fill" x="0" y="310" width="400" height="0" fill="#49b2e6" opacity=".75" clip-path="url(#basin)"/><path d="${back}" style="fill:var(--surface)"/><path d="${back}" fill="#62b5bb22"/>${walls.map(d=>`<path d="${d}" fill="none" stroke="#3f8f99" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#b9e2e2" stroke-width="2.5"/>`).join('')}`;
  $('water-math').innerHTML=`<path d="${body}" fill="#62b5bb18"/><path d="${back}" fill="#62b5bb18"/>${walls.map(d=>`<path d="${d}" fill="none" stroke="#3f8f99" stroke-width="2"/>`).join('')}<path d="${path(gold)}" fill="none" stroke="#d3923a" stroke-width="3.5" stroke-dasharray="8 6"/>${dot(A,1)}${dot(Z,2)}`;
 }
 function water(){const v=+$('water-level').value,low=+sy(-1.72),top=+sy(1.8),y=low-(low-top)*v;if(!$('water-fill'))waterArt();$('water-fill').setAttribute('y',y);$('water-fill').setAttribute('height',low-y);$('water-value').textContent=`${Math.round(v*100)}%`;}
 let lastText=0;
 window.KleinTick=(id,dt)=>{
  let changed=false;
  if(id==='hero'&&S.hero.run){S.hero.lap+=dt/(S.hero.show?7.5:15);if(S.hero.lap>=2){S.hero.lap=2;S.hero.run=false;S.hero.show=false;}changed=true;}
  if(id==='sheet'&&S.sheet.run){S.sheet.p=Math.min(1,S.sheet.p+dt/8);if(S.sheet.p===1)S.sheet.run=false;changed=true;}
  if(id==='cut'){
   if(S.cut.run){S.cut.gap=Math.min(1,S.cut.gap+dt/3);if(S.cut.gap===1)S.cut.run=false;changed=true;}
   if(S.cut.trace){S.cut.gap=1;S.cut.edge=Math.min(1,S.cut.edge+dt/8);S.cut.path=Math.min(2,S.cut.path+dt/4);if(S.cut.edge===1&&S.cut.path===2)S.cut.trace=false;changed=true;}
  }
  if(id==='map'&&S.demo==='edge'){move(0,-dt*.28);changed=true;demoTime+=dt;if(demoTime>=7.6)S.demo=false;}
  else if(id==='map'&&S.demo){move(0,-dt*.16);changed=true;demoTime+=dt;if(demoTime>=3.2)S.demo=false;}
  if(id==='map'&&S.held){const m={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[S.held];move(m[0]*dt*.2,m[1]*dt*.2);changed=true;}
  if(id==='map'&&S.flash>0){S.flash=Math.max(0,S.flash-dt*.6);drawGame();changed=true;}
  if(changed&&performance.now()-lastText>130){refresh();lastText=performance.now();}return changed;
 };
 let demoTime=0;
 Lab.ready(()=>{
  const plain=e=>{const c=e.cloneNode(true);c.querySelectorAll('rt,rp').forEach(n=>n.remove());return c.textContent.trim();};
  const fixed=[...document.querySelectorAll('.kb-hero [data-zh],.kb-main [data-zh],.kb-number,.kb-year,.kb-formula,.kb-photos small,.kb-worked td')].filter(e=>!e.closest('[data-read-live]')).map(e=>({en:e.dataset.en??plain(e),zh:e.dataset.zh??plain(e)}));
  document.querySelectorAll('.kb-main [data-alt-zh]').forEach(e=>fixed.push({en:e.alt,zh:e.dataset.altZh}));
  Lab.readAll(()=>[...new Set(fixed.map(L))].map(s=>[s,Lab.lang]));
  if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(()=>pool.map(s=>[L(s),Lab.lang]));
  else Lab.readAll(()=>pool.map(s=>[L(s),Lab.lang]));
  Lab.quiz($('kb-quiz'),quiz,{count:9});const quizLive=()=>$('kb-quiz').querySelectorAll('[data-noread]').forEach(e=>{e.removeAttribute('data-noread');e.setAttribute('data-read-live','');});new MutationObserver(quizLive).observe($('kb-quiz'),{childList:true,subtree:true});quizLive();
  $('kb-hero-play').onclick=()=>{if(S.hero.lap===2)S.hero.lap=0;S.hero.run=!S.hero.run;refresh();invalidate();};
  $('hero-show').onclick=()=>{S.hero={lap:0,run:true,show:true};refresh();invalidate();};
  $('hero-replay').onclick=()=>{S.hero={lap:0,run:!reduced.matches,show:false};window.KleinView?.home('hero');refresh();invalidate();};
  $('walk').oninput=e=>{S.hero.lap=+e.target.value;S.hero.run=false;refresh();invalidate();};
  $('shape').onchange=e=>{S.sheet.kind=e.target.value;S.sheet.p=reduced.matches?1:0;S.sheet.run=!reduced.matches;window.KleinView?.home('sheet');edgeMap();refresh();invalidate();};
  $('bend').oninput=e=>{S.sheet.p=+e.target.value;S.sheet.run=false;refresh();invalidate();};
  $('bend-play').onclick=()=>{if(S.sheet.p===1)S.sheet.p=0;S.sheet.run=!S.sheet.run;refresh();invalidate();};
  $('bend-reset').onclick=()=>{S.sheet.p=0;S.sheet.run=false;refresh();invalidate();};
  $('four-lift').oninput=e=>{S.four=+e.target.value;refresh();invalidate();};$('road-lift').oninput=drawRoad;
  $('cut-gap').oninput=e=>{S.cut.gap=+e.target.value;S.cut.run=false;S.cut.trace=false;refresh();invalidate();};
  $('cut-show').onclick=()=>{S.cut={gap:0,run:true,edge:0,path:0,trace:false,half:0};refresh();invalidate();};
  $('kb-cut-reset').onclick=()=>{S.cut={gap:0,run:false,edge:0,path:0,trace:false,half:0};refresh();invalidate();};
  $('trace-show').onclick=()=>{if(S.cut.trace)S.cut.trace=false;else {if(S.cut.edge===1&&S.cut.path===2){S.cut.edge=0;S.cut.path=0;}S.cut.gap=1;S.cut.run=false;S.cut.trace=true;}refresh();invalidate();};
  $('cut-half').onclick=()=>{S.cut.half=1-(S.cut.half||0);S.cut.edge=0;S.cut.path=0;S.cut.trace=S.cut.run=false;S.cut.gap=1;refresh();invalidate();};
  for(const [id,k] of [['edge-trace','edge'],['surface-trace','path']])$(id).oninput=e=>{S.cut[k]=+e.target.value;S.cut.gap=1;S.cut.trace=S.cut.run=false;refresh();invalidate();};
  $('water-level').oninput=water;$('water-reset').onclick=()=>{$('water-level').value=0;water();};
  for(const kind of ['klein','mobius','torus'])$('world-'+kind).onclick=()=>{S.world=kind;window.KleinView?.home('map');newMap();};
  $('game-reset').onclick=newMap;$('game-next').onclick=()=>{S.map=(S.map+1)%3;newMap();};
  $('game-demo').onclick=()=>{newMap();S.ship={x:.25,y:.16,flip:false};S.demo=true;demoTime=0;drawGame();invalidate();};$('game-edge').onclick=()=>{newMap();S.ship={x:.035,y:.97,flip:false};S.demo='edge';demoTime=0;drawGame();invalidate();};$('game-stop').onclick=()=>{S.demo=false;S.held=null;refresh();};
  const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  for(const b of document.querySelectorAll('[data-move]')){
   b.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button>0)return;S.demo=false;S.held=b.dataset.move;const [x,y]=dirs[b.dataset.move];move(x*.045,y*.045);try{b.setPointerCapture(e.pointerId);}catch{}});
   for(const ev of ['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(ev,()=>S.held=null);
   b.onclick=e=>{if(e.detail!==0)return;S.demo=false;const [x,y]=dirs[b.dataset.move];move(x*.045,y*.045);};
  }
  const keys=new Set();
  $('world').addEventListener('keydown',e=>{if(e.target.closest('.kb-stage')||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const dir={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}[e.key];if(!dir)return;e.preventDefault();S.demo=false;if(!keys.has(e.key)){const [x,y]=dirs[dir];move(x*.025,y*.025);}keys.add(e.key);S.held=dir;});
  addEventListener('keyup',e=>{keys.delete(e.key);if(!keys.size)S.held=null;});
  addEventListener('blur',()=>{S.held=null;keys.clear();});document.addEventListener('visibilitychange',()=>{if(document.hidden){S.held=null;keys.clear();}});
  let drag=null;const game=$('game');
  game.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button>0)return;S.demo=false;S.held=null;drag={id:e.pointerId,x:e.clientX,y:e.clientY,ship:{...S.ship},stars:S.stars.map(s=>({...s})),notice:S.notice,flash:S.flash};try{game.setPointerCapture(e.pointerId);}catch{}game.focus({preventScroll:true});});
  game.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;move((e.clientX-drag.x)/(game.clientWidth-58),(e.clientY-drag.y)/(game.clientHeight-95));drag.x=e.clientX;drag.y=e.clientY;});
  game.addEventListener('pointerup',()=>drag=null);
  const cancel=()=>{if(drag){S.ship=drag.ship;S.stars=drag.stars;S.notice=drag.notice;S.flash=drag.flash;drag=null;drawGame();refresh();invalidate();}};
  game.addEventListener('pointercancel',cancel);game.addEventListener('lostpointercapture',cancel);
  document.querySelectorAll('.kb-hero [data-home],.kb-main [data-home]').forEach(b=>b.onclick=()=>window.KleinView?.home(b.dataset.home));
  const sized=new ResizeObserver(()=>{drawGame();drawRoad();});sized.observe(game);sized.observe($('roads'));
  function language(){refresh();edgeMap();drawGame();drawRoad();water();document.querySelector('.kb-tabs').setAttribute('aria-label',Lab.lang==='zh'?'世界类型':'World type');for(const e of document.querySelectorAll('.kb-main [data-alt-zh]')){e.dataset.enAlt??=e.alt;e.alt=Lab.lang==='zh'?e.dataset.altZh:e.dataset.enAlt;}invalidate();}
  Lab.onLang(language);newMap();language();
  addEventListener('labtheme',()=>{drawRoad();invalidate();});
  reduced.addEventListener('change',e=>{if(e.matches){S.hero.run=S.sheet.run=S.cut.run=S.cut.trace=S.demo=false;S.held=null;refresh();invalidate();}});
  import('./view.js?v=30').catch(()=>{document.querySelectorAll('.kb-fallback').forEach(e=>e.hidden=false);});
 });
})();
