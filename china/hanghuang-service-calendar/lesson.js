(() => {
'use strict';
const { $, $$, L } = Lab;
const bank = [];
function words(en, zh) {
  const value = {en, zh};
  bank.push(value);
  return value;
}
const fixed = $$('header.hero [data-zh],main [data-zh]').map(el =>
  [el, words(el.dataset.en ?? el.textContent.trim(), el.dataset.zh)]);
const credit = $('.credit');
const creditParts = fixed.filter(([el]) => el.parentElement === credit).map(([,value]) => value);
const creditLine = words(creditParts.map(part => part.en).join(' '),creditParts.map(part => part.zh).join(' '));
function clips(t) {
  return Lab.paragraphClips && t.length > Lab.readMax(Lab.lang) ? Lab.paragraphClips(t, Lab.lang) : [t];
}
function readable(el, t) {
  el.dataset.readPara = JSON.stringify(clips(t));
}
function put(el, value) {
  const t = L(value);
  el.textContent = t;
  readable(el, t);
}
function live(el, en, zh) {
  const t = L({en, zh});
  el.textContent = t;
  readable(el, t); // data-read-live excludes the changing values from recording.
}
const press = (el,on) => el.setAttribute('aria-pressed',String(on));
const stations = [
  words('Hangzhou East','杭州东'),words('Fuyang','富阳'),words('Tonglu','桐庐'),
  words('Jiande','建德'),words('Qiandaohu','千岛湖'),words('Sanyang','三阳'),
  words('Jixi North','绩溪北'),words('Shexian North','歙县北'),words('Huangshan North','黄山北')
];
const shanghai = words('Shanghai Hongqiao','上海虹桥');
const nanjing = words('Nanjing South','南京南');
const hefei = words('Hefei South','合肥南');
const groups = [
  [shanghai,stations[8],2], [nanjing,stations[8],2], [nanjing,stations[4],1],
  [hefei,stations[4],1], [stations[0],stations[8],5]
].map(([a,b,n]) => ({
  a,b,n, count:words(n + (n===1?' pair':' pairs'), n+' 对'),
  name:words(a.en+' to '+b.en+', '+n+(n===1?' pair':' pairs'),a.zh+'至'+b.zh+'，'+n+' 对')
}));
const opening = groups.reduce((s,g) => s+g.n,0);
const regular = 33;
const extras = {dec:0,jan:0,weekend:1,peak:2};
const dayNotes = {
  dec:words('One row of pairs. The opening plan lasted through January 4.','开通初期只有一排。这个安排持续到 1 月 4 日。'),
  jan:words('Three rows of tiles show that the new timetable lists three times as many regular runs as at opening.','调图后有三排方格，表示日常车次增至开通时的 3 倍。'),
  weekend:words('If the weekend pair ran, 33 regular pairs plus 1 made 34.','如果加开周末线，33 对日常线再加 1 对，共 34 对。'),
  peak:words('If both peak pairs ran, 33 regular pairs plus 2 made 35.','如果加开 2 对高峰线，连同日常线共 35 对。')
};
const play = words('Play','播放'), pause = words('Pause','暂停');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let running = !reduced.matches, inView = true, mode = 'dec';
const januaryPairs = () => regular + extras[mode];
// The crossing illustrates the landscape. Counts represent the chosen schedule.
const panorama = $('.panorama');
const train = $('#express').animate([
  {transform:'translateX(-101%)'}, {transform:'translateX(101cqw)'}
], {duration:10200,iterations:Infinity});
function playback(restart=false) {
  if (restart) train.currentTime = 4800;
  if (running && inView && !document.hidden) train.play(); else train.pause();
  const label = running ? pause : play;
  if ($('#motion').textContent !== L(label)) put($('#motion'),label);
}
function calendar(next) {
  mode = next;
  const total = mode === 'dec' ? opening : januaryPairs();
  press($('#jan'), mode!=='dec');
  for (const id of ['dec','weekend','peak']) press($('#'+id),mode===id);
  live($('#pairs'),total+' pairs',total+' 对');
  live($('#runs'),total*2+' runs',total*2+' 趟');
  put($('#status'),dayNotes[mode]);
  $$('#tally i').forEach((tile,i) => {
    const on = i < total;
    tile.classList.toggle('active',on);
    tile.textContent = on ? (i >= regular ? '+' : '⇄') : '';
    if (i>=regular) tile.hidden = !on;
  });
}
for(let i=0;i<regular+2;i++){
  const tile = document.createElement('i');
  const extra = i>=regular;
  tile.style.gridArea = extra ? (i-regular+1)+' / 12' : (1+Math.floor(i/opening))+' / '+(1+i%opening);
  tile.classList.toggle('extra',extra);
  $('#tally').append(tile);
}
for(const id of Object.keys(dayNotes)){
  $('#'+id).onclick = () => {
    calendar(mode === id && extras[id] ? 'jan' : id);
    passengers();
  };
}
$('#motion').onclick = () => {running=!running; playback();};
$('#replay').onclick = () => {running = true; playback(true);};
$('#reset').onclick = () => {calendar('dec'); passengers(); running = !reduced.matches; playback(true);};
reduced.addEventListener('change',() => { if(reduced.matches){running=false;playback();} });
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  playback();
}).observe(panorama);
document.addEventListener('visibilitychange', () => playback());
playback(true);

const traceNotes = [
  words('This service connects a station on another line to Huangshan North. The strip shows its two endpoints.','这组列车从别的线路开到黄山北。卡片列出它的两个端点。'),
  words('Qiandaohu is partway along the line. One run ends there. The other starts there.','千岛湖站位于线路中段。一趟在这里终到，另一趟从这里始发。'),
  words('These trains run between the two ends of the line. Check a stop list for the stations in between.','这组列车连接线路两端。途中停靠哪些站，要看停站表。')
];
const prompts = [
  words('Select a strip to add its pairs.','点选一张卡片，加入这一组列车。'),
  words('Each tile stands for one selected pair.','每一格代表选中的一对列车。'),
  words('All five groups selected. 2 + 2 + 1 + 1 + 5 = 11.','五组已选齐。2 + 2 + 1 + 1 + 5 = 11。')
];
let selected = new Set([0]), recent = 0;
for(const [index,g] of groups.entries()){
  const button = document.createElement('button');
  button.innerHTML = '<span></span><i aria-hidden="true">⇄</i><span></span><b></b>';
  button.onclick = () => {
    if(selected.has(index)) selected.delete(index); else selected.add(index);
    recent = index;
    receipt();
  };
  $('#strips').append(button);
}
function receipt(){
  let total = 0, lake = 0;
  $$('#strips button').forEach((btn,i) => {
    const g = groups[i];
    const included = selected.has(i);
    press(btn,included);
    if(included) {
      total += g.n;
      if(g.b===stations[4]) lake+=g.n;
    }
  });
  live($('#subtotal'),total+' / 11 pairs · '+total*2+' runs','已选 '+total+' / 11 对 · '+total*2+' 趟');
  const count = n => n + (n===1?' pair':' pairs');
  live($('#split'),'Huangshan North · '+count(total-lake)+' / Qiandaohu · '+count(lake),
    '到黄山北 '+(total-lake)+' 对，到千岛湖 '+lake+' 对');
  $$('#slots i').forEach((el,i) => {
    el.classList.toggle('active', i<total);
    el.textContent = i<total ? '⇄':'';
  });
  put($('#complete'),prompts[!total?0:total===opening?2:1]);
  const g = groups[recent];
  put($('#origin'),g.a);
  put($('#destination'),g.b);
  put($('#connection'),traceNotes[g.a===stations[0]?2:g.b===stations[4]?1:0]);
  $$('#allStations li').forEach((el,i) => el.classList.toggle('ring',stations[i]===g.a||stations[i]===g.b));
}
$('#slots').innerHTML = '<i></i>'.repeat(opening);
$('#gather').onclick = () => {selected=new Set(groups.keys());receipt();};
$('#initial').onclick = () => {selected=new Set([0]);recent=0;receipt();};
$('#clear').onclick = () => {selected.clear();receipt();};

const december = 'https://app.www.gov.cn/govdata/gov/201812/30/433580/article.html';
const january = 'https://app.www.gov.cn/govdata/gov/201901/05/433825/article.html';
const reportA = words('Gov.cn · December 30, 2018 · Xinhua and China Railway (Chinese)','中国政府网 · 2018 年 12 月 30 日 · 新华网、中国铁路');
const reportB = words('Gov.cn · January 5, 2019 · CCTV News (Chinese)','中国政府网 · 2019 年 1 月 5 日 · 央视新闻');
const reports = [
  {
    start:nanjing,end:stations[4],
    title:words('One of the original 11 pairs','最初 11 对中的一对'),
    body:words('The December report lists five groups of trains. It includes one pair from Nanjing South to Qiandaohu. It also describes the plan for January 5.','12 月的报道列出了开通初期的五组列车。其中有南京南到千岛湖的 1 对。报道还预告了 1 月 5 日的调图安排。'),
    caution:words('December 30 was the publication date. Trains had already been running since December 25.','12 月 30 日是报道日期。列车从 12 月 25 日就开始运行了。')
  },{
    start:words('Xi’an North','西安北'),end:words('Hangzhou','杭州'),
    title:words('A new train pair between Xi’an North and Hangzhou','西安北至杭州的一对新车'),
    body:words('Wang Yubo, head of the passenger service section at Xi’an North Station, described a new pair from Xi’an North to Hangzhou. It used the Hangzhou–Huangshan line. A through train can cross onto another line while riders stay aboard.','西安北站客运车间主任王昱博介绍了到杭州的 1 对新车。这对车经过杭黄高铁。列车跨线运行，旅客可以留在车上。'),
    caution:words('The report names Hangzhou but gives no station there. The new pair is an example of service after the change.','报道写了杭州，具体到哪一站没有写。这 1 对是调图后的开行实例。')
  },{
    start:words('Wuhan','武汉'),end:stations[4],
    title:words('A direct train from Wuhan to Qiandaohu','武汉至千岛湖的直达列车'),
    body:words('The January report also describes a first direct high-speed service from Wuhan to Qiandaohu. A direct ride can include stops along the way.','1 月的报道还提到，武汉首次开行直达千岛湖的高铁动车。直达是指不用换车，途中仍可能停站。'),
    caution:words('This is a ride the report confirms. It does not say whether Qiandaohu was the train’s final stop.','报道确认了这段直达行程。它没说千岛湖是不是这趟车的终点。')
  }
];
let reportIndex = 1;
function report(index) {
  reportIndex = index;
  const item = reports[index];
  $$('[data-report]').forEach((b,i) => press(b,i===index));
  put($('#from'),item.start);
  put($('#to'),item.end);
  put($('#headline'),item.title);
  put($('#finding'),item.body);
  put($('#limit'),item.caution);
  put($('#source'),index===0 ? reportA : reportB);
  $('#source').href = index===0 ? december : january;
}
$$('[data-report]').forEach((b,i) => b.onclick = () => report(i));
const alt = words('A white high-speed train beside the yellow strip on the Qiandaohu platform.','一列白色高铁列车停在千岛湖站的站台旁。');
const pic = $('#qiandao');
pic.onerror = () => {pic.hidden = true; $('#photoFallback').hidden = false;};
if(pic.complete && !pic.naturalWidth) pic.onerror();

const average = $('#average');
const scenarios = {
  regular:words('January · regular timetable','调图后 · 日常线'),
  weekend:words('January · regular and weekend','调图后 · 日常线和周末线'),
  peak:words('January · regular and peak','调图后 · 日常线和高峰线')
};
const defaultAverage = Number(average.defaultValue);
const openingAverage = 120;
const largestSchedule = regular + Math.max(...Object.values(extras));
function passengers() {
  const riders = Number(average.value);
  const oldRuns = opening * 2;
  const newRuns = januaryPairs() * 2;
  const before = oldRuns * openingAverage, after = newRuns * riders;
  const max = largestSchedule * 2 * Number(average.max);
  const fmt = n => n.toLocaleString('en-US');
  const delta = after-before;
  const scenario = scenarios[mode] || scenarios.regular;
  if ($('#riderScenario').textContent !== L(scenario)) put($('#riderScenario'),scenario);
  live($('#perRun'),riders+(riders === 1 ? ' rider' : ' riders'),riders+' 人');
  average.setAttribute('aria-valuetext',$('#perRun').textContent);
  live($('#oldTotal'),`${oldRuns} × ${openingAverage} = ${fmt(before)} trips`,`${oldRuns} × ${openingAverage} = ${fmt(before)} 人次`);
  live($('#newTotal'),`${newRuns} × ${riders} = ${fmt(after)} trips`,`${newRuns} × ${riders} = ${fmt(after)} 人次`);
  $('#oldBar').style.width = 100*before/max+'%';
  $('#newBar').style.width = 100*after/max+'%';
  const count = fmt(Math.abs(delta));
  live($('#difference'),delta===0?`Both days total ${fmt(before)} passenger trips.`:count+(delta>0?' more':' fewer')+' trips after the change.',
    delta===0?`两天都是 ${fmt(before)} 人次。`:'调图后'+(delta>0?'多':'少')+'了 '+count+' 人次。');
}
average.oninput = passengers;
function setAverage(value) {
  if (Number(average.value) === value) return;
  average.value = value;
  passengers();
}
$('#same').onclick = () => setAverage(openingAverage);
$('#restore').onclick = () => setAverage(defaultAverage);
// Keep native keyboard/AT input. Pointer moves preview a value until release.
let drag = null;
function previewValue(event) {
  const {left, width} = average.getBoundingClientRect();
  const inset = 12; // half the slider thumb width
  const fraction = Math.max(0, Math.min(1, (event.clientX - left - inset) / (width - 2 * inset)));
  setAverage(Math.round(fraction * Number(average.max)));
}
function cancelDrag(pointerId) {
  if (drag?.id !== pointerId) return;
  const {value} = drag;
  drag = null;
  if (average.hasPointerCapture(pointerId)) average.releasePointerCapture(pointerId);
  setAverage(value);
}
average.addEventListener('pointerdown', event => {
  if (event.button !== 0 || drag) return;
  event.preventDefault();
  average.focus({preventScroll:true});
  drag = {id:event.pointerId,value:Number(average.value)};
  average.setPointerCapture(event.pointerId);
  previewValue(event);
});
average.addEventListener('pointermove', event => {
  if (drag?.id === event.pointerId) previewValue(event);
});
average.addEventListener('pointerup', event => {
  if (drag?.id !== event.pointerId) return;
  previewValue(event);
  drag = null;
});
average.addEventListener('pointercancel', event => cancelDrag(event.pointerId));
average.addEventListener('lostpointercapture', event => cancelDrag(event.pointerId));
average.addEventListener('keydown', event => {
  if (!drag || event.key !== 'Escape') return;
  event.preventDefault();
  cancelDrag(drag.id);
});

// Lab.quiz shuffles both the items and their options.
const quiz = [
  {
    q:words('Which event took place on December 25, 2018?','2018 年 12 月 25 日发生了什么事？'),
    options:[words('The Hangzhou–Huangshan line opened.','杭黄高铁开通。'),words('The 33-pair schedule began.','开始按日常线 33 对运行。'),words('The December 30 report appeared.','12 月 30 日的报道发布。')],
    answer:0,explain:words('The railway opened on December 25. The report came out on December 30.','铁路在 12 月 25 日开通。报道于 12 月 30 日发布。')
  },{
    q:words('A traveler rode on January 4, 2019. Which timetable still applied?','2019 年 1 月 4 日乘车，仍按哪种安排开行？'),
    options:[words('The 33 regular pairs','日常线 33 对'),words('The opening 11 pairs','开通初期 11 对'),words('The peak option with 35 pairs','包括高峰线的 35 对')],
    answer:1,explain:words('January 4 was the final day of the opening plan. The timetable changed on January 5.','1 月 4 日是开通初期安排的最后一天。1 月 5 日才调图。')
  },{
    q:words('Five pairs linked Hangzhou East and Huangshan North. How many one-way runs does that count?','杭州东与黄山北之间安排了 5 对列车。两个方向共多少趟？'),
    options:[words('Five runs','5 趟'),words('Ten runs','10 趟'),words('Twenty runs','20 趟')],
    answer:1,explain:words('Each pair includes one run each way. Five in each direction gives ten runs.','一对列车在两个方向各开一趟。两个方向各 5 趟，共 10 趟。')
  },{
    q:words('Which two opening services ended at Qiandaohu in the December list?','12 月的报道中，开通初期哪两组列车开往千岛湖？'),
    options:[words('From Shanghai Hongqiao and Hangzhou East','上海虹桥和杭州东出发的列车'),words('From Xi’an North and Wuhan','西安北和武汉出发的列车'),words('From Nanjing South and Hefei South','南京南和合肥南出发的列车')],
    answer:2,explain:words('Each had one pair to Qiandaohu. The other nine pairs linked stations to Huangshan North.','南京南、合肥南各有 1 对到千岛湖。其余 9 对的另一端都是黄山北。')
  },{
    q:words('A station appears on the line diagram. How can you tell if a particular train stopped there?','线路图上有一个站。怎样查明某趟车是否停靠？'),
    options:[words('Find the stop list for that train and date.','查当天该车次的停站表。'),words('Count stations on the line.','数一数全线有几站。'),words('Use the total number of pairs.','看全线列车总对数。')],
    answer:0,explain:words('A station list tells us where trains can stop. Each service has its own planned stops.','线路设站说明列车可以在这里停靠。具体停哪几站，要看该车次的安排。')
  },{
    q:words('If only the weekend extra ran in January, how many pairs were planned that day?','调图后，某天只加开周末线。当天共安排多少对？'),
    options:[words('Thirty-three pairs','33 对'),words('Thirty-four pairs','34 对'),words('Thirty-six pairs','36 对')],
    answer:1,explain:words('Add one weekend pair to 33 regular pairs. The two peak pairs were conditional too.','日常线 33 对，加上周末线 1 对。另有 2 对高峰线也按需开行。')
  },{
    q:words('Which detail comes from the January report about Xi’an North?','关于西安北站，1 月的报道提供了哪条信息？'),
    options:[words('Every train stopped at Tonglu.','每趟车都停桐庐。'),words('All seats were taken.','所有座位都坐满了。'),words('A new pair to Hangzhou used this line.','增开到杭州的 1 对列车经由杭黄高铁运行。')],
    answer:2,explain:words('Wang Yubo described a through service. His account gives neither a complete stop list nor passenger totals.','王昱博介绍了跨线列车。报道没有列出全部停站，也没有给出这趟车的乘车人次。')
  },{
    q:words('Which evidence would best test a claim that ridership tripled?','要核实乘车人次是否变为原来的 3 倍，哪项证据最有用？'),
    options:[words('Daily passenger counts using the same rule before and after January 5','1 月 5 日前后按同一口径统计的每日乘车人次'),words('One photograph from a busy platform','一张繁忙站台的照片'),words('The change from 11 to 33 scheduled pairs','计划开行的列车从 11 对变为 33 对')],
    answer:0,explain:words('Trips per train can change. Compare dated passenger records across several similar days.','每趟车的载客人数会变。应选取多个情况相近的日期，对比实际乘车记录。')
  }
];
const resultLabels = [
  words('Correct!','答对了！'),words('Next question','下一题'),words('Play again','再来一轮'),
  ...quiz.map((_,i) => words('Question '+(i+1)+' of '+quiz.length,'第 '+(i+1)+' 题 / 共 '+quiz.length+' 题')),
  ...Array.from({length:quiz.length+1},(_,i) => words('Finished! You got '+i+' of '+quiz.length+' right.','完成！你答对了 '+i+' / '+quiz.length+' 题。')),
  ...quiz.map(q => {
    const a = q.options[q.answer];
    return words('Not quite. Answer: '+a.en,'不对，正确答案：'+a.zh);
  })
];
Lab.quiz($('#quiz'),quiz,{count:quiz.length});
$('#quiz .qtext').tabIndex = -1;
$('#quiz .feedback').setAttribute('role','status');
$('#quiz').addEventListener('click', event => {
  if (event.target.closest('.opt')) $('#quiz .qnext').focus();
  if (event.target.closest('.qnext')) $('#quiz .qtext').focus();
});
const quizLabels = () => {
  const question = $('#quiz .qtext');
  const counter = question.firstElementChild;
  if (counter) {
    const label = Lab.mixText(counter).replace(/^🎉\s*/u,'');
    const prompt = Lab.mixText(question).slice(Lab.mixText(counter).length).trim();
    question.dataset.readPara = JSON.stringify([label,prompt].filter(Boolean));
  }
  for(const el of $$('#quiz .feedback,#quiz .qnext')){
    if (el.style.display==='none') {delete el.dataset.readPara;continue;}
    const s = Lab.mixText(el).replace(/^[✅❌🎉]\s*|[▶↺]$/gu,'').trim();
    if(s) readable(el,s); else delete el.dataset.readPara;
  }
};
new MutationObserver(quizLabels).observe($('#quiz'),{subtree:true,childList:true});
const rows = values => values.flatMap(value => clips(L(value)).map(clip => [clip,Lab.lang]));
Lab.readAll(() => rows(bank));
if (window.Lab && Lab.collectAll && Lab.registerPool) {
  Lab.registerPool(() => rows([...quiz.flatMap(q => [q.q,...q.options,q.explain]),...resultLabels]));
}
Lab.onLang(() => {
  fixed.forEach(([el,value]) => readable(el,L(value)));
  readable(credit,L(creditLine));
  for(const [id,tag] of [['stations','span'],['allStations','li']]) {
    $('#'+id).replaceChildren(...stations.map((station,i) => {
      const label = document.createElement(tag);
      if (tag === 'li') {
        const position = document.createElement('span');
        position.className = 'stationNumber';
        position.textContent = String(i+1);
        position.setAttribute('aria-hidden','true');
        const name = document.createElement('span');
        put(name,station);
        label.append(position,name);
      } else {
        if ([0,4,8].includes(i)) put(label,station);
        else label.setAttribute('aria-hidden','true');
      }
      return label;
    }));
  }
  $$('#strips button').forEach((btn,i) => {
    const g = groups[i];
    btn.children[0].textContent = L(g.a);
    btn.children[2].textContent = L(g.b);
    btn.children[3].textContent = L(g.count);
    btn.setAttribute('aria-label',L(g.name));
    readable(btn,L(g.name));
  });
  pic.alt=L(alt);
  $('#booking').href = L({en:'https://www.12306.cn/en/index.html',zh:'https://www.12306.cn/index/'});
  playback();
  calendar(mode);
  receipt();
  report(reportIndex);
  passengers();
  quizLabels();
});
})();
