// Original ink studies. Coordinates use a 720 by 448 sheet of paper.
function inkPond(canvas, thumbnail, onChange) {
  const ctx=canvas.getContext('2d'), sheet=document.createElement('canvas');
  sheet.width=canvas.width; sheet.height=canvas.height;
  const {sin,cos,PI}=Math, tau=2*PI, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let seed=764;
  const rand=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296;
  const path=(c,d,color,width=0)=>{
    const p=new Path2D(d);
    if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(p)}
    else {c.fillStyle=color;c.fill(p)}
  };
  function dot(c,x,y,w,h,color,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=color;c.fill();
  }
  function wash(c,x,y,a,b){
    const g=c.createLinearGradient(0,0,x,y);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function leaf(c,x,y,size,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size*.73);
    // Split lotus leaf with radial folds and veins.
    const shades=['#20524cb9','#386e5ab0','#256252c7','#617743b4','#275249bf'];
    let r=82;
    for(let i=0;i<19;i++){
      const a=.26+i*.30, b=a+.31, end=75+rand()*15;
      c.beginPath();c.moveTo(0,0);c.lineTo(cos(a)*r,sin(a)*r);
      c.quadraticCurveTo(cos(a+.15)*98,sin(a+.15)*98,cos(b)*end,sin(b)*end);
      c.closePath();c.fillStyle=shades[i%5];c.fill();
      path(c,'M0 0 L'+(cos(a)*r*.94)+' '+(sin(a)*r*.94),'#20453986',1.6);
      r=end;
    }
    const g=c.createRadialGradient(0,0,0,0,0,86);
    g.addColorStop(0,'#113e3af2');g.addColorStop(.9,'#174b4380');g.addColorStop(1,'#174b4300');
    dot(c,-7,0,81,84,g);
    for(let i=0;i<40;i++)dot(c,rand()*100-65,rand()*85-47,rand()*3,rand()*2,'#112f2c49');
    for(const [a,b,s] of [[-38,14,6],[-26,9,2],[-15,-29,3]]){
      dot(c,a,b,s,s,'#ecf4d599');dot(c,a-1,b-1,s*.45,s*.45,'#fdfbed');
    }
    c.restore();
  }
  function paper(){
    const c=sheet.getContext('2d');c.scale(2,2);
    c.fillStyle=wash(c,270,450,'#faf3df','#e4ebe0');c.fillRect(0,0,720,448);
    for(const [x,y,r] of [[706,85,290],[183,487,232],[30,195,190]]){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#6aada361');g.addColorStop(1,'#94bca800');dot(c,x,y,r,r,g);
    }
    for(let i=0;i<140;i++){
      const x=rand()*720,y=rand()*448;
      dot(c,x,y,rand()*40,.4+rand()*.65,'#50958920',rand()*.08);
    }
    path(c,'M751 247 Q611 172 590 69 L594 70 Q622 166 751 240','#315e50');
    path(c,'M-8 378 Q90 356 125 442 Q89 361 -8 384','#4d695c');
    leaf(c,696,43,1.44,2.72);leaf(c,572,-27,1.04,1.83);leaf(c,24,424,1.5,-.7);
    leaf(c,157,451,.83,-1.84);
    // A half-open bud bends over the water.
    c.save();c.translate(606,105);c.rotate(-.38);
    for(let i=-3;i<=3;i++){
      c.save();c.rotate(i*.25);
      const h=58-Math.abs(i)*6;
      path(c,'M0 3 Q-22 -15 -2 -'+h+' Q19 -20 0 3',wash(c,0,-h,'#f7e9bec9','#b73f3bf0'));
      path(c,'M0 0 Q-11 -24 -2 -'+h,'#96283877',.85);c.restore();
    }
    path(c,'M0 7 Q-15 2 -19 -10 L0 -2 L17 -8 Q9 4 0 7','#496842');c.restore();
    for(let i=0;i<16;i++){
      const x=540+rand()*160,y=108+rand()*52;
      dot(c,x,y,1+rand()*5,rand()*2,'#a6392b9e',rand()-.55);
    }
    // A small fibre tile is printed once onto the cached paper.
    const tile=document.createElement('canvas');
    tile.width=192;tile.height=144;
    const grain=tile.getContext('2d');
    for(let i=0;i<380;i++){
      grain.fillStyle=i%2?'#2d342612':'#fff9de42';
      grain.fillRect(rand()*192,rand()*144,1+rand()*5.6,1.1);
    }
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,sheet.width,sheet.height);
  }
  const ink='#142828',thin='#172b2acc';
  function shrimp(c,x,y,angle,size,t,flex){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.lineCap='round';
    // Antennae have two different lengths and trail behind the rostrum.
    for(const side of [-1,1]){
      const wave=sin(t*1.4+side)*13;
      path(c,'M46 '+side*5+' C92 '+side*7+' 133 '+(side*63+wave)+' 197 '+(side*65+wave),thin,1);
      path(c,'M41 0 Q94 '+(side*23+wave)+' 158 '+(side*15+wave),thin,.7);
      path(c,'M39 0 C78 '+(side*14)+' 78 '+(side*91+wave)+' -1 '+(side*94+wave),'#152725ac',.8);
      // Jointed walking legs and a pincer.
      for(let j=0;j<4;j++){
        const a=24-j*10, b=a+9-j*3, d=side*(20+randLeg(t,j));
        path(c,'M'+a+' 0 L'+b+' '+d+' l'+(6-j*5)+' '+(side*10),'#273934a8',1.6);
      }
      c.save();c.scale(1,side);c.rotate(.12*sin(t+side));
      path(c,'M23 5 L52 25 L82 32 L104 48','#25403b9e',3);
      path(c,'M52 24 L82 31 L103 47',ink,1);
      path(c,'M99 44 Q114 39 129 44 L112 44 L104 48 L117 55 L129 57 Q114 59 100 49Z',thin);
      c.restore();
    }
    // Overlapping ink washes leave pale seams between tail segments.
    c.save();c.translate(-9,0);
    for(let j=0;j<6;j++){
      c.rotate(flex*(j===2?.36:.15)+.038*sin(t*2-j*.6));
      const w=18-j*.9,h=13-j*1.23;
      dot(c,-w*.55,0,w*.65,h,'#33494567');
      path(c,'M-1 '+-h+' Q-9 '+(-h-2)+' '+-w+' '+(-h*.7)+' Q-12 0 '+-w+' '+h*.8+' L-2 '+h+' Q4 0 -1 '+-h, wash(c,-w,0,'#203230ae','#53695921'));
      path(c,'M-2 '+(-h*.76)+' Q1 0 -4 '+h*.74,'#11242680',1.35);
      if(j<5)path(c,'M-5 3 q-5 10 -16 '+(12+sin(t*3+j)*4),'#2d403c98',1.3);
      c.translate(-w+.7,0);
    }
    for(let j=-1;j<2;j++){
      c.save();c.rotate(j*.42);path(c,'M0 1 Q-15 -8 -32 -2 Q-26 8 -9 5Z',wash(c,-30,0,'#39474263','#152623da'));c.restore();
    }
    c.restore();
    dot(c,11,0,31,15,'#47575466');
    path(c,'M-13 -12 Q2 -21 34 -10 L61 -2 L36 9 Q15 21 -13 11 Q-5 1 -13 -12',wash(c,39,-15,'#192e2c91','#54696522'));
    path(c,'M-9 -7 Q16 -14 42 0 Q28 -2 13 5 Q-4 7 -9 -7',ink);
    path(c,'M9 0 L70 -3 L31 3Z','#162828dd');
    for(const s of [-1,1]){
      path(c,'M27 0 L45 '+(s*9),ink,2.6);dot(c,45,s*9,5,2.9,'#061613',s*.23);
      dot(c,46,s*9-1,.85,.72,'#eee0c3');
    }
    c.restore();
  }
  function randLeg(t,j){return 3*sin(t*3+j*.65)}
  paper();
  shrimp(thumbnail.getContext('2d'),123,93,-.28,.86,1,.58);
  let time=0,playing=!reduce.matches,copy=false,target=null,raf=0,last=0,inView=true;
  const school=[[208,144,.32,1.06],[487,218,2.52,.91],[310,326,-.37,.76]];
  const angleGap=diff=>Math.atan2(sin(diff),cos(diff));
  function poses(){
    return school.map(([x,y,a,s],i)=>{
      const v=time*.65+i*2;
      x+=24*sin(v);y+=14*cos(v*.9);a+=.24*sin(v*.85);
      if(target){
        const dt=time-target.at, start=target.angles[i];
        const f=Math.min(1,dt*1.55);
        const turned=start+target.turns[i]*f*f*(3-2*f);
        const back=Math.min(1,Math.max(0,dt-2.1)/1.6);
        // Keep the same return direction, even if the idle angle crosses ±π.
        const home=target.home[i];
        a=turned+(angleGap(home-turned)+a-home)*back*back*(3-2*back);
      }
      return [x,y,a,s,time*1.6+i*2,.58*sin(v*2.46+.45)];
    });
  }
  function draw(){
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(sheet,0,0);ctx.scale(2,2);
    if(copy){
      for(const p of [[181,104],[354,222],[515,342]])shrimp(ctx,...p,-.44,.86,0,.41);
      return;
    }
    if(target){
      const age=time-target.at;
      for(let i=0;i<3;i++){
        const r=age*55+18+i*15;
        if(age>=2.6)break;
        ctx.beginPath();ctx.ellipse(target.x,target.y,r,r*.55,0,0,tau);
        ctx.strokeStyle='rgba(23,98,95,'+(.59*(1-age/2.6))+')';ctx.lineWidth=1.6;ctx.stroke();
      }
    }
    for(const p of poses())shrimp(ctx,...p);
  }
  function tick(now){
    if(last)time+=Math.min(.05,(now-last)/1000);
    if(target&&time-target.at>=3.7)target=null;
    last=now;draw();raf=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(raf);last=0;
    if(!inView||document.hidden)return;
    draw();
    if(playing&&!copy)raf=requestAnimationFrame(tick);
  }
  const update=()=>{sync();onChange(copy,playing&&!copy)};
  function ripple(x,y){
    const now=poses();
    const angles=now.map(p=>p[2]);
    const turns=now.map(([px,py,a])=>angleGap(Math.atan2(y-py,x-px)-a));
    const home=school.map((p,i)=>p[2]+.24*sin((time*.65+i*2)*.85));
    copy=false;target={x,y,angles,turns,home,at:time-(playing?0:.66)};update();
  }
  let start;
  canvas.onpointerdown=e=>{if(e.button===0&&e.isPrimary)start=[e.clientX,e.clientY,e.pointerId]};
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{start=null};
  canvas.onpointermove=e=>{
    if(start&&start[2]===e.pointerId&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>14)start=null;
  };
  canvas.onpointerup=e=>{
    if(!start||e.pointerId!==start[2])return;
    const distance=Math.hypot(e.clientX-start[0],e.clientY-start[1]);
    start=null;
    const box=canvas.getBoundingClientRect();
    if(distance>14||e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
    ripple((e.clientX-box.left)*720/box.width,(e.clientY-box.top)*448/box.height);
  };
  let turn=0;
  const nextRipple=()=>ripple(...[[405,95],[165,253],[493,320]][turn++%3]);
  document.getElementById('ripple').onclick=nextRipple;
  canvas.onclick=e=>{if(!e.detail)nextRipple()};
  canvas.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(!e.repeat)nextRipple();
    }
  };
  document.getElementById('copy').onclick=()=>{copy=true;target=null;update()};
  document.getElementById('observe').onclick=()=>{copy=false;target=null;update()};
  document.getElementById('play').onclick=()=>{playing=copy||!playing;copy=false;update()};
  function replay(){
    copy=false;target=null;time=turn=0;playing=!reduce.matches;
    if(playing)ripple(363,235);else update();
  }
  document.getElementById('replay').onclick=replay;
  reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;update()}});
  document.addEventListener('visibilitychange',sync);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(canvas);
  replay();
  return ()=>onChange(copy,playing&&!copy);
}
