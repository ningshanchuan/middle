(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const all = sel => [...document.querySelectorAll(sel)];
  const copy = [];
  const pair = (en,zh) => {
    const item = {en,zh};
    copy.push(item);
    return item;
  };
  const L = Lab.L;
  const staticLabels = all('header.hero [data-zh],main [data-zh]').map(el =>
    [el,pair(el.dataset.en || el.textContent.trim(),el.dataset.zh)]);
  function readable(el,text) {
    if (text) el.dataset.readPara = JSON.stringify([text]);
    else delete el.dataset.readPara;
  }
  function put(id,words) {
    const el = $(id);
    if (el.dataset.readPara === JSON.stringify([L(words)])) return;
    el.textContent = L(words);
    readable(el,L(words));
  }
  function live(el,text) {
    el.setAttribute('data-read-live','');
    el.textContent = text;
    readable(el,text);
  }
  function pressed(id,index) {
    [...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  function buttons(id,fn) {
    [...$(id).children].forEach((b,i)=>b.onclick = ()=>fn(i));
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stopWords = pair('Pause','暂停');
  const replayWords = pair('Replay','重播');
  const zoomWords = [pair('Zoom in','放大'),pair('Full view','全景')];
  const mapWords = [pair('Full coast','海岸全景'),pair('Enlarged detail','放大局部')];
  for (const label of ['1979','2000','1','2','3','4','A','B']) pair(label,label);
  const places = [
    [1013,577,pair('A narrow channel curls twice near the right shore. Find the S in both views. Dark rectangles appear beside the bends in 2000.','靠右的水道连拐两个弯。两幅图里都能找到这个 S 形。到 2000 年，河弯旁多了深色方格。')],
    [119,137,pair('At upper left, a blue block replaces pale ground. Look for the straight lines dividing it into smaller parts.','左上方原先是一片浅色地面，后来出现了蓝色大方块。细看里面分隔小池的直线。')],
    [318,509,pair('Rows of long ponds were already visible at this bend in 1979. In 2000, dark, turquoise and almost white cells sit side by side.','1979 年，这处海岸转弯的地方已有一排排长条池。到 2000 年，深色、青绿色和近白色的小格并排出现。')]
  ];
  // Both NASA files span 1440 × 960. Each inset spans 144 × 108 of those pixels.
  function crop(el,x,y) {
    el.style.backgroundPosition = (100*x/(1440-144))+'% '+(100*y/(960-108))+'%';
  }
  let place = 0, cut = 50, drag = null, frame = 0, timer=0, zoomed=false, autoPending=true;
  const wipe = $('wipe');
  function focusPlace(i) {
    place = i;
    pressed('spots',i);
    const [x,y,text] = places[i];
    // Extend each inset by nine source pixels on both sides to fill the 3:2 viewer.
    wipe.style.setProperty('--scale',zoomed ? 1440/162 : 1);
    wipe.style.setProperty('--left',zoomed ? (9-x)/1.62+'%' : '0%');
    wipe.style.setProperty('--top',zoomed ? -y/1.08+'%' : '0%');
    $('locator').hidden=zoomed;
    put('zoom',zoomWords[+zoomed]);
    wipe.setAttribute('aria-describedby','dragHelp detail');
    wipe.setAttribute('aria-labelledby','mapTitle spot'+i);
    Object.assign($('locator').style,{left:x/14.4+'%',top:y/9.6+'%',width:'10%',height:'11.25%'});
    all('#pair .crop').forEach(el=>crop(el,x,y));
    put('detail',text);
    positionMarker();
  }
  all('#spots button').forEach((button,i)=>button.id='spot'+i);
  function setCut(value) {
    cut = Math.max(0,Math.min(100,value));
    wipe.style.setProperty('--cut',cut+'%');
    const n = Math.round(cut);
    const share = '1979 · '+n+'% / 2000 · '+(100-n)+'%';
    if ($('share').textContent===share && wipe.dataset.lang===Lab.lang && wipe.dataset.zoom===String(zoomed)) return;
    wipe.dataset.lang=Lab.lang;
    wipe.dataset.zoom=zoomed;
    if ($('share').textContent!==share) live($('share'),share);
    wipe.setAttribute('aria-valuenow',n);
    wipe.setAttribute('aria-valuetext',L(mapWords[+zoomed])+' · '+(Lab.lang==='zh' ? '左侧 1979 年占 '+n+'%，右侧 2000 年占 '+(100-n)+'%' :
      '1979 on the left, '+n+'%. 2000 on the right, '+(100-n)+'%.'));
    wipe.querySelector('.old').hidden = n<24;
    wipe.querySelector('.new').hidden = n>76;
    $('old').setAttribute('aria-pressed',n===100);
    $('new').setAttribute('aria-pressed',n===0);
  }
  function stop() {
    autoPending=false;
    drag=null;
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    timer=0;
    frame = 0;
    put('replay',replayWords);
  }
  function play() {
    stop();
    setCut(100);
    put('replay',stopWords);
    if(reduced.matches) {
      timer=setTimeout(()=>{
        setCut(0);
        timer=setTimeout(()=>{stop();setCut(50)},1500);
      },1500);
      return;
    }
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1,(now-start)/4800);
      // One pass across both complete views, then settle at the midpoint.
      setCut(t<.67 ? 50+50*Math.cos(Math.PI*t/.67) : 25-25*Math.cos(Math.PI*(t-.67)/.33));
      if (t<1) frame=requestAnimationFrame(tick);
      else { stop(); setCut(50); }
    }
    frame = requestAnimationFrame(tick);
  }
  $('replay').onclick = ()=>frame || timer ? stop() : play();
  $('old').onclick = ()=>{stop();setCut(100)};
  $('new').onclick = ()=>{stop();setCut(0)};
  function showView(i,zoom,split=50) {
    stop();zoomed=zoom;focusPlace(i);setCut(split);
  }
  $('resetMap').onclick = ()=>showView(0,false);
  $('zoom').onclick = ()=>showView(place,!zoomed,cut);
  buttons('spots',i=>showView(i,true));
  function move(e) {
    if (drag?.id !== e.pointerId) return;
    const box = wipe.getBoundingClientRect();
    setCut(Math.round(100*(e.clientX-box.left)/box.width));
  }
  wipe.onpointerdown=e=>{
    if (drag || e.button!==0 || !e.isPrimary) return;
    stop();
    drag={id:e.pointerId,initial:cut};
    wipe.setPointerCapture(e.pointerId);
    move(e);
  };
  wipe.onpointermove=move;
  wipe.onpointerup=e=>{
    if(drag?.id!==e.pointerId) return;
    move(e);
    drag=null;
  };
  function cancelWipe(e) {
    if (!drag || (e && e.pointerId!==drag.id)) return;
    const {initial,id}=drag;
    drag=null;
    if(wipe.hasPointerCapture(id)) wipe.releasePointerCapture(id);
    setCut(initial);
  }
  wipe.onlostpointercapture=wipe.onpointercancel=cancelWipe;
  wipe.onkeydown=e=>{
    const keys={ArrowLeft:cut-2,ArrowDown:cut-2,ArrowRight:cut+2,ArrowUp:cut+2,Home:0,End:100,PageUp:cut+10,PageDown:cut-10};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault(); stop(); setCut(Math.round(keys[e.key]));
  };
  reduced.addEventListener('change',()=>{if(reduced.matches) {cancelWipe();stop()}});
  for(const img of all('#wipe img')) {
    img.onerror=()=>{$('missing').hidden=false;stop()};
    if(img.complete && !img.naturalWidth) img.onerror();
  }

  // A cross-section of a single batch, after zero, one and two evaporation steps.
  const loss = $('loss');
  const messages = [
    pair('No water evaporates. All three stages have the same salt percentage.','水没有蒸发，三个阶段的盐占比相同。'),
    pair('Pond 2 starts with less water. It loses the same fraction but fewer grams. The same 40 g of salt now makes up a larger share.','第二池流入的水少。蒸发比例相同，蒸发的克数就少。盐还是 40 克，占比却更高了。'),
    pair('Each pond halves the remaining water. A quarter of the starting water holds all 40 grams of salt.','每过一池，水量就减半。最后只剩原来四分之一的水，40 克盐都还在。')
  ];
  const dots = [[22,.37],[41,.73],[59,.25],[76,.62],[95,.36],[110,.79],[127,.22],[147,.59]];
  $('tanks').innerHTML=[0,1,2].map(i=>`
    <g transform="translate(${i*220+25} 0)">
      <rect x="0" y="107" width="170" height="148" rx="11" fill="url(#glass)" stroke="#dfefed" stroke-width="2"/>
      <rect class="fill" x="6" width="158" rx="6" fill="#5bcacb" opacity=".87"/>
      <g class="surface">
        <path d="M9 0H161" stroke="#e9ffff" stroke-width="4" stroke-linecap="round"/>
        <path d="M18 9h24m6 0h4m73 3h16" stroke="#fff" stroke-width="2" opacity=".8"/>
          <path class="steam" d="M52 -8q-7 -7 0 -13t0 -13m34 27q-7 -7 0 -13t0 -13m32 27q-7 -7 0 -13t0 -13" stroke="#fff" stroke-width="3" fill="none"/>
      </g>
      <path d="M0 140h14M0 176h14M0 212h14" stroke="white" stroke-width="2"/>
      <path d="M23 128V234" stroke="white" stroke-width="8" opacity=".14" stroke-linecap="round"/>
      <g fill="#fff4bd" stroke="#103b50" stroke-width="1.8">
        ${dots.map(([x])=>`<circle class="saltDot" cx="${x}" r="5.3"/>`).join('')}
      </g>
    </g>`).join('');
  const cells = all('.water td'), fills = all('.fill'), surfaces = all('.surface'), bars=all('.percentages b');
  const samples=all('.saltDot');
  function evaporate() {
    const rate = +loss.value;
    live($('amount'),rate+'%');
    loss.setAttribute('aria-valuetext',rate+'%');
    for(let i=0;i<3;i++) {
      const water = 960 * (1-rate/100)**i;
      const saltPct = (4000/(water+40)).toFixed(1)+'%';
      const height = water/960*136;
      fills[i].setAttribute('y',249-height);
      fills[i].setAttribute('height',height);
      dots.forEach(([,fraction],n)=>samples[i*dots.length+n].setAttribute('cy',249-height*fraction));
      surfaces[i].setAttribute('transform','translate(0 '+(249-height)+')');
      surfaces[i].querySelector('.steam').style.display=i && rate?'':'none';
      live(cells[i],String(+water.toFixed(1)));
      live(cells[3+i],'40');
      live(cells[6+i],saltPct);
      bars[i].textContent=saltPct;
    }
    $('none').setAttribute('aria-pressed',rate===0);
    $('half').setAttribute('aria-pressed',rate===50);
    put('why',messages[rate===0?0:rate===50?2:1]);
  }
  // The brief vapor animation runs when the model is visible, never at zero loss.
  const sky=document.querySelector('.sky');
  function vapor() {
    for (const path of all('.steam')) {
      path.getAnimations?.().forEach(animation=>animation.cancel());
      if(reduced.matches || !+loss.value || path.style.display==='none') continue;
      path.animate?.([
        {opacity:0,transform:'translateY(6px)'},
        {opacity:.9,offset:.32},
        {opacity:0,transform:'translateY(-28px)'}
      ],{duration:1850,iterations:2,easing:'ease-out'});
    }
  }
  if('IntersectionObserver' in window) {
    const enter=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)) {enter.disconnect();vapor()}
    },{threshold:.35});
    enter.observe(sky);
  }
  reduced.addEventListener('change',vapor);
  let sliding=null;
  loss.oninput=evaporate;
  loss.onchange=vapor;
  [['none',0],['half',50],['resetSalt',40]].forEach(([id,value])=>{
    $(id).onclick=()=>{cancelLoss();loss.value=value;evaporate();vapor()};
  });
  // Keep native keyboard operation. Handle pointer previews ourselves so even Escape
  // during a pressed mouse drag cannot be followed by a late native range edit.
  function slide(e) {
    if(e.pointerId!==sliding?.id) return;
    const rect=loss.getBoundingClientRect(),pad=10;
    const fraction=(e.clientX-rect.left-pad)/Math.max(1,rect.width-2*pad);
    const before=loss.value;
    loss.value=Math.round(fraction*10)*5;
    if(before!==loss.value) evaporate();
  }
  loss.onpointerdown=e=>{
    if(sliding || e.button!==0 || !e.isPrimary) return;
    e.preventDefault();
    loss.focus({preventScroll:true});
    sliding={id:e.pointerId,initial:loss.value};
    loss.setPointerCapture(e.pointerId);
    slide(e);
  };
  loss.onpointermove=slide;
  loss.onpointerup=e=>{
    if(e.pointerId!==sliding?.id) return;
    slide(e);sliding=null;vapor();
  };
  function cancelLoss(e) {
    if(!sliding || (e && e.pointerId!==sliding.id)) return;
    const {initial,id}=sliding;
    sliding=null;
    if(loss.hasPointerCapture(id)) loss.releasePointerCapture(id);
    loss.value=initial;evaporate();
  }
  loss.onpointercancel=loss.onlostpointercapture=cancelLoss;
  function cancelEdits() {cancelWipe();cancelLoss()}
  window.addEventListener('blur',cancelEdits);
  window.addEventListener('keydown',e=>{if(e.key==='Escape') cancelEdits()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelEdits();stop()}
  });

  // Guided outlines are estimates in cropped image coordinates, never surveyed boundaries.
  const patches=[
    {x:119,y:137,points:[[53,30],[89,29],[90,79],[53,79]],
     title:pair('A · Upper left pond, May 2000','A · 左上方的蓝池，2000 年 5 月'),
     observation:pair('A · In 2000, a small blue rectangle fills part of the pale area seen in 1979. Its right edge separates two blue sections.','A · 1979 年的浅色地面上，后来出现了蓝色长方形。它右边的直线把两片蓝色水面隔开。')},
    {x:967,y:599,points:[[47,24],[93,24],[81,83],[45,83]],
     title:pair('B · Ponds by the bend, May 2000','B · 河弯旁的池群，2000 年 5 月'),
     observation:pair('B · Just left of the S-bend, a dark patch with straight divisions appears on formerly light ground.','B · S 形河弯左边原来颜色浅。后来多了一片深色池群，里面有直线相隔。')}
  ];
  const stories=[
    pair('Aquaculture means raising aquatic organisms, such as shrimp. Banks let farmers manage separate ponds. The satellite cannot show individual shrimp.','水产养殖就是人工饲养或培育水生生物，比如虾。池埂方便分池管理。图上看不清一只只虾。'),
    pair('Salt workers could move brine between ponds. Look for a series of changing shades nearby. One rectangle alone gives little evidence.','盐工可能把卤水从一个池引到下一个池。可找找附近有没有颜色渐变的池群。只凭一个方格，证据还很少。')
  ];
  const claims=[
    pair('Possible use · Raising shrimp or other aquatic life.','可能用途 · 养虾或养殖其他水生生物。'),
    pair('Possible use · Evaporating seawater to make salt.','可能用途 · 蒸发海水，晒制海盐。')
  ];
  const levels=[
    pair('Confidence · Low. The shape fits both uses.','把握很小。两种用途都可能有这种形状。'),
    pair('Confidence · Some clues, still unconfirmed.','有些线索，还需要核实。'),
    pair('Confidence · I am keeping both possibilities open.','暂不判断。两种用途都有可能。')
  ];
  const checks=[
    pair('2000 · Shrimp harvest log','2000 年的收虾记录'),
    pair('2000 · Salt harvest photo','2000 年收盐的照片'),
    pair('2000 · Brine transfer log','2000 年输送卤水的记录')
  ];
  const checkHints=[
    pair('Look for this pond in the record. A match would support your idea.','核对记录里的池子。地点也对得上，推断就更有依据。'),
    pair('This record could test the other explanation. Check whether it refers to the same pond.','这条记录可以检验另一种解释。核对记录里说的是不是同一个池子。')
  ];
  const swapLabels=[pair('See 1979','看 1979 年'),pair('See 2000','看 2000 年')];
  const edgeLabels=[1,2,3,4].map(n=>pair('Trace edge '+n,'描第 '+n+' 条边'));
  edgeLabels.push(pair('Trace again','重新描线'));
  const cornerLabels=[1,2,3,4].map(n=>pair(n+' · Trace through edge '+n,n+' · 描到第 '+n+' 条边'));
  const progress=['2000','1979'].map(year=>Array.from({length:5},(_,n)=>
    pair(year+' · '+n+' of 4 edges traced',year+' 年 · 已描 '+n+' 条边，共 4 条')));
  const points=all('.point');
  let patch=0, edges=0, earlier=false, use=0, level=0, note=null;
  const check = $('checkOnSite');
  function drawTrace() {
    const item=patches[patch];
    pressed('patches',patch);
    $('year').textContent=earlier?'1979':'2000';
    $('magnifier').classList.toggle('earlier',earlier);
    crop($('magnifier'),item.x,item.y);
    const vertices = item.points.concat([item.points[0]]);
    $('outline').setAttribute('points',vertices.slice(0,edges+1).map(x=>x.join(',')).join(' '));
    $('outline').classList.toggle('closed',edges===4);
    points.forEach((btn,i)=>{
      // Each numbered target is the end of the edge it draws.
      const [x,y]=vertices[i+1];
      btn.style.left=x/1.44+'%';
      btn.style.top=y/1.08+'%';
      btn.setAttribute('aria-pressed',i<edges);
      btn.setAttribute('aria-label',L(cornerLabels[i]));
    });
    put('feature',item.observation);
    put('progress',progress[+earlier][edges]);
    put('edge',edgeLabels[edges]);
    put('swap',swapLabels[+earlier]);
    $('undo').disabled=!edges;
  }
  function explainUse() {
    pressed('uses',use);
    pressed('levels',level);
    $('fish').style.display=use?'none':'';
    $('crystals').style.display=use?'':'none';
    put('storyText',stories[use]);
    put('checkHint',checkHints[+(use!==Math.min(1,check.selectedIndex))]);
  }
  check.onchange=explainUse;
  const marker=document.createElement('span');
  marker.className='pinned';
  marker.setAttribute('aria-hidden','true');
  wipe.append(marker);
  function positionMarker() {
    marker.hidden=!note || zoomed;
    if (!note) return;
    const item=patches[note.patch];
    marker.textContent=note.patch?'B':'A';
    const [cx,cy]=item.points.reduce(([x,y],[a,b])=>[x+a/4,y+b/4],[0,0]);
    marker.style.left=(item.x+cx)/14.4+'%';
    marker.style.top=(item.y+cy)/9.6+'%';
  }
  function showNote() {
    positionMarker();
    $('returnNote').hidden=$('note').hidden=!note;
    if (!note) return;
    const item=patches[note.patch];
    put('returnNote',item.title);
    put('noteTitle',item.title);
    put('claim',claims[note.use]);
    put('confidence',levels[note.level]);
    put('evidence',checks[note.check]);
    put('noteCheck',checkHints[+(note.use!==Math.min(1,note.check))]);
  }
  $('seeMark').onclick=()=>showView(note.patch?0:1,false,0);
  buttons('patches',i=>{
    patch=i;edges=0;earlier=false;
    drawTrace();
  });
  points.forEach((btn,i)=>btn.onclick=()=>{edges=i+1;drawTrace()});
  $('edge').onclick=()=>{edges=(edges+1)%5;drawTrace()};
  $('undo').onclick=()=>{edges=Math.max(0,edges-1);drawTrace()};
  $('swap').onclick=()=>{earlier=!earlier;drawTrace()};
  buttons('uses',i=>{use=i;check.selectedIndex=i;explainUse()});
  buttons('levels',i=>{level=i;explainUse()});
  $('pin').onclick=()=>{
    note={patch,use,level,check:check.selectedIndex};
    edges=4;earlier=false;drawTrace();showNote();
    showView(patch?0:1,false,0);
    $('note').focus();
  };
  $('clear').onclick=()=>{
    patch=edges=use=level=check.selectedIndex=0;
    earlier=false;note=null;
    drawTrace();explainUse();showNote();
  };
  const printLabels=[
    pair('Zoom in on the reflections','放大看倒影'),
    pair('Show the whole photograph','查看整张照片')
  ];
  function updatePrint() {
    put('inspect',printLabels[+$('printWindow').classList.contains('closeup')]);
  }
  $('inspect').onclick=()=>{
    $('printWindow').classList.toggle('closeup');
    updatePrint();
  };
  $('print').onerror=()=>{$('printWindow').hidden=$('inspect').hidden=true};
  function translate() {
    cancelEdits();
    // The catalog omits upcoming topics from navigation until publication.
    if (!Lab.topic) document.title=L(staticLabels.find(([el])=>el.tagName==='H1')[1])+' · '+L(Lab.UI.home);
    staticLabels.forEach(([el,w])=>readable(el,L(w)));
    all('.lab-nav .home,.lab-nav .crumb a').forEach(a=>a.setAttribute('aria-label',a.querySelector('span').textContent));
    $('print').alt=L(staticLabels.find(([el])=>el.id==='caption')[1]);
    updatePrint();
    focusPlace(place);
    setCut(cut);
    put('replay',frame||timer?stopWords:replayWords);
    evaporate();
    const selected=Math.max(0,check.selectedIndex);
    check.replaceChildren(...checks.map((w,i)=>{
      const option=document.createElement('option');
      option.value=i;
      option.textContent=L(w);
      return option;
    }));
    check.selectedIndex=selected;
    drawTrace();explainUse();showNote();
  }

  // Lab.quiz shuffles the questions and their choices. The first option below is the key.
  const question = (q,correct,a,b,why)=>({
    q:pair(...q),options:[correct,a,b].map(x=>pair(...x)),answer:0,explain:pair(...why)
  });
  const quiz=[
    question(['In this pair, which color helps you locate vegetation?','这两幅图中，哪种颜色能帮你找到植被？'],
      ['Red','红色'],['Dark blue','深蓝色'],['Beige','米黄色'],
      ['The false-color key assigns red to plants. Another image could use a different key.','这组假彩色图用红色表示植被。别的影像可能用另一套图例。']),
    question(['Which detail helps match the same place across the two dates?','要在两幅图里对准同一地点，哪条线索最有用？'],
      ['A channel with two matching bends','两次转弯形状相似的水道'],['The brightest patch of red','最亮的红斑'],['The edge of a single wave','一道浪花的边缘'],
      ['The S-shaped channel is recognizable in both images. Color and water edges can shift.','两幅图都能认出 S 形河弯。颜色和水边的位置可能变化。']),
    question(['Which observation best supports new construction?','哪种观察最能支持这里有新建工程的推断？'],
      ['Rows of sharp corners replace pale open ground.','原来的浅色空地上多了成排的直角。'],['One water pixel looks darker.','一个水面像素变暗了。'],['The sea still looks blue.','海水看起来仍是蓝色。'],
      ['Repeated straight boundaries give evidence of building. A shade change alone has many explanations.','重复出现的笔直边界是人工修建的线索。单是颜色改变，原因可能有很多。']),
    question(['Why might a thin line appear in only one of the two May images?','两图都拍于五月，为什么有些细线只在一张图里看得见？'],
      ['The dates and sensors differ.','具体日期和传感器不同。'],['Both images show the same instant.','两图是同一时刻拍摄的。'],['The second view uses no light data.','后图没用光信号。'],
      ['MSS and ETM+ can show different levels of detail. The waterline can also move.','两种传感器分辨细节的能力不同。水边的位置也可能变化。']),
    question(['A batch contains 960 g of water and 40 g of salt. Half the water evaporates twice. What remains?','一份盐水含 960 克水和 40 克盐。水量连续两次减半，剩下多少？'],
      ['240 g water and 40 g salt','240 克水和 40 克盐'],['240 g water and 10 g salt','240 克水和 10 克盐'],['480 g water and 40 g salt','480 克水和 40 克盐'],
      ['Water falls to 480 g and then 240 g. Dissolved salt stays behind in this model.','水先剩 480 克，再剩 240 克。模型里，溶解的盐全都留下了。']),
    question(['A row of ponds gets lighter across the image. What can you infer?','一排池子颜色逐渐变浅，可以作出怎样的推断？'],
      ['Salt making is possible.','可能在晒盐。'],['The palest pond contains 14.3% salt.','颜色最浅的池里盐占 14.3%。'],['The water must flow toward the sea.','水一定流向大海。'],
      ['The pattern fits successive evaporation ponds. Display colors alone give neither salinity nor flow direction.','这种排列符合分池晒盐的情形。只凭图上颜色，不能确定盐度或水流方向。']),
    question(['Which evidence best supports shrimp farming in pond A in 2000?','哪项证据最能支持 A 池在 2000 年用于养虾？'],
      ['A record of a shrimp harvest there that year','当年在 A 池收虾的记录'],['A photograph of salt elsewhere in 1911','1911 年别处盐堆的照片'],['The rectangular outline alone','仅凭长方形轮廓'],
      ['The harvest record matches the place, time and activity. Salt workers also use rectangular ponds.','收虾记录能对上地点、时间和活动。盐工也会使用长方形的池子。']),
    question(['Why check where water leaves a coastal farm?','为什么要查海边养殖场的排水流向？'],
      ['Water may carry waste to nearby habitats.','水可能把废物带到附近的栖息地。'],['Drainage determines the satellite’s color key.','排水决定卫星图的配色。'],['A drain tells us the pond’s age.','有排水沟就知道池子建了多少年。'],
      ['The coast offers water and jobs. Planning drainage helps protect the places where other living things grow.','海岸提供水源和工作机会。合理安排排水有助于保护其他生物的栖息地。'])
  ];
  const host=$('questions');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  const {right,wrong,nextQ,again,q,done}=Lab.UI;
  const quizUI=[right,nextQ,again,...quiz.map(item=>({
    en:wrong.en+item.options[0].en,zh:wrong.zh+item.options[0].zh
  }))];
  const countText=(pattern,n)=>Object.fromEntries(['en','zh'].map(lang=>[lang,pattern[lang].replace('{t}',quiz.length).replace('{n}',n).replace('{s}',n)]));
  for(let i=0;i<=quiz.length;i++) {
    if (i) quizUI.push(countText(q,i));
    quizUI.push(countText(done,i));
  }
  const rows=items=>items.map(w=>[L(w),Lab.lang]);
  Lab.readAll(()=>rows([...copy,...quizUI]));
  if(window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(()=>rows(quiz.flatMap(item=>[item.q,...item.options,item.explain])));
  }
  const prompt=host.querySelector('.qtext'),explain=host.querySelector('.explain');
  prompt.tabIndex=explain.tabIndex=-1;
  host.querySelector('.feedback').setAttribute('role','status');
  function readQuiz() {
    [host.querySelector('.feedback'),host.querySelector('.qnext'),prompt.firstElementChild].forEach(el=>{
      if (el) readable(el,Lab.mixText(el));
    });
  }
  new MutationObserver(readQuiz).observe(host,{childList:true,subtree:true});
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) explain.focus();
    if(e.target.closest('.qnext')) prompt.focus();
  });
  Lab.onLang(()=>{translate();readQuiz()});
  Lab.ready(()=>{
    // Replace the duplicated, single-language catalog footer with our bilingual line.
    document.querySelector('.lab-footer > p')?.replaceWith($('standards'));
    all('.lab-nav [data-zh],.lab-footer .pn [data-zh]').forEach(el=>pair(el.dataset.en || el.textContent.trim(),el.dataset.zh));
    all('main [data-nav]').forEach(el=>pair(el.dataset.nav,el.dataset.navZh));
    // A slow image must not consume the sweep or override an early manual move.
    const scenes=all('#wipe img');
    const startSweep=()=>{
      if (!autoPending || reduced.matches || !$('missing').hidden || location.hash) return;
      if (scenes.every(img=>img.naturalWidth)) play();
    };
    scenes.forEach(img=>img.addEventListener('load',startSweep,{once:true}));
    startSweep();
  });
})();
