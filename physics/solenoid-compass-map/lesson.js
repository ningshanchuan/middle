(() => {
  'use strict';
  const $ = Lab.$, $$ = Lab.$$, t = (en,zh) => ({en,zh}), say = Lab.L;
  const captions = [];
  function label(en,zh){
    const item=t(en,zh);
    captions.push(item);
    return item;
  }
  const rad = Math.PI/180;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const polar = (r,a) => [r*Math.cos(a),r*Math.sin(a)];
  const angle = ([x,y]) => Math.atan2(y,x)/rad;
  const wrap = a => (a%360+360)%360;
  const delta = (a,b) => wrap(a-b+180)-180;
  const point = ([x,y]) => x.toFixed(2)+','+y.toFixed(2);
  const path = pts => 'M'+pts.map(point).join('L')+'Z';
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const pressed = (el,v) => {
    if(el.getAttribute('aria-pressed')!==String(v))el.setAttribute('aria-pressed',String(v));
  };
  function write(sel,str){
    const el=$(sel);
    if(el.dataset.last!==str){el.dataset.last=str;el.textContent=str;}
  }
  // Thin cylindrical current sheet. Integrate along its length analytically
  // and around the turns by midpoint quadrature. Screen y increases downward.
  const L = 125, R = 58, tau = 2 * Math.PI;
  const cosines = Array.from({length:128}, (_,i) => Math.cos((i+.5)*Math.PI/128));
  function field(x,y) {
    let bx=0, by=0;
    for (const c of cosines) {
      const d2 = y*y + R*R - 2*y*R*c;
      const a = 1/Math.sqrt((x+L)**2+d2), b = 1/Math.sqrt((x-L)**2+d2);
      bx += (R-y*c)*((x+L)*a-(x-L)*b)/d2;
      by += c*(b-a);
    }
    return [bx,by];
  }
  function direction(x,y) {
    const [a,b] = field(x,y), m = Math.hypot(a,b);
    return [a/m,b/m];
  }
  // Follow the field backwards from the top of a loop to the central axis plane.
  function loop(height) {
    let x=0, y=-height;
    const half=[[x,y]];
    for(let i=0;i<850;i++){
      const [u,v]=direction(x,y), [a,b]=direction(x-u,y-v);
      x-=2*a; y-=2*b;
      if(x<=0)break;
      half.push([x,y]);
    }
    return [...half.slice(1).reverse().map(([x,y])=>[-x,y]), ...half];
  }

  const guide = loop(300);
  const definitions = `<defs>
    <linearGradient id="cu" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#ffdf96"/><stop offset=".14" stop-color="#bf581e"/>
      <stop offset=".36" stop-color="#ffb457"/><stop offset=".46" stop-color="#fff0bf"/>
      <stop offset=".56" stop-color="#ffa04a"/><stop offset=".87" stop-color="#9a3817"/>
      <stop offset="1" stop-color="#f49b42"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2=".75" y2="1">
      <stop stop-color="#fffbdb"/><stop offset=".38" stop-color="#e29949"/>
      <stop offset=".72" stop-color="#985320"/><stop offset="1" stop-color="#ffdc84"/>
    </linearGradient>
    <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
      <path d="M0 25V0H25" fill="none" stroke="#7edbea" stroke-opacity=".14"/>
      <circle r="1.8" fill="#a2edfd" opacity=".3"/>
    </pattern>
    <g id="dial">
      <circle cy="4" r="34" fill="#031223" opacity=".5"/>
      <circle r="33" fill="url(#brass)"/><circle r="30" fill="#091f34"/>
      <circle r="27" fill="#fff6d9"/>
      ${seq(24,i=>`<path d="M0 -26v${i%3?3:6}" transform="rotate(${15*i})" stroke="#645844" stroke-width="${i%3?1:1.8}"/>`)}
    </g>
    <g id="pin">
      <path d="M-18 -4L0 -6V6L-18 4Z" fill="#183049"/><path d="M-18 0H0V6L-18 4Z" fill="#457085"/>
      <path d="M25 0L-2 -7V7Z" fill="#db2f2c"/><path d="M25 0H-2V7Z" fill="#ab171c"/>
      <circle r="4.5" fill="#523322"/><circle r="3" fill="#fdd186"/>
    </g>
    <path id="head" d="M-7 -5L5 0L-7 5" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"/>
  </defs>`;
  const ring = [[-293,0],[-246,-107],[-155,-162],[-53,-178],[53,-178],[155,-162],[246,-107],
    [293,0],[246,107],[155,162],[53,178],[-53,178],[-155,162],[-246,107]];
  const headings = ring.map(p=>angle(field(...p)));
  let sign=1, playing=!reduce.matches, visible=false, frame=0, last=0, elapsed=0, phase=0;
  const pause=label('Pause','暂停'), resume=label('Auto flip','自动反转');
  const poleTexts=[label('North (N) ← Field inside ← South (S)','北极（N） ← 管内磁场 ← 南极（S）'),
    label('South (S) → Field inside → North (N)','南极（S） → 管内磁场 → 北极（N）')];
  function drawRing(){
    let lines='', arrows='';
    const occupied=ring.slice();
    for(const h of [97,136,181,240,300,385,495,630,790,965]){
      const pts=h===300?guide:loop(h);
      for(const s of [1,-1]){
        const d=path(pts.filter((_,i)=>i%2===0).map(([x,y])=>[x,s*y]));
        lines+=`<path d="${d}" opacity="${h===300?1:.47}"/>`;
        // Space arrowheads in screen space so adjacent lines stay distinct.
        for(let i=(pts.length-1)/2;i<pts.length;i+=9){
          const [x,y]=pts[i];
          if(Math.abs(x)<151 && Math.abs(y)<84 || Math.abs(y)>205 || x>342)continue;
          if(occupied.some(([u,v])=>Math.hypot(x-u,s*y-v)<63))continue;
          for(const px of (x===0?[0]:[x,-x])){
            occupied.push([px,s*y]);
            arrows+=`<g transform="translate(${px} ${s*y}) rotate(${angle(field(px,s*y))})"><use href="#head"/></g>`;
          }
        }
      }
    }
    $('#show').innerHTML=definitions+`
      <g stroke="#61e3d2" stroke-width="1.7" fill="none"><g id="loops">${lines}</g></g>
      <use href="#loops" id="motion" fill="none" stroke="#cbfff7" stroke-width="3.6" stroke-dasharray="5 83" stroke-linecap="round"/>
      <g id="tips" color="#a8fff0">${arrows}</g>
      <rect x="-125" y="-58" width="250" height="116" rx="15" fill="#082437"/>
      ${seq(14,i=>`<ellipse cx="${-124+i*19}" rx="16" ry="58" stroke="#713619" fill="none" stroke-width="14"/>
        <ellipse cx="${-124+i*19}" rx="16" ry="58" stroke="url(#cu)" fill="none" stroke-width="10"/>`)}
      <rect x="-117" y="-19" width="234" height="38" rx="19" fill="#061f31" stroke="#f1aa60" stroke-width="2"/>
      <g id="bore" stroke="#89ffe6" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path d="M-88 0H88M73 -11L89 0L73 11M-3 -11L13 0L-3 11"/>
      </g>
      ${[-1,1].map(s=>`<g transform="translate(${180*s} 0)"><circle r="23" fill="#082739" stroke="#b9e5ef" stroke-width="2"/><text class="pole" font-size="33"></text></g>`).join('')}
      ${ring.map(([x,y])=>`<g transform="translate(${x} ${y}) scale(1.13)"><use href="#dial"/><g class="needle"><use href="#pin"/></g></g>`).join('')}`;
  }
  const needles=[], targets=[];
  function ringLabels(){
    write('#poles',say(poleTexts[sign>0?1:0]));
    write('#play',say(playing?pause:resume));
  }
  function setRing(){
    ringLabels();
    $$('.pole').forEach((el,i)=>{
      const north=(i?1:-1)===sign;
      el.textContent=north?'N':'S';
      el.setAttribute('fill',north?'#ff9582':'#97dfff');
    });
    $('#bore').setAttribute('transform','scale('+sign+' 1)');
    $('#tips').classList.toggle('back',sign<0);
    $('#motion').style.visibility=reduce.matches?'hidden':'';
    needles.forEach((el,i)=>{
      const a=headings[i]+(sign<0?180:0);
      const before=targets[i]??a+((i%3)-1)*90;
      targets[i]=a;
      el.getAnimations().forEach(anim=>anim.cancel());
      el.setAttribute('transform','rotate('+a+')');
      if(reduce.matches || before===a)return;
      const turn=delta(a,before)*(i%2 && Math.abs(a-before)===180?-1:1);
      el.animate([0,1.08,.97,1].map(f=>({transform:'rotate('+(before+turn*f)+'deg)'})),
        {duration:750+(i%4)*65,easing:'ease-in-out'});
    });
    schedule();
  }
  function schedule(){
    if(playing && visible && !document.hidden){
      if(!frame)frame=requestAnimationFrame(tick);
    }else{cancelAnimationFrame(frame);frame=last=0;}
  }
  function tick(now){
    const dt=last?Math.min(60,now-last):0;
    last=now; elapsed+=dt;phase=(phase+sign*dt*.055)%88;
    if(!reduce.matches)$('#motion').setAttribute('stroke-dashoffset',phase);
    if(elapsed>3950){elapsed=0;sign*=-1;setRing();}
    frame=requestAnimationFrame(tick);
  }
  drawRing();
  needles.push(...$$('.needle'));
  setRing();
  $('#flip').onclick=()=>{sign*=-1;elapsed=0;playing=false;setRing();};
  $('#play').onclick=()=>{playing=!playing;elapsed=0;setRing();};
  reduce.addEventListener('change',()=>{playing=!reduce.matches;setRing();});
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule();}).observe($('#show'));
  document.addEventListener('visibilitychange',schedule);

  // The eight survey sites follow the reference line in forward field order.
  // P and Q are independent axial observations, outside the winding.
  const sites = {};
  [1,.885,.76,.64,.5,.36,.24,.115].forEach((f,i)=>{
    const p=guide[Math.round(f*(guide.length-1))];
    sites['ABCDEFGH'[i]]=[i?p[0]:0,p[1]];
  });
  Object.assign(sites,{P:[-199,0],Q:[199,0]});
  const offsets=[[0,54],[44,33],[49,0],[46,-14],[0,49],[-46,-14],[-49,0],[-44,33],[0,49],[0,49]];
  const paper=$('#paper'), letters=Object.keys(sites), route=letters.slice(0,8);
  const configs = new Map();
  let current=1, ambient=false, showGuide=false, mirror=false, end=1;
  const traced=new Set();
  let drag=null, zoomed=false;
  let site='A', position=sites.A;
  const bgStrength=Math.abs(field(...sites.E)[0]) / Math.sqrt(3);
  function sheet(dir=current){
    const id=dir+':'+ambient;
    if(!configs.has(id))configs.set(id,new Map());
    return configs.get(id);
  }
  function reading([x,y],dir=current){
    const [a,b]=field(x,y);
    const u=a*dir,v=b*dir-(ambient?bgStrength:0);
    if(Math.hypot(u,v)<1e-9)return null;
    return angle([u,v]);
  }
  const key=()=>site||position.join(',');
  const deg=a=>a==null?'—':wrap(Math.round(-a))+'°';
  const gap=(a,b)=>a==null||b==null?'—':Math.round(Math.abs(delta(a,b)))+'°';
  const messages={
    start:label('Stamp A through H. The compass moves to the next empty site after each stamp.','记录 A 到 H 的方向。每记一次，磁针就移到下一个空位。'),
    next:label('This site is saved. Move to the next empty circle to keep drawing.','这里已经记好了。移到下一个空位，继续记录。'),
    saved:label('Direction saved. Move the compass to see the gold arrow underneath.','方向已记录。移开磁针，看看下面的金色箭头。'),
    one:label('Direction saved. Reverse the current and stamp here again.','方向已记录。反转电流，在原处再记一次。'),
    paired:label('Both directions saved. With no background field the tips point exactly opposite ways.','两个方向都记好了。没有背景磁场时，两次的指向正好相反。'),
    overlay:label('★ The dashed guide hugs your curve. Small gaps show where the sketch bends differently between readings.','★ 虚线紧贴着你画的曲线。两点之间的弯曲程度略有不同，局部会有小缝隙。'),
    ready:label('Eight sites recorded. Trace your curve, then add the dashed guide to compare.','八个点都记好了。连成曲线，打开虚线参考图比一比。'),
    done:label('★ Loop complete! Follow the golden line out of one end and back through the other.','★ 一圈画好了！顺着金线，从一端绕到另一端，再穿过管内。'),
    compare:label('At a fixed site, compare both stamped directions. Try P and Q to locate the poles.','对比同一点两次记录的方向。试试 P 和 Q，找出两个磁极。'),
    free:label('Stamp this spot or choose a letter to rejoin the survey.','可以记下这里的方向，也可以选一个字母回到测点。'),
    bg:label('Background on. Compare the offset at E and A. Zero the background to trace the coil alone.','背景磁场已开启。对比 E 和 A 的偏角。消去背景就能单独描出线圈的磁场。'),
    off:label('The coil is off. Only the upward background field remains. Zero it to see the difference.','电流已切断，只剩向上的背景磁场。试着消去背景，看看变化。'),
    zero:label('Both fields are off. There is no direction to stamp. Switch the current on to continue.','两种磁场都已关闭，没有确定的方向可记。接通电流就能继续。'),
    mirror:label('The hollow arrow shows the other side. Compare D with F on either side of the center.','空心箭头表示对称点的方向。对比中线两侧的 D 和 F。'),
    same:label('Near the mirror line the two arrows overlap. Try D to separate them.','靠近对称轴时，两支箭头会重叠。试试 D 点。'),
    stamped:label('Stamp & advance','记录并前进'),
    skip:label('Next empty site','下一个空位'),
    logged:label('Saved ✓','已记录 ✓'),
    single:label('Stamp here','记录此处'),
    new:label('Turn on background ↑','开启背景磁场 ↑'),
    cancel:label('Zero background','消去背景'),
    present:label('A uniform upward field is added. The dashed guide always shows the coil alone.','已叠加一个向上的匀强磁场。虚线始终表示线圈单独产生的磁场。'),
    absent:label('Background zeroed. Switch it on to model the effect of Earth’s field.','已消去背景。开启背景磁场，模拟地磁场的影响。'),
    freeName:label('Free','自由点'),
    offEnd:label('Current off','电流已切断'),
    offDesc:label('This air-core coil has no magnetic poles with the current off.','这个空心螺线管断电后就没有磁极了。'),
    startEnd:label('Switch on','接通电流'), flip:label('Reverse current','反转电流'),
    north:label('Counterclockwise · North pole','逆时针 · 北极'),
    south:label('Clockwise · South pole','顺时针 · 南极'),
    away:label('Curl your right fingers clockwise. Your thumb points away from you, into the coil. The cross marks that direction.','右手四指顺时针弯曲。拇指背向你，指向管内。叉号表示这个方向。'),
    toward:label('Curl your right fingers counterclockwise. Your thumb points toward you, out of the coil. The dot marks that direction.','右手四指逆时针弯曲。拇指朝向你，指向管外。圆点表示这个方向。'),
    photo:label('A compass held inside several turns of insulated wire.','几圈绝缘导线围着一个指南针。'),
    zoom:label('Zoom in on the wire ＋','放大看导线 ＋'),
    unzoom:label('Full photo −','查看全图 −'),
    sites:label('Choose a compass site','选择磁针测点'),
    mapName:label('Compass map. Use arrow keys to move, letters to jump and Enter to stamp.','磁场图。用方向键移动，按字母键选点，按回车键记录。'),
    standards:label('Georgia Grade 8 · S8P5.a · Evidence for fields without contact. China Grade 9 · Mapping the field outside a current-carrying solenoid.','人教版九年级 · 电与磁 · 探究通电螺线管外部磁场的方向。美国佐治亚州八年级 S8P5.a · 用证据说明场的存在。')
  };
  const msg=name=>say(messages[name]);
  function makeMap(){
    paper.innerHTML=`
      <rect x="-260" y="-356" width="520" height="500" rx="15" fill="url(#grid)"/>
      <path d="M-244 0H244" stroke="#87d8ed" stroke-dasharray="6 6" opacity=".55"/>
      <g fill="url(#brass)" stroke="#ffe2ad" stroke-width="1.4">
        ${[-58,58].map(y=>seq(15,i=>`<circle cx="${-119+17*i}" cy="${y}" r="7"/>`)).join('')}
      </g>
      <g id="ideal" fill="none" stroke="#80ffef" stroke-width="3.5" stroke-dasharray="9 7">
        <path d="${path(guide)}"/>
        <g id="guideArrows" color="#80ffef" stroke="none" stroke-dasharray="none">
          ${[.068,.304,.434,.566,.696,.932].map(f=>{
            const p=guide[Math.round(f*(guide.length-1))];
            return `<g transform="translate(${p}) rotate(${angle(field(...p))})"><use href="#head" transform="scale(1.45)"/></g>`;
          }).join('')}
        </g>
      </g>
      <path id="trail" fill="none" stroke="#ffc56c" stroke-width="4" stroke-linecap="round"/>
      <g id="targets">
        ${letters.map((k,i)=>{
          const [x,y]=sites[k], [dx,dy]=offsets[i];
          return `<g transform="translate(${x} ${y})">
            <circle r="23" fill="#092536" stroke="#98c9d4" stroke-width="2" stroke-dasharray="4 4"/>
            <text stroke="#0d293b" stroke-width="6" paint-order="stroke" fill="#edfbff" x="${dx}" y="${dy}" font-size="24">${k}</text></g>`;
        }).join('')}
      </g>
      <g id="ink"></g><g id="reflection"></g>
      <g id="compass"><circle r="37" fill="none" stroke="#69f9dc" stroke-width="3"/>
        <use href="#dial"/><g id="pointer"><use href="#pin"/></g>
        <path id="empty" d="M-11 0H11" stroke="#253c56" stroke-width="4"/></g>`;
    $('#stations').innerHTML=letters.map(k=>`<button data-site="${k}">${k}</button>`).join('');
    $$('[data-site]').forEach(btn=>btn.onclick=()=>{cancelDrag();visit(btn.dataset.site);});
  }
  function visit(k,glide=true){
    const from=position;
    $('#compass').getAnimations().forEach(anim=>anim.cancel());
    site=k;position=sites[k];update();
    if(!glide || reduce.matches || from===position)return;
    $('#compass').animate([from,position].map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),
      {duration:195,easing:'ease-out'});
  }
  // Cubic handles come from the recorded unit vectors, never the guide path.
  function curve(){
    return route.map((k,i)=>{
      const a=sheet().get(k), b=sheet().get(route[(i+1)%route.length]);
      if(!a||!b)return '';
      const [x,y]=a.p,[u,v]=b.p, len=current*Math.hypot(u-x,v-y)*.36;
      const [ax,ay]=polar(len,a.a*rad),[bx,by]=polar(len,b.a*rad);
      return `M${x} ${y}C${x+ax} ${y+ay} ${u-bx} ${v-by} ${u} ${v}`;
    }).join('');
  }
  function inkArrow({p,a},hollow=false){
    return `<g transform="translate(${p}) rotate(${a})">
      <path d="M-20 -3H4V-10L22 0 4 10V3H-20Z" fill="${hollow?'#0c2a3d':'#ffd082'}"
       stroke="${hollow?'#fff':'#513119'}" stroke-width="2"/></g>`;
  }
  let lastSheet, dirty=true;
  function drawStamps(){
    if(!dirty&&lastSheet===sheet())return;
    $('#ink').innerHTML=Array.from(sheet().values(),v=>inkArrow(v)).join('');
    $('#trail').setAttribute('d',traced.has(sheet())?curve():'');
    lastSheet=sheet();dirty=false;
  }
  function stamp(){
    if(drag)return;
    const a=reading(position);
    if(a==null)return;
    if(!sheet().has(key()))sheet().set(key(),{p:position,a});
    dirty=true;
    if(route.includes(site)&&current&&!ambient){
      const start=route.indexOf(site);
      const next=route.slice(start+1).concat(route.slice(0,start)).find(k=>!sheet().has(k));
      if(next)return visit(next);
    }
    update();
  }
  function update(){
    const a=reading(position), [x,y]=position, log=sheet();
    const count=route.filter(k=>log.has(k)).length;
    const tracing=traced.has(log), saved=log.has(key()), advance=current&&!ambient&&route.includes(site)&&count<8;
    const plus=sheet(1).get(key())?.a,minus=sheet(-1).get(key())?.a;
    write('#site',site||msg('freeName'));
    write('#angle',deg(a));
    write('#error',current?gap(a,angle(field(x,y))+(current<0?180:0)):'—');
    write('#plus',deg(plus));write('#minus',deg(minus));write('#turn',gap(plus,minus));
    write('#count','A–H · '+count+' / 8');
    write('#quickValue',(site||msg('freeName'))+' · '+deg(a));
    write('#quickCount','A–H · '+count+' / 8');
    write('#stamp',msg(saved?(advance?'skip':'logged'):advance&&count<7?'stamped':'single'));
    $('#stamp').disabled=!!drag||a==null||(saved&&!advance);
    $('#trace').disabled=!current||ambient||count!==8;
    $('#undo').disabled=!log.size;
    $('#guide').disabled=!current;
    pressed($('#trace'),tracing);
    pressed($('#background'),ambient);
    pressed($('#guide'),showGuide&&!!current);pressed($('#mirror'),mirror);
    $$('[data-current]').forEach(btn=>pressed(btn,+btn.dataset.current===current));
    $$('[data-site]').forEach(btn=>{
      pressed(btn,btn.dataset.site===site);
      const k=btn.dataset.site, recorded=log.has(k);
      btn.classList.toggle('logged',recorded);
      const name=Lab.lang==='zh'?'测点 '+k+(recorded?'，已记录':''):'Site '+k+(recorded?', saved':'');
      if(btn.getAttribute('aria-label')!==name)btn.setAttribute('aria-label',name);
    });
    write('#background',msg(ambient?'cancel':'new'));
    write('#ambientNote',msg(ambient?'present':'absent'));
    let status='start';
    if(!site)status=saved?'saved':'free';
    else if(!route.includes(site))status=plus!=null&&minus!=null?'paired':saved?'one':'compare';
    else if(count===8)status=tracing?(showGuide?'overlay':'done'):'ready';
    else if(saved)status='next';
    if(mirror&&!saved&&count<8)status=Math.abs(x)<32?'same':'mirror';
    if(ambient)status=saved?'saved':'bg';
    if(!current)status=ambient?(saved?'saved':'off'):'zero';
    write('#hint',msg(status));
    $('#ideal').style.display=showGuide&&current?'':'none';
    $('#ideal').setAttribute('stroke-width',tracing?'10':'3.5');
    $('#guideArrows').classList.toggle('back',current<0);
    drawStamps();
    $('#compass').setAttribute('transform',`translate(${x} ${y})`);
    $('#compass circle').setAttribute('stroke',saved?'#ffd082':'#69f9dc');
    $('#pointer').style.display=a==null?'none':'';
    $('#pointer').setAttribute('transform',`rotate(${a||0})`);
    $('#empty').style.display=a==null?'':'none';
    const reflected=mirror?reading([-x,y]):null;
    const reflection=$('#reflection');
    if(mirror)reflection.innerHTML=`<path d="M0 -351V137" stroke="#fff" stroke-dasharray="4 6" opacity=".7" stroke-width="2"/>`+
      (Math.abs(x)>=32&&reflected!=null?inkArrow({p:[-x,y],a:reflected},true):'');
    else if(reflection.firstChild)reflection.replaceChildren();
  }
  function circuit(value){
    cancelDrag();
    current=value;dirty=true;update();drawEnd();
  }
  $$('[data-current]').forEach(btn=>btn.onclick=()=>circuit(+btn.dataset.current));
  $('#stamp').onclick=stamp;
  $('#read').onclick=()=>{
    // Speak the current numbers on demand without registering one clip per position.
    const k=site||msg('freeName'), a=reading(position);
    if(a==null)return Lab.speak(msg('zero'));
    const en=Lab.lang==='en', unit=en?' degrees':'度';
    const value=deg(a).slice(0,-1)+unit;
    let text=en?`Site ${k}. Red tip, ${value}.`:`测点 ${k}。红尖方向，${value}。`;
    for(const [id,e,z] of [['error','Offset','偏角'],['plus','Forward stamp','正向记录'],['minus','Reverse stamp','反向记录'],['turn','Angle between stamps','两次记录的夹角']]){
      const number=$('#'+id).textContent;
      if(number!=='—')text+=(en?' '+e+', ':z+'，')+number.slice(0,-1)+unit+(en?'.':'。');
    }
    Lab.speak(text);
  };
  $('#background').onclick=()=>{cancelDrag();ambient=!ambient;circuit(current);};
  $('#guide').onclick=()=>{showGuide=!showGuide;update();};
  $('#mirror').onclick=()=>{mirror=!mirror;update();};
  $('#trace').onclick=()=>{
    const log=sheet();
    if(traced.has(log))traced.delete(log);else traced.add(log);
    dirty=true;update();
  };
  $('#reset').onclick=()=>{
    cancelDrag();
    $('#compass').getAnimations().forEach(anim=>anim.cancel());
    configs.clear();traced.clear();ambient=showGuide=mirror=false;
    end=1;site='A';position=sites.A;circuit(1);
  };
  $('#undo').onclick=()=>{
    cancelDrag();
    $('#compass').getAnimations().forEach(anim=>anim.cancel());
    const k=Array.from(sheet().keys()).pop();
    if(k==null)return;
    position=sheet().get(k).p;site=sites[k]?k:'';sheet().delete(k);
    if(route.includes(k))traced.delete(sheet());
    dirty=true;update();
  };
  function move(x,y,snap){
    for(const [i,k] of letters.entries()){
      const [u,v]=sites[k], [dx,dy]=offsets[i];
      if(Math.hypot(x-u,y-v)<snap || snap>10&&Math.hypot(x-u-dx,y-v-dy)<snap)return visit(k,false);
    }
    x=Math.max(-220,Math.min(220,Math.round(x)));
    y=Math.max(-316,Math.min(104,Math.round(y)));
    // Keep the sampling point off the idealized current sheet.
    if(Math.abs(x)<=L && Math.abs(Math.abs(y)-R)<5)y=Math.sign(y)*(Math.abs(y)<R?R-5:R+5);
    position=[x,y];site='';update();
  }
  function locate(e){
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse());
    move(x,y,Math.max(31,22*520/(paper.getBoundingClientRect().width||520)));
  }
  function cancelDrag(e){
    if(!drag || (e?.pointerId!=null && e.pointerId!==drag.id))return;
    const old=drag;
    drag=null;
    if(paper.hasPointerCapture(old.id))paper.releasePointerCapture(old.id);
    site=old.site;position=old.position;update();
  }
  paper.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    $('#compass').getAnimations().forEach(anim=>anim.cancel());
    paper.focus({preventScroll:true});
    paper.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,site,position};
    locate(e);
  };
  paper.onpointermove=e=>{if(drag?.id===e.pointerId)locate(e);};
  paper.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    drag=null;
    locate(e);
  };
  paper.onpointercancel=paper.onlostpointercapture=cancelDrag;
  window.addEventListener('blur',cancelDrag);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag();});
  paper.onkeydown=e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(drag){
      if(e.key==='Escape'){cancelDrag();e.preventDefault();}
      return;
    }
    $('#compass').getAnimations().forEach(anim=>anim.cancel());
    const steps={ArrowUp:[0,-12],ArrowDown:[0,12],ArrowLeft:[-12,0],ArrowRight:[12,0]};
    const d=steps[e.key],k=e.key.toUpperCase();
    if(d)move(position[0]+d[0],position[1]+d[1],7);
    else if(letters.includes(k))visit(k);
    else if(e.key==='Enter'||e.key===' '){if(!e.repeat&&!$('#stamp').disabled)stamp();}
    else return;
    e.preventDefault();
  };

  function endNeedle(k,x){
    const a=reading(sites[k]);
    return `<g transform="translate(${x} 51)">
      <use href="#dial"/>
      ${a==null?'<path d="M-11 0H11" stroke="#253c56" stroke-width="4"/>':`<use href="#pin" transform="rotate(${a})"/>`}
      <text y="54" fill="#d9f8ff" font-size="24">${k}</text>
    </g>`;
  }
  function drawEnd(){
    const polarity=end*current;
    $('#endView').innerHTML=`
      ${endNeedle('P',51)}${endNeedle('Q',389)}
      <g transform="translate(220 51)">
        ${seq(15,i=>`<rect x="${-96+13*i}" y="-30" width="10" height="60" rx="5" fill="url(#cu)"/>`)}
        <rect x="${end>0?70:-107}" y="-40" width="37" height="80" rx="9" stroke="#8effe8" stroke-width="4" fill="none"/>
        <path d="M${end*88} 48V59L0 82" fill="none" stroke="#8effe8" stroke-width="2" stroke-dasharray="6 5"/>
      </g>
      <g transform="translate(220 237)">
        <circle r="96" fill="#0a2338" stroke="#437083" stroke-width="2"/>
        ${seq(4,i=>`<circle r="${86-7*i}" fill="none" stroke="url(#brass)" stroke-width="6"/>`)}
        ${polarity?`<g class="curlArrows" transform="scale(${polarity} 1)" fill="none" stroke="#7ffce0" stroke-width="6" stroke-linecap="round">
          <path pathLength="1" d="M0 -75A75 75 0 0 0 -75 0L-87 -13M-75 0L-62 -14"/>
          <path pathLength="1" d="M0 75A75 75 0 0 0 75 0L87 13M75 0L62 14"/>
        </g>
        <circle r="30" fill="#092439" stroke="#fff" stroke-width="3"/>
        ${polarity>0?'<circle r="10" fill="#fff"/>':'<path d="M-13 -13L13 13M13 -13L-13 13" stroke="#fff" stroke-width="7"/>'}`:''}
      </g>
      <text x="${220+end*150}" y="237" fill="${polarity>0?'#ff9c88':'#9ce4ff'}" font-size="47">${polarity>0?'N':polarity<0?'S':'—'}</text>`;
    $$('[data-end]').forEach(btn=>pressed(btn,+btn.dataset.end===end));
    write('#endFlip',msg(current?'flip':'startEnd'));
    write('#curl',msg(polarity>0?'north':polarity<0?'south':'offEnd'));
    write('#thumb',msg(polarity>0?'toward':polarity<0?'away':'offDesc'));
  }
  $$('[data-end]').forEach(btn=>btn.onclick=()=>{end=+btn.dataset.end;drawEnd();});
  $('#endFlip').onclick=()=>circuit(current?-current:1);

  function zoomPhoto(){
    pressed($('#zoom'),zoomed);
    write('#zoomLabel',msg(zoomed?'unzoom':'zoom'));
  }
  $('#zoom').onclick=()=>{zoomed=!zoomed;zoomPhoto();};

  const quiz=[
    {q:t('A compass settles beside the coil. Which direction goes on the map?','小磁针在线圈旁静止了。记录哪个方向？'),
      options:[t('Toward the north tip','指向磁针北极的方向'),t('Toward the south tip','指向磁针南极的方向'),t('Along the closest wire','沿最近一段导线的方向')],
      answer:0,explain:t('By convention, the north tip of a resting compass points along the local magnetic field.','物理学规定，小磁针静止时北极的指向就是该点的磁场方向。')},
    {q:t('With the current off, the needle still points up. What should you record first?','电流已切断，磁针仍指向上方。应先记录什么？'),
      options:[t('The nearest coil pole','最近的线圈磁极'),t('The background direction','背景磁场的方向'),t('The current in the coil','线圈中的电流方向')],
      answer:1,explain:t('Earth and nearby magnets can turn the needle even with no coil current. This reading gives a baseline.','即使线圈没有电流，地球和附近的磁体也能使磁针偏转。先记下这个方向，便于比较。')},
    {q:t('Several arrows turn gradually around the end. How should a field line meet each arrow?','几支箭头绕着管口逐渐转向。磁感线在每个测点应怎样画？'),
      options:[t('Cross it at a right angle','垂直穿过箭头'),t('Follow the first arrow in a straight line','沿第一支箭头一直画直线'),t('Follow the arrow’s direction there','顺着该点的箭头方向画')],
      answer:2,explain:t('Each arrow gives the tangent at one point. A smooth line can follow many different tangents.','每支箭头给出一个点的切线方向。平滑曲线可以在不同点有不同的切线方向。')},
    {q:t('Which observations best support a north pole at the right end? The background is zero.','背景磁场为零。哪组证据最能说明右端是北极？'),
      options:[t('Tips point away at the right and in at the left. Both flip with the current.','右端红尖向外，左端向内。反向通电后，两处都反转。'),t('There are more stamps on the right.','右端记录的点更多。'),t('One tip far away points up.','远处一支磁针的红尖向上。')],
      answer:0,explain:t('Outside, the field leaves north and enters south. Reversal connects both readings to the current.','在管外，磁感线从北极出发，进入南极。两处指向随电流反转，说明它们与电流有关。')},
    {q:t('The right end is north. Which way does the field run inside the coil?','右端是北极。螺线管内部的磁场指向哪里？'),
      options:[t('Toward the left end','指向左端'),t('Toward the right end','指向右端'),t('Around the wire turns','沿线圈绕行')],
      answer:1,explain:t('Inside, the field goes from south to north. It completes the loop that returns outside.','管内磁场从南极指向北极。管内、管外的磁感线连成闭合曲线。')},
    {q:t('At a fixed point, the compass reads 40°. Reverse only the current with no background. What is the new reading?','固定测点的读数为 40°。背景为零，只反转电流。新读数是多少？'),
      options:[t('40°','40°'),t('140°','140°'),t('220°','220°')],
      answer:2,explain:t('Reversal turns the coil field halfway around. Add 180° to 40° to get 220°.','电流反向，线圈磁场的方向转了半圈。40° 加 180° 得到 220°。')},
    {q:t('Facing one end, you see conventional current going clockwise. What does your right thumb do?','正对管口看，电流沿顺时针方向绕行。右手拇指怎样指？'),
      options:[t('Points into the coil','指向管内'),t('Points toward you','指向自己'),t('Circles clockwise','沿顺时针方向绕行')],
      answer:0,explain:t('Curl your right fingers clockwise. Your thumb points into the coil, so this end is south.','右手四指沿顺时针方向弯曲，拇指指向管内。因此这一端是南极。')},
    {q:t('At E the coil field points left and the background points up. Where does the red tip point?','E 点的线圈磁场向左，背景磁场向上。红尖指向哪里？'),
      options:[t('Straight left','正左方'),t('Up and left','左上方'),t('Down and right','右下方')],
      answer:1,explain:t('The compass responds to both fields together. The upward field shifts the tip above the guide.','磁针沿合磁场的方向静止。向上的背景磁场使红尖偏向参考方向的上方。')}
  ];
  makeMap();
  Lab.ready(()=>{
    Lab.quiz($('#quiz'),quiz,{count:quiz.length});
    $('#quiz .feedback').setAttribute('role','status');
    $('#quiz .qtext').tabIndex=-1;
    $('#quiz .qnext').addEventListener('click',()=>$('#quiz .qtext').focus({preventScroll:true}));
    $$('.stats output,.pair output,#turn').forEach(el=>{
      el.setAttribute('data-noread','');
      el.previousElementSibling.id=el.id+'Label';
      el.setAttribute('aria-labelledby',el.previousElementSibling.id);
    });
    $('#stations').setAttribute('role','group');
    Lab.onLang(()=>{
      cancelDrag();ringLabels();update();drawEnd();zoomPhoto();
      paper.setAttribute('aria-label',msg('mapName'));
      $('#stations').setAttribute('aria-label',msg('sites'));
      $('#photo').alt=msg('photo');
      write('.lab-footer p',msg('standards'));
    });
    // A single pass draws attention to the starting compass and the current.
    // No readings or switches change as a student scrolls.
    const entrance=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add('arrived');
        entrance.unobserve(entry.target);
      }
    },{threshold:.32});
    entrance.observe(paper);entrance.observe($('#endView'));
    // Include hidden panels, controls and all switch states. Numeric observations
    // stay in outputs, outside the prerecording collection.
    Lab.readAll(()=>{
      const texts=new Set([...captions.map(say),...letters,'N','S','CC BY-SA 3.0']);
      for(const el of $$('[data-zh],[data-zh-html]')){
        const tmp=document.createElement('div');
        tmp.innerHTML=Lab.lang==='zh'?(el.dataset.zhHtml||el.dataset.zh):(el.dataset.enHtml||el.dataset.en);
        tmp.querySelectorAll('br').forEach(b=>b.replaceWith(' '));
        texts.add(tmp.textContent.trim());
      }
      for(const el of $$('h1,figcaption,main p,main h2,main h3,main h4')){
        Lab.readUnits?.(el)?.parts.forEach(part=>texts.add(part));
      }
      const ui=Lab.UI;
      for(const key of ['right','again','nextQ'])texts.add(say(ui[key]));
      for(const q of quiz)texts.add(say(ui.wrong)+say(q.options[q.answer]));
      return Array.from(texts,s=>[s,Lab.lang]);
    });
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      Lab.registerPool(()=>quiz.flatMap(q=>[q.q,...q.options,q.explain].map(v=>[say(v),Lab.lang])));
    }
  });
})();
