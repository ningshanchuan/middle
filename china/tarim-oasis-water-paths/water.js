(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en,zh) => ({en,zh});
  const fixed = $$('header.hero [data-zh], main [data-zh]').map(el =>
    [el, pair(el.dataset.en ?? el.textContent.trim(),el.dataset.zh)]);
  const bank = [];
  function phrase(en, zh) {
    const copy = pair(en,zh);
    bank.push(copy);
    return copy;
  }
  const clips = t => Lab.paragraphClips ? Lab.paragraphClips(t,Lab.lang) : [t];
  function readable(el, t) { el.dataset.readPara = JSON.stringify(clips(t)); }
  function put(where, copy) {
    const el = typeof where === 'string' ? $(where) : where, t = L(copy);
    if (el.dataset.copy !== t) {
      el.dataset.copy = t;
      el.textContent = t;
      readable(el,t);
    }
  }
  function choose(selector,i) {
    $$(selector).forEach((el,j)=>el.setAttribute('aria-pressed',i === j));
  }
  function svg(parent,tag,attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    $(parent).append(el);
    return el;
  }
  function copyPath(source,...targets) {
    targets.forEach(s=>$(s).setAttribute('d',$(source).getAttribute('d')));
  }
  const textures = [
    [20,69,phrase('Fields','农田'),phrase('Small red rectangles repeat beside the river. The grid follows the edges of cultivated plots.','河边密密地排着红色小方块。网格勾出了耕地的边界。')],
    [47,76,phrase('Riverbed','河床'),phrase('A wide gray strip separates two banks of fields. The channel splits around pale bars of sediment.','宽阔的灰色河床把两岸的农田隔开。河道在浅色沙洲旁分成几股。')],
    [47,25,phrase('Ridge','山脊'),phrase('Fine grooves cut into this pale ridge. The repeated red field pattern stops before the steep ground.','浅色山脊上布满沟壑。还没到陡坡，成片的红色田格就消失了。')],
    [85,64,phrase('City','城区'),phrase('Gray streets and blocks interrupt the red. Kashgar grew close to both farmland and river water.','灰色的街区和道路穿插在红色地块之间。喀什城区靠近农田，也靠近河水。')]
  ];
  const freeNote=phrase('Look for the boundary between the red grid and the bare ridge. Tap a number for a guided view.','找一找红色田格和裸露山脊的交界。点数字查看各处的特征。');
  const lensName=phrase('Move the lens with arrow keys, or press Enter for the next view','用方向键移动放大镜，按回车键看下一处');
  let detail=0, lensX=20, lensY=69;
  textures.forEach(([x,y],i)=>{
    const mark=document.createElement('button'), key=document.createElement('button');
    mark.className='mark';
    mark.innerHTML='<span>'+(i+1)+'</span>';
    mark.style.left=x+'%'; mark.style.top=y+'%';
    key.innerHTML='<i aria-hidden="true"></i><span></span>';
    $('i',key).style.backgroundPosition=(x-4)/.92+'% '+(y-6.4)/.872+'%';
    mark.onclick=key.onclick=()=>{detail=i; zoom();};
    $('#marks').append(mark);
    $('#textures').append(key);
  });
  function zoom() {
    if(detail>=0) [lensX,lensY]=textures[detail];
    const glass=$('#glass');
    // Keep the rim inside the frame, including when looking at its outermost strip.
    glass.style.left=clamp(lensX,13,87)+'%';
    glass.style.top=clamp(lensY,21,79)+'%';
    glass.style.setProperty('--gx',-lensX+'%'); glass.style.setProperty('--gy',-lensY+'%');
    choose('.mark',detail); choose('#textures button',detail);
    put('#textureNote',detail<0?freeNote:textures[detail][3]);
  }
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,max));
  function look(x,y) {
    detail=-1;
    lensX=clamp(x,4.34,95.66); lensY=clamp(y,6.94,93.06);
    zoom();
  }
  const explore=$('#explore');
  explore.onkeydown=e=>{
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(!dir)return;
    e.preventDefault();
    const step=e.shiftKey?1:5;
    look(lensX+dir[0]*step,lensY+dir[1]*step);
  };
  explore.onclick=e=>{if(!e.detail){detail=(detail+1)%textures.length;zoom();}};
  copyPath('#channel','#light','#blueLine');
  const pause=phrase('Pause','暂停'), play=phrase('Play','播放');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Only the moving highlights have a clock. All numeric labels describe one complete allocation.
  function animator(host,control,replay,period,draw) {
    let running=!reduced.matches, visible=false, elapsed=reduced.matches?period*.75:0, prev=0, frame=0;
    const label=()=>put(control,running?pause:play);
    function tick(t) {
      if(prev) elapsed=(elapsed+Math.min(80,t-prev))%period;
      prev=t; draw(elapsed/period);
      frame=requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame); prev=0; label(); draw(elapsed/period);
      if(running && visible && !document.hidden) frame=requestAnimationFrame(tick);
    }
    function reset(autoplay) { running=autoplay; elapsed=0; update(); }
    $(control).onclick=()=>{running=!running;update();};
    $(replay).onclick=()=>reset(true);
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();}).observe($(host));
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change',()=>{if(reduced.matches){running=false;update();}});
    Lab.onLang(label);
    return {reset,redraw:()=>draw(elapsed/period)};
  }
  const glints=samples('#channel'), spark=$('#spark'), streak=$('#light');
  const ray=animator('#scene','#lightPlay','#lightReplay',6400,t=>{
    const p=glints[Math.round(t*500)];
    spark.setAttribute('transform','translate('+p.x+' '+p.y+')');
    streak.setAttribute('stroke-dashoffset',-43*22*t);
  });
  $('#lightReplay').onclick=()=>{detail=0;zoom();ray.reset(true);};

  const season=$('#season');
  function seasonView(n) {
    season.value=n;
    $('#summer').style.setProperty('--hidden',(100-n)+'%');
    $('#divide').style.left=n+'%';
    $('#divide').hidden=n===100||n===0;
    $('#pct').textContent=n+'%';
    season.setAttribute('aria-valuetext',L(pair('August '+n+'%, January '+(100-n)+'%','八月占 '+n+'%，一月占 '+(100-n)+'%')));
    choose('.seasons button',[100,50,0].indexOf(n));
  }
  season.oninput=()=>seasonView(+season.value);
  $$('.seasons button').forEach((b,i)=>b.onclick=()=>seasonView([100,50,0][i]));

  for(let i=0;i<15;i++) {
    const x=369+i*10, y=180+i*.86, h=15+(i*7)%15;
    svg('#grove','path',{d:'M'+x+' '+y+'v-'+h,stroke:'#694225','stroke-width':4});
    svg('#grove','ellipse',{cx:x,cy:y-h,rx:7,ry:11,fill:['#3f7851','#215555','#7d9e44'][i%3]});
  }
  const steps=[
    phrase('Rain and melting snow and glacier ice feed mountain streams. Water flowing over the land is runoff. Gravity carries it downhill.','雨水、融雪和冰川融水汇入山溪。沿地面流动的水叫地表径流。受重力作用，水往低处流。'),
    phrase('At Hotan, streams reach gentler ground along the southern rim. People can guide some water into canals for crops.','在南缘的和田，河流进入较平缓的山前地带。人们可以开渠引水，灌溉庄稼。'),
    phrase('The Hotan River runs north through the desert in high water. During dry periods, the continuous path can break.','丰水期，和田河能向北穿过沙漠。枯水期，有些河段会断流。'),
    phrase('When enough water gets through, the Hotan joins the Tarim River near the northern rim. The water is still inside the basin.','水量充足时，和田河在盆地北缘附近汇入塔里木河。水仍留在盆地内。')
  ];
  copyPath('#slope','#trail'); copyPath('#hotan','#course');
  const distance=$('#distance');
  function trace(n) {
    distance.value=n;
    const i=n<32?0:n<54?1:n<93?2:3;
    choose('#stops button',i);
    $('#progress').textContent=n+'%';
    const place=$$('#stops button')[i];
    distance.setAttribute('aria-valuetext',n+'% '+(Lab.lang==='zh'?place.dataset.zh:place.dataset.en));
    put('#routeNote',steps[i]);
    // Match the mountain front on the profile to the oasis on the image.
    const t=n/100, mapT=t<.43?t*.27/.43:.27+(t-.43)*.73/.57;
    for(const [path,marker,f] of [['#trail','#drop',t],['#course','#tracker',mapT]]) {
      const line=$(path), len=line.getTotalLength(), p=line.getPointAtLength(f*len);
      line.setAttribute('stroke-dasharray',(f*len)+' '+(len+1));
      $(marker).setAttribute('cx',p.x); $(marker).setAttribute('cy',p.y);
      if(path==='#trail') $('#ruler').setAttribute('d','M'+p.x+' 0V285');
    }
  }
  distance.oninput=()=>trace(+distance.value);
  $$('#stops button').forEach((b,i)=>b.onclick=()=>trace([0,43,73,100][i]));
  $('#mapReset').onclick=()=>{seasonView(100);trace(43);};
  $('.fieldbook a').onclick=()=>{$('.returnNote').hidden=false;};
  $('.returnNote').onclick=()=>$('#fieldNote').focus({preventScroll:true});

  const captions=[
    phrase('Desert poplars (Populus euphratica) in Xinjiang. One of the poplars has golden leaves. A single photograph cannot tell us how deep the groundwater lies.','新疆胡杨。照片中一棵胡杨的叶片呈金黄色。仅凭照片，无法判断地下水埋得有多深。'),
    phrase('Tarim River, Xayar County, March 21, 2024. Look for branching channels and dark patches along the banks. The two photos show different places.','2024 年 3 月 21 日，沙雅县的塔里木河。留意分汊的河道和岸边的深色斑块。两张照片拍摄于不同地点。')
  ];
  let photo=0;
  function showPhoto(i) {
    photo=i;
    choose('#albumBtns button',i);
    $('#poplars').hidden=$('#popCredit').hidden=i===1;
    $('#aerial').hidden=$('#riverCredit').hidden=i===0;
    put('#caption',captions[i]);
  }
  $$('#albumBtns button').forEach((b,i)=>b.onclick=()=>showPhoto(i));
  const levels=[
    [8.07,phrase('In 2000 the water table was 8.07 m below ground. This is one site on the lower Tarim.','2000 年，这里的地下水面在地面以下 8.07 米。这是塔里木河下游的一个观测点。')],
    [4.85,phrase('By 2021 the depth was 4.85 m. Subtract 4.85 from 8.07. The water table rose 3.22 m here. Other sites varied.','2021 年，地下水面距地面 4.85 米。用 8.07 减去 4.85，得到 3.22。这里的水位上升了 3.22 米。各地升幅不同。')]
  ];
  let year=0;
  function well(i) {
    year=i;
    choose('#years button',i);
    $('#waterTable').style.top=levels[i][0]*10+'%';
    $('#depth').textContent=levels[i][0]+L(pair(' m deep',' 米深'));
    put('#wellNote',levels[i][1]);
  }
  $$('#years button').forEach((b,i)=>b.onclick=()=>well(i));

  // Cache geometry so animation frames only move the highlights.
  copyPath('#inflow','#supply','#surface');
  copyPath('#canal','#toFarm','#farmShine');
  copyPath('#river','#toRiver','#riverShine');
  function samples(id) {
    const path=$(id),len=path.getTotalLength();
    return Array.from({length:501},(_,i)=>path.getPointAtLength(len*i/500));
  }
  const up=samples('#inflow'), left=samples('#canal'), right=samples('#river');
  for(let i=8;i<490;i+=13) {
    const p=right[i], q=right[i+1], angle=Math.atan2(q.y-p.y,q.x-p.x);
    for(const sign of [-1,1]){
      const r=(41+(i*7)%30)*sign, x=p.x-r*Math.sin(angle), y=p.y+r*Math.cos(angle);
      if(y>182 && x>312) svg('#trees','use',{href:'#tree',transform:'translate('+x+' '+y+') scale('+(.6+i%9/14)+')'});
    }
  }
  const plots=[],drops=[],dots=[];
  for(let i=0;i<10;i++) {
    const x=i%2?177:25, y=162+50*Math.floor(i/2);
    const attrs={x,y,width:i%2?105:110,height:45,rx:3};
    plots.push(svg('#plots','rect',attrs));
    svg('#plots','rect',{...attrs,fill:'url(#rows)'});
    drops.push(svg('#plots','path',{d:'M0 -16 Q-12 -1 -12 4 A12 12 0 1 0 12 4 Q12 -1 0 -16Z',
      transform:'translate('+(x+53)+' '+(y+22)+')',fill:'#e8ffff',stroke:'#12505b','stroke-width':3}));
    dots.push(svg('#pulse','circle',{r:7,fill:'white',stroke:'#084858','stroke-width':2.5}));
  }
  let amounts=[4,7], active=0;
  const gate=$('#gate');
  const pulse=animator('.gateView','#play','#replay',7400,t=>{
    const count=amounts[active];
    dots.forEach((dot,i)=>{
      const f=(t*1.55-.052*i);
      const route=f<.34?up:i<count?left:right;
      const pos=f<.34?f/.34:(f-.34)/.66;
      const p=route[Math.round(Math.min(1,Math.max(0,pos))*500)];
      dot.setAttribute('visibility',f<0||f>1?'hidden':'visible');
      dot.setAttribute('cx',p.x); dot.setAttribute('cy',p.y);
    });
  });
  const reasons=[
    phrase('B diverts less, so more water stays in the river below the gate.','方案 B 引水较少，因此闸口下方的河道里留水较多。'),
    phrase('Both plans divert the same amount. Both leave the same amount downstream.','两案引水量相同，留给下游的水量也相同。'),
    phrase('B diverts more, so less water stays in the river below the gate.','方案 B 引水较多，因此闸口下方的河道里留水较少。')
  ];
  const startA=phrase('Plan A','方案 A'), startB=phrase('Plan B','方案 B');
  const signed=n=>n>0?'+'+n:String(n);
  function allocation() {
    const n=amounts[active], d=amounts[1]-amounts[0];
    choose('.plans button',active);
    gate.value=n;
    gate.setAttribute('aria-valuetext',L(active?startB:startA)+L(pair(', '+n+' of 10','，10 份中引走 '+n+' 份')));
    $('#quantity').textContent=n+' / 10';
    $('#farmN').textContent=String(n); $('#riverN').textContent=String(10-n);
    for(const [id,w] of [['#toFarm',n?7+2.3*n:0],['#toRiver',n<10?10+4*(10-n):0]]){
      $(id).setAttribute('stroke-width',w);
      $(id==='#toFarm'?'#farmShine':'#riverShine').setAttribute('stroke-width',w*.52);
    }
    plots.forEach((plot,i)=>{
      plot.setAttribute('fill',i<n?['#358565','#65943f','#54976b'][i%3]:'#c79964');
      drops[i].setAttribute('visibility',i<n?'visible':'hidden');
    });
    $$('.controls tbody tr').forEach((tr,i)=>{
      tr.classList.toggle('current',active===i);
      tr.cells[1].textContent=String(amounts[i]); tr.cells[2].textContent=String(10-amounts[i]);
      $('.bar i',tr).style.width=amounts[i]*10+'%';
    });
    $('#change').textContent=L(pair('B vs A · Fields '+signed(d)+' · Downstream '+signed(-d),
      'B 比 A · 农田 '+signed(d)+' 份 · 下游 '+signed(-d)+' 份'));
    put('#why',reasons[1+Math.sign(d)]);
    pulse.redraw();
  }
  gate.oninput=()=>{amounts[active]=+gate.value;allocation();};
  // One pointer owns each edit. Scrolling, lost capture, blur and Escape undo previews.
  function drag(el,snapshot,restore,move) {
    let pending;
    function cancel(e) {
      if(!pending || (e.pointerId!=null && e.pointerId!==pending.id))return;
      const {before}=pending;
      if(e.type==='keydown')pending.aborted=true;
      else pending=null;
      restore(before);
    }
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0 || pending)return;
      pending={id:e.pointerId,before:snapshot()};
      el.setPointerCapture(e.pointerId);
      move?.(e);
    });
    el.addEventListener('pointermove',e=>{if(pending?.id===e.pointerId&&!pending.aborted)move?.(e);});
    // A native range keeps tracking the mouse after Escape until the button comes up.
    el.addEventListener('input',e=>{
      if(pending?.aborted){el.value=pending.before;e.stopImmediatePropagation();}
    },true);
    el.addEventListener('pointerup',e=>{if(pending?.id===e.pointerId)pending=null;});
    for(const type of ['pointercancel','lostpointercapture'])el.addEventListener(type,cancel);
    window.addEventListener('blur',cancel);
    window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel(e);});
  }
  drag(explore,()=>[detail,lensX,lensY],v=>{[detail,lensX,lensY]=v;zoom();},e=>{
    const r=explore.getBoundingClientRect();
    look(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);
  });
  const map=$('.basinMap');
  drag(map,()=>+season.value,seasonView,e=>{
    const r=map.getBoundingClientRect();
    seasonView(clamp(Math.round(100*(e.clientX-r.left)/r.width),0,100));
  });
  for(const control of [season,distance,gate]) {
    drag(control,()=>+control.value,n=>{control.value=n;control.oninput();});
  }
  $$('.plans button').forEach((b,i)=>b.onclick=()=>{active=i;allocation();});
  $('#reset').onclick=()=>{amounts=[4,7];active=0;allocation();pulse.reset(!reduced.matches);};
  const unavailable=phrase('Voice unavailable. The table shows both plans.','暂时无法朗读。可在表格中对比两个方案。');
  $('#say').onclick=()=>{
    if(!window.speechSynthesis){put('#speechNote',unavailable);return;}
    const read=amounts.map((n,i)=>L(i?startB:startA)+L(pair('. Fields, '+n+'. Downstream, '+(10-n)+'.','。农田 '+n+' 份，下游 '+(10-n)+' 份。'))).join(' ');
    Lab.speak(read,{onend:ok=>{if(!ok && !speechSynthesis.getVoices().length)put('#speechNote',unavailable);}});
  };
  const descriptions={
    satellite:phrase('Red fields line a broad gray riverbed below a pale ridge. Gray city blocks lie to the right.','灰色河床两边是红色田地。上方是浅色山脊，右侧有灰色街区。'),
    winter:phrase('January snow covers mountains around the brown basin.','一月，积雪覆盖褐色盆地周围的群山。'),
    summer:phrase('August greenery traces the desert rim and a narrow route north from Hotan.','八月，绿地环绕沙漠边缘。一条细长的绿带从和田向北延伸。'),
    poplars:phrase('A bare twisted trunk stands beside a poplar with golden leaves.','一棵树干扭曲的枯树旁，胡杨满树金黄。'),
    aerial:phrase('Several channels wind between pale sandbars and patches of trees.','几股河道绕过浅色沙洲，两岸分布着树丛。')
  };
  Lab.onLang(()=>{
    if(!Lab.topic)document.title=L(pair('Follow Water to the Edge of the Taklamakan','追踪塔里木盆地边缘的绿洲水路'))+' · '+L(Lab.UI.home);
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if(Lab.subject)$('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    for(const [id,copy] of Object.entries(descriptions))$('#'+id).alt=L(copy);
    explore.setAttribute('aria-label',L(lensName));
    if($('#speechNote').textContent)put('#speechNote',unavailable);
    fixed.forEach(([el,copy])=>readable(el,L(copy)));
    textures.forEach((item,i)=>{
      const name=(i+1)+' · '+L(item[2]);
      const key=$$('#textures button')[i], mark=$$('.mark')[i];
      key.querySelector('span').textContent=name;
      mark.setAttribute('aria-label',name);
      readable(key,name);readable(mark,name);
    });
    zoom();seasonView(+season.value);trace(+distance.value);allocation();showPhoto(photo);well(year);
  });

  const q=(question,answer,b,c,why)=>({q:question,answer:0,options:[answer,b,c],explain:why});
  const quiz=[
    q(pair('Where is the Taklamakan Desert?','塔克拉玛干沙漠位于哪里？'),
      pair('Inside the Tarim Basin, south of the Tian Shan','天山以南的塔里木盆地内'),
      pair('On the northern slopes of the Tian Shan','天山北坡'),
      pair('Beyond the Kunlun to the south','昆仑山以南'),
      pair('The Tian Shan rise north of the basin. The Kunlun rise to its south.','塔里木盆地北面是天山，南面是昆仑山。沙漠位于盆地内部。')),
    q(pair('Why can a river flow through Hotan in a dry summer?','和田夏季少雨，河里为什么还能有水？'),
      pair('Mountain runoff can carry meltwater to the oasis.','山区的冰雪融水能随径流到达绿洲。'),
      pair('Water runs uphill from the desert center.','水从沙漠中心沿坡向上流。'),
      pair('Summer warmth stops evaporation.','夏季气温升高，蒸发停止。'),
      pair('Water can fall as snow high in the mountains and reach the foothills much later.','水可以先以雪的形式落在高山上，过一段时间再融化，流到山脚。')),
    q(pair('What makes the Tarim an endorheic basin?','塔里木盆地为什么属于内流盆地？'),
      pair('Its rivers have no surface outlet to the ocean.','河流没有通向海洋的地表出口。'),
      pair('Every stream dries up each winter.','每条河冬季都干涸。'),
      pair('Water cannot soak into the ground.','水不能渗入地下。'),
      pair('Water can evaporate, collect in low places or soak in while remaining inland.','河水留在内陆，可以蒸发、汇入低处或渗入地下。')),
    q(pair('Which clue best supports irrigation in the Kashgar image?','喀什影像中，哪条线索最能说明有灌溉农田？'),
      pair('Repeated red rectangles beside the river','河边成片排列的红色矩形'),
      pair('A single red patch on its own','一块孤立的红斑'),
      pair('Grooves across a bare ridge','裸露山脊上的沟壑'),
      pair('Red suggests vegetation here. The straight edges of these red plots beside the river suggest they are fields.','这里的红色表示可能有植被。河边这些红色地块边界笔直，可能是农田。')),
    q(pair('A winding green band follows a river in August. What can we conclude?','八月图上有条绿色带沿河弯曲。可以得出什么结论？'),
      pair('Plants grow there. They could include natural forest.','那里长着植物，可能包括天然林。'),
      pair('Every plant there is a crop.','那里的植物全是庄稼。'),
      pair('We know how much water the plants used.','可以读出植物用了多少水。'),
      pair('Wild poplars also use river water and groundwater. Color cannot give a water budget.','野生胡杨也利用河水和地下水。单靠颜色算不出用水量。')),
    q(pair('The gate receives 10 shares. A takes 3 and B takes 8. How does downstream flow change from A to B?','来水 10 份。A 引走 3 份，B 引走 8 份。从 A 改成 B，下游水量怎么变？'),
      pair('It falls by 5 shares.','减少 5 份。'),pair('It falls by 2 shares.','减少 2 份。'),pair('It rises by 5 shares.','增加 5 份。'),
      pair('A leaves 7 shares and B leaves 2. The difference is 5.','A 剩 7 份，B 剩 2 份，相差 5 份。')),
    q(pair('Which site offers two advantages for a farm settlement?','哪个地点同时具备两项有利于农耕和定居的条件？'),
      pair('Gentle ground beside a mountain stream at the basin rim','盆地边缘靠近出山河流的平缓地带'),
      pair('A steep slope high above a stream','高出溪流很多的陡坡'),
      pair('Flat dunes far from a reliable water supply','远离稳定水源的平坦沙地'),
      pair('Accessible water helps crops grow. Gentle slopes make building and farming easier.','用水方便有利于庄稼生长。地势平缓便于建房和耕作。')),
    q(pair('How could water releases help poplars beyond the riverbank?','向河道输水，为什么可能帮助离河岸有一段距离的胡杨？'),
      pair('Seepage can raise groundwater within reach of roots.','河水下渗，地下水位上升，树根可能吸到水。'),
      pair('Extra river flow always brings more local rainfall.','河道里的水一多，当地降雨就一定会增加。'),
      pair('Only water that floods the ground around a trunk can reach its roots.','只有漫过树干周围地面的水才能被树根吸收。'),
      pair('River water and groundwater are connected. Roots can take up water below the surface.','河水和地下水之间有联系。树根能从地表以下吸水。'))
  ];
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const question=$('#quiz .qtext');
  question.tabIndex=-1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.qnext'))question.focus();
    else if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});
  });
  const {UI}=Lab;
  const rows=items=>items.flatMap(o=>clips(L(o)).map(t=>[t,Lab.lang]));
  Lab.readAll(()=>rows([...fixed.map(f=>f[1]),...bank,...textures.map((v,i)=>(i+1)+' · '+L(v[2])),
    ...$$('[data-nav]').map(s=>pair(s.dataset.nav,s.dataset.navZh)),UI.right,UI.again,UI.nextQ]));
  if(window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(()=>rows([
      ...quiz.flatMap((item,i)=>[item.q,...item.options,item.explain,L(UI.wrong)+L(item.options[item.answer]),
        L(UI.q).replace('{n}',i+1).replace('{t}',quiz.length)]),
      ...Array.from({length:quiz.length+1},(_,s)=>L(UI.done).replace('{s}',s).replace('{t}',quiz.length))
    ]));
  }
})();
