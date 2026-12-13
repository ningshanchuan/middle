(() => {
'use strict';
const $ = id => document.getElementById(id);
const bank = [];
function B(en,zh) {
  const pair={en,zh};
  bank.push(pair);
  return pair;
}
const L=Lab.L;
const say=(en,zh)=>Lab.lang==='zh'?zh:en;
const poems=[
  {
    no:6, title:B('Deer Enclosure','鹿柴'), author:B('Wang Wei','王维'), key:B('Voices','人声'),
    url:'https://m.gushiwen.cn/shiwenv_e9b1a8b4def0.aspx',
    text:['空山不见人，','但闻人语响。','返景入深林，','复照青苔上。'],
    py:['kōng shān bú jiàn rén','dàn wén rén yǔ xiǎng','fǎn jǐng rù shēn lín','fù zhào qīng tái shàng'],
    translation:[
      B('On the empty mountain, I see no one.','山中空寂，我看不见人。'),
      B('I hear only the sound of voices.','只听见有人说话的声音。'),
      B('Evening light slips into the deep woods','夕阳的余晖射进密林，'),
      B('and falls again on green moss.','又照在青苔上。')],
    caption:[
      B('No one comes into view. Slide to line two to see how the picture shows the voices.','山中不见人。拨到第二句，看画面怎样标出人声。'),
      B('The rings stand for voices. The words give us neither a direction nor a head count.','波纹代表人声。诗里没说声音从哪儿来，也没说有几个人。'),
      B('A band of evening light reaches into the trees. Its angle is imagined.','一束余晖射入林间。光线的角度是画者的想象。'),
      B('The view narrows to a patch of moss. Even the last line leaves the speakers unseen.','视线落到一小片青苔上。直到诗末，说话的人仍未露面。')],
    gloss:[
      B('空 suggests stillness. 不见 limits the claim to what the speaker can see. A bend in a trail can hide a whole group.','“空”写山中空寂。“不见”只说眼前看不到人。想想山路转弯时，整队人都可能被挡住。'),
      B('但 means “only.” A brief human sound makes the surrounding quiet easier to notice. This is contrast through sound.','“但”是只。“人语响”让周围的寂静更突出。这种写法叫以声衬静。'),
      B('返景 is the glow of the setting sun. 入 describes the light reaching deep into the woods.','“返景”指夕阳返照的光。“入”写余晖照进林子深处。'),
      B('复 means “again.” Follow the light from the whole forest down to the moss. The light stands out against the dark woods.','“复”是又。从“深林”到“青苔”，视野由大到小。幽暗处的一点光格外显眼。')],
    sound:B('Read 鹿柴 as Lù Zhài. Pause lightly after 但闻. Let 响 and 上 echo at the line endings.','“鹿柴”读 lù zhài。“但闻”后稍停，听听“响”和“上”的韵脚。'),
    people:B('The Chinese leaves out “I.” Our translation adds a listener who also sees. The voices belong to others. Deer Enclosure was a place on Wang Wei’s Wangchuan estate in present-day Lantian, Shaanxi.','“见”和“闻”前都省去了主语。译文补上“我”，指听声看景的人。说话的另有其人。鹿柴是王维辋川别业的一处景点，在今陕西蓝田。')
  },
  {
    no:20, title:B('River Snow','江雪'),author:B('Liu Zongyuan','柳宗元'),key:B('One figure','人影'),
    url:'https://www.guwendao.net/shiwenv_58313be2d918.aspx',
    text:['千山鸟飞绝，','万径人踪灭。','孤舟蓑笠翁，','独钓寒江雪。'],
    py:['qiān shān niǎo fēi jué','wàn jìng rén zōng miè','gū zhōu suō lì wēng','dú diào hán jiāng xuě'],
    translation:[
      B('Across a thousand peaks, no bird flies.','群山之间，已经看不到飞鸟。'),
      B('On ten thousand paths, no human trace.','条条小路上都没有人的踪迹。'),
      B('On a lone boat, an old man in a straw cape and hat','一叶孤舟上，老人披蓑衣，戴斗笠，'),
      B('fishes alone in the snow on the cold river.','独自在寒江风雪中垂钓。')],
    caption:[
      B('Scan the peaks. The empty sky prepares us to notice a single figure later.','抬眼看群山，空中没有飞鸟。这样的空阔衬出了后面的人影。'),
      B('Follow the winding path. The poem clears the paths of people, leaving the river for later.','沿弯曲的小路看去。“人踪灭”写的是山路，江面留待下句再看。'),
      B('The boat and the man in the broad hat appear in the picture at line three, where the poem first mentions them.','到了第三句，画面才出现小船和戴斗笠的人。'),
      B('Zoom in on the rod. Nothing tells us whether the angler caught a fish.','拉近看鱼竿。老人钓到鱼没有，诗中并未交代。')],
    gloss:[
      B('千山 means mountain after mountain. 绝 means flying birds have vanished. Read 千 as a way to evoke vast space.','“千山”是重重山岭。“绝”指飞鸟不见了。“千”写山多，不必当作实数。'),
      B('径 is a path and 踪 is a trace. 千山 matches 万径. The two lines balance sky against ground. This pattern is parallelism.','“径”是小路，“踪”是踪迹。“千山”对“万径”，“鸟飞绝”对“人踪灭”。两句结构相应，叫作对偶。'),
      B('蓑笠 names a rain cape woven from plants and a broad hat. 翁 means an old man. The line names the boat, the man’s clothing, and the man himself without using a verb.','“蓑笠”指用草等编的蓑衣和斗笠。“翁”是老人。这句只写舟、衣帽和人，没有动词。'),
      B('独 means “alone.” The first two lines describe a landscape without birds or human tracks. The last line shows the old man fishing by himself. A reader might sense resolve as well as loneliness.','“独”是独自。前两句写飞鸟、人迹都不见了，最后一句写老人独自钓鱼。有人读出孤寂，也有人读出坚守。')],
    sound:B('Say suō lì for 蓑笠. Give 千 and 万 space, then stress 孤 and 独.','“蓑笠”读 suō lì。“千”“万”读得舒展些，再重读“孤”“独”。'),
    people:B('The old man is visible on the river. 人踪灭 applies to the paths. The last line borrows its subject from 翁 in line three. We cannot identify him as the poet from these words alone.','路上无人，江上却有一位老人。末句省去主语，承接上句的“翁”。单凭这四句，无法断定渔翁就是诗人。')
  },
  {
    no:24,title:B('Seeking a Hermit in Vain','寻隐者不遇'),author:B('Jia Dao','贾岛'),key:B('A reply','答话'),
    url:'https://m.gushiwen.cn/shiwenv_40954072f541.aspx',
    text:['松下问童子，','言师采药去。','只在此山中，','云深不知处。'],
    py:['sōng xià wèn tóng zǐ','yán shī cǎi yào qù','zhǐ zài cǐ shān zhōng','yún shēn bù zhī chù'],
    translation:[
      B('Under a pine I ask a young pupil.','我在松树下问一个小徒弟。'),
      B('The child says, “My teacher went to gather herbs.','小徒弟说：“师父采药去了。'),
      B('He’s right here on this mountain.','他就在这座山上。'),
      B('Clouds are thick. I can’t tell where.”','云雾浓，我也不知道他在哪里。”')],
    caption:[
      B('We see the pupil under the pine from the visitor’s point of view.','我们从来访者的位置看到松下的童子。'),
      B('The pupil speaks. We learn about a third person without seeing him.','童子开口。我们听说了第三个人，却没有见到他。'),
      B('The reply narrows the search to one mountain. The pointing hand is the illustrator’s choice.','范围缩小到“此山”。童子指山的手势是画者补的。'),
      B('The clouds close in. The pupil knows the mountain but cannot give a precise spot.','云雾深了。童子知道是哪座山，却说不出具体地点。')],
    gloss:[
      B('A hermit lives apart from others. 问 means “ask.” Try supplying the missing question, “Where is your teacher?”','隐者是隐居的人。“问”后没有写出问题。可以试着补一句“你师父在哪儿？”'),
      B('言 means “says.” The pupil answers. 师 means the pupil’s teacher. We hear the teacher’s plans through someone else.','“言”是说，说话的是童子。“师”指童子的师父。师父的去向由童子转述。'),
      B('只在 suggests the teacher is close. The answer lets us imagine another question, “Which mountain?”','“只在”让人觉得师父就在附近。从答话中，还能想象来访者追问“在哪座山？”'),
      B('处 means “place.” The final answer suggests a further question about the exact spot. This technique lets readers work out the missing questions from the answers.','“处”指地点。末句又像在回答“山中何处？”从答话里听出省去的问话，叫寓问于答。')],
    sound:B('Read 处 as chù. Change voice at 言. Slow down at 不知处.','“处”读 chù。读到“言”时换成童子的语气。“不知处”可读慢些。'),
    people:B('One common reading gives the last three lines to the child. The “I” in line one is the visitor. The “I” at the end is the pupil. The original leaves both pronouns and the quotation marks to us.','常见读法是后三句都由童子来答。译文开头的“我”是来访者，末尾的“我”是童子。原诗省去了这两个“我”。引号也是译者补的。')
  },
  {
    no:10,title:B('Seeing Meng Haoran off to Guangling at Yellow Crane Tower','黄鹤楼送孟浩然之广陵'),author:B('Li Bai','李白'),key:B('A fading sail','远帆'),
    url:'https://www.guwendao.net/shiwenv_d3f231047aef.aspx',
    text:['故人西辞黄鹤楼，','烟花三月下扬州。','孤帆远影碧空尽，','唯见长江天际流。'],
    py:['gù rén xī cí huáng hè lóu','yān huā sān yuè xià yáng zhōu','gū fān yuǎn yǐng bì kōng jìn','wéi jiàn cháng jiāng tiān jì liú'],
    translation:[
      B('My old friend leaves Yellow Crane Tower behind in the west,','老友辞别西边的黄鹤楼，'),
      B('bound downstream for Yangzhou in the misty blooms of the third month.','在繁花如烟的三月顺流去扬州。'),
      B('One distant sail fades into the blue sky.','孤帆的远影消失在碧空中，'),
      B('I see only the Yangtze flowing to the horizon.','我只见长江流向天边。')],
    caption:[
      B('Watch the sail. The poem names a friend before we see the journey.','看这叶帆。诗先点出故人，再写行程。'),
      B('Spring flowers appear as the boat moves downstream.','繁花映岸，船顺流而下。'),
      B('The sail fades from view at 尽. The drawing imagines how far it travelled.','读到“尽”，帆影消失了。画中的距离是想象的。'),
      B('The river remains in view long after the friend disappears.','友人已远，眼前仍是长江。')],
    gloss:[
      B('故人 means an old friend. The title names Meng Haoran.','“故人”指老朋友。题目点出孟浩然。'),
      B('烟花 evokes spring flowers in haze. 下 means travelling downstream.','“烟花”写烟雾迷蒙、繁花似锦的春景。“下”指顺流而行。'),
      B('尽 marks the instant the sail vanishes from view.','“尽”写帆影消失在视野里的那一刻。'),
      B('唯 means “only.” Once the sail is out of sight, the speaker can see only the Yangtze.','“唯”是只。帆影消失后，送行的人只看见长江。')],
    sound:B('Hold 尽 for a beat before reading 唯见.','读到“尽”略停，再读“唯见”。'),
    people:B('The title names the friend. The sail stands for his boat. The translation adds “I” for the person still watching.','题目点出友人。孤帆让人联想到友人坐的船。译文补出的“我”是目送友人远去的人。')
  },
  {
    no:32,title:B('West Stream at Chuzhou','滁州西涧'),author:B('Wei Yingwu','韦应物'),key:B('An empty crossing','野渡'),
    url:'https://www.guwendao.net/shiwenv_f6bd6356c843.aspx',
    text:['独怜幽草涧边生，','上有黄鹂深树鸣。','春潮带雨晚来急，','野渡无人舟自横。'],
    py:['dú lián yōu cǎo jiàn biān shēng','shàng yǒu huáng lí shēn shù míng','chūn cháo dài yǔ wǎn lái jí','yě dù wú rén zhōu zì héng'],
    translation:[
      B('I especially love the hidden grass beside the stream.','我格外喜爱涧边幽静处的青草。'),
      B('Above, an oriole sings deep in the trees.','树丛深处，黄鹂在上方鸣叫。'),
      B('Spring waters rush with the evening rain.','傍晚下起雨，春水涨得湍急。'),
      B('At a deserted crossing, a boat lies sideways on its own.','野外渡口无人，船独自横在水上。')],
    caption:[
      B('Start at the low bank where grass grows.','从低处的涧边青草看起。'),
      B('Look up. An oriole calls from deep in the trees.','抬眼看树。黄鹂在树丛深处鸣叫。'),
      B('The water rushes faster in the evening rain.','晚雨落下，水势更急。'),
      B('A boat without a passenger fills the last line.','末句只留一条横在水上的船。')],
    gloss:[
      B('怜 means “love” here. The opening gives us someone’s preference.','“怜”在这里是喜爱。开头写出了看景人的偏爱。'),
      B('鸣 refers to the oriole’s call.','“鸣”指黄鹂在叫。'),
      B('急 describes fast spring water.','“急”写春水湍急。'),
      B('自横 suggests a boat left to itself. 无人 tells us about this crossing.','“自横”写船无人照管，独自横在水面上。“无人”说的是眼前的渡口。')],
    sound:B('Read 涧 as jiàn and 横 as héng. Listen for 鸣 and 横 at the line endings.','“涧”读 jiàn，“横”读 héng。听一听句末的“鸣”和“横”。'),
    people:B('The translation supplies “I” for the observer who loves the grass. A boat suggests human activity, but the poem never locates its owner.','译文补出的“我”是喜爱幽草的看景人。船让人想起人的活动，诗却没交代船主在哪里。')
  }
];

// One chain per poem. Each starts with the actual words, even in English mode.
const traces=[
  [B('不见人 → 但闻人语响 · Hearing people who stay out of sight','不见人 → 但闻人语响'),
   B('Someone is close enough to hear, even though the listener sees no one.','听得见说话声，说明附近有人。'),
   B('We never learn who spoke or what they said.','谁在说话，说了什么，诗里都没写。')],
  [B('万径 → 孤舟 · The angler is on a lone boat away from the mountain paths','万径 → 孤舟'),
   B('Our gaze crosses the empty paths and finds a person on the river.','山路上没有人迹。顺着视线往江上看，才找到渔翁。'),
   B('His solitude is clear. His reason for fishing alone is a mystery.','看得出他独自垂钓，却不知道他为何独来。')],
  [B('问童子 → 言师 · The pupil speaks of his teacher','问童子 → 言师'),
   B('The child’s reply suggests the visitor asked where the hermit went.','听童子的回答，可以推想来访者问了师父的去向。'),
   B('The pupil names the mountain but cannot pinpoint the hermit.','只知道师父在这座山里，童子说不出具体地点。')],
  [B('孤帆 → 唯见长江 · The Yangtze is all that’s left in view','孤帆 → 唯见长江'),
   B('The friend has sailed away. Someone keeps watching the river.','船已远去，送行的人还在望着江面。'),
   B('We have no way to time that last look.','这一望有多久，诗中没有明说。')],
  [B('无人 → 舟自横 · A boat at a deserted crossing','无人 → 舟自横'),
   B('A boat suggests people have used this crossing.','眼前虽无人，船却让人想到曾在此渡水的人。'),
   B('The poem gives no clue about when anyone will return.','诗里没说什么时候会有人再来。')]
];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const scenes=poems.map((p,i)=>tangLandscape(i,'view'+i));
const thumbs=poems.slice(0,3).map((p,i)=>tangLandscape(i,'mini'+i));
let current=0, step=0, running=!motion.matches, timer, phonetic=false;
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
const bind=(id,attr,fn)=>$(id).addEventListener('click',e=>{
  const b=e.target.closest('button[data-'+attr+']');
  if(b)fn(b.dataset[attr],b);
});
function renderList(){
  const five=current<3;
  document.querySelectorAll('#forms button').forEach((b,i)=>pressed(b,five?i===0:i===1));
  $('titles').innerHTML=(five?[0,1,2]:[3,4]).map(i=>{
    const p=poems[i];
    return `<button data-poem="${i}" aria-pressed="${i===current}"><span class="no">№ ${p.no}</span><b lang="zh" data-nopy>${p.title.zh}</b><small>${L(p.key)}</small></button>`;
  }).join('');
}
function updateLine(){
  const p=poems[current];
  $('line').value=step+1;
  $('position').textContent=(step+1)+'/4';
  $('line').setAttribute('aria-valuetext',say('Line '+(step+1),'第'+(step+1)+'句'));
  $('ink').dataset.l=step+1;
  $('ink').classList.toggle('still',!running);
  $('verse').textContent=p.text[step];
  $('verse').dataset.readStyle='verse';
  $('verse').dataset.work=p.title.zh;
  $('wordLine').textContent=p.text[step];
  $('wordLine').dataset.work=p.title.zh;
  $('viewNote').textContent=L(p.caption[step]);
  $('turnHint').textContent=step===3?say('First line ↺','回到首句 ↺'):say('Next line ›','下一句 ›');
  $('scene').setAttribute('aria-label',$('turnHint').textContent+' · '+L(p.title)+' · '+p.text[step]+L(p.translation[step]));
  $('word').textContent=L(p.gloss[step]);
  $('play').textContent=running?say('Pause','暂停'):say('Play','播放');
  document.querySelectorAll('#lines button').forEach((b,i)=>pressed(b,i===step));
}
function renderReading(){
  renderList();
  const p=poems[current];
  $('work').textContent=L(p.title);
  $('by').textContent=L(p.author)+' · '+(current<3?say('Five-character quatrain','五言绝句'):say('Seven-character quatrain','七言绝句'));
  $('lines').innerHTML=p.text.map((line,i)=>{
    const py=p.py[i].split(' ');
    const rubies=Array.from(line).map((c,j)=>py[j]?'<ruby>'+c+'<rt aria-hidden="true">'+py[j]+'</rt></ruby>':c).join('');
    return `<button data-line="${i}"><span class="verse pline" data-read-style="verse" data-work="${p.title.zh}" lang="zh">${rubies}</span><span class="job">${L(p.translation[i])}</span></button>`;
  }).join('');
  $('original').href=p.url;
  $('sounds').textContent=L(p.sound);
  $('person').textContent=L(p.people);
  ['clue','infer','unknown'].forEach((id,j)=>$(id).textContent=L(traces[current][j]));
  updateLine();
}
function schedule(){
  clearTimeout(timer);
  if(running)timer=setTimeout(()=>{
    if(step===3)running=false;
    else step++;
    updateLine();
    schedule();
  },4600);
}
function seek(i){
  running=false;
  step=i;
  updateLine();
  schedule();
}
function openPoem(i){
  stopVoice();
  current=i;
  step=0;
  running=!motion.matches;
  $('ink').innerHTML=scenes[current];
  renderReading();
  schedule();
}
bind('forms','group',v=>openPoem(v==='0'?0:3));
bind('titles','poem',v=>{
  openPoem(+v);
  document.querySelector('#titles [aria-pressed=true]').focus({preventScroll:true});
});
bind('lines','line',v=>seek(+v));
const advance=()=>seek((step+1)%4);
$('scene').onclick=advance;
$('scene').onkeydown=e=>{
  const actions={Enter:advance,' ':advance,ArrowRight:advance,ArrowLeft:()=>seek((step+3)%4),Home:()=>seek(0),End:()=>seek(3)};
  if(Object.hasOwn(actions,e.key)){e.preventDefault();actions[e.key]()}
};
// A native range commits on release. Roll back a cancelled preview, including its clock.
let scrub=null,ignorePointer=null;
const slider=$('line');
slider.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  ignorePointer=null;
  scrub={id:e.pointerId,step,running};
  seek(step);
};
function cancelScrub(){
  if(!scrub)return;
  ({step,running}=scrub);
  scrub=null;
  updateLine();
  schedule();
}
document.addEventListener('pointerup',e=>{
  if(scrub?.id===e.pointerId)scrub=null;
  if(ignorePointer===e.pointerId)ignorePointer=null;
},true);
document.addEventListener('pointercancel',e=>{
  if(scrub?.id===e.pointerId)cancelScrub();
  if(ignorePointer===e.pointerId)ignorePointer=null;
},true);
slider.onkeydown=e=>{
  if(e.key==='Escape'&&scrub){
    ignorePointer=scrub.id;
    cancelScrub();
  }else if(!scrub)ignorePointer=null;
};
window.addEventListener('blur',cancelScrub);
slider.oninput=e=>{
  if(ignorePointer!==null){slider.value=step+1;return}
  seek(+e.target.value-1);
};
$('play').onclick=()=>{
  if(!running&&step===3){$('again').click();return}
  running=!running;
  updateLine();
  schedule();
};
$('again').onclick=()=>{
  stopVoice();
  $('ink').innerHTML=scenes[current];
  running=true;
  step=0;
  updateLine();
  schedule();
};
$('py').onclick=()=>{
  phonetic=!phonetic;
  pressed($('py'),phonetic);
  $('lines').classList.toggle('phonetic',phonetic);
};
motion.addEventListener('change',e=>{if(e.matches)seek(step)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelScrub();seek(step)}});
const voiceMessages=[
  B('Reading the poem in Mandarin…','正在朗读原诗……'),
  B('Reading stopped.','已停止朗读。'),
  B('Reading complete.','朗读完毕。'),
  B('No sound? Use the recitation link below or follow the pinyin.','若听不到声音，可点下方链接听朗读，也可以对照拼音读。')
];
let voiceId=0,voiceTimer;
function stopVoice(message=''){
  voiceId++;
  clearTimeout(voiceTimer);
  Lab.stopSpeech();
  $('voiceState').textContent=message;
}
$('speak').onclick=()=>{
  seek(step);
  stopVoice(L(voiceMessages[0]));
  const id=voiceId;
  const done=ok=>{
    if(voiceId!==id)return;
    clearTimeout(voiceTimer);
    $('voiceState').textContent=L(voiceMessages[ok?2:3]);
  };
  voiceTimer=setTimeout(()=>done(false),30000);
  const speech=Lab.speak(poems[current].text.join(''),{lang:'zh',rate:.8,style:'verse',work:poems[current].title.zh,onend:done});
  if(!speech)done(false);
};
$('stop').onclick=()=>stopVoice(L(voiceMessages[1]));

let zoom=0;
const looks=[
  B('Trace the boat’s edges. Much of the water has no painted outline at all.','顺着船舷看一圈。大片水面，画家连轮廓都没有勾。'),
  B('Follow the fine line down from the rod. A few curved strokes near the bow let us see water.','顺着鱼竿下的细线看。船头附近几笔弧线，就让人看出了水。')
];
function showArt(){
  $('angler').alt=say('A single angler leans over the bow. Fine ripples surround the boat on bare silk.','一人俯身在船头垂钓，船边几圈水纹，四周大片留白。');
  $('angler').parentElement.classList.toggle('close',!!zoom);
  $('lookText').textContent=L(looks[zoom]);
  document.querySelectorAll('#look button').forEach((b,i)=>pressed(b,i===zoom));
}
function imageFailed(){
  $('angler').hidden=true;
  $('look').hidden=$('lookText').hidden=true;
  $('fallback').hidden=false;
}
$('angler').onerror=imageFailed;
if($('angler').complete&&!$('angler').naturalWidth)imageFailed();
bind('look','z',v=>{zoom=+v;showArt()});

// Pair keys keep both evidence and writing attached to a directed transition.
const links={
  '01':B('Voices have no faces in the forest. On the river, a hat comes into view.','林中只闻人声，江上却看得见一顶斗笠。'),
  '10':B('In “River Snow,” we see the angler. In “Deer Enclosure,” we only hear voices.','《江雪》里能看见渔翁。《鹿柴》里只听到人声。'),
  '02':B('Wang Wei leaves the words out. Under the pine, Jia Dao gives us a reply.','王维只写人声，没写话的内容。到了贾岛笔下，却能读到童子的答话。'),
  '20':B('Jia Dao gives us the pupil’s reply. Wang Wei mentions voices without telling us what anyone says.','贾岛写出了童子的答话。王维只写有说话声，没有写说了什么。'),
  '12':B('I can point to the angler. Even the pupil cannot point to the teacher’s exact spot.','我能指出渔翁在哪里，童子却说不准师父在何处。'),
  '21':B('The clouds hide the teacher. Across the snowy water, one angler stands out.','云深处找不到师父，茫茫江雪里却看得见渔翁。')
};
const endings=[
  B('The last voices have no faces.','最后只闻其声，不见其人。'),
  B('The last person stays in sight on the river.','最后一个人留在眼前的江上。'),
  B('The final reply leaves the teacher’s exact location unknown.','最后一句答话还是没说出师父的具体位置。')
];
const pairs={};
const indexOrder=[0,1,2],startOrder=[1,0,2];
let personal=startOrder.slice(), comparing=false, picked=null, extra=3;
const choices={3:{decision:'',why:''},4:{decision:'',why:''}};
const titles=ids=>ids.map(i=>L(poems[i].title)).join(' → ');
const lineName=code=>poems[+code[0]].text[+code[1]];
const paraphrase=code=>L(poems[+code[0]].translation[+code[1]]);
const route=()=>comparing?indexOrder:personal;
const relation=(a,b)=>''+a+b;
function draft(a,b){
  const key=relation(a,b);
  return pairs[key]||(pairs[key]={quote:''+a+[1,2,1][a],text:''});
}
function showTrail(){
  const order=route();
  document.querySelectorAll('#modes [data-mode]').forEach(b=>pressed(b,comparing===(b.dataset.mode==='index')));
  $('cancel').disabled=picked===null;
  const old=[...$('trail').children].map(b=>[b.dataset.workIndex,b.getBoundingClientRect().left]);
  $('trail').innerHTML=order.map((i,j)=>`<button data-slot="${j}" data-work-index="${i}" ${comparing?'disabled':''} aria-pressed="${picked===j}">
    <span class="mini">${thumbs[i]}</span><b>${j+1} · ${L(poems[i].key)}</b><small>${L(poems[i].title)}</small></button>`).join('');
  if(!motion.matches&&old.length){
    const left=new Map(old);
    for(const b of $('trail').children){
      const dx=left.get(b.dataset.workIndex)-b.getBoundingClientRect().left;
      if(dx)b.animate?.([{transform:'translateX('+dx+'px)',opacity:.7},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
    }
  }
  $('flow').textContent=picked!==null?L(poems[order[picked]].title)+say(' selected. Tap a second picture to swap.','已选中。再点一幅画就能交换位置。'):
    order.map(i=>L(poems[i].key)).join(' → ')+' · '+L(endings[order[2]]);
}
function showPairs(){
  $('proof').hidden=true;
  $('bridges').replaceChildren();
  $('indexHint').hidden=!comparing;
  const order=route();
  for(let i=0;i<2;i++){
    const a=order[i],b=order[i+1], d=draft(a,b);
    const box=document.createElement('article');
    box.innerHTML=`<h3>${titles([a,b])}</h3>
      <p>${say('Example · ','示例 · ')}${L(links[relation(a,b)])}</p>`;
    if(!comparing){
      const opt=[a,b].map(num=>'<optgroup label="'+L(poems[num].title)+'">'+poems[num].text.map((line,j)=>
        '<option value="'+num+j+'">'+line+' '+L(poems[num].translation[j])+'</option>').join('')+'</optgroup>').join('');
      box.insertAdjacentHTML('beforeend',`<label for="pick${i}">${say('Evidence','诗句证据')} ${i+1}</label>
        <select id="pick${i}">${opt}</select><p class="evidence" aria-live="polite"></p>
        <label for="draft${i}">${say('My caption','我的过渡语')} ${i+1}</label>
        <textarea id="draft${i}" rows="3" maxlength="350"></textarea>`);
      const select=box.querySelector('select'),writing=box.querySelector('textarea');
      const update=()=>{
        d.quote=select.value;
        box.querySelector('.evidence').textContent=L(poems[+d.quote[0]].title)+' · '+lineName(d.quote)+' '+paraphrase(d.quote);
      };
      select.value=d.quote;
      select.onchange=update;
      update();
      writing.value=d.text;
      writing.oninput=()=>d.text=writing.value;
    }
    $('bridges').append(box);
  }
}
function editMode(compare){
  comparing=compare;
  picked=null;
  showTrail();
  showPairs();
}
bind('modes','mode',v=>editMode(v==='index'));
$('reset').onclick=()=>{personal=startOrder.slice();editMode(false)};
$('cancel').onclick=()=>{
  const slot=picked;
  picked=null;
  showTrail();
  $('trail').children[slot]?.focus({preventScroll:true});
};
$('edit').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&picked!==null){e.preventDefault();$('cancel').click()}
});
bind('trail','slot',v=>{
  const i=+v;
  if(comparing)return;
  if(picked===null)picked=i;
  else {
    [personal[picked],personal[i]]=[personal[i],personal[picked]];
    picked=null;
    showPairs();
  }
  showTrail();
  $('trail').children[i].focus({preventScroll:true});
});
function renderChoice(){
  const p=poems[extra],choice=choices[extra];
  $('extras').innerHTML=[3,4].map(i=>`<button data-extra="${i}" aria-pressed="${extra===i}">${L(poems[i].title)}</button>`).join('');
  $('extra').innerHTML=`<div class="sample"><div data-nopy>${printLines(p)}</div>
    <div><h3>${L(p.author)}</h3><p>${L(p.people)}</p><a id="return" href="#book">${say('Back to this poem ↑','回到这首诗 ↑')}</a></div></div>`;
  $('return').onclick=()=>openPoem(extra);
  $('reason').value=choice.why;
  showDecision();
}
const decisions={
  yes:B('Included as poem four','已收入，排在第四首'),
  no:B('Set aside · Editor’s note only','暂放一旁，只保留编选说明'),
  pending:B('Candidate · Three poems in your book so far','候选中，诗集目前有三首')
};
const decisionText=(i,decision)=>L(poems[i].title)+' · '+L(decisions[decision||'pending']);
function showDecision(){
  document.querySelectorAll('[data-decision]').forEach(b=>pressed(b,choices[extra].decision===b.dataset.decision));
  $('selection').textContent=decisionText(extra,choices[extra].decision);
}
bind('extras','extra',v=>{
  $('proof').hidden=true;
  extra=+v;
  renderChoice();
  document.querySelector('#extras [aria-pressed=true]').focus({preventScroll:true});
});
bind('verdicts','decision',v=>{choices[extra].decision=v;showDecision();$('proof').hidden=true});
$('reason').oninput=()=>choices[extra].why=$('reason').value;
function printLines(p){
  return p.text.map((t,i)=>'<div><span class="verse pline" lang="zh" data-read-style="verse" data-work="'+p.title.zh+'">'+t+'</span><span class="job">'+L(p.translation[i])+'</span></div>').join('');
}
// Typeset the reader's own notes as text only. Never add drafts to the recording list.
let page=0;
function turnPage(number){
  const pages=choices[extra].decision==='yes'?[...personal,extra]:personal;
  page=(number+pages.length)%pages.length;
  const i=pages[page],p=poems[i];
  $('proofRule').hidden=page!==0||!$('rule').value.trim();
  $('proofRule').textContent=$('rule').value;
  $('leaf').innerHTML=`<div class="mini">${tangLandscape(i,'proofArt')}</div>
    <article><h3>${L(p.title)}</h3><p class="byline">${L(p.author)}</p>
    <div data-nopy>${printLines(p)}</div></article>`;
  if(page<2){
    const d=draft(i,pages[page+1]);
    const bridge=document.createElement('aside');
    bridge.innerHTML='<h3>'+titles([i,pages[page+1]])+'</h3><p>'+L(poems[+d.quote[0]].title)+' · '+lineName(d.quote)+' '+paraphrase(d.quote)+'</p>';
    const note=document.createElement('p');
    if(d.text.trim()){
      note.dataset.readLive='';
      note.dataset.nopy='';
      note.textContent=d.text;
    }else note.textContent=say('Example · ','示例 · ')+L(links[relation(i,pages[page+1])]);
    bridge.append(note);
    $('leaf').append(bridge);
  }else if(page===pages.length-1){
    const end=document.createElement('aside');
    const label=document.createElement('h3');
    label.textContent=decisionText(extra,choices[extra].decision);
    end.append(label);
    if(choices[extra].why.trim()){
      const note=document.createElement('p');
      note.dataset.readLive='';
      note.dataset.nopy='';
      note.textContent=choices[extra].why;
      end.append(note);
    }
    $('leaf').append(end);
  }
  $('folio').textContent=(page+1)+' / '+pages.length;
}
function readPage(number){
  turnPage(number);
  $('proof').scrollIntoView({block:'start'});
}
$('preview').onclick=()=>{
  $('proof').hidden=false;
  readPage(0);
  $('forward').focus({preventScroll:true});
};
$('back').onclick=()=>readPage(page-1);
$('forward').onclick=()=>readPage(page+1);
$('close').onclick=()=>{$('proof').hidden=true;$('preview').focus()};
$('edit').addEventListener('input',()=>{$('proof').hidden=true});
function exportBook(){
  const describe=i=>[L(poems[i].title)+' · '+L(poems[i].author),...poems[i].text.map((t,j)=>t+'  '+L(poems[i].translation[j]))];
  const text=[say('My Tang anthology','我的唐诗小集'),$('rule').value,''];
  personal.forEach((num,i)=>{
    text.push(...describe(num),'');
    if(i===2)return;
    const d=draft(num,personal[i+1]);
    text.push(titles([num,personal[i+1]]),L(poems[+d.quote[0]].title)+' · '+lineName(d.quote)+' '+paraphrase(d.quote),d.text,'');
  });
  const c=choices[extra];
  if(c.decision==='yes')text.push(...describe(extra),'');
  text.push(say('Editor’s note','编选说明'),decisionText(extra,c.decision),c.why);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+text.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download='tang-anthology.txt';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}
$('save').onclick=exportBook;

const quiz=[
  [B('Where would you look for a poem with four lines of five characters each?','一首诗共四句，每句五字。先查目录中的哪一组？'),
   B('Five-character quatrains','五言绝句'),B('Seven-character quatrains','七言绝句'),B('Eight-line regulated poems','八句律诗'),
   B('Count the characters without punctuation. A quatrain has four lines. The three opening poems all fit.','先去掉标点数每句的字，再数句数。四句，每句五字，前三首都符合五绝的形式。')],
  [B('What changes when Wang Wei moves from 不见 to 但闻?','从“不见”到“但闻”，读者的注意力怎样变了？'),
   B('Hearing reveals people beyond sight.','从看不见人到听见人声。'),B('The speakers come into view.','说话的人走到眼前。'),B('We learn the speakers’ names.','知道了说话人的名字。'),
   B('但 means “only.” The voices make the quiet stand out. No faces appear.','“但”是只。人声衬出山静，始终没有人露面。')],
  [B('Which detail belongs in an illustration of 返景入深林?','画“返景入深林”，应该突出什么？'),
   B('Evening sunlight reaching into trees','夕阳余晖射进树林'),B('A walker returning to a village','归人走回村庄'),B('The moon reflected in a river','江中月影'),
   B('返景 means the glow of the setting sun. The next line follows it down to moss.','“返景”指夕阳返照的光。下句顺着光写到了青苔。')],
  [B('How can 人踪灭 and 蓑笠翁 both be true?','“人踪灭”和“蓑笠翁”为什么并不矛盾？'),
   B('The paths are empty. The man is on a boat.','山路无人，老人却在船上。'),B('The coat and hat hang on a tree.','蓑衣斗笠都挂在树上。'),B('The lines describe different seasons.','两句写的是不同季节。'),
   B('万径 names the paths. 孤舟 shifts us to the river. 蓑笠 describes the old man’s cape and hat.','“万径”指山路。“孤舟”把视线转到江上。“蓑笠”写老人的蓑衣和斗笠。')],
  [B('What does the shift from 千 and 万 to 孤 and 独 do?','从“千”“万”到“孤”“独”，有什么效果？'),
   B('It sets one figure against vast space.','用辽阔天地衬出一个人。'),B('It counts the exact number of paths.','数清小路的确切条数。'),B('It tells us the boat’s size.','说明小舟的尺寸。'),
   B('The parallel opening lines spread out the landscape. The ending draws our attention to a single action.','开头两句对偶，展开辽阔山野。结尾收在一人独钓的动作上。')],
  [B('Who speaks at 言师采药去 in the reading used here?','按本课的读法，“言师采药去”是谁在说话？'),
   B('The pupil under the pine','松下的童子'),B('The teacher gathering herbs','采药的师父'),B('The visitor asking for directions','问路的来访者'),
   B('言 means “says.” The pupil answers the visitor. The teacher is the person they discuss.','“言”是说。童子回答来访者，师父是两人谈论的对象。')],
  [B('Which unwritten question fits 云深不知处 most closely?','“云深不知处”最像在回答哪句省去的问话？'),
   B('Where exactly is he on the mountain?','他在山中什么地方？'),B('What is your teacher’s name?','你师父叫什么名字？'),B('How tall is the pine?','松树有多高？'),
   B('处 means “place.” Reading the answer lets us infer a question about location.','“处”指地点。从回答中可以推想，来访者追问了具体位置。')],
  [B('An editor chooses poems about people who slip out of view. Which note supports adding Li Bai’s farewell?','选诗标准是“写人怎样离开视线”。哪条说明最能支持选入李白的送别诗？'),
   B('The sail vanishes at 尽. Only the river remains in sight.','“尽”写帆影消失，眼前只剩长江。'),B('All poems must stay in the same index group.','选诗必须限于目录中的同一组。'),B('The poem has a longer title.','这首诗题目更长。'),
   B('The disappearing sail helps us picture the friend leaving. A theme can connect poems across forms.','帆影消失，让人想到友人远去。同一个主题可以把不同体裁的诗连起来。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const quizBox=$('quiz');
quizBox.querySelector('.feedback').setAttribute('role','status');
quizBox.querySelector('.qtext').tabIndex=-1;
quizBox.addEventListener('click',e=>{
  if(e.target.closest('.qnext'))quizBox.querySelector('.qtext').focus();
  if(e.target.closest('.opt')&&e.detail===0)quizBox.querySelector('.qnext').focus();
});
$('ink').innerHTML=scenes[0];
Lab.onLang(()=>{
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',say('Genius Classroom home','天才课堂首页'));
  document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',say('Chinese Language Arts','语文'));
  document.querySelector('.lab-nav [data-lang=en]')?.setAttribute('aria-label',say('English','英文'));
  document.querySelector('.lab-nav [data-lang=zh]')?.setAttribute('aria-label',say('Chinese','中文'));
  voiceId++;
  clearTimeout(voiceTimer);
  $('voiceState').textContent='';
  const previewOpen=!$('proof').hidden;
  renderReading();
  showArt();
  showTrail();
  showPairs();
  renderChoice();
  if(previewOpen){$('proof').hidden=false;turnPage(page)}
  schedule();
});

// Send inactive views as well as the initial reading to the shared speech collector.
const pool=()=>quiz.flatMap(q=>[q.q,...q.options,q.explain].map(t=>[L(t),Lab.lang]));
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);
Lab.readAll(()=>{
  const rows=[],lang=Lab.lang,seen=new Set();
  function add(t,l=lang,meta){
    const k=l+'|'+t;
    if(!t||seen.has(k))return;
    seen.add(k);
    rows.push(meta?[t,l,meta]:[t,l]);
  }
  for(const p of poems){
    const meta={style:'verse',work:p.title.zh};
    add(p.text.join(''),'zh',meta);
    add(p.title.zh,'zh');
    p.text.forEach((t,i)=>{
      add(t,'zh',meta);
      add(t+' '+L(p.translation[i]));
      add(L(p.title)+' · '+t+' '+L(p.translation[i]));
      add(t+L(p.translation[i]));
    });
    add(L(p.author)+' · '+(p.text[0].length===6?say('Five-character quatrain','五言绝句'):say('Seven-character quatrain','七言绝句')));
    add(L(p.title)+say(' selected. Tap a second picture to swap.','已选中。再点一幅画就能交换位置。'));
    add('№ '+p.no+' '+p.title.zh+' '+L(p.key));
  }
  for(const t of bank)add(L(t));
  for(const i of [3,4])for(const k of Object.keys(decisions))add(decisionText(i,k));
  for(const t of [say('First line ↺','回到首句 ↺'),say('✅ Correct!','✅ 答对了！'),say('Next question ▶','下一题 ▶'),say('Play again ↺','再来一轮 ↺')])add(t);
  for(const q of quiz)add(say('❌ Not quite. Answer: ','❌ 不对，正确答案：')+L(q.options[q.answer]));
  for(const i of indexOrder){
    const p=poems[i];
    for(let j=1;j<=3;j++)add(j+' · '+L(p.key)+' '+L(p.title));
  }
  for(const [key,caption] of Object.entries(links)){
    const a=+key[0],b=+key[1],order=[a,b,3-a-b];
    add(titles([a,b]));
    add(say('Example · ','示例 · ')+L(caption));
    add(order.map(i=>L(poems[i].key)).join(' → ')+' · '+L(endings[order[2]]));
  }
  for(let i=1;i<=2;i++){
    add(say('Evidence','诗句证据')+' '+i);
    add(say('My caption','我的过渡语')+' '+i);
  }
  for(const t of [say('Play','播放'),say('Pause','暂停'),say('Back to this poem ↑','回到这首诗 ↑')])add(t);
  document.querySelectorAll('main [data-zh],header.hero [data-zh],.lab-nav .links [data-zh]').forEach(el=>add(lang==='zh'?el.dataset.zh:el.dataset.en));
  Lab.blockTexts?.(document.querySelector('header.hero')).forEach(row=>add(...row));
  Lab.blockTexts?.(document.querySelector('main')).forEach(row=>add(...row));
  return rows;
});
})();
