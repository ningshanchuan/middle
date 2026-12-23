/* Local exhibit: the photograph, guide and lens share normalized coordinates. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fixed = [];
  const P = (en, zh) => { const p = {en, zh}; fixed.push(p); return p; };
  const L = p => p[Lab.lang === 'zh' ? 'zh' : 'en'];
  const features = [
    {label:P('Top · 開','上 · 開'), title:P('開 · kai · open','開（开）· kāi'), text:P('The raised strokes at the top form 開. The outer rim frames the inscription.','上方凸起的笔画组成“開”字。钱币外缘有凸起的轮廓。'), x:.50,y:.28},
    {label:P('Bottom · 元','下 · 元'), title:P('元 · yuan · beginning','元 · yuán'), text:P('元 lies below the hole. Read it after 開 in the usual inscription order.','“元”在方孔下方。按常见读法，它接在“開”后面。'), x:.50,y:.73},
    {label:P('Right · 通','右 · 通'), title:P('通 · tong · circulate','通 · tōng'), text:P('通 stands to the right. Compare the raised strokes with the darker spaces between them.','“通”在右边。对照凸起笔画与笔画间的暗处。'), x:.73,y:.49},
    {label:P('Left · 寶','左 · 寶'), title:P('寶 · bao · treasure','寶（宝）· bǎo'), text:P('寶 is on the left. Its traditional form has more strokes than the simplified 宝.','“寶”在左边。它是“宝”的繁体，笔画较多。'), x:.28,y:.50},
    {label:P('Square hole','方孔'), title:P('The central hole','中央的方孔'), text:P('The hole passes through the coin. A string can pass through a row of such coins.','方孔贯穿钱币。绳子可以从孔中穿过，把多枚钱串在一起。'), x:.50,y:.50},
    {label:P('Raised rim','外缘轮廓'), title:P('The edge and its condition','边缘与保存状况'), text:P('Follow the outer rim. Uneven edges and surface color alone cannot give an exact age.','沿着外缘观察。边缘是否完整、表面呈什么颜色，都不能单独确定年代。'), x:.78,y:.71}
  ];
  const pauseText=P('Pause tour','暂停观察'), playText=P('Play tour','播放观察'),continueText=P('Continue tour','继续观察');
  const tourMessages={idle:P('Choose a feature or play the tour.','点选部位，或播放自动观察。'),playing:P('The lens follows the four characters.','镜片依次移向四个钱文字位。'),paused:P('Tour paused. Continue from this position.','观察已暂停，可从此处继续。'),finished:P('Tour complete. Replay or move the lens yourself.','观察结束。可重播，也可自己移动镜片。')};
  const inkMessages={empty:P('Drag to apply ink, or use Add ink.','拖动纸面着墨，或点“添一层墨”。'),partial:P('Some paper is inked. Fill the remaining areas.','部分纸面已着墨，可继续补上空白。'),complete:P('Rubbing complete. Choose another character or start again.','拓印完成。可换一个字，或重新拓印。')};
  const traceEmpty=P('Your trace appears here.','连线顺序显示在这里。');
  const photoUnavailable=P('Photograph unavailable. Showing a simplified guide.','照片未加载，现显示简化示意。');
  const dates=[
    P('621: the type began under Gaozu. The photograph does not tell us this specimen’s casting year.','621 年，唐高祖时期开始发行这种钱式。照片不能确定这枚钱的铸年。'),
    P('713: Xuanzong’s Kaiyuan era began 92 years later. The shared name does not date this specimen.','713 年，唐玄宗的开元年号开始，比钱式出现晚 92 年。同名不能确定这枚钱的年代。')
  ];
  const evidence=[
    {year:621,label:P('Kaiyuan type first issued','开元通宝开始发行'),reason:P('The Kaiyuan type sets an earliest bound. These coins could have circulated for many years.','开元通宝的发行时间给出最早界限。这些钱可能已流通多年。')},
    {year:758,label:P('Qianyuan type first issued','乾元重宝开始发行'),reason:P('The nine Qianyuan coins move the earliest bound to their type’s introduction.','九枚乾元重宝把最早界限推到该钱式开始发行的年份。')},
    {year:826,label:P('Year named on a cargo bowl','同船货碗题记的年份'),reason:P('The bowl’s inscription moves the bound later. It still gives no exact sinking year.','碗上的题记把界限推得更晚。它仍不能给出确切沉没年份。')}
  ];
  const noBound=P('Select a source card to establish a date bound.','点选史料卡，建立年代界限。');
  const practices=[
    ['山','shān',P('mountain','山')],['川','chuān',P('river','河流')],['宁','níng',P('peaceful','安宁')],['贺','hè',P('congratulate','庆贺')],
    ['薇','wēi',P('a plant name','一种植物名')],['吴','wú',P('a surname','姓氏')],['周','zhōu',P('a surname; surrounding','姓氏；周围')],['欢','huān',P('joyful','欢乐')]
  ];
  const quizData = [
    [P('Which reading matches the usual Kaiyuan inscription?','哪种顺序符合开元通宝的常见读法？'),[P('Top, bottom, right, left','上、下、右、左'),P('Left, right, top, bottom','左、右、上、下'),P('Clockwise from the bottom','从下方开始顺时针读')],0,P('開 is above the hole, 元 below, 通 right, and 寶 left.','“開”在上，“元”在下，“通”在右，“寶”在左。')],
    [P('What can you directly observe in coin A’s photograph?','从甲钱的照片中，可以直接观察到什么？'),[P('Its exact casting year','确切铸造年份'),P('Four characters around a square hole','方孔周围有四个字'),P('The name of its last owner','最后一位使用者的姓名')],1,P('The layout is visible. An exact year and owner need other records.','照片能显示布局。确切年份和使用者需要其他记录。')],
    [P('What does the year 621 tell us?','621 年能说明什么？'),[P('Every Kaiyuan coin was cast that year','每枚开元通宝都铸于这一年'),P('The photographed coin sank that year','照片中的钱在这一年随船沉没'),P('The Kaiyuan coin type was introduced then','开元通宝钱式在这一年开始发行')],2,P('A type can be produced for many years. Its first issue date does not date every specimen.','同一钱式可以铸造多年。开始发行的年份不能代表每枚钱的铸年。')],
    [P('Why does “Kaiyuan” fail to prove a date of 713?','为什么“开元”两字不能证明铸年是 713 年？'),[P('The coin type already existed before that reign era','这种钱式早于该年号'),P('Tang coins have no inscriptions','唐代钱币没有钱文'),P('713 came before 621','713 年早于 621 年')],0,P('The type began in 621. Xuanzong’s Kaiyuan era began in 713.','钱式始于 621 年。唐玄宗的开元年号始于 713 年。')],
    [P('What follows from a Qianyuan coin in a secure wreck context?','可靠的沉船背景中有乾元重宝，能作出什么判断？'),[P('The sinking was exactly in 758','船恰好沉于 758 年'),P('The sinking was no earlier than 758','沉没时间不早于 758 年'),P('Every coin aboard was made in 758','船上所有钱币都铸于 758 年')],1,P('This type began in 758. It could enter the wreck then or later.','这种钱式始于 758 年。它只能在这一年或以后进入沉船。')],
    [P('Which evidence belongs to group B, but is not established for coin A?','哪条证据属于乙组，却没有证据证明适用于甲钱？'),[P('A square central hole','中央有方孔'),P('The presence of an inscription','有钱文'),P('Association with the Belitung cargo','与勿里洞沉船货物伴出')],2,P('The photograph has no documented link to the wreck. Keep the two records separate.','照片没有被证实与沉船有关。两份记录应分开使用。')],
    [P('What can surface color alone establish?','仅凭表面颜色能确定什么？'),[P('Neither exact age nor authenticity','不能确定确切年代或真伪'),P('The exact copper percentage','确切的含铜比例'),P('A precise sinking year','确切的沉没年份')],0,P('Lighting, wear and corrosion affect appearance. Other evidence and examination are needed.','灯光、磨损和腐蚀都会影响外观。还需要其他证据和检查。')],
    [P('Which statement correctly labels the practice rubbings?','怎样标注本页的练习拓印才准确？'),[P('Original Tang inscriptions from coin A','甲钱上的唐代原始钱文'),P('Modern character practice, separate from the coin','现代字样练习，与钱币分开'),P('Evidence for the wreck’s exact sinking date','确定沉船确切沉没年份的证据')],1,P('The eight practice characters model surface recording. They do not come from the Kaiyuan coin.','这八个字用来模拟记录表面。它们不是开元通宝钱文。')]
  ];
  let selected=0,x=.5,y=.28,guide=false,playing=false,trace=[],dateIndex=0,checks=[true,false,false],practice=0,inkPass=0;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,tourElapsed=0,lastDraw=0,tourState='idle',inView=true,drag=null,photoOK=false,photoFailed=false;
  const canvas=$('coinCanvas'),ctx=canvas.getContext('2d');
  const base=document.createElement('canvas');base.width=760;base.height=680;const bc=base.getContext('2d');
  const img=new Image();
  const pos = f => ({x:380+(f.x-.5)*540,y:320+(f.y-.5)*540});
  function makeBase(){
    bc.clearRect(0,0,760,680);
    const bg=bc.createRadialGradient(380,300,40,380,300,480);bg.addColorStop(0,'#304b41');bg.addColorStop(1,'#142823');bc.fillStyle=bg;bc.fillRect(0,0,760,680);
    bc.strokeStyle='#547264';bc.lineWidth=1;bc.beginPath();bc.arc(380,320,268,0,Math.PI*2);bc.stroke();
    bc.fillStyle='#08171388';bc.beginPath();bc.ellipse(388,558,180,14,0,0,Math.PI*2);bc.fill();
    if(photoOK){
      // One static crop, cached. No synthetic texture is added to the photograph.
      bc.save();bc.beginPath();bc.arc(380,320,236,0,Math.PI*2);bc.clip();
      bc.drawImage(img,1975,1070,1030,1030,144,84,472,472);bc.restore();
    }else{
      const metal=bc.createLinearGradient(170,110,590,540);metal.addColorStop(0,'#d4b57b');metal.addColorStop(.45,'#8d6f44');metal.addColorStop(1,'#b69962');
      bc.fillStyle=metal;bc.beginPath();bc.arc(380,320,230,0,Math.PI*2);bc.fill();bc.strokeStyle='#4c4432';bc.lineWidth=9;bc.stroke();
      bc.fillStyle='#20372d';bc.fillRect(334,274,92,92);bc.font='70px serif';bc.textAlign='center';bc.textBaseline='middle';
      features.slice(0,4).forEach((f,i)=>{const p=pos(f);bc.fillText(['開','元','通','寶'][i],p.x,p.y);});
    }
  }
  function drawCoin(){
    ctx.drawImage(base,0,0);
    if(guide){ctx.save();ctx.font='bold 44px serif';ctx.textAlign='center';ctx.textBaseline='middle';features.slice(0,4).forEach((f,i)=>{const p=pos(f);ctx.fillStyle='#142823d9';ctx.fillRect(p.x-35,p.y-34,70,68);ctx.fillStyle='#ffe6ac';ctx.fillText(['開','元','通','寶'][i],p.x,p.y);});ctx.restore();}
    const p=pos({x,y});const radius=63;
    ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.clip();
    if(photoOK){const scale=1030/472,half=radius/1.7*scale;ctx.drawImage(img,1975+(p.x-144)*scale-half,1070+(p.y-84)*scale-half,2*half,2*half,p.x-radius,p.y-radius,2*radius,2*radius);}
    else ctx.drawImage(base,p.x-radius/1.7,p.y-radius/1.7,2*radius/1.7,2*radius/1.7,p.x-radius,p.y-radius,2*radius,2*radius);
    ctx.restore();
    ctx.strokeStyle='#f1d399';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#f1d399';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(p.x+45,p.y+45);ctx.lineTo(p.x+79,p.y+79);ctx.stroke();
    $('lensX').value=Math.round(x*100);$('lensY').value=Math.round(y*100);
    $('lensPosition').textContent=Math.round(x*100)+'% / '+Math.round(y*100)+'%';
  }
  function renderFeature(){
    $('featureTitle').textContent=L(features[selected].title);$('featureText').textContent=L(features[selected].text);
    [...$('features').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
  }
  function pickFeature(i){stopTour(true);selected=i;x=features[i].x;y=features[i].y;renderFeature();drawCoin();}
  function renderTour(){
    $('tour').textContent=L(playing?pauseText:tourState==='paused'?continueText:playText);
    $('tour').setAttribute('aria-pressed',String(playing));$('tourStatus').textContent=L(tourMessages[tourState]);
  }
  function stopTour(reset=false){
    playing=false;cancelAnimationFrame(frame);frame=0;
    if(reset){tourElapsed=0;tourState='idle';}else if(tourState==='playing')tourState='paused';
    renderTour();
  }
  function queueTour(){if(playing&&!document.hidden&&inView&&!frame){lastDraw=0;frame=requestAnimationFrame(tick);}}
  function startTour(){
    if(tourState==='finished')tourElapsed=0;
    if(!tourElapsed){selected=0;x=features[0].x;y=features[0].y;renderFeature();drawCoin();}
    playing=true;tourState='playing';renderTour();queueTour();
  }
  function tick(now){
    frame=0;if(!playing||document.hidden||!inView)return;
    tourElapsed=Math.min(9600,tourElapsed+(lastDraw?Math.max(0,now-lastDraw):0));lastDraw=now;
    const elapsed=tourElapsed,step=Math.min(3,Math.floor(elapsed/2400));
    if(selected!==step){selected=step;renderFeature();}
    const local=(elapsed%2400)/2400,a=features[step],b=features[Math.min(3,step+1)],v=motion.matches?0:Math.max(0,(local-.6)/.4),e=v*v*(3-2*v);
    x=a.x+(b.x-a.x)*e;y=a.y+(b.y-a.y)*e;drawCoin();lastDraw=now;
    if(elapsed>=9600){tourState='finished';stopTour();return;}frame=requestAnimationFrame(tick);
  }
  function renderTrace(){
    const points=trace.map(i=>[[120,25],[120,160],[198,92],[42,92]][i]);
    $('tracePath').setAttribute('d',points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' '));
    $('traceOutput').textContent=trace.length?trace.map(i=>['開','元','通','寶'][i]).join(' → '):L(traceEmpty);
    document.querySelectorAll('[data-char]').forEach(b=>b.setAttribute('aria-pressed',String(trace.includes(+b.dataset.char))));
  }
  function renderDate(){document.querySelectorAll('[data-date]').forEach(b=>{b.classList.toggle('active',+b.dataset.date===dateIndex);b.setAttribute('aria-pressed',String(+b.dataset.date===dateIndex));});$('dateText').textContent=L(dates[dateIndex]);}
  function renderEvidence(){
    const chosen=evidence.filter((_,i)=>checks[i]),latest=chosen.length?chosen.reduce((a,b)=>a.year>b.year?a:b):null;
    evidence.forEach((_,i)=>{const b=$('evidenceCards').children[i];b.setAttribute('aria-pressed',String(checks[i]));b.querySelector('span').textContent=L(evidence[i].label);b.querySelector('i').textContent=checks[i]?'✓':'+';});
    $('bound').textContent=latest?(Lab.lang==='zh'?latest.year+' 年或以后':latest.year+' or later'):(Lab.lang==='zh'?'未建立界限':'No bound yet');
    $('boundReason').textContent=L(latest?latest.reason:noBound);
    const pct=latest?(latest.year-600)/300*100:0;$('boundBar').style.width=latest?(100-pct)+'%':'0%';$('boundMarker').style.left=pct+'%';$('boundMarker').hidden=!latest;
  }
  const rub=$('rubbingCanvas'),rc=rub.getContext('2d'),stencil=document.createElement('canvas');stencil.width=600;stencil.height=420;const sc=stencil.getContext('2d');
  let inkState='empty',inkPattern=null,inkLast=null;
  function renderInk(){
    $('inkStatus').textContent=L(inkMessages[inkState]);$('addInk').disabled=inkPass>=4;
  }
  function resetInk(){
    inkPass=0;rc.fillStyle='#eee6d6';rc.fillRect(0,0,600,420);rc.fillStyle='#dad2c3';rc.font='240px "KaiTi", "SimSun", serif';rc.textAlign='center';rc.textBaseline='middle';rc.fillText(practices[practice][0],300,210);
    sc.fillStyle='#28332e';sc.fillRect(0,0,600,420);sc.fillStyle='#fff7e7';sc.font='240px "KaiTi", "SimSun", serif';sc.textAlign='center';sc.textBaseline='middle';sc.fillText(practices[practice][0],300,210);
    inkPattern=rc.createPattern(stencil,'no-repeat');inkState='empty';renderInk();
  }
  function renderPractice(){
    [...$('practicePool').children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===practice));b.setAttribute('aria-label',practices[i][0]+' · '+practices[i][1]+' · '+L(practices[i][2]));});
    const p=practices[practice];$('practiceLabel').textContent=p[0]+' · '+p[1]+' · '+L(p[2]);
  }
  function stamp(px,py){
    if(inkPass>=4)return;
    // One patterned stroke connects samples, even when pointer events are far apart.
    rc.save();rc.strokeStyle=inkPattern;rc.lineWidth=74;rc.lineCap='round';rc.beginPath();
    rc.moveTo(inkLast?inkLast.x:px,inkLast?inkLast.y:py);rc.lineTo(px+.01,py);rc.stroke();rc.restore();
    inkLast={x:px,y:py};inkState='partial';renderInk();
  }
  function addInk(){
    if(inkPass>=4)return;rc.drawImage(stencil,0,inkPass*105,600,105,0,inkPass*105,600,105);inkPass++;
    inkState=inkPass===4?'complete':'partial';renderInk();
  }
  function coords(e,c){const r=c.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*c.width,y:(e.clientY-r.top)/r.height*c.height};}
  function connectPointer(c,start,move,cancel,end=()=>{}){
    let active=null;
    function finish(cancelled){
      if(active===null)return;const id=active;active=null;
      if(cancelled)cancel();end();
      try{if(c.hasPointerCapture(id))c.releasePointerCapture(id);}catch(_){}
    }
    c.addEventListener('pointerdown',e=>{if(e.button!==0||active!==null)return;active=e.pointerId;try{c.setPointerCapture(e.pointerId);}catch(_){}start(e);});
    c.addEventListener('pointermove',e=>{if(e.pointerId===active)move(e);});
    c.addEventListener('pointerup',e=>{if(e.pointerId===active)finish(false);});
    for(const type of ['pointercancel','lostpointercapture'])c.addEventListener(type,e=>{if(e.pointerId===active)finish(true);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')finish(true);});
    document.addEventListener('pointerdown',e=>{if(e.target!==c)finish(true);},true);
    window.addEventListener('blur',()=>finish(true));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)finish(true);});
  }
  function moveLens(e){const p=coords(e,canvas);x=Math.max(.15,Math.min(.85,(p.x-380)/540+.5));y=Math.max(.15,Math.min(.85,(p.y-320)/540+.5));const distances=features.map(f=>(x-f.x)**2+(y-f.y)**2);selected=distances.indexOf(Math.min(...distances));renderFeature();drawCoin();}
  Lab.ready(()=>{
    const footerLine=document.querySelector('.lab-footer > p');
    if(footerLine){footerLine.dataset.en='Chinese History · Grade 7, Book 2, Unit 1: Sui and Tang. Georgia Information Processing Skills 6, 10.';footerLine.dataset.zh='统编《中国历史》七年级下册第一单元：隋唐时期。佐治亚州信息处理技能 6、10。';footerLine.textContent=footerLine.dataset.en;}
    features.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.textContent=L(f.label);b.onclick=()=>pickFeature(i);$('features').appendChild(b);});
    evidence.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.className='evidence-card';b.innerHTML='<b>'+f.year+'</b><span></span><i aria-hidden="true"></i>';b.onclick=()=>{checks[i]=!checks[i];renderEvidence();};$('evidenceCards').appendChild(b);});
    practices.forEach((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p[0];b.onclick=()=>{practice=i;renderPractice();resetInk();};$('practicePool').appendChild(b);});
    document.querySelectorAll('[data-char]').forEach(b=>b.onclick=()=>{const i=+b.dataset.char;if(trace.length===4)trace=[];trace.push(i);pickFeature(i);renderTrace();});
    $('clearTrace').onclick=()=>{trace=[];renderTrace();};
    document.querySelectorAll('[data-date]').forEach(b=>b.onclick=()=>{dateIndex=+b.dataset.date;renderDate();});
    $('tour').onclick=()=>playing?stopTour():startTour();
    $('compare').onclick=()=>{guide=!guide;$('compare').setAttribute('aria-pressed',String(guide));drawCoin();};
    function resetDesk(replay){stopTour(true);guide=false;trace=[];selected=0;x=.5;y=.28;$('compare').setAttribute('aria-pressed','false');renderFeature();renderTrace();drawCoin();if(replay)startTour();}
    $('reset').onclick=()=>resetDesk(false);$('replay').onclick=()=>resetDesk(true);
    for(const axis of ['X','Y'])$('lens'+axis).addEventListener('input',()=>{stopTour(true);if(axis==='X')x=+$('lensX').value/100;else y=+$('lensY').value/100;const ds=features.map(f=>(x-f.x)**2+(y-f.y)**2);selected=ds.indexOf(Math.min(...ds));renderFeature();drawCoin();});
    connectPointer(canvas,e=>{drag={x,y,selected};stopTour(true);moveLens(e);},moveLens,()=>{if(drag){({x,y,selected}=drag);renderFeature();drawCoin();}},()=>{drag=null;});
    let inkBackup=null;
    connectPointer(rub,e=>{inkBackup={image:rc.getImageData(0,0,600,420),state:inkState};inkLast=null;const p=coords(e,rub);stamp(p.x,p.y);},e=>{const p=coords(e,rub);stamp(p.x,p.y);},()=>{if(inkBackup){rc.putImageData(inkBackup.image,0,0);inkState=inkBackup.state;renderInk();}},()=>{inkBackup=null;inkLast=null;});
    $('addInk').onclick=addInk;
    $('clearInk').onclick=resetInk;$('resetEvidence').onclick=()=>{checks=[true,false,false];renderEvidence();};
    $('myLabel').addEventListener('input',()=>{$('readLabel').disabled=!$('myLabel').value.trim();});
    $('readLabel').onclick=()=>{if(!window.speechSynthesis){$('speechNote').hidden=false;return;}Lab.stopSpeech();speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('myLabel').value);u.lang=Lab.lang==='zh'?'zh-CN':'en-US';speechSynthesis.speak(u);};
    img.onload=()=>{photoOK=true;makeBase();drawCoin();};img.onerror=()=>{photoFailed=true;$('photoFallback').hidden=false;makeBase();drawCoin();canvas.setAttribute('aria-label',L(photoUnavailable));};img.src='tang-kaiyuan-coin-reading/coin.jpg';
    makeBase();resetInk();addInk();addInk();
    function visibilityChanged(){cancelAnimationFrame(frame);frame=0;queueTour();}
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;visibilityChanged();},{threshold:.05}).observe(canvas);
    document.addEventListener('visibilitychange',visibilityChanged);
    motion.addEventListener('change',()=>{if(motion.matches)stopTour();});
    Lab.onLang(()=>{
      features.forEach((f,i)=>$('features').children[i].textContent=L(f.label));renderFeature();renderTrace();renderDate();renderEvidence();renderPractice();drawCoin();
      renderTour();renderInk();
      const zh=Lab.lang==='zh';$('features').setAttribute('aria-label',zh?'钱币部位':'Coin features');$('practicePool').setAttribute('aria-label',zh?'现代练习字样':'Modern practice characters');
      canvas.setAttribute('aria-label',photoFailed?L(photoUnavailable):(zh?'开元通宝正面照片与可移动放大镜':'Kaiyuan coin photograph with movable magnifier'));
      rub.setAttribute('aria-label',zh?'现代字样模拟拓印':'Digital rubbing of a modern character');
      document.querySelector('.wreck-art').setAttribute('aria-label',zh?'载有钱币与陶瓷的船舶示意图':'Schematic ship carrying coins and pottery');
      document.querySelectorAll('[data-char]').forEach((b,i)=>b.setAttribute('aria-label',L(features[i].label)));
    });
    const questions=quizData.map(([q,options,answer,explain])=>({q,options,answer,explain}));Lab.quiz($('coinQuiz'),questions,{count:8});
    $('coinQuiz').querySelector('.feedback').setAttribute('role','status');
    $('coinQuiz').querySelector('.explain').setAttribute('aria-live','polite');
    const markQuizCounters=()=>document.querySelectorAll('#coinQuiz [data-noread]').forEach(el=>{el.dataset.readLive='';});
    new MutationObserver(markQuizCounters).observe($('coinQuiz'),{childList:true,subtree:true});markQuizCounters();
    // All finite teaching and control states, including all practice characters and quiz questions.
    const pool=()=>fixed.flatMap(p=>[[p.en,'en'],[p.zh,'zh']])
      .concat(practices.flatMap(p=>[[p[0]+' · '+p[1]+' · '+p[2].en,'en'],[p[0]+' · '+p[1]+' · '+p[2].zh,'zh']]))
      .concat(evidence.flatMap(e=>[[e.year+' '+e.label.en,'en'],[e.year+' '+e.label.zh,'zh']]))
      .concat([...document.querySelectorAll('.date-stop')].flatMap(b=>{const s=b.querySelector('span'),year=b.querySelector('strong').textContent;return [[year+' '+(s.dataset.en||s.textContent),'en'],[year+' '+s.dataset.zh,'zh']];}))
      .concat([['✅ Correct!','en'],['✅ 答对了！','zh'],['Next question ▶','en'],['下一题 ▶','zh'],['Play again ↺','en'],['再来一轮 ↺','zh']])
      .concat(quizData.flatMap(([,options,answer])=>[['❌ Not quite. Answer: '+options[answer].en,'en'],['❌ 不对，正确答案：'+options[answer].zh,'zh']]));
    if(Lab.collectAll)Lab.registerPool(pool);else Lab.readAll(pool);
    // Include fixed text inside closed source/limitation panels, in both languages.
    Lab.readAll(()=>[...document.querySelectorAll('main [data-zh], header [data-zh]')]
      .filter(el=>!el.closest('[data-read-live]'))
      .flatMap(el=>[[el.dataset.en||el.textContent,'en'],[el.dataset.zh,'zh']]));
    renderFeature();renderTrace();renderDate();renderEvidence();renderPractice();drawCoin();if(!motion.matches)startTour();
  });
})();
