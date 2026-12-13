(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const pair = (en,zh) => ({en,zh});
const L = Lab.L;
// World Bank WDI, WDICSV.csv, 2022. Columns here are GHED, PVTD, EHEX (SH.XPD.*.CH.ZS).
const records = [
  {name:pair('India','印度'), raw:[40.3965683,58.46108627,1.14235365]},
  {name:pair('Japan','日本'), raw:[86.02036285,13.97963047,0]}
];
const values = records.map(r => r.raw.map(x => Math.round(x * 100)));
const colors = ['gov','priv','ext'];
const names = [pair('Domestic government','国内政府'),pair('Domestic private','国内私人'),pair('External','境外')];
const measures = [
  pair('Government share · full scale','政府占比 · 完整刻度'),
  pair('Private share · full scale','私人占比 · 完整刻度'),
  pair('External share · full scale','境外占比 · 完整刻度')
];
const reasons = [
  pair('In Japan, government funds cover more than four in five tiles. In India, they cover about two in five.','在日本，政府资金平均每五格占四格多。在印度，平均每五格占两格左右。'),
  pair('India’s private share is higher. The stripes include household payments, voluntary insurance and company funds.','印度的私人资金占比较高。斜纹部分包括家庭自付、自愿健康保险保费和企业出资。'),
  pair('India reports a small share from abroad. Japan reports zero. Look at the dotted end of India’s strip.','印度有一小部分资金来自境外。日本记录为零。留意印度长条末端的点纹。')
];
const copy = {
  minus:pair('Zoom out one step','调低一档放大倍数'), plus:pair('Zoom in one step','调高一档放大倍数'),
  resetChart:pair('Reset the strips','重置灯带'),resetVisit:pair('Reset the visit','重置就诊模拟'),
  english:pair('English','切换到英语'),chinese:pair('Chinese','中文'),
  lift:pair('Lift private layer','抬起私人资金层'), lower:pair('Return private layer','放回私人资金层'),
  up:pair('The stripes moved up. Their width still counts toward the total.','斜纹层已上移。这一段的宽度仍计入总数。'),
  down:pair('Each tile is 1% of one country’s spending. Try 50× to see the dotted tip.','每格占本国这项支出的 1%。放大到 50 倍，看看末端的点纹。'),
  zoomed:pair('The inset enlarges the right edge. The city strips and ruler still cover the full 100%.','放大图只显示右端。灯带和标尺仍显示从 0 到 100% 的完整范围。'),
  last:pair('India’s dotted tip spans 1.14 of the last two tiles. Japan’s last two are entirely private.','印度最后两格中，点纹占了 1.14 格。日本最后两格全是私人资金。'),
  view:pair('View','显示范围'),
  round:pair('Round India to whole tiles','把印度的数据取整'), restore:pair('Use two decimals','恢复两位小数'),
  normal:pair('40.40 + 58.46 + 1.14 = 100.00. The three sources cover the whole strip.','40.40 + 58.46 + 1.14 = 100.00。三种来源合起来正好一百格。'),
  rounded:pair('40 + 58 + 1 = 99. Each share rounds down here. The three pieces we dropped make one tile together.','40 + 58 + 1 = 99。这三项四舍五入时都舍去了小数。把舍去的三小块拼起来，恰好是一格。'),
  before:pair('Move a coin from one payer to the other. The same clinic receives all ten.','拖动滑块，改变双方各付多少。十枚硬币都交给同一家诊所。'),
  after:pair('Owner unknown. Even if one payer covers the whole bill, the bill cannot establish ownership.','归属未知。即使一方付清十枚硬币，也无法从账单看出诊所归谁。'),
  double:pair('Double the budget','把总额翻一番'), halve:pair('Back to ten coins','恢复到十枚硬币'),
  total:pair('Total','总额'),
  photo:pair('An older man walks with a stick toward a health center in Tamil Nadu, India.','在印度泰米尔纳德邦，一位老人拄着手杖走向卫生中心。'),
  film:pair('WHO · 2023 Universal Health Coverage Global Monitoring Report','世界卫生组织 · 2023 年全民健康覆盖全球监测报告'),
  family:pair('Family','家庭'), government:pair('Government','政府'),
};
const pct = hundredths => (hundredths/100).toFixed(2)+'%';
let focus = 0, raised = false, rounding = false, owner = false, doubled = false;
const zoom = $('#zoom'), payment = $('#payment'), scene = $('.night');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mark = (node, state) => node.setAttribute('aria-pressed',String(state));
const set = (selector, value) => { $(selector).textContent = L(value); };
const notes = [0,0];
const notesLabel = (i) => pair(records[i].name.en+' · Mark a source',records[i].name.zh+' · 标记一种来源');
const notesText = (i) => pair(records[i].name.en+' · My observation',records[i].name.zh+' · 我的观察');

// Draw the two small evening scenes once. Their windows are decorative, never data marks.
function skyline(id,japan){
  const windows = (x,y,w,h,d) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+d+'"/><rect x="'+(x+3)+'" y="'+(y+3)+'" width="'+(w-5)+'" height="'+(h-6)+'" fill="url(#win'+id+')"/>';
  const buildings = Array.from({length:41},(_,i)=>{
    let w=13+(i*17)%16,h=10+((japan?29:13)*i+id*17)%(japan?44:27);
    return windows(i*21-20,94-h,w,h,i%2?'#173349':'#1d4057');
  }).join('');
  const landmark = japan ?
    '<g transform="translate(495 3)" stroke="#ffac7e" stroke-width="2.6" fill="none"><path d="M0 0v26M-5 29h10M-3 29Q-5 67-22 90M3 29Q5 67 22 90M-12 66H12M-16 76Q0 63 16 76M-8 54l17 10M-9 64 8 54M-5 36l11 14M-6 50 5 36"/><path stroke="#fff0cd" d="M0 9v8M-8 52H8M-9 56H9M-6 31H6"/><circle cy="1" r="1.5" fill="#fff1bf"/></g>' :
    '<g transform="translate(312 0)" fill="#123046"><path d="M-60 94V69h24V56h18q-13-17 18-33 31 16 18 33h18v13h24v25z"/><path d="M0 15v14M-22 55h44" stroke="#ffcc84" stroke-width="2"/>'+[-43,43].map(x=>'<path transform="translate('+x+' 13)" d="M-7 60V41h-3L0 29l10 12H7v19z"/><rect x="'+(x-5)+'" y="58" width="10" height="13" fill="url(#win0)"/>').join('')+
    [-28,-14,0,14,28].map(x=>'<path transform="translate('+x+' 67)" d="M-4 16V4Q0-5 4 4V16" fill="#fbb576"/>').join('')+'</g>';
  const transport = japan ? '<path d="M-64 0h89q12 0 19 9H-64z" fill="#d9f4f8"/><path d="M-63 4h96" stroke="#397187" stroke-width="3" stroke-dasharray="7 2"/>' :
    '<rect x="-12" y="-3" width="32" height="12" rx="3" fill="#ffac67"/><path d="M-9 1h28" stroke="#1b5366" stroke-dasharray="5 2" stroke-width="4"/><circle cx="-5" cy="10" r="3" fill="#0b2033"/><circle cx="14" cy="10" r="3" fill="#0b2033"/>';
  return `<svg viewBox="0 0 840 100" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="sky${id}" x2="0" y2="1"><stop stop-color="#517ead" stop-opacity="0"/><stop offset=".73" stop-color="${japan?'#eb9c99':'#ffb971'}" stop-opacity=".78"/><stop offset="1" stop-color="#f7b991"/></linearGradient>
      <pattern id="win${id}" patternUnits="userSpaceOnUse" width="12" height="11"><path d="M1 2h3v3H1zM7 7h3v3H7z" fill="#ffe2a1"/><path d="M6 1h3v3H6z" fill="#9ad2e4"/></pattern>
      <linearGradient id="fade${id}"><stop stop-color="white" stop-opacity="0"/><stop offset=".26" stop-color="white"/><stop offset=".73" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <mask id="edge${id}"><rect width="840" height="100" fill="url(#fade${id})"/></mask>
    </defs>
    <g mask="url(#edge${id})">
      <rect width="840" height="98" fill="url(#sky${id})"/>
      <g class="stars" fill="#ffedc4">${Array.from({length:22},(_,i)=>'<circle cx="'+(160+(i*139)%520)+'" cy="'+(6+(i*11)%38)+'" r="'+(i%3?.8:1.4)+'"/>').join('')}</g>
      <circle cx="${japan?350:520}" cy="36" r="26" fill="#fff4b82b"/>
      <circle cx="${japan?350:520}" cy="36" r="18" fill="#ffedb7"/>
      <path d="M0 69Q90 42 148 62T290 57L340 70 400 47 470 66 524 52 608 68Q690 31 840 73V100H0Z" fill="#54637e"/>
      ${japan?'<path d="M314 75 414 20l16 1 77 54" fill="#727b91"/><path d="m377 40 37-20 16 1 28 20-19-6-5 6-16-9-8 7-7-5z" fill="#ffeadd"/>':''}
      ${buildings}${landmark}
      <path d="M0 91h840v10H0z" fill="#092637"/><path d="M0 90h840" stroke="#8bafc1"/>
      <g transform="translate(420 80)"><g class="transit">${transport}</g></g>
    </g></svg>`;
}
function build(){
  all('.sky').forEach((sky,i)=>sky.innerHTML=skyline(i,!!i));
  all('tbody tr').forEach((tr,k)=>values.forEach(v=>{
    const cell = tr.insertCell();
    cell.dataset.readLive='';
    cell.textContent=pct(k===3?v.reduce((a,b)=>a+b):v[k]);
  }));
  records.forEach((r,i)=>{
    const host=document.createElement('div');
    host.innerHTML=`<label for="select${i}"></label><select id="select${i}"><option></option><option></option><option></option></select><div class="smallstrip" aria-hidden="true"></div><label for="note${i}"></label><textarea rows="3" maxlength="600" id="note${i}"></textarea>`;
    $('#annotations').append(host);
    host.querySelector('select').onchange=e=>{notes[i]=e.target.selectedIndex; drawNotes();};
  });
  all('.bed,.smallstrip').forEach(el=>el.innerHTML=colors.map(c=>'<div class="slab '+c+'"></div>').join(''));
  $('.tokens').innerHTML='<i></i>'.repeat(20);
  $('#payment').value=6;
  for(let j=0;j<10;j++){
    $('.route svg').insertAdjacentHTML('beforeend','<g class="coin"><circle r="7.2" stroke-width="1.4"/><path fill="none" stroke-width="2.2" stroke-linecap="round"/></g>');
  }
}
function drawStrip(el,i,z,selected){
  const data=values[i];
  let start=0;
  [...el.children].forEach((piece,k)=>{
    const end=start+data[k];
    const left=Math.max(0,100-(100-start/100)*z);
    const right=Math.max(0,100-(100-end/100)*z);
    piece.style.left=left+'%';
    piece.style.width=(right-left)+'%';
    piece.hidden=right<=left;
    piece.classList.toggle('hot',selected===k);
    start=end;
  });
  el.style.setProperty('--unit',z+'%');
}
function drawNotes(){
  all('.smallstrip').forEach((strip,i)=>{
    drawStrip(strip,i,1,notes[i]);
    strip.classList.toggle('zero',values[i][notes[i]]===0);
    const sel=$('#select'+i);
    sel.selectedIndex=notes[i];
    [...sel.options].forEach((o,k)=>o.textContent=L(names[k])+' · '+pct(values[i][k]));
    set('[for=select'+i+']',notesLabel(i));
    set('[for=note'+i+']',notesText(i));
  });
}
function lens(){
  const z=Number(zoom.value);
  $('#factor').textContent=z+'×';
  $('#minus').setAttribute('aria-disabled',String(z===1));
  $('#plus').setAttribute('aria-disabled',String(z===50));
  const start=100-100/z;
  const format=x=>Number(x.toFixed(2))+'%';
  $('#inset').hidden=z===1;
  all('#inset .ticks span').forEach((tick,i)=>{
    tick.textContent=format(start+25*i/z);
  });
  scene.style.setProperty('--window',100/z+'%');
  scene.classList.toggle('zoomed',z>1);
  all('#inset .bed').forEach((el,i)=>drawStrip(el,i,z,focus));
  scene.classList.toggle('lifted',raised);
  set('#lift',raised?copy.lower:copy.lift);
  mark($('#lift'),raised);
  const windowText=L(copy.view)+' '+format(start)+' – 100%';
  zoom.setAttribute('aria-valuetext',z+'× · '+windowText);
  $('#view').textContent=windowText;
  const explanation=z===1?copy.down:z===50?copy.last:copy.zoomed;
  if($('#hint').textContent!==L(explanation)) set('#hint',explanation);
  $('#layerNote').hidden=!raised;
  if(raised && $('#layerNote').textContent!==L(copy.up)) set('#layerNote',copy.up);
}
function paint(){
  scene.dataset.source=focus;
  all('.sources button').forEach((b,k)=>mark(b,k===focus));
  all('tbody tr').forEach((row,k)=>row.classList.toggle('chosen',focus===k));
  all('.strip .bed').forEach((el,i)=>drawStrip(el,i,1,focus));
  let a=values[0][focus],b=values[1][focus];
  const gap=Math.abs(a-b);
  all('.value').forEach((el,i)=>{
    el.textContent=pct(values[i][focus]);
    el.setAttribute('aria-label',L(names[focus])+' '+el.textContent);
  });
  $('#distance').textContent=(gap/100).toFixed(2);
  $('.gap').style.left=pct(Math.min(a,b));
  $('.gap').style.width=pct(gap);
  all('.ruler i').forEach((i,k)=>i.style.left=pct(values[k][focus]));
  set('#measure',measures[focus]);
  set('#reason',reasons[focus]);
  lens();
}
function initial(replay){
  focus=0;raised=false;zoom.value=1;rounding=false;round();
  scene.classList.remove('play');
  paint();
  if(replay && !reduced.matches && !Lab.collectAll){
    void scene.offsetWidth;
    scene.classList.add('play');
  }
}
function drawBill(){
  const gov=Number(payment.value);
  $('#split').textContent=gov+' / 10';
  const bill=L(copy.government)+' '+gov+'  +  '+L(copy.family)+' '+(10-gov)+'  =  10';
  $('#bill').textContent=bill;
  payment.setAttribute('aria-valuetext',bill);
  all('.coin').forEach((g,j)=>{
    const top=j<gov;
    g.style.transform='translate('+(89+16*(top?j:j-gov))+'px,'+(top?29:123)+'px)';
    const circle=g.firstElementChild;
    circle.setAttribute('fill',top?'#65ebcd':'#ffc17a');
    circle.setAttribute('stroke',top?'#0f5366':'#7c4426');
    const path=g.lastElementChild;
    path.setAttribute('stroke',top?'#0f5366':'#7c4426');
    path.setAttribute('d',top?'M-3 0h6':'M-2 3l4-6');
  });
  $('.route').classList.toggle('show-owner',owner);
  mark($('#owner'),owner);
  set('#verdict',owner?copy.after:copy.before);
}
function round(){
  set('#round',rounding?copy.restore:copy.round);
  set('#roundnote',rounding?copy.rounded:copy.normal);
  mark($('#round'),rounding);
  $('.fractions').hidden=!rounding;
}
function drawBudget(){
  const n=doubled?20:10;
  all('.tokens i').forEach((coin,k)=>{
    coin.hidden=k>=n;
    coin.classList.toggle('public',k%10<4);
  });
  $('#amount').textContent=L(copy.government)+' '+(n*0.4)+' / '+L(copy.total)+' '+n+' = 40%';
  set('#double',doubled?copy.halve:copy.double);
  mark($('#double'),doubled);
}

// Questions and choices are shuffled by Lab.quiz.
const q = (question,options,explain) => ({q:question,options,answer:0,explain});
const quiz = [
 q(pair('What does one tile represent at 1×?','在原图中，一格代表什么？'),[
  pair('1% of that country’s current health spending','本国经常性卫生支出的 1%'),
  pair('The same number of dollars in each country','两国相同的美元金额'),
  pair('1% of the country’s population','本国人口的 1%')],
  pair('Each strip divides a different national spending total into 100 parts.','每条图都把本国这项支出的总额分成一百份。')),
 q(pair('Which pair compares the same source, year and type of total?','哪组数据的来源类别、年份和分母类型都一致？'),[
  pair('Government shares of current health spending in both countries in 2022','两国政府资金占各自 2022 年经常性卫生支出的比例'),
  pair('One country’s 2022 share and the other’s 2019 share','一国 2022 年的占比和另一国 2019 年的占比'),
  pair('Government health spending as a share of GDP versus a share of health spending','政府卫生支出占 GDP 的比例和占卫生支出的比例')],
  pair('Matching definitions and dates lets us compare funding mixes. The amounts can still differ.','年份相同、统计口径一致，才能这样比较资金构成。实际金额仍可能不同。')),
 q(pair('Which payment belongs to domestic private funding?','哪笔钱属于国内私人资金？'),[
  pair('A family pays a clinic directly','家庭直接付给诊所的钱'),
  pair('A social health insurance contribution','社会医疗保险缴费'),
  pair('A health grant from abroad','境外捐助的卫生资金')],
  pair('Direct household payments are private. Social insurance contributions count as public in these data.','家庭直接付费属于私人资金。这里的社会医疗保险缴费计入政府资金。')),
 q(pair('A ministry distributes a health grant from abroad. How is it classified?','政府部门分配一笔境外卫生捐款。它算哪类资金？'),[
  pair('External','境外资金'),pair('Domestic government','国内政府资金'),pair('Domestic private','国内私人资金')],
  pair('The original source was outside the country. The distributor does not change that origin.','这笔资金来自境外。负责分配的机构不会改变资金来源。')),
 q(pair('How far apart are the government shares of 86.02% and 40.40%?','政府资金占比分别为 86.02% 和 40.40%，相差多少？'),[
  pair('45.62 percentage points','45.62 个百分点'),pair('45.62% more money','多花了 45.62% 的钱'),pair('126.42 percentage points','126.42 个百分点')],
  pair('Subtract the smaller share from the larger one. The gap compares shares, without giving either amount.','用较大的占比减去较小的占比。差值描述占比，无法给出金额。')),
 q(pair('India’s rounded shares add to 99 tiles. Why is the total one tile short?','印度的三项占比取整后共 99 格。为什么合计少了一格？'),[
  pair('Rounding removed several fractions','各项取整时舍去了小数'),pair('A fourth source is missing','漏算了第四种来源'),pair('One clinic received nothing','有一家诊所没收到钱')],
  pair('The discarded fractions are 0.40, 0.46 and 0.14. Together they make one tile.','舍去的部分为 0.40、0.46 和 0.14。加起来正好是一格。')),
 q(pair('A government pays for a patient’s visit in full. What could establish who owns the clinic?','政府为一名病人付清了就诊费用。什么资料能查明诊所归属？'),[
  pair('The clinic’s ownership records','诊所的产权登记资料'),pair('The payment amount','付款金额'),pair('The national government funding share','全国政府资金占比')],
  pair('A public payer can pay a private provider. Ownership needs separate evidence.','政府可以向私立机构购买服务。判断归属要另找证据。')),
 q(pair('Which conclusion fits both strips?','哪项结论符合这两条图？'),[
  pair('Both countries used government and private funds for health in 2022.','2022 年，两国的卫生支出都有政府和私人资金参与。'),
  pair('We can calculate each country’s total output.','可以算出两国各自的总产出。'),
  pair('We know the share of privately owned hospitals.','可以知道私立医院的数量占比。')],
  pair('Health funding shows one aspect of a mixed economy. National production and hospital ownership need other records.','卫生资金只反映混合经济的一个方面。全国生产和医院归属都要另查资料。'))
];
const rows=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
function register(){
  const texts=all('main [data-zh],.lab-footer [data-zh],.lab-nav [data-zh]').map(el=>pair(el.dataset.en??el.textContent,el.dataset.zh));
  const ui=Lab.UI;
  const feedback=[ui.right,ui.nextQ,ui.again,...quiz.map(item=>pair(ui.wrong.en+item.options[0].en,ui.wrong.zh+item.options[0].zh))];
  const fill=(item,key,n)=>pair(...['en','zh'].map(lang=>item[lang].replace(key,n).replace('{t}',quiz.length)));
  for(let i=0;i<=quiz.length;i++){
    if(i)feedback.push(fill(ui.q,'{n}',i));
    feedback.push(fill(ui.done,'{s}',i));
  }
  const bank=quiz.flatMap(item=>[item.q,...item.options,item.explain]);
  const caption=$('.visit-grid figcaption p').dataset, credit=$('.credit a').dataset;
  const joined=lang=>caption[lang]+' '+credit[lang]+' CC BY 2.0';
  const fixed=[...texts,pair(joined('en'),joined('zh')),...Object.values(copy),...measures,...reasons,...names,...feedback,
    ...['0%','25%','40%','50%','75%','100%','0.40','0.46','0.14'].map(v=>pair(v,v)),
    ...records.flatMap((r,i)=>[r.name,notesLabel(i),notesText(i)]),pair('CC BY 2.0','CC BY 2.0')];
  Lab.readAll(()=>rows(fixed));
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(rows(bank));
}
Lab.ready(()=>{
  build();
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  const question=$('#quiz .qtext');
  question.tabIndex=-1;
  $('#quiz .qnext').addEventListener('click',()=>question.focus());
  register();
  all('.sources button').forEach((b,k)=>b.onclick=()=>{
    scene.classList.remove('play');
    focus=k;zoom.value=k===2?50:1;raised=false;paint();
  });
  $('#lift').onclick=()=>{scene.classList.remove('play');raised=!raised;lens();};
  $('#reset').onclick=()=>initial(false);
  $('#replay').onclick=()=>initial(true);
  for(const [id,step] of [['#minus',-1],['#plus',1]]){
    $(id).onclick=()=>{
      if($(id).getAttribute('aria-disabled')==='true')return;
      zoom.stepUp(step);
      zoom.dispatchEvent(new Event('input'));
    };
  }
  $('#round').onclick=()=>{rounding=!rounding;round();};
  $('#double').onclick=()=>{doubled=!doubled;drawBudget();};
  $('#owner').onclick=()=>{owner=!owner;drawBill();};
  $('#again').onclick=()=>{owner=false;payment.value=6;drawBill();};
  for(const control of [zoom,payment]){
    const update=control===zoom?()=>{scene.classList.remove('play');lens();}:drawBill;
    let drag=null;
    function cancel(){
      if(!drag)return;
      control.value=drag.value;
      drag=null;
      update();
    }
    control.addEventListener('pointerdown',e=>{
      if((e.isTrusted && !e.isPrimary) || e.button!==0)return;
      drag={id:e.pointerId,value:control.value};
      if(e.isTrusted && !control.hasPointerCapture(e.pointerId))control.setPointerCapture(e.pointerId);
    });
    control.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null;});
    for(const type of ['pointercancel','lostpointercapture']){
      control.addEventListener(type,e=>{if(drag?.id===e.pointerId)cancel();});
    }
    window.addEventListener('blur',cancel);
    control.oninput=update;
  }
  $('#filmBtn').onclick=()=>{
    const iframe=document.createElement('iframe');
    iframe.title=L(copy.film);
    iframe.allow='autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen=true;
    iframe.referrerPolicy='strict-origin-when-cross-origin';
    iframe.src='https://www.youtube.com/embed/ioLM2zwo-4s?autoplay=1';
    $('#player').replaceChildren(iframe);$('#filmBtn').hidden=true;iframe.focus();
  };
  $('.film').ontoggle=()=>{if(!$('.film').open){$('#player').replaceChildren();$('#filmBtn').hidden=false;}};
  Lab.onLang(()=>{
    document.title=$('h1').textContent+' · '+L(Lab.UI.home);
    for(const [selector,t] of [
      ['#minus',copy.minus],['#plus',copy.plus],['#reset',copy.resetChart],['#again',copy.resetVisit],
      ['[data-lang=en]',copy.english],['[data-lang=zh]',copy.chinese],
      ['.lab-nav .home',Lab.UI.home],['.lab-nav .crumb a',Lab.subject]
    ]){
      if($(selector) && t)$(selector).setAttribute('aria-label',L(t));
    }
    paint();drawNotes();round();drawBill();drawBudget();
    $('.visit-grid img').alt=L(copy.photo);
    if($('#player iframe')) $('#player iframe').title=L(copy.film);
    const footer=$('.lab-footer > p');
    if(footer) footer.textContent=$('#standards').textContent;
  });
  initial(true);
});
})();
