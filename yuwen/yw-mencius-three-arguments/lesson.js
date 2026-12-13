(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => Array.from(document.querySelectorAll(s));
const L = Lab.L, clips = new Map();
function remember(text,lang,meta){
 if(text) clips.set(lang+'|'+text,meta ? [text,lang,meta] : [text,lang]);
}
function bi(en,zh){remember(en,'en');remember(zh,'zh');return {en,zh};}
all('header [data-zh], main [data-zh], section[data-nav]').forEach(el=>{
 if(el.dataset.nav) bi(el.dataset.nav,el.dataset.navZh);
 else bi(el.textContent,el.dataset.zh);
});
const titles = [
 bi('得道多助，失道寡助 · Many allies or few · Gongsun Chou II','得道多助，失道寡助 ·《公孙丑下》'),
 bi('富贵不能淫 · Wealth cannot corrupt · Teng Wen Gong II','富贵不能淫 ·《滕文公下》'),
 bi('生于忧患，死于安乐 · Adversity and ease · Gaozi II','生于忧患，死于安乐 ·《告子下》')
];
const lines = MenciusTexts.map((rows,i) => rows.map(([marked,py,zh,en,cn,gloss])=>{
 const text = marked.replaceAll('/','');
 remember(text,'zh',{style:'wenyan',work:titles[i].zh.split(' ·')[0]});
 return {text,marked,py,meaning:bi(en,zh),note:bi(gloss,cn)};
}));
const tabs=[bi('Unity','人和'),bi('Character','气节'),bi('Adversity','忧患')];
const leads=[
 bi('Why do the defenders leave a city with high walls? Select the numbers on the map to read Mencius’s explanation.','城墙高，守城的人为什么还是走了？点图上的数字，看看孟子怎样解释。'),
 bi('How do Jing Chun and Mencius each judge what makes a great man? Select the numbers on the map to hear their conversation.','景春和孟子各用什么标准判断“大丈夫”？点图上的数字，听两人的对话。'),
 bi('The six lanterns stand for six people. Read about their lives before they were chosen to serve. Then see what Mencius says about hardship.','图上的六盏灯代表六个人。读读他们被任用前的经历，再看孟子怎样谈磨炼。')
];
const orders=[bi('Trace back','从后往前'),bi('Original order','原文顺序'),bi('Ending first','结尾提前')];
const routes=[[4,3,2,1,0],[0,1,2,3,4],[4,0,1,2,3]];
// A representative line, its role, the reason and a short excerpt for each stop.
const step = (line,en,zh,why,note,short,brief,cn) => {
 remember(short,'zh');
 return {line,name:bi(en,zh),why:bi(why,note),short,brief:bi(brief,cn)};
};
const chapters=[
 [
 step(0,'Opening claim','开门见山','The phrase 地利, “advantage of place,” appears twice. Mencius compares it first with timing and then with unity.','“地利”出现了两次。第一次和天时比，第二次和人和比。','天时不如地利，地利不如人和。','Timing yields to place, place to unity.','天时比不上地利，地利比不上人和。'),
 step(2,'Outside the walls','从城外看','Mencius assumes the attackers had good timing. They still failed. He gives place the edge over timing.','孟子推定攻方得了天时，却没取胜。第一例说明地利胜过天时。','然而不胜者，是天时不如地利也。','Good timing, yet no victory.','攻方有天时，仍未取胜。'),
 step(4,'Inside the walls','从城内看','Four double negatives stress what the city has. The defenders still leave. Mencius ranks unity above place.','四个“非不”写尽有利条件，守方却弃城。第二例说明人和胜过地利。','委而去之，是地利不如人和也。','Strong position, yet people leave.','守方占地利，却弃城而去。'),
 step(6,'From city to ruler','从守城到治国','After 故曰, Mencius asks what wins support. He argues that rulers gain support by governing with care for their people.','“故曰”之后转到治国。孟子认为施行仁政才能赢得人心。','得道者多助，失道者寡助。','Humane rule draws support.','行仁政的人得到更多支持。'),
 step(8,'Two extremes','推到两端','One ruler has everyone behind him. Even relatives abandon the other. This contrast drives the confident final claim.','一方天下归顺，一方众叛亲离。孟子把差别推到两端，才有了末句的断言。','故君子有不战，战必胜矣。','Mencius predicts victory.','孟子断言君子战必胜。')
 ],
 [
 step(1,'Jing Chun’s measure','景春的标准','Jing Chun names two advisers. His criterion, or test of greatness, is their effect on rulers.','景春举出公孙衍和张仪。他判断两人是不是大丈夫，看的却是诸侯的反应。','一怒而诸侯惧，安居而天下熄。','Rulers tremble at their anger.','两人一发怒，诸侯就害怕。'),
 step(5,'An analogy','用类比反驳','A bride was told to obey. Mencius sees the same obedience in advisers who follow every wish.','古代新娘被要求顺从。孟子借这一点，批评只会迎合君主的纵横家。','以顺为正者，妾妇之道也。','Obedience echoes an old wedding rule.','借婚礼训诫，讽刺一味顺从。'),
 step(6,'Three images','三个比喻','A home stands for kindness. A place to stand suggests proper conduct. A road represents doing right.','“广居”“正位”“大道”分别比喻仁、礼、义。孟子给判断一个人换了标准。','居天下之广居，立天下之正位，行天下之大道。','Kindness, proper conduct and doing right.','立身要守仁、礼、义。'),
 step(8,'Three pressures','三重考验','The three clauses repeat 不能. Try reading them in one rhythm. Circumstances change while principles hold.','连读三个“不能”。富贵、贫贱、威武，处境变了，操守不变。','富贵不能淫，贫贱不能移，威武不能屈。','Principles hold under pressure.','经受考验仍能坚守。'),
 step(9,'A new definition','重新定义','此 points back to choices under pressure. Mencius now judges the person by what he himself does.','“此”回指前面写的选择。孟子把目光从别人怕不怕，转向本人能不能守住原则。','此之谓大丈夫。','This conduct defines greatness.','这样的人才叫大丈夫。')
 ],
 [
 step(0,'The first two lives','从两个人读起','Shun starts in a field. Fu Yue builds walls. Their starting points and later appointments form a pattern.','舜从田里走来，傅说从筑墙处走来。起点不同，后来都受到任用。','舜发于畎亩之中，傅说举于版筑之间，','Farmer and builder rise.','从田间、筑墙处被起用。'),
 step(2,'Six lives in all','六人排比','Jiao Ge and Guan Yiwu come before this final pair. One 发 and five uses of 举 link all six.','中间还有胶鬲和管夷吾。读到这里，一“发”五“举”，六人都已出场。','孙叔敖举于海，百里奚举于市。','These are the last two of six.','这里写的是六人中的最后两人。'),
 step(3,'A signal for inference','由事到理','故 means “therefore.” Mencius goes beyond six lives. He argues that trials build resolve and develop new abilities.','“故”译为“所以”。从这里开始，孟子由六个事例推出道理。磨炼能使人性情坚韧，增长才干。','故天将降大任于是人也，','Therefore, before a great task…','所以，担重任之前……'),
 step(8,'A change of scale','从个人到国家','A person can learn from a mistake. A state without advice or outside pressure can lose alertness. 恒 leaves room for exceptions.','个人能从过错中学习。国家缺少辅佐和外部压力，可能失去警觉。“恒”给例外留了余地。','入则无法家拂士，出则无敌国外患者，国恒亡。','A state may lose alertness.','国家也可能失去警觉。'),
 step(9,'Only then','篇末点明','然后知 invites a look back at both people and states. The last line draws those strands together.','“然后知”让人回望个人和国家两层论述。最后一句才把它们合成一个结论。','然后知生于忧患而死于安乐也。','Only then do we see the contrast.','这样才懂得忧患与安乐的影响。')
 ]
];
// The landscape shows the pivot word of the selected excerpt.
const pivots=[
 [['不如','Ranks below'],['不胜','No victory'],['委而去之','They leave'],['多助','Many help'],['战必胜','Certain victory']],
 [['诸侯惧','Rulers fear'],['以顺为正','Obedience'],['大道','The great path'],['不能','Cannot'],['此','This']],
 [['发','Called to serve'],['举','Chosen'],['故','Therefore'],['恒','Often'],['然后知','Only then']]
].map(row=>row.map(([zh,en])=>{remember(zh,'zh');remember(en,'en');return {zh,en};}));
const maps=[
 [bi('How Mencius ranks timing, place and unity','孟子怎样比较天时、地利和人和'),
  [bi('Timing','天时'),bi('Place','地利'),bi('Unity','人和')],
  bi('Each step to the right weighs more for Mencius. A good season helps. A strong position counts for more. People standing together matter most.','在孟子看来，越往右越重要。时机虽好，比不上地势有利。地势再好，也比不上人心团结。')],
 [bi('Mencius’s test of greatness','孟子评判“大丈夫”的标准'),
  [bi('Rulers fear','诸侯惧'),bi('Advisers obey','一味顺从'),bi('Principles hold','坚守道义')],
  bi('Jing Chun sees power. Mencius sees advisers bending to rulers. He offers a new test. Watch how a person acts under pressure.','景春看到两人的威势。孟子却指出，他们也在迎合君主。判断一个人有没有气节，要看他在压力下能否坚守道义。')],
 [bi('Six names lead to one inference','从六个人的经历推出一个道理'),
  [bi('Six lives','六人经历'),bi('Trials','经受磨炼'),bi('New abilities','增长才干')],
  bi('The six lives give examples of people chosen from humble beginnings. Mencius then suggests how trials might develop ability. That second step is his inference.','六个事例写的是从平凡处被起用。孟子又提出，磨炼能增长才干。从事例中推出的这个看法，就是推论。')]
];
const bracketLeads=[
 bi('Use the bracket to select the lines where the attack fails and the defenders leave.','用括号圈出攻方没能取胜和守方弃城的两处文字。'),
 bi('Use the bracket to select Jing Chun’s claim and the wedding instruction Mencius uses to answer him.','用括号圈出景春的看法和孟子用来反驳他的婚礼训诫。'),
 bi('Select the six examples at the start. Read the lines that use 发 and 举.','圈出开头六个人的经历，读读“发”和“举”所在的句子。')
];
function drawMap(){
 const [title,terms,example]=maps[book];
 $('#mapTitle').textContent=L(title);$('#application').textContent=L(example);
 $('#chain').replaceChildren(...terms.map(term=>{
  const b=document.createElement('strong');
  b.className='pline';b.textContent=L(term);
  return b;
 }));
 $('#bind .sec-head p').textContent=L(bracketLeads[book]);
}
const missing=[
 bi('One ruler has everyone’s support. Mencius predicts victory. We still lack the reason people follow that ruler.','先听见“战必胜”，也听到了双方的对比。可一方为什么能赢得天下人心，还没有解释。'),
 bi('Listeners have yet to hear what tests a great man faces, so they don’t know what “this” refers to.','听者还没听到大丈夫要经受什么考验，所以不知道“此”指什么。'),
 bi('“Only then” arrives before any examples. The listener has no idea what came before “then.”','“然后知”先到了。听者还没听到任何事例，“这样”指什么还不清楚。')
];
// With the ending moved, distinguish the evidence already heard from what is still missing.
const listening=[
 [bi('We now know that unity matters most. We still need to see how a ruler earns it.','现在知道人和最重要。君主怎样才能赢得人心，还要往下听。'),
  bi('Good timing failed outside the city. We have heard one comparison, with one still to come.','城外得天时却没有取胜。两个“不如”只解释了第一个。'),
  bi('Even high walls could not keep the defenders there. We now see why unity matters.','高墙也留不住守城的人。听完两个例子，才明白人和的重要。')],
 [bi('Jing Chun admires power. We still need to hear whether Mencius agrees with him.','景春看重的是威势。孟子是否认同，还没听到。'),
  bi('Mencius rejects blind obedience. He has challenged one standard but has yet to offer his own.','孟子反对一味顺从。他反驳了景春，还没有立起自己的标准。'),
  bi('Home, place and road give us three ideals. We still need to see them tested.','“广居”“正位”“大道”喻指仁、礼、义。还要看人在考验面前怎样做。')],
 [bi('We have met a farmer and a builder. There is no general claim about their lives yet.','只听到了舜和傅说的经历。孟子还没说这些事例能说明什么。'),
  bi('All six people have appeared. We know their starting points but have yet to hear the inference.','六个人都已出场。听者知道了各人的起点，推论还没有出现。'),
  bi('“Therefore” introduces the idea that trials can build ability. So far we have only heard about individuals.','“故”引出磨炼能增长才干的推论。目前谈的还是个人。')]
];
const finalLink=[
 bi('Now “humane ruler” has a meaning. Recall the early prediction and connect it to public support.','现在知道“君子”指谁了。回想开头听到的断言，把它和人心向背连起来。'),
 bi('The three pressures now give “this” a meaning. Recall the definition you heard first.','三个“不能”给开头的“此”补出了内容。再想想先听到的定义。'),
 bi('The argument widens to states. Now the opening “only then” can refer to both people and states.','从个人说到国家，理由才完整。现在“然后知”能把两层意思都收拢起来。')
];
const borrowedDefinition=lines[1][8].text+'此之谓大丈夫。';
remember(borrowedDefinition,'zh');
const linkLabel=bi('My connection','我的连接句');
const linkBlank=bi('A reason is missing here.','这里缺少衔接的理由。');
const labels={
 play:bi('Play','播放'),pause:bi('Pause','暂停'),replay:bi('Replay','重播'),
 follow:bi('What the line does','这句话的作用'),heard:bi('What a listener knows','听者已经知道什么'),
 claim:bi('Borrow a claim','换入别章的论点'),swap:bi('Borrow a definition','换入别章的定义'),restore:bi('Return the line','换回原句'),
 gap:bi('The link is missing. Try writing it below.','这里缺一句解释。试着在下方补上。'),
 draft:bi('Connection drafted. Reread both sides to see if it fits.','已写下连接句。再读两边，看看能否接得上。'),
 zoom:bi('Zoom in on the sleeves (2×)','放大到两倍看衣袖'),whole:bi('Whole portrait','看全图'),
 halt:bi('Stop reading','停止朗读'),start:bi('First row','起行'),end:bi('Last row','末行')
};
const moves=[bi('Start one row earlier','起行往前移'),bi('Start one row later','起行往后移'),bi('End one row earlier','末行往前移'),bi('End one row later','末行往后移')];
const layers=[bi('Pauses','停顿'),bi('Pinyin','逐字拼音'),bi('Word notes','词义'),bi('Modern Chinese','白话译文'),bi('English','英文译文')];
const swaps=[
 [2,1,4,bi('The new definition concerns character. It does not explain why the defenders left.','换来的定义讲人的气节。守城的人为什么离开，少了事例。'),bi('A leader who holds to what is right may earn trust. Trust could help people stay together. We still need evidence from inside the city.','坚守道义的人可能赢得信任。彼此信任，才容易同心。至于守方为什么走，还得回城里找证据。')],
 [0,0,3,bi('The new line describes humane rule. Jing Chun’s reason for admiring the advisers is missing.','新句讲得道者有多少人相助。景春佩服两位纵横家的原因却不见了。'),bi('Having willing helpers differs from making rulers afraid. Jing Chun admires the second kind of influence.','有人愿意相助，和让人害怕，是两种影响力。景春看重的是后者。')],
 [1,1,4,bi('A definition of greatness replaces two lives. The list loses Sunshu Ao and Baili Xi.','大丈夫的定义换掉了两个人的经历。原来列举的孙叔敖和百里奚不见了。'),bi('Holding firm in poverty is one sign of character. To connect it to hardship, we still need a story showing that choice.','贫贱时能坚守，是有气节的表现。要把它和磨炼连起来，还得写出人在困境中的选择。')]
];
const notes=[
 [bi('Compare the two failures','对照两次受挫'),bi('“Yet” signals a surprise outside the walls. Inside, the defenders leave a well supplied city. Unity matters most to Mencius.','两次转折都出人意料。城外得天时仍不胜，城内占地利却离开，衬出人和更重要。')],
 [bi('Name the new standard','写出新标准'),bi('“This” points to three refusals to bend. The new test is what I stand for when pressure rises.','“此”指向三个“不能”。评判的标准从别人怕我，换成了我能否坚守。')],
 [bi('Mark the inference','标出推论'),bi('“Therefore” moves beyond six lives. The idea that trials build ability is Mencius’s explanation of their stories.','“故”把六人的经历引向推论。磨炼能增长才干，是孟子对事例的解释。')]
];
const compare=bi('Compare a note','对照一则眉批');
const hearRows=Array.from({length:10},(_,i)=>bi('Hear '+(i+1),'听读 '+(i+1)));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let book=0,order=0,progress=0,playing=!reduced.matches,timer=0;
const visible=[false,false,false,Lab.lang==='zh',Lab.lang==='en'];
let lang=Lab.lang, zoomed=false, target=-1, beforeSlide=null;
const ranges=[[1,2],[0,1],[0,1]], borrowed=[false,false,false],drafts=['','',''];
const stopNumber=()=>routes[order][progress];
const currentLine=()=>chapters[book][stopNumber()].line;
function buttons(host,items,select){
 items.forEach((item,i)=>{
  const b=document.createElement('button');
  b.className='choice'; b.onclick=()=>select(i);
  host.append(b);
 });
}
function choices(host,items,selected){
 Array.from(host.children).forEach((b,i)=>{
  b.textContent=L(items[i]); b.setAttribute('aria-pressed',typeof selected==='number'?selected===i:selected[i]);
 });
}
const decks=['#paths','#bindTabs','#bookTabs'];
decks.forEach(id=>buttons($(id),tabs,i=>{
 if(book===i)return;
 cancelSlide();stopVoice();stopClock();book=i;progress=0;target=-1;playing=false;refresh();
}));
buttons($('#orders'),orders,i=>{cancelSlide();stopVoice();order=i;progress=0;playing=false;draw();});
buttons($('#layers'),layers,i=>{visible[i]=!visible[i];renderBook();});
const threadPaths=[
 'M950 215C812 156 738 285 500 215S206 274 50 215',
 'M950 248C721 305 700 161 500 237S244 172 50 248',
 'M950 274C839 225 670 303 500 270S139 308 50 274'
];
const colors=['#ffd279','#9af1dd','#ffad96'];
$('#threads').innerHTML=threadPaths.map((d,i)=>`<path d="${d}" stroke="${colors[i]}" stroke-width="3" pathLength="1"/>`).join('');
buttons($('#knots'),chapters[0],i=>seek(routes[order].indexOf(i)));
function point(path,x){
 let a=0,b=path.getTotalLength();
 for(let n=0;n<14;n++){
  const mid=(a+b)/2;
  if(path.getPointAtLength(mid).x>x)a=mid;else b=mid;
 }
 return path.getPointAtLength(a);
}
const heights=all('#threads path').map(p=>[70,285,500,715,930].map(x=>point(p,x).y/3.1));
new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect;
 if(width)$('#valley').style.setProperty('--round',height*1000/(310*width));
}).observe($('#valley'));
function stopClock(){clearTimeout(timer);}
function tick(){
 stopClock();
 if(playing&&!document.hidden&&!beforeSlide)timer=setTimeout(()=>{
  if(progress<4)progress++;
  if(progress===4)playing=false;
  draw();
 },6200);
}
function seek(i){stopVoice();playing=false;progress=i;draw();}
function draw(){
 const which=stopNumber(), s=chapters[book][which], l=lines[book][s.line];
 const seen=routes[order].slice(0,progress+1);
 choices($('#orders'),orders,order);
 $('#run').textContent=L(playing?labels.pause:labels.play);
 $('#position').value=progress+1;
 $('#counter').textContent=(progress+1)+' / 5';
 $('#stepName').textContent=L(s.name);
 $('#position').setAttribute('aria-valuetext',(progress+1)+' / 5 · '+L(s.name));
 $('#moment').setAttribute('aria-live',playing?'off':'polite');
 const pivot=pivots[book][which];
 $('#keyWord').textContent=pivot.zh;
 $('#keyIdea').textContent=Lab.lang==='zh'?L(s.name):pivot.en;
 $('#valley').dataset.step=which;
 $('#river').style.setProperty('--thread',colors[book]);
 all('#lights use').forEach((node,i)=>node.classList.toggle('dim',which===0&&i>=2));
 // A quotation may close several lines after its opening in the full text.
 // Keep that punctuation in the reader and the original audio clip.
 $('#fragment').textContent=l.text.replace(/”$/,'');
 $('#fragment').dataset.readPara=JSON.stringify([l.text]);
 const translation=L(l.meaning);
 $('#meaning').textContent=translation.replace(/”$/,'');
 $('#meaning').lang=Lab.lang;
 $('#meaning').dataset.readPara=JSON.stringify([translation]);
 $('#lens').textContent=L(order===2?labels.heard:labels.follow);
 $('#reason').textContent=L(order===2?[missing[book],...listening[book],finalLink[book]][progress]:s.why);
 $('#river').classList.toggle('still',!playing);
 all('#threads path').forEach((p,i)=>{p.style.opacity=book===i?1:.42;p.style.strokeWidth=book===i?5:2;});
 $('#knots').style.setProperty('--glow',colors[book]);
 $('#halo').style.cssText='left:'+(7+21.5*which)+'%;top:'+heights[book][which]+'%;color:'+colors[book];
 all('#knots button').forEach((b,i)=>{
  b.style.left=(7+21.5*i)+'%';b.style.top=heights[book][i]+'%';
  b.textContent=i+1;b.classList.toggle('lit',seen.includes(i));b.setAttribute('aria-pressed',i===which);
  b.setAttribute('aria-label',(i+1)+' · '+L(chapters[book][i].name));
 });
 tick();
}
const slider=$('#position');
function cancelSlide(e){
 if(!beforeSlide || (e&&e.pointerId!==beforeSlide.id))return;
 ({progress,playing}=beforeSlide);beforeSlide=null;draw();
}
slider.onpointerdown=e=>{
 if(e.button!==0||beforeSlide)return;
 beforeSlide={progress,playing,id:e.pointerId};stopClock();
 slider.setPointerCapture(e.pointerId);
};
slider.onpointerup=e=>{if(e.pointerId===beforeSlide?.id){beforeSlide=null;tick();}};
slider.onpointercancel=slider.onlostpointercapture=cancelSlide;
$('#position').oninput=e=>seek(+e.target.value-1);
$('#run').onclick=()=>{cancelSlide();if(progress===4)return replay();stopVoice();playing=!playing;draw();};
function replay(){
 cancelSlide();stopVoice();progress=0;playing=true;draw();
 const g=$('#threads');g.classList.remove('unroll');void g.getBoundingClientRect();g.classList.add('unroll');
}
$('#replay').onclick=replay;
$('#reset').onclick=()=>{cancelSlide();stopVoice();target=-1;order=book=progress=0;playing=false;refresh();};
document.addEventListener('visibilitychange',tick);
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;draw();}});
$('#locate').onclick=()=>{
 playing=false;draw();
 target=currentLine();const leaf=$('#leaves').children[target];
 all('.leaf').forEach(n=>n.classList.toggle('target',n===leaf));
 leaf.querySelector('button').focus({preventScroll:true});leaf.scrollIntoView({block:'center'});
};
$('#echo').onclick=()=>{
 if($('#echo').getAttribute('aria-pressed')==='true')return stopVoice();
 playing=false;draw();speakAt(currentLine(),false,$('#voiceError'));
};

// Bracket edits are committed on pointerup. Cancel only discards the preview.
const slips=$('#slips'),grips=[$('#upper'),$('#lower')];
const arrows=['#upStart','#downStart','#upEnd','#downEnd'].map($);
let drag=null;
function place(pair=ranges[book]){
 const [a,b]=pair,first=slips.children[a],last=slips.children[b];
 if(!first||!last)return;
 const top=first.offsetTop,bottom=last.offsetTop+last.offsetHeight;
 $('#bracket').style.top=top+18+'px';$('#bracket').style.height=bottom-top-36+'px';
 grips[0].style.top=top+'px';grips[1].style.top=bottom-44+'px';
 Array.from(slips.children).forEach((row,i)=>{
  const inside=i>=a&&i<=b;
  row.classList.toggle('inside',inside);row.setAttribute('aria-pressed',inside);
 });
 const topic=i=>borrowed[book]&&i===swaps[book][0]?tabs[swaps[book][1]]:chapters[book][i].name;
 const endpoints=a===b?[topic(a)]:[topic(a),topic(b)];
 $('#selectedTopic').textContent=endpoints.map(L).join(' · ');
 $('#selectedTopic').lang=Lab.lang;
 $('#selectedTopic').dataset.readPara=JSON.stringify(endpoints.map(L));
 $('#selection').textContent=(a+1)+' – '+(b+1);
}
function annotate(){
 const [a,b]=ranges[book], [slot,,,loss,model]=swaps[book],swapped=borrowed[book];
 place();
 const list=$('#insights');list.replaceChildren();
 for(let i=a;i<=b;i++){
  const p=document.createElement('p');
  const tag=document.createElement('b');tag.textContent=(i+1)+' · ';tag.dataset.noread='';
  p.append(tag,L(swapped&&i===slot?loss:chapters[book][i].why));list.append(p);
 }
 arrows.forEach((btn,i)=>{
  btn.disabled=[a===0,a===b,a===b,b===4][i];
  btn.setAttribute('aria-label',L(moves[i]));
 });
 grips.forEach((el,i)=>el.setAttribute('aria-label',L(i?labels.end:labels.start)+' '+(i?b+1:a+1)));
 $('#borrow').textContent=L(swapped?labels.restore:book===1?labels.claim:labels.swap);
 $('#borrow').setAttribute('aria-expanded',swapped);
 $('#patch').hidden=!swapped;$('#gap').textContent=L(loss);
 $('#sample').textContent=L(model);$('#repair').value=drafts[book];draftStatus();
}
function drawSlips(){
 const [slot,donor,index]=swaps[book];
 slips.replaceChildren();
 chapters[book].forEach((step,i)=>{
  const replaced=borrowed[book]&&i===slot;
  const s=replaced?chapters[donor][index]:step;
  const row=document.createElement('button');
  row.className='strip'+(replaced?' borrowed':'');
  const quotation=replaced&&donor===1?borrowedDefinition:s.short;
  row.innerHTML='<b aria-hidden="true">'+(i+1)+'</b><span class="script" lang="zh">'+quotation+'</span><span>'+L(s.brief)+'</span>';
  if(replaced){
   const badge=document.createElement('strong');badge.textContent='↳ '+L(tabs[donor]);row.append(badge);
  }
  row.onclick=()=>{cancelDrag();ranges[book]=[i,i];annotate();};slips.append(row);
 });
 annotate();
}
function draftStatus(){
 $('#patchState').textContent=L(drafts[book].trim()?labels.draft:labels.gap);
 $('#patch').classList.toggle('joined',!!drafts[book].trim());
 const changed=slips.querySelector('.borrowed');
 if(changed){
  let bridge=changed.querySelector('.connection');
  if(!bridge){
   bridge=document.createElement('span');bridge.className='connection';
   bridge.innerHTML='<span></span><span data-noread></span>';
   changed.append(bridge);
  }
  const words=drafts[book].trim();
  bridge.firstChild.textContent=L(words?linkLabel:linkBlank);
  bridge.lastChild.textContent=words;
 }
}
$('#repair').oninput=e=>{drafts[book]=e.target.value;draftStatus();};
function edit(which,value,pair=ranges[book]){
 pair[which]=which?Math.max(pair[0],Math.min(4,value)):Math.min(pair[1],Math.max(0,value));
}
arrows.forEach((b,i)=>b.onclick=()=>{
 cancelDrag();const end=i>>1;edit(end,ranges[book][end]+(i%2?1:-1));annotate();
});
function cancelDrag(){
 if(!drag)return;
 drag=null;place();
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){cancelDrag();cancelSlide();}
});
window.addEventListener('blur',()=>{cancelDrag();cancelSlide();});
grips.forEach((el,i)=>{
 el.setAttribute('aria-describedby','gripHint');
 const extend=()=>{edit(i,i?4:0);annotate();};
 el.onclick=e=>{if(e.detail===0&&!drag)extend();};
 el.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();cancelDrag();
  edit(i,e.key==='Home'?0:e.key==='End'?4:ranges[book][i]+(/Up|Left/.test(e.key)?-1:1));annotate();
 };
 el.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  drag={id:e.pointerId,chapter:book,pair:ranges[book].slice(),y:e.clientY,moved:false};el.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
  if(drag?.id!==e.pointerId||drag.chapter!==book)return;
  if(!drag.moved&&Math.abs(e.clientY-drag.y)<5)return;
  drag.moved=true;
  const j=Array.from(slips.children).findIndex(row=>row.getBoundingClientRect().bottom>=e.clientY);
  edit(i,j<0?4:j,drag.pair);place(drag.pair);
 };
 el.onpointerup=e=>{
  if(e.pointerId!==drag?.id)return;
  const result=drag;drag=null;
  if(result.chapter!==book)return;
  if(!result.moved)return extend();
  ranges[book]=result.pair;annotate();
 };
 el.onpointercancel=el.onlostpointercapture=e=>{if(e.pointerId===drag?.id)cancelDrag();};
});
new ResizeObserver(()=>place(drag?.pair)).observe(slips);
$('#borrow').onclick=()=>{
 cancelDrag();borrowed[book]=!borrowed[book];
 const n=swaps[book][0];
 ranges[book]=[Math.min(n,ranges[book][0]),Math.max(n,ranges[book][1])];
 $('#patch details').open=false;drawSlips();
};
$('#undo').onclick=()=>{
 cancelDrag();borrowed[book]=false;ranges[book]=book===0?[1,2]:[0,1];drawSlips();
};

// Quoted lines never include the visual pause strokes or ruby text in speech.
let sequence=0;
function voiceState(active){
 const button=$('#echo');
 button.setAttribute('aria-pressed',active);
 button.textContent=active?L(labels.halt):Lab.lang==='zh'?button.dataset.zh:button.dataset.en;
}
function stopVoice(){
 ++sequence;Lab.stopSpeech();voiceState(false);
 all('.speaking').forEach(row=>row.classList.remove('speaking'));
 $('#readError').hidden=$('#voiceError').hidden=true;
 if($('#readError').closest('.leaf'))$('#leaves').before($('#readError'));
}
function speakAt(n,continuous,error){
 stopVoice();
 const token=sequence;
 if(error.id==='voiceError')voiceState(true);
 function play(i){
  const row=$('#leaves').children[i];
  if(error.id==='readError'){
   row.classList.add('speaking');
   const top=row.getBoundingClientRect().top;
   if(continuous&&(top<130||top>innerHeight-110))row.scrollIntoView({block:'center'});
  }
  const end=ok=>{
   if(token!==sequence)return;
   row.classList.remove('speaking');
   voiceState(false);
   if(ok===false){
    error.hidden=false;
    if(error.id==='readError')row.append(error);
    return;
   }
   if(continuous&&i+1<lines[book].length)play(i+1);
  };
  const result=Lab.speak(lines[book][i].text,{lang:'zh',rate:.84,onend:end});
  if(!result||(!window.speechSynthesis&&!Lab.recordingUrl(lines[book][i].text,'zh')))end(false);
 }
 play(n);
}
$('#recite').onclick=()=>speakAt(0,true,$('#readError'));
$('#stop').onclick=stopVoice;
function renderBook(){
 stopVoice();
 choices($('#layers'),layers,visible);
 $('#bookTitle').textContent=L(titles[book]);
 $('#track').href='https://yw.suyang123.com/chuzhong/banianji/'+(20933+book)+'_langdu.html';
 $('#leaves').replaceChildren();
 lines[book].forEach((line,i)=>{
  const leaf=document.createElement('div');leaf.className='leaf';leaf.classList.toggle('target',target===i);
  const py=line.py.split(' ');let n=0;
  const markup=Array.from(line.marked,c=>{
   if(c==='/')return visible[0]?'<span aria-hidden="true" class="slash">/</span>':'';
   if(visible[1]&&/\p{Script=Han}/u.test(c))return '<ruby>'+c+'<rt>'+py[n++]+'</rt></ruby>';
   return c;
  }).join('');
  leaf.innerHTML=`<button data-speak>${L(hearRows[i])}</button><div><p class="script" data-nopy lang="zh" data-read-style="wenyan">${markup}</p></div>`;
  leaf.querySelector('button').onclick=()=>{
   if(leaf.classList.contains('speaking'))stopVoice();else speakAt(i,false,$('#readError'));
  };
  const original=leaf.querySelector('p');
  original.dataset.work=titles[book].zh.split(' ·')[0];original.dataset.readPara=JSON.stringify([line.text]);
  [line.note,line.meaning,line.meaning].forEach((v,j)=>{
   if(!visible[j+2])return;
   const p=document.createElement('p');p.lang=j===0?Lab.lang:j===1?'zh':'en';
   p.textContent=v[p.lang];if(j===0)p.className='gloss';original.parentElement.append(p);
  });
  $('#leaves').append(leaf);
 });
}
function zoom(){
 $('#sage').classList.toggle('large',zoomed);
 $('#zoom').textContent=L(zoomed?labels.whole:labels.zoom);
 $('#zoom').setAttribute('aria-pressed',zoomed);
}
$('#zoom').onclick=()=>{zoomed=!zoomed;zoom();};
function missingArt(){$('#sage').hidden=$('#zoom').hidden=true;$('#absent').hidden=false;}
$('#sage').onerror=missingArt;
if($('#sage').complete&&!$('#sage').naturalWidth)missingArt();
const alt=bi('Mencius in a patterned robe, reading an open book.','孟子身着绣有卷纹的衣袍，双手捧书。');
notes.forEach((note,i)=>{
 const div=document.createElement('div');div.className='paper';
 div.innerHTML='<h3></h3><label class="pline" for="margin'+i+'"></label><textarea rows="4" id="margin'+i+'"></textarea><details><summary></summary><p></p></details>';
 $('#notes').append(div);
});
function refresh(){
 cancelSlide();drag=null;
 drawMap();$('#lead').textContent=L(leads[book]);$('#valley').setAttribute('data-book',book);
 decks.forEach(id=>choices($(id),tabs,book));
 $('#patch details').open=false;
 draw();drawSlips();renderBook();zoom();
 $('#sage').alt=L(alt);
 all('#notes .paper').forEach((div,i)=>{
  div.querySelector('h3').textContent=L(tabs[i]);div.querySelector('label').textContent=L(notes[i][0]);
  div.querySelector('summary').textContent=L(compare);div.querySelector('p').textContent=L(notes[i][1]);
 });
}
Lab.onLang(()=>{
 if(!Lab.topic)document.title=Lab.lang==='zh'?'《孟子》三章怎样说理 · 天才课堂':'How Mencius Makes His Case · Genius Classroom';
 if(lang!==Lab.lang){
  if(visible[3]!==visible[4]){visible[3]=Lab.lang==='zh';visible[4]=!visible[3];}
  lang=Lab.lang;
 }
 refresh();
});
Lab.ready(()=>{
 $('#threads').classList.add('unroll');
 // The shared footer detects “three” in the lesson slug as a 3D library.
 const foot=$('.lab-footer > p');
 if(foot)foot.replaceWith($('#standards'));
});
const quiz=[
 [bi('Which ranking opens the first passage, from strongest to weakest?','第一章开头，三个条件从重要到次要怎样排列？'),
 bi('Unity, place, timing','人和、地利、天时'),bi('Place, timing, unity','地利、天时、人和'),bi('Timing, place, unity','天时、地利、人和'),
 bi('Each 不如 puts the stronger condition second. Place sits in the middle.','每个“不如”后面都是更重要的条件。“地利”居中。')],
 [bi('Which detail supports the second comparison?','哪一处直接支持第二个“不如”？'),
 bi('The defenders leave despite strong walls.','城墙高，守城的人却走了。'),bi('The attackers surround the city.','攻方包围了城。'),bi('The outer wall measures seven li.','外城方圆七里。'),
 bi('委而去之 shifts our attention to the people inside. Their departure limits the value of place.','“委而去之”写守方弃城。地势有利，却留不住人。')],
 [bi('What does Jing Chun use to judge greatness?','景春根据什么评判大丈夫？'),
 bi('How rulers react','诸侯有怎样的反应'),bi('How advisers face poverty','纵横家怎样面对贫困'),bi('How many books a person reads','一个人读过多少书'),
 bi('诸侯惧 shows the influence Jing Chun admires. Mencius later offers a different standard.','“诸侯惧”写出了景春佩服的影响力。孟子后来换了标准。')],
 [bi('What feature connects the old wedding instruction to the advisers in the analogy?','在孟子的类比中，古代婚礼训诫与纵横家的行事有什么相似之处？'),
 bi('Treating obedience as the rule','以顺从为准则'),bi('Speaking at a gate','在门口说话'),bi('Traveling far from home','离家远行'),
 bi('以顺为正 names the shared feature. An analogy depends on a relevant similarity.','“以顺为正”点出相似处。类比要抓住和论点相关的共同点。')],
 [bi('What does 此 point to in the new definition?','“此之谓大丈夫”的“此”主要指什么？'),
 bi('Keeping principles in changing circumstances','在不同处境中坚守原则'),bi('Making other people afraid','让别人害怕'),bi('Always getting what one wants','总能实现自己的愿望'),
 bi('此 points back to the three 不能: wealth, poverty and force cannot change him. That conduct is the new test.','“此”回指三个“不能”：富贵、贫贱、威武都不能改变他。这种操守就是新的标准。')],
 [bi('Where does Mencius start to draw an inference from six lives?','孟子从哪里开始由六个人的经历推出道理？'),
 bi('故天将降大任于是人也 · Therefore, when Heaven…','故天将降大任于是人也'),bi('舜发于畎亩之中 · Shun rose from the fields','舜发于畎亩之中'),bi('百里奚举于市 · Baili Xi was appointed','百里奚举于市'),
 bi('故 signals “therefore.” The six earlier names supply examples for the explanation that follows.','“故”是“所以”。前面六人是事例，后面才解释磨炼的作用。')],
 [bi('What changes when 然后知 moves to the opening?','把“然后知”一句移到开头，听者的感受有什么变化？'),
 bi('“Only then” points to reasons still to come.','“这样才明白”所依据的理由还没出现。'),bi('The six names become a definition.','六个人名变成了定义。'),bi('The word 恒 now means always.','“恒”变成了“一定”。'),
 bi('The audience hears the conclusion before the examples. In the original it gathers the earlier reasoning.','听者先听到结论，后听到事例。原文用“然后知”收束前面的论述。')],
 [bi('A musician improves after a setback and careful practice. Which claim fits that evidence?','一名乐手遇到挫折，认真练习后有了进步。哪种说法最符合这个事例？'),
 bi('In this case, working through trouble may have helped.','在这件事中，应对困难可能有帮助。'),bi('Everyone needs hardship to improve.','每个人都必须吃苦才能进步。'),bi('Rest always ruins skill.','休息必定使技艺退步。'),
 bi('One story supports a possibility. We also know the musician practiced. We cannot isolate hardship as the sole cause.','一个事例能说明一种可能。乐手还认真练习了，不能把进步全归功于挫折。')]
].map(([q,...rest])=>({q,explain:rest.pop(),options:rest,answer:0}));
Lab.quiz($('#quiz'),quiz,{count:quiz.length});
$('#quiz .feedback').setAttribute('role','status');
$('#quiz .explain').setAttribute('aria-live','polite');
$('#quiz .qtext').tabIndex=-1;
$('#quiz').addEventListener('click',e=>{
 if(e.target.closest('.qnext'))$('#quiz .qtext').focus();
});
for(const l of ['en','zh']){
 for(const k of ['right','nextQ','again'])remember(Lab.UI[k][l],l);
 quiz.forEach(q=>remember(Lab.UI.wrong[l]+q.options[q.answer][l],l));
}
Lab.readAll(()=>{
 const box=document.createElement('p'),out=new Map(clips);
 if(Lab.readUnits)for(const [t] of clips.values()){
  box.textContent=t;
  const unit=Lab.readUnits(box);
  if(unit)for(const part of unit.parts){
   const key=unit.lang+'|'+part;
   if(!out.has(key))out.set(key,[part,unit.lang]);
  }
 }
 return Array.from(out.values());
});
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(v=>[[v.en,'en'],[v.zh,'zh']])));
}
})();
