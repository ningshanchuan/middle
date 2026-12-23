/* The picture is a close-reading aid. No illumination, acoustic, or battle model is implied. */
(() => {
'use strict';
const fixed = [];
const B = (en, zh) => { const t = {en, zh}; fixed.push(t); return t; };
const $ = s => document.querySelector(s);
const L = t => Lab.L(t);
const lines = [
 {raw:'黑云压城城欲摧',py:'hēi yún yā chéng chéng yù cuī',en:'The attacking army presses like black clouds; the walls seem about to fall.',zh:'敌军如黑云般压向城池，城墙似将摧毁。'},
 {raw:'甲光向日金鳞开',py:'jiǎ guāng xiàng rì jīn lín kāi',en:'Armour faces the sun; golden scales spread their flashes.',zh:'铠甲迎着日光，像金色鱼鳞般闪耀。'},
 {raw:'角声满天秋色里',py:'jiǎo shēng mǎn tiān qiū sè lǐ',en:'Horn calls fill the sky amid autumn’s colours.',zh:'号角声在秋色中响彻长空。'},
 {raw:'塞上燕脂凝夜紫',py:'sài shàng yān zhī níng yè zǐ',en:'At the frontier, soldiers’ bloodstains congeal purple in the cold night.',zh:'边塞将士的血迹在寒夜中凝为紫色。'},
 {raw:'半卷红旗临易水',py:'bàn juǎn hóng qí lín yì shuǐ',en:'Half-furled red flags approach the Yi River.',zh:'半卷着红旗的军队来到易水边。'},
 {raw:'霜重鼓寒声不起',py:'shuāng zhòng gǔ hán shēng bù qǐ',en:'Frost lies heavy; the cold drums cannot raise their sound.',zh:'寒霜浓重，战鼓受寒，鼓声低沉。'},
 {raw:'报君黄金台上意',py:'bào jūn huáng jīn tái shàng yì',en:'To repay your trust, recalled by the Golden Terrace,',zh:'为了报答君王像燕昭王招贤那样的知遇之恩，'},
 {raw:'提携玉龙为君死',py:'tí xié yù lóng wèi jūn sǐ',en:'we lift our precious swords, resolved to die in your service.',zh:'将士们手提宝剑，决心为君王奋战至死。'}
];
lines.forEach(x => { x.translation = B(x.en,x.zh); });
const kind = {
 colour:B('Colour and light','色彩与光线'), sound:B('Sound cue','声音线索'), allusion:B('Allusion','典故'),
};
const cue = (word, gloss, type, object, reason, xy) => ({word,gloss,type,object,reason,xy});
const couplets = [
 {name:B('Clouds and armour','黑云与甲光'),number:B('Couplet 1','首联'),desc:B('Dark clouds above a wall. A narrow beam catches scale-like armour.','黑云压在城墙上方，一束光照亮鱼鳞状的甲片。'),cues:[
  cue('黑云',B('black clouds','黑云'),'colour',B('黑 → 云 · black → clouds','黑 → 云'),B('“Press” and “about to fall” make the darkness threatening. The clouds suggest the force of an approaching army.','“压”和“欲摧”使暗色显得沉重，写出敌军压境的气势。'),[27,15]),
  cue('甲光 · 金鳞',B('armour light','甲光'),'colour',B('金鳞 → 甲片 · golden scales → armour plates','金鳞 → 甲片'),B('Sunlight reflects from armour. The fish-scale comparison describes its pattern and golden flashes; it does not establish gold armour.','日光照在铠甲上。“金鳞”把反光的甲片比作金色鱼鳞，不能据此断定铠甲由黄金制成。'),[64,40])
 ]},
 {name:B('Horn and purple night','角声与夜紫'),number:B('Couplet 2','颔联'),desc:B('A horn above a red-purple battlefield. The colour represents bloodstains described in the poem. Arcs mark horn calls.','号角下方的战场呈红紫色，示意诗中的血迹。弧线标出号角声。'),cues:[
  cue('角声满天',B('sky-filling horn','角声满天'),'sound',B('角声 → 号角的声音 · horn → its call','角声 → 号角的声音'),B('“Fills the sky” makes the sound seem to reach everywhere. The arcs show a reading cue, not measured sound waves.','“满天”写号角声传遍长空。图中弧线帮助定位词意，不表示测得的声波。'),[36,28]),
  cue('燕脂 · 夜紫',B('red into purple','燕脂与夜紫'),'colour',B('燕脂、紫 → 将士血迹 · red-purple → soldiers’ bloodstains','燕脂、紫 → 将士血迹'),B('The textbook reads this colour as soldiers’ bloodstains congealing purple in the cold night. It conveys the battle’s tragic cost. The drawing uses a broad colour field without depicting injuries.','教材将这句解释为将士的血迹在寒夜中凝为紫色，写出战斗的悲壮。图中用色块示意，不描绘伤口。'),[72,64])
 ]},
 {name:B('Flags and cold drums','红旗与寒鼓'),number:B('Couplet 3','颈联'),desc:B('A half-furled red flag beside a river. A frosted drum has short, broken sound marks.','易水边，红旗半卷。结霜的鼓旁标着短而断续的声音线索。'),cues:[
  cue('半卷红旗',B('half-furled flags','半卷红旗'),'colour',B('红 → 旗 · red → flags','红 → 旗'),B('“Half-furled” gives the flag a shape. “Approach” moves the troops toward the Yi River. The river name also carries an old association with solemn departure.','“半卷”写旗的形态，“临”写军队来到易水边。“易水”还带有古代壮士送别的悲壮意味。'),[39,12]),
  cue('鼓寒声不起',B('muffled drum','鼓寒声不起'),'sound',B('声不起 → 鼓声低沉 · muffled sound → drum','声不起 → 鼓声低沉'),B('The muffled drum adds hardship to the advancing scene. It contrasts with the earlier horn filling the sky.','低沉的鼓声写出行军的艰难，与前面的“角声满天”形成声音上的对照。'),[70,40])
 ]},
 {name:B('Terrace and sword','黄金台与玉龙'),number:B('Couplet 4','尾联'),desc:B('Two symbolic panels: a Golden Terrace and a precious sword. These represent allusions, not a battlefield layout.','两幅象征性小图分别画黄金台和宝剑，帮助理解典故，不表示战场布局。'),cues:[
  cue('黄金台',B('Golden Terrace','黄金台'),'allusion',B('黄金台 → 招贤的故事 · terrace → welcoming talent','黄金台 → 招贤的故事'),B('The name recalls King Zhao of Yan honouring talented people. It explains the speaker’s wish to repay recognition.','相传燕昭王筑台置金，招揽人才。这里用典，说明将士想报答知遇之恩。'),[29,27]),
  cue('玉龙',B('precious sword','宝剑'),'allusion',B('玉龙 → 宝剑 · Jade Dragon → sword','玉龙 → 宝剑'),B('“Jade Dragon” refers to a sword. “Lift” and “die in your service” express the soldiers’ determination.','“玉龙”在这里指宝剑。“提携”和“为君死”写出将士的决心。'),[73,32])
 ]}
];
const T = {
 tabs:B('Choose a couplet','选择诗联'),picture:B('An illustrated reading of the poem','依据诗句绘制的画面'),
 pause:B('Pause motion','暂停画面'),resume:B('Resume motion','继续画面'),restore:B('Restore colour','恢复色彩'),remove:B('Temporarily remove colour','暂时去掉色彩'),
 reduced:B('Motion off by preference','按系统设置关闭动画'),
 noColour:B('Colour is removed. Objects and source words remain for comparison.','画面已去色，物体和原词保留，便于比较。'),
 colour:B('Colour is visible. Each label stays attached to its object.','画面显示色彩，每个标签指向它所写的物体。'),
 zero:B('The selected image cue is hidden. Its source words remain.','所选图像线索已隐藏，原词仍保留。'),
 soundHidden:B('The selected sound marks are hidden. The instrument remains visible.','所选声音标记已隐藏，乐器仍保留。'),
 cueVisible:B('The selected cue layer is visible. The slider changes this layer only.','所选线索图层可见，滑块只改变这一层。'),
 allusion:B('These panels explain allusions. They do not locate a terrace or dragon on the battlefield.','这两幅图帮助理解典故，不能据此把楼台或龙放进战场。'),
 play:B('Play beat guide','播放节拍'),stop:B('Pause beat guide','暂停节拍'),replay:B('Replay beat guide','重播节拍'),
 paceA:B('The 4 + 3 pause keeps four characters together before the final three.','四三停顿先连读前四字，再读后三字。'),
 paceB:B('The 2 + 2 + 3 pauses separate two short groups before the final three characters.','二二三停顿先读两个两字短语，再读后三字。'),
 noteTitle:B('Reading note: colour and light in Li He’s Yanmen poem','读诗笔记：《雁门太守行》的色彩和光线'),
 noteEmpty:B('Write a note before downloading.','先写下笔记，再下载。'),noteSaved:B('Your note is ready to save.','笔记已生成，可以保存。'),noteCleared:B('The note has been cleared.','笔记已清空。'),
 original:B('Original text','原文'),modern:B('Modern meaning','今译'),note:B('Interpretive note','译注'),
};
// Static bilingual labels join the inventory too. Capture the original English before Lab translates it.
const staticPairs=[...document.querySelectorAll('header [data-zh],main [data-zh]')]
 .filter(el=>!el.closest('[data-read-live]'))
 .map(el=>({en:el.textContent.trim(),zh:el.dataset.zh}));
const glosses = [
 ['行（xíng）',B('A song-poem title form here.','这里是乐府诗题的一种形式。')],
 ['角（jiǎo）',B('A horn used for military signals.','古代军中的号角。')],
 ['燕脂（yān zhī）',B('An older spelling of rouge, a red cosmetic. Here it refers to soldiers’ bloodstains.','同“胭脂”，红色化妆品。这里指将士的血迹。')],
 ['半卷（juǎn）',B('Partly rolled or furled.','部分卷起。')],
 ['霜重（zhòng）',B('Thick frost; a cue for severe cold.','寒霜浓重，写天气严寒。')],
 ['报君',B('Repay the ruler’s recognition, in the poem’s historical setting.','在诗歌的时代语境中，指报答君王的知遇之恩。')],
 ['提携（tí xié）',B('Carry or lift in the hand, here a sword.','这里指手提宝剑。')],
 ['易水',B('The Yi River. The farewell to Jing Ke on its banks adds a solemn association.','河名。众人在易水为荆轲送行的故事，带来悲壮的联想。')]
];
glosses.forEach(([w])=>B(w,w));
const q = (en,zh,opts,answer,exen,exzh)=>({q:B(en,zh),options:opts.map(x=>B(...x)),answer,explain:B(exen,exzh)});
const QUIZ = [
q('What do the “golden scales” describe?','“金鳞”写的是什么？',[
 ['Reflections from scale-like armour plates','鱼鳞状甲片的反光'],['Fish in the Yi River','易水中的鱼'],['A gold terrace on the battlefield','战场上的黄金台'],['Scales on a living dragon','真龙的鳞片']],0,'The comparison connects shining armour plates with golden fish scales.','“金鳞”把反光的甲片比作金色鱼鳞。'),
q('Which pair creates the opening contrast of darkness and brightness?','哪组词形成首联的明暗对照？',[
 ['Black clouds and golden armour light','黑云与金色甲光'],['Red flags and the Yi River','红旗与易水'],['Golden Terrace and Jade Dragon','黄金台与玉龙'],['Horn calls and drum sounds','角声与鼓声']],0,'The first two lines set dark clouds beside sunlit armour.','首联把黑云与迎日闪耀的铠甲放在一起。'),
q('In “red flags”, which object does “red” modify?','“红旗”中的“红”修饰什么？',[
 ['Flags','旗'],['Frost','霜'],['River water','河水'],['Drums','鼓']],0,'Link the colour to its noun before explaining the atmosphere.','先把色彩词连到它修饰的名词，再解释气氛。'),
q('Which phrase gives an acoustic cue?','哪一个短语提供听觉线索？',[
 ['Horn calls fill the sky','角声满天'],['Golden scales open','金鳞开'],['Half-furled red flags','半卷红旗'],['Purple night','夜紫']],0,'Horn calls are sound. The other phrases supply visual details.','号角声属于声音，其他选项主要写视觉形象。'),
q('What changes between the horn and the cold drum?','号角与寒鼓的声音描写有什么变化？',[
 ['A sky-filling call gives way to a muffled sound','响彻长空的号角声转为低沉的鼓声'],['Both become silent at an exact recorded time','两者都在一个有记录的时刻停止'],['The drum becomes louder than the horn','鼓声超过了角声'],['The poem states their frequencies','诗中给出了两者的频率']],0,'“Full sky” suggests reach. “Cannot rise” suggests a muffled sound and hardship.','“满天”写声音传得远，“声不起”写鼓声低沉，衬出艰难。'),
q('How should “Jade Dragon” be understood here?','这里的“玉龙”应怎样理解？',[
 ['A precious sword','宝剑'],['A living dragon at the city wall','城墙边的真龙'],['A green river','绿色的河流'],['A named armour colour','一种铠甲颜色的名称']],0,'The expression refers to the sword carried by the soldiers.','“玉龙”在这里指将士手提的宝剑。'),
q('Which pause plan keeps the word groups intact?','哪一种停顿保留了词语的完整意思？',[
 ['黑云／压城／城欲摧','黑云／压城／城欲摧'],['黑／云压／城城欲摧','黑／云压／城城欲摧'],['黑云压／城城／欲摧','黑云压／城城／欲摧'],['黑云压城城／欲／摧','黑云压城城／欲／摧']],0,'Black clouds, pressing on the city, and impending collapse form meaningful groups.','“黑云”“压城”“城欲摧”都是有意义的词组。'),
q('Which claim is supported by the poem’s imagery?','哪项说法有诗句依据？',[
 ['Sunlit armour appears beside dark clouds','黑云旁出现迎日闪耀的甲光'],['Every armour plate was made of pure gold','每片甲片都由纯金制成'],['The exact battle schedule can be recovered','可以复原准确的战斗时间表'],['The photographed gate is the gate in Li He’s scene','照片中的城门就是李贺所写的城门']],0,'“Black clouds” and “armour faces the sun” support this reading. Materials and exact locations remain unproven.','“黑云”与“甲光向日”支持这一阅读。材质和确切地点不能由此断定。')
];
let chosen=0, selected=0, compare=false, motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let noteMessage=null;
const cueTargets=[[[27,25],[52,67]],[[57,45],[70,84]],[[43,34],[77,65]],[[32,62],[67,49]]];
const levels=couplets.map(c=>c.cues.map(()=>100));
const escape = s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateButton(el,t){el.textContent=L(t);}
function tagHTML(v,i){return `<button type="button" class="scene-tag" data-cue="${i}" aria-pressed="${i===selected}" style="left:${v.xy[0]}%;top:${v.xy[1]}%" aria-label="${escape(v.word+' · '+L(v.gloss))}"><span lang="zh-CN">${v.word}</span>${Lab.lang==='en'?`<span class="tag-gloss">${escape(v.gloss.en)}</span>`:''}</button>`;}
function renderScene(){
 const c=couplets[chosen];
 $('#coupletTabs').setAttribute('aria-label',L(T.tabs));
 $('#coupletTabs').innerHTML=couplets.map((v,i)=>`<button type="button" data-couplet="${i}" aria-pressed="${i===chosen}"><span>${escape(L(v.number))}</span>${escape(L(v.name))}</button>`).join('');
 document.querySelectorAll('[data-scene]').forEach(e=>{e.style.display=+e.dataset.scene===chosen?'':'none';e.toggleAttribute('hidden',+e.dataset.scene!==chosen);});
 $('#sceneTitle').textContent=L(T.picture);$('#sceneDesc').textContent=L(c.desc);
 $('#activeLines').innerHTML=lines.slice(chosen*2,chosen*2+2).map((v,i)=>`<span class="pline">${v.raw}${i===0?'，':'。'}</span>`).join('');
 $('#cueButtons').innerHTML=c.cues.map((v,i)=>`<button type="button" data-cue="${i}" aria-pressed="${i===selected}" lang="zh-CN">${v.word}</button>`).join('');
 $('#sceneTags').innerHTML=`<svg class="tag-leaders" viewBox="0 0 900 510" aria-hidden="true">${c.cues.map((v,i)=>{const p=cueTargets[chosen][i];return `<path d="M${v.xy[0]*9} ${v.xy[1]*5.1}L${p[0]*9} ${p[1]*5.1}"/><circle cx="${p[0]*9}" cy="${p[1]*5.1}" r="4"/>`;}).join('')}</svg>`+c.cues.map(tagHTML).join('');
 const v=c.cues[selected];
 $('#cueDetail').innerHTML=`<div class="kind">${escape(L(kind[v.type]))}</div><h3>${escape(L(v.gloss))}</h3><p class="mapping">${escape(L(v.object))}</p><p>${escape(L(v.reason))}</p>`;
 $('#emphasis').value=levels[chosen][selected];
 applyAppearance();
}
function applyAppearance(){
 const strength=levels[chosen][selected]/100;
 $('#poemScene').style.filter=compare?'grayscale(1)':'';
 document.querySelectorAll('[data-scene]').forEach(g=>g.querySelectorAll('[data-ink]').forEach(el=>{
  const i=+el.dataset.ink;el.style.opacity=levels[+g.dataset.scene][i]/100;
  el.classList.toggle('selected-ink',+g.dataset.scene===chosen && i===selected);
 }));
 $('#emphasisValue').textContent=`${$('#emphasis').value}%`;
 const shown=levels[chosen].filter((v,i)=>v>0 && (couplets[chosen].cues[i].type!=='sound'||$('#soundCues').checked)).length;
 $('#cueCount').textContent=`${shown} / ${levels[chosen].length}`;
 const soundHidden=couplets[chosen].cues[selected].type==='sound'&&!$('#soundCues').checked;
 $('#cueStatus').textContent=L(strength===0?T.zero:soundHidden?T.soundHidden:T.cueVisible);
 $('#viewStatus').textContent=L(compare?T.noColour:chosen===3?T.allusion:T.colour);
 $('#colourCompare').setAttribute('aria-pressed',String(compare));
 updateButton($('#colourCompare'),compare?T.restore:T.remove);
 document.querySelectorAll('.sound-layer').forEach(e=>{e.style.display=$('#soundCues').checked?'':'none';});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduced)motion=false;
 $('#sceneMotion').disabled=reduced;
 $('#scene').classList.toggle('still',!motion);updateButton($('#sceneMotion'),reduced?T.reduced:motion?T.pause:T.resume);
 $('#sceneMotion').setAttribute('aria-pressed',String(motion));
}
function rubyLine(x){return [...x.raw].map((v,i)=>`<ruby>${v}<rt>${x.py.split(' ')[i]}</rt></ruby>`).join('');}
function renderPoem(){
 $('#completePoem').innerHTML=[0,1,2,3].map(i=>`<div class="poem-pair">${lines.slice(i*2,i*2+2).map((v,j)=>`<div class="original pline" lang="zh-CN" data-nopy data-read-style="verse" data-work="雁门太守行">${rubyLine(v)}${j===0?'，':'。'}</div><p class="line-translation">${escape(L(v.translation))}</p>`).join('')}</div>`).join('');
 $('#glossary').innerHTML=glosses.map(([w,t])=>`<dl><dt lang="zh-CN">${w}</dt><dd>${escape(L(t))}</dd></dl>`).join('');
 document.querySelectorAll('[data-alt-zh]').forEach(e=>{e.alt=Lab.lang==='zh'?e.dataset.altZh:'Yanmen Pass barbican gate photographed in July 2025';});
}
// The beat guide uses the same sequence for highlights, progress, and the live status.
let paceMode=0, paceCouplet=0, step=0, elapsed=0, running=false, last=0, raf=0, visible=false, started=false;
function makeSequence(){
 const sequence=[];const breaks=paceMode===0?[4]:[2,4];
 for(let row=0;row<2;row++){
  for(let col=0;col<7;col++){
   sequence.push({row,col,pause:false});
   if(breaks.includes(col+1))sequence.push({row,col,pause:true});
  }
  sequence.push({row,col:6,pause:true});
 }
 return sequence;
}
function renderPace(){
 const breaks=paceMode===0?[4]:[2,4];
 $('#paceLines').innerHTML=lines.slice(paceCouplet*2,paceCouplet*2+2).map((v,row)=>`<div class="pline">${[...v.raw].map((ch,col)=>`<span class="pace-char" data-char="${row}-${col}">${ch}</span>${breaks.includes(col+1)?'<span class="pause-mark" aria-hidden="true">│</span>':''}`).join('')}<span>${row===0?'，':'。'}</span></div>`).join('');
 document.querySelectorAll('[data-pace]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pace===paceMode)));
 $('#paceReason').textContent=L(paceMode===0?T.paceA:T.paceB);
 updatePace();
}
function updatePace(){
 const seq=makeSequence(), item=seq[Math.min(step,seq.length-1)];
 document.querySelectorAll('.pace-char').forEach(el=>el.classList.toggle('lit',step<seq.length && el.dataset.char===`${item.row}-${item.col}`));
 $('#paceProgress').style.width=`${step/seq.length*100}%`;
 $('#beatValue').textContent=`${(+$('#beat').value/1000).toFixed(2)} ${Lab.lang==='zh'?'秒':'s'}`;
 // Numeric variants are live data: never add these to the recording pool.
 $('#paceStatus').textContent=Lab.lang==='zh'?(step===seq.length?'演示完成。':`第 ${item.row+1} 句 · 第 ${item.col+1} 字${item.pause?' · 停顿':''}`):(step===seq.length?'Guide complete.':`Line ${item.row+1} · character ${item.col+1}${item.pause?' · pause':''}`);
 updateButton($('#pacePlay'),running?T.stop:step===seq.length?T.replay:T.play);
 $('#pacePlay').setAttribute('aria-pressed',String(running));
}
function frame(t){
 raf=0;if(!running||!visible||document.hidden){last=0;return;}
 if(last)elapsed+=Math.min(t-last,100);last=t;
 const duration=+$('#beat').value;
 if(elapsed>=duration){elapsed-=duration;step++;if(step>=makeSequence().length){step=makeSequence().length;running=false;}updatePace();}
 if(running)raf=requestAnimationFrame(frame);
}
function schedule(){if(running&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(frame);}
function resetPace(play=false){cancelAnimationFrame(raf);raf=0;running=play;step=0;elapsed=0;last=0;renderPace();schedule();}
function replayScene(){const el=$('#scene');el.classList.add('restarting');void el.offsetWidth;el.classList.remove('restarting');}
function resetAll(){chosen=0;selected=0;compare=false;levels.forEach(row=>row.fill(100));motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;$('#soundCues').checked=true;$('#emphasis').value=100;paceCouplet=0;paceMode=0;$('#paceCouplet').value=0;$('#beat').value=550;resetPace(false);renderScene();replayScene();}
function onLanguage(){renderScene();renderPoem();renderPace();$('#noteStatus').textContent=noteMessage?L(noteMessage):'';window.LabPinyin?.refresh();}
// Keep the native range's keyboard/touch behaviour, with rollback on cancellation.
function reversibleRange(input){
 let origin=null;
 const rollback=()=>{if(origin===null)return;input.value=origin;origin=null;input.dispatchEvent(new Event('input',{bubbles:true}));};
 input.addEventListener('pointerdown',()=>{origin=input.value;});
 input.addEventListener('pointercancel',rollback);
 input.addEventListener('lostpointercapture',rollback);
 window.addEventListener('pointerup',()=>{origin=null;},true);
 input.addEventListener('keydown',e=>{if(e.key==='Escape'&&origin!==null){e.preventDefault();rollback();input.blur();}});
}
Lab.ready(()=>{
 renderScene();renderPoem();renderPace();Lab.quiz($('#quiz'),QUIZ,{count:8});
 $('#coupletTabs').onclick=e=>{const b=e.target.closest('[data-couplet]');if(!b)return;chosen=+b.dataset.couplet;selected=0;renderScene();$(`#coupletTabs [data-couplet="${chosen}"]`).focus({preventScroll:true});};
 [$('#cueButtons'),$('#sceneTags')].forEach(host=>host.onclick=e=>{const b=e.target.closest('[data-cue]');if(!b)return;selected=+b.dataset.cue;renderScene();host.querySelector(`[data-cue="${selected}"]`).focus({preventScroll:true});});
 $('#colourCompare').onclick=()=>{compare=!compare;applyAppearance();};
 $('#soundCues').onchange=applyAppearance;$('#emphasis').oninput=()=>{levels[chosen][selected]=+$('#emphasis').value;applyAppearance();};
 $('#sceneMotion').onclick=()=>{motion=!motion;applyAppearance();};
 $('#sceneReplay').onclick=()=>{levels[chosen].fill(100);selected=0;compare=false;$('#soundCues').checked=true;motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;renderScene();replayScene();};
 $('#sceneReset').onclick=resetAll;
 $('#readPoem').onclick=()=>Lab.speak(lines.map((x,i)=>x.raw+(i%2?'。':'，')).join(''),{lang:'zh',style:'verse',work:'雁门太守行'});
 $('#paceOptions').onclick=e=>{const b=e.target.closest('[data-pace]');if(!b)return;paceMode=+b.dataset.pace;resetPace(running);};
 $('#paceCouplet').onchange=e=>{paceCouplet=+e.target.value;resetPace(running);};
 $('#pacePlay').onclick=()=>{if(step>=makeSequence().length){resetPace(true);return;}running=!running;last=0;if(!running){cancelAnimationFrame(raf);raf=0;}updatePace();schedule();};
 $('#paceReset').onclick=()=>resetPace(false);
 $('#beat').oninput=()=>{elapsed=0;last=0;updatePace();};
 [$('#emphasis'),$('#beat')].forEach(reversibleRange);
 const io=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!started){started=true;if(!matchMedia('(prefers-reduced-motion: reduce)').matches)running=true;}last=0;updatePace();schedule();},{threshold:.15});io.observe($('#pace'));
 document.addEventListener('visibilitychange',()=>{last=0;schedule();});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){motion=false;running=false;cancelAnimationFrame(raf);raf=0;applyAppearance();updatePace();}});
 $('#clearNote').onclick=()=>{$('#readingNote').value='';noteMessage=T.noteCleared;$('#noteStatus').textContent=L(noteMessage);$('#readingNote').focus();};
 $('#readingNote').oninput=()=>{noteMessage=null;$('#noteStatus').textContent='';};
 $('#downloadNote').onclick=()=>{if(!$('#readingNote').value.trim()){noteMessage=T.noteEmpty;$('#noteStatus').textContent=L(noteMessage);$('#readingNote').focus();return;}const text=L(T.noteTitle)+'\n\n'+$('#readingNote').value;const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='yanmen-reading-note.txt';a.click();noteMessage=T.noteSaved;$('#noteStatus').textContent=L(noteMessage);setTimeout(()=>URL.revokeObjectURL(url),1000);};
 Lab.onLang(onLanguage);
 // The shared quiz supplies its changing counters; mark them explicitly as live values here.
 const markQuizLive=()=>{
  $('#quiz').querySelectorAll('.qtext small,.qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  $('#quiz .qtext').tabIndex=-1;
 };
 markQuizLive();new MutationObserver(markQuizLive).observe($('#quiz'),{childList:true,subtree:true});
 $('#quiz').addEventListener('click',e=>{
  if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});
  else if(e.target.closest('.qnext'))$('#quiz .qtext').focus({preventScroll:true});
 });
});
// Register every fixed panel state and the complete quiz pool. Numeric readouts stay live.
if(window.Lab && Lab.collectAll && Lab.registerPool){
 const all=[...fixed,...staticPairs].flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
 all.push(['雁门太守行','zh'],['CC BY-SA 4.0','en']);
 couplets.forEach(c=>c.cues.forEach(v=>all.push([v.word,'zh'])));
 couplets.forEach(c=>all.push([c.number.en+' '+c.name.en,'en'],[c.number.zh+c.name.zh,'zh']));
 QUIZ.forEach(q=>all.push(['❌ Not quite. Answer: '+q.options[q.answer].en,'en'],['❌ 不对，正确答案：'+q.options[q.answer].zh,'zh']));
 all.push(['✅ Correct!','en'],['✅ 答对了！','zh'],['Next question ▶','en'],['下一题 ▶','zh'],['Play again ↺','en'],['再来一轮 ↺','zh']);
 Lab.registerPool(all);
 // Mixed-language tags must use the same text extraction and language detection as hover reading.
 Lab.registerPool(()=>{
  if(!Lab.readUnits)return [];
  const host=$('#sceneTags'),copy=host.cloneNode(false),out=[];
  host.replaceWith(copy);
  try{couplets.forEach(c=>c.cues.forEach((v,i)=>{copy.innerHTML=tagHTML(v,i);const u=Lab.readUnits(copy.firstElementChild);if(u)u.parts.forEach(t=>out.push([t,u.lang]));}));}
  finally{copy.replaceWith(host);}
  return out;
 });
}
Lab.readAll(()=>[
 [lines.map((x,i)=>x.raw+(i%2?'。':'，')).join(''),'zh',{style:'verse',work:'雁门太守行'}],
 ...lines.map((x,i)=>[x.raw+(i%2?'。':'，'),'zh',{style:'verse',work:'雁门太守行'}])
]);
// Use the shared reader for compound captions and mixed-language annotations, exactly as displayed.
Lab.readAll(()=>Lab.blockTexts?[...Lab.blockTexts($('header')),...Lab.blockTexts($('main'))]:[]);
Lab.readAll(()=>{
 if(!Lab.readUnits)return [];
 return [...document.querySelectorAll('header .eyebrow,main button,main label,main summary,main .panel-kicker,main .scene-corner,main .kind,main a[href],main option,main .status-line>span')]
  .filter(el=>!el.closest('[data-read-live]')&&el.getBoundingClientRect().width)
  .flatMap(el=>{const u=Lab.readUnits(el);return u?u.parts.map(t=>[t,u.lang]):[];});
});
})();
