/* The scene is a reading model, with no historical year or distance scale. */
(() => {
 'use strict';
 const fixed = [];
 const B = (en, zh) => { const x = {en, zh}; fixed.push(x); return x; };
 const T = {
  play:B('Play from this line', '从本句播放'), pause:B('Pause', '暂停'), resume:B('Continue', '继续播放'),
  beats:B('Pause beats', '暂停节拍'), continueBeats:B('Continue beats', '继续节拍'),
  omit:B('Try omitting 独', '试着去掉“独”'), restore:B('Restore 独', '还原“独”'),
  original:B('Original wording: 独 explicitly places the speaker alone.', '原句用“独”明确写出诗人的孤单。'),
  omitted:B('Without 独, grief and tears remain. The wording no longer states aloneness directly.', '去掉“独”，悲伤和眼泪还在，独处的意思少了直接的表达。'),
  artTitle:B('A reader’s illustration of Youzhou Terrace', '《登幽州台歌》诗意示意图'),
  artDesc:B('A lone figure stands above a wide landscape. The picture interprets the poem.', '一个人立在高台上，远处天地宽广。画面示意诗意。'),
  photo:B('Sun setting over mountains beyond buildings in Beijing', '北京楼群后，太阳正在远山上落下'),
  past:B('Past', '过去'), future:B('Future', '将来'), now:B('Speaker', '诗人此刻'),
  heaven:B('Heaven', '天'), earth:B('Earth', '地'), vast:B('Vast extent', '空间广大'), alone:B('Alone', '独'),
  literal:B('The literal version keeps the repeated “I see no.” 前 and 后 refer to earlier and later times here.', '直译保留两次“不见”。这里“前”指过去，“后”指未来。'),
  fluent:B('The fluent version makes the time directions explicit. “Meet” interprets the speaker’s wish for understanding.', '意译点明过去和未来。英文用“相遇”表达诗人盼望得到理解的心情。'),
  beatReady:B('Silent beat guide', '无声节拍示意'),
  early:B('Pause after the first character. Each opening word receives its own space.', '在首字后停顿，每句开头的字得到单独强调。'),
  late:B('Pause after the third character. Keep the first three characters together as a group.', '在第三字后停顿，先把前三个字连成一组读。'),
  firstEarly:B('前 / 不见古人. The pause draws attention to the past.', '前／不见古人。停顿使时间词“前”更突出。'),
  firstLate:B('前不见 / 古人. This keeps “earlier, I see no” together.', '前不见／古人。这样先读出“前不见”，再读“古人”。'),
  secondEarly:B('后 / 不见来者. The pause draws attention to the future.', '后／不见来者。停顿使时间词“后”更突出。'),
  secondLate:B('后不见 / 来者. The group 不见 echoes the first line.', '后不见／来者。“不见”与第一句的相同部分相呼应。'),
  thirdEarly:B('念 / 天地之悠悠. A pause separates the act of thinking from its subject.', '念／天地之悠悠。停顿分开“想到”与所想的内容。'),
  thirdLate:B('念天地 / 之悠悠. After naming heaven and earth, draw out 悠悠.', '念天地／之悠悠。先读出“天地”，再把“悠悠”读得舒缓些。'),
  fourthEarly:B('独 / 怆然而涕下. A separate 独 emphasizes the lonely speaker.', '独／怆然而涕下。单读一个“独”字，强调诗人的孤单。'),
  fourthLate:B('独怆然 / 而涕下. Grief fills the first group; tears follow.', '独怆然／而涕下。先读出悲伤，再读出落泪。'),
  token0:B('独 (dú): alone. It emphasizes the speaker’s loneliness within the vast setting.', '独：独自。在广阔天地中，强调诗人的孤单。'),
  token1:B('怆然 (chuàng rán): sorrowful. 然 here describes a state or manner.', '怆然：悲伤的样子。“然”表示某种状态或样子。'),
  token2:B('而 (ér): connects grief with the action of shedding tears.', '而：连接“怆然”和“涕下”，把悲伤与落泪接起来。'),
  token3:B('涕下 (tì xià): tears fall. 涕 means tears in this poem.', '涕下：眼泪流下来。诗中的“涕”指眼泪。'),
  lineNames:[B('Line one', '第一句'),B('Line two', '第二句'),B('Line three', '第三句'),B('Line four', '第四句')],
  stops:[B('Past', '过去'),B('Future', '未来'),B('Heaven & earth', '天地'),B('Alone', '独')]
 };
 const lines = [
  {text:'前不见古人', punct:'，', py:['qián','bú','jiàn','gǔ','rén'],
   modern:'往前看，见不到古代礼贤下士的明君。',
   literal:'Before, I see no people of old.', fluent:'I cannot meet the worthy people of the past.',
   note:B('前 points to earlier times. 古人 names people of the past. The speaker looks back through time.', '“前”指过去，“古人”指古代的人。这一句把思绪引向过去。')},
  {text:'后不见来者', punct:'。', py:['hòu','bú','jiàn','lái','zhě'],
   modern:'往后看，见不到后世礼贤下士的明君。',
   literal:'After, I see no people to come.', fluent:'Nor can I meet those still to come.',
   note:B('后 points to later times. Repeating 不见 extends the absence into the future. 前 and 后 describe time here.', '“后”指未来。第二次“不见”，把见不到知音的感慨延伸到后世。“前”“后”在这里写时间。')},
  {text:'念天地之悠悠', punct:'，', py:['niàn','tiān','dì','zhī','yōu','yōu'],
   modern:'想到天地悠悠，时间久远，空间广大。',
   literal:'I think of heaven and earth, so enduring and vast.', fluent:'I think of the lasting vastness of heaven and earth.',
   note:B('念 means “think of.” 天地 names heaven and earth. 悠悠 suggests long duration and vast extent. The figure shrinks only to illustrate that comparison.', '“念”是想到。“天地”写空间，“悠悠”兼有时间久远和空间广大的意思。人物缩小，只为示意人与天地的比较。')},
  {text:'独怆然而涕下', punct:'！', py:['dú','chuàng','rán','ér','tì','xià'],
   modern:'独自悲伤，眼泪流下来。',
   literal:'Alone, grief-stricken, I shed tears!', fluent:'Alone in sorrow, my tears fall.',
   note:B('独 returns attention to the lonely speaker. 怆然 names sorrow; 涕下 shows tears. The poem describes a feeling, without counting people nearby.', '“独”使注意力回到孤单的诗人。“怆然”写悲伤，“涕下”写落泪。诗歌表达孤独的感受，没有清点周围的人数。')}
 ];
 const questions = [
  {q:B('What do 前 and 后 refer to here?', '诗中的“前”和“后”指什么？'),options:[B('Past and future', '过去与未来'),B('Left and right of the terrace', '古台的左右'),B('Morning and evening only', '只指早晨与傍晚')],answer:0,explain:B('古人 and 来者 make the time directions clear. The speaker thinks of earlier and later people.', '“古人”和“来者”点明时间方向，诗人想到过去和后世的人。')},
  {q:B('What changes when 不见 is repeated?', '两次“不见”连起来有什么作用？'),options:[B('Absence extends in both time directions.', '见不到知音的感慨向过去和未来展开。'),B('The speaker walks twice as far.', '诗人走了两倍的路。'),B('The poem names two people on the terrace.', '诗里点明台上有两个人。')],answer:0,explain:B('The repeated wording links the first two lines. Both earlier and later people remain beyond reach.', '相同句式连起前两句：前代的贤人不能见，后世同样的人也不能见。')},
  {q:B('Which words most directly open a spatial view?', '哪两个字最直接写出空间范围？'),options:[B('天地: heaven and earth', '天地'),B('来者: those to come', '来者'),B('古人: people of old', '古人')],answer:0,explain:B('天地 names the wide setting. 悠悠 adds a sense of vast extent and long duration.', '“天地”点出广阔的空间。“悠悠”又写出空间广大和时间久远。')},
  {q:B('What does 悠悠 suggest in this poem?', '本诗中的“悠悠”怎样理解？'),options:[B('Long duration and vast extent', '时间久远，空间广大'),B('Only a slow walking speed', '只指走得慢'),B('An exact distance in kilometres', '确定的千米数')],answer:0,explain:B('The textbook gloss includes time and space. The repeated 悠 can also be drawn out when reading.', '教材注释兼顾时间和空间。朗读时可以把叠词“悠悠”读得舒缓些。')},
  {q:B('Which word explicitly describes the speaker as alone?', '哪一个字直接写出诗人的独处？'),options:[B('独', '独'),B('而', '而'),B('念', '念')],answer:0,explain:B('独 means alone. It brings the speaker into focus after the broad view of heaven and earth.', '“独”是独自。写过广阔天地后，诗人的孤单在这个字上显现出来。')},
  {q:B('In 涕下, what does 涕 mean?', '“涕下”的“涕”是什么意思？'),options:[B('Tears', '眼泪'),B('Rain', '雨水'),B('Wind', '风')],answer:0,explain:B('涕 means tears here. 怆然 describes sorrow, and 涕下 gives its visible expression.', '“涕”在这里指眼泪。“怆然”写悲伤，“涕下”让读者看见落泪。')},
  {q:B('Which explanation supports a pause after 独 with evidence?', '哪种解释用诗句支持了“独”后的停顿？'),options:[B('天地 creates a vast setting; pausing after 独 highlights one lonely speaker.', '“天地”写空间广大，“独”后停顿突出诗人的孤单。'),B('Every poem must pause after its first character.', '所有诗句都必须在首字后停顿。'),B('The pause proves the terrace was exactly one metre wide.', '停顿证明古台宽一米。')],answer:0,explain:B('The first explanation connects the reading choice to specific words. Other sensible readings are possible.', '第一种解释把停顿与具体词语联系起来。朗读还可以有其他合理读法。')},
  {q:B('What can the illustration establish?', '这幅配图能说明什么？'),options:[B('One reading of the poem’s time and spatial extent', '对诗中时间方向和空间范围的一种理解'),B('The exact appearance of the ancient terrace', '古台的确切外观'),B('That the poem was written at sunset', '这首诗一定写于日落时')],answer:0,explain:B('The landscape is an original illustration. The poem gives no measurement, sunset, or exact terrace design.', '山水是原创示意。诗中没有距离数据，也没有写日落或古台的具体样式。')}
 ];
 const $ = id => document.getElementById(id);
 const L = x => window.Lab.L(x);
 const state = {line:0, pause:1, fluent:false, py:false, omit:false, token:0, playing:false, mode:'poem', beat:-1, hold:0};
 let timer = null, speechGeneration = 0, firstVisit = true, inView = true, gesture = null, canceledControl = null;
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 const text = (id, s) => { $(id).textContent = typeof s === 'string' ? s : L(s); };
 const pressed = (id, p) => $(id).setAttribute('aria-pressed', String(p));
 const seq = () => { const a = [...lines[state.line].text]; a.splice(state.pause,0,null); return a; };
 const fullPoem = lines.map(x => x.text+x.punct).join('');
 const effects = [[T.firstEarly,T.firstLate],[T.secondEarly,T.secondLate],[T.thirdEarly,T.thirdLate],[T.fourthEarly,T.fourthLate]];

 // Build a modest, static SVG landscape once. Playback changes CSS and a few labels only.
 function landscape(){
  const ns = 'http://www.w3.org/2000/svg';
  function add(host, tag, attrs){ const el = document.createElementNS(ns,tag); for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v); $(host).appendChild(el); }
  [
   ['M0 398V352l43-23 29 8 32-39 21 8 38-48 32 16 43-18 32 31 31-15 44 48 32-8 45 35 51-15 46 31 51-25 47 15 39-43 44 12 41-34 29 16 54-17 38 43 52-4V398Z','#667584'],
   ['M0 402V371l58-16 43 18 60-34 53 24 47-8 55 27 40-12 61 14 54-17 47 12 44-16 61 22 54-29 65 13 49-40 45 18 62-23 42 26V402Z','#49677b'],
   ['M0 408V391l75-15 64 13 63-15 60 25 67-7 43 16 87-16 81 17 86-17 52 13 77-24 68 9 64-15 54 13V408Z','#34586e']
  ].forEach(([d,fill])=>add('ridges','path',{d,fill}));
  add('banks','path',{d:'M0 431Q166 413 303 461L430 486 305 533 186 560H0ZM1000 424Q849 421 704 466L578 483 714 539 802 560H1000Z',fill:'#244251'});
  add('banks','path',{d:'M0 433Q153 418 296 460M1000 426Q852 423 714 463',fill:'none',stroke:'#c19a80','stroke-width':'2',opacity:'.7'});
  for(let i=0;i<32;i++){
   const y=405+i*3.8, w=12+(i%7)*5+i*1.6, x=645+Math.sin(i*2.1)*15-w/2;
   add('glints','path',{d:`M${x} ${y}h${w}`,stroke:i%3?'#ffdbad':'#fff2c8','stroke-width':i<10?1:1.5,opacity:.25+(i%4)*.08});
  }
  [[65,49],[194,64],[262,35],[428,79],[532,28],[750,53],[897,99]].forEach(([cx,cy],i)=>add('stars','circle',{cx,cy,r:i%2?.9:1.3,fill:'#fff5d4',opacity:'.45'}));
 }
 function buildBook(){
  $('poem').replaceChildren();
  lines.forEach((line,i)=>{
   const b=document.createElement('button'); b.type='button'; b.dataset.line=i; b.lang='zh';
   b.setAttribute('data-read-style','verse'); b.setAttribute('data-work','登幽州台歌');
   b.setAttribute('aria-label',`${L(T.lineNames[i])}: ${line.text+line.punct}`);
   const num=document.createElement('span'); num.className='num'; num.dataset.noread=''; num.textContent=String(i+1); num.setAttribute('aria-hidden','true'); b.appendChild(num);
   [...line.text].forEach((c,j)=>{
    const span=document.createElement('span'); span.className='char';
    const py=document.createElement('span'); py.className='py'; py.dataset.noread=''; py.setAttribute('aria-hidden','true'); py.textContent=line.py[j];
    const han=document.createElement('span'); han.textContent=c; span.append(py,han); b.appendChild(span);
   });
   const p=document.createElement('span'); p.className='punct'; p.textContent=line.punct; b.appendChild(p);
   $('poem').appendChild(b);
  });
  $('stops').replaceChildren();
  T.stops.forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.dataset.line=i;b.textContent=L(label);b.setAttribute('aria-label',`${L(T.lineNames[i])}: ${L(label)}`);$('stops').appendChild(b);});
 }
 function renderTranslation(){
  $('rows').replaceChildren();
  lines.forEach(line=>{
   const row=document.createElement('div');row.className='lineRow';
   [line.text+line.punct,line.modern,state.fluent?line.fluent:line.literal].forEach((s,i)=>{
    const p=document.createElement('p');p.textContent=s;p.lang=i<2?'zh':'en';
    if(i===0){p.dataset.readStyle='verse';p.dataset.work='登幽州台歌';}
    row.appendChild(p);
   });
   $('rows').appendChild(row);
  });
  pressed('literal',!state.fluent); pressed('fluent',state.fluent);
  text('choice',state.fluent?T.fluent:T.literal);
 }
 function renderEdit(){
  text('gloss',T['token'+state.token]);
  $('tokens').querySelectorAll('button').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===state.token));
   b.setAttribute('aria-label',L([T.token0,T.token1,T.token2,T.token3][i]));
  });
  $('tokens').querySelector('button').classList.toggle('omitted',state.omit);
  text('omit',state.omit?T.restore:T.omit); pressed('omit',state.omit);
  text('editedLine',state.omit?'怆然而涕下！':'独怆然而涕下！');
  text('evidence',state.omit?T.omitted:T.original);
 }
 function renderLine(){
  const line=lines[state.line];
  $('seek').value=state.line;
  $('seek').setAttribute('aria-valuetext',`${L(T.lineNames[state.line])}: ${line.text}`);
  $('sky').dataset.view=state.line;
  for(const id of ['poem','stops']) $(id).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===state.line)));
  $('rows').querySelectorAll('.lineRow').forEach((row,i)=>row.setAttribute('aria-current',String(i===state.line)));
  for(const id of ['verse','beats']){
   $(id).replaceChildren();
   [...line.text].forEach(c=>{const s=document.createElement('span');s.textContent=c;$(id).appendChild(s);});
   if(id==='verse') $(id).appendChild(document.createTextNode(line.punct));
  }
  $('subtitle').lang=Lab.lang==='zh'?'zh':'en';
  text('subtitle',Lab.lang==='zh'?line.modern:state.fluent?line.fluent:line.literal);
  text('focusNote',line.note);
  const spatial=state.line===2;
  text('leftWord',spatial?T.heaven:T.past);text('rightWord',spatial?T.earth:T.future);text('origin',spatial?T.vast:state.line===3?T.alone:T.now);
  $('axis').classList.toggle('spatial',spatial);
  $('leftWord').classList.toggle('em',state.line===0);$('rightWord').classList.toggle('em',state.line===1);$('origin').classList.toggle('em',state.line>=2);
  renderPause();renderBeat();
 }
 function renderPause(){
  const line=lines[state.line];
  const meter=$('beats').closest('.meter');
  meter.style.setProperty('--step',`${100/line.text.length}%`);
  meter.style.setProperty('--mark',state.pause);
  meter.classList.toggle('five',line.text.length===5);
  $('break').value=state.pause;
  text('breakValue',line.text.slice(0,state.pause)+' ／ '+line.text.slice(state.pause));
  $('break').setAttribute('aria-valuetext',Lab.lang==='zh'?`在“${line.text.slice(0,state.pause)}”后停顿`:`Pause after ${line.text.slice(0,state.pause)}`);
  text('effect',effects[state.line][state.pause===1?0:1]);
  pressed('early',state.pause===1);pressed('late',state.pause===3);
 }
 function renderBeat(){
  const s=seq(), rest=s[state.beat]===null;
  const charIndex=state.beat<0?-1:state.beat<state.pause?state.beat:state.beat-1;
  ['verse','beats'].forEach(id=>$(id).querySelectorAll('span').forEach((el,i)=>el.classList.toggle('lit',!rest&&i===charIndex)));
  $('poem').querySelectorAll('button').forEach((el,i)=>el.querySelectorAll('.char').forEach((ch,j)=>ch.classList.toggle('lit',i===state.line&&!rest&&j===charIndex)));
  $('beats').closest('.meter').classList.toggle('rest',rest);
  text('position',Lab.lang==='zh'?`第 ${state.line+1} 句 / 共 4 句`:`Line ${state.line+1} of 4`);
  text('beatValue',state.beat<0?T.beatReady:Lab.lang==='zh'?`${rest?'停顿 · ':''}第 ${state.beat+1} 拍 / 共 ${s.length} 拍`:`${rest?'Pause · ':''}Beat ${state.beat+1} of ${s.length}`);
  $('sky').style.setProperty('--animation-state',state.playing?'running':'paused');
  text('run',state.playing?T.pause:state.beat>=0?T.resume:T.play);
  text('hold',state.playing?T.beats:T.continueBeats);
  $('hold').disabled=state.beat<0&&!state.playing;
  pressed('run',state.playing);pressed('hold',!state.playing&&state.beat>=0);
 }
 function stop(){
  clearInterval(timer);timer=null;state.playing=false;renderBeat();
  sceneTransitions(true);
 }
 function sceneTransitions(paused){
  // CSS transitions also belong to the model clock. Freeze an in-flight zoom when paused.
  for(const id of ['tower','banks']) for(const animation of $(id).getAnimations()){
   if(!('transitionProperty' in animation)||animation.playState==='finished')continue;
   paused?animation.pause():animation.play();
  }
 }
 function tick(){
  if(!state.playing)return;
  if(document.hidden||!inView){stop();return;}
  const s=seq();
  if(state.beat<s.length-1){state.beat++;renderBeat();return;}
  if(++state.hold<2)return;
  if(state.mode==='line'||state.line===3){stop();state.beat=-1;renderBeat();return;}
  state.line++;state.beat=0;state.hold=0;renderLine();
 }
 function start(mode='poem',fromStart=false){
  clearInterval(timer);timer=null;state.mode=mode;
  if(fromStart){state.line=mode==='poem'?0:state.line;state.beat=0;state.hold=0;renderLine();
   $('sky').classList.remove('moving');void $('sky').offsetWidth;$('sky').classList.add('moving');
  }else if(state.beat<0){state.beat=0;state.hold=0;}
  state.playing=true;renderBeat();sceneTransitions(false);timer=setInterval(tick,530);
 }
 function selectLine(i){firstVisit=false;stop();state.line=i;state.beat=-1;state.hold=0;renderLine();}
 function setPause(p){firstVisit=false;stop();state.pause=p;state.beat=-1;state.hold=0;renderPause();renderBeat();}
 function zoom(){const v=+$('lens').value;$('sun').style.transform=`scale(${v})`;text('times',`${v.toFixed(v%1?1:0)}×`);}
 function reset(){
  gesture=null;canceledControl=null;firstVisit=false;
  stop();speechGeneration++;Lab.stopSpeech();
  Object.assign(state,{line:0,pause:1,fluent:false,py:false,omit:false,token:0,beat:-1,hold:0,mode:'poem'});
  $('sky').classList.remove('moving');$('poem').classList.remove('show');pressed('py',false);
  $('lens').value=1;zoom();renderTranslation();renderEdit();renderLine();
 }
 function refresh(){
  buildBook();renderTranslation();renderEdit();renderLine();
  text('artTitle',T.artTitle);text('artDesc',T.artDesc);$('sun').alt=L(T.photo);
  $('draft').lang=Lab.lang;
  $('poem').classList.toggle('show',state.py);pressed('py',state.py);
 }
 Lab.ready(()=>{
  landscape();refresh();
  const acceptInput=id=>{
   if(canceledControl?.id!==id)return true;
   $(id).value=canceledControl.value;return false;
  };
  $('poem').onclick=$('stops').onclick=e=>{const b=e.target.closest('button[data-line]');if(b)selectLine(+b.dataset.line);};
  $('seek').oninput=()=>{if(acceptInput('seek'))selectLine(+$('seek').value);};
  $('run').onclick=()=>state.playing?stop():start(state.beat<0?'poem':state.mode,false);
  $('replay').onclick=$('whole').onclick=()=>start('poem',true);
  $('reset').onclick=reset;
  $('single').onclick=()=>start('line',true);
  $('hold').onclick=()=>state.playing?stop():start(state.mode,false);
  $('break').oninput=()=>{if(acceptInput('break'))setPause(+$('break').value);};
  $('early').onclick=()=>setPause(1);$('late').onclick=()=>setPause(3);
  // Restore the whole reading state on cancellation, including its beat and playback mode.
  const cancelGesture=()=>{
   if(!gesture)return;
   const saved=gesture;gesture=null;
   canceledControl={id:saved.id,value:saved.id==='lens'?saved.lens:saved.id==='seek'?saved.state.line:saved.state.pause};
   stop();Object.assign(state,saved.state,{playing:false});firstVisit=false;
   $('lens').value=saved.lens;zoom();renderLine();
   if(saved.state.playing)start(saved.state.mode,false);
  };
  for(const id of ['seek','break','lens']){
   const el=$(id);
   el.addEventListener('pointerdown',e=>{
    canceledControl=null;
    gesture={id,pointer:e.pointerId,state:{...state},lens:$('lens').value};
   },true);
   el.addEventListener('pointercancel',cancelGesture);
   el.addEventListener('lostpointercapture',()=>{if(gesture?.id===id)cancelGesture();});
  }
  document.addEventListener('pointerup',e=>{if(gesture?.pointer===e.pointerId)gesture=null;},true);
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&gesture){cancelGesture();e.preventDefault();}
   else if(e.target.matches('#seek,#break,#lens'))canceledControl=null;
  });
  $('literal').onclick=()=>{state.fluent=false;renderTranslation();renderLine();};
  $('fluent').onclick=()=>{state.fluent=true;renderTranslation();renderLine();};
  $('py').onclick=()=>{state.py=!state.py;$('poem').classList.toggle('show',state.py);pressed('py',state.py);};
  $('speak').onclick=()=>{
   const gen=++speechGeneration;$('voiceNote').hidden=true;
   if(!window.speechSynthesis){$('voiceNote').hidden=false;return;}
   Lab.speak(fullPoem,{lang:'zh',style:'verse',work:'登幽州台歌',onend:ok=>{if(gen===speechGeneration&&ok===false)$('voiceNote').hidden=false;}});
  };
  $('mute').onclick=()=>{speechGeneration++;Lab.stopSpeech();};
  $('lens').oninput=()=>{if(acceptInput('lens'))zoom();};$('unzoom').onclick=()=>{$('lens').value=1;zoom();};
  const lost=()=>{$('sun').hidden=true;$('photoFail').hidden=false;$('lens').disabled=true;$('unzoom').disabled=true;};
  $('sun').onerror=lost;if($('sun').complete&&!$('sun').naturalWidth)lost();
  $('tokens').onclick=e=>{const b=e.target.closest('[data-token]');if(b){state.token=+b.dataset.token;renderEdit();}};
  $('omit').onclick=()=>{state.omit=!state.omit;renderEdit();};
  $('compare').onclick=()=>{selectLine(3);$('sky').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});};
  Lab.quiz($('quiz'),questions,{count:8});
  // Adapt the shared quiz locally: keep counters live and give keyboard users a clear next step.
  const quiz=$('quiz');
  const quizA11y=()=>{
   quiz.querySelectorAll('.qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
   quiz.querySelector('.feedback').setAttribute('role','status');
   quiz.querySelector('.qtext').tabIndex=-1;
  };
  new MutationObserver(quizA11y).observe(quiz,{childList:true,subtree:true});quizA11y();
  quiz.addEventListener('click',e=>{
   if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
   else if(e.target.closest('.qnext'))quiz.querySelector('.qtext').focus({preventScroll:true});
  });
  Lab.onLang(refresh);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  motion.addEventListener('change',()=>{if(motion.matches)stop();});
  if('IntersectionObserver' in window){
   const visible=new Set();
   // The beat guide remains playable when the landscape is above the phone viewport.
   const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.isIntersecting?visible.add(entry.target):visible.delete(entry.target);
    inView=visible.size>0;
    if(visible.has($('sky'))&&firstVisit){firstVisit=false;if(!motion.matches)start('poem',true);}
    else if(!inView&&state.playing)stop();
   },{threshold:.12});
   observer.observe($('sky'));observer.observe($('rhythm'));
  }else if(!motion.matches)start('poem',true);
  Lab.readAll(()=>[[fullPoem,'zh',{style:'verse',work:'登幽州台歌'}]]);
  // Register every fixed state, translation, caption, and quiz option. Never register live counters.
  if(window.Lab&&Lab.collectAll&&Lab.registerPool){
   const pool=fixed.flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
   for(const lang of ['en','zh']){
    for(const key of ['right','nextQ','again'])pool.push([Lab.UI[key][lang],lang]);
    for(const q of questions)pool.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
   }
   document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>{
    if(el.closest('[data-read-live]'))return;
    const en=el.dataset.en===undefined?el.textContent:el.dataset.en;
    if(en)pool.push([en,'en']);
    if(el.dataset.zh)pool.push([el.dataset.zh,'zh']);
   });
   pool.push(['登幽州台歌','zh']);
   ['独','怆然','而','涕下'].forEach(word=>pool.push([word,'zh']));
   for(const line of lines){
    pool.push([line.text+line.punct,'zh',{style:'verse',work:'登幽州台歌'}],[line.text,'zh',{style:'verse',work:'登幽州台歌'}],[line.modern,'zh'],[line.literal,'en'],[line.fluent,'en']);
   }
   pool.push([fullPoem,'zh',{style:'verse',work:'登幽州台歌'}],['怆然而涕下！','zh',{style:'verse',work:'登幽州台歌'}]);
   Lab.registerPool(pool);
  }
 });
})();
