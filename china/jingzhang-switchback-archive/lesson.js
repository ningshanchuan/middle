(function(){
  'use strict';
  const { $, $$, L } = Lab;
  const phrases = [];
  function pair(en,zh) {
    const item = {en,zh};
    phrases.push(item);
    return item;
  }
  const parts = s => Lab.paragraphClips && Lab.readMax && s.length > Lab.readMax(Lab.lang) ? Lab.paragraphClips(s,Lab.lang) : [s];
  const register = (el,s) => {
    el.dataset.readPara = JSON.stringify(s ? parts(s) : []);
    el.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
  };
  const put = (selector,value) => {
    const el = $(selector), s = L(value);
    if (el.dataset.readPara === JSON.stringify(parts(s))) return;
    el.textContent = s;
    register(el,s);
  };
  // The engine letters are visible inside the decorative SVG.
  pair('A','A'); pair('B','B');
  const fixed = $$('header.hero [data-zh], main [data-zh]').map(el=>[el,pair(el.dataset.en ?? el.textContent,el.dataset.zh)]);
  const press = (el,on)=>el.setAttribute('aria-pressed',String(on));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const steps = [
    [pair('1 · A leads','1 · A 在前面拉'),pair('A pulls. B pushes. Follow the gold line from the lower track into the station.','列车沿下方支线驶来。A 在前面拉，B 在车厢后面推。顺着金线看列车进站。')],
    [pair('2 · Stop beyond the fork','2 · 越过道岔，停车'),pair('The whole train is past the switch. The rails can now connect to the upper track.','两台机车都到了站内。整列车已越过道岔，现在可以扳动道岔，接通上方支线。')],
    [pair('3 · The switch moves','3 · 道岔转向'),pair('B’s lamp lights up. The train stands still as the gold line changes tracks.','金线已接通上方支线。另一端 B 的车灯亮了。列车还停在原处。')],
    [pair('4 · B leads','4 · B 在前面拉'),pair('B pulls toward the tunnel. A now pushes. The coach stays between them.','B 拉着列车反向驶过道岔，开往隧道。A 改在后面推，车厢还在两台机车之间。')],
    [pair('At the tunnel','抵达隧道口'),pair('B arrives first. Replay the trip and watch where the two routes meet.','B 先到隧道口。重播一次，看看两条线路在哪里交会。')]
  ];
  const names = {
    play:pair('Play','播放'),pause:pair('Pause','暂停'),again:pair('Restart','再看一次'),
    photo:pair('Reconstruction','复原示意'),plan:pair('Track plan · no scale','线路示意 · 无比例尺'),
    dateAlt:pair('The vertical inscription beside the name dates to autumn 1908.','站名右边的竖排小字是“光绪戊申秋季”。'),
    signAlt:pair('The station name above the middle arch reads from right to left.','中间拱门上方的站名从右向左读。'),
    peopleAlt:pair('A person stands with arms folded under the central arch.','中间拱门下有一人双臂交叉。'),
    railAlt:pair('Two rails and sleepers below the platform.','站台下方的一对钢轨和枕木。'),
    alt:pair('Three arches, seven people and a pair of rails at Qinglongqiao Station.','青龙桥站前有三座拱门，站台上有七个人，近处是一对钢轨。')
  };
  let t=0, target=100, playing=!motion.matches, plan=false, frame=0, last=0, visible=true;
  let priorStep = -1, priorPlay, priorLang;
  function paint() {
    window.drawTrip(t);
    const step = t<40 ? 0 : t<50 ? 1 : t<=60 ? 2 : t<100 ? 3 : 4;
    const value = Math.floor(t);
    if ($('#time').valueAsNumber !== value) $('#time').value = value;
    if ($('#percent').value !== value+'%') $('#percent').value = value+'%';
    if (priorStep===step && priorPlay===playing && priorLang===Lab.lang) return;
    priorStep=step;priorPlay=playing;priorLang=Lab.lang;
    put('#phase',steps[step][0]);
    put('#why',steps[step][1]);
    put('#play',playing?names.pause:t===100?names.again:names.play);
    $$('[data-stop]').forEach(b=>{
      const current = +b.dataset.stop===40 ? step===1 : +b.dataset.stop===56 ? step===2 : step===4;
      if(current) b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
  }
  function advance(now) {
    frame=0;
    if (!playing || !visible || document.hidden) return;
    if(last) t=Math.min(target,t+Math.min(80,now-last)/148);
    last=now;
    if(t>=target) playing=false;
    paint();
    if(playing) frame=requestAnimationFrame(advance);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last=0;
    if(playing && visible && !document.hidden) frame=requestAnimationFrame(advance);
    paint();
  }
  function view(next) {
    plan=next;
    $('#scene').classList.toggle('plan',plan);
    put('#stamp',plan?names.plan:names.photo);
    $$('[data-view]').forEach(b=>press(b,(b.dataset.view==='plan')===plan));
  }
  $$('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view==='plan'));
  function jump(value,run=false,end=100) {
    t=value; playing=run; target=end; schedule();
  }
  $('#play').onclick=()=>{
    if (t===100) jump(0,true);
    else jump(t,!playing,target>t ? target : 100);
  };
  $('#replay').onclick=()=>jump(0,true);
  $('#reset').onclick=()=>{view($('#scan').hidden);jump(0);};
  $$('[data-stop]').forEach(b=>b.onclick=()=>{
    const stop=+b.dataset.stop;
    if (motion.matches || !visible || t>=stop) jump(stop);
    else jump(t,true,stop);
  });
  motion.addEventListener('change',()=>{if(motion.matches) jump(t);});
  if(window.IntersectionObserver) new IntersectionObserver(([e])=>{
    visible=e.isIntersecting; schedule();
  }).observe($('#scene'));
  document.addEventListener('visibilitychange',schedule);

  // Preserve native arrow, Home and End keys. Pointer gestures are transactions:
  // release commits, while Escape, lost capture, scrolling or blur restore the snapshot.
  function drag(el,save,move,undo) {
    let gesture;
    function finish(e,cancel) {
      if (!gesture || (e.pointerId!=null && e.pointerId!==gesture.id)) return;
      const {id,before}=gesture;
      gesture=null;
      if (el.hasPointerCapture?.(id)) el.releasePointerCapture(id);
      if (cancel) undo(before);
    }
    el.addEventListener('pointerdown',e=>{
      if (gesture || el.disabled || e.button!==0 || e.isPrimary===false) return;
      e.preventDefault();
      gesture={id:e.pointerId,before:save(e)};
      el.setPointerCapture?.(e.pointerId);
      if (el instanceof HTMLInputElement) el.focus({preventScroll:true});
      move(e,gesture.before);
    });
    el.addEventListener('pointermove',e=>{if(gesture && e.pointerId===gesture.id) move(e,gesture.before);});
    el.addEventListener('pointerup',e=>finish(e,false));
    for (const event of ['pointercancel','lostpointercapture']) el.addEventListener(event,e=>finish(e,true));
    window.addEventListener('blur',e=>finish(e,true));
    window.addEventListener('keydown',e=>{if(e.key==='Escape') finish(e,true);});
    document.addEventListener('visibilitychange',e=>{if(document.hidden) finish(e,true);});
  }
  function range(id,read,save,undo) {
    const input = $(id);
    input.addEventListener('input',()=>read(input.valueAsNumber));
    drag(input,save,e=>{
      const rect=input.getBoundingClientRect();
      const f=Math.max(0,Math.min(1,(e.clientX-rect.left-8)/(rect.width-16)));
      const value=+input.min+Math.round(f*(input.max-input.min)/input.step)*input.step;
      read(value);
    },undo);
  }
  range('#time',v=>jump(v),()=>[t,playing,target],state=>jump(...state));

  const clues = [
    [pair('Read from right to left','从右向左读'),
     pair('The five large characters name Qinglongqiao Station. A tiny date runs down the right edge. Below is an older spelling of the name.','上排五个大字从右向左读作“青龙桥车站”。右边有一行小字，记着题字时间。下方是站名的旧式拼写。'),
     pair('The sign dates to autumn 1908. The album came out in 1909. Neither gives the exact day of the photograph.','1908 年是题字的年份，1909 年是图册出版的年份。单凭这两点，无法确定拍照的日子。'),
     .578,.473,5.5,.133,.086],
    [pair('Seven people on the platform','站台上的七个人'),
     pair('Seven people stand along the platform. Look at the person beneath the middle arch with folded arms.','七个人沿站台站开。留意中间拱门前那位双臂交叉的人。'),
     pair('We can describe a pose. Clothing and posture alone cannot tell us a person’s job or thoughts.','我们能描述一个人的姿势。只凭衣着和姿势，很难断定他的职业和想法。'),
     .586,.765,3.5,.069,.136],
    [pair('Steel beside the platform','站台边的钢轨'),
     pair('Two rails cross the lower right corner. Short supports run across them. These are sleepers, which hold the rails in place.','右下角有一对钢轨。轨下横着一根根枕木，用来固定钢轨。'),
     pair('The rails continue beyond the frame. This view cannot show the whole fork or a train reversing.','钢轨伸出了画面。这张照片没有拍下完整的道岔，也没有记录列车换向的过程。'),
     .81,.932,3,.25,.055],
    [pair('A station in a valley','山谷中的车站'),
     pair('Hills rise behind the station roof. Count the arches and trace the platform edge down to the rails.','站房背后是起伏的山岭。数一数拱门，再沿站台边缘找到钢轨。'),
     pair('The hills suggest why the route was difficult. A photograph alone gives no measured railway grade.','山势让我们想到修路的难处。只凭照片，无法量出铁路的坡度。'),
     .5,.5,1,0,0],
    [pair('The six characters that date the sign','标明题字时间的六个字'),
     pair('Read the tiny column from top to bottom. The last two characters mean “autumn.” The year name corresponds to 1908.','从上往下读，题字是“光绪戊申秋季”。“光绪戊申”指的是 1908 年。'),
     pair('This dates the lettering. The camera could have captured it later.','这是题字的时间。拍照时，站牌可能已挂了好一阵子。'),
     .6275,.464,16,.009,.034]
  ];
  let selected=0, zoom=5.5, date=3;
  function focusPrint() {
    const [title,detail,limit,x,y,,w,h]=clues[selected];
    put('#clue',title);put('#detail',detail);put('#limit',limit);
    $$('[data-detail]').forEach(b=>press(b,+b.dataset.detail===selected));
    $('#scan').alt=L(zoom===1 ? names.alt : [names.signAlt,names.peopleAlt,names.railAlt,names.alt,names.dateAlt][selected]);
    const shift = v=>Math.max(1-zoom,Math.min(0,.5-v*zoom));
    const percent = v=>v*100+'%';
    $('#scan').style.transform = 'translate('+percent(shift(x))+','+percent(shift(y))+') scale('+zoom+')';
    $('#frame').hidden = !w || zoom>1.5 || $('#scan').hidden;
    Object.assign($('#frame').style,{left:percent(shift(x)+(x-w/2)*zoom),top:percent(shift(y)+(y-h/2)*zoom),width:percent(w*zoom),height:percent(h*zoom)});
    $('#zoom').value=zoom;
    $('#power').value=zoom+'×';
    $('#zoom').setAttribute('aria-valuetext',zoom+'×');
  }
  $$('[data-detail]').forEach(b=>b.onclick=()=>{
    $('#scan').classList.remove('adjusting');
    selected=+b.dataset.detail; zoom=clues[selected][5];focusPrint();
  });
  $('#return-photo').onclick=()=>{
    const people=$('[data-detail="1"]');
    people.click();
    people.focus({preventScroll:true});
    $('.scan').scrollIntoView({block:'center'});
  };
  function magnify(v) {
    $('#scan').classList.add('adjusting');
    zoom=v;focusPrint();
  }
  range('#zoom',magnify,()=>zoom,magnify);
  const lost = ()=>{
    $('#missing').hidden=false;
    $('#scan').hidden=true; $('#frame').hidden=true;
    $('#zoom').disabled=true;
    $('.sample.print').hidden=true;
    $('.arches').hidden=true;
    $('.underground + .tiny').hidden=true;
    view(true);
    $('[data-view="photo"]').disabled=true;
  };
  $('#scan').onerror=lost;
  if($('#scan').complete && !$('#scan').naturalWidth) lost();
  const eras=[
    pair('Late in the Qing dynasty, work began on the Jingzhang Railway. Chief engineer Zhan Tianyou led the project. Chinese engineers and workers designed and built this main line.','清朝末年，京张铁路开工。总工程师詹天佑主持修建。中国工程技术人员和工人自主设计、修筑了这条干线铁路。'),
    pair('The first section reached Nankou from Fengtai. Ahead lay the steep mountain valley toward Badaling.','第一段从丰台修到了南口。前方就是通往八达岭的陡峭山谷。'),
    pair('The second section reached Kangzhuang by way of Qinglongqiao and Badaling. The station inscription also carries this year.','第二段从南口经青龙桥、八达岭修到了康庄。青龙桥站牌上的题字也写于这一年。'),
    pair('The last section linked Kangzhuang to Zhangjiakou. The whole railway opened. An album of Tongsheng Photo Studio’s photographs marked the occasion.','最后一段从康庄修到张家口。京张铁路全线通车。为纪念通车，同生照相馆的照片结集出版。')
  ];
  function timeline(i){
    date=i;
    const end=[0,1,3,4][date];
    $('.route').style.setProperty('--progress',end*20+'%');
    $$('.route span').forEach((el,n)=>el.classList.toggle('built',n<=end));
    $$('[data-date]').forEach(b=>press(b,+b.dataset.date===date));
    put('#era',eras[date]);
  }
  $$('[data-date]').forEach(b=>b.onclick=()=>timeline(+b.dataset.date));

  const results=[
    pair('The lines coincide. Equal runs and equal rises give equal grades.','两条线重合了。水平距离和升高的高度都相同，坡度也就相同。'),
    pair('The solid line is gentler. The same rise is spread over more horizontal distance.','实线更平缓。升高的高度相同，水平距离更长，所以坡度更小。'),
    pair('Double the horizontal run and the grade halves. Both routes still gain 18 m.','水平距离加倍，坡度就减半。两条线路仍然都升高 18 米。'),
    pair('Three times the run gives one third of the grade. The climb still gains 18 m.','水平距离变成三倍，坡度就变成原来的三分之一。升高的高度仍是 18 米。')
  ];
  let run=1200, voiceId=0, reading=false;
  function measure(v) {
    run=v;
    if(reading) {voiceId++;reading=false;Lab.stopSpeech();}
    const x=48+run*.16, grade=1800/run, value=+grade.toFixed(2)+'%';
    const unit=Lab.lang==='zh'?' 米':' m';
    $('#ramp').setAttribute('d','M48 172L'+x+' 28');
    $('#hill').setAttribute('d','M48 172L'+x+' 28V172Z');
    $('#projection').setAttribute('d','M'+x+' 28V172');
    $('#summit').setAttribute('cx',x);
    $('#handle').setAttribute('cx',x);
    $('#run').value=run;$('#distance').value=run+unit;
    $('#run').setAttribute('aria-valuetext',run+unit);
    $('#runCell').textContent=run+unit;
    $('#grade').textContent=value;
    $('#math').value='18 ÷ '+run+(1800*100%run===0?' = ':' ≈ ')+value;
    put('#effect',results[run===600?0:run===1200?2:run===1800?3:1]);
  }
  range('#run',measure,()=>run,measure);
  const graph=$('.graph');
  function graphX(e) {
    const point=graph.createSVGPoint();
    point.x=e.clientX; point.y=e.clientY;
    return point.matrixTransform(graph.getScreenCTM().inverse()).x;
  }
  // Keep the grip offset so a tap near the edge of the circle never changes the run.
  drag($('#handle'),e=>({start:graphX(e),run}), (e,before)=>{
    const next=before.run+Math.round((graphX(e)-before.start)/16)*100;
    measure(Math.min(1800,Math.max(600,next)));
  },before=>measure(before.run));
  $$('[data-length]').forEach(b=>b.onclick=()=>measure(+b.dataset.length));
  $('#hear').onclick=()=>{
    const id=++voiceId;
    const v=+((1800/run).toFixed(2));
    const words=Lab.lang==='zh'?'水平距离'+run+'米，升高十八米，平均坡度约为百分之'+v+'。':
      'Over '+run+' horizontal meters, the rise is 18 meters. The average grade is about '+v+' percent.';
    $('#noVoice').hidden=true;
    if(!window.speechSynthesis) {$('#noVoice').hidden=false;return;}
    reading=true;
    Lab.speak(words,{lang:Lab.lang,onend:ok=>{if(id===voiceId) {reading=false;$('#noVoice').hidden=!!ok;}}});
  };

  const pins=new Set();
  function renderPins(){
    $$('[data-pin]').forEach((b,i)=>{
      const on=pins.has(i);
      b.closest('article').classList.toggle('pinned',on);
      press(b,on);
      $('[data-entry="'+i+'"]').hidden=!on;
    });
    $('#hint').hidden=pins.size>0;
    $('#finding').hidden=pins.size!==3;
  }
  $$('[data-pin]').forEach((b,i)=>b.onclick=()=>{
    if(pins.has(i)) pins.delete(i); else pins.add(i);
    renderPins();
  });
  $('#clear').onclick=()=>{pins.clear();renderPins();};
  renderPins();
  Lab.onLang(()=>{
    if (!Lab.topic) document.title=L({en:'How trains reversed to climb at Qinglongqiao',zh:'列车怎样在青龙桥换向上山？'})+' · '+L(Lab.UI.home);
    fixed.forEach(([el,p])=>register(el,L(p)));
    $('#noVoice').hidden=true;
    view(plan);schedule();focusPrint();timeline(date);measure(run);
  });
  Lab.readAll(()=>phrases.flatMap(p=>parts(L(p)).map(s=>[s,Lab.lang])));

  const question = (...rows)=>{
    const [q,correct,b,c,explain]=rows.map(([en,zh])=>({en,zh}));
    return {q,options:[correct,b,c],answer:0,explain};
  };
  const quiz=[
    question(['Which sequence matches the Jingzhang Railway?','京张铁路的修建过程符合哪一项？'],
      ['Work began in 1905. The full line opened in 1909.','1905 年开工，1909 年全线通车。'],
      ['Work began in 1906. The full line opened in 1908.','1906 年开工，1908 年全线通车。'],
      ['Work began in 1908. The full line opened in 1909.','1908 年开工，1909 年全线通车。'],
      ['The project took four years. The railway reached Nankou in 1906 and Kangzhuang in 1908.','工程历时四年。1906 年修到南口，1908 年修到康庄。']),
    question(['Which journey used the full original line?','哪一段行程经过了原京张铁路全线？'],
      ['Fengtai in Beijing to Zhangjiakou in Hebei','从北京丰台到河北张家口'],
      ['Nankou to Qinglongqiao','从南口到青龙桥'],['Kangzhuang to Zhangjiakou','从康庄到张家口'],
      ['The whole route ran about 200 km. The other trips covered only parts of it.','全线长约 200 千米。另两段行程只经过其中一部分。']),
    question(['What dates to autumn 1908 on the station sign?','站牌上的“光绪戊申秋季”指什么时间？'],
      ['The inscription','题字时间'],['The publication of the album','图册出版时间'],['The opening of the full line','全线通车时间'],
      ['The inscription dates to autumn 1908. The album appeared in 1909. Its publication date cannot pinpoint the photo session.','题字写于 1908 年秋。图册在 1909 年出版。出版时间不能确定拍照的具体日期。']),
    question(['Which claim can you check in the station photograph alone?','单看站房照片，可以核实哪一项？'],
      ['Rails ran beside the platform.','站台旁有钢轨。'],['The train stopped for three minutes.','列车停了三分钟。'],['A switch connected two branches outside the frame.','画面外有道岔连接两条岔路。'],
      ['Look along the lower edge. The picture shows rails, but the junction and the trip are outside this view.','看照片下沿就能找到钢轨。道岔和行车过程都没有拍进这张照片。']),
    question(['A leads into the station. How does B leave first?','A 在前面进站，B 怎样才能先出站？'],
      ['Stop past the switch, change the route and reverse.','全车过岔后停稳，扳道岔，再反向驶出。'],
      ['Turn each car around on the platform.','在站台上把每节车厢转过来。'],
      ['Keep moving forward on the same track.','沿同一条轨道一直向前开。'],
      ['The engines exchange pulling and pushing jobs. The new switch position guides B onto the upper branch.','两台机车互换推拉任务。道岔接通上方支线，B 便在前面拉车上山。']),
    question(['Why could the switchback ease the climb?','折返线为什么能让爬坡更省力？'],
      ['The branches spread the climb over a longer horizontal run.','两段线路沿山坡伸展，增加了水平距离。'],
      ['Reversing made the train lighter.','换向减轻了列车的重量。'],['The stop lowered the mountain pass.','停车降低了山口的高度。'],
      ['For a given rise, more horizontal distance means a lower average grade. Changing direction alone has no such effect.','升高相同的高度，水平距离越长，平均坡度就越小。只改变行驶方向没有这个作用。']),
    question(['A model line rises 18 m over 900 horizontal meters. What is its average grade?','模型中，水平前进 900 米，升高 18 米。平均坡度是多少？'],
      ['2%','2%'],['0.2%','0.2%'],['5%','5%'],
      ['18 divided by 900 is 0.02. That is 2 meters up per 100 horizontal meters.','18 除以 900 得 0.02。也就是水平前进 100 米，升高 2 米。']),
    question(['What did the Badaling Tunnel let the train do?','八达岭隧道让列车能怎样穿过山岭？'],
      ['Pass through the ridge below its summit.','从山顶下方穿山而过。'],['Turn every car around underground.','在地下把每节车厢掉头。'],['Skip the entire climb from Nankou.','省去从南口开始的全部爬坡路段。'],
      ['The train first gained height on the hillside. It could then cross through the mountain without reaching the top.','列车先沿山坡爬到较高处，再从隧道穿山，不必爬到山顶。'])
  ];
  const host=$('#quiz');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  const prompt=$('.qtext',host),feedback=$('.feedback',host),exp=$('.explain',host),next=$('.qnext',host);
  feedback.setAttribute('role','status');
  prompt.tabIndex=exp.tabIndex=-1;
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) exp.focus();
    if(e.target===next) prompt.focus();
  });
  function readQuiz(){
    const number=prompt.firstElementChild;
    if(number){
      // Keep the counter and question separate so shuffling never creates new clips.
      const copy=prompt.cloneNode(true);
      copy.firstElementChild.remove();
      prompt.dataset.readPara=JSON.stringify([Lab.mixText(number),Lab.mixText(copy)].filter(Boolean));
      prompt.lang=Lab.lang;
    }
    $$('.opt',host).forEach(el=>register(el,Lab.mixText(el)));
    register(exp,Lab.mixText(exp));
    [next,feedback].forEach(el=>register(el,Lab.mixText(el)));
  }
  new MutationObserver(readQuiz).observe(host,{childList:true,subtree:true});
  readQuiz();
  const ui=Lab.UI;
  Lab.readAll(()=>[ui.right,ui.again,ui.nextQ].map(p=>[L(p),Lab.lang]));
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(()=>{
    const count=quiz.length;
    const texts=quiz.flatMap(({q,options,explain,answer},i)=>[
      L(q),...options.map(o=>L(o)),L(explain),L(ui.wrong)+L(options[answer]),
      L(ui.q).replace('{n}',i+1).replace('{t}',count)
    ]);
    for(let s=0;s<=count;s++) texts.push(L(ui.done).replace('{s}',s).replace('{t}',count));
    return [...new Set(texts)].flatMap(s=>parts(s).map(t=>[t,Lab.lang]));
  });
})();
