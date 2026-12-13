(()=>{
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const pool=new Map();
function register(s,lang){
 if(s)pool.set(lang+'|'+s,[s,lang]);
 return s;
}
const T=(en,zh)=>({en:register(en,'en'),zh:register(zh,'zh')});
const Z=s=>register(s,'zh');
const put=(id,t)=>{const el=$(id),s=L(t);if(el.textContent!==s)el.textContent=s};
const buttons=id=>Array.from($(id).querySelectorAll('button'));
const group=(id,fn)=>buttons(id).forEach((b,i)=>b.onclick=()=>fn(i));
const press=(id,i)=>buttons(id).forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>T(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('main [data-nav]').forEach(el=>T(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('blockquote[lang]').forEach(el=>Z(el.textContent));
for(const a of document.querySelectorAll('figure a:not([data-zh])'))T(a.textContent,a.textContent);
const credit=document.querySelector('figure .fine');
T(credit.textContent,credit.querySelector('a').dataset.zh+' CC BY-SA 3.0');
T($('finish').textContent.replace(/^★ /,''),$('finish').dataset.zh.replace(/^★ /,''));
const standard=T('Chinese Language Arts · Grade 7, volume 1 · Whole-book reading · Georgia 7.T.T.1','统编语文七年级上册 · 整本书阅读《西游记》 · 佐治亚州 7.T.T.1');
const pins=[
 {
 label:T('Ride','驮渡'),
 who:T('49 · The turtle to Wukong','第四十九回 · 老鼋对悟空说'),line:Z('我送你师徒过去。'),
 start:T('“I’ll carry you all across.”','“我送你们师徒过河。”'),
 then:T('99 · The monk remembers','第九十九回 · 唐僧回忆'),echo:Z('幸白鼋伏渡。'),
 end:T('“Luckily the white turtle carried us.”','“幸亏白鼋驮我们过了河。”'),
 clue:T('The turtle offers a ride in thanks for getting his home back. Listen for who remembers it.','老鼋重得家园，想送师徒过河报恩。到了归途，留意谁还记得这一程。'),
 why:T('The monk remembers the ride and Chen Village. This memory tells us nothing yet about the favor.','唐僧记得白鼋，也记得陈家庄。只凭这段回忆，还不知道托付办了没有。')
 },
 {
 label:T('Favor','托问'),
 who:T('49 · The turtle’s wish','第四十九回 · 老鼋所求'),line:Z('看我几时得脱本壳，可得一个人身。'),
 start:T('“When can I shed my shell? Can I take human form?”','“我何时能脱去原来的壳，变成人呢？”'),
 then:T('99 · The turtle asks again','第九十九回 · 老鼋追问'),echo:Z('还有多少年寿，果曾问否？'),
 end:T('“How many years do I have left? Did you really ask?”','“我还能活多少年，你到底问过没有？”'),
 clue:T('He wants the monk to ask the Buddha. Look for the word “shell.”','他盼唐僧代问佛祖。先记住这个“壳”字。'),
 why:T('The favor returns. The words change from taking human form to years left to live.','还是那件托付。去时说的是脱壳成人，归来却问起了余下的寿命。')
 },
 {
 label:T('Promise','应允'),
 who:T('49 · The monk promises','第四十九回 · 唐僧应允'),line:Z('我问，我问。'),
 start:T('“I’ll ask. I’ll ask.”','“我替你问，我替你问。”'),
 then:T('99 · The monk falls silent','第九十九回 · 唐僧沉默'),echo:Z('沉吟半晌，不曾答应。'),
 end:T('He hesitates a long while. No answer.','他迟疑了好一会儿，没有应声。'),
 clue:T('He promises to ask the Buddha for the turtle. Fold the pages to see how he responds on the return trip.','唐僧答应代老鼋问佛祖。折起书页，看看归来时他怎样回应。'),
 why:T('The monk answers twice without hesitation on the way west. On the return trip, the turtle has waited years and gets no answer.','去时唐僧不假思索地答了两声。归来时老鼋已经等了好几年，还是没等到回答。')
 }
];
const routes=[T('49 · Westbound','第 49 回 · 向西'),T('99 · Homebound','第 99 回 · 向东')];
const cues=[
 [T('A ride in thanks','驮渡报恩'),T('The white turtle again','又见白鼋')],
 [T('A human body','何时脱壳成人'),T('Years left to live','还有多少年寿')],
 [T('“I’ll ask. I’ll ask.”','“我问，我问。”'),T('A long silence…','沉吟半晌……')]
];
const jump=T('Fold to 99','折到第 99 回'),back=T('Back to 49','翻回第 49 回'),
 pause=T('Pause','暂停'),play=T('Play','播放'),again=T('Replay','重播'),
 toEast=T('Switch from the westbound crossing in chapter 49 to the eastbound crossing in chapter 99.','从第四十九回向西渡河切换到第九十九回向东渡河。'),
 toWest=T('Return to the first crossing in chapter 49.','回到第四十九回第一次渡河的场景。'),
 revisit=T('Reread the two quick replies in chapter 49. He promised only to ask.','重读第四十九回唐僧连答的两声。他答应的是代问。');
let choice=2,fold=0,playing=false,raf=0,seenReturn=false;
const saved=new Set();
function showPair(){
 const pair=pins[choice],home=fold>=50;
 put('route',routes[+home]);put('cue',cues[choice][+home]);
 press('choices',choice);
 buttons('choices').forEach((b,i)=>{
  b.classList.toggle('pinned',saved.has(i));
  b.textContent=L(pins[i].label);
  b.setAttribute('aria-label',L(pins[i].label)+(saved.has(i)?L(pinned):''));
 });
 $('count').textContent=saved.size+' / 3';
 $('finish').hidden=saved.size!==3;
 put('before',pair.who);put('from',pair.line);put('first',pair.start);
 $('leaf2').hidden=!home;
 put('after',pair.then);put('to',pair.echo);put('second',pair.end);
 put('reason',home?pair.why:seenReturn&&choice===2?revisit:pair.clue);
}
const pinned=T(', pinned','，已夹好');
function state(){
 put('play',playing?pause:fold===100?again:play);
 put('jump',fold>=50?back:jump);
 $('scene').setAttribute('aria-label',L(fold>=50?toWest:toEast));
 $('scene').classList.toggle('hold',!playing);
}
function setFold(n,force=false,frame=n){
 n=Math.max(0,Math.min(n,100));
 const switchPage=(fold<50)!==(n<50),end=(fold===100)!==(n===100);
 fold=n;
 if(n>=50)seenReturn=true;
 $('fold').value=n;
 $('amount').textContent=n+'%';
 window.foldArt(frame/100);
 if(switchPage||force)showPair();
 if(switchPage||end||force)state();
}
function stop(){
 cancelAnimationFrame(raf);clearTimeout(turn);playing=false;state();
}
let turn;
function replay(lead=0){
 stop();seenReturn=false;setFold(0,true);
 run(lead);
}
function run(lead=0){
 const from=fold, start=performance.now()+lead;
 playing=true;state();
 if(reduce.matches){
  // Replay as two still pages, with time to read the first one.
  turn=setTimeout(()=>seek(100),1800);
  return;
 }
 function step(now){
  if(!playing)return;
  const t=Math.min(1,Math.max(0,(now-start)/((100-from)*52)));
  const frame=from+(100-from)*(.5-.5*Math.cos(Math.PI*t));
  const next=t===1?100:Math.min(99,Math.floor(frame));
  if(next!==fold)setFold(next,false,frame);
  else if(t>0)window.foldArt(frame/100);
  if(next===100)stop();else raf=requestAnimationFrame(step);
 }
 raf=requestAnimationFrame(step);
}
function seek(n){stop();setFold(n,true)}
// Own pointer gestures so the native range cannot commit a cancelled preview.
const slider=$('fold');
let drag=null;
function scrub(e){
 if(drag?.id!==e.pointerId)return;
 const rect=slider.getBoundingClientRect(),inset=10;
 setFold(Math.round(100*(e.clientX-rect.left-inset)/(rect.width-2*inset)));
}
function cancelDrag(e){
 if(!drag || (e?.pointerId!=null && drag.id!==e.pointerId))return;
 const original=drag;drag=null;
 if(slider.hasPointerCapture(original.id))slider.releasePointerCapture(original.id);
 seenReturn=original.seenReturn;seek(original.fold);
}
slider.onpointerdown=e=>{
 if(e.button!==0||drag)return;
 e.preventDefault();stop();
 drag={id:e.pointerId,fold,seenReturn};
 slider.focus({preventScroll:true});slider.setPointerCapture(e.pointerId);scrub(e);
};
slider.onpointermove=scrub;
slider.onpointerup=e=>{if(drag?.id===e.pointerId){scrub(e);drag=null}};
slider.onpointercancel=slider.onlostpointercapture=cancelDrag;
slider.onkeydown=e=>{if(drag)cancelDrag()};
document.addEventListener('pointerdown',e=>{if(drag&&e.pointerId!==drag.id)cancelDrag()},true);
window.addEventListener('blur',cancelDrag);
slider.oninput=()=>{stop();setFold(Number(slider.value))};
$('scene').onclick=$('jump').onclick=()=>seek(fold>=50?0:100);
$('play').onclick=()=>{
 if(playing)stop();
 else if(fold===100)replay(650);
 else run();
};
function reset(){choice=2;saved.clear();seenReturn=false;seek(0)}
$('reset').onclick=reset;
group('choices',i=>{choice=i;saved.add(i);seek(100)});
$('reread').onclick=()=>{
 choice=2;seenReturn=true;seek(0);
 $('choices').lastElementChild.focus({preventScroll:true});
 $('choices').scrollIntoView({block:'center'});
};
reduce.addEventListener('change',()=>{if(reduce.matches)stop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();stop()}});

// Two speeches, with the same grammatical role marked on each page.
const text49=Z('万望老师父到西天与我问佛祖一声，看我几时得脱本壳，可得一个人身。');
const text99=Z('老师父，我向年曾央到西方见我佛如来，与我问声归着之事，还有多少年寿，果曾问否？');
const answer49=Z('三藏响允道：“我问，我问。”');
const answer99=Z('沉吟半晌，不曾答应。');
const gloss49=T('“Master, please ask the Buddha for me in the west. When can I shed this shell and take human form?”','“恳请老师父到了西天，替我问问佛祖。我何时才能脱壳，有个人身？”');
const gloss99=T('“Master, years ago I begged you to ask the Buddha in the west about my fate. How many years do I have left? Did you ask?”','“老师父，当年我求你见了佛祖，替我问问将来的归宿。我还剩多少年寿命？你真问了吗？”');
const lenses=[
 [T('What changes','变的是问法'),T('本壳 means his own shell. 归着 means how things will turn out for him. The next words ask about his remaining years. The text gives no reason for the change.','“本壳”是原来的壳。“归着”指往后的归宿。后面紧接着问还能活多少年。两处说法有别，书里没明说为什么。'),'几时得脱本壳，可得一个人身','归着之事，还有多少年寿'],
 [T('What the turtle asks the monk to do','老鼋两次怎样托唐僧代问'),T('In both lines, 与我 means “for me.” The turtle needs someone to speak for him. 向年 looks back to an earlier year. 央 means to beg.','两处“与我”都当“替我”讲。老鼋都要请人替自己开口。“向年”指往年，“央”就是恳求。'),'与我问佛祖一声','与我问声'],
 [T('How the monk responds each time','唐僧两次怎样回答'),T('响允 makes the first reply sound confident. 半晌 stretches the second moment. The monk can promise to ask. He can’t promise the turtle a human body.','“响允”让人听出干脆。“半晌”把等待拉长了。唐僧能答应替老鼋问，不能保证他一定能变成人。'),'我问，我问','沉吟半晌，不曾答应']
];
const meanings=[
 [T('When can I shed my shell and take human form?','何时能脱壳成人？'),T('My fate and how many years I have left','将来的归宿，还能活多少年')],
 [T('Ask the Buddha for me','替我问佛祖'),T('Ask for me','替我问')],
 [T('I’ll ask. I’ll ask.','我替你问，我替你问。'),T('A long pause, no answer','迟疑许久，没有应声')]
];
for(const [, ,a,b] of lenses){Z(a);Z(b)}
let lens=0;
function highlight(id,s,word){
 const el=$(id),i=word?s.indexOf(word):-1;
 if(i<0){el.textContent=s;return}
 const mark=document.createElement('mark');mark.textContent=word;
 el.replaceChildren(s.slice(0,i),mark,s.slice(i+word.length));
}
function compare(i){
 lens=i;press('focus',i);
 const [title,explain,a,b]=lenses[i];
 put('match49',a);put('match99',b);
 put('meaning49',meanings[i][0]);put('meaning99',meanings[i][1]);
 highlight('passage49',text49,i===2?'':a);highlight('passage99',text99,i===2?'':b);
 highlight('reply49',answer49,i===2?a:'');highlight('reply99',answer99,i===2?b:'');
 put('gloss49',gloss49);put('gloss99',gloss99);
 put('lensTitle',title);put('lensText',explain);
}
group('focus',compare);
let narrator=1,fade;
const notes=[
 T('We have a clue and the turtle’s conclusion. Silence alone can’t tell us why the monk failed him.','我们看到了线索和老鼋的判断。单凭沉默，还说不清唐僧为什么没替他问。'),
 T('We know the reason before the pause begins. The turtle must wait. That gap makes his wait feel longer.','还没读到“沉吟”，我们已知道原委。老鼋却只能等。这一先一后，让等待显得更长。')
];
function setVoice(i,animate=false){
 narrator=i;press('voices',i);
 clearTimeout(fade);
 $('prior').hidden=!i;
 const why=$('why');
 function finish(){
  why.hidden=!i;$('missing').hidden=!!i;
  why.classList.toggle('dim',!i);
  put('voiceNote',notes[i]);
 }
 if(!i&&animate&&!reduce.matches&&!why.hidden){
  why.classList.add('dim');fade=setTimeout(finish,250);
 }else finish();
}
group('voices',i=>setVoice(i,true));

// The two bookmark choices are independent. The draft stays local to this tab.
const repeats=[
 T('In both chapters the turtle carries the pilgrims and their horse.','两回都是老鼋驮着师徒和白马渡河。'),
 T('The ride in chapter 49 returns in the monk’s memory. He remembers Chen Village and the white turtle.','第四十九回写白鼋驮渡。第九十九回唐僧想起了陈家庄，也记得白鼋相送。'),
 T('The turtle asks for a favor. Years later he checks whether the monk asked for him.','老鼋先托唐僧替他问佛祖。几年后，他追问唐僧问过没有。')
];
const changes=[
 T('The turtle first asks about taking human form. Later he asks how long he’ll live.','起初问何时脱壳成人，后来问还剩多少年寿。'),
 T('The monk says “I’ll ask” twice in quick succession. Later he hesitates without a word.','去时唐僧连声应允，归来他沉吟不答。'),
 T('The first time, everyone arrives dry. The second time, even the books get wet.','头一回干手干脚上岸，第二回连经书都湿了。')
];
const models=[
 T('If I read only the return, I’d think the first question was about lifespan too.','只读归途，我会以为老鼋当初问的也是寿命。'),
 T('Rereading chapter 49 reminds me how quickly the monk said “I’ll ask” twice. In chapter 99 he gives no answer.','重读第四十九回，我发现唐僧很快就连说了两声“我问”。第九十九回他没有应声。'),
 T('I reread how steadily the turtle swam. Now I see why I expected another safe landing.','翻回去才发现，老鼋头一回走得那么稳。难怪我以为这回也能平安上岸。')
];
let same=2,diff=0,zoom=0;
const reflection=[T('Example · Looking back','示例 · 翻回去读的收获'),T('My observation','我的发现')];
const ticket=document.querySelector('.ticket');
function draft(){
 const value=$('write').value;
 $('draft').textContent=value;
 $('draft').hidden=!value.trim();
 $('sample').hidden=!$('draft').hidden;
 put('reflection',reflection[+$('sample').hidden]);
}
function bookmark(){
 press('repeat',same);press('change',diff);
 put('same',repeats[same]);put('changed',changes[diff]);put('sample',models[diff]);
 draft();
}
function preview(){
 ticket.focus({preventScroll:true});
 ticket.scrollIntoView({block:'start'});
}
group('repeat',i=>{same=i;bookmark()});
group('change',i=>{diff=i;bookmark()});
$('write').oninput=draft;
$('preview').onclick=preview;
$('restore').onclick=()=>{same=2;diff=0;bookmark()};
$('saveMemory').onclick=()=>{same=1;bookmark();preview()};
const muralAlt=T('At the Summer Palace, a painted turtle carries the pilgrims beside a group on shore.','颐和园长廊彩绘中，老鼋背着师徒，岸上站着一群人。');
const captions=[
 T('Follow the curling waves from the turtle to the group on the right.','沿着卷起的浪花，从老鼋看到右边岸上的人群。'),
 T('Follow the thin dark line from the turtle’s nose to Wukong’s hand.','从老鼋的鼻子出发，沿细细的黑线找到悟空的手。'),
 T('A small figure in red reaches toward the riders. That gesture alone can’t tell us the child’s words.','穿红衣的孩子朝师徒伸出手。只看这个动作，猜不出孩子的原话。')
];
function setZoom(i){
 zoom=i;press('zoom',i);$('mural').dataset.close=i;put('caption',captions[i]);
}
group('zoom',setZoom);
function photoState(){
 const unavailable=$('mural').complete&&!$('mural').naturalWidth;
 $('mural').parentElement.hidden=$('zoom').hidden=$('caption').hidden=unavailable;
 $('noPhoto').hidden=!unavailable;
}
$('mural').onload=$('mural').onerror=photoState;
photoState();

const quiz=[
 [T('Where does the turtle first entrust the monk with his question?','老鼋最初在哪里托唐僧问事？'),
 T('On the west bank after the first ride','头一次渡河后，在西岸'),T('Near the east bank on the return','归来时快到东岸的地方'),T('On the rock where the books dry','晾经书的石头上'),
 T('In chapter 49 the monk offers thanks after landing. The turtle asks his favor then.','第四十九回，唐僧登岸道谢，老鼋这才开口相托。')],
 [T('What does the monk agree to do?','唐僧响允的是什么？'),
 T('Ask the Buddha on the turtle’s behalf','代老鼋向佛祖发问'),T('Give the turtle human form','帮老鼋变成人'),T('Promise the turtle a longer life','保证让老鼋延寿'),
 T('“I’ll ask” promises an action. The answer lies beyond his control.','“我问”答应的是代问。至于结果如何，唐僧做不了主。')],
 [T('Which change appears in the turtle’s own words?','老鼋两次说的话有什么变化？'),
 T('From shedding his shell to his remaining years','从脱壳成人到余下的寿命'),T('From remaining years to shedding his shell','从余下的寿命到脱壳成人'),T('From speaking like a human to learning to swim','从学说人话到学游水'),
 T('Chapter 49 mentions a human body. Chapter 99 asks how much life remains.','第四十九回提“人身”，第九十九回问“还有多少年寿”。')],
 [T('What does the monk recall on reaching the river again?','重到通天河时，唐僧说自己记起了什么？'),
 T('Chen Village and the white turtle’s help','陈家庄和白鼋相送'),T('The Buddha’s exact answer','佛祖的答复原话'),T('How many years the turtle has left','老鼋还有多少年寿'),
 T('He remembers the village and the crossing. Neither detail shows he did the errand.','他记得村庄和渡河。两件事都不能证明他替老鼋问过。')],
 [T('Which clue lets the turtle infer that the monk never asked?','老鼋凭哪条线索断定唐僧没替他问？'),
 T('The monk pauses without answering','唐僧迟疑了好一会儿，没有应声'),T('The monk tells Chen Cheng the story','唐僧向陈澄讲述经过'),T('The books stick to a rock','经书粘在石头上'),
 T('The turtle draws his conclusion before he dives. The other events happen later.','老鼋潜水前已从沉默中作出判断。另外两件事都在落水之后。')],
 [T('What extra information does the narrator give readers?','叙述者多告诉了读者什么？'),
 T('The monk thought only of the books and dared not lie.','唐僧只顾取经，又不敢说谎。'),T('The turtle heard the Buddha’s answer.','老鼋听到了佛祖的答复。'),T('The monk planned to ignore the turtle.','唐僧早就打算不理老鼋。'),
 T('The narrator explains both the missed errand and the silence. There is no evidence of a plan.','叙述者既解释为何漏问，也解释为何沉默。文中没说唐僧早有打算。')],
 [T('Why reread the quick promise after the books get wet?','读到经书落水，为什么值得回看那两声“我问”？'),
 T('The fall into the river shows what happened after the monk broke his promise.','落水是唐僧没有履行承诺的后果。'),T('It proves the turtle planned both rides together.','这能证明老鼋早已安排好两次渡河。'),T('It gives us the exact length of the journey.','这能算出旅程的确切天数。'),
 T('The promise in chapter 49 foreshadows the trouble at the river in chapter 99.','第四十九回唐僧答应代问，为第九十九回师徒落水埋下伏笔。')],
 [T('A writer wants a similar echo. Which pair of details would work best?','想在故事里写出相似的照应，哪组细节最合适？'),
 T('A scout promises to pack a map. At a fork she opens an empty pocket.','队员答应带地图。到了岔路口，她翻出空空的口袋。'),T('A scout packs a map. Her friend notices a cloud.','队员收好地图。同行的人看到一朵云。'),T('A scout finds a fork. The story lists three trees.','队员看见岔路。故事接着列了三种树。'),
 T('The empty pocket makes us remember the promise just when the map matters.','正需要地图时，空口袋让人想起先前的承诺。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const feedback=$('quiz').querySelector('.feedback');
feedback.setAttribute('role','status');
feedback.classList.add('quote');
$('quiz').addEventListener('click',e=>{
 const b=e.target.closest('.opt,.qnext');if(!b)return;
 const next=$('quiz').querySelector(b.matches('.opt')?'.explain':'.qtext');
 next.tabIndex=-1;next.focus({preventScroll:true});next.scrollIntoView({block:'nearest',behavior:'instant'});
});
for(const q of quiz){
 T(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh);
 T('Not quite. Answer: '+q.options[0].en,'不对，正确答案：'+q.options[0].zh);
}
T('Correct!','答对了！');
for(const x of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])T(x.en,x.zh);
Lab.readAll(()=>Array.from(pool.values()).flatMap(([s,lang])=>Lab.paragraphClips(s,lang).map(c=>[c,lang])));
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(t=>[[t.en,'en'],[t.zh,'zh']])));
}

// Extend the shared pinyin switch for the chapter's less familiar expressions.
const readings={'沉吟':'chén yín','半晌':'bàn shǎng','诳语':'kuáng yǔ','响允':'xiǎng yǔn','三藏':'sān zàng','白鼋':'bái yuán','老鼋':'lǎo yuán','驮':'tuó','本壳':'běn ké','归着':'guī zhe','鼋':'yuán','鳖':'biē','难簿':'nàn bù'};
const words=new RegExp(Object.keys(readings).join('|'),'g');
function annotate(){
 if(Lab.lang!=='zh'||!document.querySelector('.lab-py[aria-pressed=true]'))return;
 for(const block of document.querySelectorAll('main blockquote,main p,main h2,header p')){
  const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
  const seen=new Set([...block.querySelectorAll('ruby')].map(n=>n.firstChild.nodeValue));
  const nodes=[];
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('ruby,rt,[data-read-live],[data-nopy]'))nodes.push(walker.currentNode);
  for(const node of nodes){
   const frag=document.createDocumentFragment();let start=0;
   for(const m of node.data.matchAll(words)){
    const w=m[0];if(seen.has(w))continue;
    seen.add(w);const ruby=document.createElement('ruby'),rt=document.createElement('rt');
    ruby.className='lpy';rt.textContent=readings[w];ruby.append(w,rt);
    frag.append(node.data.slice(start,m.index),ruby);start=m.index+w.length;
   }
   if(start){frag.append(node.data.slice(start));node.replaceWith(frag)}
  }
 }
}
let queued=0;
const updates=new MutationObserver(changes=>{
 if(queued||!changes.some(m=>m.target.closest?.('.lab-nav,blockquote,p,h2')))return;
 queued=requestAnimationFrame(()=>{queued=0;annotate()});
});
Lab.onLang(()=>{
 showPair();state();compare(lens);setVoice(narrator);bookmark();setZoom(zoom);
 $('mural').alt=L(muralAlt);
 document.querySelector('.lab-footer p').textContent=L(standard);
 if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
 const subject=document.querySelector('.lab-nav .crumb a');
 if(subject)subject.setAttribute('aria-label',L(Lab.subject));
 document.querySelector('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
});
Lab.ready(()=>{
 updates.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 if('IntersectionObserver' in window){
  const water=document.querySelector('.water');
  const rings=new IntersectionObserver(([entry])=>water.classList.toggle('visible',entry.isIntersecting));
  rings.observe(water);
 }
 if(reduce.matches)seek(0);else replay(500);
});
})();
