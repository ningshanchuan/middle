(() => {
'use strict';
const { $, $$, L } = Lab;
const textBank = [];
function pair(en, zh) {
  const item = {en, zh};
  textBank.push(item);
  return item;
}
const put = (id, value) => { $(id).textContent = L(value); };
const pressed = (el, yes) => el.setAttribute('aria-pressed', String(yes));

// The track lengths are fixed. Only the claim made by each verb can change.
const verbs = [pair('reached','达到'), pair('aimed to reach','力争达到')];
const motionLabels = [pair('Pause motion','暂停动画'),pair('Resume motion','继续动画')];
const chartNotes = [
  [pair('Draft · Two results','试改稿 · 两项都成了实绩'),
   pair('The solid bar makes 74.7% look like a result. The spring plan gave it as a goal.','实心条把74.7%显示成实绩。春季计划里，这个数字表示目标。')],
  [pair('Draft · The result and goal are switched','试改稿 · 实绩和目标对调了'),
   pair('The bars now show a 2022 goal and a 2023 result. The spring sources give the reverse.','图上成了2022年目标、2023年实绩。春季原文的意思正好相反。')],
  [pair('Source wording · Result and goal','依照原文 · 一项实绩，一项目标'),
   pair('73.4% was reported for 2022. The dashed 74.7% shows what the 2023 plan aimed for.','73.4%是2022年的实绩。虚线条74.7%对应2023年的目标。')],
  [pair('Draft · Two goals','试改稿 · 两项都成了目标'),
   pair('The dashed bars show two goals. The report already gave 73.4% as the 2022 result.','两条虚线都成了目标。报道已经给出2022年的实绩73.4%。')]
];
const verbNames = [2022,2023].map(year=>verbs.map(v=>pair(year+' · '+v.en+' · Switch verb',year+'年，'+v.zh+'，切换动词')));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const front = $('.front');
let flags = 2, paused = false;
function motion() {
  front.classList.toggle('still',reduced.matches);
  front.classList.toggle('paused',paused);
  $('#restart').textContent = L(reduced.matches ? resetLabel : replayLabel);
  $('#motion').hidden = reduced.matches;
  put('#motion',motionLabels[+paused]);
}
const resetLabel = pair('↺ Restore source wording','↺ 还原原文');
const replayLabel = pair('↺ Reset & replay','↺ 还原并重播');
new IntersectionObserver(([entry]) => {
  front.classList.toggle('offscreen',!entry.isIntersecting);
}).observe(front);
function chart() {
  for(let i=0; i<2; i++){
    const goal = (flags >> i) & 1;
    $('#row'+i).classList.toggle('aim',!!goal);
    put('#verb'+i+' span',verbs[goal]);
    $('#verb'+i).setAttribute('aria-label', L(verbNames[i][goal]));
  }
  put('#edition',chartNotes[flags][0]);
  put('#consequence',chartNotes[flags][1]);
}
$$('.verb').forEach((button,i)=>button.onclick=()=>{ flags ^= 1<<i; chart(); });
$('#motion').onclick = () => { paused = !paused; motion(); };
reduced.addEventListener('change',motion);
$('#restart').onclick = () => {
  flags = 2; paused = false; chart(); motion();
  front.classList.add('still');
  void front.offsetWidth;
  motion();
};

const cuts = [
  ['中心城区绿色出行比例提升到74.7%', 'Raise the share of green trips in central Beijing to 74.7%.'],
  ['<mark>到2023年底</mark>，中心城区绿色出行比例<mark>力争</mark>提升到74.7%', '<mark>By the end of 2023</mark>, central Beijing <mark>aims to</mark> raise its green trip share to 74.7%.']
];
const cutLabels = [pair('May 26, 2023 · Headline excerpt','2023年5月26日 · 标题节选'),
  pair('May 26, 2023 · Opening paragraph excerpt','2023年5月26日 · 首段节选')];
const cutActions = [pair('Reveal the opening paragraph','展开首段原文'),pair('Back to the headline','回看标题')];
let longForm = 0;
function compare(){
  put('#cutLabel',cutLabels[longForm]);
  $('#cut').innerHTML = cuts[longForm][0];
  $('#cutGloss').innerHTML = cuts[longForm][1];
  put('#toggleCut',cutActions[longForm]);
}
$('#toggleCut').onclick = () => {longForm=1-longForm;compare();};

// The tickets are the only data source for both ways of counting.
const icons = {
  bike:'<circle cx="10" cy="26" r="8"/><circle cx="38" cy="26" r="8"/><path d="M10 26l9-14h13L23 26H10M23 26L16 7h-5M16 7h4M38 26L30 5h7"/>',
  car:'<path d="M4 26V16l7-2 5-9h16l6 9 6 3v9h-5M11 14h27M24 6v8M17 26h14"/><circle cx="12" cy="26" r="5"/><circle cx="36" cy="26" r="5"/>',
  yes:'<circle cx="24" cy="8" r="6"/><path d="M11 35v-8a13 12 0 1 1 26 0v8zM18 25l5 5 8-9"/>',
  no:'<circle cx="24" cy="8" r="6"/><path d="M11 35v-8a13 12 0 1 1 26 0v8zM19 26h10"/>'
};
function glyph(key,green=false){
  return '<svg viewBox="0 0 48 38" class="'+(green?'green':'')+'" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
}
function portrait(i) {
  const colors = [['#ffe5ac','#147565','#e4aa78'],['#a0e1cf','#c75b3c','#ffd1aa'],['#ffd1bf','#395a86','#b87550']];
  const [bg,shirt,skin] = colors[i];
  const hair = ['M12 27Q7 5 29 7T52 27L43 24 35 16Q31 23 12 27','M11 28Q5 19 14 15Q12 7 23 8Q32-1 39 8Q53 7 51 19L48 27Q39 20 33 22Q20 24 17 19Z','M9 31Q4 8 27 6Q55 3 52 34L44 25L40 17Q24 20 9 31'][i];
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="24" fill="'+bg+'"/><path fill="'+shirt+'" d="M8 60Q10 44 31 44T56 60Q32 68 8 60"/><circle cx="31" cy="29" r="18" fill="'+skin+'"/><path d="'+hair+'" fill="#243646"/><g fill="#213544"><circle cx="24" cy="29" r="2"/><circle cx="38" cy="29" r="2"/></g><path d="M27 37q4 4 9-1" fill="none" stroke="#893d29" stroke-width="2" stroke-linecap="round"/></svg>';
}
const names = [pair('Lin','小林'),pair('An','小安'),pair('Yu','小雨')];
const mode = [pair('Car','小汽车'),pair('Bike','自行车')];
const tallyLabels = [pair('Bike trips / all trips','骑车次数 / 出行总次数'),pair('Cyclists / all people','骑过车的人数 / 总人数')];
const countLabels = [pair('Share of trips by bike','骑车出行的次数占比'),pair('Share of people who cycled at least once','至少骑过一次车的人数占比')];
const reasons = [
  pair('Each ticket counts once. Each car-to-bike switch adds ten percentage points.','一张票算一次。把一张乘车票换成骑车票，占比增加十个百分点。'),
  pair('All ten tickets show bikes. Switch one to a car to subtract ten percentage points.','十张票都是骑车。把一张改成乘车，占比就减少十个百分点。'),
  pair('A check marks someone who cycled. Each person counts once. Their first or last bike ticket changes the total.','带勾的人骑过车。每人只算一次。换入第一张或换掉最后一张骑车票，人数才会变。')
];
const presets = [pair('Spread seven rides across three people','让三人分担七次骑行'),pair('Give seven rides to two people','让两人分担七次骑行')];
const patterns = ['1111111000','1111011010'];
const schedule = [[0,1,2,3,4],[5,6,7],[8,9]];
const ticketNames = [];
schedule.forEach((group,i)=>{
  const row = document.createElement('div');
  row.className = 'triprow';
  row.innerHTML = '<div class="person">'+portrait(i)+'<span></span></div>';
  group.forEach(index=>{
    const btn = document.createElement('button');
    btn.onclick = ()=>{
      rides[index] = 1 - rides[index];
      showLog();
    };
    ticketNames[index] = mode.map((m,k)=>pair(names[i].en+', trip '+(index+1)+', '+m.en+'. Change to '+mode[1-k].en+'.',names[i].zh+'，第'+(index+1)+'次出行，'+m.zh+'。换成'+mode[1-k].zh+'。'));
    row.append(btn);
  });
  $('#rides').append(row);
});
const tickets = $$('.triprow button');
let rides = Array.from(patterns[0],Number), people = false;
function showLog(){
  tickets.forEach((b,index)=>{
    const bike = rides[index];
    b.classList.toggle('bicycle',!!bike);
    b.innerHTML = glyph(bike?'bike':'car');
    b.setAttribute('aria-label',L(ticketNames[index][bike]));
  });
  pressed($('#byPerson'),people); pressed($('#byTrip'),!people);
  const entries = people ? schedule.map(group=>Number(group.some(j=>rides[j]))) : rides;
  const count = entries.reduce((x,y)=>x+y,0);
  $('#tokens').classList.toggle('people',people);
  $('#tokens').innerHTML = entries.map(g=>glyph(people?(g?'yes':'no'):(g?'bike':'car'),g)).join('');
  const pct = 100*count/entries.length;
  put('#tallyLabel',tallyLabels[+people]);
  put('#fraction',count+' / '+entries.length+(Number.isInteger(pct)?' = '+pct:' ≈ '+pct.toFixed(1))+'%');
  put('#unit',countLabels[+people]);
  put('#effect',reasons[people?2:count===10?1:0]);
  put('#arrange',presets[+(rides.join('')===patterns[1])]);
}
$('#byPerson').onclick = () => {people=true;showLog();};
$('#byTrip').onclick = () => {people=false;showLog();};
$('#arrange').onclick = () => {
  rides = Array.from(patterns[rides.join('')===patterns[1]?0:1],Number);
  showLog();
};
$('#resetLog').onclick = () => {people=false;rides=Array.from(patterns[0],Number);showLog();};
const photoAlt = pair('Two cyclists near the east entrance of Beijing’s Huilongguan–Shangdi cycleway.','北京回龙观至上地自行车专用路东起点附近，两人骑车驶来。');
const zoomLabels = [pair('Look closer ×2.8','放大看细节 ×2.8'),pair('Full frame','还原全图')];
const photoNotes = [pair('Follow the orange lane into the distance. The riders are just to its left.','顺着橙色车道往远处看，骑车人在它左边。'),pair('The riders are close together. The photo only shows this part of their journeys.','两位骑行者相隔不远。照片只拍下了他们行程中的一小段。')];
const photoFallback = pair('Photo unavailable. Two cyclists ride past the east entrance.','照片暂未加载。画面中，两位骑行者经过专用路东起点。');
let zoom = false;
function street(){
  const pic = $('#road');
  pic.alt = L(photoAlt);
  const missing = pic.complete && !pic.naturalWidth;
  $('#zoom').hidden = missing;
  pic.hidden = missing;
  $('#road').classList.toggle('zoomed',zoom);
  put('#zoom',zoomLabels[+zoom]); put('#focusNote',missing?photoFallback:photoNotes[+zoom]);
}
$('#zoom').onclick = () => {zoom=!zoom;street();};
$('#road').onerror = street;
$('#road').onload = street;
const standard = pair('Chinese Language Arts · Grade 8, Volume 2 · Integrated learning on low-carbon living · Georgia K-12.P.CP.2','统编语文八年级下册 · 低碳生活主题的综合性学习 · 佐治亚州 K-12.P.CP.2');

// Three editorial choices control all three formats. Keep each reading in the clip inventory.
const comments = [
  pair('“My bus is coming. Give me the figures in one breath.”','“公交快来了。用一句话说清楚这两个数字吧。”'),
  pair('“Does 73.4% mean that many residents? I take several trips a day.”','“73.4%是说有这么多人吗？我一个人一天就出门好几次。”')
];
const listenerActions = [pair('Switch to the listener who asks about people','换成追问人数的听众'),
  pair('Switch to the listener catching a bus','换成赶公交的听众')];
const coaching = [
  pair('For a hurried listener, put each year beside its number. Pause before the goal.','听众赶时间，就把年份和数字放在一起。说目标前稍停一下。'),
  pair('Start with the listener’s doubt. Use the round trip to explain why one person can count twice.','先回应听众的疑问。用往返的例子，说明一人可以计入两次。')
];
const edits = [
  [pair('All of Beijing','北京全市'),pair('Central Beijing','北京中心城区')],
  [pair('All residents','全部居民'),pair('All trips','全部出行')],
  [pair('Reached','达到'),pair('Aimed to reach','力争达到')]
];
const wordingNotes = [
  [pair('“All of Beijing” widens the area. Both sources specify the central urban area.','“北京全市”扩大了范围。两份原文都指中心城区。'),
   pair('“Central Beijing” tells listeners which area the numbers cover.','“北京中心城区”告诉听众，统计覆盖哪个地方。')],
  [pair('“All residents” changes what you count. The report counts trips, including repeated trips by one person.','“全部居民”换了计数对象。原文数出行次数，一人可以计入多次。'),
   pair('Read “of all trips” aloud. That tells the listener what we divided by.','把“全部出行中”读出来，听众就能听清分母。')],
  [pair('“Reached” in the past tense claims a result. To say that, cite a later report.','“达到”在这里表示实绩。这么说，需要引用后来发布的报告。'),
   pair('“Aimed to reach” tells listeners what the spring plan said.','“力争达到”让听众听清这是春季计划的说法。')]
];
const badges = [pair('Wording experiment · This draft changes the source’s claims','措辞试验 · 这版改变了原文的说法'),
  pair('Briefing based on the spring sources','口播稿依据春季材料')];
const studioHint = pair('Try changing a phrase. The headline, caption and briefing update together.','试着换个说法。标题、图注和口播稿会一起更新。');
const readInstead = pair('You can also read the lines on screen aloud.','也可以看着屏幕上的文字朗读。');
function makeCopy(mask, listener){
  const area = mask&1, unit = mask&2, goal = mask&4;
  const where = area?'central Beijing':'all of Beijing', place = area?'北京中心城区':'北京全市';
  const subject = unit?'Green trips':'Residents choosing green travel';
  const noun = unit?'all trips':'all residents';
  const topic = unit?'绿色出行比例':'绿色出行居民占比';
  const title = pair(subject+' in '+where+' · 2022 result and 2023 '+(goal?'goal':'result'),
    place+topic+'：2022年实绩与2023年'+(goal?'目标':'实绩'));
  const caption = pair('Share of '+noun+' in '+where+'. The 2022 result was 73.4%. '+(goal?'The 2023 target was':'The 2023 result was')+' 74.7%.',
    place+'，'+(unit?'以全部出行次数为分母。':'以居民总人数为分母。')+'2022年实绩为73.4%。2023年'+(goal?'目标':'实绩')+'为74.7%。');
  const entry = listener ?
    (unit?'It counts trips. One person cycling there and back makes two trips. ':'It counts people. Each resident counts once. ') : '';
  const lead = listener ?
    (unit?'这里数的是出行次数。一个人骑车去，再骑车回来，就算两次。':'这里数的是人数。每位居民只算一次。') : '';
  const speech = pair(entry+'In 2022, '+(unit?'green trips made up 73.4% of all trips':'73.4% of residents chose green travel')+' in '+where+'. '+
    (goal?'The 2023 plan aimed to reach 74.7%.':'In 2023, the share reached 74.7%.'),
    lead+'2022年，'+place+(unit?'的全部出行中，绿色出行占73.4%。':'有73.4%的居民选择绿色出行。')+
    (goal?'按2023年的计划，这一比例力争达到74.7%。':'2023年，这一比例达到了74.7%。'));
  return {title,caption,speech};
}
const scripts = [0,1].map(who=>Array.from({length:8},(_,i)=>makeCopy(i,who)));
let mask = 7, listener = 0, lastEdit = null;
function studio(){
  const model = scripts[listener][mask];
  put('#switchListener',listenerActions[listener]);
  $('#face').innerHTML = portrait(listener+1);
  put('#voice',comments[listener]);
  edits.forEach((labels,i)=>{
    const on = (mask>>i)&1, el = $('#edit'+i);
    el.textContent = L(labels[on])+' ⇄';
    el.setAttribute('aria-label',L(editNames[i][on]));
  });
  put('#status',badges[+(mask===7)]); $('#status').classList.toggle('ready',mask===7);
  put('#tip',lastEdit===null ? studioHint : wordingNotes[lastEdit][(mask>>lastEdit)&1]);
  put('#titlePreview',model.title);
  put('#caption',model.caption);
  put('#copy',model.speech);
  put('#delivery',coaching[listener]);
  const other=Lab.lang==='zh'?'en':'zh';
  $('#otherLang').lang=other==='zh'?'zh-CN':other;
  put('#otherVoice',comments[listener][other]);
  put('#otherTitle',model.title[other]);
  put('#otherCaption',model.caption[other]);
  put('#otherCopy',model.speech[other]);
}
const editNames = edits.map(labels=>labels.map((label,i)=>pair(
  label.en+'. Switch to '+labels[1-i].en+'.',label.zh+'，换成'+labels[1-i].zh+'。')));
const audioNotices = $$('.audio-notice');
let audioRequest = 0;
function stopAudio(){
  audioRequest++;
  audioNotices.forEach(note=>note.hidden=true);
  Lab.stopSpeech();
}
function play(text,notice){
  stopAudio();
  const request = audioRequest;
  Lab.speak(text,{onend:ok=>{
    if(ok===false && request===audioRequest){
      put(notice,readInstead);
      $(notice).hidden=false;
    }
  }});
}
function setDraft(next,changed=null){ stopAudio(); mask=next; lastEdit=changed; studio(); }
edits.forEach((_,i)=>$('#edit'+i).onclick=()=>setDraft(mask^(1<<i),i));
$('#fix').onclick = ()=>setDraft(7);
$('#draft').onclick = ()=>setDraft(0);
$('#hear').onclick = ()=> play(L(comments[listener]),'#listenerAudioNotice');
$('#perform').onclick = ()=> play(L(scripts[listener][mask].speech),'#audioNotice');
$$('.quiet').forEach(el=>el.onclick=stopAudio);

const drafts = new Map();
const inputs = [$('#myTitle'),$('#myCaption'),$('#myCopy')];
function notebook(){
  const key = Lab.lang+listener;
  if(!drafts.has(key)) drafts.set(key,{fields:['','',''],undo:null});
  return drafts.get(key);
}
function updateFields(){
  const book = notebook();
  inputs.forEach((el,i)=>el.value=book.fields[i]);
  $('#undoText').disabled = !book.undo;
  $('#sayMine').disabled = !book.fields[2].trim();
}
inputs.forEach((el,i)=>el.oninput=()=>{
  notebook().fields[i]=el.value;
  if(i===2) $('#sayMine').disabled=!el.value.trim();
});
$('#loadModel').onclick = ()=>{
  const book=notebook(), full=scripts[listener][7];
  const filled=[full.title,full.caption,full.speech].map(L);
  if(book.fields.some((s,i)=>s!==filled[i])){book.undo=book.fields;book.fields=filled;}
  updateFields();
};
$('#undoText').onclick = ()=>{
  const book=notebook();
  if(book.undo){book.fields=book.undo;book.undo=null;updateFields();}
};
$('#sayMine').onclick = ()=>play(inputs[2].value.trim(),'#draftAudioNotice');
$('#switchListener').onclick = ()=>{
  stopAudio(); listener=1-listener; studio(); updateFields();
};

Lab.onLang(()=>{
  audioNotices.forEach(note=>note.hidden=true);
  audioRequest++;
  motion(); chart(); compare();
  $$('.person span').forEach((s,i)=>s.textContent=L(names[i]));
  $('#byBike').innerHTML=glyph('bike')+L(mode[1]);
  $('#byCar').innerHTML=glyph('car')+L(mode[0]);
  showLog(); street(); studio(); updateFields();
  const std = $('.lab-footer p');
  if(std) std.textContent=L(standard);
});

const q = (question,answer,options,why)=>({q:question,answer,options,explain:why});
const quiz = [
  q(pair('What does the 73.4% describe?','73.4%说的是什么？'),1,[
    pair('Residents who rode a bike','骑过车的居民占比'),pair('The share of trips made by green modes','绿色出行次数占全部出行次数的比例'),pair('Roads with a bike lane','设有自行车道的道路占比')
  ],pair('The denominator includes all trips. Count each trip, even when the same person makes several.','分母是全部出行次数。同一个人每出行一次，就计一次。')),
  q(pair('Which location keeps the original scope?','哪种地点表述保留了原文的统计范围？'),2,[
    pair('All of Beijing','北京市全市'),pair('The Huilongguan–Shangdi cycleway','回龙观至上地自行车专用路'),pair('Beijing’s central urban area','北京中心城区')
  ],pair('Both documents specify the central urban area. One path is too narrow. The whole city is too broad.','两份材料都限定在中心城区。一条路范围过小，全市范围过大。')),
  q(pair('The meeting report appeared in April 2023. Which date belongs beside 73.4%?','工作会报道发于2023年4月。73.4%旁应标哪一年？'),0,[
    pair('2022, the year reviewed','2022年，报道回顾的年份'),pair('2023, the publication year','2023年，报道发表的年份'),pair('2019, when the cycleway opened','2019年，专用路开通的年份')
  ],pair('The report explicitly dates the result to 2022. Publication came later.','报道把“达到73.4%”明确放在2022年。发表时间在后。')),
  q(pair('Which wording preserves the meaning of the 2023 plan?','哪句话保留了2023年计划的原意？'),1,[
    pair('The share reached 74.7%.','比例已达到74.7%。'),pair('The plan aimed to reach 74.7%.','计划力争达到74.7%。'),pair('The share would surely exceed 74.7%.','比例一定会超过74.7%。')
  ],pair('“Aimed to” signals intention. Neither certainty nor a completed result follows from a plan.','“力争”表明意愿。计划不能证明结果，也不能保证实现。')),
  q(pair('Lin rides four times. An drives once. What share of the five trips are bike trips?','小林骑车四次，小安开车一次。五次出行中，骑车占多少？'),2,[
    pair('50%, one of two people','50%，两人中有一人'),pair('20%, one of five trips','20%，五次中有一次'),pair('80%, four of five trips','80%，五次中有四次')
  ],pair('Four bike trips divided by five trips gives 80%. Counting riders answers a different question.','四次骑车除以五次出行，得到80%。数骑车的人回答的是另一个问题。')),
  q(pair('In the spring 2023 sources, what does the 1.3-point gap represent?','在2023年春季材料中，73.4%和74.7%相差1.3个百分点。这说明什么？'),0,[
    pair('The goal was 1.3 percentage points above the baseline.','目标比基准值高1.3个百分点。'),pair('The actual share rose by 1.3 percentage points.','实际比例提高了1.3个百分点。'),pair('The city gained 1.3% more riders.','骑车人数增加了1.3%。')
  ],pair('Subtract to get percentage points. In these sources, 73.4% is the baseline and 74.7% is the target.','两个比例相减，差值用百分点表示。春季材料里的73.4%是基准值，74.7%是目标。')),
  q(pair('A friend hears “ten million rides” and says “ten million people.” What helps most?','朋友把“一千万人次”听成“一千万人”。怎样解释最清楚？'),1,[
    pair('Show a brighter photo of the path.','换一张更亮的专用路照片。'),pair('Explain that one person riding twice contributes two rides.','举例说，一个人骑两次，就计两人次。'),pair('Repeat the number more loudly.','把数字再大声说一遍。')
  ],pair('The same rider can make several trips. The number of different people still needs separate evidence.','例子说明同一人可以多次计入。要知道有多少不同的人，还要另查资料。')),
  q(pair('A headline leaves out “aims to.” Where can you check the intended meaning?','标题省掉了“力争”。从哪里能核实原意？'),2,[
    pair('The number of views','阅读量'),pair('A later photograph of cyclists','后来拍的一张骑行照片'),pair('The dated plan and its opening paragraph','注明日期的计划及其解读首段')
  ],pair('Read the full sentence and its date. A headline can compress the words that signal a goal.','把句子和日期读全。标题可能省去表明目标的词。'))
];
const box = $('#quiz');
Lab.quiz(box,quiz,{count:quiz.length});
$('.qtext',box).tabIndex=-1;
$('.feedback',box).setAttribute('role','status');
$('.explain',box).setAttribute('aria-live','polite');
box.addEventListener('click',e=>{
  if(e.target.closest('.opt')) $('.qnext',box).focus();
  if(e.target.closest('.qnext')) $('.qtext',box).focus();
});

// Register hidden alternatives too. The changing fraction and students’ own writing stay live.
function clips(lines,lang){
  const sample=document.createElement('p'), rows = new Map();
  for(const line of lines.filter(Boolean)){
    sample.textContent=line;
    const u=Lab.readUnits?.(sample);
    for(const part of u?.parts || [Lab.speechNorm(line)]) rows.set(lang+part,[part,lang]);
  }
  return Array.from(rows.values());
}
Lab.readAll(()=>{
  const lang = Lab.lang, other = lang==='zh'?'en':'zh';
  const texts = $$('header [data-zh],main [data-zh],.lab-nav [data-zh]').map(el=>L(el.dataset));
  const plain = el=>{
    const copy=el.cloneNode(true);
    $$('rt,rp,.py',copy).forEach(node=>node.remove());
    return copy.textContent;
  };
  const chartText = $$('header .datum strong,header .datum b,header .scale span').map(plain);
  const feedback = quiz.map(it=>L(Lab.UI.wrong)+L(it.options[it.answer]));
  const parallel = [...comments,...scripts.flat().flatMap(model=>Object.values(model))].map(item=>item[other]);
  return [
    ...clips([...texts,plain($('header h1')),plain($('figcaption')),...chartText,...textBank.map(L),...feedback,L(Lab.UI.nextQ),L(Lab.UI.right),L(Lab.UI.again)],lang),
    ...clips(parallel,other),
    ...clips([...$$('article.paper [lang=zh-CN]').map(plain),...cuts.map(c=>c[0].replaceAll(/<\/?mark>/g,''))],'zh'),
    ...clips([...$$('article.paper [lang=en]').map(plain),...cuts.map(c=>c[1].replaceAll(/<\/?mark>/g,''))],'en')
  ];
});
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>clips(quiz.flatMap(it=>[it.q,...it.options,it.explain].map(L)),Lab.lang));
}
})();
