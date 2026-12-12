(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const {L} = Lab;
  const texts = [];
  function pair(en, zh) {
    const value = {en,zh};
    texts.push(value);
    return value;
  }
  const fixed = all('header [data-zh], main [data-zh]').map(el => [el,pair(el.textContent,el.dataset.zh)]);
  function speakable(el, text) {
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify([text]);
  }
  function put(id, value) {
    const el = $('#'+id);
    el.hidden = !value;
    if (!value) {
      el.textContent='';
      delete el.dataset.last;
      delete el.dataset.readPara;
      return;
    }
    if (el.dataset.last === L(value) && el.lang===Lab.lang) return;
    el.textContent = el.dataset.last = L(value);
    speakable(el, L(value));
  }
  function pressed(button, active) {
    button.setAttribute('aria-pressed', String(active));
  }
  function readout(id, text, speech, input) {
    const el=$('#'+id);
    el.textContent = text;
    // data-read-live keeps changing values out of the recording collector.
    speakable(el, speech);
    el.setAttribute('aria-live','off');
    if (input) input.setAttribute('aria-valuetext', speech);
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const initial = () => ({i:3, trace:'husk', ref:'common', outline:true, offset:0, record:0,
    pins:{material:true, date:false, layers:false}});
  let state = initial();
  // Visual estimates of the red series (lemma + palea) in Lu et al. Fig. 4.
  // A few percent is below the resolution we want to imply here.
  const shares = [0,11,3,83,2,7,25,65,97,60,8,2,6,41,68,0];
  const depthValue = () => ((26+state.i)/10).toFixed(1);
  const depthText = () => depthValue() + (Lab.lang === 'zh' ? ' 米' : ' m');
  const words = {
    replay:pair('Replay','重播'), pause:pair('Pause','暂停'), resume:pair('Resume','继续'),
    rich:pair('Waves from a husk','谷壳的波纹'),
    richInfo:pair('Husk traces make up over half the count here. The lens shows their wavy edges.','这里的谷壳植硅体超过一半。镜中画出了边缘的波纹。'),
    mix:pair('More than husks','谷壳之外的痕迹'),
    mixInfo:pair('Other traces outnumber husk traces here. The sketch shows a grass leaf as one example.','这里其他类型的植硅体更多。镜中以禾本科植物的叶片为例。'),
    edge:pair('End of the sample series','取样区的端点'),
    edgeInfo:pair('Very few traces here come from husks. The lens shows a grass leaf as an example.','这里的谷壳痕迹很少。镜中以禾草叶片为例。'),
    near:pair('A changing mix','成分在变化'),
    nearInfo:pair('Husks account for less than half the traces. Move one step deeper to see their share rise.','谷壳痕迹还不到一半。再往下一格，看看占比怎样上升。'),
    old:pair('A · Cishan husk','A · 磁山谷壳'), leaf:pair('Grass leaf · Sketch','禾草叶片 · 示意图'),
    common:pair('B · Common millet','B · 现代黍'), foxtail:pair('H · Foxtail millet','H · 现代粟'),
    drawn:pair('Illustrated comparison · Photos unavailable. The drawings have no scale.','显微照片暂未载入，先看对照示意图。绘图未按比例。'),
    photo:pair('Microscope photos · Look along the bright cell edges.','显微照片 · 顺着发亮的细胞边缘看。'),
    leafPhoto:pair('Leaf sketch beside a modern husk photo. Only the photo has a scale bar.','左边是叶片示意图。右边是现代谷壳照片，只有照片上有标尺。'),
    more:pair('Show outline','叠加轮廓'), less:pair('Hide outline','隐藏轮廓'),
    compareCommon:pair('Both husks show rows of narrow bends. This resemblance supports a common millet identification.','两边谷壳上都有一排排细长的弯。这个相似点支持把它认作黍。'),
    compareFox:pair('Look at the rounded loops in foxtail millet. They pinch in at the base, unlike the long waves in A.','留意粟的圆弯，底部向内收。图 A 里的波纹更细长。'),
    compareLeaf:pair('The leaf sketch shows a different cell pattern. Without the husk edge, this comparison cannot separate the two millets.','叶片的细胞排列不同。少了谷壳边缘的波纹，这样就分不出黍和粟了。'),
    identity:pair('Lu’s team matched the wavy husk edges and other features to common millet (2009, Fig. 2).','吕厚远等对照谷壳波纹等特征，认出这里有黍（2009，图 2）。'),
    noIdentity:pair('A leaf trace alone leaves the millet species open. The team used husks to tell them apart (Lu et al., 2009, Fig. 2).','只看叶片还分不出黍和粟。研究者用谷壳作了区分（吕厚远等，2009，图 2）。'),
    storage:pair('Three husk-rich layers alternate with three mixed layers. If undisturbed, this pattern suggests grain storage (Lu et al., 2009, Fig. 4).','三层谷壳较多的堆积与三层混合物相间。若层次未被打乱，这种排列支持储粮的推断（吕厚远等，2009，图 4）。'),
    choose:pair('Try attaching the date. Its sample code stays with it.','试着加上测年记录。样品编号也会一起出现。'),
    addLayers:pair('Add the layers to connect the pit to a possible use.','加上堆积层次，看看窖穴可能有什么用途。'),
    addHusk:pair('Add the microscope evidence to discuss the plant.','加上显微镜下的证据，再谈作物种类。'),
    complete:pair('Label complete. Remove one piece of evidence and see which claim loses its support.','展签完成了。三条证据都已贴上。试着取下一条，看看哪句话少了依据。'),
    shapeOnly:pair('Only the husk comparison can restore the missing pattern. Try switching back to the husk.','要找回那排波纹，可以回到显微镜前换上谷壳。'),
    reset:pair('Reset the pit, microscope and label','重置剖面、显微镜和展签'),
    center:pair('Centered','居中')
  };
  // Match Fig. 3 ranges to the black markers in Fig. 4. Positions are approximate.
  const records = [
    {older:10124, younger:9870,
      name:pair('CS-I-17 · 10,124–9,870 cal BP','CS-I-17 · 距今 10,124—9,870 年'),
      note:pair('GZ1973 · Near 3.6 m in Figure 4. Subtract 9,870 from 10,124. The 254-year range fits inside the range for CS-I-18.','GZ1973 · 图 4 中约在 3.6 米处。10,124 减去 9,870，跨度为 254 年。这段范围落在 CS-I-18 的范围内。')},
    {older:10566, younger:9671,
      name:pair('CS-I-18 · 10,566–9,671 cal BP','CS-I-18 · 距今 10,566—9,671 年'),
      note:pair('CNL-188 · Near 3.5 m in Figure 4. This range spans 895 years and overlaps both other ranges. Its width reflects uncertainty about the date.','CNL-188 · 图 4 中约在 3.5 米处。跨度为 895 年，与另两段都有重叠。横条越宽，年代就越难确定。')},
    {older:10493, younger:10295,
      name:pair('CS-I-34 · 10,493–10,295 cal BP','CS-I-34 · 距今 10,493—10,295 年'),
      note:pair('GZ1975 · Near 2.7 m in Figure 4. This 198-year range falls earlier than the deeper CS-I-17 range. Depth alone can mislead us.','GZ1975 · 图 4 中约在 2.7 米处。横条跨度为 198 年。它比更深处的 CS-I-17 年代范围还早。只看深浅可能会误判年代。')}
  ];

  for (const r of records) {
    r.line=pair(r.name.en+' (Lu et al., 2009, Fig. 3). The harvest date remains uncertain (Stevens & Fuller, 2017).',
      r.name.zh+'（吕厚远等，2009，图 3）。收获时间仍难确定（史蒂文斯、富勒，2017）。');
  }

  // Reusable mineral line drawings. No per-frame drawing work.
  function waves(kind, count, scale, x, y) {
    const segment = kind==='foxtail'
      ? 'c7 0 8 0 4 -6c-6 -13 21 -13 15 0c-4 6 -3 6 4 6'
      : 'c6 0 4 -14 10 -14s4 14 10 14';
    return '<path transform="translate('+x+' '+y+') scale('+scale+')" d="M0 0'+segment.repeat(count)+'"/>';
  }
  function leafRows(){
    return Array.from({length:6},(_,i)=>{
      const cells = '<path d="M-24 0 Q-29 -12 -18 -12 C-12 -12 -10 -4 0 -4 S12 -12 18 -12 Q29 -12 24 0 Q29 12 18 12 C12 12 10 4 0 4 S-12 12 -18 12 Q-29 12 -24 0Z"/>';
      return '<g transform="translate('+(i%2?28:0)+' '+(i*48-122)+')"><path d="M-220 19H220"/>'+
        Array.from({length:7},(_,j)=>'<g transform="translate('+(j-3)*63+' 0)">'+cells+'</g>').join('')+'</g>';
    }).join('');
  }
  function makeField(kind) {
    const rows = kind==='leaf' ? leafRows() : Array.from({length:6},(_,i)=>
      waves(kind,12,1.62+i%3*.1,-201+i%2*17,i*54-120)).join('');
    return '<g transform="rotate(-13)" stroke-linecap="round" fill="none">'+
      '<g stroke="#031a29" stroke-width="11" opacity=".68" transform="translate(3 4)">'+rows+'</g>'+
      '<g stroke="#72d3bf" stroke-width="6" opacity=".43">'+rows+'</g>'+
      '<g stroke="#fff2b0" stroke-width="2.8">'+rows+'</g>'+
      '<g stroke="#fffdec" stroke-width=".95" transform="translate(0 -1)">'+rows+'</g></g>';
  }
  const drawings = Object.fromEntries(['common','foxtail','leaf'].map(k=>[k,makeField(k)]));
  const bars = shares.map(v=>{
    const bar=document.createElement('i');
    bar.style.setProperty('--height',(v<5?3:v)+'%');
    $('#profile').append(bar);
    return bar;
  });
  const dateButtons = records.map((r,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<span></span><i aria-hidden="true"></i>';
    b.style.setProperty('--start',(10600-r.older)/10+'%');
    b.style.setProperty('--span',(r.older-r.younger)/10+'%');
    b.onclick=()=>{state.record=i; updateLabel();};
    $('#dates').append(b);
    return b;
  });
  function showDepth() {
    const i=state.i, share=shares[i], y=151+17.2*i;
    const type=share>50?'rich':(i===0||i===15)?'edge':share>20?'near':'mix';
    const kind=share>20?'common':'leaf';
    $('#depth').value=i;
    $('#cursor').setAttribute('transform','translate(0 '+y+')');
    $('#leader').setAttribute('d','M300 '+y+'L526 246');
    if ($('#cells').dataset.kind!==kind) {
      $('#cells').dataset.kind=kind;
      $('#cells').innerHTML=drawings[kind];
    }
    bars.forEach((b,j)=>b.classList.toggle('here',j===i));
    $('#up').disabled=i===0;
    $('#down').disabled=i===15;
    const zh=Lab.lang==='zh';
    const depthSpeech=zh?'深度 '+depthText():'Depth '+depthValue()+' meters';
    const shareSpeech=zh?(share<5?'占比不到百分之五':'占比约为百分之'+share):
      (share<5?'Less than five percent':'About '+share+' percent');
    const display=share<5?'< 5%':'≈ '+share+'%';
    $('#lensValue').textContent=display;
    $('#fraction').setAttribute('stroke-dasharray',(share<5?3:share)+' 100');
    readout('metres',depthText(),depthSpeech);
    $('#depth').setAttribute('aria-valuetext',depthSpeech+', '+shareSpeech);
    readout('share',display,shareSpeech);
    put('sampleTitle',words[type]);
    put('sampleInfo',words[type+'Info']);
    readout('originDepth',depthText(),depthSpeech);
    readout('labelDepth',depthText(),depthSpeech);
  }
  function sketch(where,kind) {
    const el=$(where+' .sketch');
    if(el.dataset.kind===kind) return;
    el.dataset.kind=kind;
    el.innerHTML='<g transform="translate(52 37) scale(.33)">'+drawings[kind]+'</g>';
  }
  function updateOffset() {
    $('#offset').value=state.offset;
    const dx=state.offset;
    $('#left').disabled=dx===-18;
    $('#right').disabled=dx===18;
    $('#guide').setAttribute('transform','translate('+(dx*1.04)+' 0)');
    const label=dx===0 ? L(words.center) :
      (dx<0?'← ':'→ ')+Math.abs(dx)+'%';
    const speech=dx===0?label:
      (Lab.lang==='zh'?(dx<0?'左移':'右移'):(dx<0?'Left ':'Right '))+Math.abs(dx)+'%';
    readout('shift',label,speech,$('#offset'));
  }
  const photos = all('.micro');
  function microscope(){
    const leaf=state.trace==='leaf', common=state.ref==='common';
    const loaded=photos.every(im=>im.complete && im.naturalWidth);
    $('#ancient').classList.toggle('illustrated',leaf||!loaded);
    $('#modern').classList.toggle('illustrated',!loaded);
    $('#modern').classList.toggle('fox',!common);
    sketch('#ancient',leaf?'leaf':'common');
    sketch('#modern',state.ref);
    put('oldCap',leaf?words.leaf:words.old);
    put('refCap',words[state.ref]);
    put('imageStatus',!loaded?words.drawn:leaf?words.leafPhoto:words.photo);
    all('[data-trace]').forEach(b=>pressed(b,state.trace===b.dataset.trace));
    all('[data-ref]').forEach(b=>pressed(b,state.ref===b.dataset.ref));
    put('outline',state.outline?words.less:words.more);
    $('#offsetBox').hidden=!state.outline;
    $('#align').disabled=!state.outline;
    $('#ancient').classList.toggle('movable',state.outline);
    // Simplified reference profiles shown at equal drawing scale on both panels.
    const line=waves(state.ref, common ? 6 : 4, common ? .54 : .64, 19, common ? 29 : 40);
    for(const id of ['guide','modelLine']){
      $('#'+id).innerHTML=state.outline?line:'';
    }
    updateOffset();
    put('match',leaf?words.compareLeaf:common?words.compareCommon:words.compareFox);
    updateLabel();
  }
  function updateLabel(){
    const {pins,record,trace}=state;
    dateButtons.forEach((b,i)=>{
      const name=L(records[i].name);
      if(b.lang!==Lab.lang)b.querySelector('span').textContent=name;
      speakable(b,name);
      pressed(b,record===i);
    });
    put('dateNote',records[record].note);
    all('[data-pin]').forEach(b=>pressed(b,pins[b.dataset.pin]));
    put('material',pins.material && (trace==='leaf'?words.noIdentity:words.identity));
    put('date',pins.date && records[record].line);
    $('#dateLimit').hidden=!pins.date;
    put('layers',pins.layers && words.storage);
    $('#clearLabel').disabled=!Object.values(pins).some(Boolean);
    const hint=!pins.date?words.choose:!pins.layers?words.addLayers:!pins.material?words.addHusk:
      trace==='leaf'?words.shapeOnly:words.complete;
    put('captionHint',hint);
    $('#captionHint').classList.toggle('complete',hint===words.complete);
  }
  let timer=null, paused=false;
  function playName(){put('play',timer!==null?words.pause:paused?words.resume:words.replay);}
  function stop(hold=false){
    clearInterval(timer);
    timer=null;
    paused=hold;
    $('#land').classList.remove('intro');
    playName();
  }
  function reset(){
    cancelDrag();
    stop();
    state=initial();
    showDepth();
    microscope();
    if(!motion.matches) {
      const land=$('#land');
      land.classList.remove('intro');
      void land.offsetWidth;
      land.classList.add('intro');
    }
  }
  function moveTo(i){
    stop();
    state.i=Math.max(0,Math.min(15,i));
    showDepth();
  }
  $('#play').onclick=()=>{
    cancelDrag();
    if(timer!==null){stop(true);return;}
    if(!paused)moveTo(0);
    paused=false;
    timer=setInterval(()=>{
      state.i++;
      showDepth();
      if(state.i===15)stop();
    },1300);
    playName();
  };
  $('#reset').onclick=reset;
  $('#up').onclick=()=>moveTo(state.i-1);
  $('#down').onclick=()=>moveTo(state.i+1);
  // Keep one reversible preview for the cutaway, chart, gold guide and sliders.
  let drag=null, cancelledRange=null;
  function shiftTo(x){
    state.offset=Math.max(-18,Math.min(18,Math.round(x)));
    updateOffset();
  }
  function endDrag(commit){
    if(!drag)return;
    const {node,id,restore}=drag;
    drag=null;
    if(node.hasPointerCapture(id))node.releasePointerCapture(id);
    if(!commit){
      // Native range thumbs can keep sending input after Escape until the mouse is released.
      if(node.type==='range')cancelledRange={node,id};
      restore();
    }
  }
  const cancelDrag=()=>endDrag(false);
  function enableDrag(node,depth,preview){
    node.addEventListener('pointerdown',e=>{
      if(drag||!e.isPrimary||e.button!==0||(node.id==='ancient'&&!state.outline))return;
      cancelledRange=null;
      if(depth)stop();
      const i=state.i, offset=state.offset;
      drag={node,id:e.pointerId,rect:node.getBoundingClientRect(),start:e.clientX,offset,
        restore:()=>depth?moveTo(i):shiftTo(offset)};
      if(preview){
        node.setPointerCapture(e.pointerId);
        preview(e,drag);
      }
    });
    const active=e=>drag?.node===node&&drag.id===e.pointerId;
    if(preview)node.addEventListener('pointermove',e=>{if(active(e))preview(e,drag);});
    node.addEventListener('lostpointercapture',e=>{if(active(e))cancelDrag();});
  }
  window.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId)endDrag(true);
    if(cancelledRange?.id===e.pointerId)cancelledRange=null;
  },true);
  window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelDrag();},true);
  window.addEventListener('blur',cancelDrag);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')cancelDrag();
    else if(e.target===cancelledRange?.node)cancelledRange=null;
  });
  enableDrag($('.probeArea'),true,e=>{
    const {top,height}=$('#land').getBoundingClientRect();
    const i=Math.round(((e.clientY-top)*448/height-151)/17.2);
    if(i!==state.i)moveTo(i);
  });
  enableDrag($('#profile'),true,(e,{rect})=>{
    const i=Math.floor((e.clientX-rect.left)*bars.length/rect.width);
    if(i!==state.i)moveTo(i);
  });
  enableDrag($('#ancient'),false,(e,{start,offset,rect})=>{
    shiftTo(offset+100*(e.clientX-start)/rect.width);
  });
  enableDrag($('#depth'),true);
  enableDrag($('#offset'),false);
  for(const input of [$('#depth'),$('#offset')]){
    input.oninput=()=>{
      const depth=input.id==='depth';
      if(cancelledRange?.node===input){
        input.value=depth?state.i:state.offset;
        return;
      }
      if(depth)moveTo(+input.value);
      else shiftTo(+input.value);
    };
  }
  $('#left').onclick=()=>shiftTo(state.offset-1);
  $('#right').onclick=()=>shiftTo(state.offset+1);
  $('#clearLabel').onclick=()=>{
    state.pins={material:false,date:false,layers:false};
    updateLabel();
  };
  all('[data-ref],[data-trace]').forEach(b=>b.onclick=()=>{
    if(b.dataset.ref)state.ref=b.dataset.ref;
    if(b.dataset.trace)state.trace=b.dataset.trace;
    state.offset=0;
    microscope();
  });
  $('#align').onclick=()=>{state.offset=0;updateOffset();};
  $('#outline').onclick=()=>{state.outline=!state.outline;microscope();};
  all('[data-pin]').forEach(b=>b.onclick=()=>{
    const key=b.dataset.pin;
    state.pins[key]=!state.pins[key];
    updateLabel();
  });
  photos.forEach(im=>{im.onload=im.onerror=microscope;});
  const sitePhoto=$('.pitPhotos img');
  sitePhoto.onerror=()=>{$('.fieldPhoto').hidden=true;};
  if(sitePhoto.complete && !sitePhoto.naturalWidth)sitePhoto.onerror();
  all('.crops img').forEach(im=>{
    im.onerror=()=>{im.hidden=true;};
    if(im.complete && !im.naturalWidth)im.hidden=true;
  });
  function pauseScan(){if(timer!==null)stop(true);}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();pauseScan();}});
  if(window.IntersectionObserver){
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pauseScan();}).observe($('.exhibit'));
  }
  $('.survey .go').addEventListener('click',pauseScan);
  for(const section of all('#scope,#record,#check')){
    section.addEventListener('focusin',pauseScan);
    section.addEventListener('pointerdown',pauseScan);
  }

  function question(q, correct, other, distractor, explain) {
    return {q,options:[correct,other,distractor],answer:0,explain};
  }
  const quiz=[
    question(pair('What does CS-I name in this study?','研究中的 CS-I 指什么？'),
      pair('A pit dug into the earth','一个挖在土里的窖穴'),
      pair('A particular grain inside the pit','坑里的一粒谷物'),
      pair('A modern millet variety','一种现代谷物品种'),
      pair('CS-I identifies the pit. Samples from its contents have longer codes, such as CS-I-17.','CS-I 是窖穴编号。坑内材料的样品编号更长，例如 CS-I-17。')),
    question(pair('A bag says “CS-I, 2.9 m.” What would we lose by erasing the depth?','样品袋上写着“CS-I，2.9 米”。擦掉深度会丢失什么？'),
      pair('The sample’s position among the layers','样品在各层中的位置'),
      pair('The name of the pit','窖穴的编号'),
      pair('The shape of each phytolith','每个植硅体的形状'),
      pair('Depth connects the sample to the layer above and the layer below. That context helps reveal patterns.','深度把样品和上下层联系起来。有了出土背景，才容易发现排列规律。')),
    question(pair('Why compare the Cishan traces with a modern husk?','为什么要把磁山的痕迹与现代谷壳对照？'),
      pair('The modern specimen comes from a known species.','现代标本的种类已知。'),
      pair('Modern and ancient plants grew in the same year.','现代作物和古代作物生长在同一年。'),
      pair('A modern husk tells us how deep the pit was.','现代谷壳能告诉我们窖穴有多深。'),
      pair('The known specimen provides a reference. Similar features can help identify the ancient material.','已知种类的标本可以作参照。相似的特征有助于判断古代材料是什么。')),
    question(pair('Which clue disappears when a leaf replaces the husk?','换成叶片后，哪条线索消失了？'),
      pair('The distinctive waves along the husk cells','谷壳细胞边缘有特点的波纹'),
      pair('Every trace of plant silica','植物留下的全部二氧化硅'),
      pair('The record of the pit’s location','窖穴所在地的记录'),
      pair('Leaves can preserve silica. They lack the specific husk edges used in this comparison.','叶片也能留下植硅体。但叶片没有这次对照用的谷壳边缘。')),
    question(pair('Which identification did the researchers support for CS-I husks?','研究者认为 CS-I 的谷壳来自哪种作物？'),
      pair('Common millet, after comparing several husk features','综合谷壳的多种特征，判断为黍'),
      pair('Foxtail millet, from the pit depth alone','只凭窖穴深度，判断为粟'),
      pair('Both species, because both are cereal crops','两种都有，因为它们都属于谷物'),
      pair('The η-like bends are one clue for common millet. The researchers checked five features together.','像 η 的波纹是识别黍的一条线索。研究者综合核对了五种特征。')),
    question(pair('Which source gives an age estimate for CS-I-17?','哪条资料给出了 CS-I-17 样品的年代估计？'),
      pair('Its radiocarbon record in Figure 3','图 3 中该样品的碳十四测年记录'),
      pair('The white scale bar in Figure 2','图 2 中的白色标尺'),
      pair('The height of a peak in Figure 4','图 4 中一处高峰的高度'),
      pair('A scale bar gives length. A peak gives a proportion. The dated sample has its own lab record.','标尺表示长度，峰高反映占比。测年样品另有实验室记录。')),
    question(pair('The ranges for CS-I-17 and CS-I-18 overlap. What can we say about the harvests?','CS-I-17 和 CS-I-18 的年代范围重叠。能判断收获的先后吗？'),
      pair('Their order remains uncertain.','先后顺序仍难确定。'),
      pair('They happened in the same year.','两次收获一定在同一年。'),
      pair('The wider range must mean an earlier harvest.','范围越宽，收获一定越早。'),
      pair('Overlapping ranges allow more than one order. The dated carbon might also come from surrounding material.','年代范围有重叠，先后顺序有多种可能。测到的碳也可能来自周围的材料。')),
    question(pair('Which claim fits the evidence from the layers?','哪种说法符合这些堆积层提供的证据？'),
      pair('People may have stored grain in this pit.','人们可能在这个窖穴里储存过粮食。'),
      pair('Every settlement used identical pits.','所有聚落都使用同样的窖穴。'),
      pair('This pit identifies the first person to grow millet.','这个窖穴能确定谁最先种植谷物。'),
      pair('Alternating plant layers suggest deliberate storage here. Other settlements need their own evidence.','植物遗存交替成层，提示这里可能有意储粮。要了解其他聚落，还得找当地的证据。'))
  ];
  const host=$('#quiz');
  Lab.quiz(host,quiz,{count:quiz.length});
  const ui=Lab.UI;
  const format=(p,values)=>pair(...['en','zh'].map(lang=>p[lang].replace(/\{(\w+)\}/g,(_,k)=>values[k])));
  quiz.forEach((q,i)=>{
    const a=q.options[q.answer];
    pair(ui.wrong.en+a.en,ui.wrong.zh+a.zh);
    format(ui.q,{n:i+1,t:quiz.length});
  });
  for(let s=0;s<=quiz.length;s++)format(ui.done,{s,t:quiz.length});
  texts.push(ui.right,ui.nextQ,ui.again);
  const quizRows=()=>quiz.flatMap(q=>[q.q,...q.options,q.explain]).map(p=>[L(p),Lab.lang]);
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
  Lab.readAll(()=>texts.map(p=>[L(p),Lab.lang]));
  const prompt=host.querySelector('.qtext'),next=host.querySelector('.qnext');
  prompt.tabIndex=-1;
  host.querySelector('.feedback').setAttribute('role','status');
  function quizSpeech(){
    for(const node of host.querySelectorAll('.qnext,.feedback,.qtext [data-noread]')){
      if(node.textContent)speakable(node,Lab.mixText(node));
      else delete node.dataset.readPara;
    }
  }
  new MutationObserver(quizSpeech).observe(host,{childList:true,subtree:true});
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')){
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
    }
    if(e.target.closest('.qnext'))prompt.focus();
  });
  Lab.ready(()=>{
    // Supply the breadcrumb for direct visits while this topic is marked soon.
    if(!Lab.topic && $('.crumb')){
      const span=document.createElement('span');
      span.className='t';
      span.dataset.zh='/ 磁山窖穴里，谷壳留下了什么';
      span.textContent='/ Reading the Layers of a Millet Pit';
      $('.crumb').append(span);
    }
    if(!motion.matches)$('#land').classList.add('intro');
  });
  Lab.onLang(()=>{
    cancelDrag();
    for (const a of all('.lab-nav .home,.lab-nav .crumb a')) {
      a.setAttribute('aria-label',a.querySelector('span').textContent);
    }
    fixed.forEach(([el,word])=>speakable(el,L(word)));
    $('#reset').title=L(words.reset);
    $('#reset').setAttribute('aria-label',$('#reset').title);
    if(!Lab.topic)document.title=$('h1').textContent+' · '+L(ui.home);
    playName();
    showDepth();
    microscope();
    quizSpeech();
  });
})();
