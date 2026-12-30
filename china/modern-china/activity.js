/* F03. The glass moves over an unaltered local copy of the gallery's first print. */
(() => {
 'use strict';
 const root=document.querySelector('#picture-detective'),$=s=>root.querySelector(s), image=$('#pd-image'),lens=$('#pd-lens');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),points=[[.83,.68],[.45,.64],[.20,.82]];
 const text=(en,zh)=>Lab.lang==='zh'?zh:en;
 let x=.83,y=.68,active=0,visible=false,playing=!reduced.matches,raf=0,last=0,clock=0,drag=null;
 function glass(){
  const w=image.clientWidth,h=image.clientHeight,rad=lens.offsetWidth/2,zoom=2.4;
  lens.style.left=(x*100)+'%';lens.style.top=(y*100)+'%';
  lens.style.backgroundSize=`${w*zoom}px ${h*zoom}px`;
  lens.style.backgroundPosition=`${rad-6-x*w*zoom}px ${rad-6-y*h*zoom}px`;
  points.forEach(([px,py],i)=>{$('#pd-pin-'+i).dataset.lit=String(Math.hypot((x-px)*w,(y-py)*h)<rad||active===i);});
 }
 function select(i,move=true){
  active=i;
  root.querySelectorAll('[data-pd-clue]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.pdClue===i)));
  points.forEach((_,j)=>{$('#pd-detail-'+j).hidden=j!==i;$('#pd-pin-'+j).setAttribute('aria-pressed',String(j===i));});
  if(move)[x,y]=points[i];glass();
 }
 function labels(){
  const names=[text('Steamship at the right','右侧的蒸汽舰'),text('Blast and flying debris','爆炸与飞散的碎片'),text('People in the small boats','小船上的人')];
  names.forEach((n,i)=>$('#pd-pin-'+i).setAttribute('aria-label',`${i+1}. ${n}`));
  image.setAttribute('aria-label',text('Magnifying glass on an 1843 print. Use arrow keys or numbered detail buttons.','1843年版画上的放大镜。用方向键或数字细节按钮操作。'));
  image.querySelector('img').alt=text('Print showing a steamship at right, a central blast, and people in rowing boats at lower left.','版画：右侧有蒸汽舰，中央有爆炸，左下方小船上有人。');
  $('#pd-pause').textContent=playing?text('Pause glass','暂停放大镜'):text('Move glass','移动放大镜');
 }
 function stop(){playing=false;cancelAnimationFrame(raf);raf=0;labels();}
 function schedule(){if(playing&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);}
 function frame(t){
  raf=0;if(!playing||!visible||document.hidden)return;
  if(t-last>45){const dt=last?Math.min(.1,(t-last)/1000):0;last=t;clock+=dt;
   const segment=Math.floor(clock/4)%3,u=(clock%4)/4,from=points[segment],to=points[(segment+1)%3];
   if(active!==segment)select(segment,false);
   const f=Math.max(0,(u-.65)/.35),e=f*f*(3-2*f);
   x=from[0]+(to[0]-from[0])*e+Math.sin(clock*1.5)*.012*(1-e);
   y=from[1]+(to[1]-from[1])*e+Math.sin(clock*1.2)*.008*(1-e);glass();
  }schedule();
 }
 function at(e){const r=image.getBoundingClientRect();x=Math.max(.01,Math.min(.99,(e.clientX-r.left)/r.width));y=Math.max(.01,Math.min(.99,(e.clientY-r.top)/r.height));const nearest=points.map(([a,b])=>Math.hypot((a-x)*r.width,(b-y)*r.height));const i=nearest.indexOf(Math.min(...nearest));if(nearest[i]<70)select(i,false);glass();}
 image.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0)return;stop();drag={id:e.pointerId,x,y,active};image.setPointerCapture(e.pointerId);at(e);});
 image.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!drag){stop();at(e);}else if(drag&&e.pointerId===drag.id)at(e);});
 image.addEventListener('pointerup',()=>{drag=null;});
 function cancel(){if(drag){const old=drag;drag=null;select(old.active,false);x=old.x;y=old.y;glass();}}
 image.addEventListener('pointercancel',cancel);image.addEventListener('lostpointercapture',cancel);
 image.addEventListener('keydown',e=>{if(e.target!==image)return;const d={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[e.key];if(d){e.preventDefault();stop();x=Math.max(.01,Math.min(.99,x+d[0]));y=Math.max(.01,Math.min(.99,y+d[1]));glass();}});
 root.querySelectorAll('[data-pd-clue]').forEach(el=>el.onclick=()=>{stop();select(+el.dataset.pdClue);});
 points.forEach((_,i)=>$('#pd-pin-'+i).onclick=()=>{stop();select(i);});
 root.querySelectorAll('[data-pd-guess]').forEach(el=>el.onclick=()=>{
  stop();const n=+el.dataset.pdGuess,i=Math.floor(n/3);select(i);
  root.querySelectorAll('[data-pd-guess]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
  root.querySelectorAll('.pd-reply').forEach(p=>p.hidden=p.id!=='pd-reply-'+n);
  // Each interpretation returns the glass to the actual evidence, with a slightly different centre.
  x=Math.min(.98,points[i][0]+(n%3-1)*.035);glass();
  $('#pd-reply-'+n).setAttribute('role','status');
 });
 $('#pd-show').onclick=()=>{stop();clock=0;select((active+1)%3);if(!reduced.matches){playing=true;clock=active*4;last=0;labels();schedule();}};
 $('#pd-pause').onclick=()=>{if(playing)stop();else{playing=true;clock=active*4;last=0;labels();schedule();}};
 $('#pd-reset').onclick=()=>{stop();clock=0;select(0);root.querySelectorAll('.pd-reply').forEach(p=>p.hidden=true);root.querySelectorAll('[data-pd-guess]').forEach(b=>b.setAttribute('aria-pressed','false'));};
 new ResizeObserver(glass).observe(image);
 new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(!visible){cancelAnimationFrame(raf);raf=0;last=0;}else schedule();},{threshold:.05}).observe(image);
 document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;last=0;schedule();});
 reduced.addEventListener('change',()=>{if(reduced.matches)stop();});
 Lab.onLang(()=>{labels();glass();});
 Lab.readAll(()=>Array.from(root.querySelectorAll('[data-zh]')).filter(el=>!el.closest('[data-read-live]')).map(el=>[el.dataset[Lab.lang==='zh'?'zh':'en']||el.textContent,Lab.lang]));
 Lab.readAll(()=>[[text('Move glass','移动放大镜'),Lab.lang]]);
 select(0);labels();root.dataset.f03Ready='true';
})();
