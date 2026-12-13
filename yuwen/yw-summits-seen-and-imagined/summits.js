(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const topic=document.body.dataset.topic, subject=window.LAB_CATALOG.find(s=>s.id==='yuwen');
// Include this page in its own breadcrumb during the pre-publication period.
if(subject?.all && !subject.topics.some(t=>t.id===topic))
  subject.topics=subject.all.filter(t=>!t.soon || t.id===topic);
const pool=[];
function B(en,zh){const item={en,zh}; pool.push(item); return item}
const show=(id,v)=>$(id).textContent=L(v);
const audioHint=B('If you hear no sound, try the CNR recording below the poem.','若没有声音，可点原诗下方的央广示范诵读。');
let speechId=0;
function silence(){
 speechId++;
 $('voiceStatus').hidden=$('slipStatus').hidden=true;
 Lab.stopSpeech();
}
function spoken(text,work,status){
 stop();stopBeat();silence();
 const id=speechId;
 const finish=ok=>{
   if(id!==speechId)return;
   show(status,audioHint);$(status).hidden=!!ok;
   speechId++;
 };
 // A pending recording may also fall back to an unavailable browser voice.
 if(!Lab.speak(text,{lang:'zh',rate:.85,style:'verse',work,onend:finish}))finish(false);
 else if(!window.speechSynthesis)setTimeout(()=>{if(id===speechId && !Lab.speaking())finish(false)},2600);
}
const tracks=[B('Direct','亲历'),B('Reported','听闻'),B('Imagined','想象')], signs=['●','◎','◇'];
const original=B('Original meaning','原句译意'), revision=B('Your retelling','试改译文');
const change=[
 B('Now the speaker describes a personal experience.','改成亲历，说话人自己经历了这件事。'),
 B('Now the speaker passes on someone else’s account.','改成听闻，说话人在转述别人的话。'),
 B('Now the speaker pictures a possibility.','改成想象，说话人在心里描绘一种可能。')
];
const books=[
 {name:'望岳',author:B('Du Fu · Tang dynasty','唐 · 杜甫'),start:0,end:8,
  url:'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/qnjxc/20181214/t20181214_524450343.html', link:B('CNR · Fang Liang reads Gazing at Mount Tai ↗','央广示范诵读 · 方亮《望岳》 ↗'),
  context:B('In 736, young Du Fu traveled through what is now Shandong and Hebei. In the poem, he looks toward Mount Tai in Shandong and watches birds fly home. At the end, he says he wants to reach the summit.','公元736年，杜甫漫游齐、赵一带。诗里，他遥望山东泰山，目送归鸟。结尾写他想登上山顶。')},
 {name:'登飞来峰',author:B('Wang Anshi · Northern Song dynasty','北宋 · 王安石'),start:8,end:12,
  url:'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/qnjxc/20180513/t20180513_524231332.html',link:B('CNR · Lu Yang reads Climbing Feilai Peak ↗','央广示范诵读 · 陆洋《登飞来峰》 ↗'),
  context:B('One reading places Feilai Peak on Baolin Hill outside Shaoxing, Zhejiang, where Yingtian Pagoda stood in Tang and Song times. Another places it at Lingyin in Hangzhou. Wang saves his own position for the last line.','一说飞来峰在浙江绍兴城外的宝林山，唐宋时山上有应天塔；一说在杭州灵隐寺前。王安石到末句才点明自己站在哪里。')}
];
function line(text,py,track,note,direct,report,dream){
 return {text,py:py.split(' '),track,note,versions:[direct,report,dream]};
}
const lines=[
 line('岱宗夫如何？','dài zōng fú rú hé',0,
 B('岱宗 honors Mount Tai. 夫 adds a pause before “what is it like?” The opening question shows how amazed Du Fu is at the sight of Mount Tai.','岱宗是对泰山的尊称。夫是语气词。开头用问句，写出诗人初望泰山时的惊叹。'),
 B('What is mighty Mount Tai like?','泰山究竟是什么样的呢？'),
 B('What do people say Mount Tai is like?','人们说泰山是什么样的呢？'),
 B('What might Mount Tai look like in my dreams?','梦里的泰山会是什么样呢？')),
 line('齐鲁青未了。','qí lǔ qīng wèi liǎo',0,
 B('Qi and Lu were ancient states in today’s Shandong. 未了 means “without end.” “青” describes the green Du Fu sees as he looks across the mountains.','齐、鲁是古国名，这里指山东一带。未了是没有尽头。“青”指放眼望去满山青翠。'),
 B('Across Qi and Lu, its green stretches without end.','齐鲁大地上，青翠的山色望不到尽头。'),
 B('They say its green reaches endlessly across Qi and Lu.','听说齐鲁大地上，山色一片青翠，望不到头。'),
 B('I picture green spreading endlessly across Qi and Lu.','我想象青翠的山色铺满齐鲁大地。')),
 line('造化钟神秀，','zào huà zhōng shén xiù',0,
 B('造化 means nature. 钟 means “gather.” Du Fu writes about nature as if it were a person gathering its finest scenery on Mount Tai.','造化指大自然。钟是聚集。杜甫把大自然写得像人一样，把美景都聚在泰山。'),
 B('Nature gathers all its wondrous beauty here.','大自然把神奇秀丽的景色都聚在这里。'),
 B('I hear nature gathers all its wonders here.','听说大自然把奇景都聚在这里。'),
 B('I imagine nature gathering its wonders here.','我想象大自然把奇景都聚在这里。')),
 line('阴阳割昏晓。','yīn yáng gē hūn xiǎo',0,
 B('阴 is the shaded north slope. 阳 is the sunny south slope. 割 means “cut.” The contrast feels as sharp as dusk and dawn.','山北为阴，山南为阳。“割”写明暗分得鲜明，仿佛一边黄昏，一边清晨。'),
 B('One slope looks like dusk, the other like dawn.','山的两面一暗一明，像把黄昏和清晨分开了。'),
 B('People say the slopes divide dusk from dawn.','人们说，山的两面仿佛分开了黄昏和清晨。'),
 B('I picture one slope in dusk and one in dawn.','我想象山的一面像黄昏，另一面像清晨。')),
 line('荡胸生曾云，','dàng xiōng shēng céng yún',0,
 B('曾 here means “layered.” 荡胸 describes how the rising layers of clouds stir the speaker.','曾同“层”。“荡胸”写诗人看见山间层云升起时，心情激荡。'),
 B('Layers of cloud rise and stir my heart.','层层云气升起，让我心潮激荡。'),
 B('I hear those rising clouds can stir the heart.','听说那层层升起的云气能使人心潮激荡。'),
 B('I imagine how those rising clouds would stir me.','我想，若见层云升起，我会心潮激荡。')),
 line('决眦入归鸟。','jué zì rù guī niǎo',0,
 B('Here 眦 refers to the eye socket. 决眦 shows him straining his eyes to follow the birds.','这里的“眦”指眼眶。决眦形容极力睁大眼睛。归鸟渐远，人还在追着看。'),
 B('I open my eyes wide to follow birds flying home.','我睁大眼睛，望着飞鸟归林。'),
 B('I hear you can watch birds fly home from here.','听说从这里能望见飞鸟归林。'),
 B('I picture myself straining to follow birds home.','我想象自己睁大眼睛，追望归鸟。')),
 line('会当凌绝顶，','huì dāng líng jué dǐng',2,
 B('会当 means “I surely will.” 凌 means “climb to.” The vow puts the summit ahead of him.','“会当”是终当、终要。“凌”是登上。说出这个决心时，登顶还是将来的事。'),
 B('I have reached the very summit.','我已经登上了最高峰。'),
 B('They say a climber has reached the summit.','听说有人登上了最高峰。'),
 B('I will surely climb to the very summit.','我一定要登上最高峰。')),
 line('一览众山小。','yī lǎn zhòng shān xiǎo',2,
 B('一览 takes everything in at once. 小 describes how the other peaks will look from that height.','一览是一眼望尽。“小”写从想象中的顶峰俯瞰，别的山显得小了。'),
 B('From here I see how small all the other mountains look.','我从这里望去，群山都显得很小。'),
 B('They say all the other peaks look small from there.','听说从那里望去，群山都显得很小。'),
 B('In one glance I’ll see how small the other peaks look.','到那时一眼望去，群山都会显得很小。')),
 line('飞来山上千寻塔，','fēi lái shān shàng qiān xún tǎ',0,
 B('A xun (寻) usually measured eight chi (尺). Some accounts say seven. 千寻 exaggerates the tower’s height. We cannot calculate its actual height from this line.','寻是古代长度单位。通常八尺为一寻，也有七尺的说法。“千寻”用夸张写塔高，不能据此算出塔的实际高度。'),
 B('On Feilai Mountain a tower rises a thousand xun high.','飞来山上有一座极高的塔。'),
 B('I hear a tower rises a thousand xun on Feilai Mountain.','听说飞来山上有一座极高的塔。'),
 B('I picture a tower soaring over Feilai Mountain.','我想象飞来山上矗立着一座高塔。')),
 line('闻说鸡鸣见日升。','wén shuō jī míng jiàn rì shēng',1,
 B('闻说 means “I hear that.” 鸡鸣 gives the time. Even 见, “see,” belongs to what he heard.','闻说是“听说”。鸡鸣点出时间。连“见日升”也在听说的内容里。'),
 B('When the rooster crows, I see the sun rise.','鸡鸣时，我亲眼看见太阳升起。'),
 B('I hear you can see the sun rise when the rooster crows.','听说鸡叫时，在塔上能看见日出。'),
 B('I imagine seeing the sun rise at cockcrow.','我想象自己在鸡鸣时看见日出。')),
 line('不畏浮云遮望眼，','bù wèi fú yún zhē wàng yǎn',0,
 B('畏 means “fear.” 望眼 means eyes looking far away. He names his own feeling before giving its cause.','畏是害怕。望眼指远望的眼睛。他先说自己不怕，下一句才交代理由。'),
 B('I have no fear of drifting clouds blocking my view.','我不怕浮云遮住远望的视线。'),
 B('They say the climber has no fear of drifting clouds.','听说那登塔的人不怕浮云遮眼。'),
 B('I imagine I would have no fear of clouds blocking my view.','我想，浮云遮眼时我也不会害怕。')),
 line('自缘身在最高层。','zì yuán shēn zài zuì gāo céng',0,
 B('自缘 means “simply because.” 身在 places him there already. This line explains the previous one.','自缘是“只因为”。“身在”点明自己已经在高处。这一句解释上句为什么“不畏”。'),
 B('Simply because I stand on the highest level.','只因为我就站在塔的最高层。'),
 B('I hear it’s because the climber stands on the highest level.','听说是因为那人站在塔的最高层。'),
 B('Perhaps it’s because I’ll be on the highest level.','也许是因为到时我会站在塔的最高层。'))
];
const full=b=>lines.slice(b.start,b.end).map(r=>r.text).join('');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const pair=$('pair');
mountScene($('west'),false);
mountScene($('east'),true);
const changes=[
 {name:'du',art:'west',i:6,alt:'已然凌绝顶',action:B('Reach the summit','改成“已然”'),
 why:[B('会当 means “I surely will.” He gazes up and imagines the climb.','“会当”是“一定要”。杜甫抬头望山，想象自己登顶。'),B('Rewrite · 已然 means “already.” Now he stands above the other peaks.','试改 · “已然”是已经。如今他站在峰顶，俯视群山。')]},
 {name:'wang',art:'east',i:9,alt:'鸡鸣时我见日升',action:B('See the sunrise','改成“我见”'),
 why:[B('闻说 means “I hear that.” Wang Anshi heard that the sunrise can be seen from the tower.','“闻说”是听说。王安石听说在塔上能看见日出。'),B('Rewrite · 我见 means “I see.” Now Wang watches the sun rise from the tower.','试改 · “我见”点明是自己看见的。现在他正从塔上看日出。')]}
];
const edited={du:false,wang:false};
const backTo=B('Restore original','换回原句'), watch=B('Play motion','播放动画'),pauseMotion=B('Pause motion','暂停动画');
function hero(c,isEdit){
 edited[c.name]=isEdit;
 const line=lines[c.i], source=isEdit?c.alt:line.text.slice(0,-1);
 const start=isEdit && c.name==='wang'?3:0;
 $(c.name+'Cue').innerHTML=source.slice(0,start)+'<mark>'+source.slice(start,start+2)+'</mark>'+source.slice(start+2);
 show(c.name+'Voice',line.versions[isEdit?0:line.track]);
 show(c.name+'Why',c.why[+isEdit]);
 show(c.name+'Swap',isEdit?backTo:c.action);
 $(c.name+'Swap').setAttribute('aria-labelledby',c.name+'Swap '+c.name+'Cue');
 $(c.name+'Swap').onclick=()=>hero(c,!isEdit);
 $(c.art).className='art '+(c.i===6?'tai '+(isEdit?'above':'promise'):'fei sun '+(isEdit?'inside':'report'));
}
function motion(run){
 pair.classList.toggle('still',!run);
 show('motion',run?pauseMotion:watch);
 $('motion').hidden=$('again').hidden=reduced.matches;
}
$('motion').onclick=()=>motion(pair.classList.contains('still'));
$('restore').onclick=()=>changes.forEach(c=>hero(c,false));
$('again').onclick=()=>{
 $('restore').click();pair.classList.add('rest'); void pair.offsetWidth;pair.classList.remove('rest');motion(!reduced.matches);
};
const timeWords=[B('Play lines','逐句播放'),B('Pause','暂停')], editedLabel=B('Retelling','改写');
// Each stop points to one of the actual lines, so the map follows manual and timed reading.
const motifs={
 gaze:'M2 25 15 10 24 20 34 5 50 25 M10 25 20 16 31 25',
 slopes:'M3 26 17 16 29 4 49 26 M29 5 23 16 28 14 20 26 M33 14 40 23 M31 19 35 24',
 clouds:'M1 19 H36 Q41 19 41 14 Q41 9 35 9 Q33 2 26 4 Q21 5 20 10 Q10 7 10 14 H4 M17 24 H50 M30 14 H47',
 birds:'M3 7 Q11 7 16 14 Q20 6 30 5 M20 17 Q28 17 34 24 Q38 16 49 14',
 peak:'M1 25 12 18 16 19 25 6 33 17 36 15 50 25 M16 19 23 16 26 19 30 14 M3 25 H48',
 tower:'M26 1 V5 L12 11 Q26 14 40 11 L26 5 M18 12 V17 L8 22 Q26 26 44 22 L34 17 V12 M18 23 V28 M34 23 V28',
 sunrise:'M2 22 H50 M15 22 A11 11 0 0 1 37 22 M26 3 V6 M12 8 15 11 M40 8 37 11 M7 26 H33',
 floor:'M3 3 H49 M7 3 V27 M45 3 V27 M3 20 H49 M16 20 V27 M26 20 V27 M36 20 V27 M12 15 20 7 30 15 36 10 41 15'
};
const stops=[
 [[0,B('Gaze','远望'),'gaze'],[3,B('Slopes','明暗'),'slopes'],[4,B('Clouds','层云'),'clouds'],[5,B('Birds','归鸟'),'birds'],[6,B('Peak','绝顶'),'peak']],
 [[8,B('Tower','高塔'),'tower'],[9,B('Sunrise','日出'),'sunrise'],[10,B('Clouds','浮云'),'clouds'],[11,B('Top floor','最高层'),'floor']]
];
const mapNames=[B('Mount Tai · Follow the gaze','泰山 · 视线图'),B('Feilai Peak · Follow the gaze','飞来峰 · 视线图')];
const captions=[
 B('Look from the red robe up to the summit.','从红衣人站的地方，抬头望向山顶。'),
 B('Follow the green ridges from edge to edge.','顺着连绵的青山，从画面一头看到另一头。'),
 B('Look closely at the pines and rocky crags.','凑近看松树和陡峭的山岩。'),
 B('Trace the boundary between light and shadow.','沿山脊看一明一暗的两面。'),
 B('Follow the wisps of cloud up the slope.','看山间一层层升起的云。'),
 B('Look for the flock above the ridge.','找找飞过山脊的归鸟。'),
 null,null,
 B('Follow the tower from its base to its spire.','从塔底一直看到塔尖。'),
];
const markers=[
 B('The dashed line traces an imagined climb.','虚线画出想象中的登山路。'),
 B('From the summit, other peaks lie below you.','站在峰顶，群山就在脚下。'),
 B('The dashed ring frames a sunrise Wang heard about.','虚线圈出王安石听说的日出。'),
 B('Look past the railing to see the sun yourself.','越过栏杆，亲眼看日出。'),
 B('The dashed oval frames someone else’s account.','虚线圈内是别人讲述的情景。'),
 B('The dotted border marks an imagined scene.','点线框内是想象中的情景。'),
 B('Look past the railing from the highest floor.','从最高层越过栏杆向远处望。'),
 B('Inside the dotted frame, imagine looking down from the summit.','在点线框里，想象自己正从山顶俯瞰。')
];
function drawMap(){
 const map=$('journey');
 map.setAttribute('aria-label',L(mapNames[book]));
 map.replaceChildren(...stops[book].map(([i,label,motif])=>{
   const jump=document.createElement('button');
   jump.innerHTML='<svg viewBox="0 0 52 30" width="44" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+motifs[motif]+'"/></svg>';
   jump.append(L(label));jump.onclick=()=>visit(i);
   jump.setAttribute('aria-controls','workbench');
   return jump;
 }));
}
function visit(i){
 select(i);
 if(matchMedia('(max-width:840px)').matches){
   $('back').focus({preventScroll:true});
   $('workbench').scrollIntoView({block:'start'});
 }
}
const trackButtons=Array.from($('tracks').children);
let book=0,index=0,py=false,breaks=false,playing=0,drag=null;
const choices=lines.map(r=>r.track);
function verse(i){
 const r=lines[i];
 return [...r.text].map((c,j)=>{
   const mark=breaks && (j===2 || (j===4 && i>=8))?'<span aria-hidden="true" class="break">/</span>':'';
   return mark+(py && r.py[j]?'<ruby>'+c+'<rt>'+r.py[j]+'</rt></ruby>':c);
 }).join('');
}
function printBook(){
 const b=books[book];
 document.querySelectorAll('[data-book]').forEach((el,n)=>el.setAttribute('aria-pressed',n===book));
 $('title').textContent=b.name;
 drawMap();
 show('author',b.author);show('context',b.context);show('cnr',b.link);
 $('cnr').href=b.url;
 $('lines').classList.toggle('py',py);
 $('phonetic').setAttribute('aria-pressed',py);$('pauses').setAttribute('aria-pressed',breaks);
 $('lines').innerHTML=lines.slice(b.start,b.end).map((r,j)=>
   '<button class="line"><span class="seq" data-noread>'+String(j+1).padStart(2,'0')+'</span><span class="verse pline" lang="zh">'+verse(j+b.start)+'</span><span class="sig" aria-hidden="true"></span></button>').join('');
 Array.from($('lines').children).forEach((el,j)=>el.onclick=()=>visit(j+b.start));
 if($('frame').dataset.scene!==String(book)){
   $('frame').dataset.scene=book;
   mountScene($('frame'),book);
 }
 renderLine();
}
function renderLine(){
 const b=books[book],r=lines[index],t=choices[index],changed=t!==r.track;
 Array.from($('lines').children).forEach((el,j)=>{
   const i=b.start+j,k=choices[i],rewrite=k!==lines[i].track;
   el.setAttribute('aria-pressed',index===i);
   el.classList.toggle('changed',rewrite);
   el.querySelector('.sig').textContent=(rewrite?'✎ ':'')+signs[k];
   el.setAttribute('aria-label',lines[i].text+' '+(rewrite?L(editedLabel)+' · ':'')+L(tracks[k]));
 });
 const active=stops[book].filter(([i])=>i<=index).length-1;
 Array.from($('journey').children).forEach((el,j)=>el.setAttribute('aria-current',j===active?'step':'false'));
 $('index').textContent=(index-b.start+1)+' / '+(b.end-b.start);
 $('slip').textContent=r.text;
 $('slip').setAttribute('aria-label',(Lab.lang==='zh'?'朗读原句，':'Listen to the original, ')+r.text);
 $('slip').lang=Lab.lang;
 $('state').textContent=L(changed?revision:original)+' · '+L(tracks[t]);
 show('meaning',r.versions[t]);
 $('difference').hidden=!changed;
 $('difference').textContent=changed?L(change[t]):'';
 show('reason',r.note);
 trackButtons.forEach((el,k)=>{
   el.setAttribute('aria-pressed',k===t);
   el.innerHTML='<span aria-hidden="true">'+signs[k]+'</span>'+L(tracks[k]);
 });
 const above=index>=6 && index<=7,inside=index>=9;
 const focus=['vista','wide','near','shade','cloud','flock','ascent','survey','tower','dawn','cloud','top'];
 const styles=[book?'fei':'tai',playing?'running':'',focus[index]];
 if(index===9)styles.push('sun');
 if(t===1)styles.push(index===9?'report':'retold');
 else if(t===2 && index===7)styles.push('above','dream');
 else if(t===2)styles.push(above?'promise':'dream');
 else if(above)styles.push('above');
 else if(inside)styles.push('inside');
 $('frame').className='art '+styles.join(' ');
 let note=captions[index];
 if(t===1)note=markers[index===9?2:4];
 else if(t===2)note=markers[index===7?7:above?0:5];
 else if(above)note=markers[1];
 else if(inside)note=markers[index===9?3:6];
 show('sceneNote',note);
}
function stop(){
 clearInterval(playing);playing=0;show('play',timeWords[0]);$('frame').classList.remove('running');
}
function select(i){
 endDrag();stop();silence();index=i;renderLine();
}
function setTrack(t){
 endDrag();stop();silence();choices[index]=t;renderLine();
}
function advance(d){
 const b=books[book];return b.start+(index-b.start+d+b.end-b.start)%(b.end-b.start);
}
function run(){
 endDrag();stop();stopBeat();silence();
 if(index===books[book].end-1)index=books[book].start;
 playing=setInterval(()=>{
   index++;
   if(index===books[book].end-1)stop();
   renderLine();
 },4100);
 show('play',timeWords[1]);renderLine();
}
$('back').onclick=()=>select(advance(-1));$('next').onclick=()=>select(advance(1));
$('play').onclick=()=>playing?stop():run();
function resetLines(b){for(let i=b.start;i<b.end;i++)choices[i]=lines[i].track}
$('restart').onclick=()=>{resetLines(books[book]);index=books[book].start;run()};
$('reset').onclick=()=>{
 endDrag();stop();silence();books.forEach(resetLines);book=index=0;py=breaks=false;printBook();
};
$('undo').onclick=()=>setTrack(lines[index].track);
$('phonetic').onclick=()=>{py=!py;printBook()};
$('pauses').onclick=()=>{breaks=!breaks;printBook()};
$('read').onclick=()=>spoken(full(books[book]),books[book].name,'voiceStatus');
$('silence').onclick=silence;
document.querySelectorAll('[data-book]').forEach((el,n)=>el.onclick=()=>{
 endDrag();stop();silence();book=n;index=books[n].start;printBook();
});
trackButtons.forEach((el,i)=>el.onclick=()=>setTrack(i));
const slip=$('slip');
let suppress=false;
slip.onclick=e=>{
 if(suppress && e.detail){suppress=false;return}
 spoken(lines[index].text,books[book].name,'slipStatus');
};
slip.onpointerdown=e=>{
 if(e.button!==0 || drag || e.isPrimary===false)return;
 stop();suppress=false;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};
 slip.setPointerCapture(e.pointerId);
};
function dropAt(x,y){
 return trackButtons.findIndex(el=>{const b=el.getBoundingClientRect();return b.left<=x && x<=b.right && b.top<=y && y<=b.bottom});
}
slip.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!suppress && Math.hypot(dx,dy)<5)return;
 suppress=true;
 slip.classList.add('dragging');
 slip.style.transform='translate('+dx+'px,'+dy+'px) rotate(-2deg)';
 const t=dropAt(e.clientX,e.clientY);
 trackButtons.forEach((el,k)=>el.classList.toggle('overTarget',k===t));
};
function endDrag(e){
 if(!drag || (e && e.pointerId!==drag.id))return;
 const dest=e?.type==='pointerup' && suppress?dropAt(e.clientX,e.clientY):-1;
 const id=drag.id;drag=null;
 if(e?.type!=='pointerup')suppress=true;
 slip.style.transform='';slip.classList.remove('dragging');
 trackButtons.forEach(el=>el.classList.remove('overTarget'));
 if(slip.hasPointerCapture(id))slip.releasePointerCapture(id);
 if(dest>=0)setTrack(dest);
}
slip.onpointerup=slip.onpointercancel=slip.onlostpointercapture=endDrag;
document.addEventListener('keydown',e=>{if(e.key==='Escape')endDrag()});
window.addEventListener('blur',()=>endDrag());

const photo=$('taiPhoto'),zoom=$('zoom');
const altPhoto=B('A small pavilion on the ridge of Mount Tai against a pale orange sunset.','泰山日落，山脊的小亭映在淡橙色的天空下。');
function zoomPhoto(){
 photo.style.transform='scale('+zoom.value+')';
 $('factor').textContent=zoom.value+'×';
 zoom.setAttribute('aria-valuetext',zoom.value+(Lab.lang==='zh'?' 倍':' times'));
}
zoom.oninput=zoomPhoto;
$('unzoom').onclick=()=>{zoom.value='1';zoomPhoto()};
function missing(){
 photo.hidden=true;$('lost').hidden=false;zoom.disabled=$('unzoom').disabled=true;
}
photo.onerror=missing;
if(photo.complete && !photo.naturalWidth)missing();

const groupNotes=[
 B('会当 · Du Fu states his resolve to climb.','会当 · 先把决心说出来。'),
 B('凌绝顶 · 凌 means “climb to.” 绝顶 is the highest peak.','凌绝顶 · “凌”是登上，“绝顶”是最高峰。'),
 B('一览 · A single glance takes in the whole range.','一览 · 一眼就把群山尽收眼底。'),
 B('众山小 · Looking down from the summit, the speaker sees how small the other mountains look.','众山小 · 目光转向下方，群山显得小了。'),
 B('不畏 · Wang begins with his confidence.','不畏 · 王安石先说自己不怕。'),
 B('浮云 · The obstacle drifts into view.','浮云 · 可能挡住视线的云飘来了。'),
 B('遮望眼 · Hold the thought. The reason is still to come.','遮望眼 · 稍停，理由还在后头。'),
 B('自缘 · Now comes the reason.','自缘 · 两个字引出理由。'),
 B('身在 · His feet are already there.','身在 · 人已经站在高处。'),
 B('最高层 · The last three characters reveal his position.','最高层 · 读到最后三个字，才知道他站得多高。')
];
const endings=[
 B('Du Fu · 2 + 3','杜甫 · 二三停顿'),B('Wang Anshi · 2 + 2 + 3','王安石 · 二二三停顿')
];
const clockWords=[B('Play rhythm','播放节奏'),B('Pause','暂停')];
const swapReason=[B('Reason first','理由在前'),B('Original order','恢复原序')];
const order=[
 B('I don’t fear clouds blocking my view, simply because I stand on the highest level.','我不怕浮云遮住视线，只因为我站在最高层。'),
 B('Because I stand on the highest level, I don’t fear clouds blocking my view.','因为我站在最高层，所以我不怕浮云遮住视线。')
];
const tone=[
 B('Each line has seven characters. Wang begins with “I don’t fear,” then uses 自缘 to give his reason. He sounds calm and sure.','七言诗每句七字。王安石先说“不畏”，再用“自缘”交代理由，语气从容而坚定。'),
 B('The reason stays the same. In this order, readers first learn that Wang stands on the highest level. Then they hear that he isn’t afraid of clouds blocking his view.','因果关系没变。换个顺序，读者先知道王安石站在最高层，再读到他不怕浮云遮眼。')
];
let beat=0,beatTimer=0,flipped=0,finished=false;
function logic(){
 show('flip',swapReason[flipped]);$('flip').setAttribute('aria-pressed',!!flipped);
 show('logic',order[flipped]);show('effect',tone[flipped]);
}
$('flip').onclick=()=>{flipped=1-flipped;logic()};
function printScore(){
 $('score').innerHTML=[6,10].map((i,k)=>'<article><h3>'+L(endings[k])+'</h3>'+
  [i,i+1].map(n=>{
   const r=lines[n],groups=k?[r.text.slice(0,2),r.text.slice(2,4),r.text.slice(4,-1)]:[r.text.slice(0,2),r.text.slice(2,-1)];
   return '<div class="verse" lang="zh">'+groups.map(g=>'<button class="part"><span class="pline">'+g+'</span></button>').join('')+r.text.slice(-1)+'</div><p>'+L(r.versions[r.track])+'</p>';
  }).join('')+'</article>').join('');
 document.querySelectorAll('#score .part').forEach((el,i)=>el.onclick=()=>chooseBeat(i));
 paintBeat();
}
function paintBeat(){
 document.querySelectorAll('#score .part').forEach((el,i)=>{
   el.classList.toggle('lit',i===beat);
   el.setAttribute('aria-pressed',i===beat);
 });
 show('beatNote',groupNotes[beat]);
}
function stopBeat(){
 clearTimeout(beatTimer);beatTimer=0;show('pulse',clockWords[0]);
}
function chooseBeat(i){
 stopBeat();beat=i;finished=false;paintBeat();
}
function playBeat(){
 stop();silence();stopBeat();
 if(finished)chooseBeat(0);
 const next=()=>{
   const chars=document.querySelectorAll('#score .part')[beat].textContent.length;
   beatTimer=setTimeout(()=>{
     if(beat===groupNotes.length-1){finished=true;stopBeat();return}
     beat++;paintBeat();next();
   },chars*530+380);
 };
 show('pulse',clockWords[1]);next();
}
$('pulse').onclick=()=>beatTimer?stopBeat():playBeat();
$('step').onclick=()=>chooseBeat((beat+1)%groupNotes.length);
$('repeat').onclick=()=>{chooseBeat(0);playBeat()};
$('clearBeat').onclick=()=>{chooseBeat(0);flipped=0;logic()};
if('IntersectionObserver' in window){
 const watchScenes=new IntersectionObserver(entries=>{
   for(const entry of entries){
     if(entry.target===pair)pair.classList.toggle('away',!entry.isIntersecting);
     else if(!entry.isIntersecting){
       if(entry.target===$('workbench')){stop();endDrag()}
       else stopBeat();
     }
   }
 });
 [pair,$('workbench'),$('ending')].forEach(el=>watchScenes.observe(el));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();stopBeat();endDrag();silence()}});
reduced.addEventListener('change',()=>motion(!reduced.matches));
const Q=(q,answer,a,b,explain)=>({q,options:[answer,a,b],answer:0,explain});
const quiz=[
 Q(B('Where does Du Fu speak from in the closing lines?','《望岳》结尾，说话人处在什么位置？'),
   B('He looks toward the mountain and imagines the top.','他还在望山，想象登顶后的情景。'),
   B('He looks down after reaching the summit.','他已经登顶，正在俯视群山。'),
   B('He stands in a tower waiting for sunrise.','他站在塔里等日出。'),
   B('The title says 望, “gaze.” 会当 places his climb in the future.','题目中的“望”写正在做的事。“会当”把登顶放在将来。')),
 Q(B('Which translation keeps the force of 会当凌绝顶?','怎样翻译“会当凌绝顶”最贴切？'),
   B('I will surely climb to the highest peak.','我一定要登上最高峰。'),
   B('I might try climbing someday.','我哪天也许会试着爬山。'),
   B('I once climbed to the highest peak.','我曾登上最高峰。'),
   B('会当 expresses a firm intention. 凌 means to climb up.','“会当”表示坚定的决心。“凌”是登上。')),
 Q(B('What does 小 add to the imagined view?','“一览众山小”的“小”写出了什么？'),
   B('The other peaks will look small from the summit.','从山顶望去，别的山会显得很小。'),
   B('The surrounding mountains are getting lower.','周围的山正在变矮。'),
   B('Only a few mountains can be seen.','能看到的山很少。'),
   B('The viewpoint changes. The peaks keep their height. That contrast makes Mount Tai feel immense.','变的是观察的位置。群山的高度没变。这样写更显出泰山的高大。')),
 Q(B('Which word puts the sunrise inside a report?','哪个词表明日出是听来的？'),
   B('闻说 · I hear that','闻说'),B('鸡鸣 · cockcrow','鸡鸣'),B('见 · see','见'),
   B('闻说 covers what follows. 鸡鸣 gives the time when someone could see dawn.','“闻说”管着后面的内容。“鸡鸣”只点出能看见日出的时间。')),
 Q(B('Which line places Wang Anshi high up in the present?','哪一句直接点明王安石此刻已在高处？'),
   B('自缘身在最高层。','自缘身在最高层。'),B('飞来山上千寻塔，','飞来山上千寻塔，'),B('闻说鸡鸣见日升。','闻说鸡鸣见日升。'),
   B('身在 tells us where the speaker stands. The first line locates only the tower.','“身在”交代说话人的位置。首句只说塔在哪里。')),
 Q(B('Which translation keeps the link between Wang’s last two lines?','哪种译法保留了《登飞来峰》末两句的关系？'),
   B('I don’t fear clouds blocking my view because I stand on the highest level.','我不怕浮云遮眼，因为我站在最高层。'),
   B('I reached the highest level because I feared the clouds.','我害怕浮云，所以登上了最高层。'),
   B('Once the clouds clear, I’ll climb to the highest level.','等浮云散去，我再登上最高层。'),
   B('自缘 introduces a cause. Standing high explains the confidence expressed in 不畏.','“自缘”引出原因。站得高，解释了前一句的“不畏”。')),
 Q(B('Which detail shows poetic exaggeration?','哪一处用了夸张来写高度？'),
   B('A tower a thousand xun high','千寻塔'),B('Birds returning home','归鸟'),B('The rooster crowing','鸡鸣'),
   B('A xun is an old unit of length. “A thousand xun” emphasizes the height of the tower and can’t be used to calculate its actual height.','“寻”是古代长度单位。“千寻”极言塔高，不能当作实测数据。')),
 Q(B('Which comparison uses the poets’ own words to explain their tones?','哪种比较能用诗中的词说明两人的语气？'),
   B('会当 sounds determined. 不畏 sounds confident, and 自缘 gives the reason.','“会当”有决心。“不畏”有自信，“自缘”又说明了理由。'),
   B('归鸟 shows Du Fu is lost. 鸡鸣 shows Wang is sleepy.','“归鸟”说明杜甫迷路了。“鸡鸣”说明王安石困了。'),
   B('Both speakers sound uncertain because each mentions clouds.','两个人都写了云，所以语气都很犹豫。'),
   B('Du Fu uses 会当 to show that he is determined to reach the summit. Wang uses 不畏 to express confidence and 自缘 to explain how standing high up gives him that confidence.','杜甫用“会当”写登顶的决心。王安石用“不畏”表达自信，再用“自缘”说出站得高这个理由。'))
];
// The original verse stays in Mandarin in either interface.
const clipLanguage=text=>/[\u4e00-\u9fff]/.test(text) && !/[a-z]/i.test(text)?'zh':Lab.lang;
Lab.quiz($('quiz'),quiz,{count:quiz.length});
if(window.Lab && Lab.collectAll && Lab.registerPool)
 Lab.registerPool(()=>quiz.flatMap(q=>[q.q,...q.options,q.explain].map(s=>[L(s),clipLanguage(L(s))])));
// Keep the shared quiz, including its shuffle and language-aware feedback.
const quizBox=$('quiz'), question=quizBox.querySelector('.qtext');
question.tabIndex=-1;
quizBox.querySelector('.feedback').setAttribute('role','status');
quizBox.querySelector('.explain').setAttribute('aria-live','polite');
quizBox.addEventListener('click',e=>{
 if(e.target.closest('.qnext'))question.focus();
 else if(e.target.closest('.opt') && e.detail===0)quizBox.querySelector('.qnext').focus();
});
Lab.ready(()=>{
 // The catalog's standard is Chinese only. Use the bilingual citation in the same footer.
 const footer=document.querySelector('.lab-footer > p');
 if(footer)footer.replaceWith($('standards'));
});
Lab.onLang(()=>{
 endDrag();stop();stopBeat();silence();
 document.title=document.querySelector('.hero h1').textContent+' · '+L({en:'Genius Classroom',zh:'天才课堂'});
 changes.forEach(c=>hero(c,edited[c.name]));
 motion(!reduced.matches && !pair.classList.contains('still'));
 printBook();printScore();logic();zoomPhoto();
 photo.alt=L(altPhoto);
 const next=quizBox.querySelector('.qnext');
 if(next.style.display==='none')next.textContent='';
 const home=document.querySelector('.lab-nav .home');
 if(home)home.setAttribute('aria-label',L({en:'Genius Classroom home',zh:'天才课堂首页'}));
 const crumb=document.querySelector('.lab-nav .crumb a');
 if(crumb && subject)crumb.setAttribute('aria-label',L(subject));
});
Lab.readAll(()=>{
 const rows=new Map();
 function add(text,lang=Lab.lang,meta){
   if(!text)return;
   const k=lang+'|'+text;
   if(meta || !rows.has(k))rows.set(k,meta?[text,lang,meta]:[text,lang]);
 }
 const plain=el=>{
   const c=el.cloneNode(true);
   c.querySelectorAll('rt,[aria-hidden=true],[data-noread]').forEach(e=>e.remove());
   return c.textContent.trim().replace(/\s+/g,' ');
 };
 for(const root of [document.querySelector('header.hero'),document.querySelector('main')]){
   Lab.blockTexts?.(root).forEach(r=>add(...r));
   root.querySelectorAll('[data-zh],summary,label,figcaption').forEach(el=>add(plain(el)));
 }
 add(plain($('standards')));
 document.querySelectorAll('figcaption a,.lab-nav .links a').forEach(a=>add(plain(a)));
 for(const s of pool)add(L(s),clipLanguage(L(s)));
 document.querySelectorAll('#score .part').forEach(el=>add(el.textContent,'zh'));
 // Shared quiz prompts and options are collected by Lab.quiz. Include its status messages too.
 add(L({en:'✅ Correct!',zh:'✅ 答对了！'}));
 add(L({en:'Next question ▶',zh:'下一题 ▶'}));
 add(L({en:'Play again ↺',zh:'再来一轮 ↺'}));
 for(const q of quiz)add(L({en:'❌ Not quite. Answer: ',zh:'❌ 不对，正确答案：'})+L(q.options[q.answer]));
 for(const b of books){
   const meta={style:'verse',work:b.name};
   add(b.name,'zh');add(full(b),'zh',meta);
   lines.slice(b.start,b.end).forEach(r=>{
     add(r.text,'zh',meta);
     tracks.forEach((t,i)=>{
       const alt=i!==r.track;
       add(L(alt?revision:original)+' · '+L(t));
     });
   });
 }
 changes.forEach(c=>{
   const text=lines[c.i].text.slice(0,-1);
   add(text,'zh');add(c.alt,'zh');
 });
 return Array.from(rows.values());
});
})();
