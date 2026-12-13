(()=>{
'use strict';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const readings=new Map();
function record(t,lang){readings.set(lang+'|'+t,[t,lang])}
function pair(en,zh){record(en,'en');record(zh,'zh');return {en,zh}}
const show=(id,obj)=>$(id).textContent=Lab.L(obj);
const name=(id,obj)=>{const t=Lab.L(obj);$(id).title=t;$(id).setAttribute('aria-label',t)};
const ui={
  prev:pair('Previous scene','上一幕'),next:pair('Next scene','下一幕'),
  pause:pair('Pause motion','暂停画面'),play:pair('Play motion','播放画面'),replay:pair('Replay this scene','重放这一幕'),
  firstFrame:pair('Show first frame','显示起始画面'),
  calm:pair('Back to the broken pen','回到鸭栏吹开时'),storm:pair('Watch the flock scatter','看鸭群四散'),
  who:pair('Who acts','谁做'),why:pair('Who decides','谁拿主意'),
  all:pair('Compare all actions','对照所有动作'),less:pair('Hide comparison','收起对照表'),
  open:pair('Read his thought','读读他的心里话'),close:pair('Hide his thought','收起心理描写'),
  zoom:pair('Zoom in on the blue','放大蓝羽'),out:pair('Zoom out','缩小照片'),
  alt:pair('A flying drake with bright blue wing patches edged in white.','雄性绿头鸭展翅飞过，蓝色翼斑镶着白边。'),
  tell:pair('Name the change','直接点明变化'),show:pair('Describe the action','改用动作描写'),
  alignment:pair('Chinese Language Arts · Grade 9, Volume 1, Unit 4 · Georgia 7.T.T.1','统编语文九年级上册第四单元 · 佐治亚州 7.T.T.1')
};
// Source fragments stay visible in both languages. Context and glosses follow the navigation switch.
const scenes=[
  [pair('Follow','跟着'),pair('Leaving home','离家'),
   pair('The boat pulls away from Youmadi. Father keeps pushing it forward. Xiaokang asks to go home.','小船驶离油麻地。父亲继续撑船，杜小康开口说想回家。'),
   pair('He had no choice but to follow his father.','只好跟着父亲'),
   pair('“Had no choice” narrows his options. He speaks up about going home, but cannot turn the boat around.','“只好”写出了无奈。他开口说想回家，却没能让船掉头。'),
   pair('Xiaokang follows.','杜小康跟着走。'),pair('Father plans the trip to raise ducks.','父亲打算出远门放鸭。')],
  [pair('Press close','挨着'),pair('Reed beds','初到芦荡'),
   pair('At dusk, the reeds stretch to the horizon. Fireflies light the water, and Xiaokang feels afraid.','傍晚，芦苇一直延伸到天边。萤火虫照着水面，杜小康感到害怕。'),
   pair('He pressed close to his father.','紧紧地挨着父亲'),
   pair('“Close” measures the tiny space between them. The vast marsh feels like mountains closing in.','“紧紧地”写父子挨得多近。芦荡一望无际，他却觉得像被大山围住。'),
   pair('Xiaokang presses close.','杜小康挨着父亲。'),pair('Xiaokang stays close for comfort. This is a small choice he makes himself.','杜小康自己靠近父亲，好安心一些。')],
  [pair('Rush','扑'),pair('The pen breaks','鸭栏被吹开'),
   pair('Wind tears the pen open. Father and son lunge forward to repair it.','狂风吹开鸭栏，父子俩一起扑上去抢修。'),
   pair('They lunged forward together.','一起扑上去'),
   pair('“Lunged” conveys urgency. “Together” puts them side by side. The sentence gives neither one the lead.','“扑”比“走”急得多。“一起”写出两人同时行动。这里看不出是谁发起的。'),
   pair('Both rush to the pen.','父子俩一起扑向鸭栏。'),pair('The wind sets this off. No first mover is named.','起因是风。文中没说谁先动。')],
  [pair('Chase','追'),pair('The flock splits','鸭群四散'),
   pair('Father cries out. Xiaokang picks one group and gives chase through the reeds.','父亲惊叫起来。杜小康盯住其中一股鸭子，追进芦苇丛。'),
   pair('He ran after one group of ducks.','朝一股鸭子追去'),
   pair('“One group” shows that he chooses which ducks to chase. He pushes reeds aside and calls as he runs. We hear no order to chase.','“一股”说明他选定了一群鸭子去追。他拨开芦苇，边追边喊。文中没写父亲下令让他追。'),
   pair('Xiaokang runs after the ducks.','杜小康追鸭子。'),pair('Xiaokang acts on his own as the flock scatters.','鸭群散开，杜小康自己追了出去。')],
  [pair('Offer','提议'),pair('Rain eases','风雨将歇'),
   pair('More than ten ducks are still missing. Father sees the cuts on his son’s face.','还有十几只鸭子没找回来。父亲看见了儿子脸上的伤痕。'),
   pair('Go rest in the hut for a bit. I’ll go look.','你进窝棚里歇一会儿，我去找。'),
   pair('“You” and “I” give them separate roles. Father offers to do the searching himself. Rest is still only a suggestion.','“你”和“我”各有分工。父亲要自己去找，让儿子歇一歇。此时儿子还没有答应。'),
   pair('Father speaks.','父亲开口。'),pair('Father proposes that Xiaokang rest.','父亲提议让儿子休息。')],
  [pair('Set off','又走'),pair('Two paths','分头去找'),
   pair('Xiaokang shakes his head. He suggests searching separately and leaves again.','杜小康摇头，提出两人分头去找。话音刚落，他就又走了。'),
   pair('With that, he set off again.','说完，就又走了'),
   pair('“Again” links this step to the first chase. “With that” barely leaves a pause between plan and action.','“又”接上前一次追鸭。“就”把说和做紧紧连起来，几乎没有停顿。'),
   pair('Xiaokang sets off again.','杜小康再次出发。'),pair('Xiaokang proposes a different plan.','杜小康另提了一个办法。')],
  [pair('Call','呼喊'),pair('After dark','天黑以后'),
   pair('He finds the missing ducks but loses his way. He calls. Father has called too. Neither hears the other.','他找到了那十几只鸭子，却迷了路。他喊父亲，父亲也喊过他。谁也没听见对方的回应。'),
   pair('He called loudly for his father.','大声地呼喊着父亲'),
   pair('The story moves between two voices. Both call without hearing an answer, which makes the marsh seem especially quiet.','叙述在两个人之间切换。父子先后呼喊，都没听见回应，芦荡显得格外安静。'),
   pair('Xiaokang calls for Father.','杜小康喊父亲。'),pair('Xiaokang calls when he realizes he is lost.','杜小康发觉迷路，主动呼喊。')],
  [pair('Carry','背起'),pair('Morning','第二天清晨'),
   pair('Father finds his exhausted son asleep. He cannot wake him, so he carries him toward the hut.','清晨，父亲找到了熟睡的儿子。儿子累得叫不醒，他就背起儿子往窝棚走。'),
   pair('He lifted his limp son onto his back.','背起了疲软的儿子'),
   pair('Father becomes the subject again. “Limp” tells us that Xiaokang is so tired after the search that he has no strength left.','主语又换成了父亲。“疲软”写出杜小康寻鸭后累得浑身没劲。'),
   pair('Father carries his son.','父亲背起儿子。'),pair('Father decides to take him back.','父亲决定背儿子回去。')]
];
const turns=[
  [pair('Chase','追去'),
   pair('I see the change in the first chase. Father cries out. Xiaokang takes off after one group.','我把转折放在“追去”。父亲惊叫，杜小康已经朝一股鸭子追去。'),
   pair('He helped with the broken pen earlier. There the two moved together. Here he picks his own direction.','更早的时候，他也扑上去抢修鸭栏了。那次父子一起行动，这次他自己定了方向。'),
   pair('He notices it at night. He had already gone after the ducks on his own earlier that day.','他在夜里才觉察到变化。他白天已经独自去追鸭了。')],
  [pair('Shake his head','摇头'),
   pair('I put the turn at the shake of his head. Father offers him a rest. Xiaokang suggests a different plan.','我把转折放在“摇摇头”。父亲让他歇一歇，他自己另提了一个办法。'),
   pair('The first chase could be a quick reaction. Here he says aloud how he wants them to search.','头一次追鸭，可能是情急之下的反应。这一次，他亲口说出了自己的办法。'),
   pair('“He felt” gives his own view later that night. In the earlier conversation, he suggests that they split up to look for the ducks.','“他觉得”写的是当夜他对自己的看法。在父子的对话里，他提出分头找鸭。')],
  [pair('Set off again','又走'),
   pair('I put the turn at the next step. Father offers to go alone. Xiaokang suggests splitting up and heads back into the reeds.','我把转折放在“又走了”。父亲本来打算独自去找，杜小康提出分头找，随后又走进了芦荡。'),
   pair('The shake of his head already suggests a choice. Taking that step shows him carrying it out.','先前的摇头已经透露了他的选择。再迈出这一步，才看见他把想法变成了行动。'),
   pair('The word “suddenly” describes his realization. “Again” tells us he has already gone after the ducks once and is now setting off again.','“突然”写他此刻的领悟。“又”指他追过一次鸭子，现在再次出发。')]
];
const cuts=[
  pair('This scene shows what he does at this point. Add the clue from his departure or the other earlier clue to see what he did before.','读这一幕可以看出他此时做了什么。再选离家时或更早的线索，看看之前他是怎么做的。'),
  pair('We can see a change since the trip began. Add an earlier sign to consider when it began.','前后对比，能看出人物变了。放回更早的迹象，还能斟酌变化是从哪一步开始的。'),
  pair('An earlier clue puts this moment in context. Restore the departure to see where he started.','更早的线索能交代前后情形。放回离家的一幕，再看看他起初怎样行动。'),
  pair('Try taking away one clue. See which part of the argument still stands.','试着抽掉一条线索，看看哪些理由还站得住。')
];
const lenses=[
  [pair('The feathers','看羽毛'),pair('How have the ducks’ feathers changed?','鸭子的羽毛有什么变化？'),
   pair('The narrator describes denser, glossier feathers. The comparison to soft satin describes how the feathers shine in the sun. These details tell us about the ducks’ bodies.','叙述者写羽毛更稠密，也更鲜亮。用软缎作比，写出羽毛在阳光下的光泽。这些细节直接写出了鸭子身体的变化。')],
  [pair('The word “too”','读“也”字'),pair('Which earlier line does “too” refer back to?','“也”照应了前面哪句话？'),
   pair('“Too” sends us back to the boy’s thought about growing up. An echo like this repeats a word or image to connect two parts of a story.','“也”让人想起前面杜小康觉得自己长大了。前后两次写到“长大”，让读者把两处联系起来。这就是照应。')],
  [pair('Read together','合起来读'),pair('Which actions show that Xiaokang has changed?','杜小康的变化要看哪些动作？'),
   pair('Feathers show the ducks maturing. “Too” invites us to see a parallel with Xiaokang. To show he can decide for himself, go back to his reply and his next step.','羽毛写出了鸭子的成长。“也”引人联想到杜小康的成长。要说明他能自己拿主意，还得回到他的回答和紧接着的行动。')]
];
const examples=[
  [pair('On Monday I waited for the conductor’s nod. On Friday I lifted my bow and counted us in.','周一，我等指挥点头才拉琴。周五，我举起琴弓，带大家数起了拍子。'),
   pair('“Waited” gives the cue to someone else. “Counted us in” puts the cue in my hands.','“等”说明我听别人的信号。“带大家数”写出了这次由我发出信号。')],
  [pair('On Monday I waited for the conductor’s nod. By Friday I had become more independent.','周一，我等指挥点头才拉琴。到了周五，我变得更独立了。'),
   pair('The last sentence names the change. Put the action back to give a reader something to picture.','末句直接说出了变化。换回动作，读者就能看见变化发生的那一刻。')]
];

const motion=matchMedia('(prefers-reduced-motion: reduce)'),art=reedMarsh($('water'));
let index=3,playing=!motion.matches,tags=[0,0,0,3,0,0,0,0],expanded=false;
let pivot=1,unfold=false,lens=0,large=false,direct=0;
function buttons(id,items,select){
  return items.map((_,i)=>{
    const b=document.createElement('button');
    b.onclick=()=>select(i);$(id).append(b);return b;
  })
}
function choose(list,items,active){
  list.forEach((b,i)=>{b.textContent=Lab.L(items[i][0]);b.setAttribute('aria-pressed',i===active)});
}
const trail=buttons('verbs',scenes,i=>go(i));
const points=buttons('pivots',turns,i=>{pivot=i;argument()});
const views=buttons('lenses',lenses,i=>{lens=i;ending()});
function player(){
  name('pause',playing?ui.pause:ui.play);
  name('replay',motion.matches?ui.firstFrame:ui.replay);
  $('pause').classList.toggle('stopped',!playing);
}
function pin(){
  const flags=tags[index];
  for(const [key,bit,id,k] of [['who',1,'actor',5],['why',2,'starter',6]]){
    $(key).setAttribute('aria-expanded',!!(flags&bit));
    $(id).hidden=!(flags&bit);show(id+'Text',scenes[index][k]);
  }
  $('ledger').hidden=!expanded;
  show('all',expanded?ui.less:ui.all);
  $('all').setAttribute('aria-expanded',expanded);
}
const rows=scenes.map(scene=>{
  const row=$('records').insertRow();
  const head=document.createElement('th');head.scope='row';row.append(head);
  const cells=[head,row.insertCell(),row.insertCell()];
  return {row,cells,text:[scene[0],scene[5],scene[6]]};
});
function render(){
  const [,title,action,quote,note]=scenes[index];
  show('action',action);show('sceneName',title);show('language',note);
  $('original').textContent=quote.zh;$('english').textContent=quote.en;
  $('time').value=index;$('count').textContent=(index+1)+' / '+scenes.length;
  $('time').setAttribute('aria-valuetext',Lab.lang==='zh'
    ? '第 '+(index+1)+' 幕，共 '+scenes.length+' 幕，'+title.zh
    : 'Scene '+(index+1)+' of '+scenes.length+', '+title.en);
  $('prev').disabled=!index;$('next').disabled=index===scenes.length-1;
  show('compare',index===3?ui.calm:ui.storm);
  rows.forEach(({row},i)=>row.setAttribute('aria-current',i===index));
  choose(trail,scenes,index);pin();player();
}
function go(i,at){index=i;render();art.start(i,playing,at)}
$('prev').onclick=()=>go(index-1);
$('next').onclick=()=>go(index+1);
$('compare').onclick=()=>go(index===3?2:3);
const time=$('time');
let drag=null;
time.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||drag)return;
  drag={id:e.pointerId,index,elapsed:art.elapsed()};
  art.play(false);
});
function endScrub(e,cancel=false){
  if(!drag||(e&&e.pointerId!==drag.id))return;
  const saved=drag;
  drag=null;
  if(cancel||saved.index===index)go(saved.index,saved.elapsed);
  else art.play(playing);
}
window.addEventListener('pointerup',e=>endScrub(e));
window.addEventListener('pointercancel',e=>endScrub(e,true));
time.addEventListener('lostpointercapture',e=>endScrub(e,true));
window.addEventListener('blur',()=>endScrub(null,true));
time.addEventListener('input',()=>{
  const target=Number(time.value);
  if(drag){index=target;render();art.start(index,false,playing?1.35:4)}
  else go(target);
});
$('pause').onclick=()=>{playing=!playing;art.play(playing);player()};
$('replay').onclick=()=>{playing=!motion.matches;go(index,0)};
motion.addEventListener('change',()=>{
  if(motion.matches){playing=false;art.play(false)}
  player();
});
$('who').onclick=()=>{tags[index]^=1;pin()};
$('why').onclick=()=>{tags[index]^=2;pin()};
$('all').onclick=()=>{expanded=!expanded;pin()};
$('reset').onclick=()=>{expanded=false;tags.fill(0);tags[3]=3;playing=!motion.matches;go(3)};
let context=3;
$('startCut').onclick=()=>{context^=1;argument()};
$('earlyCut').onclick=()=>{context^=2;argument()};
function argument(){
  $('startClue').hidden=!(context&1);$('other').hidden=!(context&2);
  $('startCut').setAttribute('aria-pressed',!!(context&1));
  $('earlyCut').setAttribute('aria-pressed',!!(context&2));
  show('effect',cuts[context]);
  choose(points,turns,pivot);
  show('claim',turns[pivot][1]);show('other',turns[pivot][2]);show('verdict',turns[pivot][3]);
  $('reflection').hidden=!unfold;$('fold').setAttribute('aria-expanded',unfold);
  show('fold',unfold?ui.close:ui.open);
}
$('fold').onclick=()=>{unfold=!unfold;argument()};
function ending(){
  choose(views,lenses,lens);show('lensTitle',lenses[lens][1]);show('reading',lenses[lens][2]);
  $('wing').alt=Lab.L(ui.alt);
  $('echoMap').hidden=lens===0;
  $('wing').parentNode.classList.toggle('large',large);show('zoom',large?ui.out:ui.zoom);
  $('zoom').setAttribute('aria-pressed',large);
}
$('zoom').onclick=()=>{large=!large;ending()};
function missing(){
  $('wing').parentNode.hidden=true;
  $('zoom').hidden=true;
  $('wingCaption').hidden=true;
  $('photoFallback').hidden=false;
}
$('wing').onerror=missing;
if($('wing').complete&&!$('wing').naturalWidth)missing();
function writing(){
  show('sample',examples[direct][0]);show('craft',examples[direct][1]);show('rewrite',direct?ui.show:ui.tell);
}
$('rewrite').onclick=()=>{direct=1-direct;writing()};
all('.no-places button:not(.float button,#prev,#next),.no-places summary,.sources a,.credit a').forEach(el=>el.classList.add('pline'));
Lab.onLang(()=>{
  document.title=Lab.lang==='zh'
    ? '《孤独之旅》里的杜小康怎样自己拿主意 | 天才课堂'
    : 'How Du Xiaokang Makes His Own Decisions in A Lonely Journey | Genius Classroom';
  const alignment=document.querySelector('.lab-footer > p');
  if(alignment)alignment.textContent=Lab.L(ui.alignment);
  for(const id of ['next','prev'])name(id,ui[id]);
  rows.forEach(({cells,text})=>cells.forEach((cell,i)=>{cell.textContent=Lab.L(text[i])}));
  show('who',ui.who);show('why',ui.why);
  render();argument();ending();writing();
});
art.start(index,playing);

function q(prompt,a,b,c,why){return {q:prompt,options:[a,b,c],answer:0,explain:why}}
const quiz=[
  q(pair('Who sets the journey in motion?','谁决定了这次放鸭之行？'),
    pair('Father, after the family loses its wealth','家境骤变后的父亲'),pair('Xiaokang, who wants to leave school','想离开学校的杜小康'),pair('The two agree to go on a trip together','父子俩商量好了一起去旅行'),
    pair('Father keeps the boat moving while Xiaokang asks to go home. The boy has little choice.','父亲一直撑船，儿子却想回家。“只好”说明杜小康几乎没有选择。')),
  q(pair('Why does even the wind seem black?','为什么连风也像是黑的？'),
    pair('We sense the storm through Xiaokang.','这句话写的是杜小康的感受。'),pair('This scene takes place after nightfall.','这段风雨发生在天黑之后。'),pair('It is a detail Father calls out to Xiaokang.','这是父亲大声告诉杜小康的。'),
    pair('The narrator reports what Xiaokang feels. Xiaokang sees the dark sky and river, and even the wind feels black to him.','“觉得”点出了杜小康的感受。杜小康看见天和河水是黑的，也觉得吹来的风是黑的。')),
  q(pair('How does the storm change the plot?','暴风雨怎样推动了情节？'),
    pair('It breaks the pen and scatters the ducks.','它吹开鸭栏，鸭群四散。'),pair('It makes Father decide to leave home.','它让父亲决定离家。'),pair('It brings the ducks back to the hut.','它把鸭子赶回了窝棚。'),
    pair('The broken pen creates a new problem. Tending the flock becomes a search for missing ducks.','鸭栏被吹开，父子遇上了新难题。放鸭变成了寻鸭。')),
  q(pair('As the rain eases, what does Father propose?','风雨将歇时，父亲提出什么办法？'),
    pair('His son can rest while he searches.','让儿子休息，自己去找。'),pair('They should split up and look.','父子分头去找。'),pair('They should give up looking.','两人都放弃寻找。'),
    pair('Father sees his son’s injuries and offers to search alone. The suggestion to split up comes from Xiaokang.','父亲看到儿子受伤，提出自己去找。分头去找是杜小康提出来的。')),
  q(pair('Why might a reader place the turning point at the first chase?','为什么可以把转折点放在第一次追鸭时？'),
    pair('He runs after one group on his own.','他自己朝一股鸭子追去。'),pair('He has already thought that he feels grown up.','他当时已觉得自己长大了。'),pair('He and Father have agreed to split up.','那时父子已说好要分头去找。'),
    pair('That first pursuit shows initiative. The later reply makes his choice even clearer.','第一次追鸭已显出主动性。后来的回答让他的选择更加清楚。')),
  q(pair('What does “again” add when Xiaokang sets off?','杜小康出发时，一个“又”字有什么作用？'),
    pair('It connects his new choice with the earlier chase.','把这次选择和先前追鸭连起来。'),pair('It means he follows the same path home.','说明他沿原路回家。'),pair('It suggests that Father repeats his order.','暗示父亲又下了一次命令。'),
    pair('Xiaokang has already chased the ducks once. Now he chooses to continue even after being offered a rest.','他先前已经追过鸭子。现在有机会休息，他仍决定继续找。')),
  q(pair('What can we tell from his thought under the clear sky?','雨后天晴，他的心理描写能直接告诉我们什么？'),
    pair('He now sees himself as stronger.','他觉得自己更坚强了。'),pair('Father thinks his son needs no more help.','父亲认为儿子再也不需要帮助了。'),pair('His fear has disappeared forever.','他的恐惧从此完全消失。'),
    pair('“He felt” marks a self-assessment. It tells us how he understands himself at that moment.','“他觉得”引出自我评价，写的是他在那一刻怎样看自己。')),
  q(pair('What does “too” invite us to notice about the ducks?','写鸭子时，一个“也”字让我们注意到什么？'),
    pair('Their growth echoes the boy’s growth.','鸭子的成长照应了少年的成长。'),pair('Their feathers prove that the boy is brave.','羽毛直接证明少年很勇敢。'),pair('The boy and the ducks grew up in a single night.','少年和鸭子都在一夜间长大了。'),
    pair('Feathers are physical evidence about the ducks. The repeated idea of growing up connects them to Xiaokang.','羽毛的变化直接写鸭子。两处“长大”又让人把鸭子和杜小康联系起来。'))
];
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const feedback=document.querySelector('#quiz .feedback'),question=document.querySelector('#quiz .qtext');
feedback.classList.add('pline');feedback.setAttribute('role','status');
document.querySelector('#quiz .explain').setAttribute('aria-live','polite');
question.tabIndex=-1;document.querySelector('#quiz .qnext').addEventListener('click',()=>question.focus());

// Keep both versions of every text, including unopened panels and every alternate reading.
// Live scene counters, personal writing and ruby text never enter this list.
all('header [data-zh],main [data-zh]').forEach(el=>pair(el.textContent,el.dataset.zh));
const tip=$('timeLabel'),caption=$('marshCaption');
for(const [,title] of scenes){
  pair([title.en,tip.textContent,caption.textContent].join(' '),
       [title.zh,tip.dataset.zh,caption.dataset.zh].join(' '));
  record(title.zh+tip.dataset.zh+' '+caption.dataset.zh,'zh');
  record(title.zh+tip.dataset.zh+caption.dataset.zh,'zh');
}
all('[data-nav]').forEach(el=>pair(el.dataset.nav,el.dataset.navZh));
all('header [lang],main [lang]').forEach(el=>{if(el.textContent)record(el.textContent,el.lang)});
const {right,wrong,nextQ,again}=Lab.UI;
const bank=[right,nextQ,again,...quiz.flatMap(item=>{
  const a=item.options[item.answer];
  return [item.q,...item.options,item.explain,pair(wrong.en+a.en,wrong.zh+a.zh)];
})].flatMap(t=>['en','zh'].map(lang=>[t[lang].replace(/[✅❌▶↺]/gu,'').trim(),lang]));
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(bank);
Lab.readAll(()=>{
  const rows=new Map(readings),p=document.createElement('p');
  if(Lab.readUnits){
    for(const [text] of readings.values()){
      p.textContent=text;const u=Lab.readUnits(p);
      if(u)u.parts.forEach(s=>rows.set(u.lang+'|'+s,[s,u.lang]));
    }
  }
  return [...rows.values()];
});
})();
