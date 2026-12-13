(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const set = (selector, value) => { $(selector).textContent = value; };
  const pair = (en, zh = en) => ({en, zh});
  const L = Lab.L;
  const km = x => x.toLocaleString('en-US',{maximumFractionDigits:1});
  const distance = x => km(x) + L(pair(' km',' 千米'));
  const planets = {
    u:{name:pair('Uranus','天王星'),width:51118},
    n:{name:pair('Neptune','海王星'),width:49528},
    e:{name:pair('Earth','地球'),width:12756}
  };
  // Use the bilingual alignment line once, in the shared footer's textbook slot.
  const textbook = document.querySelector('.lab-footer > p');
  if (textbook) textbook.replaceWith($('#alignment'));
  const words = {
    tie:pair('One digit hides the difference. Both widths fit the same 10,000 km band.','只保留一位，差别就消失了。两个直径落在同一个宽 10,000 千米的区间里。'),
    split:pair('Two digits separate them. Only the Uranus band includes 50,500 km.','保留两位就能区分。只有天王星的区间包含 50,500 千米。'),
    narrow:pair('Each band now spans 100 km or less. Magnify one below to see both edges.','每条色带现在最多宽 100 千米。到下方放大其中一个区间，看清两个端点。'),
    replay:pair('Replay','重播'), stop:pair('Stop','停止'),
    lower:pair('The lower edge belongs to the band. A halfway value rounds up to the center.','左端点属于这个区间。它正好在两格中间，向上舍入到色带中心。'),
    upper:pair('The upper edge belongs to the next band. A halfway value rounds up again.','右端点属于右边的区间。它也在两格中间，要向上舍入。'),
    inside:pair('Inside the band, every diameter gives the center label.','区间内的每个直径都舍入到色带中心的数。'),
    outside:pair('Outside the band, the neighboring label is closer.','出了色带，旁边那一格的数更近。'),
    near:pair('Neptune is 28 km above the lower edge. Try 49,499 km to cross it.','海王星的公布值比左端点大 28 千米。试着移到 49,499 千米，越过左端点。'),
    normalized:pair('The powers match. With one digit before the point, this is scientific notation.','指数已对齐。小数点前只有一位非零数字，符合科学记数法的要求。'),
    shift:pair('The value is still 49,528 km. Move left until the coefficient is less than ten.','数值仍是 49,528 千米。向左移，直到系数小于 10。'),
    earth:pair('The quotient counts Earth diameters. Use the zoom to compare the two right edges.','商表示相当于几个地球直径。在放大图里对比两排的右端点。'),
    ratio:pair('The quotient compares one ice giant with the other. Swap planets to reverse the division.','商表示两颗冰巨星的直径之比。切换行星，看看两个数交换位置后的商。'),
    digit:pair('Digits to keep','保留有效数字位数'), main:pair('Planet to measure','要测量的行星'),
    unit:pair('Ruler unit','用作单位的直径'), lens:pair('Band to magnify','选择要放大的区间'),
    clouds:pair('Bright streaks of cloud beside Neptune’s Great Dark Spot','海王星大暗斑旁有几条明亮的云带'),
    four:pair('4 Earths','4 个地球'),
    current:pair('Read current numbers','朗读当前数据'),
    silent:pair('Voice unavailable. You can still explore the numbers above.','暂时无法朗读。你可以继续查看上面的数据。')
  };
  const state = {digits:1,lens:'n',giant:'u',earth:true};
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function selected(group,index){
    [...group.children].forEach((b,i) => b.setAttribute('aria-pressed',i===index));
  }
  function choices(selector, label, change){
    all(selector).forEach(group => {
      group.setAttribute('role','group');
      Lab.onLang(() => group.setAttribute('aria-label',L(label)));
      [...group.children].forEach((button,i) => button.onclick = () => change(i));
    });
  }

  // All inputs are positive. In these bands, the last retained place is 10^(5-d) km.
  function band(key) {
    const step = 10 ** (5-state.digits);
    const center = Math.round(planets[key].width/step)*step;
    const lower = center-step/2, upper = center+step/2;
    return {step, center, lower, upper, label:(center/10000).toFixed(state.digits-1)+' × 10⁴',
      interval:km(lower)+' ≤ x < '+km(upper)};
  }
  function drawRuler(){
    const d = state.digits, u = band('u'), n = band('n');
    const [min,max] = d===1 ? [44000,56000] : [49000,52000];
    const position = x => (x-min)*100/(max-min)+'%';
    all('.digits').forEach(group => {
      selected(group,d-1);
      [...group.children].forEach((b,i) => b.setAttribute('aria-label',L(pair(
        'Keep '+(i+1)+(i?' significant digits':' significant digit'),'保留 '+(i+1)+' 位有效数字'))));
    });
    for (const [key,v] of [['u',u],['n',n]]){
      const [coefficient,power]=v.label.split(' × ');
      const last=document.createElement('span');
      last.className='last';
      last.textContent=coefficient.slice(-1);
      $('#'+key+'Label').replaceChildren(coefficient.slice(0,-1),last,' × '+power);
      set('#'+key+'Rounded',distance(v.center));
      set('#'+key+'Interval',v.interval);
      const lane = $('.track.'+key+' .lane');
      lane.style.setProperty('--center',position(v.center));
      lane.style.setProperty('--start',position(v.lower));
      lane.style.setProperty('--size',100*v.step/(max-min)+'%');
    }
    set('#sign',u.center===n.center?'=':'>');
    set('#step',distance(u.step));
    set('#reveal',L(d===1 ? pair('Both round to 50,000 km','两个直径都约为 50,000 千米') :
      pair('Difference after rounding · '+distance(u.center-n.center),'近似数之差为 '+distance(u.center-n.center))));
    all('.ticks span').forEach((el,i) => el.textContent=km(min+i*(max-min)/2));
    set('#verdict', L(d===1?words.tie:d===2?words.split:words.narrow));
  }

  const probe = $('#probe');
  function drawProbe(){
    const v=band(state.lens), x=Number(probe.value);
    const to = Math.round(x/v.step)*v.step;
    set('#test',distance(x));
    set('#result',distance(to));
    $('#minus').disabled=x<=+probe.min;
    $('#plus').disabled=x>=+probe.max;
    probe.setAttribute('aria-valuetext',km(x)+L(pair(' kilometers',' 千米')));
    const reason = x===v.lower ? words.lower : x===v.upper ? words.upper :
      x===49528 && state.lens==='n' && state.digits===2 ? words.near :
      to===v.center ? words.inside : words.outside;
    if ($('#edgeReason').dataset.key!==reason.en || $('#edgeReason').dataset.lang!==Lab.lang){
      set('#edgeReason',L(reason));
      Object.assign($('#edgeReason').dataset,{key:reason.en,lang:Lab.lang});
    }
  }
  function drawLens(reset){
    const v = band(state.lens);
    selected($('#lensWorld'),state.lens==='n'?0:1);
    // Whole km for broad bands, tenths for narrow ones. Endpoints remain exactly reachable.
    probe.min=v.center-v.step;
    probe.max=v.center+v.step;
    probe.step=v.step<10?0.1:1;
    for (const [id,sign,action] of [['#minus','−',pair('Decrease by','减少')],['#plus','+',pair('Increase by','增加')]]){
      set(id,sign+distance(+probe.step));
      $(id).setAttribute('aria-label',L(action)+' '+probe.step+L(pair(' kilometers',' 千米')));
    }
    if(reset) probe.value=planets[state.lens].width;
    set('#target',v.interval);
    set('.bounds span',km(v.lower));
    set('.bounds span+span',km(v.upper));
    drawProbe();
  }
  let timer=0;
  function stop(){
    clearTimeout(timer);
    timer=0;
    $('.observatory').classList.remove('running');
    set('#play',L(words.replay));
  }
  function precision(d){
    stop();
    state.digits=d;
    drawRuler();
    drawLens(true);
  }
  function start(){
    state.lens='n';
    precision(1);
    const box=$('.observatory');
    void box.offsetWidth;
    box.classList.add('running');
    set('#play',L(words.stop));
    timer=setTimeout(()=>precision(2),motion.matches?1500:2800);
  }
  $('#play').onclick=()=>timer?stop():start();
  $('#home').onclick=()=>{state.lens='n';precision(1);};
  $('#near').onclick=()=>{state.lens='n';precision(2);};
  choices('.digits',words.digit,i=>precision(i+1));
  choices('#lensWorld',words.lens,i=>{stop();state.lens=i?'u':'n';drawLens(true);});
  $('#reference').onclick=()=>{stop();drawLens(true);};
  $('#minus').onclick=()=>{stop();probe.stepDown();drawProbe();};
  $('#plus').onclick=()=>{stop();probe.stepUp();drawProbe();};
  for (const [selector,edge] of [['#low','lower'],['#high','upper']]){
    $(selector).onclick=()=>{stop();probe.value=band(state.lens)[edge];drawProbe();};
  }
  motion.addEventListener('change',()=>{if(motion.matches)stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});

  // Own the whole pointer gesture. Native range inputs still provide keyboard and AT access.
  // Escape, scrolling, capture loss and window blur all roll back the same snapshot.
  let drag=null;
  function finishDrag(commit=false){
    if(!drag)return;
    const {surface,id,input,initial,render}=drag;
    drag=null;
    if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
    if(!commit){input.value=initial;render();}
  }
  function slider(input,render,{before=()=>{},strip}={}){
    input.addEventListener('input',()=>{before();render();});
    function bind(surface){
      function move(e){
        if(drag?.id!==e.pointerId || drag.surface!==surface)return;
        const {left,width}=surface.getBoundingClientRect();
        // Thumb centers travel between the 12px insets. The strip spans all five digits.
        const min=+input.min, max=+input.max, step=+input.step;
        const raw=surface===input ? min+(max-min)*(e.clientX-left-12)/(width-24)
          : max*(e.clientX-left)/width;
        const value=Math.max(min,Math.min(max,min+Math.round((raw-min)/step)*step));
        if(+input.value!==value){input.value=value;render();}
      }
      surface.addEventListener('pointerdown',e=>{
        if(!e.isPrimary||e.button!==0||drag)return;
        e.preventDefault();
        before();
        input.focus({preventScroll:true});
        drag={surface,id:e.pointerId,input,initial:input.value,render};
        surface.setPointerCapture(e.pointerId);
        move(e);
      });
      surface.addEventListener('pointermove',move);
      surface.addEventListener('pointerup',e=>{
        if(drag?.id===e.pointerId){move(e);finishDrag(true);}
      });
      for(const type of ['pointercancel','lostpointercapture']){
        surface.addEventListener(type,e=>{if(drag?.id===e.pointerId)finishDrag();});
      }
    }
    bind(input);
    if(strip)bind(strip);
  }
  window.addEventListener('blur',()=>finishDrag());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDrag();});
  document.addEventListener('keydown',e=>{
    if(!drag)return;
    if(e.key==='Escape'){e.preventDefault();finishDrag();}
    if(e.key==='Tab')finishDrag();
  });
  document.addEventListener('pointerdown',e=>{
    if(drag && drag.id!==e.pointerId)finishDrag();
  },true);
  slider(probe,drawProbe,{before:stop});

  const point=$('#point');
  function drawPoint(){
    const slot=+point.value, power=5-slot;
    const digits=String(planets.n.width);
    const front=digits.slice(0,slot)+(power?'.'+digits.slice(slot):'');
    const expression=front+' × 10'+'⁰¹²³⁴'[power]+L(pair(' km',' 千米'));
    $('.decimal').style.setProperty('--slot',slot);
    set('#expression',expression);
    set('#calc',front+'E'+power);
    point.setAttribute('aria-valuetext',L(pair(front+' times ten to the power '+power,front+' 乘以 10 的 '+power+' 次方')));
    set('#format',L(slot===1?words.normalized:words.shift));
    $('#left').disabled=$('#align').disabled=slot===1;
    $('#right').disabled=slot===5;
  }
  slider(point,drawPoint,{strip:$('.strip')});
  for(const [id,move] of Object.entries({left:x=>x-1,right:x=>x+1,align:()=>1,restore:()=>2})){
    $('#'+id).onclick=()=>{point.value=move(+point.value);drawPoint();};
  }

  function drawRatio(){
    const a=state.giant, other=a==='u'?'n':'u', b=state.earth?'e':other;
    const first=planets[a], second=planets[b];
    const w=first.width, unit=second.width, count=state.earth?4:1;
    const total=unit*count, gap=w-total, widest=Math.max(w,total);
    selected($('#giant'),a==='u'?0:1);
    selected($('#unit'),state.earth?0:1);
    set('#other',L(planets[other].name));
    set('#subject',L(first.name));
    set('#referenceName',L(second.name));
    set('#numerator',distance(w));
    set('#total',(count===4?'4 × '+km(unit)+' = ':'')+distance(total));
    // Both cropped bars start at the same coordinate, even when the order reverses.
    const start=widest-2000;
    set('#endTop',L(first.name));
    set('#endBottom',L(state.earth?words.four:second.name));
    set('.endScale span',km(start));
    set('.endScale span+span',km(widest));
    $('.zoom').style.setProperty('--first', (w-start)/20+'%');
    $('.zoom').style.setProperty('--second', (total-start)/20+'%');
    const measure=$('.measure');
    measure.style.setProperty('--top',100*w/widest+'%');
    measure.style.setProperty('--bottom',100*total/widest+'%');
    $('.beam').className='beam '+a;
    $('.copies').innerHTML=('<div class="copy '+b+'"></div>').repeat(count);
    set('#division','('+(w/10000).toFixed(4)+' × 10⁴) ÷ ('+(unit/10000).toFixed(4)+' × 10⁴) ≈ '+(w/unit).toFixed(3));
    const base=state.earth?pair('four Earth diameters','四个地球直径之和'):pair(second.name.en+'’s diameter',second.name.zh+'的直径');
    set('#comparisonText',L(pair(first.name.en+'’s diameter is about '+km(Math.abs(gap))+' km '+(gap>0?'longer':'shorter')+' than '+base.en+'.',
      first.name.zh+'的直径比'+base.zh+'约'+(gap>0?'长':'短')+' '+km(Math.abs(gap))+' 千米。')));
    set('#comparisonReason',L(state.earth?words.earth:words.ratio));
  }
  choices('#giant',words.main,i=>{state.giant=i?'n':'u';drawRatio();});
  choices('#unit',words.unit,i=>{state.earth=!i;drawRatio();});

  $('#ratioReset').onclick=()=>{state.giant='u';state.earth=true;drawRatio();};
  Lab.onLang(()=>{
    if(!Lab.topic)document.title=L(pair('How do we round planet diameters? · Genius Classroom','行星直径怎样舍入？ · 天才课堂'));
    for(const link of all('.lab-nav .home,.lab-nav .crumb a')){
      const label=link.querySelector('span');
      if(label)link.setAttribute('aria-label',label.textContent);
    }
    $('#voyager').alt=L(words.clouds);
    drawRuler();drawLens(false);drawPoint();drawRatio();
    set('#play',L(timer?words.stop:words.replay));
  });
  if(motion.matches || document.hidden)precision(1);
  else start();

  const questions=[
    {
      q:pair('Which pair compares the same kind of width in the same unit?','哪一组比较的是同一种宽度，单位也相同？'),
      options:[pair('Two equatorial diameters in km','两个赤道直径，都用千米'),pair('One radius and one diameter in km','一个半径和一个直径，都用千米'),pair('A diameter in miles and one in km','一个直径用英里，另一个用千米')],
      answer:0,explain:pair('Use the same definition of diameter and convert both measurements to kilometers before comparing.','先统一直径的定义，再把两个数据都换算成千米。')
    },{
      q:pair('Which is standard scientific notation for 51,118 km?','51,118 千米的科学记数法是哪一个？'),
      options:[pair('51.118 × 10³ km','51.118 × 10³ 千米'),pair('5.1118 × 10⁴ km','5.1118 × 10⁴ 千米'),pair('0.51118 × 10⁵ km','0.51118 × 10⁵ 千米')],
      answer:1,explain:pair('All three values agree. Only 5.1118 is at least 1 and less than 10.','三个式子的值相等。只有 5.1118 大于或等于 1 且小于 10。')
    },{
      q:pair('Rewrite 49.528 × 10³ as 4.9528 × 10ⁿ. What is n?','把 49.528 × 10³ 改写成 4.9528 × 10ⁿ。n 是多少？'),
      options:[pair('2'),pair('3'),pair('4'),pair('5')],answer:2,
      explain:pair('Moving the point left divides the coefficient by ten. Raise the exponent from 3 to 4.','小数点左移一位，系数除以 10。指数就要从 3 增加到 4。')
    },{
      q:pair('A calculator shows 1.2756E4 for a diameter in kilometers. How wide is it?','计算器显示直径为 1.2756E4 千米。这个直径是多少？'),
      options:[pair('1,275.6 km','1,275.6 千米'),pair('12,756 km','12,756 千米'),pair('127,560 km','127,560 千米')],answer:1,
      explain:pair('E4 means multiply by 10,000. Move the decimal point four places right.','E4 表示乘以 10,000。把小数点向右移四位。')
    },{
      q:pair('Both diameters round to 5 × 10⁴ km at one digit. What follows?','保留一位有效数字，两个直径都是 5 × 10⁴ 千米。能得出什么结论？'),
      options:[pair('They must be equal.','原数一定相等。'),pair('They differ by exactly 10,000 km.','原数正好相差 10,000 千米。'),pair('Their rounding intervals overlap.','它们的舍入区间有重叠。')],answer:2,
      explain:pair('Both intervals run from 45,000 up to but excluding 55,000 km. Many different widths fit.','两个区间都是从 45,000 千米到不足 55,000 千米。很多不同的直径都符合。')
    },{
      q:pair('Round positive widths to the nearest thousand, with halfway cases going up. Which width rounds to 50,000 km?','正数按四舍五入法精确到千位。哪个直径会得到 50,000 千米？'),
      options:[pair('49,500 km','49,500 千米'),pair('50,500 km','50,500 千米'),pair('49,499 km','49,499 千米')],answer:0,
      explain:pair('Include the lower midpoint, 49,500. The upper midpoint, 50,500, rounds up to 51,000.','下界 49,500 属于这个区间。上界 50,500 要进到 51,000。')
    },{
      q:pair('How many significant digits first separate 51,118 km and 49,528 km?','至少保留几位有效数字，才能区分 51,118 千米和 49,528 千米？'),
      options:[pair('1'),pair('2'),pair('3'),pair('5')],answer:1,
      explain:pair('One digit gives a tie. At two digits the labels are 5.1 × 10⁴ and 5.0 × 10⁴ km.','保留一位时相同。保留两位，分别是 5.1 × 10⁴ 千米和 5.0 × 10⁴ 千米。')
    },{
      q:pair('Neptune’s equatorial diameter is about how many times Earth’s?','海王星的赤道直径约是地球赤道直径的几倍？'),
      options:[pair('0.4'),pair('1'),pair('4'),pair('40')],answer:2,
      explain:pair('The powers of ten cancel. Divide 4.9528 by 1.2756 to get about 3.88.','两个 10⁴ 相消。4.9528 除以 1.2756 约等于 3.88。')
    }
  ];
  const quiz=$('#quiz');
  Lab.quiz(quiz,questions,{count:questions.length});
  const question=$('#quiz .qtext');
  question.tabIndex=-1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  // The shared quiz rebuilds the choices and hides Next after each advance.
  quiz.addEventListener('click',e=>{
    if(e.target.closest('.qnext'))question.focus();
    else if(e.target.closest('.opt') && e.detail===0)$('#quiz .qnext').focus();
  });

  // Read changing data on demand. Never enumerate slider positions in the audio inventory.
  for(const [host,fields] of [
    ['.ruler',['#uLabel','#uRounded','#uInterval','#nLabel','#nRounded','#nInterval','#step','#reveal']],
    ['.lens',['#target','#test','#result']],
    ['.screen',['#expression','#calc']],
    ['.answer',['#subject','#numerator','#referenceName','#total','#division','#comparisonText']]
  ]){
    const b=document.createElement('button');
    b.className='speak readNumbers';
    const message=document.createElement('p');
    message.setAttribute('role','status');
    message.hidden=true;
    $(host).append(b,message);
    const silent=()=>{message.textContent=L(words.silent);message.hidden=false;};
    Lab.onLang(()=>{b.textContent=L(words.current);message.hidden=true;});
    function spoken(s){
      const clone=$(s).cloneNode(true);
      clone.querySelectorAll('rt,rp').forEach(node=>node.remove());
      const prefixes={
        '#uLabel':planets.u.name, '#nLabel':planets.n.name,
        '#step':pair('Rounding step','舍入单位'),
        '#target':planets[state.lens].name,
        '#test':pair('Test diameter','试一试其他直径'), '#result':pair('Rounds to','舍入结果'),
        '#expression':planets.n.name, '#calc':pair('Calculator','计算器写法')
      };
      const prefix=prefixes[s]?L(prefixes[s])+' ':'';
      const value=clone.textContent;
      if(value.includes(' ≤ x < ')){
        const [lo,hi]=value.split(' ≤ x < ');
        return prefix+L(pair('at least '+lo+' but less than '+hi+' kilometers',
          '大于或等于 '+lo+' 千米，小于 '+hi+' 千米'));
      }
      return prefix+value.replace(/ × 10([⁰¹²³⁴])/g,(_,digit)=>{
        const power='⁰¹²³⁴'.indexOf(digit);
        return L(pair(' times ten to the power '+power,' 乘以 10 的 '+power+' 次方'));
      });
    }
    b.onclick=()=>{
      message.hidden=true;
      if(!window.speechSynthesis)return silent();
      const speech=Lab.speak(fields.map(spoken).join(L(pair('. ','。'))));
      if(!speech)return silent();
      speech.addEventListener?.('error',e=>{
        if(!['interrupted','canceled'].includes(e.error))silent();
      },{once:true});
    };
  }
  const rows = pairs => pairs.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]);
  const staticCopy=all('.ice [data-zh],.lab-nav .links [data-zh],#alignment').map(el=>pair(el.dataset.en??el.textContent,el.dataset.zh));
  Lab.readAll(()=>rows([
    ...staticCopy,...Object.values(words),...Object.values(planets).map(p=>p.name),
    ...all('.ice .reading p.math:not([data-zh]),.ice details p.math').filter(p=>!p.children.length).map(p=>pair(p.textContent)),
    ...['1','2','3','4','5','49,528 → 50,000'].map(v=>pair(v)),
    ...[1,0.1].flatMap(step=>['−','+'].map(sign=>pair(sign+step+' km',sign+step+' 千米'))),
    ...all('.ice [data-zh-html]').map(el=>{
      const plain = markup => {
        const doc = document.createElement('div');
        doc.innerHTML = markup;
        return doc.textContent;
      };
      return pair(plain(el.dataset.enHtml),plain(el.dataset.zhHtml));
    })
  ]));
  Lab.readAll(()=>{
    const hidden=all('.ice details:not([open])');
    hidden.forEach(el=>el.open=true);
    try{return Lab.blockTexts?.($('.ice'))??[];}
    finally{hidden.forEach(el=>el.open=false);}
  });
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const ui=Lab.UI;
    const format=(item,values)=>pair(...['en','zh'].map(lang=>item[lang].replace(/\{(\w+)\}/g,(_,k)=>values[k])));
    Lab.registerPool(rows([
      ...questions.flatMap(q=>[q.q,...q.options,q.explain,pair(ui.wrong.en+q.options[q.answer].en,ui.wrong.zh+q.options[q.answer].zh)]),
      ui.nextQ,ui.again,ui.right,
      ...questions.map((_,i)=>format(ui.q,{n:i+1,t:questions.length})),
      ...Array.from({length:questions.length+1},(_,s)=>format(ui.done,{s,t:questions.length}))
    ]));
  }
})();
