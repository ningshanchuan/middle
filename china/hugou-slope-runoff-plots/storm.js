// The scene describes routes, not a water budget. Only the slope geometry is quantitative.
function hugouStorm(canvas,onTime) {
 const g=canvas.getContext('2d'), back=document.createElement('canvas'), c=back.getContext('2d');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=12;
 let W,H,scale,top,toe,width,angle=15,selected=0,t=motion.matches?5.9:2.8,visible=true,playing=!motion.matches,raf,last;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>clamp(x)**2*(3-2*clamp(x));
 let seed;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const mix=(a,b,f)=>a+(b-a)*f;
 const center=k=>W/2+(k-1.5)*width;
 const project=(k,u,v)=>[W/2+(k-1.5+u)*width*(.8+.2*v),mix(top,toe,v)];
 function shape(points,color,stroke,size=1) {
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(color){c.closePath();c.fillStyle=color;c.fill()}
  if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke()}
 }
 function ellipse(x,y,r,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);c.fill();
 }
 function grad(y,end,...colors){
  const p=c.createLinearGradient(0,y,0,end);colors.forEach((s,i)=>p.addColorStop(i/(colors.length-1),s));return p;
 }
 function valley(){
  c.fillStyle=grad(0,top+20,'#426579','#91aeb2','#fae4af');c.fillRect(0,0,W,H);
  const glow=c.createRadialGradient(.72*W,top*.58,4,.72*W,top*.58,top*1.6);
  glow.addColorStop(0,'#fff4c6d9');glow.addColorStop(1,'#fff4c600');c.fillStyle=glow;c.fillRect(0,0,W,H);
  ellipse(W*.72,top*.54,17,17,'#fff2c1');
  for(let k=0;k<4;k++){
   const hill=[];
   for(let j=0;j<=120;j++){
    const u=j/120;
    hill.push([W*u,top*(.48+k*.133+.10*Math.sin(u*15+k*2)+.065*Math.sin(u*30+k)+.02*Math.cos(u*62+k)+random()*.02)]);
   }
   shape([...hill,[W,H],[0,H]],['#738d934f','#607c80a1','#4a6b6e','#2a5355'][k]);
   if(k>1) for(let j=1;j<120;j++){
    const [x,y]=hill[j];
    shape([[x,y],hill[j+1],[x+W*.038,y+top*.45]],k===2?'#9ba39442':'#92a77f27');
    if(k===3) ellipse(x,y-2,3+random()*5,3+random()*5,'#2a5355');
   }
  }
  c.fillStyle=grad(top,toe+40,'#486448','#233f35','#14343a');c.fillRect(0,top,W,H-top);
  for(let i=0;i<280;i++){
   const x=random()*W,y=mix(top,toe,random());
   ellipse(x,y,6+random()*12,4+random()*6,random()>.5?'#90ac6130':'#143c353a');
  }
 }
 function plant(x,y,h,tree){
  ellipse(x+h*.1,y,h*.34,h*.073,'#192d2070');
  if(tree){
   shape([[x-h*.045,y],[x-h*.02,y-h*.6],[x+h*.025,y-h*.7],[x+h*.04,y]],'#5b402b');
   for(let i=0;i<5;i++){
    const a=x+(i-2)*h*.13,b=y-h*(.59+random()*.27);
    shape([[x,y-h*.24],[a,b]],null,'#60452d',h*.042);
    ellipse(a,b,h*.215,h*.245,'#183f34');
    ellipse(a-h*.015,b-h*.06,h*.208,h*.194,['#28583c','#39713d','#447c45'][i%3]);
    for(let j=0;j<12;j++){
     const s=random()*6.28;
     ellipse(a+Math.cos(s)*h*.15,b-h*.084+Math.sin(s)*h*.15,h*.072,h*.065,s>3?'#93ad50':'#558e48');
    }
    ellipse(a+h*.08,b-h*.21,h*.09,h*.057,'#c3ca65');
   }
  }else{
   shape([[x,y],[x,y-h]],null,'#a5bd4a',1.8);
   for(let j=0;j<6;j++){
    const sign=j%2?-1:1,yy=y-h*(.09+j*.13);
    shape([[x,yy],[x+sign*h*.18,yy-h*.3],[x+sign*h*.4,yy-h*.29],[x+sign*h*.22,yy-h*.19]],j%2?'#509441':'#a2c245');
   }
   shape([[x,y-h*.78],[x,y-h*1.11]],null,'#ffe29a',1.4);
  }
 }
 const path=(k,j,v)=>project(k,(j-1)*.255*(1-v**4)+Math.sin(v*18+k+j)*.022,v);
 function plot(k){
  const pts=[project(k,-.46,0),project(k,.46,0),project(k,.46,1),project(k,-.46,1)];
  const shades=[['#e2b970','#ae612f'],['#b7813d','#7b472a'],['#68793c','#3a5430'],['#a6be50','#537c36']];
  shape(pts,grad(top,toe,...shades[k]),'#203938',6);
  for(let i=0;i<Math.round(width*2);i++){
   const [x,y]=project(k,random()*.86-.43,random());
   ellipse(x,y,1+random()*3,random()*1.8,random()<.5?'#512d2029':'#fff2bf36');
  }
  if(k===1) for(let i=-2;i<=2;i++) shape([project(k,i*.19,0),project(k,i*.19,1)],null,'#60381f80',width*.045);
  if(k<3) for(let j=0;j<3;j++){
   const points=Array.from({length:31},(_,i)=>path(k,j,i/30));
   shape(points,null,['#7a4628aa','#5f39246b','#304f3399'][k],width*[.045,.028,.016][k]);
   shape(points,null,'#c6fcfd69',[4,2.5,1.5][k]);
  }
  if(k===3) for(let i=0;i<width*6;i++){
   const [x,y]=project(k,random()*.82-.41,random()),h=random()*10+4;
   shape([[x-2,y],[x+random()*8-4,y-h],[x+1.6,y]],['#446831','#75a234','#b0ca4a','#d5dc6f'][i%4]);
   if(i%31===0)ellipse(x,y-h,1.7,1.4,'#fff5ba');
  }
  if(k===1||k===2){
   const isTree=k===2,n=isTree?4:7,m=isTree?2:4;
   for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const v=.075+.86*j/(n-1),p=project(k,((i+.5)/m-.5)*.8+(j%2?.02:-.02),v);
    plant(...p,Math.min(width*(isTree?.39:.20),isTree?63:34)*(.73+.35*v),isTree);
   }
  }
  shape([...pts,pts[0]],null,'#e0d0a7',3);
  const x=center(k),w=width*.46;
  shape([[x-w,toe],[x+w,toe],[x+8,toe+13],[x-8,toe+13]],'#a2b1a3','#465e57',2);
  shape([[x-w*.83,toe+1],[x+w*.83,toe+1],[x+5,toe+9],[x-5,toe+9]],'#385053');
  c.fillStyle='#d5d7bb';c.fillRect(x-7,toe+10,14,6);
 }
 const level=[.79,.52,.23,.035];
 function collector(k){
  const x=center(k),r=Math.min(53,width*.336),y=toe+31,h=H-67-y;
  ellipse(x,H-64,r+6,9,'#0b2528ba');
  c.beginPath();c.roundRect(x-r,y,2*r,h,7);c.fillStyle='#aed7d137';c.fill();c.lineWidth=2;c.strokeStyle='#bbe6e2';c.stroke();
  ellipse(x,y,r,5,'#1e4547');c.stroke();
 }
 function fillTank(k,progress){
  const x=center(k),r=Math.min(53,width*.336),y=toe+31,h=H-67-y;
  const amount=level[k]*(.87+angle/115)*progress,l=y+h*(1-amount);
  if(amount>0){
   g.fillStyle=grad(l,y+h,['#eda65b','#eabc73','#9ec9ae','#88d7d8'][k],['#904922','#a76638','#659e94','#69a99e'][k]);
   g.fillRect(x-r+1,l,2*r-2,Math.max(0,h*amount-1));
   g.fillStyle=['#ffcc8c','#ffdc91','#cbe6c7','#abf3e1'][k];
   g.beginPath();g.ellipse(x,l,r-1,Math.min(3,amount*h),0,0,Math.PI*2);g.fill();
  }
  g.fillStyle='#ffffff54';g.fillRect(x-r+5,y+4,3,h-8);
  for(let j=1;j<5;j++) g.fillRect(x+r-10,y+h*j/5,8,1.6);
  return l;
 }
 function landscape(){
  seed=762;
  top=(H-140)*(.45-(angle-10)*.009);toe=H-150;
  c.lineJoin='round';c.lineCap='round';valley();
  for(let i=0;i<4;i++){plot(i);collector(i)}
  draw();
 }
 function draw(){
  onTime(Math.round(100*t/duration),t<6?0:t<8?1:t<11?2:3);
  g.drawImage(back,0,0,W,H);
  g.lineCap='round';g.lineJoin='round';
  const k=selected;
  g.beginPath();
  for(const p of [[-.475,0],[.475,0],[.475,1],[-.475,1],[-.475,0]])g.lineTo(...project(k,...p));
  g.strokeStyle='#ffdf86';g.lineWidth=3.4;g.stroke();
  g.beginPath();
  const rainN=Math.round(W*.21*(1-ease((t-5.3)/.7)));
  for(let i=1;i<=rainN;i++){
   const y=((i*.618+t*(.94+(i%7)*.07))%1)*(toe+30)-20;
   // A fractional step across the full width avoids repeated columns at
   // viewport widths close to a multiple of the old pixel spacing.
   const x=((i*.41421356)%1)*W;
   g.moveTo(x,y);g.lineTo(x-2,y+7+i%8);
  }
  g.lineWidth=1.25;g.strokeStyle='#edffff87';g.stroke();
  for(let i=0;i<4;i++){
   // The steeper routes reach the outlets a little earlier. The last drops
   // arrive after rain stops. Leave a quiet interval before the next replay.
   const start=.85-.018*angle+i*.25,end=6.6-.018*angle+i*.53;
   const progress=clamp((t-start)/(end-start))*(1-ease(t-11));
   const x=center(i),l=fillTank(i,progress);
   if(t>=end)continue;
   g.beginPath();
   for(let j=0;j<[15,9,3,0][i];j++){
    const v=(t*(.39+angle*.015)*(1-i*.17)+j*.247)%1;
    if(v>t/start||v<(t-6)/(end-6))continue;
    g.moveTo(...path(i,j%3,v));g.lineTo(...path(i,j%3,Math.min(1,v+.033)));
   }
   g.strokeStyle='#d3ffff';g.lineWidth=[2.7,2.2,1.7,1][i];g.stroke();
   if(t<start)continue;
   const f=((t-start)*[2.5,1.8,1.15,.52][i])%1;
   g.strokeStyle=['#ffd297','#ffe1a3','#c0ede7','#bce8ed'][i];
   g.beginPath();g.moveTo(x,toe+16);g.lineTo(x,mix(toe+16,l,[1,.88,.45,.02][i]));
   g.lineWidth=[7,4,2,1][i];g.stroke();
   g.beginPath();g.moveTo(x,mix(toe+16,l-3,f));g.lineTo(x+1,mix(toe+16,l-3,f)+3);g.lineWidth=3;g.stroke();
   if(t-start<.15)continue;
   g.beginPath();g.ellipse(x,l,2+f*Math.min(width*.2,21),.5+2*f,0,0,Math.PI*2);
   g.strokeStyle='rgba(255,255,255,'+(1-f)+')';g.lineWidth=1.5;g.stroke();
  }
 }
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
  width=W*.242;scale=Math.min(2,devicePixelRatio);
  back.width=canvas.width=Math.round(W*scale);back.height=canvas.height=Math.round(H*scale);
  for(const ctx of [g,c])ctx.setTransform(scale,0,0,scale,0,0);
  landscape();
 }
 function frame(now){
  if(last)t=(t+Math.min(70,now-last)/1000)%duration;
  last=now;draw();raf=requestAnimationFrame(frame);
 }
 function schedule(){
  cancelAnimationFrame(raf);last=0;
  if(playing&&visible&&!document.hidden)raf=requestAnimationFrame(frame);
 }
 resize();
 new ResizeObserver(resize).observe(canvas);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(canvas);
 document.addEventListener('visibilitychange',schedule);
 return {
  plotAt(clientX,clientY){
   const box=canvas.getBoundingClientRect();
   const v=clamp((clientY-box.top-top)/(toe-top));
   const strip=width*(.8+.2*v);
   return Math.max(0,Math.min(3,Math.floor((clientX-box.left-W/2)/strip+2)));
  },
  show(a,k){selected=k;if(a!==angle){angle=a;landscape()}else draw()},
  position:()=>100*t/duration,
  seek(percent){t=duration*percent/100;draw()},
  run(value,restart=false){playing=value;if(restart){t=value?0:5.9;draw()}schedule()}
 };
}
