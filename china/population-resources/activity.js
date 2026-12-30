/* F03. Plot dimensions and walkers share one state; regional data comes from POPDATA. */
(() => {
 'use strict';
 const root=document.querySelector('#density-room'), $=s=>root.querySelector(s);
 const text=(en,zh)=>Lab.lang==='zh'?zh:en;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const state={a:10,b:4,people:1000,walking:!reduced.matches,visible:false,phase:0,demo:0};
 let raf=0,last=0,drag=null;
 const cvs=['a','b'].map(k=>$('#dr-'+k));
 const geometry=area=>({x:22,y:20,w:area*40,h:228});
 const fmt=n=>n.toLocaleString(Lab.lang==='zh'?'zh-CN':'en-US',{maximumFractionDigits:1});
 const COATS=['#c8553d','#2f6f9f','#e0a030','#5b8c5a','#8a5a9e','#31566c'];
 // Spread points evenly but not in rows (Halton sequence), nearest people drawn last.
 const halton=(i,b)=>{let f=1,v=0;for(;i;i=Math.floor(i/b)){f/=b;v+=f*(i%b);}return v;};
 const spots=n=>Array.from({length:n},(_,i)=>({u:halton(i+1,2),v:halton(i+1,3),i})).sort((p,q)=>p.v-q.v);
 function person(g,x,y,s=1,phase=0,coat='#31566c'){
  g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#253f4a';g.lineWidth=1.5;g.lineCap='round';
  g.fillStyle='#f6d5ab';g.beginPath();g.arc(0,-4,2.4,0,Math.PI*2);g.fill();
  g.fillStyle=coat;g.fillRect(-2.7,-1.2,5.4,5.6);g.beginPath();g.moveTo(-2,4);g.lineTo(-3+Math.sin(phase),8);g.moveTo(2,4);g.lineTo(3-Math.sin(phase),8);g.moveTo(-3,0);g.lineTo(-4,3);g.moveTo(3,0);g.lineTo(4,3);g.stroke();g.restore();
 }
 function house(g,x,y){
  g.fillStyle='#e4ca9e';g.fillRect(x,y,24,22);g.fillStyle='#b6533a';g.beginPath();g.moveTo(x-3,y+2);g.lineTo(x+12,y-9);g.lineTo(x+27,y+2);g.closePath();g.fill();
  g.fillStyle='#46606a';g.fillRect(x+4,y+6,5,6);g.fillRect(x+16,y+6,5,6);g.fillStyle='#654938';g.fillRect(x+10,y+12,5,10);
 }
 function field(g,x,y,w,h){g.fillStyle='#b6c77d';g.fillRect(x,y,w,h);g.strokeStyle='#83935b';g.lineWidth=2;g.beginPath();for(let a=x+4;a<x+w;a+=7){g.moveTo(a,y+3);g.lineTo(a,y+h-3);}g.stroke();}
 function drawPlot(k){
  const g=$('#dr-'+k).getContext('2d'), r=geometry(state[k]), count=(k==='a'?1000:state.people)/25;
  g.clearRect(0,0,460,270);g.fillStyle='#d8e4ca';g.fillRect(0,0,460,270);
  g.fillStyle='#edf0c8';g.fillRect(r.x,r.y,r.w,r.h);g.strokeStyle='#63805d';g.lineWidth=2;g.strokeRect(r.x,r.y,r.w,r.h);
  g.strokeStyle='#d6c39a';g.lineWidth=10;g.beginPath();g.moveTo(r.x+12,r.y+70);g.lineTo(r.x+r.w-12,r.y+70);g.moveTo(r.x+r.w/2,r.y+70);g.lineTo(r.x+r.w/2,r.y+r.h-8);g.stroke();
  house(g,r.x+10,r.y+23);if(r.w>160)house(g,r.x+48,r.y+23);
  field(g,r.x+r.w-44,r.y+12,32,40);
  for(const s of spots(count)){
   const x=r.x+12+s.u*(r.w-24)+Math.sin(state.phase*.45+s.i*1.9)*Math.min(7,r.w*.03);
   const y=r.y+90+s.v*(r.h-106)+Math.cos(state.phase*.4+s.i)*4;
   person(g,x,y,1.3,state.phase*3+s.i,COATS[Math.floor(halton(s.i+1,5)*COATS.length)]);
  }
  $('#dr-edge-'+k).style.left=((r.x+r.w)/460*100)+'%';
 }
 function update(){
  for(const k of ['a','b']){
   const people=k==='a'?1000:state.people;
   $('#dr-area-'+k).value=state[k];$('#dr-areaout-'+k).textContent=state[k]+text(' km²','平方千米');
   $('#dr-equation-'+k).textContent=`${fmt(people)} ${text('people','人')} ÷ ${state[k]} ${text('km²','平方千米')} = ${fmt(people/state[k])} ${text('people/km²','人/平方千米')}`;
   const edge=$('#dr-edge-'+k);edge.setAttribute('aria-label',text(`Resize plot ${k.toUpperCase()}; ${state[k]} square kilometres`,`改变地块${k.toUpperCase()}的面积；${state[k]}平方千米`));
   edge.setAttribute('aria-valuetext',state[k]+text(' square kilometres','平方千米'));
  }
  $('#dr-people').value=state.people;$('#dr-peopleout').textContent=fmt(state.people)+text(' people','人');
  const same=1000*state.b===state.people*state.a;
  $('#dr-compare').textContent=same?text('The two plots now have the same density. Compare their areas and populations.','两块地现在的人口密度相同。对照它们的面积和人数。'):text('The densities differ. Each division above uses the people and area shown in its plot.','两块地的密度不同。上面的除式使用各自地块中的人数与面积。');
  $('#dr-motion').textContent=state.walking?text('Pause walkers','暂停走动'):text('Let people walk','让小人走动');
  drawPlot('a');drawPlot('b');
 }
 function schedule(){if(!raf&&state.visible&&!document.hidden&&(state.walking||state.demo))raf=requestAnimationFrame(frame);}
 function frame(t){
  raf=0;if(!state.visible||document.hidden)return;
  if(t-last>65){const dt=last?Math.min(.12,(t-last)/1000):0;last=t;
   if(state.walking)state.phase+=dt*1.8;
   if(state.demo){state.demo+=dt;const area=10-Math.round(Math.min(1,(state.demo-.15)/3)*8);if(state.a!==area){state.a=area;update();}if(state.demo>3.8)state.demo=0;}
   drawPlot('a');drawPlot('b');
  }schedule();
 }
 function takeOver(){state.demo=0;}
 for(const k of ['a','b']){
  $('#dr-area-'+k).addEventListener('input',e=>{takeOver();state[k]=+e.target.value;update();});
  const edge=$('#dr-edge-'+k);
  edge.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();takeOver();drag={k,value:state[k],id:e.pointerId};edge.setPointerCapture(e.pointerId);});
  edge.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const box=edge.parentNode.getBoundingClientRect();state[k]=Math.max(2,Math.min(10,Math.round(((e.clientX-box.left)/box.width*460-22)/40)));update();});
  edge.addEventListener('pointerup',()=>{drag=null;});
  edge.addEventListener('pointercancel',()=>{if(drag){state[drag.k]=drag.value;drag=null;update();}});
  edge.addEventListener('lostpointercapture',()=>{if(drag){state[drag.k]=drag.value;drag=null;update();}});
  edge.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];if(d){e.preventDefault();takeOver();state[k]=Math.max(2,Math.min(10,state[k]+d));update();}});
 }
 $('#dr-people').oninput=e=>{takeOver();state.people=+e.target.value;update();};
 $('#dr-match').onclick=()=>{takeOver();Object.assign(state,{a:10,b:5,people:500});update();};
 $('#dr-thousand').onclick=()=>{takeOver();state.people=1000;update();};
 $('#dr-reset').onclick=()=>{Object.assign(state,{a:10,b:4,people:1000,phase:0,demo:0,walking:false});['310000','320000','620000','630000'].forEach((c,i)=>$('#dr-region-'+i).value=c);update();regions();};
 $('#dr-show').onclick=()=>{Object.assign(state,{a:10,b:4,people:1000,phase:0,demo:reduced.matches?0:.01});if(reduced.matches)state.a=2;update();schedule();};
 $('#dr-motion').onclick=()=>{takeOver();state.walking=!state.walking;update();schedule();};
 function regions(){
  const {POP,dens}=window.POPDATA, names=window.ChinaMap.NAMES;
  for(let i=0;i<4;i++){
   const sel=$('#dr-region-'+i),old=sel.value;
   sel.replaceChildren(...Object.keys(POP).map(c=>{const opt=document.createElement('option');opt.value=c;opt.textContent=Lab.L(names[c]||{en:c,zh:c});return opt;}));
   sel.value=old||['310000','320000','620000','630000'][i];
   sel.onchange=()=>drawRegion(i);
   drawRegion(i);
  }
  function drawRegion(i){
   const c=$('#dr-region-'+i).value,p=POP[c],n=Math.round(dens(c)),g=$('#dr-square-'+i).getContext('2d');
   g.fillStyle='#fbf4df';g.fillRect(0,0,320,320);const side=Math.ceil(Math.sqrt(n));
   for(let j=0;j<n;j++){const x=8+(j%side+.5)*304/side,y=8+(Math.floor(j/side)+.5)*304/side;if(n<100)person(g,x,y,1.4);else{g.fillStyle='#284f60';const size=Math.min(3,250/side);g.fillRect(x-size/2,y-size/2,size,size);}}
   $('#dr-regionout-'+i).textContent=`${fmt(p[0]*10000)} ÷ ${fmt(p[1]*10000)} ≈ ${fmt(n)} ${text('people/km² (2020)','人/平方千米（2020年）')}`;
  }
 }
 // Static invented example: 200 residents in one square and none in the other.
 for(const id of ['town','field']){const g=$('#dr-'+id).getContext('2d');g.fillStyle='#e4eacb';g.fillRect(0,0,320,180);if(id==='field'){field(g,12,12,296,156);}else{for(let i=0;i<5;i++)house(g,15+i*60,14);for(let i=0;i<200;i++){g.fillStyle='#31566c';g.fillRect(12+(i%25)*12,64+Math.floor(i/25)*13,4,6);}}}
 for(const cv of cvs){cv.width=920;cv.height=540;cv.getContext('2d').scale(2,2);}
 new IntersectionObserver(entries=>{state.visible=entries.some(e=>e.isIntersecting);if(!state.visible){cancelAnimationFrame(raf);raf=0;last=0;}else schedule();},{threshold:.01}).observe($('.dr-plots'));
 document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=0;schedule();});
 reduced.addEventListener('change',()=>{if(reduced.matches){state.walking=false;state.demo=0;update();}});
 Lab.onLang(()=>{update();regions();});
 // Fixed text only. Values and per-region calculations remain on the live reading path.
 Lab.readAll(()=>Array.from(root.querySelectorAll('[data-zh]')).filter(el=>!el.closest('[data-read-live]')).map(el=>[el.dataset[Lab.lang==='zh'?'zh':'en']||el.textContent,Lab.lang]));
 Lab.readAll(()=>[[text('Let people walk','让小人走动'),Lab.lang]]);
 root.dataset.f03Ready='true';
})();
