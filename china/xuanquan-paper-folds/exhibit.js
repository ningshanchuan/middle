(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pair = (en, zh) => ({en, zh});
  const words = {
    reverse: pair('Switch sides','换一侧照亮'),
    sweep: pair('Sweep light','让光扫过纸面'),
    pause: pair('Pause', '暂停'),
    next: pair('Next view','下一幅'),
    resume: pair('Resume','继续'),
    replay: pair('Replay', '重播'),
    open: pair('Unfold', '展开'),
    close: pair('Fold up', '折起来'),
    across: pair('Turn label', '改为横排'),
    down: pair('Turn label', '改为竖排'),
    both: pair('Both boxes fit. Fold the sides back and the whole name stays on the front.', '两个字格都在折线之间。把两侧向后折，正面还能看见完整的药名。'),
    one: pair('One box fits. Part or all of the other box will fold behind the front.', '只有一个字格完整地留在中间。另一个字格会有一部分或全部折到背后。'),
    apart: pair('Neither box fits. Try sliding the name until one box is in the middle.', '两个字格都没能完整地留在中间。左右移一移，让一个字格落在中间。'),
    side: pair('Both boxes cross the same crease. Move the name toward the center.', '两个字格都跨过了同一条折线。试着把药名往中间移。'),
    ink: pair('Ink strokes only', '只看墨迹'),
    shape: pair('The museum says the shape and creases suit a wrapper.', '据博物馆介绍，纸的形状和折痕符合包裹物品的特点。'),
    noShape: pair('We have set aside the shape and creases for this comparison.', '暂且不看纸的形状和折痕，只考虑纸上的字迹。'),
    dated: pair('Western Han · Museum dating', '西汉 · 据博物馆断代'),
    undated: pair('Date set aside', '暂不看年代'),
    comparison: pair('The date places the ink before Cai Lun’s report. It cannot tell us how people used the paper.', '年代说明这些墨字早于蔡伦奏报。只看年代，还无法判断纸的用途。'),
    pin: pair('Pin comparison','钉住比较卡'),
    replace: pair('Update pinned card','更新比较卡'),
    noDate: pair('We can still compare uses. Without dates, we cannot place these pieces before Cai Lun.', '不看年代，仍能比较用途，却无法判断这些残纸是否早于蔡伦。'),
    initial: pair('The seven Western Han pieces carry ink. Add Cai Lun’s report to compare the dates.', '西汉的七片残纸上已经有了墨字。加上蔡伦奏报的年份，比较两者的先后。'),
    later: pair('The seven scraps stay in the Western Han. The marker shows when Cai Lun reported his work. Fan Ye described that event later.', '七片残纸仍在西汉这一栏。标记指向蔡伦奏报的年份。范晔写下这段记载的时间还要晚。'),
    place: pair('Add Cai Lun’s report', '标出蔡伦奏报的年份'),
    remove: pair('Remove the 105 CE marker', '取下公元 105 年的标记'),
    sample: pair('Compare with a sample', '对照展签示例'),
    hide: pair('Hide sample', '收起示例'),
    gaps: pair('Diagram · Compare the straight crease with the dark ink strokes. The dashed frame highlights gaps. The original outline is unknown.', '示意图 · 对照笔直的折痕和深色的墨迹。虚线框衬出缺口。原来的纸边在哪里还不确定。'),
    plain: pair('Diagram · Try moving the light from left to right. Watch the shadow beside each crease. The ink strokes are invented.', '残纸示意图 · 把光从左移到右，留意折痕旁的阴影。图中墨迹只作示意。'),
    overhead: pair('Light from above. The creases almost disappear, but the ink stays dark.', '光从正上方照下来。折痕几乎看不见了，墨迹依然清晰。'),
    full: pair('Columns of dark writing on round paper from Lanzhou', '兰州出土的圆形纸上有一列列深色字迹'),
    zoom: pair('Detail of the dark ink strokes on the right side of the round paper', '圆纸右侧放大的深色笔画'),
    edge: pair('Detail of the curved upper left edge and dark patches on the paper', '圆纸左上方弯曲的边缘和深色斑痕')
  };
  const readings = [
    pair('细辛 · Xixin', '细辛'),
    pair('远志 · Yuanzhi', '远志'),
    pair('付子 · Fuzi', '付子')
  ];
  const labels = [pair('Xixin','残纸一'),pair('Yuanzhi','残纸二'),pair('Fuzi','残纸三')];
  const pieces = [pair('Scrap 1','残纸一'),pair('Scrap 2','残纸二'),pair('Scrap 3','残纸三')];
  // Index bits: 1 = use the transcription, 2 = use the physical features.
  const inferences = [
    [
      pair('Can we tell what the paper was used for from the ink alone?', '只看墨迹能判断用途吗？'),
      pair('Ink strokes show that someone wrote on the paper. They cannot establish a use by themselves.', '墨迹说明有人在纸上写过字。只凭这一点，还没有理由认定它是包装纸。'),
      pair('A note and a labeled wrapper could both carry ink.', '便条上可以写字，包装纸上也可以写字。')
    ],[
      pair('An herb name, but no clear evidence of a packet', '读出了药名，包没包过还难说'),
      pair('The name could label a packet. Without the folds, we lose the physical clue to wrapping.', '这个药名可以用来标明包里的东西。去掉折痕，就少了支持包裹说法的实物线索。'),
      pair('Someone might have written the herb name on a note. The museum’s reading still applies.', '也可能有人只是在便条上记下药名。博物馆的释文仍然适用。')
    ],[
      pair('Possible wrapping, unknown contents', '可能包过东西，内容不明'),
      pair('The shape and creases fit a wrapper. They cannot tell us what was inside.', '纸的形状和折痕像是包过东西。没有释文，就很难推测包了什么。'),
      pair('A note folded for storage could also have creases.', '为了收好一张便条，人们也会把它折起来。')
    ],[
      pair('A wrapper for herbs is likely', '很可能是写着药名的包药纸'),
      pair('The name could identify the contents. Shape and folds also suggest someone wrapped an object.', '药名可以标明包里的东西。纸的形状和折痕也支持包裹的说法。'),
      pair('A folded note could also carry a name. A packet explains both clues, though its contents remain uncertain.', '便条也能记下药名。包药纸能同时解释两类线索，但包过什么仍未得到证实。')
    ]
  ];
  const put = (id,entry) => {
    const el=$(id), text=Lab.L(entry);
    if(el.dataset.copy!==text){el.textContent=text; el.dataset.copy=text;}
  };
  const pressed = (el,value) => el.setAttribute('aria-pressed',String(value));

  // A small repeating stock tile. All fibres of each colour share one stroke.
  function makePaper(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=144;
    const ctx=tile.getContext('2d');
    if(!ctx) return;
    let seed=782;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    for(const color of ['#85451619','#fffef750']){
      ctx.beginPath();
      for(let i=0;i<98;i++){
        const x=rand()*144,y=rand()*144;
        ctx.moveTo(x,y);
        ctx.quadraticCurveTo(x+rand()*12-6,y+rand()*12-6,x+rand()*20-10,y+rand()*20-10);
      }
      ctx.strokeStyle=color;ctx.stroke();
    }
    document.body.style.setProperty('--fibres','url('+tile.toDataURL()+')');
  }

  const fold=$('fold'), shift=$('shift'), sheet=$('sheet'), lamp=$('lamp');
  const prints=all('.print');
  for(const layer of prints){
    for(const char of '细辛'){
      const glyph=document.createElement('span');
      glyph.className='glyph'; glyph.textContent=char;
      layer.append(glyph);
    }
  }
  const restingAngle=60;
  let turn=0, animation=0, paused=null, step=0;
  const ease=t=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,t)));
  const direction=(n,unit)=>n===0?'0'+unit:Lab.lang==='zh'
    ?(n<0?'左 ':'右 ')+Math.abs(n)+unit
    :Math.abs(n)+unit+(n<0?' left':' right');
  function bend(){
    const degrees=+fold.value;
    sheet.style.setProperty('--bend',degrees+'deg');
    sheet.style.setProperty('--shade',.45*Math.sin(degrees*Math.PI/180));
    $('angle').value=degrees+'°';
    fold.setAttribute('aria-valuetext',degrees+(Lab.lang==='zh'?' 度':' degrees'));
    put('foldBtn',degrees>=90?words.open:words.close);
  }
  function position(progress=turn){
    // Center panel spans [-80,80]. A 72-unit box fits when its center is within ±44.
    turn=progress;
    const x=+shift.value*.8;
    const reach=68*Math.sin(turn*Math.PI/2);
    const centers=[x-reach,x+reach];
    const inside=centers.map(cx=>Math.abs(cx)<=44);
    const fit=inside.filter(Boolean).length;
    for(const layer of prints){
      centers.forEach((cx,i)=>{
        const glyph=layer.children[i];
        glyph.style.setProperty('--x',(50+cx/4.8)+'%');
        glyph.style.setProperty('--y',(50+(i?68:-68)*Math.cos(turn*Math.PI/2)/3.12)+'%');
        glyph.classList.toggle('crossing',!inside[i]);
      });
    }
    const label=direction(+shift.value,'%');
    $('offset').value=label;
    shift.setAttribute('aria-valuetext',label);
    const total=fit+' / 2';
    if($('count').textContent!==total)$('count').textContent=$('frontCount').textContent=total;
    put('fit',fit===2?words.both:fit===1?words.one:turn>0?words.apart:words.side);
    put('turn',turn>=.5?words.down:words.across);
    $('turn').classList.toggle('vertical',turn>=.5);
  }
  function playLabel(){
    put('play',reduced.matches?words.next:animation?words.pause:paused?words.resume:words.replay);
  }
  function stop(){
    cancelAnimationFrame(animation);
    animation=0;paused=null;step=0;playLabel();
  }
  function reset(){
    stop();shift.value=0;fold.value=restingAngle;position(0);bend();
  }
  function animate(duration,paint,elapsed=0){
    stop();
    let start;
    const tick=now=>{
      if(start===undefined)start=now-elapsed;
      const ms=now-start;
      paint(Math.min(1,ms/duration));
      if(ms>=duration){stop();return;}
      paused=()=>animate(duration,paint,ms);
      animation=requestAnimationFrame(tick);
    };
    paused=()=>animate(duration,paint,elapsed);
    animation=requestAnimationFrame(tick);playLabel();
  }
  // The same six views are available as stills under reduced motion.
  const views=[[0,180],[0,0],[1,0],[1,180],[1,0],[0,restingAngle]];
  function frame(a,p=1,b=a){
    fold.value=Math.round(a[1]+(b[1]-a[1])*p);
    position(a[0]+(b[0]-a[0])*p);
    bend();
  }
  function replay(){
    reset();
    frame(views[0]);
    animate(4900,t=>{
      const at=t*(views.length-1);
      const i=Math.min(Math.floor(at),views.length-2);
      frame(views[i],ease((at-i)/.81),views[i+1]);
    });
  }
  $('reset').onclick=reset;
  $('play').onclick=()=>{
    if(reduced.matches){
      shift.value=0;
      frame(views[step]);step=(step+1)%views.length;
    }else if(animation){
      cancelAnimationFrame(animation);animation=0;playLabel();
    }else if(paused)paused();
    else replay();
  };
  $('foldBtn').onclick=()=>{
    stop();
    const start=+fold.value,target=start>=90?0:180;
    const move=p=>{fold.value=Math.round(start+(target-start)*ease(p));bend();};
    if(reduced.matches)move(1);else animate(780,move);
  };
  $('turn').onclick=()=>{
    stop();
    const start=turn;
    const end=start>=.5?0:1;
    if(reduced.matches)position(end);
    else animate(380,p=>position(start+(end-start)*ease(p)));
  };
  $('center').onclick=()=>{stop();shift.value=0;position();};

  const scrap=$('scrap');
  let sweepId=0;
  function illuminate(){
    const angle=+lamp.value;
    scrap.style.setProperty('--light',50-angle*.5+'%');
    scrap.style.setProperty('--relief',Math.abs(Math.sin(angle*Math.PI/180)));
    scrap.style.setProperty('--shadow',(-angle/30)+'px');
    const label=direction(angle,'°');
    $('lampValue').value=label;
    lamp.setAttribute('aria-valuetext',label);
    const on=scrap.classList.contains('outlined');
    pressed($('outline'),on);
    scrap.querySelector('.callouts').hidden=!on;
    put('traceNote',on?words.gaps:Math.abs(angle)<10?words.overhead:words.plain);
  }
  function stopLight(){cancelAnimationFrame(sweepId);sweepId=0;}
  function sweep(){
    stopLight();
    const target=+lamp.value>0?-70:70;
    if(reduced.matches){lamp.value=target;illuminate();return;}
    const start=performance.now();
    const pass=now=>{
      const t=(now-start)/2200;
      lamp.value=Math.round(target*(2*ease(t)-1));
      illuminate();
      sweepId=t<1?requestAnimationFrame(pass):0;
    };
    sweepId=requestAnimationFrame(pass);
  }
  $('light').onclick=()=>{scrap.dataset.touched='1';sweep();};
  $('outline').onclick=()=>{scrap.classList.toggle('outlined');illuminate();};
  if(window.IntersectionObserver){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){
        observer.disconnect();
        if(!reduced.matches&&!scrap.dataset.touched)sweep();
      }
    },{threshold:.45});
    observer.observe(scrap);
  }
  reduced.addEventListener('change',()=>{stop();stopLight();put('light',reduced.matches?words.reverse:words.sweep);});

  // Native ranges and the paper drag share the same values and rollback path.
  let drag=null, cancelledRange=null;
  function finish(cancel){
    if(!drag)return;
    const {el,input,id,original,draw}=drag;
    drag=null;
    if(el.hasPointerCapture(id))el.releasePointerCapture(id);
    if(cancel){
      // Chrome can keep sending native range input after Escape until mouseup.
      if(el===input)cancelledRange={input,original};
      input.value=original;
      draw();
    }
  }
  function bindDrag(el,input,draw,halt){
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag){e.preventDefault();return;}
      halt();
      drag={el,input,id:e.pointerId,original:input.value,draw,x:e.clientX};
      if(el===sheet){e.preventDefault();shift.focus({preventScroll:true});}
      el.setPointerCapture(e.pointerId);
    });
    if(el===sheet)el.addEventListener('pointermove',e=>{
      if(drag?.el!==el||e.pointerId!==drag.id)return;
      input.value=+drag.original+(e.clientX-drag.x)*600/sheet.offsetWidth;
      draw();
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture']){
      el.addEventListener(name,e=>{
        if(drag?.el===el&&e.pointerId===drag.id)finish(name!=='pointerup');
      });
    }
    if(el===input)input.oninput=()=>{
      if(cancelledRange?.input===input){
        input.value=cancelledRange.original;
        return;
      }
      halt();draw();
    };
  }
  bindDrag(sheet,shift,position,stop);
  bindDrag(fold,fold,bend,stop);
  bindDrag(shift,shift,position,stop);
  bindDrag(lamp,lamp,illuminate,()=>{scrap.dataset.touched='1';stopLight();});
  for(const type of ['pointerdown','pointerup','pointercancel']){
    window.addEventListener(type,()=>{cancelledRange=null;},true);
  }
  window.addEventListener('blur',()=>finish(true));
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')finish(true);
    else if(!drag&&e.target===cancelledRange?.input)cancelledRange=null;
  });

  const state={name:0,reading:true,creases:true,dates:true};
  let pinned=null;
  const claimFor = s=>inferences[Number(s.reading)+2*Number(s.creases)];
  const nameFor = s=>s.reading?readings[s.name]:pieces[s.name];
  const dateFor = s=>s.dates?words.dated:words.undated;
  function evidence(){
    for(const key of ['reading','creases','dates'])pressed($(key),state[key]);
    all('.slips [data-name]').forEach((b,i)=>{
      pressed(b,i===state.name);
      b.querySelector('b').hidden=!state.reading;
      const label=b.querySelector('span');
      label.textContent=Lab.L(state.reading?labels[i]:pieces[i]);
    });
    put('current',nameFor(state));
    put('pin',pinned?words.replace:words.pin);
    put('selected',state.reading?nameFor(state):words.ink);
    all('.dateLine').forEach(el=>el.textContent=Lab.L(dateFor(state)));
    put('shape',state.creases?words.shape:words.noShape);
    const [title,pack,note]=claimFor(state);
    put('verdict',title);put('wrapper',pack);put('writing',note);
    put('when',state.dates?words.comparison:words.noDate);
    $('pinned').hidden=!pinned;
    $('liveCase').hidden=!!pinned;
    if(pinned){
      put('savedName',nameFor(pinned));put('savedDate',dateFor(pinned));
      put('savedClaim',claimFor(pinned)[0]);put('savedWhy',claimFor(pinned)[1]);
    }
  }
  for(const key of ['reading','creases','dates'])$(key).onclick=()=>{state[key]=!state[key];evidence();};
  all('.slips [data-name]').forEach(b=>b.onclick=()=>{state.name=+b.dataset.name;evidence();});
  $('restore').onclick=()=>{Object.assign(state,{reading:true,creases:true,dates:true});evidence();};
  $('pin').onclick=()=>{pinned={...state};evidence();};
  $('unpin').onclick=()=>{pinned=null;evidence();$('pin').focus();};
  for(let i=0;i<7;i++)$('tally').append(document.createElement('i'));
  function timeline(){
    const placed=!$('marker').hidden;
    put('place',placed?words.remove:words.place);
    $('place').setAttribute('aria-expanded',String(placed));
    put('timeNote',placed?words.later:words.initial);
  }
  $('place').onclick=()=>{$('marker').hidden=!$('marker').hidden;timeline();};
  $('herbs').onclick=()=>{
    const showing=$('tally').classList.toggle('marked');
    pressed($('herbs'),showing);
    $('subset').hidden=!showing;
  };
  const photo=$('real');
  function describePhoto(){photo.alt=Lab.L(words[$('frame').dataset.view||'full']);}
  function missing(){
    $('frame').hidden=true;$('lost').hidden=false;$('zoom').parentElement.hidden=true;
  }
  photo.onerror=missing;
  if(photo.complete&&!photo.naturalWidth)missing();
  for(const key of ['zoom','edge'])$(key).onclick=()=>{
    const frame=$('frame');
    frame.dataset.view=frame.dataset.view===key?'':key;
    describePhoto();
    ['zoom','edge'].forEach(k=>pressed($(k),frame.dataset.view===k));
  };
  function sample(){
    $('sample').setAttribute('aria-expanded',String(!$('example').hidden));
    put('sample',$('example').hidden?words.sample:words.hide);
  }
  $('sample').onclick=()=>{$('example').hidden=!$('example').hidden;sample();};
  const title=pair(document.querySelector('h1').textContent,document.querySelector('h1').dataset.zh);
  makePaper();
  Lab.onLang(()=>{
    position();bend();playLabel();
    put('light',reduced.matches?words.reverse:words.sweep);
    illuminate();evidence();timeline();sample();describePhoto();
    document.title=Lab.L(title)+' · '+Lab.L(pair('Genius Classroom','天才课堂'));
    const crumb=document.querySelector('.crumb .t span');
    if(crumb)crumb.textContent=Lab.L(title);
  });

  // Shared block reader covers the page. Also enumerate hidden states and controls.
  const staticCopy=all('header [data-zh], main [data-zh]').map(el=>pair(el.textContent,el.dataset.zh));
  for(const el of all('main [data-nav]'))staticCopy.push(pair(el.dataset.nav,el.dataset.navZh));
  const rows=entries=>entries.flatMap(e=>[[e.en,'en'],[e.zh,'zh']]);
  Lab.readAll(()=>[
    ...rows([...staticCopy,...Object.values(words),...readings,...labels,...pieces,...inferences.flat()]),
    // The shared reader strips the missing-character squares and speaks short mixed labels in Chinese.
    ['持书来 致啬','zh'],['CC BY-SA 4.0','en'],...readings.map(r=>[r.en,'zh'])
  ]);
  const question=(q,options,explain)=>({q,options,answer:0,explain});
  const questions=[
    question(pair('What does a torn edge tell us?', '看到残缺的纸边，能说什么？'),[
      pair('Only part of the sheet survives.', '只留存了原纸的一部分。'),
      pair('The original sheet was this size.', '原纸就是这么大。'),
      pair('The paper wrapped a letter.', '这张纸包过信。')
    ],pair('Missing pieces leave the original outline uncertain.', '有些部分已经缺失，原来的轮廓难以确定。')),
    question(pair('Which statement is a direct observation of the ink photograph?', '哪一句是对墨迹照片的直接观察？'),[
      pair('Dark strokes run beside a gap.', '缺口旁有深色笔画。'),
      pair('The text names an herb.', '写的是一个药名。'),
      pair('A courier folded the paper.', '传信人折过这张纸。')
    ],pair('You can point to the strokes. Reading words or identifying a person takes more evidence.', '可以在图上指出笔画。认出文字或判断是谁折的，还需要别的依据。')),
    question(pair('Where does the reading “xixin” come from in this exhibit?', '本展览里“细辛”这一释读来自哪里？'),[
      pair('The Gansu Jiandu Museum article', '甘肃简牍博物馆供稿的文章'),
      pair('The angle of the model’s folds', '模型里折纸的角度'),
      pair('The round paper from Lanzhou', '兰州出土的圆纸')
    ],pair('Researchers supplied the transcription. The model uses that reading in modern type.', '研究者提供了释文。模型用今天的字体排出这两个字。')),
    question(pair('Why suggest that some Xuanquan paper wrapped herbs?', '为什么推测有些悬泉置残纸包过药材？'),[
      pair('Herb names occur with shapes and folds suited to wrapping.', '既有药名，形状和折痕又适合包裹。'),
      pair('Every folded sheet is a packet.', '凡是折过的纸都是包装纸。'),
      pair('Dark ink identifies the contents by itself.', '凭墨色就能确定包了什么。')
    ],pair('A note can also be folded. Several clues together make wrapping more likely.', '便条也能折起来。多条线索合在一起，包裹的解释才更有说服力。')),
    question(pair('A fragment mentions bringing a letter. What can we conclude?', '一片残纸上提到带信来。能由此得出什么结论？'),[
      pair('The text refers to a letter. Its own use remains unclear.', '文字提到了信，这片纸的用途还不清楚。'),
      pair('It must be the original letter.', '这一定就是那封信。'),
      pair('It must have wrapped that letter.', '这一定包过那封信。')
    ],pair('The words refer to a letter. They leave open whether the fragment was part of the letter or its wrapper.', '这几个字提到了信，不能确定残纸是信的一部分，还是包信的纸。')),
    question(pair('Which came earlier?', '哪一项发生得更早？'),[
      pair('Writing on the Western Han paper', '人们在西汉纸上写字'),
      pair('Cai Lun’s report in 105 CE', '蔡伦在公元 105 年奏报'),
      pair('Fan Ye’s account of Cai Lun', '范晔撰写蔡伦的传记')
    ],pair('The Western Han came before the Eastern Han. Fan Ye wrote later about the Eastern Han event.', '西汉在东汉之前。范晔后来记下了这件东汉的事。')),
    question(pair('How do the paper finds and the biography fit together?', '怎样把出土残纸和蔡伦传记联系起来？'),[
      pair('Paper existed before Cai Lun improved its production.', '在蔡伦改进造纸术之前，纸已经出现。'),
      pair('Nobody wrote on paper before 105 CE.', '公元 105 年以前没人用纸写字。'),
      pair('The biography dates all the fragments to 105 CE.', '传记把所有残纸都定在公元 105 年。')
    ],pair('The finds show early use. The biography describes a later improvement and report to the court.', '残纸说明早期已有纸上书写。传记记下了后来改进造纸术和奏报的事。')),
    question(pair('Both boxes fit between the model’s creases. What does this show?', '两个字格都落在模型的折线之间。这能说明什么？'),[
      pair('The whole label can stay on the front.', '这样排字可以让题字保持完整。'),
      pair('The ancient writer used these exact folds.', '古人一定就是这样折的。'),
      pair('The original sheet had three equal panels.', '原纸一定分成三等份。')
    ],pair('The model tests one possible arrangement. The ancient sheet’s dimensions remain unknown.', '模型检验的是一种可能的排法。原纸的尺寸仍不确定。'))
  ];
  // Lab.quiz registers prompts, choices and explanations. Include feedback and replay controls too.
  Lab.readAll(()=>rows([
    pair('Correct!','答对了！'),pair('Next question','下一题'),pair('Play again ↺','再来一轮 ↺'),
    ...questions.map(q=>pair('Not quite. Answer: '+q.options[q.answer].en,'不对，正确答案：'+q.options[q.answer].zh))
  ]));
  if(window.Lab && Lab.collectAll && Lab.registerPool)
    Lab.registerPool(rows(questions.flatMap(q=>[q.q,...q.options,q.explain])));
  Lab.ready(()=>{
    // The last line of the exhibit already gives both standards in both languages.
    const duplicate=document.querySelector('.lab-footer > p');
    if(duplicate)duplicate.hidden=true;
    if(!reduced.matches)replay();else reset();
    const quiz=$('quiz');
    Lab.quiz(quiz,questions,{count:questions.length});
    const next=quiz.querySelector('.qnext');
    const questionText=quiz.querySelector('.qtext');
    questionText.tabIndex=-1;
    quiz.querySelector('.feedback').setAttribute('role','status');
    quiz.querySelector('.explain').setAttribute('aria-live','polite');
    quiz.addEventListener('click',e=>{
      if(e.target.closest('.opt'))next.focus();
      if(e.target===next)questionText.focus();
    });
  });
})();
