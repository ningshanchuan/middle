/* Ding Feng Bo: one reading position drives the scene, text, and annotation. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const B = (en, zh) => ({en, zh});
const L = item => Lab.L(item);
const plain = value => { const el=document.createElement('div'); el.innerHTML=value; return el.textContent.replace(/\s+/g,' ').trim(); };
const staticTexts = [...document.querySelectorAll('[data-zh],[data-zh-html]')].map(el => B(el.textContent.trim(), plain(el.dataset.zh || el.dataset.zhHtml)));
const work = '定风波·莫听穿林打叶声';
const rows = [
  {
    original:'三月七日，沙湖道中遇雨，雨具先去，同行皆狼狈，余独不觉。已而遂晴，故作此。',
    scene:'沙湖道中遇雨。', weather:'rain', x:530, y:413,
    translation:B('On the seventh day of the third lunar month, rain caught us on the Shahu road. Our rain gear had gone ahead. My companions struggled; I alone did not feel troubled. Soon the sky cleared, so I wrote this.', '农历三月七日，在沙湖路上遇到下雨。雨具被先行的人带走了。同行的人都很狼狈，只有我不觉得。过了一会儿天晴了，于是写下这首词。'),
    sceneTranslation:B('Rain catches the travelers on the Shahu road.', '在沙湖的路上遇到了雨。'),
    note:B('已而 means “soon afterward.” 遂晴 means “the sky then cleared.” The preface tells the whole event before the lyric begins. 余 means “I,” the writer.', '“已而”指过了一会儿。“遂晴”指天就晴了。小序先把事情交代完整，词再细写经过。“余”就是“我”，指作者自己。'),
    evidence:B('Preface: the rain gear has gone ahead. This opening scene shows the rain, before the clearing.', '小序依据：雨具已经先行。开场画面只表现遇雨，放晴会在后面出现。')
  },
  {original:'莫听穿林打叶声，',weather:'rain',x:548,y:407,
    translation:B('Pay no heed to rain striking leaves through the woods.', '不必在意那穿过树林、敲打树叶的雨声。'),
    note:B('穿林 and 打叶 describe the rain through its sound. 莫听 asks the speaker to pay it little heed. The rain is still falling.', '“穿林”“打叶”通过声音写雨。“莫听”是说不必在意。雨仍在下，这两个字先写出词人对雨声的态度。'),
    evidence:B('Text evidence: 打叶声 gives the rain an audible presence.', '词句依据：“打叶声”让读者先听见雨。')},
  {original:'何妨吟啸且徐行。',weather:'rain',x:568,y:400,
    translation:B('Why not chant and walk slowly for a while?', '不妨吟诗长啸，慢慢向前走。'),
    note:B('吟啸 means chanting or calling out in a long voice. 徐行 means walking slowly. 何妨 suggests an unhurried choice in the rain.', '“吟啸”指吟咏长啸。“徐行”是慢慢行走。“何妨”是不妨，写出雨中从容的选择。'),
    evidence:B('Text evidence: 徐行 sets an unhurried pace while the rain continues.', '词句依据：“徐行”写步子从容，天气仍承接前句的雨。')},
  {original:'竹杖芒鞋轻胜马，',weather:'rain',x:589,y:391,
    translation:B('A bamboo staff and straw sandals feel lighter than riding a horse.', '拄着竹杖，穿着草鞋，心里觉得比骑马还轻快。'),
    note:B('芒鞋 are straw sandals. 轻胜马 expresses the walker’s feeling of ease. The line does not measure walking speed or compare travel equipment.', '“芒鞋”是草鞋。“轻胜马”写行路人的轻快感。这里没有比较步行和骑马的实际速度。'),
    evidence:B('Text evidence: 轻 describes the traveler’s ease; the staff and sandals supply concrete details.', '词句依据：“轻”写出轻松感，竹杖和草鞋让行路的形象具体可见。')},
  {original:'谁怕？',weather:'rain',x:605,y:384,
    translation:B('Who is afraid?', '有什么可怕的？'),
    note:B('This rhetorical question expects no answer. Its two characters briefly interrupt the longer lines. They make the speaker’s confidence audible.', '这句反问不需要别人回答。两个字插在长句之间，短促有力，写出词人的不畏惧。'),
    evidence:B('Short-line pivot: 谁怕 follows seven characters and leads into another seven.', '短句依据：“谁怕”前后各是一句七字句。')},
  {original:'一蓑烟雨任平生。',weather:'rain',x:621,y:375,
    translation:B('With a straw cape, I can face misty rain throughout my life.', '披着一件蓑衣，任凭烟雨，照样度过一生。'),
    note:B('蓑 is a straw rain cape. 平生 means a lifetime. This phrase widens the rain’s meaning toward life’s hardships. The cape is an image; the preface says the rain gear went ahead.', '“蓑”指蓑衣。“平生”是一生。眼前烟雨由此联系到人生困顿。“一蓑”是词中意象；小序说雨具已经先行。'),
    evidence:B('Text evidence: 平生 extends this one walk toward a lifetime. The drawn cape follows the lyric’s image.', '词句依据：“平生”把这一次行路写到一生。画中蓑衣取自词中意象。')},
  {original:'料峭春风吹酒醒，',weather:'wind',x:642,y:363,
    translation:B('The chilly spring wind clears the wine from my head.', '带着寒意的春风吹散了酒意。'),
    note:B('料峭 describes a slight chill. The second stanza begins with wind felt on the body. This detail prepares the brief line 微冷.', '“料峭”形容微寒。下片从身体感觉到的春风写起，接出下一句“微冷”。'),
    evidence:B('Text evidence: 春风 brings a change in sensation. Rain ending at this exact line is an illustration choice.', '词句依据：“春风”带来身体感受的变化。示意图在此收雨，并非原词给出的精确时刻。')},
  {original:'微冷，',weather:'wind',x:655,y:353,
    translation:B('A little cold.', '略微有些冷。'),
    note:B('The speaker admits a small discomfort. A pause lets this physical feeling stand on its own before the sunlight arrives.', '词人承认身体有一点冷。读到这里稍停，能把这点凉意读清楚，再接山头的阳光。'),
    evidence:B('Short-line pivot: 微冷 records a real bodily feeling before the sunlight appears.', '短句依据：“微冷”在斜照出现前，保留了一点真实的凉意。')},
  {original:'山头斜照却相迎。',weather:'clear',x:664,y:343,
    translation:B('Yet slanting sunlight on the hill comes to meet me.', '山头斜照的阳光却迎面照来。'),
    note:B('斜照 is slanting sunlight. 却 marks an unexpected turn after the chill. 相迎 treats the sunlight as a welcoming person: personification.', '“斜照”是斜射的阳光。“却”写寒意之后的意外转折。“相迎”把阳光写得像迎接人的人，这是拟人。'),
    evidence:B('Text evidence: 斜照 supplies visible sunlight; 却 marks the turn after 微冷.', '词句依据：“斜照”让阳光可见；“却”接住“微冷”，写出转折。')},
  {original:'回首向来萧瑟处，',weather:'clear',x:653,y:336,back:true,
    translation:B('I look back toward the place where wind and rain swept through.', '回头望望刚才走过的风雨萧瑟之处。'),
    note:B('向来 here means “just before.” 萧瑟 evokes the wind and rain along the earlier path. 回首 changes the direction of the speaker’s gaze.', '“向来”在这里指刚才。“萧瑟”写风雨之声。“回首”把目光转向刚才走过的地方。'),
    evidence:B('Text evidence: 回首 turns the traveler toward the earlier path. The view still belongs to the sunny stage.', '词句依据：“回首”使行路人转头看向来路。此时仍承接斜照的画面。')},
  {original:'归去，',weather:'clear',x:634,y:332,
    translation:B('Let me return.', '回去吧。'),
    note:B('归去 resumes the motion home after the backward glance. Its two characters give the final reflection a separate entrance.', '“归去”接着回望，重新把脚步引向归途。两个字稍作停顿，再引出末句的感悟。'),
    evidence:B('Short-line pivot: 归去 follows the backward glance and introduces the closing thought.', '短句依据：“归去”接在回望之后，引出最后的感悟。')},
  {original:'也无风雨也无晴。',weather:'clear',x:613,y:330,
    translation:B('Wind and rain, clear skies: I can face either calmly.', '风雨也好，天晴也好，都可以坦然面对。'),
    note:B('The paired 也无 phrases balance rain with clear skies. Read with 任平生, they suggest acceptance of hardship and good fortune. The preface has already said the sky cleared.', '两个“也无”把风雨和天晴并提。联系“任平生”，可以读出淡看人生顺逆的态度。小序早已说天晴了。'),
    evidence:B('Ending: the sunlight stays visible. The last line reflects on rain and clear skies as life’s changing fortunes.', '结尾：画面保留阳光。末句回看风雨与晴，寄托了对人生顺逆的态度。')}
];
const copy = {
  play:B('▶ Play the walk','▶ 播放行路'), pause:B('Ⅱ Pause the walk','Ⅱ 暂停行路'),
  rain:B('Rain · first stanza','遇雨 · 上片'), preface:B('Preface · rain on the road','小序 · 道中遇雨'),
  wind:B('Chilly wind · second stanza','春风微冷 · 下片'), clear:B('Sunlight · second stanza','山头斜照 · 下片'),
  sceneAlt:B('Illustrated bamboo path through hills. A traveler walks in rain, then sunlight, and looks back.', '山间竹林小路示意图。行路人经过雨与斜照，再回头望向来路。'),
  shortLines:B('Choose a short line','选择两字短句'), pauseChoice:B('Choose the pause length','选择停顿长短'), lensChoice:B('Choose the evidence to read','选择要读的词句依据'),
  playRhythm:B('Play the rhythm','播放节拍'), pauseRhythm:B('Pause the rhythm','暂停节拍'), replayRhythm:B('Replay the rhythm','重播节拍'),
  weatherLensTitle:B('The sky has cleared','天已经晴了'),
  weatherLens:B('The preface says 已而遂晴: soon the sky cleared. The lyric supplies 山头斜照 as another clue. The ending cannot erase those earlier details.', '小序说“已而遂晴”，词中又有“山头斜照”作依据。读末句时，这两处天气细节仍然成立。'),
  reflectionLensTitle:B('The speaker looks back on changing fortunes','词人回看人生的顺逆'),
  reflectionLens:B('任平生 connects the walk to a lifetime. 回首 creates a moment for reflection. Together, these details support a reading of 风雨 as hardship and 晴 as favorable circumstances.', '“任平生”把行路连到一生。“回首”又让词人回看经历。联系这两处，可以把“风雨”读作困顿，把“晴”读作顺境。'),
  briefReason:B('A brief pause keeps the neighboring phrases close. Try letting the thought continue through the short line.', '短停让相邻词句衔接紧密。试着把意思连贯地读过去。'),
  longReason:B('A longer pause gives the short line more space. Try keeping its tone connected to the surrounding lines.', '长停让两字短句更醒目。停顿后，仍要让语气接得上前后句。'),
  originalLabel:B('Original Chinese','原文'),
  draftPlaceholder:B('A scene…\nA short line…\nThe weather changes…','写出一个场景……\n接一个短句……\n再写天气变化……'),
  showExample:B('See a writing example','看一个试写例子'), hideExample:B('Hide the writing example','收起试写例子'),
  rhythmCount:B('7 characters','七字'), pivotCount:B('2 characters','两字'),
  rhythmReady:B('Follow the underline as each line is read.','跟着下划线读词，留意两字句前后的停顿。'),
  rhythmLong:B('Reading a seven-character line','正在读七字句'), rhythmShort:B('Reading the two-character line','正在读两字句'),
  rhythmBefore:B('Pause before the short line','两字句前停顿'), rhythmAfter:B('Pause after the short line','两字句后停顿'),
  rhythmDone:B('Finished. Change the pause and replay.','播放结束。换一种停顿再读。'),
  compareSun:B('Show sunlight in the main scene','在主画面看斜照'), compareRain:B('Show rain in the main scene','在主画面看遇雨')
};
const pivots = [
  {at:4, title:B('谁怕: a confident question','谁怕：不畏惧的反问'), reason:B('“Who is afraid?” follows the lightness of walking. A longer pause can make the challenge sound firmer.', '“谁怕”接着行路的轻快感。前后多留一点停顿，反问的语气可以更鲜明。')},
  {at:7, title:B('微冷: a brief physical feeling','微冷：一点身体的凉意'), reason:B('“A little cold” follows the chilly wind. Its small scale allows a gentle reading before the sunlight arrives.', '“微冷”承接料峭春风。这里冷得轻，读时可以放缓，再迎来下一句斜照。')},
  {at:10, title:B('归去: setting off after looking back','归去：回望之后再出发'), reason:B('“Let me return” follows the backward glance. Space around it can separate the remembered rain from the final reflection.', '“归去”接着回首。前后稍停，可以分清刚才的回望与最后的感悟。')}
];
const bank = [
  [B('What does 已而遂晴 tell us in the preface?','小序中的“已而遂晴”交代了什么？'),
    B('The sky cleared soon afterward.','过了一会儿天晴了。'),B('The rain continued all night.','雨下了一整夜。'),B('The sky stayed unchanged.','天气始终没变。'),
    B('已而 means “soon afterward.” 遂晴 gives the later weather before the lyric retraces the walk.', '“已而”是过了一会儿。“遂晴”先交代后来的天气，词再回写行路经过。')],
  [B('What does 徐行 show about the traveler?','“徐行”写出行路人怎样的状态？'),
    B('He walks at an unhurried pace.','他走得从容缓慢。'),B('He runs to catch a horse.','他奔跑着追马。'),B('He waits indoors for the rain to stop.','他在屋里等雨停。'),
    B('徐行 means walking slowly. Alongside 吟啸, it supports the speaker’s ease in the rain.', '“徐行”是慢慢走，和“吟啸”一起写出雨中的从容。')],
  [B('Which statement fits 谁怕、微冷、归去?','“谁怕”“微冷”“归去”有什么共同特点？'),
    B('Each is a two-character line among longer lines.','都是长句间的两字短句。'),B('Each records a change in rainfall.','都记录了雨量变化。'),B('Each asks another person for an answer.','都在向别人提问。'),
    B('All three have two characters. Their meanings differ: confidence, a slight chill, and returning.', '三句各有两个字，分别写不畏惧、略冷和归去，意义各不相同。')],
  [B('How does 山头斜照却相迎 describe the sunlight?','“山头斜照却相迎”怎样写阳光？'),
    B('It welcomes the speaker like a person.','把阳光写得像迎接人的人。'),B('It proves the speaker is riding a horse.','证明词人正在骑马。'),B('It reports the exact temperature.','记录了准确气温。'),
    B('相迎 gives sunlight a human action. This is personification. 却 marks a turn from the chill.', '“相迎”让阳光有了人的动作，属于拟人。“却”写凉意之后的转折。')],
  [B('What does 向来 mean in 回首向来萧瑟处?','“回首向来萧瑟处”中的“向来”是什么意思？'),
    B('Just before, along the earlier path.','刚才，指先前经过的路。'),B('Always, throughout all history.','从古到今一直如此。'),B('Tomorrow, after returning home.','回家之后的明天。'),
    B('Here 向来 points to the place just traveled. 回首 directs the gaze back toward it.', '这里的“向来”指刚才。“回首”把目光转向先前走过的地方。')],
  [B('Which phrase most clearly links this rain to a lifetime?','哪处词句最直接把眼前的雨连到一生？'),
    B('任平生','任平生'),B('三月七日','三月七日'),B('山头','山头'),
    B('平生 means a lifetime. It supports reading the weather alongside life’s hardships and fortunes.', '“平生”是一生，支持把风雨与人生的困顿、顺逆联系起来。')],
  [B('How can the final line fit the earlier sunlight?','怎样把末句和前面的斜照连起来理解？'),
    B('It expresses an attitude toward rain and clear skies.','末句寄托了对风雨与天晴的态度。'),B('It proves the sun never appeared.','末句证明阳光一直没出现。'),B('It cancels the preface as false.','末句说明小序写错了。'),
    B('已而遂晴 and 斜照 establish clearing skies. Read with 任平生, the ending suggests acceptance of changing fortunes.', '“已而遂晴”和“斜照”说明天晴了。联系“任平生”，末句可读出淡看顺逆的态度。')],
  [B('What can the pause model establish?','节拍模型能说明什么？'),
    B('How changing pause length changes a reading’s pace.','改变停顿长度怎样影响试读节奏。'),B('The exact melody sung in 1082.','1082 年演唱的准确曲调。'),B('The number of minutes that the rain lasted.','这场雨实际下了多少分钟。'),
    B('Its chosen timings let you compare readings. They do not recover a historical melody or weather record.', '面板用设定时长比较停连，不能还原宋代曲调或真实天气时长。')]
].map(([q,a,b,c,explain]) => ({q,options:[a,b,c],answer:0,explain}));

let position=0, playing=false, inView=false, walkTimer=0;
let pivot=0, pauseMs=1000, rhythmElapsed=0, rhythmPlaying=false, rhythmFrame=0, lastFrame=0, lens='weather';
let rhythmSeen=false, cursorDrag=null, cursorCancelled=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const escapeHTML = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const set = (id, item) => { $(id).textContent=L(item); };

function buildText(){
  const hostFor = i => i===0 ? $('prefaceText') : i<=5 ? $('firstStanza') : $('secondStanza');
  rows.forEach((row,i) => {
    const button=document.createElement('button'); button.type='button';
    button.className='line-button'+(i===0?' preface-row':'')+(row.original.replace(/[^\p{Script=Han}]/gu,'').length===2?' short-line':'');
    button.dataset.line=String(i);
    button.innerHTML=`<span class="original-line" lang="zh" data-read-style="${i===0?'wenyan':'verse'}" data-work="${work}">${escapeHTML(row.original)}</span><span class="line-translation"></span>`;
    button.addEventListener('click',() => {pauseWalk();position=i;renderWalk();});
    hostFor(i).appendChild(button);
    const inlineNote=document.createElement('p');inlineNote.className='inline-note';inlineNote.id=`inlineNote${i}`;inlineNote.hidden=true;
    hostFor(i).appendChild(inlineNote);
  });
  pivots.forEach((item,i) => {
    const button=document.createElement('button');button.type='button';button.className='df-button';button.lang='zh';button.dataset.pivot=String(i);
    button.textContent=rows[item.at].original.replace(/[，？]/g,'');
    button.addEventListener('click',()=>{stopRhythm(true);pivot=i;renderRhythm();});
    $('pivotTabs').appendChild(button);
  });
}
function scheduleWalk(){
  clearTimeout(walkTimer);
  const active=playing&&inView&&!document.hidden;
  $('walkExhibit').dataset.running=String(active);
  if(active)walkTimer=setTimeout(()=>{
    if(position<rows.length-1){position++;renderWalk();scheduleWalk();}
    else pauseWalk();
  },3600);
}
function pauseWalk(){playing=false;clearTimeout(walkTimer);scheduleWalk();set('playWalk',copy.play);$('playWalk').setAttribute('aria-pressed','false');}
function startWalk(){playing=true;renderWalk();scheduleWalk();}
function renderWalk(){
  const row=rows[position];
  $('walkExhibit').dataset.weather=row.weather;
  $('walkExhibit').dataset.position=String(position);
  $('readingCursor').value=String(position);
  const positionText=Lab.lang==='zh'?(position===0?'小序':`第 ${position} / 11 句`):(position===0?'Preface':`Line ${position} / 11`);
  $('readingPosition').textContent=positionText;
  $('readingCursor').setAttribute('aria-valuetext',positionText);
  set('weatherLabel',position===0?copy.preface:copy[row.weather]);
  $('landscape').setAttribute('aria-label',`${L(copy.sceneAlt)} ${L(position===0?copy.preface:copy[row.weather])}. ${row.scene||row.original} ${L(row.sceneTranslation||row.translation)}`);
  $('sceneLine').textContent=row.scene||row.original;
  $('sceneLine').dataset.readStyle=position===0?'wenyan':'verse';
  set('sceneTranslation',row.sceneTranslation||row.translation);
  set('sceneEvidence',row.evidence);
  $('annotationOriginal').textContent=row.original;
  $('annotationOriginal').dataset.readStyle=position===0?'wenyan':'verse';
  set('annotationText',row.note);
  $('travelerPosition').style.transform=`translate(${row.x}px,${row.y}px)`;
  $('travelerFacing').style.transform=row.back?'scaleX(-1)':'scaleX(1)';
  set('playWalk',playing?copy.pause:copy.play);
  $('playWalk').setAttribute('aria-pressed',String(playing));
  $('nextLine').disabled=position===rows.length-1;
  document.querySelectorAll('[data-line]').forEach(button=>{
    const i=+button.dataset.line;
    button.setAttribute('aria-pressed',String(i===position));
    if(i===position)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');
    button.querySelector('.line-translation').textContent=L(rows[i].translation);
    $(`inlineNote${i}`).hidden=i!==position;
    $(`inlineNote${i}`).textContent=L(rows[i].note);
  });
  set('compareWeather',position>=8?copy.compareRain:copy.compareSun);
}
function jumpAbove(i,replay){
  pauseWalk();position=i;renderWalk();
  $('walkExhibit').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'});
  $('playWalk').focus({preventScroll:true});
  if(replay)startWalk();
}
function renderLens(){
  set('lensTitle',lens==='weather'?copy.weatherLensTitle:copy.reflectionLensTitle);
  set('lensText',lens==='weather'?copy.weatherLens:copy.reflectionLens);
  document.querySelectorAll('[data-lens]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lens===lens)));
}
function rhythmDuration(){return 16*240+pauseMs*2;}
function stopRhythm(reset){
  rhythmPlaying=false;cancelAnimationFrame(rhythmFrame);rhythmFrame=0;lastFrame=0;
  if(reset)rhythmElapsed=0;
  set('playRhythm',rhythmElapsed>=rhythmDuration()?copy.replayRhythm:copy.playRhythm);
  $('playRhythm').setAttribute('aria-pressed','false');
  renderBeat();
}
function renderBeat(){
  // 7 characters, a pause, 2 characters, a pause, then 7 characters.
  const a=7*240,b=a+pauseMs,c=b+2*240,d=c+pauseMs,total=d+7*240;
  const stage=rhythmElapsed<a?0:rhythmElapsed<b?-1:rhythmElapsed<c?1:rhythmElapsed<d?-1:rhythmElapsed<total?2:-1;
  const local=stage===0?rhythmElapsed:stage===1?rhythmElapsed-b:stage===2?rhythmElapsed-d:0;
  const character=Math.floor(local/240);
  $('rhythmScore').querySelectorAll('.rhythm-phrase').forEach((el,i)=>el.classList.toggle('active',i===stage&&rhythmElapsed>0));
  $('rhythmScore').querySelectorAll('[data-character]').forEach(el=>el.classList.toggle('reading-character',+el.dataset.phrase===stage&&+el.dataset.character===character&&rhythmElapsed>0));
  $('rhythmMarker').style.left=`${Math.min(100,100*rhythmElapsed/total)}%`;
  $('rhythmScore').dataset.phase=String(stage);
  set('rhythmStatus',rhythmElapsed===0?copy.rhythmReady:rhythmElapsed>=total?copy.rhythmDone:stage===1?copy.rhythmShort:stage>=0?copy.rhythmLong:rhythmElapsed<b?copy.rhythmBefore:copy.rhythmAfter);
}
function rhythmTick(now){
  if(!rhythmPlaying)return;
  if(!lastFrame)lastFrame=now;
  rhythmElapsed=Math.min(rhythmDuration(),rhythmElapsed+Math.min(80,now-lastFrame));lastFrame=now;
  renderBeat();
  if(rhythmElapsed>=rhythmDuration()){stopRhythm(false);return;}
  rhythmFrame=requestAnimationFrame(rhythmTick);
}
function renderRhythm(){
  const item=pivots[pivot], ids=[item.at-1,item.at,item.at+1];
  $('rhythmScore').innerHTML=ids.map((i,k)=>
    `${k?'<span class="rhythm-gap" aria-hidden="true">·</span>':''}<div class="rhythm-phrase${k===1?' center':''}"><p class="beat-line" lang="zh" data-read-style="verse" data-work="${work}">${[...rows[i].original].map((character,n)=>/\p{Script=Han}/u.test(character)?`<span data-character="${n}" data-phrase="${k}">${character}</span>`:character).join('')}</p><small>${L(k===1?copy.pivotCount:copy.rhythmCount)}</small><p class="beat-translation">${escapeHTML(L(rows[i].translation))}</p></div>`).join('');
  $('rhythmScore').style.setProperty('--pause-gap',pauseMs===250?'16px':'50px');
  $('rhythmScore').style.setProperty('--mobile-gap',pauseMs===250?'10px':'30px');
  $('pauseValue').textContent=Lab.lang==='zh'?`${(pauseMs/1000).toFixed(2)} 秒`:`${(pauseMs/1000).toFixed(2)} s`;
  set('pivotTitle',item.title);set('pivotReason',item.reason);set('pauseReason',pauseMs===250?copy.briefReason:copy.longReason);
  document.querySelectorAll('[data-pivot]').forEach(b=>{b.setAttribute('aria-pressed',String(+b.dataset.pivot===pivot));b.setAttribute('aria-label',`${rows[pivots[+b.dataset.pivot].at].original} ${L(rows[pivots[+b.dataset.pivot].at].translation)}`);});
  document.querySelectorAll('[data-pause]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pause===pauseMs)));
  set('playRhythm',rhythmPlaying?copy.pauseRhythm:rhythmElapsed>=rhythmDuration()?copy.replayRhythm:copy.playRhythm);
  $('playRhythm').setAttribute('aria-pressed',String(rhythmPlaying));renderBeat();
}
function sayOriginal(i){
  pauseWalk();stopRhythm(false);
  Lab.speak(rows[i].original,{lang:'zh',style:i===0?'wenyan':'verse',work});
}
function language(){
  renderWalk();renderRhythm();renderLens();
  markQuizLive();
  $('pivotTabs').setAttribute('aria-label',L(copy.shortLines));
  $('pauseChoices').setAttribute('aria-label',L(copy.pauseChoice));
  $('lensTabs').setAttribute('aria-label',L(copy.lensChoice));
  $('weatherDraft').placeholder=L(copy.draftPlaceholder);
  set('showExample',$('writingExample').hidden?copy.showExample:copy.hideExample);
}

buildText();
$('playWalk').addEventListener('click',()=>{
  if(playing)pauseWalk();else{if(position===rows.length-1)position=0;stopRhythm(false);startWalk();}
});
$('nextLine').addEventListener('click',()=>{pauseWalk();position=Math.min(rows.length-1,position+1);renderWalk();});
$('readingCursor').addEventListener('pointerdown',e=>{cursorCancelled=false;cursorDrag={id:e.pointerId,position,playing};});
$('readingCursor').addEventListener('pointerup',()=>{cursorDrag=null;});
function cancelCursor(){
  if(!cursorDrag)return;
  const before=cursorDrag;cursorDrag=null;cursorCancelled=true;
  pauseWalk();position=before.position;renderWalk();if(before.playing)startWalk();
}
$('readingCursor').addEventListener('pointercancel',cancelCursor);
$('readingCursor').addEventListener('lostpointercapture',cancelCursor);
$('readingCursor').addEventListener('keydown',e=>{if(e.key==='Escape'){cancelCursor();e.preventDefault();}else cursorCancelled=false;});
$('readingCursor').addEventListener('input',()=>{if(cursorCancelled){renderWalk();return;}pauseWalk();position=+$('readingCursor').value;renderWalk();});
$('resetWalk').addEventListener('click',()=>{pauseWalk();position=0;renderWalk();});
$('replayWalk').addEventListener('click',()=>{pauseWalk();stopRhythm(false);position=0;startWalk();});
$('speakLine').addEventListener('click',()=>sayOriginal(position));
$('hearPivot').addEventListener('click',()=>sayOriginal(pivots[pivot].at));
function startRhythm(){
  pauseWalk();
  if(rhythmElapsed>=rhythmDuration())rhythmElapsed=0;
  rhythmPlaying=true;lastFrame=0;renderRhythm();rhythmFrame=requestAnimationFrame(rhythmTick);
}
$('playRhythm').addEventListener('click',()=>{
  rhythmSeen=true;
  if(rhythmPlaying)stopRhythm(false);else startRhythm();
});
$('resetRhythm').addEventListener('click',()=>{stopRhythm(true);pivot=0;pauseMs=1000;renderRhythm();});
document.querySelectorAll('[data-pause]').forEach(b=>b.addEventListener('click',()=>{stopRhythm(true);pauseMs=+b.dataset.pause;renderRhythm();}));
$('compareWeather').addEventListener('click',()=>jumpAbove(position>=8?1:8,false));
$('replayEnding').addEventListener('click',()=>jumpAbove(8,true));
document.querySelectorAll('[data-lens]').forEach(b=>b.addEventListener('click',()=>{lens=b.dataset.lens;renderLens();}));
$('showExample').setAttribute('aria-expanded','false');$('showExample').setAttribute('aria-controls','writingExample');
$('showExample').addEventListener('click',()=>{const el=$('writingExample');el.hidden=!el.hidden;$('showExample').setAttribute('aria-expanded',String(!el.hidden));set('showExample',el.hidden?copy.showExample:copy.hideExample);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRhythm(false);scheduleWalk();});
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;scheduleWalk();},{threshold:.15}).observe($('landscape'));
new IntersectionObserver(entries=>{
  const entry=entries[0];
  if(!entry.isIntersecting)stopRhythm(false);
  else if(entry.intersectionRatio>=.35&&!rhythmSeen&&!reduced.matches&&!document.hidden){rhythmSeen=true;startRhythm();}
},{threshold:[0,.35]}).observe($('rhythmScore'));
reduced.addEventListener('change',()=>{if(reduced.matches){pauseWalk();stopRhythm(false);}});

Lab.quiz($('quiz'),bank,{count:bank.length});
function markQuizLive(){
  const counter=$('quiz').querySelector('.qtext small,.qtext > span[data-noread]');
  if(!counter)return;
  $('quiz').querySelector('.quiz-live')?.remove();
  counter.classList.add('quiz-live');counter.setAttribute('data-read-live','');counter.removeAttribute('data-noread');
  $('quiz').insertBefore(counter,$('quiz').querySelector('.qtext'));
}
markQuizLive();
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
  markQuizLive();
  const next=e.target.closest('.qnext');
  if(next||e.target.closest('.opt')){let el=$('quiz').querySelector(next?'.qtext':'.explain');if(next&&!el.textContent)el=$('quiz').querySelector('.quiz-live');el.tabIndex=-1;el.focus({preventScroll:!next});}
});

// Every fixed state is registered; changing numeric readouts and learner writing are excluded.
const normalized = s => plain(s).replace(/[\p{Extended_Pictographic}️▶Ⅱ→↗]/gu,' ').replace(/\s+/g,' ').trim();
const bilingual = items => items.flatMap(item=>[[normalized(item.en),'en'],[normalized(item.zh),'zh']]);
const fixed = [
  ...staticTexts,...Object.values(copy),...rows.flatMap(row=>[row.translation,row.note,row.evidence,...(row.sceneTranslation?[row.sceneTranslation]:[])]),
  ...pivots.flatMap(p=>[p.title,p.reason]),...bank.flatMap(q=>[q.q,...q.options,q.explain]),
  Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
  ...bank.map(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh))
];
Lab.readAll(()=>[
  ...bilingual(fixed),
  ...rows.flatMap((row,i)=>[[row.original,'zh',{style:i===0?'wenyan':'verse',work}],...(row.scene?[[row.scene,'zh',{style:'wenyan',work}]]:[])]),
  ['雨点敲窗人未归。稍等。门前积水映灯辉。','zh'],
  ['已而遂晴，故作此。','zh',{style:'wenyan',work:'定风波·小序'}],
  ...pivots.map(p=>[rows[p.at].original.replace(/[，？]/g,''),'zh'])
]);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(bilingual(bank.flatMap(q=>[q.q,...q.options,q.explain])));
}
Lab.onLang(language);
Lab.ready(()=>{language();if(!reduced.matches){playing=true;renderWalk();scheduleWalk();}});
})();
