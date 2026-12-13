(() => {
  'use strict';
  const {$,$$,L} = Lab;
  const pair = (en,zh) => ({en,zh});
  const staticText = $$('header [data-zh],main [data-zh]').map(el =>
    [el,pair(el.dataset.en ?? el.textContent.trim(),el.dataset.zh)]);
  const strings = [];
  function tr(en,zh){
    const t = pair(en,zh);
    strings.push(t);
    return t;
  }
  function readable(el,text) {
    el.dataset.readPara = JSON.stringify([text]);
    el.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en';
  }
  function put(el,t){
    el.textContent = L(t);
    readable(el,L(t));
  }
  function live(el,value){
    el.textContent = value;
    el.dataset.readLive = '';
    readable(el,value);
  }
  const pressed = (el,on) => el.setAttribute('aria-pressed',String(on));
  // Annual volumes in 亿件 (100 million items). Use the reports' rounded shares.
  const reports = [
    {year:2022,postal:1390.9,total:1105.8,local:128.0,share:11.6,mean:78.3},
    {year:2023,postal:1624.8,total:1320.7,local:136.4,share:10.3,mean:93.7}
  ];
  const measures = {
    postal:{
      row:tr('All postal deliveries (billions)','邮政行业寄递量（亿件）'),
      title:tr('Postal deliveries · 0 to 180 billion','全年寄递业务量 · 0 至 1800 亿件'),
      max:1800,
      head:tr('Express delivery is part of the postal total','快递业务量包含在寄递总量里'),
      why:tr('The striped part counts express items. The rest includes other deliveries such as letters.','斜纹部分是快递。其余部分还包括函件等其他寄递业务。'),
      where:tr('Under Business volume, find the postal industry total. Express delivery is part of it.','翻到“业务规模”，先看邮政行业寄递业务量。快递业务量包含在其中。'),
      captions:[tr('The industry handled 139.09 billion items, including express shipments.','全年寄递 1390.9 亿件，其中包括快递。'),tr('The industry handled 162.48 billion items across all delivery services.','各类寄递业务全年共完成 1624.8 亿件。')]
    },
    total:{
      row:tr('Express items (billions)','快递业务量（亿件）'),
      title:tr('Express items · 0 to 140 billion','全年快递业务量 · 0 至 1400 亿件'),
      max:1400,
      head:tr('21.49 billion more express items','一年多了 214.9 亿件快递'),
      why:tr('Each bar counts a year of express items. Select Same-city count to enlarge the striped part on the left.','整条代表全年快递总量。左端斜纹标出同城件。点“同城件数”，放大看这一段。'),
      where:tr('Under Business volume, the second sentence gives the express total. It is part of the postal total.','在“业务规模”里找“其中”。它引出的快递业务量是寄递总量的一部分。'),
      captions:[tr('Express services handled 110.58 billion items in 2022.','2022 年，快递业务量为 1105.8 亿件。'),tr('Express services handled 132.07 billion items in 2023.','2023 年，快递业务量为 1320.7 亿件。')]
    },
    local:{
      row:tr('Same-city items (billions)','同城快递（亿件）'),
      title:tr('Same-city items · 0 to 15 billion','全年同城快递业务量 · 0 至 150 亿件'),
      max:150,
      head:tr('840 million more same-city items','同城件多了 8.4 亿件'),
      why:tr('The longer gold bar for 2023 shows a higher same-city count. Select “Same-city share” to see how the share of all express items fell.','2023 年的金色条更长，表示同城件更多。切到“同城占比”，可以看到同城件占全部快递的比例下降了。'),
      where:tr('Under Business structure, look for same-city deliveries. The counts come before the percentages.','在“业务结构”里找同城快递。先列件数，再列百分比。'),
      captions:[tr('In 2022, express services handled 12.80 billion same-city items.','2022 年，同城快递有 128.0 亿件。'),tr('In 2023, express services handled 13.64 billion same-city items.','2023 年，同城快递有 136.4 亿件。')]
    },
    share:{
      row:tr('Same-city share (%)','同城占比（%）'),
      title:tr('Local share of express items · 0 to 15%','同城件占全部快递的比例 · 0 至 15%'),
      max:15,
      head:tr('Down 1.3 percentage points','占比少了 1.3 个百分点'),
      why:tr('Subtract the two shares to get the change in percentage points. The express total grew by 19.4%. Local deliveries grew by only 6.6%, so their share fell.','两个占比相减，差值用“百分点”表示。快递总量增长了 19.4%。同城件数只增长了 6.6%，占比就下降了。'),
      where:tr('In Business structure, use the share of items. A revenue share would compare money instead.','在“业务结构”里读业务量占比。收入占比比较的是金额。'),
      captions:[tr('Same-city parcels made up 11.6% of express items in 2022.','2022 年，同城件占全部快递的 11.6%。'),tr('Same-city parcels made up 10.3% of express items in 2023.','2023 年，同城件占全部快递的 10.3%。')]
    },
    mean:{
      row:tr('Per person (items/year)','年人均快递使用量（件）'),
      title:tr('Per person · 0 to 100 express items/year','年人均快递使用量 · 0 至 100 件'),
      max:100,
      head:tr('The annual mean rose by 15.4 items','年人均多了 15.4 件'),
      why:tr('Each year’s total is divided by its population. One household can have a very different experience.','把当年的快递总量除以当年人口数，就得到年人均数。各家的实际情况可能很不一样。'),
      where:tr('Under Service capacity, find the five-year chart. Read the last year’s express use in items.','找到“服务能力”下方的五年统计图。读最后一年的快递使用量，单位是件。'),
      captions:[tr('The 2018–2022 chart ends at 78.3 express items per person for 2022.','2018—2022 年图的最后一年，人均使用快递 78.3 件。'),tr('The 2019–2023 chart ends at 93.7 express items per person for 2023.','2019—2023 年图的最后一年，人均使用快递 93.7 件。')]
    }
  };
  function number(d,k) {
    if (k==='share') return d.share.toFixed(1)+'%';
    if (k==='mean' || Lab.lang==='zh') return d[k].toFixed(1);
    return (d[k]/10).toFixed(2);
  }
  // Give each bar a second reading for context. Only the main value sets its length.
  const context={
    local:['share',tr('Local share','同城占比')],
    share:['local',tr('Local count','同城件数')],
    total:['share',tr('Local share','同城占比')],
    mean:['total',tr('Total','快递总量')],
    postal:['total',tr('Express','其中快递')]
  };
  const latest=reports[1];
  $('.partition i').style.width=100*latest.total/latest.postal+'%';
  for(const key of Object.keys(measures)){
    const row = $('#rows').insertRow();
    row.innerHTML = '<th scope="row"><button data-key="'+key+'"></button></th><td></td><td></td>';
    row.onclick = () => select(key,true);
  }
  let metric='local';
  function select(key,fromTable=false){
    metric=key;
    const m=measures[key];
    const [second,label]=context[key];
    $('#sky').classList.toggle('localOnly',key==='local'||key==='share');
    $$('[data-mode]').forEach(b=>pressed(b,b.dataset.mode===key));
    put($('#depotTitle'),m.title);
    put($('#headline'),m.head);
    put($('#why'),m.why);
    $$('.tray').forEach((el,i)=>{
      const d=reports[i], bar=$('.track div',el);
      const part={postal:d.total/d.postal,total:d.local/d.total,local:1,share:1,mean:0}[key];
      live($('strong',el),number(d,key));
      put($('.companion span',el),label);
      live($('.companion b',el),number(d,second)+(second==='share'?'':Lab.lang==='zh'?' 亿件':' billion'));
      bar.style.width=(100*d[key]/m.max)+'%';
      $('i',el).style.width=(100*part)+'%';
      put($$('.annotation')[i],m.captions[i]);
    });
    $$('#rows button').forEach(b=>{
      const active = b.dataset.key===key;
      pressed(b,active);
      b.closest('tr').classList.toggle('active',active);
    });
    put($('#locator'),m.where);
    // One announcement for the two linked views.
    live($('#chartStatus'),[...m.captions.map(t=>L(t)),L(fromTable?m.where:m.head)].join(' '));
  }
  $$('[data-mode]').forEach(b=>b.onclick=()=>select(b.dataset.mode));
  const pause=tr('Pause','暂停'),play=tr('Play','播放');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sky=$('#sky');
  function motion(run,rewind=false){
    sky.classList.toggle('still',!run);
    // Freeze the current pose immediately, including the browser's pending pause frame.
    if(rewind || !run) sky.getAnimations({subtree:true}).forEach(a=>{
      if(a.animationName==='roll')a.currentTime=rewind ? 0 : a.currentTime;
    });
    put($('#motion'),run?pause:play);
  }
  function reset(run){select('local');motion(run,true)}
  $('#motion').onclick=()=>motion(sky.classList.contains('still'));
  $('#replay').onclick=()=>reset(true);
  $('#reset').onclick=()=>reset(!reduced.matches);
  reduced.addEventListener('change',()=>motion(!reduced.matches));
  new IntersectionObserver(([e])=>sky.classList.toggle('away',!e.isIntersecting)).observe(sky);
  motion(!reduced.matches,true);

  const comparisons=[
    tr('The local count grew by half. The total grew less or stayed the same. The share tops 20%.','同城件数增加了一半。总件数没变，或增加了不到一半。占比高于 20%。'),
    tr('Both shares are 20%. The local count and the total each grew by half.','两盘占比都是 20%。同城件数和总件数都增加了一半。'),
    tr('The local count grew by half. The total grew by more than half. The share falls below 20%.','同城件数增加了一半。总件数增加了不止一半。占比反而低于 20%。')
  ];
  function fill(host,n,local=0){
    while(host.childElementCount>n) host.lastElementChild.remove();
    while(host.childElementCount<n){
      const tile=document.createElement('i');
      if(host.childElementCount<local) tile.className='local';
      host.append(tile);
    }
  }
  fill($('#before'),10,2);
  const range=$('#other');
  let drag=null;
  function compare(v){
    range.value=v;
    const n=Number(range.value), total=3+n;
    fill($('#after'),total,3);
    const exact=3000%total===0;
    const percent=Number((300/total).toFixed(1));
    live($('#ratio'),'3 ÷ '+total+(exact?' = ':' ≈ ')+percent+'%');
    const count=Lab.lang==='zh'?n+' 件':n+' items';
    live($('#amount'),count);
    range.setAttribute('aria-valuetext',count);
    $('#less').disabled=n===7;
    $('#more').disabled=n===21;
    $$('[data-n]').forEach(b=>pressed(b,+b.dataset.n===n));
    put($('#comparison'),comparisons[Math.sign(total-15)+1]);
  }
  // Capture before the native slider starts moving, so a release outside also ends the edit.
  range.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || drag)return;
    drag={id:e.pointerId,value:range.value};
    range.setPointerCapture(e.pointerId);
  };
  range.onpointerup=e=>{if(drag?.id===e.pointerId) drag=null};
  function cancelDrag(){
    if(!drag)return;
    const start=drag.value;
    drag=null;
    compare(start);
  }
  range.onpointercancel=range.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
  window.addEventListener('blur',cancelDrag);
  range.oninput=()=>compare(range.value);
  $$('[data-n]').forEach(b=>b.onclick=()=>compare(b.dataset.n));
  $('#less').onclick=()=>compare(+range.value-1);
  $('#more').onclick=()=>compare(+range.value+1);

  const photoAlt=tr('Four banks of green parcel lockers reflected on the floor at Jinhua Station.','金华站里，四组绿色快递柜映在地板上。');
  const photo=$('#photo');
  const zoomIn=tr('Look closer at the doors','细看柜门'),zoomOut=tr('Show the whole photo','查看全图');
  function zoom(close){
    $('.frame').classList.toggle('close',close);
    put($('#zoom'),close?zoomOut:zoomIn);
  }
  function fallback(){ $('#zoom').hidden=true; $('.frame').hidden=true; $('.missing').hidden=false; }
  photo.onerror=fallback;
  if(photo.complete&&!photo.naturalWidth)fallback();
  $('#zoom').onclick=()=>zoom(!$('.frame').classList.contains('close'));
  const names=[tr('Xiaohe','小禾'),tr('Dad','爸爸'),tr('Grandma','外婆')];
  const diary=[3,8,1];
  const arrangements=[
    tr('Diary entries · three different counts','日记原记录 · 三个人的件数都不同'),
    tr('Equal shares · everyone has four','平均分配 · 每人 4 件'),
    tr('Someone has no parcels. Pass one along from a fuller pile.','有人没有快递了。试着从别人的那一堆传一件过来。'),
    tr('The counts differ, and the average is still 4 parcels per person.','三人的件数不同，人均仍为 4 件。')
  ];
  let counts=diary.slice();
  const family=$('#people');
  names.forEach((name,i)=>{
    const button=document.createElement('button');
    button.className='person';
    button.innerHTML='<span></span><strong data-read-live></strong><div class="mini" aria-hidden="true"></div>';
    button.onclick=()=>{
      if(!counts[i])return;
      counts[i]--; counts[(i+1)%3]++; distribute();
    };
    family.append(button);
  });
  function distribute(){
    $$('.person').forEach((b,i)=>{
      put($('span',b),names[i]);
      live($('strong',b),String(counts[i]));
      fill($('.mini',b),counts[i]);
      b.setAttribute('aria-disabled',String(!counts[i]));
      const from=L(names[i]), to=L(names[(i+1)%3]);
      const n=counts[i];
      b.setAttribute('aria-label',Lab.lang==='zh'?
        from+'，'+n+' 件'+(n?'，移一件给'+to:''):
        from+', '+n+(n===1?' parcel.':' parcels.')+(n?' Pass one to '+to+'.':''));
    });
    const original=counts.every((n,i)=>n===diary[i]),even=counts.every(n=>n===4);
    put($('#distribution'),arrangements[original?0:even?1:counts.includes(0)?2:3]);
    live($('#tally'),counts.join(' + ')+' = 12');
  }
  $('#even').onclick=()=>{counts=[4,4,4];distribute()};
  $('#restore').onclick=()=>{counts=diary.slice();distribute()};
  function view(key){
    $$('[data-view]').forEach(b=>{
      const active=b.dataset.view===key;
      pressed(b,active);
      $('#'+b.dataset.view).hidden=!active;
    });
  }
  $$('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
  view('country');

  const q=pair;
  const quiz=[
    {q:q('Which figure measures the same service as the 2022 express total of 110.58 billion?','和 2022 年快递业务量 1105.8 亿件对比，该选哪个数？'),
      options:[q('162.48 billion postal deliveries in 2023','2023 年寄递业务量 1624.8 亿件'),q('132.07 billion express items in 2023','2023 年快递业务量 1320.7 亿件'),q('13.64 billion same-city items in 2023','2023 年同城快递 136.4 亿件')],answer:1,
      explain:q('Keep the service and unit the same across years. The postal industry total also includes other services.','跨年比较要选相同业务、相同单位。寄递总量里还包括其他业务。')},
    {q:q('The 2023 report came out in May 2024. When were the items counted?','2023 年公报在 2024 年 5 月发布。它统计的是哪个时段？'),
      options:[q('May 2024 only','仅 2024 年 5 月'),q('The first five months of 2024','2024 年前五个月'),q('The full year of 2023','2023 年全年')],answer:2,
      explain:q('The title names the year covered. The publication date tells when readers could see the report.','标题标明统计年份。发布日期说明读者何时能看到公报。')},
    {q:q('Which denominator gives the 2023 same-city share?','算 2023 年同城快递占比，分母是什么？'),
      options:[q('All express items in 2023','2023 年全部快递件数'),q('All postal deliveries in 2023','2023 年全部寄递件数'),q('The population in 2023','2023 年人口数')],answer:0,
      explain:q('Divide 13.64 billion same-city items by 132.07 billion express items. The result rounds to 10.3%.','同城 136.4 亿件除以全部快递 1320.7 亿件，约为 10.3%。')},
    {q:q('Why did the same-city share fall even as the count rose?','同城件数增加了，占比为什么反而下降？'),
      options:[q('Both counts grew at the same rate.','两种件数增长一样快。'),q('Total express volume grew faster.','快递总量增长得更快。'),q('The total express volume fell.','快递总量减少了。')],answer:1,
      explain:q('The total grew by 19.4%. Same-city volume grew by 6.6%, so its fraction shrank.','快递总量增长 19.4%，同城件数增长 6.6%。分母增长更快，同城占比就小了。')},
    {q:q('What does 93.7 mean on the 2023 express use chart?','2023 年图中的人均快递使用量 93.7 表示什么？'),
      options:[q('Yuan spent per person each month','每人每月支出的元数'),q('Items each household received in a year','每家全年实际收到的件数'),q('Express items per person for the year, on average','平均每人全年使用快递的件数')],answer:2,
      explain:q('The unit is items per person per year. Spending in yuan is a separate measure.','单位是每人每年多少件。以元为单位的支出是另一个指标。')},
    {q:q('Three people received 12 parcels altogether. What can we tell from this alone?','三人共收到 12 件快递。只凭这一点，能知道什么？'),
      options:[q('Each received exactly four.','三人各收到 4 件。'),q('Their mean was four.','平均每人收到 4 件。'),q('One received none.','有一人没收到快递。')],answer:1,
      explain:q('12 divided by 3 gives 4. The three people could receive 3, 8 and 1 parcels, or four each.','12 除以 3 得 4。分成 3、8、1 件或各 4 件，平均数都一样。')},
    {q:q('A new tray holds 3 local items out of 15. Compare that with 2 out of 10.','新盘 15 件里有 3 件同城。和原来 10 件里有 2 件相比，发生了什么？'),
      options:[q('More local items, same share','同城件更多，占比相同'),q('Same count, smaller share','件数相同，占比更小'),q('More local items, larger share','同城件更多，占比更大')],answer:0,
      explain:q('Both fractions equal 20%. Each count grew by half.','两盘同城占比都是 20%。同城件数和总件数都增加了一半。')},
    {q:q('Which evidence would best show whether the share kept falling?','想知道同城占比后来是否持续下降，最好查什么？'),
      options:[q('More pictures of locker doors','更多快递柜照片'),q('One family’s receipts','一家人的收件记录'),q('Later annual reports using the same measure','后来几年统计口径相同的公报')],answer:2,
      explain:q('Two years show one change. More comparable years help test whether it continued.','两年只能看出一次变化。多查几年可比数据，才能判断变化是否延续。')}
  ];
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const clips=list=>list.map(t=>[L(t),Lab.lang]);
  Lab.readAll(()=>clips([...staticText.map(([,t])=>t),...strings]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const format=(t,n,s=0)=>L(t).replace('{n}',n).replace('{t}',quiz.length).replace('{s}',s);
    Lab.registerPool(()=>clips([
      ...quiz.flatMap((item,i)=>[item.q,...item.options,item.explain,
        L(Lab.UI.wrong)+L(item.options[item.answer]),format(Lab.UI.q,i+1)]),
      ...Array.from({length:quiz.length+1},(_,s)=>format(Lab.UI.done,0,s)),
      Lab.UI.right,Lab.UI.nextQ,Lab.UI.again
    ]));
  }
  function readQuiz(){
    $$('#quiz .feedback,#quiz .qnext,#quiz [data-noread]').forEach(el=>{
      if(el.textContent)readable(el,Lab.mixText(el));
      else el.removeAttribute('data-read-para');
    });
  }
  new MutationObserver(readQuiz).observe($('#quiz'),{subtree:true,childList:true});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz').addEventListener('click',e=>{
    const dest=e.target.closest('.opt')?'.explain':e.target.closest('.qnext')?'.qtext':null;
    if(dest){const el=$('#quiz '+dest);el.tabIndex=-1;el.focus()}
  });
  Lab.onLang(()=>{
    document.title=L(pair('Same-city Parcel Counts and Shares','同城快递的件数和占比'))+' · '+L(Lab.UI.home);
    $('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
    const subject=$('.lab-nav .crumb a');
    if(subject)subject.setAttribute('aria-label',$('span',subject).textContent);
    $('.lab-lang [data-lang="en"]').setAttribute('aria-label',L(pair('English','英语')));
    $('.lab-lang [data-lang="zh"]').setAttribute('aria-label',L(pair('中文 · Chinese','中文')));
    staticText.forEach(([el,t])=>readable(el,L(t)));
    photo.alt=L(photoAlt);
    zoom($('.frame').classList.contains('close'));
    $$('#rows button').forEach(b=>{
      const key=b.dataset.key;
      put(b,measures[key].row);
      $$('td',b.closest('tr')).forEach((el,i)=>live(el,number(reports[i],key)));
    });
    motion(!sky.classList.contains('still'));
    select(metric);
    compare(range.value);
    distribute();
    readQuiz();
  });
})();
