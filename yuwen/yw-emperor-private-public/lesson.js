(() => {
'use strict';
const {$, $$, L} = Lab;
const lines = [];
function pair(en,zh) {
  lines.push([en,'en'],[zh,'zh']);
  return {en,zh};
}
const put = (selector, value) => { $(selector).textContent = L(value); };
const label = (selector, value) => $(selector).setAttribute('aria-label',L(value));
const select = (id, i) => $$(id+' button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
function bind(id, fn) {
  $$(id+' button').forEach((b,i)=>b.onclick=()=>fn(i));
}
const copy = {
  title:pair('Private Thoughts and Public Praise','《皇帝的新装》里的心声和说出口的话'),
  cast:pair('Choose a visitor to the looms','选择看布的人'),
  scene:pair('A visitor stands between two looms without a single thread.','来人站在两架织布机之间。机上连一根线也没有。'),
  pause:pair('Pause','暂停'), spin:pair('Run looms','开动织布机'),
  mind:pair('Open the thought bubble','点开心声'), hide:pair('Hide the thought','收起心声'),
  thought:pair('Private thought','心里想的'), said:pair('Spoken aloud','嘴上说的'),
  play:pair('Play script','自动演示'), beats:pair('Choose a line in the story','选择故事中的一句话'),
  read:pair('Read this line aloud','朗读这句台词'), stop:pair('Stop reading','停止朗读'),
  closePair:pair('Close comparison','收起对照'),
  resetLooms:pair('Reset the looms and visitors','重置织布机和人物'),
  resetStory:pair('Reset the script and narration','重置台词和旁白'),
  zoom:pair('Explore the illustration','细看插图'), gestures:pair('Change the final gesture','改变最后的动作'),
  image:pair('Under a tall canopy the emperor walks past a crowd. A child at the right points.','皇帝在高高的华盖下走过人群。画面右边有个孩子伸手指着他。'),
  missing:pair('The illustration could not load. The ending below still works.','插图暂时无法加载。仍可试着改写结尾。'),
  recording:pair('Kang Hui reads The Emperor’s New Clothes in Mandarin, from China National Radio','央广网康辉朗读《皇帝的新装》'),
  alignment:pair('Unified Chinese Language Arts · Grade 7, Vol. 1 · Imagination and Fables · Georgia 7.T.T.1','统编语文七上 · 想象与寓言《皇帝的新装》 · 佐治亚州 7.T.T.1')
};
const cast = [
  {
    name:pair('The old minister','老大臣'),
    speaker:pair('The minister to the weavers','老大臣对织工说'),
    said:pair('“Beautiful! Truly beautiful!”','“美极了！真是美极了！”'),
    thought:pair('“I see nothing at all!”','“我什么东西也没有看见！”'),
    reason:pair('He wonders if he is foolish or unfit. If he admits what he sees, others might think so too.','他怀疑自己愚蠢，又担心自己不称职。要是说出实情，别人也会这样看他。'),
    action:pair('He opens his eyes wider and peers through his glasses. Still nothing.','他的眼睛越睁越大，又透过眼镜细看。还是什么也没有。'),
    note:pair('Watch the exclamation marks. He says it twice, then learns the weavers’ description by heart.','留意接连的感叹号。他连夸两次，又把骗子的说法背了下来。')
  },
  {
    name:pair('The next official','另一位官员'),
    speaker:pair('The official reports to the emperor','另一位官员向皇帝回话'),
    said:pair('“Yes, it’s truly beautiful!”','“是的，那真是太美了！”'),
    thought:pair('“I’m no fool!”','“我并不愚蠢啊！”'),
    reason:pair('He knows he’s no fool. That leaves a painful possibility. Perhaps he doesn’t deserve such a good post.','他认定自己不笨，接着却犯了愁。难道自己配不上这么好的官职？'),
    action:pair('He looks again and again. He sees no cloth, yet praises its colors.','他看了又看。没看见布，却夸起了色彩。'),
    note:pair('The emperor has now heard both visitors praise the cloth.','听完回话，皇帝已经听到两个人夸这块布了。')
  },
  {
    name:pair('The emperor','皇帝'),
    speaker:pair('The emperor before his court','皇帝当着随员的面说'),
    said:pair('“I’m more than satisfied!”','“我十二分地满意！”'),
    thought:pair('“I see nothing!”','“我什么也没有看见！”'),
    reason:pair('He meant to test other people. Now he wonders whether he deserves to be emperor.','本来想考察别人，现在他却怀疑自己有没有资格当皇帝。'),
    action:pair('The emperor nods. His attendants join in and suggest a parade.','皇帝点点头。随员们也跟着夸，还提议穿上新装去游行。'),
    note:pair('The emperor says he is “more than satisfied.” Readers know he saw no cloth.','皇帝说“十二分”满意。读者知道他没看见布。')
  }
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let person=0, open=false, moving=!reduced.matches;
function renderMotion() {
  $('.scene').classList.toggle('paused', !moving);
  $('#spin').hidden = reduced.matches;
  put('#spin',moving?copy.pause:copy.spin);
}
function renderCast() {
  const c=cast[person];
  select('#visitors',person);
  $('#scene').dataset.person=person;
  const bubble=open?c.thought:c.said;
  put('#spoken',bubble);
  $('#scene').classList.toggle('thinking',open);
  $('.balloon').setAttribute('aria-expanded',String(open));
  $('.balloon').setAttribute('aria-label',[L(bubble),L(c.name),L(open?copy.hide:copy.mind)].join(' · '));
  put('#who',c.speaker);
  put('#outLoud',c.said);
  put('#openLabel',open?copy.hide:copy.mind);
  $('#mind').setAttribute('aria-expanded',String(open));
  $('#inside').hidden=!open;
  put('#thought',c.thought);
  put('#reason',c.reason);
  $('#gesture').hidden=open;
  put('#gesture',c.action);
  put('#where',c.note);
  renderMotion();
}
function renderPair() {
  const button=$('#pair');
  button.textContent=$('#parallel').hidden ? L(compareLabel) : L(copy.closePair);
  button.setAttribute('aria-expanded',String(!$('#parallel').hidden));
  $('#parallel').innerHTML=cast.slice(0,2).map(c=>`<article>
    <h3>${L(c.name)}</h3>
    <p class="kicker">${L(copy.thought)}</p><blockquote>${L(c.thought)}</blockquote>
    <p class="kicker">${L(copy.said)}</p><blockquote>${L(c.said)}</blockquote>
    <p>${L(c.reason)}</p></article>`).join('');
}
const compareLabel=pair($('#pair').textContent,$('#pair').dataset.zh);
bind('#visitors',i=>{person=i;renderCast();});
$('#spin').onclick=()=>{moving=!moving;renderMotion();};
$('.balloon').onclick=$('#mind').onclick=()=>{open=!open;renderCast();};
$('#pair').onclick=()=>{
  $('#parallel').hidden=!$('#parallel').hidden;
  renderPair();
};
$('#home').onclick=()=>{
  person=0;open=false;moving=!reduced.matches;
  $('#parallel').hidden=true;
  renderPair();renderCast();
};
reduced.addEventListener('change',()=>{moving=!reduced.matches;renderMotion();});

// A listening experiment. The scene is the same in every cut. Only the timing
// of the narrator's single disclosure changes. The fifth beat is the child's line.
const beats = [
  [pair('Minister','老大臣'),pair('The minister at the loom','老大臣看布'),pair('What a beautiful pattern! What lovely colors!','花纹真美，颜色也漂亮！')],
  [pair('Official','官员'),pair('The second report','另一位官员回话'),pair('Yes, Your Majesty. The colors are wonderful!','是啊，陛下，这颜色太美了！')],
  [pair('Emperor','皇帝'),pair('The emperor sees the looms','皇帝来到织布机旁'),pair('Beautiful! I couldn’t be happier!','美极了！我再满意不过了！')],
  [pair('Street','街头'),pair('The crowd at the parade','游行时的百姓'),pair('Look at that beautiful train! What a perfect fit!','瞧，多漂亮的后裙！多合身的新衣！')],
  [pair('Child','孩子'),pair('One child calls out','一个孩子喊了出来'),pair('But he has no clothes on!','可是他没穿衣服呀！')],
  [pair('Echo','众人'),pair('The crowd repeats the child’s words','百姓一起说出孩子的话'),pair('The child says he has no clothes on … He really has no clothes on!','那孩子说他没穿衣服……他真的没穿衣服呀！')]
];
const narrator = [
  pair('Opening · Both looms are empty. There are no new clothes.','开头旁白 · 织布机是空的，根本没有新衣。'),
  pair('Narration still to come','旁白尚未出现'),
  pair('Speech only · No narrator','只有台词 · 没有旁白'),
  pair('After the child · Both looms were empty. There were no new clothes.','孩子说完后的旁白 · 原来织布机是空的，根本没有新衣。')
];
const before = [
  pair('The minister praises a pattern. The listener has only his word that there is any cloth.','老大臣夸花纹漂亮。到底有没有布，听众只听了他的一面之词。'),
  pair('Both visitors praise the colors. A listener might believe them, but both could be repeating a claim.','两个人都夸颜色。听众也许会相信，但两个人也可能只是在重复别人的话。'),
  pair('Even the emperor sounds certain. The listener has heard three claims and no private doubts.','连皇帝也说得这样肯定。听众听到三次赞美，却没听见一句心里话。'),
  pair('Four voices praise the clothes or cloth. The listener has no independent check on their claims.','四个声音都在夸布或新衣。听众还无法核实这些说法。'),
  pair('The child is the first to disagree. At this instant, the listener has two conflicting accounts.','孩子第一个说出了不同的看法。此刻，听众听到了两种相互矛盾的说法。'),
  pair('The crowd now backs the child. Listeners can infer the trick, though no narrator confirms it.','众人转而支持孩子。听众能推断有骗局，但没有旁白证实。')
];
const after = [
  pair('The listener already knows the pattern cannot be there. The minister’s praise sounds strange at once.','听众早知没有花纹。老大臣一开口，这赞美就显得奇怪。'),
  pair('The second visitor sounds like the first. We know both describe colors that cannot be there.','第二个人也跟着夸。听众知道两人说的颜色都不存在。'),
  pair('Three voices agree. Because the narrator spoke first, we can hear the irony in the emperor’s confidence.','三个人说法一致。因为旁白早已点破，皇帝越肯定，听来就越讽刺。'),
  pair('The crowd even describes a train. The swindlers’ story has spread from the palace to the street.','百姓竟夸起了后裙。听众知道织布机是空的，更能看出谎话传得有多远。'),
  pair('The child says aloud what the listener already knew. The surprise is that someone finally says it.','孩子说出了听众早就知道的事实。令人意外的是，终于有人说出来了。'),
  pair('The people who praised the clothes now agree that the emperor is wearing nothing. Listeners already knew this.','刚刚夸新衣的百姓，现在一起说皇帝没穿衣服。听众早已知道这件事。')
];
const late=pair('The child spoke before the listener knew for sure. Now the narrator confirms the child’s words.','孩子开口时，听众还不能确定。现在旁白证实了孩子的话。');
let cut=0, step=0, playing=false, timer, speech=null;
const track=$('#beats');
track.innerHTML=beats.map((_,i)=>`<button><b aria-hidden="true">${i+1}</b><span></span></button>`).join('');
function renderCut() {
  select('#beats',step);
  select('#cuts',cut);
  put('#speaker',beats[step][1]);
  put('#line',beats[step][2]);
  $('#town').style.setProperty('--pos',((step+.5)/beats.length*100)+'%');
  const disclosedLate = cut===1 && step===5;
  $('#cue').hidden=!(disclosedLate || cut===0 && step===0);
  put('#cue',narrator[disclosedLate?3:0]);
  put('#reveal',narrator[disclosedLate?3:cut]);
  put('#knowledge',disclosedLate?late:cut===0?after[step]:before[step]);
  put('#play',playing?copy.pause:copy.play);
  put('#hear',speech?copy.stop:copy.read);
  $('#town').classList.toggle('playing',playing);
}
function stop() {
  clearTimeout(timer);
  playing=false;
  if(speech){ clearInterval(speech.check); speech=null; Lab.stopSpeech(); }
  $('#speechStatus').hidden=true;
}
function seek(i) {
  stop();
  step=i;
  renderCut();
}
function run(i) {
  stop();
  $('#recital').pause();
  step=i;
  playing=step<beats.length-1;
  renderCut();
  if(playing) timer=setTimeout(()=>run(step+1), 6500);
}
bind('#beats',seek);
bind('#cuts',i=>{cut=i;seek(step);});
$('#play').onclick=()=>playing?seek(step):run(step===5?0:step);
$('#replay').onclick=()=>run(0);
$('#hear').onclick=()=>{
  if(speech){seek(step);return;}
  seek(step);
  $('#recital').pause();
  const token=speech={};
  put('#hear',copy.stop);
  const finish=ok=>{
    if(speech!==token)return;
    clearInterval(token.check);
    speech=null;
    put('#hear',copy.read);
    $('#speechStatus').hidden=ok!==false;
  };
  const voice=Lab.speak(L(beats[step][2]),{onend:finish});
  if(!voice)return finish(false);
  // A shared stop control or an unavailable voice may not fire onend.
  if(speech===token)token.check=setInterval(()=>{
    if(!Lab.speaking())finish(!voice.pending || !!window.speechSynthesis);
  },400);
};
$('#restore').onclick=()=>{cut=0;seek(0);};
$('#atChild').onclick=()=>seek(4);
document.addEventListener('visibilitychange',()=>{if(document.hidden && (playing||speech))seek(step);});
document.addEventListener('keydown',e=>{if(e.key==='Escape' && (playing||speech))seek(step);});

// Looking at one illustrator's choices alongside the text.
const details=[
  pair('The canopy is the cloth roof above the emperor. The artist shows him in a light garment. The story says he wears nothing.','皇帝头顶的篷盖叫华盖。画家给他添了一件浅色的衣服。故事里的皇帝却什么也没穿。'),
  pair('Three feathered tufts top the canopy. Count them in the print. The text gives no such number.','华盖上有三簇羽饰。数一数画中的羽饰。文字里可没有写出这个数目。'),
  pair('A small hand points out from the crowd. The print shows a gesture. It cannot tell us the child’s exact words.','人群里伸出一只小手。画能让我们看清手势，却不能告诉我们孩子的原话。')
];
const endings=[
  [pair('The attendants walk on, holding up an imaginary train.','内臣继续跟着走，双手还托着那条根本不存在的后裙。'),
   pair('Their empty hands echo the empty looms. The crowd has spoken, yet the court keeps acting. That last image makes the pretense look absurd.','结尾托着空气的手，呼应开头空空的织布机。百姓说出了真相，宫里的人还在演。这一笔让装模作样显得格外荒唐。')],
  [pair('The attendants lower their hands and walk on.','内臣放下双手，继续往前走。'),
   pair('In this rewrite the attendants stop pretending, even as the emperor continues. The original leaves the reader watching people protect the illusion.','这样改写，皇帝还在走，内臣却不再假装了。原作让读者到最后还看着他们维护假象。')]
];
let zoom=0, ending=0;
function look(i){
  zoom=i;
  select('#zoom',i);
  $('.frame').dataset.view=i;
  put('#detail',$('#print').hidden?copy.missing:details[i]);
}
function pose(i){
  ending=i;
  select('#gestures',i);
  $('#hands').classList.toggle('down',!!i);
  put('#last',endings[i][0]);put('#effect',endings[i][1]);
}
bind('#zoom',look);
bind('#gestures',pose);
const print=$('#print');
print.onerror=()=>{ print.hidden=true;$('#zoom').hidden=true;look(0); };
if(print.complete && !print.naturalWidth)print.onerror();
$('#recital').onerror=()=>{$('#offline').hidden=false;};
$('#recital').onplay=()=>{seek(step); Lab.stopSpeech();};
$('#recital').onplaying=()=>{$('#offline').hidden=true;};

function question(q,correct,other,third,explain) {
  return {q,options:[correct,other,third],answer:0,explain};
}
const quiz=[
  question(pair('Before the first visit, what has the narrator already revealed?','老大臣去看布之前，叙述者已经交代了什么？'),
    pair('The weavers are swindlers.','两个织工其实是骗子。'),pair('The child will speak up.','孩子会说出真相。'),pair('The emperor can see the pattern.','皇帝看得见花纹。'),
    pair('The narrator calls the weavers swindlers from the start. When the minister praises the pattern, readers know it was made up.','叙述者一开头就点明织工是骗子。老大臣夸花纹时，读者知道花纹是编出来的。')),
  question(pair('The minister admits he sees nothing. How do we know the weavers cannot hear him?','老大臣承认自己什么也没看见。怎么知道织工没听见这句话？'),
    pair('The narrator marks it as a thought.','叙述者用“想”点明了这是心声。'),pair('There are quotation marks.','这句话加了引号。'),pair('He is wearing glasses.','他戴着眼镜。'),
    pair('Quotation marks can enclose thoughts as well as speech. The reporting verb tells them apart.','心里话和说出口的话都可以用引号。看引号外的提示语才能区分。')),
  question(pair('How does the second official’s fear differ from the minister’s?','另一位官员和老大臣的担忧有什么不同？'),
    pair('He rejects the idea that he is foolish but doubts he deserves his job.','他认定自己不笨，却怀疑自己配不上官职。'),pair('Only the second official worries about his post.','只有第二个人担心自己不称职。'),pair('He fears the minister has stolen the cloth.','他怕老大臣偷走了布。'),
    pair('The minister fears being foolish and unfit. The second official thinks only his job is in doubt.','老大臣既怕自己笨，又怕自己不称职。另一位官员只怀疑自己配不配做官。')),
  question(pair('Why is the emperor’s delight especially ironic?','皇帝表现得十分满意，为什么格外有讽刺意味？'),
    pair('He hoped to test others and now fears failing the same test.','他想考察别人，现在却怕自己过不了关。'),pair('He has never cared for clothes.','他从来不在意穿着。'),pair('The weavers warned him about the parade.','织工提醒过他游行有危险。'),
    pair('The reader knows the test is a trick. The emperor still judges himself by it.','读者知道这场考验是骗局。皇帝却还拿它衡量自己。')),
  question(pair('What does repeating the praise of patterns and colors do?','反复称赞花纹和色彩，有什么效果？'),
    pair('It makes borrowed words sound like several independent reports.','让照搬的话听起来像多人各自的见证。'),pair('It proves each visitor saw different cloth.','证明每个人看见的布都不同。'),pair('It tells us how much silk was used.','说明织工用了多少丝。'),
    pair('The minister memorizes the description. Later he and the official repeat the praise together.','老大臣记住了骗子的描述。后来他和另一位官员一起重复赞美。')),
  question(pair('In the speech-only replay, what changes when the child speaks?','在只有台词的版本里，孩子开口时发生了什么变化？'),
    pair('A voice finally challenges all the praise.','终于有人反驳了先前的赞美。'),pair('The narrator confirms the trick.','叙述者证实了骗局。'),pair('We hear the emperor’s thoughts.','听众听到了皇帝的心声。'),
    pair('The child offers a conflicting account. In this version the listener must weigh what people say.','孩子说出了相反的情况。这个版本需要听众自己判断各人的话。')),
  question(pair('Which change would make the child’s words more of a surprise to a new listener?','怎样改写，最可能让初听故事的人在孩子开口时感到意外？'),
    pair('Save the news about the empty looms until afterward.','等孩子说完，才交代织布机是空的。'),pair('Describe the empty looms twice at the beginning.','开头描写两次空织布机。'),pair('Explain the whole trick before the parade.','游行前讲清整个骗局。'),
    pair('Delaying the fact leaves room for doubt. An early reveal shifts attention to who will speak up.','晚点揭开真相，听众还有疑惑。早点揭开，听众就会留意谁先说真话。')),
  question(pair('How does the attendants’ final gesture show they are still pretending?','为什么说内臣最后的动作还在装样子？'),
    pair('They still pretend to hold up the train after the crowd says the emperor has no clothes.','百姓已经说皇帝没穿衣服，内臣还做着托后裙的动作。'),pair('They show everyone where the cloth is hidden.','他们指出了藏布的地方。'),pair('They stop the parade immediately.','他们立刻让游行停了下来。'),
    pair('The empty hands recall the empty looms at the start. The attendants still pretend to hold up the train.','空着的手和开头空着的织布机相照应。内臣还装作托着后裙。'))
];

Lab.ready(()=>{
  // Use the shared footer navigation with local, bilingual standards.
  const footer=$('.lab-footer p');
  if(footer){footer.dataset.en=copy.alignment.en;footer.dataset.zh=copy.alignment.zh;}
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const question=$('#quiz .qtext');
  question.tabIndex=-1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  $('#quiz .qnext').addEventListener('click',()=>question.focus());
});
// The site dictionary is mostly names. Annotate a few story terms at first use,
// using the same toggle. Lab's reader ignores rt when making spoken clips.
function readingHints(){
  if(Lab.lang!=='zh')return;
  const terms={'愚蠢':'yú chǔn','不称职':'bú chèn zhí','反讽':'fǎn fěng','后裙':'hòu qún'};
  const seen=new Set();
  $$('.columns article > p[data-zh]').forEach(p=>{
    p.innerHTML=p.dataset.zh.replace(/愚蠢|不称职|反讽|后裙/g,word=>{
      if(seen.has(word))return word;
      seen.add(word);
      return `<ruby class="hint">${word}<rt>${terms[word]}</rt></ruby>`;
    });
  });
}
Lab.onLang(()=>{
  stop();
  // Preview topics are omitted from the shared navigation until publication.
  if(!Lab.topic)document.title=L(copy.title)+' · '+L(Lab.UI.home);
  readingHints();
  label('#visitors',copy.cast);label('#theatre',copy.scene);label('#beats',copy.beats);
  label('#home',copy.resetLooms);label('#restore',copy.resetStory);
  label('#zoom',copy.zoom);label('#gestures',copy.gestures);label('#recital',copy.recording);
  print.alt=L(copy.image);
  $$('#beats span').forEach((n,i)=>n.textContent=L(beats[i][0]));
  renderCast();renderPair();renderCut();look(zoom);pose(ending);
});

// Include closed panels and both languages even if the crawler never opens them.
const bilingual=v=>[[v.en,'en'],[v.zh,'zh']];
const fixed = $$('main [data-zh],header [data-zh]').flatMap(el=>[[el.textContent.trim(),'en'],[el.dataset.zh,'zh']]);
const nav=$$('main [data-nav]').flatMap(el=>[[el.dataset.nav,'en'],[el.dataset.navZh,'zh']]);
const feedback=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(({options,answer})=>({
  en:Lab.UI.wrong.en+options[answer].en,zh:Lab.UI.wrong.zh+options[answer].zh
}))].flatMap(bilingual).map(([text,lang])=>[text.replace(/[✅❌▶↺]/gu,'').trim(),lang]);
Lab.readAll(()=>[...fixed,...nav,...lines,...feedback]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(bilingual)));
}
})();
