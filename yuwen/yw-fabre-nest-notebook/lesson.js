(() => {
'use strict';
const { $, $$, L } = Lab;
const bank=[];
const o=(en,zh)=>{const item={en,zh};bank.push(item);return item};
const phrases=[
 [o('She hovers gracefully over the vacant site','它轻盈地悬停在那块空地上方'),
 o('Hovers · a visible action','悬停 · 看得见的动作'),
 o('“Hovers” describes the bee staying in one spot in the air. “Vacant” describes the place where the pebble used to be.','“悬停”指蜂停在空中。“空地”指原来放卵石的地方。'),
 o('The location stays precise. The writer’s delight is harder to hear.','地点依然明确，作者欣赏的口吻却淡了。')],
 [o('The proper inference appears to me to be this','在我看来，合理的推断是这样的'),
 o('Appears to me · A phrase that signals an inference','在我看来 · 提出推断'),
 o('After the move, Fabre proposes that the site leaves a strong impression. An inference is an explanation drawn from clues.','移巢后，法布尔认为地点给蜂留下了深刻印象。根据线索作出解释，就是推断。'),
 o('Without “to me,” a reader could mistake Fabre’s inference for a fact.','少了“在我看来”，读者容易把作者的推断当成事实。')],
 [o('she imagines','它以为'),
 o('Imagines · A guess about what the bee thinks','以为 · 推测蜂的想法'),
 o('Fabre first swaps similar nests. He gives the bee a thought, a kind of personification. The eight openings come later.','法布尔先对调了两个相似的巢。他用拟人手法，写出蜂像人一样的想法。八孔旧巢的故事还在后面。'),
 o('The new wording records an action. What the bee believes remains uncertain.','改后只记录动作。蜂心里怎么想，仍难确定。')]
];
const edits=[
 [o('She hovers gracefully above the bare patch.','它轻盈地悬停在空地上方。'),
  o('She hovers above the bare patch.','它悬停在空地上方。'),o('Cut “gracefully”','删去“轻盈地”')],
 [o('It seems to me that the bee remembers the spot.','在我看来，蜂记住了地点。'),
  o('The bee remembers the spot.','蜂记住了地点。'),o('Cut “it seems to me”','删去“在我看来”')],
 [o('She imagines the cell is hers.','它以为这是自己的巢室。'),
  o('She keeps bringing food to the cell.','它继续往巢室里运送食物。'),o('Show only the action','改成看得见的动作')]
];
const restore=o('Restore the sentence','还原这句话');
const voice=[o('Playing the English excerpt…','正在播放英译节选……'),o('Playing the Chinese excerpt…','正在播放中文节选……'),o('Audio unavailable. Both versions are printed here.','暂时无法播放，请对照阅读中英文节选。')];
const sources=[
 [1,o('The Mason-Bees','《石蜂》'),o('A pebble and a clay cell. Find the description of the walls.','找卵石和泥砌的巢室，细看内外壁。')],
 [3,o('Exchanging the Nests','《交换蜂巢》'),o('The move. Find the patch where the pebble used to lie.','找移巢一段，留意卵石留下的印子。')],
 [3,o('Exchanging the Nests','《交换蜂巢》'),o('The exchange. Look for eight openings and a single cell.','找换巢一段，留意八个巢口和单个巢室。')]
];
const status=[o('Unchecked','未查'),o('Found','已找到'),o('Missing in my copy','手边版本未收')];
const scope=[
 o('If chapter numbers differ, look for the passage about the pebble.','章节编号不同，也可以找写卵石的段落。'),
 o('Note the missing passage. Cite the English edition for any details you read there.','在目录旁记下缺篇。借用英文版补读的细节，要注明出处。'),
 o('You located all three passages. Compare the headings with the actions underneath.','三处都已找到。把篇名和下面写的动作对照着读。')];
const pens=[
 ['○',o('Observation','观察'),o('Circle an action or detail that someone could see.','圈出旁人也能看到的动作或细节。')],
 ['△',o('Inference','推断'),o('Mark an explanation based on an observation.','标出根据观察作出的解释。')],
 ['?',o('Open question','疑问'),o('Mark a question these passages leave open.','标出读完这几段还解不开的问题。')]
];
const notes=[
 [0,o('The bee presses gravel into the outside wall.','蜂把碎石嵌在巢室外壁。'),o('The gravel and its position are visible.','碎石和位置都看得见。')],
 [1,o('She must recognize the nest she made.','它一定认得自己砌的巢。'),o('“Must” goes beyond the building scene.','“一定”超出了筑巢记录能证明的范围。')],
 [0,o('After the move she returns to the empty spot.','移巢后，它又飞回空地。'),o('We can trace where she flies.','可以追踪落点。')],
 [0,o('After the swap she stores food in another nest.','换巢后，它在别的蜂巢里储粮。'),o('The action continues at the same site.','原地继续储粮是可见的动作。')],
 [1,o('The location may guide her return.','地点可能引导它归巢。'),o('“May” fits the evidence from both changes.','“可能”给两次记录留了解释的余地。')],
 [2,o('Which clues guide her to that patch?','它凭什么线索找到那块地？'),o('These passages never isolate a single cue.','这些段落没有把某一种线索单独分离出来。')]
];
const prompts=[
 o('Compare the first two lines. What conclusion does the reader sound sure of in the second line?','对照前两句。读到第二句里的“一定”，你觉得写批注的人认定了什么？'),
 o('Turn on the sample notes to see one reader’s reasons. Your marks will stay in place.','展开示例，看看另一位读者的理由。你的符号会保留。'),
 o('All six lines are marked. Return to the second line with both accounts in view.','六句都留下了标记。带着两次记录，回头再读第二句。')];
const slip=[
 [o('I · Building the nest','第一章 · 筑巢'),o('In “The Mason-Bees,” the bee builds a cell on a pebble and stocks it.','《石蜂》写蜂在卵石上砌巢室、储粮。')],
 [o('III · Moving and swapping nests','第三章 · 移巢和换巢'),o('In “Exchanging the Nests,” she searches the empty site after a move. After a swap she keeps stocking another nest there.','《交换蜂巢》写移巢后蜂返回空地寻找。换巢后，它却在原地给别的巢储粮。')],
 [o('My revised claim','修改推断'),o('I now think the site may guide her more than the shape of the nest.','我现在认为，比起巢的外形，地点可能更能引导它归巢。')],
 [o('Still open','留下疑问'),o('Which sights or smells, if any, help her find that spot?','它会借助周围的景物或气味找到原址吗？')]];
const show=o('Compare notes','对照示例'), hide=o('Hide sample notes','收起示例');
const names=[o('Portrait of Jean-Henri Fabre by Nadar','纳达尔拍摄的法布尔肖像'),o('Female red mason bee photographed in England','在英国拍摄的雌性红壁蜂')];
const standard=o('Chinese Language Arts · Grade 8, first volume · Reading Fabre · Georgia 7.T.T.2.a','统编语文八年级上册 · 名著导读《昆虫记》 · 佐治亚州 7.T.T.2.a');
const zoomText=[o('See wing veins at 2×','放大看翅脉 ×2'),o('Show whole photo','查看全图')];
let reading=0;
function stopExcerpt(){
 reading++;
 $('#voiceStatus').textContent='';
 Lab.stopSpeech();
}
for(const lang of ['en','zh']){
 $('#hear'+lang.toUpperCase()).onclick=()=>{
   const id=++reading;
   const result=$('#voiceStatus');
   result.textContent=L(voice[lang==='en'?0:1]);
   const done=ok=>{
     if(id!==reading)return;
     result.textContent=ok?'':L(voice[2]);
     reading++;
   };
   const audio=Lab.speak(phrases[active][0][lang],{lang,onend:done});
   if(!audio)done(false);
   // A pending manifest can resolve without a recording or a browser voice.
   else if(audio.pending)setTimeout(()=>{
     if(id===reading && !Lab.speaking())done(false);
   },2400);
 };
}
function zoom(on){
 $('#osmia').classList.toggle('zoom',on);
 $('#magnify').setAttribute('aria-pressed',on);
 $('#magnify').textContent=L(zoomText[+on]);
}
$('#magnify').onclick=()=>zoom(!$('#osmia').classList.contains('zoom'));
const found=[0,0,0], marks=notes.map(()=>-1);
let active=0,pen=0,guide=false,changed=false;
function rewrite(){
 $('#version').textContent=L(edits[active][+changed]);
 $('#revise').textContent=L(changed?restore:edits[active][2]);
 $('#test').hidden=!changed;
 $('#test').textContent=L(phrases[active][3]);
}
$('#revise').onclick=()=>{changed=!changed;rewrite()};
function word(i){
 if(active!==i){stopExcerpt();changed=false}
 active=i;
 $$('#phrases button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
 ['#word','#meaning'].forEach((id,k)=>$(id).textContent=L(phrases[i][k+1]));
 rewrite();
}
function coverage(){
 $('#coverage').textContent=L(scope[found.includes(2)?1:found.every(f=>f===1)?2:0]);
}
function ink(n){
 pen=n;
 $$('#pens button').forEach((b,k)=>b.setAttribute('aria-pressed',k===pen));
 $('#penTip').textContent=L(pens[n][2]);
}
function annotate(){
 $$('#lines button').forEach((b,i)=>{
   const [k,t,why]=notes[i],m=marks[i],sym=m<0?'·':pens[m][0];
   b.dataset.mark=m;
   b.setAttribute('aria-pressed',m!==-1);
   b.setAttribute('aria-label',(m===-1?'':L(pens[m][1])+' · ')+L(t));
   b.innerHTML='<strong aria-hidden="true">'+sym+'</strong><span>'+L(t)+'</span>';
   const sample=b.nextElementSibling;
   sample.hidden=!guide;
   sample.innerHTML=`<span aria-hidden="true">${pens[k][0]}</span> ${L(pens[k][1])} · ${L(why)}`;
 });
 const n=marks.filter(m=>m!==-1).length;
 $('#reflection').textContent=L(guide?sampleTip:prompts[n===marks.length?2:n?1:0]);
 $('#guide').textContent=L(guide?hide:show);
 $('#guide').setAttribute('aria-expanded',guide);
}
const sampleTip=o('Each sample explains one possible mark. Your symbols are still beside the sentences.','每句下方是示例和理由。你自己的符号仍在句旁。');
const saved=o('Saved below for this visit.','本页已保留这版批注，见下方。');
const unsaved=o('The draft has changed. The saved version below is unchanged.','草稿有改动。下方仍保留上次的定稿。');
const makeDraft=()=>({body:'',history:[],final:''});
const drafts={en:makeDraft(),zh:makeDraft()};
const draft=()=>drafts[Lab.lang];
function edit(updateText=true){
 const d=draft();
 if(updateText){
   $('#note').value=d.body;
   $('#note').scrollTop=$('#note').scrollHeight;
 }
 $('#undo').disabled=!d.history.length;
 $('#save').disabled=!d.body.trim();
 $('#kept').hidden=!d.final;
 $('#newNote').textContent=d.final;
 $('#old').textContent=L(notes[1][1]);
 $('#draftStatus').textContent=d.final?L(d.final===d.body.trim()?saved:unsaved):'';
 $$('#slips button').forEach((b,i)=>{b.disabled=d.body.includes(L(slip[i][1]))});
}
$('#note').oninput=e=>{
 const d=draft();
 d.body=e.target.value;
 d.history=[];
 edit(false);
};
$('#save').onclick=()=>{draft().final=draft().body.trim();edit(false)};
$('#undo').onclick=()=>{
 const d=draft();
 if(d.history.length)d.body=d.history.pop();
 edit();
};
$('#clear').onclick=()=>{marks.fill(-1);guide=false;ink(0);annotate()};
$('#guide').onclick=()=>{guide=!guide;annotate()};
function buttons(id,items,markup,fn){
 $(id).innerHTML=items.map(markup).join('');
 $$(id+' button').forEach((b,i)=>b.onclick=()=>fn(i));
}
Lab.onLang(()=>{
 stopExcerpt();
 $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 $('.lab-lang [data-lang=en]')?.setAttribute('aria-label',L({en:'English',zh:'英文'}));
 // The hub omits pending topics from navigation until publication.
 const crumb=$('.lab-nav .crumb');
 if(crumb && Lab.subject){
   crumb.querySelector('a')?.setAttribute('aria-label',L(Lab.subject));
   const topic=Lab.subject.all?.find(t=>t.id===document.body.dataset.topic);
   if(!Lab.topic && topic){
     const current=crumb.querySelector('.t') || document.createElement('span');
     current.className='t';
     current.textContent='/ '+L(topic);
     if(!current.isConnected)crumb.append(current);
     document.title=L(topic)+' · '+L(Lab.UI.home);
   }
 }
 $('.lab-py')?.setAttribute('aria-label',Lab.lang==='zh'?'拼音':'Pinyin');
 const footer=$('.lab-footer p');
 if(footer)footer.textContent=L(standard);
 zoom($('#osmia').classList.contains('zoom'));
 $('#portrait').alt=L(names[0]);$('#osmia').alt=L(names[1]);
 buttons('#phrases',phrases,([t])=>`<button aria-label="${L(t)}"><span lang="en">${t.en}</span><span lang="zh-CN">${t.zh}</span></button>`,word);
 word(active);
 $('#edition').innerHTML=sources.map(([chapter,title,detail],i)=>`<article>
 <h4><a target="_blank" rel="noopener" href="https://www.gutenberg.org/files/2884/2884-h/2884-h.htm#link2HCH000${chapter}">${L(chapterLabel(chapter,title))}</a></h4>
 <p id="find${i}">${L(detail)}</p>
 <select aria-labelledby="find${i}">${status.map((t,k)=>`<option value="${k}" ${found[i]===k?'selected':''}>${L(t)}</option>`).join('')}</select></article>`).join('');
 $$('#edition select').forEach((el,i)=>el.onchange=()=>{found[i]=+el.value;coverage()});
 coverage();
 buttons('#pens',pens,([sym,t])=>`<button><span aria-hidden="true">${sym}</span> ${L(t)}</button>`,ink);
 ink(pen);
 buttons('#lines',notes,()=>'<button></button><p class="sample"></p>',i=>{marks[i]=marks[i]===pen?-1:pen;annotate()});
 annotate();
 buttons('#slips',slip,([t])=>`<button>+ ${L(t)}</button>`,i=>{
   const d=draft();
   d.history.push(d.body);
   d.body+=(d.body?'\n':'')+L(slip[i][1]);edit();
 });
 edit();
});
const quiz=[
 [o('Why read the building scene before the exchange?','为什么先读筑巢，再读换巢？'),
 o('It shows the usual work for comparison.','它写出平常的工作，便于对照。'),o('It tells us how the bee feels.','它说清了蜂的心情。'),o('It dates every flight.','它标明每次飞行的日期。'),
 o('Building and stocking a cell give us a baseline. We can then notice what continues.','筑巢、储粮是平常情形。有了对照，才能看出哪些动作延续了。')],
 [o('Which detail explains how Fabre moved the nest intact?','哪个细节说明法布尔为何能完整地移巢？'),
 o('The nest sits on a loose pebble.','巢筑在可以搬动的卵石上。'),o('The wings look violet.','翅膀泛着紫色。'),o('The bee carries pollen.','蜂带着花粉。'),
 o('He carried the support along with the nest. A description in Chapter 1 helps explain Chapter 3.','他连石带巢一起搬。第一章的细节解释了第三章的做法。')],
 [o('Which line records a visible action after the move?','哪句记录了移巢后看得见的动作？'),
 o('She hovers above the old site.','它在原址上方悬停。'),o('She feels betrayed.','它觉得受了骗。'),o('She understands the change.','它明白发生了什么。'),
 o('Flight can be tracked. The feelings we assign to it are interpretations.','飞行路线可以追踪。我们赋予它的情绪属于解释。')],
 [o('What stayed the same in the eight-opening exchange?','八孔旧巢和单室新巢互换时，什么没有变？'),
 o('The place and the task of storing food','原来的地点和储粮的任务'),o('The shape of each bee’s home at her site','原址上巢的外形'),o('The number of openings at each site','原址上巢口的数量'),
 o('Each bee kept storing food at her usual spot in a nest of a different shape.','换来的巢形状不同，两只蜂仍在原地储粮。')],
 [o('What does “appears to me” signal?','“在我看来”提示了什么？'),
 o('Fabre is offering his own explanation.','法布尔正提出自己的解释。'),o('Fabre is measuring the distance.','法布尔正在量距离。'),o('A new insect has appeared.','另一种昆虫出现了。'),
 o('The writer marks the shift from a report to an inference.','这个短语标出了从记录到推断的转折。')],
 [o('How does the later test with a nearly full cell change the focus?','后来换上快装满蜜的巢室，关注点有何变化？'),
 o('From the return site to the next task','从回到哪里转到接着做什么'),o('From wing color to the weather','从翅膀颜色转到天气'),o('From food to the age of the pebble','从食物转到石头的年代'),
 o('Another bee has nearly filled the cell. The builder still adds mud before storing food.','别的蜂已快把巢室装满了。这只蜂仍先加泥，随后才储粮。')],
 [o('Your edition omits the exchange. How can you cite it accurately?','手边的节本没有换巢一段，怎样引用才准确？'),
 o('Name the English volume and chapter you used.','注明补读的英文选集和篇名。'),o('Use the same chapter number for every edition.','所有版本一律写同一章号。'),o('Treat your own translation as a published Chinese quotation.','把自己的翻译当成已出版的中译原句。'),
 o('Selections and order vary. The chapter title and source help another reader find the passage.','选篇和顺序可能不同。写明篇名和出处，别人才能查到。')],
 [o('Which revision fits both the move and the exchange?','哪一条修改兼顾了移巢和换巢两段记录？'),
 o('The site seems important. The exact cues remain unclear.','地点似乎很重要，具体线索仍不明确。'),o('All bees follow smell alone.','所有蜂都只靠气味。'),o('The bee always knows her own nest by shape.','蜂总能凭外形认出自己的巢。'),
 o('She revisits bare ground and works in a different nest there. Neither passage isolates smell or another cue.','它回到空地，又能在原地的别巢干活。两段都没有单独检验气味等线索。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
const pairs=t=>[[t.en,'en'],[t.zh,'zh']];
function chapterLabel(chapter,title){
 return {en:`Chapter ${chapter} · ${title.en}`,zh:`第${chapter===1?'一':'三'}章 · ${title.zh}`};
}
sources.forEach(([n,t])=>bank.push(chapterLabel(n,t)));
bank.push(Lab.UI.right,Lab.UI.nextQ,Lab.UI.again);
quiz.forEach(({options,answer})=>o(Lab.UI.wrong.en+options[answer].en,Lab.UI.wrong.zh+options[answer].zh));
slip.forEach(([t])=>o('+ '+t.en,'+ '+t.zh));
o('CC BY 2.0','CC BY 2.0');
o('gailhampshire · Wikimedia Commons · CC BY 2.0','摄影 gailhampshire · 维基共享资源 · CC BY 2.0');
$$('[data-nav]').forEach(el=>o(el.dataset.nav,el.dataset.navZh));
notes.forEach(([k,,why])=>o(pens[k][1].en+' · '+why.en,pens[k][1].zh+' · '+why.zh));
// The shared translator may already have replaced the English text on a Chinese start.
const labels=$$('main [data-zh]').map(el=>[el.dataset.en??el.textContent,el.dataset.zh]);
Lab.readAll(()=>[...bank.flatMap(pairs),...labels.flatMap(([en,zh])=>[[en,'en'],[zh,'zh']])]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(pairs)));
}
Lab.ready(()=>{
 const box=$('#quiz');
 Lab.quiz(box,quiz,{count:quiz.length});
 const question=$('.qtext',box),next=$('.qnext',box);
 question.tabIndex=-1;
 $('.feedback',box).setAttribute('role','status');
 $('.explain',box).id='explanation';
 next.setAttribute('aria-describedby','explanation');
 box.addEventListener('click',e=>{
   if(e.target.closest('.opt') && e.detail===0)next.focus();
   if(e.target.closest('.qnext'))question.focus();
 });
});
})();
