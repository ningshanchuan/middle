(() => {
'use strict';
const {$,$$,L} = Lab;
const pool = [];
const o = (en,zh) => {const t={en,zh};pool.push(t);return t};
const put = (id,t) => { $(id).textContent=L(t) };
const pressed = (el,on) => el.setAttribute('aria-pressed',String(on));
const boneTitle=o('Dinosaurs Everywhere','《恐龙无处不有》');
const sandTitle=o('Squashed Sand','《被压扁的沙子》');
const trails=[
 [
  [o('Bones','骨骼'),o('Dinosaur bones turn up near Antarctica','南极附近发现了恐龙骨骼'),
   o('In January 1986, the Argentine Antarctic Institute announced a find on James Ross Island. Dinosaur fossils had already turned up on every other continent. Now Antarctica joined the list.','1986年1月，阿根廷南极研究所公布了一项发现。詹姆斯罗斯岛上发现了恐龙骨骼化石。其他大陆早已有了恐龙化石的记录。如今，南极洲也在其中。'),
   '宣布','announced',o('This verb dates the news. It gives no date for when the bones were dug up.','“宣布”交代消息公布的时间。它没说骨骼是哪天挖出来的。')],
  [o('Land route','陆地相连'),o('A land route once connected distant places','今天隔海的地方，过去曾经相连'),
   o('The continents once formed one huge landmass called Pangaea. Early dinosaurs could spread across it. Earth’s outer shell is divided into moving pieces called plates. Continents move with them.','大陆曾经连成一片，叫作泛大陆。早期恐龙可以沿着陆地扩散。地球外层分成许多缓慢运动的板块。大陆也随板块一起移动。'),
   '有机会','had a chance to',o('This phrase allows a route. It leaves the path of any one animal open.','“有机会”说明条件允许。某一只恐龙具体走过哪条路，还不能确定。')],
  [o('Drift','大陆漂移'),o('A fossil pattern supports moving continents','化石的分布为大陆漂移提供佐证'),
   o('The pieces fit if the land moved after dinosaurs spread. They could reach distant regions without crossing today’s oceans. The location of a bone tells us little about extinction.','先有恐龙扩散，再有陆地分离。这样就能解释恐龙为何分布在今天隔海的各地。仅凭骨骼的位置，很难判断灭绝原因。'),
   '另一个','another',o('“Another” places the find beside other evidence for plate tectonics, the theory of moving plates.','“另一个”说明已有别的证据。南极的发现又为板块构造理论添了一条。')]
 ],
 [
  [o('Grains','矿粒'),o('A stishovite pattern in the Raton sample','拉顿样品中的斯石英结构'),
   o('In 1989, McHone’s team reported a pattern of atoms in samples from Raton, New Mexico. It matched stishovite, a dense form of silica. Silica is the main ingredient in many sands. The layer dates to the extinction.','1989年，麦克霍恩等人报告了检测结果。样品取自美国新墨西哥州拉顿。它的原子排列符合斯石英的结构。斯石英是一种致密的二氧化硅。许多沙粒的主要成分也是二氧化硅。样品所在岩层的年代与灭绝相合。'),
   '确实检测到了','did detect',o('“Did” stresses what the instruments detected. To explain the extinction, Asimov still has to work out what caused the high pressure.','“确实”强调仪器检测的结果。要解释灭绝原因，还要判断是什么产生了高压。')],
  [o('Pressure','高压'),o('High pressure can change the structure of silica','极大的压力能改变二氧化硅的结构'),
   o('Stishovite forms under extreme pressure. A big impact can create that pressure. Asimov argues that the heat of an eruption would undo the change.','超高压下能形成斯石英。巨大的撞击能产生这种压力。阿西莫夫认为，火山喷发的高温会使这种结构难以保留。'),
   '然而','however',o('“However” introduces a problem with the eruption explanation. The author considers how a volcano might carry the mineral up, then raises an objection.','“然而”引出火山说遇到的问题。作者先设想火山能带出斯石英，再指出高温会带来的问题。')],
  [o('Impact','撞击'),o('The essay favors an impact','作者更倾向于撞击说'),
   o('The pressure clue and the age of the layer work together. In Asimov’s comparison, an impact explains the surviving mineral better. The grains alone cannot tell the whole extinction story.','要把高压线索和岩层年代合起来看。在作者的比较中，撞击说更能解释斯石英为何留了下来。仅凭矿粒无法还原灭绝的全过程。'),
   '应该是撞击','it was most likely an impact',o('Here “应该” expresses a reasoned judgment. Translating it as a duty would miss the point.','这里的“应该”表示有根据的推断。译成英语时，用表示可能性较大的说法。')]
 ]
];
const reel=[
 [o('Might','可能'),o('1980 · Iridium report','1980年 · 铱异常的报道'),'可能是','might be',
 o('A possible cause','提出一种可能'),
 o('The layer contains unusually high levels of a rare metal called iridium. “Might” links that finding to a possible impact. Other explanations remain open.','薄层里有一种稀有金属，叫作铱。铱的含量异常高。“可能”把这一发现与撞击联系起来，也给别的解释留下余地。'),
 o('Proposed','提出解释'),o('Still to come','尚未引出'),1],
 [o('Also','也能'),o('1987 · A rival explanation in the essay','1987年 · 文中引出另一种解释'),'也能造成','could also cause',
 o('Two ways to cause a disaster','两种原因都可能带来灾难'),
 o('“Also” gives widespread eruptions a place beside impact. Both could cause a catastrophe. That shared effect cannot settle the debate.','“也”让火山说与撞击说并列。两者都可能酿成灾难。只看这个共同后果，就分不出哪种解释更合适。'),
 o('Could cause disaster','可能造成灾难'),o('Could cause disaster','可能造成灾难'),3],
 [o('Did detect','确实'),o('1989 · The Raton report','1989年 · 拉顿的检测报告'),'确实检测到了','did detect',
 o('Certainty about a measurement','肯定的是检测结果'),
 o('The verb takes a precise object, a pattern of atoms. That pattern fits extreme pressure. The essay argues that intense volcanic heat would erase it.','找“检测到”的宾语，读到的是一种原子排列。这种结构指向超高压。按文中的推理，火山高温会破坏它。'),
 o('Pressure fits','压力条件符合'),o('Heat poses a problem','高温不利于保存'),3],
 [o('Most likely','应该'),o('Closing lines · After the 1989 report','结尾 · 引用1989年的报告后'),'应该是撞击','it was most likely an impact',
 o('A judgment about the cause','推断的是灭绝原因'),
 o('Asimov now favors an impact. “Most likely” carries more weight than “might.” The firm verb in the previous line still belongs to the measurement.','作者此时更倾向于撞击说。“应该”比开头的“可能”更有把握。前面的“确实”仍然只修饰检测结果。'),
 o('Asimov’s choice','作者倾向于此'),o('Less favored here','在文中退居其次'),1]
];
const play=o('Play steps','播放步骤'),again=o('Replay','重播'),pause=o('Pause','暂停'),resume=o('Resume','继续');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=[
 [o('A bone in Antarctica','南极的骨骼化石'),o('One stretch of land','陆地曾经相连'),o('Fossils on continents now separated by oceans','化石出现在如今隔海的大陆上')],
 [o('A grain in a rock layer','岩层中的矿粒'),o('Pressure packs atoms closer','高压使原子靠得更近'),o('An impact could supply the pressure','撞击能产生这样的高压')]
];
function intro(){
 const el=$('#case');
 el.classList.remove('run','paused');
 if(!motion.matches){ void el.offsetWidth; el.classList.add('run') }
}
// Each reel owns its own timeout. Manual changes cancel pending steps.
function player(selector,last,draw,opening){
 let index=0,timer=null,held=false;
 const button=$(selector);
 function render(){
  put(selector,timer!==null?pause:held?resume:index===last?again:play);
  draw(index);
 }
 function advance(){
  timer=null;index++;
  if(opening) $('#case').classList.remove('run');
  if(index<last) timer=setTimeout(advance,5400);
  render();
 }
 function go(i){
  clearTimeout(timer);timer=null;held=false;index=i;
  if(opening) $('#case').classList.remove('paused','run');
  render();
 }
 function hold(){
  if(timer===null)return;
  clearTimeout(timer);timer=null;held=true;
  if(opening)$('#case').classList.add('paused');
  render();
 }
 function toggle(){
  if(timer!==null) return hold();
  if(!held && (index===0 || index===last)){
   index=0;
   if(opening) intro();
  }
  held=false;
  if(opening)$('#case').classList.remove('paused');
  timer=setTimeout(advance,5400);render();
 }
 button.onclick=toggle;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()});
 const panel=opening?$('#case'):$('#voice .case');
 const observer=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)hold();
 });
 observer.observe(panel);
 motion.addEventListener('change',()=>{if(motion.matches)hold()});
 return {go,render,hold,get index(){return index}};
}
let path=0;
const range=$('#trace');
const rangeName=o('Follow the clue from observation to inference','从观察到推论，移动线索');
const trailPlayer=player('#play',2,i=>{
 const row=trails[path][i];
 $('#case').dataset.trail=path;
 $('#case').dataset.frame=i;
 $('#case .audioNote').textContent='';
 put('#sceneNote',scenes[path][i]);
 $('#case').toggleAttribute('data-end',i===2);
 $$('[data-route]').forEach((el,j)=>pressed(el,j===path));
 $$('[data-pos]').forEach((el,j)=>pressed(el,j===i));
 range.value=i;
 range.setAttribute('aria-label',L(rangeName));
 range.setAttribute('aria-valuetext',$$('[data-pos]')[i].dataset[Lab.lang]+' · '+L(row[0])+' · '+(i+1)+'/3');
 $('#token').style.left=(i*50)+'%';
 put('#token',row[0]);put('#edition',path?sandTitle:boneTitle);
 put('#stage',row[1]);put('#why',row[2]);put('#cn',row[3]);put('#gloss',row[4]);put('#nuance',row[5]);
},true);
$$('[data-route]').forEach((btn,j)=>btn.onclick=()=>{path=j;trailPlayer.go(trailPlayer.index)});
$$('[data-pos]').forEach((btn,j)=>btn.onclick=()=>trailPlayer.go(j));
let dragStart=null;
range.addEventListener('pointerdown',e=>{
 if(!e.isPrimary || e.button!==0)return;
 dragStart={id:e.pointerId,index:trailPlayer.index};
 trailPlayer.hold();
 range.setPointerCapture(e.pointerId);
});
range.oninput=()=>trailPlayer.go(+range.value);
function endDrag(e){
 if(!dragStart || e.pointerId!==dragStart.id)return;
 if(e.type!=='pointerup')trailPlayer.go(dragStart.index);
 dragStart=null;
}
for(const type of ['pointercancel','lostpointercapture','pointerup'])range.addEventListener(type,endDrag);
$('#restart').onclick=()=>{path=0;trailPlayer.go(0);intro()};
const unavailable=o('Audio unavailable. The Chinese words and English meaning are above.','暂时无法播放。上方有原文和英文释义。');
function listenTo(button,player,text){
 player.hold();
 const message=button.nextElementSibling;
 message.textContent='';
 const fail=()=>{message.textContent=L(unavailable)};
 const result=Lab.speak(text,{lang:'zh',onend:ok=>{if(!ok && document.activeElement===button)fail()}});
 if(!result)fail();
}
$('#say').onclick=e=>listenTo(e.currentTarget,trailPlayer,trails[path][trailPlayer.index][3]);
reel.forEach((row,j)=>{
 const button=document.createElement('button');
 button.onclick=()=>voicePlayer.go(j);$('#words').appendChild(button);
});
const voicePlayer=player('#replay',3,i=>{
 const r=reel[i];
 $('#voice .audioNote').textContent='';
 $$('#words button').forEach((button,j)=>{button.textContent=L(reel[j][0]);pressed(button,j===i)});
 ['when','quote','english','force','reason','aStatus','vStatus'].forEach((key,k)=>put('#'+key,r[k+1]));
 $('#impact').classList.toggle('lit',!!(r[8]&1));
 $('#volcano').classList.toggle('lit',!!(r[8]&2));
});
$('#rewind').onclick=()=>voicePlayer.go(0);
$('#hear').onclick=e=>listenTo(e.currentTarget,voicePlayer,reel[voicePlayer.index][2]);
// Play this short comparison once, only if the reader hasn't already taken control.
const film=$('#film');
const premiere=new IntersectionObserver(([entry])=>{
 if(entry.intersectionRatio<.65 || document.hidden)return;
 premiere.disconnect();
 if(!motion.matches && !Lab.collectAll)$('#replay').click();
},{threshold:.65});
premiere.observe(film);
for(const type of ['pointerdown','focusin'])$('#voice').addEventListener(type,()=>premiere.disconnect());

const paper=[
 [o('Distribution · How dinosaurs spread','分布 · 恐龙怎样遍布各地'),
  o('Fossil bones on James Ross Island added Antarctica to the continents with dinosaur finds.','詹姆斯罗斯岛发现了恐龙骨骼化石。这样一来，南极洲也有了恐龙化石的记录。'),
  o('Dinosaurs could spread over joined land before moving plates carried the continents apart.','恐龙能在相连的陆地上扩散，后来板块运动使大陆分离。'),
  o('The pattern supports continental drift.','这样的分布支持大陆漂移的解释。'),
  o('The location matters because land that once joined could later separate.','地点是关键。如今隔海的陆地，过去可能连在一起。'),
  o('The location alone can’t explain how dinosaurs got there. How could land animals reach continents now separated by oceans?','光知道发现地点还不够。陆生动物怎样到达如今隔海相望的大陆？'),
  o('The grain’s structure shows the mineral formed under high pressure. Fossil sites tell us which continents dinosaurs lived on.','矿粒的结构说明这种矿物曾在高压下形成。要知道恐龙生活在哪些大陆，得看化石发现在哪里。')],
 [o('Extinction · Why all dinosaurs except birds died out','灭绝 · 除鸟类外的恐龙为何消失'),
  o('The Raton layer dates to the extinction. Researchers reported the atomic pattern of stishovite there.','拉顿岩层的年代与灭绝相合。研究人员报告发现了斯石英特有的原子排列。'),
  o('Impact pressure can form stishovite. Asimov argues that volcanic heat would destroy its structure.','撞击产生的高压能形成斯石英。作者认为火山高温会破坏这种结构。'),
  o('Asimov favors an impact as the cause.','阿西莫夫倾向于用撞击解释灭绝。'),
  o('The layer supplies the date. The mineral helps distinguish the two causes.','岩层提供年代。矿物的性质帮助区分两种成因。'),
  o('We have a mineral name. Its formation and survival still need explaining.','知道了矿物名称，还得解释它怎样形成，又怎样保存下来。'),
  o('The bones establish a location. Both causes could still fit that fact.','骨骼提供了地点。无论哪种原因导致灭绝，这个地点都说得通。')]
];
const insert=o('＋ Insert this sentence','＋ 放入这句话'),lift=o('− Lift out the link','− 抽出连接句');
const complete=o('Both explanations have a link.','两段说明都接上了。'),restored=o('Both explanations rebuilt.','两段说明都接回去了。');
const one=o('One explanation still needs a connecting sentence.','还有一段缺少连接句。'),none=o('Both need a connecting idea.','两段都缺少连接句。');
const crossed=o('The reports are reversed. Swap them back to match each claim.','两份报告放反了。再交换一次，让证据对上推论。');
const crossedGap=o('The reports are reversed and a link is missing. Swap back and restore the link.','报告放反了，还少一句。换回报告，再补上连接句。');
const crossedBoth=o('The reports are reversed and both links are missing. Swap back and restore both links.','报告放反了，还少两句。换回报告，再补上两句。');
const gap=o('The claim needs support','推论还缺依据'),mismatch=o('This report answers a different question','这份报告回答了另一个问题');
const assembled=[true,true];
const removePair=o('Lift out both links','抽出两句'),replacePair=o('Return both links','放回两句');
const unlink=document.createElement('button');
unlink.className='control';unlink.id='unlink';
$('#restore').before(unlink);
unlink.onclick=()=>{assembled.fill(!assembled.every(Boolean));edited=true;renderPair()};
let traded=false,edited=false;
paper.forEach((row,i)=>{
 const article=document.createElement('article');
 article.className='paper card';
 article.innerHTML='<h3></h3><p class="report"></p><div class="blank" aria-hidden="true">┄┄┄ ＋ ┄┄┄</div><button class="bridge"><span class="action"></span><span></span></button><p class="claim"></p><div class="resultLine" aria-live="polite"><h4></h4><p></p></div>';
 $('.bridge',article).onclick=()=>{assembled[i]=!assembled[i];edited=true;renderPair()};
 $('#pair').appendChild(article);
});
const fits=o('The link works','推理连贯');
const sources=$$('#connections span:first-child');
function renderPair(){
 put('#unlink',assembled.every(Boolean)?removePair:replacePair);
 pressed($('#swap'),traded);
 $('#joined').classList.toggle('rebuilt',edited&&!traded&&assembled.every(Boolean));
 $$('#pair article').forEach((a,i)=>{
  const row=paper[i],has=assembled[i],sound=has&&!traded;
  const line=$$('#connections div')[i];
  line.classList.toggle('broken',!sound);
  line.classList.toggle('empty',!has);
  line.prepend(sources[traded?1-i:i]);
  a.toggleAttribute('data-linked',sound);
  a.toggleAttribute('data-gap',!has);
  a.toggleAttribute('data-mismatch',traded);
  $('h3',a).textContent=L(row[0]);
  $('.report',a).textContent=L(paper[traded?1-i:i][1]);
  pressed($('.bridge',a),has);
  $('.action',a).textContent=L(has?lift:insert);
  $('.bridge span+span',a).textContent=L(row[2]);
  $('.claim',a).textContent=L(row[3]);
  $('h4',a).textContent=L(traded?mismatch:has?fits:gap);
  $('.resultLine p',a).textContent=L(row[traded?6:has?4:5]);
 });
 const missing=assembled.filter(v=>!v).length;
 put('#joined',traded?[crossed,crossedGap,crossedBoth][missing]:[edited?restored:complete,one,none][missing]);
}
$('#swap').onclick=()=>{
 traded=!traded;edited=true;renderPair();
 if(!motion.matches)for(const source of sources){
  const offset=source===sources[0]?-1:1;
  const distance=sources[0].offsetHeight+14;
  source.animate([{transform:'translateY('+offset*(traded?1:-1)*distance+'px)'},{transform:'translateY(0)'}],{duration:350,easing:'ease-out'});
 }
};
$('#restore').onclick=()=>{traded=edited=false;assembled.fill(true);renderPair()};
const media=[
 {src:'yw-asimov-two-questions/ross.jpg',kind:o('NASA · 2004','美国航空航天局 · 2004年'),scale:o('Island width · about 40–60 km','岛宽约40至60千米'),credit:'NASA / James Ross',get license(){return Lab.lang==='zh'?'公有领域':'Public domain'},page:'https://commons.wikimedia.org/wiki/File:James_Ross_Island_captured_by_NASA_photographer_James_Ross.jpg',
  ...o('Trace the blue shadows on James Ross Island. This view cannot tell us its climate when dinosaurs lived.','沿着詹姆斯罗斯岛雪地上的蓝色阴影看。仅凭今天的冰雪，无法推断恐龙时代的气候。')},
 {src:'yw-asimov-two-questions/boundary.jpg',kind:o('Colorado · 2019','科罗拉多州 · 2019年'),credit:'Jeffrey Beall',license:'CC BY 4.0',page:'https://commons.wikimedia.org/wiki/File:K%E2%80%93Pg_boundary_in_Colorado.JPG',
  ...o('Look for a dark seam at the extinction boundary in Colorado. The Raton samples came from New Mexico. A photo cannot identify an atomic pattern.','在科罗拉多州的灭绝界线附近找一条深色细带。课文中的拉顿样品来自新墨西哥州。照片看不出原子排列。')},
 {type:'youtube',yt:'9lf8io_vfWs',credit:'Smithsonian Magazine',license:'YouTube',kind:o('Video · English','英语视频'),
  ...o('Watch how the film shows the impact. Compare its opening with Asimov’s cautious first mention of the idea.','看短片怎样呈现撞击。再读课文开头，比较作者初次提到撞击时的语气。')}
];
LabPhotos.render('#gallery',media,{fold:false});
const notes=[
 [o('Dinosaurs Everywhere · Fu Ze','《恐龙无处不有》· 富赜'),
  o('Listen for the shift from dinosaurs to the land beneath them.','听一听，话题在哪里从恐龙转向了脚下的大陆。'),
  o('Caption the fossil trail. Give a finding and the extra idea that explains it.','给化石线索配一句图注。写出一项发现，再补出解释它的前提。'),
  o('Even Antarctica has dinosaur fossils. Earlier land connections let animals spread before the continents separated.','连南极洲也发现了恐龙化石。大陆分离前，恐龙可以沿相连的陆地扩散。'),
  'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/bs/20231226/t20231226_526535082.html'],
 [o('Squashed Sand · Fu Chun','《被压扁的沙子》· 付淳'),
  o('Listen for the change in certainty between the opening and the last sentence.','听一听，开头和末句的语气有怎样的变化。'),
  o('Caption the mineral trail. Give a finding and the condition needed to explain it.','给矿物线索配一句图注。写出一项发现，再补出解释它的条件。'),
  o('The team reported stishovite at the extinction boundary. An impact can supply the pressure it needs.','研究人员报告在灭绝界线处发现了斯石英。撞击能提供形成它所需的高压。'),
  'https://edu.cnr.cn/eduzt/ywkwsfsd/jdld/bs/20190920/t20190920_524785718.html']
];
const compare=o('Compare with a sample caption','对照示例图注');
const listen=o('CNR · Read and listen in Mandarin ↗','央广网 · 全文与示范诵读 ↗');
notes.forEach((row,i)=>{
 const el=document.createElement('article');el.className='paper card';
 el.innerHTML='<h3></h3><p></p><a class="listen" target="_blank" rel="noopener"></a><label for="caption'+i+'"></label><textarea id="caption'+i+'" rows="4"></textarea><details><summary></summary><p></p></details>';
 $('a',el).href=row[4];$('#notes').appendChild(el);
});
function renderNotes(){
 $$('#notes article').forEach((el,i)=>{
  const row=notes[i];
  ['h3','p','a','label','summary','details p'].forEach((sel,j)=>$(sel,el).textContent=L([row[0],row[1],listen,row[2],compare,row[3]][j]));
 });
}
const questions=[
 [o('Both essays mention dinosaurs. What does each mainly explain?','两篇都提到恐龙。各自主要说明什么？'),
  o('Their wide distribution, then their extinction','先说明分布之广，再探讨灭绝原因'),
  o('Two possible routes to Antarctica','到达南极的两条路线'),o('Two ways to date a fossil','测定化石年代的两种方法'),
  o('The first connects fossil locations to moving continents. The second compares possible causes of extinction.','第一篇把化石地点和大陆运动联系起来。第二篇比较可能的灭绝原因。')],
 [o('What does January 1986 date in the first essay?','第一篇中的1986年1月指什么时间？'),
  o('The institute’s announcement about the bones','研究所公布骨骼化石发现的时间'),o('The day the dinosaur died','恐龙死亡的日子'),o('The publication of the Raton study','拉顿研究发表的时间'),
  o('The verb “announced” dates the report. The sentence leaves the excavation date open.','看动词“宣布”，就知道这是消息公布的时间。句中没有交代发掘日期。')],
 [o('Which idea connects distant fossil sites with the movement of plates?','哪一前提能把相距遥远的化石地点和板块运动连起来？'),
  o('Animals could spread across joined land before it separated.','陆地分离前，动物可以在相连的陆地上扩散。'),
  o('The modern ocean was always just as wide.','海洋一直和今天一样宽。'),o('The bones formed under extreme pressure.','骨骼在超高压下形成。'),
  o('Earlier land connections explain how animals could spread. Later separation explains the distances we see today.','早先陆地相连，便于动物扩散。后来陆地分开，才有了今天的距离。')],
 [o('Why mention widespread eruptions after describing an impact?','讲完撞击，为什么还要写大规模火山喷发？'),
  o('To introduce a second possible cause of disaster','引出另一种可能导致灾难的原因'),o('To confirm that the impact came first','确认撞击发生在先'),o('To locate the Antarctic fossil site','确定南极化石的位置'),
  o('“Also” brings in a rival explanation. The author now needs a clue that separates the two.','“也”引出另一种解释。接下来就要寻找能区分二者的证据。')],
 [o('Why does the Raton layer’s age matter?','拉顿岩层的年代为什么重要？'),
  o('It connects the pressure clue to the time of extinction.','它把高压线索与灭绝的年代联系起来。'),o('It measures the heat of an eruption.','它能测出火山喷发的温度。'),o('It shows the direction of continental drift.','它能显示大陆漂移的方向。'),
  o('A pressure event at a different time would do little to explain this extinction.','如果高压事件发生在别的年代，就很难用来解释这次灭绝。')],
 [o('Which sequence follows the main argument in Squashed Sand?','哪一顺序符合《被压扁的沙子》的主要思路？'),
  o('Two explanations → mineral properties → sample report → judgment','两种解释 → 矿物性质 → 样品报告 → 作出判断'),
  o('Sample report → judgment → mineral properties → two explanations','样品报告 → 作出判断 → 矿物性质 → 两种解释'),
  o('Judgment → sample report → two explanations → mineral properties','作出判断 → 样品报告 → 两种解释 → 矿物性质'),
  o('The essay explains pressure and heat first so readers can tell which explanation the test result supports.','先讲压力和温度的作用，再写检测结果。读者这时就能判断检测结果支持哪种解释。')],
 [o('What did the team actually detect, according to Asimov?','文中的“确实检测到了”说的是哪一项？'),
  o('An atomic arrangement associated with stishovite','斯石英中的一种原子排列'),o('The complete chain of events behind extinction','导致灭绝的全部过程'),o('The absence of every volcanic eruption','当时没有发生任何火山喷发'),
  o('The verb describes an instrument reading. The author then interprets what it means.','这个动词描述的是仪器检测结果。作者接下来才解释它意味着什么。')],
 [o('Which translation best preserves the force of “应该是撞击” in the last line?','哪一句最能保留末句“应该是撞击”的语气？'),
  o('It was most likely an impact.','很可能是撞击。'),
  o('An impact was just one of many equally likely causes.','撞击与其他原因的可能性一样大。'),
  o('It was certainly an impact, beyond any doubt.','毫无疑问，一定是撞击。'),
  o('The evidence leads Asimov to favor one account. “Most likely” leaves room for revision.','证据让作者更倾向于一种解释。“很可能”保留了推断的余地。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('#quiz'),questions,{count:questions.length});
const quiz=$('#quiz');
$('.feedback',quiz).setAttribute('role','status');
$('.qtext',quiz).tabIndex=-1;
// The shared quiz replaces all the choices between questions.
quiz.addEventListener('click',e=>{
 if(e.target.closest('.qnext'))$('.qtext',quiz).focus();
});
Lab.onLang(()=>{
 trailPlayer.render();voicePlayer.render();renderPair();renderNotes();
 // The narrow header hides the visible text of these two links.
 $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 if(Lab.subject)$('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
});
Lab.ready(()=>{
 // During catalog staging the subject is present, but the lesson breadcrumb is omitted.
 if (!Lab.topic) {
  const item=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  const crumb=$('.lab-nav .crumb');
  if(item && crumb){
   const tail=document.createElement('span');
   tail.className='t';
   const title=document.createElement('span');
   title.dataset.zh=item.zh; title.textContent=item.en;
   tail.append('/ ',title);crumb.append(tail);
   Lab.onLang(()=>{document.title=L(item)+' · '+L(Lab.UI.home)});
  }
 }
 intro();
});
// Keep both languages of short excerpts, including every hidden step and caption.
// Live slider values and students' writing never enter the recording list.
const extraPhrases=$$('#workbench .excerpt [lang]').map(el=>[el.textContent,el.lang.slice(0,2)]);
function readings(){
 const rows=pool.map(t=>[L(t),Lab.lang]);
 for(const r of [...trails.flat(),...reel]) {
  const k=r.length===6?3:2;
  rows.push([r[k],'zh'],[r[k+1],'en']);
 }
 for(const el of $$('#reader [data-zh]'))rows.push([el.dataset[Lab.lang],Lab.lang]);
 rows.push(...extraPhrases);
 for(const item of media)rows.push([item.credit, 'en'],[item.license, /[\u4e00-\u9fff]/.test(item.license)?'zh':'en']);
 for(const q of questions)rows.push([L(Lab.UI.wrong)+L(q.options[q.answer]),Lab.lang]);
 for(const key of ['right','nextQ','again'])rows.push([L(Lab.UI[key]),Lab.lang]);
 for(const text of [
  ['source','来源'],['Watch on YouTube ↗','在 YouTube 观看 ↗'],
  ['Click the picture to watch it on YouTube (opens a new tab).','点击画面即可在 YouTube 观看（新标签页打开）。'],
  ["If the video doesn't start here, open it on YouTube.",'如果视频在这里无法播放，请在 YouTube 打开。']
 ])rows.push([text[Lab.lang==='zh'?1:0],Lab.lang]);
 for(const el of $$('#gallery .lp-credit'))rows.push([el.textContent,Lab.lang]);
 return rows;
}
Lab.readAll(readings);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(()=>questions.flatMap(q=>[q.q,...q.options,q.explain].map(t=>[L(t),Lab.lang])));
}
})();
