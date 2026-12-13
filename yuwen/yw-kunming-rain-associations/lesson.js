(() => {
'use strict';
const $ = sel => document.querySelector(sel);
const all = sel => [...document.querySelectorAll(sel)];
const phrases = [];
function t(en,zh) {
  const pair={en,zh};
  phrases.push(pair);
  return pair;
}
const L=Lab.L;
const scenes=[
  {
    art:'mushroom', name:t('The market','菜市场'),
    words:t('Silky, tender, fresh, fragrant','滑，嫩，鲜，香'),
    note:t('Even the university dining hall serves a bowl of mushrooms. Four one-syllable words in Chinese make us pause and savor each bite.', '连西南联大食堂也能端出一碗牛肝菌。“滑，嫩，鲜，香”一字一顿，读着像在细品。'),
    lead:t('There are mushrooms in the lower left of the picture. In the market passage, Wang describes how mushrooms taste.', '画的左下角有几朵菌子。写到菜市场时，作者又写了菌子的口感。')
  },{
    art:'berry', name:t('Bayberries','杨梅'),
    words:t('Berries for sale…','卖杨梅——'),
    note:t('A young seller calls from a doorstep. The dash in the Chinese tells readers to draw out the last syllable.', '卖杨梅的姑娘坐在阶石一角。末尾的破折号提示读者拉长“梅”字的尾音。'),
    lead:t('The inscription mentions the rainy season. When Wang writes about bayberries, he recalls a girl selling them during that season.', '题字写到雨季。写杨梅时，作者想起雨季里叫卖的姑娘。')
  },{
    art:'flower', name:t('A gift','赠花'),
    words:t('Dotted with rain','带着雨珠'),
    note:t('His landlady sends a plate of white magnolias. Water still clings to them. Wang feels his heart soften.', '房东送来一盘缅桂花，也就是白兰花。水珠还挂在花上，作者的心也软了。'),
    lead:t('The picture suggests damp air. There are still raindrops on the flowers the landlady sends.', '题画时写到空气湿润。房东送来的花上还挂着雨珠。')
  },{
    art:'shelter', name:t('Lotus Pond','莲花池'),
    words:t('Perfectly still','一动也不动'),
    note:t('Chickens stand on one leg under the eaves. Nearby, Wang and a friend wait out the rain until afternoon.', '檐下的鸡单脚站着，头藏在翅膀里。汪曾祺和朋友在小店避雨，一直坐到午后。'),
    lead:t('The inscription mentions damp air. Here Wang and his friend take shelter in a shop. The chickens under the eaves stand still, adding to the sense of a long wait.', '题字写到空气湿润，这一段写汪曾祺和朋友在小店避雨。檐下的鸡一动也不动，衬出他们等得久。')
  },{
    art:'painting',name:t('A picture','一幅画'),
    words:t('I miss the rain in Kunming.','我想念昆明的雨。'),
    note:t('A cactus hangs upside down, blooming gold. Mushrooms sit below. This is how Wang Zengqi begins his essay.', '倒挂的仙人掌开出一朵金花。左下角还有几朵菌子。汪曾祺的散文就从这样一幅画写起。'),
    lead:t('The inscription links both cactus and mushrooms to the rainy season. The line about longing follows the picture.', '题字从仙人掌和菌子说到雨季。画刚介绍完，想念就说出了口。')
  }
];
const links={
  '01':t('The mushroom passage describes texture. The bayberry passage records the sound of the seller’s call.', '写菌子的一段说到口感，写杨梅的一段记下了姑娘叫卖的声音。'),
  '02':t('During the rainy season, the university dining hall serves porcini, and the landlady gives her tenants a full plate of magnolias.', '雨季里，联大食堂能吃到牛肝菌，房东也摘了一满盘缅桂花送给房客。'),
  '03':t('Both passages take place during the rainy season. One describes the market, and the other describes Wang and his friend taking shelter in a shop.', '这两段都写雨季：一段写菜市场，另一段写汪曾祺和朋友在小店避雨。'),
  '12':t('Compare “softer,” which describes the effect of the call, with “soften,” which describes how Wang feels about the flowers.', '读叫卖和送花两段，留意写声音的“柔和”和写心情的“软软的”。'),
  '13':t('The long call and the still birds both stretch a moment. Try drawing out that final syllable.', '拖长的尾音和静立的鸡，都把一瞬间拉长了。试着把“梅”字读得长一点。'),
  '23':t('Drops cling to magnolias at home. At the shop, rain soaks climbing roses. Both passages describe rainwater on flowers.', '住处的缅桂花挂着雨珠，店里的木香花又被淋透。两段都写了花上的雨水。')
};
const pause=t('Pause rain','暂停落雨'), resume=t('Resume rain','继续落雨');
const replay=t('Replay in order','按原文重播'), stop=t('Pause replay','暂停重播'), onward=t('Continue replay','继续重播');
const playMap=t('Kunming rain · Play four memories','昆明的雨 · 播放四段回忆');
const openMap=t('Kunming rain · Revisit the opening','昆明的雨 · 重读开篇');
const photoAlt=t('Crimson and deep purple bayberries heaped in a basket in Dali.','在大理出售的杨梅，深红和紫红，堆满一篮。');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let path=[], selected=4, timer=null, holding=false, paused=false, drag=null;
const items=all('.object'), map=$('#map');
const threads=all('.threads path');
// Add readings for the essay's names and local vocabulary beside the shared annotations.
function pronunciation(el,word,reading){
  if(Lab.lang!=='zh'||!el.textContent.includes(word))return;
  const text=el.textContent, at=text.indexOf(word);
  const ruby=document.createElement('ruby'),rt=document.createElement('rt');
  ruby.className='local';
  rt.textContent=reading;
  rt.setAttribute('aria-hidden','true');
  ruby.append(word,rt);
  el.replaceChildren(text.slice(0,at),ruby,text.slice(at+word.length));
}
function drawMap(){
  const scene=scenes[selected], index=path.indexOf(selected);
  items.forEach((b,i)=>{
    const pos=path.indexOf(i);
    b.setAttribute('aria-pressed',pos>=0);
    b.classList.toggle('active',i===selected);
    b.querySelector('.slip').dataset.index=pos+1;
    threads[i].classList.toggle('drawn',pos>=0);
  });
  $('#count').textContent=path.length+' / 4';
  $('#count').classList.toggle('complete',path.length===4);
  $('#sample').innerHTML='<svg viewBox="0 0 120 100" aria-hidden="true"><use href="#'+scene.art+'"/></svg>';
  $('#original').textContent=scene.words.zh;
  $('#translation').textContent=scene.words.en;
  $('#reading').textContent=L(scene.note);
  if(selected===0)pronunciation($('#reading'),'牛肝菌','niú gān jùn');
  if(selected===2)pronunciation($('#reading'),'缅桂','miǎn guì');
  if(selected===3)pronunciation($('#reading'),'檐','yán');
  if(selected===4)pronunciation($('#reading'),'菌子','jùn zi');
  const key=index>0?[path[index-1],selected].sort().join(''):'';
  $('#bridge').textContent=L(links[key]||scene.lead);
  $('#center').setAttribute('aria-label',L(path.length?openMap:playMap));
  $('#replay').textContent=L(timer!==null?stop:holding?onward:replay);
  drawWeather();
}
function drawWeather(){
  $('#motion').hidden=reduced.matches;
  $('#motion').textContent=L(paused?resume:pause);
  map.classList.toggle('paused',paused);
}
function stopReplay(){
  holding=false;
  clearInterval(timer);
  timer=null;
}
function pick(i,add=false){
  clearDrag();
  stopReplay();
  if(i===4) selected=4;
  else if(path.includes(i)){
    if(!add) path=path.filter(k=>k!==i);
    selected=add?i:(path.at(-1)??4);
  }else{
    path.push(i); selected=i;
  }
  drawMap();
}
function startMap(){
  clearDrag();
  stopReplay();
  path=[]; selected=4; paused=false;
  drawMap();
}
function advance(){
  if(drag)return;
  selected=path.length;
  path.push(selected);
  if(path.length===4) stopReplay();
  drawMap();
}
function pauseReplay(){
  stopReplay();
  holding=true;
  $('#replay').textContent=L(onward);
}
function play(){
  clearDrag();
  if(timer!==null){ pauseReplay(); return; }
  const restart=!holding;
  holding=false;
  timer=setInterval(advance,8500);
  if(restart){ path=[]; advance(); }
  else $('#replay').textContent=L(stop);
}
$('#center').onclick=()=>path.length?pick(4):play();
$('#motion').onclick=()=>{paused=!paused;drawWeather()};
reduced.addEventListener('change',drawWeather);
$('#reset').onclick=startMap;
$('#replay').onclick=play;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    clearDrag();
    if(timer!==null)pauseReplay();
  }
});
function overUmbrella(x,y){
  const box=$('#center').getBoundingClientRect();
  return x>=box.left && x<=box.right && y>=box.top && y<=box.bottom;
}
function clearDrag(cancelled=true){
  if(!drag) return;
  const {ghost,button,id}=drag;
  if(cancelled)drag.cancel();
  drag=null;
  ghost?.remove();
  map.classList.remove('over','pulling');
  if(button.hasPointerCapture(id))button.releasePointerCapture(id);
}
items.forEach((button,i)=>{
  let suppress=false;
  button.onclick=e=>{
    if(e.detail && suppress) return;
    pick(i);
  };
  button.onpointerdown=e=>{
    if(e.button!==0||drag||!e.isPrimary)return;
    suppress=false;
    drag={button,id:e.pointerId,x:e.clientX,y:e.clientY,cancel:()=>{suppress=true}};
    button.setPointerCapture(e.pointerId);
  };
  button.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;
      suppress=true;
      drag.ghost=button.querySelector('.slip').cloneNode(true);
      drag.ghost.setAttribute('aria-hidden','true');
      drag.ghost.classList.add('dragging');
      map.append(drag.ghost);
      map.classList.add('pulling');
    }
    const box=map.getBoundingClientRect();
    const x=e.clientX-box.left, y=e.clientY-box.top;
    drag.ghost.style.left=Math.max(72,Math.min(box.width-72,x))+'px';
    drag.ghost.style.top=Math.max(86,y)+'px';
    $('#trail').setAttribute('x2',100*x/box.width);
    $('#trail').setAttribute('y2',100*y/box.height);
    map.classList.toggle('over',overUmbrella(e.clientX,e.clientY));
  };
  button.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const commit=drag.ghost && overUmbrella(e.clientX,e.clientY);
    clearDrag(false);
    if(commit)pick(i,true);
  };
  button.onlostpointercapture=button.onpointercancel=e=>{
    if(drag?.id===e.pointerId){suppress=true; clearDrag()}
  };
});
window.addEventListener('blur',()=>clearDrag());
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){clearDrag();}});
const pairs=[
  [
    t('The seller’s call makes the air feel softer.','姑娘的叫卖声让空气更柔和了。'),
    t('The flowers soften his heart.','缅桂花让他的心软软的。'),
    t('A seller calls out.','姑娘在叫卖。'),t('He gets some flowers.','他收到了花。'),
    t('softer','柔和'),t('soften','软软的'),
    t('We hear a voice, then borrow a touch word for its effect. That softness moves inside him.', '声音能听见，软原本能摸到。作者借触觉写听觉感受，又让这份柔软落到心里。'),
    t('The events survive. The link between the sound and his feelings is harder to hear.', '两件事都还在。可声音和心情之间那点相似，听不出来了。')
  ],[
    t('A deep green cactus hangs upside down in the picture.','画里倒挂着浓绿的仙人掌。'),
    t('Magnolia leaves tint the surrounding rooms green.','缅桂树的叶子把四周的屋子映绿了。'),
    t('A cactus hangs upside down in the picture.','画里倒挂着仙人掌。'),t('A magnolia grows beside the rooms.','屋旁长着一棵缅桂树。'),
    t('deep green','浓绿'),t('green','映绿'),
    t('Green travels from a small painted patch to light filling whole rooms. The repeated color makes the season feel lush.', '开篇画上的“浓绿”，到写花时成了“映绿”。一小片颜色铺满了屋子，写出了雨季草木的旺盛。'),
    t('Both plants remain. We lose the color that reaches across several paragraphs.', '两种植物都在。隔着好几段互相照应的颜色却消失了。')
  ],[
    t('Raindrops cling to a plateful of magnolias.','满盘缅桂花上挂着雨珠。'),
    t('The climbing roses at the shop are soaked through.','小店里的木香花湿透了。'),
    t('The plate holds magnolias.','盘中摆着缅桂花。'),t('Climbing roses cover the shop’s courtyard.','木香花遮住了小店的院子。'),
    t('Raindrops','雨珠'),t('soaked through','湿透'),
    t('Drops make the gift feel fresh. Soaked roses suggest how hard it rained during the outing.', '几点水珠衬出礼物的鲜润。另一段里，湿透的木香花让人感到雨下得大。'),
    t('Both flowers still have names. We lose the contrast between tiny drops and drenched petals.', '还能叫出花名，却感受不到点点雨珠和满架湿意的区别了。')
  ]
];
const hideWords=t('Lift out the details','藏起感官词'),showWords=t('Restore the details','放回感官词');
let pair=0,vivid=true;
function drawPair(){
  all('[data-pair]').forEach((b,i)=>b.setAttribute('aria-pressed',i===pair));
  const lines=pairs[pair];
  $('#couplet').innerHTML=[0,1].map(i=>{
    const word=L(lines[4+i]);
    const line=vivid?L(lines[i]).replace(word,'<mark>'+word+'</mark>'):L(lines[i+2]);
    return '<p>'+line+'</p>';
  }).join('');
  $('#effect').textContent=L(lines[vivid?6:7]);
  $('#diction').textContent=L(vivid?hideWords:showWords);
}
all('[data-pair]').forEach((b,i)=>b.onclick=()=>{pair=i;vivid=true;drawPair()});
$('#diction').onclick=()=>{vivid=!vivid;drawPair()};

const first=t('First “I miss”','初说想念'), poem=t('A poem','写诗'), last=t('Return','再说想念');
const frames=[
  [4,scenes[4].name,t('A puzzle in the picture','画里藏着雨'),t('The upside-down cactus can still bloom. The words on the painting link that flower to damp air.', '仙人掌倒挂着还能开花。题字点出空气湿润，画就这样和雨连起来了。')],
  [5,first,t('The first time Wang says he misses the rain','开头第一次说想念'),t('Wang tells us he misses the rain. We read on to discover what he means by rain.', '作者先说想念雨。带着这份想念往下读，我们才慢慢明白，这雨里还有什么。')],
  [0,scenes[0].name,t('From a drawing to a meal','从画上到饭桌'),t('After describing the rainy season and the cactus, Wang returns to the mushrooms. They were there in the picture all along.', '写了雨季和仙人掌，笔锋转向菌子。看似跳得远，回头一看，画里本来就有菌子。')],
  [1,scenes[1].name,t('Bayberries in the rainy season','雨季的杨梅'),t('From mushrooms to fruit, the topic jumps. The words about rainy-season fruit tell us what holds them together.', '从菌子突然转到水果。段首先点明是雨季的果子，换了物，没换季节。')],
  [2,scenes[2].name,t('Two matching openings','段首的呼应'),t('Rainy-season fruit gives way to rainy-season flowers. Repeating the opening rhythm makes the turn sound natural.', '刚写雨季的果子，又说雨季的花。段首用相似的句式，读起来顺势就转过去了。')],
  [3,scenes[3].name,t('A change of feeling','心绪转了个弯'),t('The flowers soften his heart without making him homesick. Rain sometimes does stir homesickness. That shift leads to an outing with a friend.', '看着花，心软了，作者却说此刻并不思乡。下一段又说雨有时会惹起乡愁，接着想起和朋友出游。')],
  [5,poem,t('The poem Wang wrote forty years later','四十年后写下的诗'),t('One morning stretches past noon. The next leap spans forty years. Wang writes a poem because the day still stays with him.', '一个早晨拖到午后，下一笔却跨过了四十年。那天的情味一直留着，后来他为此写了首诗。')],
  [5,last,t('Wang says again that he misses the rain','结尾再次说想念'),t('The ending repeats the opening line. By then Wang has described the seller’s call and taking shelter with his friend, parts of the life he misses in Kunming.', '结尾重复开头那句话。中间写了姑娘叫卖和朋友一同避雨等往事，这些都是汪曾祺想念的昆明生活。')]
];
const essay=[0,1,2,3,4,5,6,7], time=[2,3,4,5,0,1,6,7];
const before=t('Earlier','当年'),later=t('Later','后来');
const schemes=[
  t('The essay starts with a picture. The line “I miss the rain in Kunming.” appears near the beginning and again at the end.', '文章从一幅画写起。“我想念昆明的雨。”这句话在开头和结尾各出现一次。'),
  t('The market comes first. The picture now looks back on scenes we already know.', '先逛菜市场，再回头看画。画里的菌子成了对往事的回顾。'),
  t('The essay now ends with wet roses in a poem. We leave with an image instead of hearing his longing again.', '试着收在诗里的湿木香上。眼前留下了画面，耳边却少了一次想念的回声。'),
  t('The market opens this version. The poem closes it with a single remembered day.', '这一版从菜市场写起，最后用诗收在某一天的回忆里。')
];
const removeEnd=t('Try without the last line','试着删去末句'),restoreEnd=t('Bring back the last line','放回末句');
const timeReading=t('The student days come first. In this version, we meet the mushrooms before seeing them in the picture.', '时间版先写学生时代的生活。我们先到市场见到菌子，后来才在画上认出它们。');
const timeFrame=t('Here the painting gathers up earlier experiences. It loses its job of quietly introducing the mushrooms.', '画放在往事后面，能收拢前文，却失去了提前埋下菌子这条线索的作用。');
const timeLonging=t('Here the first statement of longing comes after the scenes. It sums them up instead of inviting us into them.', '第一次说想念已经在几段往事之后。它成了小结，少了引人走进回忆的作用。');
const quietEnd=t('If the essay ends with the poem, the last detail is the rain-soaked climbing roses. The opening line about missing the rain does not return.', '如果以诗收尾，最后写的是被雨淋湿的木香花。开头那句想念就不会在结尾重复。');
const timeTitles={
  0:t('A picture that gathers memories','画里收拢了往事'),
  1:t('Longing after the stories','讲完往事，再说想念'),
  2:t('Mushrooms in Wang’s memories','回忆里的菌子'),
  6:t('A day remembered in verse','用诗记下一天')
};
const timePoem=t('Forty years after the outing, Wang writes about that day. Here we reach the poem by way of the drawing and his longing.', '出游四十年后，作者写诗记下那天的情味。时间版把画和想念放在中间，隔开了出游和写诗。');
const poemEnd=t('The poem gets the last word','让诗来收尾');
let chrono=false, ending=true, focus=0;
function turn(){
  all('#strip button').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.frame)===focus));
  const f=frames[focus];
  $('#turnTitle').textContent=L(!ending&&focus===6?poemEnd:(chrono&&timeTitles[focus])||f[2]);
  $('#refrain').hidden=focus!==1 && focus!==7;
  $('#refrain').textContent=$('#refrain').hidden?'':L(scenes[4].words);
  const alternative=chrono?({0:timeFrame,1:timeLonging,2:timeReading,6:timePoem})[focus]:null;
  $('#turnBody').textContent=L(!ending&&focus===6?quietEnd:alternative||f[3]);
}
function drawStrip(){
  const order=(chrono?time:essay).filter(i=>ending||i!==7);
  all('[data-mode]').forEach((b,i)=>b.setAttribute('aria-pressed',Boolean(i)===chrono));
  $('#ending').textContent=L(ending?removeEnd:restoreEnd);
  $('#scheme').textContent=L(schemes[Number(chrono)+(ending?0:2)]);
  $('#strip').replaceChildren(...order.map((id,index)=>{
    const [icon,name]=frames[id];
    const art=scenes[icon]?.art||'letter';
    const button=document.createElement('button');
    button.dataset.frame=id;
    button.dataset.pos=index+1;
    button.setAttribute('data-read-label','');
    button.innerHTML='<span data-art="'+art+'"><svg viewBox="0 0 120 100" aria-hidden="true"><use href="#'+art+'"/></svg></span><span>'+L(name)+'</span>'+
      (chrono?(Lab.lang==='en'?' ':'')+'<small>'+L(index<4?before:later)+'</small>':'');
    button.onclick=()=>{focus=id; turn()};
    return button;
  }));
  turn();
}
all('[data-mode]').forEach((b,i)=>b.onclick=()=>{chrono=Boolean(i);focus=chrono?2:0;drawStrip()});
$('#ending').onclick=()=>{ending=!ending;focus=ending?7:6;drawStrip()};

const question=(q,answer,other,third,explain)=>({q,options:[answer,other,third],answer:0,explain});
const quiz=[
 question(t('Which picture does Wang describe at the start?','作者在开篇介绍了怎样一幅画？'),
  t('A drawing of a cactus and mushrooms','仙人掌和菌子组成的画面'),t('A shop beside Lotus Pond','莲花池边的小店'),t('A plate of flowers','一盘缅桂花'),
  t('The inscription links the flowering cactus and the mushrooms to Kunming’s wet season.', '题画文字把开花的仙人掌、菌子和昆明的雨季连在一起。')),
 question(t('What connects the switch from berries to flowers?','从杨梅转到缅桂花，靠什么衔接？'),
  t('Two openings that name the rainy season','两段开头都提到雨季'),t('A date given for each event','两处都写明了具体日期'),t('One seller brings both gifts','同一位姑娘送来两样礼物'),
  t('Fruit and flowers belong to one season. Similar sentence openings make us hear the connection.', '果子和花同属雨季。相似的段首句式，让人听出联系。')),
 question(t('What does the dash at the end of the seller’s call suggest?','叫卖声末尾的破折号有什么作用？'),
  t('It lets us hear a lingering note.','让人听出拖长的尾音。'),t('It shows the girl forgot a word.','说明姑娘忘了一个词。'),t('It moves the scene to a later year.','把时间推到后来某一年。'),
  t('The dash tells the reader to draw out the last syllable of the call.', '破折号提示读者拉长叫卖声的最后一个字。')),
 question(t('Which pair connects distant passages through color?','哪两个细节用颜色照应了相隔较远的段落？'),
  t('The cactus and the rooms tinted by leaves','仙人掌的浓绿和树叶映绿的房间'),t('The university meal and the afternoon wait','联大的一碗菜和午后的等待'),t('The street call and the still chickens','街头叫卖和静立的鸡'),
  t('Green spreads from the drawing to the rooms around the courtyard. The echo suggests how richly plants grow.', '绿从画中一角铺到院子里的房间，照应雨季草木的旺盛。')),
 question(t('Why might Wang mention that the plate of flowers was full?','写房东送花，为什么特意写盘子装得满？'),
  t('It helps us feel the landlady’s generosity.','让人感到房东送花时的慷慨。'),t('It proves exactly why she sent flowers.','能确定房东送花的真正原因。'),t('It tells us how much each flower cost.','能算出每朵花的价钱。'),
  t('The full plate makes kindness easy to imagine. Her private reasons remain uncertain.', '满盘花让人感受到人情的温暖。至于房东心里怎么想，作者只作了猜测。')),
 question(t('What changes if the student years come before the drawing?','先写学生时代，再写画，会有什么变化？'),
  t('The drawing recalls scenes we’ve already met.','画成了对前面场景的回顾。'),t('The painting introduces the market in advance.','画提前为菜市场埋下伏笔。'),t('Each memory gains an exact date.','每段回忆都有了确切的日期。'),
  t('Chronology starts with earlier experiences. The essay opens with a clue that points ahead.', '时间顺序从往事写起。原文先写画，给后面的菌子留了线索。')),
 question(t('Why repeat the same sentence at the end?','结尾为什么再次说想念昆明的雨？'),
  t('The same words now carry all the scenes in between.','相同的话里多了中间那些生活场景。'),t('It signals the beginning of a new trip.','表示新的一次旅行开始了。'),t('It dates the visit to Lotus Pond.','点明游莲花池的具体日期。'),
  t('The first “I miss” tells us how he feels. The last brings it back after we have shared the memories.', '前一次点出感情，后一次收拢回忆。两次想念首尾照应。')),
 question(t('How does the essay’s shape fit its feeling?','文章的写法和感情怎样配合？'),
  t('The wandering route feels like remembering a beloved place.','随物联想，像在回味一个眷恋的地方。'),t('Each paragraph gives one step in a recipe.','一段一个步骤，教人做一道菜。'),t('The scenes record each hour of a single day.','按小时记录同一天的见闻。'),
  t('A taste, a voice and a long wait all lead to affection for Kunming. Rain is the motif that joins them.', '味道、声音和等待，都通向对昆明的眷恋。雨把它们串在一起，这就是形散神聚。'))
];

all('.rain [data-zh]').forEach(el=>t(el.textContent,el.dataset.zh));
const fixedText=all('.rain [lang]:not([data-zh])').filter(el=>el.textContent.trim()).map(el=>[el.textContent,el.lang]);
const credits=$('.credit a:last-child').textContent;
function clips(lang){
  const rows=phrases.map(p=>[p[lang],lang]);
  rows.push(...fixedText,[credits,'en']);
  const ui=key=>Lab.UI[key][lang].replace(/[✅❌🎉▶↺]/gu,'').trim();
  for(const key of ['right','again','nextQ'])rows.push([ui(key),lang]);
  rows.push([Lab.UI.again[lang],lang]);
  for(const q of quiz)rows.push([ui('wrong')+(lang==='en'?' ':'')+q.options[q.answer][lang],lang]);
  for(const el of all('.rain [data-nav]'))rows.push([lang==='zh'?el.dataset.navZh:el.dataset.nav,lang]);
  for(const s of scenes)rows.push([s.words.zh,'zh'],[s.words.en,'en']);
  for(const b of items){
    const words=[...b.querySelector('.slip').children].map(el=>lang==='zh'?el.dataset.zh:el.dataset.en||el.textContent);
    rows.push([words.join(lang==='zh'?'':' '),lang]);
  }
  for(const f of frames)rows.push([f[1][lang]+(lang==='zh'?'':' ')+(f[0]<4?before:later)[lang],lang]);
  const unique=new Map();
  for(const [text,language] of rows){
    const value=Lab.speechNorm(text);
    unique.set(language+'|'+value,[value,language]);
  }
  return [...unique.values()];
}
Lab.ready(()=>{
  const host=$('#quiz');
  Lab.quiz(host,quiz,{count:quiz.length});
  const next=host.querySelector('.qnext'), question=host.querySelector('.qtext');
  question.tabIndex=-1;
  host.querySelector('.feedback').setAttribute('role','status');
  host.querySelector('.explain').id='reason';
  next.setAttribute('aria-describedby','reason');
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt')) next.focus({preventScroll:true});
    if(e.target===next) question.focus();
  });
  // The static and dynamic lists include every quiz variant, even before a shuffle.
  Lab.readAll(()=>Lab.blockTexts($('.rain')));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>[...clips('en'),...clips('zh')]);
  }else{
    Lab.readAll(()=>clips(Lab.lang));
  }
});
Lab.onLang(()=>{
  clearDrag();
  document.title=$('.rain h1').textContent+' · '+L(Lab.UI.home);
  pronunciation($('#memories .folio'),'汪曾祺','Wāng Zēngqí');
  $('.photo img').alt=L(photoAlt);
  drawMap();drawPair();drawStrip();
});
const photo=$('.photo img');
function showIllustration(){
  photo.hidden=true;
  $('.photoCaption').hidden=true;
  $('#illustrationNote').hidden=false;
  $('.credit').hidden=true;
  const fallback=$('.photo span');
  fallback.setAttribute('role','img');
  fallback.setAttribute('aria-label',L(illustrationAlt));
}
const illustrationAlt=t('Illustration of red bayberries','红色杨梅插画');
photo.addEventListener('error',showIllustration);
if(photo.complete&&!photo.naturalWidth)showIllustration();
Lab.onLang(()=>{if(photo.hidden)showIllustration()});
})();
