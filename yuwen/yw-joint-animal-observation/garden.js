/* Original, orthographically projected garden. World +y is always north.
   Replay time is deterministic; all notebook text comes from lesson.js. */
'use strict';
window.ObservationGarden=({B,notes,span,L})=>{
 const $=s=>document.querySelector(s),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const T={
  play:B('Play garden','播放花园'),pause:B('Pause garden','暂停花园'),
  waiting:B('No note yet.','此时还没有手记。'),
  people:[B('A · west','A · 西侧'),B('B · east','B · 东侧'),B('C · south','C · 南侧')],
  storyLabel:B('Imagined stories','想象的故事'),
  shortcuts:B('Viewpoint shortcuts','快捷切换观察位置'),
  one:B('In this imagined story, one mantis stays on S1 through 14:05, then walks onto S2 by 14:06.','这个想象的故事里，一只螳螂到14:05仍在S1，随后走到S2，在14:06到达叶片。'),
  two:B('In this imagined story, one mantis stays on S1. A second is on S2. C records each at a different time.','这个想象的故事里，一只螳螂留在S1，另一只在S2。C在不同时刻记下它们。'),
  view:[B('From A’s west side, the north-pointing head appears on your left.','站在A的西侧，朝北的头出现在画面左边。'),B('From B’s east side, the same north-pointing head appears on your right.','站在B的东侧，同样朝北的头出现在画面右边。'),B('From C’s south side, you look along the body toward its head. Keep moving to see the side view.','站在C的南侧，你沿着身体看向头部。继续绕行，就能看到侧面。'),B('The camera is moving around the garden. The mantis’s head still points north in this model.','观察位置正在绕着花园移动。模型里，螳螂的头仍然朝北。')],
  events:[
   B('14:00: A notes the green mantis on S1. B notes folded front legs. Both describe the same animal.','14:00：A记录S1上的绿色螳螂，B记录折起的前足。两人看的是同一只。'),
   B('14:02: A writes “left”; B writes “right”. Pause here and move from A to B.','14:02：A写“左”，B写“右”。停在这里，从A换到B看。'),
   B('Before A3, watch two complete antenna sweeps. Only the antennae move; the head keeps its compass direction.','A3之前，触角完整摆动两次。只有触角摆动，头部保持原来的方位。'),
   B('14:03: A records two antenna sweeps. A still image could not supply this count.','14:03：A记下触角摆动两次。单张照片无法提供这个次数。'),
   B('14:04: The fly passes. The mantis stays on S1. C’s friendship idea is an interpretation; this action cannot prove it.','14:04：苍蝇飞过，螳螂留在S1。C的“交朋友”是推测，这个动作无法证明它。'),
   B('14:05: C sees a green mantis at S1. Watch what happens before the leaf sighting.','14:05：C在S1看见绿色螳螂。继续看叶片目击之前发生了什么。'),
   B('14:06: C sees a green mantis on S2 without recording an identifying mark. Compare the other imagined story.','14:06：C在S2叶片上看见绿色螳螂，未记个体标记。再比较另一种想象的故事。')]
 };
 const metadata=Object.fromEntries(notes.map(n=>[n.id,B(`${n.id} · ${n.time} · ${n.site}`,`${n.id} · ${n.time} · ${n.site}`)]));
 B('S1','S1');B('S2','S2');
 const state={time:0,angle:0,story:'one',playing:!motion.matches,visible:false,target:null};
 let frame=0,last=0,bubbleKey='',eventKey=-1,viewKey=-1,drag=null,geometryKey='';
 const mod=a=>(a%360+360)%360, near=(a,b)=>Math.abs(((a-b+540)%360)-180)<1;
 const noteSeconds=n=>Number(n.time.slice(3))*60;
 const avatar=(letter,color)=>`<svg class="garden-avatar" viewBox="0 0 28 32" aria-hidden="true"><circle cx="14" cy="8" r="6" fill="#dbb58e"/><path d="M4 29V23Q4 15 14 15T24 23V29" fill="${color}"/><text class="garden-letter" x="14" y="27" text-anchor="middle" fill="white" font-size="12" font-family="system-ui">${letter}</text></svg>`;
 const colors=['#26725a','#7961ad','#a56730'];
 const clock=()=>{const t=Math.floor(state.time);return `14:${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;};
 function noteHTML(n){return `<p class="ob-meta">${span(metadata[n.id])}</p>${span(n.text,'p')}`;}
 function texts(force=false){
  const active='ABC'.split('').map(w=>notes.filter(n=>n.who===w&&noteSeconds(n)<=state.time).sort((a,b)=>noteSeconds(b)-noteSeconds(a))[0]);
  const key=active.map(n=>n?.id||'-').join('|')+Lab.lang;
  if(force||key!==bubbleKey){
   const previous=bubbleKey.split('|');bubbleKey=key;
   $('#garden-bubbles').innerHTML=active.map((n,i)=>`<article class="garden-bubble${n&&previous[i]!==n.id?' arrived':''}" data-who="${'ABC'[i]}"><header>${avatar('ABC'[i],colors[i])}${span(T.people[i])}</header>${n?noteHTML(n):span(T.waiting,'p')}</article>`).join('');
  }
  const e=state.time>=360?6:state.time>=300?5:state.time>=240?4:state.time>=180?3:state.time>=164?2:state.time>=120?1:0;
  if(force||eventKey!==e){eventKey=e;$('#garden-event').innerHTML=span(T.events[e]);}
  const v=near(state.angle,0)?0:near(state.angle,180)?1:near(state.angle,90)?2:3;
  if(force||viewKey!==v){viewKey=v;$('#garden-view-explain').innerHTML=span(T.view[v]);}
  if($('#garden-clock').textContent!==clock())$('#garden-clock').textContent=clock();
  $('#garden-time').value=state.time;
  $('#garden-time').setAttribute('aria-valuetext',clock());
  const angle=Math.round(mod(state.angle));
  const angleText=Lab.lang==='zh'?`观察位置：${angle}°（西侧为0°）`:`Viewing position: ${angle}° (west = 0°)`;
  if($('#garden-angle').textContent!==angleText)$('#garden-angle').textContent=angleText;
  $('#garden-orbit').setAttribute('aria-valuenow',angle);
  $('#garden-orbit').setAttribute('aria-valuetext',$('#garden-angle').textContent);
  document.querySelectorAll('#garden-positions button,#garden-nearby button').forEach(b=>b.setAttribute('aria-pressed',String(near(state.angle,+b.dataset.angle))));
 }
 function controls(){
  $('#garden-play').innerHTML=span(state.playing?T.pause:T.play);
  $('#garden-play').setAttribute('aria-pressed',String(state.playing));
  $('#garden-bubbles').setAttribute('aria-live',state.playing?'off':'polite');
 }
 /* A small 3D model, rather than mirroring an image. Head +y never rotates.
    West camera: north projects left. East camera: north projects right. */
 function draw(){
  // Most garden seconds change only the clock. Reuse the SVG until a body,
  // antenna, fly, or camera actually moves. The phone close-up is an SVG use.
  const moving=(state.time>=164&&state.time<180)||(state.time>=240&&state.time<=250)||(state.story==='one'&&state.time>303&&state.time<359);
  const key=[Lab.lang,state.story,state.angle.toFixed(3),moving?state.time.toFixed(2):state.time>=359?'leaf':'stem'].join('|');
  if(geometryKey===key){texts();return;}geometryKey=key;
  const rad=state.angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
  const project=([x,y,z])=>[370+(x*s-y*c)*96,367-(x*c+y*s)*23-z*91];
  const pt=p=>project(p).map(v=>v.toFixed(2)).join(',');
  const path=(points,fill,stroke='#426c40',width=2)=>`<path d="M${points.map(pt).join('L')}${fill!=='none'?'Z':''}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const ellipse=(p,rx,ry,fill,stroke='none')=>{const q=project(p);return `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;};
  const label=(p,text,cls='')=>{const q=project(p);return `<text x="${q[0]}" y="${q[1]}" text-anchor="middle" class="${cls}">${text}</text>`;};
  const leaf=(x,y,z,size=1)=>path([[x-.2,y-.6*size,z],[x+.45*size,y-.12,z+.1],[x,y+.63*size,z+.07],[x-.45*size,y+.12,z+.1]],'#719657')+path([[x-.2,y-.6*size,z],[x,y+.6*size,z+.08]],'none','#afc587',1.5);
  let out=ellipse([.5,0,0],180,33,'#50633c22');
  const stemPoints=[[0,-1.1,0],[0,-1.1,1.2],[0,-1.1,1.83],[0,-1.1,2.09],[0,-.85,2.09],[0,.35,2.09],[0,.5,2.4],[0,.7,3.35]].map(pt);
  out+=`<path d="M${stemPoints[0]}Q${stemPoints[1]} ${stemPoints[2]}Q${stemPoints[3]} ${stemPoints[4]}L${stemPoints[5]}Q${stemPoints[6]} ${stemPoints[7]}" fill="none" stroke="#416a3b" stroke-width="9" stroke-linecap="round"/>`;
  out+=path([[0,-.3,2.09],[1.25,-.4,2.07],[1.7,-.3,2.02]],'none','#527a43',7);
  out+=leaf(1.7,-.3,2.02,1.4)+leaf(-.5,1.4,1.1,.9)+leaf(.4,.9,1.7,.7);
  out+=path([[0,.43,2.35],[-.07,.35,2.35],[.08,.38,2.54]],'#927452');
  const flower=project([0,.7,3.35]);
  out+=`<g transform="translate(${flower[0]} ${flower[1]})">${Array.from({length:5},(_,i)=>`<ellipse rx="20" ry="29" transform="rotate(${i*72}) translate(0 -13)" fill="${i%2?'#c77583':'#d98e99'}" stroke="#a96275" stroke-width="1.5"/>`).join('')}<circle r="12" fill="#ebbf72"/><path d="M-7 0Q0-10 8 0Q0 9-7 0" fill="#c57c72"/></g>`;
  const walk=state.story==='one'?Math.max(0,Math.min(1,(state.time-303)/56)):0;
  function mantis(x,y,z,walking){
   const p=(a,b,d)=>[a+x,b+y,d+z];
   const gait=walking?Math.sin(walk*Math.PI*12)*.10:0;
   let m='';
   // Four walking legs, each with three segments; two folded grasping legs.
   for(const side of [-1,1])for(const rear of [false,true]){
    const hip=rear?-.37:-.05,step=gait*(rear?1:-1)*side;
    m+=path([p(side*.07,hip,.02),p(side*.44,hip-.12,.05),p(side*.48,hip-.38+step,-.38),p(side*.035,hip-.34+step,-.41)],'none',side===1?'#426739':'#628848',3);
   }
   m+=path([p(0,-.98,.01),p(-.18,-.7,.15),p(-.13,-.18,.16),p(.11,-.18,-.04),p(.16,-.65,-.11)],'url(#garden-wing)');
   m+=path([p(0,-.92,.035),p(0,-.6,.12),p(0,-.22,.16)],'none','#b9d281',1.2);
   for(let i=0;i<5;i++)m+=path([p(-.13,-.73+i*.1,.085),p(.13,-.73+i*.1,.085)],'none','#69944c',.8);
   m+=path([p(-.075,-.32,.12),p(-.045,.4,.18),p(.045,.4,.18),p(.075,-.32,.12)],'#83ac54');
   for(const side of [-1,1]){
    m+=path([p(side*.055,.28,.11),p(side*.25,.12,-.03),p(side*.29,.46,-.15),p(side*.24,.22,-.21)],'none','#3e6c37',5);
    for(let j=0;j<4;j++)m+=path([p(side*.28,.27+j*.047,-.14),p(side*.20,.28+j*.047,-.18)],'none','#496837',1.4);
   }
   m+=path([p(-.24,.62,.22),p(.24,.62,.22),p(0,.38,.12)],'#9dc96c','#426c40',2);
   for(const side of [-1,1]){m+=ellipse(p(side*.19,.61,.23),9,8,'#c6d98d','#537a42');m+=ellipse(p(side*.19,.64,.24),2,2,'#3d5731');}
   for(const a of [-.045,0,.045])m+=ellipse(p(a,.53,.23),1.5,1.5,'#526d32');
   const phase=state.time>=164&&state.time<180?(state.time-164)/16:0;
   const sweep=phase?Math.sin(phase*Math.PI*4)*.22:0;
   for(const side of [-1,1])m+=path([p(side*.09,.6,.24),p(side*(.16+sweep),.89,.43),p(side*(.24+sweep),1.11,.57)],'none','#3f6139',1.6);
   return m;
  }
  const animals=[{x:1.7*walk,y:-.3*walk,z:2.5-.02*walk,walking:walk>0&&walk<1}];
  if(state.story==='two')animals.push({x:1.7,y:-.3,z:2.48,walking:false});
  animals.sort((a,b)=>(a.x*c+a.y*s)-(b.x*c+b.y*s));
  for(const animal of animals)out+=mantis(animal.x,animal.y,animal.z,animal.walking);
  if(state.time>=240&&state.time<=250){const u=(state.time-240)/10;const f=project([-1.7+u*3.6,.7-u*.4,2.77+Math.sin(u*Math.PI)*.18]);out+=`<g transform="translate(${f[0]} ${f[1]})"><ellipse cx="-5" cy="-6" rx="9" ry="4" fill="#f0f7ef" stroke="#7c9283"/><ellipse cx="5" cy="-6" rx="9" ry="4" fill="#f0f7ef" stroke="#7c9283"/><ellipse rx="7" ry="4" fill="#3a453a"/><circle cx="-7" cy="-1" r="3" fill="#814d3f"/></g>`;}
  out+=label([0,.5,1.88],'S1');
  const leafPoint=project([1.7,-.3,2.02]);out+=`<path d="M${leafPoint[0]},${leafPoint[1]+10}v22" stroke="#f3f4dd" stroke-width="2"/><text x="${leafPoint[0]}" y="${leafPoint[1]+50}" text-anchor="middle">S2</text>`;
  const north=project([0,1.4,.05]),south=project([0,-1.5,.05]);
  out+=path([[0,-1.4,.04],[0,1.25,.04]],'none','#edecd1',2)+path([[-.12,1.05,.04],[0,1.3,.04],[.12,1.05,.04]],'none','#edecd1',2);
  out+=`<text x="${north[0]}" y="${north[1]-5}" text-anchor="middle">${Lab.lang==='zh'?'北':'N'}</text><text x="${south[0]}" y="${south[1]+20}" text-anchor="middle">${Lab.lang==='zh'?'南':'S'}</text>`;
  [[-2.4,0,0],[2.8,0,0],[0,-2.4,0]].forEach((p,i)=>{const q=project(p);out+=`<g transform="translate(${q[0]} ${q[1]})"><ellipse cy="3" rx="20" ry="5" fill="#40583d33"/><path d="M-6 0V-12M6 0V-12" stroke="#4a5345" stroke-width="4"/><path d="M-12-13V-25Q0-36 12-25V-13Z" fill="${colors[i]}"/><circle cy="-42" r="9" fill="#dcb68f"/><path d="M-9-45Q0-58 9-45" fill="#4b5242"/><text y="-17" text-anchor="middle" class="garden-letter">${'ABC'[i]}</text></g>`;});
  $('#garden-world').innerHTML=out;
  $('#garden-viewer').setAttribute('transform',`translate(${130-91*c} ${130+91*s})`);
  $('#garden-view').dataset.headX=project([animals[0].x,animals[0].y+.62,2.7])[0]-project([animals[0].x,animals[0].y-.94,2.5])[0];
  $('#garden-view').dataset.animals=animals.length;
  texts();
 }
 function running(){return state.visible&&!document.hidden&&!Lab.speaking?.()&&!Lab.speechPaused?.();}
 function tick(now){
  frame=0;
  const dt=last?Math.min((now-last)/1000,.08):0;last=now;
  if(state.playing&&running()){
   state.time=Math.min(360,state.time+dt*10);
   if(state.time===360){state.playing=false;controls();}
  }
  if(state.target!==null){const delta=((state.target-state.angle+540)%360)-180;state.angle=mod(state.angle+delta*Math.min(1,dt*8));if(Math.abs(delta)<.2){state.angle=state.target;state.target=null;}}
  draw();schedule();
 }
 function schedule(){if(frame)return;if(state.target!==null||(state.playing&&running()))frame=requestAnimationFrame(tick);else last=0;}
 function pause(){state.playing=false;controls();}
 function angle(value,smooth=false){state.target=null;if(smooth&&!motion.matches){state.target=mod(value);last=0;schedule();}else{state.angle=mod(value);draw();}}
 function seek(time){pause();state.time=time;draw();}
 function story(){
  $('#garden-story').setAttribute('aria-label',L(T.storyLabel));
  $('#garden-nearby').setAttribute('aria-label',L(T.shortcuts));
  $('#garden-story-explain').innerHTML=span(T[state.story]);
  $('#garden-story').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.story===state.story)));
 }
 function render(){bubbleKey='';eventKey=-1;viewKey=-1;story();controls();draw();
  $('#garden-sightings').innerHTML=['A1','B1','C1','C2'].map(id=>`<article>${noteHTML(notes.find(n=>n.id===id))}</article>`).join('');
 }
 function init(){
  $('#garden-play').onclick=()=>{if(state.time>=360)state.time=0;state.playing=!state.playing;controls();draw();last=0;schedule();};
  $('#garden-replay').onclick=()=>{state.time=0;state.angle=0;state.target=null;state.playing=!motion.matches;render();last=0;schedule();};
  $('#garden-direction').onclick=()=>seek(120);
  $('#garden-time').addEventListener('input',e=>seek(+e.target.value));
  $('#garden-positions').onclick=e=>{const b=e.target.closest('[data-angle]');if(b)angle(+b.dataset.angle,true);};
  $('#garden-nearby').onclick=e=>{const b=e.target.closest('[data-angle]');if(b)angle(+b.dataset.angle,true);};
  $('#garden-story').onclick=e=>{const b=e.target.closest('[data-story]');if(!b)return;state.story=b.dataset.story;state.time=0;state.playing=!motion.matches;render();last=0;schedule();};
  const orbit=$('#garden-orbit');
  orbit.addEventListener('keydown',e=>{
   const jump={a:0,b:180,c:90};
   if(Object.hasOwn(jump,e.key.toLowerCase())){e.preventDefault();angle(jump[e.key.toLowerCase()],true);}
   else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();angle(e.key==='Home'?0:e.key==='End'?359:state.angle+(['ArrowRight','ArrowUp'].includes(e.key)?10:-10));}
  });
  const pointer=e=>{const r=orbit.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*260-130,y=(e.clientY-r.top)/r.height*260-130;if(Math.hypot(x,y)>18)angle(Math.atan2(y,-x)*180/Math.PI);};
  orbit.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,angle:state.angle};orbit.setPointerCapture(e.pointerId);orbit.focus({preventScroll:true});pointer(e);});
  orbit.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)pointer(e);});
  orbit.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId){drag=null;orbit.releasePointerCapture(e.pointerId);}});
  orbit.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId){const original=drag.angle;drag=null;angle(original);}});
  orbit.addEventListener('lostpointercapture',()=>{if(drag){const original=drag.angle;drag=null;angle(original);}});
  new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;last=0;schedule();},{threshold:.08}).observe($('#garden-view'));
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  motion.addEventListener('change',()=>{if(motion.matches){pause();if(state.target!==null)angle(state.target);}schedule();});
  // Resume after speech only while this exhibit remains on screen.
  setInterval(()=>{if(state.playing&&running())schedule();},400);
  Lab.onLang(render);render();
 }
 return {init};
};
