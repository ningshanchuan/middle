function initSnowWindow(work, playReading, meta) {
  const $ = id => document.getElementById(id);
  const root = $('snow-exhibit');
  const canvas = $('snow-canvas');
  const ctx = canvas.getContext('2d');
  const paper = document.createElement('canvas');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const B = (en,zh) => ({en,zh});
  const {L} = Lab;
  const spoken = [];
  function register(pair) {
    for (const lang of ['en','zh']) spoken.push([pair[lang],lang]);
    return pair;
  }
  const replies = work.lines.slice(2,4).map(line => line.original.split('“')[1].split('”')[0]);
  const gloss = [
    B('Salt scattered in the air comes close.','把盐撒在空中，大概可以相比。'),
    B('Better still, willow fluff rising on the wind.','不如说柳絮借着风飘起来。')
  ];
  const terms = [
    ['撒','sǎ',B('Scatter in several directions.','向四周散开。')],
    ['撒盐','sǎ yán',B('Scatter salt.','把盐撒开。')],
    ['空中','kōng zhōng',B('In the air.','在空中。')],
    ['差可拟','chā kě nǐ',B('Close enough to compare. 差 means roughly.','差是大致，拟是相比。大致可以相比。')],
    ['未若','wèi ruò',B('Not as good as the next comparison.','不如，引出另一种比法。')],
    ['柳絮','liǔ xù',B('The fluff on willow seeds.','柳树种子上附着的白色绒毛。')],
    ['因风起','yīn fēng qǐ',B('Rise on the wind. 因 means “with the help of.”','借着风飘起。因是凭借，起是向上飘。')],
    ['因','yīn',B('Here the wind carries the fluff.','凭借，这里指借助风力。')],
    ['起','qǐ',B('Rise or lift.','向上扬起。')]
  ];
  const evidence = {
    cast:B('撒 scatters the grains. Their brightness can suggest snow.','“撒”让盐粒散开，点点白光让人想到雪。'),
    fluff:B('Willow fluff is light and floats in the wind in spring. Xie Daoyun compares it to snowflakes.','春天的柳絮很轻，能随风飘动。谢道韫用它来比雪花。'),
    rise:B('因 means “with the help of.” In 因风起, the wind lifts the fluff.','“因”是凭借。“因风起”写柳絮借着风向上飘。')
  };
  const paths = {
    up:B('Solid stroke rises.','实线向上扬起。'),
    down:B('Solid stroke falls. 起 means rise.','实线向下落。原句的“起”仍写上扬。'),
    level:B('Solid stroke sweeps across.','实线横穿窗前。'),
    turn:B('Solid stroke rises and turns back.','实线上扬，再回转。')
  };
  const phases = [B('Scatter','撒开'),B('Sweep','运笔'),B('Settle','收笔')];
  const fan = B('Dots fan down.','点线向下散开。');
  const empty = B('Both strokes are hidden. Select a phrase to bring one back.','两道笔迹已隐藏。点原句中的词可重现笔迹。');
  const join = (a,b) => B([a.en,b.en].filter(Boolean).join(' '),a.zh+b.zh);
  const blank = B('','');
  const summary = (a,b,phase) => {
    if (!a && !b) return empty;
    if (phase===phases[0] || !b) return join(B('Scatter ·','撒开 · '),fan);
    return join(B(phase.en+' ·',phase.zh+' · '),join(a?fan:blank,b||blank));
  };
  for (const phase of phases) for (const a of [true,false]) for (const b of [null,...Object.values(paths)]) register(summary(a,b,phase));
  Object.values(evidence).forEach(register);
  for (const text of replies) spoken.push([text,'zh',meta]);
  const mark = (key,text) => `<button type="button" data-word="${key}">${text}</button>`;
  const [salt,willow] = replies;
  root.querySelector('.snow-couplet').innerHTML =
    `<div>${mark('cast',salt.slice(0,2))}${salt.slice(2)}</div>`+
    `<div>${willow.slice(0,2)}${mark('fluff',willow.slice(2,4))}${mark('rise',willow.slice(4,7))}${willow.slice(7)}</div>`;
  $('snow-gloss').innerHTML = replies.map((line,i) => {
    const start = i ? 4 : 0, end = i ? 7 : 1;
    return `<div><span lang="zh-Hans" class="snow-bracket" data-noread>${line.slice(0,start)}<b>${line.slice(start,end)}</b>${line.slice(end)}</span>
      <p data-zh="${gloss[i].zh}">${gloss[i].en}</p></div>`;
  }).join('');
  $('snow-listen-gloss').onclick = () => {
    const notes = $('snow-gloss').querySelectorAll('p');
    playReading(gloss.map((pair,i)=>({text:L(pair),target:notes[i]})), null, .95, Lab.lang);
  };
  $('snow-terms').innerHTML = terms.map(([word,py,def]) => {
    spoken.push([word,'zh']);
    return `<div><dt>${word}<span data-noread>${py}</span></dt><dd data-zh="${def.zh}">${def.en}</dd></div>`;
  }).join('');
  document.querySelectorAll('#snow-window [data-zh],.snow-context [data-zh],.snow-eras [data-zh],.snow-head [data-zh],#authors > h2,#practice > h2,#wj-syntax').forEach(node=>{
    if (!node.closest('button,a,[data-noread]')) register(B(node.textContent,node.dataset.zh));
  });
  const unique = Array.from(new Map(spoken.map(row=>[row[1]+row[0],row])).values());
  Lab.readAll(()=>unique);
  // One normalized path. Its last four example samples settle beside the final verb.
  const example = [[.32,.23],[.39,.28],[.47,.30],[.54,.25],[.61,.13],[.68,.075],
    [.74,.09],[.76,.15],[.72,.20],[.65,.22],[.61,.19],[.62,.155],[.66,.15]];
  const state = {path:example, time:motion.matches?5000:0, word:'rise', salt:true, willow:true};
  let held = motion.matches, visible=false, last=0, frame=0, drag=null, fade=null;
  let W,H,scale,hits=[],lightweight=false;
  const clamp = (x,min=0,max=1) => Math.max(min,Math.min(max,x));
  const mix = (a,b,t) => a+(b-a)*t;
  const delta = (path,axis) => path.at(-1)[axis]-path[0][axis];
  const isLift = path => path===example;
  const direction = path => isLift(path)?'turn':delta(path,1)<-.045?'up':delta(path,1)>.045?'down':'level';
  const stage = () => state.salt && state.time < 1500 ? 0 : state.time < 3500 ? 1 : 2;
  const words = [...root.querySelectorAll('[data-word]')];
  const layers = [...root.querySelectorAll('[data-layer]')];
  const hold = root.querySelector('[data-act="hold"]');
  const label = (node,value) => { if (node.dataset.current!==value) {node.dataset.current=value;node.textContent=value;} };
  function describe(){
    const phase=phases[stage()];
    const selected=(!state.willow || stage()===0) ? 'cast' : state.word;
    label($('snow-summary'),L(summary(state.salt,state.willow && paths[direction(state.path)],phase)));
    label($('snow-evidence'),L(evidence[selected]));
    for(const node of words) node.setAttribute('aria-pressed',node.dataset.word===selected);
    for(const node of layers) node.setAttribute('aria-pressed',state[node.dataset.layer]);
    hold.setAttribute('aria-pressed',held);
    hold.textContent=L(held?B('Release','继续'):B('Hold','暂停'));
  }
  // Seeded paper fibres and brush silhouettes are painted only at resize.
  function randomSequence() {
    let seed=426;
    return () => (seed = seed*16807%2147483647)/2147483647;
  }
  const random=randomSequence();
  const grains=Array.from({length:36},(_,i)=>[i/35, random(), random(), random()]);
  const flakes=Array.from({length:26},()=>[random(),random(),random()]);
  function resize(){
    W=canvas.clientWidth; H=canvas.clientHeight;
    if(!W||!H) return;
    diagram={};
    const line = root.querySelector('.snow-couplet').lastElementChild;
    const edge = (line.offsetWidth || 200) / 2;
    const side = Math.min(.95,.5+Math.max((edge+34)/W,.23));
    example.splice(13,4,[side,.31],[side,.59],[side,1-49/H],[.5+(edge+10)/W,1-43/H]);
    if(!ctx) return;
    scale=Math.min(devicePixelRatio,1.6,1300/W);
    paper.width=canvas.width=Math.round(W*scale);
    paper.height=canvas.height=Math.round(H*scale);
    const g=paper.getContext('2d'), rng=randomSequence();
    g.scale(scale,scale);
    const sky=g.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#081527'); sky.addColorStop(.58,'#203f55'); sky.addColorStop(1,'#101d2c');
    g.fillStyle=sky; g.fillRect(0,0,W,H);
    const haze=g.createRadialGradient(.21*W,.37*H,0,.21*W,.37*H,.51*W);
    haze.addColorStop(0,'#9cc9d932');haze.addColorStop(1,'#6995b000');
    g.fillStyle=haze;g.fillRect(0,0,W,H);
    for(let j=0;j<3;j++){
      g.fillStyle=['#57728444','#263f54ad','#0e2133aa'][j];
      g.beginPath();g.moveTo(0,H);
      for(let x=0;x<=W+4;x+=4)g.lineTo(x,H*(.64+.09*j+.07*Math.sin(x/W*6+j*3)+.024*Math.sin(x/W*22+j))+rng()*2);
      g.lineTo(W,H);g.fill();
    }
    // A bare plum branch at the edge of the pane.
    function branch(x,y,length,angle,r){
      const ex=x+length*Math.cos(angle),ey=y+length*Math.sin(angle);
      g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.lineCap='round';
      g.lineWidth=r;g.strokeStyle='#09192add';g.stroke();
      if(r>2){
        g.beginPath();g.moveTo(x,y-r*.43);g.lineTo(ex,ey-r*.45);
        g.lineWidth=r*.24;g.strokeStyle='#cce1e6a0';g.stroke();
      }
      if(r<1.15){
        if(rng()>.5){g.fillStyle='#e7a385';g.beginPath();g.arc(ex,ey,1.4+rng(),0,Math.PI*2);g.fill();}
        return;
      }
      branch(ex,ey,length*.79,angle+(rng()-.48)*.86,r*.67);
      branch(ex,ey,length*.59,angle+(rng()<.5?1:-1)*(.4+rng()*.7),r*.51);
    }
    branch(W+8,H*.76,Math.min(W*.088,82),-2.32,9);
    branch(-3,H*.18,Math.min(W*.067,60),.28,5);
    for(let i=0;i<Math.floor(W*H/36);i++){
      g.fillStyle=i%2?'#f4e3c813':'#040e1f26';
      g.fillRect(rng()*W,rng()*H,.5+rng()*3,.8);
    }
    const sill=g.createLinearGradient(0,H-42,0,H);
    sill.addColorStop(0,'#eba96c00');sill.addColorStop(.79,'#db936727');sill.addColorStop(.8,'#d9b28b');sill.addColorStop(1,'#533f35');
    g.fillStyle=sill;g.fillRect(0,H-42,W,42);
    schedule();
  }
  function point([x,y]){return [x*W,y*H];}
  function scatter(path){
    const [x,y]=path[0];
    return grains.map(([t,a,b,c])=>[clamp(x+(a-.5)*(.04+.29*t),.02,.98),mix(y,Math.min(.965,Math.max(.655,y+.40)),.61+.39*t)-.018*b,c]);
  }
  function dot(x,y,r,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  const strokeProgress = time => clamp((time-1500)/2000)*.75+clamp((time-3500)/1500)*.25;
  function paint({path,time,salt,willow,word},alpha,hit){
    const dots=salt ? scatter(path) : [];
    ctx.globalAlpha=alpha;
    const [x,y]=point(path[0]);
    if(salt){
      for(let i=0;i<dots.length;i+=lightweight?2:1){
        const [u,v,size]=dots[i];
        const t=clamp(time/1350+.08-i*.0035);
        const px=mix(x,W*u,t),py=mix(y,H*v,t*t);
        dot(px,py,1+size*1.75,word==='cast'?'#ffdda7':'#f9f5e8');
        if(hit)hits.push([px,py,'cast']);
      }
    }
    const progress=strokeProgress(time);
    if(willow && progress>0 && path.length>1){
      const n=(path.length-1)*progress;
      const pts=path.slice(0,1+Math.floor(n)).map(point);
      if(pts.length<path.length){
        const [a,b]=pts.at(-1), [c,d]=point(path[pts.length]);
        pts.push([mix(a,c,n%1),mix(b,d,n%1)]);
      }
      const [ex,ey]=pts.at(-1);
      ctx.beginPath();ctx.moveTo(x,y);
      for(let i=1;i<pts.length-1;i++){
        const [a,b]=pts[i],[c,d]=pts[i+1];
        ctx.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);
      }
      ctx.lineTo(ex,ey);
      ctx.lineCap='round';ctx.lineJoin='round';
      ctx.strokeStyle='#e1f8f921';ctx.lineWidth=7;ctx.stroke();
      ctx.strokeStyle=word==='rise'?'#c2f4fa':'#a0cedb';ctx.lineWidth=2;ctx.stroke();
      if(hit)pts.forEach(([a,b],i)=>{
        if(!i)return;
        const [c,d]=pts[i-1],count=Math.ceil(Math.hypot(a-c,b-d)/10);
        for(let k=1;k<=count;k++)hits.push([mix(c,a,k/count),mix(d,b,k/count),'rise']);
      });
      ctx.save();ctx.translate(ex,ey);ctx.rotate(-.62);
      if(word==='fluff')ctx.scale(1.45,1.45);
      ctx.lineWidth=.9;ctx.strokeStyle='#fff8dfd9';
      for(let i=-6;i<=6;i++){
        ctx.beginPath();ctx.moveTo(-6,2);ctx.quadraticCurveTo(1,i*.7,7+4*Math.cos(i),i*1.55);ctx.stroke();
      }
      dot(-6,2,2.2,'#ffdda6');ctx.restore();
      if(hit)hits.push([ex,ey,'fluff']);
    }
    if(salt||willow)dot(x,y,3.4,'#ffdeb1');
    ctx.globalAlpha=1;
  }
  function draw(){
    if(!ctx||!W)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);
    ctx.setTransform(scale,0,0,scale,0,0);
    hits=[];
    if(!lightweight)for(const [u,v,r] of flakes)dot(u*W,v*H,.6+r*1.4,'#f6fbff77');
    if(fade)paint(fade.from,fade.opacity,false);
    paint(state,fade?Math.max(.14,1-fade.opacity):1,true);
    if(drag)dot(...point(state.path.at(-1)),3,'#ffdfab');
    const p=state.path, n=Math.ceil((p.length-1)*strokeProgress(state.time));
    if(p===diagram.path && n===diagram.n && state.salt===diagram.salt && state.willow===diagram.willow)return;
    diagram={path:p,n,salt:state.salt,willow:state.willow};
    const xy=([x,y])=>`${(x*104+3).toFixed(1)} ${(y*66+2).toFixed(1)}`;
    const start=xy(p[0]);
    const end=Math.min(.965,Math.max(.655,p[0][1]+.40));
    $('snow-dots').setAttribute('d',state.salt?[-.15,0,.15].map(dx=>`M${start} L${xy([clamp(p[0][0]+dx),end])}`).join(''):'');
    $('snow-curve').setAttribute('d',state.willow&&n?'M'+p.slice(0,n+1).map(xy).join(' L'):'');
  }
  let diagram={};
  function schedule(){
    if(ctx && !frame && visible && !document.hidden)frame=requestAnimationFrame(snowFrame);
  }
  function snowFrame(now){
    frame=0;
    const dt=last?clamp(now-last,0,50):0;
    if(dt>24)lightweight=true;
    last=now;
    const before=stage();
    if(!held && !motion.matches)state.time=Math.min(5000,state.time+dt);
    if(fade){
      fade.opacity-=dt/235;
      if(fade.opacity<=0)fade=null;
    }
    if(drag?.pending)consume();
    if(stage()!==before)describe();
    draw();
    if(fade||(!held&&!motion.matches&&state.time<5000))schedule();
    else last=0;
  }
  function suspend(){
    cancelAnimationFrame(frame);frame=last=0;
    if(visible&&!document.hidden)schedule();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;suspend();}).observe(canvas);
  document.addEventListener('visibilitychange',suspend);
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  sizes.observe(root.querySelector('.snow-couplet').lastElementChild);
  motion.addEventListener('change',()=>{
    held=motion.matches;
    if(held){state.time=5000;fade=null;}
    describe();schedule();
  });
  function show(key){
    state.word=key;
    state[key==='cast'?'salt':'willow']=true;
    state.time=5000;
    fade=null;
    describe();schedule();
  }
  function action(name){
    fade=null;
    const start=state.salt?0:1500;
    if(name==='hold'){
      held=!held;
      if(!held&&state.time===5000)state.time=motion.matches?start+900:start;
    }else if(name==='step'){
      held=true;
      const stills=state.salt?[1200,3000,5000]:[2100,3000,5000];
      state.time=stills.find(t=>t>state.time)??stills[0];
    }else{
      if(name!=='replay'){
        state.path=example;
        state.willow=true;
        state.word='rise';
        if(name==='reset')state.salt=true;
      }
      held=motion.matches;
      state.time=held ? (name==='replay'?start+1200:5000)
        : name==='lift'?1500:name==='reset'?0:start;
    }
    lightweight=false;last=0;describe();schedule();
  }
  root.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {word,layer,act,hear}=button.dataset;
    if(word)show(word);
    if(layer){
      state[layer]=!state[layer];
      if(state[layer])show(layer==='salt'?'cast':'rise');
      else{
        state.word=state.salt?'cast':'rise';
        if(!state.salt)state.time=Math.max(1500,state.time);
        describe();schedule();
      }
    }
    if(act)action(act);
    if(hear==='lines')playReading(replies.map((text,i)=>({text,target:root.querySelector('.snow-couplet').children[i]})));
    if(hear==='trace')playReading(['snow-summary','snow-evidence'].map(id=>({text:$(id).dataset.current,target:$(id)})),null,.95,Lab.lang);
  });
  root.addEventListener('keydown',e=>{
    if(!e.target.matches('canvas,[data-word]')||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key;
    if(key===' ')action('hold');
    else if(key==='Enter')show(e.target.dataset.word||state.word);
    else if(key.startsWith('Arrow')){
      const [x,y]=state.path[0];
      const vertical=key==='ArrowUp'||key==='ArrowDown';
      const dx=key==='ArrowLeft' ? -.35 : key==='ArrowRight' ? .35 : delta(state.path,0);
      const currentY=isLift(state.path)?0:delta(state.path,1);
      const dy=vertical ? clamp(currentY+(key==='ArrowUp'?-.18:.18),.03-y,.97-y) : currentY;
      state.path=Array.from({length:17},(_,i)=>{
        const t=i/16;
        return [clamp(x+dx*t,.02,.98),clamp(y+dy*t*t,.02,.98)];
      });
      show('rise');
    }else return;
    e.preventDefault();
  });
  // Keep the endpoints and resample by distance, independent of pointer event frequency.
  function resample(p){
    if(p.length<=32)return p;
    const lengths=[0];
    for(let i=1;i<p.length;i++)lengths.push(lengths.at(-1)+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
    let j=1;
    return Array.from({length:32},(_,i)=>{
      const s=i*lengths.at(-1)/31;
      while(j<p.length-1&&lengths[j]<s)j++;
      const t=(s-lengths[j-1])/(lengths[j]-lengths[j-1]||1);
      return p[j-1].map((v,k)=>mix(v,p[j][k],t));
    });
  }
  function coords(e){
    const rect=canvas.getBoundingClientRect();
    return [clamp((e.clientX-rect.left)/W,.015,.985),clamp((e.clientY-rect.top)/H,.025,.955)];
  }
  function consume(){
    const next=drag.pending;
    drag.pending=null;
    const prior=direction(state.path);
    if(Math.hypot(...next.map((v,i)=>v-state.path.at(-1)[i]))>.003)state.path=resample([...state.path,next]);
    if(prior!==direction(state.path))describe();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    canvas.focus({preventScroll:true});
    const start=coords(e);
    const [x,y]=point(start);
    let nearest,dist=23;
    for(const [a,b,k] of hits){
      const d=Math.hypot(x-a,y-b);
      if(d<=dist){dist=d;nearest=k;}
    }
    drag={id:e.pointerId,start,nearest,from:{...state},moved:false};
    canvas.setPointerCapture(e.pointerId);
    fade=motion.matches?null:{from:drag.from,opacity:1};
    state.path=[start];state.time=5000;state.word='rise';state.willow=true;
    last=0;describe();schedule();
  });
  function move(e){
    if(e.pointerId!==drag?.id)return;
    const next=coords(e);
    if(!drag.moved&&Math.hypot((next[0]-drag.start[0])*W,(next[1]-drag.start[1])*H)<3)return;
    drag.moved=true;drag.pending=next;schedule();
  }
  canvas.addEventListener('pointermove',move);
  function finish(e){
    if(e.pointerId!==drag?.id)return;
    if(e.type==='pointerup')move(e);
    if(drag.pending)consume();
    const {nearest,from,moved,id}=drag;
    drag=null;
    if(!moved){
      Object.assign(state,from);fade=null;
      if(nearest&&e.type==='pointerup')show(nearest);
    }
    if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
    describe();schedule();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finish);
  Lab.onLang(()=>{
    canvas.setAttribute('aria-label',L(B('Snow window. Draw the wind or use the arrows.','雪窗。画出风的走向，或用方向键调整。')));
    describe();
  });
  resize();
}
