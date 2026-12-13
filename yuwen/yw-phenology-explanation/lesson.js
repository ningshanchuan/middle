(() => {
  const $ = id => document.getElementById(id);
  const {L} = Lab;
  const bank = [];
  function pair(en,zh) {
    const item={en,zh};
    bank.push(item);
    return item;
  }
  const put=(id,item)=> { $(id).textContent=L(item); };
  const pressed=(node,on)=>node.setAttribute('aria-pressed',String(on));
  const unavailable=pair('Audio is unavailable. Check your device’s voices or read the text here.','暂时无法朗读。可检查设备的语音设置，或直接阅读文字。');
  const voiceNote=document.createElement('p');
  voiceNote.className='voice-note';
  voiceNote.setAttribute('role','status');
  let request=0;
  function listen(id,text,lang=Lab.lang){
    const current=++request;
    voiceNote.remove();
    const report=ok=>{
      if(ok || current!==request)return;
      voiceNote.textContent=L(unavailable);
      $(id).after(voiceNote);
    };
    const result=Lab.speak(text,{lang,onend:report});
    if(!result && !window.speechSynthesis)report(false);
  }
  function button(host,action){
    const b=document.createElement('button');
    b.type='button'; b.onclick=action;
    $(host).append(b);
    return b;
  }
  const lines=[
    ['草木萌发',pair('Grass and trees put out new shoots.','萌发，就是开始长出新芽。'),6],
    ['各种花次第开放',pair('Flowers open one after another.','“次第”写出花开的先后。'),29],
    ['燕子翩然归来',pair('Swallows glide lightly home.','“翩然”写出燕子飞翔的轻快。'),52]
  ];
  const play=pair('Play','播放'), pause=pair('Pause','暂停'), replay=pair('Replay','重播');
  const scenes=[
    pair('New leaves emerge along a branch above the lake.','湖畔枝头，新叶萌发。'),
    pair('Pink flowers open in turn above the water.','湖面上方，粉色花朵次第绽放。'),
    pair('Swallows fly over the lake as petals fall.','花瓣飘落，燕子掠过湖面。')
  ];
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let day=motion.matches?30:24, last=0, frame=0, shown=-1;
  let running=!motion.matches, visible=false;
  const slider=$('day');
  lines.forEach(([text,,at])=>{
    const b=button('lines',()=>seek(at));
    const quote=document.createElement('b');
    quote.lang='zh-CN';
    quote.innerHTML=text.replace('翩然','<ruby>翩然<rt>piān rán</rt></ruby>');
    b.append(quote,document.createElement('span'));
  });
  function showDate(force=false){
    const n=Math.round(day);
    if(n===shown&&!force) return;
    shown=n;
    const month=n<31?3:4,d=n<31?n+1:n-30;
    const date=Lab.lang==='zh'?month+'月'+d+'日':(month===3?'Mar ':'Apr ')+d;
    $('date').textContent=date;
    slider.value=n;
    slider.setAttribute('aria-valuetext',date);
    const stage=n<12?0:n<44?1:2;
    [...$('lines').children].forEach((b,i)=>pressed(b,i===stage));
    $('verse').textContent=lines[stage][0];
    $('spring').setAttribute('aria-label',L(scenes[stage]));
    put('play',running?pause:day>=60?replay:play);
  }
  const speed=2.85;
  function draw(){ window.paintSpring($('spring'),day,day/speed);showDate(); }
  function schedule(){
    if(!frame && running && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(!running||!visible||document.hidden){last=0;return;}
    const dt=last?Math.min(.08,(now-last)/1000):0;
    last=now;
    day=Math.min(60,day+dt*speed);
    if(day===60){ running=false;showDate(true); }
    draw();schedule();
  }
  function seek(n){
    running=false;last=0;day=n;
    showDate(true);draw();
  }
  // Keep native keyboard and touch behavior. A cancelled scrub must restore
  // both the displayed value and the state that was driving it.
  function bindRange(input,update,begin){
    let drag=null;
    input.addEventListener('pointerdown',e=>{
      if(e.button!==0 || !e.isPrimary || drag)return;
      drag={id:e.pointerId,restore:begin()};
    });
    function cancel(){
      if(!drag)return;
      const {restore}=drag;
      drag=null;
      restore();
    }
    input.addEventListener('input',update);
    window.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)drag=null;},true);
    for(const event of ['pointercancel','lostpointercapture']){
      input.addEventListener(event,e=>{if(e.pointerId===drag?.id)cancel();});
    }
    window.addEventListener('blur',cancel);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  }
  bindRange(slider,()=>seek(+slider.value),()=>{
    const before=day, resume=running;
    seek(+slider.value);
    return ()=>{day=before;running=resume;last=0;showDate(true);draw();schedule();};
  });
  $('rewind').onclick=()=>seek(0);
  $('play').onclick=()=>{
    running=!running;
    if(running&&day>=60) day=0;
    last=0;showDate(true);draw();schedule();
  };
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;last=0;schedule();
  }).observe($('spring'));
  new ResizeObserver(draw).observe($('spring'));
  document.addEventListener('visibilitychange',()=>{last=0;schedule();});
  motion.addEventListener('change',()=>{if(motion.matches) seek(day);});

  // Anchors from the essay in reading order. Chinese quotations stay in
  // the source language in both views and have separate Mandarin clips.
  const passages=[
    {
      tab:pair('Signs','现象'),where:pair('Paragraph 2','第2段'),quote:'杏花开了',
      gloss:pair('“The apricot blossoms have opened.” Zhu imagines the tree telling people to plow.','“开了”写眼前的变化。接着，作者把花开想象成催人耕地的口信。'),
      job:pair('Apricot blossoms explain what “language” means in the title','用杏花解释题目里的“语言”'),
      why:pair('Anyone can check whether a flower is open. Reading that flower as a message takes experience. In the title, “language” is a metaphor for signs of seasonal change, such as flowers opening.','花开没开，一看便知。由花开想到该耕地了，靠的是多年经验。题目里的“语言”是个比喻，指花开这类能提示季节变化的现象。'),
      pin:pair('Give an example · An apricot blossom can signal plowing time.','举例子 · 杏花开了，提醒人们留意耕地的时节。')
    },{
      tab:pair('Definition','概念'),where:pair('Paragraph 3','第3段'),quote:'植物的生长荣枯',
      gloss:pair('“The growth, flourishing and fading of plants.” Zhu also mentions animals raising young and migrating.','荣，指草木茂盛。枯，指草木干枯。作者还写到动物繁育和迁徙。'),
      job:pair('A definition for these seasonal events','给这类季节现象下定义'),
      why:pair('Flowers opening and swallows returning are signs of seasonal change. Zhu names these events, then introduces phenology as the science that studies them.','花开和燕归都是季节变化的信号。作者先把这类现象称为物候，再介绍研究它们的学问——物候学。'),
      pin:pair('Define · Seasonal events are the subject of phenology.','释概念 · 物候是现象，物候学研究这些现象。')
    },{
      tab:pair('Value','价值'),where:pair('Paragraphs 4–5','第4至5段'),quote:'活的仪器',
      gloss:pair('“Living instruments.” A tree reflects many days of growing conditions.','仪器用来观测。作者把生物比作仪器，突出它对环境的反应。'),
      job:pair('A metaphor leads into a case','打比方，再用事例说明价值'),
      why:pair('A thermometer gives a temperature reading. A flower responds to a combination of conditions over time. In the Beijing example, several late blooms warned of a late growing season.','温度计能读出当时的气温。花期却反映一段时间内多种条件的综合影响。接着写北京多种花晚开，就能说明这种信号对农业的价值。'),
      pin:pair('Show the value · Late flowers can warn growers about planting too soon.','说价值 · 花期推迟，提醒人们留意播种过早的风险。')
    },{
      tab:pair('Factors','因素'),where:pair('Paragraphs 6–10','第6至10段'),quote:'首先是纬度',
      gloss:pair('“First comes latitude.” The word “first” tells us to expect a list.','纬度表示南北位置。“首先”提示读者，后面还有别的因素。'),
      job:pair('A comparison supports an explanation','作比较，说明花期为何不同'),
      why:pair('Zhu compares peach blossoms in Nanjing and Beijing. In the essay, Nanjing leads by twenty days in early spring. The same type of flower makes the difference easier to see. The cities also differ in other ways.','作者用桃花和桃花比。文中说，早春南京的桃花比北京早开二十天。花的种类相同，南北差异就容易看清。但两地还有别的差异。'),
      pin:pair('Compare · Zhu considers latitude, longitude, elevation and changes over time.','作比较 · 从纬度、经度、高下和古今四方面说明差异。')
    },{
      tab:pair('Uses','用途'),where:pair('Paragraphs 11–12','第11至12段'),quote:'预报农时',
      gloss:pair('“Forecast the timing of farm work.” Forecasting uses earlier observations to anticipate a suitable time.','预报，指事先推测。农时，指适宜进行某项农活的时节。'),
      job:pair('How phenology records help farmers','谈物候记录对农业的用处'),
      why:pair('At the start, a farmer reads a blossom. At the end, researchers compare many records to guide planting. They can also look for places where a new crop might grow well.','开头写农民看花安排农活。结尾写研究人员怎样利用多地、多年的记录选择播种日期，还能为引种寻找合适的地方。'),
      pin:pair('Apply · Local records can guide when and where to plant.','谈用途 · 用本地记录帮助选择播种时间和引种地点。')
    }
  ];
  const addPin=pair('Pin to outline','加入提纲'),removePin=pair('Remove from outline','移出提纲');
  const pins=new Set();
  let page=0;
  passages.forEach((_,i)=>button('route',()=>{page=i;renderPassage();}));
  function renderPassage(){
    [...$('route').children].forEach((b,i)=>{
      b.textContent=L(passages[i].tab);
      b.classList.toggle('pinned',pins.has(i));
      pressed(b,page===i);
    });
    const p=passages[page];
    put('para',p.where); $('quote').textContent=p.quote;
    ['gloss','job','why'].forEach(id=>put(id,p[id]));
    put('pin',pins.has(page)?removePin:addPin);
    $('outline').replaceChildren();
    passages.forEach((item,i)=>{
      if(!pins.has(i))return;
      const li=document.createElement('li');li.textContent=L(item.pin);$('outline').append(li);
    });
    $('reward').hidden=pins.size<3;
    $('clear-pins').disabled=!pins.size;
  }
  $('clear-pins').onclick=()=>{pins.clear();page=0;renderPassage();$('route').firstElementChild.focus();};
  $('pin').onclick=()=>{if(pins.has(page)) pins.delete(page);else pins.add(page);renderPassage();};
  $('hear').onclick=()=>listen('hear',passages[page].quote,'zh');

  // The three bits select a specific fictional record, never a fitted model.
  const fields=[
    [pair('Latitude','纬度'),pair('32° N','北纬32°'),pair('36° N','北纬36°')],
    [pair('Elevation','海拔'),pair('80 m','80米'),pair('680 m','680米')],
    [pair('Year','年份'),pair('2022','2022年'),pair('2023','2023年')]
  ];
  const header=[pair('Setting','条件'),pair('A · Fixed','A · 固定'),pair('B · Change','B · 切换')];
  const dates=[8,14,17,21,5,10,13,18];
  const observations=[
    pair('These settings select the same record twice.','两边选中了同一条记录。'),
    pair('Only latitude differs here. The northern tree bloomed later. A cooler spring farther north could explain the gap.','列出的条件中，只有纬度不同。北边的桃树开花较晚，可能与当地春季气温较低有关。'),
    pair('Only elevation differs here. The higher tree bloomed later. A cooler hillside could slow bud development.','列出的条件中，只有海拔不同。高处的桃树开花较晚。山上气温较低，花芽可能发育得慢些。'),
    pair('Latitude and elevation both changed. Their effects are tangled together.','纬度和海拔都变了。单凭这两条记录，分不清各自的影响。'),
    pair('At the same site, the tree flowered earlier in 2023. The two springs may have differed in warmth.','地点相同，这棵树在2023年开花较早。两年春季的冷暖可能不同。'),
    pair('Both latitude and year changed. Different weather in the two years could mask a north–south difference.','纬度和年份都变了。两年的天气差异，可能掩盖南北差异。'),
    pair('Elevation and year both changed. A warmer year could partly offset cooler mountain conditions.','海拔和年份都变了。若那年春天偏暖，就可能抵消一部分高处偏冷的影响。'),
    pair('All three settings changed. The dates show a gap, but several explanations fit.','三项条件都变了。花期确实有差距，却有好几种可能的解释。')
  ];
  const same=pair('Change one setting and see whether the two records show different first bloom dates.','切换一项条件，看看两条记录的初花日是否不同。');
  const single=pair('Two records cannot prove a cause. Compare more sites and check local temperature records.','两条记录无法证明因果关系。还要对照更多地点，查阅当地气温记录。');
  const years=pair('Check more years before claiming a trend.','要判断长期趋势，还得看更多年份。');
  const mixed=pair('Match all but one setting to focus the comparison.','只保留一项差异，比较就更有针对性。');
  let mask=2;
  function renderRecords(){
    const rows=$('controls').children;
    header.forEach((s,i)=>rows[0].children[i].textContent=L(s));
    fields.forEach(([name,a,b],i)=>{
      const different=!!(mask&(1<<i)), row=rows[i+1], control=row.children[2];
      row.children[0].textContent=L(name);row.children[1].textContent=L(a);
      control.textContent=L(different?b:a);pressed(control,different);
      control.setAttribute('aria-label','B · '+L(name)+' · '+control.textContent);
    });
    const d=dates[mask],gap=Math.abs(d-8);
    $('bloom').textContent=Lab.lang==='zh'?'4月'+d+'日':'Apr '+d;
    $('calendar').style.setProperty('--end',(d-1)/28*100+'%');
    $('delta').textContent=Lab.lang==='zh'?(gap?'B 比 A '+(d>8?'晚':'早')+gap+'天':'同一天'):
      (gap?'B bloomed '+gap+' days '+(d>8?'later':'earlier'):'Same date');
    put('inference',observations[mask]);
    put('limit',!mask?same:mask===4?years:mask<3?single:mixed);
  }
  $('reset-records').onclick=()=>{mask=2;renderRecords();};
  [header,...fields].forEach((field,n)=>{
    const row=document.createElement('div');row.className='setting';
    row.append(document.createElement('b'),document.createElement('span'));
    const last=document.createElement(n?'button':'b');
    if(n)last.onclick=()=>{mask^=1<<(n-1);renderRecords();};
    row.append(last);$('controls').append(row);
  });
  $('hear-records').onclick=()=>{
    const zh=Lab.lang==='zh';
    const report=['A','B'].map((id,index)=>{
      const record=index?mask:0;
      const values=fields.map((field,i)=>L(field[record&(1<<i)?2:1]));
      values.push((zh?'4月':'April ')+dates[record]+(zh?'日':''));
      return [id,...values].join(zh?'，':', ');
    });
    listen('hear-records',[...report,$('delta').textContent].join(zh?'。':'. '));
  };

  const photo=pair('Cherry trees in bloom line the shore below the Washington Monument.','华盛顿纪念碑下，潮汐湖岸边的樱花连成一片。');
  const peaks=[[3,29],[3,20],[4,9],[4,10],[4,10],[3,25]];
  function showPeak(){
    const y=+$('year').value,[m,d]=peaks[y-2011];
    const label=Lab.lang==='zh'?y+'年'+m+'月'+d+'日':y+' · '+(m===3?'March ':'April ')+d;
    $('peak').textContent=label;$('year').setAttribute('aria-valuetext',label);
    // March 20 through April 10 on the same calendar, even in leap years.
    document.querySelector('.peak-scale i').style.left=((m===3?d-20:d+11)/21*100)+'%';
    $('photo-match').hidden=y!==2011;
  }
  bindRange($('year'),showPeak,()=>{
    const before=$('year').value;
    return ()=>{$('year').value=before;showPeak();};
  });
  $('hear-peak').onclick=()=>listen('hear-peak',$('peak').textContent);
  const parts=[
    [pair('Evidence','证据'),pair('At the Tidal Basin, peak bloom fell on April 10 in 2015 and March 25 in 2016.','潮汐湖樱花的盛花日，2015年是4月10日，2016年是3月25日。')],
    [pair('Reasoning','推理'),pair('With the same site and 70% rule, we can compare the dates. Spring warmth may explain the difference.','地点相同，开花比例都以70%为准，日期可以对照。花期差异可能与春季冷暖有关。')],
    [pair('Limit','限定'),pair('Two dates alone cannot tell us the cause or predict next spring.','只凭这两个日期，无法确定原因，也无法预测明年春天的花期。')]
  ];
  const claim=pair('Peak bloom came sixteen days earlier in 2016 than in 2015.','2016年的盛花日比2015年早了十六天。');
  const enabled=[true,false,false];
  function editable(id,readButton){
    const input=$(id),values={en:'',zh:''};
    input.oninput=()=>{values[Lab.lang]=input.value;$(readButton).disabled=!input.value.trim();};
    $(readButton).onclick=()=>listen(readButton,input.value);
    return ()=>{input.value=values[Lab.lang];input.oninput();};
  }
  const restoreDraft=editable('draft','listen'),restoreReason=editable('reason','hear-reason');
  const sample=()=>[claim,...parts.filter((_,i)=>enabled[i]).map(row=>row[1])].map(L);
  function compose(){
    [...$('parts').children].forEach((b,i)=>{b.textContent=L(parts[i][0]);pressed(b,enabled[i]);});
    $('model').replaceChildren(...sample().map(text=>{
      const p=document.createElement('p');p.textContent=text;return p;
    }));
  }
  parts.forEach((_,i)=>button('parts',()=>{enabled[i]=!enabled[i];compose();}));
  const draft=$('draft');
  $('insert').onclick=()=>{
    const sentence=sample().join(Lab.lang==='zh'?'':' ');
    const at=draft.selectionEnd;
    draft.setRangeText((at?'\n':'')+sentence+(at<draft.value.length?'\n':''),at,at,'end');
    draft.oninput();draft.focus();
  };

  const questions=[];
  function ask(q,a,b,c,explain){questions.push({q,options:[a,b,c],answer:0,explain});}
  ask(pair('Which note records an observation?','哪一条是观察记录？'),
      pair('On April 8, one peach flower was fully open.','4月8日，一朵桃花完全开放了。'),
      pair('Warm soil made this tree bloom.','这棵树开花是因为土壤暖了。'),
      pair('Next spring will come early.','明年春天会来得早。'),
      pair('A date and an open flower can be checked. The other notes suggest a cause or predict an event.','日期和花开的状态都可以核对。另外两句分别在推测原因和预测未来。'));
  ask(pair('Which example best distinguishes a seasonal event from phenology?','哪一项说清了物候和物候学的区别？'),
      pair('Swallows return. Researchers study how their arrival dates vary.','燕子归来是物候。研究燕子归期的变化属于物候学。'),
      pair('Phenology is the return of swallows. A seasonal event is the study of their arrival.','燕子归来是物候学。研究燕子的归期才是物候。'),
      pair('The two terms both describe when swallows return.','两者都指燕子归来这一季节现象。'),
      pair('One is a recurring event in nature. The other is the study of events like it.','一个是自然界反复出现的季节现象，一个是研究这类现象的学问。'));
  ask(pair('What does 次第 add to the opening?','开头的“次第”突出了什么？'),
      pair('Flowers open in sequence.','各种花有先有后地开放。'),
      pair('All flowers open on one day.','所有花都在同一天开放。'),
      pair('Each flower has a fixed size.','每朵花的大小固定不变。'),
      pair('次第 means “in order.” It tells us that the flowers open one after another.','“次第”是依次的意思，写的是各种花有先有后地开放。'));
  ask(pair('Why does Zhu begin by describing the four seasons?','作者为什么先写四季景象？'),
      pair('Familiar examples give meaning to a new term.','用熟悉的现象帮助读者理解新概念。'),
      pair('He plans to organize every paragraph by month.','为了让每一段都按月份排列。'),
      pair('The seasons prove that every region blooms together.','用四季证明各地花期相同。'),
      pair('The opening follows time. The larger explanation moves from signs to concepts, reasons and uses.','开头按时间顺序写。全文从现象引出概念，再谈价值、因素和用途。'));
  ask(pair('In the Beijing case, what damaged the peanut crop?','在北京的例子中，花生受损的直接原因是什么？'),
      pair('Low temperatures after planting','播种后遇到低温'),
      pair('Late flowers on nearby trees','附近树木开花晚'),
      pair('The act of recording bloom dates','记录花期这一行为'),
      pair('Late flowers were a warning. Cold harmed the crop after people planted on the usual schedule.','花开得晚是信号。人们照常播种，低温使作物受损。'));
  ask(pair('For the same peach variety and bloom rule, which pair best isolates elevation?','桃树品种和初花标准相同。哪组最适合考察海拔的影响？'),
      pair('Same year and latitude, two elevations','年份、纬度相同，海拔不同'),
      pair('Same elevation, different years','海拔相同，年份不同'),
      pair('Different latitudes, years and elevations','纬度、年份、海拔都不同'),
      pair('Holding year and latitude steady makes elevation easier to examine. Other site differences may remain.','年份和纬度相同，便于考察海拔。两地仍可能有别的差异。'));
  ask(pair('A blossom photo shows one branch in full flower. What else is needed to report peak bloom in Washington?','照片上一枝樱花开得正盛。要判定潮汐湖的盛花日，还需要什么？'),
      pair('A count or estimate across the monitored Yoshino trees','统计或估计观测范围内染井吉野樱的开花比例'),
      pair('The length of the branch in the photo','照片中这根树枝的长度'),
      pair('The date of the first peach bloom nearby','附近桃树的初花日'),
      pair('The park uses a 70% threshold. A single branch may open ahead of the others.','公园采用70%的标准。单独一枝可能比其他枝条先开。'));
  ask(pair('Peak bloom was April 10 in 2015 and March 25 in 2016. Which conclusion fits?','盛花日从2015年4月10日变为2016年3月25日。哪项结论有依据？'),
      pair('At this site it came sixteen days earlier in 2016.','这个地点2016年的盛花日早了十六天。'),
      pair('The date moves earlier by sixteen days every year.','盛花日每年都提前十六天。'),
      pair('The dates prove that temperature was the only cause.','这两个日期证明气温是唯一原因。'),
      pair('Six days remain in March after the 25th. Add ten days in April. The gap alone cannot establish a trend or cause.','3月25日之后还有六天，再加四月的十天。这个差值不能单独证明趋势或原因。'));

  Lab.ready(()=>{
    const footer=document.querySelector('.lab-footer p');
    const alignment=pair('Chinese language arts · Grade 8, volume 2, Unit 2. Grade 7 ELA · explanatory structure and evidence.','统编语文八年级下册第二单元《大自然的语言》 · 美国七年级英语 · 说明结构与证据。');
    // Before publication the catalog keeps this topic in .all only.
    const preview=!Lab.topic && Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
    const crumb=document.querySelector('.lab-nav .crumb');
    const title=preview && crumb && document.createElement('span');
    if(title){title.className='t';crumb.append(title);}
    const quiz=$('quiz-box');
    Lab.quiz(quiz,questions,{count:questions.length});
    const question=quiz.querySelector('.qtext'),feedback=quiz.querySelector('.feedback');
    question.tabIndex=feedback.tabIndex=-1;
    feedback.setAttribute('role','status');
    quiz.querySelector('.explain').id='quiz-explanation';
    feedback.setAttribute('aria-describedby','quiz-explanation');
    quiz.addEventListener('click',e=>{
      if(e.target.closest('.qnext'))question.focus();
      else if(e.target.closest('.opt') && e.detail===0)feedback.focus();
    });
    Lab.onLang(()=>{
      request++;voiceNote.remove();
      if(footer)footer.textContent=L(alignment);
      if(title){title.textContent='/ '+L(preview);document.title=L(preview)+' · '+L(Lab.UI.home);}
      document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
      if(Lab.subject)document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
      $('basin-photo').alt=L(photo);
      lines.forEach(([,translation],i)=>$('lines').children[i].lastChild.textContent=L(translation));
      showDate(true);renderPassage();renderRecords();showPeak();compose();
      restoreDraft();restoreReason();
    });
    draw();
    // Collect authored copy, including closed panels and every state of the
    // fixed question bank. Slider readouts and student prose stay off the list.
    function clean(html){
      const box=document.createElement('div');
      box.innerHTML=html;
      box.querySelectorAll('rt,rp').forEach(n=>n.remove());
      return box.textContent.trim();
    }
    for(const el of document.querySelectorAll('[data-zh],[data-zh-html],main [data-zh-placeholder]')){
      const d=el.dataset;
      pair(clean(d.enHtml??d.en??d.enPh??el.placeholder??el.innerHTML),clean(d.zhHtml??d.zh??d.zhPlaceholder));
    }
    pair('CC BY-SA 4.0','CC BY-SA 4.0');
    for(const tick of document.querySelectorAll('#year + .ticks span,.track strong'))pair(tick.textContent,tick.textContent);
    pair('EN','EN');pair('中文','中文');
    if(preview)bank.push(preview);
    for(const q of questions)pair(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh);
    for(let i=0;i<=questions.length;i++){
      const format=(ui,lang)=>ui[lang].replace('{t}',questions.length).replace('{s}',i).replace('{n}',i);
      if(i)pair(format(Lab.UI.q,'en'),format(Lab.UI.q,'zh'));
      pair(format(Lab.UI.done,'en'),format(Lab.UI.done,'zh'));
    }
    bank.push(Lab.UI.right,Lab.UI.nextQ,Lab.UI.again);
    // The block reader removes the decorative star.
    const reward=$('reward').dataset;
    pair(reward.en.replace(/^★\s*/,''),reward.zh.replace(/^★\s*/,''));
    const originals=[...lines.map(row=>row[0]),...passages.map(p=>p.quote)];
    const rows=lang=>[...bank.map(item=>[item[lang],lang]),...originals.map(t=>[t,'zh'])];
    if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool([...rows('en'),...rows('zh')]);
    else Lab.readAll(()=>rows(Lab.lang));
  });
})();
