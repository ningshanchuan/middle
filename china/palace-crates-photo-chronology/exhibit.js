(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const words = [];
  function pair(en,zh) {
    const item={en,zh};
    words.push(item);
    return item;
  }
  const fixed = $$('header.hero [data-zh], main [data-zh]').map(el=>[el,pair(el.textContent,el.dataset.zh)]);
  const record = (el,text) => {
    el.lang = Lab.lang==='zh'?'zh-CN':'en';
    el.dataset.readPara = JSON.stringify(text ? Lab.paragraphClips(text,Lab.lang) : []);
  };
  function put(el,item) {
    const text = L(item);
    if (el.dataset.readPara !== JSON.stringify([text]) || el.lang.slice(0,2)!==Lab.lang) {
      el.textContent = text;
      record(el,text);
    }
  }
  const press=(el,b)=>el.setAttribute('aria-pressed',String(b));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const archive=[
    {
      file:'square',x:.48,y:.69,
      name:pair('Rows of crates in the square','广场上成排的木箱'),
      view:pair('Rows of crates stand below a pale stone railing. Look for dark bands across their sides.','一排排箱子摆在白石栏杆下方。仔细看箱子侧面一道道深色的带子。'),
      cap:pair('Batch 1 · Crates gathered in the square at the Gate of Supreme Harmony before departure.','第一批古物南迁前箱件聚集于太和门广场'),
      note:pair('The caption names the square. The number of rows in view cannot tell us the total shipment size.','图注点明了广场的名字。只数画面里的这几排，算不出这一批共有多少箱。'),
      brief:pair('Crates stand in rows below a stone railing.','石栏杆下，箱子排成了好几行。'),
      tip:pair('Bring the rows below the stone railing to the first caption.','把石栏杆下箱子成排的照片移到第一格。')
    },{
      file:'donghua',x:.3,y:.62,
      name:pair('Stacks beneath the trees','树下的箱堆'),
      view:pair('Several crates sit on top of others. A path runs between the stacks and the trees.','几只木箱叠放在别的箱子上。箱堆和树木之间留着一条路。'),
      cap:pair('Batch 2 · Moving wooden crates at Donghua Gate.','第二批古物南迁在东华门搬运木箱情况'),
      note:pair('The caption names the gate and the work. A still image cannot tell us how fast people moved.','图注交代了门名和搬运工作。单看这个瞬间，无法知道搬运速度。'),
      brief:pair('Crates are stacked beside a tree-lined path.','树旁的小路边堆着木箱。'),
      tip:pair('The path beside the trees belongs with the Donghua Gate caption.','树旁小路的照片配的是东华门的图注。')
    },{
      file:'carts',x:.83,y:.54,
      name:pair('Wheels below the crates','木箱下的车轮'),
      view:pair('The crates stand above the paving stones. Follow the spokes from the center of a wheel to its rim.','箱底离地有一段距离。顺着车轮的辐条，从轮心看到轮缘。'),
      cap:pair('Batch 3 · Loading wooden crates.','第三批古物南迁木箱装车情况'),
      note:pair('The archive calls this loading. The wheels show carts already carrying crates. No railway platform is visible.','图注写的是“装车”。照片里，排子车上已经装好了箱子。画面中看不到火车站台。'),
      brief:pair('Loaded carts stand beside a high wall.','高墙边停着装满木箱的排子车。'),
      tip:pair('Look for wheels in the print that goes with the loading caption.','看哪张照片有车轮，把它和装车的图注放在一起。')
    }
  ];
  const src=i=>'palace-crates-photo-chronology/'+archive[i].file+'.jpg';
  const ui={
    lens:pair('2× magnifying glass','两倍放大镜'),
    off:pair('Hide lens','收起放大镜'),on:pair('Use 2× lens','两倍放大镜'),
    open:pair('Show museum caption','展开故宫图注'),close:pair('Hide museum caption','收起故宫图注'),
    modern:pair('2024 · A bronze lion stands in front of the Gate of Supreme Harmony.','2024 年 · 太和门前立着一只铜狮。'),
    past:pair('1933 · The first batch waits below the stone railing in the square.','1933 年 · 广场的石栏杆下，第一批木箱正在等待启运。'),
    title:pair('Following Museum Crates Through Photographs','从三张木箱照片追踪故宫文物南迁')
  };
  const glass=$('#glass'),print=$('#print'),lens=$('#lens');
  const procession=$('#procession');
  let current=0,open=true,magnify=true,pos,drag=null,frame=0;
  function drawLens() {
    const {width:w,height:h}=glass.getBoundingClientRect(),d=lens.getBoundingClientRect().width;
    if(!w || !d) return;
    // Keep the whole rim visible. At the edges, pan the enlargement to the edge too.
    const inset=d/2+8;
    const x=Math.max(inset,Math.min(w-inset,pos.x*w)),y=Math.max(inset,Math.min(h-inset,pos.y*h));
    lens.style.transform='translate3d('+(x-d/2)+'px,'+(y-d/2)+'px,0)';
    lens.style.backgroundSize=2*w+'px '+2*h+'px';
    const offset=(p,size)=>Math.max(d-2*size,Math.min(0,d/2-2*p*size));
    lens.style.backgroundPosition=offset(pos.x,w)+'px '+offset(pos.y,h)+'px';
  }
  function stopScan() {
    cancelAnimationFrame(frame);
    procession.removeAttribute('transform');
    if(drag) {
      const {id,on,start}=drag;
      drag=null;pos=start;magnify=on;
      if(glass.hasPointerCapture(id)) glass.releasePointerCapture(id);
      showPhoto();
    }
  }
  function scan() {
    stopScan();
    const a=archive[current];
    pos={x:a.x,y:a.y}; drawLens();
    if (motion.matches || !magnify) return;
    const t0=performance.now();
    function step(t) {
      const u=Math.min(1,Math.max(0,(t-t0)/3200)),e=(1+Math.cos(u*Math.PI))/2;
      procession.setAttribute('transform','translate('+(-60*e)+' 0)');
      pos={x:a.x+(a.x>.5?-.43:.35)*e,y:a.y-.14*e};
      drawLens();
      if(u<1) frame=requestAnimationFrame(step);
    }
    frame=requestAnimationFrame(step);
  }
  function showPhoto() {
    const a=archive[current];
    if(print.getAttribute('src')!==src(current)) print.src=src(current);
    glass.setAttribute('aria-label',L(ui.lens)+' · '+L(a.name));
    press(glass,magnify);
    print.alt=L(a.view);
    lens.style.backgroundImage='url("'+src(current)+'")';
    lens.hidden=!magnify;
    $$('[data-photo]').forEach((el,i)=>press(el,i===current));
    put($('#photoTitle'),a.name); put($('#see'),a.view);
    put($('#caption'),a.cap); put($('#note'),a.note);
    put($('#zoom'),magnify?ui.off:ui.on);
    put($('#captionToggle'),open?ui.close:ui.open);
    $('#captionToggle').setAttribute('aria-expanded',String(open));
    $('#slip').hidden=!open;
    drawLens();
  }
  function choose(i,animate=true) {
    stopScan();
    current=i; magnify=true;
    pos={x:archive[i].x,y:archive[i].y};
    showPhoto();
    if(animate) scan();
  }
  pos={x:archive[0].x,y:archive[0].y};
  print.onload=()=>{ glass.classList.remove('blank'); $('.missing').hidden=true; drawLens(); };
  print.onerror=()=>{ glass.classList.add('blank'); $('.missing').hidden=false; };
  if(print.complete && !print.naturalWidth) print.onerror();
  new ResizeObserver(drawLens).observe(glass);
  const clamp=x=>Math.min(1,Math.max(0,x));
  function move(e) {
    const r=glass.getBoundingClientRect();
    pos={x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)};
    drawLens();
  }
  glass.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || drag) return;
    stopScan(); drag={id:e.pointerId,start:pos,on:magnify};
    glass.setPointerCapture(e.pointerId);
    magnify=true; showPhoto(); move(e);
  };
  glass.onpointermove=e=>{ if(drag?.id===e.pointerId) move(e); };
  glass.onpointerup=e=>{ if(drag?.id===e.pointerId) {move(e);drag=null;} };
  glass.onpointercancel=glass.onlostpointercapture=e=>{if(drag?.id===e.pointerId) stopScan();};
  window.addEventListener('blur',()=>{if(drag) stopScan();});
  glass.onkeydown=e=>{
    // Some embedded WebKit views supply a key code but an empty key name.
    const key=e.key || ({27:'Escape',37:'ArrowLeft',38:'ArrowUp',39:'ArrowRight',40:'ArrowDown'})[e.keyCode];
    if(key==='Escape'){stopScan();return;}
    const v={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[key];
    if(!v) return;
    e.preventDefault(); stopScan();
    pos={x:clamp(pos.x+v[0]*.045),y:clamp(pos.y+v[1]*.045)};
    magnify=true; showPhoto();
  };
  glass.onclick=e=>{if(e.detail===0) $('#zoom').click();};
  $('#zoom').onclick=()=>{stopScan();magnify=!magnify;showPhoto();};
  $('#scan').onclick=()=>choose(current);
  $('#resetPhoto').onclick=()=>{open=true;choose(0,false);};
  $('#captionToggle').onclick=()=>{open=!open;showPhoto();};
  $$('[data-photo]').forEach((el,i)=>el.onclick=()=>choose(i));
  function revisit(i) {
    open=true;choose(i);
    glass.focus({preventScroll:true});
    $('#prints').scrollIntoView({block:'start'});
  }
  $('#back').onclick=()=>revisit(0);
  $('#returnCarts').onclick=()=>revisit(2);

  // The captions are fixed. Loose prints move without changing their archive metadata.
  const initial=[0,1,2],history=[];
  let order=initial.slice(),pick=-1;
  const matched=pair('Paired','已配好'), loose=pair('Loose print','待配图'), chosen=pair('Selected','已选中');
  const counts=[pair('Three loose prints','三张照片都换了位置'),pair('One caption matches','有一张照片与图注相符'),null,pair('Museum order','按批次排列')];
  const finish=pair('All three captions match','三张照片都配好了');
  const select2=pair('Now choose another print to exchange their places. Tap the same print to let go.','再选另一张，两张就会交换位置。再点原图可以取消选择。');
  const complete=pair('Try mixing the prints. Select two to swap them. The captions stay in place.','试着打乱照片。依次点两张就能交换位置，图注留在原处。');
  const takeaway=pair('The numbers mark departures. All three photographs show Beiping.','编号表示出发的先后。三个画面都在北平。');
  const slotNames=[pair('First position','第一格'),pair('Second position','第二格'),pair('Third position','第三格')];
  const slots=archive.map((a,i)=>{
    const box=document.createElement('div');
    box.innerHTML='<button><img alt=""><span></span><b></b></button><p></p>';
    $('#slots').append(box);
    const btn=$('button',box);
    btn.onclick=()=>{
      if(pick<0) pick=i;
      else {
        if(i!==pick) {
          history.push(order.slice());
          [order[pick],order[i]]=[order[i],order[pick]];
        }
        pick=-1;
      }
      renderSheet();
    };
    return box;
  });
  function renderSheet() {
    const first=order.findIndex((n,i)=>i!==n);
    $('#slots').classList.toggle('resting',!history.length && pick<0);
    slots.forEach((box,i)=>{
      const n=order[i],btn=$('button',box),pic=$('img',btn);
      const status=pick===i?chosen:n===i?matched:loose;
      if(pic.getAttribute('src')!==src(n)) {
        pic.src=src(n);
        if(!motion.matches) pic.animate?.([{opacity:.45,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:360});
      }
      btn.classList.toggle('paired',i===n);
      press(btn,pick===i);
      btn.setAttribute('aria-label',[slotNames[i],archive[n].name,status,archive[i].cap].map(L).join(' · '));
      put($('span',btn),archive[n].name);
      put($('b',btn),status); put($('p',box),archive[i].cap);
    });
    const done=first<0 && history.length>0 && pick<0;
    $('#paired').classList.toggle('finished',done);
    put($('#paired'),pick>=0?archive[order[pick]].name:done?finish:counts[order.filter((n,i)=>n===i).length]);
    put($('#hint'),pick>=0?select2:done?takeaway:first<0?complete:archive[first].tip);
    $('#arrange').disabled=first<0;
    $('#undo').disabled=!history.length && pick<0;
  }
  $('#mix').onclick=()=>{
    history.push(order.slice());
    order=order[0]===2?[1,2,0]:[2,0,1];pick=-1;renderSheet();
  };
  $('#arrange').onclick=()=>{history.push(order.slice());order=initial.slice();pick=-1;renderSheet();};
  $('#undo').onclick=()=>{if(pick<0 && history.length)order=history.pop();pick=-1;renderSheet();};
  $('#resetSheet').onclick=()=>{order=initial.slice();history.length=0;pick=-1;renderSheet();};

  const stops=[
    [pair('1933 · Beiping','1933 年 · 北平'),pair('From the palace to the railway','从故宫到铁路'),
     pair('The museum’s itinerary starts in Beiping, today’s Beijing. Trains carried the shipments south via Zhengzhou and Xuzhou.','故宫记载的路线从北平（今北京）出发。火车经郑州、徐州南下。'),pair('Take the train to Pukou','乘火车到浦口')],
    [pair('1933 · Pukou','1933 年 · 浦口'),pair('Unload at the station','在火车站卸车'),
     pair('The railway journey ends here. Move the cargo from the train to the boat at the wharf.','这段铁路行程到此结束。把木箱从火车上卸下来，送到码头装船。'),pair('Load the boat','把木箱装上船')],
    [pair('1933 · Shanghai','1933 年 · 上海'),pair('By boat from Pukou','从浦口装船出发'),
     pair('At Pukou wharf, workers loaded the crates onto boats. The boats carried them to Shanghai for temporary storage.','工人在浦口码头把箱子装上船。船把文物运到上海，暂时存放。'),pair('Turn to 1936','翻到 1936 年')],
    [pair('1936 · Nanjing','1936 年 · 南京'),pair('New storerooms at Chaotian Palace','朝天宫的新库房'),
     pair('Once the storerooms were ready, workers moved the collections from Shanghai to Nanjing in five batches.','库房建好后，工作人员把暂存在上海的文物分五批运往南京。'),pair('Return to Beiping in 1933','回到 1933 年的北平')]
  ];
  const only=[pair('Three archive photographs','三张档案照片'),pair('Which places do the photos show?','照片拍到了哪里？'),
    pair('We can see loaded carts. These prints show no wharf, ship or storeroom. Open the museum records to see where the crates went next.','照片中可以看见装了箱子的排子车。三张照片都没拍到码头、轮船或库房。展开故宫的迁运记录，查看后续路线。'),pair('Open records','展开迁运记录')];
  const loaded=[stops[1][0],pair('Aboard at Pukou','在浦口装船'),
    pair('A wharf is a place to load or unload boats. The museum records this transfer at Pukou. The boat is ready for Shanghai.','码头是船只停靠、装卸货物的地方。故宫的记录说明，箱件在浦口换船。下一站是上海。'),
    pair('Sail to Shanghai','乘船去上海')];
  const notes={
    photo:pair('Archive photograph · Look for the cart wheels below the crates.','档案照片 · 看木箱下方的车轮。'),
    0:pair('Archive photograph · Crates waiting in the square before the first departure.','档案照片 · 第一批木箱在太和门广场等待启运。'),
    1:pair('Illustration · Train on the left, wharf in the middle, boat on the right.','示意图 · 左边是火车，中间是码头，右边是轮船。'),
    aboard:pair('Illustration · The gold line marks the transfer. One crate represents the cargo.','示意图 · 金线标出转运过程。一个木箱代表整批货物。'),
    2:pair('Illustration · The boat reaches Shanghai. The crates will stay here for a time.','示意图 · 轮船抵达上海，文物在这里暂存。'),
    3:pair('Illustration · Stacked crates represent the later move into storage in Nanjing.','示意图 · 成堆的木箱表示后来转存南京的文物。')
  };
  const pauseText=pair('Pause','暂停'),continueText=pair('Continue','继续'),playText=pair('Play','播放');
  const sequence=[0,1,'aboard',2,3],interval=4900;
  let step=1,withText=true,running=false,paused=false,timer,deadline,remaining=interval;
  const scene=$('#panorama');
  function renderRoute() {
    const key=withText?sequence[step]:'photo';
    const station=key==='aboard'?1:key;
    const data=!withText?only:key==='aboard'?loaded:stops[station];
    scene.dataset.stop=key;
    scene.classList.toggle('paused',paused);
    put($('#sceneNote'),notes[key]);
    $('#scale').hidden=!withText;
    put($('#viewTag'),data[0]);
    put($('#date'),data[0]);put($('#where'),data[1]);put($('#what'),data[2]);put($('#advance'),data[3]);
    press($('#photosOnly'),!withText);press($('#addText'),withText);
    $('#stops').hidden=!withText;
    $$('#stops button').forEach((b,i)=>{
      press(b,station===i);b.classList.toggle('passed',i<station);
    });
    put($('#pause'),running?pauseText:paused?continueText:playText);
    $('#pause').hidden=!withText;
    $('#pause').disabled=station===3;
    $('#replay').hidden=!withText;
  }
  function halt() {clearTimeout(timer);running=paused=false;remaining=interval;}
  function go(i) {halt();withText=true;step=i;renderRoute();}
  function play() {
    clearTimeout(timer);withText=true;paused=false;running=step<sequence.length-1;
    renderRoute();
    if(running){
      deadline=performance.now()+remaining;
      timer=setTimeout(()=>{step++;remaining=interval;play();},remaining);
    }
  }
  function pause() {
    remaining=Math.max(0,deadline-performance.now());
    clearTimeout(timer);running=false;paused=true;renderRoute();
  }
  $$('#stops button').forEach((b,i)=>b.onclick=()=>go(sequence.indexOf(i)));
  $('#photosOnly').onclick=()=>{halt();withText=false;renderRoute();};
  $('#addText').onclick=()=>go(step);
  $('#advance').onclick=()=>go(withText?(step+1)%sequence.length:step);
  $('#resetRoute').onclick=()=>go(1);
  $('#replay').onclick=()=>{halt();step=0;play();};
  $('#pause').onclick=()=>running?pause():play();
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stopScan();if(running)pause();}
  });
  motion.addEventListener('change',()=>{if(motion.matches){stopScan();if(running)pause();}});

  const layers={captions:true,itinerary:true,limits:true};
  const title=[pair('Visible details in the photographs','照片中看得见的细节'),pair('Photographs and captions from the Palace Museum','故宫博物院照片与图注')];
  const labels=archive.map((a,i)=>{
    const fig=document.createElement('figure');
    fig.innerHTML='<img alt="" src="'+src(i)+'"><figcaption></figcaption>';
    $('#triptych').append(fig);
    return $('figcaption',fig);
  });
  function renderLabel(){
    $$('[data-layer]').forEach(b=>press(b,layers[b.dataset.layer]));
    put($('#labelSource'),title[Number(layers.captions)]);
    labels.forEach((c,i)=>put(c,layers.captions?archive[i].cap:archive[i].brief));
    $('#itinerary').hidden=!layers.itinerary;
    $('#limits').hidden=!layers.limits;
  }
  $$('[data-layer]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.layer;layers[key]=!layers[key];renderLabel();
  });
  $('#resetLabel').onclick=()=>{Object.keys(layers).forEach(k=>layers[k]=true);renderLabel();};
  let modern=true;
  function compare(now){
    modern=now;
    const img=$('#modern'),detail=now?ui.modern:ui.past;
    const file=now?'palace-crates-photo-chronology/gate.jpg':src(0);
    if(img.getAttribute('src')!==file)img.src=file;
    img.alt=L(detail);
    press($('#then'),!now);press($('#now'),now);
    put($('#comparisonNote'),detail);
  }
  $('#then').onclick=()=>compare(false);
  $('#now').onclick=()=>compare(true);
  Lab.onLang(()=>{
    fixed.forEach(([el,item])=>record(el,L(item)));
    if(!Lab.topic) document.title=L(ui.title)+' · '+L(Lab.UI.home);
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if(Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    compare(modern);
    showPhoto();renderSheet();renderRoute();renderLabel();
  });
  Lab.ready(scan);
  Lab.readAll(()=>words.flatMap(item=>Lab.paragraphClips(L(item),Lab.lang).map(s=>[s,Lab.lang])));
})();
