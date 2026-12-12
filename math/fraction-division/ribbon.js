// All measurements are integer counts of the same 1/(bd) metre tick.
function ribbonFit(a,b,c,d) {
  const T=a*d, W=b*c, q=Math.floor(T/W), r=T-q*W;
  return {a,b,c,d,T,W,q,r,den:b*d};
}

(() => {
  const $=id=>document.getElementById(id);
  const set=(id,text)=>{ if($(id).textContent!==text) $(id).textContent=text; };
  const attr=(id,values)=>{ for(const [k,v] of Object.entries(values)) $(id).setAttribute(k,v); };
  const L=(en,zh)=>Lab.lang==='zh'?zh:en;
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function fmt(a,b) {
    const k=gcd(a,b), n=Math.floor(a/b);
    return a%b ? (n?n+' ':'')+(a%b/k)+'/'+(b/k) : String(n);
  }
  const defaults=[3,1,2,3], keys=['a','b','c','d'];
  const inputs=keys.map(k=>$(k+'In'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let model=ribbonFit(...defaults), sA=1,sB=1, challenge=0;
  let stamped=0, position=0, geometry, drag, motion, frame, visible=false;
  const board=$('board');
  const E=MathAnim.scene('#exStage',{onDemand:true,x:[-6,6],y:[-3,3]});
  const challenges=[
    ['Make the quotient exactly 6 with a dividend less than 2.','让商等于 6，且被除数小于 2。',6,1,()=>sA*model.a<2*model.b],
    ['Make the quotient exactly ½.','让商正好等于 ½。',1,2],
    ['Keep the dividend at 3 and make the quotient 4½.','保持被除数为 3，让商等于 4½。',9,2,()=>sA*model.a===3*model.b],
    ['Use two positive fractions. Make their quotient smaller than the dividend.','用两个正分数相除，让商小于被除数。',null,null,()=>sA>0&&sB>0&&model.c>model.d],
    ['Use a sign switch to make the quotient −⅔.','用符号按钮让商等于负三分之二。',-2,3],
    ['Divide two negative fractions to get 2.','用两个负分数相除，得到 2。',2,1,()=>sA<0&&sB<0]
  ];
  const feedback=()=>[
    L('That fits both the numbers and the rule.','算式符合题目的要求。'),
    L('The quotient fits. Check the extra condition.','商对了，再看看附加条件。'),
    L('Try another strip length or change a sign.','试着改变每段的长度或符号。')
  ];
  function promptChallenge(){
    set('chTxt',L(...challenges[challenge]));
    set('chMsg','');
  }
  $('chNew').onclick=()=>{challenge=(challenge+1)%challenges.length;promptChallenge();};
  $('chCheck').onclick=()=>{
    const [,,p,h,rule]=challenges[challenge];
    const right=p==null || sA*sB*model.T*h===p*model.W;
    const success=right&&(!rule||rule());
    set('chMsg',feedback()[success?0:right&&p!=null?1:2]);
    $('chMsg').className='result '+(success?'good':'bad');
  };

  // Each string is also a separate reader clip. The same generator supplies hidden cases.
  function lines(m) {
    const {T,W,q,r,den,a,b,c,d}=m;
    const A=fmt(a,b),U=fmt(c,d),Q=fmt(T,W),R=fmt(r,den),P=fmt(r,W);
    const fit=L(q===0?'No complete strip fits.':q===1?'One complete strip fits.':q+' complete strips fit.','能剪出 '+q+' 整段。');
    const tail=r?L('The scrap measures '+R+' m and fills '+P+' of one strip.','余下 '+R+' 米，正好是 '+P+' 段。'):L('The last seam is flush. No ribbon remains.','最后一道切口正好落在末端，没有余料。');
    const compare=T<W?L('One strip is longer than the ribbon. The quotient is less than one.','一段比整条彩带长，商小于 1。'):
      T===W?L('The two lengths match. The quotient is one.','两个长度相同，商等于 1。'):L('The ribbon is longer than one strip. The quotient exceeds one.','整条彩带比一段长，商大于 1。');
    return {
      reading:[fit,tail],
      caption:[L('Blue shows '+A+' m of ribbon.','蓝条表示 '+A+' 米彩带。'),L('Each gold frame measures '+U+' m.','每个金框长 '+U+' 米。')],
      cdOut:[L('Each tick measures '+fmt(1,den)+' m.','每格长 '+fmt(1,den)+' 米。'),L('Divide '+T+(T===1?' tick':' ticks')+' by '+W+(W===1?' tick':' ticks')+' to get '+Q+'.',T+' 格除以 '+W+' 格，得 '+Q+'。')],
      fMsg:[compare],
      fOut:[L('Your ribbon measures '+A+' m.','你的彩带长 '+A+' 米。'),L('With strips of '+U+' m,','每段长 '+U+' 米，'),L('the total fit is '+Q+'.','共计 '+Q+' 段。')],
      whyOut:[L('Multiply both lengths by '+d+'/'+c+'.','只看长度，两数都乘 '+d+'/'+c+'。'),
        L('The divisor becomes 1.','除数变成 1。'),L('The result is '+Q+'.','结果为 '+Q+'。')]
    };
  }
  function sayNumber(value){
    return value.replace(/\(−([^)]*)\)/g,L('negative $1','负$1'))
      .replace(/(\d+) (\d+\/\d+)/g,L('$1 and $2','$1又$2'))
      .replace(/(\d+)\/(\d+)/g,L('$1 over $2','$2分之$1'));
  }
  const formulas=()=>[
    L('Nine thirds divided by two thirds equals nine halves, or four and a half.','九个三分之一除以两个三分之一，等于二分之九，也就是四又二分之一。'),
    L('Four and a half times two thirds of a metre equals three metres.','四又二分之一乘三分之二米，等于三米。'),
    L('Cancel the tick length in both measurements. This leaves a times d divided by b times c.','两边约去每格长度，得到 a 乘 d 的积除以 b 乘 c 的积。'),
    L('Divide a over b by c over d. The result is a over b times d over c.','b 分之 a 除以 d 分之 c，等于 b 分之 a 乘 c 分之 d。')
  ];
  function numeric(m){
    const {a,b,c,d,T,W,den}=m;
    return {
      common:[T+'/'+den+' ÷ '+W+'/'+den+' = '+T+' ÷ '+W],
      flip:[a+'/'+b+' ÷ '+c+'/'+d+' = '+a+'/'+b+' × '+d+'/'+c+' = '+fmt(T,W)]
    };
  }
  const signed=(n,value)=>n<0?'(−'+value+')':value;
  function equations(m,x,y) {
    const A=signed(x,fmt(m.a,m.b)),U=signed(y,fmt(m.c,m.d)),Q=signed(x*y,fmt(m.T,m.W));
    return {fFacts:[A+' ÷ '+U+' = '+Q],chkOut:[L('Check with multiplication.','用乘法验算。'),Q+' × '+U+' = '+A]};
  }
  function clips(id,parts){
    if(id==='common'||id==='flip'){
      const [first,second,final]=parts[0].split(' = ');
      const [x,y]=first.split(' ÷ ').map(sayNumber);
      const [a,b]=second.split(/ [÷×] /).map(sayNumber);
      const spoken=[x,L('divided by ','除以')+y,L('equals ','等于')+a,(final?L('times ','乘以'):L('divided by ','除以'))+b];
      if(final)spoken.push(L('equals ','等于')+sayNumber(final));
      return spoken;
    }
    if(id==='fFacts'||id==='chkOut'){
      const [first,second,result]=parts.at(-1).split(/ [÷×=] /).map(sayNumber);
      return id==='fFacts'?[first,L('divided by ','除以')+second,L('equals ','等于')+result]:
        [parts[0],first,L('times ','乘以')+second,L('equals ','等于')+result];
    }
    return parts.map(p=>sayNumber(p.replace(/\b1 m\b/g,'1 metre').replace(/ m\b/g,' metres')));
  }
  function writeLines(obj){
    for(const [id,parts] of Object.entries(obj)){
      set(id,parts.join(L(' ','')));
      $(id).dataset.readPara=JSON.stringify(clips(id,parts));
    }
  }
  function advUpdate(){
    for(const [id,sign] of [['A',sA],['B',sB]]){
      for(const prefix of ['sg','sign']){
        set(prefix+id,(sign<0?'− ':'+ ')+(id==='A'?L('Dividend','被除数'):L('Divisor','除数')));
        attr(prefix+id,{'aria-pressed':sign<0});
      }
    }
    writeLines(equations(model,sA,sB));
    set('tryAnswer',$('fFacts').textContent);
    promptChallenge();
  }
  for(const prefix of ['sg','sign']){
    $(prefix+'A').onclick=()=>{if(Lab.adv()){sA*=-1;advUpdate();}};
    $(prefix+'B').onclick=()=>{if(Lab.adv()){sB*=-1;advUpdate();}};
  }

  // Layout and the tick paths change only on a new case or a resize.
  const width=(id,w)=>attr(id,{width:w});
  let boardWidth=board.clientWidth,lensWidth=$('lensBox').clientWidth;
  function layout(){
    const {T,W,q,r,den}=model;
    const span=Math.max(1,boardWidth-76), tick=span/Math.max(T,W);
    const strip=W*tick, tail=r*tick, start=q*strip;
    geometry={tick,strip,start};
    width('band',start);width('woven',start);
    width('stamp',strip);width('stampFill',strip-Math.min(1.6,strip*.15));
    const [cut,stitch]=$('stamp').querySelectorAll('path');
    cut.setAttribute('stroke-width',Math.min(4,strip*.42));
    stitch.style.display=strip<10?'none':'';
    width('brass',strip);
    attr('brass',{'stroke-width':Math.min(6,strip*.45)});
    for(const id of ['tail','texture','witness']) width(id,tail);
    attr('seams',{d:'M0 5H'+start+'M0 43H'+start+'M'+start+' 0V48'});
    attr('witness',{x:start,display:r?'inline':'none'});
    attr('scrap',{display:r?'inline':'none'});
    attr('selvedge',{d:'M0 5H'+tail+'M0 43H'+tail});
    attr('grip',{transform:'translate('+tail/2+' 0)'});
    attr('endpoint',{transform:'translate('+strip+' 0)'});
    let marks='',labels='';
    const label=(x,y,text)=>'<text x="'+x+'" y="'+y+'">'+text+'</text>';
    for(const [n,y] of [[T,52],[W,210]]){
      let ticks='M0 '+y+'h'+n*tick;
      const stride=Math.max(1,Math.ceil(3/tick));
      for(let i=0;i<=n;i++){
        if(i%stride && i!==n && i%den && i!==r)continue;
        const tall=i===0||i===n||!(i%den)||y===210&&(i===r||i%model.b===0);
        ticks+='M'+i*tick+' '+y+'v'+(tall?12:6);
        if(i===0||i===n&&n*tick>55||!(i%den)&&i*tick>45&&(n-i)*tick>60&&tick*den>33&&(y!==210||Math.abs(i-r)*tick>38))
          marks+=label(i*tick,y+31,fmt(i,den));
      }
      marks+='<path d="'+ticks+'" fill="none" stroke="#cad5fa" stroke-width="1.5"/>';
    }
    if(r){
      marks+='<path d="M'+tail+' 144v65" stroke="#ffcbba" stroke-width="2" stroke-dasharray="4 3"/>';
      if(Math.min(tail,strip-tail)>(r<den?27:48)) marks+=label(tail,241,fmt(r,den));
    }
    for(const id of ['topScale','lowScale']){
      $(id).firstElementChild.setAttribute('width',span);
      attr(id,{tabindex:r?0:-1,'aria-disabled':!r});
    }
    $('marks').innerHTML=marks;
    if(strip>=34 && q<=16) for(let i=0;i<q;i++) labels+=label((i+.5)*strip,31,i+1);
    $('numbers').innerHTML=labels;
    // A linked, enlarged copy of the template reports its actual horizontal scale.
    const space=lensWidth;
    const factor=Math.max(2,Math.floor(space/strip));
    const show=r&&tail<27;
    $('lensBox').style.visibility=show?'visible':'hidden';
    if(show){
      const cropped=strip*factor>space;
      set('zoom',(cropped?L('End ×','局部 ×'):L('Strip ×','整段 ×'))+factor);
      $('lens').style.width=Math.min(space,strip*factor)+'px';
      $('lens').style.borderRight=cropped?'3px dashed #fff':'';
      $('lens').firstElementChild.style.width=tail*factor+'px';
    }
    stamp(stamped,true);place(position);
  }
  function stamp(n,force=false){
    if(!force&&n===stamped)return;
    stamped=n;
    width('prints',geometry.strip*n);
    set('count',n+' / '+model.q);
    [...$('numbers').children].forEach((el,i)=>el.style.visibility=i<n?'visible':'hidden');
  }
  function place(p){
    position=p;
    attr('scrap',{transform:'translate('+geometry.start*(1-p)+' '+152*p+')'});
  }
  function cancel(){
    motion=null;
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    const current=drag;
    drag=null;
    if(current&&current.el.hasPointerCapture(current.id))current.el.releasePointerCapture(current.id);
  }
  function schedule(){
    if(!frame && visible && !document.hidden && (motion||drag?.pending))frame=requestAnimationFrame(advance);
  }
  function advance(time){
    frame=0;
    if(drag?.pending)moveDrag();
    if(!motion)return;
    const m=motion;
    m.elapsed+=m.last==null?0:Math.min(64,time-m.last);
    m.last=time;
    if(m.replay)stamp(Math.min(model.q,Math.floor(m.elapsed*model.q/2400+.4)));
    const p=Math.max(0,Math.min(1,(m.elapsed-m.delay)/m.duration));
    if(model.r&&p>0)place(m.from+(m.to-m.from)*p*p*(3-2*p));
    if(p===1 || !model.r&&stamped===model.q) motion=null;
    schedule();
  }
  function settle(to){
    cancel();
    if(!model.r)return;
    if(reduced.matches||position===to){place(to);return;}
    motion={from:position,to,delay:0,duration:260,elapsed:0};
    schedule();
  }
  function replay(){
    cancel();
    stamp(reduced.matches?model.q:0);
    place(reduced.matches?1:0);
    if(!reduced.matches){
      motion={replay:true,from:0,to:1,delay:model.q?2400:0,duration:1600,elapsed:0};
      schedule();
    }
  }
  function show(){
    cancel();stamp(model.q);place(1);
  }
  function visibility(){
    if(motion)motion.last=null;
    if(!visible||document.hidden){
      if(frame)cancelAnimationFrame(frame);
      frame=0;
      if(drag)settle(Math.round(position));
    }else schedule();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();}).observe(board);
  document.addEventListener('visibilitychange',visibility);
  reduced.addEventListener('change',()=>{if(reduced.matches)show();});
  $('one').onclick=()=>{cancel();stamp(Math.min(stamped+1,model.q));place(0);};
  $('all').onclick=show;
  $('undo').onclick=()=>{cancel();stamp(Math.max(stamped-1,0));place(0);};
  $('replay').onclick=replay;
  $('reset').onclick=()=>{sA=sB=1;choose(defaults);replay();};

  function update(changed=true){
    model=ribbonFit(...inputs.map(input=>+input.value));
    const {a,b,c,d,T,W,q,r,den}=model;
    if(changed){stamped=q;position=1;}
    keys.forEach((k,i)=>{
      set(k+'Val',model[k]);
      const field=$('try'+k);
      field.value=model[k];
      const name=(i<2?L('Ribbon','彩带'):L('Strip','每段'))+' '+(i%2?L('denominator','分母'):L('numerator','分子'));
      inputs[i].setAttribute('aria-label',name);
      field.setAttribute('aria-label',name);
    });
    const metre=L(' m',' 米');
    set('values',fmt(a,b)+metre+' ÷ '+fmt(c,d)+metre);   // fmt shows 3/1 as 3, like the ribbon label
    set('amount',L('Ribbon ','彩带 ')+fmt(a,b)+metre+' ↕');
    set('unit',L('One strip ','一段 ')+fmt(c,d)+metre+' ↕');
    set('left',r?L('Scrap ','余料 ')+fmt(r,den)+metre:L('Flush seam','切口齐平'));
    set('part',r?fmt(r,W)+L(' of one strip',' 段'):L('No scrap','没有余料'));
    set('fit',fmt(T,W)+L(T===W?' strip':' strips',' 段'));
    set('invite',r?L('Slide the scrap under one strip.','把余下的彩带滑到样板下方。'):L('Trace the last seam to the edge.','看看最后一道切口与末端重合的地方。'));
    const step=L('Drag in steps of ','每次移动 ')+fmt(1,d)+metre;
    $('endpoint').setAttribute('aria-description',step);
    const move=L('Move scrap between rulers','在两把尺之间移动余料');
    attr('topScale',{'aria-label':L('Ribbon ruler','彩带尺')+' · '+move});
    attr('lowScale',{'aria-label':L('Strip ruler','样板尺')+' · '+move});
    attr('scrap',{'aria-label':move+' · '+$('left').textContent+' · '+$('part').textContent});
    attr('endpoint',{'aria-label':L('Strip endpoint','每段的终点'),'aria-valuenow':c,'aria-valuetext':c+'/'+d+metre});
    writeLines(lines(model));
    writeLines(numeric(model));
    advUpdate();
    E.invalidate();
    E.cv.setAttribute('aria-label',$('caption').textContent);
    layout();
  }
  function choose(values){
    cancel();
    values.forEach((v,i)=>inputs[i].value=v);
    update();
  }
  for(const [i,input] of inputs.entries()){
    const field=document.createElement('input');
    Object.assign(field,{type:'number',id:'try'+keys[i],min:input.min,max:input.max,step:1});
    if(i)$('practice').append(i===2?' ÷ ':' / ');
    $('practice').append(field);
    field.oninput=()=>{if(field.value&&field.validity.valid){input.value=field.value;cancel();update();}};
    field.onchange=()=>field.value=input.value;
    input.oninput=()=>{cancel();update();};
  }
  document.querySelectorAll('[data-f]').forEach(btn=>btn.onclick=()=>choose(btn.dataset.f.split(',')));
  function lengthKey(e,base){
    if(e.key==='Enter'){e.preventDefault();toggle();return;}
    const diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];
    if(!diff)return;
    e.preventDefault();
    const field=inputs[base+Number(e.key==='ArrowUp'||e.key==='ArrowDown')];
    field.value=+field.value+diff;
    cancel();update();
  }
  for(const [id,i] of [['amount',0],['unit',2],['endpoint',2]]){
    $(id).onkeydown=e=>lengthKey(e,i);
    if(id!=='endpoint')$(id).onclick=()=>{
      $('lengths').open=true;
      inputs[i].focus();
    };
  }
  inputs.forEach((input,i)=>input.onkeydown=e=>lengthKey(e,i<2?0:2));
  function toggle(){
    if(model.r)settle(position<.5?1:0);
  }
  for(const id of ['scrap','topScale','lowScale']){
    $(id).onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}
    };
    if(id!=='scrap'){
      $(id).onpointerdown=()=>{if(!drag&&model.r)cancel();};
      $(id).onclick=toggle;
    }
  }
  function begin(e){
    if(drag||!e.isPrimary||e.button!==0)return;
    cancel();
    const el=e.currentTarget;
    drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,p:position,c:model.c,step:geometry.tick*model.b,start:geometry.start};
    el.setPointerCapture(e.pointerId);
    el.focus({preventScroll:true});
  }
  function sample(e){
    if(!drag||drag.id!==e.pointerId)return;
    drag.dx=e.clientX-drag.x;
    drag.dy=e.clientY-drag.y;
    if(Math.hypot(drag.dx,drag.dy)>3)drag.moved=true;
    drag.pending=true;
    schedule();
  }
  function moveDrag(){
    const g=drag;
    g.pending=false;
    if(!g.moved)return;
    if(g.el.id==='endpoint'){
      // Snap against the scale at pickup, even when the longer ruler changes.
      const c=Math.max(1,Math.min(8,g.c+Math.round(g.dx/g.step)));
      if(model.c!==c){inputs[2].value=c;update();}
    }else{
      const projected=(152*g.dy-g.start*g.dx)/(152**2+g.start**2);
      place(Math.max(0,Math.min(1,g.p+projected)));
    }
  }
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return;
    const released=e.type==='pointerup';
    if(released)sample(e);
    if(drag.pending)moveDrag();
    if(drag.el.id==='endpoint'){cancel();return;}
    if(released&&!drag.moved)toggle();
    else settle(Math.round(position));
  }
  for(const el of [$('scrap'),$('endpoint')]){
    el.onpointerdown=begin;
    el.onpointermove=sample;
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=finish;
    if(el.id==='scrap')el.onclick=e=>{if(e.detail===0)toggle();};
  }
  new ResizeObserver(()=>{
    if(drag)settle(Math.round(position));
    boardWidth=board.clientWidth;
    lensWidth=$('lensBox').clientWidth;
    layout();
  }).observe(board);

  E.custom((ctx,S)=>{
    const {T,W,q,r,den}=model, {blue,yellow,pink,white}=MathAnim.C;
    const total=Math.max(T,(q+(r?1:0))*W), scale=S.W*.82/total;
    const x=i=>S.W*.09+i*scale, y=v=>S.H*v;
    const label=(text,i,h,color,align='center')=>{
      ctx.textAlign=align;ctx.fillStyle=color;
      ctx.font='bold '+Math.max(14,Math.min(21,S.W/31))+'px system-ui';
      ctx.fillText(text,x(i),y(h));
    };
    function box(i,n,h,color,dashed=false){
      ctx.strokeStyle=color;
      ctx.lineWidth=1.6;
      ctx.setLineDash(dashed?[4,3]:[]);
      if(!dashed){ctx.fillStyle=color+'66';ctx.fillRect(x(i),y(h),scale*n,y(.12));}
      ctx.strokeRect(x(i),y(h),scale*n,y(.12));
    }
    label(L('Ribbon ','彩带 ')+fmt(T,den)+L(' m',' 米'),0,.16,blue,'left');
    box(0,T,.20,blue);
    const wholeStride=Math.ceil(32/(scale*den));
    for(let i=0;i<=total;i++){
      if(i%den&&scale<5)continue;
      ctx.fillStyle=white;
      ctx.fillRect(x(i),y(.39),1,i%den?6:11);
      if(i%(den*wholeStride)===0)label(i/den,i,.56,white);
    }
    ctx.fillRect(x(0),y(.39),scale*total,1);
    for(let i=0;i<q;i++){
      box(i*W,W,.63,yellow);
      if(W*scale>33)label(i+1,(i+.5)*W,.72,white);
    }
    if(r){
      box(q*W,r,.20,pink);box(q*W,r,.63,pink);box(q*W,W,.63,yellow,true);
    }
    label(L('Full strips ','整段 ')+q+'    +    '+fmt(r,W),0,.9,white,'left');
  });

  const measureText=i=>i?L('Move zero left by '+fmt(i,4)+' in.','零刻度还需左移 '+fmt(i,4)+' 英寸。'):
    L('The zeros line up. Cut fourteen pieces of ¼ inch from 3½ inches.','零刻度对齐了。3½ 英寸可以剪成 14 段，每段 ¼ 英寸。');
  function align(){
    const i=+$('offset').value;
    $('inch').style.left=i*5+'%';
    set('measure',measureText(i));
    $('offset').setAttribute('aria-valuetext',measureText(i));
  }
  $('offset').oninput=align;
  $('align').onclick=()=>{$('offset').value=0;align();};
  Lab.onMode(advanced=>{
    if(!advanced)sA=sB=1;
    advUpdate();
  });
  Lab.onLang(()=>{
    update(false);align();
    const speech=formulas();
    document.querySelectorAll('.math').forEach((el,i)=>el.dataset.readPara=JSON.stringify([speech[i]]));
  });
  update();replay();

  Lab.readAll(()=>{
    const texts=new Set([...formulas(),...feedback(),...challenges.map(c=>L(...c)),...Array.from({length:5},(_,i)=>measureText(i))]);
    for(const p of document.querySelectorAll('main [data-zh]:is(p,h1,h2,h3,summary),#lengths summary span')){
      if(!p.classList.contains('math'))texts.add(L(p.dataset.en,p.dataset.zh));
    }
    texts.add(L('Trace the last seam to the edge.','看看最后一道切口与末端重合的地方。'));
    const collect=obj=>Object.entries(obj).forEach(([id,parts])=>clips(id,parts).forEach(t=>texts.add(t)));
    for(let a=1;a<=12;a++)for(let b=1;b<=8;b++)for(let c=1;c<=8;c++)for(let d=1;d<=8;d++){
      const m=ribbonFit(a,b,c,d);
      collect(lines(m));collect(numeric(m));
      for(const x of [1,-1])for(const y of [1,-1])collect(equations(m,x,y));
    }
    return [...texts].map(text=>[text,Lab.lang]);
  });
})();