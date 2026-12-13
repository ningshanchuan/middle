(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const V = window.DriveViews;
  const root = $('#drive-main');
  // Let the shared page chrome resolve this direct preview while the catalog marks it as upcoming.
  const subject = window.LAB_CATALOG?.find(entry => entry.id === document.body.dataset.subject);
  const topicId = document.body.dataset.topic;
  if (subject?.soon?.some(topic => topic.id === topicId)) {
    subject.topics = subject.all.filter(topic => !topic.soon || topic.id === topicId);
  }
  const canvas = id => $(id).getContext('2d');
  const words = [];
  const pair = (en, zh) => ({en, zh});
  const text = (en, zh) => {
    const item = pair(en, zh);
    words.push(item);
    return item;
  };
  const put = (id, item) => {
    const el = $(id), value = L(item);
    if (el.dataset.driveText !== value) {
      el.textContent = value;
      el.dataset.driveText = value;
    }
  };
  const show = (id, visible) => { $(id).hidden = !visible; };
  const pressed = (ids, chosen) => ids.forEach(id => {
    $('[data-action="' + id + '"]').setAttribute('aria-pressed', String(id === chosen));
  });
  const focus = selector => {
    const el=$(selector);
    el.focus({preventScroll:true});
    if (el.matches(':focus-visible')) el.scrollIntoView({block:'nearest'});
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  text('Full screen','全屏');
  text('Exit full screen','退出全屏');

  /* Sensor deck */
  const street = canvas('#street');
  const views = {
    camera: {
      day: [text('Camera · Clear', '摄像头 · 晴天'), text('Look left of the center line for the cyclist.', '在道路中线左侧找找骑车人。'),
        text('Cameras capture color and detail. That helps with signs and traffic lights.', '摄像头能拍到颜色和细节，便于识别标志和信号灯。')],
      fog: [text('Camera · Fog', '摄像头 · 雾天'), text('The rider is still there. Look for the faint wheels.', '骑车人还在。找找若隐若现的车轮。'),
        text('Fog scatters light. The camera loses contrast, so edges are harder to see.', '雾会散射光线，让画面的明暗差变小，物体轮廓也更难辨认。')],
      night: [text('Camera · Night', '摄像头 · 夜晚'), text('Look for the parts lit by lamps and headlights.', '找找路灯和车灯照亮的地方。'),
        text('At night, cameras may miss details outside well-lit areas.', '到了晚上，光线不足的地方容易漏掉细节。')]
    },
    lidar: {
      day: [text('Lidar · Clear', '激光雷达 · 晴天'), text('Watch the scan trace the street. The two bright loops mark the cyclist’s wheels.', '看扫描光扫过街道。两个亮环是自行车的轮子。'),
        text('Drag the angle to turn the street. Try fog and watch the far walls lose dots.', '拖动滑块旋转街景。换成雾天，看看远处墙上的光点怎样变少。')],
      fog: [text('Lidar · Fog', '激光雷达 · 雾天'), text('Rotate the view. Many faraway dots have disappeared.', '转动视角看看，远处少了许多点。'),
        text('Fog scatters laser light too. Some pulses give weak returns or scatter off the fog.', '雾也会散射激光。有些回波变弱，有些来自雾滴。')],
      night: [text('Lidar · Night', '激光雷达 · 夜晚'), text('Rotate the scan. The walls and the cyclist still have depth.', '转动点云。墙面和骑车人的位置仍有远近之分。'),
        text('Lidar sends out its own light. It can measure distance in darkness.', '激光雷达自己发光，在黑暗中也能测距。')]
    },
    radar: {
      day: [text('Radar · Clear', '毫米波雷达 · 晴天'), text('Rings mark echoes. Arrows show movement estimated over time.', '圆环标出回波。箭头表示根据连续观测估计的运动方向。'),
        text('Radar measures distance and speed toward or away from the sensor. It shows little shape detail.', '毫米波雷达可以测距，也能测出目标靠近或远离雷达的速度。它通常看不清形状。')],
      fog: [text('Radar · Fog', '毫米波雷达 · 雾天'), text('The double ring left of center marks the cyclist.', '中间偏左的双层圆环标着骑车人。'),
        text('Radio waves usually pass through fog better than visible light. Radar can still miss objects.', '无线电波通常比可见光更容易穿过雾。毫米波雷达也可能漏掉物体。')],
      night: [text('Radar · Night', '毫米波雷达 · 夜晚'), text('Compare these echoes with the clear-day view.', '把这些回波和晴天的视图比一比。'),
        text('Radar sends out its own radio waves. Turning off the lights barely changes this view.', '毫米波雷达自己发射无线电波。天黑后，这里的回波几乎没变。')]
    }
  };
  const degree = Array.from({length:13}, (_,i) => {
    const angle=i*10-60;
    return angle===0 ? text('Straight ahead','正前方') : pair(
      Math.abs(angle)+'° '+(angle<0 ? 'left' : 'right'),
      '向'+(angle<0 ? '左' : '右')+Math.abs(angle)+' 度'
    );
  });
  const scanToggleCopy = [text('Animate scan','播放扫描动画'),text('Pause scan','暂停扫描动画')];
  const fusionBadge = text('★ You explored all three sensor views.', '★ 三种传感器视图都看过了。');
  const triedSensors = new Set(['lidar']);
  let sensor='lidar', condition='day', angle=0, sweepFrame=0, scanInView=false, autoScan=true;
  const cameraFrames = Object.fromEntries(['day','fog','night'].map(weather => {
    const image = document.createElement('canvas');
    image.width = street.canvas.width;
    image.height = street.canvas.height;
    V.camera(image.getContext('2d'),weather);
    return [weather,image];
  }));
  function paintSensor() {
    cancelAnimationFrame(sweepFrame);
    if (sensor==='camera') street.drawImage(cameraFrames[condition],0,0);
    else if (sensor==='radar') V.radar(street,condition);
    else if (!autoScan || !scanInView || motion.matches) V.lidar(street,condition,angle);
    else {
      const start=performance.now();
      function frame(now) {
        const t=now-start;
        const orbit=Math.sin(t/1500)*(1-Math.exp(-t/950))*17;
        V.lidar(street,condition,Math.max(-60,Math.min(60,angle+orbit)),(t%4500)/4500);
        sweepFrame=requestAnimationFrame(frame);
      }
      sweepFrame=requestAnimationFrame(frame);
    }
  }
  function renderSensor(paint=true) {
    const [tag, caption, explanation]=views[sensor][condition];
    if (paint) paintSensor();
    put('#streetTag',tag);put('#streetCaption',caption);put('#sensorMessage',explanation);
    put('#sensorStar',triedSensors.size===3 ? fusionBadge : null);
    put('#lidarAngle',degree[(angle+60)/10]);
    const rotate=$('#lidarRotate');
    rotate.value=angle;
    rotate.disabled=sensor!=='lidar';
    rotate.setAttribute('aria-valuetext',L(degree[(angle+60)/10]));
    const toggle=$('#scanToggle');
    toggle.disabled=rotate.disabled || motion.matches;
    put('#scanToggle',scanToggleCopy[Number(autoScan && !motion.matches)]);
    pressed(Object.keys(views),sensor);pressed(['day','fog','night'],condition);
  }
  $('#lidarRotate').addEventListener('input',e=>{
    angle=Number(e.target.value);
    autoScan=false;
    renderSensor();
  });
  const scanObserver=new IntersectionObserver(([entry])=>{
    scanInView=entry.isIntersecting;
    paintSensor();
  });
  scanObserver.observe(street.canvas);
  motion.addEventListener('change',()=>renderSensor());


  /* A nearest-example classifier with hand-authored features for each illustration. */
  const names = {
    person:text('Person','行人'), bike:text('Bike','自行车'),
    car:text('Car','汽车'), sign:text('Stop sign','停车标志')
  };
  const samples = [
    {type:'person',variant:true,x:343,y:377,k:1.55,box:[308,223,77,157],features:[.41,.47]},
    {type:'sign',variant:true,x:413,y:365,k:1.45,box:[376,229,74,143],features:[.32,.70]},
    {type:'person',x:308,y:376,k:1.52,box:[274,241,73,138],features:[.75,.24]},
    {type:'bike',x:387,y:379,k:1.53,box:[319,244,134,139],features:[.36,.38]},
    {type:'car',x:403,y:361,k:1.54,box:[301,264,203,103],features:[.30,.80]}
  ];
  const firstBatchSize = 2;
  const tests = [
    {type:'person',variant:true,x:395,y:372,k:1.43,box:[362,231,69,144],features:[.39,.43]},
    {type:'sign',variant:true,x:386,y:356,k:1.32,box:[352,232,68,130],features:[.31,.73]}
  ];
  const seed = [
    {type:'person',features:[.83,.19]}, {type:'bike',features:[.38,.37]},
    {type:'car',features:[.29,.79]}, {type:'sign',features:[.57,.16]}
  ];
  function predict(sample, examples) {
    let best = Infinity, label = '';
    for (const other of examples) {
      const d=Math.hypot(...other.features.map((n,i)=>n-sample.features[i]));
      if (d<best) {best=d;label=other.type;}
    }
    return label;
  }
  const labelCopy = {
    drag:text('Drag around the costume or use the guide box. Then pick a label to try.', '给穿玩偶装的人画个框，也可以用参考框。再选一个标签试试。'),
    draw:text('Draw around the object, or use the guide box. Then give it a label.', '给图中的物体画个框，也可以用参考框。再给它贴个标签。'),
    choose:text('Choose a label for your box. Try another label to see the score change.', '给框里的物体选个标签。换个标签，看看结果怎样变化。'),
    tight:text('Try a box closer to the object’s edges. The guide box can help.', '试试让框更贴近物体的边缘，也可以用参考框。'),
    seed:text('The model starts with four examples.', '小模型起初有四个样本。'),
    next:text('Next example','下一个样本'),
    test:text('View test images','查看测试图'),
    resume:text('Back to the training image','回到训练图'),
    seeSign:text('Show the stickered sign','查看贴了贴纸的标志'),
    seeCostume:text('Show the costume','查看玩偶装'),
    newTitle:[text('An unfamiliar costume','一套没见过的玩偶装'),text('An unfamiliar sign','一块没见过的标志牌')],
    compare:text('Compare the two predictions for this picture.', '比较小模型对这张图的两次判断。'),
    done:text('★ Five examples labeled. Compare what the model learned.', '★ 五张图都标好了。比较一下小模型学到了什么。'),
    costumeCaption:text('Follow the dashed box around the round ears and costume.', '沿着虚线框，看戴圆耳朵头套的人。'),
    signCaption:text('Look for the octagon behind the stickers.', '透过贴纸，找找八边形的轮廓。')
  };
  const sampleTitles=[
    text('Under the costume','玩偶装里面'),text('Behind the stickers','贴纸下面'),
    text('On the sidewalk','人行道上'),text('Two wheels','两个轮子'),text('Parked by the curb','停在路边')
  ];
  const sampleCaptions=[
    text('Box the costume, from ears to feet.','把玩偶装从耳朵到脚都框进去。'),
    text('Box the stickered sign and its pole.','把贴了贴纸的标志牌和杆子一起框进去。'),
    text('Box the person standing on the sidewalk.','框出站在人行道上的人。'),
    text('Box the bicycle and both wheels.','框出自行车，两个车轮都要框进去。'),
    text('Box the large car by the curb.','框出路边那辆大汽车。')
  ];
  const sampleProgress=samples.map((_,i)=>i<firstBatchSize
    ? text('Training image '+(i+1)+' of 2','训练图 '+(i+1)+' / 2')
    : text('Bonus image '+(i-firstBatchSize+1)+' of 3','挑战图 '+(i-firstBatchSize+1)+' / 3'));
  const detects=Object.fromEntries(Object.keys(names).map(key=>[key,
    Object.fromEntries(Object.entries(names).map(([after,name])=>[after,text(
      'Before: '+names[key].en+' → Now: '+name.en,'最初：'+names[key].zh+' → 现在：'+name.zh
    )]))
  ]));
  const savedLabels=Object.fromEntries(Object.entries(names).map(([key,name])=>[key,
    text('Saved as '+name.en+'.','已标为'+name.zh+'。')
  ]));
  const scoreText=Array.from({length:3},(_,i)=>text(
    'Current model: '+i+' of 2 test labels match.','当前模型：'+i+' / 2 张测试图分类正确。'
  ));
  const labeller=canvas('#labelCanvas'),stage=$('#drawStage'),layer=$('#boxLayer');
  let testing=false,sampleIndex=0,testIndex=0,labels=[],box=null,drag=null,labelHint=null;
  const labelActions=Object.keys(names).map(key=>'label-'+key);
  const allLabeled=()=>labels.filter(Boolean).length===samples.length;
  const lastSample=()=>sampleIndex===(sampleIndex<firstBatchSize ? firstBatchSize : samples.length)-1;
  function outline(rect,style='') {
    if (!rect) {layer.replaceChildren();return;}
    const el=layer.firstElementChild || document.createElement('span');
    el.className='draw-box '+style;
    const [x,y,w,h]=rect;
    Object.assign(el.style,{left:x/7.68+'%',top:y/4.8+'%',width:w/7.68+'%',height:h/4.8+'%'});
    if (!el.isConnected) layer.append(el);
  }
  function renderLabels() {
    const sample=testing ? tests[testIndex] : samples[sampleIndex];
    const saved=labels[sampleIndex];
    const examples=seed.concat(labels.filter(Boolean));
    const score=tests.filter(t=>predict(t,examples)===t.type).length;
    V.camera(labeller,'day',sample);
    const shownBox=testing ? sample.box : box || sample.box;
    outline(shownBox,testing || !box ? 'test' : saved ? 'matched' : '');
    stage.classList.toggle('is-drawing',!testing);
    put('#labelTag',testing ? labelCopy.newTitle[testIndex] : sampleProgress[sampleIndex]);
    put('#labelCaption',testing ? testIndex ? labelCopy.signCaption : labelCopy.costumeCaption : sampleCaptions[sampleIndex]);
    put('#labelTitle',testing ? labelCopy.newTitle[testIndex] : sampleTitles[sampleIndex]);
    put('#labelPrompt',testing ? allLabeled() ? labelCopy.done : labelCopy.compare
      : box ? labelCopy.choose : sampleIndex===0 ? labelCopy.drag : labelCopy.draw);
    put('#labelMessage',testing ? detects[predict(sample,seed)][predict(sample,examples)]
      : labelHint || (saved ? savedLabels[saved.type] : labelCopy.seed));
    put('#labelScore',scoreText[score]);
    show('#labelEdit',!testing);
    pressed(labelActions,saved ? 'label-'+saved.type : '');
    $('#undoBox').setAttribute('aria-disabled',String(!box));
    $('#labelAdvance').setAttribute('aria-disabled',String(!testing && !saved));
    put('#labelAdvance',testing ? testIndex ? labelCopy.seeCostume : labelCopy.seeSign
      : lastSample() ? labelCopy.test : labelCopy.next);
    put('#labelCompare',testing ? labelCopy.resume : labelCopy.test);
    show('#labelExtra',testing && Boolean(labels[1]) && sampleIndex<firstBatchSize);
  }

  function normalBox(a,b) {return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])];}
  function overlap(a,b) {
    const w=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]));
    const h=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));
    return w*h/(a[2]*a[3]+b[2]*b[3]-w*h);
  }
  function point(event) {
    const r=stage.getBoundingClientRect();
    return [Math.max(0,Math.min(768,(event.clientX-r.left)*768/r.width)),
      Math.max(0,Math.min(480,(event.clientY-r.top)*480/r.height))];
  }
  stage.addEventListener('pointerdown',e=>{
    if (!stage.classList.contains('is-drawing') || e.button!==0 || !e.isPrimary) return;
    drag={id:e.pointerId,start:point(e)};
    stage.setPointerCapture(e.pointerId);
    outline(normalBox(drag.start,drag.start));
  });
  stage.addEventListener('pointermove',e=>{
    if (drag?.id===e.pointerId) outline(normalBox(drag.start,point(e)));
  });
  stage.addEventListener('pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    const drawn=normalBox(drag.start,point(e));
    drag=null;
    const fits=drawn[2]>=9 && drawn[3]>=9 && overlap(drawn,samples[sampleIndex].box)>=.36;
    if (fits) box=drawn;
    labelHint=fits ? null : labelCopy.tight;

    renderLabels();
  });
  function cancelBox(e) {if(drag?.id===e.pointerId){drag=null;outline(box);}}
  stage.addEventListener('pointercancel',cancelBox);
  stage.addEventListener('lostpointercapture',cancelBox);
  function advanceLabels() {
    if (testing) testIndex=1-testIndex;
    else if (!labels[sampleIndex]) return;
    else if (lastSample()) {testing=true;testIndex=0;}
    else {sampleIndex++;box=null;labelHint=null;}
    renderLabels();
    focus(testing ? '#labelAdvance' : '#autoBox');
  }


  /* Same geometry for the junction display and the planner's clearance checks. */
  const crossing = {
    bike:{start:4,speed:3.5,radius:.48,title:text('The cyclist rolls up', '骑车人接近路口'),caption:text('The mint car and the cyclist are both headed for the gold cross.', '薄荷绿汽车和骑车人都朝金色十字靠近。')},
    person:{start:5.3,speed:1.85,radius:.38,title:text('A pedestrian steps out', '行人迈步过街'),caption:text('The pedestrian walks down the crossing, toward the mint car’s path.', '行人沿过街通道向下走，将经过薄荷绿汽车的路线。')},
    car:{start:17.7,speed:-2.65,radius:1.06,title:text('A car approaches from below', '下方开来一辆汽车'),caption:text('The tan car approaches from the bottom. Watch where the paths meet.', '浅棕色汽车从下方驶来。看看两辆车的路线在哪里相交。')}
  };
  const turnText={
    near:text('Near miss in this model.','模拟中差点碰上。'),
    conflict:text('The model predicts an overlap.','模型预测双方的位置会重叠。'),
    clear:text('Clear crossing in this model.','模拟中顺利通过。'),
    wait:text('The car waits to leave more room.','汽车稍等片刻，留出更多空隙。'),
    now:text('Try Look ahead to see how waiting changes the gap.','试试“预测路线”，看看稍等片刻会怎样改变空隙。'),
    enough:text('The car can leave without waiting in this model.','在这个模型中，汽车无需等待就能出发。'),
    blocked:text('No start time met the target. The car stays back.','没有出发时刻能达到目标间距，汽车留在原地。'),
    blockedView:text('The car stays back while the other road user passes.','汽车留在原地，让对方先过。'),
    stopped:text('The solid shapes stop early. Dashed rings mark the predicted overlap.','实心图形提前停下。虚线圆圈标出预测中重叠的位置。'),
    closest:text('The line between the rings marks the smallest gap.','圆圈之间的线段标出最小空隙。'),
    view:text('Model junction','模拟路口'),
    finish:text('Closest moment','距离最近时'),
    pause:text('Pause replay','暂停回放'),
    replay:text('Play crossing','播放路口模拟')
  };
  const margins=[1,2,3,4].map(n=>pair(n+' m',n+' 米'));
  const replayValues=Array.from({length:21},(_,i)=>pair(i*5+'%',i*5+'%'));
  const meterValues=Array.from({length:81},(_,i)=>{
    const shown=(i/10).toFixed(1);
    return pair('Closest gap: '+shown+' m','最小空隙：'+shown+' 米');
  });
  const junction=canvas('#junctionCanvas');
  const replaySlider=$('#junctionTime');
  const checked=new Set();
  const origin=2.8,crossX=14,crossY=10.5,end=26,speed=4.4,egoRadius=.95;
  const driveTime=(end-origin)/speed;
  let road='bike',rule='now',margin=2,result,animation=0,running=false,finished=false;
  let time=0,duration=0,demoPending=true;
  const motionAt=(actor,t)=>actor.start+actor.speed*t;
  const egoAt=(t,wait)=>origin+Math.max(0,Math.min(driveTime,t-wait))*speed;

  function closestGap(actor,wait) {
    let best={gap:Infinity};
    const endTime=wait+driveTime;
    const steps=Math.ceil(endTime*60);
    for (let i=0;i<=steps;i++) {
      const t=endTime*i/steps,egoX=egoAt(t,wait),actorY=motionAt(actor,t);
      const gap=Math.hypot(egoX-crossX,actorY-crossY)-egoRadius-actor.radius;
      if (gap<best.gap) best={gap,t,egoX,actorY};
    }
    return best;
  }
  function plan(actor) {
    let wait=0;
    if (rule==='now') {
      while (Math.abs(motionAt(actor,wait)-crossY)<egoRadius+actor.radius) wait+=.25;
    } else {
      while (closestGap(actor,wait).gap<margin && wait<8) wait+=.25;
    }
    const closest=closestGap(actor,wait);
    return {wait,closest,blocked:rule==='ahead' && closest.gap<margin};
  }
  function paintJunction() {
    const actor=crossing[road];
    V.junction(junction,{
      egoX:result.blocked ? origin : egoAt(time,result.wait),
      actorY:motionAt(actor,time),type:road,direction:Math.sign(actor.speed),
      paths:rule==='ahead',egoRadius,actorRadius:actor.radius,
      closest:finished && !result.blocked ? result.closest : null,
      target:rule==='ahead' ? margin : 0
    });
  }
  function updateReplayPosition() {
    const step=Math.round(time/duration*20);
    replaySlider.value=step;
    put('#junctionTimeValue',replayValues[step]);
    replaySlider.setAttribute('aria-valuetext',L(replayValues[step]));
  }
  function renderJunction() {
    const actor=crossing[road],gap=result.closest.gap;
    paintJunction();
    updateReplayPosition();
    put('#junctionTag',finished ? turnText.finish : turnText.view);
    put('#junctionCaption',result.blocked ? turnText.blockedView
      : finished ? gap<=0 ? turnText.stopped : turnText.closest : actor.caption);
    put('#marginValue',margins[margin-1]);
    const marginInput=$('#margin');
    marginInput.disabled=rule!=='ahead';
    marginInput.value=margin;
    marginInput.setAttribute('aria-valuetext',L(margins[margin-1]));
    put('#junctionMessage',result.blocked ? turnText.blocked : gap<=0 ? turnText.conflict : gap<1 ? turnText.near : turnText.clear);
    put('#junctionGap',!result.blocked && gap>=0 ? meterValues[Math.round(gap*10)] : null);
    put('#junctionDetail',result.blocked ? null : rule==='now' ? turnText.now : result.wait>0 ? turnText.wait : turnText.enough);
    put('#runJunction',running ? turnText.pause : turnText.replay);
    show('#junctionStar',checked.size===3 && rule==='ahead');
    pressed(['look-now','look-ahead'],'look-'+rule);
    pressed(['cross-bike','cross-person','cross-car'],'cross-'+road);
  }
  function pauseJunction() {
    cancelAnimationFrame(animation);
    running=false;
  }
  function prepareJunction() {
    pauseJunction();
    const actor=crossing[road];
    result=plan(actor);
    finished=false;
    time=0;
    duration=result.blocked ? ((actor.speed>0 ? 18.75 : 0)-actor.start)/actor.speed : result.closest.t;
    if (!result.blocked && result.closest.gap<=0) {
      // Stop the solid objects early and display the predicted overlap with dashed rings.
      for (let t=0;t<duration;t+=1/60) {
        const distance=Math.hypot(egoAt(t,result.wait)-crossX,motionAt(actor,t)-crossY);
        if (distance<egoRadius+actor.radius+.65) {duration=t;break;}
      }
    }
    renderJunction();
  }
  function finishJunction() {
    time=duration;
    pauseJunction();
    finished=true;
    if (rule==='ahead' && !result.blocked) checked.add(road);
    renderJunction();
  }
  function runJunction() {
    demoPending=false;
    if (running) {
      pauseJunction();
      renderJunction();
      return;
    }
    if (finished) time=0;
    if (motion.matches) {finishJunction();return;}
    running=true;
    renderJunction();
    const start=performance.now()-time*750;
    function frame(now) {
      time=Math.min(duration,(now-start)/750);
      if (motion.matches || time>=duration) {finishJunction();return;}
      paintJunction();
      if (Number(replaySlider.value)!==Math.round(time/duration*20)) updateReplayPosition();
      animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }
  replaySlider.addEventListener('input',e=>{
    demoPending=false;
    pauseJunction();
    const progress=Number(e.target.value)/20;
    time=duration*progress;
    if (progress===1) {finishJunction();return;}
    finished=false;
    renderJunction();
  });
  $('#margin').addEventListener('input',e=>{
    demoPending=false;
    margin=Number(e.target.value);
    checked.clear();
    prepareJunction();
  });
  const junctionObserver=new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    junctionObserver.disconnect();
    if (demoPending && !motion.matches) runJunction();
  },{threshold:.35});
  junctionObserver.observe(junction.canvas);


  /* Responsibility and design choices */
  const levels=[
    [text('Level 0','0 级'),text('The person drives.', '人负责开车。'),text('Example: a lane departure warning.', '例子：车道偏离警报。'),text('The feature can warn or act briefly. The driver controls the car.', '功能可以报警或短暂介入，驾驶员负责操控汽车。')],
    [text('Level 1','1 级'),text('The person drives. One control gets help.', '人负责开车，系统辅助一项操作。'),text('Example: adaptive cruise control.', '例子：自适应巡航。'),text('It can manage speed. The driver still steers and watches the road.', '系统可以控速，驾驶员仍要转向并观察路况。')],
    [text('Level 2','2 级'),text('The person keeps watch and stays in charge.', '驾驶员持续观察，始终负责驾驶。'),text('Example: lane centering plus adaptive cruise control.', '例子：车道居中加自适应巡航。'),text('The system can steer and manage speed together. The driver must keep paying attention.', '系统可以同时转向和控速。驾驶员必须一直保持注意。')],
    [text('Level 3','3 级'),text('The system drives. The driver must be ready to take over.', '系统开车。驾驶员要随时准备接管。'),text('Example: Germany’s DRIVE PILOT works on approved roads under specific conditions.', '例子：德国的 DRIVE PILOT 在获准道路上满足特定条件时可用。'),text('Take over when asked or if the system clearly fails.', '系统发出请求或明显发生故障时，驾驶员需要接管。')],
    [text('Level 4','4 级'),text('The system drives within set limits.', '系统在规定范围和条件内驾驶。'),text('Example: Waymo robotaxis within their operating zones and conditions.', '例子：在指定区域和条件下运行的 Waymo 无人驾驶出租车。'),text('Passengers do not have to take over. The system can bring the car to a stop when needed.', '乘客无需接管。需要时，系统可以让车停下来。')],
    [text('Level 5','5 级'),text('The system would drive wherever a person could drive.', '凡是人能开车的地方，系统都能开。'),text('A Level 5 system would handle busy city streets and remote roads.', '5 级系统应能应对繁忙的市区街道和偏远的道路。'),text('It would cover all road conditions a human driver could handle.', '它要能应对人类驾驶员能处理的各种路况。')]
  ];
  const levelCompare=[text('Compare with Level 2','对比 2 级'),text('Compare with Level 4','对比 4 级')];
  let level=4;
  function renderLevel() {
    const [name,role,example,why]=levels[level];
    put('#levelNumber',name);put('#levelValue',name);put('#levelRole',role);
    put('#levelExample',example);put('#levelWhy',why);
    put('#levelCompare',levelCompare[Number(level===2)]);
    $('#levelSlider').value=level;$('#levelSlider').setAttribute('aria-valuetext',L(name));
    $('#levelStage').dataset.driver=level===3 ? 'ready' : level>=4 ? 'car' : 'person';
  }
  function setLevel(value) {level=value;renderLevel();}
  $('#levelSlider').addEventListener('input',e=>setLevel(Number(e.target.value)));

  const cases={
    wave:{
      title:text('A wave from the curb','路边有人挥手'),
      caption:text('Watch how far the little car moves along the curb.','看看小汽车沿着路边往前开了多远。'),
      prompt:text('Slide from waiting to moving. The person keeps waving in each view.','滑动滑块，让汽车从等待变为前行。每种情况下，那个人都还在挥手。'),
      setting:text('Car movement','汽车动作'),
      states:[
        [text('Wait','等待'),text('The car stays put and has time to watch the person’s next move.','汽车停在原地，可以多看看对方接下来怎么走。')],
        [text('Creep','缓行'),text('The car covers a little ground. It still needs to leave room for a step into the street.','汽车往前挪了一点，仍要留出空间，以防对方走到路上。')],
        [text('Move ahead','前行'),text('The car moves farther based on the same wave. The person’s intention is still unclear.','同样是看到挥手，汽车这次开得更远了。那个人的意图仍不明确。')]
      ]
    },
    privacy:{
      title:text('Faces in the video','录像里的人脸'),
      caption:text('Compare the faces and count the clips kept in each setting.','比较人脸的清晰度，数数每一档保留了几个片段。'),
      prompt:text('Slide through three ways to store the same street footage.','滑动试试，用三种方式保存同一批街景录像。'),
      setting:text('Footage to keep','录像保留方式'),
      states:[
        [text('Three raw clips','三段原始录像'),text('Investigators have more detail. All the faces remain visible.','调查人员能看到更多细节。所有人的脸也都清晰可见。')],
        [text('Three blurred clips','三段模糊处理的录像'),text('All three clips remain. Blurring makes the people harder to identify.','三个片段都还在。模糊处理后，人们更难被辨认出来。')],
        [text('One blurred clip','一段模糊处理的录像'),text('Keep the clip you need. Blurring also removes some details an investigator might use.','只保留需要的片段。模糊处理也会丢失一些调查人员可能用得上的细节。')]
      ]
    },
    evidence:{
      title:text('A sunny run on repeat','反复查看一次晴天行驶'),
      caption:text('Watch which road scenes fill the three test slots.','看看三个测试位置里各出现了什么路况。'),
      prompt:text('Slide from one run to three different scenes. Look for changes in the light and air.','把滑块从一次行驶移到三种路况。留意光线和能见度的变化。'),
      setting:text('Scenes reviewed','查看的场景'),
      states:[
        [text('One sunny run','一次晴天行驶'),text('One run shows what happened on that trip.','一次行驶只能说明那一趟发生了什么。')],
        [text('Same run repeated','反复回放同一次'),text('A replay helps engineers study the same event in more detail.','回放可以帮助工程师更仔细地研究同一件事。')],
        [text('Three different scenes','三种不同路况'),text('Sun, fog, and night give the sensors different conditions to handle.','晴天、雾天和夜晚给传感器带来不同的考验。')]
      ]
    }
  };
  const caseSlider=$('#caseSlider');
  let caseKey='wave',caseValue=0;
  function renderCase() {
    const c=cases[caseKey];
    const [value,outcome]=c.states[caseValue];
    const art=$('#caseArt');
    art.dataset.case=caseKey;
    art.dataset.step=caseValue;
    pressed(Object.keys(cases).map(key=>'case-'+key),'case-'+caseKey);
    put('#caseTitle',c.title);put('#caseCaption',c.caption);put('#casePrompt',c.prompt);
    put('#caseSliderName',c.setting);put('#caseValue',value);put('#caseOutcome',outcome);
    caseSlider.value=caseValue;
    caseSlider.setAttribute('aria-valuetext',L(value));
  }
  function setCase(key) {caseKey=key;caseValue=0;renderCase();}
  caseSlider.addEventListener('input',e=>{caseValue=Number(e.target.value);renderCase();});

  const actions={
    'scan-toggle':()=>{autoScan=!autoScan;renderSensor();},
    'sensor-reset':()=>{
      sensor='lidar';condition='day';angle=0;autoScan=true;triedSensors.clear();triedSensors.add(sensor);
      renderSensor();
    },
    'auto-box':()=>{box=samples[sampleIndex].box;labelHint=null;renderLabels();focus('[data-action="label-person"]');},
    'undo-box':()=>{
      if (!box) return;
      box=null;labelHint=null;delete labels[sampleIndex];
      renderLabels();focus('#autoBox');
    },
    'label-extra':()=>{
      testing=false;sampleIndex=firstBatchSize;box=null;labelHint=null;
      renderLabels();focus('#autoBox');
    },
    'label-advance':advanceLabels,
    'label-compare':()=>{testing=!testing;testIndex=0;renderLabels();},
    'label-reset':()=>{
      testing=false;sampleIndex=0;testIndex=0;box=null;drag=null;labelHint=null;labels=[];
      renderLabels();focus('#autoBox');
    },
    'look-now':()=>setRule('now'),'look-ahead':()=>setRule('ahead'),
    'run-junction':runJunction,
    'reset-junction':()=>{demoPending=false;road='bike';rule='now';margin=2;checked.clear();prepareJunction();},
    'level-compare':()=>setLevel(level===2?4:2),
    'level-reset':()=>setLevel(4),
    'case-reset':()=>setCase('wave'),
    'media-close':()=>$('#driveMedia').close()
  };
  function setRule(value) {
    if (rule===value) return;
    demoPending=false;
    rule=value;
    prepareJunction();
  }
  root.addEventListener('click',e=>{
    const id=e.target.closest('button[data-action]')?.dataset.action;
    if (!id) return;
    if (Object.hasOwn(actions,id)) actions[id]();
    else if (Object.hasOwn(views,id)) {
      sensor=id;triedSensors.add(id);renderSensor();
    } else if (['day','fog','night'].includes(id)) {
      condition=id;renderSensor();
    } else if (labelActions.includes(id)) {
      box ||= samples[sampleIndex].box;
      labels[sampleIndex]={type:id.slice(6),features:samples[sampleIndex].features};
      labelHint=null;
      renderLabels();
    } else if (id.startsWith('cross-')) {
      const nextRoad=id.slice(6);
      if (nextRoad===road) return;
      demoPending=false;
      road=nextRoad;
      prepareJunction();
    } else if (id.startsWith('case-')) setCase(id.slice(5));
  });


  const gallery=[
    {
      en:'San Francisco. Look for the sensor pod above the windshield.',
      zh:'旧金山。找找 Waymo 挡风玻璃上方的传感器舱。',
      src:'self-driving/waymo-san-francisco.jpg',
      credit:'TaurusEmerald',license:'CC BY-SA 4.0',
      page:'https://commons.wikimedia.org/wiki/File:Waymo_Jaguar_I-Pace_in_San_Francisco.jpg'
    },
    {
      en:'Wuhan. Look for the sensors on the roof of this Apollo Go RT6.',
      zh:'武汉。看看这辆萝卜快跑 RT6 的车顶传感器。',
      src:'self-driving/apollo-go-wuhan.jpg',
      credit:'S5A-0043',license:'CC BY 4.0',
      page:'https://commons.wikimedia.org/wiki/File:(CHN-Hubei)_Apollo_Go_Apollo_RT6_Temporary-%E9%84%82A1395%E8%AF%95_2025-12-17.jpg'
    },
    {
      type:'youtube',yt:'hA_-MkU0Nfw',
      en:'How the car uses sensors to locate objects on the street',
      zh:'汽车怎样用传感器确定街道上物体的位置',
      credit:'Waymo',license:'YouTube',
      summary:text('The car combines sensor clues to track people and cars. Then it plans where to go.', '汽车汇合传感器的线索，判断行人和车辆的位置及动向。接着，它规划行驶路线。')
    },
    {
      type:'youtube',yt:'h1qcPlHbFI4',
      en:'Spot the empty driver’s seat in this 2022 clip.',
      zh:'在这段 2022 年的影像里，找找空着的驾驶座。',
      credit:'Baidu Inc.',license:'YouTube',
      summary:text('Baidu shows an Apollo Go ride in Wuhan.', '百度展示了一次武汉萝卜快跑的乘车过程。')
    }
  ];
  const questions=[
    {
      q:pair('In fog, which clue could radar still provide?', '起雾时，毫米波雷达还可能提供什么线索？'),
      options:[pair('Distance to a moving cyclist','到移动中骑车人的距离'),pair('Color of a traffic light','信号灯的颜色'),pair('Words on a sticker','贴纸上的文字')],
      answer:0,explain:pair('Radar uses radio echoes to estimate distance and motion. A camera can show colors.', '毫米波雷达用无线电回波估计距离和运动。摄像头可以拍到颜色。')
    },
    {
      q:pair('Why compare camera and lidar readings?', '为什么要对照摄像头和激光雷达的读数？'),
      options:[pair('Both measure exactly the same thing','两者测到的内容完全一样'),pair('Color and depth give different clues','颜色和远近提供不同线索'),pair('Lidar records sound','激光雷达记录声音')],
      answer:1,explain:pair('A camera shows things like color. Lidar measures distances using returning laser light.', '摄像头拍到颜色等信息。激光雷达用返回的激光测距。')
    },
    {
      q:pair('What does a labeled box teach a detector?', '带标签的框给检测器提供了什么信息？'),
      options:[pair('Where the object is and what it is','物体在哪里、是什么'),pair('Where the car should turn','汽车该在哪里转弯'),pair('How fast the sign is moving','标志移动的速度')],
      answer:0,explain:pair('The box marks the location. The label names the object inside.', '框标出位置，标签写明框里是什么。')
    },
    {
      q:pair('How could you test if the toy recognizes a person in a costume?', '怎样检验小模型能不能认出穿玩偶装的人？'),
      options:[pair('Show the same training image','再给它看训练用的同一张图'),pair('Show a new picture of a person in costume','给它看一张没见过的玩偶装图片'),pair('Count the training boxes','数一数画了多少训练框')],
      answer:1,explain:pair('A new picture shows whether the toy can use its clues on something unfamiliar.', '新图能检验小模型能否用学过的线索认出陌生的目标。')
    },
    {
      q:pair('Why did the planner sometimes make the car wait?', '为什么规划程序有时会让汽车等一等？'),
      options:[pair('It knew the rider’s thoughts','它知道骑车人在想什么'),pair('The crossing looked empty','路口看起来是空的'),pair('Two paths could meet too closely in time','双方可能几乎同时到达交会点')],
      answer:2,explain:pair('Planning compares where everyone might be next. Waiting can increase the gap.', '规划会比较大家下一刻可能在哪里。等一等可以留出更大的空隙。')
    },
    {
      q:pair('At Level 2, who watches the road and stays in charge?', '使用 2 级功能时，谁要观察路况并负责驾驶？'),
      options:[pair('The driver','驾驶员'),pair('The passenger','乘客'),pair('The cruise control','巡航系统')],
      answer:0,explain:pair('Level 2 can steer and manage speed together. The driver must keep paying attention.', '2 级功能能同时转向和控速。驾驶员仍要一直保持注意。')
    },
    {
      q:pair('Which robotaxi could use a Level 4 feature?', '哪种无人驾驶出租车可能使用 4 级功能？'),
      options:[pair('One that needs a passenger to take the wheel','需要乘客接管方向盘的车'),pair('One that can drive and handle problems within set limits','在规定条件下能自行驾驶和应对问题的车'),pair('One that must drive anywhere in every condition','必须能在任何地点、任何路况下驾驶的车')],
      answer:1,explain:pair('Within its design limits, the system drives and handles problems. Passengers do not have to take over.', '在规定范围和条件内，系统负责驾驶和应对问题。乘客无需接管。')
    },
    {
      q:pair('After one successful test, how can you check the system’s safety in more situations?', '一次测试顺利通过后，怎样检验系统在更多场景下的安全表现？'),
      options:[pair('Only count completed rides','只数完成的行程'),pair('Run more tests in the same sunshine','只在同样的晴天多跑几次'),pair('Test varied scenes and record close calls','测试多种路况，并记录差点碰上的情况')],
      answer:2,explain:pair('Testing different road users and conditions helps reveal weaknesses hidden by one good run.', '多换几种通行者和环境，可以发现一次顺利运行没暴露的问题。')
    }
  ];

  const mediaDialog=$('#driveMedia'), frameHost=$('#mediaFrame');
  const mediaLabels={
    photo:text('Enlarge photo','放大照片'),video:text('Play video','播放视频'),
    source:text('Photo and license ↗','照片和许可 ↗'), watch:text('Watch on YouTube ↗','在 YouTube 观看 ↗'),
    unavailable:text('The image did not load. Try the source link.', '图片加载失败。可以试试来源链接。'),
    player:text('Use CC for available captions. If playback stalls, try the YouTube link.', '可用 CC 按钮打开字幕。如果视频无法播放，可以试试 YouTube 链接。')
  };
  let openItem=null, openedBy=null;
  const mediaCards=gallery.map((item,index)=>{
    const card=document.createElement('article');
    card.className='drive-media-card';
    card.innerHTML=`<button type="button" class="media-preview" aria-describedby="mediaTitle${index}">
      <img loading="lazy" decoding="async" alt=""><span class="media-mark" aria-hidden="true">${item.yt?'▶':'⤢'}</span>
      </button><div class="media-copy"><h3 id="mediaTitle${index}"></h3><p class="media-summary"></p>
      <p class="media-credit" data-noread></p><p class="media-error" hidden></p><a class="media-link" target="_blank" rel="noopener"></a></div>`;
    const button=$('button',card), image=$('img',card);
    item.page ||= 'https://www.youtube.com/watch?v='+item.yt;
    item.creditText=pair(item.credit+' · '+item.license,item.credit+' · '+item.license);
    $('.media-link',card).href=item.page;
    image.src=item.src || 'https://i.ytimg.com/vi/'+item.yt+'/hqdefault.jpg';
    image.addEventListener('error',()=>{image.hidden=true;$('.media-error',card).hidden=false;});
    button.addEventListener('click',()=>openMedia(item,button));
    $('#driveGallery').append(card);
    return card;
  });
  function setMediaCopy() {
    mediaCards.forEach((card,index)=>{
      const item=gallery[index];
      $('button',card).setAttribute('aria-label',L(item.yt ? mediaLabels.video : mediaLabels.photo));
      $('h3',card).textContent=L(item);
      $('.media-summary',card).textContent=L(item.summary);
      $('.media-summary',card).hidden=!item.summary;
      $('.media-credit',card).textContent=L(item.creditText);
      $('.media-error',card).textContent=L(mediaLabels.unavailable);
      $('.media-link',card).textContent=L(item.yt ? mediaLabels.watch : mediaLabels.source);
    });
    if (!openItem) return;
    put('#mediaCaption',openItem);put('#mediaCredit',openItem.creditText);
    put('#mediaHelp',mediaLabels.player);
    put('#mediaImageError',mediaLabels.unavailable);
    put('#mediaSource',openItem.yt ? mediaLabels.watch : mediaLabels.source);
    if (openItem.yt) {
      const player=frameHost.firstElementChild;
      player.title=L(openItem);
      const lang=Lab.lang==='zh' ? 'zh-CN' : 'en';
      const query=new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0',hl:lang,cc_lang_pref:lang});
      const url='https://www.youtube-nocookie.com/embed/'+openItem.yt+'?'+query;
      if (player.src!==url) player.src=url;
    } else frameHost.firstElementChild.alt=L(openItem);
  }
  function openMedia(item,button) {
    openItem=item;openedBy=button;
    const media=document.createElement(item.yt?'iframe':'img');
    if (item.yt) {
      media.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      media.allowFullscreen=true;
      media.referrerPolicy='strict-origin-when-cross-origin';
    } else {
      media.src=item.src;
      media.addEventListener('error',()=>{media.hidden=true;show('#mediaImageError',true);});
    }
    frameHost.replaceChildren(media);
    show('#mediaHelp',Boolean(item.yt));show('#mediaImageError',false);
    $('#mediaSource').href=item.page;
    setMediaCopy();
    mediaDialog.showModal();
    focus('#closeMedia');
  }
  mediaDialog.addEventListener('close',()=>{
    frameHost.replaceChildren();
    openItem=null;
    openedBy?.focus({preventScroll:true});
    openedBy=null;
  });

  const toRows = items => items.flatMap(({en,zh})=>[[en,'en'],[zh,'zh']]);
  const staticWords=$$('.drive-skip,header.drive-hero [data-zh],#drive-main [data-zh]').map(el=>pair(el.textContent.trim(),el.dataset.zh));
  const accessible=$$('[data-zh-aria-label]',root).map(el=>[el,pair(el.getAttribute('aria-label'),el.dataset.zhAriaLabel)]);
  const mediaCaptions=gallery.map(({en,zh})=>pair(en,zh));
  const sectionNames=$$('[data-nav]',root).map(el=>pair(el.dataset.nav,el.dataset.navZh));
  const compoundWords=$$('[data-drive-combined],.drive-diagram li > div',root).flatMap(el=>{
    const parts=[...el.children];
    const en=parts.map(child=>child.textContent.trim()).join(' ');
    const zh=parts.map(child=>child.dataset.zh);
    return [pair(en,zh.join('')),pair(en,zh.join(' '))];
  });
  const footerText=pair('Computer science enrichment · AI and the Internet of Things','初中信息科技拓展 · 人工智能与物联网');
  const levelCaptions=levels.map(([name,role])=>[name,role])
    .map(([name,role])=>pair(name.en+' '+role.en,name.zh+role.zh));
  Lab.readAll(()=>toRows([...staticWords,...words,...mediaCaptions,...sectionNames,...compoundWords,...levelCaptions,
    ...accessible.map(([,name])=>name),footerText]));
  const format=(item,tokens)=>pair(...['en','zh'].map(lang=>item[lang].replace(/\{(\w+)\}/g,(_,key)=>tokens[key])));
  const quizPool=questions.flatMap(({q,options,answer,explain})=>[
    q,...options,explain,pair(Lab.UI.wrong.en+options[answer].en,Lab.UI.wrong.zh+options[answer].zh)
  ]);
  if (Lab.collectAll) Lab.registerPool(toRows([
    ...quizPool,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
    ...questions.map((_,i)=>format(Lab.UI.q,{n:i+1,t:questions.length})),
    ...Array.from({length:questions.length+1},(_,s)=>format(Lab.UI.done,{s,t:questions.length}))
  ]));
  const quiz=$('#quiz');
  const rounds=Lab.quiz(quiz,questions,{count:questions.length});
  const quizPrompt=$('.qtext',quiz);
  quizPrompt.tabIndex=-1;
  const quizFeedback=$('.feedback',quiz);
  quizFeedback.setAttribute('role','status');
  quizFeedback.classList.add('pline');
  $('.qnext',quiz).setAttribute('aria-describedby','quizExplanation');
  $('.explain',quiz).id='quizExplanation';
  quiz.addEventListener('click',e=>{
    if (e.target.closest('.opt')) {
      show('#quizRestart',true);
      focus('#quiz .qnext');
    }
    if (e.target.closest('.qnext')) {
      show('#quizRestart',$('.qprog div',quiz).style.width!=='0%');
      refreshQuizScore();
      focus('#quiz .qtext');
    }
  });
  $('#quizRestart').addEventListener('click',()=>{
    rounds.restart();
    show('#quizRestart',false);
    focus('#quiz .qtext');
  });
  Lab.ready(()=>{
    const footer=$('.lab-footer > p');
    if (footer) {
      footer.textContent=footerText.en;
      footer.dataset.zh=footerText.zh;
    }
  });
  function refreshQuizScore() {
    // The shared quiz omits the position counter from speech. Its finish screen uses a span instead.
    $('span[data-noread]',quizPrompt)?.removeAttribute('data-noread');
  }
  Lab.onLang(()=>{
    refreshQuizScore();
    accessible.forEach(([el,name])=>el.setAttribute('aria-label',L(name)));
    renderSensor(false);renderLabels();renderJunction();renderLevel();renderCase();setMediaCopy();
    if (document.documentElement.classList.contains('drive-preboot')) {
      window.LabPinyin?.refresh();
      document.documentElement.classList.remove('drive-preboot');
    }
  });
  renderSensor();prepareJunction();
})();
