(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const id = key => document.getElementById(key);
  const inventory = [];
  function copy(en, zh) {
    const item = {en, zh};
    inventory.push(item);
    return item;
  }
  const fixed = $$('header.hero [data-zh],main [data-zh]').map(el => [el,copy(el.textContent,el.dataset.zh)]);
  function paragraph(el, value) {
    el.dataset.readPara = JSON.stringify([value]);
  }
  function write(key, value) {
    const el = id(key);
    const text = L(value);
    if (el.dataset.readPara !== JSON.stringify([text])) {
      el.textContent = text;
      paragraph(el,text);
    }
  }
  const pressed = (el,active) => el.setAttribute('aria-pressed',String(active));
  const words = {
    pause:copy('Pause','暂停'), play:copy('Play','播放'),
    gainHint:copy('The dashed line shows the water table. Lower it below the stream to reverse the arrows.','虚线标出地下水位。把水位降到河面以下，看看箭头怎样转向。'),
    loseHint:copy('The dashed line now lies below the stream. Raise it to send water back into the stream.','虚线已低于河面。升高地下水位，让地下水重新流入河里。'),
    stillHint:copy('The dashed line is level with the stream. Move the slider either way to see the arrows.','虚线与河面齐平。向任一侧拖动滑块，看看箭头指向哪里。'),
    gain:copy('The stream gains water','地下水补给河流'),
    gainWhy:copy('The water table is higher on the banks. Groundwater seeps up through gaps in the streambed.','两岸地下水位高于河面。地下水沿河床的孔隙向上渗入河里。'),
    lose:copy('The stream loses water','河水补给地下水'),
    loseWhy:copy('The stream is higher than the water table on the banks. Water seeps down and away.','河面高于两岸地下水位。河水向下渗透，流向两侧。'),
    still:copy('The levels match','地下水位与河面齐平'),
    stillWhy:copy('With no height difference, this model has no net flow across the bed. The stream can still flow downstream.','水位差为零，模型中河水与地下水没有净交换。河水仍可流向下游。'),
    rough:copy('Your count','当前计数'),
    final:copy('Resource total','水资源总量'),
    separate:copy('Adding both full strips counts the striped water twice. Try sliding the lower strip left.','两条带子直接相加，斜线部分就算了两次。试着把下面的带子向左推。'),
    partly:copy('The matched part now counts once. The unmatched stripes still add extra water to your count.','重合的部分只算了一次。斜线还没对齐，仍有一部分水算了两遍。'),
    together:copy('The stripes match. Only the short, plain tip adds to the surface figure. Your count matches the bulletin.','斜线已经对齐。只加上末端没有斜线的那一小段，结果就和公报一致了。'),
    floor:copy('Even all the other sources together fall short of this use. This route must cover the gap. Its maximum is the smaller of the two selected totals.','其余水源合起来也不够满足这项用途。这条水路至少要补足差额。最多不能超过两个选中数中较小的那个。'),
    zero:copy('Other sources could cover this use, so the minimum is zero. The route cannot exceed either selected total.','其余水源足以满足这项用途，所以最少可以是零。最多不能超过两个选中数中较小的那个。'),
    zoom:copy('Zoom in on the ripples','放大水纹'),wide:copy('Show the whole pond','看全景'),
    noPhoto:copy('The photo could not load. At Baotu Spring, groundwater rises into a pool in Jinan.','照片暂时无法显示。在济南趵突泉，地下水涌入泉池。'),
    alt:copy('Three upwellings disturb the reflection of a red pavilion in Baotu Spring.','趵突泉的三股泉水涌起，红柱亭子的倒影随之晃动。'),
    fresh:copy('Fresh groundwater accounts for about 30.1% of Earth’s freshwater. Ice caps, glaciers and permanent snow hold about 68.7%.','地下淡水约占全球淡水的 30.1%。冰盖、冰川和永久积雪约占 68.7%。'),
    all:copy('Groundwater, including salty groundwater, makes up about 1.7% of all water on Earth. This comparison includes the oceans.','地下水约占地球水量的 1.7%。这里的地下水包括咸水，全球水量也包括海水。')
  };

  // A single phase drives both the tracer and the flow marks. The stream stage stays fixed.
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const startPhase = .42;
  let playing = !motion.matches, visible = false, phase = startPhase, lastTime = null, frame = 0;
  const head = id('head'), flow = id('flow'), track = id('track'), rings = id('rings');
  const pathLength = track.getTotalLength();
  function drawDrop() {
    const point = track.getPointAtLength(pathLength * phase);
    id('spark').setAttribute('transform','translate('+point.x+' '+point.y+')');
    flow.setAttribute('stroke-dashoffset',-phase * pathLength);
    // A glint spreads as the tracer enters the stream, or contracts as it leaves.
    const ripple = Math.max(0,(phase-.82)/.18);
    rings.setAttribute('opacity',+head.value ? Math.sin(Math.PI*ripple) : 0);
    rings.setAttribute('transform','translate(456 255) scale('+(.36+ripple)+')');
  }
  function tick(now) {
    if (lastTime !== null) phase = (phase + 1 + Math.sign(+head.value)*Math.min(80,now-lastTime)/4400)%1;
    lastTime = now;
    drawDrop();
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    lastTime = null;
    if (playing && +head.value && visible && !document.hidden) frame = requestAnimationFrame(tick);
    write('play',playing && +head.value ? words.pause : words.play);
    id('play').disabled = id('replay').disabled = +head.value === 0;
  }
  function renderStream() {
    const h = +head.value;
    const state = h > 0 ? 'gain' : h < 0 ? 'lose' : 'still';
    const level = (h>0?'+':'')+h.toFixed(1)+L({en:' m',zh:' 米'});
    head.setAttribute('aria-valuetext',level);
    write('level',level);
    write('direction',words[state]);
    write('riverCaption',words[state+'Hint']);
    write('reason',words[state+'Why']);
    const bank = 225 - h*22;
    const curve = 'M0 '+bank+' Q160 '+bank+' 247 225 H692 Q765 '+bank+' 900 '+bank;
    id('tableLine').setAttribute('d',curve);
    id('saturation').setAttribute('d',curve+'V534H0Z');
    flow.style.opacity = id('spark').style.opacity = h ? 1 : 0;
    flow.setAttribute('marker-start',h<0?'url(#arrow)':'none');
    flow.setAttribute('marker-end',h>0?'url(#arrow)':'none');
    drawDrop();
    schedule();
  }
  head.oninput = renderStream;
  id('play').onclick = () => {playing = !playing; schedule();};
  id('replay').onclick = () => {phase = +head.value>0 ? 0 : 1; playing = true; drawDrop(); schedule();};
  id('reset').onclick = () => {head.value = head.defaultValue; playing = !motion.matches; phase = startPhase; renderStream();};
  motion.addEventListener('change', () => {if (motion.matches) {playing = false; schedule();}});
  new IntersectionObserver(entries => {visible = entries[0].isIntersecting; schedule();}).observe(id('scene'));
  document.addEventListener('visibilitychange',schedule);

  // Volumes are integers in tenths of a bulletin unit throughout.
  const nf = new Intl.NumberFormat('en-US',{minimumFractionDigits:1,maximumFractionDigits:1});
  const fmt = tenths => nf.format(tenths/10);
  const surface = 246335, groundwater = 78071, unique = 11490;
  const common = groundwater-unique, naive = surface+groundwater, total = surface+unique;
  const pct = (value,base=naive) => 100*value/base+'%';
  const join = id('join'), bench = id('bench'), under = id('under');
  $('.surface').style.width = pct(surface);
  $('.surface .stripe').style.width = pct(common,surface);
  under.style.width = pct(groundwater);
  $('.stripe',under).style.width = pct(common,groundwater);
  id('length').style.width = pct(total);
  function align(value) {
    join.value = value;
    const progress = +join.value;
    const matched = Math.round(common*progress/100);
    under.style.left = pct(surface-matched);
    under.style.top = 50*(1-progress/100)+'px';
    id('excess').style.width = pct(common-matched);
    write('matched',progress+'%');
    join.setAttribute('aria-valuetext',progress+'%');
    write('total',fmt(naive-matched));
    write('extra',fmt(common-matched));
    id('joinedSum').hidden = progress !== 100;
    write('sumTitle',progress === 100 ? words.final : words.rough);
    write('interpret',progress === 100 ? words.together : progress ? words.partly : words.separate);
    id('snap').disabled = progress === 100;
    id('apart').disabled = progress === 0;
  }
  // Animate the count and geometry together. A manual edit takes over at the visible value.
  let slideFrame;
  function slide(target) {
    cancelAnimationFrame(slideFrame);
    const start = +join.value, then = performance.now();
    function step(now) {
      const t = motion.matches ? 1 : Math.min(1,Math.max(0,now-then)/420);
      const delta = Math.floor(Math.abs(target-start)*(1-(1-t)**3));
      align(start + Math.sign(target-start)*delta);
      if (t < 1) slideFrame = requestAnimationFrame(step);
    }
    step(then);
  }
  join.oninput = () => {cancelAnimationFrame(slideFrame); align(join.value);};
  id('snap').onclick = () => slide(100);
  id('apart').onclick = () => slide(0);

  const supplies = [
    [copy('Surface water','地表水源'),48747],
    [copy('Groundwater','地下水源'),8195],
    [copy('Unconventional sources','非常规水源'),2123]
  ];
  const uses = [
    [copy('Domestic','生活用水'),9098],
    [copy('Industry','工业用水'),9702],
    [copy('Agriculture','农业用水'),36724],
    [copy('Environmental replenishment','人工生态环境补水'),3541]
  ];
  const budget = 59065;
  const share = id('share');
  let source = 1, use = 2;
  function choices(host,items,select) {
    items.forEach(([name,amount],index) => {
      const button = document.createElement('button');
      button.className = 'choice';
      button.innerHTML = '<span class="choiceTop"><span></span><b>'+fmt(amount)+'</b></span><i aria-hidden="true"></i>';
      $('i',button).style.width = pct(amount,budget);
      button.onclick = () => {select(index); route(true);};
      id(host).append(button);
    });
  }
  choices('sources',supplies,i=>source=i);
  choices('uses',uses,i=>use=i);
  function split() {
    const s = supplies[source][1], u = uses[use][1], x = Math.round(share.valueAsNumber*10);
    const table = {a:x,b:s-x,c:u-x,d:budget-s-u+x,ab:s,cd:budget-s,ac:u,bd:budget-u};
    for (const [key,amount] of Object.entries(table)) {
      write(key,fmt(amount));
      if (key.length === 1) id(key).style.setProperty('--part',pct(amount,budget));
    }
    write('trial',fmt(x));
    share.setAttribute('aria-valuetext',fmt(x)+L({en:' × 100 million cubic meters',zh:' 亿立方米'}));
  }
  function route(reset) {
    const [sName,s] = supplies[source], [uName,u] = uses[use];
    for (const [host,items,index] of [['sources',supplies,source],['uses',uses,use]]) {
      $$('#'+host+' button').forEach((button,i) => {
        const name = L(items[i][0]);
        const label = $('.choiceTop span',button);
        label.textContent = name;
        paragraph(label,name);
        pressed(button,i===index);
      });
    }
    write('from',sName);
    write('to',uName);
    // All four cells must be nonnegative. The opposite corner sets the lower bound.
    const min = Math.max(0,s+u-budget), max = Math.min(s,u);
    share.min = min/10; share.max = max/10;
    if (reset) share.value = min/10;
    write('lowValue',fmt(min));
    write('highValue',fmt(max));
    write('limit',min ? words.floor : words.zero);
    split();
  }
  share.oninput = split;
  id('low').onclick = () => {share.value = share.min; split();};
  id('high').onclick = () => {share.value = share.max; split();};
  id('restart').onclick = () => {source=1; use=2; route(true);};
  id('example').onclick = () => {
    source=1; use=2; route(true);
    share.value=100; split();
    share.focus({preventScroll:true});
    $('.route').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  };

  // Keep native range semantics and keyboard handling. A touch that turns into a
  // vertical scroll must restore the starting value, just like Escape or blur.
  let drag;
  function endDrag(event,commit=false) {
    if (!drag || (event && event.pointerId !== drag.pointer)) return;
    const {target,control,pointer,initial} = drag;
    drag = null;
    if (target.hasPointerCapture(pointer)) target.releasePointerCapture(pointer);
    if (!commit) {
      control.value = initial;
      control.oninput();
    }
  }
  function bindDrag(target,control) {
    function update(x) {
      if (target === under) {
        const fraction = (drag.x-x)/bench.clientWidth;
        control.value = Math.round(drag.initial+fraction*100*naive/common);
      } else {
        const {left,width} = target.getBoundingClientRect();
        const fraction = (x-left-8)/(width-16);
        control.value = +control.min + fraction*(control.max-control.min);
      }
      control.oninput();
    }
    target.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      event.preventDefault();
      if (control === join) cancelAnimationFrame(slideFrame);
      drag = {target,control,pointer:event.pointerId,x:event.clientX,initial:+control.value};
      target.setPointerCapture(event.pointerId);
      control.focus({preventScroll:true});
      if (target !== under) update(event.clientX);
    };
    target.onpointermove = event => {
      if (drag?.pointer === event.pointerId && drag.target === target) update(event.clientX);
    };
    target.onpointerup = event => endDrag(event,true);
    target.onlostpointercapture = target.onpointercancel = endDrag;
  }
  for (const slider of [head,join,share]) bindDrag(slider,slider);
  bindDrag(under,join);
  window.addEventListener('blur',()=>endDrag());
  window.addEventListener('keydown',event=>{if (event.key === 'Escape') endDrag();});
  document.addEventListener('visibilitychange',()=>{if (document.hidden) endDrag();});

  const pond = id('pond');
  let zoom = false, fresh = true;
  function photo() {
    const failed = pond.complete && !pond.naturalWidth;
    pond.alt = L(words.alt);
    pond.parentElement.hidden = id('zoom').hidden = failed;
    if (failed) write('photoNote',words.noPhoto);
    pond.classList.toggle('close',zoom);
    write('zoom',zoom ? words.wide : words.zoom);
  }
  pond.onerror = photo;
  id('zoom').onclick = () => {zoom = !zoom; photo();};
  function globe() {
    pressed(id('fresh'),fresh); pressed(id('allWater'),!fresh);
    id('globalBar').style.width = fresh ? '30.1%' : '1.7%';
    write('globalNote',fresh ? words.fresh : words.all);
  }
  id('fresh').onclick = () => {fresh=true; globe();};
  id('allWater').onclick = () => {fresh=false; globe();};

  const question = (q,a,b,c,explain) => {
    const pair = ([en,zh]) => ({en,zh});
    return {q:pair(q),options:[a,b,c].map(pair),answer:0,explain:pair(explain)};
  };
  const quiz = [
    question(['The water table rises above the stream. Which way does water cross the bed?','地下水位升到河面以上。水会沿哪个方向穿过河床？'],
      ['Through the bed into the stream','穿过河床，流入河里'],['From the stream into the banks','从河里流向两岸'],['Neither way','没有水流动'],
      ['The banks have the higher water level. Water moves through openings toward the lower level.','两岸地下水位较高。水沿孔隙流向水位较低的地方。']),
    question(['Why can one volume appear in both resource figures?','为什么同一份水会出现在两项水资源量中？'],
      ['Water can pass between the ground and a river.','地下水和河水可以相互转化。'],['Both figures measure only lakes.','两项都只统计湖水。'],['Every drop stays underground all year.','每一滴水全年都留在地下。'],
      ['Groundwater can feed rivers. River water can also seep into the ground.','地下水可以补给河流。河水也可以下渗，补给地下水。']),
    question(['The 2023 bulletin uses units of 100 million m³. How many cubic meters make one unit?','公报以亿立方米为单位。一个单位是多少立方米？'],
      ['100,000,000','100,000,000'],['1,000,000','1,000,000'],['1,000,000,000','1,000,000,000'],
      ['One hundred million is a one followed by eight zeros. Keep the same unit throughout.','一亿是 1 后面加 8 个零。计算时要统一单位。']),
    question(['Of 7,807.1 groundwater units, 1,149.0 appear only in the groundwater count. How many overlap?','地下水资源量为 7,807.1 亿立方米。不重复量为 1,149.0 亿立方米。重复量是多少亿立方米？'],
      ['6,658.1','6,658.1'],['8,956.1','8,956.1'],['1,149.0','1,149.0'],
      ['Take away the part unique to groundwater. The remaining 6,658.1 also appears in the surface figure.','从地下水资源量中减去不重复量。剩下的 6,658.1 也计入了地表水资源量。']),
    question(['Which calculation gives China’s 2023 water resource total in units of 100 million m³?','怎样算出 2023 年全国水资源总量？单位为亿立方米。'],
      ['24,633.5 + 1,149.0','24,633.5 + 1,149.0'],['24,633.5 + 7,807.1','24,633.5 + 7,807.1'],['24,633.5 − 1,149.0','24,633.5 − 1,149.0'],
      ['Add only the unique groundwater portion to surface water. The total is 25,782.5.','地表水资源量只加地下水的不重复量。合计为 25,782.5 亿立方米。']),
    question(['A farmer pumps well water for rice. How is this recorded?','农民抽井水灌溉水稻。这笔水怎么记？'],
      ['Groundwater supply and agricultural use','地下水源供水，农业用水'],['Surface supply and domestic use','地表水源供水，生活用水'],['Agricultural supply and industrial use','农业供水，工业用水'],
      ['The well identifies the source. Growing rice identifies the use.','井水说明水源是地下水。种水稻说明用途是农业灌溉。']),
    question(['Why do China’s 2023 supply and use tables each total 5,906.5 units?','为什么 2023 年全国供水量和用水量都是 5,906.5 亿立方米？'],
      ['The same water is grouped two ways.','同一批水有两种分类方法。'],['Each source supplies just one use.','每种水源只供给一种用途。'],['Together they provide 11,813.0 units of water.','两项合起来共提供 11,813.0 亿立方米水。'],
      ['Each side covers the whole supply. Adding them counts each delivery twice.','两边都统计了全部供水。直接相加会把每笔水算两次。']),
    question(['What would show how much groundwater actually went to agriculture?','要知道农业实际用了多少地下水，还需要什么？'],
      ['A table matching each source to each use','按水源和用途交叉统计的表'],['Only the total for agriculture','只要农业用水总量'],['The national resource total','全国水资源总量'],
      ['Different splits can produce the same totals. To get the actual amount, we need a record of the source and use together.','不同的分配方案可以得到相同的合计。要知道真实水量，记录里要同时有水源和用途。']),
    question(['Fresh groundwater makes up about 30.1% of which total?','地下淡水约占哪一类水总量的 30.1%？'],
      ['Earth’s freshwater','全球淡水'],['All water on Earth','全球所有水'],['China’s annual water supply','中国一年的供水量'],
      ['This share compares underground freshwater with all freshwater on Earth. It excludes seawater.','这一比例比较的是地下淡水与全球淡水。海水不计入其中。'])
  ];
  const host = id('waterQuiz');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  const prompt = $('.qtext',host), explain = $('.explain',host);
  prompt.tabIndex = explain.tabIndex = -1;
  $('.feedback',host).setAttribute('role','status');
  host.addEventListener('click',e=>{
    if (e.target.closest('.opt')) explain.focus();
    if (e.target.closest('.qnext')) prompt.focus();
  });
  function quizText() {
    for (const el of $$('.qtext small,.qtext [data-noread],.feedback,.qnext,.opt',host)) {
      const text = Lab.mixText(el);
      if (text) paragraph(el,text);
      else delete el.dataset.readPara;
    }
  }
  new MutationObserver(quizText).observe(host,{subtree:true,childList:true});
  const {right,wrong,nextQ,again,q,done} = Lab.UI;
  const rows = values => values.map(item=>[L(item),Lab.lang]);
  const constants = ['24,633.5','7,807.1','6,658.1','1,149.0','5,906.5','CC BY-SA 4.0',
    ...supplies.concat(uses).map(item=>fmt(item[1])),...$$('.math').map(el=>el.textContent)];
  const credit = $('.field figcaption');
  const creditLine = copy(credit.textContent,Array.from(credit.childNodes,n=>n.dataset?.zh || n.textContent).join(''));
  Lab.readAll(()=>rows(inventory.concat(constants,right,nextQ,again)));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(()=>rows(quiz.flatMap((item,index)=>[
      item.q,...item.options,item.explain,L(wrong)+L(item.options[item.answer]),Lab.fmt(q,{n:index+1,t:quiz.length})
    ]).concat(Array.from({length:quiz.length+1},(_,i)=>Lab.fmt(done,{s:i,t:quiz.length})))));
  }
  Lab.onLang(()=>{
    endDrag();
    // Explicit language keeps digit-only labels and formula clips in the chosen voice.
    $('main').lang = Lab.lang;
    if (!Lab.topic) document.title = Lab.mixText($('h1'))+' · '+L(Lab.UI.home);
    for (const [el,item] of fixed) paragraph(el,L(item));
    paragraph(credit,L(creditLine));
    for (const el of $$('.math,.bandName b,.key b,.boards h3+b,.choiceTop b,.photo+figcaption a:last-child,tbody td:not([data-read-live])')) paragraph(el,el.textContent);
    renderStream();
    align(join.value);
    route(false);
    photo();
    globe();
    quizText();
  });
})();
