(() => {
'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const bank=[], L=Lab.L;
function t(en,zh){const entry={en,zh};bank.push(entry);return entry;}
const put=(id,entry)=>{$(id).textContent=L(entry);};
const stateLabels=[
  t('Nine characters. “This” points to the river. No word tells us how to feel.','只看原来的九个字。“斯”指眼前的流水，句中没有点明心情。'),
  t('“Rolls on” gives the water a force and a speed. “This” left those to us.','加上“滚滚”，水势鲜明起来。原来的“斯”字让我们自己想象水势。'),
  t('“Never to return” steers us toward loss. We could also have noticed how the flow continues.','“绝不回头”让人先想到失去。原来还可以留心流水一直向前。'),
  t('The speaker now names an ache. Reading the speech as pure encouragement becomes harder.','“惨伤”点明了悲痛。再把这段话只读成鼓励，就不太合适了。')
];
const phrases=[
  [t('逝者 · What passes','逝者 · 流逝的事物'),
   t('Something is already passing. I think of a day I can’t get back.','“逝”是流逝。今天一过，就再也回不来。'),
   t('The day is slipping away. I want to begin while I can.','看着时间流逝，我想趁现在就动手。')],
  [t('如斯夫 · Like this, ah!','如斯夫 · 像这样啊'),
   t('“This” makes me picture one ripple disappearing.','“斯”让我看到一道波纹消失了。'),
   t('“This” makes me see another ripple taking its place.','“斯”让我看到后一道波纹又跟上来了。')],
  [t('不舍昼夜 · Never stopping, day or night','不舍昼夜 · 白天黑夜都不停'),
   t('Even through the night, time won’t wait for me.','连夜里也不停，时光不会等我。'),
   t('Day after day the water keeps going. I can keep trying too.','水日夜不停地流，我也能坚持下去。')]
];
const feelingLabels=[t('Show all three excerpts','读到“惨伤”一句'),t('Back to the nine characters','只看原来的九个字')];
const nuances=[
  t('The saying names no feeling. Both readers infer one from a clue. Neither can know exactly what Confucius felt.','九个字没有点明感情。两位读者都从字里作了推断，谁也无法确定孔子当时的心情。'),
  t('The water now has force. Its motion could still suggest either passing time or steady effort.','水势写得更明白了。读者仍可想到时光流逝，也可想到坚持不懈。'),
  t('“Never to return” suggests loss. The speech still leaves the feeling unnamed.','“绝不回头”偏向惋惜，话里还没有直接说出心情。'),
  t('The speaker now says he feels grief. A reader can still hear determination, but that reading also has to account for the grief.','“惨伤”直接说出了悲痛。读者还可以想到振作，但也要解释为什么说话人感到悲痛。')
];
const pause=t('Pause','暂停'),resume=t('Play','播放'),move=t('Move river','让河水流动');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let step=0, part=2, playing=!reduced.matches, timer=0, onscreen=true;
const panel=document.querySelector('.panorama');
function updateText(){
  phrases[part].forEach((v,i)=>put(['gloss','loss','hope'][i],v));
  all('[data-part]').forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(i===part));
    b.setAttribute('aria-label',L(phrases[i][0]));
  });
  put('feeling',feelingLabels[+(step===3)]);
  put('inference',nuances[step]);
}
function schedule(){
  clearTimeout(timer);
  const live=playing && onscreen && !document.hidden;
  panel.classList.toggle('paused',!live);
  if(live && step<3) timer=setTimeout(()=>{step++;drawRiver();},step===0?2100:3200);
}
function drawRiver(){
  $('layer').value=step;
  $('count').textContent=step+' / 3';
  $('layer').setAttribute('aria-valuetext',step+' / 3 · '+L(stateLabels[step]));
  $('less').disabled=step===0;
  $('more').disabled=step===3;
  document.querySelector('.slips').classList.toggle('active',step>0);
  all('.strips>div').forEach((node,i)=>node.classList.toggle('shown',i<step));
  if(reduced.matches && step===3) playing=false;
  put('play',playing?pause:step===3&&!reduced.matches?move:resume);
  put('effect',stateLabels[step]);
  updateText();
  schedule();
}
function change(n,run=false){
  step=Math.max(0,Math.min(3,n));
  playing=run;
  drawRiver();
}
function restart(run){
  part=2;
  panel.querySelectorAll('.scenery *').forEach(el=>el.getAnimations().forEach(a=>a.currentTime=0));
  change(0,run);
}
$('layer').oninput=e=>change(+e.target.value);
$('less').onclick=()=>change(step-1);
$('more').onclick=()=>change(step+1);
$('play').onclick=()=>step===3&&reduced.matches?restart(true):change(step,!playing);
$('reset').onclick=()=>restart(false);
$('replay').onclick=()=>restart(true);
$('feeling').onclick=()=>change(step===3?0:3);
all('[data-part]').forEach((b,i)=>b.onclick=()=>{part=i;change(step);});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;schedule();}).observe(panel);
reduced.addEventListener('change',()=>change(step));

// One photo and a study of the same frame. The slider changes coverage only.
const criteria=[
  {word:'和自然逼真',translation:t('True to nature','画面和实景有多像'),
   title:t('Compare size and detail','对照比例，观察细节'),
   views:[t('The bracket marks the near boat. Look for the cabin windows and the boats farther away.','短线标出近船的宽度。看看舱窗，再找找远处的小船。'),
     t('Move the edge across the cabin. The boat spans nearly the same width, but the window frames disappear.','让分界线扫过船舱。船的宽度几乎没变，窗框却消失了。'),
     t('The near boat still fits the bracket. The drawing leaves out its window frames and the distant boats.','近船仍和短线差不多宽。画里省掉了窗框和远处的小船。')],
   why:t('In this pair, the photo preserves more visible details. The boat takes up about the same width in both.','这一组里，照片保留的可见细节较多。画里船的比例仍和照片相近。')},
  {word:'美感',translation:t('A sense of beauty','画面留下的印象有多深'),
   title:t('Follow the eye and the feeling','顺着视线体会美感'),
   views:[t('Trace the wake toward the bend. The little boats beyond it might make this feel like a busy route.','沿着水痕看向河湾。远处还有船，也许让你觉得这里常有人来往。'),
     t('Follow the dotted line in each full view. Where does your gaze stop when the distant boats are gone?','沿虚线看，再分别看两幅全景。远船消失时，留意自己的目光停在哪里。'),
     t('One boat crosses a wide space. With no other boats in sight, I feel the quiet more strongly.','大片留白里只有一条船。看不见别的船，我更能感到江面的静。')],
   why:t('This is a reader’s judgment. Someone else might remember the mist in the photo more vividly.','这是一种欣赏感受。也有人对照片里的雾印象更深。')}
];
const photoAlt=t('A covered boat, distant boats and misty peaks on the Li River.','漓江雾峰下，一条带篷的近船，远处还有小船。');
const washAlt=t('An ink-style study of the same view, with one dark boat and pale open water.','同一河景的水墨风习作，淡淡的江面上只有一条深色的船。');
let lens=0, ratio=50, previousView='', unavailable=false;
const alternative=[
  t('Compare the two descriptions. Only the photograph shows window frames.','对照两段描述。只有照片中能看见窗框。'),
  t('With only the near boat in view, the open water might feel quiet or lonely.','想象近处只剩一条船。大片江面可能让人感到安静，也可能让人感到孤单。')
];
function view(){
  $('wipe').style.setProperty('--pct',ratio+'%');
  $('reveal').value=ratio;
  $('percent').textContent=ratio+'%';
  $('reveal').setAttribute('aria-valuetext',ratio+'% '+L(lensNames.drawing));
  document.querySelector('.seam').hidden=ratio===0||ratio===100;
  $('paintTag').hidden=ratio<32;
  $('photoTag').hidden=ratio>68;
  $('photo').alt=ratio===100?'':L(photoAlt);
  $('wash').alt=ratio===0?'':L(washAlt);
  const mode=ratio===0?0:ratio===100?2:1;
  const key=[Lab.lang,lens,mode,unavailable].join('-');
  if(previousView===key)return;
  previousView=key;
  all('[data-lens]').forEach((b,i)=>b.setAttribute('aria-pressed',String(lens===i)));
  $('measure').style.display=lens?'none':'';
  $('reach').style.display=lens?'':'none';
  const c=criteria[lens];
  put('sourceWord',c.word);put('translation',c.translation);
  put('criterion',c.title);put('finding',unavailable?alternative[lens]:c.views[mode]);put('judgment',c.why);
}
const lensNames={drawing:t('drawing','为绘画')};
all('[data-lens]').forEach((b,i)=>b.onclick=()=>{lens=i;view();});
$('homeView').onclick=()=>{ratio=50;lens=0;view();};
$('reveal').oninput=e=>{ratio=+e.target.value;view();};
$('original').onclick=()=>{ratio=0;view();};
$('painting').onclick=()=>{ratio=100;view();};
// Treat a drag as a preview. Keep keyboard changes native to each range.
function scrub(surface,range,begin,preview,restore){
  let drag=null;
  const moveTo=e=>{
    const rect=surface.getBoundingClientRect();
    const pad=surface===range?8:0;
    const fraction=(e.clientX-rect.left-pad)/(rect.width-2*pad);
    const value=Math.round(Math.max(0,Math.min(1,fraction))*Number(range.max));
    if(value!==Number(range.value))preview(value);
  };
  const end=(e,cancel=false)=>{
    if(!drag || (e.pointerId!=null && e.pointerId!==drag.id))return;
    const {id,saved}=drag;
    drag=null;
    if(cancel)restore(saved);else moveTo(e);
    if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
    surface.classList.remove('dragging');
  };
  surface.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||(unavailable&&surface===$('wipe')))return;
    e.preventDefault();
    range.focus({preventScroll:true});
    surface.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,saved:begin()};
    surface.classList.add('dragging');
    moveTo(e);
  });
  surface.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)moveTo(e);});
  surface.addEventListener('pointerup',e=>end(e));
  for(const type of ['pointercancel','lostpointercapture'])surface.addEventListener(type,e=>end(e,true));
  window.addEventListener('blur',e=>end(e,true));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')end(e,true);});
}
scrub($('layer'),$('layer'),()=>{
  const saved={step,playing};change(step);return saved;
},value=>change(value),saved=>change(saved.step,saved.playing));
const setRatio=value=>{ratio=value;view();};
for(const target of [$('wipe'),$('reveal')])scrub(target,$('reveal'),()=>ratio,setRatio,setRatio);

function missing(){
  unavailable=true;
  document.querySelector('.fallback').hidden=false;
  all('#wipe > :not(.fallback), .gallery .slider, .proportion, .gallery article > p').forEach(el=>el.style.display='none');
  ratio=50;view();
}
for(const img of [$('photo'),$('wash')]){
  img.onerror=missing;
  if(img.complete&&!img.naturalWidth)missing();
}

const samples=[
  [t('The bell rang.','放学铃响了。'),t('We hear a time cue. We have no sign that someone just left the playground.','铃声交代了时间。有没有人刚离开操场，句子里没有线索。')],
  [t('The bell rang. The empty swing still moved.','放学铃响了。空秋千还在荡。'),t('“Still” links now to a moment before. Someone may have just left. Wind is possible too.','“还”把眼前和刚才连在一起。也许有人刚走，也可能是风吹的。')],
  [t('The bell rang. I felt lonely.','放学铃响了。我很孤单。'),t('The feeling is clear. We lose the small movement that might have made us feel it too.','心情说清楚了。少了那个小动作，我们也少了一条体会孤单的线索。')],
  [t('The bell rang. The empty swing still moved. I felt lonely.','放学铃响了。空秋千还在荡。我很孤单。'),t('The swing hints at a recent goodbye. “Lonely” tells us how the narrator feels.','秋千还在动，给了我们线索。“孤单”又把原本可以想象的心情点明了。')]
];
const switches=[
  [t('Add movement','添上动作'),t('Cut movement','删去动作')],
  [t('Add feeling','添上心情'),t('Cut feeling','删去心情')]
];
const swingLabels=[t('Pause swing','暂停秋千'),t('Resume swing','继续摇荡')];
let version=3, frozen=reduced.matches;
const swingPanel=document.querySelector('.park');
let inPark=false;
function swingMotion(){
  $('swing').style.animationPlayState=frozen||!inPark||document.hidden?'paused':'running';
}
new IntersectionObserver(([entry])=>{inPark=entry.isIntersecting;swingMotion();}).observe(swingPanel);
document.addEventListener('visibilitychange',swingMotion);
reduced.addEventListener('change',()=>{frozen=reduced.matches;showDraft();});
function showDraft(){
  put('sample',samples[version][0]);put('trade',samples[version][1]);
  put('detail',switches[0][version&1]);put('mood',switches[1][version>>1]);
  const moving=!!(version&1);
  $('swing').classList.toggle('still',!moving);
  $('motion').disabled=!moving;
  $('motion').hidden=reduced.matches;
  put('motion',swingLabels[+frozen]);
  swingMotion();
}
$('detail').onclick=()=>{version^=1;showDraft();};
$('mood').onclick=()=>{version^=2;showDraft();};
$('motion').onclick=()=>{frozen=!frozen;showDraft();};
$('restore').onclick=()=>{
  version=3;frozen=reduced.matches;showDraft();
  $('swing').getAnimations().forEach(a=>a.currentTime=0);
};
const drafts={en:'',zh:''}, starter=t('In Zhu’s longer speech, I would cut ','改朱光潜的长段时，我愿意省去');
$('draft').oninput=()=>{drafts[Lab.lang]=$('draft').value;};
$('starter').onclick=()=>{
  const d=$('draft');d.value+=(d.value?'\n':'')+L(starter);d.oninput();d.focus();d.setSelectionRange(d.value.length,d.value.length);
};
$('compare').onclick=()=>{$('model').hidden=!$('model').hidden;$('compare').setAttribute('aria-expanded',String(!$('model').hidden));};

function question(q,options,answer,explain){return {q,options,answer,explain};}
const quiz=[
 question(t('Which two criteria does Zhu use for the photo and painting?','朱光潜用哪两条标准比较相片和图画？'),
   [t('Size and age','大小和年代'),t('Likeness and a sense of beauty','逼真程度和美感强弱'),t('Price and difficulty','价格和制作难度')],1,
   t('He first checks how closely each matches the scene. Then he asks how strongly it affects us.','先看画面与实景有多接近，再看它引起的美感和印象有多深。')),
 question(t('Where do the nine spoken characters in the river saying end?','《论语》中孔子在川上说的九个字，到哪里结束？'),
   [t('如斯夫 · like this','如斯夫'),t('惨伤呀 · how it aches','惨伤呀'),t('不舍昼夜 · never stopping, day or night','不舍昼夜')],2,
   t('The setting comes before the saying. Zhu imagines the longer speech afterward.','地点在引语之前交代。后面的长段是朱光潜设想的说法。')),
 question(t('What signals the change from quotation to imagined speech?','哪个词提示我们，作者从引文转入了设想？'),
   [t('也许 · might','也许'),t('川上 · by the river','川上'),t('昼夜 · day and night','昼夜')],0,
   t('“Might” introduces a possible version that Zhu creates for comparison.','“也许”说明下面是为比较而假设的一种说法。')),
 question(t('A reader hears encouragement. Which clue best supports the idea of persistence?','读者听出了鼓励。哪处文字最能支持“坚持下去”的理解？'),
   [t('Zhu mentions a camera.','朱光潜写到相机。'),t('The saying has nine characters.','原话只有九个字。'),t('The flow never stops, even at night.','水流连夜里也不停。')],2,
   t('Keeping on through the night suggests steady effort. It leaves room for other readings.','日夜不停让人联想到持续努力。原句也容得下别的理解。')),
 question(t('What changes when the speaker says his heart aches?','说话人明说“惨伤”后，哪一点变了？'),
   [t('We know the river’s speed.','知道了河水的流速。'),t('It is harder to hear only encouragement.','很难只听出鼓励。'),t('We know exactly how Confucius felt.','确知孔子当时的心情。')],1,
   t('The added line names grief in an imagined speech. It cannot establish a historical person’s feelings.','设想中的话点明了悲痛。它不能证明历史人物当时的心情。')),
 question(t('Which claim fits the evidence from the boat comparison?','对照漓江的照片和画，哪项说法有依据？'),
   [t('Omitting distant boats can make the river feel quieter.','省去远船，可能让江面显得更静。'),t('All paintings are more moving than photos.','所有画作都比照片动人。'),t('A bracket gives the boat’s length in meters.','看短线就能知道船长几米。')],0,
   t('We can point to a visible change and offer a possible response. One pair cannot settle every comparison.','可以指出画面的变化，说明可能的感受。一组例子无法决定所有作品的高下。')),
 question(t('How does Zhu connect painting with writing?','朱光潜怎样把绘画和写作联系起来？'),
   [t('He counts brushstrokes and characters.','统计笔画和字数。'),t('He compares how artists and writers choose details.','把画家选景和作者选词作类比。'),t('He describes a painting owned by Confucius.','介绍孔子收藏的一幅画。')],1,
   t('Both painters and writers select what to show. The picture comparison prepares us for the two speeches.','两种创作都要取舍。相片和图画的比较，为两种说法的比较作铺垫。')),
 question(t('Which revision explains how a detail sparks the reader’s imagination?','哪项修改说明了细节怎样引发联想？'),
   [t('Cut the swing because fewer words always work better.','删掉秋千，因为字越少越好。'),t('Keep every word because longer scenes are more accurate.','全都保留，因为越长越准确。'),t('Keep “still moved” because it suggests someone just left.','保留“还在荡”，让人想到有人刚走。')],2,
   t('“Still” tells us the swing was already moving. That detail suggests someone may have been on it a moment ago.','“还”说明秋千先前就在荡，让人想到刚才可能有人坐过。'))
];
const standard=t('Chinese Language Arts · Grade 9, Volume 2, Unit 4 · Georgia 7.T.T.3','统编语文九年级下册第四单元 · 佐治亚州 7.T.T.3');
const rows=list=>list.flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
const fixed=all('[data-zh]').flatMap(el=>[[el.textContent.trim(),'en'],[el.dataset.zh,'zh']]);
const bilingual=all('main [lang]').map(el=>[el.textContent.trim(),el.lang]);
const navigation=()=>[Lab.UI.home,Lab.subject,Lab.topic||Lab.subject?.all?.find(x=>x.id===document.body.dataset.topic)].filter(Boolean);
const menu=all('[data-nav]').flatMap(el=>[[el.dataset.nav,'en'],[el.dataset.navZh,'zh']]);
Lab.onLang(()=>{
  const topic=Lab.topic||Lab.subject?.all?.find(x=>x.id===document.body.dataset.topic);
  const crumb=document.querySelector('.lab-nav .crumb');
  if(!Lab.topic&&topic&&crumb){
    const title=crumb.querySelector('.t')||document.createElement('span');
    title.className='t';title.textContent='/ '+L(topic);crumb.append(title);
    document.title=L(topic)+' · '+L(Lab.UI.home);
  }
  document.querySelector('.lab-footer p').textContent=L(standard);
  document.querySelector('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
  crumb?.querySelector('a')?.setAttribute('aria-label',L(Lab.subject));
  document.querySelector('.lab-lang [data-lang=en]').setAttribute('aria-label',L({en:'English',zh:'英语 EN'}));
  document.querySelector('.lab-lang [data-lang=zh]').setAttribute('aria-label',L({en:'Chinese 中文',zh:'中文'}));
  $('draft').value=drafts[Lab.lang];
  drawRiver();view();showDraft();
});
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const qtext=$('quiz').querySelector('.qtext');
qtext.tabIndex=-1;
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.qnext'))qtext.focus();
  if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus({preventScroll:true});
});
const feedback=$('quiz').querySelector('.feedback');
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
feedback.classList.add('pline');feedback.setAttribute('role','status');
const results=[Lab.UI.right,Lab.UI.again,Lab.UI.nextQ,...quiz.map(q=>{
  const a=q.options[q.answer];return {en:Lab.UI.wrong.en+a.en,zh:Lab.UI.wrong.zh+a.zh};
})];
Lab.readAll(()=>[...fixed,...bilingual,...menu,...rows([...bank,...navigation(),...results]),
  ...criteria.map(c=>[c.word,'zh']),['CC BY 2.0','en'],
  ...Lab.blockTexts(document.querySelector('main'))].map(([s,l])=>[s.replace(/[✅❌️▶↺]/gu,'').trim(),l]));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
})();
