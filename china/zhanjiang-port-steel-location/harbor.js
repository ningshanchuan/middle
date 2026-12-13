(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({en, zh});
  const copy = {
    play: pair('Play','播放'), pause: pair('Pause','暂停'),
    inland: pair('Move mill inland','钢厂移到内陆'), port: pair('Move mill to port','钢厂移到港边'),
    nearby: pair('The belt reaches the mill yard. No railcar is needed.','输送带直达厂区料场，无需换装火车。'),
    rail: pair('The belt ends at kilometer 2. Load a railcar there (1), then unload at the mill (2).','输送带只到 2 千米处。在这里装车（1），到钢厂再卸车（2）。'),
    both: pair('Compare the port and inland sites. The port mill shortens both trips for this buyer.','比较港边和最远的内陆厂址。对这位客户来说，港边厂的两段路都更短。'),
    equal: pair('The buyer is midway between the two end sites. Deliveries from either end site cover the same distance. The middle mill is closest.','客户正好在两端厂址的中间。两端送货一样远，中间的钢厂离客户最近。'),
    trade: pair('Compare the two end sites. The port mill cuts the ore trip. The inland mill cuts the delivery trip.','比较两端的厂址。港边厂运矿石更近，内陆厂送钢材更近。'),
    local: pair('The mill and buyer share a turnoff. Only the side road remains.','钢厂和客户在同一个路口，只需走支路。'),
    east: pair('The truck heads inland to reach this buyer.','客户在钢厂的内陆一侧，货车继续往内陆开。'),
    west: pair('The truck heads back toward the port to reach this buyer.','客户比钢厂更靠近港口，货车要往港口方向开。'),
    farBuyer: pair('Move buyer inland','客户移到内陆'),
    nearBuyer: pair('Move buyer to port','客户移到港边'),
    error: pair('Audio is unavailable. The figures are shown above.','暂时无法播放语音，请查看上方数据。'),
    coast: pair('Port','港边'), middle: pair('Middle','中间'), far: pair('Inland','内陆'),
    restore: pair('Show full illustration','恢复全景')
  };
  const site = $('#site'), buyer = $('#buyer'), stage = $('#stage');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, time = 0, last = 0, frame = 0, visible = true;
  const set = (el, obj) => {
    const value = L(obj);
    if (el.getAttribute('data-read-para') === JSON.stringify([value])) return;
    el.textContent = value;
    el.dataset.readPara = JSON.stringify([value]);
  };
  const place = (el, x, y, flip=1) => el.setAttribute('transform', 'translate('+x+' '+y+') scale('+flip+' 1)');
  const init = (sel,n,draw) => {
    const root = $(sel);
    root.innerHTML = Array.from({length:n},(_,i) => draw(i)).join('');
    return [...root.children];
  };
  // Background layers are built once. Only the cargo, winch and a few highlights move.
  init('#skyline',53,i => {
    const h=12+(i*29%48), x=i*19;
    return '<g transform="translate('+x+' '+(253-h)+')"><rect width="20" height="'+h+'" fill="#354e69"/><path d="M5 8h4m3 0h3M3 15h5" stroke="#ffca84" stroke-width="2"/></g>';
  });
  const shine=init('#shine',12,i => '<path stroke="#ffcb8a" stroke-width="2.6" stroke-linecap="round" d="M0 0h'+(10+i*29%41)+'"/>');
  const steam=init('#steam',5,i => '<circle r="'+(8+i)+'"/>');
  const falling=init('#fallingOre',6,()=>'<path d="M-4 0L1 -5 5 -2 4 4 -2 4Z" fill="#ff9340" stroke="#743e2a" stroke-width="1.5"/>');
  const ore=init('#ore',7,() => '<path d="M-7 0L-4 -9 2 -12 8 -6 7 0Z" fill="#ff9041" stroke="#733723" stroke-width="2"/>');
  const parts = {};
  for (const id of ['birds','ship','hoist','grab','jawL','jawR','wire','wagon','lorry']) parts[id] = $('#'+id);
  const ease = f => { f=Math.min(1,Math.max(0,f)); return f*f*(3-2*f); };
  let millX=450, buyerX=850;
  function draw() {
    const t=time, p=(t/7+.1)%1;
    const lift=ease((p-.1)/.18)-ease((p-.82)/.18);
    const across=ease((p-.28)/.18)-ease((p-.61)/.21);
    const x=192+133*across, y=208-48*lift+13*across;
    place(parts.hoist,x,0);
    parts.wire.setAttribute('d','M-6 149L-3 '+y+'M6 149L3 '+y);
    place(parts.grab,0,y);
    const open=36*(ease((p-.48)/.06)-ease((p-.96)/.04));
    parts.jawL.setAttribute('transform','rotate('+open+')');
    parts.jawR.setAttribute('transform','rotate('+-open+')');
    falling.forEach((rock,i)=>{
      const f=(p-.50-i*.009)/.06;
      rock.style.display=f<0||f>1?'none':'';
      if(f>=0 && f<=1) place(rock,318+i*3,189+29*f*f);
    });
    place(parts.ship,0,1.8*Math.sin(t*1.5));
    place(parts.birds,38*Math.sin(t*.23),5*Math.cos(t*.4));
    shine.forEach((el,i) => {
      const px=i<7?31+((59*i)%220):410+((37*i)%94);
      place(el,px+9*Math.sin(i+t),i<7?345+30*i:506+12*(i-7));
      el.style.opacity=.38+.27*Math.cos(i*3+t*1.4);
    });
    steam.forEach((el,i)=>{
      const f=(i/5+t*.18)%1;
      place(el,-33+55*f,121-55*f);
      el.style.opacity=1-f;
    });
    ore.forEach((el,i)=>place(el,325+99*((i/7+t*.45)%1),250));
    if (millX>450) place(parts.wagon,436+(millX-503)*((t/5+.37)%1),294);
    // Trace the turnoff too, even when there is no main-road segment.
    const sign=Math.sign(buyerX-millX)||1, distance=Math.abs(buyerX-millX);
    const frac=(t/6+.3)%1;
    const along=ease(frac)*(distance+24);
    place(parts.lorry,millX+sign*Math.min(distance,along),374+Math.max(0,along-distance),sign);
    parts.lorry.style.opacity=Math.min(ease(frac/.08),ease((1-frac)/.08));
  }
  function tick(now){
    if(last) time+=Math.min(80,now-last)/1000;
    last=now;
    draw();
    frame=requestAnimationFrame(tick);
  }
  function syncPlay(){
    cancelAnimationFrame(frame);
    last=0;
    set($('#play'), playing?copy.pause:copy.play);
    $('#play').classList.toggle('still',!playing);
    draw();
    if(playing && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  $('#play').onclick=()=>{playing=!playing;syncPlay();};
  $('#replay').onclick=()=>{time=0;playing=true;syncPlay();};
  document.addEventListener('visibilitychange',syncPlay);
  motion.addEventListener('change',()=>{if(motion.matches){playing=false;syncPlay();}});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;syncPlay();}).observe(stage);

  const km = n => n + (Lab.lang==='zh'?' 千米':' km');
  const route = index => {
    const input=2+20*index, position=2+10*Number(buyer.value);
    return {input, position, belt:2, rail:input-2, output:Math.abs(position-input)+1, steps:index?2:0};
  };
  const names = [copy.coast,copy.middle,copy.far];
  const rows=init('#rows',3,()=>'<tr><th scope="row"><button type="button"></button></th><td data-noread><span></span><b class="bar"><i></i></b></td><td data-noread><span></span><b class="bar"><i></i></b></td><td data-noread></td><td></td></tr>');
  rows.forEach((row,i)=>$('button',row).onclick=()=>{site.value=i;update();});
  function update(){
    const index=Number(site.value);
    const {input,position,belt,rail,output,steps}=route(index);
    millX=450+200*index;
    buyerX=450+100*Number(buyer.value);
    place($('#mill'),millX,0);
    place($('#customer'),buyerX,0);
    $('#millDrag').style.left=millX/10+'%';
    $('#buyerDrag').style.left=buyerX/10+'%';
    $('#rail').style.display=index?'':'none';
    $('#markers').hidden=!index;
    $('#markers i:last-child').style.left=(millX-32)/10+'%';
    for(const line of ['#track','#railLine']) $(line).setAttribute('d','M412 254V294H'+(millX-34));
    $('#delivery').setAttribute('d','M'+millX+' 260V374H'+buyerX+'V398');
    $('#beltKm').textContent=km(belt);
    $('#railKm').textContent=km(rail);
    $('#railTrip').classList.toggle('unused',!rail);
    $('#truckKm').textContent=km(output);
    $('#siteKm').textContent=$('#inKm').textContent=km(input);
    $('#buyerKm').textContent=km(position);
    site.setAttribute('aria-valuetext',L(names[index])+' · '+km(input));
    buyer.setAttribute('aria-valuetext',km(position));
    $('#outKm').textContent=km(output);
    $('#steps').textContent=steps;
    set($('#coast'),position===2?copy.farBuyer:copy.nearBuyer);
    set($('#swap'),index?copy.port:copy.inland);
    set($('#why'),index?copy.rail:copy.nearby);
    set($('#deliveryNote'),position===input?copy.local:position>input?copy.east:copy.west);
    set($('#contrast'),position===22?copy.equal:position<22?copy.both:copy.trade);
    rows.forEach((row,i)=>{
      const r=route(i);
      const button=$('button',row);
      set(button,names[i]);
      button.setAttribute('aria-pressed',String(i===index));
      row.classList.toggle('active',i===index);
      row.setAttribute('aria-current',String(i===index));
      [r.input,r.output].forEach((v,j)=>{
        const cell=row.cells[j+1];
        $('span',cell).textContent=km(v);
        $('i',cell).style.width=(100*v/42)+'%';
      });
      row.cells[3].textContent=r.steps;
    });
    draw();
  }
  site.oninput=buyer.oninput=update;
  $('#swap').onclick=()=>{site.value=site.value==='0'?2:0;update();};
  $('#coast').onclick=()=>{buyer.value=buyer.value==='0'?4:0;update();};
  $('#coast').removeAttribute('data-zh');
  function showExample(position){
    site.value=0;buyer.value=position;update();
    $('#swap').focus({preventScroll:true});
    $('#move').scrollIntoView({block:'start'});
  }
  $('#try').onclick=e=>{e.preventDefault();showExample(0);};
  $('#example').onclick=()=>showExample(4);
  $('#reset').onclick=()=>{
    site.value=0;buyer.value=4;time=0;playing=!motion.matches;
    $('#speech').hidden=true;update();syncPlay();
  };
  const cars=init('#cars',40,()=>'<i></i>');
  const payload=$('#payload');
  // One pointer owns a preview. Keyboard input still uses the native range.
  let drag=null;
  function endDrag(commit){
    if(!drag) return;
    const {el,input,start,id}=drag;
    drag=null;
    if(el.hasPointerCapture(id)) el.releasePointerCapture(id);
    if(!commit){
      input.value=start;
      input===payload?loads():update();
    }
  }
  for(const [el,input] of [[$('#millDrag'),site],[$('#buyerDrag'),buyer],[site,site],[buyer,buyer],[payload,payload]]){
    const slide=e=>{
      if(drag?.id!==e.pointerId || drag.el!==el) return;
      const next=Math.max(0,Math.min(+input.max,Math.round(drag.origin+(e.clientX-drag.x)/drag.step)));
      if(+input.value!==next){
        input.value=next;
        input===payload?loads():update();
      }
    };
    el.onpointerdown=e=>{
      if(e.button!==0) return;
      e.preventDefault();
      if(drag) return;
      const range=el===input;
      const rect=(range?el:stage).getBoundingClientRect();
      const start=+input.value;
      drag={id:e.pointerId,el,input,start,origin:range?0:start,x:range?rect.left+8:e.clientX,
        step:(range?rect.width-16:rect.width*.4)/Number(input.max)};
      if(range) input.focus({preventScroll:true});
      el.setPointerCapture(e.pointerId);
      slide(e);
    };
    el.onpointermove=slide;
    el.onpointerup=e=>{if(drag?.id===e.pointerId) endDrag(true);};
    el.onlostpointercapture=el.onpointercancel=e=>{if(drag?.id===e.pointerId) endDrag(false);};
  }
  window.addEventListener('blur',()=>endDrag(false));
  document.addEventListener('visibilitychange',()=>{if(document.hidden) endDrag(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape') endDrag(false);});
  document.addEventListener('click',()=>endDrag(false),true);
  const tonnesPerCar=()=>[45,60,72,90][Number(payload.value)];
  function loads(){
    const amount=tonnesPerCar();
    const n=180000/amount, zh=Lab.lang==='zh';
    const tons=amount+(zh?' 吨':' tonnes');
    $('#tons').textContent=tons;
    payload.setAttribute('aria-valuetext',tons);
    cars.forEach((el,i)=>el.classList.toggle('full',i<n/100));
    $('#division').textContent='180,000 ÷ '+amount+' = '+n.toLocaleString('en-US')+(zh?' 节车皮':' railcars');
  }
  payload.oninput=loads;
  $('#loadReset').onclick=()=>{payload.value=1;loads();};
  function speakLive(message,box){
    const fail=()=>{box.hidden=false;set(box,copy.error);};
    box.hidden=true;
    if(!window.speechSynthesis) return fail();
    Lab.speak(L(message),{onend:ok=>{if(!ok)fail();}});
  }
  $('#hearLoad').onclick=()=>{
    const load=tonnesPerCar(), count=180000/load;
    speakLive(pair('At '+load+' tonnes each, 180,000 tonnes fills '+count+' railcars.',
      '每节车皮装'+load+'吨，十八万吨可以装满'+count+'节车皮。'),$('#loadSpeech'));
  };
  $('#hear').onclick=()=>{
    const {input,position,belt,rail,output,steps}=route(+site.value);
    const message=pair('Buyer at kilometer '+position+'. Ore travels '+input+' kilometers. '+belt+' by belt and '+rail+' by rail. Steel travels '+output+(output===1?' kilometer. ':' kilometers. ')+steps+' extra handling steps.',
      '客户路口在'+position+'千米处。矿石运输'+input+'千米。其中输送带'+belt+'千米，铁路'+rail+'千米。钢材运输'+output+'千米。额外装卸'+steps+'次。');
    speakLive(message,$('#speech'));
  };
  const historic=$('.history img');
  historic.onerror=()=>{
    historic.hidden=true;
    $('.history .fallback').hidden=false;
  };
  if(historic.complete&&!historic.naturalWidth) historic.onerror();
  const pins=$$('#evidence .pair figure').map(figure=>{
    const button=$('button',figure);
    const title=pair(button.textContent,button.dataset.zh);
    button.removeAttribute('data-zh');
    const render=()=>{
      const pinned=figure.classList.contains('pinned');
      button.setAttribute('aria-expanded',String(pinned));
      $('p',figure).hidden=!pinned;
      $('.ring',figure).hidden=!pinned;
      set(button,pinned?copy.restore:title);
    };
    button.onclick=()=>{figure.classList.toggle('pinned');render();};
    return {title,render};
  });
  const q=(en,zh,options,answer,why,reason)=>({
    q:pair(en,zh),options:options.map(o=>pair(...o)),answer,explain:pair(why,reason)
  });
  const questions=[
    q('Where did the Yuguang dock with its cargo of imported iron ore?','载着进口铁矿石的“裕光”轮停靠在哪里？',[
      ['At a container yard','在集装箱堆场'],['At a raw materials berth on Donghai Island','在东海岛的原料泊位'],['At the buyer’s warehouse','在客户的仓库'],['At a steel loading berth','在成品钢材装船泊位']
    ],1,'The report names Baosteel’s raw materials terminal on Donghai Island.','《湛江日报》的报道写明了东海岛宝钢原料码头。'),
    q('What makes this iron ore bulk cargo?','这批铁矿石为什么属于散货？',[
      ['It came from another country.','它来自国外。'],['It weighs more than steel.','它比钢材重。'],['It travels loose in the ship’s holds.','它散装在船舱里。'],['It arrives by sea.','它是从海上运来的。']
    ],2,'This ore is bulk cargo because it is loose in the ship’s holds. A ship can also carry goods packed in containers.','这批矿石散装在船舱里，所以属于散货。船也能运装在集装箱里的货物。'),
    q('Which path brings ore into the model port mill?','模型中，矿石沿哪条路线进入港边钢厂？',[
      ['Ship → belt → mill yard','货船 → 输送带 → 厂区料场'],['Ship → railcar → buyer','货船 → 火车 → 客户'],['Mill → truck → warehouse','钢厂 → 货车 → 仓库'],['Container yard → ship → mill','集装箱堆场 → 货船 → 钢厂']
    ],0,'The belt connects the unloading point to the nearby yard. The truck carries finished steel away.','输送带把卸船点和附近的料场连起来。货车运走的是成品钢材。'),
    q('Why does either inland site add two steps in the model?','模型中，两个内陆厂址为什么都多出两道装卸？',[
      ['A second ship crosses the bay.','要换另一艘船过海湾。'],['The steel passes two stores.','钢材经过两家商店。'],['The ore travels twice as far.','矿石的运距翻了一倍。'],['Workers load railcars and unload them at the mill.','工人先把矿石装上火车，到厂后再卸车。']
    ],3,'The rail trip adds handling at both ends. All three sites already require ship unloading.','铁路运输的两端各多一道装卸。三个方案原本都要卸船。'),
    q('The mill stays at kilometer 2. The buyer moves from 42 to 12. What changes?','钢厂留在 2 千米处。客户从 42 千米处移到 12 千米处。有什么变化？',[
      ['The ore trip shrinks by 30 km.','矿石少走 30 千米。'],['Steel delivery shrinks by 30 km.','钢材少走 30 千米。'],['The mill now needs railcars.','钢厂现在需要火车运矿。'],['Neither distance changes.','两段距离都不变。']
    ],1,'Steel delivery falls from 41 to 11 km. Ore still travels 2 km from the berth.','钢材的运距从 41 千米减到 11 千米。矿石从泊位到厂仍走 2 千米。'),
    q('Which evidence connects a berth to iron ore unloading?','哪条证据能把泊位和铁矿石卸船联系起来？',[
      ['A photo of red factory roofs','一张红色厂房屋顶的照片'],['A stack of sealed containers','一摞封好的集装箱'],['The operation and cargo in one report row','项目报告同一行的作业和货种'],['The length of a road on the model','模型里一条路的长度']
    ],2,'The central shore row pairs unloading with iron ore. A roof or container cannot identify the cargo.','中部岸线的一行同时列出卸船和铁矿石。只看屋顶或箱子，无法确定货种。'),
    q('Which caption belongs with Peng Zhenqiang’s photograph?','彭镇强拍摄的照片对应哪条题注？',[
      ['Zhanjiang Port container terminal','湛江港集装箱码头'],['Baosteel Zhanjiang steel base','宝钢湛江钢铁基地'],['Ore loading in Wisconsin','威斯康星州的矿石装船作业'],['Yuguang unloading at the ore berth','“裕光”轮在矿石泊位卸船']
    ],0,'The city feature credits Peng for the container terminal and Lang Shuchen for the steel base.','原报道注明，集装箱码头由彭镇强拍摄，钢铁基地由郎树臣拍摄。'),
    q('Which information would help compare total costs at two sites?','要比较两个厂址的总费用，哪组资料最有用？',[
      ['The number of windows in each photo','两张照片里的窗户数量'],['The time of sunset at the port','港口的日落时间'],['The warehouse roof color','仓库屋顶的颜色'],['Cargo weights, freight rates, handling fees and land prices','货物重量、运价、装卸费和地价']
    ],3,'A shorter trip can cost less. To work out the difference, check the cargo weights, freight rates, handling fees and land prices.','缩短运距可能省钱。要算出差多少，还得查货物重量、运价、装卸费和地价。')
  ];

  // Capture bilingual text before lab.js translates or adds pinyin.
  const fixed=$$('header.hero [data-zh],main [data-zh]').map(el=>({
    el,value:pair(el.dataset.en??el.textContent.trim(),el.dataset.zh)
  }));
  const texts=[...fixed.map(f=>f.value),...Object.values(copy),...pins.map(p=>p.title)];
  const rowsFor=items=>items.map(item=>[L(item),Lab.lang]);
  Lab.readAll(()=>rowsFor(texts));
  const quizTexts=questions.flatMap(item=>[item.q,...item.options,item.explain]);
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>rowsFor(quizTexts));
  }
  // The shared pinyin switch controls these extra geographic and technical readings.
  function annotateTerms(){
    if(Lab.lang!=='zh') return;
    const terms={'湛江':'Zhànjiāng','东海岛':'Dōnghǎi Dǎo','抓斗':'zhuā dǒu','钢卷':'gāng juǎn',
      '泊位':'bó wèi','靠泊':'kào bó','散货':'sǎn huò','船舱':'chuán cāng','溜槽':'liū cáo',
      '装卸':'zhuāng xiè','储罐':'chǔ guàn','彭镇强':'Péng Zhènqiáng','郎树臣':'Láng Shùchén'};
    const pattern=new RegExp('('+Object.keys(terms).join('|')+')','g');
    for(const {el} of fixed){
      if(!el.matches('p,figcaption,.credit') || el.children.length) continue;
      const parts=el.textContent.split(pattern);
      if(parts.length<2) continue;
      const seen=new Set();
      el.replaceChildren(...parts.map((part,i)=>{
        if(i%2===0||seen.has(part)) return part;
        seen.add(part);
        const ruby=document.createElement('ruby'),rt=document.createElement('rt');
        ruby.className='port-reading';
        rt.textContent=terms[part];
        ruby.append(part,rt);
        return ruby;
      }));
    }
  }
  Lab.ready(()=>{
    // The catalog filters upcoming pages until publication. Keep the breadcrumb usable in preview.
    if(!Lab.topic && $('.lab-nav .crumb')){
      const crumb=document.createElement('span');
      crumb.className='t';
      crumb.dataset.zh='/ 钢厂为什么建在港边？';
      crumb.textContent='/ Why Put a Steelworks Beside a Port?';
      $('.lab-nav .crumb').append(crumb);
    }
    const quiz=$('#quiz');
    Lab.quiz(quiz,questions);
    const prompt=$('.qtext',quiz);
    prompt.tabIndex=-1;
    $('.feedback',quiz).setAttribute('role','status');
    $('.explain',quiz).setAttribute('aria-live','polite');
    // The shared quiz hides Next as it replaces the options. Keep keyboard
    // readers at the new question, including the score and restart screens.
    quiz.addEventListener('click',e=>{
      if(e.target.closest('.qnext')) prompt.focus();
    });
    const ui=Lab.UI;
    const feedback=questions.map(({options,answer})=>pair(ui.wrong.en+options[answer].en,ui.wrong.zh+options[answer].zh));
    const format=(v,n)=>pair(...['en','zh'].map(lang=>v[lang].replace('{t}',questions.length).replace('{s}',n).replace('{n}',n)));
    Lab.readAll(()=>rowsFor([ui.right,ui.nextQ,ui.again,...feedback,
      ...questions.map((_,i)=>format(ui.q,i+1)),...Array.from({length:questions.length+1},(_,i)=>format(ui.done,i))]));
    const bindQuiz=()=>{
      for(const el of $$('#quiz .feedback,#quiz .qnext')){
        const text=Lab.mixText(el);
        if(text) el.dataset.readPara=JSON.stringify([text]);
        else delete el.dataset.readPara;
      }
      // Keep the counter and prompt as separate clips, regardless of shuffle order.
      delete prompt.dataset.readPara;
      const prefix=$('[data-noread]',prompt);
      if(prefix) prompt.dataset.readPara=JSON.stringify([Lab.mixText(prefix),...(Lab.readUnits(prompt)?.parts||[])]);
    };
    new MutationObserver(bindQuiz).observe($('#quiz'),{childList:true,subtree:true});
    // The shared pinyin control mounts asynchronously after Lab.ready.
    const nav=$('.lab-nav .wrap');
    if(nav){
      const labelPinyin=()=>{
        const button=$('.lab-py',nav);
        if(!button) return;
        button.setAttribute('aria-label','难字拼音');
        mounted.disconnect();
      };
      const mounted=new MutationObserver(labelPinyin);
      mounted.observe(nav,{childList:true});
      labelPinyin();
    }
    Lab.onLang(()=>{
      document.title=L(pair('Why Put a Steelworks Beside a Port?','钢厂为什么建在港边？'))+' · '+L(ui.home);
      for(const link of $$('.lab-nav .home,.lab-nav .crumb a')){
        const label=$('span',link);
        if(label) link.setAttribute('aria-label',label.textContent);
      }
      $('.lab-lang [data-lang=en]')?.setAttribute('aria-label',L(pair('English','英语')));
      for(const {el,value} of fixed) el.dataset.readPara=JSON.stringify([L(value)]);
      pins.forEach(p=>p.render());
      annotateTerms();
      for(const box of [$('#speech'),$('#loadSpeech')]) if(!box.hidden) set(box,copy.error);
      update();loads();syncPlay();bindQuiz();
    });
  });
})();
