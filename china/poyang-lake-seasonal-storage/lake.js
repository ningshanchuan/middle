(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const t = (en, zh) => Lab.lang === 'zh' ? zh : en;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const labels = {
    pause: pair('Pause','暂停'), play: pair('Play','播放'), replay: pair('Replay','重放'),
    zoom: pair('Look closer · 2×','放大到 2 倍'), back: pair('Full photo','看全图'),
    flat: pair('Watch the gold ring. In December, you see exposed ground. In July, dark water covers the same spot. The exposed lakebed can flood again.','看金色圆圈。12 月这里露出地面。到了 7 月，深色的水面盖住了这里。露出的湖床还会被淹没。'),
    ridge: pair('The green ridge east of the lake stays above water in both images. Use it to check that the images line up.','湖东的绿色山脊两次都露在水面以上。用这条山脊核对两张影像是否对齐。'),
    hukou: pair('Follow the narrow channel north to the Yangtze. The junction at Hukou stays in place even as the water spreads.','沿狭长的水道向北看，鄱阳湖在湖口与长江相通。水面变宽了，江湖相接的位置仍在这里。'),
    out: pair('To the Yangtze','流入长江'), into: pair('From the Yangtze','长江倒灌'), even: pair('No exchange','无水量交换'),
    drain: pair('The lake starts higher than the river. Water flows out at Hukou.','日初湖水位高于江水位，湖水从湖口流出。'),
    reverse: pair('The river starts higher than the lake. Yangtze water flows back into the lake.','日初江水位高于湖水位，长江水倒灌入湖。'),
    level: pair('The two levels match this morning. No water crosses Hukou in this model today.','日初江湖水位相同。模型中，今天没有水流过湖口。'),
    rise: pair('More enters than leaves, so storage grows.','流入比流出多，蓄水量增加。'),
    fall: pair('More leaves than enters, so storage falls.','流出比流入多，蓄水量减少。'),
    same: pair('Inputs and outputs balance, so storage stays steady.','进出水量相等，蓄水量不变。'),
    speak: pair('Read values','朗读数值')
  };
  const readable = (el, text) => { el.dataset.readPara = JSON.stringify([text]); };
  function put(id, key) {
    const el = $(id), text = Lab.L(labels[key]);
    if (el.dataset.readPara !== JSON.stringify([text])) {
      el.textContent = text;
      readable(el, text);
    }
  }
  const name = (id, en, zh) => $(id).setAttribute('aria-label', t(en,zh));
  function pressed(el,on) {
    if (el.getAttribute('aria-pressed') !== String(on)) el.setAttribute('aria-pressed', String(on));
  }
  function buttons(id, action, selector='button') {
    const group = Array.from($(id).querySelectorAll(selector));
    group.forEach((button,i) => button.onclick = () => action(i));
    return selected => group.forEach((button,i) => pressed(button, i===selected));
  }
  // Keep the native range for keyboard and assistive input. A separate hit
  // surface maps the full photograph to 0–100 without a browser thumb inset.
  let cancelGesture = null;
  function slider(id, stop, render, photo = false) {
    const input = $(id);
    const hit = photo ? document.createElement('div') : input;
    if (photo) {
      hit.className = 'drag-zone';
      hit.setAttribute('aria-hidden','true');
      input.after(hit);
    }
    let drag = null;
    function update(event) {
      const rect = hit.getBoundingClientRect();
      if (!rect.width) return;
      const x = (event.clientX - rect.left) * 100 / rect.width;
      render(Math.max(0, Math.min(100, Math.round(x + drag.offset))));
    }
    function finish(cancel) {
      if (!drag) return;
      const old = drag;
      drag = cancelGesture = null;
      if (hit.hasPointerCapture?.(old.id)) hit.releasePointerCapture(old.id);
      if (!cancel) return;
      input.value = old.value;
      if (id === 'pen') {
        marks[old.season] = old.pair;
        season = old.season; edge = old.edge;
        trace();
      } else if (photo) reveal(+old.value);
      else { $('time').value = old.day; draw(); }
    }
    hit.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.isPrimary === false || cancelGesture) return;
      stop();
      drag = {id:event.pointerId, value:input.value, day:$('time').value, offset:0};
      if (id === 'wipe') drag.value = parseFloat($('map').style.getPropertyValue('--x')) || +input.value;
      cancelGesture = () => finish(true);
      hit.setPointerCapture?.(event.pointerId);
      if (!photo) return;
      event.preventDefault();
      input.focus({preventScroll:true});
      if (id === 'pen') {
        Object.assign(drag,{season,edge,pair:marks[season].slice()});
        const rect = hit.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top - rect.height * .57;
        const near = y < 0 ? 0 : 1;
        const point = marks[season][near] * rect.width / 100;
        const center = Math.max(15, Math.min(rect.width - 15, point));
        if (rect.width && Math.abs(center-x) <= 22 && Math.abs(y) >= 8) {
          edge = near;
          drag.offset = (point-x) * 100 / rect.width;
        }
      }
      update(event);
    });
    if (photo) hit.addEventListener('pointermove', e => {
      if (drag && e.pointerId === drag.id) update(e);
    });
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      hit.addEventListener(type, e => {
        if (drag && e.pointerId === drag.id) finish(type !== 'pointerup');
      });
    }
    input.addEventListener('input', () => { stop(); render(+input.value); });
  }
  window.addEventListener('blur', () => cancelGesture?.());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cancelGesture?.(); });
  document.addEventListener('click', e => {
    if (e.target.closest('button')) cancelGesture?.();
  }, true);

  // Both source files are 5168 × 3445. The locked overview starts at (1830,850).
  const sites = [[2828,1844,'flat'],[3350,1460,'ridge'],[2630,1030,'hukou']];
  let spot = 0, frame = 0, elapsed = 0, last = 0, sweepTouched = false;
  const chooseSpot = buttons('sites', i => {
    spot = i; setSpot();
    // Inspecting a landmark preserves the date or split the learner chose.
    stopSweep();
  });
  function setSpot() {
    const [x,y,key] = sites[spot];
    $('pin').style.left = (x-1830)/16.8+'%';
    $('pin').style.top = (y-850)/13.4+'%';
    chooseSpot(spot); put('clue',key);
  }
  function reveal(n) {
    $('map').style.setProperty('--x', n+'%');
    const left = Math.round(n), right = 100 - left;
    const dec = t('Dec ', '12 月 ') + left + '%', jul = t('Jul ', '7 月 ') + right + '%';
    if (+$('wipe').value !== left) $('wipe').value = left;
    if ($('leftDate').textContent !== dec) {
      $('wipe').setAttribute('aria-valuetext', dec + t(', ','，') + jul);
      $('leftDate').textContent = dec;
      $('rightDate').textContent = jul;
    }
    const hide = left === 0 || left === 100;
    if ($('cut').hidden !== hide) $('cut').hidden = hide;
    pressed($('dry'), left === 100); pressed($('wet'), left === 0);
    pressed($('split'), left === 50);
  }
  function stopSweep() {
    sweepTouched = true;
    cancelAnimationFrame(frame); frame = 0; last = 0;
    put('sweep',elapsed ? 'play':'replay');
  }
  function sweep(now) {
    if (last) elapsed += Math.min(90,now-last);
    last = now;
    const p = elapsed / 9200;
    if (p >= 1) { elapsed=0; stopSweep(); reveal(50); return; }
    // Start split, reveal each complete image, then return to the starting view.
    const u = p < .26 ? p/.26 : p < .75 ? (p-.26)/.49 : (p-.75)/.25;
    const f = (1-Math.cos(Math.PI*u))/2;
    reveal(p < .26 ? 50+50*f : p < .75 ? 100-100*f : 50*f);
    frame = requestAnimationFrame(sweep);
  }
  function startSweep(resume=false) {
    sweepTouched = true;
    if (!resume) elapsed=0;
    put('sweep','pause'); frame=requestAnimationFrame(sweep);
  }
  function show(n) { elapsed=0; stopSweep(); reveal(n); }
  $('sweep').onclick = () => frame ? stopSweep() : startSweep(true);
  $('dry').onclick = () => show(100);
  $('wet').onclick = () => show(0);
  $('split').onclick = () => show(50);
  $('reset').onclick = () => { spot=0; setSpot(); show(50); };
  slider('wipe', () => { elapsed=0; stopSweep(); }, reveal, true);

  // The 600 × 200 detail starts at (2540,1730). Row 114 crosses the December pool.
  const sample = () => [[16,22],[8,85]];
  let marks = sample(), season = 0, edge = 0;
  const chooseSeason = buttons('seasons', i => { season=i; trace(); });
  const chooseEdge = buttons('ends', i => { edge=i; trace(); },'button:nth-child(-n+2)');
  function move(n) {
    const m=marks[season];
    m[edge]=edge ? Math.min(100,Math.max(m[0]+1,n)) : Math.max(0,Math.min(m[1]-1,n));
    trace();
  }
  function trace() {
    const [a,b]=marks[season];
    chooseSeason(season); chooseEdge(edge);
    $('strip').className='strip '+(season?'july':'december')+(edge?' right-active':' left-active');
    // Keep the labels inside the image while the posts reach the very ends.
    $('lo').style.left='clamp(15px,'+a+'%,100% - 15px)';
    $('hi').style.left='clamp(15px,'+b+'%,100% - 15px)';
    $('span').style.left=a+'%'; $('span').style.width=(b-a)+'%';
    $('lo').classList.toggle('active',!edge); $('hi').classList.toggle('active',!!edge);
    $('a').value=a; $('b').value=b; $('pen').value=edge?b:a;
    $('pen').setAttribute('aria-valuetext',t(
      'Mark '+(edge?b:a)+', range '+(edge?a+1:0)+' to '+(edge?100:b-1),
      '刻度 '+(edge?b:a)+'，可调范围 '+(edge?a+1:0)+' 至 '+(edge?100:b-1)));
    name('pen', (season?'July':'December')+(edge?' right edge B':' left edge A'),(season?'7 月':'12 月')+(edge?'右端 B':'左端 A'));
    $('minus').disabled=edge ? b===a+1 : a===0;
    $('plus').disabled=edge ? b===100 : a===b-1;
    const widths=marks.map(([l,r],i) => {
      const k=i?'jul':'dec';
      $(k+'Math').textContent=r+' − '+l+' = '+(r-l);
      $(k+'Bar').style.left=l+'%'; $(k+'Bar').style.width=(r-l)+'%';
      return r-l;
    });
    const d = widths[1]-widths[0];
    $('difference').textContent = !d ? t('Your marks give equal widths.','按你的标记，两次宽度相同。') :
      t('Your '+(d>0?'July':'December')+' span is '+Math.abs(d)+(Math.abs(d)===1?' division':' divisions')+' wider.',
        '按你的标记，'+(d>0?'7 月':'12 月')+'宽了 '+Math.abs(d)+' 格。');
  }
  $('minus').onclick=()=>move(marks[season][edge]-1);
  $('plus').onclick=()=>move(marks[season][edge]+1);
  $('restore').onclick=()=>{marks=sample(); season=0; edge=0; trace();};
  slider('pen',()=>{},move,true);

  // Morning levels determine the signed transfer for that day. One ledger feeds every view.
  function series(rain, crest) {
    let start=6;
    return Array.from({length:9},(_,i)=>{
      const pulse=i>=1 && i<=3;
      const feed=pulse ? rain : i<6 ? 1 : 0;
      const river=pulse ? crest : 2;
      const gap=river-start;
      const transfer=Math.sign(gap)*Math.min(3,Math.ceil(Math.abs(gap)/2));
      const end=start+feed+transfer;
      const row={start,river,feed,transfer,end};
      start=end;
      return row;
    });
  }
  let timer=null, modelTouched=false;
  function transport() {
    put('play',timer?'pause':+$('time').value===9?'replay':'play');
    document.querySelector('.scene').classList.toggle('still',!timer);
  }
  function pause() {modelTouched=true; clearInterval(timer); timer=null; transport();}
  function run(restart) {
    pause();
    if (restart || +$('time').value===9) $('time').value=1;
    timer=setInterval(()=>{
      $('time').stepUp();
      if (+$('time').value===9) pause();
      draw();
    },2100);
    draw();
  }
  function draw() {
    const day=+$('time').value, rain=+$('rain').value, crest=+$('river').value;
    const rows=series(rain,crest), base=series(rain,2);
    const {start,feed,river,transfer,end}=rows[day-1];
    transport();
    $('lakeIndex').textContent=start;
    $('riverIndex').textContent=river;
    const units=n=>t(n+(Math.abs(n)===1?' unit':' units'),n+' 份');
    $('rainValue').value=units(rain); $('riverValue').value=crest;
    $('rain').setAttribute('aria-valuetext',units(rain));
    $('date').textContent=t('Day '+day+' of 9','第 '+day+' 天，共 9 天');
    $('time').setAttribute('aria-valuetext',$('date').textContent);
    const sign=transfer<0?' − ':' + ';
    $('balance').textContent=t('Day '+day,'第 '+day+' 天')+'  ·  '+start+' + '+feed+sign+Math.abs(transfer)+' = '+units(end);
    const signed=n=>units(n>0?'+'+n:n);
    $('start').textContent=units(start); $('end').textContent=units(end);
    $('inflow').textContent=signed(feed); $('transfer').textContent=signed(transfer);
    const direction=transfer>0?'into':transfer<0?'out':'even';
    put('direction',direction);
    put('flowLabel',direction);
    $('flowValue').textContent=units(Math.abs(transfer));
    const why=transfer>0?'reverse':transfer<0?'drain':'level';
    const result=end>start?'rise':end<start?'fall':'same';
    const parts=[Lab.L(labels[why]),Lab.L(labels[result])];
    $('reason').textContent=parts.join(t(' ','')); $('reason').dataset.readPara=JSON.stringify(parts);
    const y=n=>242-5*n;
    $('lakeSurface').setAttribute('y',y(start)); $('riverSurface').setAttribute('y',y(river));
    const path='M0 142 Q50 144 99 '+(y(start)+6);
    for (const id of ['feed','drops']) {
      $(id).setAttribute('d',path); $(id).style.display=feed?'':'none';
    }
    $('feed').setAttribute('stroke-width',5+3*feed);
    $('arrow').style.display=transfer?'':'none';
    $('arrow').setAttribute('transform','translate(404 204) scale('+(transfer>0?-1:1)+' 1)');
    const line=list=>'M0 80'+list.slice(0,day).map((row,i)=>' L'+40*(i+1)+' '+(110-row.end*5)).join('');
    $('line').setAttribute('d',line(rows));
    $('area').setAttribute('d',line(rows)+' V110 H0Z');
    $('compare').setAttribute('d',line(base));
    $('guide').setAttribute('d','M'+(40*day)+' 10V110');
    $('baseDot').setAttribute('x',40*day-4.5);
    $('baseDot').setAttribute('y',110-base[day-1].end*5-4.5);
    $('baseDot').style.display=end===base[day-1].end?'none':'';
    $('dot').setAttribute('cx',40*day); $('dot').setAttribute('cy',110-end*5);
    $('actual').textContent=end; $('base').textContent=base[day-1].end;
  }
  $('play').onclick=()=>timer?pause():run(false);
  $('again').onclick=()=>run(true);
  $('defaults').onclick=()=>{ pause(); $('rain').value=4; $('river').value=9; $('time').value=2; draw(); };
  slider('time',pause,draw);
  for (const id of ['river','rain']) slider(id,pause,()=>{
    const day=+$('time').value;
    if (day<2 || day>4) $('time').value=2;
    draw();
  });
  // One pass on first view. A learner's manual choices always take priority.
  if ('IntersectionObserver' in window && !reduced.matches && !Lab.collectAll) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.target.classList.contains('scene')) {
          if (entry.intersectionRatio>=.7 && !modelTouched && !document.hidden) run(true);
        } else if (!entry.isIntersecting && timer) pause();
      }
    }, {threshold:[0,.7]});
    observer.observe(document.querySelector('.scene'));
    observer.observe(document.querySelector('.model'));
  }
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) return;
    cancelGesture?.();
    if (frame) stopSweep();
    if (timer) pause();
  });
  reduced.addEventListener('change',()=>{if(reduced.matches){stopSweep();pause();}});
  function zoom() {
    const close=$('birds').classList.contains('close');
    pressed($('zoom'),close); put('zoom',close?'back':'zoom');
    $('birds').alt=t('Birds wheeling over the mudflats at Poyang Lake','鸟群在鄱阳湖泥滩上空盘旋');
  }
  $('zoom').onclick=()=>{ $('birds').classList.toggle('close'); zoom(); };
  $('birds').onerror=()=>{ $('zoom').hidden=true; };

  function item(q,answer,a,b,explain) {
    return {q:pair(...q),options:[answer,a,b].map(v=>pair(...v)),answer:0,explain:pair(...explain)};
  }
  const quiz=[
    item(['Where does Poyang Lake meet the Yangtze?','鄱阳湖在哪里与长江相通？'],
      ['At Hukou in the north','北面的湖口'],['At the lake’s southern tip','湖的最南端'],['Along the entire eastern shore','整条东岸'],
      ['Trace the narrow northern channel to its junction with the river. That junction is at Hukou.','沿狭长的北部水道往北看，江湖相接的地方就在湖口。']),
    item(['A grassy patch turns dark blue in July. What does this suggest?','一片草地在 7 月图上变成深蓝色。这说明什么？'],
      ['Water likely covered the grass.','草地可能被水淹没了。'],['A ridge grew higher.','山脊升高了。'],['Clouds covered the patch.','云遮住了草地。'],
      ['In these images, dark blue suggests water. Clouds appear white or pale blue.','这组影像用深蓝色表示水面。云呈白色或浅蓝色。']),
    item(['Why keep the same transect for both dates?','为什么两次要用同一条样线？'],
      ['To compare the same crossing','比较同一处的宽度'],['To remove clouds','消除云层遮挡'],['To measure depth directly','直接量出水深'],
      ['The lake varies in width from place to place. Moving the line could hide seasonal change.','湖面各处宽窄不同。挪动样线可能掩盖季节变化。']),
    item(['Two spans run from 16 to 22 and from 8 to 85. How much wider is the second?','第一次从 16 到 22，第二次从 8 到 85。第二次宽了多少格？'],
      ['71 divisions','71 格'],['77 divisions','77 格'],['63 divisions','63 格'],
      ['Subtract both pairs of edges. The widths are 6 and 77. Subtract 6 from 77 to get 71.','分别用右端读数减去左端读数，得到 6 格和 77 格。两者相差 71 格。']),
    item(['The Yangtze rises above the lake at Hukou. What can happen?','湖口附近的长江水位高过湖水位，可能出现什么现象？'],
      ['Water can flow back into the lake.','长江水可能倒灌入湖。'],['The lake always drains faster.','湖水一定会更快地流出。'],['All five rivers stop flowing.','五条入湖河流都停止流动。'],
      ['A high river can slow drainage. A large enough difference can reverse the flow.','长江高水位会阻碍湖水外流。水位差足够大时，江水可能倒灌。']),
    item(['A lake starts with 8 units. Four enter and 3 leave. How many remain?','湖里原有 8 份水。流入 4 份，流出 3 份。还剩多少份？'],
      ['9 units','9 份'],['15 units','15 份'],['7 units','7 份'],
      ['Add incoming water and subtract outgoing water. Storage increases by one unit.','加上流入量，再减去流出量。蓄水量增加了 1 份。']),
    item(['Given the outline of a lake, what else do you need to estimate how much water it holds?','有了湖面轮廓，还需要什么证据来估算蓄水量？'],
      ['Water level and a map of bottom elevations','水位和湖底地形图'],['The widest crossing alone','仅有最宽处的宽度'],['A photograph of birds','一张鸟群照片'],
      ['Depth varies. Combine depths with the areas they represent to estimate volume.','各处水深不同。把每处水深与相应面积结合起来，才能估算体积。']),
    item(['What can these two NASA images tell us about drought and flooding?','这两张 NASA 影像能提供什么旱涝证据？'],
      ['They show different water coverage on two extreme dates.','两次极端水情下，湖面范围不同。'],['Every winter brings severe drought.','每个冬天都有严重干旱。'],['They give rainfall totals for each day.','它们给出了每天的降雨量。'],
      ['Rainfall records help explain these extremes. Many years of evidence would reveal a typical season.','降雨记录能帮助解释这两次极端情况。了解一般季节规律还需要多年的资料。'])
  ];
  const host=$('quiz');
  Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
  const prompt=host.querySelector('.qtext'), explanation=host.querySelector('.explain');
  prompt.tabIndex=explanation.tabIndex=-1;
  host.querySelector('.feedback').setAttribute('role','status');
  host.addEventListener('click',event=>{
    if(event.target.closest('.opt')) explanation.focus();
    if(event.target.closest('.qnext')) prompt.focus();
  });
  function quizSpeech() {
    const counter=prompt.firstElementChild;
    if(counter && counter.matches('small,span')){
      // Keep the shuffled ordinal separate from the reusable question clip.
      const number = Lab.mixText(counter);
      const question = Lab.mixText(prompt).slice(number.length).trim();
      prompt.dataset.readPara = JSON.stringify([number, question].filter(Boolean));
    }
    for(const el of host.querySelectorAll('.feedback,.qnext')){
      if(el.style.display==='none' && el.textContent) el.textContent='';
      if(el.textContent) readable(el,Lab.mixText(el)); else delete el.dataset.readPara;
    }
  }
  new MutationObserver(quizSpeech).observe(host,{childList:true,subtree:true});

  // Keep changing measurements out of readAll and the on-demand recording crawler.
  const staticNodes=Array.from(document.querySelectorAll('.lake [data-zh]'));
  const textPairs=staticNodes.map(el=>pair(el.dataset.en??el.textContent,el.dataset.zh));
  const sections=Array.from(document.querySelectorAll('.lake [data-nav]'),el=>pair(el.dataset.nav,el.dataset.navZh));
  const clips=items=>items.map(o=>[Lab.L(o),Lab.lang]);
  Lab.readAll(()=>clips([...textPairs,...sections,...Object.values(labels),Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]));
  if(window.Lab && Lab.collectAll && Lab.registerPool) {
    const fill=(template,n)=>template.replace('{n}',n).replace('{s}',n).replace('{t}',quiz.length);
    const count=(format,n)=>pair(fill(format.en,n),fill(format.zh,n));
    Lab.registerPool(()=>clips([
      ...quiz.flatMap((q,i)=>[
        q.q,...q.options,q.explain,count(Lab.UI.q,i+1),
        pair(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh)
      ]),
      ...Array.from({length:quiz.length+1},(_,i)=>count(Lab.UI.done,i))
    ]));
  }
  // Lab.speak falls back to the browser voice for live values.
  function readValues(after, read) {
    const button=document.createElement('button');
    button.type='button'; $(after).insertAdjacentElement('afterend',button);
    button.onclick=()=>{if(after==='defaults') pause(); Lab.speak(read());};
    Lab.onLang(()=>{button.textContent=Lab.L(labels.speak); readable(button,button.textContent);});
  }
  readValues('restore',()=>marks.map(([a,b],i)=>t((i?'July':'December')+', '+a+' to '+b+', '+(b-a)+(b-a===1?' division. ':' divisions. '),(i?'7 月':'12 月')+'，从 '+a+' 到 '+b+'，宽 '+(b-a)+' 格。')).join('')+$('difference').textContent);
  readValues('defaults',()=>[
    $('date').textContent,t('Lake index ','湖水位指数 ')+$('lakeIndex').textContent,
    t('Yangtze index ','长江水位指数 ')+$('riverIndex').textContent,
    t('Daily inflow on days 2 to 4, ','第 2 至 4 天每天来水 ')+$('rainValue').value,
    t('Yangtze index on days 2 to 4, ','第 2 至 4 天长江水位指数 ')+$('riverValue').value,
    ...Array.from($('ledger').children,row=>Lab.mixText(row.querySelector('dt'))+' '+row.querySelector('dd').textContent),
    t('Low river comparison ','长江低水位对照组 ')+$('base').textContent+t(' units',' 份')
  ].join(t('. ','。')));
  Lab.onLang(()=>{
    staticNodes.forEach((el,i)=>readable(el,Lab.L(textPairs[i])));
    if (!Lab.topic) document.title=Lab.mixText(document.querySelector('h1'))+' · '+Lab.L(Lab.UI.home);
    name('wipe','Reveal December on the left and July on the right','左右滑动，左边是 12 月，右边是 7 月');
    name('minus','Move selected marker left one division','所选标记向左移一格');
    name('plus','Move selected marker right one division','所选标记向右移一格');
    name('time','Model day','模拟天数');
    name('rain','Daily inflow from the five rivers, days 2 to 4','第 2 至 4 天，五河每天的来水总量');
    name('river','Yangtze level index, days 2 to 4','第 2 至 4 天，长江水位指数');
    name('reset','Reset image comparison','重置影像对照');
    name('defaults','Reset water model','重置江湖模型');
    put('sweep',frame?'pause':elapsed?'play':'replay');
    reveal(+$('wipe').value); setSpot(); trace(); draw(); zoom(); quizSpeech();
  });
  // Do not spend the opening sweep waiting for the two large JPEGs to decode.
  const photos=['dec','jul'].map(date=>{
    const image=new Image();
    image.src='poyang-lake-seasonal-storage/'+date+'.jpg';
    if (image.decode) return image.decode();
    return new Promise((resolve,reject)=>{image.onload=resolve; image.onerror=reject;});
  });
  Promise.all(photos).then(()=>{
    if (!sweepTouched && !document.hidden && !reduced.matches && !Lab.collectAll) startSweep();
  },()=>{
    stopSweep();
    $('unavailable').hidden=false;
  });
})();
