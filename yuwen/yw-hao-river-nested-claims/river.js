(() => {
'use strict';
const $ = id => document.getElementById(id), L = Lab.L;
const clips = new Map(), work = '庄子与惠子游于濠梁之上';
const record = (text,lang,meta) => {
 if(text) clips.set(lang+'|'+text,meta ? [text,lang,meta] : [text,lang]);
 return text;
};
const B = (en,zh) => ({en:record(en,'en'),zh:record(zh,'zh')});
const Z = s => record(s,'zh',{style:'wenyan',work});
const set = (id,t) => {$(id).textContent=L(t)};
const press = (btn,value) => btn.setAttribute('aria-pressed',String(value));
const group = (id,index) => Array.from($(id).children).forEach((btn,i)=>press(btn,i===index));
const connect = (id,fn) => Array.from($(id).children).forEach((btn,i)=>btn.onclick=()=>fn(i));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function appear(el,x=0){
 if(!reduced.matches && el.animate) el.animate([{opacity:.55,transform:'translate('+x+'px,5px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
}
const silent=B('Audio unavailable. Follow the text on screen.','暂时无法播放，请看屏幕上的文字。');
let noticeTimer;
function stopAudio(){
 Lab.stopSpeech();
 clearTimeout(noticeTimer);
 $('audioStatus').textContent='';
}
function speak(text,lang=Lab.lang){
 stopAudio();
 const unavailable=()=>{
  set('audioStatus',silent);
  noticeTimer=setTimeout(()=>$('audioStatus').textContent='',3500);
 };
 const speech=Lab.speak(text,{lang});
 if(!speech)unavailable();
 else if(speech.pending&&!window.speechSynthesis){
  noticeTimer=setTimeout(()=>{if(!Lab.recordingUrl?.(text,lang))unavailable()},2200);
 }
}
const standard=B('Chinese language arts · Grade 8, second volume, Unit 6 · Georgia 7.T.T.3','统编语文八年级下册第六单元 · 佐治亚州 7.T.T.3');
Lab.ready(()=>{
 const footer=document.querySelector('.lab-footer p');
 if(footer){footer.textContent=standard.en;footer.dataset.zh=standard.zh}
 document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent,el.dataset.zh));
 document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
 document.querySelectorAll('main [lang=en],#hinge .classic,#overlay .gridline').forEach(el=>{
  if(el.lang==='en') record(el.textContent,'en'); else Z(el.textContent);
 });
});
const people=[B('Narrator','旁白'),B('Zhuangzi','庄子'),B('Huizi','惠子')];
// Slashes are reading cues. Joining the plain lines recovers the printed paragraph.
const lines=[
 [0,'庄子与惠子/游于/濠梁之上。','zhuāng zǐ yǔ huì zǐ yóu yú háo liáng zhī shàng',
 B('Zhuangzi and Huizi were taking a stroll on the bridge over the Hao.','庄子和惠子在濠水的桥上游玩。'),
 B('梁 means bridge. Huizi was Hui Shi, a friend of Zhuangzi. Both were Warring States thinkers.','梁，桥。惠子名施，是庄子的好友。两人都是战国时期的思想家。')],
 [1,'庄子曰：“鲦鱼/出游从容，是/鱼之乐也。”','zhuāng zǐ yuē tiáo yú chū yóu cóng róng shì yú zhī lè yě',
 B('“The little fish come out and swim so freely. That’s the joy of fish!”','“小白鱼游出来，多么悠闲自在。这就是鱼的快乐啊！”'),
 B('鲦鱼 are small white fish. 从容 describes their ease. 是 points back to that sight and means “this.”','鲦鱼是一种白色的小鱼。从容，悠闲自得的样子。是，指眼前的情景，意思是“这”。')],
 [2,'惠子曰：“子/非鱼，安知/鱼之乐？”','huì zǐ yuē zǐ fēi yú ān zhī yú zhī lè',
 B('“You aren’t a fish. How could you know the joy of fish?”','“你又不是鱼，怎么能知道鱼的快乐呢？”'),
 B('子 addresses Zhuangzi. 非 means “are not.” 安 asks “how” here. The question challenges his grounds.','子，指庄子。非，不是。安，怎么。惠子用反问追问庄子有什么根据。')],
 [1,'庄子曰：“子/非我，安知/我不知鱼之乐？”','zhuāng zǐ yuē zǐ fēi wǒ ān zhī wǒ bù zhī yú zhī lè',
 B('“You aren’t me. How could you know that I don’t know the joy of fish?”','“你又不是我，怎么能知道我不知道鱼的快乐呢？”'),
 B('子 now addresses Huizi. Both uses of 我 mean Zhuangzi. The first 知 refers to Huizi’s knowledge. The second refers to Zhuangzi’s.','这里的子换成了惠子。两个我都指庄子。第一个知说惠子，第二个知说庄子。')],
 [2,'惠子曰：“我/非子，固/不知子矣；子/固非鱼也，子之不知鱼之乐，全矣！”','huì zǐ yuē wǒ fēi zǐ gù bù zhī zǐ yǐ zǐ gù fēi yú yě zǐ zhī bù zhī yú zhī lè quán yǐ',
 B('“I’m not you. Granted, I don’t know you. But you certainly aren’t a fish. That settles it. You don’t know the joy of fish!”','“我不是你，的确不了解你。可你本来就不是鱼。你不知道鱼的快乐，这就完全可以断定了！”'),
 B('我 is Huizi. All four uses of 子 in his speech mean Zhuangzi. 全 means complete. Huizi thinks his case is settled.','我指惠子。引号里四个子都指庄子。全，完全、完备。惠子觉得自己的理由已经说足了。')],
 [1,'庄子曰：“请/循其本。子曰/‘汝安知鱼乐’云者，既已知/吾知之/而问我，我知之/濠上也。”','zhuāng zǐ yuē qǐng xún qí běn zǐ yuē rǔ ān zhī yú lè yún zhě jì yǐ zhī wú zhī zhī ér wèn wǒ wǒ zhī zhī háo shàng yě',
 B('“Let’s go back to the start. You asked, ‘How do you know the fish are happy?’ You already knew I knew it when you asked me. I knew it here above the Hao.”','“请回到最初的话题。你说‘你怎么知道鱼快乐’时，已经知道我知道这件事，才来问我。我是在濠水的桥上知道的。”'),
 B('循其本 means to return to the start. 子 is Huizi. Inside the quote, 汝 means Zhuangzi. So do 吾 and both 我. In 知之, 之 refers to the fish’s joy.','循其本，追溯话题的开头。子指惠子。引语里的汝指庄子。吾和两个我也指庄子。两个“知之”的之都指鱼乐。')]
].map(([person,cues,py,translation,note],i)=>{
 const plain=Z(cues.replaceAll('/',''));
 const words=Z(i?plain.slice(5,-1):plain);
 return {person,cues,py:py.split(' '),translation,note,plain,words};
});
const full=Z(lines.map(line=>line.plain).join(''));
// The block reader strips link arrows and detects the script of mixed-language labels.
document.querySelectorAll('main .credit, #drafts label').forEach(el=>{
 const units=Lab.readUnits?.(el);
 if(units)units.parts.forEach(s=>record(s,units.lang));
});
B('The Met 47.18.10 · Wikimedia Commons · CC0','大都会艺术博物馆 47.18.10 · 维基共享资源 · CC0');
const acts=[
 B('The claim','庄子说鱼乐'),B('The challenge','惠子发问'),B('The question turns','庄子反问'),B('A point granted','惠子让步'),B('Back to the start','循其本')
];
const comments=[
 B('You can watch the glide. Calling it joy is Zhuangzi’s claim, an idea he puts forward.','游姿看得见。“快乐”是庄子从游姿中读出的意思。这就是他提出的主张。'),
 B('The fish keep swimming. Huizi asks how Zhuangzi can know. He never says the fish are sad.','鱼照样在游。惠子追问的是“知”。他没说鱼不快乐。'),
 B('“You aren’t a fish” becomes “you aren’t me.” Now Huizi must explain what he knows about Zhuangzi.','“子非鱼”转成“子非我”。这回轮到惠子说明，他凭什么了解庄子。'),
 B('At the first 固, Huizi grants a point. At the second, he turns it back on Zhuangzi.','第一个“固”让了一步。第二个“固”又把同样的理由用在庄子身上。'),
 B('Zhuangzi answers with a place. Listen for the shift from how he could know to where he knew.','庄子用地点作答。留意“怎么能知道”是怎样转到“在哪里知道”的。')
];
const labels=acts.map((act,i)=>B('Turn '+(i+1)+' · '+act.en,'第 '+(i+1)+' 轮 · '+act.zh));
const navigation=[B('Next →','下一句 →'),B('Start over ↺','再看一遍 ↺')];
const sceneHints=[B('Next voice →','轻点换人说 →'),B('Replay ↺','轻点重演 ↺')];
const scenery=B('Zhuangzi in green and Huizi in red watch six fish swim under an arched bridge.','庄子穿青衣，惠子穿红衣。两人站在拱桥上，看六条鱼游过。');
const movement=[B('Pause fish','暂停游鱼'),B('Play fish','继续游动')];
const tags=[B('Zhuangzi · Joy','庄子 · 鱼之乐'),B('Huizi · Not a fish','惠子 · 子非鱼'),B('Zhuangzi · Not me','庄子 · 子非我'),B('Huizi · Granted','惠子 · 固'),B('Zhuangzi · Here','庄子 · 濠上')];
let turn=0,paused=reduced.matches;
acts.forEach((act,i)=>{
 const b=document.createElement('button');
 b.textContent=i+1;
 $('turns').append(b);
 b.onclick=()=>jump(i);
});
function renderScene(){
 const item=lines[turn+1],hui=item.person===2;
 set('sceneLabel',labels[turn]);
 set('speaker',people[item.person]);
 set('quote',item.words);set('rendering',item.translation);set('insight',comments[turn]);
 $('ribbon').classList.toggle('hui',hui);
 $('glowH').classList.toggle('lit',hui);$('glowZ').classList.toggle('lit',!hui);
 group('turns',turn);
 Array.from($('turns').children).forEach((btn,i)=>btn.setAttribute('aria-label',L(labels[i])));
 $('back').disabled=turn===0;
 set('next',navigation[+(turn===4)]);
 set('hint',sceneHints[+(turn===4)]);
 $('landscape').setAttribute('aria-label',L(sceneHints[+(turn===4)])+' · '+L(labels[(turn+1)%5]));
 set('voiceTag',tags[turn]);$('voiceTag').classList.toggle('hui',hui);
 set('bridgeDescription',scenery);
 $('river').classList.toggle('still',paused);
 set('motion',movement[+paused]);
}
function jump(n){
 const ribbon=$('ribbon');
 const animate=!paused&&!reduced.matches&&ribbon.animate&&turn!==n;
 if(animate){
  // Keep the outgoing line in its old position while the other voice arrives.
  ribbon.parentElement.querySelectorAll('.departing').forEach(el=>el.remove());
  const ghost=ribbon.cloneNode(true);
  ghost.removeAttribute('id');ghost.removeAttribute('aria-live');
  ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  ghost.setAttribute('aria-hidden','true');
  ghost.classList.add('departing');
  Object.assign(ghost.style,{top:ribbon.offsetTop+'px',left:ribbon.offsetLeft+'px',width:ribbon.offsetWidth+'px'});
  ribbon.before(ghost);
  const away=ghost.animate([{opacity:.8},{opacity:0,transform:'translateX('+(turn%2?44:-44)+'px)'}],{duration:190,easing:'ease-out'});
  away.onfinish=away.oncancel=()=>ghost.remove();
 }
 stopAudio();turn=n;renderScene();
 if(animate)appear(ribbon,turn%2?34:-34);
}
$('motion').onclick=()=>{paused=!paused;renderScene()};
reduced.addEventListener('change',()=>{paused=reduced.matches;renderScene()});
$('replay').onclick=()=>{
 paused=reduced.matches;jump(0);
 ($('landscape').getAnimations?.({subtree:true})||[]).forEach(a=>{if(a.animationName)a.currentTime=0});
};
$('back').onclick=()=>jump(Math.max(0,turn-1));
$('landscape').onclick=$('next').onclick=()=>turn===4?$('replay').click():jump(turn+1);
$('say').onclick=()=>speak(lines[turn+1].words,'zh');

const depths=[
 B('Start with the fish. This small claim fits inside both speakers’ questions.','先看鱼。两个人的问句都包着“鱼很快乐”这个意思。'),
 B('The inner bracket holds the claim Huizi implies. Zhuangzi is the one who supposedly doesn’t know.','内层装着惠子暗示的判断。按这个说法，不知道鱼乐的是庄子。'),
 B('The outer question challenges Huizi. It contains a whole claim about what Zhuangzi doesn’t know.','外层追问惠子有什么把握。里面包着一整个判断，说庄子不知道鱼快乐。')
];
const innerWords=[B('I don’t know that …','我不知道……'),B('Zhuangzi doesn’t know that …','庄子不知道……')];
const outerWords=[B('How could you know that …?','你怎么能知道……？'),B('How could Huizi know that …?','惠子怎么能知道……？')];
const nameLabels=[B('Put names in','把人称换成名字'),B('Restore the pronouns','换回人称')];
const pronouns=[
 B('You aren’t me. How could you know [I don’t know the joy of fish]?','你不是我，怎么能知道【我不知道鱼的快乐】？'),
 B('Huizi isn’t Zhuangzi. How could Huizi know [Zhuangzi doesn’t know the joy of fish]?','惠子不是庄子，怎么能知道【庄子不知道鱼的快乐】？')
];
const trial=[
 B('Huizi knows that Zhuangzi doesn’t know the fish are happy.','惠子知道庄子不知道鱼很快乐。'),
 B('Huizi doesn’t know that Zhuangzi knows the fish are happy.','惠子不知道庄子知道鱼很快乐。')
];
const scopes=[
 B('Inside the brackets, “doesn’t” goes with Zhuangzi. This whole statement is what Zhuangzi questions.','“不”在括号里，否定庄子的“知”。庄子用反问质疑的，正是这一整句话。'),
 B('Outside, “doesn’t” goes with Huizi. This version takes Zhuangzi’s knowledge for granted. The original leaves that open.','“不”到了外层，否定的是惠子的“知”。改句把庄子知道鱼乐当成了前提。原反问没有说定这一点。')
];
const moves=[B('Move it outside ↑','移到外层 ↑'),B('Move it inside ↓','移回内层 ↓')];
const negative=B('doesn’t','不'),verb=[B('knows','知道'),B('know','知道')];
let depth=2,names=false,outside=false;
function drawNest(){
 group('levels',depth);set('names',nameLabels[+names]);
 $('scopeSource').querySelectorAll('span').forEach((part,i)=>part.classList.toggle('chosen',2-i===depth));
 for(const [i,id,words] of [[1,'inner',innerWords],[2,'outer',outerWords]]){
  $(id).classList.toggle('empty',depth<i);
  $(id+'Text').hidden=depth<i;
  set(id+'Text',words[+names]);
 }
 set('named',pronouns[+names]);set('depthNote',depths[depth]);
}
function drawBoard(){
 const neg=$('negative');
 const slot=$(outside?'outSlot':'inSlot');
 if(neg.parentElement!==slot)slot.append(neg);
 set('negative',negative);
 set('outVerb',verb[+outside]);set('inVerb',verb[+!outside]);
 set('trial',trial[+outside]);set('scope',scopes[+outside]);set('move',moves[+outside]);
 neg.setAttribute('aria-label',L(negative)+' · '+L(moves[+outside]));
}
connect('levels',i=>{depth=i;drawNest();appear($('layers'))});
$('names').onclick=()=>{names=!names;drawNest()};
function flip(dragged=false){
 stopAudio();outside=!outside;
 const focus=document.activeElement===token;
 token.getAnimations?.().forEach(a=>a.cancel());
 const start=token.getBoundingClientRect();
 drawBoard();
 if(!dragged&&!reduced.matches&&token.animate){
  const end=token.getBoundingClientRect();
  token.animate([{transform:'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px)'},{transform:'none'}],{duration:350,easing:'ease-out'});
 }
 if(focus)token.focus({preventScroll:true});
}
$('move').onclick=()=>{cancelDrag();flip()};
$('hear').onclick=()=>speak(L(trial[+outside]));
$('resetNest').onclick=()=>{cancelDrag();token.getAnimations?.().forEach(a=>a.cancel());stopAudio();depth=2;outside=names=false;drawNest();drawBoard()};
const token=$('negative');
let drag=null,ignoreClick=false;
function endDrag(){
 const id=drag?.id;
 drag=null;
 token.classList.remove('moving');token.style.transform='';
 if(id!=null&&token.hasPointerCapture(id))token.releasePointerCapture(id);
}
function cancelDrag(){
 if(!drag)return;
 ignoreClick=true;
 endDrag();
}
token.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||drag)return;
 token.getAnimations?.().forEach(a=>a.cancel());
 ignoreClick=false;
 token.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,id:e.pointerId};
};
token.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(Math.hypot(x,y)>6)ignoreClick=true;
 if(ignoreClick){token.classList.add('moving');token.style.transform='translate('+x+'px,'+y+'px)'}
};
token.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const {left,right,top,bottom}=$(outside?'inSlot':'outSlot').getBoundingClientRect();
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)ignoreClick=true;
 const moved=ignoreClick;
 const landed=e.clientX>=left-10&&e.clientX<=right+10&&e.clientY>=top-10&&e.clientY<=bottom+10;
 // A tap after a touch drag may have no synthetic click. Commit once on release.
 ignoreClick=true;
 endDrag();
 if(!moved||landed)flip(moved);
};
token.onlostpointercapture=token.onpointercancel=e=>{if(drag?.id===e.pointerId)cancelDrag()};
token.onclick=e=>{if(!drag&&(!ignoreClick||!e.detail))flip()};
window.addEventListener('blur',cancelDrag);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelDrag();stopAudio()}});

// The two aligned lines retain their original punctuation in the reader.
const hinge=[
 B('The first 固 means “indeed.” Huizi admits he cannot know Zhuangzi’s mind because they are different people.','前一个“固”有“的确”的意思。惠子先承认自己不是庄子，的确不了解庄子的心思。'),
 B('The second 固 stresses a fact. Zhuangzi certainly isn’t a fish. Huizi assumes only a fish could know a fish’s joy.','后一个“固”有“本来”的意思。惠子认定，要知道对方的感受，自己就得是对方。')
];
const stackLabels=[B('Overlay the lines','叠合两句'),B('Separate the lines','分开两句')];
const overlayTitles=[B('Turn 2 · Huizi asks','第二轮 · 惠子原问'),B('Turns 2 + 5 · Changes in the retelling','第二轮与第五轮 · 转引的变化')];
const differences=[
 B('Follow the shared characters 安, 知, 鱼 and 乐. Huizi first gives a reason, “You aren’t a fish.”','看两行中对齐的“安、知、鱼、乐”。惠子原问先摆出理由，“子非鱼”。'),
 B('Crossed words drop out. The retelling drops 子非鱼 and 之. It adds 汝, “you,” before 安.','划线处在转引中消失了。庄子略去“子非鱼”和“之”，在“安”前添了一个“汝”。')
];
const focusWords=[B('How could you know?','怎么能知道？'),B('Where did you find out?','在哪里知道的？')];
const readings=[B('Huizi challenges the claim','惠子追问根据'),B('Zhuangzi answers with a place','庄子说出地点')];
const reasons=[
 B('Here 安 means “how.” The words “You aren’t a fish” make this sound like a challenge. A rhetorical question makes a point without expecting an answer.','这里的“安”是“怎么”的意思。“子非鱼”在前，听得出质疑。反问就是用问句的语气表达自己的看法。'),
 B('Reading 安 as “where” fits “here above the Hao.” A place tells us where he watched. The link between swimming and joy still needs support.','把“安”理解成“哪里”，就接得上“濠上”。地点说明庄子在哪里看鱼。从游姿到心情，还需要理由。')
];
const changeAn=[B('Read 安 as “where”','把“安”读成“哪里”'),B('Read 安 as “how”','把“安”读成“怎么”')];
const recalled=Z('既已知吾知之而问我，我知之濠上也。');
let half=0,stacked=false,where=false,marked=false;
function compare(){
 group('hinge',half);set('concession',hinge[half]);
 set('overlayTitle',overlayTitles[+stacked]);$('overlay').classList.toggle('stacked',stacked);
 $('overlay').classList.toggle('place',where);
 set('stack',stackLabels[+stacked]);set('diff',differences[+stacked]);
 set('showAn',changeAn[+where]);set('reading',readings[+where]);set('intonation',focusWords[+where]);set('reply',reasons[+where]);
 $('assume').previousElementSibling.innerHTML=marked?'<mark>既已知吾知之</mark>而问我，我知之濠上也。':recalled;
 $('annotation').hidden=!marked;press($('assume'),marked);
}
connect('hinge',i=>{half=i;compare()});
$('stack').onclick=()=>{stacked=!stacked;compare();appear($('overlay'))};
$('showAn').onclick=()=>{where=!where;compare();appear($('intonation'))};
$('assume').onclick=()=>{marked=!marked;compare()};
$('resetEcho').onclick=()=>{half=0;stacked=where=marked=false;compare()};


// Keep the pronoun tags and pause marks out of the original reading.
const tools={py:false,pauses:false,refer:false,notes:true};
const headers=lines.map((line,i)=>B('Hear '+people[line.person].en+' · '+(i+1),'听'+people[line.person].zh+' · '+(i+1)));
function script(line,i){
 let k=0;
 return Array.from(line.cues).map((c,j)=>{
  if(c==='/')return tools.pauses?'<span class="pause" aria-hidden="true">/</span>':'';
  if(!/\p{Script=Han}/u.test(c))return c;
  const p=line.py[k++];
  const glyph=tools.py?'<ruby>'+c+'<rt>'+p+'</rt></ruby>':c;
  if(!tools.refer||!i||j<4||!/[我子汝吾]/.test(c))return glyph;
  const who=c==='汝'?1:c==='子'?3-line.person:line.person;
  return '<span class="ref">'+glyph+'<span data-who data-noread>→'+L(people[who])+'</span></span>';
 }).join('');
}
function reader(){
 for(const id in tools)press($(id),tools[id]);
 $('whole').innerHTML=lines.map(script).join('');
 $('notesBody').hidden=!tools.notes;
 $('notesBody').innerHTML=lines.map((line,i)=>
  '<article><div><p class="classic" data-nopy data-read-style="wenyan" data-work="'+work+'" lang="zh-CN">'+line.plain+
  '</p><button>'+L(headers[i])+'</button></div><div><p>'+L(line.translation)+'</p><p class="caption">'+L(line.note)+'</p></div></article>').join('');
 $('notesBody').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>speak(lines[i].plain,'zh'));
}
for(const id in tools)$(id).onclick=()=>{tools[id]=!tools[id];reader()};
$('resetText').onclick=()=>{stopAudio();Object.assign(tools,{py:false,pauses:false,refer:false,notes:true});reader()};
$('allAudio').onclick=()=>speak(full,'zh');
$('stopAudio').onclick=()=>stopAudio();

const description=B('A pale ink fish curves its tail down and turns its head to the right.','淡墨画的鱼，尾巴向下弯，头朝右。');
const details=[
 B('Look at the space ahead of the fish. Your eye can carry it farther than the ink goes.','看鱼头前的空白。笔画停了，目光还会跟着鱼向前游。'),
 B('The tail bends below the body. The pale strokes spread apart like the ribs of a fan.','鱼尾弯到身子下方。淡淡的笔画散开，像一根根扇骨。'),
 B('Find the dark eye. A tiny dot helps us follow the direction of the whole fish.','找一找深色的鱼眼。小小一点，就能把目光引向鱼游的方向。')
];
let zoom=0;
function art(){
 group('zoom',zoom);$('painting').alt=L(description);
 $('painting').className=['','tailView','headView'][zoom];set('look',details[zoom]);
}
connect('zoom',i=>{zoom=i;art()});
function fallback(){
 zoom=0;set('look',details[0]);
 $('painting').parentElement.textContent=L(description);
 $('zoom').hidden=true;
}
const painting=$('painting');
painting.onerror=fallback;
if(painting.complete&&!painting.naturalWidth)fallback();
const selectHint=B('Select a few words in the writing box first.','先在输入框里选中要圈出的词句。');
const circled=B('The ring follows your selection. Edit the sentence to start again.','已按你的选择画圈。改写句子后，可以重新圈选。');
const inserted=B('Select from the second name to the end of each claim. Then circle it.','试着从每句的第二个人名选到判断的末尾。');
const kept=B('Both boxes already have text. Your drafts are unchanged.','两处都已有文字，保留了你的改写。');
const cleared=B('Circles cleared. Your words are still here.','圈线已清除，文字保留。');
let tip='';
const boxes=[...$('drafts').querySelectorAll('textarea')];
$('sample').onclick=()=>{
 let changed=false;
 boxes.forEach((box,i)=>{
  if(box.value.trim())return;
  box.value=document.querySelectorAll('#studio details p')[i].textContent;
  changed=true;
 });
 tip=changed?inserted:kept;set('tip',tip);
};
$('unring').onclick=()=>{
 $('drafts').querySelectorAll('.paper').forEach(p=>p.replaceChildren());
 tip=cleared;set('tip',tip);
};
$('drafts').querySelectorAll('textarea').forEach(box=>{
 const btn=box.nextElementSibling,p=btn.nextElementSibling;
 box.oninput=()=>{p.replaceChildren();tip='';set('tip',tip)};
 btn.onclick=()=>{
  const a=box.selectionStart,b=box.selectionEnd,s=box.value;
  if(!s.slice(a,b).trim()){tip=selectHint;set('tip',tip);box.focus();return}
  const ring=document.createElement('span');ring.className='ring';ring.textContent=s.slice(a,b);
  p.replaceChildren(s.slice(0,a),ring,s.slice(b));tip=circled;set('tip',tip);
 };
});
const questions=[
 [B('Which words make a claim about a feeling?','哪几个字对鱼的心情作出了判断？'),
 B('是鱼之乐也 · This is the joy of fish.','是鱼之乐也。'),B('游于濠梁之上 · They walk on a bridge.','游于濠梁之上。'),B('子非鱼 · You aren’t a fish.','子非鱼。'),
 B('从容 describes the easy movement. With 乐, Zhuangzi gives that movement a meaning.','“从容”写悠闲的游姿。庄子再用“乐”字，说出他从游姿中读出的心情。')],
 [B('In Zhuangzi’s 子非我, who are 子 and 我, in that order?','庄子说“子非我”。子和我依次指谁？'),
 B('Huizi, then Zhuangzi','惠子、庄子'),B('Zhuangzi, then Huizi','庄子、惠子'),B('Huizi, then the fish','惠子、鱼'),
 B('Zhuangzi is speaking, so 我 is Zhuangzi. He addresses Huizi as 子.','开口的是庄子，所以我指庄子。子是对听话人惠子的称呼。')],
 [B('Which complete idea belongs inside 安知 [ … ] in Zhuangzi’s reply?','庄子反问时，“安知【　】”里套着哪一整层意思？'),
 B('Zhuangzi doesn’t know the joy of fish.','庄子不知道鱼的快乐。'),B('The fish feel no joy.','鱼不快乐。'),B('Huizi has never seen fish.','惠子从没见过鱼。'),
 B('Read from 我 through 乐. The negative goes with the second 知.','从“我”读到“乐”。“不”紧跟在“我”后面，否定第二个“知”。')],
 [B('“Ning knows Huan doesn’t know.” Now read “Ning doesn’t know Huan knows.” What changes?','“小宁知道小欢不知道。”换成“小宁不知道小欢知道。”变的是哪一点？'),
 B('The negative moves from Huan’s knowledge to Ning’s.','否定的对象从小欢的“知”变成小宁的“知”。'),B('The two names trade places.','两个人名交换了位置。'),B('Both lines deny that Huan knows.','两句都说小欢不知道。'),
 B('Find the verb beside “doesn’t.” Its subject changes from Huan to Ning.','先找紧跟在“不”后面的“知道”。它的主语从小欢变成了小宁。')],
 [B('What does Huizi grant in 固不知子矣?','“固不知子矣”中，惠子承认了什么？'),
 B('He doesn’t know Zhuangzi’s mind.','他不了解庄子的心思。'),B('Zhuangzi can read a fish’s mind.','庄子能读懂鱼的心思。'),B('Fish and people feel the same way.','鱼和人的感受相同。'),
 B('The first 固 signals a concession. Huizi then applies the same reasoning to Zhuangzi and the fish.','前一个“固”表示让步。随后惠子又把同样的推理用在庄子和鱼身上。')],
 [B('Which wording appears inside Zhuangzi’s final retelling?','庄子最后转引惠子的话时，用的是哪几个字？'),
 B('汝安知鱼乐 · How do you know the fish are happy?','汝安知鱼乐'),B('安知我不知鱼之乐 · How do you know I don’t know the fish’s joy?','安知我不知鱼之乐'),B('子非鱼，安知鱼之乐 · You aren’t a fish. How could you know a fish’s joy?','子非鱼，安知鱼之乐'),
 B('He adds 汝 and leaves out 子非鱼 and 之. The retelling shortens the challenge.','庄子转引时添了“汝”，省去“子非鱼”和“之”。这就把原问说短了。')],
 [B('What does Zhuangzi assume when he says 既已知吾知之?','庄子说“既已知吾知之”，作了什么假定？'),
 B('Huizi already accepts that Zhuangzi knows the fish’s joy.','惠子已经承认庄子知道鱼乐。'),B('Huizi saw the fish first.','惠子先看见鱼。'),B('The fish have stopped swimming.','鱼已经停下来了。'),
 B('He treats the question as an admission. It could also be a challenge.','他把对方的问话当成了承认。可是问话也可能是在质疑。')],
 [B('What does 我知之濠上也 directly supply?','“我知之濠上也”直接交代了什么？'),
 B('The place where Zhuangzi says he knew it.','庄子说自己在哪里知道鱼乐。'),B('A test that proves a fish feels joy.','证明鱼快乐的检验方法。'),B('Huizi’s agreement with the answer.','惠子赞同这个回答。'),
 B('濠上 locates the experience. We still need a reason to connect free swimming with joy.','“濠上”点明地点。要从游得自在推到心里快乐，还得说出理由。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
const quiz=$('quiz');
Lab.quiz(quiz,questions,{count:questions.length});
const prompt=quiz.querySelector('.qtext');
prompt.tabIndex=-1;
quiz.querySelector('.feedback').setAttribute('role','status');
quiz.querySelector('.explain').setAttribute('aria-live','polite');
quiz.addEventListener('click',e=>{
 if(e.target.closest('.qnext'))prompt.focus();
 else if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
});
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(questions.flatMap(q=>[q.q,...q.options,q.explain].flatMap(t=>[[t.en,'en'],[t.zh,'zh']])));
}
const ui=Lab.UI;
[ui.right,ui.nextQ,ui.again].forEach(t=>B(t.en,t.zh));
questions.forEach(({options:[a]})=>B(ui.wrong.en+a.en,ui.wrong.zh+a.zh));
for(let i=0;i<=questions.length;i++){
 const sub=s=>s.replace('{s}',i).replace('{n}',i).replace('{t}',questions.length);
 B(sub(ui.done.en),sub(ui.done.zh));
 if(i)B(sub(ui.q.en),sub(ui.q.zh));
}
// The shared reader strips icons and detects Chinese in mixed-script feedback.
for(const t of [ui.right,ui.nextQ,ui.again,...questions.map(q=>({
 en:ui.wrong.en+q.options[0].en,zh:ui.wrong.zh+q.options[0].zh
}))]){
 for(const label of [t.en,t.zh]){
  const el=document.createElement('div');
  el.textContent=label;
  const u=Lab.readUnits?.(el);
  u?.parts.forEach(part=>record(part,u.lang));
 }
}
Lab.readAll(()=>Array.from(clips.values()));
Lab.onLang(()=>{
 cancelDrag();stopAudio();
 renderScene();drawNest();drawBoard();compare();reader();
 if($('painting'))art();else document.querySelector('.mount').textContent=L(description);
 set('tip',tip);
 document.querySelectorAll('.lab-nav .home,.lab-nav .crumb a').forEach(link=>{
  link.setAttribute('aria-label',link.querySelector('span').textContent);
 });
 document.querySelector('[data-lang=en]').setAttribute('aria-label',Lab.lang==='zh'?'切换到英语':'English');
 document.querySelector('[data-lang=zh]').setAttribute('aria-label',Lab.lang==='zh'?'中文':'Switch to Chinese');
 boxes.forEach(box=>{
  const b=box.nextElementSibling;
  b.setAttribute('aria-label',b.textContent+' · '+box.labels[0].textContent);
 });
});
window.addEventListener('pagehide',()=>{cancelDrag();stopAudio()});
})();
