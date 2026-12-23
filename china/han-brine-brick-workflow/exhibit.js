(() => {
  'use strict';
  const B = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const L = text => Lab.L(text);
  const fixed = [];
  const F = (en, zh) => { const text = B(en, zh); fixed.push(text); return text; };
  const ui = {
    diagram: F('Show diagram', '显示示意图'), rubbing: F('Show rubbing', '显示拓片'),
    play: F('Play route', '播放路径'), pause: F('Pause route', '暂停路径'),
    diagramTag: F('Simplified diagram · not to scale', '简化示意 · 比例不真实'),
    rubbingTag: F('Rubbing + teaching overlay', '拓片与教学标记'),
    remove: F('Remove note', '移除笔记'), pin: F('Add evidence note', '添加依据笔记'),
    image: F('Image clue', '图像线索'), caption: F('Museum interpretation', '馆方解释'),
    model: F('Process inference', '过程推断'),
    evapPlay: F('Play evaporation', '播放蒸发'), evapPause: F('Pause evaporation', '暂停蒸发'),
    dissolvedTitle: F('Salt remains dissolved', '盐仍溶解在水中'),
    dissolvedReason: F('The remaining water can still hold all 10 g of salt in solution.', '剩下的水仍能溶解全部 10 克盐。'),
    crystalsTitle: F('Salt crystals are forming', '盐晶体开始形成'),
    crystalsReason: F('Less water remains. Some salt now forms solid crystals because the solution has reached its capacity.', '水变少了。溶液达到溶解限度，一部分盐形成固态晶体。'),
    dryTitle: F('The pan is dry', '盘中的水已蒸干'),
    dryReason: F('All the model water has entered the air. All 10 g of salt remains as solid.', '模型中的水已全部进入空气。10 克盐全部以固态留下。'),
    empty: F('Add a detail above to begin a note.', '选取上方细节，开始记录。'),
    footer: F('Textbook connection: Chinese History, Grade 7, volume 1, Qin and Han periods.', '教材联系：统编《中国历史》七年级上册，秦汉时期。'),
    unavailable: F('Photograph unavailable', '照片暂不可用'),
    photoUnavailable: F('Photograph unavailable. Use the diagram above and the linked museum records.', '照片暂时无法显示。可使用上方示意图与馆方记录。')
  };
  const stations = [
    {at:0, short:F('Well', '盐井'), title:F('Raise brine at the well', '从盐井提取卤水'),
      text:F('The frame supports the lifting device. The bucket raises brine to the receiving trough.', '井架支撑提水装置。吊桶把卤水提到接水的槽中。'),
      source:F('Sichuan Museum identifies a frame, windlass, and bucket. The moving droplet is our overlay.', '四川博物院指出井架、辘轳和吊桶。移动的水滴是教学标记。')},
    {at:25, short:F('Trough', '卤槽'), title:F('Collect brine in a trough', '用卤槽接住卤水'),
      text:F('A trough beside the frame receives brine before transfer. The drawing does not give its capacity.', '井架旁的卤槽接住卤水，再向外输送。画面没有给出卤槽的容量。'),
      source:F('The trough is named in Sichuan Museum’s description. Its volume is unknown here.', '储卤槽的名称依据四川博物院说明。此处无法得知它的容积。')},
    {at:57, short:F('Channel', '竹笕'), title:F('Carry brine across the valley', '沿竹笕输送卤水'),
      text:F('Follow the narrow connection toward the hearth. The museum identifies it as a bamboo channel.', '沿细长的连接线走向灶。馆方将它解释为输卤的竹笕。'),
      source:F('The connection is an image clue. Flow direction comes from the museum’s explanation of the equipment.', '连接线是图像线索。流向依据馆方对器具功能的解释。')},
    {at:100, short:F('Hearth', '灶'), title:F('Heat brine in pans', '在釜中加热卤水'),
      text:F('The hearth heats the pans. Water loss can leave salt behind. Try the evaporation model below.', '灶给釜加热。水分蒸发后，盐可以留在容器中。继续试用下方的蒸发模型。'),
      source:F('Pans and a hearth are identified in the caption. Crystal formation is a process explanation.', '灶和釜依据馆方说明识别。盐的结晶属于过程解释。')}
  ];
  const notes = [
    {key:'well', title:F('Well frame', '井架'),
      seen:F('Upright supports and horizontal bars appear at the left edge.', '画面左侧可见竖直支柱与横杆。'),
      interpretation:F('The museum explains these as a frame supporting brine lifting.', '馆方将其解释为支撑取卤装置的井架。'),
      note:F('Well frame: the supports are visible; their brine-lifting function follows the museum caption.', '井架：支柱是可见线索；提卤功能依据馆方说明。')},
    {key:'channel', title:F('Brine channel', '输卤竹笕'),
      seen:F('A narrow line crosses the lower part of the scene.', '画面下部有一条细长的连接线。'),
      interpretation:F('The museum identifies a bamboo channel carrying brine toward the hearth.', '馆方将其解释为通向灶的输卤竹笕。'),
      note:F('Channel: the long connection is visible; its material and use follow the museum caption.', '竹笕：长连接线是可见线索；材料和用途依据馆方说明。')},
    {key:'hearth', title:F('Hearth and pans', '灶与釜'),
      seen:F('At right, containers sit above a raised structure.', '画面右侧，容器排在一个高起的装置上。'),
      interpretation:F('The museum identifies heating equipment. Evaporation explains how water loss leaves salt.', '馆方识别为加热器具。水分蒸发后留盐，由科学原理解释。'),
      note:F('Hearth: the containers are image clues. Salt crystallizing is inferred from the evaporation process.', '灶：容器是图像线索。盐的结晶依据蒸发过程推断。')}
  ];
  const quiz = [
    {q:B('What is brine?', '什么是卤水？'), options:[B('Water containing dissolved salts', '含有溶解盐类的水'),B('Only dry salt crystals', '只有干燥的盐晶体'),B('Smoke above a hearth', '灶上方的烟')],answer:0,explain:B('Brine is salt-bearing water. Workers raise it before carrying it to the hearth.', '卤水是含盐的水。工人先取卤，再把它送到灶边。')},
    {q:B('Which route agrees with the museum interpretation?', '哪条路线符合馆方的解释？'),options:[B('Well → trough → channel → pans', '盐井→卤槽→竹笕→釜'),B('Pans → mountain peak → well', '釜→山顶→盐井'),B('Hearth → dry salt → underground bucket', '灶→干盐→地下吊桶')],answer:0,explain:B('The equipment supports a sequence of lifting, collecting, transferring, and heating brine.', '这些器具支持取卤、储卤、输卤和加热的工序联系。')},
    {q:B('What does the trough beside the frame do?', '井架旁的卤槽有什么作用？'),options:[B('Receives brine before transfer', '接住卤水，再向外输送'),B('Measures the mountain height', '测量山的高度'),B('Changes water directly into salt', '把水直接变成盐')],answer:0,explain:B('The trough stores liquid temporarily. The scene does not tell us its capacity.', '卤槽暂时存放液体。画面无法说明它的容量。')},
    {q:B('What enters the air during the evaporation model?', '蒸发模型中，什么进入了空气？'),options:[B('Water vapor', '水蒸气'),B('All the dissolved salt', '全部溶解盐'),B('Pieces of the pan', '容器碎片')],answer:0,explain:B('Water leaves the solution as vapor. The model keeps the salt in the pan.', '水以水蒸气的形式离开溶液。模型中的盐留在盘内。')},
    {q:B('After 80 g of water evaporates, how much total salt remains in this model?', '模型蒸发 80 克水后，共剩多少克盐？'),options:[B('10 g', '10 克'),B('2.8 g', '2.8 克'),B('80 g', '80 克')],answer:0,explain:B('There are 7.2 g dissolved salt and 2.8 g crystals. Together they still total 10 g.', '溶解盐为 7.2 克，盐晶体为 2.8 克，合计仍是 10 克。')},
    {q:B('Which statement needs a process explanation beyond visible shapes?', '哪句话需要借助过程原理，才能解释？'),options:[B('Water loss allows salt crystals to form', '水分减少后，盐可以形成晶体'),B('There are upright bars at the left', '画面左侧有竖直杆件'),B('A long line crosses the lower scene', '画面下部有一条长线')],answer:0,explain:B('The shapes are image observations. Evaporation and crystallization are explanations supported by science.', '杆件和线条是图像观察。蒸发和结晶要用科学原理解释。')},
    {q:B('What does a rubbing record especially well?', '拓片主要记录什么？'),options:[B('Surface designs on a relief', '凹凸表面的纹样'),B('The original brick’s exact color', '原砖的准确颜色'),B('The well’s daily salt output', '盐井每天的产盐量')],answer:0,explain:B('A rubbing transfers surface patterns onto paper. Other properties need other evidence.', '拓片把表面纹样记录在纸上。其他性质需要其他证据。')},
    {q:B('Why should we consider the brick’s burial setting?', '为什么要考虑画像砖的墓葬背景？'),options:[B('Its makers selected scenes for a tomb', '制作者为墓室选择和安排了场景'),B('Every scene gives exact engineering measurements', '每个场景都提供精确工程尺寸'),B('A burial setting proves daily wages', '墓葬背景能证明每日工资')],answer:0,explain:B('The image was selected and arranged for a purpose. It supports some claims while leaving others unknown.', '图像的选择和安排有特定用途。它支持部分判断，也留下未知信息。')}
  ];

  Lab.ready(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const route = {p:0, playing:!reduced.matches, view:'rubbing', labels:true,imageFailed:false};
    const evap = {p:40, playing:false, compare:false};
    let evapIntroduced=false;
    const pins = new Set();
    let dragging = null, stationIndex = -1, routeVisible = true, evapVisible = false;
    const path = $('routeTrack'), length = path.getTotalLength();
    const routePoints=Array.from({length:301},(_,i)=>path.getPointAtLength(length*i/300));
    $('routeFill').style.strokeDasharray = String(length);
    const ns = 'http://www.w3.org/2000/svg';
    const hit = document.createElementNS(ns,'circle');
    hit.setAttribute('r','88'); hit.setAttribute('fill','transparent');
    $('routeDroplet').prepend(hit);
    const ions = [];
    for(let i=0;i<24;i++){
      const g = document.createElementNS(ns,'g');
      const c = document.createElementNS(ns,'circle'); c.setAttribute('r','5');
      c.setAttribute('fill',i%2 ? '#f5e2a5' : '#e4fbf3');
      const line = document.createElementNS(ns,'path');
      line.setAttribute('d',i%2 ? 'M-2 0H2' : 'M-2 0H2M0-2V2');
      line.setAttribute('stroke','#23474a'); line.setAttribute('stroke-width','1.5');
      g.append(c,line); $('dissolvedDots').append(g); ions.push(g);
    }
    $('crystalCurve').setAttribute('d',Array.from({length:101},(_,i)=>{
      const crystal=Math.max(0,10-.36*(100-i));
      return `${i?'L':'M'}${50+3.9*i} ${182-1.57*crystal}`;
    }).join(' '));

    function drawRoute(){
      $('routeSlider').value=String(route.p);
      $('routeValue').textContent=`${route.p.toFixed(1)}%`;
      $('routeSlider').setAttribute('aria-valuetext',`${route.p.toFixed(1)}% · ${L(stations[route.p<22?0:route.p<30?1:route.p<92?2:3].short)}`);
      const pt=path.getPointAtLength(length*route.p/100);
      $('routeDroplet').setAttribute('transform',`translate(${pt.x} ${pt.y})`);
      $('routeFill').style.strokeDashoffset=String(length*(1-route.p/100));
      const n=route.p<22?0:route.p<30?1:route.p<92?2:3;
      if(stationIndex!==n){stationIndex=n;renderStation();}
    }
    function renderStation(){
      const s=stations[Math.max(0,stationIndex)];
      $('stationNumber').textContent=L(B(`Feature ${stationIndex+1} / 4`,`细节 ${stationIndex+1} / 4`));
      $('stationTitle').textContent=L(s.title); $('stationText').textContent=L(s.text);
      $('stationSource').textContent=L(s.source);
      document.querySelectorAll('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.station===stationIndex)));
    }
    function renderRouteUI(){
      $('artifactStage').dataset.view=route.view;
      $('artifactStage').classList.toggle('hide-labels',!route.labels);
      $('viewToggle').textContent=L(route.imageFailed?ui.unavailable:route.view==='rubbing'?ui.diagram:ui.rubbing);
      $('viewToggle').disabled=route.imageFailed;
      $('viewToggle').setAttribute('aria-pressed',String(route.view==='diagram'));
      $('labelsToggle').setAttribute('aria-pressed',String(route.labels));
      $('routePlay').textContent=L(route.playing?ui.pause:ui.play);
      $('stageTag').textContent=L(route.view==='rubbing'?ui.rubbingTag:ui.diagramTag);
    }
    function stopRoute(){route.playing=false;renderRouteUI();$('artifactStage').querySelector('.reveal-veil').classList.add('done');}
    function seekRoute(p){stopRoute();route.p=p;drawRoute();}
    $('routeSlider').addEventListener('input',e=>{if(cancelledRanges.has(e.target)){drawRoute();return;}seekRoute(+e.target.value);});
    $('routePlay').onclick=()=>{if(route.p>=100)route.p=0;route.playing=!route.playing;renderRouteUI();drawRoute();};
    $('routeReplay').onclick=()=>{route.p=0;route.playing=true;renderRouteUI();drawRoute();};
    $('routeReset').onclick=()=>{Object.assign(route,{p:0,playing:false,view:route.imageFailed?'diagram':'rubbing',labels:true});$('artifactStage').querySelector('.reveal-veil').classList.add('done');stationIndex=-1;renderRouteUI();drawRoute();};
    $('viewToggle').onclick=()=>{route.view=route.view==='rubbing'?'diagram':'rubbing';$('artifactStage').querySelector('.reveal-veil').classList.add('done');renderRouteUI();};
    $('labelsToggle').onclick=()=>{route.labels=!route.labels;renderRouteUI();};
    function projectPointer(event){
      const matrix=$('routeArt').getScreenCTM(); if(!matrix)return route.p;
      const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
      let best=Infinity, at=route.p;
      for(let i=0;i<=300;i++){
        const q=routePoints[i], d=(q.x-p.x)**2+(q.y-p.y)**2;
        if(d<best){best=d;at=i/3;}
      }
      return at;
    }
    $('routeDroplet').addEventListener('pointerdown',e=>{
      if(dragging||!e.isPrimary||e.button!==0)return;
      e.preventDefault();dragging={p:route.p,playing:route.playing,id:e.pointerId};
      stopRoute();$('routeDroplet').setPointerCapture(e.pointerId);
    });
    $('routeDroplet').addEventListener('pointermove',e=>{if(dragging&&e.pointerId===dragging.id){route.p=projectPointer(e);drawRoute();}});
    function finishDrag(e,cancel){
      if(!dragging||dragging.id!==e.pointerId)return;
      const original=dragging;dragging=null;
      if(cancel){route.p=original.p;route.playing=original.playing;}
      drawRoute();renderRouteUI();
    }
    $('routeDroplet').addEventListener('pointerup',e=>finishDrag(e,false));
    $('routeDroplet').addEventListener('pointercancel',e=>finishDrag(e,true));
    $('routeDroplet').addEventListener('lostpointercapture',e=>finishDrag(e,true));

    // Native range controls also need a transaction: cancellation restores the starting state.
    const rangeDrags=new Map(),cancelledRanges=new WeakSet();
    function transactionalRange(id,state,draw){
      const el=$(id);
      el.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){cancelledRanges.delete(el);rangeDrags.set(el,{id:e.pointerId,p:state.p,playing:state.playing,state,draw});}});
      el.addEventListener('keydown',e=>{if(e.key!=='Escape')cancelledRanges.delete(el);});
      function finish(e,cancel){const start=rangeDrags.get(el);if(!start||start.id!==e.pointerId)return;rangeDrags.delete(el);if(cancel){cancelledRanges.add(el);state.p=start.p;state.playing=start.playing;draw();}}
      el.addEventListener('pointerup',e=>finish(e,false));
      el.addEventListener('pointercancel',e=>finish(e,true));
      el.addEventListener('lostpointercapture',e=>finish(e,true));
    }
    transactionalRange('routeSlider',route,()=>{drawRoute();renderRouteUI();});
    transactionalRange('evapSlider',evap,drawEvap);
    document.addEventListener('keydown',e=>{
      if(e.key!=='Escape')return;
      if(dragging){const id=dragging.id;finishDrag({pointerId:id},true);if($('routeDroplet').hasPointerCapture(id))$('routeDroplet').releasePointerCapture(id);}
      rangeDrags.forEach((start,el)=>{cancelledRanges.add(el);Object.assign(start.state,{p:start.p,playing:start.playing});start.draw();});rangeDrags.clear();
    });

    function drawEvap(){
      const e=evap.p,w=100-e,d=Math.min(10,.36*w),c=10-d;
      $('evapSlider').value=String(e);
      $('evapValue').textContent=L(B(`${e.toFixed(1)} g / 100 g`,`${e.toFixed(1)} 克 / 100 克`));
      $('evapSlider').setAttribute('aria-valuetext',$('evapValue').textContent);
      const level=328-1.64*w;
      $('panWater').setAttribute('y',level);$('panWater').setAttribute('height',1.64*w);
      $('panSalt').setAttribute('y',328-c*2.7);$('panSalt').setAttribute('height',c*2.7);
      ions.forEach((ion,i)=>{
        ion.style.opacity=String(d/10);
        ion.setAttribute('transform',`translate(${111+(i%8)*54} ${level+(328-level)*(.24+.24*Math.floor(i/8))})`);
      });
      $('vapor').style.opacity=e>0&&e<100?'.85':'0';
      $('panArt').classList.toggle('evap-playing',evap.playing&&evapVisible&&!document.hidden&&e<100);
      $('evapTitle').textContent=L(e>=100?ui.dryTitle:c>.0001?ui.crystalsTitle:ui.dissolvedTitle);
      $('evapReason').textContent=L(e>=100?ui.dryReason:c>.0001?ui.crystalsReason:ui.dissolvedReason);
      for(const [id,v] of [['massWater',w],['massDissolved',d],['massCrystals',c],['massVapor',e]])$(id).textContent=v.toFixed(1);
      $('balance').textContent=L(B(`Pan + air: ${(w+d+c).toFixed(1)} + ${e.toFixed(1)} = 110.0 g`,`盘中＋空气：${(w+d+c).toFixed(1)}＋${e.toFixed(1)}＝110.0 克`));
      const x=50+3.9*e;
      $('graphCursor').setAttribute('d',`M${x} 25V182`);
      $('waterMarker').setAttribute('cx',x);$('waterMarker').setAttribute('cy',182-1.57*w);
      $('saltMarker').setAttribute('x',x-5);$('saltMarker').setAttribute('y',177-1.57*c);
      $('evapPlay').textContent=L(evap.playing?ui.evapPause:ui.evapPlay);
      $('startLine').toggleAttribute('hidden',!evap.compare);
      $('comparisonNote').hidden=!evap.compare;
      document.querySelectorAll('.start-col').forEach(el=>el.hidden=!evap.compare);
      $('compareStart').setAttribute('aria-pressed',String(evap.compare));
    }
    $('evapSlider').addEventListener('input',e=>{if(cancelledRanges.has(e.target)){drawEvap();return;}evapIntroduced=true;evap.playing=false;evap.p=+e.target.value;drawEvap();});
    $('evapPlay').onclick=()=>{if(evap.p>=100)evap.p=0;evap.playing=!evap.playing;drawEvap();};
    $('evapReplay').onclick=()=>{evap.p=0;evap.playing=true;drawEvap();};
    $('evapReset').onclick=()=>{evapIntroduced=true;Object.assign(evap,{p:40,playing:false,compare:false});drawEvap();};
    $('compareStart').onclick=()=>{evap.compare=!evap.compare;drawEvap();};

    function renderNotes(){
      $('evidenceCards').replaceChildren();
      notes.forEach((n,i)=>{
        const article=document.createElement('article');article.className='card evidence-card';
        const crop=document.createElement('div');crop.className=`evidence-crop crop-${n.key}`;
        const img=document.createElement('img');img.src='han-brine-brick-workflow/rubbing.jpg';img.alt='';img.loading='lazy';img.onerror=()=>{crop.classList.add('photo-unavailable');img.hidden=true;};crop.append(img);
        const content=document.createElement('div');content.className='evidence-body';
        const heading=document.createElement('h3');heading.textContent=L(n.title);content.append(heading);
        for(const [label,text] of [[ui.image,n.seen],[i===2?ui.model:ui.caption,n.interpretation]]){
          const p=document.createElement('p'),tag=document.createElement('span');tag.className='evidence-label';tag.textContent=L(label);
          p.append(tag,document.createElement('br'),document.createTextNode(L(text)));content.append(p);
        }
        const button=document.createElement('button');button.type='button';button.className='control';
        button.textContent=L(pins.has(i)?ui.remove:ui.pin);button.setAttribute('aria-pressed',String(pins.has(i)));
        button.setAttribute('aria-label',`${button.textContent}: ${L(n.title)}`);
        button.onclick=()=>{pins.has(i)?pins.delete(i):pins.add(i);renderNotes();$('evidenceCards').querySelectorAll('button')[i].focus({preventScroll:true});};
        content.append(button);article.append(crop,content);$('evidenceCards').append(article);
      });
      $('pinnedNotes').replaceChildren();
      if(!pins.size){const p=document.createElement('p');p.textContent=L(ui.empty);$('pinnedNotes').append(p);}
      notes.forEach((n,i)=>{if(pins.has(i)){const p=document.createElement('p');p.textContent=L(n.note);$('pinnedNotes').append(p);}});
      $('pinCount').textContent=L(B(`${pins.size} / 3 notes${pins.size===3?' ★':''}`,`${pins.size} / 3 条笔记${pins.size===3?' ★':''}`));
    }
    $('clearNotes').onclick=()=>{pins.clear();renderNotes();};
    function translate(){
      const footer=document.querySelector('.lab-footer>p');if(footer)footer.textContent=L(ui.footer);
      document.querySelectorAll('[data-alt-en]').forEach(el=>el.alt=Lab.lang==='zh'?el.dataset.altZh:el.dataset.altEn);
      document.querySelectorAll('[data-label-en]').forEach(el=>el.setAttribute('aria-label',Lab.lang==='zh'?el.dataset.labelZh:el.dataset.labelEn));
      $('stationButtons').setAttribute('aria-label',L(B('Choose a feature','选择图像细节')));
      $('stationButtons').replaceChildren();
      stations.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='control';b.dataset.station=String(i);b.textContent=L(s.short);b.onclick=()=>seekRoute(s.at);$('stationButtons').append(b);});
      renderRouteUI();drawRoute();renderStation();drawEvap();renderNotes();
    }
    function photoFallback(){route.imageFailed=true;route.view='diagram';renderRouteUI();}
    $('rubbing').addEventListener('error',photoFallback);
    if($('rubbing').complete&&!$('rubbing').naturalWidth)photoFallback();
    document.querySelectorAll('.detail-window img').forEach(img=>{img.onerror=()=>{const host=img.parentElement;if(!host)return;img.onerror=null;const p=document.createElement('p');p.textContent=L(ui.photoUnavailable);host.replaceChildren(p);Lab.onLang(()=>p.textContent=L(ui.photoUnavailable));};if(img.complete&&!img.naturalWidth)img.onerror();});
    // Static labels and teaching passages are captured before pinyin annotates their DOM.
    const staticPool=[...document.querySelectorAll('main [data-zh],header [data-zh]')].filter(el=>!el.closest('[data-read-live]')).map(el=>B(el.dataset.en||el.textContent,el.dataset.zh));
    const observe=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.target===$('trace'))routeVisible=entry.isIntersecting;
      else {
        evapVisible=entry.isIntersecting;
        if(evapVisible&&!evapIntroduced){evapIntroduced=true;evap.playing=!reduced.matches;}
        drawEvap();
      }
    }),{threshold:0});
    observe.observe($('trace'));observe.observe($('evaporation'));
    reduced.addEventListener('change',()=>{if(reduced.matches){route.playing=false;evap.playing=false;renderRouteUI();drawEvap();}});
    document.addEventListener('visibilitychange',drawEvap);
    let previous=0;
    function frame(time){
      const dt=previous?Math.min(.1,(time-previous)/1000):0;previous=time;
      if(!document.hidden){
        if(route.playing&&routeVisible&&!dragging){route.p=Math.min(100,route.p+dt*7);if(route.p===100){route.playing=false;renderRouteUI();}drawRoute();}
        if(evap.playing&&evapVisible){evap.p=Math.min(100,evap.p+dt*6);if(evap.p===100)evap.playing=false;drawEvap();}
      }
      requestAnimationFrame(frame);
    }
    drawRoute();translate();Lab.onLang(translate);Lab.quiz($('brineQuiz'),quiz,{count:8});
    $('brineQuiz').querySelector('.feedback').setAttribute('role','status');
    const markQuizLive=()=>$('brineQuiz').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
    markQuizLive();new MutationObserver(markQuizLive).observe($('brineQuiz'),{childList:true,subtree:true});
    // Register all possible fixed panel strings. No slider values, counters, or generated mass rows.
    const pool=fixed.concat(staticPool,quiz.flatMap(q=>[q.q,...q.options,q.explain]));
    const rows=pool.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
    if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(rows);
    else Lab.readAll(()=>rows);
    requestAnimationFrame(frame);
  });
})();
