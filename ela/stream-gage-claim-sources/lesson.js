/* Local model; no network data or shared-state changes. */
(() => {
'use strict';
const fixed = [], B = (en,zh) => {fixed.push([en,'en'],[zh,'zh']);return {en,zh};};
const $ = id => document.getElementById(id), L = o => Lab.L(o);
const T = {
 pause:B('Pause','暂停'),play:B('Play','播放'),
 riverTitle:B('River and staff gage','河流与水尺'),
 riverDesc:B('The water surface moves against a fixed gage. Zero is below the riverbed.','水面沿固定水尺升降。水尺零点位于河床下方。'),
 datum:B('Datum · 0 m','基准 · 0 m'),bed:B('Riverbed · 0.4 m','河床 · 0.4 m'),
 heightPlot:B('Model height · m','模型水位 · m'),flowPlot:B('Estimated discharge · m³/s','估计流量 · m³/s'),
 ruleA:B('Model A: Q = 12h². h is in meters; Q is in m³/s. The channel relation stays fixed.','模型 A：Q = 12h²。h 的单位为 m，Q 为 m³/s。假定河道关系不变。'),
 ruleB:B('Hypothetical channel B: Q = 8h². On the flow graph, the dashed line shows model A.','假设河道 B：Q = 8h²。流量图中的虚线表示模型 A。'),
 revised:B('In model A at 10:00, the rating relation estimates discharge at 48 m³/s [M; B].','模型 A 中，10:00 的流量经关系式估计为 48 m³/s［M；B］。'),
 original:B('The sensor measured a flow speed of exactly 48 meters at 10:00.','传感器测得 10:00 的流速恰好为 48 米。'),
 reason:B('The revision names the model, gives a flow unit, and attributes the estimation method.','修改句指明模型，写出流量单位，并交代估算方法的出处。'),
 originalReason:B('The sentence confuses speed, height, and discharge. The sensor-to-estimate step is missing.','原句混淆了流速、水位与流量，也遗漏了从读数到估计的过程。'),
 photoTrace:B('Photo [P]','照片［P］'),curveTrace:B('Model readings [M]','模型读数［M］'),methodTrace:B('Conversion [B]','换算方法［B］'),
 definitionTrace:B('Definition [A]','定义［A］'),limitTrace:B('Limits','资料的限度'),
 methodOnly:B('Method support only','仅支持换算方法'),
 selectedSentence:B('Selected sentence','选中的句子'),
 margin:B('Evidence margin','证据边栏'),empty:B('Choose a source for the selected sentence.','为选中的句子选择一份资料。'),
 draftHint:B('In the teaching model… According to… This does not establish…','在教学模型中……根据……这还不能说明……')
 ,photoAlt:B('USGS workers installing a temporary stream gage in Cedar Rapids, Iowa.','USGS 工作人员在美国艾奥瓦州锡达拉皮兹安装临时水文监测设备。')
};
const heights=[1,1.15,1.5,2,2.5,2.2,1.7];
let step=0, variable='height', channel=false, baseline=false, running=false, timer=null;
let selected=0, placed=0, revision=true, trace='curve';
const drafts={en:'',zh:''};let draftLang=Lab.lang;
const flow=(h,c=channel)=> (c?8:12)*h*h;
const time=i=>String(i+7).padStart(2,'0')+':00';
const sourceNames=[
 B('M · Height graph','M · 水位曲线'), B('M · Estimated-flow graph','M · 流量估计曲线'),
 B('A · Gage-height definition','A · 水位定义'), B('B · Measurement method','B · 测量方法'), B('P · Field photograph','P · 现场照片')
];
const claims=[
 {t:B('In model A, height is 2.00 m at 10:00.','模型 A 中，10:00 水位为 2.00 m。'),sources:[0],why:B('The height graph gives the time, quantity, and unit. Its 10:00 point is 2.00 m.','水位曲线给出了时间、量和单位。10:00 对应 2.00 m。'),limit:B('These are teaching values, not observations from a USGS station.','这些是教学数值，不是 USGS 水文站的观测记录。')},
 {t:B('In model A, estimated discharge is 48 m³/s at 10:00.','模型 A 中，10:00 的流量估计为 48 m³/s。'),sources:[1,3],why:B('The flow graph supplies the model value. B supports describing a rating-based value as an estimate.','流量曲线提供模型数值。B 支持把关系式换算的结果称为估计值。'),limit:B('B explains the method; it does not supply the number 48. Cite M for that number.','B 解释方法，没有提供 48 这个数值。该数值应注明来自 M。')},
 {t:B('Gage height is measured above a fixed reference.','水位以固定基准为起点测量。'),sources:[2],why:B('A defines gage height using a station datum. The riverbed can shift.','A 用测站基准定义水位。河床位置可能改变。'),limit:B('A gage reading alone does not give depth above the bed.','只看水位读数，无法得知水面距河床的深度。')},
 {t:B('A channel-specific relation converts height to estimated discharge.','特定河道的关系式把水位换算为流量估计。'),sources:[3],why:B('B describes rating relations built from paired field measurements.','B 说明这种关系来自现场水位与流量的配对测量。'),limit:B('The teaching formulas are invented examples, not USGS rating curves.','教学公式是自拟示例，不是 USGS 的实测关系曲线。')},
 {t:B('USGS workers installed temporary equipment in Cedar Rapids in June 2008.','2008 年 6 月，USGS 工作人员在锡达拉皮兹安装临时设备。'),sources:[4],why:B('P shows the installation; its caption supplies the place, month, and year.','P 显示安装现场；说明文字提供地点和年月。'),limit:B('The caption supplies context that the pixels alone cannot establish.','这些背景信息需要说明文字，单看画面无法确定。')},
 {t:B('The model proves heavy rain caused the rise.','模型证明大雨导致了水位上涨。'),sources:[],why:B('No source here measures rainfall or tests the cause of the model rise.','这里没有资料测量降雨，也没有检验模型水位上涨的原因。'),limit:B('Describe the observed model rise. Leave its cause open.','可以描述模型中的水位上涨，暂不判断原因。')}
];
const mismatch=[
 B('This graph reports height over time. It supplies no rainfall, field photograph, or general measurement procedure.','这张图记录水位随时间的变化，未提供降雨、现场照片或通用测量程序。'),
 B('This graph reports model discharge estimates. It cannot establish depth, installation details, or the cause of a rise.','这张图记录模型流量估计，不能确定水深、安装细节或涨水原因。'),
 B('This definition explains what height means. It supplies no model time-series readings or installation record.','这一定义解释水位的含义，未提供模型时间序列读数或安装记录。'),
 B('This explanation covers measurement and conversion. It supplies no particular model reading or proof of rainfall.','这份说明解释测量与换算，未提供模型的具体读数或降雨证据。'),
 B('This photo and caption document an installation. They supply no readings for the teaching model.','照片及说明记录设备安装，未提供教学模型的读数。')
];
const supported=B('Relevant evidence','相关证据'),limited=B('This source does not support that sentence','这份资料无法支持该句'),instruction=B('Try another source, or narrow the sentence.','可换一份资料，或缩小说法范围。');
const briefParts=[
 {key:'photo',t:B('A USGS photograph documents workers installing temporary monitoring equipment in Cedar Rapids [P].','USGS 照片记录了锡达拉皮兹的临时监测设备安装现场［P］。')},
 {key:'curve',t:B('In teaching model A, height rises from 1.00 to 2.00 meters between 07:00 and 10:00 [M].','教学模型 A 中，07:00 至 10:00 的水位从 1.00 m 升至 2.00 m［M］。')},
 {key:'definition',t:B('Gage height uses a fixed reference, according to USGS [A].','根据 USGS 的解释，水位以固定基准为起点［A］。')},
 {key:'method',t:B('USGS explains that a rating relation converts height to estimated discharge [B].','USGS 还说明，可用水位—流量关系进行换算［B］。')},
 {key:'curve',t:B('Our model estimates 48 cubic meters per second at 10:00 [M].','模型估计 10:00 的流量为每秒 48 立方米［M］。')},
 {key:'limit',t:B('These teaching values cannot establish actual rainfall or local flood conditions. The photograph supplies no model time-series readings.','这些教学数值不能确定真实降雨或当地洪水状况。照片未提供模型的时间序列读数。')}
];
const questions=[
 {q:B('A graph’s vertical axis says “gage height (m).” What does a point describe?','图的纵轴为“水位（m）”。图上一点表示什么？'),options:[B('Water-surface height above the gage datum','水面高于测站基准的高度'),B('Water speed in meters per second','每秒的水流速度'),B('Volume passing each second','每秒通过的水体积')],answer:0,explain:B('Meters measure height. Speed needs a time unit; discharge needs volume per time.','米是高度单位。流速需要时间单位，流量需要体积除以时间。')},
 {q:B('In our model, what turns height into a discharge estimate?','本模型中，什么把水位换算为流量估计？'),options:[B('The photograph alone','只靠照片'),B('A rating relation','水位—流量关系式'),B('The graph’s title','图表标题')],answer:1,explain:B('The model applies Q = 12h² in channel A. Real relations require field measurements.','河道 A 使用 Q = 12h²。真实关系需要现场测量来建立。')},
 {q:B('In model A, height doubles from 1 m to 2 m. What happens to estimated discharge?','模型 A 中，水位从 1 m 变成 2 m。流量估计怎样变化？'),options:[B('It doubles, from 12 to 24 m³/s','变为两倍，从 12 到 24 m³/s'),B('It stays at 12 m³/s','仍为 12 m³/s'),B('It becomes four times as large, from 12 to 48 m³/s','变为四倍，从 12 到 48 m³/s')],answer:2,explain:B('Q = 12h² gives 12 × 1² = 12 and 12 × 2² = 48.','Q = 12h²，所以 12 × 1² = 12，12 × 2² = 48。')},
 {q:B('Which source establishes the photo’s place and date?','哪份资料能确定照片的地点和日期？'),options:[B('The model curve','模型曲线'),B('The photograph’s credited caption','有署名的照片说明'),B('The model conversion formula','模型换算公式')],answer:1,explain:B('The caption names Cedar Rapids and June 2008. The model uses no readings from that installation.','照片说明写明锡达拉皮兹及 2008 年 6 月。模型未使用该设备的读数。')},
 {q:B('Does a rising height graph prove heavy rain caused the rise?','水位曲线上升，能证明大雨导致上涨吗？'),options:[B('No. The cause needs additional evidence.','不能。原因还需其他证据。'),B('Yes. Rising water always proves heavy rain.','能。水位上涨总能证明大雨。'),B('Yes, if the line is steep.','能，只要曲线足够陡。')],answer:0,explain:B('The graph shows change over time. It does not record rainfall or compare possible causes.','图表显示随时间的变化，未记录降雨，也未比较可能原因。')},
 {q:B('Which sentence properly attributes the measurement explanation?','哪句话正确交代了测量方法的出处？'),options:[B('Everyone knows exactly how much water flows.','大家都知道准确流量。'),B('This photo proves the model’s flow.','这张照片证明了模型流量。'),B('USGS explains that a rating relation estimates discharge from stage [B].','USGS 说明可通过水位—流量关系估算流量［B］。')],answer:2,explain:B('The sentence names the organization and identifies the source for the method.','这句话指出资料机构，并标明方法的出处。')},
 {q:B('Sources A and B both come from USGS. How should you describe their agreement?','A、B 都来自 USGS。应怎样说明两者的一致性？'),options:[B('Two independent organizations verified the model.','两个独立机构验证了模型。'),B('Two texts from one organization explain related parts of the method.','同一机构的两篇资料解释了方法的不同部分。'),B('The photograph verified every number.','照片核实了全部数值。')],answer:1,explain:B('Agreement helps connect definitions and methods. Shared authorship limits claims of independent confirmation.','两篇资料有助于联系定义与方法，但同一机构的资料不等于独立验证。')},
 {q:B('A different channel gives a different flow estimate at the same height. What should a brief include?','相同水位在不同河道得到不同流量估计。说明中应包含什么？'),options:[B('The channel relation used and the estimate’s unit','所用河道关系及估计值的单位'),B('A claim that height always equals depth','声称水位总等于水深'),B('Only the larger number','只写较大的数字')],answer:0,explain:B('The channel relation is an assumption behind the result. The unit identifies the quantity.','河道关系是结果所依赖的假设，单位则说明所描述的量。')}
];

function makeGage(){
 let ticks='';for(let i=0;i<=30;i++){const y=330-i*7.5;ticks+=`<path d="M115 ${y}h${i%5===0?19:10}"/>`;if(i%10===0)ticks+=`<text x="108" y="${y+5}" fill="#e5f3e4" stroke="none" text-anchor="end" font-family="system-ui" font-size="16" data-read-live>${i/10} m</text>`;}
 $('gageTicks').innerHTML=ticks;
}
function drawGraph(){
 const max=variable==='height'?3:90, x=i=>54+i*58, y=v=>218-v/max*180;
 let grid='';for(let i=0;i<=3;i++){let v=max*i/3;grid+=`<path d="M54 ${y(v)}H402" stroke="var(--line)"/><text x="45" y="${y(v)+5}" text-anchor="end" data-read-live>${v}</text>`;}
 [0,3,6].forEach(i=>{grid+=`<text x="${x(i)}" y="246" text-anchor="middle" data-read-live>${time(i)}</text>`;});$('gridLines').innerHTML=grid;
 const values=heights.map(h=>variable==='height'?h:flow(h)), path=values.map((v,i)=>`${i?'L':'M'}${x(i)} ${y(v)}`).join(' ');
 $('curve').setAttribute('d',path);$('area').setAttribute('d',`${path}L402 218H54Z`);
 $('cursor').setAttribute('x1',x(step));$('cursor').setAttribute('x2',x(step));$('point').setAttribute('cx',x(step));$('point').setAttribute('cy',y(values[step]));
 $('basePoint').toggleAttribute('hidden',!baseline);$('basePoint').setAttribute('cx',x(0));$('basePoint').setAttribute('cy',y(values[0]));
 $('compareCurve').toggleAttribute('hidden',!(channel&&variable==='flow'));
 $('compareCurve').setAttribute('d',heights.map((h,i)=>`${i?'L':'M'}${x(i)} ${y(flow(h,false))}`).join(' '));
 $('plotLabel').textContent=L(variable==='height'?T.heightPlot:T.flowPlot);
}
function renderData(){
 const focusedStep=document.activeElement?.dataset.step;
 const h=heights[step],y=330-h*75;
 $('waterBody').setAttribute('y',y);$('waterBody').setAttribute('height',330-y);$('waterClip').setAttribute('y',y);$('waterClip').setAttribute('height',330-y);$('surface').setAttribute('d',`M0 ${y}H600`);$('heightPointer').setAttribute('transform',`translate(0 ${y})`);
 $('riverReading').textContent=h.toFixed(2)+' m';$('baselineWater').toggleAttribute('hidden',!baseline);
 $('timeValue').textContent=time(step);$('time').setAttribute('aria-valuetext',time(step));
 $('clock').textContent=time(step);$('heightValue').textContent=h.toFixed(2)+' m';$('flowValue').textContent=flow(h).toFixed(1)+' m³/s';$('time').value=step;
 $('modelRule').textContent=L(channel?T.ruleB:T.ruleA);
 $('readings').innerHTML=heights.map((v,i)=>`<tr class="${i===step?'current':''}"><td><button type="button" data-step="${i}" ${i===step?'aria-current="time"':''}>${time(i)}</button></td><td>${v.toFixed(2)}</td><td>${flow(v).toFixed(1)}</td></tr>`).join('');
 $('readings').querySelectorAll('button').forEach(b=>b.onclick=()=>{setRunning(false);step=+b.dataset.step;renderData();});
 if(focusedStep!==undefined)$('readings').querySelector(`[data-step="${focusedStep}"]`)?.focus({preventScroll:true});
 const delta=(h-1).toFixed(2),flowDelta=(flow(h)-flow(1)).toFixed(1);
 $('comparison').textContent=baseline?(Lab.lang==='zh'?`相对 07:00：水位增加 ${delta} m；流量估计增加 ${flowDelta} m³/s。`:`Since 07:00: height +${delta} m; estimated flow +${flowDelta} m³/s.`):(channel?(Lab.lang==='zh'?`同一水位：B 为 ${flow(h,true).toFixed(1)} m³/s；A 为 ${flow(h,false).toFixed(1)} m³/s。`:`Same height: B = ${flow(h,true).toFixed(1)} m³/s; A = ${flow(h,false).toFixed(1)} m³/s.`):'');
 drawGraph();
}
function setRunning(value){
 running=value;clearInterval(timer);timer=null;
 $('play').textContent=L(running?T.pause:T.play);$('play').setAttribute('aria-pressed',String(running));$('river').classList.toggle('paused',!running);
 if(running)timer=setInterval(()=>{if(document.hidden)return;if(step>=6){setRunning(false);return;}step++;renderData();},1600);
}
function resetModel(){setRunning(false);step=0;variable='height';channel=false;baseline=false;$('channel').checked=false;$('baseline').checked=false;renderSwitch();renderData();}
function renderSwitch(){document.querySelectorAll('[data-variable]').forEach(b=>{const on=b.dataset.variable===variable;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
function renderDesk(){
 const focus=document.activeElement?.dataset,focusKey=focus?.claim!==undefined?'claim':focus?.source!==undefined?'source':null,focusValue=focusKey?focus[focusKey]:null;
 $('claims').innerHTML=claims.map((c,i)=>`<button type="button" draggable="true" class="claim ${i===selected?'selected':''}" data-claim="${i}" aria-pressed="${i===selected}">${L(c.t)}</button>`).join('');
 $('claims').querySelectorAll('button').forEach(b=>{b.onclick=()=>{selected=+b.dataset.claim;placed=null;alignEvidence();renderDesk();};b.ondragstart=e=>{e.dataTransfer.setData('text/plain',b.dataset.claim);e.dataTransfer.effectAllowed='copy';};});
 $('sources').innerHTML=sourceNames.map((s,i)=>`<button type="button" class="source ${placed===i?'chosen':''} ${placed===i&&claims[selected].sources.includes(i)?'supported':''}" data-source="${i}" aria-pressed="${placed===i}">${L(s)}</button>`).join('');
 $('sources').querySelectorAll('button').forEach(b=>{b.onclick=()=>{placed=+b.dataset.source;alignEvidence();renderDesk();};b.ondragover=e=>{e.preventDefault();b.classList.add('hovering');};b.ondragleave=()=>b.classList.remove('hovering');b.ondrop=e=>{e.preventDefault();const v=e.dataTransfer.getData('text/plain');if(!/^\d+$/.test(v)||+v>=claims.length)return;selected=+v;placed=+b.dataset.source;alignEvidence();renderDesk();};});
 const c=claims[selected],ok=c.sources.includes(placed),partial=selected===1&&placed===3;
 $('evidence').innerHTML=`<span class="number-label">${L(T.selectedSentence)}</span><blockquote>${L(c.t)}</blockquote>`+(placed===null?`<strong>${L(T.margin)}</strong><p>${L(T.empty)}</p>`:`<strong>${L(partial?T.methodOnly:ok?supported:limited)}</strong><p>${L(ok?c.why:(c.sources.length?mismatch[placed]:c.why))}</p><small>${L(ok||!c.sources.length?c.limit:instruction)}</small>`);
 if(focusKey)document.querySelector(`[data-${focusKey}="${focusValue}"]`)?.focus({preventScroll:true});
}
function alignEvidence(){if(selected>1)return;setRunning(false);channel=false;$('channel').checked=false;step=3;variable=selected===0?'height':'flow';renderSwitch();renderData();}
function renderWriting(){
 const focusedTrace=document.activeElement?.dataset.trace;
 $('revision').textContent=L(revision?T.revised:T.original);$('revisionReason').textContent=L(revision?T.reason:T.originalReason);
 ['before','after'].forEach((id,i)=>{$(id).classList.toggle('on',revision===!!i);$(id).setAttribute('aria-pressed',String(revision===!!i));});
 const options=[['photo',T.photoTrace],['curve',T.curveTrace],['definition',T.definitionTrace],['method',T.methodTrace],['limit',T.limitTrace]];
 $('traceButtons').innerHTML=options.map(([key,t])=>`<button type="button" class="trace ${trace===key?'on':''}" data-trace="${key}" aria-pressed="${trace===key}">${L(t)}</button>`).join('');
 $('traceButtons').querySelectorAll('button').forEach(b=>b.onclick=()=>{trace=b.dataset.trace;renderWriting();});
 $('brief').innerHTML=briefParts.map(p=>`<span class="${p.key===trace?'lit':''}">${L(p.t)}</span>`).join(' ');
 $('brief').dataset.readPara=JSON.stringify(briefParts.map(p=>L(p.t)));
 $('draft').placeholder=L(T.draftHint);countWords();
 if(focusedTrace)document.querySelector(`[data-trace="${focusedTrace}"]`)?.focus({preventScroll:true});
}
function countWords(){const text=$('draft').value.trim();$('wordCount').textContent=Lab.lang==='zh'?`汉字数：${(text.match(/[\p{Script=Han}]/gu)||[]).length}`:`Words: ${text?text.split(/\s+/).length:0}`;}
function renderLanguage(){
 $('riverTitle').textContent=L(T.riverTitle);$('riverDesc').textContent=L(T.riverDesc);$('datumLabel').textContent=L(T.datum);$('bedLabel').textContent=L(T.bed);
 $('play').textContent=L(running?T.pause:T.play);
 const img=document.querySelector('.photo-card img');img.alt=L(T.photoAlt);
 drafts[draftLang]=$('draft').value;draftLang=Lab.lang;$('draft').value=drafts[draftLang];
 renderData();renderDesk();renderWriting();
}
makeGage();
$('time').oninput=()=>{setRunning(false);step=+$('time').value;renderData();};
$('play').onclick=()=>{if(!running&&step===6)step=0;renderData();setRunning(!running);};
$('reset').onclick=resetModel;$('replay').onclick=()=>{resetModel();setRunning(true);};
$('baseline').onchange=()=>{baseline=$('baseline').checked;renderData();};
$('channel').onchange=()=>{setRunning(false);channel=$('channel').checked;renderData();};
document.querySelectorAll('[data-variable]').forEach(b=>b.onclick=()=>{variable=b.dataset.variable;renderSwitch();renderData();});
$('deskReset').onclick=()=>{selected=0;placed=0;alignEvidence();renderDesk();};
document.addEventListener('dragend',()=>document.querySelectorAll('.source.hovering').forEach(el=>el.classList.remove('hovering')));
$('before').onclick=()=>{revision=false;renderWriting();};$('after').onclick=()=>{revision=true;renderWriting();};
$('draft').oninput=()=>{drafts[Lab.lang]=$('draft').value;countWords();};$('clearDraft').onclick=()=>{$('draft').value='';drafts[Lab.lang]='';countWords();};
const motion=matchMedia('(prefers-reduced-motion: reduce)');motion.addEventListener('change',e=>{if(e.matches)setRunning(false);});
Lab.ready(()=>{
 Lab.quiz($('quiz'),questions,{count:8});
 const quiz=$('quiz');
 quiz.querySelector('.feedback').setAttribute('aria-live','polite');
 quiz.querySelector('.qtext').setAttribute('tabindex','-1');
 const markQuizLive=()=>quiz.querySelectorAll('.qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
 markQuizLive();new MutationObserver(markQuizLive).observe(quiz.querySelector('.qtext'),{childList:true,subtree:true});
 // Keep keyboard focus on the next step when the shared quiz disables an answer.
 quiz.addEventListener('click',e=>{
  if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
  if(e.target.closest('.qnext'))quiz.querySelector('.qtext').focus({preventScroll:true});
 });
 renderLanguage();setRunning(!motion.matches);
});
Lab.onLang(renderLanguage);
// Fixed text only: numeric readings and generated comparisons use data-read-live.
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(()=>{
 const staticPairs=[];document.querySelectorAll('[data-zh]').forEach(el=>{if(el.closest('[data-read-live]'))return;const en=el.dataset.en||el.textContent;staticPairs.push([en,'en'],[el.dataset.zh,'zh']);});
 const all=[...fixed,...staticPairs],seen=new Set();return all.filter(([text,lang])=>{const key=lang+'|'+text;if(!text||seen.has(key))return false;seen.add(key);return true;});
});
})();
