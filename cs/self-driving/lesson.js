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
      day: [text('Lidar · Clear', '激光雷达 · 晴天'), text('Turn the view. The dots trace cars, people, and buildings.', '转动视角。点阵勾出了汽车、行人和楼房的轮廓。'),
        text('Lidar measures how long light takes to bounce back. The dots form a 3D map.', '激光雷达用光脉冲的往返时间测距。这些点组成三维地图。')],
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
  const sensorIntro = text('Find the bike just left of the center line.', '在道路中线左侧找找自行车。');
  const pointCloud = text('A point cloud is a map made of dots. Each dot marks a laser return.', '点云是由许多点组成的地图。每个点代表一次激光回波。');
  const fogReplies = {
    clear:text('Look closely. Fog scatters light, so the rider’s outline fades. What will radar pick up?', '仔细看。雾把光散射开了，骑车人的轮廓变淡了。毫米波雷达还能发现什么？'),
    faint:text('You spotted it! Fog scatters light and blurs the rider’s outline. Try another sensor.', '猜对了！雾会散射光线，让骑车人的轮廓变模糊。试试别的传感器。')
  };
  const degree = Array.from({length:13}, (_,i) => {
    const angle=i*10-60;
    return angle===0 ? text('Straight ahead','正前方') : text(
      Math.abs(angle)+'° '+(angle<0 ? 'left' : 'right'),
      '向'+(angle<0 ? '左' : '右')+Math.abs(angle)+' 度'
    );
  });
  let sensor = 'camera', condition = 'day', angle = 0, fogGuess = null, justGuessed = false;
  const triedSensors = new Set();
  const cameraFrames = Object.fromEntries(['day','fog','night'].map(weather => {
    const image = document.createElement('canvas');
    image.width = 768;
    image.height = 480;
    V.camera(image.getContext('2d'),weather);
    return [weather,image];
  }));
  let streetFrame = 0;
  function paintSensor(reveal = false) {
    cancelAnimationFrame(streetFrame);
    if (reveal && !motion.matches) {
      const start = performance.now();
      function fade(t) {
        const mix = Math.min(1,(t-start)/520);
        street.drawImage(cameraFrames.day,0,0);
        street.globalAlpha = mix * (2-mix);
        street.drawImage(cameraFrames.fog,0,0);
        street.globalAlpha = 1;
        if (mix < 1) streetFrame = requestAnimationFrame(fade);
      }
      streetFrame = requestAnimationFrame(fade);
    } else if (sensor === 'camera') street.drawImage(cameraFrames[condition],0,0);
    else V[sensor](street,condition,angle);
  }
  function renderSensor(reveal = false, paint = true) {
    const [tag, caption, explanation] = views[sensor][condition];
    const active = Boolean(fogGuess);
    if (paint) paintSensor(reveal);
    put('#streetTag',tag);
    put('#streetCaption',active ? caption : sensorIntro);
    put('#sensorFeedback',justGuessed ? fogReplies[fogGuess] : explanation);
    put('#lidarAngle',degree[(angle+60)/10]);
    put('#lidarHelp',pointCloud);
    $('#lidarRotate').setAttribute('aria-valuetext',L(degree[(angle+60)/10]));
    show('#sensorQuestion',!active);show('#fogGuess',!active);
    show('#sensorControls',active);show('#sensorFeedback',active);
    show('#lidarControl',active && sensor==='lidar');
    show('#lidarHelp',active && sensor==='lidar');
    show('#fusionNote',triedSensors.size===3);
    show('#toLabels',active);show('#sensorReset',active);
    pressed(Object.keys(views),sensor);pressed(['day','fog','night'],condition);
  }
  $('#lidarRotate').addEventListener('input',e => {
    angle=Number(e.target.value);
    renderSensor();
  });

  /* A nearest-example classifier with hand-authored features for each illustration. */
  const names = {
    person:text('Person','行人'), bike:text('Bike','自行车'),
    car:text('Car','汽车'), sign:text('Stop sign','停车标志')
  };
  const samples = [
    {type:'person',variant:true,x:343,y:377,k:1.55,box:[308,223,77,157],features:[.41,.47],choices:['person','bike']},
    {type:'sign',variant:true,x:413,y:365,k:1.45,box:[376,229,74,143],features:[.32,.70],choices:['car','sign']},
    {type:'person',x:308,y:376,k:1.52,box:[274,241,73,138],features:[.75,.24],choices:['person','sign']},
    {type:'bike',x:387,y:379,k:1.53,box:[319,244,134,139],features:[.36,.38],choices:['bike','car']},
    {type:'car',x:403,y:361,k:1.54,box:[301,264,203,103],features:[.30,.80],choices:['bike','car']}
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
    intro:text('Who’s hiding in the mascot suit?', '吉祥物服装里是谁？'),
    guess:text('Will the program recognize the person under the costume?', '程序能认出玩偶装里的人吗？'),
    caption:text('Look at the figure in the middle with round ears.', '看画面中间那个戴着圆耳朵头套的人。'),
    old:text('Before adding your examples', '加入你的样本之前'),
    guessedPerson:text('You know it’s a person. The round shapes remind the program of a bike.', '你看得出里面是人。程序却把圆圆的轮廓当成了自行车的线索。'),
    guessedOther:text('You caught the mix-up! The program sees round shapes and guesses bike.', '你猜到它会认错！程序看到圆圆的轮廓，就猜是自行车。'),
    oldWhy:text('Object detection finds and names things in a picture. This model names what’s inside a preset box.', '目标检测就是在图中找出物体并说出它是什么。这里的模型只给预设框内的物体分类。'),
    start:text('Teach it with examples', '用样本教它'),
    drag:text('Drag corner to corner, or use the guide box.', '从一个角拖到对角，也可以用参考框。'),
    choose:text('Now choose a label for your box.', '现在给框里的物体选个标签。'),
    tight:text('Try a box around the whole object. The guide box can help.', '试着把整个物体框进去。也可以用参考框。'),
    saved:text('Example saved! The program can now compare new pictures with this example.', '样本保存了！程序现在能用这个样本来比较新图片。'),
    model:text('Each picture has preset shape and color clues. Your box shows which object you’re labeling.', '每张图的形状和颜色线索已预先设定。你画的框标出要贴标签的物体。'),
    wrong:text('Look again at what’s inside the box. Try a different label.', '再看看框里的物体，试试另一个标签。'),
    next:text('Next example', '下一个样本'),
    retest:text('Test the new detector', '测试新检测器'),
    seeSign:text('Check the stickered sign', '看看贴了贴纸的标志'),
    seeCostume:text('Check the costume again', '再看看穿玩偶装的人'),
    newTitle:[text('The costume test image', '玩偶装测试图'),text('The stickered sign test image', '贴纸标志测试图')],
    resultDetail:text('★ Two test pictures, two matches! Real detectors need many more tests.', '★ 两张测试图都猜对了！真正的检测器还需要更多测试。'),
    extraDone:text('★ You labeled five pictures. The program still gets both test pictures right.', '★ 你标完了五张图。程序还是能猜对两张测试图。'),
    signCaption:text('Look for the octagon behind the stickers.', '透过贴纸，找找八边形的轮廓。'),
    check:text('Peek at the sticker test', '先看看贴纸测试')
  };
  const sampleTitles = [
    text('Under the costume', '玩偶装里面'),text('Behind the stickers', '贴纸下面'),
    text('On the sidewalk', '人行道上'),text('Two wheels', '两个轮子'),text('Parked by the curb', '停在路边')
  ];
  const sampleCaptions = [
    text('Box the mascot, from ears to feet.', '把吉祥物从耳朵到脚都框进去。'),
    text('Box the stickered sign and its pole.', '把贴了贴纸的标志牌和杆子一起框进去。'),
    text('Box the person standing on the sidewalk.', '框出站在人行道上的人。'),
    text('Box the bicycle and both wheels.', '框出自行车，两个车轮都要框进去。'),
    text('Box the large car by the curb.', '框出路边那辆大汽车。')
  ];
  const sampleProgress = samples.map((_,i)=>i<firstBatchSize
    ? text('Training image '+(i+1)+' of 2','训练图 '+(i+1)+' / 2')
    : text('Bonus image '+(i-firstBatchSize+1)+' of 3','挑战图 '+(i-firstBatchSize+1)+' / 3'));
  const detects = Object.fromEntries(Object.entries(names).map(([k,n])=>[k,{
    before:text('Guess before training: ' + n.en + '.', '训练前猜的是：' + n.zh + '。'),
    after:text('Guess after training: ' + n.en + '.', '训练后猜的是：' + n.zh + '。')
  }]));
  const scoreText=Array.from({length:3},(_,i)=>({
    before:text('Before · '+i+' of 2 matched','训练前 · 答对 '+i+' / 2 张'),
    after:text('After · '+i+' of 2 matched','训练后 · 答对 '+i+' / 2 张')
  }));
  const labeller = canvas('#labelCanvas'), stage = $('#drawStage'), layer = $('#boxLayer');
  let labelPhase='intro', sampleIndex=0, testIndex=0, labels=[], box=null, drag=null, labelHint=null, detectorGuess=null;
  const labelButtons = $$('#labelNames button');
  const lastSample = () => sampleIndex===(sampleIndex<firstBatchSize ? firstBatchSize : samples.length)-1;
  function outline(rect, style='') {
    if (!rect) { layer.replaceChildren();return; }
    const el=layer.firstElementChild || document.createElement('span');
    el.className='draw-box ' + style;
    const [x,y,w,h]=rect;
    Object.assign(el.style,{left:x/7.68+'%',top:y/4.8+'%',width:w/7.68+'%',height:h/4.8+'%'});
    if (!el.isConnected) layer.append(el);
  }
  function renderLabels() {
    const training=labelPhase==='train', after=labelPhase==='after', before=labelPhase==='before';
    const tested=after || before;
    const sample=training ? samples[sampleIndex] : tests[testIndex];
    const saved=training && Boolean(labels[sampleIndex]);
    const examples=after ? seed.concat(labels) : seed;
    const prediction=tested ? predict(sample,examples) : null;
    const matches=prediction===sample.type;
    const tag=tested ? scoreText[tests.filter(t=>predict(t,examples)===t.type).length][labelPhase] : views.camera.day[0];
    V.camera(labeller,'day',sample);
    outline(tested ? sample.box : box, saved || matches ? 'matched' : tested ? 'test' : '');
    stage.classList.toggle('is-drawing',training && !saved);
    put('#labelTag',training ? sampleProgress[sampleIndex] : tag);
    put('#labelCaption',training ? sampleCaptions[sampleIndex] : testIndex ? labelCopy.signCaption : labelCopy.caption);
    put('#labelTitle',training ? sampleTitles[sampleIndex] : tested ? labelCopy.newTitle[testIndex] : labelCopy.intro);
    const prompt=before ? testIndex ? labelCopy.old : detectorGuess==='person' ? labelCopy.guessedPerson : labelCopy.guessedOther
      : after ? labels.length===samples.length ? labelCopy.extraDone : labelCopy.resultDetail : labelCopy.guess;
    put('#labelPrompt',training ? (saved ? null : box ? labelCopy.choose : labelCopy.drag) : prompt);
    show('#labelStart',labelPhase==='intro');
    show('#autoBox',training && !saved && !box);show('#labelNames',training && Boolean(box) && !saved);
    show('#undoBox',training && Boolean(box) && !saved);
    if (training) labelButtons.forEach(button => {
      button.hidden=!sample.choices.includes(button.dataset.action.slice(6));
    });
    show('#boxTag',saved || tested);
    put('#boxTag',saved ? names[sample.type] : names[prediction]);
    show('#labelExtra',after && labels.length<samples.length);
    show('#labelCompare',tested && !after);
    if (before) put('#labelCompare',testIndex ? labelCopy.seeCostume : labelCopy.check);
    show('#labelResult',Boolean(labelHint || tested));show('#labelDetail',tested || saved);
    put('#labelMessage',tested ? detects[prediction][labelPhase] : labelHint);
    if (before) put('#labelDetail',labelCopy.oldWhy);
    if (after) put('#labelDetail',detects[predict(sample,seed)].before);
    if (saved) put('#labelDetail',labelCopy.model);
    show('#labelAdvance',tested || saved);show('#labelReset',labelPhase!=='intro');
    if (tested || saved) {
      put('#labelAdvance',after ? (testIndex ? labelCopy.seeCostume : labelCopy.seeSign)
        : before ? labelCopy.start : lastSample() ? labelCopy.retest : labelCopy.next);
    }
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
    box=fits ? drawn : null;
    labelHint=box ? null : labelCopy.tight;
    renderLabels();
  });
  function cancelBox(e) {if(drag?.id===e.pointerId){drag=null;outline(box);}}
  stage.addEventListener('pointercancel',cancelBox);
  stage.addEventListener('lostpointercapture',cancelBox);
  function advanceLabels() {
    if (labelPhase==='before') {
      labelPhase='train';testIndex=0;
    } else if (labelPhase==='after') testIndex=1-testIndex;
    else if (lastSample()) { labelPhase='after';testIndex=0; }
    else sampleIndex++;
    box=null;labelHint=null;renderLabels();
    focus(labelPhase==='train' ? '#autoBox' : '#labelAdvance');
  }

  /* Same geometry for the junction display and the planner's clearance checks. */
  const crossing = {
    bike:{start:4,speed:3.5,radius:.48,title:text('The cyclist rolls up', '骑车人接近路口'),caption:text('The mint car and the cyclist are both headed for the gold cross.', '薄荷绿汽车和骑车人都朝金色十字靠近。')},
    person:{start:5.3,speed:1.85,radius:.38,title:text('A pedestrian steps out', '行人迈步过街'),caption:text('The pedestrian walks down the crossing, toward the mint car’s path.', '行人沿过街通道向下走，将经过薄荷绿汽车的路线。')},
    car:{start:17.7,speed:-2.65,radius:1.06,title:text('A car approaches from below', '下方开来一辆汽车'),caption:text('The tan car approaches from the bottom. Watch where the paths meet.', '浅棕色汽车从下方驶来。看看两辆车的路线在哪里相交。')}
  };
  const turnText = {
    guess:text('Who will reach the gold cross first?', '谁会先到金色十字？'),
    choseRider:text('You called it! The cyclist reaches the cross first.', '猜对了！骑车人先到达十字。'),
    choseCar:text('The cyclist gets there first! They start much closer to the cross.', '骑车人先到！因为骑车人的起点离十字近得多。'),
    near:text('Near miss in this model.', '模拟中差点碰上。'),
    conflict:text('The model predicts a collision.', '模型预测会发生碰撞。'),
    clear:text('Clear crossing in this model.', '模拟中顺利通过。'),
    wait:text('The car waited for the other person or vehicle to pass. The gap grew.', '汽车等对方先过去，空隙就变大了。'),
    now:text('The crossing looked clear at first. Both paths soon came close.', '一开始路口是空的。两条路线很快就接近了。'),
    tight:text('The planner would hold the car here. It found no start time that met your target.', '规划程序会让车留在原地。它找不到能达到目标间距的出发时间。'),
    met:text('Target gap met.', '达到目标间距。'),
    enough:text('There’s already enough space in this test.', '这次测试已经有足够的空隙。'),
    model:text('The car checks whether the crossing is clear at the start.', '汽车只检查出发时路口有没有人或车。'),
    predict:text('Follow the dashed paths. Will the car need to wait?', '沿着虚线看看。汽车这次需要等吗？'),
    run:text('Watch the two paths meet at the crossing.', '看看两条路线怎样在路口相遇。'),
    overlap:text('Predicted overlap', '预测位置重叠'),
    closest:text('The small rings show the sizes used by this model.', '小圆圈表示模型中车辆和通行者的大小。'),
    stopped:text('The solid shapes stop early. Dashed rings mark the predicted overlap.', '实心图形提前停下。虚线圆圈标出预测中重叠的位置。'),
    readyCar:text('Your pick: car first. Run the test to check.', '你猜汽车先到。运行测试，验证一下。'),
    readyRider:text('Your pick: cyclist first. Run the test to check.', '你猜骑车人先到。运行测试，验证一下。'),
    tryAgain:text('Change a rule or road scene, then run it again.', '换个规则或路况，再运行一次。'),
    view:text('Model junction','模拟路口'),
    replay:text('Closest moment','距离最近时'),
    paused:text('Replay stopped','回放已停止'),
    blocked:text('No route met the target','没有路线达到目标间距'),
    blockedView:text('The car stays back while the other road user passes.', '汽车留在原地，让对方先过。')
  };
  const margins=[1,2,3,4].map(n=>text(n+' m',n+' 米'));
  const meterValues=Array.from({length:81},(_,i)=>{
    const shown = (i / 10).toFixed(1);
    return text('Closest gap: '+shown+' m','最近时的空隙：'+shown+' 米');
  });
  const marginScale = text('About one big step per meter.', '1 米大约是跨一大步的距离。');
  const junction=canvas('#junctionCanvas');
  const checked = new Set();
  const origin=2.8, crossX=14, crossY=10.5, end=26, speed=4.4, egoRadius=.95;
  const driveTime=(end-origin)/speed;
  let road='bike', rule='now', margin=2, crossingGuess=null, result=null, animation=0, running=false, finished=false;
  let time=0, hasRun=false, guessRevealed=false;
  const motionAt=(actor,t)=>actor.start+actor.speed*t;
  const egoAt=(t,wait)=>origin+Math.max(0,Math.min(driveTime,t-wait))*speed;
  function closestGap(actor,wait) {
    let best={gap:Infinity};
    const endTime=wait+driveTime;
    const steps=Math.ceil(endTime*60);
    for (let i=0;i<=steps;i++) {
      const t=endTime*i/steps, egoX=egoAt(t,wait), actorY=motionAt(actor,t);
      const gap=Math.hypot(egoX-crossX,actorY-crossY)-egoRadius-actor.radius;
      if (gap<best.gap) best={gap,t,egoX,actorY};
    }
    return best;
  }
  function plan(actor) {
    let wait=0;
    // A current-position check only asks if the shared crossing is already occupied.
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
      egoX:egoAt(time,result?.wait || 0),actorY:motionAt(actor,time),
      type:road,direction:Math.sign(actor.speed),paths:rule==='ahead',egoRadius,actorRadius:actor.radius,
      closest:finished && !result.blocked ? result.closest : null,
      target:rule==='ahead' && $('#junctionMore').open ? margin : 0
    });
  }
  function renderJunction() {
    const actor=crossing[road], gap=result?.closest.gap;
    paintJunction();
    put('#junctionTag',finished ? result.blocked ? turnText.blocked : gap<=0 ? turnText.paused : turnText.replay : turnText.view);
    put('#junctionTitle',actor.title);
    put('#junctionCaption',finished ? result.blocked ? turnText.blockedView : gap<=0 ? turnText.stopped : turnText.closest : actor.caption);
    put('#junctionPrompt',!crossingGuess ? turnText.guess : !hasRun ? crossingGuess==='car' ? turnText.readyCar : turnText.readyRider
      : finished ? turnText.tryAgain : rule==='ahead' ? turnText.predict : turnText.model);
    put('#marginValue',margins[margin-1]);
    put('#marginHelp',marginScale);
    $('#margin').setAttribute('aria-valuetext',L(margins[margin-1]));
    show('#junctionGuess',!crossingGuess);
    show('#junctionTools',hasRun);show('#junctionActions',Boolean(crossingGuess));
    show('#marginControl',rule==='ahead');show('#marginHelp',rule==='ahead');show('#junctionResult',Boolean(crossingGuess));
    show('#gapMeter',finished && !result.blocked);show('#junctionStar',checked.size===3 && rule==='ahead');show('#driveLoop',hasRun);
    $('#runJunction').setAttribute('aria-disabled',String(running));
    if (crossingGuess) {
      put('#junctionMessage',finished ? (result.blocked ? turnText.blocked : gap<=0 ? turnText.conflict : gap<1 ? turnText.near : turnText.clear)
        : running ? turnText.run : null);
      show('#junctionResult',running || finished);
      put('#junctionDetail',finished
        ? (guessRevealed ? crossingGuess==='rider' ? turnText.choseRider : turnText.choseCar
          : rule==='now' ? gap<1 ? turnText.now : turnText.enough
          : result.blocked ? turnText.tight : result.wait>0 ? turnText.wait : turnText.enough)
        : null);
    }
    show('#junctionGoal',finished && (guessRevealed || rule==='ahead' && !result.blocked));
    put('#junctionGoal',guessRevealed ? turnText.now : turnText.met);
    show('#junctionNextHint',finished && rule==='now' && gap<1);
    if (finished && !result.blocked) {
      put('#gapReadout',gap<0 ? turnText.overlap : meterValues[Math.round(gap*10)]);
      $('#gapFill').style.width=Math.round(Math.max(0,Math.min(1,gap/5))*100)+'%';
    }
    pressed(['look-now','look-ahead'],'look-'+rule);
    pressed(['cross-bike','cross-person','cross-car'],'cross-'+road);
  }
  function stopReplay() {
    cancelAnimationFrame(animation);
    running=false;finished=false;result=null;time=0;guessRevealed=false;
  }
  function runJunction() {
    if (running) return;
    stopReplay();
    const actor=crossing[road];
    result=plan(actor);
    if (result.blocked) {
      finished=true;
      renderJunction();
      return;
    }
    running=true;renderJunction();
    let duration=result.closest.t;
    if (result.closest.gap<=0) {
      // Pause while there's still visible space, then mark the predicted conflict.
      for (let t=0;t<result.closest.t;t+=1/60) {
        const distance=Math.hypot(egoAt(t,result.wait)-crossX,motionAt(actor,t)-crossY);
        if (distance<egoRadius+actor.radius+.65) {duration=t;break;}
      }
    }
    const endReplay=()=>{
      time=duration;
      running=false;finished=true;guessRevealed=!hasRun;hasRun=true;
      if (rule==='ahead' && result.closest.gap>=margin) checked.add(road);
      renderJunction();
    };
    if (motion.matches) {endReplay();return;}
    const start=performance.now();
    function frame(now) {
      time=Math.min(duration,(now-start)/580);
      if (motion.matches || time>=duration) {endReplay();return;}
      paintJunction();animation=requestAnimationFrame(frame);
    }
    animation=requestAnimationFrame(frame);
  }
  $('#margin').addEventListener('input',e=>{
    margin=Number(e.target.value);checked.clear();stopReplay();renderJunction();
  });
  $('#junctionMore').addEventListener('toggle',paintJunction);

  /* Responsibility and design choices */
  const levels=[
    [text('Level 0','0 级'),text('The person drives.', '人负责开车。'),text('Example: a lane departure warning.', '例子：车道偏离警报。'),text('The feature can warn or act briefly. The driver controls the car.', '功能可以报警或短暂介入，驾驶员负责操控汽车。')],
    [text('Level 1','1 级'),text('The person drives. One control gets help.', '人负责开车，系统辅助一项操作。'),text('Example: adaptive cruise control.', '例子：自适应巡航。'),text('It can manage speed. The driver still steers and watches the road.', '系统可以控速，驾驶员仍要转向并观察路况。')],
    [text('Level 2','2 级'),text('The person keeps watch and stays in charge.', '驾驶员持续观察，始终负责驾驶。'),text('Example: lane centering plus adaptive cruise control.', '例子：车道居中加自适应巡航。'),text('The system can steer and manage speed together. The driver must keep paying attention.', '系统可以同时转向和控速。驾驶员必须一直保持注意。')],
    [text('Level 3','3 级'),text('The system drives. The driver must be ready to take over.', '系统开车。驾驶员要随时准备接管。'),text('Example: Germany’s DRIVE PILOT works on approved roads under specific conditions.', '例子：德国的 DRIVE PILOT 在获准道路上满足特定条件时可用。'),text('Take over when asked or if the system clearly fails.', '系统发出请求或明显发生故障时，驾驶员需要接管。')],
    [text('Level 4','4 级'),text('The system drives within set limits.', '系统在规定范围和条件内驾驶。'),text('Example: Waymo robotaxis within their operating zones and conditions.', '例子：在指定区域和条件下运行的 Waymo 无人驾驶出租车。'),text('Riders can stay passengers. The system can bring the car to a stop when needed.', '乘客无需接管。需要时，系统可以让车停下来。')],
    [text('Level 5','5 级'),text('The system would drive wherever a person could drive.', '凡是人能开车的地方，系统都能开。'),text('Imagine one system that handles busy city streets and remote roads.', '想象同一套系统既能走繁忙的市区街道，也能走偏远的道路。'),text('It would cover all road conditions a human driver could handle.', '它要能应对人类驾驶员能处理的各种路况。')]
  ];
  const levelIntro=text('Your ride home', '回家路上');
  const levelSeat=text('The front seat is empty. Imagine you’re in the back.', '前排座位是空的。想象你正坐在后排。');
  const levelCompare=[text('Compare with Level 2','对比 2 级'),text('Compare with Level 4','对比 4 级')];
  const levelAnswers={
    human:text('That’s closer to Level 3. In this Level 4 ride, the system handles problems.', '需要人接管更像是 3 级。这趟车使用的是 4 级功能，由系统处理问题。'),
    system:text('Exactly! This is Level 4. The system handles problems within its operating limits.', '猜对了！这是 4 级。在规定的运行范围和条件内，系统自行处理问题。')
  };
  let level=4, levelPick=null, showLevelReply=false;
  function renderLevel() {
    const [name,role,example,why]=levels[level];
    put('#levelNumber',levelPick ? name : levelIntro);put('#levelValue',name);put('#levelRole',levelPick ? role : levelSeat);
    put('#levelExample',example);put('#levelWhy',why);
    put('#levelCompare',levelCompare[Number(level===2)]);
    put('#levelReply',levelAnswers[levelPick]);
    show('#levelGuess',!levelPick);show('#levelQuestion',!levelPick);show('#levelControls',Boolean(levelPick));
    show('#levelReply',showLevelReply);
    $('#levelSlider').value=level;$('#levelSlider').setAttribute('aria-valuetext',L(name));
    $('#levelStage').dataset.driver=!levelPick ? 'unknown' : level===3 ? 'ready' : level>=4 ? 'car' : 'person';
  }
  function setLevel(value) {level=value;showLevelReply=false;renderLevel();}
  function guessLevel(choice) {level=4;levelPick=choice;showLevelReply=true;renderLevel();focus('#levelCompare');}
  $('#levelSlider').addEventListener('input',e=>setLevel(Number(e.target.value)));
  const cases=[
    {key:'wave',title:text('What does the wave mean?', '挥手是什么意思？'),
      q:text('After a game, someone at the curb waves. What should the car do?', '比赛散场后，路边有人挥手。汽车该怎么办？'),
      options:[text('Wait and check', '先等一等，看看情况'),text('Go on the wave', '看到挥手就走')],
      outcome:[text('The car stays put.', '汽车留在原地。'),text('The car starts moving.', '汽车开始向前移动。')],
      reply:[text('Good call. The person could be greeting a friend. They might also step into the road.', '判断得好。对方可能在跟朋友打招呼，也可能正要过街。'),
        text('A wave can mean many things. The car needs more clues before going.', '挥手可能有好几种意思。汽车应该先看看还有哪些线索。')]},
    {key:'privacy',title:text('The camera catches faces', '摄像头拍到了人脸'),
      q:text('A team wants to study missed detections. What should it keep?', '团队想研究漏检。录像该保留哪些？'),
      options:[text('Every clip forever', '永久保存所有片段'),text('Needed clips with faces blurred', '保留必要片段，模糊人脸')],
      outcome:[text('All faces stay visible.', '录像里的人脸仍然清晰可见。'),text('The saved clips hide faces.', '保存的片段模糊了人脸。')],
      reply:[text('More footage may help debugging. Keeping it all also exposes people’s faces and travel patterns.', '更多录像可能有助于查错，也会暴露更多人的面孔和出行规律。'),
        text('That gives the team examples to study and makes people harder to identify.', '这样既留下可供研究的样本，也让人更难被认出来。')]},
    {key:'evidence',title:text('Is one good ride enough?', '一次顺利就够了吗？'),
      q:text('A robotaxi crosses safely on a sunny day. How could its team learn more?', '无人驾驶出租车在晴天顺利通过路口。团队接下来怎么了解更多？'),
      options:[text('More varied tests', '多试几种路况'),text('The same clip again', '再看一遍同一段录像')],
      outcome:[text('New test scenes appear.', '画面出现了新的测试路况。'),text('The sunny scene repeats.', '还是同一个晴天场景。')],
      reply:[text('Try different light, weather, and road users. Record near misses as well as crashes.', '试试不同光线、天气和通行者。除了碰撞，也记录差点碰上的情况。'),
        text('Rewatching can explain one run. New cases help show where the system might struggle.', '回放能解释这一次。换些情境，才能发现系统在哪些地方容易出问题。')]}
  ];
  const nextCard=text('Next card →','下一张 →');
  const replayCards=text('Play the cards again ↺','再玩一轮 ↺');
  const caseProgress=cases.map((_,i)=>text('Card '+(i+1)+' of '+cases.length,'第 '+(i+1)+' 张，共 '+cases.length+' 张'));
  let caseIndex=0, casePick=null;
  const caseDone=new Set();
  function renderCase() {
    const c=cases[caseIndex];
    $('#caseArt').dataset.case=c.key;
    $('#caseArt').dataset.choice=casePick!=null ? String(casePick) : '';
    put('#caseProgress',caseProgress[caseIndex]);
    put('#caseTitle',c.title);put('#caseQuestion',c.q);
    put('[data-action="case-0"]',c.options[0]);put('[data-action="case-1"]',c.options[1]);
    [...$('#caseChoices').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(casePick===i)));
    show('#caseResult',casePick!=null);show('#caseNext',casePick!=null);
    show('#caseReset',caseDone.size>0);
    show('#crossingTip',caseDone.has(0));
    show('#caseStar',caseDone.size===cases.length);
    put('#caseNext',caseIndex===cases.length-1 ? replayCards : nextCard);
    if(casePick!=null) {
      put('#caseMessage',c.outcome[casePick]);
      put('#caseOutcome',c.reply[casePick]);
    }
  }

  const actions={
    'fog-clear':()=>guessFog('clear'),'fog-faint':()=>guessFog('faint'),
    'sensor-reset':()=>{
      sensor='camera';condition='day';angle=0;$('#lidarRotate').value=0;
      fogGuess=null;justGuessed=false;triedSensors.clear();$('#sensorWeather').open=false;
      renderSensor();focus('[data-action="fog-clear"]');
    },
    'test-person':()=>testDetector('person'),'test-other':()=>testDetector('other'),
    'auto-box':()=>{
      box=samples[sampleIndex].box;labelHint=null;renderLabels();
      focus('#labelNames button:not([hidden])');
    },
    'undo-box':()=>{box=null;labelHint=null;renderLabels();focus('#autoBox');},
    'label-extra':()=>{
      labelPhase='train';sampleIndex=firstBatchSize;box=null;labelHint=null;renderLabels();focus('#autoBox');
    },
    'label-advance':advanceLabels,
    'label-compare':()=>{testIndex=1-testIndex;renderLabels();},
    'label-reset':()=>{
      labelPhase='intro';sampleIndex=0;testIndex=0;box=null;drag=null;labelHint=null;labels=[];
      renderLabels();focus('[data-action="test-person"]');
    },
    'guess-car':()=>guessCrossing('car'),'guess-rider':()=>guessCrossing('rider'),
    'look-now':()=>setRule('now'),'look-ahead':()=>setRule('ahead'),
    'run-junction':runJunction,
    'reset-junction':()=>{
      stopReplay();crossingGuess=null;road='bike';rule='now';margin=2;checked.clear();hasRun=false;
      $('#margin').value=margin;$('#junctionTools details').open=false;
      renderJunction();focus('[data-action="guess-car"]');
    },
    'level-human':()=>guessLevel('human'),'level-system':()=>guessLevel('system'),
    'level-compare':()=>setLevel(level===2?4:2),
    'level-reset':()=>{
      level=4;levelPick=null;showLevelReply=false;$('#levelMore').open=false;
      renderLevel();focus('[data-action="level-human"]');
    },
    'case-0':()=>chooseCase(0),'case-1':()=>chooseCase(1),
    'case-next':()=>{caseIndex=(caseIndex+1)%cases.length;casePick=null;renderCase();focus('[data-action="case-0"]');},
    'case-reset':()=>{caseIndex=0;casePick=null;caseDone.clear();renderCase();focus('[data-action="case-0"]');},
    'media-close':()=>$('#driveMedia').close()
  };
  function guessFog(guess) {
    fogGuess=guess;condition='fog';justGuessed=true;triedSensors.add(sensor);
    renderSensor(true);focus('[data-action="radar"]');
  }
  function guessCrossing(guess) {
    crossingGuess=guess;renderJunction();focus('#runJunction');
  }
  function testDetector(guess) {
    detectorGuess=guess;labelPhase='before';renderLabels();focus('#labelAdvance');
  }
  function setRule(value) {
    if (rule===value) return;
    stopReplay();rule=value;renderJunction();
  }
  function chooseCase(index) {casePick=index;caseDone.add(caseIndex);renderCase();}
  root.addEventListener('click',e=>{
    const id=e.target.closest('button[data-action]')?.dataset.action;
    if (!id) return;
    if (Object.hasOwn(actions,id)) actions[id]();
    else if (Object.hasOwn(views,id)) {
      sensor=id;triedSensors.add(id);justGuessed=false;renderSensor();
    } else if (['day','fog','night'].includes(id)) {
      condition=id;justGuessed=false;renderSensor();
    } else if (id.startsWith('label-')) {
      if (id.slice(6)===samples[sampleIndex].type) {
        labels[sampleIndex]={type:id.slice(6),features:samples[sampleIndex].features};
        labelHint=labelCopy.saved;
      } else labelHint=labelCopy.wrong;
      renderLabels();
      if (labels[sampleIndex]) focus('#labelAdvance');
    } else if (id.startsWith('cross-')) {
      const nextRoad=id.slice(6);
      if (nextRoad===road) return;
      stopReplay();road=nextRoad;renderJunction();
    }
  });

  const gallery=[
    {
      en:'San Francisco. Can you spot the sensor pod above this Waymo’s windshield?',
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
      en:'Watch the car build a picture of the street.',
      zh:'看看汽车怎样在电脑里画出街景。',
      credit:'Waymo',license:'YouTube',
      summary:text('The car combines sensor clues to track people and cars. Then it plans where to go.', '汽车汇合传感器的线索，判断行人和车辆的位置及动向。接着，它规划行驶路线。')
    },
    {
      type:'youtube',yt:'h1qcPlHbFI4',
      en:'Spot the empty driver’s seat in this 2022 clip.',
      zh:'在这段 2022 年的影像里，找找空着的驾驶座。',
      credit:'Baidu Inc.',license:'YouTube',
      summary:text('Baidu shows an Apollo Go ride in Wuhan. Watch how the passengers sit back.', '百度展示了一次武汉萝卜快跑的乘车过程。看看乘客怎样坐在座位上。')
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
      answer:1,explain:pair('Within its design limits, the system drives and handles problems. Passengers can stay passengers.', '在规定范围和条件内，系统负责驾驶和应对问题。乘客无需接管。')
    },
    {
      q:pair('What would give a better safety picture after one good test?', '一次测试顺利通过后，怎样进一步了解安全表现？'),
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
      <p class="media-credit"></p><p class="media-error" hidden></p><a class="media-link" target="_blank" rel="noopener"></a></div>`;
    const button=$('button',card), image=$('img',card);
    item.page ||= 'https://www.youtube.com/watch?v='+item.yt;
    item.creditText=text(item.credit+' · '+item.license,item.credit+' · '+item.license);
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
  const compoundWords=$$('[data-drive-combined]',root).map(el=>pair(
    el.textContent.trim().replace(/\s+/g,' '),
    [...el.children].map(child=>child.dataset.zh).join(' ')
  ));
  const footerText=pair('Computer science enrichment · AI and the Internet of Things','初中信息科技拓展 · 人工智能与物联网');
  const levelCaptions=[[levelIntro,levelSeat],...levels.map(([name,role])=>[name,role])]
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
    renderSensor(false,false);renderLabels();renderJunction();renderLevel();renderCase();setMediaCopy();
  });
  paintSensor();
})();
