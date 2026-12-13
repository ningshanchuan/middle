(()=>{
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const clips=new Map();
function B(en,zh){
  clips.set('en'+en,[en,'en']);clips.set('zh'+zh,[zh,'zh']);
  return {en,zh};
}
document.querySelectorAll('[data-zh]').forEach(e=>B(e.dataset.en||e.textContent.trim(),e.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(e=>B(e.dataset.nav,e.dataset.navZh));
// The shared reader can select a whole numbered item as well as its heading and body.
document.querySelectorAll('.tale li').forEach(item=>{
  const [title,body]=item.children;
  B(title.textContent+' '+body.textContent,title.dataset.zh+body.dataset.zh);
});
clips.set('quote',[document.querySelector('.original').textContent,'zh']);
clips.set('translation',[document.querySelector('.translation').textContent,'en']);
const put=(el,pair)=>{el.textContent=L(pair)};
function add(parent,tag,copy,cls){
  const node=document.createElement(tag);
  if(copy) put(node,copy);
  if(cls) node.className=cls;
  parent.append(node);
  return node;
}
function button(parent,copy,fn){
  const b=add(parent,'button',copy);
  b.type='button'; b.onclick=fn;
  return b;
}
const ui={
  play:B('Play','播放'), pause:B('Pause','暂停'), rewind:B('Rewind','回到开头'),
  muted:B('Music off','配乐关'), sound:B('Music on','配乐开'),silent:B('No audio','无配乐'),
  pauseLine:B('Pause on this line','停在这一句'),
  less:B('Remove a detail','减少一处细节'),more:B('Add a detail','增加一处细节'),
  read:B('Read this version','朗读这一版'),stop:B('Stop reading','停止朗读'),
  fold:B('Fold to outline','缩成提纲'),unfold:B('Unfold draft','展开草稿'),
  outline:B('Outline','情节提纲'),proof:B('Read it through','连起来读'),
  swap:B('Next example','换个示例'),cut:B('Cut','删去'),restore:B('Restore','放回'),
  own:B('Restore my line','找回我的句子'),
  mark:B('Can be cut','缩写时可删'),keep:B('Keep in outline','提纲中保留'),
  request:B('Read past this line to the catch. If the surprise still works without it, try folding it away.','跳过这句，直接读到落网。若前因后果没变，试着把它收起来。'),
  marked:B('This line will be hidden in the outline.','缩成提纲时，会隐藏这句话。'),
  hidden:B('This line is hidden in the outline. Open the draft to read it in context.','提纲里隐藏了这句。展开草稿就能读到它。'),
  empty:B('Only the fixed events remain. Restore a line or write one of your own.','只剩原来的情节了。放回一句，或自己写一句。'),
  clean:B('The lion loses, the mosquito celebrates, then the web catches him. Read it aloud and try pausing before “but.”','狮子落败，蚊子庆功，接着落网。朗读时试着在“可”字前停一下。'),
  turn:B('The turn','故事的转折'),
  photo:B('Droplets outline a hammock of silk between leafy branches.','枝叶间，露珠勾出吊床般下垂的蛛网。'),
  zoom:B('Zoom 2×','放大两倍'),back:B('Full photo','看全图'),
  home:B('Genius Classroom','天才课堂'), english:B('English','英语'),chinese:B('Chinese','中文'),
  player:B('Wang Jichun reads The Mosquito and the Lion in Chinese','王纪春朗读《蚊子和狮子》'),
  compare:B('Viewpoint examples','切换视角示例'),
  words:B('Words from the excerpt','品读原文'),
  onward:B('Related lessons','相关课程')
};
const start=B('The mosquito beat the lion and flew off singing.','蚊子胜了狮子，唱着凯歌飞走了。');
const end=B('But a spider’s web caught him.','可他一下子被蛛网粘住了。');
const categories=[B('Sound','声音'),B('Movement','动作'),B('Thought','心理')];
const lines=[
  [B('Buzz, buzz, bu-u-uzz! The last note hung in the air.','嗡，嗡，嗡——尾音拖得老长。'),
   B('His trumpet rang twice, louder the second time.','喇叭响了两声，一声高过一声。')],
  [B('He skimmed a leaf tip and twirled.','他贴着叶尖打了个旋儿。'),
   B('He glanced back to admire the lion’s long face.','他扭过头去，欣赏狮子的苦脸。'),
   B('He tore the whole web down and flew safely past it.','他扯掉了整张蛛网，平安飞了过去。')],
  [B('“Even the treetops should hear me!” he thought.','他想，得让树梢也听见我的凯歌！'),
   B('“Who could stop me now?” he thought.','他想，还有谁能拦住我呢？'),
   B('“That web ahead will catch me in a moment,” he thought.','他想，前面那张网马上就要粘住我了。')]
];
const comments=[
  B('The fable moves straight from the mosquito’s victory to his capture.','原文写完蚊子得胜，紧接着就写它落网。'),
  B('The long note gives readers more time with the mosquito’s song.','加上拖长的尾音，读者会多读一会儿蚊子唱歌这一段。'),
  B('The twirl lets us see his delight before the sudden stop.','打旋儿写出得意。飞得正欢，突然停住，反差更大。'),
  B('He thinks only of his audience. The reader can already see the web.','他一心想着让谁听见。读者却已经从画面中看见了网。')
];
const total=count=>Lab.lang==='zh'?count+' 处细节':count+(count===1?' detail':' details');
const progress=document.querySelector('.progress i');
const draw=makeFlight($('dusk')), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let n=2,elapsed=0,playing=!reduced.matches,visible=true,frame=0,last=0,active=-1;
let ctx,voice,music=false;
const steps=()=>[start,...lines.slice(0,n).map(a=>a[0]),end];
const duration=()=>4+n*2;
const paths=[[.16,1],[.16,.52,1],[.16,.31,.44,1],[.16,.31,.44,.69,1]];
function silence(){
  if(voice){try{voice.stop()}catch{}voice=null}
}
function tone(i){
  silence();
  if(!music||!playing||!visible||document.hidden||i===n+1)return;
  const g=ctx.createGain(),t=ctx.currentTime;
  voice=ctx.createOscillator();
  voice.type='triangle';
  voice.frequency.value=[392,493.88,587.33,783.99][i];
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.04);
  g.gain.exponentialRampToValueAtTime(.0001,t+1.15);
  voice.connect(g).connect(ctx.destination);voice.start(t);voice.stop(t+1.2);
}
function syncPlay(){
  put($('play'),playing?ui.pause:elapsed>=duration()?ui.rewind:ui.play);
  put($('sound'),$('sound').disabled?ui.silent:music?ui.sound:ui.muted);
  $('sound').setAttribute('aria-pressed',music);
}
function paint(){
  const i=Math.min(n+1,Math.floor(elapsed/2));
  if(reduced.matches&&i===active)return;
  if(i!==active){
    active=i;
    put($('cue'),steps()[i]);
    [$('takeoff'),...$('beats').children,$('snag')].forEach((e,j)=>{
      e.classList.toggle('on',j===i);
      e.setAttribute('aria-current',j===i?'step':'false');
    });
    tone(i);
  }
  const t=reduced.matches?2*i:elapsed;
  progress.style.transform='scaleX('+(reduced.matches?i/(n+1):elapsed/duration())+')';
  // Keep the action above the leaf, even when a thought follows the twirl.
  const path=paths[n],from=path[i],to=path[i+1]??1;
  draw(from+(to-from)*(t/2-i),t,reduced.matches,n);
}
function tick(now){
  frame=0;
  if(last)elapsed=Math.min(duration(),elapsed+Math.min(.1,(now-last)/1000));
  last=now;paint();
  if(elapsed>=duration()){playing=false;syncPlay()}
  else schedule();
}
function schedule(){
  if(!frame&&playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
}
function seek(t,run){
  cancelAnimationFrame(frame);frame=last=0;
  if(run){player.pause();stop()}
  elapsed=t;playing=run;active=-1;
  paint();syncPlay();schedule();
}
function showFlight(){
  put($('takeoff'),start);put($('snag'),end);
  $('takeoff').setAttribute('aria-label',L(start));
  $('snag').setAttribute('aria-label',L(end));
  $('tally').textContent=total(n);put($('effect'),comments[n]);
  $('bare').hidden=n!==0;$('length').value=n;
  $('duration').textContent=total(n)+' · '+duration()+(Lab.lang==='zh'?' 秒':' s');
  $('length').setAttribute('aria-valuetext',total(n)+' · '+duration()+(Lab.lang==='zh'?' 秒':' seconds'));
  $('minus').disabled=n===0;$('plus').disabled=n===3;
  $('minus').setAttribute('aria-label',L(ui.less));$('plus').setAttribute('aria-label',L(ui.more));
  $('beats').replaceChildren();
  lines.slice(0,n).forEach((row,i)=>{
    const b=button($('beats'),null,()=>seek((i+1)*2,false));
    add(b,'span',categories[i]);add(b,'p',row[0]);
    b.title=L(ui.pauseLine);
  });
  $('takeoff').title=$('snag').title=L(ui.pauseLine);
}
function stretch(next){
  n=next;showFlight();
  seek(2*n,!reduced.matches&&playing);
}
$('minus').onclick=()=>stretch(n-1);
$('plus').onclick=()=>stretch(n+1);
$('takeoff').onclick=()=>seek(0,false);
$('snag').onclick=()=>seek(duration()-2,false);
// A cancelled native range gesture must undo even its first track jump.
let gesture=null,cancelledPointer=null;
const slider=$('length');
slider.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelledPointer=null;gesture={id:e.pointerId,n,elapsed,playing};
  slider.setPointerCapture(e.pointerId);
});
function cancelStretch(){
  if(!gesture)return;
  const before=gesture;
  gesture=null;n=before.n;showFlight();seek(before.elapsed,before.playing);
}
slider.addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId)gesture=null});
for(const type of ['pointercancel','lostpointercapture']){
  slider.addEventListener(type,e=>{if(gesture?.id===e.pointerId)cancelStretch()});
}
slider.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&gesture){cancelledPointer=gesture.id;cancelStretch()}
});
for(const type of ['pointercancel','pointerup']){
  window.addEventListener(type,e=>{if(e.pointerId===cancelledPointer)cancelledPointer=null},true);
}
window.addEventListener('blur',cancelStretch);
slider.oninput=()=>{
  if(cancelledPointer!==null){slider.value=n;return}
  stretch(+slider.value);
};
$('play').onclick=()=>elapsed>=duration()?seek(0,false):seek(elapsed,!playing);
$('replay').onclick=()=>seek(0,true);
$('reset').onclick=()=>{n=2;music=false;showFlight();seek(0,!reduced.matches)};
$('sound').onclick=()=>{
  if(music){music=false;silence();syncPlay();return}
  try{
    if(!ctx){
      ctx=new AudioContext();
      ctx.addEventListener('error',noAudio);
    }
    ctx.resume().catch(noAudio);music=true;
    if(playing){tone(active);syncPlay()}else seek(0,true);
  }catch{noAudio()}
};
function noAudio(){silence();music=false;$('sound').disabled=true;syncPlay()}
function suspended(){
  if(!visible||document.hidden){cancelAnimationFrame(frame);frame=last=0;silence()}
  else schedule();
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;suspended()}).observe(document.querySelector('.theatre'));
document.addEventListener('visibilitychange',suspended);
reduced.addEventListener('change',()=>seek(elapsed,false));
const gloss=[
  [B('Victory song · 凯歌','凯歌'),B('A song of triumph. The trumpet first sounded the charge. Now it celebrates a win.','凯歌是胜利的歌。喇叭响了两次，先是冲锋，后来是庆功。')],
  [B('But · 却','却'),B('“But” marks a reversal. The mosquito beats the lion and then gets caught in a web.','“却”字提示情节有转折：前面蚊子赢了狮子，后面它被蛛网粘住了。')],
  [B('Caught · 粘住','粘住'),B('The web holds him fast. Even a new action must leave him in its grip at the end.','“粘住”读作“zhān zhù”，指被黏住，脱不开身。加了动作，也得让蚊子最终落网。')]
];
const angles=[
  [B('Narrator','叙述者'),B('A web glittered between two leaves. Below it, the trumpet called again.','两片叶子之间，蛛网闪着光。网下，喇叭又响了。'),B('Readers see the danger first. The mosquito can still be surprised. The suspense is in waiting.','读者先看见危险，等着看会发生什么。这就有了悬念。蚊子仍然可能吃一惊。')],
  [B('Mosquito','蚊子'),B('A flash of silver! He took it for sunlight on a leaf.','银光一闪。他以为是叶子在反光。'),B('We follow his mistaken impression. Both he and the reader may be surprised.','我们跟着蚊子看。他只看见亮光，认错了。读者也可能跟着他吃一惊。')],
  [B('He sees it coming','料到落网'),lines[2][2],B('Now he predicts the catch. His later shock needs an explanation. Try cutting this thought in the draft.','他连落网都料到了。后面的“不料”就难讲通了。到草稿里试着删掉这句。')]
];
function picker(id,items,targets){
  let chosen=0;
  const el=$(id);
  el.setAttribute('role','group');
  const btns=items.map((item,i)=>button(el,null,()=>{chosen=i;render()}));
  function render(){
    el.setAttribute('aria-label',L(id==='words'?ui.words:ui.compare));
    btns.forEach((b,i)=>{
      put(b,items[i][0]);
      b.setAttribute('aria-label',L(items[i][0]));
      b.setAttribute('aria-pressed',i===chosen);
    });
    targets.forEach((target,j)=>put($(target),items[chosen][j+1]));
  }
  return render;
}
const showWords=picker('words',gloss,['gloss']),showAngles=picker('angles',angles,['glint','scope']);
function zoom(){
  const big=$('dew').classList.contains('big');
  put($('zoom'),big?ui.back:ui.zoom);$('zoom').setAttribute('aria-pressed',big);
}
$('zoom').onclick=()=>{$('dew').classList.toggle('big');zoom()};
const player=document.querySelector('audio');
const sourceLink=$('recording');
sourceLink.href=player.src;
player.onerror=()=>{$('unavailable').hidden=false;player.hidden=true;sourceLink.hidden=false};
if(!player.canPlayType('audio/mp4; codecs="mp4a.40.2"'))player.onerror();
player.onplay=()=>{stop();Lab.stopSpeech();seek(elapsed,false)};
function noPhoto(){
  $('dew').parentElement.hidden=true;$('zoom').hidden=true;
  $('photoAlt').hidden=false;
}
$('dew').onerror=noPhoto;
if($('dew').complete&&!$('dew').naturalWidth)noPhoto();

// Each language has its own working copy. Model lines have known consequences.
// A writer's new line stays in the outline until the writer marks it removable.
const anchor=[
  B('The lion scratched himself. The mosquito won and flew off singing.','狮子抓伤了自己。蚊子赢了，唱着凯歌飞走。'),
  B('But a web caught him. He sighed. “Who knew a tiny spider would beat me?”','可蛛网粘住了他。他叹道：“哪想到我会输给小蜘蛛！”'),
  B('The lion hurts himself. The mosquito wins and celebrates.','狮子抓伤自己，蚊子获胜庆功。'),
  B('A web catches him. He sighs in surprise at losing to a spider.','蚊子落网，叹息自己竟败给了小蜘蛛。')
];
const issues=[
  null,
  [B('The missing web','蛛网不见了'),B('He has torn down the very web that catches him later. Try a twirl instead.','蚊子扯掉了整张网，后面就没法落网了。可以把扯网改成打旋儿。')],
  [B('The mosquito expects to get caught','蚊子已经料到会落网'),B('He knows he will be caught. His surprised sigh no longer fits. Cut the prediction or let him boast.','他已经知道自己要落网了。后面再说“哪想到”，就说不通了。删去预言，或让他继续夸口。')]
];
const hints=[
  [B('The stretched vowel holds the note.','拖长了“嗡”声，读起来也慢了。'),
   B('The second call is louder. We can hear his excitement.','第二声比第一声响，听得出他有多兴奋。')],
  [B('A playful turn shows his delight.','一个轻巧的旋儿，写出了得意。'),
   B('He is still looking back at his victory.','他回头看狮子，心思还在刚才的胜利上。'),
   B('This leaves no web to trap him.','网被扯掉了，后面就粘不住他了。')],
  [B('He wants a bigger audience.','他盼着有更多听众。'),
   B('His boast makes the sudden stop funnier.','口气越大，突然落网就越显得可笑。'),
   B('He already expects the catch. Try cutting this line.','他已经料到会落网。试着删去这句。')]
];
const customHint=B('Read your line with the ending below.','把这句和下文的结局连起来读。');
const cutHint=B('Cut from both versions. You can restore it.','两版都已删去这句，随时可以放回。');
const labels=categories.map(c=>({
 swap:B('Next example for '+c.en.toLowerCase(),'换个'+c.zh+'示例'),
 cut:B('Cut the '+c.en.toLowerCase(),'删去'+c.zh+'描写'),
 restore:B('Restore the '+c.en.toLowerCase(),'放回'+c.zh+'描写'),
 own:B('Restore my '+c.en.toLowerCase()+' line','找回我的'+c.zh+'描写')
}));
function fresh(lang){
  return {folded:false,rows:[0,0,2].map((j,i)=>({text:lines[i][j][lang],saved:'',cut:false,remove:false}))};
}
const drafts={en:fresh('en'),zh:fresh('zh')};
const draft=()=>drafts[Lab.lang];
let reading=null,sequence=[],speechCheck;
function stop(){
  clearInterval(speechCheck);
  if(reading){reading=null;Lab.stopSpeech()}
  put($('hear'),ui.read);
  $('voiceStatus').hidden=true;
}
$('hear').onclick=()=>{
  if(reading){stop();return}
  player.pause();seek(elapsed,false);
  $('voiceStatus').hidden=true;
  const token=reading={};
  put($('hear'),ui.stop);
  const parts=sequence.flatMap(t=>Lab.paragraphClips(t,Lab.lang));
  let i=0;
  const next=ok=>{
    if(token!==reading)return;
    if(!ok||i===parts.length){
      clearInterval(speechCheck);reading=null;put($('hear'),ui.read);
      $('voiceStatus').hidden=ok;return;
    }
    if(!Lab.speak(parts[i++],{lang:Lab.lang,inner:true,onend:next}))next(false);
  };
  // A stopped pending recording or an unavailable device voice may never call onend.
  speechCheck=setInterval(()=>{if(!Lab.speaking())next(false)},900);
  next(true);
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&reading)stop()},true);
function sample(text){
  for(const [i,set] of lines.entries()){
    const j=set.findIndex(t=>L(t)===text.trim());
    if(j>=0)return j===2?i:0;
  }
  return -1;
}
function proof(){
  stop();
  const {folded,rows}=draft();
  put($('fold'),folded?ui.unfold:ui.fold);
  $('fold').setAttribute('aria-pressed',folded);
  put($('proofTitle'),folded?ui.outline:ui.proof);
  const out=$('passage'),notes=$('notes');
  out.replaceChildren();notes.replaceChildren();
  sequence=[];
  function print(t,cls){
    const p=add(out,'p',null,cls);p.textContent=t;sequence.push(t);
  }
  function note(head,body){
    const wrap=add(notes,'div');
    add(wrap,'h4',head);add(wrap,'p',body);return wrap;
  }
  print(L(anchor[folded?2:0]));
  let count=0,shown=0;
  for(const [i,r] of rows.entries()){
    if(r.cut||!r.text.trim())continue;
    ++count;
    const kind=sample(r.text);
    const removable=kind===0||kind<0&&r.remove;
    if(!folded||!removable){
      print(r.text.trim(),kind>0?'added issue':'added');++shown;
    }
    if(kind>0)note(...issues[kind]);
    if(kind<0){
      const card=note(categories[i],r.remove?(folded?ui.hidden:ui.marked):ui.request);
      const toggle=button(card,r.remove?ui.keep:ui.mark,()=>{
        r.remove=!r.remove;proof();
        $('notes').querySelector('[data-index="'+i+'"]').focus({preventScroll:true});
      });
      toggle.dataset.index=i;
      toggle.setAttribute('aria-label',L(categories[i])+' · '+toggle.textContent);
    }
  }
  print(L(anchor[folded?3:1]));
  if(!notes.children.length)note(ui.turn,count?ui.clean:ui.empty);
  $('count').textContent=total(shown);
}
const fields=categories.map((category,i)=>{
  const panel=add($('fields'),'div'),head=add(panel,'div',null,'row');
  const label=add(head,'label',category,'pline');
  const swap=button(head,ui.swap,()=>{
    const r=draft().rows[i],set=lines[i],j=set.findIndex(t=>L(t)===r.text);
    if(j<0&&r.text.trim())r.saved=r.text;
    r.text=L(set[(j+1)%set.length]);r.remove=r.cut=false;
    sync();proof();
  });
  const cut=button(head,ui.cut,()=>{
    const r=draft().rows[i];r.cut=!r.cut;sync();proof();
  });
  const input=add(panel,'textarea');
  input.rows=2;input.id=label.htmlFor='line'+i;
  const hint=add(panel,'p',null,'fine');
  hint.id='hint'+i;input.setAttribute('aria-describedby',hint.id);
  function explain(){
    const r=draft().rows[i];
    const j=lines[i].findIndex(pair=>L(pair)===r.text.trim());
    hint.hidden=!r.cut&&!r.text.trim();
    put(hint,r.cut?cutHint:hints[i][j]||customHint);
  }
  const own=button(panel,ui.own,()=>{
    const r=draft().rows[i];
    r.text=r.saved;r.saved='';r.cut=r.remove=false;
    sync();proof();input.focus();
  });
  input.oninput=()=>{
    const r=draft().rows[i];r.text=input.value;r.remove=false;
    own.hidden=!r.saved||r.saved===r.text;explain();proof();
  };
  function sync(){
    const r=draft().rows[i],key=r.cut?'restore':'cut';
    input.value=r.text;input.lang=Lab.lang==='zh'?'zh-CN':'en';input.disabled=r.cut;
    put(label,category);put(swap,ui.swap);put(cut,ui[key]);put(own,ui.own);
    cut.setAttribute('aria-label',L(labels[i][key]));
    swap.setAttribute('aria-label',L(labels[i].swap));
    own.setAttribute('aria-label',L(labels[i].own));
    own.hidden=!r.saved||r.saved===r.text;
    explain();
  }
  return sync;
});
function editor(){fields.forEach(sync=>sync());proof()}
$('fold').onclick=()=>{draft().folded=!draft().folded;proof()};
$('restart').onclick=()=>{drafts[Lab.lang]=fresh(Lab.lang);editor()};
const q=(q,options,explain)=>({q,options,answer:0,explain});
const quiz=[
 q(B('Which pair of events must survive the expansion?','扩写时，哪两件事都要保留？'),[
 B('The mosquito wins, then gets caught.','蚊子先取胜，后来落网。'),
 B('The lion wins, then frees the mosquito.','狮子赢了，又救了蚊子。'),
 B('The mosquito wins and spots the web in time.','蚊子赢了，及时发现了网。'),
 B('The spider warns the lion before the contest.','比试前蜘蛛提醒了狮子。')],
 B('The reversal depends on the same character winning and then losing.','同一个角色先胜后败，才有原来的转折。')),
 q(B('Where does a victory twirl fit the story?','把庆功的动作“打了个旋儿”放在哪里最自然？'),[
 B('Between the song and the catch','唱起凯歌后，落网前'),
 B('Before the challenge','发出挑战前'),
 B('While stuck fast to the web','被网牢牢粘住时'),
 B('Just before the first bite','刚要叮狮子时')],
 B('He can celebrate once he wins. He still has room to fly before the catch.','赢了才有理由庆功，落网前也还能自由飞。')),
 q(B('Which sound slows the scene without introducing a new character?','哪种声音能放慢节奏，又不引入新角色？'),[
 lines[0][0],B('A crow shouted a warning.','乌鸦大声示警。'),
 B('A crowd began to cheer.','人群欢呼起来。'),B('He vanished in an instant.','他一闪就不见了。')],
 B('Stretching the last note makes us linger over his song.','尾音拖长，读者也会在凯歌声中多停一会儿。')),
 q(B('Only the narrator mentions silk between the leaves. What can we infer?','只有叙述者提到叶间的蛛丝。能推断出什么？'),[
 B('Readers may know more than the mosquito.','读者可能比蚊子多知道一点。'),
 B('The mosquito must have seen the silk.','蚊子一定看见了蛛丝。'),
 B('The lion put the silk there.','蛛丝是狮子放的。'),
 B('The mosquito knows his fate.','蚊子知道自己的结局。')],
 B('A narrator can show danger outside a character’s view.','叙述者可以写出角色没注意到的危险。')),
 q(B('Which thought makes his later surprise hardest to believe?','哪句心理描写最让人怀疑他后来真的很意外？'),[
 lines[2][2],lines[2][0],lines[2][1],B('“I wish the lion could hear this!”','“真想让狮子听听！”')],
 B('Predicting the catch conflicts with his shock. A boast can make the reversal sharper.','预料到落网，就很难再惊讶。夸口反倒能让反差更明显。')),
 q(B('A draft says he tore down the entire web. What needs repair?','草稿写他扯掉了整张网。哪里需要修改？'),[
 B('The web must still be there to catch him.','要粘住蚊子，那张网得还在。'),
 B('The song must be longer.','凯歌得唱得久一些。'),
 B('The lion needs another speech.','狮子得再说一段话。'),
 B('Every action needs a sound.','每个动作都要配声音。')],
 B('If the mosquito tears down the web, it cannot catch him later. Cut or replace that action.','蚊子把网扯掉了，后面就无法落网。可以删去扯网的动作，或换个动作。')),
 q(B('Which outline preserves both the cause and the reversal?','哪份提纲既保留了因果，又保留了转折？'),[
 B('The lion hurts himself. The winner sings, gets trapped and sighs.','狮子抓伤自己。蚊子得胜唱歌，却落网叹息。'),
 B('The mosquito sings, then the lion learns to sing.','蚊子唱歌，狮子也学会了唱歌。'),
 B('A leaf shines. A note fades.','叶子闪光，尾音消失。'),
 B('The mosquito escapes and challenges a spider.','蚊子逃脱，又向蜘蛛挑战。')],
 B('Compression removes the leaf and the long note. It keeps the victory, trap and reaction.','缩写可去掉树叶和尾音。胜利、落网和叹息还要留下。')),
 q(B('Which statement stays closest to the fable’s moral?','哪句话最接近这则寓言的寓意？'),[
 B('Someone who beats a strong rival can still lose to a small one.','胜过强敌，也可能败给小对手。'),
 B('Singing always causes trouble.','唱歌总会惹麻烦。'),
 B('The smallest animal always wins.','个头最小的总能赢。'),
 B('A clever plan guarantees success forever.','有一次妙计，就能永远得胜。')],
 B('The contrast between lion and spider matters. The story never says the song caused the defeat.','狮子和蜘蛛的反差是关键。故事没有明说唱歌导致失败。'))
];
const quizBox=$('quiz');
Lab.quiz(quizBox,quiz,{count:quiz.length});
const question=quizBox.querySelector('.qtext'),feedback=quizBox.querySelector('.feedback');
question.tabIndex=feedback.tabIndex=-1;
quizBox.querySelector('.explain').id='answerReason';
feedback.setAttribute('aria-describedby','answerReason');
quizBox.addEventListener('click',e=>{
  if(e.target.closest('.opt'))feedback.focus();
  if(e.target.closest('.qnext'))question.focus();
});
const pool=[];
for(const lang of ['en','zh']){
  const record=t=>pool.push([t,lang]);
  [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].forEach(t=>record(t[lang]));
  quiz.forEach((item,i)=>{
    [item.q,...item.options,item.explain].forEach(t=>record(t[lang]));
    record(Lab.UI.wrong[lang]+item.options[item.answer][lang]);
    record(Lab.UI.q[lang].replace('{n}',i+1).replace('{t}',quiz.length));
  });
  for(let i=0;i<=quiz.length;i++)record(Lab.UI.done[lang].replace('{s}',i).replace('{t}',quiz.length));
}
Lab.readAll(()=>[...clips.values()]);
if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(pool);
else Lab.readAll(()=>pool);
Lab.ready(()=>{
  const entry=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  const crumb=document.querySelector('.lab-nav .crumb');
  if(entry&&!Lab.topic&&crumb){
    const title=add(crumb,'span',null,'t');
    title.dataset.zh='/ '+entry.zh;title.textContent='/ '+entry.en;
  }
});
Lab.onLang(()=>{
  if(!Lab.topic)document.title=L(document.querySelector('h1').dataset)+' · '+L(ui.home);
  const standard=document.querySelector('.lab-footer p');
  if(standard&&Lab.topic)standard.hidden=true;
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(ui.home));
  document.querySelector('.crumb a')?.setAttribute('aria-label',L(Lab.subject));
  document.querySelector('[data-lang=en]')?.setAttribute('aria-label',L(ui.english));
  document.querySelector('[data-lang=zh]')?.setAttribute('aria-label',L(ui.chinese));
  document.querySelector('.onward').setAttribute('aria-label',L(ui.onward));
  player.setAttribute('aria-label',L(ui.player));
  $('dew').alt=L(ui.photo);
  put($('photoAlt'),ui.photo);
  showFlight();seek(elapsed,playing);
  showWords();showAngles();zoom();editor();
});
})();
