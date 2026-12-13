(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const pair = (en,zh) => ({en,zh});
  const say = (en,zh) => Lab.lang === 'zh' ? zh : en;
  const fmt = (n, digits=0) => n.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const pct = (part,total) => fmt(100*part/total,1)+'%';
  const codes = [['090220','090210'],['090240','090230']];
  // World Bank WITS, exports to World, 2023. Columns in each pair follow 090220, 090240.
  const rows = [
    {name:pair('China','中国'),kg:[183060000,44270700],value:[647920.43,337366.56]},
    {name:pair('India','印度'),kg:[3832760,204187000],value:[13426.24,596686.18]}
  ];
  const sum = a => a[0]+a[1];
  const types = [pair('Green tea','绿茶'),pair('Black and partly fermented tea','红茶及部分发酵茶')];
  const paints = ['jade','amber'];
  const messages = {
    lens:pair('Magnify India’s green stripe ten times','把印度茶箱的绿茶色带放大十倍'),
    zoomKg:pair('Inside the lens, the stripe is ten times taller. It still represents 3,832,760 kg of green tea.',
                '镜中绿茶色带的高度放大到原来的十倍。它代表的仍是 3,832,760 千克绿茶。'),
    zoomShare:pair('The lens makes the stripe ten times taller. Green tea still accounts for 1.8% of the weight in India’s basket.',
                   '镜中色带的高度放大到原来的十倍。绿茶仍占印度这两类茶合计重量的 1.8%。'),
    kg:pair('China exported 19,310,940 kg more across these two groups. Both baskets use the same weight scale.',
            '两类合计，中国比印度多出口 19,310,940 千克。两只茶箱共用一把重量尺。'),
    share:pair('Each country’s total now counts as 100%. Green tea makes up 80.5% by weight in China and 1.8% in India.',
               '两国分别把这两类茶的合计重量当作 100%。绿茶在中国占 80.5%，在印度占 1.8%。'),
    kgUnit:pair('Million kg','百万千克'),shareUnit:pair('Share','占比'),
    kgBasis:pair('Weight (kg)','重量（千克）'),shareBasis:pair('Weight share','重量占比'),
    big:pair('This single 4 kg pack goes into the basket. Its contents weigh more than 3 kg.',
             '这一包有 4 千克，超过了 3 千克。它属于茶箱里统计的那一类。'),
    edge:pair('Even the 3 kg pack goes in the small-pack group. Neither pack exceeds 3 kg.',
              '正好 3 千克也归小包装。两包都没有超过 3 千克。'),
    little:pair('Each pack weighs just 1 kg. All four move outside the basket, even though the total stays 4 kg.',
                '每包只有 1 千克。总重还是 4 千克，四包却都不计入茶箱了。'),
    less:pair('Each kilogram of the selected tea brings in fewer dollars on average. Its share of export value is smaller than its share of weight.',
              '选中的这类茶平均每千克出口额较低。因此，它的出口额占比比重量占比小。'),
    more:pair('Each kilogram of the selected tea brings in more dollars on average. Its share of export value is larger than its share of weight.',
              '选中的这类茶平均每千克出口额较高。因此，它的出口额占比比重量占比大。'),
    brew0:pair('Fresh leaves can darken as they react with oxygen. This is oxidation. Tea makers heat green tea leaves early to slow it down. A 4 kg pack goes under 090220.',
               '鲜叶里的物质与氧气反应，叶色会变深。这叫氧化。制作绿茶时，茶工很早就加热鲜叶，减缓氧化。每包 4 千克的绿茶归入 090220。'),
    brew1:pair('Oolong leaves react with oxygen more than green tea leaves do. Customs calls oolong a partly fermented tea. A 4 kg pack goes under 090240, alongside black tea.',
               '乌龙茶的茶叶与氧气反应的程度比绿茶深。海关把乌龙茶归为部分发酵茶。每包 4 千克时，它和红茶同属 090240。'),
    brew2:pair('Tea makers roll or break the leaves so more of their contents react with oxygen. The leaves darken. A 4 kg pack of black tea goes under 090240.',
               '制作红茶时，茶工揉捻或切碎茶叶。这样，叶片里的物质更容易与氧气反应。叶色也会变深。每包 4 千克的红茶归入 090240。'),
    reset:pair('Explorations reset. Your quiz progress is unchanged.','探索活动已重置。小测验进度保留。'),
    replay:pair('Opening view restored. Both baskets show kilograms.','已恢复开场画面。两只茶箱都按重量显示。'),
    noVoice:pair('Audio unavailable. The table above shows the same figures.','暂时无法播放语音。上表列出了相同的数据。'),
    cap0:pair('China · 2023 exports to World','中国 · 2023 年对全球出口'),
    cap1:pair('India · 2023 exports to World','印度 · 2023 年对全球出口'),
    both:pair('Two groups, two inquiries. Start with China for green tea and India for the striped tins.',
              '两类茶，分头询价。绿茶先问中国的卖家，条纹罐里的茶先问印度的卖家。'),
    green:pair('Only green tea is on the order. Ask a seller in China first.','订单里只有绿茶。先向中国卖家询价。'),
    black:pair('Only striped tins are on the order. Ask a seller in India first.','订单里只有条纹罐。先向印度卖家询价。'),
    none:pair('No tins of this type requested.','这次没订这一类茶。'),
    proof:pair('China · 80.5% green tea. India · 98.2% black and partly fermented tea. Both shares use only the two larger-pack codes.',
               '中国的绿茶占 80.5%。印度的红茶及部分发酵茶占 98.2%。两处都只统计这两个大包装编码。'),
    unpin:pair('Remove weight shares','收起重量占比'),undo:pair('Restore draft','恢复草稿')
  };
  const start = () => ({scale:'kg',zoom:false,leaf:0,pack:4,who:0,group:0,brew:0,
    tins:Array.from({length:10},(_,i)=>i<5?0:1),pin:false,strike:false});
  let state = start();
  function select(key) {
    all('[data-'+key+']').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(state[key]))));
  }
  const chart = $('.chart');
  function drawChart() {
    const byWeight = state.scale==='kg';
    select('scale');
    $('#basis').textContent=Lab.L(messages[state.scale+'Basis']);
    $('#unit').textContent=Lab.L(messages[state.scale+'Unit']);
    $('.ruler').replaceChildren(...(byWeight?[250,200,150,100,50,0]:[100,80,60,40,20,0]).map(n=>{
      const el=document.createElement('span');
      el.textContent=n+(byWeight?'':'%');
      return el;
    }));
    const cells = all('#basketTable tbody tr');
    rows.forEach(({kg},c)=>{
      const total=sum(kg), max=byWeight?250000000:total;
      const crate=all('.crate')[c];
      all('.country strong')[c].textContent=byWeight?fmt(kg[0])+say(' kg',' 千克'):pct(kg[0],total);
      kg.forEach((n,i)=>{
        crate.querySelector('.'+paints[i]).style.height=(100*n/max)+'%';
        cells[i].querySelectorAll('td')[c].textContent=byWeight?fmt(n):pct(n,total);
      });
      cells[2].querySelectorAll('td')[c].textContent=byWeight?fmt(total):'100%';
    });
    $('#reading').textContent=Lab.L(messages[state.scale]);
    $('#lens').style.setProperty('--ratio',10*rows[1].kg[0]/(byWeight?250000000:sum(rows[1].kg)));
    $('#lens').hidden=$('#zoomText').hidden=!state.zoom;
    $('#zoom').setAttribute('aria-pressed',String(state.zoom));
    $('#zoom').setAttribute('aria-label',Lab.L(messages.lens));
    $('#zoom').title=Lab.L(messages.lens);
    $('#zoomText').textContent=Lab.L(byWeight?messages.zoomKg:messages.zoomShare);
  }
  function replay(event) {
    Lab.stopSpeech();
    state.zoom=false;
    state.scale='kg';
    chart.classList.remove('pouring');
    chart.classList.add('instant');
    drawChart();
    void chart.offsetWidth;
    chart.classList.remove('instant');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) chart.classList.add('pouring');
    if(event) $('#status').textContent=Lab.L(messages.replay);
  }
  function drawPacks() {
    select('leaf'); select('pack');
    const {leaf,pack}=state;
    const parts=pack===4?[4]:pack===3?[3,1]:[1,1,1,1];
    $('#sacks').replaceChildren(...parts.map(n=>{
      const el=document.createElement('div');
      el.className='sack '+paints[leaf];
      el.style.setProperty('--size',n);
      const label=document.createElement('b');
      label.textContent=n+say(' kg',' 千克');
      el.append(label);
      return el;
    }));
    $('#code').textContent='HS '+codes[leaf][pack===4?0:1];
    $('#packResult').textContent=Lab.L(messages[pack===4?'big':pack===3?'edge':'little']);
  }
  function drawLedger() {
    select('who'); select('group');
    const g=state.group;
    const {kg,value}=rows[state.who];
    const usd=fmt(value[g]*1000);
    const dollars=say('US$'+usd,usd+' 美元');
    const price=fmt(value[g]*1000/kg[g],2);
    $('#dollars').textContent=fmt(value[g],2)+' × 1,000 = '+dollars;
    $('#average').textContent=dollars+' ÷ '+fmt(kg[g])+say(' kg ≈ US$'+price+'/kg',' 千克 ≈ '+price+' 美元/千克');
    $('#records caption').textContent=Lab.L(messages['cap'+state.who]);
    $('#valueReason').textContent=Lab.L(value[g]/sum(value)>kg[g]/sum(kg)?messages.more:messages.less);
    const strips=all('#strips>div'), records=all('#records tbody tr');
    records.forEach((row,i)=>row.classList.toggle('selected',i===g));
    [kg,value].forEach((a,i)=>{
      const total=sum(a), digits=i*2;
      [...a,total].forEach((n,j)=>records[j].querySelectorAll('td')[i].textContent=fmt(n,digits));
      const share=pct(a[g],total), band=strips[i].querySelector('.track>div');
      strips[i].querySelector('strong').textContent=share;
      band.className=paints[g];
      band.classList.toggle('narrow',a[g]/total<.05);
      band.style.width=100*a[g]/total+'%';
      $(i?'#byUSD':'#byKg').textContent=fmt(a[g],digits)+' ÷ '+fmt(total,digits)+' ≈ '+share;
    });
    all('.per-kilo b').forEach((el,i)=>{
      const amount=fmt(value[i]*1000/kg[i],2);
      el.textContent=say('≈ US$'+amount,'约 '+amount+' 美元');
      el.parentNode.setAttribute('role','img');
      el.parentNode.setAttribute('aria-label',Lab.L(types[i])+' '+el.textContent);
    });
  }
  function drawBrew(){
    select('brew');
    $('#brewText').textContent=Lab.L(messages['brew'+state.brew]);
  }
  const tinButtons=state.tins.map((_,i)=>{
    const b=document.createElement('button');
    const mark=document.createElement('i');
    mark.setAttribute('aria-hidden','true');
    b.append(mark);
    b.onclick=()=>{state.tins[i]=1-state.tins[i]; drawOrder();};
    $('#tins').append(b);
    return b;
  });
  const facts=all('.ticket p').map(p=>pair(p.dataset.en??p.textContent,p.dataset.zh));
  function drawOrder(){
    const black=state.tins.reduce((n,x)=>n+x,0);
    tinButtons.forEach((b,i)=>{
      const leaf=state.tins[i], name=Lab.L(types[leaf]), next=Lab.L(types[1-leaf]);
      b.className=paints[leaf];
      b.firstChild.className='mark '+paints[leaf];
      b.setAttribute('aria-label',say('Tin '+(i+1)+', '+name+'. Switch to '+next,'第 '+(i+1)+' 罐，'+name+'。换成'+next));
    });
    all('.ticket').forEach((el,i)=>{
      const n=i?black:10-black;
      const amount=n*5+say(' kg',' 千克');
      el.querySelector('strong').setAttribute('data-read-live','');
      el.querySelector('strong').textContent=amount;
      all('.tally b')[i].textContent=amount;
      el.querySelector('.track div').style.width=n*10+'%';
      el.querySelector('p').textContent=Lab.L(n?facts[i]:messages.none);
    });
    $('#lead').textContent=Lab.L(messages[black===0?'green':black===10?'black':'both']);
  }
  const actions=['pin','strike'];
  const original=actions.map(key=>pair($('#'+key).dataset.en??$('#'+key).textContent,$('#'+key).dataset.zh));
  function drawNotes(){
    $('#proof').textContent=Lab.L(messages.proof);
    $('#claim').classList.toggle('cut',state.strike);
    actions.forEach((key,i)=>{
      const b=$('#'+key);
      b.textContent=Lab.L(state[key]?(i?messages.undo:messages.unpin):original[i]);
      b.setAttribute('aria-expanded',String(state[key]));
      document.getElementById(b.getAttribute('aria-controls')).hidden=!state[key];
    });
  }
  function draw() {
    drawChart(); drawPacks(); drawOrder(); drawLedger(); drawNotes(); drawBrew();
    $('#status').textContent='';
    if(!Lab.topic) document.title=$('h1').textContent+' · '+Lab.L(Lab.UI.home);
    // Keep the local standards line bilingual when the catalog entry goes live.
    const footer=$('.lab-footer p');
    if(footer && Lab.topic) footer.textContent=$('#standards').textContent;
    all('.numbers tbody tr:nth-child(-n+2) th').forEach(th=>{
      const i=th.parentNode.sectionRowIndex;
      th.setAttribute('aria-label',Lab.L(types[i])+' '+codes[i][0]);
    });
    all('img[data-alt]').forEach(el=>{
      el.dataset.altEn??=el.alt;
      el.alt=say(el.dataset.altEn,el.dataset.alt);
    });
  }
  all('.crate').forEach(crate=>{
    for(let i=0;i<10;i++){
      const flake=document.createElement('i');
      flake.className='flake';
      flake.style.setProperty('--left',(i*29%85)+'%');
      flake.style.setProperty('--lag',i*.055+'s');
      crate.append(flake);
    }
  });
  chart.addEventListener('animationend',e=>{if(e.animationName==='fill') chart.classList.remove('pouring');});
  $('#replay').onclick=replay;
  $('.main-panel').addEventListener('click',()=>{$('#status').textContent='';},true);
  $('#zoom').onclick=()=>{
    chart.classList.remove('pouring');
    state.zoom=!state.zoom;
    drawChart();
  };
  $('#reset').onclick=()=>{
    Lab.stopSpeech();
    state=start();
    chart.classList.remove('pouring');
    all('main details').forEach(d=>d.open=false);
    draw();
    $('#status').textContent=Lab.L(messages.reset);
  };
  ['scale','leaf','pack','who','group','order','brew'].forEach(key=>{
    all('[data-'+key+']').forEach(b=>b.onclick=()=>{
      const val=b.dataset[key];
      if(key==='scale'){
        chart.classList.remove('pouring');
        Lab.stopSpeech();
        state.scale=val;
        drawChart();
      } else if(key==='order'){
        state.tins=state.tins.map((_,i)=>i<Number(val)?0:1);
        drawOrder();
      } else {
        state[key]=Number(val);
        if(key==='who'||key==='group') drawLedger();
        else if(key==='brew') drawBrew();
        else drawPacks();
      }
    });
  });
  actions.forEach(key=>$('#'+key).onclick=()=>{state[key]=!state[key];drawNotes();});
  // Only computed figures use the browser voice. Never collect a clip for each live reading.
  $('#hear').hidden=!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  $('#hear').onclick=()=>{
    const text=rows.map(({name,kg})=>Lab.L(name)+say('. ','。')+kg.map((n,i)=>
      Lab.L(types[i])+' '+(state.scale==='kg'?fmt(n)+say(' kilograms',' 千克'):pct(n,sum(kg)))
    ).join(say('. ','。'))).join(say('. ','。'));
    if(!Lab.voices(Lab.lang).length){
      $('#status').textContent=Lab.L(messages.noVoice);
      return;
    }
    Lab.speak(text);
  };
  const question=(q,options,explain)=>({q,options,answer:0,explain});
  const quiz=[
    question(pair('India reports exports to World. What does “World” mean?','印度报告对“世界”的出口。“世界”指什么？'),[
      pair('All destinations combined','所有目的地合计'),pair('Only China','仅指中国'),pair('All countries that export tea','所有出口茶叶的国家')],
      pair('India is the reporter. The partner field combines the places its exports went.','印度是报告国。伙伴一栏把出口所到的各地合并统计。')),
    question(pair('A carton contains six separate 1 kg packs of green tea. Which code fits?','一箱绿茶有六个独立包装，每包 1 千克。用哪个编码？'),[
      pair('090210 · Small green tea packs','090210 · 小包装绿茶'),pair('090220 · Large green tea packs','090220 · 大包装绿茶'),pair('090240 · Large black and partly fermented tea packs','090240 · 大包装红茶及部分发酵茶')],
      pair('Check the pack touching the tea. Each holds 1 kg, even though the carton holds 6 kg.','看直接装茶的包装。整箱虽有 6 千克，每包却只有 1 千克。')),
    question(pair('A single pack holds 4 kg of partly fermented tea. Which HS code applies?','一包部分发酵茶重 4 千克。该用哪个 HS 编码？'),[
      pair('090240 · With large packs of black tea','090240 · 与大包装红茶同组'),pair('090220 · With large packs of green tea','090220 · 与大包装绿茶同组'),pair('090230 · With small packs of black tea','090230 · 与小包装红茶同组')],
      pair('The pack exceeds 3 kg. This code combines black tea and partly fermented tea.','每包超过 3 千克。这个编码包括红茶和部分发酵茶。')),
    question(pair('The value column says 13,426.24 in thousands of US dollars. How much is that?','出口额一栏是 13,426.24，单位为千美元。折合多少美元？'),[
      pair('US$13,426,240','13,426,240 美元'),pair('US$13,426.24','13,426.24 美元'),pair('US$134,262.40','134,262.40 美元')],
      pair('Multiply by 1,000 to get dollars. The separate quantity column counts kilograms.','乘以 1,000 才是美元数。另一个数量栏才用千克计。')),
    question(pair('Which denominator gives green tea’s share of the weight in China’s basket?','求中国绿茶在两类茶中的重量占比，分母是什么？'),[
      pair('China’s total weight for both codes','中国这两类茶的出口总重量'),pair('The weight of green tea from both countries','中印两国绿茶的出口总重量'),pair('China’s export value for both codes','中国这两类茶的出口总额')],
      pair('Keep the reporter and unit fixed. Divide 183,060,000 kg by 227,330,700 kg to get about 80.5%.','报告国和单位都要一致。183,060,000 千克除以 227,330,700 千克，约为 80.5%。')),
    question(pair('Why do the baskets reach the same height in the share view?','切到重量占比后，为什么两只茶箱一样高？'),[
      pair('Each country’s two groups add up to 100%.','两国各自的两类合计都算作 100%。'),pair('Both countries shipped equal weights.','两国出口的重量相同。'),pair('Both countries reported the same export value.','两国的出口额相等。')],
      pair('The totals differ by over 19 million kilograms. Equal height lets us compare the mix.','两国的合计重量相差一千九百多万千克。调成等高后，方便比较构成。')),
    question(pair('How can specialization encourage international trade?','专业化生产怎样促进国际贸易？'),[
      pair('Producers focus on different goods. Buyers can source a wider range abroad.','生产者各有所长。买家可以从国外购入更多种商品。'),pair('Every producer must sell just one product.','每个生产者都只能卖一种产品。'),pair('Shipping becomes free.','运输从此免费。')],
      pair('A seller can develop skills in one product. Buyers abroad may want that product alongside others.','卖家可以专心做好一种产品。海外买家可能想把它和其他商品一起备齐。')),
    question(pair('Which record shows India’s 2023 exports of 090240 to China?','查印度 2023 年对中国出口的 090240，应选哪条记录？'),[
      pair('India as reporter, China as partner, exports','印度报告，伙伴为中国，流向为出口'),pair('China as reporter, World as partner, exports','中国报告，伙伴为世界，流向为出口'),pair('India as reporter, World as partner, imports','印度报告，伙伴为世界，流向为进口')],
      pair('A world total combines destinations. Select China as the destination and keep the year and code fixed.','全球合计把各地加在了一起。把目的地选为中国，年份和编码保持不变。'))
  ];

  // Include text behind drawers and all alternative captions, even before a control is used.
  const labels=all('main [data-zh]').map(el=>pair(el.dataset.en??el.textContent,el.dataset.zh));
  const alternatives=all('img[data-alt]').map(el=>pair(el.alt,el.dataset.alt));
  const credits=all('figcaption a').map(a=>pair(a.textContent,a.textContent));
  const strings=[...labels,...Object.values(messages),...types,...alternatives,...credits,
    ...codes.flat().flatMap(code=>[pair(code,code),pair('HS '+code,'HS '+code)]),
    Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
  const clips=items=>items.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]);
  // The shared reader also treats each complete photo caption and drawer entry as a single block.
  Lab.readAll(()=>[
    ...clips(strings),
    ...all('figcaption,#missing .twins p').flatMap(el=>{
      const unit=Lab.readUnits(el);
      return unit?unit.parts.map(part=>[part,unit.lang]):[];
    })
  ]);
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(clips(quiz.flatMap(q=>{
      const answer=q.options[q.answer];
      return [q.q,...q.options,q.explain,pair(Lab.UI.wrong.en+answer.en,Lab.UI.wrong.zh+answer.zh)];
    })));
  }
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const prompt=$('#quiz .qtext'), next=$('#quiz .qnext');
  prompt.tabIndex=-1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').id='explanation';
  next.setAttribute('aria-describedby','explanation');
  $('#quiz').addEventListener('click',e=>{
    // Lab.quiz disables answered options and replaces the question on Next.
    if(e.target.closest('.opt')) next.focus();
    else if(e.target===next) prompt.focus();
  });
  // One brief entrance when the model is first visible, never a running chart timer.
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
      if(!isIntersecting) return;
      target.classList.add('arrived');
      reveal.unobserve(target);
    }));
    all('#sacks,#strips,#tins').forEach(el=>reveal.observe(el));
  }
  Lab.onLang(draw);
  replay();
})();
