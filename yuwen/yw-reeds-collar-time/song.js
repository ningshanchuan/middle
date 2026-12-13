(()=>{
'use strict';
const $=id=>document.getElementById(id), L=Lab.L, clips=[];
const flat=s=>s.trim().replace(/\s+/g,' ');
const B=(en,zh)=>{clips.push([flat(en),'en'],[flat(zh),'zh']);return {en,zh}};
const put=(id,p)=>$(id).textContent=L(p);
const press=(b,on)=>b.setAttribute('aria-pressed',String(on));
const pageTitle=B('How Reeds and Your Blue Collar Describe Waiting','《蒹葭》和《子衿》怎样写等待');
const names=[B('Reeds · Qin','秦风 · 蒹葭'),B('Your Blue Collar · Zheng','郑风 · 子衿')];
const styles=['蒹葭','子衿'].map(work=>({style:'verse',work}));
document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('header.hero button,main button,summary').forEach(el=>el.classList.add('pline'));
const texts=[
[
['蒹葭苍苍，白露为霜。','jiān jiā cāng cāng bái lù wéi shuāng','Thick and green the reeds grow. White dew has turned to frost.','芦苇长得又密又青。白露凝成了霜。'],
['所谓伊人，在水一方。','suǒ wèi yī rén zài shuǐ yī fāng','The one I mean is across the water.','我念着的那个人，就在水的另一边。'],
['溯洄从之，道阻且长。','sù huí cóng zhī dào zǔ qiě cháng','I follow upstream. The path is rough and long.','我逆流去追寻，路难走又漫长。'],
['溯游从之，宛在水中央。','sù yóu cóng zhī wǎn zài shuǐ zhōng yāng','I follow downstream. There they seem to be, in midstream.','我顺流去追寻，那个人仿佛就在水中央。'],
['蒹葭萋萋，白露未晞。','jiān jiā qī qī bái lù wèi xī','Thick and lush the reeds grow. White dew has yet to dry.','芦苇长得茂盛。白露还没干。'],
['所谓伊人，在水之湄。','suǒ wèi yī rén zài shuǐ zhī méi','The one I mean is by the grassy bank.','我念着的那个人，就在水草相接的岸边。'],
['溯洄从之，道阻且跻。','sù huí cóng zhī dào zǔ qiě jī','I follow upstream. The path is rough and steep.','我逆流去追寻，路难走又陡。'],
['溯游从之，宛在水中坻。','sù yóu cóng zhī wǎn zài shuǐ zhōng chí','I follow downstream. There they seem to be, on a little shoal.','我顺流去追寻，那个人仿佛就在水中的小洲上。'],
['蒹葭采采，白露未已。','jiān jiā cǎi cǎi bái lù wèi yǐ','Thick and bright the reeds grow. White dew still clings.','芦苇长得茂盛鲜明。白露还没干尽。'],
['所谓伊人，在水之涘。','suǒ wèi yī rén zài shuǐ zhī sì','The one I mean is at the water’s edge.','我念着的那个人，就在水边。'],
['溯洄从之，道阻且右。','sù huí cóng zhī dào zǔ qiě yòu','I follow upstream. The path is rough and winding.','我逆流去追寻，路难走，又向右绕弯。'],
['溯游从之，宛在水中沚。','sù yóu cóng zhī wǎn zài shuǐ zhōng zhǐ','I follow downstream. There they seem to be, on a little islet.','我顺流去追寻，那个人仿佛就在水中的一小块陆地上。']
],[
['青青子衿，悠悠我心。','qīng qīng zǐ jīn yōu yōu wǒ xīn','Blue, blue your collar. Long, long my heart yearns.','你的衣领青青，我心里的思念绵延不尽。'],
['纵我不往，子宁不嗣音？','zòng wǒ bù wǎng zǐ nìng bù sì yīn','Even if I don’t go to you, couldn’t you send word?','即使我没去找你，难道你就不能捎个信吗？'],
['青青子佩，悠悠我思。','qīng qīng zǐ pèi yōu yōu wǒ sī','Blue, blue your sash. Long, long my thoughts linger.','你系玉的带子青青，我久久地想念你。'],
['纵我不往，子宁不来？','zòng wǒ bù wǎng zǐ nìng bù lái','Even if I don’t go to you, couldn’t you come?','即使我没去找你，难道你就不能来吗？'],
['挑兮达兮，在城阙兮。','tāo xī tà xī zài chéng què xī','Back and forth I pace, up at the gate towers.','我在城门的楼台上，独自走来走去。'],
['一日不见，如三月兮！','yī rì bù jiàn rú sān yuè xī','One day without seeing you feels like three months!','一天没见到你，就像过了三个月啊！']
]];
const whole=texts.map((poem,k)=>{
 for(const [line,py,en,zh] of poem){
  clips.push([line,'zh',styles[k]],[py,'zh'],[en,'en'],[zh,'zh']);
  for(const half of line.split(/(?<=，)/))clips.push([half,'zh',styles[k]]);
 }
 const joined=poem.map(x=>x[0]).join('');
 clips.push([joined,'zh',styles[k]]);
 return joined;
});
const intro=[
 B('Follow one person upstream and downstream. Tap a line to hear the Chinese.','跟着诗中人，逆流再顺流。点一句，听一句。'),
 B('The speaker remembers a collar, then a sash. Tap a line to hear the Chinese.','先想起衣领，再想起佩带。点一句，听一句。')
];
const trans=[
 B('The translation repeats “I follow” six times to show the speaker searching again and again. Singular “they” leaves the identity of 伊人 open. The two words for small islands need not mean two separate places.','英译把“我追寻”重复六次，写出诗中人反复寻找。英译用单数的 they 指“伊人”，没有点明性别。“坻”和“沚”未必是两座不同的小洲。'),
 B('“Blue, blue” and “long, long” echo the doubled words. Read the Chinese for the four 兮 sounds that English loses.','英译也把“青”和“悠”叠着说。末章四个“兮”很难一一译出。回到原诗，听一听这些拖长的尾音。')
];
const notes=[
 [
 ['蒹葭 jiān jiā',B('Reeds. 苍苍, 萋萋 and 采采 all suggest dense growth.','芦苇。苍苍、萋萋、采采都写草木茂盛。')],
 ['晞 xī · 已 yǐ',B('晞 means to dry. 已 means to end. Both dew lines say moisture remains.','晞，干。已，完、止。未晞和未已都说露水还没干。')],
 ['伊人 yī rén',B('That person, the one the speaker seeks.','那个人，指心里追寻的人。')],
 ['湄 méi · 涘 sì',B('湄 is where grass meets water. 涘 is the bank.','湄，水与草相接的岸边。涘，水边。')],
 ['溯洄 sù huí · 溯游 sù yóu',B('Here we read these as going upstream and downstream. 从 means to follow.','这里按逆流而上、顺流而下来读。从，跟随、追寻。')],
 ['跻 jī · 右 yòu',B('跻 describes a steep climb. 右 means the path winds to the right.','跻，路高而陡。右，向右迂曲。')],
 ['宛 wǎn · 坻 chí · 沚 zhǐ',B('宛 means “as if.” Both 坻 and 沚 are small patches of land in water.','宛，仿佛。坻、沚，都指水中的小块陆地。')]
 ],[
 ['衿 jīn · 佩 pèi',B('Your collar and the sash that holds a jade ornament. 子 means “you.”','衿，衣领。佩，系玉的带子。子，你。')],
 ['悠悠 yōu yōu',B('Deep in thought, here with longing.','深思的样子，这里写思念悠长。')],
 ['纵 zòng · 宁 nìng',B('“Even if” and “could it really be?” The second word signals a pointed question.','纵，即使。宁，难道，表示反问。')],
 ['嗣音 sì yīn',B('Keep in touch by sending word. 嗣 means to continue.','嗣，接续。嗣音，传个音信，保持联系。')],
 ['挑达 tāo tà',B('To pace alone. Each character is followed by 兮, a particle that draws out the sound.','独自徘徊。诗里两字后面都加了语气词“兮”。')],
 ['城阙 chéng què',B('Towers flanking a city gate.','城门两旁的楼台。')]
 ]];
notes.flat().forEach(([name])=>clips.push([name,'zh']));
const stanzaNames=[1,2,3].map((n,i)=>B('Stanza '+n,'第'+'一二三'[i]+'章'));
function tabs(id,labels,selected,fn){
 $(id).replaceChildren(...labels.map((t,i)=>{
  const b=document.createElement('button');
  b.className='pline'; b.textContent=L(t);press(b,i===selected);
  b.onclick=()=>{fn(i);mark(id,i)};
  return b;
 }));
}
function mark(id,index){$(id).querySelectorAll('button').forEach((b,i)=>press(b,i===index))}
const parts=(k,n)=>texts[k][n][0].split('，');
const scenes=[
 [B('They seem to be midstream.','仿佛在水中央。'),B('Couldn’t you send word?','难道不能捎个信吗？'),B('宛 means “seems.” One speaker glimpses a figure. The other longs for a message.','“宛”是仿佛。河边的人依稀看见了身影。城头的人盼着音信。')],
 [B('They seem to be on a shoal.','仿佛在小洲上。'),B('Couldn’t you come?','难道不能来吗？'),B('“Seems” returns by the river. This time the call is for a visit.','“宛”又回来了。第二次追问，盼的是人来。')],
 [B('They seem to be on an islet.','仿佛在水中的小块陆地上。'),B('Like three months!','像过了三个月啊！'),B('“Seems” returns again. At the gate, a cry replaces the question.','水中仍是一个“宛”字。城头的反问却变成了感叹。')]
];
let stanza=0, running=false,timer,visible=true;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const playText=[B('Play','播放'),B('Pause','暂停')];
function scene(){
 const [a,b,c]=scenes[stanza];
 const river=parts(0,stanza*4+3)[1],gate=parts(1,stanza*2+1)[1];
 $('river').innerHTML='<b>宛</b>'+river.slice(1);
 $('gate').innerHTML=stanza===2?'<b>'+gate+'</b>':gate.slice(0,3)+'<b>'+gate.slice(3)+'</b>';
 put('riverEN',a);put('gateEN',b);
 put('effect',c);
 $('scroll').dataset.stanza=stanza+1;
 document.querySelectorAll('.wave').forEach((el,i)=>el.classList.toggle('lit',i<=stanza));
 mark('stanzas',stanza);
}
function animate(){
 clearInterval(timer);
 $('effect').setAttribute('aria-live',running?'off':'polite');
 $('scroll').classList.toggle('still',!running||!visible);
 put('play',playText[+running]);
 if(running&&visible)timer=setInterval(()=>{stanza=(stanza+1)%3;scene()},5400);
}
function hold(i){stanza=i;running=false;animate();scene()}
$('play').onclick=()=>{running=!running;animate()};
$('again').onclick=()=>{
 stanza=0;running=true;animate();scene();
 $('scene').getAnimations?.({subtree:true}).forEach(a=>{if(!a.transitionProperty)a.currentTime=0});
};
function view(){visible=!document.hidden&&inView;animate()}
let inView=true;
new IntersectionObserver(([e])=>{inView=e.isIntersecting;view()}).observe($('scroll'));
document.addEventListener('visibilitychange',view);
reduced.addEventListener('change',()=>{if(reduced.matches)hold(stanza)});
running=!reduced.matches;
function renderScene(){
 tabs('stanzas',stanzaNames.map((_,i)=>String(i+1)),stanza,hold);
 Array.from($('stanzas').children).forEach((el,i)=>el.setAttribute('aria-label',L(stanzaNames[i])));
 scene();animate();
}
// Trace the first sketch when it comes into view, then redraw it on each selection.
new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return;
 $('glyph').classList.add('draw');
 observer.disconnect();
}).observe($('glyph'));
// Each column is a real half-line, keyed by its position within a stanza.
const columns=[
 [
 [B('Path','道路'),2,1,3,
  [B('Long · the distance wears you out.','长 · 路途漫长。'),B('Steep · every step is a climb.','跻 · 路高而陡，步步都费力。'),B('Winding · the path bends to the right.','右 · 路向右迂曲，要绕着走。')],
  B('“The path is rough and…” stays. Each stanza ends the phrase with a different word to describe the path.','“道阻且”没变。每章换一个末字，说明路为什么难走。')],
 [B('Glimpse','身影'),3,1,4,
  [B('In midstream.','央 · 水的中央。'),B('On a little shoal.','坻 · 水中小洲。'),B('On a little islet.','沚 · 水中小块陆地。')],
  B('宛 means “seems.” The place changes in words. A meeting remains out of reach.','“宛”是仿佛。地点的说法变了，诗里仍没写两人相见。')],
 [B('Reeds','芦苇'),0,0,2,
  [B('Thick and green.','苍苍 · 茂盛青翠。'),B('Growing thickly.','萋萋 · 茂盛。'),B('Lush and bright.','采采 · 茂盛鲜明。')],
  B('Each doubled word fills two beats. All three stanzas describe the reeds before returning to the search.','每组叠词都占两个字的位置。三章都先写芦苇，再写寻找。')],
 [B('Dew','白露'),0,1,2,
  [B('Turned to frost.','为霜 · 凝成霜。'),B('Yet to dry.','未晞 · 还没干。'),B('Still clinging.','未已 · 还没干尽。')],
  B('The last two phrases both say the dew has yet to dry. The lines give no exact time.','后两种说法都写露水未干。诗句没说具体时刻。')],
 [B('Bank','水岸'),1,1,2,
  [B('Across the water.','一方 · 另一边。'),B('At the grassy bank.','之湄 · 水草相接的岸边。'),B('By the water’s edge.','之涘 · 水边。')],
  B('A more vivid bank makes the person easier to picture. We still cannot name them.','岸边写得具体了，那个人也仿佛看得更清。可诗里没说“伊人”是谁。')]
 ],[
 [B('Appeal','反问'),1,1,3,
  [B('Couldn’t you send word?','嗣音 · 捎个信。'),B('Couldn’t you come?','来 · 亲自来一趟。')],
  B('The second plea takes one fewer character. Only 来, “come,” follows 子宁不.','第二问少了一个字。“子宁不”后只剩一声“来”，盼得更急了。')],
 [B('Clothing','衣饰'),0,0,3,
  [B('The collar of your robe.','衿 · 你的衣领。'),B('Your sash for hanging jade.','佩 · 系玉的带子。')],
  B('Both details begin with 青青, “blue, blue.” A little color calls up a whole person.','都从“青青”唱起。一点衣饰的颜色，就让人想起了你。')],
 [B('Longing','心事'),0,1,3,
  [B('My heart.','心 · 我的心。'),B('My thoughts.','思 · 我的思念。')],
  B('悠悠 draws out the sound before each new word. Say it slowly to feel the wait.','“悠悠”都落在前面。把它读得慢些，听听思念怎样绵延下去。')]
 ]];
const descriptions=[
 B('The rows line up matching phrases from each stanza. The sketch illustrates the word. Distances and slopes are imagined.','三行对齐各章同一位置。小图示意词义，长短和坡度都是想象。'),
 B('The first two stanzas share this pattern. Stanza 3 uses a different line in the same spot.','只有前两章共用这套句式。第三章相同位置已经换了句子。')
];
let work=0,col=0,pick=0,only=false;
function group(w,c,i){
 const [,line,half,cut]=columns[w][c], pair=parts(w,(w?2:4)*i+line);
 const phrase=pair[half].replace(/[。？！]/g,'');
 return [phrase.slice(0,cut),phrase.slice(cut),half?pair[half].slice(-1):'，'];
}
columns.forEach((set,w)=>set.forEach((column,c)=>column[4].forEach((_,i)=>{
 const [fixed,change,end]=group(w,c,i);
 clips.push([fixed,'zh'],[change,'zh'],[fixed+change+end,'zh',styles[w]],[fixed+change,'zh',styles[w]]);
})));
const breaks=[1,0,0].map((n,i)=>{
 const third=parts(1,4+n)[i===1?0:1];
 const en=['like three months!','I pace back and forth','at the gate towers'][i];
 const zh=['像过了三个月啊！','来回走动','在城门楼台上'][i];
 return B('Stanza 3 · '+third+' “'+en+'”','第三章 · '+third+'（'+zh+'）');
});
function icon(){
 const paths=['M14 75Q85 54 140 67T301 58','M14 74L86 70 151 19 193 12 301 12','M14 78Q296 83 225 54C177 31 44 77 83 38Q103 12 301 14'];
 let line=paths[pick],extra='';
 if(work){
  line=['M21 42H118L157 66 194 42H296','M21 42H96Q136 105 160 38Q196 96 232 42H296','M21 42H76Q98 13 119 42T161 42T203 42T245 42H296'][col];
  if(!col)extra=pick?'<path d="M137 21q-8 -26 8 -15t-8 15M164 23q-3 -27 10 -14t-10 14"/>':'<path d="M130 9h56v32h-56ZM130 9l28 18 28-18"/>';
  if(col===1)extra=pick?'<circle cx="160" cy="23" r="13"/><circle cx="160" cy="23" r="6"/>':'<path d="M117 6l43 37 43-37m-86 14 32 27M202 20l-36 38"/>';
  if(col===2)extra='<circle cx="'+(117+pick*84)+'" cy="42" r="7"/>';
 }else if(col){
  line='M8 69Q46 62 91 69T169 69T247 69T311 69';
  if(col===1||col===4){
   if(col===4)extra='<path d="M12 68Q87 50 145 59T308 43"/><circle cx="'+[69,145,261][pick]+'" cy="'+[58,59,56][pick]+'" r="7"/>';
   else extra=(pick?'<path d="M147 68q35 -14 63 0Z"/>':'')+'<circle cx="178" cy="37" r="5"/><path d="M178 43l-6 17h12Z"/>';
  }else{
   for(let j=0;j<7;j++)extra+=' <path d="M'+(65+j*29)+' 67q6 -23 -10 -'+(38+j%3*8)+'l5 15M'+(65+j*29)+' 61l14 -18"/>';
   if(col===3)extra+=pick?'<circle cx="169" cy="26" r="5"/><circle cx="113" cy="41" r="3"/>':'<path d="M116 8v24m-12 -12h24m-20 -8 16 16m0 -16 -16 16"/>';
  }
 }
 $('glyph').innerHTML=`<svg viewBox="0 0 320 95" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none">
 <path d="M0 66L83 31 112 54 202 14 305 64V89H0Z" fill="currentColor" opacity=".08" stroke="none"/>
 <path class="route" pathLength="1" d="${line}"/>${extra}
 <g fill="currentColor" stroke="none">${Array.from({length:pick+1},(_,i)=>'<circle cx="'+(16+i*15)+'" cy="12" r="4"/>').join('')}</g></svg>`;
}
function preview(i){
 pick=i;mark('rows',i);
 const [fixed,change,end]=group(work,col,i), column=columns[work][col];
 $('drop').dataset.work=styles[work].work;
 $('drop').innerHTML=fixed+'<b>'+change+'</b>'+end;
 put('word',column[4][i]);put('sense',column[5]);put('origin',stanzaNames[i]);icon();
}
function stack(){
 cancelDrag();
 const column=columns[work][col];
 $('rows').replaceChildren(...column[4].map((t,i)=>{
  const [fixed,change,end]=group(work,col,i),b=document.createElement('button');
  b.setAttribute('aria-label',L(stanzaNames[i])+' · '+fixed+change+end+' '+L(t));
  b.setAttribute('aria-describedby','moveHelp');
  b.innerHTML=`<small>${i+1}</small><span class="source pline" lang="zh" data-read-style="verse" data-work="${styles[work].work}"><span class="fixed">${fixed}</span><b>${change}</b><span class="fixed">${end}</span></span><small aria-hidden="true">↗</small>`;
  bindDrag(b,i);
  return b;
 }));
 $('rows').classList.toggle('only',only);press($('freeze'),only);
 put('pattern',descriptions[work]);
 if(work){
  const note=document.createElement('p');note.className='fine';note.textContent=L(breaks[col]);$('rows').append(note);
 }
 preview(pick);
}
function align(){
 tabs('works',names,work,i=>{work=i;pick=col=0;align();$('works').children[i].focus({preventScroll:true})});
 tabs('slots',columns[work].map(c=>c[0]),col,i=>{col=i;stack()});
 stack();
}
$('freeze').onclick=()=>{cancelDrag();only=!only;$('rows').classList.toggle('only',only);press($('freeze'),only)};
$('restore').onclick=()=>{cancelDrag();pick=work=col=0;only=false;align()};
// Commit only on a valid release. Pointer capture may synthesize a click even after Escape.
let drag;
function cancelDrag(){
 if(!drag)return;
 const {clone,el,id}=drag;
 drag=null;clone.remove();$('preview').classList.remove('hover');
 if(el.hasPointerCapture(id))el.releasePointerCapture(id);
}
function bindDrag(button,i){
 const el=button.querySelector('b');
 let ignoreClick=false;
 const inside=e=>{const r=$('preview').getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom};
 button.onpointerdown=e=>{if(e.isPrimary&&!drag)ignoreClick=false};
 button.onclick=e=>{
  if(drag||(ignoreClick&&e.detail))return;
  preview(i);
 };
 el.onpointerdown=e=>{
  if(e.button||!e.isPrimary||drag)return;
  ignoreClick=true;
  const clone=document.createElement('span');
  clone.className='ghost';clone.textContent=el.textContent;clone.setAttribute('aria-hidden','true');
  el.setPointerCapture(e.pointerId);
  drag={el,id:e.pointerId,x:e.clientX,y:e.clientY,clone,moved:false};
 };
 const active=e=>drag&&drag.el===el&&drag.id===e.pointerId;
 const far=e=>Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=6;
 el.onpointermove=e=>{
  if(!active(e)||(!drag.moved&&!far(e)))return;
  if(!drag.moved){document.body.append(drag.clone);drag.moved=true}
  Object.assign(drag.clone.style,{left:e.clientX+'px',top:e.clientY+'px'});
  $('preview').classList.toggle('hover',inside(e));
 };
 el.onpointerup=e=>{
  if(!active(e))return;
  const ok=(!drag.moved&&!far(e))||inside(e);
  cancelDrag();
  if(ok)preview(i);
 };
 el.onlostpointercapture=el.onpointercancel=e=>{if(active(e))cancelDrag()};
}
window.addEventListener('blur',cancelDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
// A loop follows whole lines. A spoken line yields to the next on its actual end.
const beatIndices=[1,3,4,5];
const beatNotes=[
 B('First call · 9 characters. The speaker asks for a message.','第一问，共九字。盼你捎个信。'),
 B('Second call · 8 characters. A single “come” takes the place of “send word.”','第二问，共八字。“来”一个字，换下了“嗣音”两个字。'),
 B('The turn · back and forth. Three 兮 sounds take the place of a question.','转折处，脚步来回。三个“兮”替代了追问。'),
 B('The last 兮 · one day feels like three months. The questions have given way to a cry.','最后一声“兮”。一天好像三个月，反复的问句变成了感叹。')
];
const coming=B('Stanza 3 is next after both calls.','读完这两问就接第三章。');
const ready=B('Loop the questions from the first two stanzas. Add stanza 3 and listen for the change in pattern.','循环播放前两章的问句，再接入末章，听听句式有什么变化。');
const firstEcho=B('“Even if I don’t go…” returns twice.','两次开口，都是“纵我不往”。');
const audioToggle=[B('Chinese voice off','声音已关'),B('Chinese voice on','声音已开')];
let current=-1,mode='idle',pending=false,voice=true,seq=0;
let beatTimer,watchdog,reading='';
const readMessages=[
 B('Reading the whole poem…','正在朗读全诗……'),
 B('Reading the selected line…','正在朗读所选诗句……'),
 B('Reading finished.','朗读结束。'),
 B('Reading stopped.','朗读已停止。'),
 B('No voice available. Try pinyin or a CNR reading below.','暂时无法朗读。可打开逐字拼音，或听下方的央广示范。')
];
function readingStatus(index){
 $('readStatus').hidden=index==null;
 if(index!=null)put('readStatus',readMessages[index]);
 press($('recite'),reading===whole[book]);
 document.querySelectorAll('#pages .line').forEach(b=>press(b,b.getAttribute('aria-label')===reading));
}
function displayBeat(){
 put('voice',audioToggle[+voice]);
 press($('voice'),voice);press($('loop'),mode==='loop');press($('release'),pending||mode==='end');
 mark('beats',current);
 $('beats').classList.toggle('silent',!voice&&mode!=='idle');
 $('beatNote').parentNode.setAttribute('aria-live',mode==='loop'?'off':'polite');
 put('beatNote',current<0?ready:beatNotes[current]);
 $('beatQuote').textContent=current<0?L(firstEcho):texts[1][beatIndices[current]][Lab.lang==='zh'?3:2];
 $('queueNote').hidden=!pending;put('queueNote',coming);
}
function silence(){
 ++seq;clearTimeout(beatTimer);clearTimeout(watchdog);
 reading='';readingStatus(null);
 document.querySelectorAll('.lineHint').forEach(p=>p.remove());
 Lab.stopSpeech();
}
function stopBeats(){
 silence();current=-1;mode='idle';pending=false;displayBeat();
}
// Shared recordings may resolve asynchronously, including on devices without native speech.
// A stopped or superseded reading must never restart the loop or show a missing-voice alert.
function speak(text,work,finish){
 const token=seq;
 const limit=Math.max(20000,text.length*1800);
 let done=false,elapsed=0;
 const end=ok=>{
  if(done||token!==seq)return;
  done=true;clearTimeout(watchdog);
  finish(ok);
 };
 const watch=()=>{
  if(done||token!==seq)return;
  if(Lab.speechPaused()){watchdog=setTimeout(watch,500);return}
  elapsed+=500;
  if(!Lab.speaking()||elapsed>limit){
   end(false);
   if(elapsed>limit)Lab.stopSpeech();
  }else watchdog=setTimeout(watch,500);
 };
 Lab.unhalt();
 const speech=Lab.speak(text,{lang:'zh',...styles[work],rate:.82,onend:end});
 if(!speech&&!Lab.speaking())end(false);
 else if(!done)watchdog=setTimeout(watch,500);
}
function playBeat(n){
 silence();const token=seq;
 current=n;displayBeat();
 function next(){
  if(token!==seq)return;
  if(mode==='loop'){
   if(n===1&&pending){pending=false;mode='end';playBeat(2)}
   else playBeat(1-n);
  }else if(mode==='end'&&n===2)playBeat(3);
  else{mode='idle';displayBeat()}
 }
 const wait=()=>{beatTimer=setTimeout(next,voice?380:2700)};
 if(!voice){wait();return}
 speak(texts[1][beatIndices[n]][0],1,ok=>{
  if(!ok){voice=false;$('noAudio').hidden=false;displayBeat()}
  wait();
 });
}
$('loop').onclick=()=>{if(mode==='loop'){stopBeats();return}mode='loop';pending=false;playBeat(0)};
$('release').onclick=()=>{
 if(mode==='loop'){pending=!pending;displayBeat()}
 else if(mode==='end')stopBeats();
 else{mode='end';playBeat(2)}
};
$('stop').onclick=()=>{voice=true;$('noAudio').hidden=true;stopBeats()};
$('voice').onclick=()=>{
 voice=!voice;$('noAudio').hidden=true;
 if(current!==-1&&mode!=='idle')playBeat(current);
 else displayBeat();
};
function buildBeats(){
 $('beats').replaceChildren(...beatIndices.map((n,i)=>{
  const line=document.createElement('button'),[a,b]=parts(1,n);
  const emphasis=s=>s.replace(/兮|宁/g,'<strong>$&</strong>');
  line.innerHTML=`<small>${[1,2,3,3][i]}</small><span class="pline" lang="zh">${emphasis(a)}，</span><span class="pline" lang="zh">${emphasis(b)}</span>`;
  line.dataset.readStyle='verse';line.dataset.work='子衿';
  line.setAttribute('aria-label',L(stanzaNames[[0,1,2,2][i]])+' '+texts[1][n][0]);
  line.onclick=()=>{pending=false;mode='single';playBeat(i)};
  return line;
 }));
 displayBeat();
}
// A short, silent entrance traces the repeated half-line; only a user action starts sound.
new IntersectionObserver(([e],observer)=>{
 if(!e.isIntersecting||e.intersectionRatio<.4)return;
 observer.disconnect();
 if(!reduced.matches&&mode==='idle'&&current<0)$('beats').classList.add('trace');
},{threshold:.4}).observe($('beats'));
$('listen').addEventListener('click',()=>$('beats').classList.remove('trace'),true);
new IntersectionObserver(([e])=>{if(!e.isIntersecting&&mode!=='idle')stopBeats()}).observe($('listen'));
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)return;
 cancelDrag();
 if(mode!=='idle'||reading)stopBeats();
});
function interrupt(){
 if(mode==='idle'&&!reading)return;
 const wasReading=!!reading;
 stopBeats();
 if(wasReading)readingStatus(3);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')interrupt()},true);
document.addEventListener('click',e=>{
 if(e.target.closest('.lab-player [data-a=st],.lab-hsay,.lab-vtest,.lab-lang button'))interrupt();
},true);
window.addEventListener('dblclick',e=>{
 if(e.isTrusted&&!e.target.closest('button,a,textarea')&&e.target.closest('p,h1,h2,h3,dd,dt,.pline,.explain,.qtext'))interrupt();
},true);
let book=0,py=false,both=false;
function read(text){
 stopBeats();
 reading=text;
 readingStatus(text===whole[book]?0:1);
 speak(text,book,ok=>{
  reading='';readingStatus(ok?2:4);
  if(!ok&&text!==whole[book]){
   const line=Array.from(document.querySelectorAll('#pages .line')).find(b=>b.getAttribute('aria-label')===text);
   if(line){
    const hint=document.createElement('p');hint.className='lineHint fine';hint.textContent=L(readMessages[4]);
    line.parentNode.append(hint);
   }
  }
 });
}
function updatePage(){
 press($('py'),py);press($('both'),both);
 document.querySelectorAll('#pages .linepair').forEach((pair,i)=>{
  const [line,sound]=texts[book][i],syll=sound.split(' ');
  let k=0;
  pair.querySelector('button').innerHTML=line.split(/(?<=，)/).map(half=>'<span>'+Array.from(half,ch=>
   py&&/[\u4e00-\u9fff]/.test(ch)?`<ruby>${ch}<rt>${syll[k++]}</rt></ruby>`:ch
  ).join('')+'</span>').join('');
  pair.querySelectorAll('p[lang]').forEach(p=>p.hidden=!both&&p.lang!==Lab.lang);
 });
}
function page(){
 put('intro',intro[book]);put('translationNote',trans[book]);$('openingLine').textContent=texts[book][0][0];
 $('openingLine').dataset.work=styles[book].work;
 const size=book?2:4;
 $('pages').replaceChildren(...stanzaNames.map((title,s)=>{
  const leaf=document.createElement('div');leaf.className='leaf';
  leaf.innerHTML='<h3>'+L(title)+'</h3>';
  for(const [line,,en,zh] of texts[book].slice(s*size,(s+1)*size)){
   const pair=document.createElement('div');pair.className='linepair';
   pair.innerHTML=`<button class="line pline" data-speak data-nopy data-read-style="verse" data-work="${styles[book].work}" lang="zh" aria-label="${line}"></button>
    <div><p lang="zh">${zh}</p><p lang="en">${en}</p></div>`;
   press(pair.firstElementChild,line===reading);
   pair.firstElementChild.onclick=()=>read(line);leaf.append(pair);
  }
  return leaf;
 }));
 updatePage();
 $('notes').innerHTML=notes[book].map(([t,d])=>`<dt>${t}</dt><dd>${L(d)}</dd>`).join('');
}
$('recite').onclick=()=>read(whole[book]);
$('quiet').onclick=()=>{stopBeats();readingStatus(3)};
// Changing typography or translations keeps the same speaker buttons and focus.
$('py').onclick=()=>{py=!py;updatePage()};
$('both').onclick=()=>{both=!both;updatePage()};
const models=[
 [B('Return','反复'),B('I watch the bus pull in. The door opens.\nI watch the bus pull out. The street empties.','我看车进站，车门开了。\n我看车出站，街上空了。')],
 [B('Break','转折'),B('Will you come on the next bus?\nThe last bus goes by.','你会坐下一班车来吗？\n末班车开过去了。')]
];
const sampleNotes=[
 B('“I watch” returns. The bus leaves, but the speaker stays put.','“我看”又出现了。车一进一出，等车的人却没动。'),
 B('After the question, the last bus goes by. Try ending on a sound or a movement.','问完后，只写末班车开过去了。试试用一种声音或一个动作收尾。')
];
let sample=0;
function showSample(i){
 sample=i;put('sample',models[i][1]);put('sampleNote',sampleNotes[i]);
}
const photo=B('A dense stand of reeds at Oceana Pond in Virginia Beach.','弗吉尼亚海滩市奥希安纳池塘边茂密的芦苇。');
$('reeds').onerror=()=>$('reeds').hidden=true;
if($('reeds').complete&&!$('reeds').naturalWidth)$('reeds').hidden=true;
Lab.onLang(()=>{
 document.title=L(pageTitle)+' · '+L(Lab.UI.home);
 // The catalog supplies a Chinese-only standard after publication. Use the bilingual line here.
 const footerStandard=document.querySelector('.lab-footer>p');
 if(footerStandard&&Lab.topic?.std&&footerStandard.textContent.includes(Lab.topic.std))footerStandard.hidden=true;
 document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 if(Lab.subject)document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
 cancelDrag();stopBeats();renderScene();align();buildBeats();
 tabs('books',names,book,i=>{stopBeats();book=i;page()});page();
 tabs('models',models.map(m=>m[0]),sample,showSample);
 showSample(sample);$('reeds').alt=L(photo);
});
const pool=[
 [B('Which words work like a refrain in all three stanzas of Reeds?','《蒹葭》中哪一句像副歌一样，三章都出现？'),
 B('I follow upstream · 溯洄从之','溯洄从之'),B('Dew has turned to frost · 白露为霜','白露为霜'),B('On a little islet · 宛在水中沚','宛在水中沚'),
 B('Each upstream search begins with the same four characters. The path that follows keeps changing.','每次逆流追寻，都从“溯洄从之”四字开始。接下去的路却各有难处。')],
 [B('Read 道阻且长 beside 道阻且跻. What belongs in the same spot in stanza 3?','把“道阻且长”和“道阻且跻”对齐。第三章同一位置是哪一个字？'),
 B('右 · winding','右，迂曲'),B('涘 · bank','涘，水边'),B('沚 · islet','沚，小洲'),
 B('长, 跻 and 右 all follow 道阻且. Length, steepness and bends make the path hard.','长、跻、右都紧跟“道阻且”。路远、坡陡、弯多，都让人难走。')],
 [B('Which detail can we picture from 白露未晞?','从“白露未晞”能想见怎样的画面？'),
 B('Moisture still clings to the reeds.','芦苇上还沾着露水。'),B('The reeds have dried in the sun.','苇叶已经晒干了。'),B('Three mornings have gone by.','已经过去了三个清晨。'),
 B('晞 means “dry.” 未 tells us that drying is incomplete. The poem gives no count of mornings.','晞是干。未晞就是还没干。诗里没说已经过了几个早晨。')],
 [B('What would disappear if a translator dropped 宛 from all three endings?','三章结尾都去掉“宛”，容易丢掉哪一层意思？'),
 B('The glimpse is uncertain.','仿佛可见，又不能确定。'),B('The river has a bank.','河水旁有岸。'),B('The road is winding.','路是弯曲的。'),
 B('宛 means “seems.” Even on the last islet, the poem leaves a meeting uncertain.','“宛”有“好像”的意思。即使写到最后的小洲，也不能断定两人相见了。')],
 [B('How does the second question in Your Blue Collar change the request?','《子衿》第二次反问，所盼的事有何变化？'),
 B('From sending word to coming in person','从盼音信到盼人来'),B('From a visit to a gift of jade','从盼人来到盼赠玉'),B('From asking the way to offering directions','从问路到指路'),
 B('嗣音 asks for contact. 来 makes a more direct appeal. Both questions speak to 子, “you.”','“嗣音”是传个音信。“来”是盼对方亲自来。两问都对着“子”说。')],
 [B('Which phrase first breaks the pattern set by 青青子衿 and 青青子佩?','“青青子衿”和“青青子佩”之后，哪一句先打破了章首的格式？'),
 B('挑兮达兮 · pacing alone','挑兮达兮'),B('悠悠我思 · lingering thoughts','悠悠我思'),B('如三月兮 · like three months','如三月兮'),
 B('挑达 means pacing back and forth. Stanza 3 opens with movement where we expected another detail of clothing.','挑达，独自徘徊。第三章开头，本来像是又要写衣饰，却先写出了脚步。')],
 [B('What is the strongest evidence that “three months” describes a feeling?','哪一处最能说明“三月”写的是感受？'),
 B('如 compares one day apart to three months.','“如”把一天不见比作三个月。'),B('The speaker names a city gate.','诗里提到城阙。'),B('There are three stanzas.','全诗正好有三章。'),
 B('如 signals a comparison. The exaggeration lets us feel the length of a single day apart.','“如”点明比较。用三个月写一天的感受，是夸张。')],
 [B('A writer wants to borrow a different technique from each ending. Which plan fits?','想分别借用两诗结尾的写法。哪一种安排最合适？'),
 B('Repeat a glimpse in one poem. Break the questions with a cry in the other.','一首反复写仿佛看见，另一首用感叹收住追问。'),B('Give both speakers a reply at the end.','两首都在末尾写对方的回答。'),B('Give both poems a precise timeline.','两首都列出准确的时间表。'),
 B('Reeds returns to “seems.” Your Blue Collar leaves its questions behind and stretches a day through comparison.','《蒹葭》反复用“宛”。《子衿》收住反问，转用“一日”和“三月”的比较写等待。')]
];
const bank=pool.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next&&!(e.detail===0&&e.target.closest('.opt')))return;
 const target=$('quiz').querySelector(next?'.qtext':'.feedback');
 target.tabIndex=-1;target.focus();
});
const clean=s=>s.replace(/[✅❌▶↺]/gu,'').trim();
for(const q of bank)B(clean(Lab.UI.wrong.en+q.options[0].en),clean(Lab.UI.wrong.zh+q.options[0].zh));
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(clean(t.en),clean(t.zh));
// The block reader detects language by script, including mixed pinyin glossary entries.
for(const [name] of notes.flat()){
 const dt=document.createElement('dt');dt.textContent=name;
 const unit=Lab.readUnits(dt);
 if(unit&&unit.lang!=='zh')clips.push([name,unit.lang]);
}
Lab.readAll(()=>clips);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 Lab.registerPool(pool.flat().flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
})();
