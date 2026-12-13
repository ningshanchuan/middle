// Each still is painted only on scene changes. Reeds, ripples and sky stay off the animation path.
function reedMarsh(canvas){
  const ctx=canvas.getContext('2d'),still=document.createElement('canvas'),front=document.createElement('canvas');
  for(const sheet of [still,front]){sheet.width=960;sheet.height=540}
  let c=ctx,scene=3,night,storm,t=0,last=0,frame=0,visible=false,playing=false;
  const {sin,cos}=Math;
  let seed,background=null;
  function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function path(d,fill,stroke,w=1){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function oval(x,y,w,h,f,a=0){
    const k=.55228475,u=k*w,v=k*h;
    c.save();c.translate(x,y);if(a)c.rotate(a);
    c.beginPath();c.moveTo(w,0);c.bezierCurveTo(w,v,u,h,0,h);c.bezierCurveTo(-u,h,-w,v,-w,0);
    c.bezierCurveTo(-w,-v,-u,-h,0,-h);c.bezierCurveTo(u,-h,w,-v,w,0);
    c.fillStyle=f;c.fill();c.restore();
  }
  function line(x,y,u,v,f,w=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=w;c.stroke();
  }
  function wash(y,end,...colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g;
  }
  function halo(x,y,r,col){
    const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
    oval(x,y,r,r,g);
  }
  const ripples=document.createElement('canvas');
  ripples.width=320;ripples.height=160;
  c=ripples.getContext('2d');seed=79;
  for(let i=0;i<88;i++){
    const x=rand()*320,y=rand()*160,w=2+rand()*23,h=.4+rand()*1.3;
    const ink=rand()<.55?'#c3f6ed26':'#1334502c';
    // Wrap each stroke at the tile edge so it repeats without a seam.
    for(const offset of [-320,0,320])oval(x+offset,y,w,h,ink);
  }
  c=ctx;
  function reeds(x,y,h,dark,pale,heads){
    const bend=h*(storm?.5:.11)+h*(rand()-.5)*.37,top=y-h;
    path('M'+x+' '+y+' q'+(bend*.12)+' '+(-h*.57)+' '+bend+' '+(-h),null,dark,h*.014+1);
    for(let i=0;i<3;i++){
      const z=.18+i*.23,b=x+bend*z*z,k=y-z*h,dx=(i%2||storm?1:-1)*(.12+rand()*.19)*h;
      path('M'+b+' '+k+'q'+dx*.2+' '+(-h*.2)+' '+dx+' '+(-h*.31)+'q'+(-dx*.5)+' '+h*.05+' '+(-dx)+' '+h*.31,i===1?pale:dark);
    }
    if(heads){
      c.save();c.translate(x+bend,top);c.rotate(Math.atan2(bend*1.8,h));
      oval(0,-h*.055,h*.022,h*.102,pale);
      for(let j=0;j<8;j++)line(0,-j*h*.015,(rand()-.5)*h*.08,-(j+4)*h*.015,pale,1.2);
      c.restore();
    }
  }
  function bank(x,y,width,h,light=false){
    const dark=night?'#082337':storm?'#0b333b':'#164849',mid=night?'#1f5360':storm?'#31625c':'#498171';
    const pale=night?'#92b8ae':storm?'#b9b377':'#dfc577';
    oval(x,y+7,width,h*.19,'#082b3f55');
    oval(x,y,width,h*.16,light?mid:dark);
    const n=Math.round(width*.49);
    for(let i=0;i<n;i++){
      const offset=rand()*2-1,u=x+width*offset;
      const height=h*(.28+.85*rand())*Math.sqrt(1-offset*offset);
      reeds(u,y+rand()*5,height,rand()<.45?mid:dark,rand()<.17?pale:mid,rand()<.22);
    }
    for(let i=0;i<30;i++){
      const u=x+(rand()*1.84-.92)*width;
      line(u,y+rand()*10,u+rand()*26,y+8,rand()<.6?dark:pale,1.3);
    }
  }
  function stills(){
    night=scene===1||scene===6;storm=scene===2||scene===3;seed=79;
    c=still.getContext('2d');c.lineCap='round';
    const sky=night?['#0c203e','#214971','#6aaba8']:storm?['#132139','#3e5f72','#cfddcc']:['#5faeb4','#f7cc90','#fff1bd'];
    const river=night?['#578998','#184569','#071e36']:storm?['#93bcbc','#3b8089','#0a394e']:['#ffe8b7','#64aca6','#165963'];
    c.fillStyle=wash(0,226,...sky);c.fillRect(0,0,960,230);
    const sun=scene===6?487:660;
    if(!storm){
      halo(sun,108,157,night?'#86c9ffc7':'#fff9dacc');oval(sun,108,night?32:44,night?32:44,'#fff7d8');
      if(night)for(let i=0;i<72;i++)oval(rand()*960,rand()*160,1,.9,'#f5f0ceac');
    }
    for(let i=0;i<30;i++){
      const x=rand()*1170-100,y=rand()*155;
      oval(x,y,80+rand()*245,(storm?17:3)*rand()+1,storm?'#121f3633':'#fff5da22',-.06);
    }
    if(storm){
      path('M-10 0H970V37 Q860 24 779 55 C710 42 632 99 518 75 Q448 65 375 104 Q284 82 237 107 Q90 128 -10 106Z','#13273d90');
      path('M0 137 Q121 154 274 119 T551 101 Q430 91 337 107 T0 118Z','#294357');
      path('M960 90 Q771 78 646 121 Q771 89 960 118Z','#304e62');
    }
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(0,235);
      for(let x=0;x<=960;x+=3)c.lineTo(x,177+14*i+sin(x/110+2*i)*10+sin(x/46)*4-rand()*8);
      c.lineTo(960,236);c.closePath();c.fillStyle=['#31556a69','#1c525ea1','#123b46'][i];c.fill();
    }
    c.fillStyle=wash(215,540,...river);c.fillRect(0,215,960,325);
    c.fillStyle=c.createPattern(ripples,'repeat');c.fillRect(0,215,960,325);
    for(let i=0;i<94;i++){
      const k=rand();
      oval(sun+(rand()-.5)*(80+300*k),218+k*310,4+rand()*44,rand()*1.7,storm?'#d6ebe546':'#fff4c384');
    }
    if(scene!==0){
      bank(68,255,284,100);bank(920,225,175,38,true);
      bank(68,363,309,116);
      bank(915,280,262,38);
      bank(878,380,238,62);
    }else{
      bank(30,231,168,49,true);
      for(let i=0;i<4;i++){
        let x=15+i*40;
        c.fillStyle='#dcc195';c.fillRect(x,187,38,21);
        path('M'+(x-5)+' 188l21 -14h13l14 14Z','#385458');
      }
    }
    if(scene>=2&&scene<=5){
      // The open gap between two runs of woven fence.
      for(let side=0;side<2;side++){
        c.save();c.translate(side?345:75,side?441:307);c.rotate(side?.17:-.19);
        for(let j=0;j<6;j++)line(0,-j*6,162,-j*6,'#6b493a',4);
        for(let i=0;i<10;i++){
          const x=i*18;
          line(x,5,x+3,-44-rand()*9,'#362f32',7);line(x,1,x+3,-44,'#e0ae6c',2);
        }
        c.restore();
      }
    }
    if(scene===6||scene===7)bank(302,405,239,53,true);
    c=front.getContext('2d');c.clearRect(0,0,960,540);
    for(let i=0;i<90;i++){
      let x=rand()*1000-20,h=(20+Math.pow(Math.abs(x-480)/480,4)*230)*(.6+rand()*.55);
      reeds(x,555,h,night?'#071c2d':'#062d38',i%3?'#15504d':'#c29f5d',i%5===0);
    }
    for(const [x,h] of [[-17,305],[33,217],[89,165],[918,160],[840,109],[941,270],[872,134]]){
      reeds(x,552,h,'#071f2a',night?'#709e98':'#ddba70',true);
    }
    c=ctx;
  }
  // Cache both directions of each bird and its wake together.
  const birds=[false,true].map(reverse=>{
    const tile=document.createElement('canvas');tile.width=152;tile.height=68;
    c=tile.getContext('2d');c.translate(76,43);if(reverse)c.scale(-1,1);
    path('M18 0Q9 7 -71 12 M10 2Q-20 0 -65 -5',null,'#e1fcf290',1.4);
    oval(-3,2,28,3,'#082838a3');oval(1,8,16,1.5,'#fcecc587');
    path('M-24 -14Q-12 -9 -2 -13Q8 -14 7 -23Q7 -32 16 -31Q25 -30 22 -21Q16 -18 19 -12Q22 -3 9 0Q-12 3 -19 -8Z','#fff9df');
    path('M-19 -12Q-6 -14 6 -10Q2 -1 -11 -5Z','#dfbf95');
    path('M-14 -10Q-3 -12 3 -10L-8 -7Z','#766c65');
    path('M21 -25L32 -22Q33 -19 21 -20Z','#ff9f39');oval(18,-26,1.6,1.6,'#232d39');
    c=ctx;return tile;
  });
  function duck(x,y,size,reverse=false){
    c.drawImage(birds[+reverse],x-76*size,y-43*size,152*size,68*size);
  }
  const light=document.createElement('canvas');
  light.width=light.height=24;c=light.getContext('2d');
  halo(12,12,11,'#ffe893b3');oval(12,12,1.6,1.6,'#ffefaf');c=ctx;
  const rail=document.createElement('canvas');
  rail.width=151;rail.height=65;c=rail.getContext('2d');
  for(let i=0;i<4;i++)line(3,16+i*10,147,16+i*10,i%2?'#b48a56':'#6b493a',5);
  for(let i=0;i<7;i++)line(9+i*21,4,7+i*21,62,'#9a7046',5);
  c=ctx;
  function person(x,y,s,father,lean=0,run=0){
    c.save();c.translate(x,y);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
    const coat=father?'#234054':'#df5035',shadow=father?'#122a3c':'#8d302f';
    for(const side of [-1,1]){
      const k=side*(run||7);
      line(0,-39,6+k*.42,-19,'#182936',12);line(6+k*.42,-19,k,-1-Math.abs(k)*.18,'#182936',10);
      line(k,-1-Math.abs(k)*.18,k+7,-2-Math.abs(k)*.18,'#1c252b',6);
    }
    c.translate(0,-38);c.rotate(lean);
    line(2,-33,18,-22+run*.25,shadow,11);line(18,-22+run*.25,31,-32+run*.28,'#d99765',7);
    path('M-18 3L-14 -30Q-9 -45 6 -41Q14 -38 14 -22L18 1Z',coat);
    path('M6 -38Q14 -32 13 -17L17 0H10Z',father?'#647878':'#ff9b51');
    oval(2,-51,12,15,'#efae79');oval(13,-49,3,2,'#efae79');
    path('M-9 -39Q-21 -57 -9 -66Q1 -73 16 -62L18 -56L7 -57L4 -49L0 -54L-3 -42Z','#101e29');
    oval(10,-52,1.2,1.5,'#202028');
    if(father){
      path('M-35 -55Q-28 -63 0 -77Q19 -70 33 -55Z','#ba884a');
      line(-32,-55,31,-55,'#eaca84',3);
    }
    line(-8,-33,-17-run*.42,-13,shadow,11);line(-17-run*.42,-13,-8-run*.8,1,'#d99765',7);
    c.restore();
  }
  const spread=[[644,234],[699,239],[756,237],[808,250],
    [680,316],[737,325],[799,306],[873,314],
    [559,416],[624,453],[686,426],[775,472],[866,432]];
  function paint(){
    c.drawImage(still,0,0);
    const wave=sin(t*2),p=Math.min(1,t/3.2),ease=p*p*(3-2*p);
    if(scene===2||scene===3){
      const lift=scene===3?Math.min(1,t/1.35):0,travel=1-(1-lift)**2;
      if(lift<1){
        c.save();c.globalAlpha=1-lift*lift;
        c.translate(300+travel*161,327-travel*135);c.rotate(-.52-travel*1.6);
        c.drawImage(rail,-75,-32);c.restore();
      }
    }
    if(scene<=1){
      c.save();c.translate(282+wave*8,357+wave*3);
      oval(0,4,161,8,'#082b3e80');person(-56,-9,1.23,true,.04);
      line(-43,-86,-111+wave*11,41,'#502f28',5);person(scene?0:68,-8,.92,false,scene?-.33:.08);
      path('M-159 -36Q-16 -18 155 -43L120 -6Q40 5 -127 0Z','#392b2c');
      path('M-158 -36Q-26 -16 155 -43L148 -36Q-7 -9 -151 -31Z','#d39b5d');c.restore();
    }else if(scene<=5){
      if(scene!==3)person(207,346,1.45,true,.12);
      const dx=scene===3?ease*197:scene===5?ease*115:0;
      const run=(scene===3||scene===5)&&p<1?sin(t*9)*26:scene===3?17:0;
      const x=(scene===2?261:320)+dx;
      person(x,364+wave*2,1.28,false,scene===2?-.27:scene===3?.39:.1,run);
      oval(x,365,37+wave*6,3,'#d4ecdca1');
    }else if(scene===6){
      person(346,392,1.18,false,-.16);
    }else{
      person(306,394,1.48,true,.26);
      c.save();c.translate(283,334);c.rotate(.82);person(0,0,.98,false,.1);c.restore();
    }
    spread.forEach(([x,y],i)=>{
      let k=1,rev=false;
      if(scene===2||scene===3){
        k=scene===2?0:Math.min(1,ease*(1+i%3*.1));
        const lane=Math.min(2,Math.floor(i/4));
        x=(1-k)*(401+i%4*44)+k*x;
        y=(1-k)*(294+lane*36)+k*y+sin(k*Math.PI)*(lane-1)*35;
      }else if(scene===1||scene>=6){
        x=(scene===1?489:405)+i%5*78+Math.floor(i/5)*27;y=289+Math.floor(i/5)*73+sin(i)*21;rev=true;
      }else if(scene===4||scene===5){
        if(i%3!==1)return;
      }else{x+=38*sin(t*.43)}
      duck(x+sin(t*1.8+i)*6,y+cos(t*2.8+i)*3,.43+(y-203)/371,rev);
    });
    if(storm){
      c.beginPath();
      for(let i=0;i<106;i++){
        const x=(i*137+t*310)%1020-50,y=(i*337+t*670)%600-50;
        c.moveTo(x,y);c.lineTo(x+11,y+24);
      }
      c.strokeStyle='#d0efee63';c.lineWidth=1.5;c.stroke();
    }
    if(scene===1){
      for(let i=0;i<24;i++){
        const x=(i*53)%960+10*sin(t+i),y=200+i*17%122+7*cos(t+i);
        c.globalAlpha=.58+.42*sin(t+i);
        c.drawImage(light,x-12,y-12);
      }
      c.globalAlpha=1;
    }
    c.drawImage(front,0,0);
  }
  function tick(now){
    frame=0;if(!visible||!playing||document.hidden)return;
    if(last)t+=Math.min(50,now-last)/1000;
    last=now;paint();frame=requestAnimationFrame(tick);
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);
    frame=last=0;
    if(visible&&playing&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  return {
    start(index,play,at=play?0:4){
      scene=index;
      // The storm pair and the dialogue pair each share their painted scenery.
      const backdrop=index===3?2:index===5?4:index;
      if(background!==backdrop){background=backdrop;stills()}
      t=at;playing=play;paint();sync();
    },
    elapsed(){return t},
    play(on){playing=on;sync()}
  };
}
