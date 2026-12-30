/* Original SVG theatre. No audio, external art, measurements or weather data. */
(() => {
'use strict';
const B=(en,zh)=>({en,zh}),$=s=>document.querySelector(s),L=x=>Lab.L(x);
const WORDS={
 trying:B('Playing your reading','正在演你选的读法'),back:B('Back to the supported reading','回到原句支持的读法'),
 supported:B('The sentence in pictures','把原句演出来'),weather:B('Weather from the text','课文中的天气'),
 return:B('Show the supported scene','看原句支持的画面'),again:B('Replay this scene','重演这一幕'),
 pause:B('Pause scene','暂停这一幕'),play:B('Continue scene','继续这一幕'),
 still:B('Still pictures · reduced motion','静态分镜 · 已减少动态效果'),
 rainy:B('Long rain','连绵阴雨'),sunny:B('Spring sunlight','春日晴光'),moon:B('Moonlight','晴朗月夜'),
 nights:B('The drawn nights are invented. 或 gives no number or proportion.','图中的夜晚是画出来的。“或”没有给出次数或比例。'),
 ending:B('The playful reading ends here. The picture now follows the text.','有趣的误读演完了。现在的画面回到原句。'),
 manual:B('Use “Show the supported scene” to reach the ending without motion.','点击“看原句支持的画面”，不用动画也能看到结尾。'),
 weatherHelp:B('Weather changes the view. Paragraphs 3–4 connect these views with sorrow and joy.','天气改变湖景。三、四段接着写登楼者因景而悲、因景而喜。')
};
const WEATHER={
 rain:{label:WORDS.rainy,quote:'霪雨霏霏，连月不开',why:B('Rain falls thickly; months pass without clear skies. 开 means the weather clears.','阴雨下个不停，接连几个月不放晴。“开”指天气放晴。')},
 sun:{label:WORDS.sunny,quote:'春和景明，波澜不惊',why:B('Spring is mild, sunlight is bright, and the lake is calm. 景 means sunlight.','春风和暖，阳光明亮，湖面平静。“景”指日光。')},
 moon:{label:WORDS.moon,quote:'长烟一空，皓月千里',why:B('The broad mist clears completely; bright moonlight spreads far. 一 means completely here.','大片烟雾完全散去，皎洁月光照向远处。“一”在这里指全。')}
};
// Each cell describes precisely the scene drawn below. Grammar and evidence follow it in the lens.
const ACTS={
 'or-scene':[
 B('Several drawn nights pass. Mist covers most; on one it clears and moonlight reaches the water.','画中的几个夜晚接连过去。多数有雾，其中一晚雾散，月光照到湖面。'),
 B('An arrow tries to find the mist’s owner. It checks the tower and the boat, then comes back empty.','箭头替烟雾找主人。它问过楼和小船，空着手回来了。'),
 B('The moon waits behind a curtain of mist. “Perhaps” leaves the clearing undecided.','月亮等在雾帘后。“或许”让烟雾是否消散悬着未定。')],
 'qi-size':[
 B('The tower grows, then shrinks, then grows again. “Sometimes” has turned one rebuilding into repeated jobs.','楼一会儿变大，一会儿缩回，又变大。“有时”把一次修楼演成了反复施工。'),
 B('The old outline stays behind as the tower grows. 其 ties the old size to this tower.','旧轮廓留在后面，楼扩大了。“其”把原有规模连到这座楼。'),
 B('Two builders hold a plank between them. Neither knows whether to put it down or build.','两个工匠捧着一块木板，放下也不是，动工也拿不定主意。')],
 'qi-on':[
 B('A poem lands, lifts off, and lands again. A time word still cannot tell it where to stay.','诗文落下，又飞起，再落下。时间词还是没告诉它该待在哪里。'),
 B('Poems settle onto the tower. 其 gives 上 a place: upon that tower.','诗文落在楼上。“其”给“上”找到了位置：在那座楼上。'),
 B('The poems hover over the lake like sheets waiting for a wall. The place has gone missing.','诗文飘在湖面上，像在等一面墙。刻诗的位置不见了。')],
 'qi-joy':[
 B('The visitor smiles, stops, and smiles again. “Sometimes” has added a schedule for happiness.','登楼者笑一阵，停一阵，又笑起来。“有时”给快乐排起了班。'),
 B('The visitor holds a cup in the breeze. 其 points to that joyful state, just described.','登楼者迎风举杯。“其”指向刚刚写出的那喜悦的神态。'),
 B('The visitor holds up a cup and a question mark. “Perhaps” makes an already described joy uncertain.','登楼者一手举杯，一手举问号。“或许”让刚写明的喜悦变得不确定。'),
 B('The tower grows a smiling face and raises a cup. Taking “its” as the tower’s has given the building the joy.','楼长出笑脸，举起酒杯。把“其”硬接成楼的“它的”，楼自己乐起来了。')],
 'or-mind':[
 B('The third figure copies the sad traveler, then the happy traveler. Their steadiness keeps slipping away.','第三个人一会儿跟着悲，一会儿跟着喜，始终稳不住。'),
 B('Two travelers tug at a label for the third figure. “Belongs to those two” cannot explain the difference.','两位登楼者拉住第三个人的标签。“属于那两种”说不清他为何不同。'),
 B('One traveler droops in rain; another rejoices in sun. The third stays steady as both skies pass.','一人因雨而悲，一人因晴而喜。第三个人经历阴晴，态度依旧。')],
 'qi-people':[
 B('Concern travels toward the people, then takes a break. “Sometimes” has inserted pauses into that concern.','牵挂走向百姓，走着走着歇了下来。“有时”给忧虑加了间歇。'),
 B('Concern travels from the official toward the people under their care. 其 links them.','牵挂从为官者走向所治的百姓。“其”把他们联系起来。'),
 B('The official sends a question mark toward the people. “Perhaps” leaves their concern undecided.','为官者向百姓送去一个问号。“或许”让这份忧虑变成未定。')],
 'qi-ruler':[
 B('Concern heads toward the distant ruler, then circles back for a rest. “Sometimes” limits its occasions.','牵挂奔向远处的君主，又绕回来歇一歇。“有时”限制了忧虑出现的时候。'),
 B('From far away, concern reaches toward the ruler. Distance changes the setting, while the concern continues.','远离朝廷的人仍牵挂君主。处境变了，忧虑还在。'),
 B('A question mark floats halfway to the ruler. “Perhaps” leaves the concern hanging in the air.','问号飘到君主面前的一半路程，悬在空中。“或许”让忧虑迟迟未定。')],
 'qi-saying':[
 B('The reply appears on a repeating timetable. “Sometimes” turns an imagined answer into scheduled speech.','答语挤上反复出现的时刻表。“有时”把设想的回答演成了定时发言。'),
 B('The tower takes the speaking part and announces the saying. This playful “its” has found the wrong speaker.','楼抢过了说话的位置，念起答语。这个有趣的“它的”找错了说话者。'),
 B('A thought bubble rises from the author. Inside it, an imagined ancient person gives the whole reply.','作者头上浮出思考泡泡。泡泡里的古仁人说出整句设想的答语。')]
};
const face=(x,y,mood='happy',scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})"><path class="yw-robe" d="M-12 5Q0-5 12 5L22 55Q0 65-22 55Z"/><path d="M-6 59l-5 15m17-15 5 15"/><circle class="yw-face" cy="-10" r="15"/><path fill="#183c47" d="M-16-17q16-25 32 0Z"/><path stroke="#193943" d="M-7-11h1m12 0h1M-6 ${mood==='sad'?1:-3}q6 ${mood==='sad'?-8:mood==='steady'?0:9} 12 0" fill="none"/></g>`;
const question=(x,y)=>`<g class="yw-float"><circle class="yw-bubble" cx="${x}" cy="${y}" r="23"/><text x="${x}" y="${y+8}" text-anchor="middle">?</text></g>`;
const arrow=(x,y,x2,y2)=>`<path class="yw-dash" d="M${x} ${y}Q${(x+x2)/2} ${Math.min(y,y2)-45} ${x2} ${y2}" marker-end="url(#ywArrow)"/>`;
const paper=(x,y)=>`<g class="yw-float"><rect class="yw-paper" x="${x}" y="${y}" width="56" height="41" rx="3"/><path d="M${x+8} ${y+12}h39m-39 8h33m-33 8h37" stroke="#3c5b5d" stroke-width="2"/></g>`;
let o=null,m=0,phase=0,elapsed=0,last=0,raf=0,paused=false,inView=false,weatherOnly=false,weather='moon',lastBeat=-1;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let initialized=false,currentArt=null;
function environment(w,misty=false){
 const sun=w==='sun',rain=w==='rain';
 $('#sky stop').setAttribute('stop-color',sun?'#477d85':rain?'#283e4b':'#102b40');
 $('#sky stop:last-child').setAttribute('stop-color',sun?'#acc8b4':rain?'#5e7277':'#365e69');
 $('.yw-moonall').style.opacity=rain?'0':misty?'.16':'1';
 $('.yw-moonall circle:last-child').setAttribute('fill',sun?'#f9db92':'#f7e8ba');
 $('.yw-glint').style.opacity=rain||misty?'0':'1';
 $('.yw-mist').style.opacity=rain?'.3':misty?'.3':'.1';
 const layer=rain?`<g stroke="#b3d0cf" stroke-width="2" opacity=".55">${Array.from({length:28},(_,i)=>`<path d="M${18+i*22} ${20+(i%5)*33}l-15 40"/>`).join('')}</g><path d="M218 224q15-13 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0M232 254q15-13 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="#9eb8ad" stroke-width="2.5" opacity=".6"/>`:sun?'<g fill="none" stroke="#e0e9cf" stroke-width="2"><path d="M325 83q8-9 16 0q8-9 16 0m24 13q8-9 16 0q8-9 16 0"/></g>':'';
 if($('#weatherLayer').dataset.weather!==w){$('#weatherLayer').innerHTML=layer;$('#weatherLayer').dataset.weather=w;}
}
function paint(){
 if(!o)return;
 const supported=phase===1||m===o.correct,reading=supported?o.correct:m;
 const beat=Math.floor(elapsed/1100);lastBeat=Math.floor(elapsed/150);
 let art='',w=weather,misty=false;
 const tower=$('.yw-tower');tower.style.transform='';tower.style.transformOrigin='105px 250px';tower.style.opacity='1';
 if(weatherOnly){environment(weather);if(currentArt!==''){$('#actors').innerHTML='';currentArt='';}return;}
 switch(o.id){
 case 'or-scene':
   w='moon';misty=reading===0?elapsed<3500:reading===2;
   if(reading===0){art=[0,1,2,3].map((n)=>`<g opacity="${Math.min(3,beat)===n?1:.35}"><rect class="yw-bubble" x="${310+n*59}" y="32" width="48" height="49" rx="7"/><circle cx="${334+n*59}" cy="49" r="8" fill="#eddaa4"/>${n<3?`<path d="M${316+n*59} 53h36m-34 8h32" stroke="#a5c2c0" stroke-width="7"/>`:''}</g>`).join('');}
   else if(reading===1)art=arrow(360,110,beat%2?110:415,205)+question(355,109);
   else art=question(325,100)+'<path d="M220 105q50-28 98 0t108 0" stroke="#a5c2c0" stroke-width="12" opacity=".7" fill="none"/>';
   break;
 case 'qi-size':{
   const grow=reading===1?Math.min(1,elapsed/3000):reading===0?(beat%2):0;
   tower.style.transform=`scale(${.82+grow*.28})`;
   art='<path d="M44 248V142L105 95l61 47v106Z" stroke="#d2b571" stroke-dasharray="4 6" fill="none" opacity=".6"/>';
   if(reading===2)art+=face(290,180,'steady')+face(420,180,'steady')+'<path d="M302 203h107v10H302Z" class="yw-paper"/>'+question(355,128);
   else art+=face(290,180,'steady')+'<path d="M277 193l-24-24m-3-8 15 6"/>'+arrow(270,145,164,141);
   break;}
 case 'qi-on':{
   const lands=reading===1,dy=reading===0?(beat%2?25:-25):0;
   art=paper(lands?73:305,lands?190:95+dy)+paper(lands?110:400,lands?150:140-dy);
   if(lands)art=art.replaceAll('class="yw-float"','class="yw-settle"');
   if(!lands)art+=question(380,65);break;}
 case 'qi-joy':
   if(reading===3){art=`<g class="yw-wiggle"><path d="M76 202q9-8 17 0m22 0q9-8 17 0m-41 7q14 22 29 0" fill="none"/><path d="M153 202q34-12 36-42" fill="none"/><path class="yw-cup" d="M176 151h26l-6 14h-13Z"/></g>`;tower.style.transform=`rotate(${beat%2?3:-3}deg)`;}
   else{art=`<g class="yw-wiggle">${face(350,155,reading===0&&beat%2?'steady':'happy',1.2)}<path d="M363 163q20 12 32-12m-57 34q-30 5-42-8" fill="none"/><path class="yw-cup" d="M385 138h25l-7 13h-12Z"/><path d="M326 169q-18 3-32-4" stroke="#80aaa3"/></g>`;if(reading===2)art+=question(420,91);}
   break;
 case 'or-mind':
   w=beat%2?'sun':'rain';
   art=face(274,180,'sad')+face(401,180,'happy')+face(533,180,reading===2?'steady':beat%2?'happy':'sad');
   art+='<path d="M240 122l-6 17m24-17-6 17m24-17-6 17" stroke="#bed2d1"/><circle cx="401" cy="123" r="13" fill="#e5c87e"/>';
   if(reading===1)art+=arrow(276,160,517,166)+arrow(400,155,524,166)+'<rect class="yw-paper" x="504" y="197" width="57" height="19" rx="3"/>';
   else art+=`<path d="M505 264h56" stroke="${reading===2?'#e5c87e':'#8caaa7'}" stroke-width="4"/>`;
   break;
 case 'qi-people':case 'qi-ruler':{
   const ruler=o.id==='qi-ruler';
   art=face(286,180,'steady')+(ruler?face(525,145,'steady',.85)+'<path class="yw-cup" d="M512 113v-12l9 6 6-12 6 12 9-6v12Z"/>':face(463,184,'steady',.75)+face(511,188,'steady',.7)+face(556,181,'steady',.8));
   art+=arrow(310,165,500,148);
   const dot=reading===1?Math.min(1,(elapsed%3000)/2500):reading===0?(beat%2?.1:.7):.48;
   art+=reading===2?question(400,128):`<circle cx="${320+dot*170}" cy="${140-Math.sin(dot*Math.PI)*25}" r="7" fill="#f1cf8c"/>`;
   if(ruler)art+='<path d="M362 223l30-50 26 27 27-41 27 65" stroke="#71958f" fill="none"/>';
   break;}
 case 'qi-saying':
   art=reading===1?'':face(280,196,'steady');
   art+=`<path class="yw-bubble" d="M${reading===1?'130 136L160 101':'294 164L327 147'}H557V41H320V147Z"/>`;
   if(reading===2)art+='<circle class="yw-bubble" cx="303" cy="175" r="6"/><circle class="yw-bubble" cx="316" cy="158" r="9"/>'+face(346,91,'steady',.45);
   art+='<text x="385" y="77">先天下之忧而忧</text><text x="355" y="112">后天下之乐而乐</text>';
   if(reading===0)art+='<path d="M348 159h172m-172 16h172m-172 16h172" stroke="#b1c5b6" stroke-dasharray="10 8"/>';
   if(reading===1)art+='<path d="M90 200q15 16 30 0" fill="none"/>';
   if(reading===2)art=`<g class="yw-thought">${art}</g>`;
   break;
 }
 environment(w,misty);if(art!==currentArt){$('#actors').innerHTML=art;currentArt=art;}
}
function labels(){
 $('#scenePhase').textContent=L(weatherOnly?WORDS.weather:phase?WORDS.back:m===o.correct?WORDS.supported:WORDS.trying);
 $('#sceneWhat').textContent=L(weatherOnly?WEATHER[weather].why:ACTS[o.id][m]);
 $('#sceneEnding').replaceChildren();
 if(!weatherOnly&&phase){const lead=document.createElement('span'),meaning=document.createElement('strong'),body=document.createElement('span');lead.textContent=L(WORDS.ending);meaning.textContent=L(o.gloss[o.correct]);body.textContent=L(ACTS[o.id][o.correct]);$('#sceneEnding').append(lead,document.createElement('br'),meaning,document.createElement('br'),body);$('#sceneEnding').setAttribute('data-read-para',JSON.stringify([lead.textContent,meaning.textContent,body.textContent]));}
 else if(!weatherOnly&&reduced.matches&&m!==o.correct)$('#sceneEnding').textContent=L(WORDS.manual);
 if(!phase)$('#sceneEnding').removeAttribute('data-read-para');
 $('#sceneEnding').hidden=!$('#sceneEnding').textContent;
 $('#finishScene').hidden=weatherOnly||phase===1||m===o.correct;
 $('#finishScene').textContent=L(WORDS.return);$('#sceneReplay').textContent=L(WORDS.again);
 $('#motion').textContent=L(reduced.matches?WORDS.still:paused?WORDS.play:WORDS.pause);
 $('#motion').disabled=reduced.matches;$('#motion').setAttribute('aria-pressed',String(paused||reduced.matches));
 $('#sceneNights').hidden=weatherOnly||o.id!=='or-scene';$('#sceneNights').textContent=L(WORDS.nights);
 $('#weatherPhrase').textContent=WEATHER[weather].quote;$('#weatherWhy').textContent=L(WEATHER[weather].why);
 $('#weatherHelp').textContent=L(WORDS.weatherHelp);
 ['#weatherPhrase','#weatherWhy','#weatherHelp'].forEach(id=>$(id).hidden=!weatherOnly);
 $('#backToWords').hidden=!weatherOnly;
 document.querySelectorAll('[data-weather]').forEach(b=>{b.textContent=L(WEATHER[b.dataset.weather].label);b.setAttribute('aria-pressed',String(weatherOnly&&weather===b.dataset.weather));});
 $('#moonstage').dataset.phase=weatherOnly?'weather':phase?'supported':'chosen';
 $('#lensQuote').hidden=weatherOnly;$('#sourceId').hidden=weatherOnly;
 $('#sceneWeatherQuote').hidden=!weatherOnly;$('#sceneWeatherQuote').textContent=WEATHER[weather].quote;
}
function motionState(){
 $('#exhibit').dataset.motion=paused||reduced.matches||!inView||document.hidden?'paused':'playing';
}
function tick(t){
 raf=0;
 if(!paused&&!reduced.matches&&inView&&!document.hidden){
   elapsed+=last?Math.min(100,t-last):0;
   if(!weatherOnly&&m!==o.correct&&elapsed>=6200&&phase===0){phase=1;elapsed=0;lastBeat=-1;labels();}
   if(!weatherOnly&&m===o.correct&&o.id==='or-scene'&&elapsed>6800)elapsed=0;
   if(Math.floor(elapsed/150)!==lastBeat)paint();
 }
 last=t;
 if(inView&&!document.hidden&&!paused&&!reduced.matches)raf=requestAnimationFrame(tick);
}
function run(){last=0;motionState();if(!raf&&inView&&!paused&&!reduced.matches&&!document.hidden)raf=requestAnimationFrame(tick);}
function play(occ,mode){o=occ;m=mode;phase=0;elapsed=reduced.matches&&m===o.correct?4000:0;lastBeat=-1;currentArt=null;weatherOnly=false;weather='moon';labels();paint();run();}
function finish(){phase=1;elapsed=reduced.matches?4000:0;labels();paint();}
function init(){
 if(initialized)return;initialized=true;
 const svg=$('#moonstage>svg');svg.id='lakePicture';
 svg.insertAdjacentHTML('beforeend','<defs><marker id="ywArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10" fill="#e9ce92"/></marker></defs><g id="weatherLayer"></g><g id="actors" class="yw-actor"></g>');
 const fit=()=>svg.setAttribute('viewBox',matchMedia('(max-width:560px)').matches?'0 0 620 290':'0 0 1180 290');fit();addEventListener('resize',fit);
 $('#finishScene').onclick=()=>{finish();$('#moonstage').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});};
 $('#sceneReplay').onclick=()=>{phase=0;elapsed=reduced.matches?4000:0;currentArt=null;labels();paint();run();};
 $('#motion').onclick=()=>{paused=!paused;labels();run();};
 $('#backToWords').onclick=()=>{weatherOnly=false;phase=1;elapsed=4000;labels();paint();run();};
 document.querySelectorAll('[data-weather]').forEach(b=>b.onclick=()=>{weather=b.dataset.weather;weatherOnly=true;elapsed=0;labels();paint();run();});
 new IntersectionObserver(([e])=>{inView=e.isIntersecting;run();},{threshold:0}).observe($('#moonstage'));
 document.addEventListener('visibilitychange',run);
 reduced.addEventListener('change',()=>{if(reduced.matches&&raf){cancelAnimationFrame(raf);raf=0;}labels();paint();run();});
 if(Lab.collectAll&&Lab.registerPool){const pool=[];const add=x=>pool.push([x.en,'en'],[x.zh,'zh']);Object.values(WORDS).forEach(add);Object.values(ACTS).flat().forEach(add);Object.values(WEATHER).forEach(w=>{add(w.why);pool.push([w.quote,'zh']);});Lab.registerPool(pool);}
}
window.YueyangLake={init,play,finish};
})();
