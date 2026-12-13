(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L;
const clips = [];
function B(en,zh){
 clips.push([en,'en'],[zh,'zh']);
 return {en,zh};
}
const put = (id,words) => {$(id).textContent = L(words)};
const press = (button,on) => button.setAttribute('aria-pressed',String(on));
const style={style:'verse',work:'无题'};
document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('.verse').forEach(el=>{
 if(el.textContent) clips.push([el.textContent.trim().replace(/\s+/g,' '),'zh',el.dataset.readStyle?style:undefined]);
});
const unit = B('Georgia 7.T.T.4 · Chinese Language Arts, Grade 9, Vol. 1, Unit 6 · Poetry recitation','佐治亚州 7.T.T.4 · 统编语文九年级上册第六单元 · 课外古诗词诵读');
const painting = $('painting');
const choices = [...document.querySelectorAll('.choices')];
const scenes = [...painting.querySelectorAll('.scene')];
const tokens = [$('dawnToken'),$('nightToken')];
tokens.forEach(el=>el.innerHTML=$('token').innerHTML);
function scatter(host,shape,x,y,delay){
 const group = document.createElementNS('http://www.w3.org/2000/svg','g');
 group.setAttribute('transform','translate('+x+' '+y+')');
 group.innerHTML='<use href="#'+shape+'" style="animation-delay:-'+delay+'s"/>';
 $(host).append(group);
}
for(let i=0;i<9;i++) scatter('petals','petal',15+i*49,0,i*1.83);
for(let i=0;i<24;i++) scatter('stars','star',554+(i*137)%502,10+(i*37)%121,i*.79);

const labels = {
 scene:B('A bluebird between a bronze mirror at dawn and a moonlit scroll.','青鸟在晨光里的铜镜和月下的书卷之间。'),
 pause:B('Pause','暂停'), resume:B('Resume','继续'),
 split:B('Try I → you','先我后你'), same:B('Try you → you','两句都用你'),
 levels:[B('Blanks','留空'),B('Brackets','补主语'),B('Freer','意译')],
 hints:[
  B('Slide right or tap a scene to add “I” or “you” to the line.','向右滑，或点一下画面，给诗句补上“我”或“你”。'),
  B('Brackets mark the missing subjects. Slide left to hide them, or right for a freer translation.','方括号标出补入的主语。向左滑可留空，向右滑看意译。'),
  B('A freer translation turns changing hair into a sign of time passing. The poem gives no age.','意译把“云鬓改”读成时光流逝的痕迹。原诗没交代年龄。')
 ]
};
const dawn = [
 [B('At dawn, ___ look in the mirror, fearing only a change in cloudlike hair.','清晨，___ 照镜，只愁如云的鬓发变了样。')],
 [B('At dawn [I] look in the mirror, fearing only a change in my cloudlike hair.','清晨，［我］照镜，只愁如云的鬓发变了样。'),
  B('At dawn [you] look in the mirror, fearing only a change in your cloudlike hair.','清晨，［你］照镜，只愁如云的鬓发变了样。')],
 [B('In the morning mirror, I fear only the years showing in my hair.','晨光里，我对镜梳妆，只怕岁月染上鬓角。'),
  B('In the morning mirror, you fear only the years showing in your hair.','晨光里，你对镜梳妆，只怕岁月染上鬓角。')]
];
const night = [
 [B('Reciting at night, ___ probably feel the chill of moonlight.','夜里吟诗，___ 想来会觉得月光清冷。')],
 [B('Reciting tonight, [I] will probably feel the chill of moonlight.','今夜吟诗，［我］大概会觉得月光清冷。'),
  B('Reciting at night, [you] probably feel the chill of moonlight.','夜里吟诗，［你］想来会觉得月光清冷。')],
 [B('Tonight, as I recite, I’ll probably feel a chill in the moonlight.','今晚吟诗时，我大概会觉得月光清冷。'),
  B('Tonight as you recite, I imagine you feeling the chill of moonlight.','你今晚吟诗时，想来也觉得月光清冷。')]
];
const readings = [
 [B('I → I · One voice looks ahead','我 → 我 · 想象自己的夜晚'),
  B('To explain 应, imagine predicting your own feelings tonight. The lines never say that night is still ahead.','要读通“应”，可以设想“我”在预想今晚的感受。但诗里没说夜晚还没到。')],
 [B('I → you · Guessing how the other person feels at night','我 → 你 · 猜对方夜里的感受'),
  B('I can see my own hair. I can only guess how you feel. 应 supports that turn, though no pronoun marks it.','我看得见自己的鬓发，却只能猜你的感受。“应”能提示这次转换，诗中却没有明写人称。')],
 [B('You → I · Guessing how the speaker feels at night','你 → 我 · 猜自己夜里的感受'),
  B('This switches people and makes the speaker guess a personal feeling. Perhaps the speaker is picturing tonight in advance.','这里既换了人，又得解释为何要猜自己的感觉。可以设想“我”在预想今夜。')],
 [B('You → you · A whole day imagined','你 → 你 · 想象远方的一天'),
  B('Dawn and night mark two times in the same person’s day. 应 shows the speaker is guessing how that person feels. Keeping “you” twice avoids assuming a switch.','“晓”和“夜”写同一个人的一天。“应”表明诗人在猜对方的感受。两句都补“你”，就不必另猜何处换了人。')]
];
const omitted=[
 B('Two open spaces','两处留白'),
 B('晓 tells us when. 镜 tells us what happens. Neither word tells us who looks. The poem also leaves out who recites at night.','“晓”写时间，“镜”写动作。谁在照镜，诗里没说。诗里也没说谁在“夜吟”。')
];
const sceneNames=[
 [B('Mirror · Switch to “I”','铜镜，换成我照镜'),B('Mirror · Switch to “you”','铜镜，换成你照镜')],
 [B('Moon · Switch to “I”','月亮，换成我夜吟'),B('Moon · Switch to “you”','月亮，换成你夜吟')]
];
const subjects=[B('[I]','［我］'),B('[you]','［你］'),'＿＿'];
let cast = [0,1], paused = false;
function renderWindows(){
 const level = +$('lens').value;
 const reading = level ? readings[cast[0]*2+cast[1]] : omitted;
 choices.forEach((group,i)=>{
  [...group.children].forEach((button,k)=>{
   press(button,level>0 && k===cast[i]);
   button.setAttribute('aria-label',L(groupNames[i][k]));
  });
  tokens[i].setAttribute('class',cast[i]?'distant':'local');
  scenes[i].setAttribute('aria-label',L(sceneNames[i][1-cast[i]]));
  const who=i?'whoNight':'whoDawn';
  $(who).lang=Lab.lang;
  put(who,subjects[level?cast[i]:2]);
 });
 painting.classList.toggle('bare',level===0);
 painting.classList.toggle('paused',paused);
 painting.setAttribute('aria-label',L(labels.scene)+' '+L(reading[0]));
 put('pause',paused?labels.resume:labels.pause);
 put('compare',level && cast[0]===1&&cast[1]===1?labels.split:labels.same);
 put('morning',dawn[level][level?cast[0]:0]);
 put('evening',night[level][level?cast[1]:0]);
 put('level',labels.levels[level]);
 $('lens').setAttribute('aria-valuetext',L(labels.levels[level]));
 put('casting',reading[0]);
 put('evidence',reading[1]);
 put('lensNote',labels.hints[level]);
}
const groupNames = [
 [B('I look in the mirror','我照镜'),B('You look in the mirror','你照镜')],
 [B('I recite at night','我夜吟'),B('You recite at night','你夜吟')]
];
function place(i,k){
 cast[i]=k;
 if(+$('lens').value===0) $('lens').value=1;
 renderWindows();
}
choices.forEach((group,i)=>{
 [...group.children].forEach((b,k)=>b.onclick=()=>place(i,k));
 scenes[i].onclick=()=>place(i,1-cast[i]);
});
const lens=$('lens');
let drag=null;
lens.oninput=renderWindows;
lens.onpointerdown=e=>{
 if(!e.isPrimary || e.button!==0) return;
 drag={id:e.pointerId,value:lens.value};
 lens.setPointerCapture(e.pointerId);
};
function cancelDrag(e){
 if(!drag || (e.pointerId!=null && drag.id!==e.pointerId))return;
 lens.value=drag.value;
 drag=null;
 renderWindows();
}
lens.onpointerup=e=>{if(drag?.id===e.pointerId) drag=null};
lens.onpointercancel=lens.onlostpointercapture=cancelDrag;
window.addEventListener('blur',cancelDrag);
$('compare').onclick=()=>{
 cast=+lens.value && cast[0]===1&&cast[1]===1?[0,1]:[1,1];
 if(+$('lens').value===0) $('lens').value=1;
 renderWindows();
};
$('pause').onclick=()=>{paused=!paused;renderWindows()};
function restart(freeze){
 drag=null;cast=[0,1];lens.value=1;paused=freeze;
 renderWindows();
 painting.getAnimations({subtree:true}).forEach(a=>{a.currentTime=0});
}
$('reset').onclick=()=>restart(true);
$('replay').onclick=()=>restart(false);

const versions=[
 {
  title:B('Original · A possibility','原诗 · 推想'),line:'夜吟应觉月光寒',
  gloss:B('As you recite at night, you probably feel the chill of moonlight.','你夜里吟诗，想来会觉得月光清冷。'),
  errand:B('A request for news','托青鸟去问候'),
  request:B('“Please see how they’re doing tonight.” The dotted path echoes the uncertainty in 应.','“劳烦你去看看，那人今夜过得怎样。”虚线表示“应”字里的不确定。')
 },
 {
  title:B('Trial rewrite · A firm claim','试改 · 说得肯定'),line:'夜吟定觉月光寒',
  gloss:B('As you recite at night, you certainly feel the chill of moonlight.','你夜里吟诗，一定会觉得月光清冷。'),
  errand:B('A word of comfort','托青鸟去安慰'),
  request:B('“Please tell them to keep warm.” The solid path shows how sure 定 sounds. A visit can still bring comfort.','“劳烦你告诉那人，夜里别着凉。”实线表示“定”字里的把握。青鸟仍可捎去关心。')
 }
];
const route=document.querySelector('.route');
const messenger=route.querySelector('svg');
messenger.innerHTML=$('courier').innerHTML;
const flight=[
 B('Press “Send the bird” to watch it follow the path.','点“送青鸟出发”，看它沿线飞过去。'),
 B('The bird sets out in our story. The poem ends before any reply.','画里的青鸟出发了。诗写到托付就停了，没有回音。')
];
let version=0, sent=false;
const again=B('Send again','再飞一次'), send=B('Send the bird','送青鸟出发');
function letter(){
 const v=versions[version];
 put('version',v.title);put('trialGloss',v.gloss);
 const mark=document.createElement('mark');
 mark.textContent=v.line[2];
 $('trialLine').replaceChildren(v.line.slice(0,2),mark,v.line.slice(3));
 put('errand',v.errand);put('request',v.request);
 press($('original'),!version);press($('trial'),!!version);
 route.classList.toggle('sure',!!version);
 route.classList.toggle('sent',sent);
 put('flight',flight[+sent]);
 put('send',sent?again:send);
}
['original','trial'].forEach((id,i)=>$(id).onclick=()=>{
 version=i;sent=false;letter();
});
$('send').onclick=()=>{
 route.classList.remove('sent');
 void route.offsetWidth;
 sent=true;letter();
};

const poem=[
 {
  title:B('Opening','首联'),move:B('Two meanings of 难 in the first couplet','“难”在首联里的两层意思'),
  lines:['相见时难别亦难，','东风无力百花残。'],
  sound:'xiāng jiàn shí nán bié yì nán\ndōng fēng wú lì bǎi huā cán',
  words:B('亦 means “also.” The east wind is the spring wind. 残 means fading.','亦，也是。东风，春风。残，凋零。'),
  modern:'见上一面不容易，分别时又难舍难分。春风已无力，百花纷纷凋零。',
  english:'Hard to meet, and hard to part. The east wind weakens. A hundred flowers fade.',
  why:B('The first 难 suggests rare chances to meet. The second hurts. The fading flowers in late spring add to the sadness of parting.','第一个“难”说相见不易。第二个“难”写分别时的痛苦。百花凋零的暮春景色，衬出惜别的心情。')
 },
 {
  title:B('Second pair','颔联'),move:B('How the silkworm and candle show longing','春蚕和蜡烛怎样写相思'),
  lines:['春蚕到死丝方尽，','蜡炬成灰泪始干。'],
  sound:'chūn cán dào sǐ sī fāng jìn\nlà jù chéng huī lèi shǐ gān',
  words:B('蜡炬 is a candle. Its “tears” are drops of wax. 方 and 始 both mean “only then.”','蜡炬，蜡烛。泪，烛泪，指流下的蜡油。方、始，都是“才”。'),
  modern:'春蚕到死才吐尽丝，蜡烛燃成灰才流干泪。',
  english:'Only in death does the spring silkworm’s thread end. Only in ashes do the candle’s tears dry.',
  why:B('丝 echoes 思, longing. “Tears” gives the candle a human sorrow. Both images stretch longing to the very end.','“丝”谐音“思”，“泪”让蜡烛也像人一样伤心。两个比喻都把相思写到了生命的尽头。')
 },
 {
  title:B('Third pair','颈联'),move:B('Looking across the distance','从对方落笔'),
  lines:['晓镜但愁云鬓改，','夜吟应觉月光寒。'],
  sound:'xiǎo jìng dàn chóu yún bìn gǎi\nyè yín yīng jué yuè guāng hán',
  words:B('晓镜 means looking in a mirror at dawn. 云鬓 is thick hair at the temples. 吟 means “recite.” 但 means “only.” 应 suggests a guess.','晓镜，清晨照镜。云鬓，如云的浓密鬓发。吟，吟咏。但，只。应，想来。'),
  modern:'你清早照镜，只愁如云的鬓发变了样。你夜里吟诗，想来会觉得月光清冷。',
  english:'At dawn you look in the mirror, fearing only a change in your cloudlike hair. Reciting at night, you probably feel the chill of moonlight.',
  why:B('This version adds “you” twice. Try “I” and “my” in the first line. Then the mirror is here, while the night scene is imagined elsewhere.','这版两句都补“你”。也可以把上句的“你”换成“我”。这样，清晨写自己眼前事，深夜写想象中的对方。')
 },
 {
  title:B('Last pair','尾联'),move:B('Near in words, hard to reach','说是近，却要托青鸟'),
  lines:['蓬山此去无多路，','青鸟殷勤为探看。'],
  sound:'péng shān cǐ qù wú duō lù\nqīng niǎo yīn qín wèi tàn kān',
  words:B('蓬山 is Mount Penglai, a mythical home of immortals. 殷勤 suggests care. 为 means “on behalf of.” 探看 means “visit.”','蓬山，即蓬莱山，传说中的海上仙山。殷勤，恳切而周到。为，替。探看，探望。'),
  modern:'从这里去蓬山没有多远。青鸟啊，请费心替我去探望那个人。',
  english:'Mount Penglai is no great distance from here. Bluebird, please go and look in on my loved one.',
  why:B('The mountain stands for the beloved’s home. The speaker says it’s close, yet needs a mythical messenger. We never hear a reply.','蓬山借指所思之人的住处。嘴上说“无多路”，却要托神鸟去探望。诗到这里停住，没有回音。')
 }
];
let current=0;
const pairButtons=poem.map((p,i)=>{
 const button=document.createElement('button');
 button.dataset.part=i;
 p.lines.forEach(line=>{
  const span=document.createElement('span');span.lang='zh';span.textContent=line;button.append(span);
 });
 button.onclick=()=>select(i);
 $('poem').append(button);
 const row=document.createElement('div');row.className='parallel';
 for(const [lang,copy] of [['zh',p.modern],['en',p.english]]){
  const para=document.createElement('p');para.lang=lang;para.textContent=copy;row.append(para);
 }
 $('parallel').append(row);
 return button;
});
const whole=poem.flatMap(p=>p.lines).join('');
const audioError=B('No audio here. Follow the sound guide or open the CNR reading below.','暂时听不到声音。可以看拼音，或打开下方的央广示范诵读。');
const listening=B('Reading the selected couplet…','正在朗读所选的一联……');
const reciting=B('Reading the whole poem…','正在朗读全诗……');
const finished=B('Reading complete.','朗读完毕。');
const stopped=B('Reading stopped.','已停止朗读。');
let audioRun=0;
function stop(){
 audioRun++;Lab.stopSpeech();put('audioStatus','');
}
function play(text){
 stop();
 const run=audioRun;
 put('audioStatus',text===whole?reciting:listening);
 const finish=ok=>{
  if(run!==audioRun)return;
  audioRun++;
  put('audioStatus',Lab.speechHalted()?stopped:ok?finished:audioError);
 };
 try{
  Lab.unhalt();
  const player=Lab.speak(text,{lang:'zh',rate:.86,onend:finish});
  if(!player)finish(false);
  else Lab.whenSpoken().then(()=>finish(false));
 }catch{finish(false)}
}
function select(i){
 stop();current=(i+4)%4;
 const p=poem[current];
 pairButtons.forEach((b,k)=>{
  press(b,k===current);b.setAttribute('aria-label',L(poem[k].title)+' · '+poem[k].lines.join(''));
 });
 put('part',p.title);put('turn',p.move);
 // The shared reader otherwise treats romanized verse as English.
 $('sound').dataset.readPara=JSON.stringify([p.lines.join('')]);
 for(const key of ['sound','words','modern','english','why'])put(key,p[key]);
}
$('prev').onclick=()=>select(current-1);
$('next').onclick=()=>select(current+1);
$('hear').onclick=()=>play(poem[current].lines.join(''));
$('recite').onclick=()=>play(whole);
$('stop').onclick=()=>{stop();put('audioStatus',stopped)};
const photoAlt=B('Bronze mirror with a patterned back, two parrots and flowers.','铜镜背面饰有鹦鹉和花纹。');
const details=[
 B('Find the two parrots facing each other. Tap anywhere on the mirror to magnify that spot.','找找相对的两只鹦鹉。点镜背上的任意一处，放大那里的纹饰。'),
 B('Trace the curved feathers. Use the arrow keys to explore. Tap the mirror again to zoom out.','沿着弯曲的羽毛细看。用方向键移动视野，再点镜背还原。')
];
const zoomName=[B('Magnify the mirror','放大镜背'),B('Show the whole mirror','还原整面镜背')];
let close=false;
function center(x=50,y=40){
 const clamp=v=>Math.max(0,Math.min(100,v));
 $('mirrorPhoto').style.transformOrigin=clamp(x)+'% '+clamp(y)+'%';
}
function photo(){
 $('mirrorPhoto').alt=L(photoAlt);
 $('inspect').setAttribute('aria-label',L(zoomName[+close]));
 $('artifact').classList.toggle('close',close);
 press($('full'),!close);press($('zoom'),close);
 put('detail',details[+close]);
}
$('full').onclick=()=>{close=false;photo()};
$('zoom').onclick=e=>{
 center();close=true;photo();
 if(e.detail===0)$('inspect').focus();
};
$('inspect').onclick=e=>{
 if(!close){
  const r=e.currentTarget.getBoundingClientRect();
  if(e.detail)center(200*(e.clientX-r.left)/r.width-50,200*(e.clientY-r.top)/r.height-50);
  else center();
 }
 close=!close;photo();
};
$('inspect').onkeydown=e=>{
 if(!close)return;
 if(e.key==='Escape'){close=false;photo();return}
 const move={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}[e.key];
 if(!move)return;
 e.preventDefault();
 const [x,y]=$('mirrorPhoto').style.transformOrigin.split(' ').map(parseFloat);
 center(x+move[0],y+move[1]);
};
function noPhoto(){
 $('missing').hidden=false;
 for(const id of ['inspect','full','zoom','detail'])$(id).hidden=true;
}
$('mirrorPhoto').onerror=noPhoto;
if($('mirrorPhoto').complete&&!$('mirrorPhoto').naturalWidth)noPhoto();
const banner=B('Who Looks in the Mirror and Who Recites in Untitled?','《无题》里谁照镜，谁吟诗？');
Lab.onLang(()=>{
 renderWindows();letter();select(current);photo();
 document.querySelector('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
 const subject=document.querySelector('.lab-nav .crumb a');
 if(subject)subject.setAttribute('aria-label',subject.querySelector('span').textContent);
 document.title=L(banner)+' · '+L(Lab.UI.home);
 const footer=document.querySelector('.lab-footer p');
 if(footer)footer.textContent=L(unit);
});

const quiz=[
 [
  B('How does the poem move from the first pair to the last?','从首联到尾联，诗意怎样展开？'),
  B('Parting, lasting longing, dawn and night, a request','惜别、相思不尽、晓镜夜吟、托鸟探望'),
  B('Parting, a visit, a reply, a reunion','惜别、探访、回信、重逢'),
  B('A request, a journey, a meeting, parting','托付、远行、相见、惜别'),
  B('The fading flowers lead to silk and wax. After two distant scenes, the speaker appeals to a bird.','花残之后是春蚕和蜡炬。写过清晨与深夜，最后才托青鸟去探望。')
 ],
 [
  B('What stays unspoken in 晓镜 and 夜吟?','“晓镜”和“夜吟”都省去了什么？'),
  B('Who performs each action','各自的主语'),
  B('When each action happens','动作发生的时间'),
  B('What each person does','具体做的事'),
  B('晓 and 夜 give the times. 镜 and 吟 give the actions. The reader supplies the subjects.','“晓”和“夜”写时间，“镜”和“吟”写动作。谁做这些事，要读者自己推想。')
 ],
 [
  B('What does 但 add to the mirror scene?','“但愁云鬓改”的“但”怎样理解？'),
  B('Only one worry fills the moment.','只为这一件事发愁。'),
  B('A second worry follows.','接着又多了一件愁事。'),
  B('The worry has just ended.','这件愁事刚刚过去。'),
  B('Here 但 means “only.” It draws all our attention to the changing hair.','这里的“但”是“只”，把愁绪集中到“云鬓改”上。')
 ],
 [
  B('Which translation keeps the force of 应觉?','哪种译法保留了“应觉”的语气？'),
  B('You probably feel the chill.','想来你会觉得清冷。'),
  B('I saw you shiver.','我亲眼见你打寒战。'),
  B('You ought to feel cold.','你理应感到寒冷。'),
  B('应 marks a guess here. The speaker neither reports a sight nor gives an instruction.','“应”表示推测。诗中没有说亲眼见到，也没有要求对方怎样做。')
 ],
 [
  B('Why might a translator choose “you” twice?','把颈联两句都译成“你”，有什么依据？'),
  B('The paired times fit one person’s day without a subject change.','“晓”和“夜”可写同一人的一天，无须假设换人。'),
  B('The original says “you” in both lines.','原文两句都明写了“你”。'),
  B('The bird reports seeing the same person twice.','青鸟回报说两次见到同一个人。'),
  B('The parallel lines support this reading. “I” then “you” is possible if 应 signals a turn.','对仗支持这种读法。若把“应”看成视角转变的提示，也可先补“我”再补“你”。')
 ],
 [
  B('What does the bluebird allusion do?','青鸟的典故起什么作用？'),
  B('The speaker asks the legendary bird to visit the person they miss.','诗人借用青鸟的典故，托它探望思念的人。'),
  B('It tells us who owned the mirror.','交代铜镜的主人。'),
  B('It proves the journey was short.','证明路途一定很短。'),
  B('The legendary bird can cross a distance the speaker cannot. The myth supplies no travel record.','说话人难以亲往，只好托神话中的使者。典故不能证明真实路程。')
 ],
 [
  B('What is the speaker asking in 为探看?','“为探看”托青鸟做什么？'),
  B('Go and visit someone for me.','替我去探望对方。'),
  B('Guard the mountain for me.','替我看守仙山。'),
  B('Tell me what you saw yesterday.','告诉我昨天的见闻。'),
  B('为 (wèi) means “on my behalf.” 探看 is a visit still being requested.','“为”读 wèi，是“替”的意思。“探看”指探望。这里是托付，还没有结果。')
 ],
 [
  B('What changes if a translator writes “thread” for 丝 without a note?','把“丝”直译成英文的“线”，又不加注，会漏掉什么？'),
  B('The echo of 思, longing','“丝”与“思”的谐音'),
  B('The image of a thin strand','细丝的形象'),
  B('The change from dawn to night','从清晨到夜晚的变化'),
  B('The image survives. English “thread” and “longing” lose the shared sound sī.','细丝的形象还在。两个英文词读音不同，读者容易错过谐音双关。')
 ]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next && !(e.detail===0&&e.target.closest('.opt')))return;
 const focus=$('quiz').querySelector(next?'.qtext':'.feedback');
 focus.tabIndex=-1;focus.focus();
});

// Include the texts behind controls and folded readings in the audio inventory.
for(const td of document.querySelectorAll('.couplet td:not([id])'))clips.push([td.textContent,'zh']);
for(const p of poem){
 clips.push([p.modern,'zh'],[p.english,'en'],[p.sound.replace('\n',' '),'zh']);
 for(const line of [...p.lines,p.lines.join('')])clips.push([line,'zh',style]);
 B(p.title.en+' · '+p.lines.join(''),p.title.zh+' · '+p.lines.join(''));
}
clips.push([whole,'zh',style],[versions[0].line,'zh',style],[versions[1].line,'zh']);
const spokenLabel=t=>t.replace(/[✅❌▶↺]/gu,'').trim();
for(const q of bank) B(spokenLabel(Lab.UI.wrong.en+q.options[0].en),spokenLabel(Lab.UI.wrong.zh+q.options[0].zh));
for(const label of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(spokenLabel(label.en),spokenLabel(label.zh));
Lab.readAll(()=>clips);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flat().flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
})();

