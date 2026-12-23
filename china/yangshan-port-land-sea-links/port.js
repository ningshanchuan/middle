(() => {
 'use strict';
 const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
 const B = (en, zh) => ({en, zh}), L = value => Lab.L(value);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const copy = {
  pause:B('Pause','暂停'), play:B('Play','播放'), replay:B('Replay','重播'),nextStop:B('Next stop','下一站'),
  playRounds:B('Play rounds','播放各轮'), pauseRounds:B('Pause rounds','暂停各轮'),
  mapTitle:B('A container’s route through Yangshan Port','集装箱经过洋山港的路线'),
  mapDesc:B('A sea route reaches an offshore port. A road crosses Donghai Bridge to mainland Shanghai.','海运路线通往近海港区。公路经过东海大桥通往上海陆地。'),
  graphTitle:B('Waiting boxes by round','各轮等待的箱数'),
  graphDesc:B('Compare waiting boxes under normal road access and the selected road limit.','比较正常通行与所选公路上限下的等待箱数。'),
  bridgeLength:B('32.5 km','32.5 千米'),
  emptyTitle:B('The yard starts empty','堆场起初没有等待的箱子'),
  videoTitle:B('CGTN: automation at Yangshan Phase IV, 2017','CGTN：洋山港四期自动化作业，2017 年'),
  evenTitle:B('Arrivals and departures match','到达与运走数量相等'),
  even:B('The road can take all arrivals each round. No queue builds in this model.','公路每轮能运走所有新到的箱子。这个模型中不会积压。'),
  slowTitle:B('Boxes accumulate in the yard','箱子在堆场等待'),
  slow:B('Arrivals exceed the road limit. The difference stays in the yard each round.','到达箱数超过公路上限。每轮多出的箱子留在堆场。'),
  spareTitle:B('Some road capacity stays unused','部分公路能力暂时用不上'),
  spare:B('The road limit exceeds arrivals. Only arriving boxes can leave, so extra capacity stays unused.','公路上限大于到达箱数。只能运走已有的箱子，因此多余能力暂时用不上。')
 };
 const steps = [
  {title:B('Arriving by sea','经海路到港'), text:B('The box rides on a container ship. The dashed route leads to a berth.','箱子随集装箱船运输。虚线通往船舶停靠的泊位。')},
  {title:B('A crane lifts the box','岸桥吊起箱子'), text:B('At the berth, a quay crane moves the box from ship to terminal transport. This is a handoff.','船舶靠泊后，岸桥把箱子转交给港区运输车辆。这是一次交接。')},
  {title:B('Moving into the yard','运入堆场'), text:B('A terminal vehicle carries the box to the yard. A yard crane places it in storage.','港区车辆把箱子运到堆场。堆场起重机把箱子放入暂存区。')},
  {title:B('Handing over to a road truck','交给公路货车'), text:B('The box is loaded onto a road truck. Gate checks help match the vehicle with the cargo.','箱子装上公路货车。闸口核验车辆与货物信息，便于安排出港。')},
  {title:B('Taking the road to the mainland','沿公路前往陆地'), text:B('The truck follows terminal roads, then crosses Donghai Bridge. The gold box stays on the truck.','货车沿港区公路行驶，再经过东海大桥。金色箱子始终装在货车上。')},
  {title:B('Reaching the mainland','到达陆地'), text:B('The box can continue to a warehouse or another transport link. Replay to watch the handoffs again.','箱子可以继续前往仓库或其他运输环节。重播可再次观察各次交接。')}
 ];
 const features = [
  {id:'berth',label:B('Berth','泊位'),title:B('A place for a ship to berth','船舶停靠的位置'),text:B('A berth is a designated place for a ship to stop. Water depth and vessel size affect which ships can use it.','泊位是供船舶停靠的指定位置。水深和船舶大小影响哪些船能使用它。')},
  {id:'crane',label:B('Quay crane','岸桥'),title:B('Lifting between ship and shore','在船岸之间吊运'),text:B('A quay crane reaches over the vessel. Its lifting equipment transfers containers between ship and shore. The photo shows several along the quay.','岸桥的吊臂伸向船舶，在船岸之间吊运集装箱。照片中，多台岸桥沿岸排列。')},
  {id:'yard',label:B('Yard','堆场'),title:B('Space between transport steps','运输环节之间的暂存区'),text:B('The yard holds containers until the next movement is ready. Marked lanes let vehicles reach different stacks. Storage takes space.','箱子在堆场等待下一步运输。标出的车道便于车辆到达不同箱区。暂存需要占用空间。')},
  {id:'gate',label:B('Gate','闸口'),title:B('The road entrance and exit','连接港区与公路的出入口'),text:B('The gate connects terminal traffic with outside roads. Trucks may wait for checks or collection arrangements. The gate is outside this photograph.','闸口连接港区与外部公路。货车可能等待核验或提箱安排。闸口在这张照片之外。')}
 ];
 const Q = (en,zh,options,answer,exEn,exZh) => ({q:B(en,zh),options:options.map(x=>B(...x)),answer,explain:B(exEn,exZh)});
 const questions = [
  Q('Where does a ship stop for cargo handling?','船舶在哪里停靠装卸？', [['A berth','泊位'],['A road gate','公路闸口'],['A container stack','集装箱箱区']],0,'A berth is a designated stopping place for a ship.','泊位是供船舶停靠的指定位置。'),
  Q('Which part of this journey is a road link?','这条路线的哪一段属于公路连接？', [['The sea approach','海上进港路线'],['Donghai Bridge','东海大桥'],['The crane’s lifting cable','起重机的吊索']],1,'A truck crosses the bridge. The ship follows the water route.','货车经过大桥。船舶沿海路行驶。'),
  Q('Which example is a cargo handoff?','哪一项属于货物交接？', [['A ship passes an island','船舶驶过岛屿'],['A truck stays on the same road','货车沿同一条路行驶'],['A crane moves a box from ship to terminal vehicle','岸桥把箱子从船上吊到港区车辆上']],2,'The box transfers between different transport equipment.','箱子在不同运输设备之间转移。'),
  Q('Four boxes arrive each round. Two leave. How many wait after four rounds?','每轮到达 4 箱，运走 2 箱。四轮后等待多少箱？', [['2 boxes','2 箱'],['8 boxes','8 箱'],['16 boxes','16 箱']],1,'Each round adds 4 − 2 = 2 waiting boxes. Four rounds leave 8.','每轮增加 4 − 2 = 2 个等待箱。四轮后为 8 箱。'),
  Q('The road limit is six. Four boxes arrive, with no initial queue. How many leave?','公路上限为 6 箱，到达 4 箱，起初无等待。能运走多少箱？', [['4 boxes','4 箱'],['6 boxes','6 箱'],['10 boxes','10 箱']],0,'Only four boxes are available. Capacity can exceed actual use.','只有 4 个箱子可供运走。实际使用量可以小于能力上限。'),
  Q('What can a single port photograph directly show?','一张港口照片可以直接显示什么？', [['Annual throughput','全年吞吐量'],['Water depth beside every berth','各泊位旁的水深'],['The visible arrangement of cranes and stacks','可见的起重机与箱区布局']],2,'A photograph records visible features. Throughput and depth need other evidence.','照片记录可见的地物。吞吐量和水深需要其他证据。'),
  Q('A 40-foot container usually counts as how many TEU?','一个 40 英尺集装箱通常折算为多少 TEU？', [['1','1'],['2','2'],['40','40']],1,'TEU means twenty-foot equivalent unit. Forty feet equals two twenty-foot lengths.','TEU 指标准箱，即 20 英尺当量单位。40 英尺相当于两个 20 英尺长度。'),
  Q('What does “two boxes per round” tell us here?','这里的“每轮 2 箱”说明什么？', [['The real bridge’s measured capacity','真实大桥的实测能力'],['Yangshan’s annual throughput','洋山港的全年吞吐量'],['A chosen limit in a fictional model','虚构模型中设定的上限']],2,'The model uses teaching values. They cannot be converted into real port throughput.','模型使用教学设定值，不能据此换算真实港口吞吐量。')
 ];
 Lab.ready(() => {
  let progress=0, tripRunning=!reduced.matches, feature='crane', showWater=true, showRoad=true;
  let round=4, capacity=2, flowRunning=false, last=0, flowElapsed=0, flowStarted=false;
  const visible={trip:true,flow:false};
  const sea=$('#seaPath'), road=$('#roadPath');
  // Pinyin adds ruby text inside a panel. Compare our last string, so animation never rebuilds that panel.
  const written=new WeakMap();
  const set=(id,pair)=>{const el=$(id);const text=L(pair);if(written.get(el)!==text){el.textContent=text;written.set(el,text);}};
  const point=(path,f)=>path.getPointAtLength(Math.max(0,Math.min(1,f))*path.getTotalLength());
  const place=(el,path,f,rotate=false)=>{const p=point(path,f);let angle=0;if(rotate){const p2=point(path,Math.min(1,f+.002)),p0=point(path,Math.max(0,f-.002));angle=Math.atan2(p2.y-p0.y,p2.x-p0.x)*180/Math.PI;}el.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${angle})`);};
  const stage=()=>progress>=100?5:progress>=75?4:progress>=60?3:progress>=40?2:progress>=20?1:0;
  const dots=$('#stepDots'); dots.innerHTML=steps.map(()=>'<i></i>').join('');
  const featureHost=$('#features');
  features.forEach(f=>{const b=document.createElement('button');b.type='button';b.dataset.id=f.id;b.onclick=()=>{feature=f.id;renderFeature();};featureHost.append(b);});
  $('#yardBoxes').innerHTML=Array.from({length:36},()=>'<i></i>').join('');
  function renderTrip(){
   const i=stage(); set('#stepTitle',steps[i].title);set('#stepText',steps[i].text);
   [...dots.children].forEach((d,j)=>d.classList.toggle('on',j<=i));
   $('#trip').value=Math.round(progress);
   $('#trip').setAttribute('aria-valuetext',L(B(`${Math.round(progress)}% of illustrated route`, `示意路线的 ${Math.round(progress)}%`))+' · '+L(steps[i].title));
   set('#tripValue',B(`Route progress · ${Math.round(progress)}%`,`路线进度 · ${Math.round(progress)}%`));
   set('#tripPlay',progress>=100?copy.replay:tripRunning?copy.pause:copy.play);
   set('#handoff',progress>=100?copy.replay:copy.nextStop);set('#mapNext',progress>=100?copy.replay:copy.nextStop);
   $('#tripPlay').setAttribute('aria-pressed',String(tripRunning));
   place($('#seaShip'),sea,Math.min(1,progress/20),true);
   place($('#roadTruck'),road,progress<75?0:(progress-75)/25,true);
   const box=$('#goldBox');
   if(progress<20) place(box,sea,progress/20);
   else if(progress<40){const f=(progress-20)/20;box.setAttribute('transform',`translate(${540+30*Math.sin(f*Math.PI)} ${442-54*f})`);}
   else if(progress<55) box.setAttribute('transform',`translate(${540+120*(progress-40)/15} 388)`);
   else if(progress<60) box.setAttribute('transform',`translate(660 ${388-68*(progress-55)/5})`);
   else if(progress<75){const f=(progress-60)/15;box.setAttribute('transform',`translate(${660+73*f} ${320+30*f})`);}
   else place(box,road,(progress-75)/25,true);
   $('#terminalTruck').setAttribute('transform',`translate(${540+120*Math.max(0,Math.min(1,(progress-40)/15))} 388)`);
   $('#terminalTruck').style.visibility=progress>=35&&progress<60?'visible':'hidden';
   const cable=$('#liftCable');
   cable.style.visibility=progress>=20&&progress<40||progress>=55&&progress<60?'visible':'hidden';
   if(progress>=20&&progress<40){const f=(progress-20)/20;cable.setAttribute('d',`M541 395L${540+30*Math.sin(f*Math.PI)} ${442-54*f}`);}
   else if(progress>=55&&progress<60)cable.setAttribute('d',`M660 300V${388-68*(progress-55)/5}`);
   $('#waterOverlay').style.opacity=showWater?'1':'0';$('#roadOverlay').style.opacity=showRoad?'1':'0';
   $('#water').setAttribute('aria-pressed',String(showWater));$('#road').setAttribute('aria-pressed',String(showRoad));
  }
  function renderFeature(){
   const f=features.find(x=>x.id===feature);
   set('#featureTitle',f.title);set('#featureText',f.text);
   [...featureHost.children].forEach(b=>{b.textContent=L(features.find(x=>x.id===b.dataset.id).label);b.setAttribute('aria-pressed',String(b.dataset.id===feature));});
   $$('.detail-node').forEach(n=>n.classList.toggle('on',n.dataset.feature===feature));
  }
  function renderFlow(){
   const incoming=4*round, outgoing=Math.min(4,capacity)*round, waiting=incoming-outgoing;
   $('#roundValue').textContent=L(B(`Round ${round} / 12`,`第 ${round} / 12 轮`));
   $('#arrivalRate').textContent='4';
   $('#roadRate').textContent=capacity;
   $('#waitValue').textContent=waiting;
   $('#normalIn').textContent=incoming;$('#chosenIn').textContent=incoming;$('#normalOut').textContent=incoming;$('#chosenOut').textContent=outgoing;$('#chosenWait').textContent=waiting;
   [...$('#yardBoxes').children].forEach((b,i)=>b.classList.toggle('filled',i<waiting));
   const x=r=>52+r/12*393, y=w=>230-w*5;
   const d=Array.from({length:round+1},(_,r)=>`${r?'L':'M'}${x(r)} ${y((4-Math.min(4,capacity))*r)}`).join(' ');
   $('#chosenLine').setAttribute('d',d);$('#normalLine').setAttribute('d',`M52 230H${x(round)}`);
   $('#graphDot').setAttribute('cx',x(round));$('#graphDot').setAttribute('cy',y(waiting));
   $('#round').value=round;$('#capacity').value=capacity;
   $('#round').setAttribute('aria-valuetext',L(B(`Round ${round}`,`第 ${round} 轮`)));
   $('#capacity').setAttribute('aria-valuetext',L(B(`${capacity} boxes per round`, `每轮 ${capacity} 箱`)));
   set('#flowTitle',round===0?copy.emptyTitle:capacity<4?copy.slowTitle:capacity===4?copy.evenTitle:copy.spareTitle);
   set('#flowReason',capacity<4?copy.slow:capacity===4?copy.even:copy.spare);
   $('#flowMath').textContent=L(B(`${incoming} arrived − ${outgoing} left = ${waiting} waiting.`, `到达 ${incoming} 箱 − 运走 ${outgoing} 箱 = 等待 ${waiting} 箱。`));
   set('#flowPlay',flowRunning?copy.pauseRounds:round===12?copy.replay:copy.playRounds);
   $('#flowPlay').setAttribute('aria-pressed',String(flowRunning));
   $('#normal').setAttribute('aria-pressed',String(capacity===4));$('#restricted').setAttribute('aria-pressed',String(capacity===2));
  }
  $('#trip').addEventListener('input',e=>{tripRunning=false;progress=+e.target.value;renderTrip();});
  $('#tripPlay').onclick=()=>{if(progress>=100)progress=0;tripRunning=!tripRunning;renderTrip();};
  $('#handoff').onclick=()=>{if(progress>=100){$('#replay').click();return;}tripRunning=false;progress=[20,40,60,75,100].find(x=>x>progress+.01)??100;renderTrip();};
  $('#mapNext').onclick=()=>$('#handoff').click();
  $('#replay').onclick=()=>{progress=0;tripRunning=!reduced.matches;showWater=true;showRoad=true;renderTrip();};
  $('#water').onclick=()=>{showWater=!showWater;renderTrip();};$('#road').onclick=()=>{showRoad=!showRoad;renderTrip();};
  $('#capacity').addEventListener('input',e=>{capacity=+e.target.value;flowRunning=false;flowElapsed=0;renderFlow();});
  $('#round').addEventListener('input',e=>{round=+e.target.value;flowRunning=false;flowElapsed=0;renderFlow();});
  $('#normal').onclick=()=>{capacity=4;flowRunning=false;flowElapsed=0;renderFlow();};
  $('#restricted').onclick=()=>{capacity=2;flowRunning=false;flowElapsed=0;renderFlow();};
  $('#flowPlay').onclick=()=>{if(round===12)round=0;flowRunning=!flowRunning;flowElapsed=0;renderFlow();};
  $('#flowReset').onclick=()=>{capacity=4;round=0;flowRunning=false;flowElapsed=0;renderFlow();};
  $('#loadVideo').onclick=()=>{
   const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/yirTmHlINrg';frame.title=L(copy.videoTitle);frame.allow='fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';$('#videoHost').replaceChildren(frame);
  };
  // Native ranges preview immediately, but a cancelled pointer gesture rolls back every linked view.
  function cancelRange(id,snapshot,restore,render){
   const input=$(id);let saved=null,cancelled=false;
   const rollback=()=>{if(saved){const old=saved;saved=null;cancelled=true;restore(old);render();}};
   input.addEventListener('pointerdown',()=>{saved=snapshot();cancelled=false;});
   input.addEventListener('input',e=>{if(cancelled){e.stopImmediatePropagation();render();}},true);
   input.addEventListener('pointerup',()=>{saved=null;cancelled=false;});
   input.addEventListener('pointercancel',rollback);
   input.addEventListener('lostpointercapture',()=>{if(saved)rollback();});
   input.addEventListener('keydown',e=>{if(e.key==='Escape'&&saved){e.preventDefault();rollback();}else if(!saved)cancelled=false;});
  }
  cancelRange('#trip',()=>({progress,tripRunning}),s=>{progress=s.progress;tripRunning=s.tripRunning;},renderTrip);
  for(const id of ['#capacity','#round'])cancelRange(id,()=>({round,capacity,flowRunning,flowElapsed}),s=>{({round,capacity,flowRunning,flowElapsed}=s);},renderFlow);
  $('#flow').addEventListener('pointerdown',()=>{flowStarted=true;});
  $('#flow').addEventListener('keydown',()=>{flowStarted=true;});
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   const kind=e.target.id==='portMap'?'trip':'flow';visible[kind]=e.isIntersecting;
   if(kind==='flow'&&e.isIntersecting&&!flowStarted){flowStarted=true;flowRunning=!reduced.matches;renderFlow();}
  }),{threshold:.05});observer.observe($('#portMap'));observer.observe($('#flow'));
  // Keep SVG lettering at least 14.5 CSS pixels, including intermediate tablet widths.
  const resize=new ResizeObserver(()=>{
   $('#portMap').style.setProperty('--map-font',Math.max(17,14.5*850/$('#portMap').getBoundingClientRect().width)+'px');
   $('#queueGraph').style.setProperty('--graph-font',Math.max(15,14.5*470/$('#queueGraph').getBoundingClientRect().width)+'px');
  });resize.observe($('#portMap'));resize.observe($('#queueGraph'));
  function tick(time){
   const dt=last?Math.min(.1,(time-last)/1000):0;last=time;
   if(!document.hidden){
    if(tripRunning&&visible.trip){progress=Math.min(100,progress+dt*4);if(progress===100)tripRunning=false;renderTrip();}
    if(flowRunning&&visible.flow){flowElapsed+=dt;if(flowElapsed>=.9){flowElapsed-=.9;round=Math.min(12,round+1);if(round===12)flowRunning=false;renderFlow();}}
   }
   requestAnimationFrame(tick);
  }
  reduced.addEventListener('change',e=>{if(e.matches){tripRunning=false;flowRunning=false;renderTrip();renderFlow();}});
  const allDynamic=[...Object.values(copy),...steps.flatMap(s=>[s.title,s.text]),...features.flatMap(f=>[f.label,f.title,f.text])];
  // Only finite teaching text belongs in the recording inventory. All calculated values use data-read-live.
  const fixed=$$('[data-zh]').filter(el=>!el.closest('[data-read-live]')).map(el=>B((el.dataset.en??el.textContent).trim(),el.dataset.zh));
  const quizFeedback=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...questions.map(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh))];
  const altTexts=$$('img[data-alt-zh]').map(el=>B(el.alt,el.dataset.altZh));
  const fixedTexts=[...fixed,...allDynamic,...quizFeedback,...altTexts];
  Lab.readAll(()=>[
   ...[...new Set(fixedTexts.map(L))].filter(Boolean).map(t=>[t,Lab.lang]),
   ...(Lab.blockTexts?Lab.blockTexts($('main')):[])
  ]);
  if(window.Lab&&Lab.collectAll&&Lab.registerPool){
   Lab.registerPool(()=>questions.flatMap(q=>[q.q,...q.options,q.explain]).map(t=>[L(t),Lab.lang]));
  }
  Lab.quiz($('#quiz'),questions,{count:8});
  // Shared quiz counters and scores vary with state; keep them out of studio recordings.
  const markLive=()=>$$('#quiz .qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(markLive).observe($('#quiz'),{childList:true,subtree:true});markLive();
  Lab.onLang(()=>{
   document.title=L(B('Sea and Road Routes at Yangshan Port','洋山港怎样连接海运和公路'))+' · '+L(B('Genius Classroom','天才课堂'));
   set('#mapTitle',copy.mapTitle);set('#mapDesc',copy.mapDesc);set('#graphTitle',copy.graphTitle);set('#graphDesc',copy.graphDesc);
   $$('img[data-alt-zh]').forEach(img=>{if(!img.dataset.altEn)img.dataset.altEn=img.alt;img.alt=Lab.lang==='zh'?img.dataset.altZh:img.dataset.altEn;});
   const iframe=$('#videoHost iframe');if(iframe)iframe.title=L(copy.videoTitle);
   renderTrip();renderFeature();renderFlow();
  });
  renderTrip();renderFeature();renderFlow();requestAnimationFrame(tick);
 });
})();
