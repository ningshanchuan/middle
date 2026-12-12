(() => {
'use strict';
const { $, $$, L } = Lab;
const clips = [];
// Match the shared reader, which omits decorative icons and collapses spaces.
function spoken(text) {
  return Lab.speechNorm(text.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu,' '));
}
function pair(en, zh) {
  clips.push([spoken(en),'en'], [spoken(zh),'zh']);
  return {en, zh};
}
// Preserve the authored strings before the shared translator and pinyin run.
$$('header [data-zh], main [data-zh]').forEach(el => pair(el.textContent.trim(), el.dataset.zh));
const alignment=pair('Grade 8 Chinese · Unit 5 · Local cultural heritage. Grade 7 ELA · Cite sources in an oral explanation.','八年级上册第五单元 · 身边的文化遗产。美国七年级英语 · 引用资料，作口头说明。');
const write = (id, t) => { $(id).textContent = L(t); };
const press = (el, on) => el.setAttribute('aria-pressed', String(on));
const places = [
  [pair('China’s Ministry of Culture and Tourism lists Five-Pavilion Bridge at Slender West Lake.','文化和旅游部介绍了瘦西湖的景点。其中就有五亭桥。'),
   pair('Ministry of Culture and Tourism · Slender West Lake ↗','文化和旅游部 · 瘦西湖景区 ↗'),
   'https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34860'],
  [pair('Yangzhou’s canal heritage rules list Slender West Lake as a Grand Canal heritage site. See Article 2.','查阅《扬州市大运河文化遗产保护条例》第二条。瘦西湖就在大运河遗产点的名单中。'),
   pair('Yangzhou’s heritage list · Article 2 ↗','江苏人大 · 条例第二条 ↗'),
   'https://www.jsrd.gov.cn/qwfb/d_sjfg/202304/t20230410_1191701.shtml'],
  [pair('UNESCO is the UN agency for education, science and culture. Its World Heritage entry covers the Grand Canal. The bridge is one landmark at the lake.','联合国教科文组织的档案介绍了整个水系。列入《世界遗产名录》的项目名叫“大运河”。五亭桥是湖上的一处景物。'),
   pair('UNESCO · The Grand Canal ↗','联合国教科文组织 · 大运河 ↗'),
   'https://whc.unesco.org/en/list/1443']
];
const details = [
  {x:44.5,y:57,
   line:pair('In the photo, a small arch meets its rippled reflection just left of the large arch.','照片中，大桥洞左边的小桥洞和倒影几乎围成一个圆。'),
   limit:pair('The stone makes a smooth curve. Ripples break up the lower curve. Together they almost form a circle.','石头砌成上半圈，水面映出下半圈。细看下半圈，水波把弧线分成了一段段。'),
   pinned:pair('Line 1 · The arch and its reflection','第一行已选 · 桥洞和倒影'),
   label:pair('Arch ↗','回看桥洞 ↗'),
   note:pair('“Rippled” describes the reflection. The Chinese caption compares the two curves to a circle. Both guide the eye to the water.','中文用“几乎围成一个圆”描写形状。英文用“rippled”写出倒影里的波纹。')},
  {x:18.8,y:77.6,
   line:pair('In the photo, ripples spread behind the birds at the lower left.','照片左下角，水鸟身后漾开一道道波纹。'),
   limit:pair('Follow one pale line across the dark water. A still photo cannot tell us how fast the bird swam.','顺着暗色水面上的一道亮纹看过去。单凭这一刻的画面，算不出水鸟游得多快。'),
   pinned:pair('Line 1 · Ripples behind the birds','第一行已选 · 水鸟身后的波纹'),
   label:pair('Birds ↗','回看水鸟 ↗'),
   note:pair('“At the lower left” guides the eye. In Chinese, putting “照片左下角” first gives the location before the action.','中文把“照片左下角”放在句首，先指路。英文把位置接在水鸟后面，读者也能找到它们。')},
  {x:65.7,y:38.7,
   line:pair('In the photo, roof corners curve upward above red posts.','照片中，红柱上方的檐角向上翘起。'),
   limit:pair('Trace the edge against the sky. The shape is visible. Dating the roof would take another source.','顺着屋檐和天空交界的地方看。檐角的形状看得见，要确定修建年代还得查资料。'),
   pinned:pair('Line 1 · Upturned roof corners','第一行已选 · 翘起的檐角'),
   label:pair('Roof ↗','回看檐角 ↗'),
   note:pair('“Curve upward” gives the direction in two words. In Chinese, “翘” carries both shape and direction.','“翘”一个字就带出了形状和方向。英文用“curve upward”写出这种形状。')},
  {x:23,y:46,
   line:pair('In the photo, willow branches hang like a curtain across the left end of the bridge.','照片中，柳枝像帘子一样垂下来，遮住了桥的左端。'),
   limit:pair('Follow a branch down to the stonework. The leaves hide part of the bridge. We cannot see where that end meets the bank.','顺着柳枝往下看，石桥藏在叶子后面。桥的这一端怎样连着岸，照片里看不清。'),
   pinned:pair('Line 1 · A curtain of willow branches','第一行已选 · 帘子般的柳枝'),
   label:pair('Willow ↗','回看柳枝 ↗'),
   note:pair('“Like a curtain” is a simile. It compares the hanging branches to something familiar. “像帘子一样” does the same in Chinese.','“像帘子一样”是比喻。它借熟悉的帘子来写柳枝下垂的样子。英文里用“like a curtain”。')}
];
const facts = [
  {locator:pair('UNESCO · The Grand Canal · Brief synthesis','教科文组织《大运河》· 价值概述'),
   evidence:pair('The record describes grain transport. Rice traveled along the canal to feed people.','档案提到大运河承担运粮任务。运河把稻米送到百姓手中。'),
   care:pair('This explains a use of the canal. It cannot place any particular grain boat under this bridge.','这能说明大运河的用途。哪艘粮船从这座桥下经过，还需要别的证据。'),
   line:pair('According to UNESCO, the Grand Canal once carried grain to help feed people.','据联合国教科文组织记载，大运河曾为百姓运送粮食。'),
   pinned:pair('Line 2 · Grain transport · Brief synthesis','第二行已选 · 运粮 · 价值概述'),
   ask:pair('How do you know the canal carried grain?','你怎么知道大运河曾经运粮？'),
   reply:pair('I checked the brief synthesis in UNESCO’s Grand Canal entry. It mentions grain and rice. The photo alone cannot show that history.','我查了教科文组织《大运河》条目中的价值概述。里面提到了粮食和稻米。光看这张照片，还看不出这段运粮史。')},
  {locator:pair('UNESCO · The Grand Canal · Description','教科文组织《大运河》· 项目简介'),
   evidence:pair('The record describes a network of waterways. It runs from Beijing in the north to Zhejiang Province in the south.','档案介绍了大运河水系的范围。北起北京，南至浙江。'),
   care:pair('Keep “network” in the caption. This single stretch of water cannot show how all the sections connect.','保留“水系”一词。眼前这一片水面，展示不了各段河道如何相连。'),
   line:pair('According to UNESCO, the Grand Canal network reaches from Beijing to Zhejiang Province.','据联合国教科文组织介绍，大运河水系北起北京，南至浙江。'),
   pinned:pair('Line 2 · Route · Description','第二行已选 · 水路 · 项目简介'),
   ask:pair('Where did you find the two ends of the route?','你从哪里查到了水系的南北范围？'),
   reply:pair('UNESCO’s description of the Grand Canal names Beijing and Zhejiang. The photo shows just one place.','我查了教科文组织《大运河》的项目简介。里面写到了北京和浙江。照片只拍到水系沿线的一处景物。')},
  {locator:pair('UNESCO · The Grand Canal · Date of Inscription','教科文组织《大运河》· 列入名录时间'),
   evidence:pair('The entry gives 2014 as the year of inscription. Inscription means joining the World Heritage List.','档案标出的年份是 2014 年。“列入”是指这一年大运河进入了《世界遗产名录》。'),
   care:pair('Keep the event with its year. The photographer took this picture ten years later, in 2024.','写年份时，把发生的事一起写清楚。十年后，也就是 2024 年，摄影者拍下这张照片。'),
   line:pair('According to UNESCO, the Grand Canal joined the World Heritage List in 2014.','据联合国教科文组织记载，大运河于2014年列入《世界遗产名录》。'),
   pinned:pair('Line 2 · Year · Date of Inscription','第二行已选 · 年份 · 列入名录时间'),
   ask:pair('Does 2014 tell us when the bridge was built?','2014年是五亭桥建成的年份吗？'),
   reply:pair('No. I checked the inscription date in UNESCO’s Grand Canal entry. It dates the listing. We would need another record to date the bridge.','不是。我查的是教科文组织《大运河》条目中的列入时间。那是入选年份。要知道建桥时间，还得另查资料。')}
];
const intro = pair('This is Five-Pavilion Bridge on Slender West Lake in Yangzhou. The lake is part of the Grand Canal heritage site.','这里是扬州瘦西湖上的五亭桥。瘦西湖是大运河的遗产点之一。');
const captions = [
  [pair('Draft · This photo shows all fifteen openings.','初稿 · 这张照片拍到了全部十五个桥洞。'),
   pair('The guide counts the whole bridge. Willow branches and stonework block parts of this view.','资料说的是全桥的数量。柳枝和桥身挡住了一部分视线。')],
  [pair('Revision · From here, a small arch and its reflection almost form a circle.','修改稿 · 从这里看，小桥洞和倒影几乎围成一个圆。'),
   pair('“From here” limits the claim to this view. “Almost” leaves room for the ripples.','“从这里看”限定了观察角度。“几乎”给水波造成的变化留了余地。')]
];
const versions=[pair('See the revision','看看修改稿'),pair('Return to the draft','回看初稿')];
const tips = [
  pair('Place first. Visitors know where they are before you point out a detail.','地点在前。先让游客知道身在何处，再介绍别的内容。'),
  pair('Detail first. Point to the photograph as you speak. Then give listeners the place or its history.','细节在前。边说边指给游客看，再引出地点或历史。'),
  pair('Record first. Say “according to” slowly so listeners hear whose information you used.','档案在前。说到“据”时放慢一点，让游客听清资料的出处。')
];
const alt = pair('Willow branches hang above waterbirds on the left. Red posts and upturned roofs rise above the bridge. Its arches reflect in the water.','左侧柳枝下垂，左下角有水鸟。拱桥上立着红柱，檐角翘起，水波中映出桥影。');
const pause = pair('Pause','暂停'), resume = pair('Play','播放');
const actions = [pair('Place','地点'),pair('Observation','观察'),pair('Record','档案')].map(t => [
  pair('Move up · '+t.en,'上移'+t.zh+'句'),pair('Move down · '+t.en,'下移'+t.zh+'句')
]);
const empty = pair('Add this line in the caption above.','请先在上方图注中补上这一行。');
const missingReply=pair('Give your own reply and name the source.','请用自己的话回答，并说出资料出处。');
const unavailable = pair('If sound is unavailable, read the highlighted line aloud.','若没有声音，可以跟着高亮的句子自己读。');
const incomplete = pair('Fill in both caption lines to save or hear the tour.','请先补全两行图注，再保存或试听讲解。');
const saved = pair('Caption file prepared.','图注文件已生成。');
const restored = pair('Both model lines restored.','已恢复这两句示例。');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let detail = 0, pinned = 0, place = 0, fact = 0, attached = 0, revised = false;
const exploreName=pair('Explore the photo. Arrow keys move the lens. Enter advances one view.','探索照片。方向键移动放大镜，回车键切换到下一处。');
const frame=$('#frame'), explore=$('#explore'), glass=$('#glass'), original=$('#original');
let ready=false, running=!motion.matches, whole=false, failed=false, visible=true;
const startPoint=[51.5,48];
const pausedBetween=pair('Lens paused between views. Play to finish the move, or choose a detail below.','放大镜停在了两处细节之间。点播放继续移动，也可以直接选一处细节。');
let tourTimer, tween, drag=null, point=startPoint;
function position(x,y){
  point=[x,y];
  // Keep the entire lens on screen. Near an edge, pan the cropped image inside it.
  glass.style.left=Math.max(15,Math.min(85,x))+'%';
  glass.style.top=Math.max(22,Math.min(78,y))+'%';
  const px=Math.max(5.6,Math.min(94.4,x)), py=Math.max(8.4,Math.min(91.6,y));
  glass.firstElementChild.style.transform='translate(-'+px+'%,-'+py+'%)';
}
function suspend(){
  cancelAnimationFrame(tween);
  clearTimeout(tourTimer);
}
function moveLens(animate){
  suspend();
  if (!ready || failed || drag || (running && (!visible || document.hidden))) return;
  const [a,b]=point,{x,y}=details[detail];
  function settle(){
    position(x,y);
    if (running) tourTimer=setTimeout(()=>selectView(detail+1,true),5400);
  }
  if (!animate || motion.matches || whole || (a===x && b===y)) return settle();
  const t0=performance.now();
  function tick(now){
    const u=Math.min(1,Math.max(0,(now-t0)/(running?1150:350))), k=u*u*(3-2*u);
    position(a+(x-a)*k,b+(y-b)*k);
    if (u<1) tween=requestAnimationFrame(tick);
    else settle();
  }
  tween=requestAnimationFrame(tick);
}
function showLens(paused=false){
  original.alt=failed?'':L(alt);
  $('#lead').hidden=failed;
  explore.setAttribute('aria-label',L(exploreName));
  $('#fallback').hidden=!failed;
  frame.classList.toggle('unavailable',failed);
  $('#lensTip').hidden=failed || paused;
  $('#pauseNote').hidden=!paused;
  explore.setAttribute('aria-describedby',paused?'pauseNote':'lensTip');
  write('#pauseNote',pausedBetween);
  explore.hidden=failed || !ready;
  glass.hidden=explore.hidden || whole;
  $('.tools').hidden=failed;
  press($('#whole'),whole);
  $('#scale').textContent=whole?'1×':'2.5×';
  $('#position').textContent='0'+(detail+1)+' / 0'+details.length;
  write('#play',running?pause:resume);
  $('.entry').setAttribute('aria-live',running?'off':'polite');
  write('#sight',details[detail].line);
  write('#limit',details[detail].limit);
  $$('[data-detail]').forEach((el,i)=>press(el,i===detail));
}
function selectView(i,play=false){
  detail=(i+details.length)%details.length;
  whole=false;
  running=play && !failed;
  showLens();
  moveLens(true);
}
function loadPhoto(){
  ready=!!original.naturalWidth;
  failed=!ready;
  if(failed) running=false;
  showLens();moveLens(running);
}
original.onload=original.onerror=loadPhoto;
if(original.complete) loadPhoto();
function resumeTour(){
  if(running) moveLens(true);
}
if(window.IntersectionObserver) new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;
  if(!visible) { cancelDrag(); if(running) suspend(); }
  else resumeTour();
}).observe(frame);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelDrag();if(running)suspend();}
  else resumeTour();
});
motion.addEventListener('change',()=>{
  if(motion.matches){cancelDrag();running=false;showLens();moveLens(false);}
});
$$('[data-detail]').forEach((el,i)=>el.onclick=()=>selectView(i));
$('#play').onclick=()=>{
  running=!running;whole=false;
  const target=details[detail];
  showLens(!running && (point[0]!==target.x || point[1]!==target.y));
  if(running) resumeTour(); else suspend();
};
$('#replay').onclick=()=>{
  position(...startPoint);
  selectView(0,true);
};
$('#whole').onclick=()=>{running=false;whole=!whole;showLens();moveLens(false);};

// A drag only previews the image. Neither the field note nor a pin changes until release.
function preview(e){
  const r=frame.getBoundingClientRect();
  position(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height);
}
function cancelDrag(e){
  if(!drag || (e && drag.id!==e.pointerId)) return;
  const {id,origin}=drag;
  drag=null;
  if(explore.hasPointerCapture(id)) explore.releasePointerCapture(id);
  position(...origin);
  glass.hidden=whole || failed;
  resumeTour();
}
explore.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || drag) return;
  explore.focus({preventScroll:true});
  suspend();
  drag={id:e.pointerId,origin:point};
  explore.setPointerCapture(e.pointerId);
  glass.hidden=false;
  preview(e);
};
explore.onpointermove=e=>{if(drag?.id===e.pointerId) preview(e);};
explore.onpointerup=e=>{
  if(drag?.id!==e.pointerId) return;
  const r=frame.getBoundingClientRect();
  if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) return cancelDrag(e);
  preview(e);
  drag=null;
  const distance=d=>Math.hypot((point[0]-d.x)*1.5,point[1]-d.y);
  selectView(details.reduce((best,d,i)=>distance(d)<distance(details[best])?i:best,0));
};
explore.onpointercancel=explore.onlostpointercapture=cancelDrag;
window.addEventListener('blur',()=>cancelDrag());
explore.onclick=e=>{if(e.detail===0 && !e.pointerType) selectView(detail+1);};
explore.onkeydown=e=>{
  if(e.key==='Escape') return cancelDrag();
  if(drag || !['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  selectView(detail+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1));
};
function showPlace(){
  $$('[data-place]').forEach((el,i)=>press(el,i===place));
  const [text,label,url] = places[place];
  write('#where',text); write('#whereLink',label); $('#whereLink').href=url;
}
$$('[data-place]').forEach((el,i)=>el.onclick=()=>{place=i;showPlace();});
function showRecord(){
  $$('[data-fact]').forEach((el,i)=>press(el,i===fact));
  for(const key of ['locator','evidence','care']) write('#'+key,facts[fact][key]);
  write('#attached',facts[attached].pinned);
}
$$('[data-fact]').forEach((el,i)=>el.onclick=()=>{fact=i;showRecord();});
function showRevision() {
  const [sentence,note]=captions[Number(revised)];
  write('#beforeAfter',sentence); write('#reason',note);
  write('#revise',versions[Number(revised)]);
}
$('#revise').onclick=()=>{revised=!revised;showRevision();};

// Each source selection has its own drafts, so trying another pin is reversible.
const drafts = {en:{},zh:{}};
const fields = ['#line1','#line2','#response'];
const keys = () => ['view'+pinned,'fact'+attached,'reply'+attached];
const models = () => [details[pinned].line, facts[attached].line, facts[attached].reply];
const value = (i,lang=Lab.lang) => drafts[lang][keys()[i]] ?? models()[i][lang];
function updateCount(){
  const raw = value(0)+' '+value(1);
  const words=(raw.match(/\S+/g)||[]).length;
  $('#count').textContent=Lab.lang==='zh' ? (raw.match(/[\p{L}\p{N}]/gu)||[]).length+' 字' :
    words+(words===1?' word':' words');
  $('#save').disabled=!value(0).trim() || !value(1).trim();
  if($('#save').disabled) write('#fileMessage',incomplete);
}
function showDraft(){
  $('#sample').dataset.crop=pinned;
  write('#back',details[pinned].label);
  write('#pinned',details[pinned].pinned);
  write('#sourceLink',facts[attached].locator);
  write('#question',facts[attached].ask);
  fields.forEach((id,i)=>{ $(id).value=value(i); });
  for (const lang of ['en','zh']) {
    $('#'+lang+'A').textContent=models()[0][lang];
    $('#'+lang+'B').textContent=models()[1][lang];
  }
  write('#phrase',details[pinned].note);
  $('#fileMessage').textContent='';
  updateCount(); showStrips();
}
fields.forEach((id,i)=>$(id).oninput=()=>{
  drafts[Lab.lang][keys()[i]]=$(id).value;
  if (i<2) { $('#fileMessage').textContent='';stopVoice();updateCount();showStrips(); }
  else if (!$('#readingGuide').hidden) fillPrompt();
});
$('#pin').onclick=()=>{
  stopVoice();running=false;pinned=detail;showLens();moveLens(false);showDraft();
  flash($('#pinned'));
};
$('#back').onclick=()=>{selectView(pinned);};
$('#attach').onclick=()=>{
  stopVoice();attached=fact;showRecord();showDraft();flash($('#attached'));
};
function flash(el){
  if (!motion.matches && el.animate) el.animate([{transform:'translateY(5px)',opacity:.4},{transform:'none',opacity:1}],{duration:330});
}
$('#restore').onclick=()=>{
  stopVoice();
  keys().slice(0,2).forEach(k=>delete drafts[Lab.lang][k]);
  showDraft();write('#fileMessage',restored);
};
$('#answerReset').onclick=()=>{
  delete drafts[Lab.lang][keys()[2]];
  $('#response').value=value(2);
  if (!$('#readingGuide').hidden) fillPrompt();
};
$('#save').onclick=()=>{
  const lines=[L(intro),value(0),value(1),'',L(altCredit),$('.credit a').href,$('.credit a:last-child').href,
    ...places.slice(0,2).flatMap(([,name,url])=>[L(name),url]), L(facts[attached].locator),$('#sourceLink').href];
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  link.download='Wuting-'+Lab.lang+'.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  write('#fileMessage',saved);
};
const altCredit=pair('Photo · The Five-Pavilion Bridge · Jackiejackie123123 · 8 December 2024 · CC BY-SA 4.0','照片《五亭桥》· Jackiejackie123123 · 2024 年 12 月 8 日 · CC BY-SA 4.0');
let order=[0,1,2], voiceRun=0, speechTimer;
function stopVoice(){
  voiceRun++;clearTimeout(speechTimer);
  Lab.stopSpeech();
  $$('.strip.active,.duo p.active').forEach(s=>s.classList.remove('active'));
  $('#modelNote').textContent='';
  $('#soundNote').textContent='';
}
function speak(lines,lang,tour=false){
  stopVoice();
  $('#audio').pause();
  Lab.unhalt?.();
  const id=voiceRun;
  let index=0;
  function next(ok=true){
    if(id!==voiceRun) return;
    if(Lab.speechHalted()) return stopVoice();
    clearTimeout(speechTimer);
    $$('.strip.active,.duo p.active').forEach(s=>s.classList.remove('active'));
    if(index>=lines.length) return stopVoice();
    const current=tour ? $$('.strip')[index] : $('#'+lang+(index===0?'A':'B'));
    current.classList.add('active');
    const text=lines[index++];
    let done=false;
    const advance=success=>{
      if(done || id!==voiceRun) return;
      done=true;
      clearTimeout(speechTimer);
      if(success===false){
        write(tour?'#soundNote':'#modelNote',unavailable);
        speechTimer=setTimeout(()=>next(false),3200);
      } else speechTimer=setTimeout(()=>next(),320);
    };
    if (!ok) return advance(false);
    try { Lab.speak(text,{lang,inner:true,rate:.91,onend:advance}); }
    catch { advance(false); }
    // Some browsers have no speech engine and never dispatch an end event.
    const check=()=>{
      if (done || id!==voiceRun) return;
      if(Lab.speechHalted()) return stopVoice();
      if(!Lab.speaking()) advance(false);
      else speechTimer=setTimeout(check,450);
    };
    if(!done) speechTimer=setTimeout(check,2600);
  }
  next();
}
for(const lang of ['en','zh']) $('#'+lang+'Voice').onclick=()=>speak(models().slice(0,2).map(t=>t[lang]),lang);
const tourLines = ()=>[L(intro),value(0).trim(),value(1).trim()];
function showStrips(){
  const box=$('#strips'), lines=tourLines();
  box.replaceChildren();
  order.forEach((item,i)=>{
    const row=document.createElement('div');
    row.className='strip';
    row.innerHTML='<b aria-hidden="true"></b><p></p><div></div>';
    $('b',row).textContent='0'+(i+1);
    $('p',row).textContent=lines[item]||L(empty);
    [-1,1].forEach((d,k)=>{
      const btn=document.createElement('button');
      btn.textContent=k?'↓':'↑';
      btn.setAttribute('aria-label',L(actions[item][k]));
      btn.disabled=i+d<0 || i+d>=order.length;
      btn.onclick=()=>{
        stopVoice();
        [order[i],order[i+d]]=[order[i+d],order[i]];
        showStrips();
        const moved=$$('.strip')[i+d], options=$$('button',moved);
        (options[k].disabled?options[1-k]:options[k]).focus({preventScroll:true});
        flash(moved);
      };
      $('div',row).append(btn);
    });
    box.append(row);
  });
  $('#hear').disabled=lines.some(t=>!t) || micBusy();
  write('#orderNote',tips[order[0]]);
  if (!$('#readingGuide').hidden) fillPrompt();
}
$('#hear').onclick=()=>speak(order.map(i=>tourLines()[i]),Lab.lang,true);
$('#quiet').onclick=$('#modelStop').onclick=stopVoice;
$('#compare').ontoggle=()=>{if(!$('#compare').open && $('.duo .active')) stopVoice();};
$('#orderReset').onclick=()=>{stopVoice();order=[0,1,2];showStrips();};

// Microphone access is optional and starts only on an explicit Record click.
const messages={
  waiting:pair('Waiting for microphone access. Stop cancels this request.','正在等待麦克风权限。点“停止”可取消本次录音。'),
  recording:pair('Recording on this device. Stop after the reply.','正在本机录音。回答追问后点“停止”。'),
  finalizing:pair('Preparing your take…','正在整理录音……'),
  practice:pair('Timer only. Read your tour, then answer the visitor.','只计时，不录音。读完讲解稿，再回答追问。'),
  denied:pair('Recording unavailable. Try the practice timer instead.','暂时无法录音。可以用计时器练习。'),
  ready:pair('Listen for the pause before you name the source.','听听看，说到出处前有没有稍作停顿。'),
  stopped:pair('Practice finished. Start again to try a different order.','练习结束。换个顺序再讲一遍吧。')
};
let status='',request=0,clock=0,start=0,takeURL='',recorder;
const micBusy=()=>['waiting','recording','finalizing'].includes(status);
function controls(){
  const busy=micBusy(),active=busy||status==='practice';
  $('#clockBar').classList.toggle('live',active);
  $('#end').hidden=!active;
  $('#end').disabled=status==='finalizing';
  for (const id of ['#practice','#record','#zero']) $(id).hidden=active;
  for (const id of ['#zhVoice','#enVoice']) $(id).disabled=busy;
  $('#hear').disabled=busy||tourLines().some(t=>!t);
  $('#take').hidden=!takeURL||active;
  write('#micStatus',messages[status]);
  $('#audio').setAttribute('aria-label',L(audioName));
  $('#readingGuide').hidden=!(status==='practice'||status==='recording');
  if (!$('#readingGuide').hidden) fillPrompt();
}
function fillPrompt(){
  const lines=tourLines();
  const text=[...order.map(i=>lines[i]||L(empty)), L(facts[attached].ask), value(2).trim() || L(missingReply)];
  $('#readingGuide').replaceChildren(...text.map(line=>{
    const p=document.createElement('p');
    p.textContent=line;
    return p;
  }));
}
const audioName=pair('Your recorded tour','你的讲解录音');
function tick(){
  const s=Math.floor((performance.now()-start)/1000);
  $('#elapsed').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function startClock(){
  start=performance.now();tick();clock=setInterval(tick,250);controls();
  $('#end').focus({preventScroll:true});
  $('#clockBar').scrollIntoView({block:'start',behavior:'instant'});
}
function clearTake(){
  $('#audio').pause();
  $('#playbackHint').hidden=true;
  $('#audio').removeAttribute('src');$('#audio').load();
  $('#download').removeAttribute('href');
  if(takeURL)URL.revokeObjectURL(takeURL);
  takeURL='';
}
function stopClock(){
  if(clock){clearInterval(clock);clock=0;tick();}
}
function release(stream){stream?.getTracks().forEach(t=>t.stop());}
function finish(){
  stopClock();
  if(status==='recording'){
    status='finalizing';
    if(recorder.state!=='inactive') recorder.stop();
    release(recorder.stream);
  } else if(status==='waiting'){request++;status='';}
  else if(status==='practice')status='stopped';
  controls();
}
$('#end').onclick=()=>{
  const practice=status==='practice';
  finish();
  if(!micBusy()) $(practice?'#practice':'#record').focus({preventScroll:true});
};
$('#practice').onclick=()=>{stopVoice();$('#audio').pause();status='practice';startClock();};
$('#zero').onclick=()=>{status='';$('#elapsed').textContent='0:00';controls();};
$('#discard').onclick=()=>{clearTake();if(status==='ready')status='';controls();$('#record').focus({preventScroll:true});};
$('#audio').onplay=stopVoice;
$('#audio').onplaying=()=>{ $('#playbackHint').hidden=true; };
$('#audio').onerror=()=>{
  if(takeURL && $('#audio').error) $('#playbackHint').hidden=false;
};
$('#record').onclick=async()=>{
  stopVoice();$('#audio').pause();
  const ticket=++request;
  let stream;
  status='waiting';controls();$('#end').focus({preventScroll:true});
  try {
    if(!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) throw Error();
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(ticket!==request){release(stream);return;}
    const parts=[], r=new MediaRecorder(stream);
    recorder=r;
    r.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    r.onerror=()=>{
      if(ticket!==request)return;
      request++;stopClock();release(stream);status='denied';controls();$('#record').focus({preventScroll:true});
    };
    r.onstop=()=>{
      release(stream);
      if(ticket!==request)return;
      stopClock();
      if(parts.length){
        clearTake();
        const type=r.mimeType||parts[0].type;
        takeURL=URL.createObjectURL(new Blob(parts,{type}));
        $('#audio').src=takeURL;$('#download').href=takeURL;
        $('#download').download='Wuting.'+(type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm');
        status='ready';
      } else status='denied';
      controls();
      if(document.activeElement===document.body) $(takeURL?'#audio':'#record').focus({preventScroll:true});
    };
    r.start();
    status='recording';startClock();
  } catch {
    release(stream);
    if(ticket===request){status='denied';controls();$('#record').focus({preventScroll:true});}
  }
};
document.addEventListener('visibilitychange',()=>{if(document.hidden && micBusy())finish();});
window.addEventListener('pagehide',e=>{
  finish();stopVoice();
  if(!e.persisted){request++;clearTake();}
});

const q=(question,options,explain)=>({q:question,options,answer:0,explain});
const quiz=[
  q(pair('Which detail could a visitor check just by looking?','哪一处细节只看照片就能核实？'),[
    pair('The roof corners turn upward.','檐角向上翘起。'),
    pair('The bridge stands in Yangzhou.','桥在扬州。'),
    pair('The photo dates from December 2024.','照片拍于2024年12月。')],
    pair('Trace the roof against the sky. The city and date come from the file record.','顺着天空下的屋檐就能看出形状。城市和日期要查照片档案。')),
  q(pair('Whose name belongs beside the photo with waterbirds on this page?','本页这张有水鸟的照片应署谁的名？'),[
    pair('Jackiejackie123123','Jackiejackie123123'),
    pair('ZHAO Hui','ZHAO Hui'),
    pair('The World Heritage Centre','世界遗产中心')],
    pair('The Commons file credits Jackiejackie123123. ZHAO Hui made the other gallery image.','维基共享资源的文件页署名为 Jackiejackie123123。ZHAO Hui 拍摄的是图库中的另一张照片。')),
  q(pair('What happened in 2014 according to UNESCO?','教科文组织的档案中，2014年发生了什么事？'),[
    pair('The Grand Canal joined the World Heritage List.','大运河列入《世界遗产名录》。'),
    pair('The photographer took this picture.','摄影者拍下这张照片。'),
    pair('Workers completed Five-Pavilion Bridge.','工匠建成五亭桥。')],
    pair('The entry labels 2014 as the inscription year. The photograph dates from 2024.','档案把2014年标为列入名录的年份。这张照片拍于2024年。')),
  q(pair('Which revision stays within the evidence about grain?','关于运粮，哪种改法有资料支持？'),[
    pair('UNESCO describes grain transport on the Grand Canal.','教科文组织的档案提到大运河曾经运粮。'),
    pair('Every grain boat passed under this bridge.','每艘粮船都经过这座桥。'),
    pair('These ripples came from a grain boat.','这些水纹是粮船留下的。')],
    pair('The record describes the network. It does not trace a particular boat through this scene.','档案介绍了整个水系的用途。无法据此确定某艘船经过这里。')),
  q(pair('A visitor asks how the lake connects to the heritage entry. Which source names the lake as a listed site?','游客想核实瘦西湖是不是大运河遗产点。哪份资料明确列出湖名和这一身份？'),[
    pair('Article 2 of Yangzhou’s canal heritage rules','《扬州市大运河文化遗产保护条例》第二条'),
    pair('The camera settings on Commons','文件页上的相机参数'),
    pair('The photographer’s username','摄影者的用户名')],
    pair('The local list names Slender West Lake. The camera settings describe how the photo was made.','当地的遗产点名单列出了瘦西湖。相机参数说明的是拍摄情况。')),
  q(pair('Why might a speaker pause before “According to UNESCO”?','讲解时，在“据联合国教科文组织记载”之前停一下，有什么作用？'),[
    pair('Listeners can hear the shift from observation to a record.','让听众听出讲解从观察转到了档案。'),
    pair('A pause proves the speaker took the picture.','证明讲解人拍了这张照片。'),
    pair('It makes the source name optional.','从此可以省略出处。')],
    pair('A pause separates ideas. Naming the source tells visitors where to check the new claim.','停顿能分清层次。说出来源，游客才知道去哪里查证。')),
  q(pair('Which caption leaves room for openings hidden behind the bridge?','哪句话考虑到了被桥身挡住的桥洞？'),[
    pair('From here, a small arch meets its reflection.','从这里看，一个小桥洞和倒影接在一起。'),
    pair('The bridge has exactly three openings.','全桥恰好有三个桥洞。'),
    pair('All the openings are visible from here.','从这里能看清全部桥洞。')],
    pair('“From here” describes one view. The guide counts fifteen openings across the entire bridge.','“从这里看”限定了观察角度。资料中的十五个桥洞是全桥的总数。')),
  q(pair('A visitor asks where you checked the route. Which reply helps them check it too?','游客问你在哪里核实了水路范围。怎样回答便于对方复查？'),[
    pair('See the description in UNESCO’s Grand Canal entry. It names Beijing and Zhejiang.','请看教科文组织《大运河》的项目简介。里面写到了北京和浙江。'),
    pair('I remember seeing it online.','我记得在网上看过。'),
    pair('Look at how far the water stretches in the photo.','看照片里的水面有多远就知道了。')],
    pair('A useful answer names the publisher, the entry and the relevant detail.','说明发布机构、条目名称和相关细节，别人就能按线索复查。'))
];
Lab.quiz($('#quiz'),quiz);
// Quiz feedback is composed at runtime. Include every answer, even in a shuffled round.
for(const key of ['right','nextQ','again']) pair(Lab.UI[key].en,Lab.UI[key].zh);
for(const item of quiz){
  const answer=item.options[item.answer];
  pair(Lab.UI.wrong.en+answer.en,Lab.UI.wrong.zh+answer.zh);
}
$('#quiz .feedback').setAttribute('role','status');
$('#quiz .qtext').tabIndex=-1;
$('#quiz .qnext').addEventListener('click',()=>$('#quiz .qtext').focus());
Lab.readAll(()=>clips);
if (window.Lab && Lab.collectAll && Lab.registerPool) {
  const bank=quiz.flatMap(item=>[item.q,...item.options,item.explain]);
  Lab.registerPool(bank.flatMap(t=>[[spoken(t.en),'en'],[spoken(t.zh),'zh']]));
}
Lab.onLang(()=>{
  stopVoice();cancelDrag();
  const footer=$('.lab-footer > p');
  if(footer) footer.textContent=L(alignment);
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  showLens(!$('#pauseNote').hidden);showPlace();showRecord();showRevision();showDraft();controls();
  for (const lang of ['zh','en']) $('#'+lang+'Voice').lang=Lab.lang;
});
})();
