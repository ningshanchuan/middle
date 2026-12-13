(() => {
  'use strict';
  const {$,$$,L}=Lab;
  const tr=(en,zh)=>({en,zh});
  const zh=()=>Lab.lang==='zh';
  const staticText=$$('header [data-zh],main [data-zh]').map(el=>[el,tr(el.textContent,el.dataset.zh)]);
  function readable(el,text){el.dataset.readPara=JSON.stringify([text]);}
  // Browser speech can still read these changing numbers. The clip collector skips them.
  function live(root){
    $$('[data-read-live]',root).forEach(el=>{
      if(!el.closest('[aria-hidden=true]')){
        el.lang=Lab.lang;
        readable(el,Lab.mixText(el));
      }
    });
  }
  function say(el,pair){
    const text=L(pair);
    el.lang=Lab.lang;
    if(el.dataset.readPara!==JSON.stringify([text])){
      el.textContent=text;
      readable(el,text);
    }
  }
  // Figure 7a,c,d. Visual estimates only, in tenths of a degree for integer arithmetic.
  // Each triple is the lowest station mean, the six-station mean, and the highest station mean.
  const samples=[
    {year:1971,n:[-10,-2,11],s:[25,35,43]},
    {year:1977,n:[-44,-34,-16],s:[2,4,9]},
    {year:2002,n:[12,29,39],s:[30,49,64]},
    {year:2008,n:[-37,-24,-14],s:[8,15,24]},
    {year:2011,n:[-44,-30,-20],s:[6,13,17]}
  ];
  // Table 1 order, longitude, latitude and elevation. Do not interpolate temperatures.
  const stations=[
    [tr('Weibin','渭滨'),107.13,34.35,612.4],
    [tr('Meixian','眉县'),107.73,34.27,517.6],
    [tr('Zhouzhi','周至'),108.20,34.13,436.0],
    [tr('Huyi District','鄠邑区'),108.58,34.13,411.0],
    [tr('Lantian','蓝田'),109.32,34.17,540.2],
    [tr('Shangzhou','商州'),109.97,33.87,742.2],
    [tr('Hantai','汉台'),107.03,33.07,509.5],
    [tr('Yangxian','洋县'),107.55,33.22,468.6],
    [tr('Shiquan','石泉'),108.27,33.05,484.9],
    [tr('Hanbin','汉滨'),109.03,32.72,290.8],
    [tr('Xunyang','旬阳'),109.37,32.85,285.5],
    [tr('Baihe','白河'),110.15,33.43,693.7]
  ];
  const records={
    north:tr('Northern station means often hovered around freezing. The study found larger year-to-year swings on this side.','北麓各站的一月均温常在冰点上下波动。这一侧不同年份间的起伏也更大。'),
    south:tr('Only January 1977 fell below 1 °C here. Even then, the monthly mean stayed above freezing.','本站只有 1977 年一月均温低于 1 °C。即使那时，月均温仍高于冰点。'),
    4:tr('Northern foothills · Only January 2002 averaged above 1 °C here during the entire study.','北麓 · 研究的 52 年中，蓝田站只有 2002 年一月均温高于 1 °C。'),
    7:tr('Southern foothills · In 1977 and 1978 the January mean lay between 0 and 1 °C. Both years count.','南麓 · 1977 年和 1978 年，洋县站一月均温都在 0 °C 和 1 °C 之间。两年各算一条记录。'),
    8:tr('Southern foothills · Shiquan recorded January means below 1 °C in 1977 and 2011. Both stayed above zero.','南麓 · 石泉站在 1977 年和 2011 年的一月均温低于 1 °C，两次都高于零度。'),
    11:tr('Southern foothills · Baihe had three January means below 1 °C. They came in 1977, 2008 and 2011.','南麓 · 白河站有三个一月的均温低于 1 °C，分别在 1977 年、2008 年和 2011 年。')
  };
  const words={
    play:tr('Play','播放'),pause:tr('Pause','暂停'),replay:tr('Replay','重播'),
    above:tr('All six above','六站均高于'),below:tr('All six below','六站均低于'),across:tr('Spans','跨过'),
    near:tr('Warmest near','最暖站接近'),
    close:tr('The warmest northern station was very close to 1 °C. The graph alone cannot settle which side it fell on.','北麓最暖站的均温很接近 1 °C。仅凭原图，难以判断它在哪一侧。'),
    marker:tr('Move the threshold','移动参考线'),
    zero:tr('0 °C','0 °C'),one:tr('1 °C','1 °C'),
    north:tr('North','北麓'),south:tr('South','南麓'),
    split:tr('The line falls between the two bands. Every southern station is above it and every northern station below.','参考线落在两条光带之间。南麓六站都高于它，北麓六站都低于它。'),
    straddle:tr('The line cuts through the northern band. A group mean hides differences between stations.','参考线穿过北麓光带。只看六站平均值，就看不出站点之间的差异。'),
    warm:tr('Both bands are above the threshold. This was the only January in 52 years when Lantian averaged above 1 °C.','两条光带都在参考线右侧。52 年里，蓝田站只有这一次一月均温高于 1 °C。'),
    cool:tr('All six southern stations fell below 1 °C in 1977. Their means still stayed above freezing.','1977 年，南麓六站的一月均温都低于 1 °C，却仍高于冰点。'),
    baihe:tr('Baihe fell below 1 °C. The southern group mean stayed above it.','白河站低于 1 °C，南麓六站的平均值却仍高于它。'),
    two:tr('Baihe and Shiquan fell below 1 °C. Their four southern neighbors stayed above it.','白河和石泉两站低于 1 °C。南麓另外四站都高于它。'),
    northLow:tr('Even the warmest northern station falls below the marker. Compare the band’s right end with the line.','北麓最暖的站也低于参考值。看看横条右端离参考线还有多远。'),
    southHigh:tr('The coolest southern station is above the marker. Look at the band’s left end.','南麓最冷的站也高于参考值。看看横条的左端。'),
    snap:tr('January group mean · °C','一月六站平均气温 · °C'),
    rate:tr('January trend · °C per decade','一月气温变化趋势 · °C／十年'),
    snapWhy:tr('Each bar summarizes six stations in one January. Select another year to see the gap change.','每条横条表示某年一月六站的平均值。换个年份，看看两麓温差怎样变化。'),
    meanWhy:tr('The southern mean rose slightly faster over these 52 Januaries. Some Januaries were still cold as temperatures rose over the long term.','这 52 个一月里，南麓均温升得稍快。即使长期升温，仍会出现寒冷的年份。'),
    highWhy:tr('Average the 31 daily highs in each January. Their trend is steeper than the daily mean trend on both sides.','先把每年一月的 31 个日最高气温取平均。两麓的这个平均值都比一月均温上升得快。'),
    lowWhy:tr('This uses the average of 31 daily lows each January. The month’s lowest reading is a different measure.','这里用每年一月 31 个日最低气温的平均值。全月最低气温是另一个指标。'),
    photo:tr('A deep green valley opens between rocky ridges near Xi’an. Faint blue ridges recede beyond it.','西安附近的秦岭，深绿色山谷夹在岩峰之间。远处还有一层层淡蓝色的山脊。'),
    unavailable:tr('The photo is unavailable. Open the Wikimedia Commons link below to see the original.','暂时无法显示照片。可以通过下方维基共享资源链接查看原图。')
  };
  let index=0,limit=0,side=0,station=4,mode='rate',kind=0,timer=null;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const press=(sel,v)=>$$(`button[data-${sel}]`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[sel]===String(v))));
  const decimal=(v,d=1)=>v.toFixed(d).replace('-','−');
  const temp=t=>decimal(t/10)+' °C';
  const pct=t=>(t+50)/120*100+'%';
  // The northern upper endpoint in 1971 is within the uncertainty of a visual estimate.
  const mark=t=>t===samples[0].n && limit===1?'near':t[0]>limit*10?'above':t[2]<limit*10?'below':'across';
  function explain(s){
    if(side!==2 && mark(s.n)==='near')return words.close;
    if(side!==2 && mark(s.n)==='across')return words.straddle;
    if(side===1 && mark(s.n)==='below')return words.northLow;
    if(side===2 && mark(s.s)==='above')return words.southHigh;
    if(s.year===2002)return words.warm;
    if(limit===1 && s.year===1977)return words.cool;
    if(limit===1 && s.year===2008)return words.baihe;
    if(limit===1 && s.year===2011)return words.two;
    return words.split;
  }
  function draw(){
    const s=samples[index];
    $('#date').textContent=s.year+(zh()?' 年':'');
    $('#scope').classList.toggle('playing',timer!==null);
    $('#scope').dataset.side=side;
    say($('#play'),timer!==null?words.pause:index===samples.length-1?words.replay:words.play);
    $('#strips').style.setProperty('--mark',pct(limit*10));
    say(needle,limit?words.one:words.zero);
    needle.setAttribute('aria-label',L(words.marker)+' · '+limit+' °C');
    $('#sceneGap').textContent='≈ '+temp(s.s[1]-s.n[1]);
    $('#scope').style.setProperty('--warmth',String((s.n[1]+34)/63));
    for(const k of ['n','s']){
      const v=s[k],lane=$(k==='n'?'.lane.north':'.lane.south');
      lane.style.setProperty('--left',pct(v[0]));
      lane.style.setProperty('--span',(v[2]-v[0])/120*100+'%');
      lane.style.setProperty('--mean',pct(v[1]));
      $('#'+k+'Range').textContent=decimal(v[0]/10)+(zh()?' 至 ':' to ')+temp(v[2]);
      $('#'+k+'Mean').textContent='≈'+temp(v[1]);
    }
    const result=side===0
      ?(zh()?'两麓均温相差约 ':'Mean gap ≈ ')+temp(s.s[1]-s.n[1])
      :L(side===1?words.north:words.south)+' · '+L(words[mark(side===1?s.n:s.s)])+' '+limit+' °C';
    $('#compare').textContent=s.year+(zh()?' 年 · ':' · ')+result;
    $('.desk .finding').setAttribute('aria-live',timer===null?'polite':'off');
    say($('#finding'),explain(s));
    press('year',index);press('side',side);press('limit',limit);
    live($('#winter'));
    drawChart();
  }
  // Preview a snap while dragging. Commit only on release, so Escape, loss of
  // capture and a touch scroll all leave the underlying comparison intact.
  const needle=$('#needle');
  let drag=null;
  function finishDrag(commit){
    if(!drag)return;
    const {id,initial,moved}=drag;
    drag=null;
    if(needle.hasPointerCapture(id))needle.releasePointerCapture(id);
    if(!commit)limit=initial;
    else if(!moved)limit=1-initial;
    draw();
  }
  needle.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || drag)return;
    stop();
    drag={id:e.pointerId,x:e.clientX,initial:limit,moved:false};
    needle.setPointerCapture(e.pointerId);
    draw();
  });
  needle.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>5)drag.moved=true;
    const value=Number(drag.initial+dx*12/$('#strips').clientWidth>=.5);
    if(value!==limit){limit=value;draw();}
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    needle.addEventListener(event,e=>{if(e.pointerId===drag?.id)finishDrag(event==='pointerup');});
  }
  window.addEventListener('blur',()=>finishDrag(false));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')finishDrag(false);});
  needle.addEventListener('click',e=>{
    // Pointer activation is handled by pointerup. Keyboard and AT send a plain click.
    if(!e.detail && !drag){stop();limit=1-limit;draw();}
  });
  needle.addEventListener('keydown',e=>{
    const values={ArrowLeft:0,ArrowDown:0,Home:0,ArrowRight:1,ArrowUp:1,End:1};
    if(!Object.hasOwn(values,e.key))return;
    e.preventDefault();finishDrag(false);stop();limit=values[e.key];draw();
  });

  function stop(){clearInterval(timer);timer=null;finishDrag(false);}
  function play(){
    stop();
    if(index===samples.length-1){index=0;limit=0;side=0;}
    timer=setInterval(()=>{
      index++;
      if(index===samples.length-1)stop();
      draw();
    },4200);
    draw();
  }
  function reset(run){
    stop();index=0;limit=0;side=0;
    if(run)play();else draw();
  }
  $('#play').onclick=()=>{if(timer!==null){stop();draw();}else play();};
  $('#replay').onclick=()=>reset(true);
  $('#reset').onclick=()=>reset(false);
  document.addEventListener('visibilitychange',()=>{if(document.hidden && (timer!==null || drag)){stop();draw();}});
  motion.addEventListener('change',()=>{if(motion.matches){stop();draw();}});
  ['years','snapshots'].forEach(id=>samples.forEach(({year},i)=>{
    const b=document.createElement('button');
    b.dataset.year=i;b.textContent=year;b.dataset.readLive='';
    b.onclick=()=>{stop();index=i;draw();};
    $('#'+id).append(b);
  }));
  $$('[data-limit]').forEach(b=>b.onclick=()=>{stop();limit=+b.dataset.limit;draw();});
  $$('button[data-side]').forEach(b=>b.onclick=()=>{stop();side=+b.dataset.side;draw();});

  stations.forEach(([,lon,lat],i)=>{
    const north=i<6, group=north?'north':'south';
    // Stagger the labels away from the coordinates to leave six full touch targets.
    const x=(lon-106.65)/3.9*100, y=50+(33.53-lat)*27;
    const anchor=(i%6+.5)*100/6;
    const line=document.createElementNS('http://www.w3.org/2000/svg','line');
    for(const [key,value] of Object.entries({x1:anchor,x2:x,y1:north?10:90,y2:y})){
      line.setAttribute(key,value);
    }
    line.setAttribute('class',group);
    $('#map svg').append(line);
    const dot=document.createElement('i');
    dot.className=group;
    dot.style.left=x+'%';dot.style.top=y+'%';
    dot.setAttribute('aria-hidden','true');
    const pin=document.createElement('button');
    pin.className=group;pin.dataset.pin=i;pin.dataset.readLive='';
    pin.style.left=anchor+'%';
    pin.textContent=i+1;
    pin.onclick=()=>{station=i;locate();};
    $('#map').append(dot,pin);
    const b=document.createElement('button');
    b.dataset.station=i;
    b.innerHTML='<i data-read-live>'+(i+1)+'</i><span></span><small data-read-live></small>';
    b.onclick=()=>{station=i;locate();};
    $(i<6?'#north':'#south').append(b);
  });
  const height=m=>m.toFixed(1)+(zh()?' 米':' m');
  function locate(){
    const [name,lon,lat,m]=stations[station];
    press('station',station);press('pin',station);
    for(const selector of ['#map i','#map line']){
      $$(selector).forEach((el,i)=>el.classList.toggle('chosen',i===station));
    }
    $('#number').textContent=station+1;
    say($('#place'),name);
    $('#height').textContent=(zh()?'海拔 ':'Elevation ')+height(m);
    $('#coordinates').textContent=zh()?'北纬 '+lat.toFixed(2)+'° · 东经 '+lon.toFixed(2)+'°':lat.toFixed(2)+'° N · '+lon.toFixed(2)+'° E';
    say($('#record'),records[station] || records[station<6?'north':'south']);
    live($('.ticket'));
  }
  $('#previous').onclick=()=>{station=(station+11)%12;locate();};
  $('#next').onclick=()=>{station=(station+1)%12;locate();};
  $('#homeStation').onclick=()=>{station=4;locate();};

  // Table 2, January. The source prints south first; these pairs are north first.
  const rates=[[208,229],[269,373],[108,177]];
  function drawChart(){
    const s=samples[index],rate=mode==='rate';
    $('#trends .finding').setAttribute('aria-live',timer===null?'polite':'off');
    const values=rate?rates[kind]:[s.n[1],s.s[1]];
    $('#measure').hidden=!rate;
    $('#snapshots').hidden=rate;
    press('mode',mode);press('kind',kind);
    $('#period').textContent=rate?'1971–2022':(zh()?s.year+' 年一月':'January '+s.year);
    say($('#unit'),words[mode]);
    const base=rate?0:-40,span=rate?400:100;
    $('#chart').style.setProperty('--zero',-base/span*100+'%');
    const format=v=>rate?'+'+(v/1000).toFixed(3)+(zh()?' °C／十年':' °C/decade'):'≈ '+temp(v);
    values.forEach((v,i)=>{
      const el=$$('.bar')[i];
      el.style.setProperty('--left',(Math.min(v,0)-base)/span*100+'%');
      el.style.setProperty('--span',Math.abs(v)/span*100+'%');
      $(i?'#southValue':'#northValue').textContent=format(v);
    });
    const ticks=rate?['0','0.1','0.2','0.3','0.4']:['−4','−2','0','2','4','6'];
    $('#scale').innerHTML=ticks.map((t,i)=>'<span style="left:'+100*i/(ticks.length-1)+'%">'+t+'</span>').join('');
    $('#gap').textContent=(zh()?'南麓减北麓  ':'South − north  ')+format(values[1]-values[0]).replace(' °C','\u00a0°C');
    say($('#why'),rate?[words.meanWhy,words.highWhy,words.lowWhy][kind]:words.snapWhy);
    live($('#trends'));
  }
  $$('[data-mode]').forEach(b=>b.onclick=()=>{stop();mode=b.dataset.mode;draw();});
  $$('[data-kind]').forEach(b=>b.onclick=()=>{stop();kind=+b.dataset.kind;draw();});
  $('#restoreTrend').onclick=()=>{stop();mode='rate';kind=0;draw();};
  function view(zoom,trace){
    $('#view').classList.toggle('zoomed',zoom);
    $('#view').classList.toggle('traced',trace);
    $('#zoom').setAttribute('aria-pressed',zoom);
    $('#trace').setAttribute('aria-pressed',trace);
  }
  const toggled=id=>$(id).getAttribute('aria-pressed')==='true';
  $('#zoom').onclick=()=>view(!toggled('#zoom'),toggled('#trace'));
  $('#trace').onclick=()=>view(toggled('#zoom'),!toggled('#trace'));
  $('#wide').onclick=()=>view(false,false);
  view(false,false);
  const photo=$('#photo');
  function checkPhoto(){
    const failed=photo.complete&&!photo.naturalWidth;
    photo.alt=L(words.photo);
    $('#view').hidden=$('#photoTools').hidden=failed;
    if(!failed)$('#fallback')?.remove();
    if(failed){
      let el=$('#fallback');
      if(!el){el=document.createElement('p');el.id='fallback';el.className='pad';$('#view').after(el);}
      say(el,words.unavailable);
    }
  }
  photo.addEventListener('error',checkPhoto);
  photo.addEventListener('load',checkPhoto);
  const question=(q,options,explain)=>({q,options,answer:0,explain});
  const quiz=[
    question(tr('Which pair gives one station on each side of the Qinling range?','哪一对气象站分处秦岭的北麓和南麓？'),
      [tr('Lantian and Yangxian','蓝田和洋县'),tr('Lantian and Shangzhou','蓝田和商州'),tr('Hantai and Yangxian','汉台和洋县')],
      tr('Lantian belongs to the northern six. Yangxian belongs to the southern six.','蓝田属于北麓六站，洋县属于南麓六站。')),
    question(tr('Which records make a fair comparison of the two long-term January trends?','怎样公平比较两麓一月均温的长期趋势？'),
      [tr('Use 1971–2022 for both groups','两麓都取 1971—2022 年'),tr('Use only 2002 for the north','北麓只取 2002 年'),tr('Use winters for one group and Januaries for the other','一边取整个冬季，另一边只取一月')],
      tr('Compare the same month over the same years. Changing either can change the pattern.','比较时要固定年份范围和月份。改动其中一项，就可能改变看到的规律。')),
    question(tr('A station’s January mean is 2 °C. What can we say about its coldest night?','某站一月均温为 2 °C。能据此判断最冷一晚的气温吗？'),
      [tr('It could have dropped below 0 °C','那一晚可能低于 0 °C'),tr('It had to be 2 °C','一定是 2 °C'),tr('It had to stay above freezing','一定高于冰点')],
      tr('Warm days can offset cold nights in an average. Check nighttime readings to find the coldest night.','暖和的白天能拉高均温。要找最冷的一晚，还得查夜间的气温记录。')),
    question(tr('In 1971 the northern band crossed zero. What does that show?','1971 年一月，北麓光带跨过零度线。这说明什么？'),
      [tr('Station means fell on both sides of zero','有的站均温高于零度，有的低于零度'),tr('All six stations averaged zero','六个站的均温都是零度'),tr('Every night was below zero','每晚都在零度以下')],
      tr('The ends mark the coolest and warmest station means. The diamond alone cannot show this spread.','两端标出最冷和最暖两站的均温。只看代表平均值的菱形，看不出这个范围。')),
    question(tr('Move the marker from 0 to 1 °C. What changes for Yangxian in January 1977?','把参考线从 0 °C 移到 1 °C，洋县站 1977 年一月的记录有什么变化？'),
      [tr('It goes from above the line to below it','从高于参考线变成低于参考线'),tr('The station warms by 1 °C','气温升高 1 °C'),tr('It changes sides of the mountain','站点换到了山的另一侧')],
      tr('Its mean was between 0 and 1 °C. Only the threshold moved.','当月均温在 0 °C 与 1 °C 之间。移动的只有参考线。')),
    question(tr('Which unit describes how fast a January mean changes?','哪个单位能表示一月均温的变化快慢？'),
      [tr('°C per decade','摄氏度每十年'),tr('°C','摄氏度'),tr('Meters above sea level','海拔米数')],
      tr('A decade spans ten years. The northern trend was +0.208 °C per decade.','十年为一个时间段。北麓一月均温平均每十年升高 0.208 °C。')),
    question(tr('The southern trend is +0.229 and the northern trend is +0.208 °C per decade. What follows?','南麓、北麓一月均温每十年分别升高 0.229 °C 和 0.208 °C。能得出什么结论？'),
      [tr('Southern January means rose slightly faster','南麓一月均温升得稍快'),tr('Every January was warmer than the last','每年一月都比上年一月暖'),tr('The two sides always differed by 0.021 °C','两麓温差始终是 0.021 °C')],
      tr('The rates differ by 0.021 °C per decade. Individual years can still turn colder.','两麓升温速率相差每十年 0.021 °C。个别年份仍可能变冷。')),
    question(tr('Why keep the 2002 Lantian reading alongside the other 51 Januaries?','为什么要把蓝田站 2002 年一月和其他 51 个一月放在一起看？'),
      [tr('Many years help distinguish an unusual month from the climate pattern','多年比较能分清异常月份和气候特点'),tr('One warm month fixes the new isotherm','一个暖月就能确定新等温线'),tr('A warm month should always be removed','偏暖的月份都要删去')],
      tr('An unusual observation belongs in the record. A regional boundary needs many years and many places.','少见的记录也要保留。判断地区气候分界，还需要多地、多年的资料。'))
  ];
  Lab.quiz($('#quiz'),quiz);
  const clips=a=>a.map(t=>[L(t),Lab.lang]);
  // The shared reader also treats the two credit links as one caption.
  Lab.readAll(()=>Lab.blockTexts($('.field figcaption')));
  Lab.readAll(()=>clips([...staticText.map(([,t])=>t),...stations.map(s=>s[0]),...Object.values(words),...Object.values(records)]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const fmt=(t,n,s=0)=>L(t).replace('{n}',n).replace('{t}',quiz.length).replace('{s}',s);
    Lab.registerPool(()=>clips([
      ...quiz.flatMap((q,i)=>[q.q,...q.options,q.explain,fmt(Lab.UI.q,i+1),L(Lab.UI.wrong)+L(q.options[q.answer])]),
      ...Array.from({length:quiz.length+1},(_,i)=>fmt(Lab.UI.done,0,i)),
      Lab.UI.again,Lab.UI.nextQ,Lab.UI.right
    ]));
  }
  function quizText(){
    $$('#quiz .feedback,#quiz .qnext,#quiz [data-noread]').forEach(el=>{
      if(el.hidden || !el.textContent || el.style.display==='none')delete el.dataset.readPara;
      else readable(el,Lab.mixText(el));
    });
  }
  new MutationObserver(quizText).observe($('#quiz'),{childList:true,subtree:true});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz').addEventListener('click',e=>{
    quizText();
    const target=e.target.closest('.opt')?'.explain':e.target.closest('.qnext')?'.qtext':null;
    if(target){const el=$('#quiz '+target);el.tabIndex=-1;el.focus();}
  });
  Lab.ready(()=>{$('.lab-footer > p')?.replaceWith($('#standards'));});
  Lab.onLang(()=>{
    finishDrag(false);
    if(!Lab.topic)document.title=Lab.mixText($('h1'))+' · '+L(Lab.UI.home);
    staticText.forEach(([el,t])=>{
      el.lang=Lab.lang;
      readable(el,L(t));
    });
    $$('[data-station]').forEach(b=>{
      const i=+b.dataset.station,[name,,,m]=stations[i];
      say($('span',b),name);
      $('small',b).textContent=height(m);
      const label=L(i<6?words.north:words.south)+' '+(i+1)+' · '+L(name)+' · '+height(m);
      b.setAttribute('aria-label',label);
      $('[data-pin="'+i+'"]').setAttribute('aria-label',label);
    });
    $$('button[data-year]').forEach(b=>{
      const year=samples[+b.dataset.year].year;
      b.setAttribute('aria-label',zh()?year+' 年一月':'January '+year);
    });
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    live($('.roster'));live($('#map'));
    locate();draw();checkPhoto();quizText();
  });
  if(!Lab.collectAll)Lab.ready(()=>{
    if(!motion.matches && !document.hidden)play();
    if('IntersectionObserver' in window){
      const watcher=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting && timer!==null){stop();draw();}
      });
      watcher.observe($('.console'));
    }
  });
})();
