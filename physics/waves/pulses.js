// Each exhibit owns one elapsed-time clock. Discard gaps while outside the viewport.
const Waves = (() => {
  const by = id => document.getElementById(id);
  const say = (en, zh) => Lab.lang === 'zh' ? zh : en;
  const clamp = (v,lo,hi) => Math.max(lo,Math.min(hi,v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const put = (id,s) => {
    const el=by(id);
    if (el._waveText!==s) { el.textContent=s; el._waveText=s; }
  };
  function fit(cv) {
    const {width:w,height:h}=cv.getBoundingClientRect(), d=Math.min(1.5,devicePixelRatio);
    if (!w || !h) return;
    if (cv.width!==Math.round(w*d) || cv.height!==Math.round(h*d)){
      cv.width=Math.round(w*d); cv.height=Math.round(h*d);
    }
    const c=cv.getContext('2d');
    c.setTransform(cv.width/w,0,0,cv.height/h,0,0);
    return {c,w,h};
  }
  function clock(nodes,running,paint) {
    let raf=0, last=null;
    const visible=new Set();
    function frame(now){
      raf=0;
      const dt=last===null ? 0 : Math.max(0,now-last)/1000;
      last=now;
      paint(dt,visible);
      if (running()) request();
      else last=null;
    }
    function request(){
      if(!raf && visible.size && !document.hidden) raf=requestAnimationFrame(frame);
    }
    function sync(){
      if (!visible.size || document.hidden){
        cancelAnimationFrame(raf); raf=0; last=null;
      } else request();
    }
    const io=new IntersectionObserver(entries=>{
      for(const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
      sync();
    });
    const ro=new ResizeObserver(request);
    nodes.forEach(n=>{io.observe(n);ro.observe(n)});
    document.addEventListener('visibilitychange',sync);
    window.addEventListener('resize',request);
    return request;
  }
  return {by,say,put,fit,reduced,clamp,clock,clips:[]};
})();

(() => {
  const {by,say,put,fit,reduced,clamp,clock}=Waves;
  const cv=by('strand'), time=by('clock'), pos=by('position');
  const s={A:2,B:-2,t:reduced?2:0,x:1,playing:!reduced};
  const g=u=>Math.abs(u)>2?0:(1+Math.cos(Math.PI*u/2))/2;
  function sample(x,t=s.t) {
    const center=2.5*t-5;
    const a=s.A*g(x-center), b=s.B*g(x+center);
    return [a,b,a+b];
  }
  const signed=n=>Math.abs(n)<.005?'0':(n>0?'+':'−')+Number(Math.abs(n).toFixed(2));
  const resting=['The rope is straight for an instant.','这一瞬间，绳子是直的。'];
  const lines=[['Watch the red bead.','看红珠怎样运动。'],resting,
    ['The peaks meet.','两个脉冲的中心重合了。'],['Each pulse keeps its shape.','两个脉冲各自保持原形。'],
    ['Both peaks are zero.','两个峰值都是零。']];
  const examples=[
    ['At the centre, two centimetres up and two down give zero.','中点向上两厘米，向下两厘米，正好抵消。'],
    ['At the centre, two centimetres up and one down leave one centimetre up.','中点向上两厘米，向下一厘米，还剩向上一厘米。'],
    ['At the centre, two centimetres up twice gives four centimetres up.','中点两次都向上两厘米，合起来向上四厘米。'],
    ['Read A first, then B, under each bracket. The open ring marks the probe. The red bead belongs to the rope.','括号下先列 A 的位移，再列 B 的位移。圆圈标出探针，红珠固定在绳上。']
  ];
  Waves.clips.push(...lines,...examples);
  // Elapsed viewing time includes the 0.6 s hold. Physical time never exceeds 4 s.
  let elapsed=s.t===2 ? 2.6 : 0, drag=null, stillKey='', painted='';
  const wake=clock([by('field')],()=>s.playing,advance);
  function advance(dt){
    if(s.playing){
      elapsed=Math.min(4.6,elapsed+dt);
      if(4.6-elapsed<1e-9)elapsed=4.6;
      if(Math.abs(elapsed-2)<1e-9)elapsed=2;
      if(Math.abs(elapsed-2.6)<1e-9)elapsed=2.6;
      s.t=elapsed<2?elapsed:elapsed<2.6?2:elapsed===4.6?4:elapsed-.6;
      if(s.t===4) s.playing=false;
    }
    draw();
  }
  function seek(t,play=false){
    s.t=clamp(t,0,4);
    elapsed=s.t+(s.t>=2 ? .6 : 0);
    s.playing=play;
    wake();
  }
  function stop(){ s.playing=false; wake(); }
  function edit(k,v){ stop(); s[k]=clamp(Math.round(2*v)/2,-3,3); }
  function setPin(v){stop(); s.x=clamp(Math.round(v*10)/10,-12,12);pos.value=s.x;}
  function stroke(c,points,color,width,dash=[]){
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    c.setLineDash(dash); c.strokeStyle=color; c.lineWidth=width; c.stroke(); c.setLineDash([]);
  }
  function dot(c,x,y,r,fill,edge){
    c.beginPath(); c.arc(x,y,r,0,2*Math.PI);
    if(fill){ c.fillStyle=fill; c.fill(); }
    c.lineWidth=2; c.strokeStyle=edge; c.stroke();
  }
  const colors=['#63e4ed','#ffbf70'];
  function rope(canvas,t,mini=false){
    const box=fit(canvas); if(!box)return;
    const {c,w,h}=box, X=x=>w*(x+12)/24, Y=y=>h*(.5-y/13.5);
    c.clearRect(0,0,w,h);c.lineJoin='round';
    const rows=[[],[],[]];
    for(let i=0;i<=240;i++){
      const x=(i-120)/10, values=sample(x,t);
      for(let j=0;j<3;j++) rows[j].push(X(x),Y(values[j]));
    }
    if(!mini){
      stroke(c,[0,Y(0),w,Y(0)],'#8499ad',1,[3,5]);
      stroke(c,[X(s.x),0,X(s.x),h],'#bccde4',1,[2,4]);
      for(let j=0;j<2;j++){
        const k=j?'B':'A', x=X((j?-1:1)*(2.5*t-5)),y=Y(s[k]),rail=j?w-26:26;
        const grip=by('grip'+k);
        grip.style.top=y+'px';
        stroke(c,[rail,Y(-3)-14,rail,Y(3)+14],'#a2bed777',3);
        // Bend each leader away from the strand, even when both peaks are zero.
        const lift=j?19:-19;
        stroke(c,[rail,y,rail+(j?-25:25),y+lift,x,y+lift,x,y],colors[j]+'aa',1);
        stroke(c,rows[j],colors[j],2,j?[2,4]:[9,5]);
      }
    }
    stroke(c,rows[2],'#ffdea41c',mini?4:10);
    stroke(c,rows[2],'#fff7db',mini?2:3.5);
    if(!mini)for(let j=0;j<2;j++){
      const x=X((j?-1:1)*(2.5*t-5)), y=Y(s[j?'B':'A']), dir=j?-1:1;
      // A travelling arrow follows each component, including after crossing.
      const top=y-dir*19;
      stroke(c,[x-dir*13,top,x+dir*13,top,x+dir*6,top-5],colors[j],2);
      stroke(c,[x+dir*13,top,x+dir*6,top+5],colors[j],2);
      if(j){
        c.strokeStyle=colors[j];c.lineWidth=2;c.strokeRect(x-5,y-5,10,10);
      }else dot(c,x,y,5,null,colors[j]);
    }
    if(!mini) dot(c,X(s.x),Y(sample(s.x,t)[2]),11,null,'#b9d3ee');
    dot(c,X(1),Y(sample(1,t)[2]),mini?3:6.5,'#f5384e','#fff9e9');
  }
  function sum(id,x){
    const [a,b,y]=sample(x);
    put(id,signed(a)+' + ('+signed(b)+') = '+signed(y)+' cm');
  }
  function draw(){
    const key=[s.A,s.B,s.x,s.t,cv.clientWidth,cv.clientHeight,devicePixelRatio].join();
    if(painted!==key){rope(cv,s.t);painted=key;}
    const at=s.t===2, hold=at&&s.playing&&elapsed<2.6;
    const label=(!s.A&&!s.B)?4:at?(s.A===-s.B?1:2):s.t>2?3:0;
    put('moment',say(...lines[label]));
    const example=at && s.A===2 ? ({'-2':0,'-1':1,'2':2})[s.B] : undefined;
    put('explainPulse',say(...examples[example??3]));
    put('timer',s.t.toFixed(2)+' s · '+(!s.playing||hold?say('Paused','暂停'):say('Playing','播放')));
    put('playPulse',s.playing?say('Pause','暂停'):say('Play','播放'));
    time.value=s.t;
    time.setAttribute('aria-valuetext',s.t.toFixed(2)+' s');
    put('pin','⊕ '+s.x.toFixed(1)+' m');put('positionV',s.x.toFixed(1)+' m');
    sum('centerSum',0); sum('probeSum',s.x);
    for(const k of ['A','B']){
      const el=by('grip'+k), v=signed(s[k])+' cm';
      put('value'+k,k+' '+v);
      if(el.getAttribute('aria-valuetext')!==v){
        el.setAttribute('aria-valuenow',s[k]);el.setAttribute('aria-valuetext',v);
      }
    }
    if(reduced){
      const key=[s.A,s.B,cv.width].join();
      if(key!==stillKey){
        document.querySelectorAll('[data-at]').forEach(b=>rope(b.querySelector('canvas'),+b.dataset.at,true));
        stillKey=key;
      }
    }
  }
  for(const k of ['A','B']){
    const el=by('grip'+k);
    el.onpointerdown=e=>{
      if(drag||e.button!==0||!e.isPrimary)return;
      stop();el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,y:e.clientY,v:s[k],el};
    };
    el.onpointermove=e=>{
      if(drag?.id===e.pointerId && drag.el===el)
        edit(k,drag.v+(drag.y-e.clientY)*13.5/cv.clientHeight);
    };
    el.onpointercancel=el.onpointerup=el.onlostpointercapture=e=>{
      if(drag?.id===e.pointerId)drag=null;
    };
    el.onkeydown=e=>{
      const inc={ArrowUp:.5,ArrowDown:-.5,ArrowRight:.5,ArrowLeft:-.5,'+':.5,'-':-.5,Home:-6,End:6}[e.key];
      if(inc){e.preventDefault();edit(k,s[k]+inc);}
    };
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)drag=null});
  cv.onpointerdown=e=>{if(!drag&&e.isPrimary&&e.button===0)stop()};
  cv.onclick=e=>{if(drag)return;const r=cv.getBoundingClientRect();setPin(24*(e.clientX-r.left)/r.width-12)};
  time.onpointerdown=pos.onpointerdown=stop;
  time.oninput=()=>seek(+time.value);
  time.onkeydown=e=>{
    const next={Home:0,End:4,ArrowLeft:(Math.round(s.t*20)-1)/20,ArrowRight:(Math.round(s.t*20)+1)/20}[e.key];
    if(next!==undefined){e.preventDefault();seek(next);}
  };
  pos.oninput=()=>setPin(+pos.value);
  by('playPulse').onclick=()=>{
    if(s.playing)stop();
    else if(s.t===4)seek(0,true);
    else {s.playing=true;wake();}
  };
  by('meet').onclick=()=>seek(2);
  by('stepPulse').onclick=()=>seek((Math.round(s.t*20)+1)/20);
  by('replay').onclick=()=>seek(0,true);
  by('mirror').onclick=()=>edit('B',-s.A);
  by('same').onclick=()=>edit('B',Math.sign(s.A)*(Math.abs(s.B)||Math.abs(s.A)));
  by('restore').onclick=()=>{s.A=2;s.B=-2;setPin(1);seek(reduced?2:0,!reduced)};
  document.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>seek(+b.dataset.at));
  document.querySelectorAll('[data-change]').forEach(b=>{
    const [k,sign]=b.dataset.change;
    b.onpointerdown=stop;
    b.onclick=()=>edit(k,s[k]+(sign==='+' ? .5 : -.5));
  });
  draw();
  Lab.onLang(()=>{
    cv.ariaLabel=say('Two pulses on one string','一根绳上的两个脉冲');
    time.ariaLabel=say('Time in seconds','时间，单位秒');
    pos.ariaLabel=say('Probe position in metres','探针位置，单位米');
    for(const k of ['A','B']) by('grip'+k).ariaLabel=k+say(' signed peak in cm',' 带符号峰值，单位厘米');
    document.querySelectorAll('[data-change]').forEach(b=>b.ariaLabel=b.dataset.change+' 0.5 cm');
    draw();
  });
})();
