/* Qinghai Lake exhibit. No shared state or shared files are modified. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const T = {
    replay: B('Replay the wipe', '重播影像对比'),
    pauseWipe: B('Pause the wipe', '暂停影像对比'),
    play: B('Play model', '播放模型'), pause: B('Pause model', '暂停模型'),
    rising: B('Water rises because total inputs exceed evaporation.', '总来水大于蒸发，水位上升。'),
    falling: B('Water falls because evaporation exceeds total inputs.', '蒸发大于总来水，水位下降。'),
    balanced: B('Inputs equal evaporation, so model water level stays constant.', '来水与蒸发相等，模型水位不变。'),
    shadao: B('Look near the center. Compare the pale barrier around Shadao’s smaller water body. In 2022, water covers much of the southern barrier.', '看画面中部，比较沙岛附近水域的浅色沙堤。2022 年，南侧沙堤大部分被湖水覆盖。'),
    haiyan: B('Look toward the lower right. Follow the narrow barrier beside Haiyan Bay. Much less dry sand is visible in 2022.', '看右下方，沿海晏湾旁的狭长沙堤观察。2022 年可见的干沙明显减少。'),
    viewLabel: B('Compare the eastern shore of Qinghai Lake. Use the divider below, or select a tracing year.', '对比青海湖东岸。可用下方分界滑块，或选择年份描画。'),
    traceLabel: B('Shoreline tracing image. Arrow keys move the crosshair; Enter or Space adds a point.', '岸线描画图。方向键移动十字，回车或空格添加顶点。'),
    alt2010: B('Eastern Qinghai Lake on July 29, 2010; pale sand separates smaller waters.', '2010 年 7 月 29 日的青海湖东岸，浅色沙地隔开局部水域。'),
    alt2022: B('The same eastern shore on July 22, 2022; much of the sand barrier is under water.', '2022 年 7 月 22 日的同一处东岸，大部分沙堤已被水覆盖。'),
    duneAlt: B('Enlarged detail of dune ridges on the eastern shore in the 2022 Landsat image.', '2022 年卫星影像中东岸沙丘纹理的放大局部。'),
    shoreTitle: B('A low sand ridge exposed at lower water and submerged at higher water.', '低水位时露出的沙脊，在高水位时被淹没。'),
    basinTitle: B('Closed-basin lake water model', '内流湖水量模型'),
    basinDesc: B('Rain and river input add water; evaporation removes it. There is no river outlet.', '降水和河流来水增加蓄水，蒸发减少蓄水，没有河流出口。'),
    modelX: B('Model years', '模型年'), modelY: B('Level (m)', '水位（米）'),
    recordY: B('Elevation (m)', '高程（米）'), recordX: B('Year', '年份'),
    yearLabel: B('Select annual water level', '选择年度水位'),
    trace2010: B('Trace the 2010 shoreline', '描画 2010 年岸线'),
    trace2022: B('Trace the 2022 shoreline', '描画 2022 年岸线')
  };
  const questions = [
    {q:B('Which dates belong to the two satellite acquisitions?', '两期卫星影像的获取日期是哪一组？'),options:[B('July 29, 2010 and July 22, 2022', '2010 年 7 月 29 日和 2022 年 7 月 22 日'),B('May 10, 2023 and July 22, 2022', '2023 年 5 月 10 日和 2022 年 7 月 22 日'),B('January 1, 2010 and January 1, 2022', '2010 年 1 月 1 日和 2022 年 1 月 1 日')],answer:0,explain:B('The image dates describe acquisition. May 10, 2023 is the NASA article’s publication date.', '影像日期是卫星获取地面影像的日期。2023 年 5 月 10 日是 NASA 文章的发表日期。')},
    {q:B('Which statement describes a sand spit?', '哪句话描述了沙嘴？'),options:[B('A deep channel cut into rock', '在岩石中切出的深水道'),B('A narrow sand deposit attached to the shore at one end', '一端与岸相连、伸入水中的狭长沙地'),B('The height of a lake’s water surface', '湖面的高度')],answer:1,explain:B('A spit extends into water from the shore. Rising water can submerge its low parts.', '沙嘴从岸边伸入水中。水位上升时，低矮部分可能被淹没。')},
    {q:B('Which observation fits the selected eastern-shore images?', '哪项观察符合所选的东岸影像？'),options:[B('Every dune disappeared in 2022.', '2022 年所有沙丘都消失了。'),B('The entire lake dried out in 2010.', '2010 年整个青海湖都干涸了。'),B('Much of the visible 2010 sand barrier is covered by water in 2022.', '2010 年可见的沙堤，到 2022 年大部分被水覆盖。')],answer:2,explain:B('Compare the same barrier in both images. Submerged sand can remain below the water surface.', '要对比同一处沙堤。被淹没的沙仍可能留在水面以下。')},
    {q:B('What makes Qinghai Lake a closed-basin lake?', '青海湖为什么属于内流湖？'),options:[B('No rivers bring water into it.', '没有河流流入。'),B('It has no river outlet.', '没有流出的河流。'),B('Its water cannot evaporate.', '湖水不会蒸发。')],answer:1,explain:B('Rivers and precipitation supply water. Evaporation removes water even without a river outlet.', '河流和降水提供来水。即使没有河流出口，蒸发也会减少湖水。')},
    {q:B('In the model, rain is 400 mm, river input 500 mm, and evaporation 700 mm. What is the annual change?', '模型中，年降水 400 毫米，河流来水 500 毫米，蒸发 700 毫米。年变化是多少？'),options:[B('+200 mm', '增加 200 毫米'),B('−200 mm', '减少 200 毫米'),B('+1,600 mm', '增加 1600 毫米')],answer:0,explain:B('400 + 500 − 700 = 200 mm. Each term uses equivalent depth over the same effective lake area.', '400 + 500 − 700 = 200 毫米。每一项都换成同一有效湖面上的等效水深。')},
    {q:B('Which record directly supports a long-term water-level trend?', '哪种记录直接支持长期水位趋势？'),options:[B('One enlarged dune photograph', '一张放大的沙丘照片'),B('A hand-drawn local shoreline without dates', '一条没有日期的手绘局部岸线'),B('Many annual gauge measurements using a consistent reference', '使用一致高程基准的多年年度水位测量')],answer:2,explain:B('A level trend needs dated height measurements. Shoreline position and lake area are different quantities.', '水位趋势需要带日期的高度测量。岸线位置、湖面面积与水位是不同的量。')},
    {q:B('Why can’t these two local images provide the lake’s annual area-change rate?', '这两张局部影像为什么不能给出全湖面积的年变化率？'),options:[B('They show the entire lake with measured areas.', '它们已覆盖全湖，并给出了面积。'),B('They omit much of the lake and provide no measured areas.', '它们没有覆盖整个湖，也没有给出实测面积。'),B('All July images show identical water levels.', '所有七月影像的水位都相同。')],answer:1,explain:B('Whole-lake area requires a complete water boundary and consistent measurements. Two measured endpoints give only a period average, not each year’s changes.', '全湖面积需要完整的水域边界和一致的测量。即使有两个实测端点，也只能求时段平均变化，不能还原每一年的变化。')},
    {q:B('What can the turquoise water color alone tell us?', '只凭水体的青绿色，能判断什么？'),options:[B('An exact depth in meters', '精确到米的水深'),B('The exact amount of stored water', '精确的蓄水量'),B('Neither exact depth nor exact stored volume', '既不能确定精确水深，也不能确定精确蓄水量')],answer:2,explain:B('Color also depends on sediment, the bottom, lighting, and image processing. Depth needs calibrated measurements.', '颜色还受泥沙、湖底、光照和影像处理影响。测水深需要经过校准的测量。')}
  ];

  const fixedPairs = [...document.querySelectorAll('[data-zh]')].filter(el => !el.closest('[data-read-live]')).map(el => B(el.textContent.trim(), el.dataset.zh));
  const placeholders = [...document.querySelectorAll('[data-zh-placeholder]')].map(el => B(el.placeholder, el.dataset.zhPlaceholder));
  const quizFeedback = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...questions.map(q => B(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh))];
  const dateLabels = [...document.querySelectorAll('.date b,.date-pair b')].map(el => B(el.textContent, el.textContent));
  const allFixed = [...fixedPairs, ...dateLabels, ...placeholders, ...Object.values(T), ...quizFeedback,
    ...questions.flatMap(q => [q.q, ...q.options, q.explain])];
  const rows = allFixed.flatMap(x => [[x.en, 'en'], [x.zh, 'zh']]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows);
  else if (window.Lab && Lab.readAll) Lab.readAll(() => rows);
  // The reader joins caption/credit fragments into one clip. Register that exact rendered form too.
  if (window.Lab && Lab.collectAll && Lab.registerPoolBlocks) {
    for (const selector of ['.credit','.dune figcaption','.references']) {
      const html=document.querySelector(selector).innerHTML;
      Lab.registerPoolBlocks(()=>document.querySelector(selector),[html],(copy,markup)=>{
        copy.innerHTML=markup;
        if(copy.tagName==='DETAILS')copy.open=true;
        Lab.translate(copy);
      });
    }
  }
  // Only fixed teaching strings are inventoried. All computed values use data-read-live.
  const L = x => Lab.L(x);
  const setText = (id, text) => {
    const value=L(text), node=$(id);
    // Pinyin adds ruby text. Cache the source string so animation does not erase those annotations.
    if (node.dataset.lessonText!==value) {node.textContent=value;node.dataset.lessonText=value;}
  };
  const signed = (n, digits = 0) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(digits);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let wipe = 50, wipePlaying = !reduce.matches, wipeElapsed = 0;
  let activeSite = 'shadao', tracing = null, lastTrace = '2010';
  const traces = {'2010': [], '2022': []};
  let cursor = {x:740,y:545}, pointer = null;
  const model = {rain:400,river:500,evap:700,time:0,playing:!reduce.matches,reference:false};
  let modelVisible = false, graphNodes = null;
  let selectedYear = 2004;
  const levels = [{year:1961,level:3196.10},{year:2004,level:3192.86},{year:2019,level:3195.97}];

  function drawWipe() {
    $('wipe').value = String(wipe);
    $('image2010').style.clipPath = `inset(0 ${100-wipe}% 0 0)`;
    $('curtain').style.left = `${wipe}%`;
    $('curtain').hidden = wipe === 0 || wipe === 100;
    $('badge2010').hidden = wipe < 18;
    $('badge2022').hidden = wipe > 82;
    $('wipeValue').textContent = Lab.lang === 'zh' ? `2010 显示 ${Math.round(wipe)}%` : `${Math.round(wipe)}% shows 2010`;
    $('wipe').setAttribute('aria-valuetext', $('wipeValue').textContent);
    setText('wipePlay', wipePlaying ? T.pauseWipe : T.replay);
    $('viewer').classList.toggle('tracing', !!tracing);
    $('viewer').setAttribute('aria-label', L(tracing ? T.traceLabel : T.viewLabel));
    const box = activeSite === 'shadao' ? [525,345,440,340] : [945,600,465,325];
    ['x','y','width','height'].forEach((a,i) => $('focusBox').setAttribute(a, box[i]));
    setText('siteNote', T[activeSite]);
    document.querySelectorAll('[data-site]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.site === activeSite)));
  }
  function stopWipe() { wipePlaying = false; }
  function finishTracing() { tracing = null; drawTrace(); }
  function chooseWipe(n) { stopWipe(); finishTracing(); wipe = n; drawWipe(); }
  function drawTrace() {
    for (const year of ['2010','2022']) {
      $('line'+year).setAttribute('points', traces[year].map(p => `${p.x},${p.y}`).join(' '));
      $('trace'+year).setAttribute('aria-pressed', String(tracing === year));
    }
    $('cursor').toggleAttribute('hidden', !tracing);
    // SVG hidden has inconsistent rendering in older engines; display is explicit too.
    $('cursor').style.display = tracing ? '' : 'none';
    $('cursor').setAttribute('transform', `translate(${cursor.x} ${cursor.y})`);
    $('undo').disabled = traces[tracing || lastTrace].length === 0;
    $('clear').disabled = traces['2010'].length + traces['2022'].length === 0;
    const atLimit = !!tracing && traces[tracing].length >= 160;
    $('addPoint').disabled = !tracing || atLimit;
    $('traceLimit').hidden = !atLimit;
    $('traceEnd').disabled = !tracing;
    const points = n => `${n} ${n===1?'point':'points'}`;
    const status = tracing
      ? (Lab.lang === 'zh' ? `正在描画 ${tracing} 年：${traces[tracing].length} 个点。` : `Tracing ${tracing}: ${points(traces[tracing].length)}.`)
      : (Lab.lang === 'zh' ? `2010：${traces['2010'].length} 个点；2022：${traces['2022'].length} 个点。` : `2010: ${points(traces['2010'].length)}; 2022: ${points(traces['2022'].length)}.`);
    if ($('traceStatus').textContent !== status) $('traceStatus').textContent = status;
    drawWipe();
  }
  function addPoint() {
    if (!tracing) return;
    // A finite trace keeps SVG work bounded, including repeated keyboard input.
    if (traces[tracing].length >= 160) return;
    traces[tracing].push({...cursor});
    drawTrace();
  }
  function eventPosition(e) {
    const r = $('viewer').getBoundingClientRect();
    return {x:clamp((e.clientX-r.left)/r.width*1469,0,1469),y:clamp((e.clientY-r.top)/r.height*979,0,979)};
  }
  function chooseTrace(year) {
    stopWipe(); tracing = lastTrace = year; wipe = year === '2010' ? 100 : 0;
    drawTrace(); $('viewer').focus({preventScroll:true});
    $('viewer').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
  }

  const ns = 'http://www.w3.org/2000/svg';
  function svgNode(tag, attrs, text) {
    const n = document.createElementNS(ns, tag);
    for (const [key,value] of Object.entries(attrs || {})) n.setAttribute(key, value);
    if (text != null) n.textContent = text;
    return n;
  }
  function drawModelGraph() {
    const svg = $('modelGraph');
    const x = n => 62+n*125, y = n => 205-n*24;
    // Keep axes and text nodes stable during playback. Only the data shapes move.
    if (!graphNodes || graphNodes.lang !== Lab.lang) {
      svg.replaceChildren();
      for (const v of [0,2,4,6]) {
        svg.append(svgNode('path',{d:`M62 ${y(v)}H562`,class:'axis'}),svgNode('text',{x:48,y:y(v)+5,'text-anchor':'end',class:'graph-label','data-read-live':''},v));
      }
      for (const v of [0,1,2,3,4]) {
        svg.append(svgNode('text',{x:x(v),y:228,'text-anchor':'middle',class:'graph-label','data-read-live':''},v));
      }
      svg.append(svgNode('text',{x:12,y:28,class:'graph-label'},L(T.modelY)),svgNode('text',{x:562,y:273,'text-anchor':'end',class:'graph-label'},L(T.modelX)));
      graphNodes = {lang:Lab.lang,
        reference:svgNode('path',{d:`M62 ${y(3)}H562`,class:'reference-line'}),
        curve:svgNode('path',{class:'curve'}),dot:svgNode('circle',{r:6,class:'dot'})};
      svg.append(graphNodes.reference,graphNodes.curve,graphNodes.dot);
    }
    graphNodes.reference.style.display = model.reference ? '' : 'none';
    const rate = (model.rain+model.river-model.evap)/1000;
    graphNodes.curve.setAttribute('d',`M${x(0)} ${y(3)}L${x(model.time)} ${y(3+rate*model.time)}`);
    graphNodes.dot.setAttribute('cx',x(model.time));
    graphNodes.dot.setAttribute('cy',y(3+rate*model.time));
  }
  function syncFlow() {
    document.querySelector('.model').classList.toggle('paused', !model.playing || !modelVisible || document.hidden);
  }
  function drawModel() {
    const zh = Lab.lang === 'zh';
    const rate = (model.rain+model.river-model.evap)/1000;
    const h = 3 + rate*model.time;
    const left = 260-h*29.025, right = 340+h*29.025, y = 248-h*27;
    $('lakeWater').setAttribute('d', `M${left} ${y}H${right}L340 248H260Z`);
    $('lakeSurface').setAttribute('d', `M${left} ${y}H${right}`);
    $('levelGauge').setAttribute('d',`M292 ${y}H308M300 ${y}V248M292 248H308`);
    $('referenceWater').setAttribute('d', `M172.925 167H427.075`);
    $('referenceWater').style.display = model.reference ? '' : 'none';
    $('referenceWater').toggleAttribute('hidden', !model.reference);
    syncFlow();
    for (const [id,key] of [['rain','rain'],['river','river'],['evap','evap']]) {
      $(id).value = model[key];
      $(id+'Value').textContent = zh ? `${model[key]} 毫米／年` : `${model[key]} mm/year`;
      $(id).setAttribute('aria-valuetext', $(id+'Value').textContent);
    }
    $('levelValue').textContent = `${h.toFixed(2)} ${zh?'米':'m'}`;
    $('timeValue').textContent = `${model.time.toFixed(2)} ${zh?'模型年':'model years'}`;
    $('modelTime').value = String(model.time);
    $('modelTime').setAttribute('aria-valuetext',$('timeValue').textContent);
    $('equation').textContent = `${model.rain} + ${model.river} − ${model.evap} = ${signed(rate*1000)} ${zh?'毫米／年':'mm/year'}`;
    const unit = zh?'毫米':'mm';
    $('totalRain').textContent = `${(model.rain*model.time).toFixed(0)} ${unit}`;
    $('totalRiver').textContent = `${(model.river*model.time).toFixed(0)} ${unit}`;
    $('totalEvap').textContent = `${(model.evap*model.time).toFixed(0)} ${unit}`;
    $('totalChange').textContent = `${signed(rate*1000*model.time)} ${unit}`;
    setText('balanceReason',rate>0?T.rising:rate<0?T.falling:T.balanced);
    setText('modelPlay',model.playing?T.pause:T.play);
    $('reference').setAttribute('aria-pressed',String(model.reference));
    drawModelGraph();
  }
  function drawRecord() {
    const svg = $('recordGraph'); svg.replaceChildren();
    const x = v => 110+(v-1960)*8.1, y = v => 225-(v-3192)*35;
    for (const v of [3192,3194,3196]) {
      svg.append(svgNode('path',{d:`M110 ${y(v)}H605`,class:'axis'}),svgNode('text',{x:97,y:y(v)+5,'text-anchor':'end',class:'graph-label','data-read-live':''},v.toLocaleString('en-US')));
    }
    svg.append(svgNode('text',{x:12,y:28,class:'graph-label'},L(T.recordY)),svgNode('text',{x:605,y:315,'text-anchor':'end',class:'graph-label'},L(T.recordX)));
    for (const p of levels) {
      svg.append(svgNode('path',{d:`M${x(p.year)} 225V${y(p.level)}`,class:'record-stem'}));
      svg.append(svgNode('circle',{cx:x(p.year),cy:y(p.level),r:p.year===selectedYear?9:6,class:'dot'}));
      svg.append(svgNode('text',{x:x(p.year),y:267,'text-anchor':p.year===1961?'start':'middle',class:'graph-label','data-read-live':''},p.year));
    }
    const p = levels.find(p=>p.year===selectedYear);
    $('recordValue').textContent = `${p.year} · ${p.level.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})} ${Lab.lang==='zh'?'米':'m'}`;
    document.querySelectorAll('[data-year]').forEach(b=>{
      b.setAttribute('aria-pressed',String(+b.dataset.year===selectedYear));
      b.setAttribute('aria-label',`${L(T.yearLabel)} · ${b.dataset.year}`);
    });
  }
  function translateAccessible() {
    $('image2010').alt = L(T.alt2010); $('image2022').alt = L(T.alt2022);
    document.querySelector('.dune img').alt = L(T.duneAlt);
    setText('shoreDiagramTitle',T.shoreTitle); setText('basinTitle',T.basinTitle); setText('basinDesc',T.basinDesc);
    $('trace2010').setAttribute('aria-label', L(T.trace2010));
    $('trace2022').setAttribute('aria-label', L(T.trace2022));
  }
  Lab.ready(() => {
    $('viewer').tabIndex = 0;
    $('viewer').setAttribute('role','group');
    $('viewer').setAttribute('aria-describedby','wipeCaption');
    $('only2010').onclick = () => chooseWipe(100);
    $('only2022').onclick = () => chooseWipe(0);
    $('both').onclick = () => chooseWipe(50);
    $('wipe').oninput = () => chooseWipe(+$('wipe').value);
    $('wipePlay').onclick = () => {
      if (wipePlaying) stopWipe();
      else {finishTracing();wipeElapsed=0;wipe=50;wipePlaying=true;}
      drawWipe();
    };
    $('wipeReset').onclick = () => {
      pointer=null;stopWipe();wipe=50;wipeElapsed=0;activeSite='shadao';tracing=null;cursor={x:740,y:545};
      traces['2010']=[];traces['2022']=[];drawTrace();
    };
    document.querySelectorAll('[data-site]').forEach(b => b.onclick = () => {activeSite=b.dataset.site;drawWipe();});
    $('trace2010').onclick = () => chooseTrace('2010');
    $('trace2022').onclick = () => chooseTrace('2022');
    $('traceEnd').onclick = finishTracing;
    $('undo').onclick = () => {traces[tracing||lastTrace].pop();drawTrace();};
    $('clear').onclick = () => {traces['2010']=[];traces['2022']=[];drawTrace();};
    $('addPoint').onclick = addPoint;
    $('viewer').addEventListener('pointerdown', e => {
      if (e.button!==0 || pointer) return;
      stopWipe();
      pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start:wipe,cursor:{...cursor},tracing,moved:false};
      $('viewer').setPointerCapture(e.pointerId);
      if (!tracing) {wipe=eventPosition(e).x/1469*100;drawWipe();}
    });
    $('viewer').addEventListener('pointermove', e => {
      if (!pointer || pointer.id!==e.pointerId) return;
      if (Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8) pointer.moved=true;
      if (!pointer.tracing) {wipe=eventPosition(e).x/1469*100;drawWipe();}
    });
    $('viewer').addEventListener('pointerup', e => {
      if (!pointer || pointer.id!==e.pointerId) return;
      const p=pointer;pointer=null;
      if ($('viewer').hasPointerCapture(e.pointerId)) $('viewer').releasePointerCapture(e.pointerId);
      const r=$('viewer').getBoundingClientRect();
      if(p.tracing && !p.moved && e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) {cursor=eventPosition(e);addPoint();}
    });
    const cancelPointer = () => {
      if(!pointer)return;
      const id=pointer.id;
      wipe=pointer.start;cursor=pointer.cursor;pointer=null;
      if($('viewer').hasPointerCapture(id))$('viewer').releasePointerCapture(id);
      drawTrace();
    };
    $('viewer').addEventListener('pointercancel',cancelPointer);
    $('viewer').addEventListener('lostpointercapture',cancelPointer);
    $('viewer').addEventListener('keydown',e=>{
      if(e.key==='Escape' && pointer){e.preventDefault();cancelPointer();return;}
      if(!tracing) {
        if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) {e.preventDefault();stopWipe();wipe=e.key==='Home'?0:e.key==='End'?100:clamp(wipe+(e.key==='ArrowRight'?5:-5),0,100);drawWipe();}
        return;
      }
      const delta=e.shiftKey?70:14;
      if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))e.preventDefault();
      if(e.key==='ArrowLeft')cursor.x=clamp(cursor.x-delta,0,1469);
      if(e.key==='ArrowRight')cursor.x=clamp(cursor.x+delta,0,1469);
      if(e.key==='ArrowUp')cursor.y=clamp(cursor.y-delta,0,979);
      if(e.key==='ArrowDown')cursor.y=clamp(cursor.y+delta,0,979);
      if(e.key==='Enter'||e.key===' ')addPoint();
      if(e.key==='Escape')finishTracing();
      drawTrace();
    });
    for (const key of ['rain','river','evap']) $(key).oninput=()=>{model[key]=+$(key).value;model.playing=false;drawModel();};
    $('modelTime').oninput=()=>{model.time=+$('modelTime').value;model.playing=false;drawModel();};
    $('modelPlay').onclick=()=>{if(model.time>=4)model.time=0;model.playing=!model.playing;drawModel();};
    $('modelReplay').onclick=()=>{model.time=0;model.playing=true;drawModel();};
    $('modelReset').onclick=()=>{Object.assign(model,{rain:400,river:500,evap:700,time:0,playing:false,reference:false});drawModel();};
    $('reference').onclick=()=>{model.reference=!model.reference;drawModel();};
    // SVG viewBox scaling must not shrink teaching labels below normal reading size.
    const labelSizer=new ResizeObserver(entries=>{
      for(const {target} of entries){
        const scale=target.getScreenCTM()?.a;
        if(scale>0)target.style.setProperty('--diagram-font',`${14.5/scale}px`);
      }
    });
    document.querySelectorAll('#basin,#modelGraph,#recordGraph,.shore-diagram').forEach(svg=>labelSizer.observe(svg));
    // Native ranges edit on input, before a drag is committed. Roll back cancelled gestures too.
    let rangeGesture=null,blockedRange=null;
    const cancelRange=()=>{
      if(!rangeGesture)return;
      const saved=rangeGesture;rangeGesture=null;
      blockedRange={input:saved.input,value:saved.value};
      if(saved.input.hasPointerCapture(saved.id))saved.input.releasePointerCapture(saved.id);
      wipe=saved.wipe;tracing=saved.tracing;lastTrace=saved.lastTrace;stopWipe();
      Object.assign(model,saved.model,{playing:false});drawTrace();drawModel();
    };
    document.querySelectorAll('input[type=range]').forEach(input=>{
      input.addEventListener('pointerdown',e=>{
        blockedRange=null;
        if(e.button!==0 || rangeGesture)return;
        rangeGesture={id:e.pointerId,input,value:input.value,wipe,tracing,lastTrace,model:{...model}};
      },true);
      input.addEventListener('input',e=>{
        if(blockedRange?.input===input){input.value=blockedRange.value;e.stopImmediatePropagation();}
      },true);
      input.addEventListener('pointercancel',cancelRange);
      input.addEventListener('lostpointercapture',cancelRange);
      input.addEventListener('keydown',e=>{
        if(e.key==='Escape' && rangeGesture){e.preventDefault();cancelRange();}
        else blockedRange=null;
      });
    });
    window.addEventListener('pointerup',e=>{
      if(rangeGesture && rangeGesture.id===e.pointerId)rangeGesture=null;
    },true);
    window.addEventListener('blur',()=>{cancelPointer();cancelRange();});
    document.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{selectedYear=+b.dataset.year;drawRecord();});
    document.querySelectorAll('.speak').forEach(b=>b.onclick=()=>Lab.speak($(b.dataset.read).textContent));
    for(const img of document.querySelectorAll('.viewer img')) {
      img.addEventListener('error',()=>{$('imageFailure').hidden=false;});
      if(img.complete && img.naturalWidth===0)$('imageFailure').hidden=false;
    }
    Lab.quiz($('quiz'),questions,{count:8});
    $('quiz').querySelector('.feedback').setAttribute('role','status');
    $('quiz').querySelector('.explain').setAttribute('aria-live','polite');
    // Disabled answers and a newly hidden Next button must not strand keyboard focus.
    $('quiz').addEventListener('click',e=>{
      if(e.target.closest('.opt')) $('quiz').querySelector('.qnext').focus({preventScroll:true});
      if(e.target.closest('.qnext')) {
        const target=$('quiz').querySelector('.opt') ? $('quiz').querySelector('.qtext') : $('quiz').querySelector('.qnext');
        target.tabIndex=-1; target.focus({preventScroll:true});
        if(target.matches('.qnext'))target.removeAttribute('tabindex');
      }
    });
    // Year and score counters in the shared quiz are generated live data.
    const tagQuizLive=()=>document.querySelectorAll('#quiz .qtext small,#quiz .qtext>span[data-noread]').forEach(n=>n.setAttribute('data-read-live',''));
    new MutationObserver(tagQuizLive).observe($('quiz'),{childList:true,subtree:true});tagQuizLive();
    Lab.onLang(()=>{translateAccessible();drawTrace();drawModel();drawRecord();});
    let last=0,visible=true;
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{rootMargin:'100px'});
    observer.observe($('images'));
    new IntersectionObserver(entries=>{modelVisible=entries[0].isIntersecting;syncFlow();},{rootMargin:'100px'}).observe($('budget'));
    document.addEventListener('visibilitychange',()=>{last=0;syncFlow();});
    reduce.addEventListener('change',e=>{if(e.matches){stopWipe();model.playing=false;drawWipe();drawModel();}});
    function frame(now) {
      const dt=last?Math.min((now-last)/1000,.08):0;last=now;
      if(!document.hidden) {
        if(wipePlaying && visible && !pointer) {
          wipeElapsed+=dt;
          // One slow excursion each way, then return to the default divider.
          const phase=Math.min(wipeElapsed/12,1);
          wipe=50+48*Math.sin(phase*Math.PI*2);
          if(phase>=1){wipe=50;wipePlaying=false;}
          drawWipe();
        }
        if(model.playing && modelVisible) {
          // Explicit playback advances one model year in three seconds.
          model.time=Math.min(4,model.time+dt/3);
          if(model.time>=4)model.playing=false;
          drawModel();
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})();
