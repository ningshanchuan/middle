/* Local lesson only. Fixed text is inventoried; learner-generated readouts use data-read-live. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const fixed = [];
const B = (en, zh) => { const o = {en, zh}; fixed.push(o); return o; };
const L = o => Lab.L(o);
const UI = {
 play:B('▶ Play', '▶ 播放'), pause:B('Ⅱ Pause', 'Ⅱ 暂停'),
 sceneTitle:B('A farewell outside the city', '城外送别'),
 sceneDesc:B('Hills, a river, a cloud, the setting sun, and two riders parting.', '青山、流水、浮云、落日，两位骑马的人正要分别。'),
 sourceView:B('Show the poem’s arrangement', '对照诗中的方位'), customView:B('Return to my sketch', '返回我的示意图'),
 hills:B('Hills', '青山'), water:B('River', '流水'), city:B('City', '城'),
 north:B('North', '北'), east:B('East', '东'), south:B('South', '南'), west:B('West', '西'),
 mapTitle:B('Landmark sketch around the city', '城边景物的方位示意'),
 match:B('Both landmarks follow the opening lines. Distances remain unknown.', '两处景物的方位符合首联。距离仍无法确定。'),
 changed:B('Compare your sketch with 北郭 (north of the wall) and 东城 (east of the city).', '对照“北郭”和“东城”，看看示意图改变了什么。'),
 literal:B('Read the action and sound', '读动作与声音'), implied:B('Read their emotional effect', '读惜别之情'),
 literalText:B('They wave goodbye here. Horses neigh as they part. The gesture and the sound are stated.', '在这里挥手告别，离群的马萧萧长鸣。动作与声音都见于原文。'),
 impliedText:B('The calling horses suggest reluctance to separate. This supports an inference about the friends’ feelings.', '离群之马长鸣，衬托朋友分别时的依依不舍。这层情意需要结合全诗体会。'),
 bubbleShow:B('Add an imagined remark', '添加一句想象的话'), bubbleHide:B('Remove imagined remark', '移去想象的话'),
 bubble:B('Imagined caption: “Take care on the road.” These words are added by a reader; they are absent from the poem.', '想象的旁白：“一路珍重。”这是读者补写的话，原诗没有这句话。'),
 compareRhythm:B('Compare 2 / 3', '比较二／三停顿'), restoreRhythm:B('Return to my pauses', '返回我的停顿'),
 ready:B('Tap a character to mark a pause.', '点一个字，标出它后面的停顿。'),
 rhythmDone:B('Replay finished. You can change a pause and replay.', '重播结束。可以调整停顿后再读。'),
 rhythmPlaying:B('Following your pauses…', '正在按你的停顿重播……'),
 rhythmStopped:B('Replay stopped.', '重播已停止。'),
 pauseAfter:B('Toggle a pause after', '切换此字后的停顿'),
 poemReadLabel:B('Hold this couplet’s scene', '停在这一联的画面')
};
const lines = ['青山横北郭','白水绕东城','此地一为别','孤蓬万里征','浮云游子意','落日故人情','挥手自兹去','萧萧班马鸣'];
const pinyin = ['qīng shān héng běi guō','bái shuǐ rào dōng chéng','cǐ dì yī wéi bié','gū péng wàn lǐ zhēng','fú yún yóu zǐ yì','luò rì gù rén qíng','huī shǒu zì zī qù','xiāo xiāo bān mǎ míng'].map(s => s.split(' '));
const fullPoem = '送友人。李白。青山横北郭，白水绕东城。此地一为别，孤蓬万里征。浮云游子意，落日故人情。挥手自兹去，萧萧班马鸣。';
const couplets = [
 {name:B('Opening · setting', '首联 · 送别的环境'), title:B('Hills and water frame the city', '青山白水环绕城边'),
  short:B('Green hills north; bright water east.', '青山在城北，白水绕城东。'),
  meaning:B('Green hills stretch north of the outer wall. Bright water winds east of the city.', '青山横亘在外城北面，明亮的河水绕过城东。'),
  note:B('横 suggests the hills’ breadth. 绕 gives the water a winding course. The lines establish the farewell setting.', '“横”写山势的伸展，“绕”写水流的曲折。两句交代送别的环境。'),
  tag:B('横 · stretching hills', '横 · 山势伸展')},
 {name:B('Second couplet · departure', '颔联 · 友人将远行'), title:B('A lone plant suggests a long journey', '孤蓬写友人的远行'),
  short:B('We part here; you will travel far.', '在此分别，友人将远行。'),
  meaning:B('Once we part here, you will journey far, like a lone plant blown from its roots.', '一旦在这里分别，你将像离根的孤蓬，踏上遥远的旅程。'),
  note:B('孤蓬 refers to the departing friend. 万里 emphasizes distance. The poem supplies no measured route.', '“孤蓬”借喻远行的朋友。“万里”极言路途遥远，诗中没有提供可测量的路线。'),
  tag:B('孤蓬 · the departing friend', '孤蓬 · 远行的友人')},
 {name:B('Third couplet · feelings', '颈联 · 两人的情意'), title:B('Cloud and sunset accompany the friends', '浮云落日寄托情意'),
  short:B('Cloud: the traveler. Sunset: the old friend.', '浮云伴游子，落日寄故人情。'),
  meaning:B('Drifting clouds suggest the traveler’s thoughts. The setting sun suggests the old friend’s attachment.', '浮云写游子的心意，落日寄托故人的惜别之情。'),
  note:B('游子 is the departing friend; 故人 chiefly points to the poet. The paired images help express both viewpoints.', '“游子”指远行的朋友，“故人”主要指送行的诗人。对应的意象写到两人的情意。'),
  tag:B('浮云 ↔ 游子 · 落日 ↔ 故人', '浮云 ↔ 游子 · 落日 ↔ 故人')},
 {name:B('Final couplet · gesture and sound', '尾联 · 挥手与马鸣'), title:B('The poem ends with a horse’s call', '诗以马鸣收尾'),
  short:B('A wave goodbye; horses call as they part.', '挥手作别，离群之马长鸣。'),
  meaning:B('We wave goodbye and part from here. Horses neigh as they separate.', '在这里挥手告别，离群的马萧萧长鸣。'),
  note:B('The wave is visible; 萧萧 gives a sound. The horses’ separation reinforces the friends’ farewell.', '“挥手”写看得见的动作，“萧萧”写马鸣声。离群之马的长鸣衬托惜别之情。'),
  tag:B('挥手 · gesture / 萧萧 · sound', '挥手 · 动作 / 萧萧 · 声音')}
];
const imageData = [
 {label:B('Lone plant', '孤蓬'),quote:'孤蓬万里征',title:B('The friend will travel far', '友人将要远行'),
  text:B('A dried, rootless plant tumbles in the wind. Here it suggests the friend’s wandering journey.', '离根的蓬草随风飘转。这里借它写友人漂泊远行的处境。'),
  limit:B('万里 conveys great distance. It gives no exact destination.', '“万里”写路途遥远，未指出确切目的地。'),
  svg:'<g transform="translate(55 36)" fill="none" stroke="#9b8665" stroke-width="2"><circle r="23"/><path d="M-30-6 29 8M-12-30 23 24M-28 21 28-21M0-31v61m-30-13 58-16"/></g>'},
 {label:B('Cloud', '浮云'),quote:'浮云游子意',title:B('The traveler’s unsettled course', '游子的行踪不定'),
  text:B('The drifting cloud suggests the traveling friend’s uncertain course. 游子 supplies the human connection in the line.', '浮云飘动，关联友人行踪不定的远行生活。“游子”点出了意象所联系的人。'),
  limit:B('A cloud does not always mean farewell. Read its words and setting here.', '云在别的诗中可有别的含义。这里要联系“游子”与送别的情境。'),
  svg:'<path d="M9 44q-3-18 17-18 8-23 27-13 22-9 28 13 24-1 22 18Z" fill="#a3bdba"/><path d="M13 55h81" stroke="#a3bdba" stroke-width="2"/>'},
 {label:B('Sunset', '落日'),quote:'落日故人情',title:B('The old friend’s attachment', '故人的依依惜别'),
  text:B('The sun lingering near the horizon suggests attachment. 故人 chiefly points to the poet seeing his friend off.', '落日在地平线附近停留的景象，寄托惜别之情。“故人”主要指送行的诗人。'),
  limit:B('The image supports feeling. It cannot tell us the exact date or clock time.', '这个意象帮助表达情意，不能据此确定日期或钟点。'),
  svg:'<circle cx="55" cy="29" r="24" fill="#c88b60"/><path d="M12 55h86M23 62h64M38 69h34" stroke="#c88b60" stroke-width="2"/>'}
];
let progress = 0, active = -1, poemPy = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !motion.matches, inView = true, lastTime = 0;
const sceneNodes = Object.fromEntries(['hillMark','riverMark','cloudMark','sunMark','soundMark','friendFigure','waveArm','tumbleMark'].map(id=>[id,$(id)]));
function verseHTML(index){
 const chars = Array.from(lines[index]);
 return chars.map((ch,k)=>poemPy?`<ruby>${ch}<rt aria-hidden="true">${pinyin[index][k]}</rt></ruby>`:ch).join('') + (index%2?'。':'，');
}
function renderPoem(){
 const host = $('couplets'); host.replaceChildren();
 couplets.forEach((c,i)=>{
  const btn=document.createElement('button'); btn.type='button'; btn.className='couplet'; btn.dataset.couplet=i;
  btn.setAttribute('aria-label',L(UI.poemReadLabel)+'：'+lines[i*2]+'，'+lines[i*2+1]+'。');
  btn.setAttribute('aria-pressed',String(active===i));
  btn.innerHTML=`<span class="verse" lang="zh" data-read-style="verse" data-work="送友人">${verseHTML(i*2)}<br>${verseHTML(i*2+1)}</span><span class="meaning">${L(c.short)}</span>`;
  btn.onclick=()=>{ playing=false; progress=i===3?960:i*250+110; renderScene(); };
  host.append(btn);
 });
 document.querySelector('.poem-panel').classList.toggle('has-py',poemPy);
 $('poemPy').setAttribute('aria-pressed',String(poemPy));
}
function renderCouplet(){
 const c=couplets[active];
 $('noteKicker').textContent=L(c.name); $('noteTitle').textContent=L(c.title);
 $('verseMeaning').textContent=L(c.meaning); $('verseNote').textContent=L(c.note); $('sceneTag').textContent=L(c.tag);
 document.querySelectorAll('[data-couplet]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.couplet===active)));
}
function renderScene(){
 const p=progress/1000, idx=Math.min(3,Math.floor(p*4));
 if(idx!==active){active=idx;renderCouplet();}
 $('journey').value=Math.round(progress);
 $('position').textContent=Lab.lang==='zh'?`第 ${active+1} 联`:`${active+1} / 4`;
 $('journey').setAttribute('aria-valuetext',L(couplets[active].name));
 $('scenePlay').textContent=L(playing?UI.pause:UI.play);
 document.querySelector('.exhibit').classList.toggle('scene-paused',!playing||!inView||document.hidden);
 sceneNodes.hillMark.style.opacity=active===0?'1':'.65';sceneNodes.riverMark.style.opacity=active===0?'1':'.7';
 sceneNodes.cloudMark.style.opacity=active===2?'1':'.5';sceneNodes.sunMark.style.opacity=active===2?'1':'.6';
 sceneNodes.cloudMark.setAttribute('transform',`translate(${(p*58).toFixed(1)} 0)`);
 const departure=p;
 sceneNodes.friendFigure.setAttribute('transform',`translate(${(438+departure*132).toFixed(1)} ${(361+departure*34).toFixed(1)})`);
 sceneNodes.waveArm.style.opacity=active===3?'1':'0';
 sceneNodes.soundMark.style.opacity=active===3?'1':'0';
 sceneNodes.soundMark.setAttribute('transform',`translate(${(departure*132).toFixed(1)} ${(departure*34).toFixed(1)})`);
 sceneNodes.tumbleMark.style.opacity=active===1?'.8':'0';
 sceneNodes.tumbleMark.setAttribute('transform',`translate(${(460+p*220).toFixed(1)} 415) rotate(${(p*270).toFixed(1)})`);
}
$('journey').addEventListener('input',()=>{playing=false;progress=+$('journey').value;renderScene();});
let pendingRange=null;
function cancelJourney(){
 if(!pendingRange)return;
 progress=pendingRange.progress;playing=pendingRange.playing;pendingRange=null;lastTime=0;renderScene();
}
$('journey').addEventListener('pointerdown',e=>{pendingRange={progress,playing};playing=false;renderScene();$('journey').setPointerCapture(e.pointerId);});
$('journey').addEventListener('pointerup',()=>{pendingRange=null;});
$('journey').addEventListener('pointercancel',cancelJourney);
$('journey').addEventListener('lostpointercapture',cancelJourney);
$('journey').addEventListener('keydown',e=>{if(e.key==='Escape')cancelJourney();});
$('scenePlay').onclick=()=>{if(progress>=1000)progress=0;playing=!playing;lastTime=0;renderScene();};
$('sceneReplay').onclick=()=>{progress=0;playing=true;lastTime=0;renderScene();};
$('poemPy').onclick=()=>{poemPy=!poemPy;renderPoem();};
$('readPoem').onclick=()=>{stopRhythm();Lab.speak(fullPoem,{lang:'zh',rate:.8,style:'verse',work:'送友人'});};
$('stopPoem').onclick=()=>{stopRhythm();Lab.stopSpeech();};
function frame(now){
 const dt=lastTime?Math.min(100,now-lastTime):0;lastTime=now;
 if(playing&&inView&&!document.hidden){progress=Math.min(1000,progress+dt/32);if(progress>=1000)playing=false;renderScene();}
 requestAnimationFrame(frame);
}
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;lastTime=0;renderScene();},{threshold:.03}).observe($('landscape'));
motion.addEventListener('change',e=>{if(e.matches){playing=false;renderScene();}});

// A drawing, with a reversible source comparison; no scoring or required answer.
const directionWords=[UI.north,UI.east,UI.south,UI.west];
const positions=[[250,80],[388,175],[250,274],[110,175]];
let selectedLandmark=0, mapLocations=[0,1], mapComparison=false;
function renderMap(){
 const loc=mapComparison?[0,1]:mapLocations;
 const sameSide=loc[0]===loc[1];
 const hillPoint=positions[loc[0]].slice(), waterPoint=positions[loc[1]].slice();
 if(sameSide){hillPoint[0]-=32;waterPoint[0]+=32;}
 $('mapHills').setAttribute('transform',`translate(${hillPoint.join(' ')})`);
 $('mapWater').setAttribute('transform',`translate(${waterPoint.join(' ')})`);
 $('mapTitle').textContent=L(UI.mapTitle);$('cityLabel').textContent=L(UI.city);
 ['northLabel','eastLabel','southLabel','westLabel'].forEach((id,i)=>$(id).textContent=L(directionWords[i]));
 const tools=$('landmarkTools');tools.replaceChildren();
 [UI.hills,UI.water].forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.className='soft';b.textContent=L(w);b.setAttribute('aria-pressed',String(selectedLandmark===i));b.onclick=()=>{selectedLandmark=i;renderMap();$('landmarkTools').children[i].focus({preventScroll:true});};tools.append(b);});
 const dirs=$('directions');dirs.replaceChildren();
 directionWords.forEach((w,i)=>{const b=document.createElement('button');b.type='button';b.className='soft';b.textContent=L(w);b.setAttribute('aria-label',Lab.lang==='zh'?`将${L(selectedLandmark?UI.water:UI.hills)}放在城${L(w)}`:`Place ${L(selectedLandmark?UI.water:UI.hills).toLowerCase()} ${L(w).toLowerCase()} of the city`);b.setAttribute('aria-pressed',String(loc[selectedLandmark]===i));b.onclick=()=>{mapComparison=false;mapLocations[selectedLandmark]=i;renderMap();$('directions').children[i].focus({preventScroll:true});};dirs.append(b);});
 const match=loc[0]===0&&loc[1]===1;
 const detail=Lab.lang==='zh'?`图中：青山在城${L(directionWords[loc[0]])}；流水在城${L(directionWords[loc[1]])}。`:`Sketch: hills ${L(directionWords[loc[0]]).toLowerCase()}; river ${L(directionWords[loc[1]]).toLowerCase()}.`;
 $('mapState').replaceChildren();const data=document.createElement('div');data.textContent=detail;$('mapState').append(data);
 $('mapComment').textContent=L(match?UI.match:UI.changed);
 $('mapCompare').textContent=L(mapComparison?UI.customView:UI.sourceView);$('mapCompare').setAttribute('aria-pressed',String(mapComparison));
}
$('mapCompare').onclick=()=>{mapComparison=!mapComparison;renderMap();};
$('mapReset').onclick=()=>{selectedLandmark=0;mapLocations=[0,1];mapComparison=false;renderMap();};
let imageIndex=1;
function renderImages(){
 const host=$('imageChoices');host.replaceChildren();
 imageData.forEach((d,i)=>{const b=document.createElement('button');b.className='image-choice';b.type='button';b.setAttribute('aria-pressed',String(i===imageIndex));b.innerHTML=`<svg viewBox="0 0 110 76" aria-hidden="true">${d.svg}</svg><span>${L(d.label)}</span>`;b.onclick=()=>{imageIndex=i;renderImages();$('imageChoices').children[i].focus({preventScroll:true});};host.append(b);});
 const d=imageData[imageIndex];$('imageQuote').textContent=d.quote;$('imageTitle').textContent=L(d.title);$('imageText').textContent=L(d.text);$('imageLimit').textContent=L(d.limit);
}
let endingIndex=0, bubble=false;
function renderEnding(){
 const host=$('endingModes');host.replaceChildren();
 [UI.literal,UI.implied].forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.className='soft';b.textContent=L(s);b.setAttribute('aria-pressed',String(endingIndex===i));b.onclick=()=>{endingIndex=i;renderEnding();$('endingModes').children[i].focus({preventScroll:true});};host.append(b);});
 $('endingReading').textContent=L(endingIndex?UI.impliedText:UI.literalText);
 $('bubbleToggle').textContent=L(bubble?UI.bubbleHide:UI.bubbleShow);$('bubbleToggle').setAttribute('aria-pressed',String(bubble));
 $('imaginedBubble').hidden=!bubble;$('imaginedBubble').textContent=L(UI.bubble);
}
$('bubbleToggle').onclick=()=>{bubble=!bubble;renderEnding();};

// Pause editor: learner-selected chunk strings are live browser speech, never studio clips.
let selectedLine=0, pauses=lines.map(()=>[2]), comparePauses=null, rhythmTimer=0, rhythmGeneration=0, rhythmRunning=false;
let rhythmStatus=UI.ready;
function chunksForLine(){
 const ends=[...pauses[selectedLine]].sort((a,b)=>a-b).concat(5);let start=0;
 return ends.map(end=>{const c={text:lines[selectedLine].slice(start,end),start,end};start=end;return c;});
}
function renderRhythm(){
 const select=$('lineSelect');select.replaceChildren();
 lines.forEach((text,i)=>{const opt=document.createElement('option');opt.value=i;opt.textContent=text+(i%2?'。':'，');select.append(opt);});select.value=selectedLine;
 const host=$('pauseCharacters');host.replaceChildren();
 Array.from(lines[selectedLine]).forEach((ch,i)=>{const b=document.createElement(i<4?'button':'span');b.className='character';b.textContent=ch;
  if(i<4){b.type='button';b.setAttribute('aria-pressed',String(pauses[selectedLine].includes(i+1)));b.setAttribute('aria-label',L(UI.pauseAfter)+' '+ch);b.classList.toggle('has-pause',pauses[selectedLine].includes(i+1));b.onclick=()=>{stopRhythm();comparePauses=null;const a=pauses[selectedLine],n=i+1;pauses[selectedLine]=a.includes(n)?a.filter(v=>v!==n):a.concat(n).sort();rhythmStatus=UI.ready;renderRhythm();$('pauseCharacters').children[i].focus({preventScroll:true});};}host.append(b);
 });
 $('pausePreview').textContent=chunksForLine().map(c=>c.text).join('／');
 $('rhythmCompare').textContent=L(comparePauses?UI.restoreRhythm:UI.compareRhythm);$('rhythmCompare').setAttribute('aria-pressed',String(!!comparePauses));
 $('rhythmStatus').textContent=L(rhythmStatus);
}
function stopRhythm(){
 rhythmGeneration++;clearTimeout(rhythmTimer);if(window.speechSynthesis)window.speechSynthesis.cancel();
 document.querySelectorAll('.character.cursor').forEach(n=>n.classList.remove('cursor'));
 if(rhythmRunning){rhythmStatus=UI.rhythmStopped;$('rhythmStatus').textContent=L(rhythmStatus);}rhythmRunning=false;
}
function playRhythm(){
 stopRhythm();Lab.stopSpeech();const token=rhythmGeneration, chunks=chunksForLine();rhythmRunning=true;rhythmStatus=UI.rhythmPlaying;$('rhythmStatus').textContent=L(rhythmStatus);
 const advance=k=>{
  if(token!==rhythmGeneration)return;
  document.querySelectorAll('.character.cursor').forEach(n=>n.classList.remove('cursor'));
  if(k>=chunks.length){rhythmRunning=false;rhythmStatus=UI.rhythmDone;$('rhythmStatus').textContent=L(rhythmStatus);return;}
  const c=chunks[k];for(let j=c.start;j<c.end;j++)$('pauseCharacters').children[j].classList.add('cursor');
  let ended=false;const done=()=>{if(ended||token!==rhythmGeneration)return;ended=true;clearTimeout(rhythmTimer);rhythmTimer=setTimeout(()=>advance(k+1),380);};
  const voice=window.speechSynthesis?speechSynthesis.getVoices().find(v=>/^zh-(cn|hans)/i.test(v.lang)):null;
  rhythmTimer=setTimeout(done,1000+c.text.length*300);
  if(voice&&window.SpeechSynthesisUtterance){try{const u=new SpeechSynthesisUtterance(c.text);u.lang='zh-CN';u.rate=.75;u.voice=voice;u.onend=done;u.onerror=done;clearTimeout(rhythmTimer);rhythmTimer=setTimeout(()=>{speechSynthesis.cancel();done();},4000+c.text.length*1300);speechSynthesis.speak(u);}catch(_){clearTimeout(rhythmTimer);rhythmTimer=setTimeout(done,1000+c.text.length*300);}}
 };advance(0);
}
$('lineSelect').onchange=()=>{stopRhythm();if(comparePauses)pauses[selectedLine]=comparePauses;selectedLine=+$('lineSelect').value;comparePauses=null;rhythmStatus=UI.ready;renderRhythm();};
$('hearLine').onclick=()=>{stopRhythm();Lab.speak(lines[selectedLine]+(selectedLine%2?'。':'，'),{lang:'zh',rate:.8,style:'verse',work:'送友人'});};
$('rhythmPlay').onclick=playRhythm;
$('rhythmStop').onclick=()=>{stopRhythm();Lab.stopSpeech();rhythmStatus=UI.rhythmStopped;$('rhythmStatus').textContent=L(rhythmStatus);};
$('rhythmCompare').onclick=()=>{stopRhythm();if(comparePauses){pauses[selectedLine]=comparePauses;comparePauses=null;}else{comparePauses=pauses[selectedLine].slice();pauses[selectedLine]=[2];}rhythmStatus=UI.ready;renderRhythm();};
$('rhythmReset').onclick=()=>{stopRhythm();selectedLine=0;pauses=lines.map(()=>[2]);comparePauses=null;rhythmStatus=UI.ready;renderRhythm();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){stopRhythm();Lab.stopSpeech();rhythmStatus=UI.rhythmStopped;$('rhythmStatus').textContent=L(rhythmStatus);}});
document.addEventListener('visibilitychange',()=>{lastTime=0;if(document.hidden){stopRhythm();Lab.stopSpeech();}renderScene();});

const questions=[
 {q:B('Where do the opening lines place the hills and water?', '首联怎样交代山和水的方位？'),options:[B('Hills north; water east.', '山在城北，水绕城东。'),B('Hills south; water west.', '山在城南，水绕城西。'),B('Both west of the city.', '山和水都在城西。')],answer:0,explain:B('北郭 locates the hills north of the outer wall. 东城 places the water by the east side.', '“北郭”写山在外城北面，“东城”写水绕城东。')},
 {q:B('Who does 孤蓬 represent here?', '“孤蓬”在这里比喻谁？'),options:[B('The departing friend.', '远行的友人。'),B('A city guard.', '守城的人。'),B('The painter.', '画画的人。')],answer:0,explain:B('A rootless plant blown by the wind suggests the friend’s wandering journey.', '孤蓬随风飘转，借喻远行友人的漂泊处境。')},
 {q:B('What does 万里 contribute to the line?', '“万里”在诗中有什么作用？'),options:[B('It emphasizes the long journey.', '极言路途遥远。'),B('It states an exact measured distance.', '给出精确测量的距离。'),B('It names the destination.', '指出目的地的名称。')],answer:0,explain:B('万里 stresses distance. The poem provides no measured itinerary or named destination.', '“万里”极言遥远。诗中没有可测量的行程，也未写出目的地。')},
 {q:B('Which pairing follows the third couplet?', '哪组对应符合颈联的意思？'),options:[B('Cloud with traveler; sunset with old friend.', '浮云对应游子，落日对应故人。'),B('Cloud with city; sunset with horse.', '浮云对应城，落日对应马。'),B('Cloud with the poet’s age; sunset with a date.', '浮云对应年龄，落日对应日期。')],answer:0,explain:B('游子 points to the departing friend; 故人 chiefly points to the poet seeing him off.', '“游子”指远行的朋友，“故人”主要指送行的诗人。')},
 {q:B('What does 班马 mean?', '“班马”是什么意思？'),options:[B('Horses parting from their group.', '离群的马。'),B('Horses with striped coats.', '毛色有条纹的马。'),B('Horses in a lesson.', '上课的马。')],answer:0,explain:B('班 here means separation. The horses’ calls reinforce the farewell.', '“班”在这里有分别的意思。马鸣声衬托惜别之情。')},
 {q:B('Which detail is added by the reader?', '哪项内容是读者补写的？'),options:[B('The words “Take care on the road.”', '“一路珍重”这句话。'),B('The wave of a hand.', '挥手的动作。'),B('The sound of horses.', '马鸣声。')],answer:0,explain:B('The poem records a gesture and sound. It does not record spoken dialogue.', '原诗写了挥手与马鸣，没有记录告别时说的话。')},
 {q:B('Which pause keeps the word 游子 together?', '哪种停顿保留了“游子”这个词？'),options:[B('浮云／游子／意', '浮云／游子／意'),B('浮云游／子意', '浮云游／子意'),B('浮／云游／子意', '浮／云游／子意')],answer:0,explain:B('浮云 and 游子 are two-character words. A 2 / 2 / 1 reading preserves both.', '“浮云”“游子”各是双音节词，二／二／一的读法保留了两个词。')},
 {q:B('Which caption stays within the poem’s evidence?', '哪条图注没有超出诗句的依据？'),options:[B('A wave and horse calls suggest reluctance to part.', '挥手与马鸣衬托惜别之情。'),B('The friend leaves at exactly six o’clock.', '友人在六点整出发。'),B('The poet says “See you next month.”', '诗人说“下个月见”。')],answer:0,explain:B('Gesture and horse calls are in the final couplet. Exact clock times and dialogue are not supplied.', '尾联写了挥手与马鸣。诗中没有确切钟点和告别对话。')}
];
function renderAll(){
 stopRhythm();rhythmStatus=UI.ready;
 $('landscapeTitle').textContent=L(UI.sceneTitle);$('landscapeDesc').textContent=L(UI.sceneDesc);
 document.querySelectorAll('[data-aria-zh]').forEach(el=>{if(!el.dataset.ariaEn)el.dataset.ariaEn=el.getAttribute('aria-label');el.setAttribute('aria-label',Lab.lang==='zh'?el.dataset.ariaZh:el.dataset.ariaEn);});
 document.querySelectorAll('[data-alt-zh]').forEach(img=>{if(!img.dataset.altEn)img.dataset.altEn=img.alt;img.alt=Lab.lang==='zh'?img.dataset.altZh:img.dataset.altEn;});
 renderPoem();renderScene();renderCouplet();renderMap();renderImages();renderEnding();renderRhythm();
}
active=0;renderAll();Lab.onLang(renderAll);
Lab.quiz($('quiz'),questions,{count:8});
// Keep the shared quiz's changing counters out of the studio inventory.
const quiz=$('quiz');
function quizAccess(){
 quiz.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
 quiz.querySelector('.qtext').tabIndex=-1;
 quiz.querySelector('.feedback').setAttribute('role','status');
 quiz.querySelector('.feedback').setAttribute('aria-live','polite');
}
quizAccess();
new MutationObserver(quizAccess).observe(quiz,{childList:true,subtree:true});
quiz.addEventListener('click',e=>{
 if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
 else if(e.target.closest('.qnext'))quiz.querySelector('.qtext').focus({preventScroll:true});
});

// Every fixed panel state and the complete random quiz pool are available to the studio collector.
const strip=html=>{const box=document.createElement('div');box.innerHTML=html;box.querySelectorAll('br').forEach(br=>br.replaceWith(' '));return box.textContent.trim();};
const staticPairs=Array.from(document.querySelectorAll('[data-zh],[data-zh-html]')).filter(el=>!el.closest('#lab-footer,.lab-nav,[data-read-live]')).map(el=>({en:el.dataset.en||el.dataset.enHtml||el.innerHTML,zh:el.dataset.zh||el.dataset.zhHtml}));
const fixedInventory=()=>{
 const rows=[];
 [...fixed,...staticPairs].forEach(o=>{for(const lang of ['en','zh'])if(o[lang])rows.push([strip(o[lang]),lang]);});
 lines.forEach(text=>rows.push([text,'zh',{style:'verse',work:'送友人'}]));
 lines.forEach((text,i)=>rows.push([text+(i%2?'。':'，'),'zh',{style:'verse',work:'送友人'}]));
 couplets.forEach((_,i)=>rows.push([lines[i*2]+'，'+lines[i*2+1]+'。','zh',{style:'verse',work:'送友人'}]));
 rows.push([fullPoem,'zh',{style:'verse',work:'送友人'}]);
 rows.push(['浮云／游子意 浮云／游子／意','zh',{style:'verse',work:'送友人'}]);
 rows.push(['送友人','zh',{style:'verse',work:'送友人'}]);
 imageData.forEach(d=>rows.push([d.quote,'zh',{style:'verse',work:'送友人'}]));
 return rows;
};
Lab.readAll(fixedInventory);
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(questions.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
requestAnimationFrame(frame);
})();
