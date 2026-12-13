(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L;
const copy = [];
function B(en, zh) {
  const pair = {en, zh};
  copy.push(pair);
  return pair;
}
function put(id, pair) { $(id).textContent = L(pair); }
function press(button, on) { button.setAttribute('aria-pressed', String(on)); }
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text) el.textContent = text;
  return el;
}

// The picture, clock and text share a single short timeline.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const intro = [
  B('Mei lifts the hammer in the tower. The clock has been silent all winter.','钟楼上，阿梅抬起修好的钟锤。这口钟沉默了整整一个冬天。'),
  B('Lin waits on the pier. Her sister wrote, “Open your yellow umbrella at the first chime. I’ll see you from the ferry.”','小林等在渡口。姐姐在字条上写道：“头一声钟响，你就撑开黄伞。我在船上就能看见你了。”'),
  B('The hammer falls. A low note rolls over the water.','钟锤落下。低低的钟声滚过水面。'),
  B('A yellow umbrella blooms on the pier. Lin’s sister spots the umbrella from the bow and waves. Lin sees her.','渡口开出一朵黄伞。姐姐在船头认出黄伞，挥起手来。小林看见了姐姐。')
];
const controls = {
  pause:B('Pause','暂停'), play:B('Play','播放'), again:B('Ring again','再敲一次'),
  strike:B('Ring the bell','敲响六点的钟'),
  ringing:B('The chime carries across the water. Lin holds the folded umbrella.','钟声传过水面。小林握着收拢的伞。'),
  waiting:B('Lin’s thumb rests on the clasp.','小林的拇指搭在伞扣上。'),
  silent:B('The bell sound is unavailable. Watch for the yellow umbrella.','暂时无法播放钟声。留意渡口的黄伞。'),
  before:B('A clock tower faces a pier. Lin waits with her umbrella folded.','钟楼对着渡口，小林握着收拢的伞。'),
  opening:B('Lin opens her yellow umbrella on the pier.','小林在渡口撑开了黄伞。'),
  after:B('A passenger waves toward the open yellow umbrella.','船上有人朝撑开的黄伞挥手。')
};
const clamp = v => Math.max(0, Math.min(1,v));
const ease = v => 1 - (1-clamp(v))**3;
let t=0, frame=0, previous=0, playing=false, phase=-1, audible=false;
const bell=$('bell');
const strikeAt=7600, duration=11400;
function showMoment(force=false) {
  const p=t-strikeAt, active=p>=0, bloom=ease((p-1380)/740);
  const stage = !active ? 0 : p>=1980 ? 3 : bloom>0 ? 2 : 1;
  $('minute').setAttribute('transform','rotate('+(-6+6*clamp(t/strikeAt))+')');
  $('ferry').setAttribute('transform', 'translate('+(495-119*ease(t/duration))+' '+(356+1.6*Math.sin(t/435))+')');
  $('arm').setAttribute('transform','rotate('+(ease((p-1980)/450)*(-38+21*Math.sin(p/132)))+' -50 -32)');
  $('reflection').setAttribute('transform','translate('+Math.sin(t/530)*5+' 0)');
  $('umbrella').setAttribute('transform','translate(589 257) rotate('+(18-30*bloom)+') scale('+(.07+.93*bloom)+' '+(1.14-.14*bloom)+')');
  [...$('waves').children].forEach((c,i)=>{
    const f=clamp((p-i*265)/1820);
    c.setAttribute('r',43+f*531);
    c.setAttribute('opacity',f===0?0:1-f);
    c.setAttribute('stroke-width',4-f*3);
  });
  if (stage!==phase || force) {
    phase=stage;
    $('hour').textContent=active?'6:00':'5:59';
    put('line1',intro[active?2:0]);
    put('line2',[intro[1],controls.waiting,controls.opening,intro[3]][stage]);
    $('harbor').setAttribute('aria-label',L([controls.before,controls.ringing,controls.opening,controls.after][stage]));
    put('strike',active?controls.again:controls.strike);
  }
}
function tick(now) {
  if (!playing) return;
  if (previous) t=Math.min(duration,t+Math.min(now-previous,100));
  previous=now;
  showMoment();
  if (t<duration) frame=requestAnimationFrame(tick);
  else play(false);
}
function play(on) {
  cancelAnimationFrame(frame);
  playing=on && !reduced.matches;
  previous=0;
  if(t===duration||reduced.matches){
    if(document.activeElement===$('motion'))$('replay').focus({preventScroll:true});
    $('motion').hidden=true;
  }else $('motion').hidden=false;
  put('motion',playing?controls.pause:controls.play);
  if (playing) frame=requestAnimationFrame(tick);
}
function replay() {
  audible=false;
  bell.pause();
  bell.currentTime=0;
  $('soundNote').textContent='';
  t=0; showMoment(true); play(true);
}
function silentBell(){
  if(!audible)return;
  audible=false;
  put('soundNote',controls.silent);
}
bell.addEventListener('error',silentBell);
function chime() {
  $('soundNote').textContent='';
  audible=true;
  bell.currentTime=reduced.matches?0:(t-strikeAt)/1000;
  if(bell.error)bell.load();
  bell.play().catch(err=>{if(err.name!=='AbortError')silentBell();});
}
$('strike').onclick=()=>{t=reduced.matches?duration:strikeAt; showMoment(); play(true); chime();};
$('motion').onclick=()=>{
  if(playing)bell.pause();
  else if(audible&&t>=strikeAt&&t-strikeAt<3000)chime();
  play(!playing);
};
$('replay').onclick=replay;
reduced.addEventListener('change',()=>{
  bell.pause(); audible=false;
  if(reduced.matches){
    t=t>=strikeAt?duration:0;
    showMoment(true);
  }
  play(false);
});

// Four clauses, in the order printed by CNR. A blank row cannot prove repayment.
const debt=B('“Kong Yiji still owes nineteen coins!”','“孔乙己还欠十九个钱呢！”');
const dates=[
  [B('Year’s end','年关'),B('Debt spoken','提到欠账'),
   B('At year’s end the shopkeeper took down the chalkboard and said, '+debt.en,'到了年关，掌柜取下粉板说：'+debt.zh),
   B('The shopkeeper mentions the unpaid debt. The boy never sees Kong again after Kong’s last visit.','掌柜提起没还的账。孔乙己最后一次离店后，伙计再也没见过他。')],
  [B('Dragon Boat','次年端午'),B('Debt repeated','又提欠账'),
   B('At the Dragon Boat Festival the next year, he said again, '+debt.en,'到第二年的端午，又说：'+debt.zh),
   B('“Again” tells us the shopkeeper repeats what he said months earlier at year’s end. The amount stays the same.','“又”说明掌柜重复了几个月前年关时说过的话。账上的数目没变。')],
  [B('Mid-Autumn','中秋'),B('No reminder','没再提账'),
   B('But at Mid-Autumn he said nothing about it.','到中秋可是没有说，'),
   B('At Mid-Autumn, the shopkeeper doesn’t mention the debt. We cannot tell whether the debt was paid.','中秋时，掌柜没再提欠账。不能据此断定欠账已经还清。')],
  [B('Year’s end again','再到年关'),B('Still unseen','仍未见人'),
   B('By year’s end I still hadn’t seen him.','再到年关也没有看见他。'),
   B('This time the boy speaks about Kong’s absence. He doesn’t say whether the shopkeeper mentioned the debt again.','伙计说的是自己没见到人。掌柜有没有再提欠账，文中没有交代。')]
];
const calendar={
  label:B('Four time markers','四个时间标记'), next:B('Next date','翻到下一页'),
  reset:B('Start calendar over','重翻日历'), pin:B('Place bookmark','在此做记号'),unpin:B('Remove mark','去掉标记'),
  photo:B('The tavern sign bears Kong Yiji’s name and a debt of nineteen coins.','咸亨酒店的墙牌上写着孔乙己的名字和“欠十九钱”。'),
  note:B('Bookmark a date. Turn the page and compare what the boy reports.','选个节令做记号。再翻一页，对照伙计的说法。'),
  marked:B('Your mark','你的记号')
};
const remarks=[
  B('The shopkeeper speaks here. This sets up the pattern.','这里掌柜开口提账，为下文的反复作铺垫。'),
  B('The reminder still sounds here. Turn one more page to hear the change.','这里还能听到提醒。再翻一页，听听变化。'),
  B('“But” marks the first explicit silence about the debt in this paragraph.','“可是”一转，这段第一次明写掌柜没提欠账。'),
  B('Here the narrator says he still hasn’t seen Kong. At the previous festival, the shopkeeper didn’t mention the debt.','这里写没见到人。上一处写中秋，掌柜就已经没提欠账。')
];
const pinTexts=dates.map(([d],i)=>B(calendar.marked.en+' · '+d.en+'. '+remarks[i].en,calendar.marked.zh+' · '+d.zh+'。'+remarks[i].zh));
let date=0, pin=-1;
dates.forEach((_,i)=>{
  const b=node('button');
  b.onclick=()=>{date=i; showDate();};
  $('dates').append(b);
});
function showDate(){
  $('plaque').alt=L(calendar.photo);
  $('dates').setAttribute('aria-label',L(calendar.label));
  [...$('dates').children].forEach((b,i)=>{
    b.textContent=L(dates[i][0]); press(b,date===i);
    b.classList.toggle('pinned',pin===i);
    b.setAttribute('aria-label',L(dates[i][0])+(pin===i?' · '+L(calendar.marked):''));
  });
  const [,title,quote,comment]=dates[date];
  put('evidence',title); put('passage',quote); put('reading',comment);
  $('dateNum').textContent=(date+1)+' / 4';
  $('tally').replaceChildren();
  if(date<2) for(let i=0;i<19;i++) $('tally').append(node('i'));
  else $('tally').textContent=date===2?'⋯':'—';
  put('nextDate',date===3?calendar.reset:calendar.next);
  put('mark',pin===date?calendar.unpin:calendar.pin);
  put('bookmark',pin===-1?calendar.note:pinTexts[pin]);
}
$('nextDate').onclick=()=>{date=(date+1)%4;if(!date)pin=-1;showDate();};
$('mark').onclick=()=>{pin=pin===date?-1:date;showDate();};

// The two triples are ordered. Swapping neighbors from opposite strands
// reaches all twenty interleavings without reversing either triple.
const scenes={
  A1:B('Mei finds rust around the pin. The clock’s hammer won’t budge.','阿梅看见转轴上生了锈。钟锤纹丝不动。'),
  A2:B('Mei lets one drop of oil slide down the pin.','阿梅让一滴油顺着转轴滑下去。'),
  A3:B('Mei lifts the hammer. This time it swings freely, ready to strike.','阿梅抬起钟锤。这回它转动自如，只等整点。'),
  B1:B('Lin carries a yellow umbrella to the crowded pier. Her sister’s ferry is due at six.','小林提着黄伞，挤进渡口的人群。姐姐坐的船六点到。'),
  B2:B('Lin reads her sister’s note again. “Open the yellow umbrella at the first chime.”','小林又看了一遍姐姐的字条。“头一声钟响，你就撑开黄伞。”'),
  B3:B('The bow of the ferry comes into view. Lin rests her thumb on the clasp.','船头露出来了。小林把拇指搭在伞扣上。')
};
const minute=id=>[0,50,55,59][id[1]];
const delta=(a,b)=>minute(b)-minute(a);
const cross=(a,b)=>a[0]!==b[0];
const time=id=>'5:'+minute(id);
const orderFrom=letters=>{
  const n={A:0,B:0};
  return [...letters].map(c=>c+(++n[c]));
};
const places={
  A:B('Up in the tower','钟楼上'),B:B('Down on the pier','渡口边')
};
const cue={
  0:B('Just then','这时'),
  4:B('Four minutes later','四分钟后'),5:B('Five minutes later','五分钟后'),9:B('Nine minutes later','九分钟后'),
  '-4':B('Four minutes earlier','四分钟前'),'-5':B('Five minutes earlier','五分钟前'),'-9':B('Nine minutes earlier','九分钟前')
};
const phrasing={};
const key=(a,b)=>a+'-'+b;
function sentence(a,b,style){
  if(!a||!style)return scenes[b];
  if(style===2&&b==='B1')return B('On the pier, Lin squeezes through the crowd with her yellow umbrella. Her sister’s ferry is due at six.','渡口边，小林提着黄伞挤进人群。姐姐坐的船六点到。');
  const prefix=style===1?cue[delta(a,b)]:places[b[0]];
  const body=scenes[b];
  const en=body.en.replace(/^The /,'the ');
  return B(prefix.en+', '+en,prefix.zh+'，'+body.zh);
}
for(const a in scenes)for(const b in scenes){
  if(cross(a,b)||Number(a[1])+1===Number(b[1])) phrasing[key(a,b)]=[scenes[b],sentence(a,b,1),sentence(a,b,2)];
}
const ui={
  moveUp:B('Move earlier','提前一场'),moveDown:B('Move later','推后一场'), edit:B('Edit transition into','修改过渡，转到'),
  label:B('Reading order','阅读顺序'),
  swap:B('Swap the two outlined scenes. Each strand keeps its own order.','交换圈出的两场戏。每条线内部的先后顺序不变。'),
  locked:B('These scenes share a strand. Keep their order and try another pair.','这两场属于同一条线，要保留先后顺序。换一组试试。'),
  group:B('Group by strand','按线分组'),restore:B('Restore my order','恢复我的顺序'),
  both:B('Use the arrows to swap neighboring scenes from different strands. Tap any scene after the first to edit its opening.','用上下箭头交换相邻的两场戏。只能交换不同线上的场景。从第二场起，点正文就能改过渡句。'),
  single:B('Read this strand straight through. Choose Together to return to your edits.','顺着这条线读一遍。点“合起来读”，回到刚才的编排。'),
  ordered:B('One strand runs from 5:50 to 5:59.','单线从五点五十分顺叙到五点五十九分。'),
  rewind:B('A dashed line marks a jump back. Compare the sentences with and without a time cue.','虚线处转写更早的事。试着加上或去掉时间词，比较两种读法。'),
  cued:B('Each jump back has a time cue. “Earlier” tells readers that the next scene happened before this one.','每次回跳都有时间提示。“前”字告诉读者，接下来这一场发生得更早。'),
  together:B('Scenes set in the same minute appear side by side. Readers can follow the repair and the wait at the pier in time order.','同一分钟发生的两场戏排在一起。读者可以按时间顺序看修钟和等船。'),
  grouped:B('One strand finishes before the other begins on the page. The clock jumps back nine minutes.','一条线写完才转到另一条线。时间一下退回九分钟前。'),
  tip:B('A transition guides readers from one scene to the next. Change how the next scene begins. The outline updates too.','过渡句把读者从上一场带入下一场。试着改写下一场的开头，提纲也会跟着变。'),
  previous:B('Previous pair','上一组'),next:B('Next pair','下一组'),
  last:B('Scene six','第六场'),
  unavailable:B('Reading stopped. Check your browser’s voice settings or follow the scenes below.','朗读已停止。可检查浏览器的语音设置，也可以直接阅读下文。'),
  full:B('There’s no room for the whole example. Shorten your draft first.','剩余字数放不下完整示例。请先缩短草稿。'),
  already:B('Your draft already ends with this example.','草稿末尾已有这段示例。'),
  added:B('Example added. Try rewriting the last action.','已追加示例。试着改写最后一个动作。'),
  exampleEnd:B('Sample ending','示例结尾'),exampleCut:B('Sample revision note','示例修改说明'),
  draft:B('Six-scene outline','六场提纲'),save:B('Download requested. The file includes all six scenes in the order shown.','已发起下载，文件按当前顺序收录六场戏。'),
  reverse:B('For example, I dropped the cut from B3 to A1. Lin is about to press the clasp. Jumping back to the rust would interrupt that moment.','例：我放弃了从 B3 直接切到 A1。小林正要按伞扣，此时回头写铁锈，就打断了这一下动作。')
};
const why=[
  [B('This cut takes us back in time. The new sentence gives no time cue.','换线后，时间往回跳了。只写动作，读者可能看不出变化。'),
   B('“Earlier” tells readers to rewind. The scene times show how far.','“前”字提醒读者往回看。两场的时刻能核对回跳了几分钟。'),
   B('The place is clear. The time still jumps back without a cue.','换到哪里很清楚。时间往回跳了，句子里还没有提示。')],
  [B('The two actions share a minute. A quick cut lets the reader connect them.','两处动作在同一分钟。直接换线，读者可以自己发现联系。'),
   B('“Just then” tells readers these two actions overlap.','“这时”点明两边的动作发生在同一时刻。'),
   B('The place changes, but both clocks still show the same minute.','地点变了，两处的时刻却相同。')],
  [B('Time moves forward. A direct cut keeps the pace quick.','时间往前走。直接接动作，节奏紧凑。'),
   B('The time cue measures the gap between the two actions.','时间词交代了两次动作相隔多久。'),
   B('The place cue tells readers where to picture this action. Check the times to see the gap.','地点词点明动作发生在哪里。对照时间，还能看出间隔。')]
];
const endText=[
  B('At six the bell rings over the river. Mei closes her toolbox.','六点，钟声响彻河面。阿梅合上工具箱。'),
  B('Lin opens the yellow umbrella. Her sister waves from the bow.','小林撑开黄伞。船头的姐姐向她挥手。'),
  B('At six the hammer falls. At the first chime, Lin presses the clasp. A yellow umbrella blooms above the crowd. From the bow, her sister waves.','六点，钟锤落下。头一声钟响，小林按下伞扣。人群里开出一朵黄伞。船头的姐姐朝她挥起了手。')
];
const endAdvice=[
  B('We hear the repair succeed. We never see whether the sisters find each other.','钟响了，说明修好了。姐妹俩有没有认出彼此，还悬着。'),
  B('The sisters find each other. Without the chime, we lose the reason Lin opens the umbrella now.','姐妹相认了。少了钟声，就看不出小林为什么偏在此刻撑伞。'),
  B('“At the first chime” echoes the note. When the clock Mei fixed rings, Lin presses the umbrella clasp.','“头一声钟响”照应了字条。阿梅修好的钟一响，小林就按下伞扣。')
];
const initial=()=>orderFrom('ABABAB');
let order=initial(), view='both', selected=1, version=2;
let edits={}, backup=null, history=[];
const draft={en:['',''],zh:['','']};
const styleOf=(a,b)=>edits[key(a,b)]??1;
const prose=(list,i)=>i===0?scenes[list[0]]:phrasing[key(list[i-1],list[i])][styleOf(list[i-1],list[i])];
const visible=()=>view==='both'?order:order.filter(id=>id[0]===view);
const listen=B('Read scenes aloud','朗读场景'),stop=B('Stop reading','停止朗读');
let reading=null;
function stopScenes(){
  if(reading){reading=null;Lab.stopSpeech();}
  $('listenStatus').textContent='';
  put('listen',listen);
  $('scenes').querySelector('.reading')?.classList.remove('reading');
}
$('listen').onclick=()=>{
  if(reading)return stopScenes();
  const list=visible();
  const session=reading={};
  $('listenStatus').textContent='';
  put('listen',stop);
  function read(i){
    const row=$('scenes').children[i];
    if(!row){reading=null;stopScenes();return;}
    row.classList.add('reading');
    const end=ok=>{
      if(reading!==session)return;
      row.classList.remove('reading');
      if(ok)read(i+1);
      else {
        reading=null;
        put('listen',listen);
        put('listenStatus',ui.unavailable);
      }
    };
    const playback=Lab.speak(L(view==='both'?prose(list,i):scenes[list[i]]),{onend:end,inner:true});
    if(playback===null)end(false);
    else if(playback?.pending&&!window.speechSynthesis){
      // A pending manifest can resolve without a voice or an 'end' event.
      setTimeout(()=>{
        if(reading===session&&row.classList.contains('reading')&&!Lab.recordingUrl?.(L(view==='both'?prose(list,i):scenes[list[i]])))end(false);
      },2500);
    }
  }
  read(0);
};
const snapshot=()=>({order:[...order],selected,edits:{...edits},backup});
function remember(){history.push(snapshot()); if(history.length>60)history.shift();}
function restore(s){order=s.order; selected=s.selected; edits=s.edits; backup=s.backup;}
function diagram(list) {
  const host=$('braid');
  const y=s=>s[0]==='A'?22:80;
  const x=i=>100*(i+.5)/list.length;
  let route='';
  list.forEach((s,i)=>{
    if(!i)return;
    const mid=(x(i)+x(i-1))/2;
    route+='<path d="M'+x(i-1)+' '+y(list[i-1])+' C'+mid+' '+y(list[i-1])+' '+mid+' '+y(s)+' '+x(i)+' '+y(s)+'" class="'+(delta(list[i-1],s)<0?'back':'')+'"/>';
  });
  if(!host.firstChild)host.innerHTML='<svg viewBox="0 0 100 102" preserveAspectRatio="none" aria-hidden="true"></svg>';
  host.firstChild.innerHTML='<path class="lanes" d="M0 22H100 M0 80H100"/>'+route;
  for(const badge of host.querySelectorAll('.dot')){
    if(!list.includes(badge.textContent))badge.remove();
  }
  host.setAttribute('role','img');
  host.setAttribute('aria-label',L(ui.label)+' · '+list.join(' → '));
  list.forEach((s,i)=>{
    const badge=host.querySelector('[data-scene="'+s+'"]')||node('span',s);
    badge.dataset.scene=s;
    badge.className='dot '+s[0]+(view==='both'&&(i===selected||i===selected-1)?' picked':'');
    badge.style.left=x(i)+'%'; badge.style.top=y(s)+'px';
    if(!badge.isConnected)host.append(badge);
  });
}
function move(i,d,fromChart=false){
  const j=i+d;
  if(view!=='both'||!order[j]||!cross(order[i],order[j]))return;
  remember();
  [order[i],order[j]]=[order[j],order[i]];
  selected=Math.max(i,j);
  showDesk();
  if(fromChart)return;
  const row=$('scenes').querySelector('[data-id="'+order[j]+'"]');
  const target=row.querySelector('[data-dir="'+d+'"]:enabled')||row.querySelector('button[data-dir]:enabled');
  target.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
}
function renderRow(list,i){
  const id=list[i], prev=list[i-1], all=view==='both', canSelect=all&&i>0;
  const row=node('div',null,'sceneRow '+id[0]+(canSelect&&i===selected?' picked':''));
  row.dataset.id=id;
  const tag=node('div',null,'sceneTag');
  tag.append(node('b',id),node('span',time(id),'lab-readout'));
  if(prev&&delta(prev,id)<0){
    const back=node('strong','↶'+Math.abs(delta(prev,id))+(Lab.lang==='zh'?'分':'m'),'backNum');
    back.setAttribute('data-read-live','');
    tag.append(back);
  }
  row.append(tag);
  const content=node(canSelect?'button':'div',null,'sceneBody pline');
  const line=all?L(prose(list,i)):L(scenes[id]);
  content.textContent=line;
  if(canSelect){
    press(content,i===selected);
    content.setAttribute('aria-label',L(ui.edit)+' '+id+' · '+line);
    content.onclick=()=>{
      selected=i; showDesk();
      $('styles').querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      document.querySelector('.seam').scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
    };
  }
  row.append(content);
  if(all){
    const arrows=node('div',null,'arrows');
    for(const d of [-1,1]){
      const b=node('button',d===1?'↓':'↑');
      b.dataset.dir=d;
      b.setAttribute('aria-label',id+' · '+L(d===1?ui.moveDown:ui.moveUp));
      b.disabled=!list[i+d]||!cross(id,list[i+d]);
      b.onclick=()=>move(i,d);
      arrows.append(b);
    }
    row.append(arrows);
  }
  return row;
}
function showSeam(){
  const a=order[selected-1],b=order[selected],style=styleOf(a,b);
  $('seamName').textContent=a+' → '+b;
  $('swapIds').textContent=a+' ⇄ '+b;
  $('swap').disabled=!cross(a,b);
  put('swapTip',cross(a,b)?ui.swap:ui.locked);
  put('seamTip',ui.tip);
  $('styles').querySelectorAll('button').forEach(el=>press(el,+el.dataset.style===style));
  $('sample').replaceChildren(node('p',L(prose(order,selected-1))),node('p',L(prose(order,selected))));
  put('reason',why[Math.sign(delta(a,b))+1][style]);
  $('leftPair').disabled=$('prevPair').disabled=selected===1;
  $('rightPair').disabled=$('nextPair').disabled=selected===5;
  put('prevPair',ui.previous); put('nextPair',ui.next);
}
function showDesk(){
  stopScenes();
  const list=visible(),all=view==='both';
  const changes=list.filter((s,i)=>i&&cross(list[i-1],s)).length;
  const backs=list.filter((s,i)=>i&&delta(list[i-1],s)<0).length;
  const cued=list.every((s,i)=>!i||delta(list[i-1],s)>=0||styleOf(list[i-1],s)===1);
  $('views').querySelectorAll('button').forEach(el=>press(el,el.dataset.view===view));
  $('changes').textContent=changes;
  $('backs').textContent=backs;
  put('effect',!all?ui.ordered:changes===1?ui.grouped:backs?(cued?ui.cued:ui.rewind):ui.together);
  put('hint',all?ui.both:ui.single);
  const active=document.activeElement;
  $('undo').disabled=!history.length;
  $('alternate').disabled=order.join()===initial().join()&&!backup;
  $('compare').disabled=!backup&&order.join()===orderFrom('AAABBB').join();
  if(active?.disabled&&$('presets').contains(active)){
    $('presets').querySelector('button:enabled')?.focus({preventScroll:true});
  }
  $('weaver').hidden=$('swapTip').hidden=$('presets').hidden=!all;
  put('compare',backup?ui.restore:ui.group);
  diagram(list);
  $('scenes').replaceChildren(...list.map((s,i)=>renderRow(list,i)));
  document.querySelector('.seam').hidden=!all;
  showSeam(); showEnd();
  $('saved').textContent='';
}
$('views').onclick=e=>{
  if(e.target.closest('button')){view=e.target.closest('button').dataset.view;showDesk();}
};
$('compare').onclick=()=>{
  remember();
  if(backup){order=[...backup.order]; selected=backup.selected; backup=null;}
  else{backup={order:[...order],selected};order=orderFrom('AAABBB');selected=3;}
  showDesk();
};
$('alternate').onclick=()=>{remember(); order=initial();selected=1;backup=null;showDesk();};
$('undo').onclick=()=>{if(history.length){restore(history.pop());showDesk();}};
$('reset').onclick=()=>{
  order=initial(); selected=1; edits={}; history=[];backup=null;view='both';version=2;showDesk();
};
$('styles').onclick=e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const a=order[selected-1],s=order[selected];
  if(styleOf(a,s)===+b.dataset.style)return;
  remember();edits[key(a,s)]=+b.dataset.style;showDesk();
};
$('swap').onclick=()=>move(selected-1,1,true);
for(const dir of [-1,1]){
  const b=node('button');
  b.id=dir===-1?'prevPair':'nextPair';
  const chart=$(dir===-1?'leftPair':'rightPair');
  chart.onclick=b.onclick=e=>{
    const pressed=e.currentTarget;
    selected+=dir;showDesk();
    if(pressed.disabled){
      const other=pressed===chart?(dir===-1?'rightPair':'leftPair'):(dir===-1?'nextPair':'prevPair');
      $(other).focus({preventScroll:true});
    }
  };
  $('pairs').append(b);
}
function rejectedExample(){
  return order.join('')==='A1A2A3B1B2B3'?L(ui.reverse):$('example').dataset[Lab.lang];
}
function showEnd(){
  $('example').textContent=rejectedExample();
  $('versions').querySelectorAll('button').forEach(el=>press(el,+el.dataset.end===version));
  put('lastCue',ui.last);
  $('lastStamp').textContent=order[5]+' · '+time(order[5]);
  put('lastLine',prose(order,5));put('closeText',endText[version]);put('test',endAdvice[version]);
  $('savedOrder').textContent=order.join(' → ');
}
$('versions').onclick=e=>{
  const b=e.target.closest('button');
  if(b){version=+b.dataset.end;showEnd();$('saved').textContent='';}
};
const fields=[$('paragraph'),$('rejected')];
fields.forEach((field,i)=>{
  field.oninput=()=>{
    draft[Lab.lang][i]=field.value;
    $('saved').textContent='';
    if(!i)$('insertStatus').textContent='';
  };
});
$('insert').onclick=()=>{
  const box=fields[0];
  const sample=L(endText[version]);
  if(box.value.trimEnd().endsWith(sample))return put('insertStatus',ui.already);
  const next=box.value+(box.value?'\n':'')+sample;
  if(next.length>box.maxLength)return put('insertStatus',ui.full);
  box.value=next;
  box.oninput(); box.focus();
  put('insertStatus',ui.added);
};
$('save').onclick=()=>{
  const text=[
    L(ui.draft),...order.map((id,i)=>(i+1)+'. '+id+' · '+time(id)+'　'+L(prose(order,i))),
    '',fields[0].value.trim()?fields[0].labels[0].dataset[Lab.lang]:L(ui.exampleEnd),fields[0].value.trim()||L(endText[version]),
    '',fields[1].value.trim()?fields[1].labels[0].dataset[Lab.lang]:L(ui.exampleCut),fields[1].value.trim()||rejectedExample()
  ].join('\r\n');
  const a=node('a'); a.download='ferry-'+Lab.lang+'.txt';
  a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  put('saved',ui.save);
};

const pool=[
 [B('Which detail marks time passing in the final shop paragraph?','小说倒数第二段里，什么标明了时间的推移？'),
  B('Year’s end gives way to the Dragon Boat Festival.','年关过去，到了次年端午。'),
  B('The debt stays at nineteen coins.','欠账总是十九个钱。'),
  B('The shop has a chalkboard.','酒店里有一块粉板。'),
  B('The festival names place the repeated words months apart. The amount itself stays fixed.','前后两个节令把同一句话隔开了几个月。数目一直没变。')],
 [B('At Mid-Autumn the shopkeeper doesn’t mention the debt. What does this tell us?','中秋时掌柜没再提账。从中能读出什么？'),
  B('The expected reminder is missing.','读者等着的那句话落空了。'),
  B('Kong has paid the debt.','孔乙己把账还清了。'),
  B('The shop boy knows where Kong went.','伙计知道孔乙己去了哪里。'),
  B('The shop boy says the shopkeeper didn’t mention the debt. He gives no account of a payment or Kong’s whereabouts.','伙计说掌柜没提欠账。至于有没有还账、人去了哪里，他没有交代。')],
 [B('One strand follows a baker. Another follows a courier. How can you check the baker’s sequence?','一条线写面包师，一条线写送货员。怎样检查面包师这条线的顺序？'),
  B('Read just the mixing, baking and packing scenes.','单读和面、烘烤、装袋这几场。'),
  B('Give each scene the same length.','把每场写得一样长。'),
  B('Count every mention of bread.','数一数“面包”出现了几次。'),
  B('With the courier scenes set aside, you can check whether each step prepares the next.','暂时抽走送货员的戏，就能看清前一步能否引出后一步。')],
 [B('Which outline preserves both A1 → A2 and B1 → B2?','哪份提纲同时保留了 A1 → A2 和 B1 → B2 的顺序？'),
  B('B1 → A1 → A2 → B2','B1 → A1 → A2 → B2'),
  B('B2 → A1 → B1 → A2','B2 → A1 → B1 → A2'),
  B('A2 → B1 → B2 → A1','A2 → B1 → B2 → A1'),
  B('B can open and close the story. Within each strand, scene one still comes before scene two.','可以用 B 线开头和收尾。分别看两条线，都是第一场在第二场之前。')],
 [B('At noon a runner starts. At noon her brother lifts a banner elsewhere. How can you show parallel action?','正午，选手起跑。也是正午，弟弟在另一处举起横幅。怎样写出两地同时发生的事？'),
  B('Just then, across the field, her brother lifted the banner.','这时，操场另一头，弟弟举起了横幅。'),
  B('An hour later, her brother lifted the banner.','一小时后，弟弟举起了横幅。'),
  B('The previous day, her brother lifted the banner.','前一天，弟弟举起了横幅。'),
  B('“Just then” shows that both actions occur at the same time. “Across the field” tells us where her brother is.','“这时”说明两件事同时发生。“操场另一头”交代弟弟的位置。')],
 [B('A 5:59 tower scene cuts to the pier at 5:50. Which transition fits?','从五点五十九分的钟楼切到五点五十分的渡口。用哪句过渡？'),
  B('Nine minutes earlier, on the pier…','九分钟前，渡口边……'),
  B('At that same moment, on the pier…','同一时刻，渡口边……'),
  B('Nine minutes later, on the pier…','九分钟后，渡口边……'),
  B('The second scene happened nine minutes before the first. A time cue makes the return clear.','后写的事早发生了九分钟。“前”字点明时间回跳。')],
 [B('A stagehand repairs a spotlight. A dancer waits for the light before taking her first step. Which ending connects both actions?','一人在修舞台灯。舞者等灯亮了才起舞。哪个结尾让两线交会？'),
  B('The lamp lit up. The dancer stepped into the circle.','灯亮了。舞者一步踏进光圈。'),
  B('The stagehand put away a wrench.','修灯的人收起扳手。'),
  B('The dancer remembered yesterday’s practice.','舞者想起了昨天的排练。'),
  B('The light proves the repair worked and gives the dancer a cue.','光圈既让人看出灯修好了，又成了起舞的信号。')],
 [B('A draft switches strands after every sentence. Readers keep losing track. Which edit could help?','初稿每句都换线，读者跟不上。哪种改法值得试试？'),
  B('Stay with one action until a natural pause. Then name the new place.','先把一个动作写到停顿处，再点出新地点。'),
  B('Add two more strands.','再加两条线。'),
  B('Remove every place and time cue.','删去所有时间词和地点词。'),
  B('A pause lets readers finish picturing one action. The place cue leads them into the next.','停一停，让读者看清前一个动作。再用地点词把人带进下一场。')]
];
const bank=pool.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
  const next=e.target.closest('.qnext');
  if(!next&&!e.target.closest('.opt'))return;
  const target=$('quiz').querySelector(next?'.qtext':'.explain');
  target.tabIndex=-1;
  target.focus({preventScroll:true});
  const bounds=target.getBoundingClientRect();
  if(bounds.top<70||bounds.bottom>innerHeight-18)target.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
});

// Keep authored prose separate from editable drafts and live time/count readouts.
document.querySelectorAll('main [data-zh],header [data-zh]').forEach(el=>B(el.dataset.en??el.textContent,el.dataset.zh));
for(const el of document.querySelectorAll('.source figcaption,.standards')){
  const combined=lang=>[...el.children].map(link=>link.dataset[lang]??link.textContent).join(' · ');
  B(combined('en'),combined('zh'));
}
bank.forEach(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh));
copy.push(Lab.UI.right,Lab.UI.nextQ,Lab.UI.again);
const rows=items=>items.flatMap(item=>['en','zh'].flatMap(lang=>{
  const value=item[lang], plain=value.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu,' ').replace(/\s+/g,' ').trim();
  return value===plain||!plain?[[value,lang]]:[[value,lang],[plain,lang]];
}));
const passages=new Set([...dates.map(d=>d[2].zh),document.querySelector('#ledger details blockquote').dataset.zh]);
Lab.readAll(()=>rows(copy).map(([s,lang])=>passages.has(s)?[s,lang,{style:'prose',work:'孔乙己'}]:[s,lang]));
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(rows(pool.flat()));
Lab.onLang(()=>{
  if(Lab.lang==='zh'){
    for(const heading of document.querySelectorAll('header h1,#ledger h2,#ending h2')){
      const [start,rest]=heading.dataset.zh.split('，');
      heading.replaceChildren(start+'，',node('span',rest,'titlePhrase'));
    }
  }
  for(const link of document.querySelectorAll('.lab-nav .home,.lab-nav .crumb a')){
    link.setAttribute('aria-label',link.querySelector('span').textContent);
  }
  document.querySelector('.lab-lang [data-lang="en"]')?.setAttribute('aria-label',Lab.lang==='zh'?'英语':'English');
  // The catalog supplies only a Chinese textbook reference. Reuse the bilingual citation here.
  const footer=document.querySelector('.lab-footer > p');
  if(footer&&Lab.topic)footer.textContent=document.querySelector('.standards span').dataset[Lab.lang];
  fields.forEach((field,i)=>{field.value=draft[Lab.lang][i];});
  if($('soundNote').textContent)put('soundNote',controls.silent);
  $('insertStatus').textContent='';
  showMoment(true);play(playing);showDate();showDesk();
});
replay();
})();
