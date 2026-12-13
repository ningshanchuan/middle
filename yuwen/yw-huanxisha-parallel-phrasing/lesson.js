(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = sel => [...document.querySelectorAll(sel)];
const B = (en,zh) => ({en,zh}), L = Lab.L;
const set = (id,text) => { $(id).textContent=L(text); };
const pressed = (b,on) => b.setAttribute('aria-pressed',String(on));
const staticTexts = all('header [data-zh],main [data-zh]').map(n=>B(n.textContent,n.dataset.zh));
const style={style:'verse',work:'浣溪沙·漠漠轻寒上小楼'};
const lines=[
 ['漠漠轻寒上小楼，','mò mò qīng hán shàng xiǎo lóu',
  B('A slight chill spreads through the upper floor.','微微的凉意漫上小楼。'),
  B('Upstairs · A touch of cold','小楼 · 触到微寒'),
  B('漠漠 suggests something spreading all around. 轻寒 is just a slight chill.','“漠漠”写寒意弥漫的样子。“轻寒”是微微的凉意。'),
  B('Try reading “the slight chill” as the subject of 上, the verb that describes it spreading upstairs.','把“轻寒”当作“上”的主语来读，看看凉意是怎样到了楼上的。')],
 ['晓阴无赖似穷秋。','xiǎo yīn wú lài sì qióng qiū',
  B('This dreary dawn feels like the last days of autumn.','清晨阴沉得叫人心烦，仿佛已到深秋。'),
  B('At dawn · A hint of autumn','清晨 · 恍如秋末'),
  B('晓阴 is an overcast morning. 无赖 makes that gloom sound tiresome. 穷秋 means the very end of autumn.','“晓阴”是清晨的阴天。“无赖”说这阴沉的天色惹人厌烦。“穷秋”指秋末。'),
  B('似 means “like.” It leaves room for spring weather to feel like late autumn.','“似”是“像”。春晨也会冷得像深秋。一个“似”字，把眼前时节和心中感受分开了。')],
 ['淡烟流水画屏幽。','dàn yān liú shuǐ huà píng yōu',
  B('On the painted screen, mist hangs over a quiet stream.','屏风上薄烟笼着流水，画境清幽。'),
  B('Indoors · A painted landscape','室内 · 画中山水'),
  B('A 画屏 is a decorated room divider. 幽 suggests a deep quiet.','“画屏”是绘有图画的屏风，能隔开室内空间。“幽”写画境的清静深远。'),
  B('At first the stream seems real. In this reading, characters five and six, 画屏, tell us that it is on a painted screen.','读到“流水”，容易以为真能听见水声。按这种读法，第五、六字“画屏”点明水是在画里。')],
 ['自在飞花轻似梦，','zì zài fēi huā qīng sì mèng',
  B('Petals drift free, light as a dream.','花瓣自在飘飞，轻得像梦。'),
  B('Outside · Drifting petals','帘外 · 飘飞的花瓣'),
  B('自在 describes how the petals float. 轻 tells us what petals and dreams share.','“自在”写飞花飘舞时无拘无束。“轻”点出飞花和梦的相似之处。'),
  B('Read 飞花 as a unit. The last three characters compare the lightness of the drifting petals to a dream.','把“飞花”连起来读。“轻似梦”写花瓣飘得轻，比作梦。')],
 ['无边丝雨细如愁。','wú biān sī yǔ xì rú chóu',
  B('Threads of rain stretch on, fine as sorrow.','雨丝无边无际，细得像愁。'),
  B('Outside · Fine rain','帘外 · 细雨'),
  B('丝雨 is rain like silk threads. 无边 stretches it across the view. 细 brings us close to one strand.','“丝雨”是细得像丝的雨。“无边”把雨铺满眼前。“细”又把目光引到一根雨丝上。'),
  B('A light drizzle can be hard to notice, yet it can fill the sky. The poet compares the rain to a quiet sadness that lingers.','细雨不易察觉，却下得无边无际。词人把丝雨比作挥之不去的淡淡愁绪。')],
 ['宝帘闲挂小银钩。','bǎo lián xián guà xiǎo yín gōu',
  B('A jeweled curtain hangs idly on a tiny silver hook.','华美的帘子闲闲地挂在小银钩上。'),
  B('Inside · The curtain and the silver hook','室内 · 帘子和银钩'),
  B('宝帘 is a fine curtain. 闲 describes how the curtain hangs loosely.','“宝帘”指华美的帘子。“闲”修饰“挂”，写帘子松松地垂着。'),
  B('The first two lines of the stanza describe falling petals and fine rain. The last one describes the hanging curtain. You might picture someone lingering by the curtain. The poem leaves the reason open.','前两句写飞花和细雨，末句写垂着的帘子。可以把这句读成有人在帘边停留，词中没有交代缘由。')]
];
const pairs=[
 [B('Description','修饰语'),B('自在 means “free.” 无边 means “boundless.” Both describe the image that follows.','“自在”写花飘得自由，“无边”写雨铺得远。像这样描述景物的词，叫修饰语。')],
 [B('Image','景物'),B('飞花 and 丝雨 are the things we see. Keep each pair of characters together so the image stays whole.','“飞花”对“丝雨”，都是眼前的景物。把这两个双音节词各自连读，画面就清楚了。')],
 [B('Shared quality','相似点'),B('轻 and 细 sit in fifth place. One gives petals and dreams their lightness. The other makes rain and sorrow equally fine.','“轻”和“细”都在第五字。“轻”把飞花和梦连起来，“细”把丝雨和愁连起来。')],
 [B('Comparison','比喻'),B('似 and 如 both mean “like.” The poet compares petals to a dream and rain to sorrow.','“似梦”对“如愁”。“似”和“如”都表示“像”。词人把飞花比作梦，把丝雨比作愁。')]
];
// The translations follow natural word order. Match by meaning, not position.
const echoes=[
 [B('drift free','自在飘飞'),B('Petals','花瓣'),B('light','轻'),B('as a dream','像梦')],
 [B('stretch on','无边无际'),B('Threads of rain','雨丝'),B('fine','细'),B('as sorrow','像愁')]
];
const reasons=[
 B('Each line runs through all seven characters. The voice adds no internal break to point out the matching parts.','每句七字一气读完。句内不另加停顿，相对的词组就不容易单独听出来。'),
 B('A break after 自在 and 无边 puts the descriptions first. Each image then flows into its comparison.','“自在”和“无边”后稍停，先突出修饰语。后五字把景物和比喻一气连起来。'),
 B('Keep each description with its image. Pause after 飞花 and 丝雨. The last three characters answer how light or how fine.','修饰语和景物一口气读完。在“飞花”和“丝雨”后停，后三字回答有多轻、多细。'),
 B('自在 and 无边 get a beat of their own. 飞花 and 丝雨 follow together in the next beat. Each comparison gets three characters.','“自在”和“无边”各占一拍。“飞花”和“丝雨”各占下一拍。末三字连读，托出两个比喻。'),
 B('Read all the way to 轻 and 细. The pause delays the surprising endings, 似梦 and 如愁.','一直读到“轻”和“细”再停。先说清景物的特点，稍后才揭开“似梦”和“如愁”。'),
 B('Start with each description. Read 飞花轻 and 丝雨细 as tiny statements. Then add the comparisons.','先读修饰语。再把“飞花轻”和“丝雨细”各读成一句小小的判断。最后补上比喻。'),
 B('Keep the first four characters together. Two close pauses let 轻 and 细 stand alone. Try giving each a little space.','前四字连读。紧接着的两处停顿，单独托出了“轻”和“细”。试着把这两个字读舒展些。'),
 B('Four short groups reveal every match. The fifth character stands alone. Too many breaks can make the flow feel choppy.','四组一一相对，第五字也单独成拍。对应关系听得清楚，停得太久也容易读碎。')
];
const copy={
 pause:B('Pause petals & rain','暂停花雨'),resume:B('Resume petals & rain','继续花雨'),
 hear:B('Hear pauses','听停顿'),trace:B('Watch beats','看节奏'),stop:B('Stop','停止'),sample:B('Hear this version','听这版示范'),
 whole:B('Hear all six','听全词'),silent:B('Voice unavailable. Follow the highlights or use the Guwendao link below.','当前无法播放语音。可以跟着亮起的字读，也可打开下方的古文岛链接。'),
 wall:B('The round gate frames a path. Slide toward the trees and watch the edges of the wall.','圆圆的门洞框住一条小路。把镜头推近树丛，留意白墙的边缘。'),
 middle:B('The path grows wider in the picture. How much of the curved wall can you still see?','画面里的小路变宽了。留意起伏的墙头还剩下多少。'),
 path:B('Now the path draws the eye. Pull back to see its frame again. In the poem, the tiny hook brings the curtain back into view.','目光落在小路上。拉远镜头，门框又显出来了。词里的小银钩也让人重新留意眼前的帘子。'),
 split:B('Mark the shared pattern','标出相同的句式'),plain:B('Read without marks','去掉标记'),
 exampleA:B('Example · I kept 自在飞花 and 无边丝雨 together. I paused before 轻 and 细 so each comparison had room.','示例　我把“自在飞花”和“无边丝雨”各连成一组。在“轻”和“细”前停一停，让人听清后面的比喻。'),
 exampleB:B('Example · I paused after 自在 and 无边, then again after 飞花 and 丝雨. This made it easier to hear 飞花 and 丝雨 as separate phrases.','示例　我在“自在”和“无边”后稍停，再停在“飞花”和“丝雨”后。这样读，“飞花”和“丝雨”都能单独听清。'),
 record:B('Record','录音'),waiting:B('Cancel request','取消请求'),finish:B('Finish recording','结束录音'),listen:B('Play take','回听录音'),
 denied:B('Recording is unavailable. Read the lines aloud and jot down where you paused.','当前无法录音。试着读出声，再记下停顿的位置。'),
 active:B('Recording in this tab…','正在本页录音……'),ready:B('Take ready. Delete it to make a new one.','录音已就绪。删除后可以重录。'),
 playing:B('Playing your recording…','正在回听录音……'),saving:B('Finishing your take…','正在整理录音……'),
 retry:B('Retry playback','重试回放'),
 cancelled:B('Request cancelled. You can try again.','已取消请求，可以重试。'),deleted:B('Recording deleted.','录音已删除。'),
 failed:B('This browser could not play the take. Try reading along with the marks.','浏览器无法回放录音。试着按标记读一遍。'),
 alt:B('A round opening in a white garden wall frames a path among trees.','园林白墙上的月洞门框住一条林间小路。')
};
const starts=[0,2,4,5,7];
const pairWords=starts.slice(0,-1).map((a,i)=>[3,4].map(n=>lines[n][0].slice(a,starts[i+1])));
const labels=pairWords.slice(0,-1).map(([a,b])=>B('Pause after '+a+' and '+b,'在“'+a+'”和“'+b+'”后停顿'));
const rows=all('.verse'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let mask=3, focus=1, line=2, still=false, cycle=0, demo=0, playing='', seq=0, timer=0, split=false;
const glyphs=(n,a=0,b=7)=>Array.from(lines[n][0].slice(a,b),(ch,k)=>'<ruby>'+ch+'<rt class="py" aria-hidden="true">'+lines[n][1].split(' ')[k+a]+'</rt></ruby>').join('');
const chunks=m=>starts.slice(0,-1).reduce((out,a,k)=>{
 if(!k || (m & (1<<(k-1))))out.push([]);
 out.at(-1).push(k);return out;
},[]);
const words=(n,g)=>lines[n][0].slice(starts[g[0]],starts[g.at(-1)+1]);
function create(){
 for(let i=0;i<17;i++){
  const petal=document.createElement('i');
  petal.style.cssText='left:'+([7,12,20,73,84,25,79,14,33,3,89,19,62,28,80,8,21][i])+'%;animation-duration:'+(8+i%6)+'s;animation-delay:-'+(i*3.37)+'s;scale:'+(0.5+i%6*.15);
  document.querySelector('.petals').append(petal);
 }
 rows.forEach((row,r)=>pairWords.forEach((p,k)=>{
  const b=document.createElement('button'); b.className='piece';
  b.innerHTML='<span lang="zh">'+glyphs(3+r,starts[k],starts[k+1])+'</span>';
  b.onclick=()=>{stop();endDemo();focus=k;updateScore()};
  row.append(b);
 }));
 labels.forEach((_,k)=>{
  const b=document.createElement('button');b.className='break';
  b.onclick=()=>{focus=k;change(mask^(1<<k))};$('seams').append(b);
 });
 lines.forEach(([text],n)=>{
  const b=document.createElement('button');b.className='line';
  b.innerHTML='<span class="kai pline" data-nopy lang="zh" data-read-style="verse" data-work="'+style.work+'">'+glyphs(n)+text[7]+'</span><span class="translation pline"></span>';
  b.onclick=()=>{stop();showLine(n)};
  $(n<3?'first':'second').append(b);
 });
}
function showLine(n){
 line=n;
 all('.line').forEach((b,k)=>pressed(b,n===k));
 $('lens').dataset.line=String(n);
 set('viewpoint',lines[n][3]);set('selected',lines[n][0]);set('gloss',lines[n][4]);set('effect',lines[n][5]);
}
for(const [id,delta] of [['prev',-1],['next',1]]){
 $(id).onclick=()=>{stop();showLine((line+lines.length+delta)%lines.length)};
}
function updateScore(){
 const groups=chunks(mask);
 all('#roles span').forEach((s,k)=>s.classList.toggle('match',focus===k));
 all('.echo p').forEach((p,r)=>{
  const text=L(lines[3+r][2]), word=L(echoes[r][focus]);
  const [before,after]=text.split(word);
  const mark=document.createElement('strong');mark.textContent=word;
  p.replaceChildren(before,mark,after);
 });
 all('.break').forEach((b,k)=>{pressed(b,mask&(1<<k)?true:false);b.title=L(labels[k]);b.setAttribute('aria-label',b.title)});
 rows.forEach((r,j)=>[...r.children].forEach((b,k)=>{
  b.classList.toggle('cut',k<3&&!!(mask&(1<<k)));
  b.classList.toggle('paired',focus===k);
  pressed(b,k===focus);
  b.setAttribute('aria-label',pairWords[k][j]+' · '+L(pairs[k][0]));
 }));
 all('[data-mask]').forEach(b=>pressed(b,mask===Number(b.dataset.mask)));
 set('count',groups.map(g=>words(3,g).length).join(' + '));set('reason',reasons[mask]);
 set('focusTitle',pairs[focus][0]);set('pair',pairWords[focus].join(' · '));set('meaning',pairs[focus][1]);
 $('script').innerHTML=[3,4].map(n=>'<p>'+groups.map(g=>'<span>'+words(n,g)+'</span>').join('<i aria-hidden="true">/</i>')+lines[n][0][7]+'</p>').join('');
 set('model',mask===2?copy.exampleA:mask===3?copy.exampleB:reasons[mask]);
}
function change(m){stop();endDemo();mask=m;updateScore()}
function light(group=[],row=-1){
 rows.forEach((r,j)=>[...r.children].forEach((b,k)=>b.classList.toggle('lit',(row===-1||row===j)&&group.includes(k))));
 all('#script span').forEach(s=>s.classList.remove('lit'));
 if(row>=0 && group.length){
  const i=chunks(mask).findIndex(g=>g[0]===group[0]);
  $('script').children[row].querySelectorAll('span')[i]?.classList.add('lit');
 }
}
function endDemo(){clearInterval(demo);demo=0;light()}
function animate(){
 endDemo();cycle=0;
 if(still||reduced.matches||playing||document.hidden)return;
 const groups=chunks(mask);
 light(groups[cycle++]);
 demo=setInterval(()=>{
  if(cycle>=groups.length*2){endDemo();return}
  light(groups[cycle++%groups.length]);
 },1200);
}
function scene(){
 $('window').classList.toggle('still',still);
 set('motion',still?copy.resume:copy.pause);
 if(!playing){if(still)endDemo();else animate()}
}
function playerLabels(){
 set('trace',playing==='trace'?copy.stop:copy.trace);
 set('hear',playing==='hear'?copy.stop:copy.hear);
 set('sample',playing==='sample'?copy.stop:copy.sample);
 set('all',playing==='all'?copy.stop:copy.whole);
}
function stop(){
 ++seq;clearTimeout(timer);
 const talking=playing&&playing!=='trace';
 playing='';if(talking)Lab.stopSpeech();
 $('soundMsg').hidden=$('allMsg').hidden=$('sampleMsg').hidden=true;
 light();playerLabels();
}
function start(kind){
 const was=playing;
 stop();endDemo();haltTake();
 if(was===kind)return;
 playing=kind;playerLabels();
 const whole=kind==='all', id=seq;
 const steps=whole?lines.map(([text],n)=>({text,n})):
  [3,4].flatMap(n=>chunks(mask).map(g=>({text:words(n,g),g,n})));
 let i=0, silent=kind==='trace';
 function next(){
  if(id!==seq)return;
  if(i===steps.length){stop();return}
  const {text,n,g}=steps[i++];
  if(whole)showLine(n);else light(g,n-3);
  let done=false;
  function finish(ok){
   if(done||id!==seq)return;
   done=true;clearTimeout(timer);
   if(!ok){
    silent=true;
    const msg=whole?'allMsg':kind==='sample'?'sampleMsg':'soundMsg';set(msg,copy.silent);$(msg).hidden=false;
   }
   const hold=silent?Math.max(470,text.length*340):0;
   timer=setTimeout(()=>{
    if(id!==seq)return;
    light();
    timer=setTimeout(next,whole||steps[i]?.n!==n?450:235);
   },hold);
  }
  if(silent){finish(true);return}
  timer=setTimeout(()=>{if(id===seq&&!done){Lab.stopSpeech();finish(false)}},12500);
  try{
   const result=Lab.speak(text,{lang:'zh',rate:.86,inner:true,onend:finish});
   if(!result)finish(false);
   else if(result.pending&&!window.speechSynthesis){
    setTimeout(()=>{if(id===seq&&!done&&!Lab.speaking())finish(false)},2200);
   }
  }catch{finish(false)}
 }
 next();
}
function frame(){
 const zoom=$('zoom').valueAsNumber;
 $('photo').style.setProperty('--zoom',zoom/100);
 $('scale').value=zoom+'%';
 $('zoom').setAttribute('aria-valuetext',$('scale').value);
 all('#crop button').forEach((b,k)=>pressed(b,zoom===(k?300:100)));
 const note=L(zoom===100?copy.wall:zoom<230?copy.middle:copy.path);
 if($('frameNote').dataset.note!==note){
  $('frameNote').dataset.note=note;$('frameNote').textContent=note;
 }
}
const transfer=all('#transfer p').map(p=>[p,p.textContent]);
function garden(){
 frame();
 set('split',split?copy.plain:copy.split);pressed($('split'),split);
 transfer.forEach(([p,s])=>{
  p.hidden=p.lang==='zh'&&Lab.lang==='en';
  p.textContent=s;
  if(!split)return;
  const chunks=s.match(/^(.+?[,，])(.+?)(taps|brush|敲着|拂过)(.+)$/);
  if(chunks)p.innerHTML='<mark>'+chunks[1]+'</mark>'+chunks[2]+'<strong>'+chunks[3]+'</strong>'+chunks[4];
 });
}

// The optional take lives only in memory. Stop all microphone tracks on every exit.
let take=null,recorder=null,request=0,waiting=false,recTimer=0,status='',takePlaying=false,playId=0;
function recordingUI(){
 set('record',status==='saving'?copy.saving:recorder?copy.finish:waiting?copy.waiting:copy.record);
 $('record').disabled=status==='saving';
 $('record').hidden=!!take;
 $('discard').hidden=$('listen').hidden=!take;
 set('listen',takePlaying?copy.stop:status==='failed'?copy.retry:copy.listen);
 set('recStatus',takePlaying?copy.playing:status?copy[status]:'');
}
function haltTake(){
 ++playId;
 if(take){take.pause();take.currentTime=0}
 takePlaying=false;recordingUI();
}
function discard(){
 haltTake();
 if(take){take.onended=take.onerror=null;URL.revokeObjectURL(take.src)}
 take=null;status='';recordingUI();
}
function finishRecording(){
 clearTimeout(recTimer);
 if(waiting){request++;waiting=false;status='cancelled'}
 if(recorder){
  const rec=recorder;recorder=null;
  status='saving';
  if(rec.state!=='inactive')rec.stop();
  rec.stream.getTracks().forEach(track=>track.stop());
 }
 recordingUI();
}
async function record(){
 if(waiting||recorder){finishRecording();return}
 stop();Lab.stopSpeech();const token=++request;
 waiting=true;status='';recordingUI();
 let stream;
 try{
  if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)throw Error();
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==request){stream.getTracks().forEach(t=>t.stop());return}
  waiting=false;
  const rec=new MediaRecorder(stream),parts=[];
  let failed=false;
  rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());
   if(token!==request)return;
   clearTimeout(recTimer);recorder=null;
   if(parts.length&&!failed){
    take=new Audio();
    take.preload='none';
    take.src=URL.createObjectURL(new Blob(parts,{type:rec.mimeType||parts[0].type}));
    take.onended=haltTake;
    take.onerror=()=>{status='failed';haltTake()};
    status='ready';
   }else status='denied';
   recordingUI();
  };
  rec.onerror=()=>{failed=true;if(recorder===rec)finishRecording()};
  rec.start();recorder=rec;status='active';recordingUI();
  recTimer=setTimeout(finishRecording,30000);
 }catch{
  stream?.getTracks().forEach(t=>t.stop());
  if(token!==request)return;
  waiting=false;status='denied';recordingUI();
 }
}
$('record').onclick=record;
$('discard').onclick=()=>{discard();status='deleted';recordingUI();$('record').focus({preventScroll:true})};
$('listen').onclick=async()=>{
 if(!take)return;
 if(takePlaying){haltTake();return}
 stop();Lab.stopSpeech();
 const id=++playId;
 if(take.error)take.load();
 takePlaying=true;status='ready';recordingUI();
 try{await take.play()}catch{if(id===playId){status='failed';haltTake()}}
};
$('motion').onclick=()=>{still=!still;scene()};
$('reset').onclick=()=>{
 stop();haltTake();focus=1;mask=3;still=false;updateScore();scene();
};
all('[data-mask]').forEach(b=>b.onclick=()=>change(Number(b.dataset.mask)));
for(const k of ['trace','hear','all','sample'])$(k).onclick=()=>{
 if(k!=='trace'&&(waiting||recorder))finishRecording();
 start(k);
};
const slider=$('zoom');
let drag=null;
function undoZoom(released=false){
 if(!drag)return;
 slider.value=drag.value;
 // A native range can still send input after Escape while the pointer is held.
 if(released)drag=null;else drag.cancelled=true;
 frame();
}
slider.onpointerdown=e=>{
 if(e.isPrimary&&e.button===0)drag={pointer:e.pointerId,value:slider.value};
};
window.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId)drag=null},true);
window.addEventListener('pointercancel',e=>{if(drag?.pointer===e.pointerId)undoZoom(true)},true);
window.addEventListener('blur',()=>undoZoom(true));
slider.oninput=()=>{
 if(drag?.cancelled)slider.value=drag.value;
 frame();
};
all('#crop button').forEach((b,k)=>b.onclick=()=>{$('zoom').value=k?300:100;frame()});
$('split').onclick=()=>{split=!split;garden()};
function cancel(){
 undoZoom();stop();endDemo();haltTake();
 if(recorder||waiting)finishRecording();
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 if(drag){undoZoom();return}
 cancel();still=true;scene();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
window.addEventListener('pagehide',()=>{cancel();request++;discard()});
reduced.addEventListener('change',()=>{if(reduced.matches&&!playing)endDemo()});
create();
Lab.onLang(()=>{
 const notice=['soundMsg','allMsg','sampleMsg'].find(id=>!$(id).hidden);
 stop();endDemo();
 if(notice){set(notice,copy.silent);$(notice).hidden=false}
 if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
 all('.lab-lang button').forEach(b=>b.setAttribute('aria-label',b.dataset.lang==='zh'?L(B('Chinese','中文')):L(B('English','英语'))));
 document.querySelector('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
 document.querySelector('.lab-nav .crumb a').setAttribute('aria-label',L(Lab.subject));
 all('.line .translation').forEach((el,n)=>{el.textContent=L(lines[n][2])});
 $('photo').querySelector('img').alt=L(copy.alt);
 updateScore();showLine(line);garden();recordingUI();scene();
});

const quiz=[
 [B('What does 漠漠 add to the opening chill?','开头的“漠漠”怎样写轻寒？'),
  B('It spreads all around the little building.','寒意弥漫在小楼内外。'),B('It hits like a sudden gust.','寒风一下子扑来。'),B('It comes from a desert.','寒气来自沙漠。'),
  B('漠漠 suggests a spreading presence. 轻 keeps the chill gentle even as it fills the scene.','“漠漠”写弥漫的样子。“轻”又写出寒意虽处处可感，却很微弱。')],
 [B('Why does 似 matter in 似穷秋?','“似穷秋”的“似”有什么作用？'),
  B('It compares the morning to late autumn.','把眼前的清晨比作秋末。'),B('It fixes the date as the last day of autumn.','确定这天是秋季的最后一天。'),B('It says the morning feels warm.','写出清晨的暖意。'),
  B('穷秋 means autumn’s end. 似 marks a resemblance. Even a spring morning can feel that bleak.','“穷秋”是秋末。“似”点出相像之处。春天的清晨也可能这般阴冷。')],
 [B('What does 无赖 tell us about the dawn?','“晓阴无赖”中的“无赖”写出了什么？'),
  B('The dull weather is tiresome.','阴沉的天色让人心烦。'),B('A bully has entered the room.','有个恶人闯进房间。'),B('The clouds have just cleared.','阴云刚刚散去。'),
  B('The speaker gives the overcast sky a little blame. The choice of word already hints at a mood.','这里的“无赖”带着一点埋怨。说天色恼人，已经流露出心情。')],
 [B('In this reading of line three, where is the stream?','按本课的读法，第三句的流水在哪里？'),
  B('On a painted screen indoors','室内的画屏上'),B('Beneath the silver hook','银钩正下方'),B('Beyond the garden gate in Suzhou','苏州园林的门外'),
  B('画屏 names a painted room divider. Its landscape anticipates the view beyond the curtain.','“画屏”点出室内的屏风。画里的山水和后面帘外的景物相互映照。')],
 [B('Which words do the same job as 飞花 in the next line?','下句中，哪一组词与“飞花”位置相同、作用相近？'),
  B('丝雨 · threads of rain','丝雨'),B('无边 · boundless','无边'),B('如愁 · like sorrow','如愁'),
  B('飞花 and 丝雨 both name visible things in positions three and four. Descriptions come before them.','第三、四字都是景物。“自在”修饰“飞花”，“无边”修饰“丝雨”。')],
 [B('Which explanation fits 轻似梦 and 细如愁?','怎样理解“轻似梦”和“细如愁”？'),
  B('Each quality ties a visible image to an inner experience.','各用一个特点，把景物和内心感受连起来。'),B('Both describe how fast the rain falls.','都在写雨落下的速度。'),B('Each line compares petals directly with rain.','每句都把花瓣直接比作雨丝。'),
  B('Lightness connects petals to dreams. Fineness connects rain to sorrow. 似 and 如 signal the similes.','“轻”连着飞花和梦，“细”连着丝雨和愁。“似”和“如”点明了比喻。')],
 [B('What becomes easier to hear when 4 + 3 changes to 2 + 2 + 3?','从四三读换成二二三读，更容易听清什么？'),
  B('自在 and 无边 each get their own beat.','“自在”和“无边”各自成拍。'),B('轻 and 细 stand alone.','“轻”和“细”各自单独成拍。'),B('The two characters of 飞花 come apart.','“飞”和“花”分开读了。'),
  B('The new pause comes after character two. Both images stay intact and both endings still have three characters.','新停顿加在第二字后。“飞花”和“丝雨”仍各自连读，末三字也没拆开。')],
 [B('What changes as the eye moves from 无边 to 小银钩?','从“无边”到“小银钩”，目光发生了什么变化？'),
  B('It returns from wide rain to a small, still object.','从漫天的雨回到近处静止的小物件。'),B('It leaves the room to follow a river.','离开屋子，沿河远去。'),B('It discovers exactly why the speaker feels sad.','看清了词人发愁的具体原因。'),
  B('The last line returns indoors to the hanging curtain. The poem leaves the reason for the sorrow open.','末句把景物移回室内，只写垂着的帘子，没有交代愁的缘由。')]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next&&!e.target.closest('.opt'))return;
 if(next||e.detail===0){
  const el=$('quiz').querySelector(next?'.qtext':'.explain');
  el.tabIndex=-1;el.focus({preventScroll:!next});
 }
});
// Match Lab's block reader, which collapses spaces and omits decorative arrows.
const spoken=t=>t.replace(/[\p{Extended_Pictographic}️▶]/gu,' ').replace(/\s+/gu,' ').trim();
const bilingual=items=>items.flatMap(t=>[[spoken(t.en),'en'],[spoken(t.zh),'zh']]);
const verses=new Set([style.work,...lines.map(l=>l[0]),lines.map(l=>l[0]).join('')]);
for(let m=0;m<8;m++)for(const g of chunks(m))for(const n of [3,4])verses.add(words(n,g));
const feedback=bank.map(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh));
const registered=bilingual([...staticTexts,...Object.values(copy),...lines.flatMap(l=>l.slice(2)),...pairs.flat(),...labels,...reasons,
 ...feedback,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,B('CC BY-SA 4.0','CC BY-SA 4.0')]);
Lab.readAll(()=>[...registered,...Array.from(verses,t=>[t,'zh',style]),
 ...transfer.map(([p,s])=>[s,p.lang]),
 ...pairWords.map(p=>[p.join(' · '),'zh']),...pairWords.flat().map(w=>[w,'zh',style]),
 ...all('textarea').flatMap(el=>[[el.dataset.enPh,'en'],[el.dataset.zhPlaceholder,'zh']])]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(bilingual(quiz.flat()));
}
})();
