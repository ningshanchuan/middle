/* Real rows and provenance are in mystery-data.js. The original lessons are untouched. */
(() => {
  'use strict';
  const root = document.querySelector('#dot-mystery');
  const $ = id => root.querySelector('#dm-' + id);
  const B = (en, zh) => ({en, zh});
  const L = value => Lab.L(value);
  const data = window.F01MysteryData;
  const labels = [
    [B('Speed (mph)', '车速（英里/时）'), B('Stopping distance (ft)', '停车距离（英尺）')],
    [B('Wind (mph)', '风速（英里/时）'), B('Ozone (ppb)', '臭氧浓度（ppb）')],
    [B('Petal length (cm)', '花瓣长（厘米）'), B('Petal width (cm)', '花瓣宽（厘米）')],
    [B('Sunlight (langley)', '太阳辐射（兰利）'), B('Wind (mph)', '风速（英里/时）')],
    [B('Shoe length (minutes)', '鞋长（分钟）'), B('Sandwich height (km)', '三明治高（千米）')]
  ];
  const notes = [
    {
      shape:B('The cloud rises. A few dots sit well above nearby dots. Identical pairs overlap.', '点群整体上升。有些点比附近的点高得多。相同数对会重合。'),
      answer:B('These are 50 car records from the 1920s. Faster cars generally took more distance to stop.', '这是 20 世纪 20 年代的 50 条汽车记录。车速越快，停车距离通常越长。'),
      why:B('More speed means more motion to slow down. Road conditions and braking also affect distance.', '车速越快，减速所需的距离通常越长。路况和制动也会影响距离。'),
      limit:B('This plot alone cannot isolate speed as the cause. It cannot predict a modern car’s stopping distance.', '单靠此图不能确定车速的独立影响。它也不能预测现代汽车的停车距离。'),
      source:B('1920s observations; published by Ezekiel, 1930. R cars: all 50 rows. Units stay as recorded.', '20 世纪 20 年代观测；Ezekiel 于 1930 年出版。R cars：全部 50 行。保留原单位。')
    },
    {
      shape:B('The cloud slopes down, with a wide spread. Some high dots stand apart.', '点群整体向下，但分布很散。有些高点远离其他点。'),
      answer:B('Each dot is a New York day, May–September 1973. Windier days generally had less ozone.', '每点代表纽约 1973 年 5—9 月的一天。风速较大时，臭氧通常较少。'),
      why:B('Moving air can disperse pollution. Sunlight, temperature, and incoming air also affect ozone.', '空气流动能分散污染物。阳光、温度和外来气流也影响臭氧。'),
      limit:B('These are observations, not a controlled experiment. They cannot prove that wind alone caused the change.', '这些是观测记录。它们不能证明变化仅由风引起。'),
      source:B('R airquality, 1973: all 116 days with both measurements. Missing ozone days omitted. Wind: LaGuardia Airport; ozone: Roosevelt Island, 13:00–15:00 mean. ppb means parts per billion.', 'R airquality，1973 年：保留两项都有记录的 116 天。略去缺失臭氧的日期。风速来自拉瓜迪亚机场；臭氧是罗斯福岛 13—15 时均值。ppb 表示十亿分之一。')
    },
    {
      shape:B('Two groups have a clear gap. A group is a cluster of nearby dots.', '两组点之间有明显空隙。聚在一起的一组点叫簇。'),
      answer:B('These are petals from two iris species. Circles show setosa; diamonds show versicolor.', '这是两种鸢尾的花瓣。圆点是山鸢尾；菱形是变色鸢尾。'),
      why:B('The species differ in typical petal size. The two groups reflect that difference in this sample.', '这两种花的典型花瓣大小不同。这里的两簇点反映了这种差异。'),
      limit:B('Length and width vary together. This does not prove that extra length causes extra width.', '长和宽一起变化。此图不能证明变长导致变宽。'),
      source:B('Anderson’s measurements, published by Fisher, 1936. R iris rows 1–10 and 51–60: first 10 per species. Other flowers omitted. Duplicate pairs overlap.', 'Anderson 测量，Fisher 于 1936 年发表。R iris 第 1—10、51—60 行：每种前 10 朵。省略其余花。重复数对会重合。')
    },
    {
      shape:B('There is no clear rising or falling pattern. High and low dots occur across the plot.', '没有明显上升或下降趋势。图中各处都有高点和低点。'),
      answer:B('These pair sunlight with wind for New York days in May–September 1973.', '这些点配对了纽约 1973 年 5—9 月每天的太阳辐射与风速。'),
      why:B('Cloud cover affects sunlight. Pressure differences help drive wind. These do not track closely here.', '云量会影响太阳辐射。气压差能推动风。两者在此图中没有紧密变化关系。'),
      limit:B('No clear pattern here does not prove that the variables are always unrelated.', '此图没有明显趋势，并不证明两者在任何情况下都无关。'),
      source:B('R airquality, 1973: all 146 days with both measurements. Missing sunlight days omitted. Sunlight: Central Park, 08:00–12:00, 400–770 nm. Wind: LaGuardia, 07:00 and 10:00 average. A langley measures solar energy per area.', 'R airquality，1973 年：保留两项都有记录的 146 天。略去缺失辐射的日期。中央公园：8—12 时、400—770 纳米辐射；机场：7 时与 10 时平均风速。兰利是单位面积太阳能量的单位。')
    }
  ];
  const ui = {
    cover:B('Axes covered · drop a card here', '坐标名已盖住 · 把卡片放在这里'),
    uncover:B('Uncover axes', '揭开坐标名'), recover:B('Cover axes', '盖住坐标名'),
    pause:B('Pause dots', '暂停落点'), play:B('Continue dots', '继续落点'),
    trial:B('A label changes what a dot claims. It never changes the measurements.', '标签改变了点所表达的意思，记录的数值不会变。'),
    silly:B('Minutes measure time. A shoe needs a length unit. The shape cannot choose units for us.', '分钟计量时间。鞋长需要长度单位。图的形状不能替我们选择单位。'),
    match:B('These labels match the source. The explanation below gives the context.', '这些标签与来源相符。下方说明给出了背景。'),
    mismatch:B('These labels describe a different measurement. Compare them with the uncovered source labels.', '这些标签描述的是另一种测量。可以和揭开的原标签比较。'),
    graph:B('Mystery scatter plot. Numeric ticks stay visible. Uncover axes for the source and units.', '神秘散点图。刻度数值始终可见。揭开坐标名可查看来源和单位。'),
    welcome:B('Try any label card. The numbers stay put.', '可以试放任何标签卡，数字保持原样。')
  };
  let index = 0, shown = 0, revealed = false, chosen = null, timer = 0, playing = false, started = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const svg = $('graph'), NS = 'http://www.w3.org/2000/svg';
  function node(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k,v]) => n.setAttribute(k, v));
    if (text != null) n.textContent = text;
    return n;
  }
  const plotButtons = notes.map((_,i) => {
    const button = document.createElement('button'); button.className = 'btn ghost'; button.type = 'button';
    button.addEventListener('click', () => load(i, !reduce.matches)); $('plots').append(button); return button;
  });
  const cards = labels.map((pair,i) => {
    const button = document.createElement('button'); button.className = 'dm-card'; button.type = 'button';
    button.innerHTML = '<span aria-hidden="true">↗</span><span></span><span></span>';
    button.addEventListener('click', () => { if (button.dataset.dragged === '1') {delete button.dataset.dragged;return;} choose(i); });
    // Native button activation also gives touch users and keyboard users a precise-free alternative.
    let drag;
    button.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      drag = {x:e.clientX,y:e.clientY,active:false};
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', e => {
      if (!drag) return;
      if (Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8) drag.active = true;
      if (!drag.active) return;
      button.classList.add('dm-moving');
      button.style.transform = `translate(${e.clientX-drag.x}px,${e.clientY-drag.y}px)`;
      const r = $('axis').getBoundingClientRect();
      $('axis').classList.toggle('dm-over',e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom);
    });
    function end(e,cancel) {
      if (!drag) return;
      if (drag.active) {
        button.dataset.dragged = '1';
        if (!cancel && $('axis').classList.contains('dm-over')) choose(i);
        setTimeout(()=>delete button.dataset.dragged,0);
      }
      drag = null; button.style.transform = ''; button.classList.remove('dm-moving'); $('axis').classList.remove('dm-over');
      if (button.hasPointerCapture(e.pointerId)) button.releasePointerCapture(e.pointerId);
    }
    button.addEventListener('pointerup', e => end(e,false));
    button.addEventListener('pointercancel', e => end(e,true));
    $('cards').append(button); return button;
  });
  function choose(i) { pause(); chosen = i; render(); }
  function draw() {
    const d = data[index], [xmin,xmax,ymin,ymax] = d.bounds;
    svg.replaceChildren();
    const px=x=>60+(x-xmin)/(xmax-xmin)*390, py=y=>280-(y-ymin)/(ymax-ymin)*240;
    for(let i=0;i<=4;i++) {
      const x=60+i*97.5, y=280-i*60;
      svg.append(node('path',{d:`M${x} 40V280 M60 ${y}H450`,stroke:'#496072',fill:'none'}));
      const f=v=>Number(v.toFixed(1));
      svg.append(node('text',{x,y:307,'text-anchor':'middle'},f(xmin+i*(xmax-xmin)/4)));
      svg.append(node('text',{x:49,y:y+5,'text-anchor':'end'},f(ymin+i*(ymax-ymin)/4)));
    }
    d.points.slice(0,shown).forEach(p=>{
      const x=px(p[0]),y=py(p[1]);
      svg.append(p[3] === 'versicolor' ? node('path',{d:`M${x} ${y-5}l5 5-5 5-5-5Z`,fill:'#ffcb8e',stroke:'#15283b'}) : node('circle',{cx:x,cy:y,r:4.6,fill:'#8ee3d7',stroke:'#15283b','stroke-width':1}));
    });
    $('count').textContent = Lab.lang==='zh' ? `已出现 ${shown} / ${d.points.length} 条记录` : `${shown} / ${d.points.length} records shown`;
    svg.setAttribute('aria-label',L(ui.graph));
  }
  function render() {
    const note=notes[index], d=data[index];
    $('plots').setAttribute('aria-label',Lab.lang==='zh'?'神秘散点图':'Mystery plots');
    plotButtons.forEach((b,i)=>{b.textContent=Lab.lang==='zh'?`图 ${i+1}`:`Plot ${i+1}`; b.setAttribute('aria-pressed',String(i===index));});
    cards.forEach((c,i)=>{const spans=c.querySelectorAll('span');spans[1].textContent='x · '+L(labels[i][0]);spans[2].textContent='y · '+L(labels[i][1]);c.setAttribute('aria-pressed',String(chosen===i));});
    $('axis').textContent = revealed ? 'x · '+L(labels[index][0])+' / y · '+L(labels[index][1]) : chosen === null ? L(ui.cover) : 'x · '+L(labels[chosen][0])+' / y · '+L(labels[chosen][1]);
    $('reveal').textContent=L(revealed?ui.recover:ui.uncover);
    $('reveal').setAttribute('aria-expanded',String(revealed));
    $('axis').setAttribute('aria-expanded',String(revealed));
    $('play').textContent=L(playing?ui.pause:ui.play); $('play').setAttribute('aria-pressed',String(playing));
    $('shape').textContent=L(note.shape);
    $('answer').hidden=!revealed;
    ['answer-text','why','limit','source-text'].forEach((id,i)=>$(id).textContent=L(note[['answer','why','limit','source'][i]]));
    $('source').href=d.source; $('rows').href=d.rows;
    $('trial-note').textContent=L(chosen===null?ui.trial:chosen===4?ui.silly:revealed?(chosen===index?ui.match:ui.mismatch):ui.trial);
    if(chosen===null) $('feedback').textContent=L(ui.welcome);
    else {
      const p=d.points[Math.min(shown || 1,d.points.length)-1];
      $('feedback').textContent=Lab.lang==='zh' ? `按这组标签，第 ${p[2]} 条记录会说：${L(labels[chosen][0])} = ${p[0]}；${L(labels[chosen][1])} = ${p[1]}。` : `With these labels, record ${p[2]} would claim: ${L(labels[chosen][0])} = ${p[0]}; ${L(labels[chosen][1])} = ${p[1]}.`;
    }
    draw();
  }
  function pause() {clearInterval(timer); playing=false; $('play').textContent=L(ui.play);$('play').setAttribute('aria-pressed','false');}
  function play() {
    pause(); if(shown>=data[index].points.length) shown=0;
    playing=true; render();
    timer=setInterval(()=>{if(document.hidden)return;shown++;draw();if(shown>=data[index].points.length)pause();},70);
  }
  function load(i,autoplay) {pause();index=i;shown=autoplay?1:data[i].points.length;revealed=false;chosen=null;render();if(autoplay)play();}
  $('reveal').addEventListener('click',()=>{pause();revealed=!revealed;shown=data[index].points.length;render();});
  $('axis').addEventListener('click',()=>$('reveal').click());
  $('play').addEventListener('click',()=>playing?pause():play());
  $('reset').addEventListener('click',()=>load(0,false));
  $('replay').addEventListener('click',()=>load(index,!reduce.matches));
  $('say').addEventListener('click',()=>{
    const note=notes[index];Lab.speak([note.shape,...(revealed?[note.answer,note.why,note.limit]:[ui.trial])].map(L).join(' '));
  });
  reduce.addEventListener('change',e=>{if(e.matches){pause();shown=data[index].points.length;render();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  Lab.onLang(render);
  load(0,false);
  const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!started){started=true;if(!reduce.matches)load(index,true);observer.disconnect();}},{threshold:.15});
  observer.observe(root);
  if(Lab.collectAll&&Lab.registerPool) {
    const pool=[...Object.values(ui),...labels.flat(),...notes.flatMap(n=>Object.values(n)),...notes.map((_,i)=>B(`Plot ${i+1}`,`图 ${i+1}`))];
    Lab.registerPool(pool.flatMap(v=>[[v.en,'en'],[v.zh,'zh']]));
  }
})();
