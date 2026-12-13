(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const dictionary=[];
  function pair(en,zh) {
    const entry={en,zh};
    dictionary.push(entry);
    return entry;
  }
  const view = [
    {
      name:pair('Side · State of Qin','器侧 · 战国时期的秦国'),
      date:pair('344 BCE','公元前 344 年'),
      quote:pair('十八年 · Year 18','十八年 · 秦孝公十八年'),
      meaning:pair('Shang Yang’s name helps identify the ruler as Duke Xiao of Qin. His 18th year dates the making of this cup.','侧面刻有“大良造鞅”。结合商鞅任职的年代，能确定这是秦孝公十八年。方升就在这一年铸成。'),
      blank:pair('Side · Pin the early inscription here.','器侧 · 可钉上早期铭文。'),
      saved:pair('Side · 十八年 · Made in 344 BCE','器侧 · 十八年 · 公元前 344 年制器'),
      pin:pair('Pin side text','钉上器侧释文'),unpin:pair('Unpin side text','取下器侧释文')
    },{
      name:pair('Base · Qin dynasty','器底 · 秦朝'),
      date:pair('221 BCE','公元前 221 年'),
      quote:pair('廿六年 · Year 26','廿六年 · 秦王政二十六年'),
      meaning:pair('In year 26, King Zheng became the First Emperor. His decree ordered common measures. The cup was already 123 years old.','秦王政二十六年，秦始皇下诏统一度量衡。这时方升已经铸成 123 年了。'),
      blank:pair('Base · Pin the later decree here.','器底 · 可钉上后来的诏书。'),
      saved:pair('Base · 廿六年 · Decree of 221 BCE','器底 · 廿六年 · 公元前 221 年诏书'),
      pin:pair('Pin base text','钉上器底释文'),unpin:pair('Unpin base text','取下器底释文')
    }
  ];
  const words={
    pause:pair('Pause','暂停'),play:pair('Turn cup','自动翻转'),resume:pair('Continue','继续翻转'),replay:pair('Replay','重播'),
    ink:pair('Show rubbing','显出拓片'),metal:pair('Show bronze','看青铜'),
    align:pair('Line up the decree','对齐诏书'),apart:pair('Separate the texts','分开看'),
    separate:pair('Drag B’s strip to the right or use the slider. Match the words from B’s wall with those on A’s base.','向右拖动乙器的字条，或拨动滑块。把乙器外壁的文字移到甲器底铭的对应位置。'),
    together:pair('Both carry the same order. Only A supplies the earlier date for Shang Yang’s measure.','两件都有“皆明壹之”。只有甲器的“十八年”能为商鞅方升定年。'),
    side:pair('Look near the top of the left strip. The first strokes are faint. The museum reads them as “year 18.”','看左边窄条的右上方。开头的笔画很淡。博物馆释作“十八年”。'),
    base:pair('Start at the top right of the central panel. Read downward. The first sign means twenty, followed by six and year.','从中央大块的右上方往下读。第一个字“廿”是二十，接着是“六”和“年”。'),
    all:pair('Follow the folds from the central base to the three narrow walls. Try locating each date.','从中间的器底沿折线看向三面器壁。试着找出两处纪年。'),
    cast:pair('“Cast in 221 BCE” leaves the older side text unexplained. The museum dates the casting to 344 BCE.','写成“公元前 221 年铸造”，就解释不了更早的侧铭。博物馆把铸造年代定为公元前 344 年。'),
    reuse:pair('“Decree added in 221 BCE” fits both dates. The cup already existed when the order came.','“公元前 221 年加刻诏书”与两处纪年相合。诏书颁布时，这件方升早已铸成。'),
    empty:pair('Both are empty. The longer outline marks the larger capacity.','两件都是空的。轮廓越长，表示能装得越多。'),
    low:pair('Both hold the full pour. The shorter bar has less room left.','倒入的水都装得下。甲器的容量小，剩余空间也小。'),
    edge:pair('A reaches its rim. B still has room for the difference between the two capacities.','甲器刚好装满。乙器剩下的空间正好是两件容积之差。'),
    over:pair('A spills because its capacity is smaller. B still has space.','甲器容量较小，水已经溢出。乙器还有空间。'),
    full:pair('B reaches its rim. The extra water spilled from A shows the difference in capacity.','乙器刚好装满。甲器溢出的水量就是两件容积之差。')
  };
  const staticNodes=$$('header.qhead [data-zh],main [data-zh]');
  const labels=staticNodes.map(el=>pair(el.dataset.en??el.textContent.trim(),el.dataset.zh));
  for(const section of $$('[data-nav]')) pair(section.dataset.nav,section.dataset.navZh);
  function clips(t) {
    return Lab.readMax && Lab.paragraphClips && t.length>Lab.readMax(Lab.lang)
      ? Lab.paragraphClips(t,Lab.lang) : [t];
  }
  function readable(el,text) {
    el.lang=Lab.lang==='zh'?'zh-CN':'en';
    el.dataset.readPara=JSON.stringify(clips(text));
  }
  function put(selector,entry) {
    const el=$(selector), text=L(entry);
    el.textContent=text;
    readable(el,text);
  }
  function press(selector,active) { $(selector).setAttribute('aria-pressed',String(active)); }
  const rows=items=>items.flatMap(item=>clips(L(item)).map(t=>[t,Lab.lang]));
  Lab.readAll(()=>rows(dictionary));

  const draw=bronzeViewer($('#bronze'),$('#rubbing'),$('#patina'));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const pins=[false,false], angle=$('#angle');
  let turn=0, ink=false, running=false, frame=0, then=0, drag=null;
  const surface=()=>Math.round(turn)<41?0:1; // same degree as the slider, even mid-animation
  function renderText() {
    const i=surface(), data=view[i];
    put('#viewName',data.name);
    put('#viewDate',data.date);
    put('#year',data.date);
    put('#transcript',data.quote);
    put('#meaning',data.meaning);
    $('#detail').classList.toggle('later',!!i);
    $('#bronze').setAttribute('aria-label',[L(data.name),L(data.date),L(data.quote)].join(' · '));
    put('#pin',pins[i]?data.unpin:data.pin);
    press('#pin',pins[i]);
    ['#sideNote','#baseNote'].forEach((id,k)=>{
      put(id,pins[k]?view[k].saved:view[k].blank);
      $(id).classList.toggle('saved',pins[k]);
    });
    put('#ink',ink?words.metal:words.ink);
  }
  function playLabel() {
    const label=running?words.pause:turn===110?words.replay:turn===0?words.play:words.resume;
    if($('#play').textContent!==L(label)) put('#play',label);
  }
  function setTurn(n,force=false) {
    const prev=surface(), degreeBefore=Math.round(turn);
    turn=Math.min(110,Math.max(0,n));
    if(force || prev!==surface()) renderText();
    if(force || degreeBefore!==Math.round(turn) || +angle.value!==Math.round(turn)) {
      angle.value=Math.round(turn);
      const degree=angle.value+'°';
      $('#degrees').textContent=degree;
      angle.setAttribute('aria-valuetext',L(view[surface()].name)+' · '+degree);
    }
    press('#side',turn===0);
    press('#base',turn===110);
    draw(turn,ink);
    if(!running) playLabel();
  }
  function stop() {
    running=false;
    cancelAnimationFrame(frame);
    playLabel();
  }
  function tick(time) {
    if(!running) return;
    const elapsed=Math.max(0,Math.min(50,time-then));
    if(time>=then) then=time;
    if(elapsed) setTurn(turn+elapsed*.024);
    if(turn===110) stop();
    else frame=requestAnimationFrame(tick);
  }
  function start(delay=0) {
    if(running) return;
    running=true;
    then=performance.now()+delay;
    playLabel();
    frame=requestAnimationFrame(tick);
  }
  function reset() {
    stop();
    ink=false;
    pins.fill(false);
    setTurn(0,true);
  }
  $('#play').onclick=()=>{
    if(running) return stop();
    if(turn===110) setTurn(0);
    start();
  };
  $('#reset').onclick=reset;
  $('#side').onclick=()=>{stop(); setTurn(0);};
  $('#base').onclick=()=>{stop(); setTurn(110);};
  $('#ink').onclick=()=>{stop(); ink=!ink; setTurn(turn,true);};
  $('#pin').onclick=()=>{stop(); pins[surface()]=!pins[surface()]; renderText();};
  angle.oninput=()=>{if(running) stop(); setTurn(+angle.value);};
  const bronze=$('#bronze');
  // Capture custom drags on stable elements. Native ranges keep their own thumb capture.
  function track(el,begin,native=false) {
    el.addEventListener('pointerdown',e=>{
      if(drag || e.button!==0 || !e.isPrimary) return;
      drag={id:e.pointerId,...begin(e)};
      if(!native) el.setPointerCapture(e.pointerId);
    },true);
  }
  function finish(e,cancel) {
    if(!drag || (e && e.pointerId!==drag.id)) return;
    const last=drag;
    drag=null;
    if(cancel) last.undo();
  }
  window.addEventListener('pointermove',e=>{
    if(e.pointerId===drag?.id) drag?.move?.(e);
  },true);
  window.addEventListener('pointerup',e=>finish(e,false),true);
  for(const event of ['pointercancel','lostpointercapture']) {
    window.addEventListener(event,e=>finish(e,true),true);
  }
  window.addEventListener('blur',()=>finish(null,true));
  document.addEventListener('keydown',e=>{if(e.key==='Escape') finish(null,true);});
  function turnGesture(e) {
    const was=turn, playing=running;
    stop();
    return {
      move:e.currentTarget===bronze ?
        p=>setTurn(Math.round(was+(p.clientX-e.clientX)*160/bronze.clientWidth)) : null,
      undo(){
        setTurn(was,true);
        if(playing && !document.hidden && !reduced.matches) start();
      }
    };
  }
  track(bronze,turnGesture);
  track(angle,turnGesture,true);
  function reversibleRange(el,render) {
    track(el,()=>{
      const before=el.value;
      return {undo(){el.value=before;render();}};
    },true);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){finish(null,true);stop();}});
  reduced.addEventListener('change',()=>{if(reduced.matches) stop();});

  let later=true;
  const position=$('#position');
  function compare(sliding=false) {
    const value=+position.value, aligned=value===100;
    $('.bench').classList.toggle('moving',sliding);
    $('#diagrams').style.setProperty('--slide',(8-.16*value)+'%');
    $('#strips').style.setProperty('--offset',((value-100)*32/58)+'%');
    $('#distance').textContent=value+'%';
    position.setAttribute('aria-valuetext',value+'%');
    for(const id of ['#diagrams','#strips']) $(id).classList.toggle('joined',aligned);
    if($('#alignment').dataset.state===Lab.lang+aligned) return;
    $('#alignment').dataset.state=Lab.lang+aligned;
    press('#align',aligned);
    put('#align',aligned?words.apart:words.align);
    put('#alignment',aligned?words.together:words.separate);
  }
  position.oninput=()=>compare(true);
  reversibleRange(position,()=>compare(true));
  track($('#stripB'),e=>{
    const before=+position.value, travel=$('#stripB').parentElement.clientWidth*.32;
    return {
      move(p){
        position.value=Math.round(before+100*(p.clientX-e.clientX)/travel);
        compare(true);
      },
      undo(){position.value=before;compare(true);}
    };
  });
  $('#align').onclick=()=>{position.value=+position.value===100?0:100;compare();};
  const pour=$('#pour');
  // Integer hundredths of a milliliter keep all threshold comparisons exact.
  function fill() {
    const n=+pour.value, zh=Lab.lang==='zh';
    const volume=value=>(value/100).toFixed(2)+(zh?' 毫升':' mL');
    $('#amount').textContent=volume(n);
    pour.setAttribute('aria-valuetext',volume(n));
    for(const [id,max] of [['A',20215],['B',21565]]) {
      const diff=max-n;
      $('#cup'+id).style.width=(100*max/21565)+'%';
      $('#cup'+id+' div').style.width=(100*Math.min(n,max)/max)+'%';
      const value=volume(Math.abs(diff));
      $('#left'+id).textContent=diff>0?(zh?'还能装 '+value:value+' of space left'):
        diff<0?(zh?'溢出 '+value:value+' spilled'):(zh?'刚好装满 · 剩余 '+value:'Full · '+value+' left');
    }
    $$('[data-amount]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.amount===n)));
    const reason=n===0?'empty':n<20215?'low':n===20215?'edge':n<21565?'over':'full';
    if($('#fillWhy').dataset.result!==reason+Lab.lang) {
      put('#fillWhy',words[reason]);
      $('#fillWhy').dataset.result=reason+Lab.lang;
    }
  }
  pour.oninput=fill;
  reversibleRange(pour,fill);
  $$('[data-amount]').forEach(b=>b.onclick=()=>{pour.value=b.dataset.amount;fill();});
  function label() {
    $(later?'#reuse':'#cast').append($('#dateTag'));
    $('#castingLine').classList.toggle('selected',!later);
    $('#decreeLine').classList.toggle('selected',later);
    press('#cast',!later);press('#reuse',later);
    put('#fit',later?words.reuse:words.cast);
  }
  const slots=$('.tagSlots');
  function placeTag(value) {
    if(value!==later){later=value;label();}
  }
  // A button continues to own the pointer while the tag moves between buttons.
  for(const button of $$('button',slots)) {
    button.onclick=e=>{
      if(e.detail && button.moved) return;
      placeTag(button.id==='reuse');
    };
    track(button,e=>{
      const before=later, box=slots.getBoundingClientRect();
      button.moved=false;
      return {
        move(p){
          if(Math.abs(e.clientX-p.clientX)<6 && !button.moved) return;
          button.moved=true;
          placeTag(p.clientX>box.left+box.width/2);
        },
        undo(){button.moved=true;placeTag(before);}
      };
    });
  }
  let focusArea='all';
  function locate(area) {
    focusArea=area;
    $('.sheet').dataset.area=area;
    for(const b of $$('[data-locate]')) b.setAttribute('aria-pressed',String(area===b.dataset.locate));
    put('#where',words[area]);
  }
  for(const b of $$('[data-locate]')) b.onclick=()=>locate(b.dataset.locate);
  const draft=$('#draft');
  draft.oninput=()=>{
    $('#listen').disabled=!draft.value.trim();
    $('#voiceNote').hidden=true;
  };
  $('#listen').onclick=()=>{
    const note=$('#voiceNote');
    note.hidden=true;
    if(!window.speechSynthesis || !window.SpeechSynthesisUtterance) {note.hidden=false;return;}
    const lang=/[\u3400-\u9fff]/.test(draft.value)?'zh':/[A-Za-z]/.test(draft.value)?'en':Lab.lang;
    try {
      Lab.stopSpeech();
      const reading=new SpeechSynthesisUtterance(draft.value);
      reading.lang=lang==='zh'?'zh-CN':'en-US';
      const voice=Lab.voiceFor(lang);
      if(voice) reading.voice=voice;
      reading.rate=Lab.speakRate();
      reading.onerror=e=>{if(!['interrupted','canceled'].includes(e.error)) note.hidden=false;};
      speechSynthesis.speak(reading);
    } catch { note.hidden=false; }
  };

  function question(q,a,b,c,explain) {
    return {q:pair(...q),options:[a,b,c].map(o=>pair(...o)),answer:0,explain:pair(...explain)};
  }
  const bank=[
    question(['Where does the date for making Shang Yang’s measure come from?','商鞅方升的制造年代依据什么确定？'],
      ['The side text beginning “year 18”','以“十八年”开头的侧铭'],['The decree on the base','器底的诏书'],['The length of the handle','器柄的长度'],
      ['The side names Shang Yang. The museum connects year 18 to Duke Xiao of Qin.','侧铭提到“大良造鞅”。博物馆把“十八年”定为秦孝公十八年。']),
    question(['Which caption fits the older cup?','哪条展签符合商鞅方升的经历？'],
      ['Cast in 344 BCE, decree added in 221 BCE','公元前 344 年铸造，公元前 221 年加刻诏书'],
      ['Cast in 221 BCE, decree added in 344 BCE','公元前 221 年铸造，公元前 344 年加刻诏书'],
      ['Both texts cut when Qin unified China','秦统一中国时刻上了全部铭文'],
      ['The side dates the cup. The base records the later order.','侧铭说明制器年代。底铭记载后来的诏令。']),
    question(['Why would subtracting 18 from 26 give the wrong gap?','为什么不能用二十六减十八来算间隔？'],
      ['The years count from different rulers’ reigns.','这两处纪年对应不同君主。'],['The 18 describes the handle length.','十八说的是柄长。'],['Both numbers describe volumes.','两个数字都表示容积。'],
      ['Use the same calendar. From 344 BCE to 221 BCE, 123 years passed.','先换成同一种纪年。公元前 344 年到公元前 221 年相隔 123 年。']),
    question(['Which markings match on the two measuring cups?','两件量器上的哪处文字相同？'],
      ['The imperial decree on A’s base and B’s wall','甲器底部和乙器外壁的诏书'],['Two identical casting dates','完全相同的两个铸造年代'],['Two identical capacities','完全相同的两个实测容积'],
      ['Shanghai Museum identifies the same order in different positions.','上海博物馆指出，两件器物在不同位置刻了同一道诏书。']),
    question(['What does 16.2 cubic cun describe?','十六又五分之一立方寸表示什么？'],
      ['The stated volume of one sheng','铭文规定的一升容量'],['The weight of a full cup','装满后器物的重量'],['The total length including the handle','连柄在内的总长'],
      ['Cubic units measure space. The side inscription defines a unit of capacity.','立方单位用来量空间大小。侧铭规定了一升的容量。']),
    question(['Pour 202.15 mL into each empty cup. What happens?','给两件空量器各倒入 202.15 毫升水，会怎样？'],
      ['A fills and B has 13.50 mL of space left.','甲刚好装满，乙还能装 13.50 毫升。'],['Both reach the rim.','两件都刚好装满。'],['B spills 13.50 mL.','乙溢出 13.50 毫升。'],
      ['A holds exactly 202.15 mL. B holds 215.65 mL. Subtract 202.15 from 215.65 to get 13.50 mL.','甲刚好能装 202.15 毫升。乙能装 215.65 毫升。用乙的容量减去倒入的水量，还剩 13.50 毫升的空间。']),
    question(['What do the inscriptions on the two cups show?','两件量器上的铭文能说明什么？'],
      ['The order appeared on more than one measure.','统一度量衡的命令刻在了多件量器上。'],['Every market changed measures on the same day.','所有市场同一天换了量器。'],['The gap proves a maker made a mistake.','容积差证明工匠做错了。'],
      ['Both cups carry the same order. We need other records to find out when people used the standard, and other evidence to explain the difference in capacity.','两件量器都刻了同一道诏书。各地何时采用这一标准、两件量器的容量为何不同，还需要别的证据。']),
    question(['Which new evidence could help date a change in a particular town?','想了解某地何时改用新标准，哪份资料更有帮助？'],
      ['Dated local grain accounts naming the units used','写明年月和单位的当地粮食账簿'],['A second photo of the same handle','同一个器柄的另一张照片'],['A drawing of a cup with no date or location','没有时间和地点的量器图'],
      ['Local records can connect a unit with a place and time. Check who kept them and why.','当地账簿能把单位、地点和时间联系起来。还要了解是谁记的账，为什么记。'])
  ];
  const host=$('#quiz');
  Lab.quiz(host,bank,{count:bank.length,pool:bank});
  const {right,wrong,nextQ,again,q,done}=Lab.UI;
  function quizRows() {
    const texts=[right,nextQ,again].map(L);
    bank.forEach((item,i)=>{
      texts.push(L(wrong)+L(item.options[0]), Lab.fmt(q,{n:i+1,t:bank.length}));
    });
    for(let s=0;s<=bank.length;s++) texts.push(Lab.fmt(done,{s,t:bank.length}));
    return rows(texts);
  }
  Lab.readAll(quizRows);
  if(window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(()=>rows(bank.flatMap(item=>[item.q,...item.options,item.explain])));
  }
  const prompt=$('.qtext',host), explain=$('.explain',host);
  prompt.tabIndex=explain.tabIndex=-1;
  $('.feedback',host).setAttribute('role','status');
  function quizLabels() {
    for(const el of $$('small, .qtext>span[data-noread], .feedback, .qnext',host)) {
      if(el.textContent && el.style.display!=='none') readable(el,Lab.mixText(el));
      else delete el.dataset.readPara;
    }
  }
  new MutationObserver(()=>{if(host.isConnected) quizLabels();}).observe(host,{childList:true,subtree:true});
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) explain.focus();
    if(e.target.closest('.qnext')) prompt.focus();
  });
  const textbook=pair('Chinese History, Grade 7, Volume 1 · Warring States reforms and Qin unification',
    '统编中国历史七年级上册 · 战国时期的社会变革与秦统一中国');
  Lab.onLang(()=>{
    document.title=$('header h1').textContent+' · '+L(Lab.UI.home);
    staticNodes.forEach((el,i)=>readable(el,L(labels[i])));
    const unit=$('.lab-footer>p');
    if(unit) put('.lab-footer>p',textbook);
    const photo=$('.photo img');
    photo.alt=L({en:'A shallow rectangular bronze measure with a hollow handle on the left.',
      zh:'浅长方形青铜量器，左侧有中空的短柄。'});
    $('#rubbing').alt=L({en:'Rubbing of the early side text on the left and the later decree in the center.',
      zh:'器侧早期铭文在拓片左边，器底的诏书在中间。'});
    setTurn(turn,true); playLabel();
    compare();fill();label();locate(focusArea);quizLabels();
  });
  Lab.ready(()=>{
    if(!reduced.matches && !document.hidden && (!location.hash || location.hash==='#turn')) start(450);
  });
})();
