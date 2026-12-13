(() => {
'use strict';
const $ = id => document.getElementById(id), L=Lab.L;
const clips = [];
const plain=s=>s.replace(/\s+/gu,' ').trim();
function B(en,zh){ clips.push([plain(en),'en'],[plain(zh),'zh']); return {en,zh}; }
function put(el,t){ if(typeof el==='string')el=$(el); el.textContent=L(t); }
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const btn=(id,action)=>{
  const b=document.createElement('button');
  b.className='pline'; b.onclick=action; $(id).append(b); return b;
};
document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('p[lang]').forEach(p=>clips.push([p.textContent,p.lang]));
document.querySelectorAll('header button,main button,header a,main a').forEach(el=>el.classList.add('pline'));
document.querySelectorAll('a[href^="https:"]').forEach(a=>{a.target='_blank';a.rel='noopener';});
Lab.ready(()=>{
  // Also show the lesson title when the catalog still marks this topic as upcoming.
  const crumb=document.querySelector('.lab-nav .crumb'), heading=document.querySelector('h1');
  if(!Lab.topic && crumb && !crumb.querySelector('.t')){
    const slot=document.createElement('span'), name=document.createElement('span');
    name.textContent=heading.textContent; name.dataset.zh=heading.dataset.zh;
    slot.className='t'; slot.append('/ ',name); crumb.append(slot);
  }
});
const cards=[
 {row:0, label:B('First awards today','今天首次颁奖'),short:B('First prizes','首次颁奖'),
  key:B('“Today”','“今天”'),time:B('Dec 10, 1901','1901 年 12 月 10 日'),
  quote:B('awarded for the first time today','今天首次颁发'),
  note:B('“Today” points back to the filing date. “First” marks the start of a series. The news is the award ceremony.','“今天”要回到电头找日期。“首次”说明这是头一回。当天的新闻是颁奖。')},
 {row:1, label:B('Nobel wrote his will','诺贝尔立遗嘱'),short:B('The will','立遗嘱'),
  key:B('The will','遗嘱落款'),time:B('Nov 27, 1895','1895 年 11 月 27 日'),
  quote:B('under Nobel’s will','根据诺贝尔的遗嘱'),
  note:B('“Under” introduces the basis for the prizes. A will gives instructions for after death. The date comes from the will itself.','“根据”引出设奖的依据。遗嘱是对身后事的安排。具体日期来自遗嘱原件。')},
 {row:0, label:B('Röntgen wins physics prize','伦琴获物理学奖'),short:B('Physics prize','物理学奖'),
  key:B('“This year”','“今年”'),time:B('1901 awards','1901 年颁奖'),
  quote:B('this year’s winners','今年的诺贝尔奖的获得者'),
  note:B('“This year” gives us 1901. The opening lines link the list to today’s ceremony. Röntgen discovered X-rays earlier, in 1895.','“今年”只点明年份，是 1901 年。联系开头，才知道名单对应当天的颁奖。伦琴早在 1895 年就发现了 X 射线。')},
 {row:2, label:B('Interest pays for prizes','每年用利息发奖'),short:B('Annual interest','每年利息'),
  key:B('“Each year”','“每年”'),time:B('A continuing plan','持续的安排'),
  quote:B('each year’s interest will pay for the five Nobel Prizes','每年的利息将支付这5种诺贝尔奖金'),
  note:B('“Each year” signals repetition. “Will” looks ahead from 1901. Interest is money earned on a sum set aside.','“每年”表示反复，“将”从当时指向以后。利息是这笔资金产生的收益。这里写的是长期安排。')}
];
const rows=[
 [B('Award day','颁奖当天'),B('Dec 10, 1901','1901.12.10')],
 [B('Earlier','此前'),B('1895','1895 年')],
 [B('Ongoing','持续安排'),B('Each year','每年')]
];
const ui={
 pin:B('Pin dateline','钉住电头'),free:B('Unpin dateline','取下电头'),
 label:B('Reuters · Stockholm · Dec 10, 1901','路透社 · 斯德哥尔摩 · 1901 年 12 月 10 日'),
 loose:B('Dateline unpinned','电头已取下'),
 cue:B('TEXT CLUE　/　TRANSLATION','课文线索　/　英译'),
 pause:B('Pause','暂停'),resume:B('Continue','继续'),inspect:B('See clue','看线索'),
 looseCard:B('Tap a row to place this strip.','点一行，把这张纸条放上去。'),
 ok:B('The time clue fits this row.','这行与时间线索相符。'),
 move:B('The strip is in a different row from the one shown above. Select “Follow the clue” to see where it belongs.','虚线纸条所在的行与上方时间不同。点“按线索归位”，看看它移到哪里。'),
 watch:B('Check the dates or time words on the other dashed strips.','再核对其他虚线纸条上的日期或时间词。'),
 finish:B('All four strips are in the right rows. The dateline above them names the source.','四张纸条都放对了。上方的电头标明了来源。'),
 pinNext:B('All four strips are in the right rows. Pin the dateline so the source is visible too.','四张纸条都放对了。钉住电头，让读者也能看到来源。'),
 audio:B('Listen to the Chinese dispatch','听中文课文朗读')
};
const state={placed:[], selected:0, pinned:false, playing:false, step:0};
let timer=0, drag=null, due=0, remaining=1100;
const receiver=document.querySelector('.receiver');
const tape=cards.map((c,i)=>{
  const b=btn('tape',()=>{ stop(true); state.selected=i; paint(); });
  b.dataset.code=String.fromCharCode(65+i);
  b.onpointerdown=e=>beginDrag(e,i);
  b.onpointermove=dragMove;
  b.onpointerup=e=>endDrag(e,true);
  b.onpointercancel=b.onlostpointercapture=e=>endDrag(e,false);
  return b;
});
const tracks=rows.map((r,i)=>{
  const b=btn('tracks',()=>place(state.selected,i));
  b.className='track';
  b.innerHTML='<span class="trackname"><b class="pline"></b><small class="pline"></small></span><span class="slips"></span>';
  return b;
});
function paint(landed=-1){
  const {placed,selected,pinned,playing,step}=state;
  const current=cards[selected];
  receiver.classList.toggle('running',playing);
  receiver.classList.toggle('paused',!playing&&step<cards.length);
  put('word',current.key);put('when',current.time);
  if($('signal').dataset.selected!==String(selected)){
    $('signal').dataset.selected=selected;
    if(!motion.matches)$('when').animate?.([{opacity:.5,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:280});
  }
  put('pin',pinned?ui.free:ui.pin); pressed($('pin'),pinned);
  put('stamp',pinned?ui.label:ui.loose);
  put('pause',step>=cards.length?ui.inspect:playing?ui.pause:ui.resume);
  tape.forEach((b,i)=>{
    put(b,cards[i].label); pressed(b,selected===i);
    b.setAttribute('aria-label',b.dataset.code+' · '+L(cards[i].label));
  });
  tracks.forEach((b,r)=>{
    const [name,date]=rows[r], host=b.lastElementChild;
    put(b.querySelector('b'),name);put(b.querySelector('small'),date);
    b.classList.toggle('active',r===placed[selected]);
    host.replaceChildren();
    const names=[];
    cards.forEach((c,i)=>{
      if(placed[i]!==r)return;
      const piece=document.createElement('span');
      piece.className='pline copy'+(c.row===r?'':' review');
      piece.dataset.code=tape[i].dataset.code;
      put(piece,c.short);host.append(piece);
      names.push(piece.dataset.code+' '+L(c.short));
      if(i===selected)piece.classList.add('selected');
      if(i===landed && !motion.matches && piece.animate){
        const from=tape[i].getBoundingClientRect(), to=piece.getBoundingClientRect();
        piece.animate([{transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) rotate(-6deg)',opacity:.6},{transform:'none',opacity:1}],{duration:440,easing:'cubic-bezier(.2,.7,.25,1)'});
      }
    });
    b.setAttribute('aria-label',[L(name),L(date),...names].join(' · '));
  });
  const count=placed.filter(r=>r>=0).length;
  $('count').textContent=Lab.lang==='zh'?'已放 '+count+' / 4':count+' / 4 placed';
  put('cueLabel',ui.cue);
  $('pair').firstElementChild.textContent=current.quote.zh;
  $('pair').lastElementChild.textContent=current.quote.en;
  put('why',current.note);
  const at=placed[selected], other=placed.some((r,i)=>r>=0&&r!==cards[i].row);
  put('placement',at<0?ui.looseCard:at!==current.row?ui.move:other?ui.watch:count===4?(pinned?ui.finish:ui.pinNext):ui.ok);
  $('placement').classList.toggle('complete',count===4&&!other&&pinned);
  const focused=document.activeElement;
  $('lift').disabled=at<0;
  $('follow').disabled=at===current.row;
  if($('lift').disabled && focused===$('lift'))$('follow').focus();
  if($('follow').disabled && focused===$('follow'))$('lift').focus();
}
function freeze(){
  if(timer)remaining=Math.max(0,due-performance.now());
  clearTimeout(timer);timer=0;
}
function schedule(delay){
  freeze();due=performance.now()+delay;
  timer=setTimeout(advance,delay);
}
function stop(manual=false){
  freeze();state.playing=false;
  if(manual)state.step=cards.length;
}
function place(i,r){
  stop(true);state.selected=i;state.placed[i]=r;paint(r>=0?i:-1);
}
function advance(){
  const i=state.step++;
  state.placed[i]=cards[i].row;state.selected=i;
  if(state.step===cards.length)stop();else schedule(2100);
  paint(i);
}
function play(){
  state.playing=true;paint();schedule(remaining);
}
function start(demo){
  cancelDrag();
  stop();remaining=1100;
  receiver.classList.remove('running','paused');
  state.selected=0;state.placed=cards.map(()=>-1);state.pinned=demo;
  state.step=demo?0:cards.length;
  if(demo&&!motion.matches){
    play();
    for(const animation of $('pulse').getAnimations())animation.currentTime=0;
  }
  else {
    if(demo){ state.placed=cards.map(c=>c.row);state.step=cards.length; }
    paint();
  }
}
$('pause').onclick=()=>{
  if(state.step===cards.length){
    $('cueLabel').focus({preventScroll:true});
    $('cueLabel').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
  }else if(state.playing){stop();paint();}else play();
};
$('replay').onclick=()=>start(true);
$('reset').onclick=()=>start(false);
$('follow').onclick=()=>place(state.selected,cards[state.selected].row);
$('lift').onclick=()=>place(state.selected,-1);
$('pin').onclick=()=>{state.pinned=!state.pinned;paint();};
motion.addEventListener('change',()=>{if(motion.matches&&state.playing){stop();paint();}});
function beginDrag(e,i){
  if(e.button!==0||!e.isPrimary||drag)return;
  // Freeze the demonstration before a long press can change the selected strip.
  freeze();
  receiver.classList.add('holding');
  drag={id:e.pointerId,i,x:e.clientX,y:e.clientY};
  e.currentTarget.setPointerCapture(e.pointerId);
}
function hoverRow(e){
  return tracks.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('button'));
}
// A short screen may show the tape but only the first destination.
function guideDrag(){
  drag.frame=0;
  const {clientY}=drag, box=$('tracks').getBoundingClientRect();
  const down=clientY>innerHeight-55 && box.bottom>innerHeight-8;
  const up=clientY<110 && box.top<72;
  if(down||up){
    window.scrollBy({top:down?7:-7,behavior:'instant'});
    drag.frame=requestAnimationFrame(guideDrag);
  }
  const row=hoverRow(drag);
  tracks.forEach((b,j)=>b.classList.toggle('hover',row===j));
}
function dragMove(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.copy){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
    const copy=document.createElement('div');
    copy.className='flying';copy.setAttribute('aria-hidden','true');
    put(copy,cards[drag.i].label);document.body.append(copy);drag.copy=copy;
  }
  drag.clientX=e.clientX;drag.clientY=e.clientY;
  if(!drag.frame)drag.frame=requestAnimationFrame(guideDrag);
  drag.copy.style.left=Math.max(4,Math.min(innerWidth-drag.copy.offsetWidth-4,e.clientX-40))+'px';
  drag.copy.style.top=(e.clientY-drag.copy.offsetHeight-8)+'px';
}
function endDrag(e,commit){
  if(!drag||drag.id!==e.pointerId)return;
  if(drag.frame)cancelAnimationFrame(drag.frame);
  const {copy,i}=drag;drag=null;
  receiver.classList.remove('holding');
  copy?.remove();tracks.forEach(b=>b.classList.remove('hover'));
  // Ignore the synthetic click even if Escape came long before pointerup.
  // A new press always starts fresh. Keyboard activation has detail zero.
  if(copy||!commit)suppressClick=tape[i];
  const row=commit&&copy?hoverRow(e):-1;
  if(row!==-1)place(i,row);
  else if(state.playing)schedule(remaining);
}
let suppressClick=null;
document.addEventListener('pointerdown',()=>{suppressClick=null;},true);
document.addEventListener('click',e=>{
  if(suppressClick&&e.detail&&suppressClick.contains(e.target)){
    e.preventDefault();e.stopImmediatePropagation();suppressClick=null;
  }
},true);
function cancelDrag(){
  if(drag)endDrag({pointerId:drag.id},false);
}
window.addEventListener('blur',cancelDrag);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')cancelDrag();
});
$('reading').onerror=()=>{$('silent').hidden=false;};
$('reading').onplaying=()=>{$('silent').hidden=true;};

const drafts=[
 B('The first Nobel Prizes were awarded today.','今天，首届诺贝尔奖颁发。'),
 B('The first Nobel Prizes were awarded on December 10, 1901.','1901 年 12 月 10 日，首届诺贝尔奖颁发。'),
 B('Reuters reported that the first Nobel Prizes were awarded today.','据路透社报道，今天颁发了首届诺贝尔奖。'),
 B('Reuters reported that the first Nobel Prizes were awarded on December 10, 1901.','据路透社报道，1901 年 12 月 10 日颁发了首届诺贝尔奖。')
];
const notes=[
 B('Two clues are missing. A reader needs the date and the source.','少了两条线索。读者还得找日期和来源。'),
 B('The date is clear. The reader still needs a source to check.','日期清楚了。读者还得找消息来源，才能核对。'),
 B('Reuters gives a source. “Today” still needs a date.','路透社交代了来源。“今天”还得有个日期。'),
 B('The sentence gives the date and the source. The longer report lists the winners.','这句话交代了日期和来源。获奖名单见原报道。')
];
const dateActions=[B('Write the date','写全日期'),B('Use “today”','换成“今天”')];
const creditActions=[B('Name the source','补入来源'),B('Cut the source','删去来源')];
let draft=3;
function edit(){
  put('editNote',notes[draft]);
  const line=$('bulletin'), text=L(drafts[draft]);
  const parts=text.split(/(据路透社报道|Reuters reported|1901 年 12 月 10 日|December 10, 1901|今天|today)/);
  line.replaceChildren(...parts.map((part,i)=>{
    if(i%2===0)return part;
    const mark=document.createElement('mark');
    mark.className=/据|Reuters/.test(part)?'byline':'eventDate';
    mark.textContent=part;return mark;
  }));
  put('dateEdit',dateActions[draft&1]);put('creditEdit',creditActions[draft>>1]);
}
$('dateEdit').onclick=()=>{draft^=1;edit();};
$('creditEdit').onclick=()=>{draft^=2;edit();};
$('draftReset').onclick=()=>{draft=3;edit();};
const missing=B('Unstated here','这段未交代'), foundation=B('Nobel Foundation','诺贝尔基金会');
const endings=[
 [B('Fold away','折起末段'),B('PARAGRAPH 4　/　FOLDED','第四段　/　已折起'),
  B('Only the source of the money remains in view.','眼前只留下了奖金的出处。'),missing,missing,
  B('Does managing the money include judging?','管钱的人也负责评奖吗？'),
  B('It’s tempting to assume the people managing the money also judge. The visible line gives only the source of the money. Neither role has a name yet.','读者可能以为，谁管钱，谁就评奖。眼前这句话只交代了钱的来处。两项工作由谁负责，都还没说。')],
 [B('Restore one job','补回管理一句'),B('PARAGRAPH 4　/　ONE JOB','第四段　/　一项职责'),
  B('The Nobel Foundation manages the investments.','诺贝尔基金会管理这笔资金的投资。'),foundation,missing,
  B('One job explained','只说明了一项职责'),
  B('The sentence names the Foundation as the fund manager. We still need to check who judges the prizes.','这句话说明基金会管钱。谁负责评奖，还要往下看。')],
 [B('Add just “but…”','只补“但……”'),B('PARAGRAPH 4　/　A LIMIT','第四段　/　限定职责'),
  B('The Nobel Foundation manages the investments but has no part in choosing winners.','诺贝尔基金会管理这笔资金的投资，但不参与评奖。'),foundation,B('Foundation ruled out','已排除基金会'),
  B('One possibility ruled out','先排除一种可能'),
  B('One extra clause rules out the Foundation. It still leaves the actual judges unnamed.','多这半句话，就能排除基金会。至于谁来评，还要往下读。')],
 [B('Unfold all','展开末段'),B('PARAGRAPH 4　/　IN BRIEF','第四段　/　大意'),
  B('Nobel’s estate funded the prizes. Annual interest would pay for them. The Foundation manages investments but does not judge. The report assigns judging to prize committees.','诺贝尔的遗产用来设立奖金。每年用利息支付。基金会管理投资，但不参与评奖。课文接着写到评委会的评议权。'),foundation,B('Prize committees','诺贝尔奖评委会'),
  B('Follow both verbs','顺着两个动词读'),
  B('The report uses “manages” for the Foundation and “judging” for the committees. The two jobs belong to different groups.','课文把“管理”和基金会相连，把“评议”和评委会相连。两项工作分属不同机构。')]
];
let fold=3,foldTimer=0;
const foldButtons=endings.map((a,i)=>btn('edits',()=>showEnd(i)));
const playEnd=btn('edits',null);
const sequence=B('Replay steps','重播过程'), halt=B('Stop replay','停止重播'), stepNext=B('Next step','下一步');
function showEnd(i,run=false){
  clearTimeout(foldTimer);foldTimer=0;fold=i;
  if(run&&i<3&&!motion.matches)foldTimer=setTimeout(()=>showEnd(i+1,true),4700);
  paintEnd();
  if(!motion.matches&&$('flap').animate)$('flap').animate([{transform:'perspective(800px) rotateX(-28deg)',transformOrigin:'top',opacity:.5},{transform:'none',opacity:1}],{duration:340});
}
function paintEnd(){
  $('flap').classList.toggle('folded',fold===0);
  ['flapLabel','last','manager','judge','reasonTitle','reason'].forEach((k,i)=>put(k,endings[fold][i+1]));
  foldButtons.forEach((b,i)=>{put(b,endings[i][0]);pressed(b,i===fold);});
  put(playEnd,foldTimer?halt:motion.matches?stepNext:sequence);
}
playEnd.onclick=()=>{if(motion.matches)showEnd((fold+1)%4);else if(foldTimer)showEnd(fold);else showEnd(0,true);};
motion.addEventListener('change',()=>showEnd(fold));

const paperClaim=B('Röntgen won the 1901 physics prize for discovering X-rays.','伦琴因发现 X 射线获得 1901 年诺贝尔物理学奖。');
const moneyClaim=B('Annual interest was meant to fund the prizes.','按遗嘱，每年用基金的利息支付奖金。');
const summary='https://www.nobelprize.org/prizes/physics/1901/summary/';
const summaryLabel=B('Open the 1901 physics record','打开 1901 年物理学奖档案');
const files=[
 [B('Physics','物理学奖'),paperClaim,B('1901　/　PHYSICS RECORD','1901　/　物理学奖档案'),
  B('The archive names Wilhelm Conrad Röntgen. It credits his discovery of rays later named after him. His profile identifies those rays as X-rays.','档案记载，得主是威廉·康拉德·伦琴。授奖理由提到他发现了后来以他命名的射线。人物资料说明这就是 X 射线。'),
  B('Confirmed. The year, prize, name and discovery match.','可以核实。年份、奖项、姓名和发现一一对应。'),summaryLabel,summary],
 [B('Money','奖金来源'),moneyClaim,B('1901　/　SAME PHYSICS RECORD','1901　/　仍查物理学奖档案'),
  B('This entry gives the recipient and the reason. It gives no rule about interest.','这页写明了得主和授奖理由。它没有写利息怎么用。'),
  B('Check the will to see how Nobel intended the interest to be used.','查一查遗嘱，看诺贝尔怎样安排利息的用途。'),summaryLabel,summary],
 [B('Will','遗嘱'),moneyClaim,B('1895　/　NOBEL’S WILL','1895　/　诺贝尔的遗嘱'),
  B('Paris, November 27, 1895. Nobel directed that his remaining assets form a fund. Each year, its interest would be divided into five equal parts.','1895 年 11 月 27 日，巴黎。诺贝尔要求把剩余财产设为基金。每年把利息平均分成五份，用来发奖。'),
  B('Confirmed as a plan. A will alone cannot prove that a later payment happened.','可以核实当时的安排。仅凭遗嘱，不能证明后来哪笔钱已经发出。'),
  B('Read Nobel’s will','读诺贝尔遗嘱'), 'https://www.nobelprize.org/alfred-nobel/full-text-of-alfred-nobels-will-2/'],
 [B('Foundation','基金会'),B('The Foundation manages Nobel’s assets.','基金会负责管理诺贝尔留下的资产。'),B('NOBEL FOUNDATION　/　DUTIES','诺贝尔基金会　/　职责'),
  B('The Foundation describes managing the assets and protecting the independence of the institutions that choose winners.','基金会介绍了管理资产的职责。它还要保障各授奖机构独立评奖。'),
  B('Confirmed. Managing investments and choosing winners are separate jobs.','可以核实。管理投资和选出得主由不同机构负责。'),
  B('Read the Foundation’s description','读基金会的职责说明'),'https://www.nobelprize.org/the-nobel-prize-organisation/the-nobel-foundation/']
];
let file=0,zoom=false;
const tabs=files.map((f,i)=>btn('files',()=>{file=i;archive();}));
const closeUp=B('See the ring at 2.7×','放大 2.7 倍看戒指'), full=B('Show the whole X-ray','看完整照片');
const portrait=B('Portrait of Wilhelm Conrad Röntgen','威廉·康拉德·伦琴肖像');
function archive(){
  tabs.forEach((b,i)=>{put(b,files[i][0]);pressed(b,i===file);});
  ['claim','fileName','record','limit','fileLink'].forEach((id,i)=>put(id,files[file][i+1]));
  $('fileLink').href=files[file][6];
  $('portrait').alt=L(portrait);
  $('radiograph').setAttribute('aria-label',L(zoom?full:closeUp));
  pressed($('radiograph'),zoom);put('zoom',zoom?full:closeUp);
}
$('zoom').onclick=$('radiograph').onclick=()=>{zoom=!zoom;archive();};
for(const image of [$('portrait'),$('hand')]){
  const fail=()=>{
    $('noImage').hidden=false;
    if(image.id==='hand')$('radiograph').hidden=$('zoom').hidden=true;
    else image.hidden=true;
  };
  image.onerror=fail;if(image.complete&&!image.naturalWidth)fail();
}
let ready=false;
Lab.onLang(()=>{
  cancelDrag();
  if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
  for(const a of document.querySelectorAll('.lab-nav .home,.lab-nav .crumb a')){
    a.setAttribute('aria-label',a.querySelector('span').textContent);
  }
  $('reading').setAttribute('aria-label',L(ui.audio));
  if(!ready){ready=true;start(true);}else paint();
  edit();paintEnd();archive();
});

const pool=[
 [B('What can the dateline establish on its own?','只看电头，可以确定什么？'),
 B('Reuters filed from Stockholm on December 10, 1901.','路透社于 1901 年 12 月 10 日从斯德哥尔摩发电。'),
 B('Every prize was presented in Stockholm.','所有奖都在斯德哥尔摩颁发。'),
 B('Nobel signed his will in Stockholm.','诺贝尔在斯德哥尔摩签了遗嘱。'),
 B('The dateline identifies a source, a sending place and a date. Event locations need more evidence.','电头交代消息来源、发电地和发电日期。确定活动地点还要看正文。')],
 [B('A reader opens the dispatch on December 12, 1901. Which day does “today” mean?','读者在 1901 年 12 月 12 日读到电讯。“今天”是哪一天？'),
 B('December 10, 1901','1901 年 12 月 10 日'),B('December 12, 1901','1901 年 12 月 12 日'),B('November 27, 1895','1895 年 11 月 27 日'),
 B('The lead reports the first awards from the writer’s point in time. Use the filing date.','导语从发稿时的角度报道首次颁奖。“今天”要对照电头的日期。')],
 [B('Why does the report refer to Nobel’s will?','报道提到诺贝尔的遗嘱，有什么作用？'),
 B('It explains the origin of the prizes.','交代设奖的依据，补充背景。'),B('It dates the first award ceremony.','标明首届颁奖典礼的日期。'),B('It names the first physics winner.','公布首届物理学奖得主。'),
 B('Nobel’s 1895 will sets out how to fund the prizes. That background helps explain the 1901 event.','诺贝尔在 1895 年的遗嘱中安排了奖金来源。这段背景解释了 1901 年颁奖的由来。')],
 [B('Which wording points beyond one ceremony?','哪处用词把时间延伸到一次颁奖以后？'),
 B('Interest will pay for prizes each year.','每年用利息支付奖金。'),B('The prizes were awarded today.','今天颁发了奖项。'),B('This year’s winners include Röntgen.','今年的获奖者中有伦琴。'),
 B('“Each year” signals repetition. The sentence explains the continuing financial plan.','“每年”表示反复。这句话说明奖金来源的长期安排。')],
 [B('A draft says only that the Foundation manages investments. What remains open?','草稿只写了基金会管理投资。还有什么不能确定？'),
 B('Who selects the winners.','谁来选出得主。'),B('Whether the draft mentions a foundation.','草稿有没有提到基金会。'),B('Who manages the investments.','谁管理投资。'),
 B('Managing money gives no evidence of the right to judge. The ending makes that limit explicit.','管钱不能推出有评奖权。末段明说了这一限制。')],
 [B('Which source directly supports the rule about annual interest?','要核实每年用利息发奖的安排，哪份材料最直接？'),
 B('Nobel’s will.','诺贝尔的遗嘱。'),B('The physics prize summary.','物理学奖获奖摘要。'),B('The hand X-ray.','手部 X 光片。'),
 B('The will states how to use the interest. The prize record names a winner and a discovery.','遗嘱交代利息的用途。获奖摘要提供得主和发现。')],
 [B('What can the prize record and Röntgen’s profile confirm together?','获奖档案和伦琴的人物资料合起来能核实什么？'),
 B('His discovery of X-rays earned him the 1901 physics prize.','他因发现 X 射线获 1901 年物理学奖。'),B('He discovered X-rays on award day.','他在颁奖当天发现 X 射线。'),B('He was given the prize for photographing a ring.','他因拍下戒指而获奖。'),
 B('The record credits the discovery. His profile describes his work in 1895, before the award.','授奖理由写的是发现射线。人物资料把这项研究追溯到获奖前的 1895 年。')],
 [B('Which sentence keeps both time and source when clipped from the story?','哪句话单独剪下来，仍保留了日期和消息来源？'),
 B('Reuters reported that the first Nobel Prizes were awarded on December 10, 1901.','据路透社报道，1901 年 12 月 10 日颁发了首届诺贝尔奖。'),
 B('Reuters reported that the first Nobel Prizes were awarded today.','据路透社报道，今天颁发了首届诺贝尔奖。'),
 B('The first Nobel Prizes were awarded on December 10, 1901.','1901 年 12 月 10 日，首届诺贝尔奖颁发。'),
 B('A full date fixes the event in time. Naming Reuters lets a reader trace the report.','完整日期确定事件时间。点明路透社，读者就能追查出处。')]
];
const bank=pool.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
for(const el of $('quiz').querySelectorAll('.explain,.feedback,.qnext')){
  el.classList.add('pline');
  if(!el.matches('button'))el.setAttribute('aria-live','polite');
}
$('quiz').addEventListener('click',e=>{
  const next=e.target.closest('.qnext');
  if(!next&&!(e.detail===0&&e.target.closest('.opt')))return;
  const target=$('quiz').querySelector(next?'.qtext':'.feedback');
  target.tabIndex=-1;target.focus();
});
const clean=s=>s.replace(/[✅❌▶]/gu,'').trim();
for(const q of bank)B(clean(Lab.UI.wrong.en+q.options[0].en),clean(Lab.UI.wrong.zh+q.options[0].zh));
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(clean(t.en),clean(t.zh));
Lab.readAll(()=>clips);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(pool.flat().flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
})();
