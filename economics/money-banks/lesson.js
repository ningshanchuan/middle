(() => {
  'use strict';
  const T = (en, zh) => ({en, zh});
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const L = text => Lab.L(text);
  const set = (el, text) => {
    const value = typeof text === 'object' ? L(text) : String(text);
    if (el.dataset.moneyText !== value) {
      el.textContent = value;
      el.dataset.moneyText = value;
    }
  };
  const show = (id, text) => set($('#' + id), text);
  const press = (el, value) => el.setAttribute('aria-pressed', String(value));
  const range = (id, value) => $('#' + id).setAttribute('aria-valuetext', L(value));
  function options(host, choices, select) {
    const buttons = choices.map((choice, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.addEventListener('click', () => select(index));
      host.append(button);
      return button;
    });
    return index => buttons.forEach((button, i) => {set(button, choices[i]);press(button, i === index);});
  }

  const marketMessages = {
    intro:T('Follow the trail to the fish stall or visit any shop.', '沿路去鱼摊，或到地图上任意一家店看看。'),
    shellIntro:T('Sell your bread at the bakery to earn two shells.', '先到面包铺卖掉面包，换两枚贝壳。'),
    fish:T('The fisher takes your bread. Take the fish to the shoemaker.', '渔民收下面包。带着鱼去找鞋匠吧。'),
    bread:T('The baker pays two shells. Now any shop will take them.', '面包师付给你两枚贝壳。现在每家店都愿意收贝壳。'),
    boughtFish:T('You bought a fish for one shell. You can sell it back for one shell.', '你花一枚贝壳买到一条鱼。也可以再把鱼卖回去。'),
    soldFish:T('You sold the fish back. Take your two shells to the shoe shop.', '你把鱼卖回去了。带着两枚贝壳去鞋铺吧。'),
    wantsBread:T('The fisher trades fish for bread. Take your fish to the shoe shop.', '渔民用鱼换面包。带着你手里的鱼去鞋铺吧。'),
    wantsShoes:T('The baker is looking for shoes today.', '面包师今天想换一双鞋。'),
    wantsFish:T('The shoemaker wants fish. The fisher wants your bread.', '鞋匠想要鱼。渔民想要你手里的面包。'),
    needBread:T('The baker already bought your bread.', '面包师已经买下你的面包了。'),
    needOne:T('A fish costs one shell. The bakery buys bread.', '一条鱼卖一枚贝壳。面包铺会收购面包。'),
    needTwo:T('Shoes cost two shells. You can sell bread or fish to get shells.', '鞋卖两枚贝壳。卖面包或鱼都能换到贝壳。'),
    closed:T('The fish stall is closed. The bakery and shoe shop are open.', '鱼摊休息，面包铺和鞋铺还开着。'),
    opened:T('The fish stall is open again.', '鱼摊又开门了。'),
    done:T('★ Shoes in hand! Reset or switch rules to try another route.', '★ 鞋到手了！重开集市或切换规则，再走一条路线。')
  };
  const marketLists = {
    barter:[T('Fish stall · Fish for bread', '鱼摊 · 用鱼换面包'),T('Bakery · Bread for shoes', '面包铺 · 用面包换鞋'),T('Shoe shop · Shoes for fish', '鞋铺 · 用鞋换鱼')],
    shell:[T('Fish stall · Buys or sells fish for one shell', '鱼摊 · 一条鱼值一枚贝壳，可买可卖'),T('Bakery · Pays two shells for bread', '面包铺 · 两枚贝壳收购一份面包'),T('Shoe shop · Sells shoes for two shells', '鞋铺 · 一双鞋卖两枚贝壳')]
  };
  const closedLabel = T('Fish stall · Closed today','鱼摊 · 今天休息');
  const openLabel = T('Open fish stall','鱼摊开门');
  const shutLabel = T('Close fish stall','让鱼摊休息');
  const pauseLabel = T('Pause animation','暂停动画');
  const resumeLabel = T('Resume animation','继续动画');
  const harborDemo = [
    T('A loaf is on its way to the fish stall.','一份面包正去往鱼摊。'),
    T('A fish is on its way to the shoe shop.','一条鱼正去往鞋铺。'),
    T('Two trades later, a new pair of shoes.','两次交易，一双新鞋到手。'),
    T('Market route · Bread → fish → shoes','集市路线：面包 → 鱼 → 鞋')
  ];
  const marketItems = {
    bread:T('🥖 One loaf','🥖 一份面包'),fish:T('🐟 One fish','🐟 一条鱼'),shoes:T('👞 A pair of shoes','👞 一双鞋'),
    two:T('🐚 Two shells','🐚 两枚贝壳'),both:T('🐟 Fish and one shell','🐟 一条鱼和一枚贝壳')
  };
  function market() {
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let demoStep=0, exploring=false;
    const art=window.createMoneyHarbor($('#harbor-art'),$('#harbor-token'),motion,index=>{
      demoStep=index;
      show('harbor-demo',harborDemo[index]);
    });
    const pins=all('[data-trade]'), fishShift=$('#fish-shift'), motionButton=$('#harbor-motion');
    let paused=false,mode='barter',closed=false,visited,goods,shells,deals,message,finished,visitedCount;
    const icons={bread:'🥖',fish:'🐟',shoes:'👞'};
    const list=$('#market-list');
    const lines=marketLists.barter.map(()=>list.appendChild(document.createElement('li')));
    function render() {
      press($('#barter-mode'),mode==='barter');press($('#shell-mode'),mode==='shell');
      set(fishShift,closed?openLabel:shutLabel);
      set(motionButton,paused?resumeLabel:pauseLabel);
      motionButton.hidden=motion.matches;
      $('#harbor-demo').hidden=exploring;
      $('#market-status').hidden=!exploring;
      show('harbor-demo',harborDemo[motion.matches?3:demoStep]);
      pins.forEach(button=>{button.dataset.current=String(visited===button.dataset.trade);});
      pins[0].dataset.closed=String(closed);
      const pocket=shells===2?marketItems.two:shells===1?marketItems.both:marketItems[goods];
      show('pocket',pocket);
      marketLists[mode].forEach((line,i)=>set(lines[i],closed&&i===0?closedLabel:line));
      show('market-status',marketMessages[message]);
      show('market-visits',visitedCount);show('market-deals',deals);
    }
    function reset() {
      visited=null;goods='bread';shells=0;visitedCount=0;deals=0;finished=false;
      message=mode==='barter'?'intro':'shellIntro';
      if (exploring) art.reset();
      render();
    }
    function barterTrade(stop) {
      if (stop==='fish'&&goods==='bread') {goods='fish';deals++;return 'fish';}
      if (stop==='shoes'&&goods==='fish') {goods='shoes';deals++;return 'done';}
      return {fish:'wantsBread',bread:'wantsShoes',shoes:'wantsFish'}[stop];
    }
    function shellTrade(stop) {
      if (stop==='bread'&&goods==='bread') {goods=null;shells=2;deals++;return 'bread';}
      if (stop==='fish'&&goods==='fish') {goods=null;shells++;deals++;return 'soldFish';}
      if (stop==='fish'&&shells) {goods='fish';shells--;deals++;return 'boughtFish';}
      if (stop==='shoes'&&shells===2) {goods='shoes';shells=0;deals++;return 'done';}
      return {fish:'needOne',bread:'needBread',shoes:'needTwo'}[stop];
    }
    function visit(stop) {
      exploring=true;visited=stop;visitedCount++;
      if (!finished) {
        message=closed&&stop==='fish'?'closed':(mode==='barter'?barterTrade(stop):shellTrade(stop));
        finished=message==='done';
      } else {
        message='done';
      }
      art.go(stop,icons[goods]||'🐚');
      render();
    }
    function selectMode(next) {
      if (exploring && mode===next) return;
      exploring=true;mode=next;reset();
    }
    pins.forEach(pin=>pin.addEventListener('click',()=>visit(pin.dataset.trade)));
    $('#barter-mode').onclick=()=>selectMode('barter');
    $('#shell-mode').onclick=()=>selectMode('shell');
    $('#market-reset').onclick=()=>{exploring=true;reset();};
    fishShift.onclick=()=>{
      if (!exploring) art.reset();
      exploring=true;closed=!closed;message=closed?'closed':'opened';render();
    };
    motionButton.onclick=()=>{paused=!paused;art.pause(paused);render();};
    motion.addEventListener?.('change',render);
    reset();
    return render;
  }

  const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/';
  const commons = 'https://commons.wikimedia.org/wiki/File:';
  const artifacts = [
    {
      tab:T('Shells','贝壳'),era:T('Ancient China','中国古代'),title:T('Cowrie shells as money','用海贝当钱'),
      desc:T('These Shang-era shells are displayed at the National Museum of China. Cowries were used as money in several parts of the world.', '这是中国国家博物馆展出的商代贝币。世界上多个地区都曾用海贝当钱。'),
      alt:T('Shang-era cowrie shells on display','展柜里的商代贝币'),
      file:'cowrie',page:'Chinese_Money_1_-_Shang_Cowrie_Money.jpg',credit:T('Gary Todd · National Museum of China','加里·托德摄影 · 中国国家博物馆展品'),license:'CC0 1.0',terms:cc0
    },
    {
      tab:T('Coins','铸币'),era:T('Probably Warring States period','可能属战国时期'),title:T('A coin shaped like a spade','形似铲子的布币'),
      desc:T('Look for two feet and a handle. This bronze spade coin is in the Auckland Museum collection.', '看看布币的两只脚和柄。这枚青铜布币由奥克兰博物馆收藏。'),
      alt:T('Bronze spade coin with two feet and a flat handle','有两只足和扁平柄的青铜布币'),
      file:'spade',page:'Coin,_Chinese_spade_(AM_604200-2).jpg',credit:T('Auckland Museum · 2003x2.61 · resized','奥克兰博物馆 · 2003x2.61 · 图片已缩放'),license:'CC BY 4.0',terms:'https://creativecommons.org/licenses/by/4.0/'
    },
    {
      tab:T('Jiaozi','交子'),era:T('11th century','11 世纪'),title:T('Song dynasty jiaozi','北宋交子'),
      desc:T('Jiaozi were early paper money in Sichuan. The photo shows a museum reproduction of Northern Song paper currency.', '交子是四川早期的纸币。照片拍的是博物馆展出的北宋纸币复制品。'),
      alt:T('Museum reproduction of Northern Song paper currency','博物馆展出的北宋纸币复制品'),
      file:'jiaozi',page:'Chinese_Money_11_-_Northern_Song_Paper_Currency.jpg',credit:T('Gary Todd · National Museum of China reproduction','加里·托德摄影 · 中国国家博物馆展出的复制品'),license:'CC0 1.0',terms:cc0
    },
    {
      tab:T('Ming note','宝钞'),era:T('1375','1375 年'),title:T('The Great Ming Treasure Note','大明宝钞'),
      desc:T('This note says “one guan,” worth 1,000 cash coins at face value. Look for the strings of coins printed on it.', '这张纸钞写着“壹贯”，面值相当于一千文。找找纸上印的一串串铜钱。'),
      alt:T('Ming paper note with Chinese writing and printed strings of coins','印有汉字和成串铜钱图案的明代纸钞'),
      file:'ming',page:'British_Museum_Ming_banknote.jpg',credit:T('BabelStone · British Museum collection','BabelStone 摄影 · 大英博物馆藏品'),license:'CC0 1.0',terms:cc0
    },
    {
      tab:T('Cards','银行卡'),era:T('Modern payments','现代支付'),title:T('Paying with a piece of plastic','一张卡就能付钱'),
      desc:T('A debit card uses money from an account. A credit card lets you borrow and pay later.', '借记卡用的是账户里的钱。信用卡让你先借钱付款，之后再还。')
    },
    {
      tab:T('Phones','手机'),era:T('Mobile payments','移动支付'),title:T('Paying with a tap or a scan','碰一碰，扫一扫'),
      desc:T('A phone can send payment instructions through a tap or a scan. The account balance records the result.', '手机可以通过碰一碰或扫码发出支付指令。付款结果会反映在账户余额上。')
    }
  ];
  const commonsLabel=T('Wikimedia Commons','维基共享资源');
  const illustration=T('Illustration','示意图');
  function museum() {
    const slider=$('#era'), photo=$('#artifact-image'), drawing=$('#artifact-modern'), note=$('#artifact-credit');
    const desc=document.createElement('span'), origin=document.createElement('a'), license=document.createElement('a');
    note.append(desc,origin,license);
    const tabs=options($('#era-tabs'),artifacts.map(item=>item.tab),index=>{slider.value=index;render();});
    function render() {
      const index=Number(slider.value), item=artifacts[index];
      tabs(index);show('era-value',item.era);
      range('era',T(item.era.en+' · '+item.title.en,item.era.zh+' · '+item.title.zh));
      show('artifact-title',item.title);show('artifact-text',item.desc);
      photo.hidden=!item.file;drawing.hidden=Boolean(item.file);
      drawing.classList.toggle('phone',index===5);
      origin.hidden=license.hidden=!item.file;
      set(desc,item.credit||illustration);
      if (item.file) {
        const source='money-banks/'+item.file+'.jpg';
        if (photo.getAttribute('src')!==source) photo.setAttribute('src',source);
        photo.alt=L(item.alt);
        origin.href=commons+item.page;
        set(origin,commonsLabel);
        license.href=item.terms;
        set(license,item.license);
      }
    }
    slider.addEventListener('input',render);
    return render;
  }

  const playLabel=T('Play the steps','播放步骤');
  const pauseSteps=T('Pause','暂停');
  const resumeSteps=T('Continue','继续播放');
  const replaySteps=T('Replay the steps','重播步骤');
  function sequence(slider, button, figure, delay, status, render) {
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let timer=null,started=false,interacted=false;
    function label() {
      if (timer!==null) return pauseSteps;
      if (!started) return playLabel;
      return slider.value===slider.max?replaySteps:resumeSteps;
    }
    function stop() {
      clearInterval(timer);
      timer=null;
      set(button,label());
      status.setAttribute('aria-live','polite');
    }
    function play() {
      if (!started || slider.value===slider.max) slider.value=slider.min;
      started=true;
      status.setAttribute('aria-live','off');
      timer=window.setInterval(()=>{
        slider.stepUp();
        render();
        if (slider.value===slider.max) stop();
      },delay);
      render();
    }
    button.onclick=()=>{
      interacted=true;
      if (timer===null) play();
      else stop();
    };
    motion.addEventListener?.('change',()=>{if (motion.matches) stop();});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{
        if (!entry.isIntersecting && timer!==null) stop();
        if (entry.isIntersecting && !started && !interacted && !motion.matches) play();
      },{threshold:.35}).observe(figure);
    }
    return {
      label,
      takeOver() {interacted=true;started=true;stop();}
    };
  }

  const steps = [T('Cash','现金'),T('Deposit','存入'),T('Lend','放贷'),T('Spend','付款'),T('Repay','还款')];
  const stepText = [
    () => T('Lin holds 100 in cash. No one has a bank deposit yet.', '阿林手里有 100 岛币现金。此时谁都没有存款。'),
    () => T('Lin deposits 100. The cash enters the bank, and Lin’s balance becomes 100.', '阿林存入 100 岛币。现金进了银行，阿林的存款变成 100 岛币。'),
    n => T('The bank adds '+n+' to the baker’s account. The baker also owes '+n+'.','银行给面包师的账户加了 '+n+' 岛币。面包师同时欠银行 '+n+' 岛币。'),
    n => T('The baker pays the carpenter '+n+' for an oven. The deposit moves to the carpenter’s account.','面包师花 '+n+' 岛币向木匠买烤炉。存款转到了木匠的账户。'),
    n => T('The baker earns '+n+' back from bread sales and repays the loan. Deposits fall by '+n+'.','木匠买面包，面包师赚回 '+n+' 岛币并归还本金。存款合计减少 '+n+' 岛币。')
  ];
  function bank() {
    const stage=$('#bank-stage'), size=$('#loan-size');
    const play=$('#bank-play'), status=$('#bank-status');
    const playback=sequence(stage,play,$('.bank-figure'),1450,status,render);
    const tabs=options($('#bank-tabs'),steps,index=>{stage.value=index;playback.takeOver();render();});
    function render() {
      const step=Number(stage.value), loan=Number(size.value);
      const cash=step===0?100:0, saver=step===0?0:100;
      const baker=step===2?loan:0, builder=step===3?loan:0;
      const debt=(step===2||step===3)?loan:0;
      tabs(step);
      set(play,playback.label());
      show('bank-step',steps[step]);range('bank-stage',steps[step]);
      show('loan-value',loan);show('money-total',cash+saver+baker+builder);show('debt-value',debt);
      show('bank-status',stepText[step](loan));
      Object.entries({cash,saver,baker,builder}).forEach(([account,balance])=>{
        show(account+'-value',balance);
        $('#'+account+'-value').parentElement.classList.toggle('funded',balance>0);
        $('#stack-'+account).style.width=(balance/2)+'%';
      });
    }
    [stage,size].forEach(input=>input.addEventListener('input',()=>{playback.takeOver();render();}));
    return render;
  }

  // World Bank WDI FP.CPI.TOTL; annual figures 2016–2024, rounded to the displayed precision.
  const cpi = {
    cn:[117.2,119.1,121.6,125.1,128.1,129.4,131.9,132.2,132.5],
    us:[110.1,112.4,115.2,117.2,118.7,124.3,134.2,139.7,143.9]
  };
  const marketCountry = {cn:T('China','中国'),us:T('US','美国')};
  const drinkNames = {tea:T('Bubble tea','珍珠奶茶'),soda:T('Soda','汽水')};
  const examplePrices = {cn:{tea:12,soda:4},us:{tea:4,soda:2}};
  const baseYear=2016;
  const chartTicks=[100,110,120,130];
  const pct = value => (value>=0?'+':'')+value.toFixed(1)+'%';
  function chartText(year) {
    const cn=(100*cpi.cn[year-baseYear]/cpi.cn[0]).toFixed(1);
    const us=(100*cpi.us[year-baseYear]/cpi.us[0]).toFixed(1);
    return T(year+' · China '+cn+' · US '+us,year+' 年 · 中国 '+cn+' · 美国 '+us);
  }
  function priceText(code,drink,year) {
    const index=year-baseYear, series=cpi[code];
    const ratio=series[index]/series[0], base=examplePrices[code][drink];
    const unit=code==='cn'?'¥':'$';
    const change=pct((ratio-1)*100);
    const annual=index ? pct((series[index]/series[index-1]-1)*100) : null;
    return {
      label:T(year+' · '+marketCountry[code].en+' · '+drinkNames[drink].en,year+' 年 · '+marketCountry[code].zh+' · '+drinkNames[drink].zh),
      price:unit+(base*ratio).toFixed(2),
      change:T(change+' since '+baseYear,'比 '+baseYear+' 年 '+change),
      annual:annual ? T('Change from the previous year · '+annual,'比上一年 '+annual) :
        T('Base year. Annual comparisons begin in 2017.','这是起始年。从 2017 年起可以和上一年比较。'),
      status:T('Source CPI (2010 = 100) · '+series[index].toFixed(1)+'. Starting price in '+baseYear+' · '+unit+base.toFixed(2)+'.',
        '原始 CPI（2010 年为 100）：'+series[index].toFixed(1)+'。'+baseYear+' 年示例价格：'+unit+base.toFixed(2)+'。')
    };
  }
  function prices() {
    const year=$('#year'), canvas=$('#price-chart'), ctx=canvas.getContext('2d');
    const countries=all('[data-country]'), drinks=all('[data-drink]');
    let country='cn', drink='tea';
    function draw() {
      if (!ctx) return;
      const bounds=canvas.getBoundingClientRect();
      const w=bounds.width||canvas.clientWidth||580,h=bounds.height||215;
      const dpr=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      const palette=getComputedStyle(canvas);
      const color=key=>palette.getPropertyValue('--money-'+key).trim()||'#385a54';
      const x=i=>42+i*(w-64)/8, y=score=>h-31-(score-100)*(h-53)/34;
      ctx.font='14px system-ui,sans-serif';ctx.textBaseline='middle';
      ctx.fillStyle=color('copy');ctx.strokeStyle=color('chart-line');
      chartTicks.forEach(mark=>{
        ctx.fillText(mark,8,y(mark));
        ctx.beginPath();ctx.moveTo(x(0),y(mark));ctx.lineTo(w-12,y(mark));ctx.stroke();
      });
      const chosen=Number(year.value)-baseYear;
      ctx.beginPath();ctx.moveTo(x(chosen),15);ctx.lineTo(x(chosen),y(100)+4);ctx.stroke();
      ctx.textAlign='center';
      [0,4,8].forEach(i=>ctx.fillText(baseYear+i,x(i),h-13));
      ['cn','us'].sort((a,b)=>Number(a===country)-Number(b===country)).forEach(code=>{
        const series=cpi[code].map(n=>100*n/cpi[code][0]);
        ctx.strokeStyle=ctx.fillStyle=color('chart-'+code);
        ctx.lineWidth=code===country?3:2;
        ctx.setLineDash(code==='us'?[6,5]:[]);
        ctx.beginPath();
        series.forEach((point,i)=>i?ctx.lineTo(x(i),y(point)):ctx.moveTo(x(i),y(point)));
        ctx.stroke();ctx.setLineDash([]);
        ctx.beginPath();ctx.arc(x(chosen),y(series[chosen]),code===country?5:3,0,2*Math.PI);ctx.fill();
      });
    }
    function render() {
      const selected=Number(year.value), data=priceText(country,drink,selected);
      countries.forEach(b=>press(b,b.dataset.country===country));
      drinks.forEach(b=>press(b,b.dataset.drink===drink));
      show('year-value',selected);
      show('receipt-label',data.label);show('receipt-price',data.price);show('receipt-change',data.change);
      show('price-status',data.status);
      show('price-annual',data.annual);
      show('chart-summary',chartText(selected));
      draw();
    }
    countries.forEach(b=>b.onclick=()=>{country=b.dataset.country;render();});
    drinks.forEach(b=>b.onclick=()=>{drink=b.dataset.drink;render();});
    year.addEventListener('input',render);
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(canvas);
    window.addEventListener('labtheme',draw);
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',draw);
    return render;
  }

  const rateNotes = [
    T('At the start, the new policy rate begins to reach lenders.', '调息之初，新利率开始传导到贷款机构。'),
    T('Borrowing costs are already changing. Spending takes longer to respond.', '借钱的成本已开始变化。支出反应慢一些。'),
    T('Spending is responding. Inflation takes longer to move in this model.', '支出开始变化。在这个模型里，通胀率变化更慢。'),
    T('Now the earlier change in spending is reaching inflation.', '现在，先前的支出变化开始影响通胀。'),
    T('At the starting rate, all three readings stay at their original levels.', '利率保持原样，三个读数也保持原样。')
  ];
  function rateReadings(policy, month) {
    const delta=policy-4;
    const progress=(start,span)=>Math.min(1,Math.max(0,(month-start)/span));
    return {
      cost:(7+delta*.7*progress(0,4)).toFixed(1)+'%',
      spending:(100-delta*6*progress(2,9)).toFixed(0),
      inflation:(3-delta*.35*progress(6,12)).toFixed(1)+'%'
    };
  }
  function rates() {
    const rate=$('#rate'), time=$('#months'), button=$('#rate-play');
    const playback=sequence(time,button,$('.rate-figure'),520,$('#rate-status'),render);
    function render() {
      const policy=Number(rate.value), month=Number(time.value), delta=policy-4;
      const readings=rateReadings(policy,month);
      const policyText=policy.toFixed(1)+'%';
      show('cockpit-rate',policyText);show('rate-value',policyText);range('rate',policyText);
      show('months-value',month);show('signal-cost',readings.cost);
      show('signal-spend',readings.spending);show('signal-inflation',readings.inflation);
      $('#rate-needle').style.transform='rotate('+(policy*20-80)+'deg)';
      $('#cost-bar').style.width=(parseFloat(readings.cost)/12*100)+'%';
      $('#spend-bar').style.width=(Number(readings.spending)/130*100)+'%';
      $('#inflation-bar').style.width=(parseFloat(readings.inflation)/5*100)+'%';
      set(button,playback.label());
      show('rate-status',rateNotes[delta===0?4:month===0?0:month<=2?1:month<=6?2:3]);
    }
    [rate,time].forEach(input=>input.addEventListener('input',()=>{playback.takeOver();render();}));
    return render;
  }

  const routes = [
    {
      name:T('WeChat Pay / Alipay','微信支付 / 支付宝'), from:T('Linked debit card','绑定的借记卡'), how:T('Scan a QR code','扫二维码'),
      to:T('Shop gets paid','店家收款'), caption:T('In this example, a QR scan sends a request to pay from a linked debit card.', '在这个示例中，扫码会发出指令，用绑定的借记卡付款。'),
      finish:T('The linked account was debited. The shop gets paid.', '绑定的账户扣款，店家收到钱。')
    },
    {
      name:T('Apple Pay','Apple Pay'), from:T('Card in the wallet','钱包里的银行卡'), how:T('Tap the terminal','碰一碰终端'),
      to:T('Shop gets paid','店家收款'), caption:T('A tap sends the card payment. The card could be debit or credit.', '碰一碰就能发起银行卡付款。这里可以用借记卡或信用卡。'),
      finish:T('The merchant receives the card payment.', '商家收到这笔银行卡付款。')
    },
    {
      name:T('Venmo','Venmo'), from:T('Venmo balance','Venmo 余额'), how:T('Send to a friend','向朋友转账'),
      to:T('Friend’s balance','朋友的余额'), caption:T('This example uses a Venmo balance to pay a friend back for a snack.', '在这个示例中，用 Venmo 余额把零食钱还给朋友。'),
      finish:T('Your sample balance falls. The friend’s balance rises.', '你的示例余额减少，朋友的余额增加。')
    },
    {
      name:T('Digital yuan','数字人民币'), from:T('e-CNY wallet','数字人民币钱包'), how:T('Transfer e-CNY','转出数字人民币'),
      to:T('Recipient’s e-CNY wallet','收款人的数字人民币钱包'), caption:T('Both people use e-CNY wallets. The value being transferred is digital yuan.', '双方都用数字人民币钱包。转移的是数字人民币。'),
      finish:T('Digital yuan moved between the two wallets.', '数字人民币从一个钱包转到了另一个钱包。')
    }
  ];
  const payReady=T('Follow the path from the payer to the recipient.', '顺着路线看钱怎样从付款人到收款人。');
  function payments() {
    let active=0,sent=false;
    const figure=$('.pay-figure');
    const tabs=options($('#pay-tabs'),routes.map(route=>route.name),index=>{
      active=index;send();
    });
    function render() {
      const route=routes[active];
      tabs(active);show('pay-from',route.from);show('pay-how',route.how);show('pay-to',route.to);
      show('pay-caption',route.caption);show('pay-status',sent?route.finish:payReady);
    }
    function send() {
      sent=true;
      figure.classList.remove('arrived','sent');
      void figure.offsetWidth;
      figure.classList.add('sent');
      render();
    }
    $('#pay-send').onclick=send;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry],observer)=>{
        if (entry.isIntersecting) {
          if (!sent) figure.classList.add('arrived');
          observer.disconnect();
        }
      },{threshold:.3}).observe(figure);
    }
    return render;
  }

  const Q = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    Q(T('Why does the shoemaker turn down bread in barter mode?','以物易物时，鞋匠为什么不收面包？'),
      [T('The shoemaker currently wants fish.','鞋匠这会儿想要鱼。'),T('Bread has no value.','面包没有价值。'),T('The baker took all the shoes.','面包师拿走了所有鞋。')],0,
      T('In barter, both traders must want what the other offers. Here the shoemaker wants fish.','以物易物要求双方都想要对方拿出的东西。这里鞋匠想要鱼。')),
    Q(T('Shoes are priced at two shells and fish at one. Which job is money doing?','鞋卖两枚贝壳，鱼卖一枚。这体现了货币的哪种作用？'),
      [T('Storing value for later','储藏价值'),T('Providing a shared unit for prices','用统一单位计价'),T('Keeping goods fresh','让商品保鲜')],1,
      T('A common unit of account lets people compare both prices right away.','用同一种单位计价，两种商品的价格就能直接比较。')),
    Q(T('Where did jiaozi first circulate?','交子最早在哪里流通？'),
      [T('Ming-era Beijing','明代北京'),T('Modern New York','现代纽约'),T('Song-era Sichuan','宋代四川')],2,
      T('Jiaozi were used in Sichuan during the Northern Song. They were easier to carry than heavy coins.','北宋时四川已经使用交子。纸币比沉重的铜钱或铁钱容易携带。')),
    Q(T('A bank issues an 80-unit loan. What gets added right away?','银行发放 80 岛币的贷款。账上立即多了什么？'),
      [T('An 80-unit deposit and 80 owed by the borrower','80 岛币的存款，以及借款人欠银行的 80 岛币'),T('Only 80 in printed notes','只有新印的 80 岛币现金'),T('Nothing until the loan is spent','要等贷款花出去才有变化')],0,
      T('The bank creates a spendable balance and records a matching debt at the same time.','银行增加一笔可用的存款，同时记下一笔等额的债务。')),
    Q(T('The baker pays the carpenter 80 at the same bank. What happens to total deposits?','面包师付给同一家银行开户的木匠 80 岛币。存款总额怎样变化？'),
      [T('They rise by 80.','增加 80 岛币。'),T('They fall by 80.','减少 80 岛币。'),T('They stay the same.','保持不变。')],2,
      T('The 80 moves between accounts. Repayment of loan principal later reduces total deposits.','这 80 岛币在两个账户之间转移。之后归还贷款本金才会减少存款总额。')),
    Q(T('CPI goes from 100 to 110. What does that say about the basket?','CPI 从 100 升到 110。这一篮子商品和服务的价格怎样变了？'),
      [T('Every single price rose 10%.','每样东西都涨了 10%。'),T('The measured price level rose 10%.','所衡量的总体价格水平上涨了 10%。'),T('The measured price level fell 10%.','所衡量的总体价格水平下降了 10%。')],1,
      T('The basket index rose 10%. Individual prices can rise, fall, or stay the same.','指数涨了 10%。单项价格可以上涨、下跌或保持不变。')),
    Q(T('In the cockpit, what usually moves first after a rate hike?','在操控台里，加息后通常最先变化的是哪一项？'),
      [T('The amount of food farms produce','农场的粮食产量'),T('The price of all goods','所有商品的价格'),T('Borrowing costs','借款成本')],2,
      T('Loan rates can respond early. Spending and inflation typically react later.','贷款利率可以较快变化。支出和通胀的反应通常更慢。')),
    Q(T('When Apple Pay uses a debit card, what pays for the drink?','用 Apple Pay 刷借记卡买饮料，花的是哪笔钱？'),
      [T('Money in the linked bank account','关联银行账户里的钱'),T('New money made by the phone','手机新造出来的钱'),T('An automatic loan from the shop','店家自动借给你的钱')],0,
      T('The phone sends a payment instruction. A debit card draws from the linked account.','手机发出付款指令，借记卡从关联账户扣款。')),
    Q(T('If prices rise faster than your wages, what happens to your purchasing power?','如果物价涨得比工资快，你的购买力会怎样？'),
      [T('It always doubles.','一定会翻倍。'),T('It falls.','会下降。'),T('It stays the same.','保持不变。')],1,
      T('Wages buy fewer goods and services if the prices of those goods and services rise faster.','如果商品和服务涨价更快，工资能买到的东西就变少了。'))
  ];

  const readLabel=T('Read this exhibit','朗读这个展项');
  function spokenText(el) {
    const copy=el.cloneNode(true);
    copy.querySelectorAll('[hidden],[aria-hidden="true"],rt,rp,.py,input').forEach(node=>node.remove());
    return copy.textContent.replace(/\s+/g,' ').trim();
  }
  function exhibitTexts(root, includeClosed=false) {
    const selector='h1,h2,h3,p,li,dt,dd,figcaption,summary,button,label,output,a,strong,span,.qtext,.feedback,.explain';
    return [...root.querySelectorAll(selector)].filter(el=>{
      if (el.closest('[hidden],[aria-hidden="true"]') || el.style.display==='none') return false;
      const closed=el.closest('details:not([open])');
      if (closed&&!includeClosed&&!el.closest('summary')) return false;
      const parent=el.parentElement.closest(selector);
      return !parent || !root.contains(parent);
    }).flatMap(el=>{
      if (el.matches('figcaption,.money-links,.qtext')&&el.children.length) {
        return [...el.childNodes].filter(node=>!node.hidden&&node.getAttribute?.('aria-hidden')!=='true')
          .map(node=>node.nodeType===1?spokenText(node):node.textContent.trim());
      }
      return [spokenText(el)];
    }).filter(Boolean);
  }
  function addReadButtons() {
    const stations=all('.money-exhibit');
    const readers=stations.map(station=>{
      const button=document.createElement('button');
      button.type='button';button.className='money-quiet exhibit-read';
      button.addEventListener('click',()=>{
        const parts=exhibitTexts(station.closest('.money-section')).filter(text=>text!==L(readLabel)), lang=Lab.lang;
        const next=i=>{
          if (i<parts.length) Lab.speak(parts[i],{lang,onend:ok=>{if(ok) next(i+1);}});
        };
        next(0);
      });
      station.querySelector('.money-control h2').after(button);
      return button;
    });
    Lab.readAll(()=>all('.money-hero,main').flatMap(root=>exhibitTexts(root,true)).map(text=>[text,Lab.lang]));
    return ()=>readers.forEach(button=>set(button,readLabel));
  }
  function registerPool() {
    if (!Lab.collectAll) return;
    const entries=[
      ...quiz.flatMap(q=>[q.q,...q.options,q.explain]), ...Object.values(marketMessages),
      ...Object.values(marketItems), ...Object.values(marketLists).flat(), closedLabel,openLabel,shutLabel,pauseLabel,resumeLabel,
      ...harborDemo, ...artifacts.flatMap(a=>[a.tab,a.era,a.title,a.desc,a.credit,a.license]), commonsLabel,illustration,
      ...steps,playLabel,pauseSteps,resumeSteps,replaySteps,...rateNotes,payReady,
      ...routes.flatMap(route=>Object.values(route)),...chartTicks.map(String),...quizReadings(),
      ...all('.movie-close').map(button=>T(button.dataset.en||button.textContent,button.dataset.zh))
    ];
    for (let year=baseYear;year<=2024;year++) {
      entries.push(String(year),chartText(year));
      for (const code of Object.keys(cpi)) {
        for (const drink of Object.keys(drinkNames)) entries.push(...Object.values(priceText(code,drink,year)));
      }
    }
    for (let loan=20;loan<=100;loan+=10) {
      entries.push(String(loan),String(100+loan),...stepText.map(step=>step(loan)));
    }
    for (let policy=0;policy<=8;policy+=.5) {
      entries.push(policy.toFixed(1)+'%');
      for (let month=0;month<=18;month++) entries.push(String(month),...Object.values(rateReadings(policy,month)));
    }
    for (const lang of ['en','zh']) {
      const texts=new Set(entries.filter(Boolean).map(entry=>entry[lang]||entry));
      Lab.registerPool([...texts].map(text=>[text,lang]));
    }
  }
  const seeResult=T('See your result','查看结果');
  function quizReadings() {
    const {q,right,wrong,nextQ,done,again}=Lab.UI;
    const total=String(quiz.length);
    const texts=[right,nextQ,again,seeResult];
    for (let i=0;i<=quiz.length;i++) {
      const n=String(i);
      texts.push(T(done.en.replace('{s}',n).replace('{t}',total),done.zh.replace('{s}',n).replace('{t}',total)));
      if (i) texts.push(T(q.en.replace('{n}',n).replace('{t}',total),q.zh.replace('{n}',n).replace('{t}',total)));
    }
    return texts.concat(quiz.map(item=>T(wrong.en+item.options[item.answer].en,wrong.zh+item.options[item.answer].zh)));
  }
  function startQuiz() {
    const host=$('#money-quiz'), start=$('#quiz-start');
    Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
    const question=host.querySelector('.qtext'), next=host.querySelector('.qnext');
    question.tabIndex=-1;
    question.setAttribute('role','heading');
    question.setAttribute('aria-level','3');
    host.querySelector('.feedback').setAttribute('role','status');
    function updateNext() {
      const counter=question.querySelector('small');
      if (counter&&spokenText(counter)===Lab.fmt(Lab.UI.q,{n:quiz.length,t:quiz.length})) {
        next.textContent=L(seeResult);
      }
    }
    Lab.onLang(updateNext);
    host.addEventListener('click',event=>{
      if (event.target.closest('.opt')) {
        updateNext();
        next.focus();
      }
      if (event.target===next) question.focus();
    });
    start.onclick=()=>{
      host.hidden=false;
      start.hidden=true;
      question.focus();
    };
  }

  Lab.ready(()=>{
    const crumb=$('.lab-nav .crumb');
    const preview=Lab.subject?.soon?.find(topic=>topic.id===document.body.dataset.topic);
    if (crumb && preview && !crumb.querySelector('.t')) {
      const separator=document.createElement('span'), title=document.createElement('span');
      separator.className='t';
      separator.append('/ ',title);
      title.dataset.en=preview.en;
      title.dataset.zh=preview.zh;
      crumb.append(separator);
      Lab.onLang(()=>{title.textContent=L(preview);});
    }
    const pageTitle=T('Where Money Comes From: Money, Banks and Central Banks','钱从哪里来：货币、银行与央行');
    Lab.onLang(()=>{
      document.title=L(pageTitle)+' · '+L(Lab.UI.home);
      for (const [selector,label] of [['.lab-theme',Lab.UI.theme],['.lab-voice',T('Read-aloud settings','朗读设置')]]) {
        const button=$(selector);
        if (!button) continue;
        button.title=L(label);
        button.setAttribute('aria-label',L(label));
      }
    });
    const renderers=[market(),museum(),bank(),prices(),rates(),payments(),addReadButtons()];
    all('[data-video]').forEach(button=>{
      const card=button.closest('.movie-card'), title=card.querySelector('h3');
      const close=card.querySelector('.movie-close'), player=card.querySelector('.movie-frame');
      button.onclick=()=>{
        const frame=document.createElement('iframe');
        frame.allow='accelerometer; encrypted-media; picture-in-picture; fullscreen; autoplay';
        frame.allowFullscreen=true;
        frame.src='https://www.youtube-nocookie.com/embed/'+button.dataset.video+'?autoplay=1&playsinline=1&hl='+L(T('en','zh-CN'));
        frame.referrerPolicy='strict-origin-when-cross-origin';
        frame.title=spokenText(title);frame.tabIndex=0;
        player.append(frame);
        button.hidden=true;
        close.hidden=false;
        close.focus();
      };
      close.onclick=()=>{
        player.replaceChildren();
        button.hidden=false;
        close.hidden=true;
        button.focus();
      };
    });
    Lab.onLang(()=>{
      renderers.forEach(render=>render());
      all('[data-zh-aria-label]').forEach(el=>{
        if (!el.dataset.enAriaLabel) el.dataset.enAriaLabel=el.getAttribute('aria-label');
        el.setAttribute('aria-label',L(T(el.dataset.enAriaLabel,el.dataset.zhAriaLabel)));
      });
      all('.movie-frame iframe').forEach(frame=>{
        frame.title=spokenText(frame.closest('.movie-card').querySelector('h3'));
      });
    });
    startQuiz();
    registerPool();
  });
})();
