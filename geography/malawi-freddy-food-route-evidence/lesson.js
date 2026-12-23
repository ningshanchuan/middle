/* Selected report observations, not present-day routing advice. */
(() => {
'use strict';
const fixed = [];
const B = (en,zh) => { const x={en,zh}; fixed.push(x); return x; };
const $ = id => document.getElementById(id);
const L = x => Lab.L(x);
const names = {
 B:B('Blantyre','布兰太尔'),T:B('Thyolo','蒂约洛'),M:B('Mulanje','姆兰杰'),
 C:B('Chikwawa','奇夸瓦'),G:B('Bangula','班古拉'),Z:B('Zomba','松巴'),
 L:B('Liwonde','利翁代'),H:B('Chiradzulu','奇拉祖卢'),
 S:B('City start','市内起点'),F:B('City destination','市内终点')
};
const reports = [
 {date:{en:'22 March 2023',zh:'2023 年 3 月 22 日'},short:B('Report #4','第 4 号报告'),url:'https://logcluster.org/sites/default/files/public/2023-03/logisticsmalawisituationreport_22032023.pdf'},
 {date:{en:'28 March 2023',zh:'2023 年 3 月 28 日'},short:B('Report #5','第 5 号报告'),url:'https://logcluster.org/sites/default/files/public/2023-03/logisticsmalawisituationreport_28032023.pdf'}
];
const statuses = {
 open:B('✓ Passable','✓ 可通行'),closed:B('× Not passable','× 不可通行'),limited:B('△ No heavy trucks','△ 禁止重型卡车')
};
const roads = [
 {id:'BM',a:'B',b:'M',s:['closed','closed'],p:[1,1]},
 {id:'BT',a:'B',b:'T',s:['open','open'],p:[1,1]},
 {id:'TM',a:'T',b:'M',s:['open','open'],p:[2,1]},
 {id:'BC',a:'B',b:'C',s:['open','open'],p:[2,1]},
 {id:'CG',a:'C',b:'G',s:['closed','open'],p:[2,1]},
 {id:'BZ',a:'B',b:'Z',s:['open','open'],p:[1,1]},
 {id:'ZL',a:'Z',b:'L',s:['closed','open'],p:[1,1]},
 {id:'BH',a:'B',b:'H',s:['limited','limited'],p:[1,1]},
 {id:'M1',a:'S',b:'F',label:B('Blantyre city · M1','布兰太尔市内 · M1'),s:['closed','closed'],p:[2,2]},
 {id:'CH',a:'S',b:'F',label:B('Blantyre city · Chileka Road','布兰太尔市内 · 奇莱卡路'),s:['open','open'],p:[2,2],named:true}
];
const roadById = Object.fromEntries(roads.map(r=>[r.id,r]));
const txt = {
 direct:B('Direct road','直达公路'),via:B('Via Thyolo','经蒂约洛'),
 m1:B('M1 section','M1 路段'),chileka:B('Chileka Road','奇莱卡路'),
 pause:B('Pause','暂停'),play:B('Play','播放'),
 sendVia:B('Send via Thyolo','经蒂约洛运输'),compareDirect:B('Compare the direct road','对比直达公路'),
 moving:B('Following this route. Each link uses the same model travel time.','沿路线运输中。模型中每段通行耗时相同。'),
 paused:B('Paused. Use “Next link” to move one link at a time.','已暂停。点“走下一段”，逐段查看。'),
 blocked:B('Stopped at a reported closure. Try another route or compare report dates.','在报告记载的中断路段停下。试着换路线，或对比日期。'),
 heavy:B('This report excludes heavy trucks. A small car can use this model link.','报告记载此路段禁止重型卡车。模型中小汽车可以通过。'),
 arrived:B('The model route reaches its destination. Household delivery is still unconfirmed.','模型路线已到达终点。家庭是否收到食品，仍待核实。'),
 mapTitle:B('Dated road network in southern Malawi','马拉维南部的分日期道路网络'),
 mapDesc:B('A schematic shows selected reported road links. The table below gives their status and sources.','示意图展示报告中的部分道路。下方表格列出状态与来源。'),
 topology:B('Schematic · not to scale','示意图 · 不按比例'),
 named:B('Named alternative in both reports. No separate road capacity is supplied.','两份报告均点名此替代道路，未单独提供运力数据。'),
 roadDate:B('Report date','报告日期'),source:B('Source','来源'),
 routeChoice:B('Route choice','路线选择'),reportDate:B('Report date','报告日期'),
 closureSymbol:B('Closure symbol; position is schematic','中断符号；位置为示意'),
 limitSymbol:B('Vehicle restriction','车型限制'),
 nextLink:B('Next link','走下一段'),
 photoFail:B('The satellite image could not load. Its date, description, and source remain below.','卫星影像未能加载。下方保留了日期、说明和来源。')
};
const questions = [
 {q:B('Which link changed from closed to passable between the two reports?','两份报告中，哪一路段由中断变为可通行？'),options:[B('Chikwawa–Bangula','奇夸瓦—班古拉'),B('Direct Blantyre–Mulanje','布兰太尔—姆兰杰直达路段'),B('Blantyre city’s M1','布兰太尔市内 M1')],answer:0,explain:B('Report #4 lists Chikwawa–Bangula as blocked. Report #5 lists it as passable.','第 4 号报告记载奇夸瓦—班古拉中断。第 5 号报告记载该路段可通行。')},
 {q:B('Which modeled route to Mulanje uses two reported passable links on 22 March?','3 月 22 日，哪条模型路线由两个可通行路段组成？'),options:[B('Blantyre → Thyolo → Mulanje','布兰太尔 → 蒂约洛 → 姆兰杰'),B('The direct Blantyre–Mulanje link','布兰太尔—姆兰杰直达路段'),B('Any road without a date','任何未注明日期的公路')],answer:0,explain:B('The report lists Blantyre–Thyolo and Thyolo–Mulanje as passable. Joining them is a model choice.','报告记载布兰太尔—蒂约洛、蒂约洛—姆兰杰均可通行。将两段拼接是模型方案。')},
 {q:B('Which alternative does the report name for the blocked M1 in Blantyre city?','报告为布兰太尔市内中断的 M1 点名了哪条替代道路？'),options:[B('Chileka Road','奇莱卡路'),B('Every secondary road','所有支路'),B('An unnamed mountain track','一条未命名山路')],answer:0,explain:B('Both reports explicitly name Chileka Road. The statement concerns the city section of M1.','两份报告均明确写出奇莱卡路。这里描述的是 M1 的市内路段。')},
 {q:B('Why can the heavy truck not use the modeled route toward Chiradzulu?','模型中的重型卡车为什么不能驶向奇拉祖卢？'),options:[B('The reports exclude heavy trucks on that link.','报告记载该路段禁止重型卡车。'),B('All roads in Malawi were closed.','马拉维所有道路都中断了。'),B('The model truck is too slow.','模型卡车开得太慢。')],answer:0,explain:B('A passable road can still have vehicle restrictions. Both reports give this restriction.','可通行的道路仍可能限制车型。两份报告都有这一限制。')},
 {q:B('What does WFP’s estimate of 130,000 people describe on 17 March?','3 月 17 日 WFP 估计的 13 万人，指的是什么？'),options:[B('People the emergency response aimed to help','紧急响应拟帮助的人数'),B('Confirmed recipients in every village','各村已确认收货的人数'),B('The number of trucks available','可用卡车的数量')],answer:0,explain:B('The release describes the response scope. It does not confirm each household received food.','报道描述的是响应范围，不能确认每个家庭都收到食品。')},
 {q:B('What additional evidence would best confirm a household received food?','要确认某个家庭收到食品，最好补充哪项证据？'),options:[B('A local distribution record confirming receipt','确认领取情况的当地分发记录'),B('A satellite picture of clouds','一幅云系卫星影像'),B('A main road marked passable','标为可通行的一条主路')],answer:0,explain:B('Local records connect delivered supplies with recipients. A road status alone cannot establish receipt.','当地记录可以把物资与领取者联系起来。单凭路况不能确认收货。')},
 {q:B('Can the schematic tell you which usable route takes the least real travel time?','这张示意图能说明哪条可用路线实际耗时最少吗？'),options:[B('No. It has no real distances or travel speeds.','不能。图中没有实际距离和速度。'),B('Yes. The shortest drawn line is fastest.','能。画得最短的线就是最快路线。'),B('Yes. Each real road takes equal time.','能。实际道路每段耗时都相同。')],answer:0,explain:B('Equal link time is only a model assumption. Road conditions and distances affect real journeys.','每段耗时相同只是模型假设。实际运输受路况和距离影响。')},
 {q:B('Why is the report date essential when describing road access?','描述道路可达性时，为什么必须注明报告日期？'),options:[B('Conditions can change after repairs or further damage.','维修或进一步损坏都可能改变路况。'),B('The date gives the exact delivery time.','日期能给出准确的送达时刻。'),B('A later report proves every village is accessible.','较晚的报告证明每个村庄都可到达。')],answer:0,explain:B('The reports are snapshots. Main-road access does not establish access along every secondary road.','报告记录的是当时情况。主路通行不能证明所有支路都可通行。')}
];
let state={day:0,dest:'mulanje',alt:true,vehicle:'truck',pos:0,running:!matchMedia('(prefers-reduced-motion: reduce)').matches,selected:'BT'};
let geometry={},points={},segments=[],cargo=null,last=0,visible=true;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let manualPause=reduced.matches;
const plan = () => state.dest==='mulanje' ? (state.alt?['BT','TM']:['BM']) : state.dest==='bangula'?['BC','CG']:state.dest==='liwonde'?['BZ','ZL']:state.dest==='chiradzulu'?['BH']:(state.alt?['CH']:['M1']);
const usable = r => r.s[state.day]==='open'||(r.s[state.day]==='limited'&&state.vehicle==='small');
const label = r => r.label?L(r.label):L(names[r.a])+' – '+L(names[r.b]);
const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function sourceAnchor(day,page){return `<a href="${reports[day].url}#page=${page}" target="_blank" rel="noopener">${esc(L(reports[day].short))} · ${Lab.lang==='zh'?'第 '+page+' 页':'p. '+page} ↗</a>`;}
function stopAt(){const p=plan(),i=p.findIndex(id=>!usable(roadById[id]));return i<0?p.length:i+0.48;}
function positionStatus(){if(state.pos>=stopAt()-0.0001){if(stopAt()<plan().length)return roadById[plan()[Math.floor(stopAt())]].s[state.day]==='limited'?txt.heavy:txt.blocked;return txt.arrived;}return state.running?txt.moving:txt.paused;}
function startAgain(){state.pos=0;drawMap();renderJourney();}
function changePlan(){state.running=!manualPause&&!reduced.matches;state.selected=plan()[0];startAgain();renderControls();renderRouteEvidence();renderLedger();}
function renderControls(){
 $('destination').value=state.dest;$('vehicle').value=state.vehicle;
 $('alternatives').hidden=!['mulanje','city'].includes(state.dest);
 $('direct').textContent=L(state.dest==='city'?txt.m1:txt.direct);$('alternate').textContent=L(state.dest==='city'?txt.chileka:txt.via);
 $('direct').setAttribute('aria-pressed',String(!state.alt));$('alternate').setAttribute('aria-pressed',String(state.alt));
 $('alternatives').setAttribute('aria-label',L(txt.routeChoice));$('dates').setAttribute('aria-label',L(txt.reportDate));
 document.querySelectorAll('[data-date]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.date===state.day)));
 $('mapDate').textContent=L(reports[state.day].date);
 $('quickDetour').textContent=L(state.dest==='mulanje'&&state.alt?txt.compareDirect:txt.sendVia);
}
function renderJourney(){
 const ids=plan(),rs=ids.map(id=>roadById[id]);
 $('journey').textContent=state.dest==='city'?label(rs[0]):[L(names[rs[0].a]),...rs.map(r=>L(names[r.b]))].join(' → ');
 const completed=Math.floor(Math.min(state.pos,ids.length)+0.00001);
 $('linkCount').textContent=Lab.lang==='zh'?`已通过 ${completed} / ${ids.length} 段`:`${completed} / ${ids.length} links completed`;
 $('progress').style.width=(Math.min(state.pos/ids.length,1)*100)+'%';
 const message=L(positionStatus());if($('status').textContent!==message)$('status').textContent=message;
 const stopped=state.pos>=stopAt()-0.0001;
 $('play').textContent=L(state.running&&!stopped?txt.pause:txt.play);$('play').disabled=stopped;$('step').disabled=stopped;
 updateCargo();
}
function renderRouteEvidence(){
 $('routeEvidence').innerHTML=plan().map(id=>{const r=roadById[id];return `<span>${esc(label(r))}: ${esc(L(statuses[r.s[state.day]]))} · ${sourceAnchor(state.day,r.p[state.day])}</span>`;}).join('<br>');
}
function renderLedger(){
 const focused=document.activeElement?.dataset.road;
 $('roadRows').innerHTML=roads.map(r=>`<tr class="${r.id===state.selected?'selected':''}"><td><button type="button" data-road="${r.id}" aria-controls="sourceCard" aria-pressed="${r.id===state.selected}">${esc(label(r))}</button></td>${r.s.map(s=>`<td class="status-cell ${s}">${esc(L(statuses[s]))}</td>`).join('')}</tr>`).join('');
 $('roadRows').querySelectorAll('button').forEach(b=>b.onclick=()=>selectRoad(b.dataset.road,true));
 if(focused)$('roadRows').querySelector(`[data-road="${focused}"]`)?.focus({preventScroll:true});
 renderSourceCard();
}
function selectRoad(id,fromTable){
 const city=['M1','CH'].includes(id);
 if(city!==(state.dest==='city')){
  state.dest=city?'city':({BM:'mulanje',BT:'mulanje',TM:'mulanje',BC:'bangula',CG:'bangula',BZ:'liwonde',ZL:'liwonde',BH:'chiradzulu'})[id];
  state.alt=city?id==='CH':['BT','TM'].includes(id);state.pos=0;state.running=false;
  renderControls();renderRouteEvidence();
 }
 state.selected=id;renderLedger();drawMap();renderJourney();
 const target=fromTable?$('roadRows').querySelector(`[data-road="${id}"]`):$('routeMap').querySelector(`[data-map-road="${id}"]`);target?.focus({preventScroll:true});
}
function renderSourceCard(){
 const r=roadById[state.selected];$('evidenceName').textContent=label(r);
 $('evidenceDetail').innerHTML=r.s.map((s,i)=>`<p><strong>${esc(L(reports[i].date))}</strong><br>${esc(L(statuses[s]))}<br>${sourceAnchor(i,r.p[i])}</p>`).join('')+(r.named?`<p>${esc(L(txt.named))}</p>`:'');
}
const NS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},parent=$('routeMap')){const n=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,String(v));parent.appendChild(n);return n;}
function textAt(x,y,text,attrs={}){const n=svg('text',{x,y,...attrs});n.textContent=text;return n;}
function drawMap(){
 const map=$('routeMap'),w=$('mapStage').clientWidth,h=$('mapStage').clientHeight;
 const focused=document.activeElement?.dataset.mapRoad;
 if(!w)return;
 map.setAttribute('viewBox',`0 0 ${w} ${h}`);map.replaceChildren();
 const title=svg('title',{id:'mapTitle'});title.textContent=L(txt.mapTitle);
 const desc=svg('desc',{id:'mapDesc'});desc.textContent=L(txt.mapDesc);
 // Decorative contours are a few fixed paths, with no per-frame texture work.
 const defs=svg('defs');const pat=svg('pattern',{id:'mapGrid',width:28,height:28,patternUnits:'userSpaceOnUse'},defs);svg('path',{d:'M28 0H0V28',stroke:'#87b7ab','stroke-opacity':'.06',fill:'none'},pat);
 svg('rect',{width:w,height:h,fill:'url(#mapGrid)'});
 for(let i=0;i<5;i++)svg('path',{d:`M${w*.43+i*13} ${h} Q${w*.5+i*17} ${h*.72} ${w+i*16} ${h*.78}`,stroke:'#78a99c','stroke-opacity':'.1',fill:'none'});
 const mobile=w<500,city=state.dest==='city';
 const raw=city?{S:[.17,.54],F:[.82,.54]}: mobile?
 {L:[.30,.09],Z:[.30,.28],H:[.77,.33],B:[.30,.50],M:[.80,.62],T:[.60,.81],C:[.16,.73],G:[.19,.93]}:
 {L:[.59,.10],Z:[.40,.28],H:[.76,.26],B:[.32,.50],M:[.82,.60],T:[.60,.80],C:[.14,.71],G:[.22,.92]};
 points=Object.fromEntries(Object.entries(raw).map(([k,p])=>[k,{x:w*p[0],y:h*p[1]}]));
 geometry={};
 const showing=roads.filter(r=>city?['M1','CH'].includes(r.id):!['M1','CH'].includes(r.id));
 showing.forEach(r=>{
  const a=points[r.a],b=points[r.b];
  let q={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
  if(r.id==='BM')q={x:w*.65,y:h*.44};
  if(city)q={x:w*.5,y:r.id==='M1'?h*.54:h*.05};
  const d=`M${a.x},${a.y} Q${q.x},${q.y} ${b.x},${b.y}`;
  if(plan().includes(r.id))svg('path',{d,class:'route-highlight'});
  const path=svg('path',{d,class:'road '+r.s[state.day]});
  geometry[r.id]={a,b,q,path};
  const middle=pointOn(r.id,.5);
  if(r.s[state.day]!=='open'){
   svg('circle',{cx:middle.x,cy:middle.y,r:12,fill:'#173841',stroke:r.s[state.day]==='closed'?'#ee9e91':'#f0ce83','stroke-width':2});
   textAt(middle.x,middle.y+5,r.s[state.day]==='closed'?'×':'△',{'text-anchor':'middle','aria-hidden':true});
  }
  const hit=svg('path',{d,class:'road-halo',tabindex:0,role:'button','data-map-road':r.id,'aria-controls':'sourceCard','aria-pressed':r.id===state.selected,'aria-label':label(r)+': '+L(statuses[r.s[state.day]])});
  hit.addEventListener('click',()=>selectRoad(r.id,false));hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectRoad(r.id,false);}});
  if(r.id===state.selected)svg('circle',{cx:middle.x,cy:middle.y,r:18,stroke:'#e7e8bb','stroke-width':1,fill:'none','stroke-dasharray':'2 4','pointer-events':'none'});
  if(city)textAt(middle.x,middle.y-20,r.id==='M1'?'M1':L(txt.chileka),{'text-anchor':'middle'});
 });
 for(const[k,p]of Object.entries(points)){
  svg('circle',{cx:p.x,cy:p.y,r:k==='B'||k==='S'?8:6,class:'node'});
  let tx=p.x,ty=p.y-17,anchor='middle';
  if(k==='B'){tx=p.x-12;ty=p.y+5;anchor='end';}
  if(k==='Z'){tx=p.x-12;ty=p.y+5;anchor='end';}
  if(k==='L'){tx=p.x+14;ty=p.y+5;anchor='start';}
  if(k==='T'){ty=p.y+25;}
  if(k==='C'){tx=p.x+13;ty=p.y+5;anchor='start';}
  if(k==='G'){tx=p.x+13;ty=p.y+5;anchor='start';}
  textAt(tx,ty,L(names[k]),{'text-anchor':anchor});
 }
 textAt(w-15,h-13,L(txt.topology),{'text-anchor':'end',class:'topology-note'});
 cargo=svg('g',{'aria-hidden':true,'pointer-events':'none'});
 svg('circle',{r:16,fill:'#f6d18c','fill-opacity':'.11'},cargo);
 svg('rect',{x:-7,y:-7,width:14,height:14,rx:3,fill:'#ffd98a',stroke:'#fff3d4','stroke-width':2},cargo);
 svg('path',{d:'M-4-2H4M-4 2H4',stroke:'#735735','stroke-width':1.5},cargo);
 segments=plan();updateCargo();
 if(focused)map.querySelector(`[data-map-road="${focused}"]`)?.focus({preventScroll:true});
}
function pointOn(id,t){const {a,b,q}=geometry[id];return{x:(1-t)*(1-t)*a.x+2*(1-t)*t*q.x+t*t*b.x,y:(1-t)*(1-t)*a.y+2*(1-t)*t*q.y+t*t*b.y};}
function updateCargo(){if(!cargo||!segments.length)return;const i=Math.min(Math.floor(state.pos),segments.length-1),t=Math.min(1,state.pos-i),id=segments[i];if(!geometry[id])return;const p=pointOn(id,t);cargo.setAttribute('transform',`translate(${p.x},${p.y})`);}
function render(){renderControls();renderJourney();renderRouteEvidence();renderLedger();drawMap();}
function frame(now){
 const dt=last?Math.min((now-last)/1000,.08):0;last=now;
 if(state.running&&visible&&!document.hidden&&state.pos<stopAt()){
  state.pos=Math.min(stopAt(),state.pos+dt/2.3);
  if(state.pos>=stopAt())state.running=false;
  renderJourney();
 }
 requestAnimationFrame(frame);
}
Lab.ready(()=>{
 $('dates').querySelectorAll('button').forEach(b=>b.onclick=()=>{state.day=+b.dataset.date;changePlan();});
 $('destination').onchange=e=>{state.dest=e.target.value;state.alt=false;changePlan();};
 $('vehicle').onchange=e=>{state.vehicle=e.target.value;changePlan();};
 $('direct').onclick=()=>{state.alt=false;changePlan();};$('alternate').onclick=()=>{state.alt=true;changePlan();};
 $('quickDetour').onclick=()=>{state.alt=!(state.dest==='mulanje'&&state.alt);state.dest='mulanje';changePlan();};
 $('play').onclick=()=>{state.running=!state.running;manualPause=!state.running;renderJourney();};
 $('step').onclick=()=>{manualPause=true;state.running=false;state.pos=Math.min(stopAt(),Math.floor(state.pos+.00001)+1);renderJourney();};
 $('replay').onclick=()=>{manualPause=reduced.matches;state.running=!manualPause;startAgain();};
 $('reset').onclick=()=>{manualPause=reduced.matches;state={day:0,dest:'mulanje',alt:true,vehicle:'truck',pos:0,running:!manualPause,selected:'BT'};render();};
 const photo=$('stormPhoto');
 const photoFailure=()=>{if(!photo.isConnected)return;const p=document.createElement('p');p.className='photo-failure';p.textContent=L(txt.photoFail);photo.replaceWith(p);};
 photo.addEventListener('error',photoFailure,{once:true});
 if(photo.complete&&photo.naturalWidth===0)photoFailure();
 new ResizeObserver(()=>drawMap()).observe($('mapStage'));
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.05}).observe($('mapStage'));
 reduced.addEventListener('change',()=>{if(reduced.matches){manualPause=true;state.running=false;renderJourney();}});
 Lab.quiz($('quiz'),questions,{count:8});
 // Keep keyboard focus in the shared quiz after its controls are replaced or disabled.
 $('quiz').addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.matches('.opt'))$('quiz').querySelector('.qnext').focus({preventScroll:true});
  else if(button.matches('.qnext')){
   const question=$('quiz').querySelector('.qtext');question.tabIndex=-1;question.focus({preventScroll:true});
  }
 });
 $('quiz').querySelector('.feedback').setAttribute('role','status');
 const markQuizLive=()=>{$('quiz').querySelectorAll('.qtext small,.qtext>span').forEach(el=>el.setAttribute('data-read-live',''));};
 new MutationObserver(markQuizLive).observe($('quiz').querySelector('.qtext'),{childList:true});markQuizLive();
 render();requestAnimationFrame(frame);
});
Lab.onLang(()=>{
 render();const photo=$('stormPhoto');if(photo)photo.alt=Lab.lang==='zh'?photo.dataset.altZh:'Cyclone Freddy’s clouds over the Mozambique Channel on 8 March 2023';
 const fail=document.querySelector('.photo-failure');if(fail)fail.textContent=L(txt.photoFail);
});
// Include fixed controls, map labels, and every random quiz item in both languages.
// Chosen report dates, route readouts, progress, and quiz counters use the live path.
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 const staticText=[...document.querySelectorAll('[data-zh]')].filter(el=>!el.closest('[data-read-live]')).flatMap(el=>[[el.dataset.en||el.textContent,'en'],[el.dataset.zh,'zh']]);
 const roadLabels=roads.flatMap(r=>['en','zh'].map(lang=>[r.label?r.label[lang]:names[r.a][lang]+' – '+names[r.b][lang],lang]));
 const feedback=['en','zh'].flatMap(lang=>[
  [lang==='zh'?'✅ 答对了！':'✅ Correct!',lang],
  [lang==='zh'?'下一题 ▶':'Next question ▶',lang],
  [lang==='zh'?'再来一轮 ↺':'Play again ↺',lang],
  ...questions.map(q=>[(lang==='zh'?'❌ 不对，正确答案：':'❌ Not quite. Answer: ')+q.options[q.answer][lang],lang])
 ]);
 Lab.registerPool([...staticText,...roadLabels,...feedback,...fixed.flatMap(x=>[[x.en,'en'],[x.zh,'zh']])]);
}
})();
