(() => {
 'use strict';
 const {$,$$,L}=Lab,art=ChangbaiArt;
 const tr=(en,zh)=>({en,zh}),zh=()=>Lab.lang==='zh';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const fixed=$$('header [data-zh],main [data-zh]').map(el=>[el,tr(el.textContent,el.dataset.zh)]);
 const {levels}=art,stops=[900,1500,1950,2250];
 const progress=Array.from({length:5},(_,i)=>tr(i+' of 4 belts collected','已收集 '+i+' 个植被带，共 4 个'));
 const belts=[
  [tr('Mixed forest','针阔混交林带'),tr('About 600–1,200 m','约 600 至 1200 米'),
   tr('Look at the crowns, the leafy tops of the trees. Korean pines have needles. Trees with broad, flat leaves grow beside them on the warmer lower slope.','树顶枝叶展开的部分叫树冠。找找两种不同的树冠。红松的叶子像针。山坡下部较暖，阔叶树也能和红松一起生长。')],
  [tr('Conifer forest','针叶林带'),tr('About 1,200–1,800 m','约 1200 至 1800 米'),
   tr('Pointed crowns fill the view. Conifers bear cones and often have needle-shaped leaves. Cold-tolerant conifers dominate as the warm season shortens.','满眼都是尖尖的树冠。针叶树结球果，叶子常像细针。暖季渐短，耐寒的针叶树占了优势。')],
  [tr('Erman’s birch forest','岳桦林带'),tr('About 1,800–2,100 m','约 1800 至 2100 米'),
   tr('Look for pale, bending trunks. Erman’s birch is a broadleaf tree that tolerates cold. Near the forest edge, many grow low in the wind.','浅色的树干弯弯曲曲。岳桦是一种耐寒的阔叶树。接近森林上限时，风大，许多岳桦长得矮小。')],
  [tr('Alpine tundra','高山苔原带'),tr('About 2,100–2,400 m','约 2100 至 2400 米'),
   tr('Look down for tiny flowers. On this cold, windy slope, the short summer limits tree growth. Low shrubs and herbs form alpine tundra.','低头看，地面还有小花。这里风大天冷，夏季很短，树木难以成林。低矮的灌木和草本植物组成了高山苔原。')]
 ];
 const transitions=[
  tr('Mixed forest meets conifers','针阔混交林与针叶林交接'),
  tr('Conifers meet birches','针叶林与岳桦林交接'),
  tr('Birches meet tundra','岳桦林与高山苔原交接')
 ];
 const words={
  pause:tr('Pause','暂停'),go:tr('Ride','上山'),again:tr('Ride again','再乘一次'),
  save:tr('Pin this sketch','夹入观察册'),remove:tr('Unpin this sketch','取下这张速写'),
   border:tr('Approximate boundary','大致分界'),crossing:tr('Between belts','植被带交界处'),
  overlap:tr('The sketch shows both neighbors. The boundary is approximate. Nearby patches may contain plants from either side.','速写里能看到两边的植物。资料给出的是大致分界。附近可能同时见到两侧的植物。'),
  sharp:tr('The diagram draws a line between neighboring belts. Try blending their edges. Keep an eye on A and B.','图上用一条线分开相邻的植被带。试着让颜色逐渐过渡，留意甲、乙两点。'),
  soft:tr('Where plants from neighboring belts grow together, they form a transition zone. The diagram shows that zone with blended colors. Points A and B stay where they are.','相邻植被带的植物可能交错生长，形成过渡带。图上用渐变色表示过渡带，甲、乙两点仍在原处。'),
  photo:tr('Pale trunks curve and fork among green leaves below Changbai Waterfall.','长白瀑布下，浅色的岳桦树干在绿叶间弯曲分叉。')
 };
 const details=[
  tr('Follow one pale trunk from the ground into the leaves. The photograph alone cannot give its elevation.','沿着一根浅色树干向上看，直到绿叶深处。单凭照片无法判断这里的海拔。'),
  tr('Short, dark strokes cross the pale bark. The view is three times larger, but there is no ruler for measuring the trunk.','浅色树皮上有一道道深色短横纹。画面放大了三倍。没有标尺，仍量不出树干有多粗。'),
  tr('At the right, one trunk splits and curves toward the light. Its shape alone cannot tell us how fast the wind blew.','右边的树干分了叉，向亮处弯去。只看树形，推算不出这里的风速。')
 ];
 const regions=[
  [tr('Temperate forest','温带森林'),tr('A forest of broadleaf trees can include conifers too. Look back at the two crown shapes at 900 m.','温带森林里，阔叶树可以和针叶树混生。回想海拔 900 米处的两种树冠。')],
  [tr('Boreal forest','北方针叶林'),tr('Broad conifer forests grow in colder northern lowlands. Their trees have pointed crowns like those at 1,500 m on Changbai.','更靠北的寒冷地区，低地上分布着大片针叶林。那里的树冠和长白山海拔 1500 米处的树冠一样尖。')],
  [tr('Arctic tundra','北极苔原'),tr('Low plants cover parts of the far north. They resemble alpine tundra at 2,250 m. The two places can have different species and hours of daylight.','遥远的北方有些地方也长满低矮植物，很像海拔 2250 米处的高山苔原。两地的物种和日照时长却可能不同。')]
 ];
 const counterparts=[0,1,3];
 const revisit=counterparts.map(k=>tr('See Changbai at '+stops[k].toLocaleString('en-US')+' m','回到长白山海拔 '+stops[k]+' 米处'));
 function readable(el,text){
   el.lang=Lab.lang;
   el.dataset.readPara=JSON.stringify([text]);
 }
 function say(el,pair){
   const text=L(pair);
   if(el.lang!==Lab.lang || el.dataset.readPara!==JSON.stringify([text])){
     el.textContent=text;
     readable(el,text);
   }
 }
 function live(el,text){
   el.dataset.readLive='';
   say(el,text);
 }
 const meters=m=>zh()?m+' 米':m.toLocaleString('en-US')+' m';
 const kind=m=>levels.slice(1,-1).filter(v=>m>=v).length;
 const boundary=m=>levels.slice(1,-1).indexOf(m);
 const name=m=>boundary(m)<0?belts[kind(m)][0]:transitions[boundary(m)];
 const span=m=>boundary(m)<0?belts[kind(m)][1]:words.border;
 const drawing=m=>boundary(m)<0?kind(m):[kind(m)-1,kind(m)];
 function button(host,click){
   const b=document.createElement('button');
   b.type='button'; b.addEventListener('click',click);host.append(b);return b;
 }
 function sketch(b,i){
   const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
   b.append(canvas);art.sketch(canvas,i);
 }
 function add(b,tag){
   const el=document.createElement(tag);b.append(el);return el;
 }
 const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
 const lift=$('#lift'),probe=$('#probe'),width=$('#width'),notes=new Set();
 let project;
 function markHeight(){
   if(!project)return;
   const {x,y}=project(elevation);
   Object.assign($('#track').style,{left:x+'px',top:y+'px'});
 }
 let elevation=900,running=false,frame=0,prior=0,wait=0,lastKey='',lastShown=-1;
 const stationButtons=stops.map(m=>button($('#stops'),()=>seek(m)));
 function pinLabel(){
   const on=notes.has(elevation);
   say($('#pin'),on?words.remove:words.save);pressed($('#pin'),on);
 }
 function renderNotes(){
   const host=$('#pins');host.replaceChildren();
   $('#clear').disabled=!notes.size;
   const collected=new Set();
   for(const m of [...notes].sort((a,b)=>a-b)){
     if(boundary(m)<0)collected.add(kind(m));
     const b=button(host,()=>returnTo(m));
     b.dataset.height=m;
     pressed(b,m===elevation);
     sketch(b,drawing(m));live(add(b,'strong'),meters(m));say(add(b,'span'),name(m));say(add(b,'small'),span(m));
   }
   say($('#progress'),progress[collected.size]);
   $('#earned').hidden=collected.size!==4;
   pinLabel();
 }
 $('#pin').onclick=()=>{
   pause();if(notes.has(elevation))notes.delete(elevation);else notes.add(elevation);
   renderNotes();
 };
 $('#clear').onclick=()=>{notes.clear();renderNotes()};
 function show(m,force=false){
   const t=(m-600)/1800,{x,y,wire}=art.position(t);
   const left=x*100+'%',top=y*100+'%';
   Object.assign($('#car').style,{left,top:wire*100+'%'});
   Object.assign($('#dot').style,{left,top});
   Object.assign($('#guide').style,{left,top,right:'57px'});
   elevation=Math.round(m/25)*25;
   if(elevation===lastShown&&!force)return;
   lastShown=elevation;
   for(const slider of [lift,probe]){
     slider.value=elevation;
     slider.setAttribute('aria-valuetext',meters(elevation)+' · '+L(name(elevation)));
   }
   markHeight();
   live($('#probeAlt'),meters(elevation));
   say($('#probeBelt'),name(elevation));
   live($('#alt'),meters(elevation));
   live($('#rise'),zh()?'比 600 米高 '+meters(elevation-600):'+'+meters(elevation-600)+' from 600 m');
   stationButtons.forEach((b,i)=>pressed(b,stops[i]===elevation));
   $$('#pins button').forEach(b=>pressed(b,+b.dataset.height===elevation));
   pinLabel();
   const key=Lab.lang+':'+drawing(elevation);
   if(key!==lastKey||force){
     lastKey=key;art.sketch($('#sketch'),drawing(elevation));
     say($('#beltTag'),boundary(elevation)<0?name(elevation):words.crossing);
     if(!motion.matches)$('#sketch').animate?.([{opacity:.68},{opacity:1}],{duration:280});
     say($('#belt'),name(elevation));say($('#bounds'),span(elevation));
     say($('#clue'),boundary(elevation)<0?belts[kind(elevation)][2]:words.overlap);
   }
 }
 function transport(){say($('#play'),running?words.pause:elevation===2400?words.again:words.go)}
 function pause(){
   cancelAnimationFrame(frame);running=false;show(elevation);transport();
 }
 function seek(m){pause();show(m);transport()}
 function returnTo(m){
   seek(m);lift.focus({preventScroll:true});
   $('#scene').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
 }
 let locationM=900;
 function tick(time){
   if(!running)return;
   const dt=prior?Math.min(80,time-prior):0;prior=time;
   if(wait>0)wait-=dt;
   else{
     const dest=tour.find(m=>m>locationM)||2400;
     locationM=motion.matches?dest:Math.min(dest,locationM+dt*.105);
     show(locationM);
     if(locationM===dest)wait=motion.matches?3900:boundary(dest)<0?2600:2200;
     if(locationM===2400){pause();return}
   }
   frame=requestAnimationFrame(tick);
 }
 const tour=[...stops,...levels.slice(1)].sort((a,b)=>a-b);
 function play(){
   if(running)return;
   if(elevation===2400)show(900);
   prior=0;locationM=elevation;running=true;wait=motion.matches?1500:0;transport();
   frame=requestAnimationFrame(tick);
 }
 $('#play').onclick=()=>running?pause():play();
 $('#replay').onclick=()=>{seek(900);play()};
 $('#reset').onclick=()=>seek(900);
 for(const el of [lift,probe,$('#pin')])el.addEventListener('focus',pause);
 // Keep the initial grip offset so the cabin never jumps when picked up.
 const car=$('#car');
 let grip=null,edit=null,aborted=null;
 function cancelEdit(){
   if(grip){
     const {m,id}=grip;grip=null;
     if(car.hasPointerCapture(id))car.releasePointerCapture(id);
     seek(m);
   }
   if(edit){
     const {el,saved,change}=edit;aborted=edit;edit=null;el.value=saved;change(+saved);
   }
 }
 car.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||grip||edit)return;
   pause();car.setPointerCapture(e.pointerId);
   grip={id:e.pointerId,x:e.clientX,m:elevation,span:$('#scene').clientWidth*.72};
 });
 car.addEventListener('pointermove',e=>{
   if(grip?.id!==e.pointerId)return;
   const steps=Math.round((e.clientX-grip.x)*72/grip.span);
   show(Math.min(2400,Math.max(600,grip.m+steps*25)));transport();
 });
 function release(e){
   if(grip?.id!==e.pointerId)return;
   const initial=grip.m;grip=null;
   if(e.type!=='pointerup')seek(initial);
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])car.addEventListener(event,release);
 window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelEdit()});
 window.addEventListener('blur',cancelEdit);
 motion.addEventListener('change',()=>{cancelEdit();pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelEdit();pause()}});
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting&&running)pause();
 }).observe($('#ride .exhibit'));

 let edge=1800,blend=false;
 const edgeButtons=levels.slice(1,-1).map(m=>button($('#edges'),()=>{edge=m;profile()}));
 function graph(){
   project=art.chart($('#chart'),width.value/10,edge,blend);
   markHeight();
 }
 function profile(){
   const k=width.value/10,lo=edge-150,hi=edge+150;
   live($('#factor'),k.toFixed(1)+'×');
   width.setAttribute('aria-valuetext',zh()?k.toFixed(1)+' 倍':k.toFixed(1)+' times');
   edgeButtons.forEach((b,i)=>pressed(b,edge===levels[i+1]));
   $('#a').textContent=zh()?'甲':'A';$('#b').textContent=zh()?'乙':'B';
   live($('#low'),(zh()?'甲 · ':'A · ')+meters(lo));live($('#high'),(zh()?'乙 · ':'B · ')+meters(hi));
   say($('#lowBelt'),name(lo));say($('#highBelt'),name(hi));
   const x=m=>((m-600)/100).toFixed(1);
   live($('#delta'),zh()?x(hi)+' − '+x(lo)+' = 3 千米（水平） · 上升 300 米':x(hi)+' − '+x(lo)+' = 3 km across · 300 m rise');
   pressed($('#fade'),blend);say($('#effect'),blend?words.soft:words.sharp);
   graph();
 }
 $('#fade').onclick=()=>{blend=!blend;profile()};
 $('#restore').onclick=()=>{seek(900);width.value=15;edge=1800;blend=false;profile()};
 // Native sliders handle touch and keyboard. Roll back a cancelled pointer edit.
 function range(el,change,before=()=>{}){
   el.addEventListener('pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||grip||edit){e.preventDefault();return}
     aborted=null;
     edit={el,id:e.pointerId,saved:el.value,change};before();
   });
   el.addEventListener('keydown',e=>{if(e.key!=='Escape')aborted=null});
   el.addEventListener('input',()=>{
     // Some browsers keep sending native slider input while Escape is held.
     if(aborted?.el===el){el.value=aborted.saved;return}
     change(+el.value);
   });
 }
 window.addEventListener('pointerup',e=>{
   if(edit?.id===e.pointerId)edit=null;
   if(aborted?.id===e.pointerId)aborted=null;
 },true);
 for(const type of ['pointercancel','lostpointercapture']){
   window.addEventListener(type,e=>{if(edit?.id===e.pointerId)cancelEdit()},true);
 }
 range(lift,seek,pause);range(probe,seek,pause);range(width,profile);
 let lens=0,region=2;
 function zoom(i){
   lens=i;
   $('#photo').style.transformOrigin=['center','34% 55%','72% 65%'][i];
   $('#photo').style.transform='scale('+(i?3:1)+')';
   $$('#lens button').forEach((b,j)=>pressed(b,i===j));say($('#detail'),details[i]);
 }
 $$('#lens button').forEach((b,i)=>b.onclick=()=>zoom(i));
 function noPhoto(){
   $('#photo').hidden=$('#lens').hidden=$('#detail').hidden=true;$('#fallback').hidden=false;
 }
 $('#photo').onerror=noPhoto;
 if($('#photo').complete&&!$('#photo').naturalWidth)noPhoto();
 const regionButtons=regions.map((r,i)=>{
   const b=button($('#regions'),()=>compare(i));
   sketch(b,counterparts[i]);add(b,'span');return b;
 });
 function compare(i){
   region=i;regionButtons.forEach((b,j)=>pressed(b,i===j));say($('#echo'),regions[i][1]);
   say($('#revisit'),revisit[i]);
 }
 $('#revisit').onclick=()=>returnTo(stops[counterparts[region]]);
 function localize(){
   cancelEdit();
   if(!Lab.topic)document.title=L(tr('Vegetation Belts on Changbai’s North Slope','沿长白山北坡读植被带'))+' · '+L(Lab.UI.home);
   fixed.forEach(([el,t])=>readable(el,L(t)));
   $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
   if(Lab.subject)$('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
   $('.lab-lang [data-lang=en]')?.setAttribute('aria-label',zh()?'切换到英语':'English');
   $('.lab-lang [data-lang=zh]')?.setAttribute('aria-label',zh()?'中文':'Switch to Chinese');
   stationButtons.forEach((b,i)=>say(b,meters(stops[i])));
   edgeButtons.forEach((b,i)=>say(b,meters(levels[i+1])));
   regionButtons.forEach((b,i)=>say($('span',b),regions[i][0]));
   $('#bands').replaceChildren();
   belts.forEach(([title,range],i)=>{
     const box=add($('#bands'),'div');box.className='band';box.style.setProperty('--color',art.hues[i]);
     say(add(box,'b'),(i+1)+' · '+L(title));say(add(box,'span'),range);
   });
   $('#photo').alt=L(words.photo);
   show(elevation,true);transport();renderNotes();profile();zoom(lens);compare(region);
 }
 Lab.onLang(localize);
 const sizeObserver=new ResizeObserver(entries=>{
   for(const {target} of entries)if(target.id==='scene')art.hill($('#hill'));else graph();
 });
 sizeObserver.observe($('#scene'));sizeObserver.observe($('#plot'));
 new MutationObserver(graph).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',graph);
 Lab.ready(()=>{
   $('.lab-footer > p')?.replaceWith($('#standard'));
   if(!motion.matches&&!Lab.collectAll&&!document.hidden)play();
 });
 const all=[...fixed.map(([,t])=>t),...belts.flat(),...transitions,...Object.values(words),...details,...regions.flat(),...progress,...revisit];
 Lab.readAll(()=>[...all.map(t=>L(t)),...[...stops,...levels.slice(1,-1)].map(meters),
   ...belts.map(([title],i)=>(i+1)+' · '+L(title))].map(t=>[t,Lab.lang]));
 const item=(q,options,answer,explain)=>({q,options,answer,explain});
 const quiz=[
   item(tr('What does the lift profile show?','缆车剖面图展示了什么？'),[
     tr('A view from above the whole mountain','整座山的俯视图'),
     tr('A side view along one north slope route','沿北坡一条路线的侧面图'),
     tr('An average of every slope in Jilin','吉林所有山坡的平均情况')],1,
     tr('A profile follows one line across the landscape. Other slopes can have different conditions.','剖面图沿一条路线画出地面起伏。其他山坡的环境可能不同。')),
   item(tr('Which sequence fits the climb from 900 to 2,250 m?','从海拔 900 米升到 2250 米，依次经过哪些植被带？'),[
     tr('Mixed forest, conifers, birches, tundra','针阔混交林、针叶林、岳桦林、高山苔原'),
     tr('Mixed forest, birches, conifers, tundra','针阔混交林、岳桦林、针叶林、高山苔原'),
     tr('Tundra, birches, conifers, mixed forest','高山苔原、岳桦林、针叶林、针阔混交林')],0,
     tr('Conifers dominate the middle stretch. Cold-tolerant birches form the last forest before tundra.','山腰以针叶林为主。耐寒的岳桦组成进入苔原前的最后一片森林。')),
   item(tr('Which height lies well inside the conifer belt in the profile?','按剖面图，哪个海拔位于针叶林带中部？'),[
     tr('900 m','900 米'),tr('1,950 m','1950 米'),tr('1,500 m','1500 米')],2,
     tr('The source places conifers roughly between 1,200 and 1,800 m. Their midpoint is 1,500 m.','资料把针叶林带大致划在海拔 1200 至 1800 米之间。中间的海拔是 1500 米。')),
   item(tr('You climb from 1,650 to 1,950 m over 3 horizontal kilometers. How much do you rise?','水平前进 3 千米，海拔从 1650 米升到 1950 米。上升了多少？'),[
     tr('300 m','300 米'),tr('3,000 m','3000 米'),tr('1,950 m','1950 米')],0,
     tr('Subtract starting elevation from ending elevation. The 3 km measures distance across.','用终点海拔减去起点海拔，得到 300 米。3 千米表示水平距离。')),
   item(tr('You widen only the horizontal scale. What changes?','只把剖面图横向拉宽，什么会改变？'),[
     tr('The elevation of the last trees','最高处树木的海拔'),
     tr('How steep the drawing looks','图上看起来的陡缓程度'),
     tr('The real distance between sites','两点间的实际距离')],1,
     tr('The same rise spreads across more space on paper. The slope looks gentler.','同样的高差在纸上横向铺得更开，山坡看着更缓。')),
   item(tr('Why is it hard for trees to form a forest above the treeline here?','这里越过林线后，树木为什么难以成林？'),[
     tr('The climb moves far toward the Arctic.','上山途中向北极移动了很远。'),
     tr('All plants need tall trees for shade.','所有植物都需要大树遮阴。'),
     tr('Cold shortens the growing season, and strong winds add stress.','低温缩短生长季，强风也妨碍树木生长。')],2,
     tr('Trees have less warm time to grow. Low plants can still flower in the short summer.','树木能利用的暖季更短。低矮植物仍能在短暂的夏季开花。')),
   item(tr('Forest ended near 1,950 m. Why were birches still recorded around 2,050 m?','连片树林约在 1950 米处结束。为什么约 2050 米处仍有岳桦记录？'),[
     tr('Sheltered hollows held scattered groups.','背风的洼地还长着零星树群。'),
     tr('Every slope has a forest ending at exactly 2,100 m.','所有山坡的森林都恰好在 2100 米结束。'),
     tr('The study measured horizontal distance instead.','研究记录的是水平距离。')],0,
     tr('A group can grow above continuous forest. Local shelter and the definition of the edge both matter.','连片树林上方还能有小片树群。局地环境和划分林线的标准都会影响结果。')),
   item(tr('What can we infer from similar low plants on Changbai and in the Arctic?','长白山高处和北极地区都有低矮植物。可以做出什么推断？'),[
     tr('Both places have identical daylight all year.','两地全年的日照时长完全相同。'),
     tr('Cool conditions can limit trees in both places.','两地的寒冷环境都可能限制树木生长。'),
     tr('We can convert meters directly into degrees of latitude.','可以把海拔米数直接换算成纬度。')],1,
     tr('Elevation and latitude can both affect warmth. Similar vegetation does not guarantee the same climate.','海拔和纬度都能影响热量条件。植被相似的地方，气候也可能有差别。'))
 ];
 const quizHost=$('#quiz');
 Lab.quiz(quizHost,quiz);
 if(window.Lab && Lab.collectAll && Lab.registerPool){
   Lab.registerPool(()=>{
     const rows=[Lab.UI.again,Lab.UI.nextQ,Lab.UI.right,...quiz.flatMap((q,i)=>[
       q.q,...q.options,q.explain,Lab.fmt(Lab.UI.q,{n:i+1,t:quiz.length}),L(Lab.UI.wrong)+L(q.options[q.answer])
     ]),...Array.from({length:quiz.length+1},(_,s)=>Lab.fmt(Lab.UI.done,{s,t:quiz.length}))];
     return rows.map(t=>[L(t),Lab.lang]);
   });
 }
 $('#quiz .feedback').setAttribute('role','status');
 function readQuiz(){
   $$('.feedback,.qnext,[data-noread]',quizHost).forEach(el=>{
     if(el.textContent&&el.style.display!=='none')readable(el,Lab.mixText(el));
     else delete el.dataset.readPara;
   });
 }
 new MutationObserver(readQuiz).observe($('#quiz'),{subtree:true,childList:true});
 Lab.onLang(readQuiz);
 $('#quiz').addEventListener('click',event=>{
   const target=event.target.closest('.opt')?$('#quiz .explain'):event.target.closest('.qnext')?$('#quiz .qtext'):null;
   if(target){target.tabIndex=-1;target.focus()}
 });
})();
