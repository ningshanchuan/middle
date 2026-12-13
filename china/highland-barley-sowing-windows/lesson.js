(() => {
  'use strict';
  const {$,$$,L} = Lab;
  const tr = (en,zh) => ({en,zh});
  const words = {
    play:tr('Play','播放'), pause:tr('Pause','暂停'),
    trace:tr('Trace fields','勾出谷底田地'), clear:tr('Hide outlines','隐藏轮廓'),
    zoom:tr('Zoom 2×','放大两倍'), wide:tr('Full view','恢复全景'),
    magnify:tr('Inspect grains at 2×','放大两倍看青稞米'), original:tr('Original size','恢复原图大小'),
    before:tr('Before window','播期未到'), during:tr('In window','建议播期内'), after:tr('Past window','播期已过'),
    goA:tr('Jump to late March in Shannan','跳到山南的三月下旬'),
    goB:tr('Jump to mid-April in the Lhasa Valley','跳到拉萨河谷的四月中旬'),
    a:tr('Shannan’s window stays open through early April. Sowing in the Lhasa Valley is suggested from mid-April.','山南的建议播期持续到四月上旬。拉萨河谷的建议播期从四月中旬开始。'),
    b:tr('The Lhasa Valley’s window runs from mid-April through early May. The window in Shannan has closed.','拉萨河谷的建议播期为四月中旬至五月上旬。山南的建议播期已过。'),
    neither:tr('By mid-May, both windows have closed. The guide does not tell us which fields were planted.','五月中旬，两地的建议播期都已结束。指导意见没有记录哪些田实际播了种。'),
    photo:tr('Nyêmo Valley · Aerial photograph published July 30, 2026.','尼木河谷航拍 · 刊于 2026 年 7 月 30 日。'),
    loading:tr('Nyêmo Valley · Sketch while the photograph loads.','尼木河谷 · 照片加载中，暂时显示示意图。'),
    fallback:tr('Photo unavailable. This sketch follows the Nyêmo valley view. The link leads to the original.','照片暂时无法显示。这是根据尼木河谷照片绘制的示意图。下方链接可查看原图。'),
    alt:tr('Green and yellow fields stretch below brown slopes in the Nyêmo Valley.','尼木河谷褐色的山坡下，绿色和黄色的田块连成一片。'),
    grains:tr('Pale, oval grains of highland barley with lengthwise creases.','浅色的青稞米呈椭圆形，表面有纵向的沟。'),
    both:tr('This elevation falls within both zones. The recommended sowing windows start in late March in Shannan and in mid-April in the Lhasa Valley.','两个产区都包括这个海拔。山南的建议播期从三月下旬开始，拉萨河谷从四月中旬开始。'),
    low:tr('Only the Shannan band fits. The Lhasa band starts at 3,550 m.','只符合山南沿江产区的海拔条件。拉萨河谷产区的下限是 3550 米。'),
    high:tr('Of these two entries, only the Lhasa Valley band fits. Its window starts in mid-April.','两条记录中，只有拉萨河谷的海拔带包含这个高度。建议播期从四月中旬开始。'),
    outside:tr('Above 3,900 m, neither entry fits. Other production zones have their own guidance.','超过 3900 米，两条记录都不适用。其他产区另有建议。'),
    yes:tr('✓ In band','✓ 带内'),no:tr('Outside','带外'),
    water:tr('Soil moisture','土壤水分'),heat:tr('Soil warmth','土壤温度'),
    coldDry:tr('The soil is cold and dry. Irrigation can supply water while the soil stays cold.','水分和热量都不够。灌溉能补水，土壤仍可能偏冷。'),
    warmDry:tr('The soil is warm, but the seed lacks water. In the guide, dry soil can delay sowing.','地温适宜，种子却缺水。按指导意见，土壤太干可能要推迟播种。'),
    coldWet:tr('The seed can absorb water. Cold soil can still slow germination.','水分够了。地温偏低，种子萌发仍可能较慢。'),
    warmWet:tr('With enough water and warmth, the seed can sprout. This alone cannot predict the harvest.','水分和地温都合适了。种子可以萌发。仅凭这两点还不能预测收成。')
  };
  const periods = [
    tr('Late March','三月下旬'),tr('Early April','四月上旬'),tr('Mid-April','四月中旬'),
    tr('Late April','四月下旬'),tr('Early May','五月上旬'),tr('Mid-May','五月中旬')
  ];
  const thirds = [tr('Late','下旬'),tr('Early','上旬'),tr('Mid','中旬')];
  const bands = [
    {key:'A',start:0,end:1,contains:m=>m<3600},
    {key:'B',start:2,end:4,contains:m=>m>=3550 && m<=3900}
  ];
  const staticText = $$('header [data-zh],main [data-zh]').map(el=>[el,tr(el.dataset.en ?? el.textContent,el.dataset.zh)]);
  function readable(el,t){
    el.dataset.readPara=JSON.stringify([t]);
  }
  function put(el,pair){
    const t=L(pair);
    if(el.dataset.readPara !== JSON.stringify([t])){
      el.textContent=t;
      readable(el,t);
    }
  }
  const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let slot=0, playing=!reduced.matches, onScreen=true, timer;
  const calendar=$('#calendar');
  const cells=periods.map((p,i)=>{
    const btn=document.createElement('button');
    btn.onclick=()=>seek(i);
    btn.onkeydown=e=>{
      const target={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:periods.length-1}[e.key];
      if(target==null)return;
      e.preventDefault();
      const next=Math.max(0,Math.min(periods.length-1,target));
      cells[next].focus();
      seek(next);
    };
    $('#slots').append(btn);
    return btn;
  });
  for(const {key,start,end} of bands){
    const bar=$('#ribbon'+key);
    bar.style.gridColumn=(start+1)+' / '+(end+2);
    bar.style.setProperty('--portion',100/(end-start+1)+'%');
    $('#jump'+key).onclick=$('#plot'+key).onclick=()=>seek(start);
  }
  function drawCalendar(){
    const zone=bands.find(b=>slot>=b.start && slot<=b.end);
    $('#panorama').dataset.zone=zone ? zone.key.toLowerCase() : '';
    $('#sun').style.transform='translate('+(403+slot*53)+'px,'+(47+4*(slot-2)**2)+'px)';
    $('.marker').style.left=(100*slot/periods.length)+'%';
    put($('#current'),periods[slot]);
    put($('#calendarNote'),zone ? words[zone.key.toLowerCase()] : words.neither);
    cells.forEach((el,i)=>{
      put(el,thirds[i%3]);
      el.setAttribute('aria-label',L(periods[i]));
      pressed(el,i===slot);
    });
    for(const band of bands){
      const {key,start,end}=band, open=zone===band;
      const state=slot<start?words.before:slot>end?words.after:words.during;
      put($('#state'+key),state);
      const pin=$('#jump'+key);
      pin.classList.toggle('active',open);
      pin.setAttribute('aria-label',L(words['go'+key])+' · '+L(state));
      const bar=$('#ribbon'+key);
      bar.classList.toggle('now',open);
      bar.style.setProperty('--offset',100*(slot-start)/(end-start+1)+'%');
    }
  }
  function schedule(){
    clearTimeout(timer);
    const run=playing && onScreen && !document.hidden;
    $('#panorama').classList.toggle('still',!run);
    put($('#play'),playing?words.pause:words.play);
    $('#calendarNote').setAttribute('aria-live',playing?'off':'polite');
    if(run)timer=setTimeout(()=>{slot=(slot+1)%periods.length;drawCalendar();schedule();},3400);
  }
  function seek(i,run=false){
    slot=i;playing=run;schedule();drawCalendar();
  }
  // Scrub the whole chart, including the ribbons. A vertical pan is still a page scroll.
  let scrub=null;
  function scrubTo(e){
    if(scrub?.id!==e.pointerId)return;
    const {left,width}=calendar.getBoundingClientRect();
    const i=Math.floor((e.clientX-left)/width*periods.length);
    seek(Math.max(0,Math.min(periods.length-1,i)));
  }
  function cancelScrub(){
    if(!scrub)return;
    const {index,resume}=scrub;
    scrub=null;
    seek(index,resume);
  }
  calendar.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0 || scrub)return;
    scrub={id:e.pointerId,index:slot,resume:playing};
    calendar.setPointerCapture(e.pointerId);
    scrubTo(e);
  };
  calendar.onpointermove=scrubTo;
  calendar.onpointerup=e=>{
    if(scrub?.id!==e.pointerId)return;
    // Capture keeps the ensuing pointer click on the chart, not a different cell.
    scrubTo(e);
    scrub=null;
  };
  calendar.onpointercancel=calendar.onlostpointercapture=e=>{
    if(scrub?.id===e.pointerId)cancelScrub();
  };
  $('#play').onclick=()=>seek(slot,!playing);
  $('#replay').onclick=()=>seek(0,true);
  $('[data-reset]').onclick=()=>seek(0);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',e=>{if(e.matches)seek(slot)});
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;schedule()}).observe($('.exhibit'));
  }

  const photo=$('#nyemo');
  function photoState(){
    const ready=photo.complete && photo.naturalWidth>0;
    photo.hidden=!ready;
    $('#sketch').style.visibility=ready?'hidden':'visible';
    put($('#photoStatus'),ready?words.photo:photo.complete?words.fallback:words.loading);
    photo.alt=L(words.alt);
  }
  photo.onload=photo.onerror=photoState;
  const views=[
    ['#trace','#frame','marked',words.trace,words.clear],
    ['#zoom','#frame','zoom',words.zoom,words.wide],
    ['#magnify','.grainFrame','zoom',words.magnify,words.original]
  ];
  function drawView([button,element,cls,off,on]){
    const active=$(element).classList.contains(cls);
    put($(button),active?on:off);
  }
  views.forEach(view=>{
    const [button,element,cls]=view;
    $(button).onclick=()=>{
      $(element).classList.toggle(cls);
      drawView(view);
    };
  });

  const height=$('#height');
  function drawProfile(){
    const m=+height.value;
    const value=Lab.lang==='zh'?m+' 米':m.toLocaleString('en-US')+' m';
    $('#heightText').textContent=value;
    readable($('#heightText'),value);
    height.setAttribute('aria-valuetext',value);
    $('.profile').style.setProperty('--position',(m-height.min)/(height.max-height.min)*100+'%');
    const [a,b]=bands.map(({key,contains})=>{
      const match=contains(m);
      $('#row'+key).classList.toggle('match',match);
      put($('#row'+key+' small'),match?words.yes:words.no);
      return match;
    });
    put($('#rangeNote'),a&&b?words.both:a?words.low:b?words.high:words.outside);
    $$('[data-alt]').forEach(btn=>pressed(btn,+btn.dataset.alt===m));
  }
  let drag=null;
  function cancelHeight(){
    if(!drag)return;
    height.value=drag.start;
    drag=null;
    drawProfile();
  }
  height.onpointerdown=e=>{
    if(e.isPrimary && e.button===0)drag={start:height.value,id:e.pointerId};
  };
  window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null},true);
  window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelHeight()},true);
  function cancelDrags(){cancelScrub();cancelHeight()}
  window.addEventListener('blur',cancelDrags);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrags()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrags()});
  height.oninput=drawProfile;
  $$('[data-alt]').forEach(btn=>btn.onclick=()=>{height.value=btn.dataset.alt;drawProfile()});

  let wet=true,warm=true;
  const cut=$('#cut');
  if(!reduced.matches && 'IntersectionObserver' in window){
    cut.classList.add('waiting');
    const entrance=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting && entry.intersectionRatio>=.25){
        cut.classList.remove('waiting');
        entrance.disconnect();
      }
    },{threshold:.25});
    entrance.observe(cut);
  }
  function drawSeed(){
    $('#cut').classList.toggle('wet',wet);
    $('#cut').classList.toggle('warm',warm);
    $$('[data-water]').forEach(btn=>pressed(btn,+btn.dataset.water===+wet));
    $$('[data-heat]').forEach(btn=>pressed(btn,+btn.dataset.heat===+warm));
    put($('#soilResult'),wet?(warm?words.warmWet:words.coldWet):(warm?words.warmDry:words.coldDry));
  }
  $$('[data-water]').forEach(btn=>btn.onclick=()=>{wet=!!+btn.dataset.water;drawSeed()});
  $$('[data-heat]').forEach(btn=>btn.onclick=()=>{warm=!!+btn.dataset.heat;drawSeed()});
  $('#soilReset').onclick=()=>{
    wet=warm=true;
    if(cut.getBoundingClientRect().top<64){
      cut.scrollIntoView({block:'center',behavior:'instant'});
    }
    cut.classList.remove('waiting','wet');
    void cut.offsetWidth; // Restart the one-shot root and shoot animations on replay.
    drawSeed();
  };

  const quiz=[
    {q:tr('Which feature helps locate the valley floor in Nyêmo?','在尼木河谷，哪条线索能帮你找到谷底？'),
     options:[tr('The highest cloud','最高的云'),tr('Flatter fields between slopes','山坡之间较平坦的农田'),tr('The steepest ridge','最陡的山脊'),tr('The brightest flower','最亮的一朵花')],answer:1,
     explain:tr('Look below both slopes for broad, relatively flat land.','从两侧山坡往下看，可以找到较宽、较平坦的地面。')},
    {q:tr('Which period did the 2019 guide give for the lower Shannan riverside zone?','2019 年，山南沿江较低产区的建议播期是哪段？'),
     options:[tr('Late March to early April','三月下旬至四月上旬'),tr('Early March only','只有三月上旬'),tr('Mid-April through early May','四月中旬至五月上旬'),tr('The whole of May','整个五月')],answer:0,
     explain:tr('The first two calendar cells cover the lower Shannan zone along the Yarlung Tsangpo.','日历的前两格对应山南雅鲁藏布江沿岸较低的产区。')},
    {q:tr('Which entry includes late April?','哪条建议播期包括四月下旬？'),
     options:[tr('Both entries','两条都包括'),tr('Lower Shannan only','只有山南沿江较低产区'),tr('Neither entry','两条都不包括'),tr('Lhasa Valley only','只有拉萨河谷产区')],answer:3,
     explain:tr('Lhasa’s band runs from 3,550 to 3,900 m. Its window includes mid-April through early May.','拉萨河谷这条记录对应海拔 3550 至 3900 米。播期为四月中下旬至五月上旬。')},
    {q:tr('A field is 3,575 m above sea level. Which elevation bands include that height?','一块田海拔 3575 米。这个高度落在哪个海拔带内？'),
     options:[tr('Only lower Shannan','只在山南沿江较低产区'),tr('Only the Lhasa Valley','只在拉萨河谷产区'),tr('Both bands','两个海拔带都包括'),tr('Neither band','两个海拔带都不包括')],answer:2,
     explain:tr('It is above 3,550 m and below 3,600 m. A place name helps choose between the records.','3575 米高于 3550 米，又低于 3600 米。还需要地名才能区分这两条记录。')},
    {q:tr('Why might a higher field be ready later in spring?','为什么地势较高的田块可能要晚些才适合播种？'),
     options:[tr('Its soil may warm more slowly.','土壤可能回暖较慢。'),tr('Its soil must be wetter.','土壤一定更湿。'),tr('Higher fields get no sunshine.','高处的田晒不到太阳。'),tr('The soil must be drier.','土壤一定更干。')],answer:0,
     explain:tr('Higher ground is often cooler. A seed in cold soil may take longer to sprout.','地势越高，气温往往越低。地温偏低时，种子发芽可能较慢。')},
    {q:tr('A field is warm but very dry during its window. What does irrigation supply directly?','到了建议播期，地温合适，土壤却很干。灌溉直接补充什么？'),
     options:[tr('More daylight','更长的白昼'),tr('Water for seeds to absorb','种子能吸收的水'),tr('A different elevation','不同的海拔'),tr('A new regional calendar','新的分区播期表')],answer:1,
     explain:tr('Irrigation adds water. The guide says to irrigate dry fields before sowing.','灌溉能补水。指导意见提到，墒情不足时要先灌溉再播种。')},
    {q:tr('What evidence could show the actual day a farmer sowed a particular plot?','哪份材料能说明农户在哪天给某块田播了种？'),
     options:[tr('The elevation band','海拔范围'),tr('The regional guide','分区指导意见'),tr('A summer aerial photo','一张夏季航拍照片'),tr('A dated planting log for that plot','标有日期的这块田的播种记录')],answer:3,
     explain:tr('A log records an event. The guide describes a suggested period for many fields.','农事记录写下实际发生的事。指导意见给许多田块提供建议时段。')},
    {q:tr('Which comparison can the Nyêmo photograph support on its own?','只看尼木河谷照片，可以作出哪项比较？'),
     options:[tr('Which valley sowed first in 2019','2019 年哪处河谷先播种'),tr('Which valley had warmer soil','哪处河谷地温更高'),tr('How level the fields look compared with the slopes','田地和附近山坡哪边看起来更平坦'),tr('Which valley had more soil water','哪处河谷土壤含水量更高')],answer:2,
     explain:tr('The image shows land shapes. Comparing water, temperature or planting dates requires separate records.','照片显示地形。比较水分、温度或播种日期，还要另外查记录。')}
  ];
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const format=(pair,n,s=0)=>L(pair).replace('{n}',n).replace('{t}',quiz.length).replace('{s}',s);
  const clips=texts=>texts.map(t=>[L(t),Lab.lang]);
  Lab.readAll(()=>{
    // Block reading also joins each row heading to its status and the photo to its credit.
    const credit=Lab.mixText($('.photoLab figcaption a'));
    const captions=[words.loading,words.photo,words.fallback].map(t=>L(t)+' '+credit);
    const rows=bands.flatMap(({key})=>{
      const name=Lab.mixText($('#row'+key+' th span'));
      // The block reader inserts a space for the checkmark, but joins adjacent Han characters.
      return [name+' '+L(words.yes).replace(/^✓ /,''),name+(Lab.lang==='zh'?'':' ')+L(words.no)];
    });
    return clips([...staticText.map(([,t])=>t),...Object.values(words),...thirds,...captions,...rows]);
  });
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>clips([
      ...quiz.flatMap((q,i)=>[q.q,...q.options,q.explain,format(Lab.UI.q,i+1),L(Lab.UI.wrong)+L(q.options[q.answer])]),
      ...Array.from({length:quiz.length+1},(_,s)=>format(Lab.UI.done,0,s)),
      Lab.UI.right,Lab.UI.nextQ,Lab.UI.again
    ]));
  }
  function quizText(){
    $$('#quiz .feedback,#quiz .qnext,#quiz [data-noread]').forEach(el=>{
      if(el.textContent)readable(el,Lab.mixText(el));
    });
  }
  new MutationObserver(quizText).observe($('#quiz'),{subtree:true,childList:true});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz').addEventListener('click',e=>{
    const dest=e.target.closest('.opt')?'.explain':e.target.closest('.qnext')?'.qtext':null;
    if(dest){const el=$('#quiz '+dest);el.tabIndex=-1;el.focus()}
  });
  Lab.ready(()=>{
    // The shared footer otherwise repeats the catalog's Chinese-only textbook line.
    $('.lab-footer > p')?.replaceWith($('#standards'));
  });
  Lab.onLang(()=>{
    // The shared catalog omits upcoming topics until publication.
    if(!Lab.topic)document.title=Lab.mixText($('h1'))+' · '+L(Lab.UI.home);
    staticText.forEach(([el,t])=>readable(el,L(t)));
    $('#moisture').setAttribute('aria-label',L(words.water));
    $('#warmth').setAttribute('aria-label',L(words.heat));
    $('#grainImg').alt=L(words.grains);
    drawCalendar();schedule();photoState();drawProfile();drawSeed();quizText();
    views.forEach(drawView);
  });
})();
