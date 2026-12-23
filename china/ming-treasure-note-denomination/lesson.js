/* Local state only. The models use symbolic values, not historical market prices. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const B = (en, zh) => ({en, zh});
  const fixed = {
    photoAlt:B('Ming paper banknote with the characters 壹貫 above a picture of coin strings.','大明宝钞照片：“壹貫”下方画有钱串。'),
    scaleAlt:B('Scale comparison: this banknote is 341 by 222 millimetres; A4 paper is 297 by 210 millimetres.','同比例轮廓：这张宝钞高341毫米、宽222毫米；A4纸为297×210毫米。'),
    wordSpot:B('Mark the denomination words','标记面额文字'), coinSpot:B('Mark the coin picture','标记钱串图'),
    less:B('Remove one group of 100 cash','减少一组一百文'), more:B('Add one group of 100 cash','增加一组一百文'),
    groups:B('Number of model coin groups','模拟钱币组数'),
    tourFull:B('Follow the written value and coin picture. Use the view buttons to look closer.','看面额文字与钱串图。用查看按钮放大细部。'),
    tourWords:B('① “壹貫” states one guan. The highlight follows the printed words.','① “壹貫”标明一贯。亮框对准面额文字。'),
    tourCoins:B('② The coin picture represents ten groups of 100 cash. Compare it with the model.','② 钱串图表示十组一百文。可与钱币模型对照。'),
    cancelHelp:B('Drag a slider or use its arrow keys. Escape cancels a drag.','拖动滑块或按方向键调节。按Esc可取消拖动。'),
    largePrice:B('Double-price comparison is available up to 500 cash per bag.','每袋价格不超过五百文时，可使用价格加倍对比。'),
    matched:B('Ten groups match the note’s printed one guan. The picture and words agree.','十组对应票面的一贯。钱串图与文字表示同一个面额。'),
    incomplete:B('Add groups to compare their total with the note’s printed one guan.','继续增加钱币组，把总额与票面的一贯比较。'),
    wordsEmpty:B('① Mark “壹貫” to add the written evidence.','① 标记“壹貫”，把文字证据加入图注。'),
    coinsEmpty:B('② Mark the coin picture to add the pictured evidence.','② 标记钱串图，把图像证据加入图注。'),
    wordsPinned:B('✓ Written evidence: “壹貫” states a denomination of one guan.','✓ 文字证据：“壹貫”标明面额为一贯。'),
    coinsPinned:B('✓ Pictured evidence: ten groups of 100 cash represent 1,000 cash.','✓ 图像证据：十组一百文表示一千文。'),
    higher:B('A higher price buys fewer bags with this fixed budget. The printed denomination stays the same.','预算固定时，价格越高，能买的袋数越少。票面面额保持不变。'),
    same:B('At the starting price, one guan buys ten bags in this model.','按起始价格，模型中的一贯可以买十袋。'),
    lower:B('A lower price buys more bags with this fixed budget. The printed denomination stays the same.','预算固定时，价格越低，能买的袋数越多。票面面额保持不变。'),
    compare:B('Compare: double the price','对比：价格加倍'), back:B('Return to chosen price','返回原选价格'),
    right:B('✅ Correct!','✅ 答对了！'), next:B('Next question ▶','下一题 ▶'), again:B('Play again ↺','再来一轮 ↺')
  };
  const QUIZ = [
    {q:B('Which mark gives the photographed note’s denomination?','照片中的哪个标记直接写出面额？'),options:[B('壹貫','壹貫'),B('The photograph’s date','拍摄日期'),B('The museum’s catalog number','博物馆的馆藏号')],answer:0,explain:B('“壹貫” means one guan. A denomination is the amount stated on a note.','“壹貫”意为一贯。面额是票面标明的金额。')},
    {q:B('What value do ten model groups of 100 cash represent?','十组一百文表示多少文？'),options:[B('100 cash','一百文'),B('1,000 cash','一千文'),B('10,000 cash','一万文')],answer:1,explain:B('10 × 100 = 1,000 cash, matching the printed one guan.','10×100＝1000文，对应票面的一贯。')},
    {q:B('How is the name across the top read?','票面上方的名称按什么方向读？'),options:[B('From right to left','从右向左'),B('From left to right','从左向右'),B('From the centre outward','从中间向两边')],answer:0,explain:B('Read from the right: 大明通行寶鈔. The central “壹貫” states the value separately.','从右向左读作“大明通行寶鈔”。中间另用“壹貫”标明面额。')},
    {q:B('The model price rises from 100 to 200 cash per bag. What changes?','模型中每袋从一百文涨到二百文。会发生什么？'),options:[B('The printed note becomes two guan','票面面额变成两贯'),B('Affordable bags fall from ten to five','能买的袋数从十袋变为五袋'),B('The budget automatically doubles','预算自动加倍')],answer:1,explain:B('The budget remains 1,000 cash. Dividing by 200 gives five whole bags.','预算仍为一千文。1000÷200＝5，可买五整袋。')},
    {q:B('Which detail cannot be established from this note alone?','只看这张宝钞，不能确定哪项信息？'),options:[B('The presence of a coin picture','票面是否画了钱串'),B('The written denomination','票面写出的面额'),B('The amount of grain bought in a particular market','在某个市场能买多少粮食')],answer:2,explain:B('Buying power also needs prices, product sizes, dates, places, and accepted exchange rates.','研究购买力，还需要价格、商品规格、日期、地点与实际兑换比价。')},
    {q:B('Which record belongs to BabelStone’s photograph on this page?','本页BabelStone照片对应哪个馆藏号？'),options:[B('1942,0805.1','1942,0805.1'),B('CIB,EA.260','CIB,EA.260'),B('nmah_1251421','nmah_1251421')],answer:0,explain:B('The photograph’s Commons page identifies British Museum object 1942,0805.1. The other numbers identify different notes.','共享资源的照片页面对应大英博物馆1942,0805.1。另两个编号对应其他宝钞。')},
    {q:B('The Smithsonian record gives 1368–1399. What does this establish?','史密森尼记录标注1368—1399年。这能说明什么？'),options:[B('An exact printing day','确切的印刷日期'),B('The record’s date range','这条记录给出的年代范围'),B('The photographer’s lifetime','摄影师的生卒年')],answer:1,explain:B('Keep the stated range. It does not identify one exact issue year.','应保留记录给出的年代范围。它不能确定某个具体发行年份。')},
    {q:B('Which caption clearly separates evidence from a model?','哪条图注分清了文物证据与模拟数据？'),options:[B('“壹貫” states the value; the bag prices are invented.','“壹貫”标明面额；袋子价格是模拟数据。'),B('Every Ming bag cost 100 cash.','明代每袋商品都值一百文。'),B('A larger note always bought more food.','纸币越大，能买的食物总是越多。')],answer:0,explain:B('The written value is visible evidence. Our fictional prices explain a calculation, not historical prices.','文字面额是可见证据。模拟价格用于说明计算方法，不代表历史物价。')}
  ];
  const state = {groups:10, words:false, coins:false, view:'full', price:100, compare:false, savedPrice:100};
  const L = x => Lab.L(x);
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let tourTimers=[], tourActive=false, noteVisible=false, replayPending=false;
  function stopTour(){tourTimers.forEach(clearTimeout);tourTimers=[];tourActive=false;}
  function startTour(){
    stopTour();
    if(reducedMotion.matches || document.hidden || !noteVisible || $('#notePhoto').hidden) return;
    tourActive=true;
    const step=view=>{state.view=view;renderNote();};
    step('words');
    tourTimers.push(setTimeout(()=>step('coins'),1450));
    tourTimers.push(setTimeout(()=>{step('full');stopTour();},3300));
  }
  function interruptTour(){replayPending=false;stopTour();}
  const coinSVG = `<svg viewBox="0 0 70 74" aria-hidden="true"><path d="M35 4V67" stroke="#81683a" stroke-width="2"/>${[57,50,43,36,29,22,15].map(y=>`<ellipse cx="35" cy="${y+3}" rx="21" ry="7" fill="#927141"/><ellipse cx="35" cy="${y}" rx="21" ry="7" fill="#d5b46e" stroke="#846332"/><path d="M30 ${y-2}h10v4H30z" fill="#665738"/>`).join('')}<path d="M35 2v6M31 63l4 5 4-5" fill="none" stroke="#71603f" stroke-width="2"/></svg>`;
  const bagSVG = '<svg viewBox="0 0 66 62" aria-hidden="true"><path d="M23 7h20l-5 12c12 9 16 18 16 27 0 10-41 10-41 0 0-10 5-19 16-27Z" fill="#ceb47e" stroke="#8b7148" stroke-width="1.6"/><path d="M24 20h19M27 23l-7 17M39 24l8 15" fill="none" stroke="#8b7148" stroke-width="2" stroke-linecap="round"/><path d="M29 38c0-8 9-8 9 0v10h-9Z" fill="#eee2bf"/><path d="M33.5 33v17" stroke="#8b7148"/></svg>';
  function put(sel, value){ $(sel).textContent = L(value); }
  function renderNote(){
    $('#groups').value = state.groups;
    $('#groups').setAttribute('aria-valuetext',Lab.lang==='zh' ? `${state.groups}组，${state.groups*100}文` : `${state.groups} groups, ${state.groups*100} cash`);
    $$('#coinGroups .bundle').forEach((el,i)=>el.classList.toggle('filled',i<state.groups));
    $('#groupEquation').textContent = Lab.lang === 'zh' ? `${state.groups} × 100文 = ${state.groups*100}文` : `${state.groups} × 100 cash = ${state.groups*100} cash`;
    put('#countFeedback', state.groups===10 ? fixed.matched : fixed.incomplete);
    $('#lessGroup').disabled=state.groups===0; $('#moreGroup').disabled=state.groups===10;
    for(const [key,button,spot] of [['words','#pinWords','#wordSpot'],['coins','#pinCoins','#coinSpot']]){
      $(button).setAttribute('aria-pressed',String(state[key])); $(spot).setAttribute('aria-pressed',String(state[key]));
    }
    put('#captionWords',state.words ? fixed.wordsPinned : fixed.wordsEmpty);
    put('#captionCoins',state.coins ? fixed.coinsPinned : fixed.coinsEmpty);
    $('#noteView').dataset.view=state.view;
    put('#tourCaption',state.view==='words' ? fixed.tourWords : state.view==='coins' ? fixed.tourCoins : fixed.tourFull);
    $$('.view-tools [data-view]').forEach(el=>el.setAttribute('aria-pressed',String(state.view===el.dataset.view)));
  }
  function animateCoins(){
    const host=$('#coinGroups'); host.classList.remove('arrive'); void host.offsetWidth; host.classList.add('arrive');
  }
  function resetNote(replay=false){
    stopTour();replayPending=false;
    Object.assign(state,{groups:10,words:false,coins:false,view:'full'});renderNote();
    if(replay){
      animateCoins();
      if(noteVisible)startTour();
      else{replayPending=true;$('#noteView').scrollIntoView({block:'center',behavior:reducedMotion.matches?'instant':'smooth'});}
    }
  }
  function renderLedger(){
    const price=state.price, count=Math.floor(1000/price), spent=count*price, change=1000-spent;
    $('#price').value=price; $('#priceValue').textContent=price;
    $('#price').setAttribute('aria-valuetext',Lab.lang==='zh' ? `每袋${price}文` : `${price} cash per bag`);
    $('#bagCount').textContent=count;
    $$('#bags .bag').forEach((el,i)=>el.classList.toggle('filled',i<count));
    $('#ledgerMath').textContent=Lab.lang==='zh' ? `1000文 ÷ ${price}文/袋 → ${count}整袋；花费${spent}文，剩余${change}文。` : `1,000 cash ÷ ${price} cash/bag → ${count} whole bags; ${spent} cash spent, ${change} cash left.`;
    put('#ledgerReason',price===100 ? fixed.same : price>100 ? fixed.higher : fixed.lower);
    $('#tablePrice').textContent=price; $('#tableBags').textContent=count;
    put('#comparePrice',state.compare ? fixed.back : fixed.compare);
    $('#comparePrice').setAttribute('aria-pressed',String(state.compare));
    $('#comparePrice').disabled=!state.compare&&price>500;
    $('#comparePrice').title=L(fixed.largePrice);
    $('#compareHelp').hidden=state.compare||price<=500;put('#compareHelp',fixed.largePrice);
  }
  function renderLanguage(){
    $('#notePhoto').alt=L(fixed.photoAlt); $('#paperScale').setAttribute('aria-label',L(fixed.scaleAlt));
    [['#wordSpot','wordSpot'],['#coinSpot','coinSpot'],['#lessGroup','less'],['#moreGroup','more'],['#groups','groups']].forEach(([sel,key])=>$(sel).setAttribute('aria-label',L(fixed[key])));
    renderNote(); renderLedger();
  }
  Lab.ready(()=>{
    $('#coinGroups').innerHTML=Array.from({length:10},(_,i)=>`<div class="bundle filled" style="--i:${i}">${coinSVG}<span>100</span></div>`).join('');
    $('#bags').innerHTML=Array.from({length:20},()=>`<div class="bag">${bagSVG}</div>`).join('');
    // Pointer cancellation restores the entire transaction, including a doubled-price comparison.
    for(const input of [$('#groups'),$('#price')]){
      let transaction=null, cancelled=false;
      const rollback=()=>{if(!transaction)return;Object.assign(state,transaction.state);transaction=null;cancelled=true;renderNote();renderLedger();};
      input.addEventListener('input',event=>{if(cancelled){event.stopImmediatePropagation();renderNote();renderLedger();}},true);
      input.addEventListener('keydown',event=>{if(/^(Arrow|Home|End|Page)/.test(event.key))cancelled=false;});
      input.addEventListener('pointerdown',event=>{if(transaction)return;cancelled=false;interruptTour();transaction={id:event.pointerId,state:input.id==='groups' ? {groups:state.groups} : {price:state.price,compare:state.compare,savedPrice:state.savedPrice}};});
      window.addEventListener('pointerup',event=>{if(transaction?.id===event.pointerId)transaction=null;});
      window.addEventListener('pointercancel',event=>{if(transaction?.id===event.pointerId)rollback();});
      input.addEventListener('lostpointercapture',rollback);
      input.addEventListener('blur',rollback);
      window.addEventListener('keydown',event=>{if(event.key==='Escape'&&transaction){event.preventDefault();rollback();}});
    }
    $('#note').addEventListener('pointerdown',interruptTour);
    $('#note').addEventListener('keydown',interruptTour);
    $('#note').addEventListener('focusin',interruptTour);
    $('#groups').addEventListener('input',e=>{state.groups=+e.target.value;$('#coinGroups').classList.remove('arrive');renderNote();});
    $('#lessGroup').onclick=()=>{state.groups=Math.max(0,state.groups-1);renderNote();};
    $('#moreGroup').onclick=()=>{state.groups=Math.min(10,state.groups+1);renderNote();};
    for(const [button,spot,key] of [['#pinWords','#wordSpot','words'],['#pinCoins','#coinSpot','coins']]){
      const toggle=()=>{state[key]=!state[key];renderNote();}; $(button).onclick=toggle; $(spot).onclick=toggle;
    }
    $$('.view-tools [data-view]').forEach(el=>el.onclick=()=>{state.view=el.dataset.view;renderNote();});
    $('#resetNote').onclick=()=>resetNote(); $('#replay').onclick=()=>resetNote(true);
    $('#price').addEventListener('input',e=>{state.price=+e.target.value;state.compare=false;renderLedger();});
    $('#comparePrice').onclick=()=>{
      if(state.compare){state.price=state.savedPrice;state.compare=false;}
      else {state.savedPrice=state.price;state.price*=2;state.compare=true;}
      renderLedger();
    };
    $('#resetLedger').onclick=()=>{Object.assign(state,{price:100,savedPrice:100,compare:false});renderLedger();};
    $('#notePhoto').addEventListener('error',()=>{stopTour();state.view='full';renderNote();$('#notePhoto').hidden=true;$('#photoFallback').hidden=false;$('#wordSpot').hidden=true;$('#coinSpot').hidden=true;
      $$('.view-tools [data-view]').forEach(button=>{button.disabled=button.dataset.view!=='full';});});
    if($('#notePhoto').complete&&!$('#notePhoto').naturalWidth) $('#notePhoto').dispatchEvent(new Event('error'));
    Lab.quiz($('#quiz'),QUIZ,{count:8});
    $('#quiz .qtext').id='quizQuestion';$('#quiz .qtext').tabIndex=-1;
    $('#quiz .opts').setAttribute('role','group');$('#quiz .opts').setAttribute('aria-labelledby','quizQuestion');
    $('#quiz .feedback').setAttribute('role','status');
    $('#quiz .explain').setAttribute('aria-live','polite');
    $('#quiz').addEventListener('click',event=>{
      if(event.target.closest('.opt')&&event.detail===0) $('#quiz .qnext').focus();
      else if(event.target.closest('.qnext')) $('#quiz .qtext').focus();
    });
    // Shared quiz counters and scores use the browser's live voice, never studio clips.
    const liveQuiz=()=>{$$('#quiz [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));};
    new MutationObserver(liveQuiz).observe($('#quiz'),{subtree:true,childList:true}); liveQuiz();
    const staticText=$$('main [data-zh],header [data-zh]').filter(el=>!el.closest('[data-read-live]')).map(el=>B(el.dataset.en ?? el.textContent.trim(),el.dataset.zh));
    Lab.readAll(()=>[
      ...[...staticText,...Object.values(fixed)].map(value=>[L(value),Lab.lang]),
      ...(Lab.blockTexts ? Lab.blockTexts($('main')) : []),
      ['1979.1263.01895',Lab.lang]
    ]);
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      Lab.registerPool(()=>QUIZ.flatMap(q=>[q.q,...q.options,q.explain,B('❌ Not quite. Answer: '+q.options[q.answer].en,'❌ 不对，正确答案：'+q.options[q.answer].zh)]).map(value=>[L(value),Lab.lang]));
    }
    Lab.onLang(renderLanguage); renderLanguage();
    for(const id of ['groups','price']) $('#'+id).setAttribute('aria-describedby','sliderHelp');
    const help=document.createElement('p');help.id='sliderHelp';help.className='slider-help';
    $('#groups').closest('.range-row').after(help);
    const renderHelp=()=>{help.textContent=L(fixed.cancelHelp);};Lab.onLang(renderHelp);renderHelp();
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&tourActive){stopTour();state.view='full';renderNote();}});
    reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches&&tourActive){stopTour();state.view='full';renderNote();}});
    if('IntersectionObserver' in window){
      let toured=false;
      new IntersectionObserver(entries=>{
        noteVisible=entries[0].isIntersecting;
        if(noteVisible&&(!toured||replayPending)){toured=true;replayPending=false;startTour();}
        else if(!noteVisible&&tourActive){stopTour();state.view='full';renderNote();}
      },{threshold:.2}).observe($('#noteView'));
    }else{noteVisible=true;startTour();}
    if('IntersectionObserver' in window){
      const arrival=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){animateCoins();arrival.disconnect();}
      },{threshold:.25});
      arrival.observe($('#coinGroups'));
    } else animateCoins();
  });
})();
