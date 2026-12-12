(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const texts=[];
  const bi=(en,zh)=>{const row={en,zh};texts.push(row);return row;};
  const symbol=s=>bi(s,s);
  const L=Lab.L;
  const put=(element,entry)=>{ element.textContent=L(entry); };
  const press=(button,active)=>button.setAttribute('aria-pressed',String(active));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const salts=[
    {name:bi('Copper(II) nitrate','硝酸铜'),ion:'Cu²⁺',kind:'copper',n:2,formula:'Cu(NO₃)₂',solid:'Cu(OH)₂'},
    {name:bi('Iron(III) nitrate','硝酸铁'),ion:'Fe³⁺',kind:'iron',n:3,formula:'Fe(NO₃)₃',solid:'Fe(OH)₃'},
    {name:bi('Sodium nitrate','硝酸钠'),ion:'Na⁺',kind:'sodium',n:1,formula:'NaNO₃'}
  ];
  const T={
    play:bi('Play','播放'),pause:bi('Pause','暂停'),again:bi('Replay','重播'),
    stages:[bi('Before mixing','混合前'),bi('Mixing','混合中'),bi('Settling','沉降中'),bi('After resting','静置后'),bi('Diluted','稀释后')],
    original:[bi('Clear blue','蓝色澄清'),bi('Clear yellow','黄色澄清'),bi('Colorless','无色澄清')],
    diluted:[bi('Pale blue','浅蓝色澄清'),bi('Pale yellow','浅黄色澄清'),bi('Still clear','仍然澄清')],
    pairKey:bi('Water · Base','水 · 碱'),
    cloud:[bi('Blue cloud','蓝色浑浊'),bi('Orange-brown cloud','红褐色浑浊'),bi('Still clear','仍然澄清')],
    bed:[bi('Blue solid','蓝色固体'),bi('Red-brown solid','红褐色固体'),bi('No solid','无固体')],
    pair:[bi('Clear / blue cloud','澄清 / 蓝色浑浊'),bi('Clear / brown cloud','澄清 / 红褐色浑浊'),bi('Both clear','都澄清')],
    pairBed:[bi('Clear / blue solid','澄清 / 蓝色固体'),bi('Clear / brown solid','澄清 / 红褐色固体'),bi('Both clear','都澄清')],
    cues:{
      base:bi('Sodium hydroxide (NaOH) · Watch the lines behind each tube.','加入氢氧化钠溶液 · 留意试管背后的横线。'),
      water:bi('Water only · Follow the liquid level and the lines behind it.','只加水 · 留意液面高度和试管背后的横线。'),
      both:bi('Each pair has water on the left and NaOH on the right.','每对试管中，左边加水，右边加氢氧化钠溶液。')
    },
    zero:bi('0 of 3 tubes contain solids','三管中都没有固体'),
    two:bi('2 of 3 tubes contain solids','三管中有两管出现固体'),
    paired:bi('Solids · Water 0/3 · Base 2/3','有固体的试管 · 加水 0/3 · 加碱 2/3'),
    none:bi('No solids in either set','两组都没有固体'),
    before:bi('All the salts are dissolved. Two liquids already have color, yet the lines show through.','三种盐都已溶解。两管溶液本来就有颜色，透过它们仍能看见横线。'),
    dilution:bi('Water spreads the dissolved salts through a larger volume. The colors fade and the lines stay visible.','加水后，同样多的盐分散在更多的水里。颜色变浅，横线依然可见。'),
    forming:bi('Tiny solids form in the copper and iron samples. They scatter light and hide the lines. The sodium tube stays clear.','铜盐和铁盐溶液中出现细小的固体。它们散射光，遮住横线。钠盐管仍然澄清。'),
    falling:bi('The solid particles sink. Watch the lines reappear above them as the liquid clears.','固体颗粒正在下沉。上层液体渐渐变清，横线又露出来了。'),
    after:bi('Copper(II) hydroxide and iron(III) hydroxide have settled. The sodium ions stayed dissolved.','氢氧化铜和氢氧化铁已沉到管底。钠离子仍留在溶液中。'),
    matched:bi('Only the copper and iron samples with base form solids. Water alone cannot explain those solids.','只有铜盐和铁盐加碱后出现了固体。单靠加水稀释，无法解释固体的出现。'),
    startTitle:bi('Salt + base ions','盐和碱中的离子'),
    endTitle:bi('With base','加碱后'),
    startCap:bi('Four OH⁻ from NaOH','碱提供四个 OH⁻'),
    inventory:bi('Count the ions in the two solutions separately. Each of the four OH⁻ carries one negative charge. Select Show result to follow them.','先把两种溶液中的离子分开数。四个 OH⁻ 各带一个单位的负电荷。点“查看反应结果”，追踪它们的去向。'),
    reagent:bi('From NaOH','来自碱'),
    sample:bi('From salt','来自盐'),
    waterCap:[bi('Cu²⁺ and two NO₃⁻ stay dissolved.','一个铜离子和两个硝酸根离子留在水中。'),bi('Fe³⁺ and three NO₃⁻ stay dissolved.','一个铁离子和三个硝酸根离子留在水中。'),bi('Na⁺ and NO₃⁻ stay dissolved.','钠离子和硝酸根离子留在水中。')],
    baseCap:[bi('Blue solid · Two OH⁻ left','蓝色固体 · 剩两个 OH⁻'),bi('Rust-colored solid · One OH⁻ left','红褐色固体 · 剩一个 OH⁻'),bi('No solid · Four OH⁻ left','无固体 · 剩四个 OH⁻')],
    notes:[
      bi('One Cu²⁺ joins two OH⁻ in the solid. Two OH⁻ remain dissolved, along with four Na⁺ and two NO₃⁻.','一个铜离子与两个氢氧根离子结合成固体。水中还剩两个氢氧根离子。四个钠离子和两个硝酸根离子也留在水中。'),
      bi('One Fe³⁺ joins three OH⁻ in the solid. One OH⁻ remains dissolved, along with four Na⁺ and three NO₃⁻.','一个铁离子与三个氢氧根离子结合成固体。水中还剩一个氢氧根离子。四个钠离子和三个硝酸根离子也留在水中。'),
      bi('One Na⁺ came from the salt and four came from the base. All five stay dissolved alongside one NO₃⁻ and four OH⁻.','盐带来一个钠离子，碱带来四个。五个钠离子全都留在水中。一个硝酸根离子和四个氢氧根离子也都在。')
    ],
    add:bi('Add OH⁻','加一个 OH⁻'),undo:bi('Undo','撤销'),charge:bi('Net charge','总电荷'),
    progress:bi('OH⁻ collected','已配对的 OH⁻'),
    waiting:[bi('Complete the copper model to reveal this equation.','拼完铜离子模型，就能看到对应的方程式。'),bi('Complete the iron model to reveal this equation.','拼完铁离子模型，就能看到对应的方程式。')],
    addNames:[bi('Add OH⁻ to copper','加一个 OH⁻ 到铜离子模型'),bi('Add OH⁻ to iron','加一个 OH⁻ 到铁离子模型')],
    undoNames:[bi('Undo one addition to copper','撤销给铜离子添加的一个氢氧根离子'),bi('Undo one addition to iron','撤销给铁离子添加的一个氢氧根离子')],
    tips:[bi('★ Balanced! The equation counts only the base that reacts. The arrow ↓ marks the solid.','★ 电荷平衡了！方程式只写出参与反应的碱。向下的箭头表示沉淀。'),
      bi('One more OH⁻ balances this charge.','再加一个氢氧根离子，电荷就平衡了。'),
      bi('Two more negative charges will balance this group.','再加两个单位的负电荷就平衡了。'),
      bi('Three negative charges will balance this group.','加三个单位的负电荷就平衡了。')],
    zoom:bi('Zoom in 2×','局部放大 2 倍'),full:bi('Full photo','查看全图'),
    cancelled:bi('Move canceled. Tap Add OH⁻ or drop it on the model.','已取消移动。点“加一个 OH⁻”或拖到模型上。'),
    unit:bi('PEP Chemistry · Grade 9, second volume · Common acids and bases · Reactions of bases with salts','人教版化学九年级下册 · 常见的酸和碱 · 碱与盐的反应')
  };
  const photos=[
    {file:'precipitado.jpg',source:'Precipitado.jpg',author:'José Furtado',license:'4.0',
      alt:bi('Blue clumps suspended just below the liquid surface.','蓝色絮状物悬浮在液面下方。'),
      title:bi('A folded edge under the surface','液面下，云团的边缘卷了起来'),
      text:bi('Look for the curled blue edge above the clearer liquid. This is copper(II) hydroxide from copper sulfate and sodium hydroxide.','看看较清的液体上方，蓝色边缘卷成了弧形。硫酸铜和氢氧化钠反应，生成了这些氢氧化铜沉淀。'),
      limit:bi('This frame catches the solid in suspension. A single photo cannot tell us how fast it settles.','照片拍下了固体悬浮的一瞬间。仅凭这一帧，无法知道它沉得多快。')},
    {file:'iron.jpg',source:'DSC01969_-_Fe(III)_Reactions.JPG',author:'Tubifex',license:'3.0',
      alt:bi('Six tubes. The first holds orange iron(III) nitrate solution. The fifth contains a dark rust-colored precipitate.','六支试管中，第一支是橙色硝酸铁溶液。第五支有深红褐色沉淀。'),
      title:bi('Two tubes, one iron salt','同一种铁盐，留意两支试管'),
      text:bi('Count from the left. Tube one holds iron(III) nitrate. Tube five shows the solid formed with sodium hydroxide. Zoom in on the fifth tube.','从左往右数。第一管装着硝酸铁溶液。第五管中有加氢氧化钠后生成的沉淀。放大看看第五管的底部。'),
      limit:bi('The starting liquid looks orange here. Its shade can vary with concentration and lighting. Color alone cannot identify an unknown salt.','原液在这里呈橙色。浓度和光线都会影响看到的颜色。只凭颜色不能确定未知盐的种类。')}
  ];
  for(const photo of photos){
    photo.credit=bi('Photo by '+photo.author+' · Wikimedia Commons','摄影：'+photo.author+' · 维基共享资源');
    photo.terms=symbol('CC BY-SA '+photo.license);
    bi(photo.credit.en+' · '+photo.terms.en,photo.credit.zh+' · '+photo.terms.zh);
  }

  // The slider is an animation position, never a measured reaction time.
  const canvas=$('#glass'), draw=makeGlass(canvas);
  let progress=motion.matches?42:0, mode='base', playing=!motion.matches, visible=false;
  let frame=0,previous=0,lastKey='',lastNumber=-1;
  function render(){
    const p=progress;
    const state=glassState(p,mode);
    draw(state);
    if(lastNumber!==Math.floor(p)){
      lastNumber=Math.floor(p);
      $('#time').value=lastNumber;
      $('#percent').textContent=lastNumber+'%';
      $('#time').setAttribute('aria-valuetext',lastNumber+'%');
      $$('[data-time]').forEach(b=>press(b,lastNumber===+b.dataset.time));
    }
    const {stage}=state;
    const action=playing?T.pause:p===100?T.again:T.play;
    if($('#play').dataset.action!==L(action)){
      put($('#play'),action);
      $('#play').dataset.action=L(action);
      $('#replay').hidden=p===100;
    }
    // Keep live regions and pinyin intact until the observation actually changes.
    const key=[Lab.lang,mode,stage].join('/');
    if(lastKey===key)return;
    lastKey=key;
    put($('#phase'),T.stages[stage]);
    put($('#cue'),T.cues[mode]);
    $$('[data-mode]').forEach(b=>press(b,b.dataset.mode===mode));
    const pair=mode==='both',water=mode==='water';
    $('#pair-key').hidden=!pair;
    if(pair) $('#pair-key').innerHTML=salts.map(()=>'<span>'+L(T.pairKey)+'</span>').join('');
    const labels=!stage?T.original:water?(stage===4?T.diluted:T.original):pair?(stage>=2?T.pairBed:T.pair):(stage>=2?T.bed:T.cloud);
    $$('#names p').forEach((el,i)=>put(el,labels[i]));
    put($('#count'),pair?(stage?T.paired:T.none):(!stage||water)?T.zero:T.two);
    put($('#reason'),!stage?T.before:water?T.dilution:pair?T.matched:stage===3?T.after:stage===2?T.falling:T.forming);
  }
  function wake(){
    if(!frame&&visible&&playing&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!playing||!visible||document.hidden){previous=0;return;}
    if(previous) progress=Math.min(100,progress+Math.min(now-previous,100)/95);
    previous=now;
    if(progress===100)playing=false;
    render();wake();
  }
  function seek(p,run=false) {
    progress=p;playing=run;previous=0;
    render();wake();
  }
  const slider=$('#time');
  let scrub=null;
  slider.oninput=()=>{
    if(scrub?.cancelled) slider.value=Math.floor(progress);
    else seek(+slider.value);
  };
  slider.onpointerdown=e=>{
    if(!e.isPrimary||e.button)return;
    scrub={id:e.pointerId,at:progress,running:playing};
    seek(progress);
  };
  function abortScrub(){
    if(!scrub)return;
    scrub.cancelled=true;
    seek(scrub.at);
  }
  function endScrub(e){
    if(!scrub||e.pointerId!==scrub.id)return;
    if(e.type==='pointercancel')abortScrub();
    const resume=scrub.cancelled&&scrub.running;
    scrub=null;
    if(resume)seek(progress,true);
  }
  window.addEventListener('pointerup',endScrub,true);
  window.addEventListener('pointercancel',endScrub,true);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')abortScrub();});
  window.addEventListener('blur',()=>{abortScrub();scrub=null;});
  $$('[data-time]').forEach(b=>b.onclick=()=>seek(+b.dataset.time));
  $$('[data-mode]').forEach(b=>b.onclick=()=>{
    mode=b.dataset.mode;
    seek(progress,playing);
  });
  $('#play').onclick=()=>seek(progress===100?0:progress,!playing);
  $('#reset').onclick=()=>{mode='base';seek(0);};
  $('#replay').onclick=()=>seek(0,true);
  motion.addEventListener('change',()=>seek(progress));
  document.addEventListener('visibilitychange',()=>{previous=0;wake();});
  new ResizeObserver(()=>draw(glassState(progress,mode))).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;previous=0;wake();}).observe(canvas);

  let saltIndex=0,separate=false;
  const lens=$('.lens');
  const reveal=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    lens.classList.add('revealed');
    reveal.disconnect();
  });
  reveal.observe(lens);
  function particles(){
    const s=salts[saltIndex];
    $$('[data-salt]').forEach(b=>press(b,+b.dataset.salt===saltIndex));
    $$('[data-view]').forEach(b=>press(b,separate===(b.dataset.view==='separate')));
    put($('#treated-title'),separate?T.startTitle:T.endTitle);
    lens.classList.toggle('separate',separate);
    const ion=(name,kind,x,y)=>'<span class="ion '+kind+'" style="left:'+x+'%;top:'+y+'%">'+name+'</span>';
    const sites=[[[50,64]],[[26,65],[74,65]],[[22,55],[78,55],[50,79]]][s.n-1];
    $('#blank').innerHTML=ion(s.ion,s.kind,50,26)+sites.map(([x,y])=>ion('NO₃⁻','nitrate',x,y)).join('');
    const repeat=(n,label,kind)=>Array.from({length:n},()=>[label,kind]);
    const species=[
      ...repeat(4+(s.solid?0:1),'Na⁺','sodium'),
      ...repeat(s.n,'NO₃⁻','nitrate'),
      ...repeat(4-(s.solid?s.n:0),'OH⁻','hydroxide')
    ];
    const positions=[[18,14],[82,45],[49,61],[18,38],[52,12],[18,62],[82,21],[49,37],[78,76],[35,86]];
    const group=(title,items)=>'<div class="source-group"><b>'+L(title)+'</b>'+
      items.map(([label,kind])=>'<span class="ion '+kind+'">'+label+'</span>').join('')+'</div>';
    $('#treated').innerHTML=separate?
      group(T.sample,[[s.ion,s.kind],...repeat(s.n,'NO₃⁻','nitrate')])+
      group(T.reagent,[...repeat(4,'Na⁺','sodium'),...repeat(4,'OH⁻','hydroxide')]):
      species.map(([label,kind],i)=>ion(label,kind,...positions[i])).join('')+
        (s.solid?'<span class="crystal '+s.kind+'">'+s.solid+'</span>':'');
    put($('#blank-cap'),T.waterCap[saltIndex]);put($('#treated-cap'),separate?T.startCap:T.baseCap[saltIndex]);
    put($('#ion-note'),separate?T.inventory:T.notes[saltIndex]);
  }
  $$('[data-salt]').forEach(b=>b.onclick=()=>{saltIndex=+b.dataset.salt;particles();});
  $$('[data-view]').forEach(b=>b.onclick=()=>{separate=b.dataset.view==='separate';particles();});

  // The sketch and the builder use the same charge and hydroxide formula.
  const builders=salts.slice(0,2).map((s,i)=>{
    const box=document.createElement('article');
    box.className='builder card';
    box.innerHTML='<h3></h3><div class="assembly" aria-hidden="true"><span class="metal '+s.kind+'">'+s.ion+'</span>'+
      '<span class="dock"></span>'.repeat(s.n)+'</div><p class="charge-line" data-read-live><span></span> <b></b></p>'+
      '<div class="controls"><button class="donor"></button><button class="undo"></button></div>'+
      '<p class="equation"></p><p class="feedback-line" role="status"></p>';
    $('#builders').append(box);
    const find=sel=>box.querySelector(sel);
    const donor=find('.donor'),undo=find('.undo'),target=find('.assembly');
    // Open with a worked copper example alongside one empty model.
    let count=i===0?s.n:0;
    const completed=symbol(s.formula+' + '+s.n+'NaOH → '+s.solid+'↓ + '+s.n+'NaNO₃');
    const net=symbol(s.ion+' + '+s.n+'OH⁻ → '+s.solid+'↓');
    function renderBuilder(){
      const left=s.n-count;
      box.classList.toggle('balanced',left===0);
      put(find('h3'),s.name);
      put(donor,T.add);put(undo,T.undo);put(find('.charge-line span'),T.charge);
      donor.setAttribute('aria-label',L(T.addNames[i]));undo.setAttribute('aria-label',L(T.undoNames[i]));
      donor.disabled=!left;undo.disabled=!count;
      box.querySelectorAll('.dock').forEach((slot,k)=>{
        slot.className='dock '+(k<count?'hydroxide':'empty');
        slot.textContent=k<count?'OH⁻':'−';
      });
      find('.charge-line b').textContent='+'+s.n+' − '+count+' = '+(left?'+'+left:'0');
      const eq=find('.equation'),ionEq=$('#net'+i);
      if(left){
        eq.textContent=L(T.progress)+'  '+count+' / '+s.n;
        eq.dataset.readLive='';
        put(ionEq,T.waiting[i]);
      }else{
        delete eq.dataset.readLive;
        put(eq,completed);put(ionEq,net);
      }
      put(find('.feedback-line'),T.tips[left]);
    }
    function change(delta){
      const focused=document.activeElement;
      count=Math.max(0,Math.min(s.n,count+delta));
      renderBuilder();
      if(focused===donor&&donor.disabled)undo.focus({preventScroll:true});
      if(focused===undo&&undo.disabled)donor.focus({preventScroll:true});
    }
    let drag=null,skipClick=false;
    const over=(e)=>{
      const r=target.getBoundingClientRect();
      return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    };
    function cancel(rejected=false){
      if(drag&&rejected){
        skipClick=true;
        put(find('.feedback-line'),T.cancelled);
      }
      drag?.copy?.remove();drag=null;target.classList.remove('target');
    }
    donor.onpointerdown=e=>{
      if(e.button||!e.isPrimary||donor.disabled)return;
      if(drag)return;
      skipClick=false;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      donor.setPointerCapture(e.pointerId);
    };
    donor.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      if(!drag.copy&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7) {
        skipClick=true;drag.copy=document.createElement('div');
        drag.copy.className='drag-copy';drag.copy.textContent='OH⁻';
        drag.copy.setAttribute('aria-hidden','true');document.body.append(drag.copy);
      }
      if(drag.copy){
        Object.assign(drag.copy.style,{top:e.clientY+'px',left:e.clientX+'px'});
        target.classList.toggle('target',over(e));
      }
    };
    donor.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const moved=!!drag.copy||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7;
      const dropped=moved&&over(e);
      skipClick=moved;
      cancel(moved&&!dropped);if(dropped)change(1);
    };
    donor.onlostpointercapture=donor.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel(true);};
    donor.onclick=e=>{if(!drag&&(!skipClick||e.detail===0))change(1);};
    undo.onclick=()=>{cancel(true);change(-1);};
    window.addEventListener('keydown',e=>{if(e.key==='Escape')cancel(true);});
    window.addEventListener('blur',()=>cancel(true));
    return {renderBuilder(){cancel(true);renderBuilder();},reset(){cancel(true);count=0;renderBuilder();}};
  });
  $('#clear').onclick=()=>builders.forEach(b=>b.reset());

  let selected=0,zoomed=false;
  const img=$('#photo');
  function photoError(failed){
    img.hidden=failed;$('#failed').hidden=!failed;$('#magnify').disabled=failed;
  }
  img.onerror=()=>photoError(true);img.onload=()=>photoError(false);
  function gallery(){
    const p=photos[selected];
    $$('[data-photo]').forEach(b=>press(b,+b.dataset.photo===selected));
    const src='hydroxide-colour-controls/'+p.file;
    if(img.getAttribute('src')!==src){photoError(false);img.src=src;}
    if(img.complete)photoError(!img.naturalWidth);
    img.alt=L(p.alt);
    img.classList.toggle('fe',selected===1);img.classList.toggle('big',zoomed);
    put($('#magnify'),zoomed?T.full:T.zoom);press($('#magnify'),zoomed);
    put($('#detail'),p.title);put($('#camera'),p.text);put($('#limit'),p.limit);
    put($('#source'),p.credit);put($('#license'),p.terms);
    $('#source').href='https://commons.wikimedia.org/wiki/File:'+p.source;
    $('#license').href='https://creativecommons.org/licenses/by-sa/'+p.license+'/';
  }
  $$('[data-photo]').forEach(b=>b.onclick=()=>{selected=+b.dataset.photo;zoomed=false;gallery();});
  $('#magnify').onclick=()=>{zoomed=!zoomed;gallery();};
  Lab.onLang(()=>{
    const footer=$('.lab-footer > p');
    if(footer)put(footer,T.unit);
    $$('main [data-aria]').forEach(el=>{
      el.dataset.ariaEn??=el.getAttribute('aria-label');
      el.setAttribute('aria-label',Lab.lang==='zh'?el.dataset.aria:el.dataset.ariaEn);
    });
    render();particles();builders.forEach(b=>b.renderBuilder());gallery();
  });
  const question=(q,options,answer,explain)=>({q,options,answer,explain});
  const quiz=[
    question(bi('Before mixing, you see lines through a blue liquid. What can you record?','混合前，透过蓝色液体能看见横线。可以记录什么？'),
      [bi('A blue solid has settled.','蓝色固体已经沉底。'),bi('The liquid is blue and clear.','液体呈蓝色，澄清透明。'),bi('The liquid is pure water.','液体是纯水。')],1,
      bi('Color and clarity are separate observations. Dissolved copper ions can give a clear solution its color.','颜色和澄清程度要分开记录。溶解的铜离子能让澄清溶液呈蓝色。')),
    question(bi('Why use nitrate salts in all three samples?','三组模拟为什么都选用硝酸盐？'),
      [bi('To keep the negative ion the same','保持负离子的种类相同'),bi('To make every liquid colorless','让所有液体都无色'),bi('To give every metal ion the same charge','让金属离子的电荷都相同')],0,
      bi('The three salts all contain nitrate. This lets us compare different positive ions with the same base.','三种盐都含硝酸根离子。用同一种碱，就能比较不同正离子的表现。')),
    question(bi('Which comparison shows the effect of dilution alone?','怎样观察单纯稀释带来的变化？'),
      [bi('Compare copper and iron after adding base.','比较加碱后的铜盐和铁盐。'),bi('Compare two different bases.','比较两种不同的碱。'),bi('Compare a sample before and after adding water.','比较同一份样品加水前后的现象。')],2,
      bi('The water blank shows how much the color can fade just from adding liquid.','加水对照让我们看到，只加水就能让颜色变浅。')),
    question(bi('Which observation best supports a chemical change in the iron sample?','哪条观察最能支持铁盐发生了化学变化？'),
      [bi('Both liquid levels rise.','两管液面都升高。'),bi('Only the tube with base gains a rust-colored solid.','只有加碱的试管出现红褐色固体。'),bi('The starting solution is yellow.','原液是黄色的。')],1,
      bi('The new solid is iron(III) hydroxide. The water blank helps rule out dilution as the cause.','新固体是氢氧化铁。加水对照有助于排除单纯稀释的影响。')),
    question(bi('Which formula balances Cu²⁺ with OH⁻?','铜离子和氢氧根离子组成的电中性化合物怎么写？'),
      [symbol('CuOH'),symbol('Cu(OH)₃'),symbol('Cu(OH)₂')],2,
      bi('Two OH⁻ supply a total charge of −2. This balances one Cu²⁺.','两个氢氧根离子共带两个单位负电荷。它们正好抵消一个铜离子的正电荷。')),
    question(bi('One Fe³⁺ meets four OH⁻ in the sketch. How many OH⁻ stay dissolved?','图中一个铁离子遇到四个氢氧根离子。还剩几个氢氧根离子在水里？'),
      [bi('One','一个'),bi('Two','两个'),bi('Three','三个')],0,
      bi('Three join the iron ion in Fe(OH)₃. One of the four remains in solution.','三个氢氧根离子参与形成氢氧化铁。四个中还剩一个。')),
    question(bi('The sodium control stays clear after adding base. What does the model show?','钠盐对照管加碱后仍澄清。模型显示了什么？'),
      [bi('All ions disappear.','所有离子都消失了。'),bi('The ions stay dissolved.','这些离子都留在溶液里。'),bi('Sodium forms a blue precipitate.','钠离子形成蓝色沉淀。')],1,
      bi('Sodium, nitrate and hydroxide ions remain in the liquid. No solid forms under these conditions.','钠离子、硝酸根离子和氢氧根离子都留在水里。在这些条件下没有生成沉淀。')),
    question(bi('An unknown gives a white precipitate. What is the strongest conclusion?','未知溶液出现了白色沉淀。哪种说法有证据支持？'),
      [bi('It must contain calcium.','一定含钙离子。'),bi('It must contain magnesium.','一定含镁离子。'),bi('More evidence is needed to identify the ion.','确定离子的种类还需要更多证据。')],2,
      bi('Both calcium and magnesium can give white solids with hydroxide. The color fits more than one ion.','钙离子和镁离子遇到氢氧根离子都可能生成白色固体。不同离子的现象可能相同。'))
  ];
  const host=$('#questions');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  for(const sel of ['.qtext','.feedback'])host.querySelector(sel).tabIndex=-1;
  host.querySelector('.explain').id='answer-why';
  host.querySelector('.feedback').setAttribute('aria-describedby','answer-why');
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt'))host.querySelector('.feedback').focus();
    if(e.target.closest('.qnext'))host.querySelector('.qtext').focus();
  });
  const rows=list=>list.flatMap(e=>[[e.en,'en'],[e.zh,'zh']]);
  for(const s of ['Na⁺','NO₃⁻','OH⁻',...salts.flatMap(s=>[s.ion,s.formula,s.solid]).filter(Boolean)])symbol(s);
  Lab.readAll(()=>rows([
    ...texts,
    ...$$('main [data-zh], .lab-footer [data-zh], .lab-nav [data-zh]').map(el=>({en:el.dataset.en??el.textContent,zh:el.dataset.zh})),
    ...$$('main [data-aria]').map(el=>({en:el.dataset.ariaEn,zh:el.dataset.aria})),
    ...$$('main [data-nav]').map(el=>({en:el.dataset.nav,zh:el.dataset.navZh}))
  ]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(rows(quiz.flatMap(item=>{
      const correct=item.options[item.answer];
      return [item.q,...item.options,item.explain,{en:Lab.UI.wrong.en+correct.en,zh:Lab.UI.wrong.zh+correct.zh}];
    }).concat([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])));
  }
})();
