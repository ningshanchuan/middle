// A top-down illustration. Pool tiles, caustics and lane floats are painted just once.
function makePool(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx) return ()=>{};
  const tau=2*Math.PI, {cos,sin}=Math;
  const texture=document.createElement('canvas');
  texture.width=canvas.width; texture.height=canvas.height;
  const t=texture.getContext('2d');
  ctx.scale(2,2); t.scale(2,2);
  let seed=710;
  const rnd=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296;
  const water=t.createLinearGradient(0,0,175,400);
  ['#04537c','#179caa','#238fa6','#055176'].forEach((c,i)=>water.addColorStop(i/3,c));
  t.fillStyle=water;t.fillRect(0,0,720,400);
  for(let y=0;y<400;y+=32)for(let x=0;x<720;x+=32){
    t.fillStyle='rgba(161,255,243,'+rnd()*.07+')';t.fillRect(x,y,31,31);
  }
  t.fillStyle='#063c6370'; t.fillRect(0,185,720,30);
  t.fillRect(654,126,23,148);
  t.fillStyle='#a8fff82e';t.fillRect(0,186,720,2);
  // A jittered, shared grid of bowed edges catches broken streaks of sunlight.
  const row=y=>Array.from({length:21},(_,x)=>[x*43-52+rnd()*33,y*31-32+rnd()*27]);
  let prev=row(0);
  for(let y=1;y<16;y++){
    const cur=row(y);
    cur.forEach(([x,v],i)=>{
      for(const [a,b] of [prev[i],...(i?[cur[i-1]]:[])]){
        t.beginPath();t.moveTo(x,v);
        t.quadraticCurveTo((x+a)/2+18*rnd()-9,(v+b)/2+20*rnd()-10,a,b);
        t.strokeStyle='#acfff70a';t.lineWidth=7;t.stroke();
        t.strokeStyle='rgba(179,255,245,'+(.035+.17*rnd())+')';t.lineWidth=.8+rnd()*2;t.stroke();
      }
    });
    prev=cur;
  }
  for(const y of [5,395]){
    t.fillStyle='#063a5590'; t.fillRect(0,y-4,720,15);
    for(let i=0;i<60;i++){
      const x=i*12;
      t.fillStyle=i%15<5?'#ffad62':'#bfefdc'; t.fillRect(x,y-7,10,14);
      t.fillStyle='#FFFFFFA1';t.fillRect(x,y-4,10,4);
      t.fillStyle='#143d5b70';t.fillRect(x,y+4,10,3);
    }
  }
  const bubbles=Array.from({length:85},()=>[rnd(),rnd()*2-1,rnd()*4+1]);
  const shapes=new Map();
  const path=(d,fill,line,w=1)=>{
    if(!shapes.has(d))shapes.set(d,new Path2D(d));
    const p=shapes.get(d);
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke(p)}
  };
  const oval=(x,y,rx,ry,c,rot=0)=>{
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,tau);ctx.fillStyle=c;ctx.fill()
  };
  ctx.lineCap=ctx.lineJoin='round';
  function segment(a,b,w,r,c){
    const dx=b[0]-a[0],dy=b[1]-a[1],ang=Math.atan2(dy,dx);
    ctx.save();ctx.translate(...a);ctx.rotate(ang);
    const length=Math.hypot(dx,dy);
    ctx.beginPath();ctx.arc(0,0,w,Math.PI/2,1.5*Math.PI);
    ctx.arc(length,0,r,-Math.PI/2,Math.PI/2);ctx.closePath();
    ctx.fillStyle=c;ctx.fill();ctx.restore();
  }
  const poses=[
    [59,41,120,42],[50,54,95,51],[15,59,44,38],[-35,56,-21,26],
    [-55,38,-100,26],[-46,66,-92,71],[-4,88,-34,106],[43,73,83,91]
  ];
  function arm(u,side){
    const i=Math.floor(u*8),k=u*8-i;
    const [a,b,x,y]=poses[i].map((v,j)=>{
      const at=n=>poses[(i+n+8)%8][j],next=at(1);
      return v+.5*k*((next-at(-1))+k*((2*at(-1)-5*v+4*next-at(2))+k*(3*v-at(-1)-3*next+at(2))));
    });
    const shoulder=[0,side*29],elbow=[a,b*side],wrist=[x,y*side];
    const dir=Math.atan2((y-b)*side,x-a),under=u<.51;
    const skin=under?'#88c1ba':'#f5ae76',shade=under?'#418d99':'#b85b47';
    segment(shoulder,elbow,16,10,shade); segment(elbow,wrist,10,6,shade);
    segment([1,side*29-2],[a,b*side-2],13,8,skin);
    segment([a,b*side-2],[x,y*side-2],8,5,skin);
    oval(x+9*cos(dir),y*side+9*sin(dir),15,7,skin,dir);
    if(!under)segment([a*.32,b*.32*side+side*19-6],[a*.84,b*.84*side+side*4-6],3,1,'#ffe4b1');
  }
  function swim(u,offBeat){
    const other=(u+.5)%1;
    ctx.save();ctx.rotate(.025*sin(tau*u));
    oval(-30,12,126,39,'#00375644');
    for(const side of [-1,1]){
      const kick=sin(u*3*tau+(offBeat?1.5*sin(tau*u):0))*side;
      const hip=[-86,side*14],knee=[-160+kick*6,side*17+kick*3],foot=[-226+kick*7,side*17+kick*6];
      segment(hip,knee,16,10,'#5a9f9e');
      segment(knee,foot,10,6,'#81c2b4');
      oval(foot[0]-11,foot[1],18,7,'#96d1bf',side*.24);
    }
    if(u<.51)arm(u,-1);
    if(other<.51)arm(other,1);
    path('M-69 -22Q-94 -33 -133 -26L-131 -3L-107 0L-131 3L-133 26Q-94 33 -69 22Z','#0b3963');
    path('M-126 -26L-125 -6M-126 26L-125 6',null,'#ffb361',4);
    path('M-87 -24C-42 -19 -24 -51 4 -43Q20 -39 18 -19L32 -14V14L18 19Q20 39 4 43C-24 51 -42 19 -87 24Q-98 0 -87 -24Z','#cb734d');
    path('M-86 -22C-42 -20 -14 -52 7 -39Q15 -35 15 -18L30 -10V10L13 19Q9 38 0 36C-24 37 -42 13 -86 19Z','#f8b17a');
    path('M-92 -23Q-65 -20 -21 -38L-9 -41Q-27 0 -9 41L-21 38Q-65 20 -92 23Z','#112e53');
    path('M-21 -36Q-39 0 -21 36M-79 -22Q-86 0 -79 22',null,'#52d2cc',4);
    path('M-11 -40Q-50 0 -11 40M-11 -40Q-7 -19 -48 0Q-7 19 -11 40',null,'#112e53',6);
    if(u>=.51)arm(u,-1);
    if(other>=.51)arm(other,1);
    oval(36,0,28,22,'#b25c43');
    oval(49,0,18,20,'#ef9f67');
    oval(34,0,27,24,'#e65a33');
    oval(32,-3,24,20,'#ff883f');
    path('M18 -12Q30 -25 47 -15',null,'#ffc876',4);
    path('M52 -19Q9 -11 14 0Q9 11 52 19',null,'#182e48',3);
    for(const s of [-1,1]){
      oval(54,19*s,10,5,'#0c2742',s*-.35);
      oval(56,19*s,6,2,'#85e7ee',s*-.35);
    }
    ctx.restore();
  }
  // Cubic Bézier curves double as paths for the moving light and the inked arrows.
  const outward=[165,56,265,28,455,28,555,56];
  const back=[ [555,56,702,59,715,344,548,344],
               [548,344,430,362,290,362,172,344],
               [172,344,5,344,18,59,165,56] ];
  function curve(p,f){
    const a=1-f;
    return [0,1].map(i=>a**3*p[i]+3*a*a*f*p[i+2]+3*a*f*f*p[i+4]+f**3*p[i+6]);
  }
  function link(p,color){
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.bezierCurveTo(...p.slice(2));
    ctx.strokeStyle='#05304e70';ctx.lineWidth=8;ctx.stroke();
    ctx.strokeStyle=color;ctx.lineWidth=4;ctx.stroke();
  }
  function arrow(p,f,color){
    const [x,y]=curve(p,f),[aheadX,aheadY]=curve(p,f+.001);
    const angle=Math.atan2(aheadY-y,aheadX-x);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    path('M-12 -10L8 0L-12 10L-7 0Z',color);ctx.restore();
  }
  return function draw(seconds,stage,returning){
    ctx.drawImage(texture,0,0,720,400);
    const u=seconds/2.6%1;
    const x=383+sin(u*tau*2)*4+stage*8;
    // In the imagined diary the first attempt and the unchanged repeat drift off beat.
    const offBeat=stage===1||(!returning&&stage>1);
    ctx.save();ctx.translate(x,200);
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const f=(u*2+j*.2)%1;
        ctx.save();ctx.translate(25-f*135,0);ctx.scale(1,s);
        ctx.globalAlpha=(1-f)*.57;
        path('M43 15Q34 44 -17 50T-158 72T-300 89',null,'#d2fff8',1+3*f);
        ctx.restore();
      }
    }
    swim(u,offBeat);
    for(const [offset,d,r] of bubbles){
      const f=(offset+seconds*.66)%1;
      const near=offset<.57,side=d>0?1:-1;
      const a=near?52-f*220:-219-f*132;
      const b=near?side*(23+Math.abs(d)*35+f*25):d*(21+f*28);
      ctx.globalAlpha=(1-f)*.82;
      oval(a,b,r*1.75,r*.76,'#e3ffff',d*.5);
    }
    ctx.restore();
    const cream='#f3ffff',gold='#ffda87';
    link(outward,cream);arrow(outward,.81,cream);
    if(returning){
      back.forEach(p=>link(p,gold));
      arrow(back[2],.36,gold);arrow(back[0],.36,gold);
    }
    const curves=returning?[outward,...back]:[outward];
    for(let j=0;j<10;j++){
      const f=((seconds/1.3-j*.011)%1+1)%1*curves.length;
      const [a,b]=curve(curves[Math.floor(f)],f%1);
      ctx.globalAlpha=1-j/10;
      oval(a,b,9-j*.69,9-j*.69,j?gold:'#fff');
    }
    ctx.globalAlpha=1;
  };
}
