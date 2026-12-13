(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const lines=[];
function bi(en,zh){const pair={en,zh};lines.push(pair);return pair}
const L=Lab.L, set=(s,p)=>$(s).textContent=L(p);
const press=(sel,index)=>all(sel+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
// Local readings for words outside the shared pinyin dictionary.
function gloss(el){
  if(Lab.lang!=='zh')return;
  const sounds={'雾霭':'wù ǎi','涟漪':'lián yī','滑翔':'huá xiáng','雁喙':'yàn huì','推断':'tuī duàn','拟人':'nǐ rén','水洼':'shuǐ wā'};
  const key=Object.keys(sounds).find(k=>el.textContent.includes(k));
  if(!key)return;
  const str=el.textContent,at=str.indexOf(key);
  const ruby=document.createElement('ruby'),rt=document.createElement('rt');
  rt.className='manual';rt.textContent=sounds[key];ruby.append(key,rt);
  el.replaceChildren(str.slice(0,at),ruby,str.slice(at+key.length));
}
const bind=(sel,fn)=>all(sel+' button').forEach((b,i)=>b.onclick=()=>fn(i));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const draw=marshView($('#lake')), range=$('#time'), audio=$('#honk');
const groups={
  seasons:bi('Seasonal records','按月份查看记录'),lenses:bi('What to follow','选择观察角度'),
  cues:bi('Jump to a moment and pause','跳到指定时刻并暂停'),focus:bi('Photo details','查看照片细节'),
  bank:bi('Details to write about','选择写作细节')
};
const labels={
  call:bi('Sample call','雁鸣录音'),stop:bi('Stop call','停止雁鸣'),
  pause:bi('Pause','暂停'),play:bi('Play','播放'),
  rewrite:bi('Try plain words','换成平实的说法'),restore:bi('Restore both lines','还原两处原文'),
  less:bi('Hide example','收起示例'),
  blank:bi('Write in both spaces to make a two-sentence note.','两处都写好，就能合成一则批注。'),
  copied:bi('Both lines copied.','两句批注已复制。'),
  failed:bi('Select and copy the text in each box.','请选中两个框里的文字，分别复制。'),
  alt:bi('A Canada Goose floats among lily pads with its bill open.','一只加拿大黑雁浮在睡莲叶间，喙张开着。'),
  nov:bi('Follow the high flock. The number and spacing are illustrative. The sample call is a separate recording.','看高空飞过的雁群。数量和间距仅作示意。雁鸣录音供对照。'),
  may:bi('Look for the red patch on a blackbird’s wing. This is an illustration of the May passage.','找找黑色小鸟翅膀上的红斑。画面根据五月的段落绘制。'),
  count:bi('Each V stands for one goose. Six blocks of 100 plus 42 make 642. The arrangement is invented.','每个折角代表一只雁。六组各100只，另加42只，共642只。排列方式为示意。')
};
const scenes=[
  [bi('November · Above the farm','十一月 · 农场上空'),bi('High overhead','高空掠过'),bi('Southbound · nearly silent','南飞 · 几乎无声'),
   bi('Almost no calls reach the farm.','农场里几乎听不到雁叫。'),bi('“Almost” matters. A listener on the ground could miss a faint call.','“几乎”很要紧。地面上的人可能听漏微弱的叫声。'),
   bi('The flock flies high and keeps going south.','雁群高飞，一直往南。'),bi('Follow the dashed line. The flock passes the marsh without landing.','沿着虚线看。雁群飞过沼泽，没有在这里停下。'),
   bi('The geese seem to look down on everything.','大雁仿佛什么都没放在眼里。'),bi('Leopold observes the geese flying high. Describing them as proud is his interpretation.','雁飞得高，是作者观察到的。说大雁傲气，是他对这个动作的解读。')],
  [bi('March · Over the marsh','三月 · 沼泽上空'),bi('Out of the mist','冲出雾霭'),bi('March · Approaching','三月 · 飞近'),
   bi('Watch for the first sign of a call.','留意雁群什么时候开始鸣叫。'),bi('Arcs mark the calls. Tap Sample call for a separate recording.','图中用弧线表示雁鸣。点“雁鸣录音”可以听一段供对照的叫声。'),
   bi('The birds come low over the wet ground.','雁群贴近湿地飞来。'),bi('Trace the falling line. The essay also describes several turns before the final approach.','沿着下降的线看。课文还写了降落前的几次盘旋。'),
   bi('The flock breaks through the mist.','雁群冲破雾霭。'),bi('A strong verb gives spring a sudden entrance. Try the gentler “appears” to feel the difference.','一个“冲破”，让春天来得有力又突然。换成“出现”，读起来就缓了。')],
  [bi('March · Above the pond','三月 · 池塘上方'),bi('Wings held still','稳住翅膀'),bi('March · Gliding down','三月 · 滑翔'),
   bi('The geese are still quiet as they glide.','雁群滑翔时还没有鸣叫。'),bi('The silence makes the next sound stand out. Move the slider to 7.2 seconds.','这段安静让下一声格外分明。把进度条推到7.2秒试试。'),
   bi('Wings steady. Black feet come down next.','翅膀稳住了，接着黑色的双脚放了下来。'),bi('The narrator slows the descent into small movements. Follow one bird at the front.','作者把下降拆成几个小动作，节奏慢下来了。试着盯住最前面的一只。'),
   bi('“Glide” lets us see how the birds move.','“滑翔”让人看见飞行的姿态。'),bi('“Fly” tells us less. “Glide” suggests wings held steady.','换成“飞”就少了一层。“滑翔”让人想到平展的翅膀。')],
  [bi('March · At the water','三月 · 水面'),bi('The first ripple','第一圈涟漪'),bi('March · Touchdown','三月 · 触水'),
   bi('Feet touch. The calls begin.','脚一触水，叫声就起来了。'),bi('The arcs beside the bill show the calls. “As soon as” tells us the geese call the moment their feet touch the water.','雁喙旁的弧线表示叫声。“一……就……”写雁脚刚触水，叫声就响了。'),
   bi('Feet touch the pond. Drops scatter.','雁脚碰到池水，水花四散。'),bi('The first ripple marks contact. In the essay, that’s also when the geese call.','第一圈水纹标出触水的时刻。文中的叫声也在此时响起。'),
   bi('The narrator calls the visitors guests.','作者把刚到的雁称为“客人”。'),bi('By calling the geese “guests,” Leopold sounds like a host welcoming visitors.','作者用“客人”来称呼雁群，像主人在欢迎来访的人。')],
  [bi('March · Days later','三月 · 几天后'),bi('Room for more','又来了一群'),bi('March · Gathering','三月 · 聚集'),
   bi('Calls rise from the water as more birds arrive.','水面传来雁鸣，又有雁飞来。'),bi('Leopold hears an invitation. The order of events alone cannot tell us why the next flock came.','利奥波德听出了邀请的意味。仅凭先后顺序，还不能断定下一群雁为何飞来。'),
   bi('More geese gather over several days.','几天里，聚到这里的雁渐渐多了。'),bi('One landing took several sentences. Now a few words cover days. Notice the change of pace.','刚才一次降落写了好几句，现在几天一笔带过。叙述的节奏加快了。'),
   bi('An invitation travels across the marsh.','沼泽上空传来一声声邀请。'),bi('Giving the birds a host’s role makes the marsh feel like a meeting place.','把雁写成招呼来客的主人，沼泽也就有了聚会的气氛。')],
  [bi('April 11, 1946 · Farm count','1946年4月11日 · 农场记录'),bi('642 geese','642只大雁'),bi('One mark per goose','每个记号代表一只雁'),
   bi('A count cannot tell us how loud the calls were.','这个数字没有告诉我们声音有多响。'),bi('The essay also describes April nights with long quiet spells. Those passages have no exact date.','文章另写了四月夜晚长时间的寂静。那几段没有写明是哪一天。'),
   bi('The observers counted 642 geese.','观察者数到了642只大雁。'),bi('Check the six large groups and the smaller one. The essay gives a total, without a map of the birds.','数一数六大组和最后一小组。课文给出总数，没有画出雁群的位置。'),
   bi('The writer counts geese and planted pines to measure spring’s richness.','作者看种了多少松树、停了多少雁，来衡量春天的富足。'),bi('The count gives scale. Calling it richness reveals how much the birds matter to him.','数字让人知道雁有多少。“富足”让人读出作者有多珍惜它们。')],
  [bi('May · Back at the marsh','五月 · 又到沼泽'),bi('The scent of grass','青草的气息'),bi('May · A quieter marsh','五月 · 沼泽静下来'),
   bi('Geese gather less often. Other birds remain.','大雁的集会渐少，还有别的鸟在。'),bi('The geese call less often, and other birds can still be heard.','雁鸣少了，还能听见别的鸟叫。'),
   bi('The writer turns to grass, red-winged blackbirds and rails.','作者转而写青草、红翅黑鹂和秧鸡。'),bi('An empty stretch of water in this picture cannot prove every goose has left.','画面上这一片空水面，不能证明所有大雁都走了。'),
   bi('After describing goose calls in earlier months, Leopold describes the smell of grass in May.','作者写完前几个月的雁声，到五月开始写青草的气味。'),bi('The shift from hearing to smell marks another turn of the season.','从听觉转到嗅觉，读者又感到了一次季节的转换。')]
];
let month=1,t=reduced.matches?8:0,lens=0,playing=false,raf,last,shown=-1,visible=true;
const marchCaption=bi($('#hint').dataset.en||$('#hint').textContent,$('#hint').dataset.zh);
const phase=()=>month===0?0:month===2?5:month===3?6:t<flightTime.glide?1:t<flightTime.touch?2:t<flightTime.later?3:4;
function display(refresh=false,fromRange=false){
  const index=phase(),s=scenes[index];
  if(shown!==index||refresh){
    shown=index;
    ['#stamp','#moment','#frame','#detail','#meaning'].forEach((id,i)=>set(id,s[i<3?i:i+2*lens]));
    ['#moment','#detail','#meaning'].forEach(id=>gloss($(id)));
    press('#cues',index-1);$('#cues').hidden=month!==1;
    press('#seasons',month);press('#lenses',lens);
    set('#hint',[labels.nov,marchCaption,labels.count,labels.may][month]);
    $('.scrub').hidden=month!==1;
    $('#play').hidden=month!==1;
    set('#play',playing?labels.pause:labels.play);
    $('#replay').textContent=month===1?L(replay):L(replayMarch);
  }
  const value=Math.floor(t*10);
  if(range.valueAsNumber!==value||refresh||fromRange){
    range.value=value;
    $('#elapsed').textContent=(value/10).toFixed(1)+(Lab.lang==='zh'?' 秒':' s');
    range.setAttribute('aria-valuetext',$('#elapsed').textContent+' · '+L(s[2]));
  }
  draw(month,t,lens);
}
const replay=bi('Replay','重播'),replayMarch=bi('Play March','重播三月');
function tick(now){
  if(!playing||!visible)return;
  t=Math.min(12,t+Math.min(80,now-(last||now))/1000);last=now;
  if(t>=12){run(false);return}
  display();raf=requestAnimationFrame(tick);
}
function run(on){
  cancelAnimationFrame(raf);playing=on;last=0;
  if(on&&t>=12)t=0;
  display(true);
  if(on&&visible)raf=requestAnimationFrame(tick);
}
let audioAttempt=0;
function stopCall(){audioAttempt++;audio.pause();audio.currentTime=0;$('#muted').hidden=true;set('#call span',labels.call)}
function start(){stopCall();month=1;t=0;lens=0}
$('#play').onclick=()=>run(!playing);
$('#replay').onclick=()=>{stopCall();month=1;t=0;run(true)};
$('#resetMarsh').onclick=()=>{start();run(false)};
let scrub=null;
range.addEventListener('pointerdown',e=>{
  if(e.button!==0||scrub)return;
  scrub={id:e.pointerId,t,playing};
  run(false);
});
function finishScrub(cancel){
  if(!scrub)return;
  const before=scrub;scrub=null;
  if(cancel){t=before.t;run(before.playing)}
}
window.addEventListener('pointerup',e=>{if(e.pointerId===scrub?.id)finishScrub(false)},true);
window.addEventListener('pointercancel',e=>{if(e.pointerId===scrub?.id)finishScrub(true)},true);
window.addEventListener('blur',()=>finishScrub(true));
range.oninput=()=>{
  t=range.valueAsNumber/10;
  if(playing)run(false);
  else display(false,true);
};
bind('#cues',i=>{t=[1.8,5.6,flightTime.touch,12][i];run(false)});
bind('#seasons',i=>{stopCall();month=i;t=i===1?8:0;run(false)});
bind('#lenses',i=>{lens=i;display(true)});
audio.onended=()=>set('#call span',labels.call);
$('#call').onclick=async()=>{
  if(!audio.paused){stopCall();return}
  stopReading();Lab.stopSpeech();
  $('#muted').hidden=true;
  const attempt=++audioAttempt;
  try{
    audio.currentTime=0;await audio.play();
    if(attempt===audioAttempt&&!audio.paused)set('#call span',labels.stop);
  }catch(e){
    if(attempt!==audioAttempt)return;
    $('#muted').hidden=false;set('#call span',labels.call);
  }
};
new ResizeObserver(()=>draw(month,t,lens)).observe($('#lake'));
new IntersectionObserver(entries=>{
  visible=entries[0].isIntersecting;cancelAnimationFrame(raf);last=0;
  if(playing&&visible)raf=requestAnimationFrame(tick);
}).observe($('#lake'));
reduced.addEventListener('change',e=>{if(e.matches)run(false)});

const pages=[
  [bi('November · Passing','十一月 · 过境'),
   [bi('almost without a sound','几乎是一声不响'),bi('The careful listener says “almost” because there might have been a faint call.','“几乎”说明作者听得很仔细，仍留有一点余地，可能还有微弱的叫声。')],
   [bi('We hear very few calls.','我们听到的雁叫声很少。'),bi('This version reports a low number of calls. It loses the sense of listening for even one.','改写只说叫声少，少了侧耳听一声的感觉。')]],
  [bi('March · Returning','三月 · 归来'),
   [bi('greet every newly thawed puddle and pond','向每个刚刚融化的水洼和池塘问好'),bi('“Greet” gives a call a human purpose. Even a small puddle gets a welcome.','“问好”把叫声写成了人的招呼。连小小的水洼也没落下。')],
   [bi('They call over the ponds.','它们在池塘上空鸣叫。'),bi('“Call” tells us what we could hear. The friendly exchange has slipped away.','“鸣叫”写出了耳朵能听到的声音。那份互相招呼的亲切感淡了。')]]
];
const tones=[
 bi('Compare the two lines. The geese barely make a sound as they pass in November. In March, “greet” shows how fond Leopold is of the returning birds.','对照两句：十一月的雁飞过时几乎没出声。三月的“问好”让人读出作者对归雁的亲切感。'),
 bi('The November report is plainer now. March still has a welcome, so its warmth stands out.','十一月改得平实了。三月还有一声问候，那份热情就更显眼。'),
 bi('The November line still says the geese make almost no sound. With “call,” the March line says where the birds make noise and loses the warmth of “greet.”','十一月仍然写雁群几乎不出声。三月改成“鸣叫”后，只交代了雁群在哪里叫，少了“问好”里的亲切感。'),
 bi('Both lines now read like field notes. We can compare calls, but we hear less of the narrator’s affection.','两句都像观察记录了。还可以比较叫声，却不大读得出作者的喜爱了。')
];
const replaceLine=bi('Try plain wording','换成平实的说法'),original=bi('Restore the phrase','还原课文短语');
let edits=0;
for(let i=0;i<2;i++){
  const article=document.createElement('article');
  article.innerHTML='<h3 class="kicker"></h3><button class="swap"><span lang="zh"></span><span class="srOnly"></span></button><p class="gloss" lang="en"></p><p class="margin"></p>';
  $('#passages').append(article);
  article.querySelector('button').onclick=()=>{stopReading();edits^=1<<i;renderBook()};
}
function current(i){return pages[i][edits&(1<<i)?2:1]}
function fragment(i,lang){
  const str=current(i)[0][lang];return edits&(1<<i)?str:'“'+str+'”';
}
function renderBook(){
  all('#passages article').forEach((el,i)=>{
    const b=el.querySelector('button'),changed=Boolean(edits&(1<<i));
    el.querySelector('h3').textContent=L(pages[i][0]);
    const phrase=b.querySelector('[lang="zh"]');
    phrase.textContent=fragment(i,'zh');gloss(phrase);
    b.querySelector('.srOnly').textContent=L(changed?original:replaceLine);
    b.setAttribute('aria-pressed',changed);
    el.querySelector('.gloss').textContent=fragment(i,'en');
    el.querySelector('.margin').textContent=L(current(i)[1]);
  });
  set('#tone',tones[edits]);set('#wordSwap',edits?labels.restore:labels.rewrite);
}
$('#wordSwap').onclick=()=>{stopReading();edits=edits?0:3;renderBook()};
function reading(){return [0,1].map(i=>current(i)[0].zh.replace(/。$/,'')+'。').join('')}
let readingId=0,speaking=false;
const listen=bi('Hear the Chinese lines','听中文短句'),stopLines=bi('Stop reading','停止朗读');
function stopReading(){
  ++readingId;
  if(speaking)Lab.stopSpeech();
  speaking=false;set('#readLines',listen);$('#speechState').hidden=true;
}
$('#readLines').onclick=()=>{
  if(speaking){stopReading();return}
  stopCall();speaking=true;set('#readLines',stopLines);$('#speechState').hidden=true;
  const id=++readingId;
  function done(ok){
    if(id!==readingId)return;
    stopReading();$('#speechState').hidden=ok!==false;
  }
  try{
    const out=Lab.speak(reading(),{lang:'zh',onend:done});
    if(!out)done(false);
    else Lab.whenSpoken(30000).then(()=>{if(id===readingId)done(!out.pending||!!window.speechSynthesis)});
  }catch{done(false)}
};

// A slip supplies a detail. The chosen column changes the kind of sentence we write.
const slips=[
  [bi('Black feet','黑色的脚'),
   bi('The geese lower their black feet.','大雁放下黑色的双脚。'),
   bi('The lowered feet suggest the geese are about to land.','大雁放下双脚，看来快要着水了。'),
   bi('The geese tiptoe up to the pond’s door.','大雁踮起脚尖，来到池塘家门口。'),
   bi('A camera could record the movement and the color.','镜头可以拍到脚的动作和颜色。'),
   bi('We can see the feet come down. “About to” is a guess about what the geese will do next.','脚的动作看得见。“快要”说的是根据动作推想的下一步。'),
   bi('Give the pond a front door and the birds become visitors.','给池塘安上一扇家门，雁就成了登门的客人。')],
  [bi('Water spray','水花'),
   bi('Drops fly up beside the geese.','雁群身旁溅起了水花。'),
   bi('The spray suggests the geese hit the water with some force.','看水花溅得这么高，雁着水时的力道可能不小。'),
   bi('The pond claps its hands in welcome.','池塘拍着手，欢迎远客。'),
   bi('Point to the drops in the illustration. We can describe where they are.','看图里的水珠。我们可以说出它们的位置。'),
   bi('The spray is a clue. We have no measurement of the force.','水花是线索。力道有多大，我们并没有量过。'),
   bi('Clapping turns the splashes into a welcome from a host.','把溅起的水花写成掌声，池塘就像好客的主人。')],
  [bi('Goose calls','雁鸣'),
   bi('The geese call as they touch the water.','大雁一触水就叫起来。'),
   bi('The sudden calls make me think the writer felt a rush of joy.','叫声来得这么突然，作者听见时也许很惊喜。'),
   bi('The geese call out, “We’re home!”','大雁高声喊道：“我们回家啦！”'),
   bi('We can hear the calls and note when they begin in the passage.','雁鸣听得见，文中也交代了它响起的时刻。'),
   bi('The timing helps us imagine a feeling. Another reader might hear excitement in the birds instead.','叫声响起的时刻让人联想到作者的心情。也有人会读出雁群的兴奋。'),
   bi('The words are ours. We cannot translate a honk into a sentence.','这句话是我们想象的。单凭雁鸣，听不出这样一句话。')],
  [bi('March mist','三月的雾'),
   bi('A flock emerges from the mist in March.','三月，一群大雁从雾中飞出来。'),
   bi('The strong verb “break through” makes spring seem to arrive all at once.','从“冲破”这个词，我读出了春天突然到来的气势。'),
   bi('The mist draws back its curtain to let spring in.','雾霭拉开帷幕，请春天登场。'),
   bi('Month, weather and movement all come from the opening paragraph.','月份、天气和动作都能在开头找到。'),
   bi('We use the verb as evidence for how the opening feels.','我们抓住一个动词，说明开头给人的感受。'),
   bi('The mist becomes a stagehand and spring takes the stage.','雾霭像拉幕的工作人员，春天则成了演员。')]
];
const binNames=[bi('Observation','观察'),bi('Inference','推断'),bi('Personification','拟人')];
const empty=bi('Start with the feet. A camera could catch that detail.','先看看雁脚。镜头能拍下这个细节。');
const moveTips=slips.map(([name])=>bi(name.en+' selected. Choose a heading below.', '已选“'+name.zh+'”。点下方任一栏目试试。'));
const returned=bi('Last change undone.','已撤销上一步。');
const bins=all('#bins>div');
let places=[-1,-1,-1],chosen=0,history=[],message=empty,active=-1,drag=null;
function showBoard(){
  const n=places.filter(x=>x!==-1).length;
  $('#progress').textContent=Lab.lang==='zh'?n+' / 3 种写法':n+' / 3 versions';
  $('#undo').disabled=!history.length;
  all('.slip').forEach((b,i)=>{b.textContent=L(slips[i][0]);b.setAttribute('aria-pressed',i===chosen)});
  bins.forEach((d,k)=>{
    const i=places[k];
    d.classList.toggle('current',active===k);
    const sample=d.querySelector('p'),text=i<0?'':L(slips[i][k+1]);
    if(sample.dataset.text!==text){sample.dataset.text=text;sample.textContent=text}
    d.querySelector('button').setAttribute('aria-label',L(binNames[k])+' · '+L(slips[chosen][0]));
  });
  set('#response',message);
  if(n===3){
    const star=document.createElement('span');star.setAttribute('aria-hidden','true');
    star.textContent='★ ';$('#response').prepend(star);
  }
}
function place(i,k){
  if(places[k]!==i){
    history.push({places:places.slice(),chosen,active});
    places[k]=i;
  }
  active=k;chosen=i;message=slips[i][k+4];showBoard();
}
function endDrag(){
  if(!drag)return;
  const {source,id,ghost}=drag;drag=null;
  ghost?.remove();
  if(source.hasPointerCapture?.(id))source.releasePointerCapture(id);
  bins.forEach(d=>d.classList.remove('over'));
}
const targetAt=e=>bins.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('#bins>div'));
slips.forEach((item,i)=>{
  const b=document.createElement('button');b.className='slip';b.dataset.slip=i;
  let moved=false;
  b.onclick=e=>{
    if(e.detail&&moved)return;
    chosen=i;active=-1;message=moveTips[i];showBoard();
  };
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||drag)return;
    moved=false;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,source:b};
    if(b.setPointerCapture)b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
      moved=true;
      const g=drag.ghost=document.createElement('span');
      g.className='floatingSlip';g.textContent=L(item[0]);g.setAttribute('aria-hidden','true');
      document.body.append(g);
    }
    drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-125%)';
    const k=targetAt(e);bins.forEach((d,j)=>d.classList.toggle('over',k===j));
  });
  b.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const k=drag.ghost?targetAt(e):-1;
    endDrag();
    if(k>=0)place(i,k);
  });
  for(const event of ['pointercancel','lostpointercapture']){
    b.addEventListener(event,e=>{if(drag?.id===e.pointerId){moved=true;endDrag()}});
  }
  $('#bank').append(b);
});
window.addEventListener('blur',endDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')endDrag()});
bins.forEach((d,k)=>d.querySelector('button').onclick=()=>place(chosen,k));
$('#undo').onclick=()=>{
  endDrag();
  if(history.length){({places,chosen,active}=history.pop());message=returned;showBoard()}
};
$('#clear').onclick=()=>{
  endDrag();places.fill(-1);history=[];chosen=0;active=-1;message=empty;showBoard();
};

const views=[
 bi('One frame shows an open bill. Try moving closer to the bill or to the water below.','定格的一瞬，雁喙正张开。试着放大雁喙或下方的水面。'),
 bi('There is a gap between the two halves of the bill. A photo alone cannot tell us how loud a call was.','上下喙之间留着一道空隙。单看照片，我们听不出声音有多响。'),
 bi('A pale patch breaks into streaks on the water. The reflection shows ripples, but gives us no reason for the call.','水面上，一片浅色的倒影碎成了细纹。水波看得见，鸣叫的缘由却看不出来。')
];
let focus=0,copyText=null;
function renderPhoto(){
  press('#focus',focus);set('#photoNote',views[focus]);gloss($('#photoNote'));$('#zoom').className=['','bill','tail'][focus];
  $('#zoom img').alt=L(labels.alt);
}
bind('#focus',i=>{focus=i;renderPhoto()});
function showNote(){
  const hide=$('#worked').hidden;
  $('#example').setAttribute('aria-expanded',!hide);
  set('#example',hide?exampleLabel:labels.less);
  $('#copyState').textContent=copyText?L(copyText):'';
}
const exampleLabel=bi('Show example','展开示例');
$('#example').onclick=()=>{$('#worked').hidden=!$('#worked').hidden;showNote()};
all('#note textarea').forEach(el=>el.oninput=()=>{copyText=null;showNote()});
$('#copy').onclick=async()=>{
  const parts=all('#note textarea').map(el=>el.value.trim());
  if(parts.every(Boolean)){
    try{await navigator.clipboard.writeText(parts.join('\n'));copyText=labels.copied}
    catch{copyText=labels.failed}
  }else copyText=labels.blank;
  showNote();
};

function q(question,a,b,c,explain){return {q:question,options:[a,b,c],answer:0,explain}}
const quiz=[
 q(bi('Which line records only an observation?','哪一句只记了观察到的细节？'),
   bi('The geese lowered their feet.','大雁放下双脚。'),bi('The geese longed to see the pond.','大雁想念池塘。'),bi('They were glad to be home.','它们回到家很高兴。'),
   bi('A camera could show feet moving. The other lines give the birds feelings.','镜头能拍到脚的动作。另两句写的是人推想的心情。')),
 q(bi('Where and when does the writer welcome the returning flock?','文中作者在何时何地迎来归雁？'),
   bi('In March at a Wisconsin farm','三月，威斯康星州的农场'),bi('In November at a Wisconsin farm','十一月，威斯康星州的农场'),bi('In May at a Montreal garden','五月，蒙特利尔植物园'),
   bi('In November the geese fly high over the farm. The Montreal photo was taken at a botanical garden in May.','十一月的雁从农场上空飞过。蒙特利尔的照片是五月在植物园拍的。')),
 q(bi('Why look back to November from March?','写三月时，为什么要回头写十一月？'),
   bi('The quiet flyover sharpens the contrast with the noisy return.','高飞时的安静衬托了归来时的热闹。'),bi('The author is listing every month in order.','作者要按顺序写完每个月。'),bi('The farm count happened in November.','农场是在十一月清点大雁的。'),
   bi('We hear March differently because we remember how quiet November seemed.','记住了十一月的静，三月的雁鸣就格外鲜明。')),
 q(bi('What does “almost” add to the account of silence?','“几乎”给无声的描写加了哪一层意思？'),
   bi('There may have been a little sound.','可能还有一点声音。'),bi('The flock made no sound anywhere.','雁群一路上绝对没有出声。'),bi('Every bird called once.','每只雁恰好叫了一声。'),
   bi('“Almost” leaves room for a little sound. Complete silence would be a stronger claim.','“几乎”给说法留了余地。去掉它，就说成完全没有声音了。')),
 q(bi('What changes if the geese “greet” a pond instead of calling over it?','把飞过池塘时的“鸣叫”写成“问好”，有什么效果？'),
   bi('The pond seems like a familiar friend.','池塘像一位老朋友。'),bi('The word tells us the loudness.','这个词标明了音量。'),bi('It proves each call has a fixed meaning.','这证明每一声都有固定的意思。'),
   bi('The writer turns a sound into a social act. That is personification.','作者把声音写成了人的交往行为，这就是拟人。')),
 q(bi('Which detail best supports a feeling of welcome?','哪一处最能支持“作者欢迎大雁”的推断？'),
   bi('The narrator calls the birds guests.','作者称雁为客人。'),bi('The birds have black feet.','雁脚是黑色的。'),bi('The water has ripples.','水面有波纹。'),
   bi('Guests suggest someone ready to receive them. A color or a ripple gives less support.','有客人便有迎客的主人。颜色和波纹不容易让人读出欢迎之意。')),
 q(bi('What can the April 11, 1946 record support?','1946年4月11日的记录能支持哪一项？'),
   bi('Observers recorded 642 geese that day.','观察者当天记录了642只雁。'),bi('The birds gathered in six neat squares.','雁排成了六个整齐的方阵。'),bi('More birds came each year.','雁一年比一年多。'),
   bi('The diagram groups marks for counting. A trend needs comparable counts from several years.','图中分组是为了方便数数。判断趋势要有多年的可比记录。')),
 q(bi('A bird pauses beside a path. Which note makes a careful inference?','一只鸟在小路旁停下。哪一句推断更有分寸？'),
   bi('It paused when I moved closer. It may have noticed me.','我走近时，它停了下来。它也许注意到了我。'),bi('It stopped to ask me for a snack.','它停下就是为了向我要食物。'),bi('Every bird on this path fears people.','这条路上的鸟都怕人。'),
   bi('The timing suggests the bird may have noticed the walker. Other explanations remain possible.','有分寸的批注把猜想和停下的时刻联系起来，也给别的解释留下余地。'))
];
Lab.quiz($('#quizbox'),quiz,{count:8,pool:quiz});
const quizBox=$('#quizbox');
quizBox.querySelector('.qtext').tabIndex=-1;
quizBox.querySelector('.feedback').setAttribute('role','status');
quizBox.addEventListener('click',e=>{
  if(e.target.closest('.qnext'))quizBox.querySelector('.qtext').focus();
});
Lab.onLang(()=>{
  endDrag();stopReading();
  for(const [id,title] of Object.entries(groups))$('#'+id).setAttribute('aria-label',L(title));
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  $('.lab-lang [data-lang="en"]')?.setAttribute('aria-label',Lab.lang==='zh'?'切换到英语':'English');
  // A direct preview precedes the site's publication pass, which activates the catalog entry.
  if(!Lab.topic){
    const crumb=$('.lab-nav .crumb');
    if(crumb){
      let current=crumb.querySelector('.t');
      if(!current){current=document.createElement('span');current.className='t';crumb.append(current)}
      current.textContent='/ '+$('h1').textContent;
    }
    document.title=$('h1').textContent+' · '+(Lab.lang==='zh'?'天才课堂':'Genius Classroom');
  }
  all('.steps h3').forEach(gloss);
  display(true);set('#call span',audio.paused?labels.call:labels.stop);
  showBoard();renderPhoto();renderBook();showNote();
});
run(!reduced.matches);

// Include alternate panels, controls, quoted fragments and hidden readings. Never collect student text or time ticks.
const readings=[];
for(let a=1;a<=2;a++)for(let b=1;b<=2;b++){
  readings.push([[pages[0][a],pages[1][b]].map(p=>p[0].zh.replace(/。$/,'')+'。').join(''),'zh']);
}
pages.forEach(p=>p.slice(1).forEach(([line],i)=>{
  for(const lang of ['en','zh'])readings.push([i?line[lang]:'“'+line[lang]+'”',lang]);
}));
function collect(){
  const lang=Lab.lang, rows=lines.map(o=>[o[lang],lang]);
  for(const el of all('main [data-zh]')){
    const text=lang==='zh'?el.dataset.zh:el.dataset.en;
    if(text)rows.push([text,lang]);
  }
  const ui=Lab.UI;
  for(const k of ['right','nextQ','again'])rows.push([L(ui[k]),lang]);
  for(const q of quiz)rows.push([L(ui.wrong)+L(q.options[q.answer]),lang]);
  rows.push(['CC0 1.0','en']);
  return rows.concat(readings);
}
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(collect);
else Lab.readAll(collect);
})();
