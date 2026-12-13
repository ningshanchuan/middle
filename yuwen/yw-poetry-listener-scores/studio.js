(() => {
'use strict';
const el=id=>document.getElementById(id);
const zh=()=>Lab.lang==='zh';
const say=(en,cn)=>zh()?cn:en;
const poems={
  lin:{
    work:'你是人间的四月天', title:['Lin Huiyin · You Are the April of This World','林徽因 ·《你是人间的四月天》'],
    words:['你是','一树一树的','花开，','是燕','在梁间','呢喃，'],
    labels:['you are','tree after tree','bloom','swallows','in the rafters','murmur'],
    lines:[0,4], translation:['You are tree after tree in bloom, swallows','murmuring among the rafters,'],
    choices:[[0,1,2],[3,4,5]], rests:[2,3],
    // Source offsets in seconds. Each row contains the phrase starts, then the last end.
    // The two original silences are cut out before the new gaps are scheduled.
    clips:[
      [[.14,.54,1.47,2.31,3.30,4.00,4.57],[2.11,2.98]],
      [[.18,.57,1.37,2.44,3.57,4.29,4.74],[2.05,3.10]]
    ],
    start:[{gap:1,ms:600,bold:[2,5]},{gap:0,ms:600,bold:[2,5]}],
    after:[
      ['The pause follows “bloom.” This lets you read “swallows” together with “murmuring among the rafters.”','停在“花开”后，花和燕分开了。“燕”能顺势连到下一行的“在梁间呢喃”。'],
      ['The pause follows “swallows.” You wait until the next line to hear “murmuring.”','停在行尾的“燕”后。听者要等一等，才能听到下一行的“呢喃”。']
    ],
    effects:[
      ['“You are” draws someone close.','“你是”像在轻声呼唤。'],['The trees appear one by one.','一树接一树，花像是开不完。'],['“Bloom” puts the flowers in motion.','“花开”让人留意花绽开的动作。'],
      ['The birds come into focus.','燕子的身影更分明。'],['The rafters give the sound a place.','“梁间”点明声音从哪里来。'],['Listen for the soft sound of the birds.','“呢喃”让人留意燕子的轻声细语。']
    ]
  },
  mu:{
    work:'我看', title:['Mu Dan · I See','穆旦 ·《我看》'],
    words:['我看','一阵向晚的','春风','悄悄','揉过','丰润的','青草，','我看','它们','低首','又低首，'],
    labels:['I see','at dusk','spring wind','softly','stroke','lush','grass','I see','they','bow','bow again'],
    lines:[0,3,7],translation:['I see a spring wind at dusk','softly stroke the lush green grass,','I see the blades bow and bow again,'],
    choices:[[0,2,4,6],[7,9,10]],rests:[2,6],
    clips:[
      [[.16,.625,1.58,2.53,3.06,3.47,4.03,5.06,5.44,5.745,6.26,7.08],[2.23,4.71]],
      [[.16,.56,1.29,2.29,2.785,3.12,3.56,4.84,5.22,5.51,5.91,6.60],[1.84,4.13]]
    ],
    start:[{gap:1,ms:500,bold:[2,10]},{gap:1,ms:500,bold:[0,7]}],
    after:[
      ['After “spring wind,” we wait to hear what the wind does. The next line tells how it brushes the grass.','“春风”后停一停，下一行才说风怎样拂过草地。'],
      ['A comma follows “grass.” Pausing there separates it from the second “I see.”','“青草”后有逗号。在这里停一下，就和第二个“我看”分开了。']
    ],
    effects:[
      ['The speaker catches our attention.','第一个“我看”把人带进画面。'],null,['Feel the wind arrive.','“春风”让人留意风的到来。'],null,['The breeze feels like a hand.','“揉过”让风像一只轻柔的手。'],null,['The grass fills the picture.','“青草”把视线拉到地面。'],
      ['The speaker steps forward again.','第二个“我看”让人又听见说话者的声音。'],null,['The first bow comes into view.','“低首”让人看见草弯下腰。'],['“Again” makes a second bow stand out.','“又低首”让人留意草再次弯腰。']
    ]
  }
};
const repeated=['Stressing both uses of “I see” makes the beginnings of lines 1 and 3 sound alike.','两次重读“我看”，能听出第 1、3 行的开头相同。'];
const edits={
  copy:['A now matches B. Try changing one detail in B.','已把 B 复制到 A。试着只改 B 的一处。'],
  reset:['Both original readings are back. Your note stays here.','已恢复两版示范。手记仍保留在本页。'],
  undo:['Last change undone.','已撤销上一次改动。'],
  same:['Both readings now use Yunxi’s voice.','两版都用云希的声音。'],
  different:['A uses Xiaoxiao’s voice. B uses Yunxi’s.','A 用晓晓的声音，B 用云希的声音。']
};
const saveMessage=['Download requested. The text file includes both scores and the current note.','已请求下载。文本文件里有两份朗诵谱和当前手记。'];
const modes={
  loading:['Loading','加载中'], end:['Finished','播放完毕'], ready:['Ready','准备就绪'],
  paused:['Paused','已暂停'], preview:['Silent preview','静音预览'],
  voice:['Mandarin','普通话朗读'], silent:['Timed text','跟读']
};
const readingKeys=[
  ['On the page · swallows ↵ murmuring among the rafters','原诗分行 · 燕 ↵ 在梁间呢喃'],
  ['In one breath · swallows murmuring among the rafters','跨行连读 · 燕在梁间呢喃'],
  ['Lines 1 and 3 · wind at dusk, grass bowing again','第 1、3 行 · 向晚的春风，低首的青草'],
  ['Repeated opening · I see … I see …','反复的开头 · 我看……我看……']
];
const differences=[['pause position','停顿位置'],['pause length','停顿时长'],['first stress','第一处重音'],['second stress','第二处重音'],['voice','声音']];
const describe=changes=>changes.length
  ?say('A and B differ in ','两版的不同之处有')+changes.map(i=>say(...differences[i])).join(say(', ','、'))+say('.','。')
  :say('A and B now match. Make one change in B.','两版读法相同。试着只改 B 的一处。');
const copy=x=>JSON.parse(JSON.stringify(x));
const fresh=p=>({takes:copy(p.start),same:false});
const books=Object.fromEntries(Object.entries(poems).map(([id,p])=>[id,{...fresh(p),history:[],note:''}]));
let key='lin', book=books.lin, poem=poems.lin, blind=false, plan=[], part=0;
const tracks=Array.from(document.querySelectorAll('.track'));
const plain=w=>w.replace(/，/g,'');
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
const seconds=t=>t.toFixed(2)+say(' s',' 秒');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timer=null, running=false, preview=false, followB=false, muted=false, elapsed=0, stamp=0, epoch=0;
let context, nodes=[], useAudio=false, pending=false, last=-2, edit='', requested=false;
const assets=new Map();
function file(i){return key+'-'+(i?'Yunxi':'Xiaoxiao')+'.mp3'}
function load(i){
  const path=file(i);
  if(location.protocol==='file:')return Promise.resolve(null);
  if(!assets.has(path)) assets.set(path,fetch('yw-poetry-listener-scores/'+path).then(r=>{
    if(!r.ok) throw Error('audio');
    return r.arrayBuffer();
  }).catch(()=>{assets.delete(path);return null}));
  return assets.get(path);
}
function schedule(take,i){
  const voice=book.same?1:i, [starts,cuts]=poem.clips[voice];
  let t=0;
  const cells=poem.words.map((word,n)=>{
    const split=poem.rests.indexOf(n), end=split<0?starts[n+1]:cuts[split];
    const duration=end-starts[n], gap=split<0?0:.08+(split===take.gap?take.ms/1000:0);
    const c={n,at:t,from:starts[n],duration,gap,end:t+duration,strong:take.bold.includes(n)};
    t+=duration+gap;
    return c;
  });
  return {cells,total:t,voice};
}
function graph(track,index,max){
  const {cells,total}=plan[index], scale=900/max;
  const curves=cells.map(c=>{
    const x=c.at*scale, w=c.duration*scale, h=c.strong?52:23;
    const path='M'+x+' 40c'+[w*.27,0,w*.26,-h,w*.52,-h*.6].join(' ')+'s'+[w*.25,h*.6,w*.48,h*.6].join(' ');
    const stripe=c.gap?'<rect x="'+(x+w)+'" y="5" width="'+(c.gap*scale)+'" height="39" rx="3" fill="currentColor" opacity=".2"/>':'';
    return stripe+'<path d="'+path+'" stroke="currentColor" stroke-width="'+(c.strong?3:2)+'" fill="currentColor" fill-opacity=".15" vector-effect="non-scaling-stroke"/>';
  }).join('');
  track.querySelector('.graph').innerHTML='<svg viewBox="0 0 900 50" preserveAspectRatio="none"><path d="M0 40H'+(total*scale)+'" stroke="currentColor" opacity=".42"/>'+curves+'</svg><i class="head"></i>';
  track.querySelector('.time').textContent=seconds(total);
}
function lines(render){
  return poem.lines.map((n,j)=>'<p>'+poem.words.slice(n,poem.lines[j+1]).map((w,k)=>render(w,n+k)).join('')+'</p>').join('');
}
function text(){
  el('work').textContent=say(...poem.title);
  el('verse').dataset.work=poem.work;
  el('verse').innerHTML=lines((w,n)=>'<span data-word="'+n+'">'+w.replace('呢喃','<ruby class="pron">呢喃<rt>ní nán</rt></ruby>')+'</span>');
  el('gloss').hidden=zh();
  el('gloss').innerHTML=poem.translation.map(s=>'<p>'+s+'</p>').join('');
  el('theatre').classList.toggle('mu',key==='mu');
  pressed(el('mu'),key==='mu'); pressed(el('lin'),key==='lin');
  el('note').value=book.note;
  el('stress').innerHTML=poem.choices.map((opts,j)=>
    '<div class="stress row" role="group" aria-label="'+say('Stress ','重音 ')+(j+1)+'"><strong aria-hidden="true">'+(j+1)+'</strong>'+
    opts.map(n=>'<button data-group="'+j+'" data-accent="'+n+'"><span lang="zh-Hans">'+plain(poem.words[n])+'</span>'+(zh()?'':'<small>'+poem.labels[n]+'</small>')+'</button>').join('')+'</div>'
  ).join('');
  poem.rests.forEach((n,i)=>{
    el('gap'+i).textContent=zh()?plain(poem.words[n]):poem.labels[n];
    el('gap'+i).setAttribute('aria-label',say('Pause after '+poem.labels[n],'在“'+plain(poem.words[n])+'”后停顿'));
  });
}
function marks(){
  const take=book.takes[part];
  el('theatre').classList.toggle('b',!!part);
  tracks.forEach((tr,i)=>{
    tr.classList.toggle('active',i===part);
    tr.querySelector('button').setAttribute('aria-current',String(i===part));
  });
  el('verse').querySelectorAll('[data-word]').forEach((s,n)=>{
    s.classList.toggle('accent',!blind&&take.bold.includes(n));
    s.classList.toggle('breath',!blind&&poem.rests[take.gap]===n);
  });
  last=-2;
}
function paint(){
  const {cells,total}=plan[part];
  const max=Math.max(plan[0].total,plan[1].total);
  tracks[part].querySelector('.head').style.left=(Math.min(total,elapsed)*100/max)+'%';
  const idx=cells.findIndex(c=>elapsed>=c.at&&elapsed<c.end);
  const held=idx===-1?cells.findIndex(c=>elapsed>=c.end&&elapsed<c.end+c.gap):-1;
  const tag=idx>=0?idx:-held-3;
  if(last===tag)return;
  last=tag;
  tracks[part].querySelectorAll('.graph path[fill]').forEach((p,n)=>p.classList.toggle('sounding',n===idx));
  el('verse').querySelectorAll('[data-word]').forEach((s,n)=>{
    s.classList.toggle('lit',idx===n);
    s.classList.toggle('held',!blind&&held===n);
  });
  const line=poem.lines.filter(n=>n<=(idx<0?held:idx)).length-1;
  const motif=key==='lin'?(idx<3?'flowers':idx===5?'song':''):(idx>=9?'bow':'');
  el('landscape').dataset.focus=idx<0?'':motif;
  Array.from(el('gloss').children).forEach((p,j)=>p.classList.toggle('current',line===j));
}
function details(take,i){
  const gap=poem.rests[take.gap];
  const name=plan[i].voice?say('Yunxi','云希'):say('Xiaoxiao','晓晓');
  const accents=take.bold.map(n=>{
    if(key==='mu'&&(n===0||n===7))return n===0?say('first “I see”','第一个“我看”'):say('second “I see”','第二个“我看”');
    return zh()?plain(poem.words[n]):'“'+poem.labels[n]+'”';
  });
  return name+' · '+say('After “'+poem.labels[gap]+'”','“'+plain(poem.words[gap])+'”后')+' +'+seconds(take.ms/1000)+say(' · Stress ',' · 重读')+accents.join(say(' and ','、'));
}
function comparison(){
  const [a,b]=book.takes;
  const changed=[a.gap!==b.gap,a.ms!==b.ms,a.bold[0]!==b.bold[0],a.bold[1]!==b.bold[1],!book.same];
  return describe(differences.map((_,i)=>i).filter(i=>changed[i]));
}
function draw(){
  plan=book.takes.map(schedule);
  const max=Math.max(...plan.map(t=>t.total));
  tracks.forEach((tr,i)=>graph(tr,i,max));
  const b=book.takes[1];
  [0,1].forEach(i=>pressed(el('gap'+i),i===b.gap));
  el('thumb').style.left='calc('+(50+b.gap*50)+'% - 44px)';
  el('length').value=b.ms;
  el('amount').textContent=seconds(b.ms/1000);
  el('totalGap').textContent=seconds(.08+b.ms/1000);
  el('length').setAttribute('aria-valuetext',el('amount').textContent);
  const rest=poem.rests[b.gap];
  el('pauseDemo').querySelectorAll('span').forEach((s,i)=>{
    s.textContent=zh()?poem.words[rest+i]:poem.labels[rest+i];
  });
  el('pauseDemo').querySelector('i').style.width=((80+b.ms)/32)+'%';
  el('match').checked=book.same;
  el('undo').disabled=!book.history.length;
  el('stress').querySelectorAll('button').forEach(btn=>pressed(btn,b.bold.includes(+btn.dataset.accent)));
  el('effect').textContent=say(...poem.after[b.gap]);
  el('weight').textContent=key==='mu'&&b.bold.join()==='0,7'?say(...repeated):b.bold.map(n=>say(...poem.effects[n])).join(say(' ',''));
  el('scores').innerHTML=book.takes.map((take,i)=>{
    const score=lines((w,n)=>(take.bold.includes(n)?w.replace(plain(w),'<b>'+plain(w)+'</b>'):w)+(poem.rests[take.gap]===n?'<i aria-hidden="true"> / </i>':''));
    return '<div><h3>'+('AB'[i])+' · '+seconds(plan[i].total)+'</h3><div class="marked" lang="zh-Hans">'+score+'</div><p class="hint">'+details(take,i)+'</p></div>';
  }).join('');
  el('compare').textContent=comparison();
  el('editStatus').textContent=edit?say(...edits[edit]):'';
  el('saveStatus').textContent=requested?say(...saveMessage):'';
  marks();paint();controls();
}
function controls(){
  const active=running||pending;
  const ended=elapsed>=plan[part].total;
  el('pause').textContent=active?say('Ⅱ Pause','Ⅱ 暂停'):!elapsed||ended?say('▶ Start','▶ 开始'):say('▶ Resume','▶ 继续');
  el('theatre').classList.toggle('still',!running);
  el('sound').textContent=muted||preview?say('Sound on','开启声音'):say('Mute','静音');
  const mode=pending?'loading':!running?(ended?'end':elapsed?'paused':'ready'):preview?'preview':useAudio?'voice':'silent';
  el('status').setAttribute('aria-live',running&&preview?'off':'polite');
  el('status').textContent=(followB?'A → B':'AB'[part])+' · '+say(...modes[mode]);
}
function clock(){return useAudio?context.currentTime:performance.now()/1000}
function stop(){
  epoch++;
  if(running)elapsed=Math.min(plan[part].total,Math.max(0,clock()-stamp));
  running=pending=false;
  cancelAnimationFrame(timer);
  nodes.forEach(s=>{try{s.stop()}catch{}});
  nodes=[];useAudio=false;
}
function tick(){
  elapsed=Math.max(0,clock()-stamp);
  if(elapsed>=plan[part].total){
    elapsed=plan[part].total;
    if(preview){play(1-part,true);return}
    if(followB){play(1);return}
    stop();elapsed=plan[part].total;controls();
  }else timer=requestAnimationFrame(tick);
  paint();
}
function queue(buffer,at){
  // Schedule from the same boundaries the SVG and phrase cursor use.
  for(const c of plan[part].cells){
    if(c.end<=elapsed)continue;
    const skip=Math.max(0,elapsed-c.at), start=at+Math.max(0,c.at-elapsed), len=c.duration-skip;
    const src=context.createBufferSource(), amp=context.createGain();
    src.buffer=buffer;
    const gain=c.strong?1.4:.88, fade=Math.min(.003,len/3);
    amp.gain.setValueAtTime(0,start);
    amp.gain.linearRampToValueAtTime(gain,start+fade);
    amp.gain.setValueAtTime(gain,start+len-fade);
    amp.gain.linearRampToValueAtTime(0,start+len);
    src.connect(amp).connect(context.destination);
    src.start(start,c.from+skip,len);
    nodes.push(src);
  }
}
async function play(i,auto=false,resume=false,pair=false){
  stop();
  if(!resume)elapsed=0;
  part=i;preview=auto;followB=pair;marks();paint();
  const id=epoch;
  el('fallback').hidden=true;
  if(!auto&&!muted){
    Lab.stopSpeech?.();
    pending=true;controls();
    try{
      context??=new AudioContext();
      const audio=async()=>{
        await context.resume();
        const bytes=await load(plan[i].voice);
        if(!bytes||context.state!=='running')throw Error('audio');
        return context.decodeAudioData(bytes.slice(0));
      };
      const buffer=await Promise.race([audio(),new Promise((_,reject)=>setTimeout(reject,3500))]);
      if(id!==epoch)return;
      stamp=context.currentTime+.04-elapsed;
      queue(buffer,stamp+elapsed);
      useAudio=true;el('fallback').hidden=true;
    }catch{
      if(id!==epoch)return;
      el('fallback').hidden=false;
    }
  }
  pending=false;running=true;if(!useAudio)stamp=clock()-elapsed;
  controls();tick();
}
function pause(){stop();paint();controls()}
function reveal(value){
  if(value)cancelGestures();
  blind=value;
  el('theatre').classList.toggle('blind',value);
  for(const id of ['editor','proof','guide'])el(id).hidden=value;
  el('listenGuide').hidden=!value;
  for(const id of ['blind','listener'])el(id).textContent=value?say('Reveal scores','揭开朗诵谱'):say('Listener view','听者模式');
  el('invite').textContent=value?say('Listen to A and B without the marks. Write down a scene you pictured.','不看标记，听听 A 和 B。记下一个你想到的画面。'):say(el('invite').dataset.en||el('invite').textContent,el('invite').dataset.zh);
  marks();paint();
}
function update(fn,save=true,message=''){
  stop();
  edit=message;requested=false;el('fallback').hidden=true;
  if(save){
    book.history.push(copy({takes:book.takes,same:book.same}));
    if(book.history.length>50)book.history.shift();
  }
  fn();part=1;elapsed=0;preview=followB=false;draw();
}
function select(id){
  cancelGestures();stop();key=id;poem=poems[id];book=books[id];part=0;elapsed=0;
  edit='';requested=false;preview=followB=false;el('fallback').hidden=true;
  text();draw();reveal(blind);
  if(!reduced.matches&&!blind)play(0,true);
}
function go(i){
  el(i?'playB':'playA').focus({preventScroll:true});
  el('theatre').scrollIntoView({block:'start'});
}
function setGap(n){if(book.takes[1].gap!==n)update(()=>book.takes[1].gap=n)}
let drag=null;
function finishDrag(e,commit){
  if(!drag||drag.id!==e.pointerId)return;
  const target=e.clientX>drag.rect.left+drag.rect.width/2?1:0;
  const inside=e.clientX>=drag.rect.left&&e.clientX<=drag.rect.right&&e.clientY>=drag.rect.top-20&&e.clientY<=drag.rect.bottom+20;
  drag=null;
  el('thumb').classList.remove('drag');
  if(commit&&inside)setGap(target);
  el('thumb').style.left='calc('+(50+book.takes[1].gap*50)+'% - 44px)';
}
el('thumb').onpointerdown=e=>{
  if(e.button||drag)return;
  drag={id:e.pointerId,rect:el('rail').getBoundingClientRect()};
  e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.classList.add('drag');
};
el('thumb').onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  e.currentTarget.style.left=Math.max(0,Math.min(drag.rect.width-44,e.clientX-drag.rect.left-22))+'px';
};
el('thumb').onpointerup=e=>finishDrag(e,true);
el('thumb').onpointercancel=el('thumb').onlostpointercapture=e=>finishDrag(e,false);
function cancelGestures(){
  if(drag)finishDrag({pointerId:drag.id},false);
  cancelSlide();
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelGestures()});
window.addEventListener('blur',cancelGestures);
for(const i of [0,1]){
  el('play'+'AB'[i]).onclick=()=>play(i);
  el('gap'+i).onclick=()=>setGap(i);
}
el('pause').onclick=()=>running||pending?pause():play(part,preview,elapsed<plan[part].total,followB);
el('replay').onclick=()=>play(part);
el('sound').onclick=()=>{
  muted=preview?false:!muted;
  if(preview||running||pending)play(part,false,!preview,followB);else controls();
};
el('lin').onclick=()=>select('lin');
el('mu').onclick=()=>select('mu');
el('audition').onclick=()=>{go(1);play(1)};
el('sequence').onclick=()=>{go(0);play(0,false,false,true)};
el('blind').onclick=()=>reveal(!blind);
el('listener').onclick=()=>{reveal(!blind);if(blind)go(0);else el('paper').scrollIntoView({block:'start'})};
el('note').oninput=e=>{book.note=e.target.value;requested=false;el('saveStatus').textContent=''};
el('match').onchange=e=>update(()=>book.same=e.target.checked,true,e.target.checked?'same':'different');
el('keep').onclick=()=>{cancelGestures();update(()=>{book.takes[0]=copy(book.takes[1]);book.same=true},true,'copy')};
el('undo').onclick=()=>{cancelGestures();if(book.history.length)update(()=>Object.assign(book,book.history.pop()),false,'undo')};
el('reset').onclick=()=>{cancelGestures();update(()=>Object.assign(book,fresh(poem)),true,'reset')};
let slide=null, pointer=null, cancelled=false;
const slider=el('length');
slider.onpointerdown=e=>{
  if(e.button||pointer!==null)return;
  slide=null;pointer=e.pointerId;cancelled=false;
};
el('length').oninput=e=>{
  if(cancelled){slider.value=book.takes[1].ms;return}
  const ms=+e.target.value;
  if(ms===book.takes[1].ms)return;
  const first=slide?.book!==book;
  update(()=>book.takes[1].ms=ms,first);
  if(first)slide={book,before:book.history.at(-1)};
};
slider.onchange=()=>{if(pointer===null)slide=null};
slider.onkeydown=e=>{if(e.key!=='Escape'&&pointer===null)cancelled=false};
function cancelSlide(){
  if(pointer!==null)cancelled=true;
  if(!slide)return;
  // Another finger may have selected a stress. Roll back just the slider.
  const {book:target,before}=slide;
  slide=null;
  const index=target.history.indexOf(before);
  if(index<0)return;
  target.history.splice(index,1);
  for(const snap of target.history.slice(index))snap.takes[1].ms=before.takes[1].ms;
  target.takes[1].ms=before.takes[1].ms;
  if(book===target)update(()=>{},false);
}
function endSlide(e){
  if(pointer!==null&&pointer!==e.pointerId)return;
  if(e.type==='pointercancel')cancelSlide();
  pointer=null;slide=null;cancelled=false;
}
document.addEventListener('pointerup',endSlide,true);
document.addEventListener('pointercancel',endSlide,true);
slider.addEventListener('lostpointercapture',e=>{
  if(e.pointerId===pointer){cancelSlide();pointer=null}
});
window.addEventListener('blur',()=>{pointer=null});
el('stress').onclick=e=>{
  const btn=e.target.closest('[data-accent]');if(!btn)return;
  const n=+btn.dataset.accent;
  if(!book.takes[1].bold.includes(n))update(()=>book.takes[1].bold[btn.dataset.group]=n);
};
document.querySelectorAll('[data-open]').forEach(a=>a.onclick=e=>{
  e.preventDefault();reveal(false);select(a.dataset.open);go(0);play(0);
});
el('download').onclick=()=>{
  const scores=book.takes.map((t,i)=>{
    let s='AB'[i]+' · '+details(t,i)+'\n';
    poem.words.forEach((w,n)=>{
      if(n&&poem.lines.includes(n))s+='\n';
      s+=t.bold.includes(n)?w.replace(plain(w),'【'+plain(w)+'】'):w;
      if(n===poem.rests[t.gap])s+=' / ';
    });
    return s;
  });
  const data=[say(...poem.title),say('【stress】 / added pause','【重音】 / 额外停顿'),...scores,comparison(),say('Listener’s note','听者手记'),book.note].join('\n\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF'+data],{type:'text/plain;charset=utf-8'}));
  a.download=key+'-AB.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  requested=true;el('saveStatus').textContent=say(...saveMessage);
};
function studies(){
  const j=el('join').getAttribute('aria-pressed')==='true', r=el('echo').getAttribute('aria-pressed')==='true';
  document.querySelector('.swallow .sample').classList.toggle('joined',j);
  document.querySelector('.wind .sample').classList.toggle('strong',r);
  el('joinKey').textContent=say(...readingKeys[+j]);
  el('echoKey').textContent=say(...readingKeys[2+Number(r)]);
  el('join').textContent=j?say('Show the printed break','看原诗分行'):say('Read across the break','连起来读');
  el('echo').textContent=r?say('Remove the stress marks','去掉重音标记'):say('Mark both openings','标出两个“我看”');
}
for(const id of ['join','echo'])el(id).onclick=e=>{const b=e.currentTarget;pressed(b,b.getAttribute('aria-pressed')!=='true');studies()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGestures();if(running||pending)pause()}});
document.addEventListener('click',e=>{
  if((running||pending)&&!preview&&e.target.closest('.lab-hsay,.lab-vtest'))pause();
},true);
reduced.addEventListener('change',()=>{if(reduced.matches&&preview)pause()});
// Include texts that can be hidden or replaced before the read-aloud crawler visits.
// Score durations, slider readouts and a visitor's note stay out of this list.
Lab.readAll(()=>{
  const clips=new Map();
  function add(s,lang=Lab.lang,meta){
    if(!s)return;
    const value=s.replace(/[✓▶↺↑↗Ⅱ]/g,'').trim();
    if(value)clips.set(lang+value,meta?[value,lang,meta]:[value,lang]);
  }
  for(const p of Object.values(poems)){
    const verse={style:'verse',work:p.work};
    add(say(...p.title));
    p.lines.forEach((n,j)=>{
      add(p.words.slice(n,p.lines[j+1]).join(''),'zh',verse);
      if(!zh())add(p.translation[j],'en');
    });
    p.choices.flat().forEach(n=>{
      add(plain(p.words[n]),'zh');
      if(!zh())add(p.labels[n],'en');
    });
    p.rests.forEach(n=>{
      add(say('Pause after '+p.labels[n],'在“'+plain(p.words[n])+'”后停顿'));
      for(const j of [n,n+1])add(say(p.labels[j],p.words[j]));
    });
    p.after.forEach(a=>add(say(...a)));
    for(const i of p.choices[0])for(const j of p.choices[1]){
      add([i,j].map(n=>say(...p.effects[n])).join(say(' ','')));
    }
  }
  add(say(...repeated));
  document.querySelectorAll('main [data-zh],.lab-footer [data-zh]').forEach(b=>add(say(b.dataset.en||b.textContent,b.dataset.zh)));
  document.querySelectorAll('.sample p,blockquote[lang=en]').forEach(b=>{
    const u=Lab.readUnits(b);
    if(u)u.parts.forEach(t=>add(t,u.lang,{style:'verse',work:b.closest('[data-work]')?.dataset.work}));
  });
  Object.values(modes).forEach(pair=>{
    for(const letter of ['A','B','A → B'])add(letter+' · '+say(...pair));
  });
  [...Object.values(edits),...readingKeys,saveMessage].forEach(pair=>add(say(...pair)));
  for(let mask=0;mask<32;mask++)add(describe([0,1,2,3,4].filter(i=>mask&(1<<i))));
  add(el('note').placeholder);
  [
    ['Pause','暂停'],['Resume','继续'],['Start','开始'],['Sound on','开启声音'],['Mute','静音'],
    ['Listener view','听者模式'],['Reveal scores','揭开朗诵谱'],
    ['Listen to A and B without the marks. Write down a scene you pictured.','不看标记，听听 A 和 B。记下一个你想到的画面。'],
    ['Show the printed break','看原诗分行'],['Read across the break','连起来读'],
    ['Remove the stress marks','去掉重音标记'],['Mark both openings','标出两个“我看”'],
    ['Xiaoxiao','晓晓'],['Yunxi','云希'],['Stress','重读'],['After','停顿位置'],
    ['first “I see”','第一个“我看”'],['second “I see”','第二个“我看”']
  ].forEach(a=>add(say(...a)));
  return Array.from(clips.values());
});
Lab.ready(()=>{
  const footer=document.querySelector('.lab-footer');
  if(!footer)return;
  const standard=footer.querySelector('p');
  standard.dataset.zh='统编语文九年级上册第一单元 · 佐治亚州 7.T.T.4';
  standard.textContent='Chinese language arts, Grade 9, Volume 1, Unit 1 · Georgia 7.T.T.4';
  // Include the unit in both languages even before the topic appears in the catalog.
  Lab.translate(footer);
});
let initial=true;
Lab.onLang(()=>{
  cancelGestures();
  if(!Lab.topic)document.title=say('Pauses and Stress in Poetry Readings','《我看》和《你是人间的四月天》朗诵听评')+' · '+Lab.L(Lab.UI.home);
  const autoplay=initial&&!reduced.matches, resume=running||pending;
  initial=false;
  stop();text();studies();draw();reveal(blind);
  if(autoplay||resume)play(part,autoplay||preview,true,followB);
});
})();
