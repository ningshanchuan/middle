(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const t = (en, zh) => ({en,zh});
  const L = Lab.L;
  const root = 'tiangong-oil-press-woodcuts/';
  // Positions are fractions of the cropped page, prior to magnification.
  const parts = [
    {page:81,x:.85,y:.437,w:.245,h:.15,
      peek:t('Two wooden ends project from the side. Our model turns one upright.','图中有两根木头从侧面伸出。模型把其中一根转成了竖向。'),
      seen:t('Two pieces cross the long opening near its upper end. Both have short tips sticking out.','长槽靠上端有两根横木。两根都露出了一小截。'),
      infer:t('Song describes a ram striking a wedge. The projecting ends are likely wedges. Driving them inward would squeeze the row along the trough. Our model shows just one wedge.','宋应星把受撞的楔子叫作“尖”。这两处很可能就是木楔。木楔向里走，油饼沿槽受挤。模型只画了一根楔子。')},
    {page:81,x:.536,y:.58,w:.32,h:.19,
      peek:t('Look for the closely spaced lines. They suggest cakes packed on edge.','看这一排密密的短线。油饼可能是立着挨紧排放的。'),
      seen:t('Short strokes divide a long strip into narrow bands. Each stroke runs across the trough.','许多短线横过榨槽，把长条分成了窄窄的一格格。'),
      infer:t('Song describes wrapping ground seeds into flat cakes. The bands likely represent their edges. The lines alone cannot tell us which seed went inside.','书中说把碎油料包成饼。这些窄条很可能画的是饼边。单看线条，认不出包的是哪种籽。')},
    {page:81,x:.246,y:.765,w:.29,h:.20,
      peek:t('The round end belongs to a long body. It braces the cakes.','圆头连着长长的榨身。榨身抵住整排油饼。'),
      seen:t('A curved outline closes the near end. Long lines run from there past the row of bands.','近处的端面画成弧形。长线从这里沿着那排窄条一直伸过去。'),
      infer:t('Song describes hollowing out timber. The long body forms a frame. Its end can resist the push, keeping the cakes from simply sliding away.','宋应星写到在木料中间开槽。长木料成了榨身。它的端部能挡住油饼，油饼才不会整排滑走。')},
    {page:81,x:.441,y:.706,w:.185,h:.125,
      peek:t('Tiny marks appear inside the rim, just under the row of cakes.','碗口里有几笔细线，正好在油饼下方。'),
      seen:t('Look inside the rim. A few broken strokes hang between the long diagonal edge and the bowl.','沿着碗口看。斜边下方悬着几笔断断续续的细线。'),
      infer:t('Song describes a channel leading to a vessel. Those little strokes may show falling oil. Their number cannot tell us how fast it flowed.','书中说油沿小槽流入容器。那几笔也许画的就是油滴。数一数笔画，并不能算出油流得有多快。')},
    {page:80,x:.55,y:.55,w:.39,h:.215,
      seen:t('Two workers grip the same hanging log. Trace the line up to the beam in the full print.','两双手扶住同一件工具。上面有绳索一直连到横梁。'),
      infer:t('Song describes a ram striking a wedge. The hanging support would let it swing. A still picture cannot give the rhythm.','书里提到撞木，就是用来撞击木楔的重木。把它吊起，便能来回摆动。静止的图画没有记下撞击的节奏。')}
  ];
  const p78=t('Song Yingxing, chapter on oils · p. 78 · translated excerpt','宋应星《膏液》· 第 78 页 · 原文节选，转为简体');
  const p79=t('Song Yingxing, chapter on oils · p. 79 · translated excerpt','宋应星《膏液》· 第 79 页 · 原文节选，转为简体');
  const scenes=[
    {page:84,x:.50,y:.493,w:1,
      caption:t('Page 84 · A pan and a tall steamer share a stove.','第 84 页 · 一口锅和一只高高的蒸笼共用炉灶。'),
      title:t('Roast, crush, then steam','先炒，再碾，后蒸'),
      body:t('For seeds such as sesame, workers roasted the seeds gently. Grinding broke open the seeds. Steam warmed the powder so the oil could flow more easily.','以芝麻为例。工人先用小火炒香，再碾碎籽粒。再把细粉放进甑里蒸热，油就更容易流动。甑是一种蒸具。'),
      quote:t('“Roast slowly over a gentle fire.”','“文火慢炒。”'),ref:p78,
      limit:t('The print places two vessels together. Song’s words supply the order and the gentle heat.','图里两件器具摆在一起。先后顺序和火候，要从文字里找。')},
    {page:81,x:.535,y:.59,w:.396,
      caption:t('Page 81 · Follow the narrow bands along the trough.','第 81 页 · 顺着榨槽看那一排窄条。'),
      title:t('Wrap the ground seeds into a cake','把散粉包成饼'),
      body:t('Workers wrapped the hot powder in rice or wheat straw. A hoop helped each cake fit the opening. Workers stood the cakes in a row.','工人把蒸好的粉用稻秆或麦秆包起来。外圈加箍，让饼的大小合乎榨槽。再把饼一块块排进去。'),
      quote:t('“Wrap it in the shape of a cake.”','“包裹如饼形。”'),ref:p79,
      limit:t('The print shows the loaded row. The text tells us how loose material stayed together.','木刻图画的是装好的油饼。读文字才知道，散粉怎么聚成了饼。')},
    {page:80,x:.50,y:.61,w:1,
      caption:t('Page 80 · Look at the workers’ hands and feet.','第 80 页 · 看看工人双手的位置和脚下的步子。'),
      title:t('How does the wedge squeeze the cakes?','木楔怎样挤压油饼？'),
      body:t('Song calls the wedge a jian, or point. The workers swing the ram against it. As the thicker part enters, the cakes have less room. Compression forces oil out.','宋应星把木楔叫作“尖”。工人摆动撞木，撞向伸出的楔子。木楔较厚的部分挤进去，留给油饼的地方变小。油受挤压流了出来。'),
      quote:t('“The ram and the wedge it strikes…”','“撞木与受撞之尖……”'),ref:p78,
      limit:t('The model rotates the push to make the slope visible. The workers in the print approach from the side.','为了看清斜面，模型把撞击方向转成了向下。木刻图里的工人从侧面撞击。')},
    {page:81,x:.441,y:.699,w:.34,
      caption:t('Page 81 · A bowl sits just below the outlet.','第 81 页 · 碗口就在出油处下方。'),
      title:t('Collect the oil in a vessel','用容器接油'),
      body:t('Oil escapes through a small hole. A shallow channel guides it toward a vessel. The pressed solids remain inside the wrapping.','油从小孔流出，沿小槽流到容器里。压过的渣还留在包裹里。'),
      quote:t('“Cut a small hole along the lower edge.”','“下沿凿一小孔。”'),ref:p78,
      limit:t('Oil could light a lamp or flavor food. The bowl gives no clue about this batch’s destination.','油可以用来点灯，也可以用来做菜。这碗油要送到哪里去，图上没有交代。')}
  ];
  const words={
    pause:t('Pause','暂停'),run:t('Play','播放'),resume:t('Resume','继续'),
    back:t('You’re looking back at an earlier step. The wedge was thinner here, leaving more room for the cakes.','这是回看之前的一格。那时木楔伸入的部分较薄，油饼的空间更大。'),
    start:t('The row rests against the frame. Push to bring the thicker part in.','油饼靠着榨身。推进木楔，让较厚的部分挤进去。'),
    pressed:t('The wider part of the wedge pushes the block left. The cakes have less room.','木楔较厚的部分把压块推向左边。留给油饼的空间变小了。'),
    end:t('The row is shortest here. Step back to compare it with a looser row.','这一格里，整排油饼最短。退一格，对比挤得较松时的长度。'),
    missing:t('The scan is unavailable. Use the description and the cutaway above.','扫描图暂时无法显示。请对照文字说明和上方的剖面图。')
  };
  const quiz=[
    {q:t('When was Tiangong Kaiwu first published?','介绍《天工开物》初刊时，应写哪个年代？'),
      options:[t('1637, late Ming','1637 年，明末'),t('1933, the date of this edition','1933 年，这一版本的出版年'),t('1147, Southern Song','1147 年，南宋')],answer:0,
      explain:t('Song Yingxing published his account in 1637. We read pictures from a later edition.','宋应星的书刊行于 1637 年。这里读到的图来自后来的版本。')},
    {q:t('How did workers make sesame oil in Song’s account?','按书中所述，榨芝麻油的工序是什么？'),
      options:[t('Wrap, collect, then steam','包饼、接油、蒸粉'),t('Roast, grind, steam, wrap, press, collect','炒、碾、蒸、包饼、压榨、接油'),t('Grind, press, then wrap and steam','碾、压榨、包饼、蒸粉')],answer:1,
      explain:t('Workers roasted, ground and steamed the seeds before wrapping them. Pressing the cakes released the oil.','芝麻先炒，再碾碎，蒸热后包饼。压榨出油后，才有油可接。')},
    {q:t('Which part of the print most likely shows the seed cakes?','木刻图的哪一处最可能画的是油饼？'),
      options:[t('The round end of the timber','木料的圆形端面'),t('The cord running up to the beam','连到横梁的绳索'),t('The row of narrow bands inside the opening','槽内一排紧挨着的窄条')],answer:2,
      explain:t('Song describes flat packets fitted into the press. Their edges would look like a row of bands.','书中说油料包成饼，再装入榨槽。从侧面看，饼边就像一排窄条。')},
    {q:t('In the model, why does pushing down move the block left?','模型里，为什么木楔向下，压块却向左？'),
      options:[t('The wedge’s sloping face pushes against the block.','木楔的斜面推着压块。'),t('The empty bowl pulls the cakes toward it.','空碗把油饼拉向自己。'),t('The whole frame slides left.','整个榨身向左滑动。')],answer:0,
      explain:t('The frame braces one side of the wedge. The thicker part needs more space on the other side.','榨身抵住木楔的一侧。木楔较厚的部分进入时，另一侧就要腾出空间。')},
    {q:t('What might happen if you remove the wall at the left end of the model?','假如拿掉模型左端的挡板，可能会怎样？'),
      options:[t('The row would always squeeze more tightly.','油饼一定挤得更紧。'),t('The cakes could slide left instead of shortening much.','油饼可能整排左移，压缩得很少。'),t('The wedge would stop having a slope.','楔子的斜面会消失。')],answer:1,
      explain:t('The end wall resists motion. With both ends pressing inward, the cakes get thinner.','端部挡住油饼。两端向里挤，油饼才会变薄。')},
    {q:t('Which detail comes from Song’s words about preparation?','哪条备料信息来自宋应星的文字？'),
      options:[t('Three figures appear on the right page.','右页画了三个人。'),t('The model uses four steps.','模型分为四格。'),t('The ground seeds were wrapped into cakes.','碎油料要包裹成饼。')],answer:2,
      explain:t('Song describes wrapping the seeds. The print shows loaded cakes. Only the model uses four steps.','原文写了怎样包饼。图中画的是装好的饼。四格是模型的设定。')},
    {q:t('What best supports the idea that the bowl caught oil?','哪组证据最能说明这只碗用来接油？'),
      options:[t('The bowl sits below the cakes. Song describes a channel to a vessel.','碗在油饼下方。书里写到油沿小槽流入容器。'),t('There are two stools and a long beam.','画面中有两个凳子和一根长梁。'),t('The model colors the bowl green.','模型把碗涂成了绿色。')],answer:0,
      explain:t('The position in the print and the path in the text support the same explanation.','图中的位置和书里写的流向支持同一种解释。')},
    {q:t('Which claim needs evidence beyond this print and model?','哪种说法还需要木刻图和模型以外的证据？'),
      options:[t('A tool hangs from a beam.','有一件工具吊在梁上。'),t('This mill filled exactly ten bowls per hour.','这家油坊每小时正好接满十碗油。'),t('A wedge can redirect a push.','楔子能改变推力的方向。')],answer:1,
      explain:t('The picture gives no measured time or volume. The animated drop illustrates a path only.','画面没有计时，也没有量出油量。动画中的油滴只表示流向。')}
  ];

  // Each language uses the same clips for the pool and for reading a live panel.
  const unit=t('Textbook unit · Chinese history, grade 7, volume 2 · Unit 3, lesson 21 · Ming and Qing science and culture','对应教材 · 统编中国历史七年级下册 · 第三单元第21课《明清时期的科技与文化》');
  const descriptions={
    left:t('The long press slopes down to the left. A bowl stands underneath.','木榨斜向左下方，下面放着一只碗。'),
    right:t('Three workers stand beside a log suspended from a beam.','三名工人站在横梁吊起的撞木旁。'),
    pounder:t('A raised wooden pounder hangs over a pile of seeds.','抬起的碓头下方有一堆籽粒。'),
    titlePage:t('Title page of the 1933 edition of Tiangong Kaiwu.','1933 年版《天工开物》书名页。')
  };
  // The shared runtime translates the page before deferred scripts execute.
  const staticText=Array.from(document.querySelectorAll('header.hero [data-zh], main [data-zh]'),
    el=>[el,t((el.dataset.en ?? el.textContent).trim(),el.dataset.zh)]);
  const pairs=items=>items.flatMap(item=>Object.values(item).filter(x=>x?.en && x.zh));
  const clips=value=>Lab.paragraphClips(L(value),Lab.lang);
  function mark(el,value){el.dataset.readPara=JSON.stringify(clips(value));}
  function put(id,value){
    const el=$(id);
    el.textContent=L(value);
    mark(el,value);
  }
  const all=[...staticText.map(([,value])=>value),...Object.values(words),...pairs(parts),...pairs(scenes),
    unit,...Object.values(descriptions),Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
  const rows=values=>values.flatMap(value=>clips(value).map(s=>[s,Lab.lang]));
  Lab.readAll(()=>rows(all));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>rows(quiz.flatMap(q=>[q.q,...q.options,q.explain,
      t(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh)])));
  }
  Lab.quiz($('quiz'),quiz,{count:quiz.length});
  const quizBox=$('quiz');
  quizBox.querySelector('.feedback').setAttribute('role','status');
  quizBox.querySelector('.explain').setAttribute('aria-live','polite');
  const question=quizBox.querySelector('.qtext');
  question.tabIndex=-1;
  quizBox.querySelector('.qnext').addEventListener('click',()=>question.focus());

  // A virtual lens over a local scan. Preserve its aspect ratio, even on small screens.
  function lens(id,focus,ratio,width=focus.w){
    const img=$(id), path=root+'p'+focus.page+'.png';
    const aspect={80:962/1585,81:1017/1593,84:907/997}[focus.page];
    const left=Math.min(1-width,Math.max(0,focus.x-width/2));
    const height=width*aspect/ratio;
    const top=Math.max(0,Math.min(1-height,focus.y-height/2));
    img.style.width=100/width+'%';
    img.style.left=-left*100/width+'%';
    img.style.top=-top*100/height+'%';
    if(img.getAttribute('src')!==path) img.src=path;
  }
  lens('evidencePrint',parts[3],16/9,.42);
  let chosen=0,detail=0,scene=0;
  function showPeek(){
    const part=parts[chosen];
    document.querySelectorAll('[data-focus]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.focus===chosen));
    lens('smallPrint',part,1,part.w*1.06);
    put('compare',part.peek);
  }
  function showPrint(){
    const part=parts[detail];
    document.querySelectorAll('[data-part]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.part===detail));
    const ring=$('ring').style;
    ring.left=((detail===4?1:0)+part.x)*50+'%';
    ring.top=part.y*100+'%';
    ring.width=part.w*50+'%';
    ring.height=part.h*100+'%';
    lens('largePrint',part,2.3,Math.max(part.w*1.4,part.h*4.1));
    put('seen',part.seen);
    put('infer',part.infer);
  }
  function showScene(){
    document.querySelectorAll('[data-scene]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.scene===scene));
    const s=scenes[scene];
    // Show the whole stove and both workers’ stances in these taller prints.
    const ratio=[907/997,1.42,1.02,1.42][scene];
    $('scene').parentElement.style.aspectRatio=ratio;
    lens('scene',s,ratio);
    for(const [id,key] of Object.entries({caption:'caption',sceneTitle:'title',process:'body',passage:'quote',reference:'ref',limit:'limit'})) put(id,s[key]);
  }
  document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>{
    chosen=detail=+b.dataset.focus; showPeek(); showPrint();
  });
  $('takeMe').onclick=()=>{detail=chosen;showPrint();};
  document.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>{
    detail=+b.dataset.part;
    if(detail<4){chosen=detail;showPeek();}
    showPrint();
  });
  document.querySelectorAll('[data-scene]').forEach(b=>b.onclick=()=>{scene=+b.dataset.scene;showScene();});

  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const depth=$('depth');
  let step=0, from=0, position=0, phase=0, frame=0, last=0, elapsed=0;
  let running=false, paused=false, auto=false, settled=false, drag=null;
  function renderControls(){
    $('back').disabled=step===0;
    $('advance').disabled=step===4;
    $('play').disabled=!running && !paused && step===4;
    put('play',running?words.pause:paused?words.resume:words.run);
    put('effect',position===0?words.start:position===4?words.end:step<from?words.back:words.pressed);
  }
  // All distances, the length bar and the two readings use the same position.
  // The block moves 10 drawing units per step. The row starts at 250 units.
  function draw(value,dropPhase){
    phase=dropPhase;
    position=value;
    const n=Number(value.toFixed(1))+' / 4';
    const increment=Number.isInteger(value)?'1':'any';
    if(depth.step!==increment) depth.step=increment;
    depth.value=value;
    depth.setAttribute('aria-valuetext',n);
    if($('position').textContent!==n) $('position').textContent=n;
    const ratio=1-value/25;
    $('stack').setAttribute('transform','scale('+ratio+' 1)');
    $('block').setAttribute('transform','translate('+(-10*value)+' 0)');
    $('key').setAttribute('transform','translate(0 '+(20*value)+')');
    $('bar').style.width=ratio*100+'%';
    const label=Number((ratio*100).toFixed(1))+'%';
    if($('length').textContent!==label) $('length').textContent=label;
    $('channel').style.opacity=Math.min(1,value*2);
    const forward=step>from;
    const p=Math.min(1,phase/.72);
    $('pool').style.opacity=value>0 && (!forward || from>0 || p===1 || reduced.matches)?1:0;
    $('drop').style.opacity=value>0 && p<1 && forward?1:0;
    $('drop').setAttribute('transform','translate(0 '+(45*p*p)+') scale('+Math.min(1,.3+p*2)+')');
    $('ripple').style.opacity=!forward || phase<.72?0:Math.max(0,1-(phase-.72)/.28);
    $('ripple').setAttribute('rx',Math.max(0,(phase-.72)*180));
  }
  function stop(){
    cancelAnimationFrame(frame);
    frame=0; last=0; running=false; paused=false;
  }
  function tick(now){
    elapsed+=last?Math.min(80,now-last):0;
    last=now;
    const u=settled?1:Math.min(1,elapsed/420);
    const progress=reduced.matches?1:u*u*(3-2*u);
    const previous=position;
    const next=progress===1?step:from+(step-from)*progress;
    const time=reduced.matches ? .4 : Math.min(1,elapsed/1350);
    if(position!==next || phase!==time) draw(next,time);
    if((previous===0 || previous===4 || next===step) && previous!==next) renderControls();
    if(elapsed>=(auto?1850:step<from?420:1350)){
      if(auto && step<4) move(step+1,true);
      else {stop();renderControls();}
      return;
    }
    frame=requestAnimationFrame(tick);
  }
  function move(to,playThrough=false){
    stop();
    from=position; step=to; elapsed=0; auto=playThrough; settled=false;
    running=auto || (!reduced.matches && from!==step);
    if(reduced.matches || !running) draw(step,.4);
    if(running) frame=requestAnimationFrame(tick);
    renderControls();
  }
  function reset(autoplay){
    stop();
    from=step=0; draw(0,0);
    chosen=detail=0; showPeek(); showPrint();
    $('voiceStatus').hidden=true;
    if(autoplay) move(1,true);
    else renderControls();
  }
  $('advance').onclick=()=>move(Math.min(4,step+1));
  $('back').onclick=()=>move(Math.max(0,step-1));
  $('again').onclick=()=>reset(true);
  $('reset').onclick=()=>reset(false);
  $('play').onclick=()=>{
    if(running){stop();paused=true;renderControls();}
    else if(paused){
      running=true;frame=requestAnimationFrame(tick);renderControls();
    }else if(step<4)move(step+1,true);
  };

  // During a scrub, preview whole steps. A cancelled gesture restores even a
  // half-finished drop, including whether the clock was running.
  function preview(e){
    const rect=depth.getBoundingClientRect();
    const x=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
    const next=Math.round(x*4);
    if(next===position) return;
    from=drag.position; step=next;
    draw(step,step>from ? .38 : 1); renderControls();
  }
  depth.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || drag) return;
    e.preventDefault();
    depth.focus({preventScroll:true});
    depth.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,position,step,phase,from,running,paused};
    stop(); preview(e);
  });
  depth.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)preview(e);});
  // Assistive technology can change a native range without pointer events.
  depth.addEventListener('input',()=>{
    if(!drag) move(Math.round(depth.valueAsNumber));
  });
  function finishDrag(cancel){
    if(!drag) return;
    if(cancel || position===drag.position){
      ({step,from,running,paused}=drag);
      draw(drag.position,drag.phase);
      if(running) frame=requestAnimationFrame(tick);
    }else if(step>drag.position){
      from=drag.position;
      auto=false; elapsed=0; settled=true;
      draw(step,reduced.matches ? .4 : 0);
      if(!reduced.matches){running=true;frame=requestAnimationFrame(tick);}
    }
    drag=null; renderControls();
  }
  depth.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId){preview(e);finishDrag(false);}
  });
  for(const type of ['pointercancel','lostpointercapture']){
    depth.addEventListener(type,e=>{if(drag?.id===e.pointerId)finishDrag(true);});
  }
  window.addEventListener('blur',()=>finishDrag(true));
  depth.addEventListener('keydown',e=>{
    const delta={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:1,PageDown:-1};
    if(e.key==='Escape' && drag){finishDrag(true);return;}
    if(!(e.key in delta) && e.key!=='Home' && e.key!=='End') return;
    e.preventDefault();
    if(!drag) move(e.key==='Home'?0:e.key==='End'?4:Math.min(4,Math.max(0,step+delta[e.key])));
  });
  $('hear').onclick=()=>{
    const warn=$('voiceStatus');
    warn.hidden=true;
    if(running) $('play').click();
    try{
      Lab.stopSpeech();
      const text=Lab.lang==='zh'
        ? '木楔位置，第'+Number(position.toFixed(1))+'格，共四格。油饼长度是原长的百分之'+parseFloat($('length').textContent)+'。'
        : 'Wedge position '+Number(position.toFixed(1))+' of four. Row length '+$('length').textContent+' of the starting length.';
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.lang=Lab.lang==='zh'?'zh-CN':'en-US';
      utterance.onerror=e=>{if(!['canceled','interrupted'].includes(e.error)) warn.hidden=false;};
      speechSynthesis.speak(utterance);
    }catch{warn.hidden=false;}
  };
  reduced.addEventListener('change',()=>{
    if(reduced.matches){finishDrag(true);stop();draw(step,.42);renderControls();}
  });
  Lab.onLang(()=>{
    staticText.forEach(([el,value])=>mark(el,value));
    $('steps').setAttribute('aria-label',L(t('Process','榨油工序')));
    document.querySelectorAll('.missing').forEach(el=>{el.textContent=L(words.missing);mark(el,words.missing);});
    const footer=document.querySelector('.lab-footer p');
    if(footer) footer.textContent=L(unit);
    if(!Lab.topic) document.title=L(t('Read a Ming Oil Press From Its Woodcut','从《天工开物·膏液》的木刻图读懂榨油'))+' · '+L(Lab.UI.home);
    for(const [id,alt] of Object.entries(descriptions)) $(id).alt=L(alt);
    showPeek();showPrint();showScene();renderControls();
  });
  $('preview').addEventListener('error',()=>{$('preview').parentElement.hidden=true;});
  if($('preview').complete && !$('preview').naturalWidth) $('preview').parentElement.hidden=true;
  document.querySelectorAll('main img:not(#preview)').forEach(img=>{
    function fallback(){
      img.alt=L(words.missing);
      img.hidden=true;
      if(!img.parentElement.querySelector('.missing')){
        const msg=document.createElement('span');
        msg.className='missing';msg.textContent=L(words.missing);mark(msg,words.missing);
        img.parentElement.append(msg);
      }
    }
    img.addEventListener('error',fallback);
    img.addEventListener('load',()=>{img.hidden=false;img.parentElement.querySelector('.missing')?.remove();});
    if(img.complete && !img.naturalWidth)fallback();
  });
  draw(0,0);
  if(reduced.matches)move(2);
  else move(1,true);
})();
