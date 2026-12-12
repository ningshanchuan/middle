(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const texts = [];
  const t = (en, zh) => {
    const pair = {en, zh};
    texts.push(pair);
    return pair;
  };
  const staticNodes = $$('header [data-zh], main [data-zh]');
  staticNodes.forEach(el => {
    el.dataset.en ??= el.textContent.trim();
    t(el.dataset.en, el.dataset.zh);
  });
  function readable(el, value) {
    el.dataset.readPara = JSON.stringify([value]);
  }
  function show(el, pair) {
    const value = L(pair);
    if (el.dataset.readPara !== JSON.stringify([value])) {
      el.textContent = value;
      readable(el, value);
    }
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = {
    play:t('Play','播放'), pause:t('Pause','暂停'), replay:t('Replay','重播'),
    photo:t('See photo','看照片'), model:t('See model','看模型'),
    exhibit:t('Exhibition · Dec 3, 2019','展览照片 · 2019 年 12 月 3 日'),
    modelCaption:t('Assembly model','拼装示意'),
    photoAlt:t('A green Jiefang CA10 with a high cargo bed, round lamps and a red exhibition barrier.','展出的绿色解放牌 CA10 有高栏板货厢和圆车灯，车前有红色围栏。'),
    unavailable:t('The photograph could not load. The model and written observations are still available.','照片暂时无法加载。仍可查看模型和文字观察记录。'),
    photoNote:t('Look past the red barrier. The rounded fender curves over the front tire. The slider keeps your place in the model.','透过红色围栏看，弧形挡泥板罩着前轮。滑块保留了模型的拼装进度。')
  };
  const steps = [
    t('Start with the long frame between the wheels. Watch four groups of parts come together.','先看车轮之间长长的车架。看看四组部件怎样拼在一起。'),
    t('The frame supports the truck. Look for the space above the rear wheels for the cargo bed.','车架支撑着车身。后轮上方留出了安装货厢的空间。'),
    t('The bed holds the load. Jilin’s account gives the early trucks a capacity of four metric tons.','货厢用来装货。据吉林省地方志记载，早期卡车的载重量为 4 吨。'),
    t('The cab is where the driver sits. Look for the strip dividing the windshield.','驾驶室是驾驶员坐的地方。看看前挡风玻璃中间的隔条。'),
    t('The lamps light up beside the grille, the bars across the front. The first CA10 trucks rolled off in July 1956.','车头的两盏圆灯亮了。中间那排横条叫格栅。首批解放牌 CA10 在 1956 年 7 月下线。')
  ];
  const parts = [$('#frame'), $('#bed'), $('#cab'), $('#nose')];
  const jumps = $$('#jumps button');
  const offsets = [[-12,54],[-90,-92],[8,-130],[86,-65]];
  const pins = [[264,377],[216,282],[428,248],[718,392]];
  const pinLine = $('#pointer path'), pinDot = $('#pointer circle');
  const photo = $('#exhibit'), drawing = $('#drawing'), scrub = $('#assemblyTime');
  const state = {pos:reduce.matches ? 400 : 0, playing:false, photo:false, missing:false};
  let animation, lastTime, previousStage = -1, previousPercent = -1;
  function paint() {
    const pos = Math.floor(state.pos);
    const index = Math.floor(pos / 100);
    const focus = Math.max(0,index-1);
    parts.forEach((part,i) => {
      const f = Math.max(0, Math.min(1, pos/100-i));
      const lift = 1-f*f*(3-2*f);
      const [x,y] = offsets[i];
      part.setAttribute('transform', 'translate('+x*lift+' '+y*lift+')');
      part.setAttribute('opacity', i<=index ? 1 : .66);
      if (i===focus) {
        const px=pins[i][0]+x*lift, py=pins[i][1]+y*lift;
        pinLine.setAttribute('d','M144 604 L144 '+(py+66)+' L'+px+' '+py);
        pinDot.setAttribute('cx',px);
        pinDot.setAttribute('cy',py);
      }
    });
    scrub.value = pos;
    if (index !== previousStage) {
      previousStage = index;
      $('#headlights').setAttribute('opacity', index===4 ? 1 : 0);
      jumps.forEach((el,i) => {
        el.dataset.set = i<index ? 'yes' : 'no';
        if (i===focus && !state.photo) el.setAttribute('aria-current','step');
        else el.removeAttribute('aria-current');
      });
      show($('#partName'),jumps[focus].dataset);
      show($('#buildNote'), state.photo ? labels.photoNote : steps[index]);
    }
    const percent=Math.floor(pos/4);
    if (percent!==previousPercent) {
      previousPercent=percent;
      $('#partCount').textContent = percent+'% · '+index+'/4';
      scrub.setAttribute('aria-valuetext', Lab.lang==='zh' ? '已装好 '+index+' 组，共 4 组，进度 '+percent+'%' :
        index+' of 4 groups in place, '+percent+'%');
    }
  }
  function renderBuild() {
    previousStage = previousPercent = -1;
    paint();
    drawing.style.opacity = state.photo ? 0 : 1;
    $('#partName').hidden=state.photo;
    photo.style.opacity = state.missing ? 0 : 1;
    $('#blueprint').setAttribute('opacity', state.missing ? 1 : .88);
    photo.alt = state.photo ? L(labels.photoAlt) : '';
    show($('#viewName'), state.photo ? labels.exhibit : labels.modelCaption);
    show($('#play'), state.playing ? labels.pause : state.pos>=400 ? labels.replay : labels.play);
    show($('#compare'), state.photo ? labels.model : labels.photo);
    $('#compare').hidden = state.missing;
  }
  function stop() {
    cancelAnimationFrame(animation);
    state.playing = false;
  }
  function seek(pos, asPhoto=false) {
    stop();
    Object.assign(state,{pos,photo:asPhoto});
    renderBuild();
  }
  function tick(time) {
    const dt = Math.max(0,Math.min(60,time-lastTime));
    lastTime = time;
    state.pos = Math.min(400,state.pos + dt/21);
    if (state.pos>=400) return seek(400);
    if (!reduce.matches || Math.floor(state.pos/100)!==previousStage) paint();
    animation = requestAnimationFrame(tick);
  }
  function play() {
    if (state.playing) return seek(+scrub.value);
    if (state.pos>=400) state.pos=0;
    state.photo = false;
    state.playing = true;
    lastTime = performance.now();
    renderBuild();
    animation = requestAnimationFrame(tick);
  }
  $('#play').onclick = play;
  $('#reset').onclick = () => seek(0);
  // Keep native range keys. Pointer previews are reversible until release.
  let drag=null;
  function preview(e) {
    if (drag?.id!==e.pointerId) return;
    const rect=scrub.getBoundingClientRect();
    const ratio=(e.clientX-rect.left-10)/(rect.width-20);
    state.pos=Math.round(400*Math.max(0,Math.min(1,ratio)));
    paint();
    show($('#play'), state.pos===400 ? labels.replay : labels.play);
  }
  function cancelDrag(e) {
    if (!drag || (e?.pointerId!=null && e.pointerId!==drag.id)) return;
    const saved=drag;
    drag=null;
    if (scrub.hasPointerCapture(saved.id)) scrub.releasePointerCapture(saved.id);
    seek(saved.pos,saved.photo && !state.missing);
    if (saved.playing) play();
  }
  scrub.onpointerdown = e => {
    if (drag || !e.isPrimary || e.button!==0) return;
    e.preventDefault();
    drag={id:e.pointerId,...state};
    scrub.focus({preventScroll:true});
    scrub.setPointerCapture(e.pointerId);
    seek(state.pos);
    preview(e);
  };
  scrub.onpointermove=preview;
  scrub.onpointerup=e=>{
    if (e.pointerId!==drag?.id) return;
    preview(e);
    drag=null;
  };
  scrub.onpointercancel=scrub.onlostpointercapture=cancelDrag;
  scrub.onblur=cancelDrag;
  window.addEventListener('blur',cancelDrag);
  scrub.onkeydown=e=>{if(e.key==='Escape') cancelDrag();};
  scrub.oninput=()=>{if(!drag) seek(+scrub.value);};
  jumps.forEach(b => b.onclick = () => seek(+b.dataset.step*100));
  $('#compare').onclick = () => seek(state.pos,!state.photo);
  reduce.addEventListener('change', () => { if (reduce.matches && state.playing) seek(+scrub.value); });
  function missingPhoto() {
    state.missing = true;
    state.photo = false;
    photo.hidden = true;
    $('.lens').hidden = true;
    show($('#lensCaption'), labels.unavailable);
    renderBuild();
  }
  photo.onerror = missingPhoto;
  const detailPhoto=$('#detail');
  detailPhoto.onerror=missingPhoto;
  if ([photo,detailPhoto].some(img=>img.complete && !img.naturalWidth)) missingPhoto();

  if ('IntersectionObserver' in window && !reduce.matches) {
    $$('.fleet svg').forEach((truck,i) => truck.style.setProperty('--delay',(5-i%6)*85+Math.floor(i/6)*450+'ms'));
    const arrival=new IntersectionObserver(entries=>{
      if (entries.some(entry=>entry.isIntersecting)) {
        $('.fleet').classList.add('arrive');
        arrival.disconnect();
      }
    });
    arrival.observe($('.fleet'));
  }

  const trucks=$$('.fleet svg');
  let fleetSize=trucks.length;
  function loadFleet(n) {
    fleetSize=Math.min(trucks.length,Math.max(1,n));
    trucks.forEach((truck,i)=>truck.classList.toggle('idle',i>=fleetSize));
    $('#less').disabled=fleetSize===1;
    $('#more').disabled=$('#allTrucks').disabled=fleetSize===trucks.length;
    $('#load').textContent=Lab.lang==='zh'
      ? fleetSize+' 辆 × 4 吨 = '+fleetSize*4+' 吨'
      : fleetSize+' × 4 t = '+fleetSize*4+' t';
  }
  $('#less').onclick=()=>loadFleet(fleetSize-1);
  $('#more').onclick=()=>loadFleet(fleetSize+1);
  $('#allTrucks').onclick=()=>loadFleet(trucks.length);

  // A ticket always goes to the date given in its source, even if filed out of order.
  const dates = [
    t('In 1953, the groundbreaking ceremony marked the start of factory construction. Crews still had to build workshops and install machines.','1953 年，一汽举行奠基典礼，标志着建厂工程开始。接下来还要建厂房、装机器。'),
    t('Jilin’s account records a successful trial batch in July. Workers could now build a whole truck. Inspectors still needed to check its quality.','据吉林省地方志记载，七月首批车试制成功。装配线能造出整车了，质量还要检查。'),
    t('Hsu dates approval for regular CA10 production to October. About three months separate the first trucks and approval.','据 Hsu 的研究，一汽十月获准正式生产 CA10。首批车下线到获准投产，相隔约三个月。')
  ];
  const empty=t('Open slot','待放入'), prompt=t('Start with the trucks or go back to the building site.','可以先选“首批卡车下线”，也可以从建厂开始。');
  const tickets = [0,1,2].map(i => $('[data-event="'+i+'"]'));
  const names = tickets.map(b => t(b.dataset.en ?? b.textContent, b.dataset.zh));
  // The shared block reader also reads a whole timeline row as one clip.
  $$('.rail time').forEach((time,i)=>{
    for (const entry of [empty,names[i]]) {
      t(time.dataset.en+' '+entry.en,time.dataset.zh+entry.zh);
    }
  });
  const filed = new Set();
  function timeline() {
    $$('.rail li').forEach((item,i) => {
      const on = filed.has(i);
      item.classList.toggle('placed',on);
      tickets[i].setAttribute('aria-pressed',on);
      show($(':scope > span',item),on ? names[i] : empty);
    });
    $('#filed').textContent = filed.size+' / 3';
    show($('#dateNote'),filed.size ? dates[Array.from(filed).at(-1)] : prompt);
    $('#timelineDone').hidden=filed.size!==3;
  }
  tickets.forEach((b,i) => b.onclick = () => {
    if (filed.has(i)) filed.delete(i); else filed.add(i);
    timeline();
  });
  $('#clearTimeline').onclick = () => {filed.clear();timeline();};

  // Approximate latitudes from the shared place index, in north-to-south order.
  const cities=[
    t('Harbin, Heilongjiang · About 46° N. Harbin lies northeast of Changchun.','黑龙江哈尔滨 · 约北纬 46°。哈尔滨在长春的东北方向。'),
    t('Changchun, Jilin · About 44° N. FAW built the CA10 here.','吉林长春 · 约北纬 44°。一汽在这里制造解放牌 CA10。'),
    t('Shenyang, Liaoning · About 42° N. Shenyang lies southwest of Changchun.','辽宁沈阳 · 约北纬 42°。沈阳在长春的西南方向。')
  ];
  const cityButtons=$$('[data-city]');
  let city=1;
  function locate(i) {
    city=i;
    cityButtons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
    show($('#cityNote'),cities[city]);
  }
  cityButtons.forEach((b,i)=>b.onclick=()=>locate(i));

  const details = [{
    origin:'54% 26%',
    alt:t('The cab with its divided windshield and a small side window.','驾驶室的前挡风玻璃中间有隔条，侧面有一扇小窗。'),
    observation:t('A narrow strip divides the windshield. Light reflects in the glass. A photograph cannot tell us the temperature inside.','一道窄条把挡风玻璃分开，玻璃上有反光。光看照片，测不出驾驶室里的温度。'),
    title:t('A cramped, hot cab','驾驶室又小又热'),
    report:t('Hsu describes little room and too much heat around the driver. The cab is the enclosed space where the driver sits.','据 Hsu 记述，驾驶室空间小，里面又热。驾驶室就是驾驶员坐的那间小舱。'),
    hold:t('Drivers could face the same heat in every cab. Inspectors delayed approval because several problems needed attention.','照样生产，更多驾驶室也可能闷热。还有其他问题要处理，检查人员暂缓批准。'),
    sample:t('A strip divides the windshield in the December 3, 2019 exhibition photo. The photo cannot show how hot the cab felt.','这张展览照片摄于 2019 年 12 月 3 日。挡风玻璃中间有道隔条。照片看不出驾驶室里有多热。')
  },{
    origin:'82% 56%',
    alt:t('A grille with horizontal bars between two round headlights.','两盏圆车灯之间是带横条的格栅。'),
    observation:t('Count the horizontal bars between the headlights. The openings let air through. Their shape alone cannot show cooling performance.','数一数车灯之间的横条。空气能从空隙中通过。只看格栅形状，无法判断散热效果。'),
    title:t('Cooling trouble','散热不良'),
    report:t('A radiator helps carry heat away from the engine. Hsu reports that the early radiator could not release enough heat.','散热器帮助发动机散热。据 Hsu 记述，早期卡车的散热器不能及时散去热量。'),
    hold:t('Building more trucks could repeat the cooling problem. Inspectors delayed approval as this and other issues needed attention.','照样生产，散热问题可能反复出现。还有其他问题要处理，检查人员暂缓批准。'),
    sample:t('The December 3, 2019 exhibition photo shows bars across the grille. It cannot tell us how well the radiator worked.','这张展览照片摄于 2019 年 12 月 3 日。车头格栅上有一排横条。照片看不出散热器的实际效果。')
  }];
  const gateTitles = [
    t('July · First trucks complete','七月 · 首批卡车已下线'),
    t('Inspection · Approval delayed','检查 · 暂缓批准'),
    t('October · Production approved','十月 · 获准正式投产')
  ];
  const actions = [t('Send note to inspection','送交检查'),t('Open October record','翻到十月记录'),t('Return to July','回到七月')];
  const start=t('Send the selected issue to inspection. Watch how it affects the production decision.','把选中的问题送交检查。看看它怎样影响生产决定。');
  const finish=t('Hsu dates approval for regular CA10 production to October 15, 1956. The account gives no temperature readings.','据 Hsu 记述，一汽于 1956 年 10 月 15 日获准正式生产 CA10。文中没有列出实测温度。');
  const swap = [t('Use the grille detail','改用格栅细节'),t('Use the cab detail','改用驾驶室细节')];
  let issue = 0, gate = 0, example = 0;
  function sample() {
    show($('#sampleA'),details[example].sample);
    show($('#swapLabel'),swap[example]);
  }
  function inspect() {
    const d=details[issue];
    $('#detail').style.transformOrigin = d.origin;
    $('#detail').alt=L(d.alt);
    $$('#chooseDetail button').forEach((b,i) => b.setAttribute('aria-pressed',i===issue));
    show($('#observed'),d.observation);
    show($('#issueName'),d.title);
    show($('#reported'),d.report);
    const slip=$('#slip'), pocket=$('#filePocket'), panel=$('#gate');
    const moved=gate>0 && slip.parentElement!==pocket;
    const before=moved && slip.getBoundingClientRect();
    if (moved) pocket.append(slip);
    if (!gate && pocket.contains(slip)) panel.before(slip);
    panel.dataset.state=gate;
    show($('#gateTitle'),gateTitles[gate]);
    show($('#gateNote'),[start,d.hold,finish][gate]);
    show($('#advance'),actions[gate]);
    if (moved && !reduce.matches && slip.animate) {
      const offset=before.top-slip.getBoundingClientRect().top;
      slip.animate([{transform:'translateY('+offset+'px) rotate(-2deg)'},{transform:'none'}],
        {duration:400,easing:'ease-out'});
    }
    sample();
  }
  $$('#chooseDetail button').forEach((b,i) => b.onclick = () => {
    if (issue===i) return;
    issue=example=i;
    gate=0;
    inspect();
  });
  $('#advance').onclick = () => {gate=(gate+1)%3;inspect();};
  $('#undoGate').onclick = () => {issue=example=gate=0;inspect();};
  $('#swapLabel').onclick = () => {example=1-example;sample();};
  const draft=$('#draft'), hear=$('#speakDraft');
  const listen=t('Hear my label','听听我的展签'), silence=t('Stop reading','停止朗读');
  let utterance=null;
  function stopDraft() {
    if (!utterance) return;
    utterance=null;
    show(hear,listen);
    Lab.stopSpeech();
  }
  const drafts={en:'',zh:''};
  draft.oninput=() => {
    stopDraft();
    drafts[Lab.lang]=draft.value;
    hear.disabled=!draft.value.trim();
    $('#speechFail').hidden=true;
  };
  hear.onclick=() => {
    if (utterance) return stopDraft();
    $('#speechFail').hidden=true;
    const fail=()=> {utterance=null;show(hear,listen);$('#speechFail').hidden=false;};
    try {
      if (!window.speechSynthesis) return fail();
      const speech=new SpeechSynthesisUtterance(draft.value.trim());
      speech.lang=Lab.lang==='zh'?'zh-CN':'en-US';
      speech.onend=()=>{if (utterance===speech) {utterance=null;show(hear,listen);}};
      speech.onerror=e=> {
        if (utterance!==speech) return;
        if (['canceled','interrupted'].includes(e.error)) speech.onend();
        else fail();
      };
      Lab.stopSpeech();
      utterance=speech;
      show(hear,silence);
      speechSynthesis.speak(speech);
    } catch {fail();}
  };

  const question=(q,answer,a,b,explain)=>({q,options:[answer,a,b],answer:0,explain});
  const quiz=[
    question(t('Where did FAW build these trucks?','一汽在哪里制造这批卡车？'),
      t('Changchun, Jilin','吉林长春'),t('Harbin, Heilongjiang','黑龙江哈尔滨'),t('Shenyang, Liaoning','辽宁沈阳'),
      t('All three cities lie in Northeast China. FAW built the CA10 in Changchun, between the other two by latitude.','三座城市都在东北。一汽在长春制造 CA10。按纬度看，长春位于另外两座城市之间。')),
    question(t('Which sequence fits the First Five-Year Plan records?','“一五”时期，这三件事的先后顺序是什么？'),
      t('Groundbreaking, trial trucks, approval','奠基、试制、获准投产'),t('Trial trucks, approval, groundbreaking','试制、获准投产、奠基'),t('Groundbreaking, approval, trial trucks','奠基、获准投产、试制'),
      t('Construction began in 1953. Trucks rolled off in July 1956. Approval followed in October.','1953 年奠基。1956 年 7 月首批卡车下线，10 月获准正式生产。')),
    question(t('What happened on December 3, 2019?','2019 年 12 月 3 日发生了什么事？'),
      t('The photographer took the exhibition photo.','摄影者拍下了展览照片。'),t('FAW built its first CA10.','一汽造出了第一辆 CA10。'),t('FAW received production approval.','一汽获准正式生产。'),
      t('The photographer recorded a display on that day. Dating the truck itself requires another record.','摄影者在这一天拍下展品。要给这辆车确定出厂日期，还需要其他记录。')),
    question(t('What can the twelve-truck parade establish?','十二辆卡车上街报喜，能说明什么？'),
      t('Several working trucks already existed.','当时已有多辆能开动的卡车。'),t('Inspectors had approved regular production.','检查人员已批准正式生产。'),t('The factory built twelve trucks every day.','工厂每天制造十二辆卡车。'),
      t('A parade shows working vehicles. A daily rate needs output logs, and approval needs a dated decision.','车队说明车能开动。每天造多少车要查生产日志，是否获批要查审批记录。')),
    question(t('Why build a small pilot batch?','为什么要先试制少量卡车？'),
      t('To spot problems before repeating them','及早发现问题，避免问题反复出现'),t('To calculate national output','计算全国总产量'),t('To establish when the factory site opened','确定工厂奠基的日期'),
      t('The trial trucks exposed issues such as a hot cab. Making many more could spread the problem.','试制暴露出驾驶室闷热等问题。照样大量生产，更多车也可能有同样的问题。')),
    question(t('Which source reports poor cooling in the early trucks?','哪份资料记述了早期卡车散热不良？'),
      t('Hsu’s historical study','Hsu 的历史研究'),t('The grille in the 2019 photo','2019 年照片上的格栅'),t('The animated assembly model','拼装动画'),
      t('Hsu discusses the radiator. A photo shows visible features, while the model illustrates how parts fit.','Hsu 的研究提到散热器。照片展示外观，模型演示各部分怎样组合。')),
    question(t('Two accounts suggest different days in July. What can a careful caption say?','两份资料中的日期相差一天。怎样写展签更严谨？'),
      t('Both place the first trucks in July 1956.','两份资料都把首批车下线记在 1956 年 7 月。'),t('Both give July 13 as the exact day.','两份资料都明确写了 7 月 13 日。'),t('Neither account gives a month.','两份资料都没有写月份。'),
      t('The month agrees. For a specific day, name the account and explain the difference.','两份资料的月份一致。要写具体日期，应注明出处，说明差异。')),
    question(t('Which conclusion fits this factory case?','从一汽的案例中，可以得出哪个结论？'),
      t('Assembly and inspection played different roles.','装配和检查各有作用。'),t('Every factory took three months to gain approval.','所有工厂都花了三个月才获批。'),t('The parade shows China’s annual truck output.','车队显示了全国卡车年产量。'),
      t('Workers assembled trucks and inspectors considered quality. One case cannot establish a national total or universal timetable.','工人装配卡车，检查人员把关质量。一个案例无法说明全国总产量或所有工厂的进度。'))
  ];
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const rows = pairs => pairs.map(p => [L(p),Lab.lang]);
  const feedback=quiz.map(q => ({
    en:Lab.UI.wrong.en+q.options[q.answer].en,
    zh:Lab.UI.wrong.zh+q.options[q.answer].zh
  }));
  const quizLabels=[];
  for (const [template,first] of [[Lab.UI.q,1],[Lab.UI.done,0]]) {
    for (let i=first;i<=quiz.length;i++) {
      const fill=s=>s.replace('{t}',quiz.length).replace('{n}',i).replace('{s}',i);
      const label={en:fill(template.en),zh:fill(template.zh)};
      quizLabels.push(label);
      if (template===Lab.UI.done) {
        // The block reader strips the celebratory icon from the score line.
        quizLabels.push({en:label.en.replace(/^🎉\s*/,''),zh:label.zh.replace(/^🎉\s*/,'')});
      }
    }
  }
  Lab.readAll(()=>rows([...texts,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...feedback,...quizLabels]));
  // These paragraphs have separately readable links and a combined block.
  Lab.readAll(()=>$$('.credit,.related').flatMap(el=>Lab.blockTexts(el)));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(()=>rows(quiz.flatMap(q => [q.q,...q.options,q.explain])));
  }
  const feedbackBox=$('#quiz .feedback');
  feedbackBox.setAttribute('role','status');
  const quizText=$('#quiz .qtext'), explanation=$('#quiz .explain');
  function readQuizLabels() {
    const count=quizText.firstElementChild;
    // The runtime excludes the counter from the shuffled question's recording.
    if (count?.tagName==='SPAN') count.removeAttribute('data-noread');
    for (const el of [count,feedbackBox,$('#quiz .qnext')]) {
      if (!el) continue;
      const value=Lab.mixText(el);
      if (value) readable(el,value);
      else delete el.dataset.readPara;
    }
    // Keep the question separate from the variable counter.
    if (count?.tagName==='SMALL') {
      const value=Lab.mixText(quizText).slice(Lab.mixText(count).length).trim();
      readable(quizText,value);
    } else delete quizText.dataset.readPara;
  }
  new MutationObserver(readQuizLabels).observe($('#quiz'),{childList:true,subtree:true});
  readQuizLabels();
  quizText.tabIndex=explanation.tabIndex=-1;
  $('#quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt')) explanation.focus({preventScroll:true});
    if(e.target.closest('.qnext')) quizText.focus({preventScroll:true});
  });
  let first=true;
  Lab.onLang(()=>{
    if (!Lab.topic) document.title=L($('h1').dataset)+' · '+L(Lab.UI.home);
    $('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
    $('.lab-nav [data-lang=en]').setAttribute('aria-label',Lab.lang==='zh'?'切换到英语':'English');
    $('.lab-nav [data-lang=zh]').setAttribute('aria-label',Lab.lang==='zh'?'中文':'Switch to Chinese');
    const unit=$('.lab-footer > p');
    if (unit && Lab.topic) unit.textContent=Lab.lang==='zh'
      ? '统编《中国历史》八年级下册 · 工业化的起步与“一五”计划'
      : 'Chinese History · Grade 8, Volume 2 · Early industrialization and the First Five-Year Plan';
    staticNodes.forEach(el=>readable(el,Lab.lang==='zh'?el.dataset.zh:el.dataset.en));
    renderBuild();
    if (state.missing) show($('#lensCaption'),labels.unavailable);
    loadFleet(fleetSize);
    timeline();
    locate(city);
    inspect();
    draft.value=drafts[Lab.lang];
    draft.oninput();
    if (first && !reduce.matches) play();
    first=false;
  });
})();
