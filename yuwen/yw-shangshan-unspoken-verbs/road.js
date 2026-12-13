(() => {
'use strict';
const $=id=>document.getElementById(id);
const L=Lab.L, clips=[];
const B=(en,zh)=>{clips.push([en,'en'],[zh,'zh']);return {en,zh}};
const put=(id,t)=>{$(id).textContent=L(t)};
const press=(id,yes)=>$(id).setAttribute('aria-pressed',String(yes));
const each=(s,f)=>document.querySelectorAll(s).forEach(f);
each('[data-zh]',el=>B(el.textContent.trim(),el.dataset.zh));
each('[data-nav]',el=>B(el.dataset.nav,el.dataset.navZh));
clips.push(['CC BY-SA 4.0','en']);
const unavailable=B('Audio is unavailable. You can still follow the words on screen.','暂时无法播放声音。可以对照画面上的文字阅读。');
const audioNote=document.createElement('p');
audioNote.className='audioNote fine';
audioNote.setAttribute('role','status');
function speak(button,t,lang=Lab.lang){
 audioNote.remove();
 const report=()=>{
  if(!button.isConnected)return;
  audioNote.textContent=L(unavailable);
  (button.closest('.bar,.mast,.line')||button).after(audioNote);
 };
 const result=Lab.speak(t,{lang,rate:.88,onend:ok=>{if(!ok)report()}});
 if(result===null)report();
}
const fields=[
 {
 source:B('Wen Tingyun · Lines 3–4','温庭筠 · 第三、四句'),
 alt:B('Moon over a thatched inn. Sound waves at the roof. Footprints cross a frosty plank bridge.','月挂茅店上空，屋旁有声波。结霜的板桥上留着脚印。'),
 intro:B('Footprints on a plank bridge','板桥上的脚印'),
 hint:B('The frost holds a trace. Add “I leave” to say who crossed the bridge.','霜上留着脚印。试着添上“我留下”，交代是谁走过那座桥。'),
 items:[
 ['鸡声','Rooster’s call',114,215,B('声 means sound. You can hear the rooster without seeing it. The gold arcs stand for sound.','“声”指鸡叫。听得见鸡叫，未必看得见鸡。金色弧线表示声音。')],
 ['茅店','Thatched inn',196,233,B('茅 names the material on the roof. The lamp is the illustrator’s guess.','“茅”写屋顶用的茅草。窗里的灯光是画者想象的。')],
 ['月','Moon',559,107,B('The moon is still out at departure. Wen gives no shape or exact height for it.','出发时月亮还在。月是圆是缺，挂得多高，诗中都没有说。')],
 ['人迹','Footprints',456,417,B('迹 is a mark left behind. We see the result of walking. We cannot identify the walker.','“迹”是留下的痕迹。我们看见走过的结果，认不出走过的人。')],
 ['板桥','Plank bridge',289,411,B('Frost forms on the bridge’s wooden planks. We imagine how the tracks, planks and frost fit together.','霜结在桥面的木板上。人迹、板桥、霜怎样连在一起，要靠读者想象。')],
 ['霜','Frost',570,462,B('The white frost suggests cold weather. Frost alone cannot tell us the hour.','霜是白的，也让人想到天气冷。只凭霜，还说不准是几点。')]
 ],
 edits:[B('I hear','我听见'),B('I leave','我留下')],
 lines:[
 ['A rooster’s call, a thatched inn, the moon.','[I hear] a rooster’s call by the moonlit thatched inn.'],
 ['Footprints, a plank bridge, frost.','[I leave] footprints in the frost on the plank bridge.']
 ],
 reasons:[
 B('Six images, no stated action linking them. The English fragments keep the gaps.','六组意象之间，没有明写连接它们的动作。简译也保留这些空白。'),
 B('“I hear” gives the call a listener. 鸡声 names only the sound.','“我听见”给鸡声添了一个听者。“鸡声”本身只说声音。'),
 B('“I leave” tells us who made the prints. 人迹 leaves the walker unnamed.','“我留下”认定脚印属于说话人。“人迹”没点明是谁的。'),
 B('The same person hears the call and leaves the prints. “Then” adds an order the poem leaves open.','“我”既听见鸡叫，又留下脚印。译文还用 then（然后）排出了先后。')]
 },
 {
 source:B('Ma Zhiyuan · Lines 1–3','马致远 · 开头三句'),
 alt:B('Vines on a tree, crows at dusk, a bridge over water, homes and a thin horse on a road.','枯藤绕老树，暮色中有鸦。小桥、流水、人家旁，古道上有匹瘦马。'),
 intro:B('Nine images before sunset','写夕阳前的九组意象'),
 hint:B('Tap “trudges.” A thin horse can stand still. Now the translator makes it move.','点一下“吃力地走”。瘦马也可以站着。让它迈步，是译者的选择。'),
 items:[
 ['枯藤','Dry vines',148,165,B('枯 describes a dried vine. It’s an early sign of plants dying back in autumn.','“枯”写的是藤已经干了，开头便有了秋天草木凋零的景象。')],
 ['老树','Old tree',130,253,B('老 gives the tree age. The bare branches are one way to picture it.','“老”写树的年岁。画成光秃的枝丫，只是一种想象。')],
 ['昏鸦','Dusk crows',303,155,B('昏 points to dusk. The phrase leaves the crows’ actions open. They might already be perched in a tree.','“昏”点出黄昏。词里没说鸦在做什么，也许已经栖在树上。')],
 ['小桥','Small bridge',344,273,B('小 sets a scale. Wen’s 板桥 specifies wood. Ma leaves the material open.','“小”写桥的大小。温诗的“板”还写出了桥的材料。')],
 ['流水','Flowing water',405,324,B('流 tells us the water is moving. The poem leaves its direction open.','“流”说明水在动。水往哪儿流，曲中没说。')],
 ['人家','Village homes',628,239,B('人家 means homes here. They suggest shelter to a traveler far from home.','“人家”指住户。对远行的人来说，别人的家也许让人更想家。')],
 ['古道','Old road',464,463,B('古 makes the road feel long used. It gives no distance to the destination.','“古”让人想到这条路已有许多年。离目的地多远，曲中没说。')],
 ['西风','West wind',661,139,B('The autumn wind can be felt. The curved strokes make that invisible touch visible.','秋风吹在身上，能感觉到。画里的曲线把看不见的风画了出来。')],
 ['瘦马','Thin horse',535,361,B('瘦 describes a body. Weariness is a possible inference. Speed is still unknown.','“瘦”写外形。我们可以联想到疲惫，却不知道马走得快慢。')]
 ],
 edits:[B('settle','落下'),B('runs under','从桥下流过'),B('trudges','吃力地走')],
 lines:[
 ['Dry vines, an old tree, crows at dusk.','Crows [settle] in an old tree tangled with dry vines at dusk.'],
 ['A small bridge, flowing water, homes.','Water [runs under] a small bridge by the houses.'],
 ['An old road, west wind, a thin horse.','A thin horse [trudges] down the old road into the west wind.']
 ],
 reasons:[
 B('“Settle” chooses a landing. 昏鸦 might already be at rest.','“落下”让鸦有了降落的动作。“昏鸦”也许早已栖在树上。'),
 B('流 suggests movement. “Under” chooses the route past the bridge.','“流”本来就有动感。英文 under 还指定水从桥下过。'),
 B('“Trudges” adds both movement and effort. 瘦 only describes the horse’s build.','“吃力地走”添了动作和费力的样子。“瘦”只写马的外形。')]
 }
];
const noEdits=B('Three groups per line. Each line leaves room for several connections.','每句三组意象。每组之间，都有不止一种连法。');
const head=B('Marked phrases show the main edits. Articles and other linking words also change.','下划线标出主要补写处。冠词和连接词也会随译法改变。');
const languages=B('English reading','英文译文');
function version(w,mask){
 return fields[w].lines.map(([a,b],i)=>!(mask&(1<<i))?a:
  w===0&&i===1&&mask===3?'[Then I leave] footprints in the frost on the plank bridge.':b);
}
const bare=t=>t.replace(/[\[\]]/g,'');
for(const [w,f] of fields.entries()){
 for(let i=0;i<1<<f.lines.length;i++){
  const v=version(w,i).map(bare);
  for(const t of [...v,v.join(' ')])clips.push([t,'en']);
 }
 for(const [cn,en] of f.items){B(en,cn);B(cn+' · '+en,cn);clips.push([cn+' '+en,'en'])}
 for(const t of f.edits)clips.push([t.zh+' '+t.en,'zh']);
}
const changed=[
 [B('Someone hears the call','有人听见了鸡鸣'),B('The dotted line shows the sound reaching a listener. Add “I leave” to say the same person made the footprints.','虚线表示鸡声传到了耳边。再加上“我留下”，就说明脚印也是这个人留下的。')],
 [B('A walker appears','留下脚印的人出现了'),B('Take “I leave” away. The walker disappears, but the footprints stay.','撤去“我留下”。人会消失，脚印却还在。')],
 [B('Which comes first, hearing the rooster or crossing the bridge?','听鸡鸣和走过板桥的先后'),B('Read the added “Then.” Hearing comes first, walking second. Try reversing that order aloud.','读一读补上的 then（然后）。先听，后走。也试着倒过来说。')]
];
const autumnEdit=B('Actions added in the translation','译文添上的动作');
const duskClues=[
 B('Follow the dotted arcs. They give the crows a flight path.','沿虚线看看鸦落下的路线。这里添了飞行的轨迹。'),
 B('The bright line traces the water’s path under the arch.','亮线穿过桥洞，画出了流水的路线。'),
 B('Look behind the horse. A trail of hoofprints now marks the road.','看看瘦马身后。古道上多了一串蹄印。')
];
let work=0,mask=0,focus=-1;
const art=$('painting');
const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
function roll(){
 art.classList.remove('rolling');
 if(!motion.matches){
  // Put the planks and frost under the prints before the prints appear.
  const sequence=work?[0,1,2,3,4,5,6,7,8]:[0,1,2,5,3,4];
  each('#images button',(b,i)=>b.style.setProperty('--i',sequence[i]));
  each(work?'#ember .layer':'#misty .layer',g=>g.style.setProperty('--i',sequence[g.dataset.layer]));
  void art.offsetWidth;art.classList.add('rolling')}
}
// A tap on the picture and the corresponding phrase button use the same locator.
function locationOf(i){
 const [,,x,y]=fields[work].items[i];
 return [x+(work&&i===8&&(mask&4)?80:0),y];
}
function locate(i){
 art.classList.remove('rolling');
 point(i===focus?-1:i);
}
art.onclick=e=>{
 const hit=e.target.closest('.layer');
 // The translucent frost layer spans the planks and the spaces between footprints.
 if(hit&&(work||hit.dataset.layer!=='5')){locate(+hit.dataset.layer);return}
 const box=art.getBoundingClientRect();
 const x=(e.clientX-box.left)*800/box.width,y=(e.clientY-box.top)*500/box.height;
 let best=Infinity,nearest=0;
 fields[work].items.forEach((_,i)=>{
  const [cx,cy]=locationOf(i);
  const dist=Math.hypot(cx-x,cy-y);
  if(dist<best){best=dist;nearest=i}
 });
 locate(nearest);
};
function point(i){
 focus=i;
 const f=fields[work],item=f.items[i];
 each('#images button',(b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 $('lens').setAttribute('visibility',item?'visible':'hidden');
 if(item){
  const [cn,en,,,info]=item;
  $('lens').setAttribute('transform',`translate(${locationOf(i).join(" ")})`);
  $('focusWord').textContent=Lab.lang==='zh'?cn:cn+' · '+en;
  put('clue',info);
 }else if(!mask){put('focusWord',f.intro);put('clue',f.hint)}
 else if(!work){put('focusWord',changed[mask-1][0]);put('clue',changed[mask-1][1])}
 else{
  put('focusWord',autumnEdit);
  put('clue',duskClues[lastEdit]);
 }
}
function revise(){
 const f=fields[work];
 each('#edits button',(b,i)=>b.setAttribute('aria-pressed',String(!!(mask&(1<<i)))));
 for(let i=0;i<3;i++)art.classList.toggle('v'+i,!!(mask&(1<<i)));
 $('tally').textContent=f.edits.filter((_,i)=>mask&(1<<i)).length+' / '+f.edits.length;
 $('draft').innerHTML=version(work,mask).map(s=>'<p>'+s.replace(/\[(.+?)\]/g,'<b>$1</b>')+'</p>').join('');
 $('draft').setAttribute('aria-label',L(languages));
 const why=work?(mask?f.reasons.filter((_,i)=>mask&(1<<i)):[noEdits]):[f.reasons[mask]];
 $('why').innerHTML=why.map(t=>'<p>'+L(t)+'</p>').join(' ');
 press('spare',mask===0);press('full',mask===(1<<f.edits.length)-1);
 art.setAttribute('aria-label',[L(f.alt),...why.map(L)].join(' '));
 point(focus);
}
function paint(){
 const f=fields[work];
 $('misty').style.display=work?'none':'';
 $('ember').style.display=work?'':'none';
 press('dawn',!work);press('dusk',!!work);put('source',f.source);
 $('images').innerHTML=f.items.map(([cn,en])=>`<button><span lang="zh">${cn}</span>${Lab.lang==='en'?' <small>'+en+'</small>':''}</button>`).join('');
 each('#images button',(b,i)=>b.onclick=()=>locate(i));
 $('edits').innerHTML=f.edits.map(t=>`<button>${L(t)}${Lab.lang==='zh'?' <small lang="en">'+t.en+'</small>':''}</button>`).join('');
 each('#edits button',(b,i)=>b.onclick=()=>edit(mask^(1<<i)));
 revise();
}
let lastEdit=0;
function edit(m){
 Lab.stopSpeech();art.classList.remove('rolling');
 // Show the newest addition, or an action still present after a removal.
 lastEdit=Math.floor(Math.log2((m&~mask)||m||1));
 mask=m;focus=-1;revise();
}
function switchWork(i){Lab.stopSpeech();work=i;mask=0;focus=-1;paint();roll()}
$('dawn').onclick=()=>switchWork(0);
$('dusk').onclick=()=>switchWork(1);
$('reset').onclick=()=>switchWork(0);
$('replay').onclick=()=>switchWork(work);
$('spare').onclick=()=>edit(0);
$('full').onclick=()=>edit((1<<fields[work].edits.length)-1);
$('hearDraft').onclick=()=>speak($('hearDraft'),version(work,mask).map(bare).join(' '),'en');
const cols=[B('Trace','线索'),B('Place','地点'),B('Light / cold','光与冷')];
cols.forEach((t,i)=>{
 const [[a,b],[c,d]]=[fields[0].items[i],fields[0].items[i+3]];
 B([t.en,a,b,c,d].join(' '),[t.zh,a,c].join(' '));
});
const pairs=[
 B('鸡声 is a sound. 人迹 means footprints you can see. The lines don’t describe what the rooster or the traveler looks like.','“鸡声”是听见的声音，“人迹”是看见的脚印。诗句只写了鸡鸣和脚印，没有写鸡和人长什么样。'),
 B('茅 tells us what covers the inn. 板 tells us what the bridge is made of.','“茅”写客店的屋顶，“板”写桥面。两处都用材料写地点。'),
 B('Moonlight and frost can both look white. The frost also tells us it’s cold.','月光和霜都让人想到白色。霜还说明天气冷。')
];
let column=0;
function compare(i){
 column=i;
 each('#diagram button',(b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 put('pairNote',pairs[i]);
}
function diagram(){
 $('diagram').innerHTML=cols.map((t,i)=>{
  const cell=([cn,en])=>`<span class="cell"><span lang="zh">${cn}</span>${Lab.lang==='en'?' <small>'+en+'</small>':''}</span>`;
  return `<button><b>${L(t)}</b> ${cell(fields[0].items[i])} ${cell(fields[0].items[i+3])}</button>`;
 }).join('');
 each('#diagram button',(b,i)=>b.onclick=()=>compare(i));
 compare(column);
}
const deskNote=document.createElement('p');
deskNote.className='fine';$('why').after(deskNote);
const poems=[
 {
 name:'商山早行',title:B('Early Travel on Mount Shang · 商山早行','商山早行'),
 by:B('Wen Tingyun · Tang dynasty · Eight lines of five characters each','唐 · 温庭筠（Wēn Tíngyún）· 五言律诗'),
 read:B('Hear all eight lines','听全诗'),
 lines:[
 ['晨起/动/征铎，','chén qǐ dòng zhēng duó','清早起身，出行的车马铃响了。','At dawn I rise and set the harness bells ringing.',B('征铎 means bells on a horse or carriage. Mount Shang is in Shaanxi. English adds “I.”','征铎是远行车马所挂的铃铛。商山在今陕西。“我”是英译补的。')],
 ['客行/悲/故乡。','kè xíng bēi gù xiāng','我在异乡赶路，因思念家乡而悲伤。','On the road, I ache for home.',B('客 is someone away from home. 悲 names sorrow directly.','客是在外的旅人。“悲”直接点明思乡之情。')],
 ['鸡声/茅店/月，','jī shēng máo diàn yuè','鸡鸣声中，茅草盖的客店上空还挂着月亮。','A rooster’s call, a thatched inn, the moon.',B('茅店 is a simple inn. “Above” in the Chinese paraphrase adds a position.','茅店是茅草盖顶的客舍。白话译文添了“上空”。')],
 ['人迹/板桥/霜。','rén jì bǎn qiáo shuāng','木板桥的霜上留着人的脚印。','Footprints, a plank bridge, frost.',B('人迹 means human tracks. This English line leaves their owner unnamed.','人迹指人的足迹。简译保留了脚印主人的不确定性。')],
 ['槲叶/落/山路，','hú yè luò shān lù','槲树的叶子落在山路上。','Oak leaves fall on the mountain path.',B('槲 is a kind of oak. 落 supplies “fall.”','槲是一种栎树（橡树）。译文的 fall 对应原句的“落”。')],
 ['枳花/明/驿墙。','zhǐ huā míng yì qiáng','白色的枳花映亮了驿站的墙。','Trifoliate orange blossoms brighten the post station wall.',B('枳 is trifoliate orange. Couriers could rest or change horses at a 驿.','枳开白花。驿站供传递公文的人休息、换马。')],
 ['因思/杜陵/梦，','yīn sī dù líng mèng','我由此想起了梦中的杜陵。','This brings back my dream of Duling.',B('Duling lies southeast of central Xi’an. Here it stands for home. Here, 思 means “remember.”','杜陵在今陕西西安东南。这里借指故乡。“思”在这里是“想起”的意思。')],
 ['凫雁/满/回塘。','fú yàn mǎn huí táng','梦里，野鸭和大雁挤满了岸线曲折的池塘。','Wild ducks and geese fill a winding pond.',B('凫 means wild duck. 回 refers to bends in the shore.','凫是野鸭。回塘是岸边曲折的池塘。')]
 ]},
 {
 name:'天净沙·秋思',title:B('Autumn Thoughts to the tune Tianjingsha · 天净沙·秋思','天净沙·秋思'),
 by:B('Ma Zhiyuan · Yuan dynasty · A short song to the tune Tianjingsha','元 · 马致远（Mǎ Zhìyuǎn）· 散曲小令'),
 read:B('Hear the whole song recited','听全曲'),
 lines:[
 ['枯藤/老树/昏鸦，','kū téng lǎo shù hūn yā','枯藤缠着老树，暮色中有几只乌鸦。','Dry vines, an old tree, crows at dusk.',B('昏 means dusk. The paraphrase adds 缠, “twine,” to connect the first two images.','昏指黄昏。白话译文用“缠”连起前两个意象。')],
 ['小桥/流水/人家，','xiǎo qiáo liú shuǐ rén jiā','流水从小桥下经过，旁边有几户人家。','A small bridge, flowing water, homes.',B('The homes can feel welcoming. They can also remind the traveler of distance.','“人家”可以让人感到温暖，也能反衬游子的孤独。')],
 ['古道/西风/瘦马。','gǔ dào xī fēng shòu mǎ','古道上吹来西风，有一匹瘦马。','An old road, west wind, a thin horse.',B('This line also groups the characters in pairs. 西风 suggests autumn.','第三句延续两字一顿的节奏。西风让人想到秋天。')],
 ['夕阳/西下，','xī yáng xī xià','夕阳向西沉落。','The sun sinks in the west.',B('下 gives a direction. The line shrinks from six characters to four.','“下”写明动作方向。句子从六个字缩短到四个字。')],
 ['断肠人/在/天涯。','duàn cháng rén zài tiān yá','悲伤到极点的游子还远在天边。','Far from home, a heartbroken traveler.',B('断肠 expresses deep grief. 天涯 evokes great distance. 天净沙 names the tune and 秋思 the subject.','断肠形容极度悲伤。天涯指极远的地方。天净沙是曲牌名，秋思是题目。')]
 ]}
];
let pauses=false,sounds=false;
const raw=s=>s.replaceAll('/','');
for(const p of poems){
 p.whole=p.lines.map(a=>raw(a[0])).join('');
 const style={style:'verse',work:p.name};
 clips.push([p.whole,'zh',style]);
 for(const [s,py,cn,en] of p.lines)clips.push([raw(s),'zh',style],[py,'zh'],[cn,'zh'],[en,'en']);
}
function reader(){
 press('pauses',pauses);press('sounds',sounds);
 $('works').innerHTML=poems.map((p,i)=>`<article class="versebook card pad">
 <div class="mast"><div><h3>${L(p.title)}</h3><p class="fine" data-nopy>${L(p.by)}</p></div>
 <button data-speak data-poem="${i}">${L(p.read)}</button></div>
 ${p.lines.map(([s,py,cn,en,n],j)=>`<div class="line">
 <button class="original" lang="zh" data-nopy data-read-style="verse" data-work="${p.name}" data-poem="${i}" data-line="${j}" aria-label="${raw(s)}">
 ${sounds?'<span class="py">'+py+'</span>':''}<span lang="zh">${pauses?s.replaceAll('/','<span class="slash" aria-hidden="true">/</span>'):raw(s)}</span></button>
 <div><p class="modern" lang="zh">${cn}</p><p class="english" lang="en">${en}</p></div>
 <p class="noteText">${L(n)}</p></div>`).join('')}</article>`).join('');
}
$('works').onclick=e=>{
 const b=e.target.closest('button[data-poem]');if(!b)return;
 const p=poems[b.dataset.poem],j=b.dataset.line;
 speak(b,j===undefined?p.whole:raw(p.lines[j][0]),'zh');
};
$('pauses').onclick=()=>{pauses=!pauses;reader()};
$('sounds').onclick=()=>{sounds=!sounds;reader()};
$('stop').onclick=()=>{Lab.stopSpeech();audioNote.remove()};

const dreams=[
 B('The path and the lit wall belong to the morning journey. 落 and 明 give each line a clear action.','山路、驿墙是清早眼前的景物。“落”和“明”各写一个动作。'),
 B('因思 means “this brings to mind.” The pond full of birds is part of a dream about home. Compare it with the frosty bridge on the road to see why the traveler misses home.','“因思”是“由此想起”。写满塘水鸟的是梦中的故乡。把它和眼前结霜的板桥对照着读，可以体会旅人的思乡之情。')];
const views=[B('Leaves on a mountain road and white blossoms.','山路上有落叶，路边开着白花。'),B('Wild ducks and geese crowd a curving pond.','野鸭和大雁挤满了曲折的池塘。')];
const vision= [4,6].map(i=>poems[0].lines.slice(i,i+2).map(a=>raw(a[0])).join(''));
vision.forEach(t=>clips.push([t,'zh',{style:'verse',work:'商山早行'}]));
let dream=1;
function recall(i){
 dream=i;press('here',!i);press('there',i);
 $('pond').classList.toggle('road',!i);$('pond').setAttribute('aria-label',L(views[i]));
 $('dreamLine').textContent=vision[i];put('dreamText',dreams[i]);
}
$('here').onclick=()=>recall(0);$('there').onclick=()=>recall(1);
if('IntersectionObserver' in window){
 const enter=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){
   $('pond').classList.add('seen');
   enter.disconnect();
  }
 },{threshold:.2});
 enter.observe($('pond'));
}else $('pond').classList.add('seen');
const cueLines=[B('A light in a kitchen window.','厨房的窗里亮着灯。'),B('Two bowls on the sill.','窗台上摆着两只碗。')];
const longing=B('I miss home.','我想家了。');
const placements=[1,2,3].map(n=>({en:'Line '+n+' of 3',zh:'第 '+n+' 句，共 3 句'}));
const effects=[
 B('You know the feeling before you see the light. Even the first window can look like home.','先知道想家，再看灯光。第一扇窗就可能像自家的窗。'),
 B('“I miss home” comes between the light and the bowls. When you read about the two bowls, you might wonder who the other one is for.','“我想家了”放在灯光和碗之间。读到两只碗时，你可能会想，另一只碗是给谁准备的。'),
 B('You see the bowls before you hear the feeling. The last line may make you wonder who the speaker misses.','先看灯和碗，末句才说想家。回头再看，你可能会想说话的人在想念谁。')];
const order=i=>{const v=cueLines.slice();v.splice(i,0,longing);return v};
const joined=i=>{const v=order(i);return B(v.map(t=>t.en).join(' '),v.map(t=>t.zh).join(''))};
const readings=[0,1,2].map(joined);
const tracks=[B('Wen','温诗'),B('Ma','马曲')];
const named=[B('悲 · 2/8','悲 · 2/8'),B('断肠 · 5/5','断肠 · 5/5')];
function score(){
 $('score').innerHTML=poems.map((p,i)=>`<div class="track"><strong class="pline">${L(tracks[i])}</strong>
 ${p.lines.map((_,j)=>`<span aria-hidden="true" class="${j===(i?4:1)?'named':''}">${j===(i?4:1)?j+1:''}</span>`).join('')}
 <b class="pline">${L(named[i])}</b></div>`).join('');
}
function showCue(){
 const i=+$('cue').value;
 $('cue').setAttribute('aria-valuetext',L(placements[i]));put('place',placements[i]);put('effect',effects[i]);
 $('remix').innerHTML=order(i).map(t=>'<p class="'+(t===longing?'cue':'')+'">'+L(t)+'</p>').join('');
}
// Keep the native keyboard path. A drag previews a line until its own pointer commits it.
const cue=$('cue');
let drag=null;
function slide(e){
 if(!drag||e.pointerId!==drag.id)return;
 const box=cue.getBoundingClientRect();
 const value=Math.round(Math.min(1,Math.max(0,(e.clientX-box.left)/box.width))*2);
 if(value!==+cue.value){cue.value=value;Lab.stopSpeech();showCue()}
}
function rollback(e){
 if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
 cue.value=drag.start;drag=null;showCue();
}
cue.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 e.preventDefault();cue.focus({preventScroll:true});
 drag={id:e.pointerId,start:cue.value};cue.setPointerCapture(e.pointerId);slide(e);
};
cue.onpointermove=slide;
cue.onpointerup=e=>{if(drag?.id===e.pointerId){slide(e);drag=null}};
cue.onpointercancel=cue.onlostpointercapture=rollback;
cue.onkeydown=e=>{if(e.key==='Escape')rollback()};
window.addEventListener('blur',()=>rollback());
cue.oninput=()=>{Lab.stopSpeech();showCue()};
$('restore').onclick=()=>{Lab.stopSpeech();drag=null;cue.value=0;showCue()};
$('hearCue').onclick=()=>speak($('hearCue'),L(readings[+cue.value]));
const lightOptions=[
 {button:B('Restore 明','放回“明”'),zh:'枳花，驿墙。',en:'Trifoliate orange blossoms. A post station wall.',
 note:B('Two images stand side by side. You decide how the flowers and the wall fit together.','只剩并排的两个意象。花和墙怎样联系，留给你想象。')},
 {button:B('Remove 明','拿掉“明”'),zh:raw(poems[0].lines[5][0]),en:poems[0].lines[5][3],
 note:B('明 tells us what the white blossoms do to the wall. Here “brighten” comes from the poem itself.','“明”写白花把驿站的墙映亮了。这里的 brighten 在原句里有依据。')}
];
let lit=1;
clips.push([lightOptions[0].zh,'zh'],[lightOptions[0].en,'en']);
function blossom(){
 const line=lightOptions[lit];
 put('bright',line.button);put('lightNote',line.note);
 const original=$('lightLine').dataset;
 if(lit){original.readStyle='verse';original.work=poems[0].name}
 else{delete original.readStyle;delete original.work}
 $('lightLine').innerHTML=line.zh.replace('明','<mark>明</mark>');
 $('lightEnglish').innerHTML=line.en.replace('brighten','<mark>brighten</mark>');
}
$('bright').onclick=()=>{lit=1-lit;blossom()};
const zoomOut=B('Zoom out','还原大小'),zoomIn=B('Zoom 2×','放大两倍');
const alt=B('White trifoliate orange blossom among green leaves.','绿叶间盛开的白色枳花。');
function photo(){
 const big=$('zhi').classList.contains('big');
 $('zhi').alt=L(alt);put('zoom',big?zoomOut:zoomIn);
}
$('zoom').onclick=()=>{$('zhi').classList.toggle('big');photo()};
$('zhi').onerror=()=>{$('zhi').hidden=true;$('zoom').hidden=true;$('missing').hidden=false};
if($('zhi').complete&&!$('zhi').naturalWidth)$('zhi').onerror();
let hidden=false,warning=null,saved=null,usingExample=false;
const example=[
 B('A bench. A wet umbrella. Rain.','长椅，湿伞，雨声。'),
 B('A bench. A wet umbrella. Rain. [Someone forgot the umbrella.]','长椅，湿伞，雨声。[有人忘了拿伞。]')
];
for(const lang of ['en','zh'])clips.push([example[1][lang].replace(/[\[\]]/g,''),lang]);
let editedExample=null;
const exampleLabel=B('Try an example','试改示例'),back=B('Back to my captions','返回我的字幕');
const reveal=B('Show additions','显示补写'),conceal=B('Hide additions','隐去括号里的字');
const empty=B('Select some words in your second caption first.','请先在第二版里选中要标记的字。');
const noBrackets=B('Put [ ] around the action you added.','用 [ ] 标出你添的动作。');
const overlap=B('Choose words outside the brackets, or remove the brackets to mark a new phrase.','请选括号外的字。也可以先删掉括号，再重新标记。');
const repair=B('Use one pair of brackets per addition. Leave some words inside each pair.','每处补写用一对方括号，括号里要有文字。');
const gone=B('Everything in the second caption is hidden. Show the additions to see it again.','第二版的文字全藏起来了。点“显示补写”再看一次。');
const inputs=[$('first'),$('second')];
function preview(){
 const [a,b]=inputs.map(t=>t.value);
 const parts=b.split(/\[([^\[\]]+)\]/g);
 const broken=parts.some((s,i)=>i%2?!s.trim():/[\[\]]/.test(s));
 $('hide').disabled=broken||parts.length===1;
 if($('hide').disabled)hidden=false;
 put('hide',hidden?reveal:conceal);
 put('example',saved?back:exampleLabel);
 $('comparison').hidden=!a&&!b;
 $('originalCaption').textContent=a;
 $('preview').replaceChildren();
 parts.forEach((part,i)=>{
  if(i%2===0)$('preview').append(part);
  else if(!hidden){const m=document.createElement('mark');m.textContent=part;$('preview').append(m)}
 });
 const hint=warning||(broken?repair:b&&parts.length===1?noBrackets:hidden&&!$('preview').textContent.trim()?gone:null);
 $('previewHint').textContent=hint?L(hint):'';
}
function updateExample(){
 if(usingExample)inputs.forEach((t,i)=>t.value=L(example[i]));
 preview();
}
$('example').onclick=()=>{
 if(saved){
  if(!usingExample)editedExample=inputs.map(t=>t.value);
  inputs.forEach((t,i)=>t.value=saved[i]);
  saved=null;usingExample=false;
 }else{
  saved=inputs.map(t=>t.value);
  usingExample=!editedExample;
  if(editedExample)inputs.forEach((t,i)=>t.value=editedExample[i]);
 }
 warning=null;hidden=false;updateExample();
};
inputs.forEach(t=>t.oninput=()=>{usingExample=false;warning=null;hidden=false;preview()});
$('bracket').onclick=()=>{
 const t=$('second'),a=t.selectionStart,b=t.selectionEnd;
 const s=t.value.slice(a,b);
 if(!s.trim())warning=empty;
 else if(/[\[\]]/.test(s)||/\[[^\]]*$/.test(t.value.slice(0,a)))warning=overlap;
 else{
  t.setRangeText('['+s+']',a,b,'end');
  usingExample=false;warning=null;hidden=false;
 }
 preview();t.focus({preventScroll:true});
};
$('hide').onclick=()=>{warning=null;hidden=!hidden;preview()};
const bank=[
 [B('Which reading preserves the three groups in 人迹板桥霜?','“人迹板桥霜”怎样划分能保留三组意象？'),
 B('人迹 / 板桥 / 霜','人迹 / 板桥 / 霜'),B('人 / 迹板 / 桥霜','人 / 迹板 / 桥霜'),B('人迹板 / 桥 / 霜','人迹板 / 桥 / 霜'),
 B('人迹 names footprints. 板桥 names the bridge. 霜 names frost. The rhythm is two, two, one.','人迹是脚印，板桥是木板桥，霜单独成组。节奏是二、二、一。')],
 [B('Which pair moves from sound to visible evidence?','哪一组先写听到的声音，再写看得见的痕迹？'),
 B('鸡声 and 人迹','鸡声与人迹'),B('茅店 and 板桥','茅店与板桥'),B('月 and 霜','月与霜'),
 B('声 reaches the ear. 迹 stays behind after someone passes. The two groups open matching lines.','声传到耳边。迹是人走过留下的痕迹。两组词又都在句首。')],
 [B('What does “I leave footprints” add to 人迹?','把“人迹”译为 I leave footprints，补出了什么？'),
 B('The speaker made the prints.','脚印是说话人留下的。'),B('The bridge is wooden.','桥是木头做的。'),B('The footprints are human.','脚印是人的。'),
 B('人 already tells us these are human tracks. “I leave” identifies a particular walker.','“人”已说明是人的足迹。“我留下”还认定了具体是谁。')],
 [B('Which verb has direct support in 枳花明驿墙?','“枳花明驿墙”直接支持哪个动词？'),
 B('Brighten','映亮'),B('Plant','栽种'),B('Climb','攀爬'),
 B('Here 明 is a verb. It tells us that the white flowers make the wall look brighter.','“明”在这里是动词，写白花把驿墙映亮了。')],
 [B('Where does Wen place the crowded pond?','温庭筠笔下，满塘的水鸟出现在哪里？'),
 B('In a dream he remembers','在回想的梦里'),B('Beside the inn that morning','在当天清晨的茅店旁'),B('Below the plank bridge','在木板桥下'),
 B('因思 introduces a memory. 杜陵梦 sets the next image inside that memory.','“因思”引出回想。“杜陵梦”点明下句写的是梦中景。')],
 [B('What does “trudges” add to 瘦马?','把“瘦马”写成“瘦马吃力地走”，多说了什么？'),
 B('Slow, heavy steps','行走的动作和费力的样子'),B('The animal’s thin build','马的瘦弱外形'),B('The road’s age','道路的年代'),
 B('瘦 names a visible feature. Tired steps are one way a translator might picture it.','“瘦”写外形。脚步沉重是译者根据外形作出的推想。')],
 [B('When do the poets name the traveler’s grief?','两位作者分别在何处直接点出旅人的悲伤？'),
 B('Wen near the start, Ma at the end','温诗在开头，马曲在结尾'),B('Both in the last line','都在末句'),B('Both before any scenery','都在写景之前'),
 B('悲 comes in line two. Ma saves 断肠人 for the last line, after we pass the homes.','“悲”出现在温诗第二句。马曲先写到“人家”，末句才出现“断肠人”。')],
 [B('Which caption leaves the reason for an empty chair most open?','哪句最能让读者自己想象椅子为什么空着？'),
 B('An empty chair, a cup of cooling tea.','空椅子，渐凉的茶。'),B('Dad hurried away from his tea.','爸爸放下茶，匆匆走了。'),B('I saved a seat for my friend.','我给朋友留了个座位。'),
 B('Two images let us imagine several stories. The other captions choose a person and an action.','两个意象并置，能引出多种故事。另两句已经选定人物和动作。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next&&!(e.detail===0&&e.target.closest('.opt')))return;
 const target=$('quiz').querySelector(next?'.qtext':'.feedback');
 target.tabIndex=-1;target.focus();
});
// Lab reads mixed-language feedback by its script. Include the Chinese grouping
// answer with the language the shared on-demand reader actually picks.
const feedback=$('quiz').querySelector('.feedback');
feedback.setAttribute('aria-live','polite');
const plain=t=>t.replace(/[✅❌▶↺]/gu,'').trim();
for(const q of bank)B(plain(Lab.UI.wrong.en+q.options[0].en),plain(Lab.UI.wrong.zh+q.options[0].zh));
for(const q of bank){
 const probe=document.createElement('div');
 probe.textContent=Lab.UI.wrong.en+q.options[0].en;
 const unit=Lab.readUnits?.(probe);
 if(unit)for(const text of unit.parts)clips.push([text,unit.lang]);
}
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(plain(t.en),plain(t.zh));
Lab.readAll(()=>clips);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(bank.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
const pageTitle=B('What Actions Do Translators Add to the Two Poems? · Genius Classroom','《商山早行》和《天净沙·秋思》的译文添了哪些动作？ · 天才课堂');
let opening=true;
Lab.onLang(()=>{
 each('.lab-nav .home,.lab-nav .crumb a',a=>a.setAttribute('aria-label',a.querySelector('span').textContent));
 each('.lab-lang button',b=>b.setAttribute('aria-label',b.dataset.lang==='zh'?'中文':Lab.lang==='zh'?'英语 EN':'English'));
 paint();deskNote.textContent=L(head);
 audioNote.remove();diagram();
 reader();score();rollback();showCue();recall(dream);photo();blossom();updateExample();
 if(!Lab.topic)document.title=L(pageTitle);
 if(opening){roll();opening=false}
});
})();
