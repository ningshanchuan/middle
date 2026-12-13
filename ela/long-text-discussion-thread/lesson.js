(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L;
const texts = [];
function t(en,zh) {
  texts.push([en,'en'],[zh,'zh']);
  return {en,zh};
}
const line = (en,zh) => t('“'+en+'”','“'+zh+'”');
const chapters = [
  {
    name:t('Chapter 1','第一章'), stop:t('The move','搬家'),
    title:t('Chapter 1 · Packing up','第一章 · 收拾行李'),
    moment:t('Bobbie whispers, “How brave you are!”','鲍比低语：“你真勇敢啊！”'),
    excerpt:t('As she turned away Roberta saw her face. She never forgot it. “Oh, Mother,” she whispered all to herself as she got into bed, “how brave you are! How I love you! Fancy being brave enough to laugh when you’re feeling like THAT!”','妈妈转身时，罗伯塔看见了她的神情。她永远也忘不了。“噢，妈妈，”她钻进被窝，轻声对自己说，“你真勇敢啊！我多爱你！心里那么难受，居然还有勇气笑出来！”'),
    scene:t('Father is away. The family must move to a smaller home. Peter jokes about moving every month. Mother laughs, but Bobbie sees the effort it takes.','爸爸不在家，一家人要搬到小房子里。彼得开玩笑说，真想每月都搬家。妈妈笑了，鲍比却看出她笑得多不容易。'),
    prompt:t('Check who laughs and who whispers. What does Bobbie’s whisper tell you about how she understands Mother’s laugh?','留意谁在笑，谁在低语。鲍比的低语说明她怎么看妈妈的笑？'),
    phrases:[
      {quote:line('she whispered all to herself','她轻声对自己说'),
       reason:t('Bobbie keeps her praise private. That supports the idea that she sometimes holds feelings back.','鲍比只对自己说了这番赞美。看来，她有时会把感情藏在心里。'),
       peer:t('I hear tenderness in the whisper. Maybe she wants to give Mother some privacy.','我听出了温柔。也许她想让妈妈独自静一静。'),
       ask:t('How could we tell care for Mother from a habit of hiding feelings?','怎样分辨她是在体贴妈妈，还是习惯把感情藏起来？')},
      {quote:line('how brave you are!','你真勇敢啊！'),
       reason:t('Bobbie admires Mother’s effort to laugh. That gives us a clue about what she calls courage.','鲍比佩服妈妈还能笑出来。在她看来，难过时能笑出来也是一种勇气。'),
       peer:t('Bobbie calls Mother brave. I would wait for Bobbie’s own actions before calling her brave too.','鲍比说妈妈勇敢。我想先看看鲍比自己的行动，再判断她是否勇敢。'),
       ask:t('How do Bobbie’s later actions compare with Mother’s laugh?','鲍比后来的行动和妈妈的笑有什么异同？')}
    ],
    bridge:t('At the landslide, look for something Bobbie does herself. Try Lin’s idea against that action.','读到塌方时，找出鲍比自己的一个动作。看看小林的解释还说不说得通。')
  },
  {
    name:t('Chapter 6','第六章'),stop:t('Red flags','小红旗'),
    title:t('Chapter 6 · The warning','第六章 · 发出警告'),
    moment:t('The train rushes closer. Her hands stop shaking.','火车越来越近。她的手却不抖了。'),
    excerpt:t('Her hands grew very cold and trembled so that she could hardly hold the flag. … Bobbie jumped forward and caught it up, and waved it; her hands did not tremble now.','她的双手冰凉，颤抖得几乎握不住旗子。……鲍比跳上前，捡起旗子挥动起来。她的手现在不抖了。'),
    scene:t('A landslide blocks the railway. The children wave red flags to warn a train. Bobbie imagines a crash. Her hands shake. She grabs a fallen flag and waves it. She still doubts it will work. The train stops.','塌方堵住了铁路。孩子们挥舞红旗，提醒来车。鲍比想到列车撞上土堆的情景，手直发抖。她捡起倒下的旗子挥了起来。她仍担心这没用。火车停了。'),
    prompt:t('Compare what Bobbie’s hands do before and after the flag falls. Which word tells you when the change happens?','比较旗子倒下前后鲍比的手有什么变化。哪个词标出了变化的时刻？'),
    phrases:[
      {quote:line('trembled','颤抖'),
       reason:t('Her fear seems visible in her hands. That challenges the word “always” if we claim she always hides emotion.','从手的颤抖，我们能读出害怕。说她“总是”藏住感情，就有点说不通了。'),
       peer:t('Her hands feel cold. Shaking alone might have more than one cause.','她的手都凉了。光凭发抖，也许能想出好几种原因。'),
       ask:t('What do her thoughts about a crash add to the detail about her hands?','联系她想到的火车撞上土堆的情景，怎样理解她的手在发抖？')},
      {quote:line('did not tremble now','现在不抖了'),
       reason:t('“Now” gives us a turning point, a moment when something changes. Her hands steady as she acts.','“现在”点出了转折点，也就是变化发生的时刻。她挥动捡起的旗子时，手已经稳了。'),
       peer:t('I think her fear has passed. Her hands are steady as she waves the fallen flag.','我觉得她已经不怕了。她挥动捡起的旗子时，手已经稳住了。'),
       ask:t('How does her doubt that the train will stop affect your reading of “now”?','她仍担心火车不会停。这个细节怎样影响你对“现在”的理解？')}
    ],
    bridge:t('At the station, compare what her voice gives away with what she tries to hide later.','到站台后，听听她的喊声。再看她后来想藏住什么。')
  },
  {
    name:t('Chapter 14','第十四章'),stop:t('Homecoming','团聚'),
    title:t('Chapter 14 · Father returns','第十四章 · 爸爸回来了'),
    moment:t('“Oh! my Daddy, my Daddy!”','“啊！爸爸，我的爸爸！”'),
    excerpt:t('“Oh! my Daddy, my Daddy!” … And now I see them crossing the field. Bobbie goes into the house, trying to keep her eyes from speaking before her lips have found the right words to “tell Mother quite quietly” that the sorrow and the struggle and the parting are over and done, and that Father has come home.','“啊！爸爸，我的爸爸！”……现在我看见他们穿过田野。鲍比走进屋，努力不让眼睛先开口。她得先想好怎么“轻声告诉妈妈”，悲伤、挣扎和别离都结束了，爸爸回家了。'),
    scene:t('Father has been cleared of wrongdoing. He steps off the train. Bobbie cries out and clings to him. He asks her to break the news gently to Mother. She tries to find the words.','爸爸洗清了冤屈。他走下火车。鲍比大叫一声，紧紧抱住他。爸爸请她轻声告诉妈妈这个好消息。进屋时，她努力想好该怎么说。'),
    prompt:t('Listen for the repeated word at the station. Then notice what her eyes might reveal at home.','听听她在站台上重复了哪个词。再看她回家时，眼神可能泄露什么。'),
    phrases:[
      {quote:line('Oh! my Daddy, my Daddy!','啊！爸爸，我的爸爸！'),
       reason:t('Repeating “Daddy” lets everyone hear her joy. One clear exception is enough to challenge “always.”','她连喊两声爸爸，旁人也听得出她的喜悦。一个明确的例外就能推翻“总是”。'),
       peer:t('This sounds like relief to me. Perhaps her courage matters most when someone needs her help.','我听出她松了一口气。也许别人需要帮助时，才最能看出她的勇气。'),
       ask:t('How might joy at the station and fear by the tracks fit the same reading?','站台上的喜悦和铁道旁的恐惧，怎样放在一起理解？')},
      {quote:line('keep her eyes from speaking','不让眼睛先开口'),
       reason:t('Eyes cannot literally speak. Her expression could give away the news before she finds gentle words.','眼睛不会真的说话。她还没想好怎么温和地开口，神情就可能泄露消息。'),
       peer:t('Father asked her to be gentle. Maybe she is following his request this time.','爸爸请她轻声告诉妈妈。这一次，也许她只是在照爸爸的嘱咐做。'),
       ask:t('How does the private whisper in Chapter 1 help us weigh Father’s influence here?','联系第一章的低语，怎样判断爸爸的嘱咐对她有多大影响？')}
    ]
  }
];
const initial=t('Bobbie always hides her feelings.','鲍比总是把感情藏在心里。');
const better=t('Bobbie can act while afraid. Sometimes she holds feelings back to help someone else.','鲍比即使害怕，也能行动。有时她会为了照顾别人，暂时收住感情。');
const before=t('Her private whisper in Chapter 1 fits this idea. But “always” makes a claim about every scene.','第一章的低语符合这个看法。但“总是”意味着每一处都得说得通。');
const after=t('In Chapter 6 her hands steady as she waves. She still doubts the warning will work. In Chapter 14 she cries out to Father but chooses her words for Mother. That cry made me change “always” to “sometimes.”','第六章里，她挥旗时手稳了，心里却还没底。第十四章里，她见到爸爸就喊出了声。面对妈妈，她又斟酌起用词。那声呼喊让我把“总是”改成“有时”。');
const labels={
  page:t('Understanding Bobbie Across Three Chapters','读三章《铁路边的孩子们》来认识鲍比'),
  credit:t('Oakworth Station · Steve Daniels, 2011 · Wikimedia Commons · CC BY-SA 2.0','奥克沃思站 · 史蒂夫·丹尼尔斯摄，2011 年 · 维基共享资源 · CC BY-SA 2.0'),
  alignment:t('Grade 7 ELA · Sustained discussion with evidence. Chinese language arts · Whole-book reading and discussion.','美国七年级英语 · 用证据展开持续讨论。语文 2022 年课标 · 整本书阅读与交流。'),
  pause:t('Ⅱ Pause','Ⅱ 暂停'),play:t('▶ Play','▶ 播放'),
  pin:t('Reading tip','读法提示'),
  pinned:t('Pinned','已选中'),read:t('▶ English clip','▶ 英语片段'),stop:t('■ Stop clip','■ 停止播放'),
  show:t('Read reply','查看回应'),hide:t('Hide reply','收起回应'),
  try:t('Include a sample question','加入示范追问'),clear:t('Remove example','移除示范'),
  sample:t('Sample follow-up','示范追问'),missing:t('Add your starting idea in the notebook.','可在笔记中写下最初的推断。'),
  resume:t('▶ Resume','▶ 继续'),
  next:t('Continue to','接着读'),finish:t('Compare my notes on the three chapters →','对照三章笔记 →'),
  confidence:t('Confidence','把握程度'),empty:t('No phrase yet','还没选引文'),
  met:t('Phrases saved','已选引文'),done:t('A phrase selected for each chapter','三章都选好了引文'),
  compare:t('Revise the example →','看看怎样修正 →'),back:t('← See the first idea','← 看最初的推断'),
  zoom:t('Find the basket · 2.5×','看花篮 · 放大 2.5 倍'),out:t('See the platform · 1×','看站台全景 · 原大'),
  near:t('At 2.5×, look just below the glass of the lamp. The flowers spill over the basket.','放大到 2.5 倍，可以看清玻璃灯下的花。'),
  wide:t('The lamps seem smaller toward the far end. The photo gives no exact distance.','远处的路灯看起来越来越小。照片无法给出准确距离。'),
  alt:t('Oakworth Station with flower baskets hanging from its lamps.','奥克沃思站的路灯下挂着花篮。'),
  peer:t('Lin','小林'),me:t('My follow-up','我的追问'),myNote:t('My note','我的批注'),
  myReply:t('My reply','我的回应'),myDraft:t('Revised inference','修正后的推断'),
  first:t('First inference','最初的推断'),book:t('The Railway Children · E. Nesbit','《铁路边的孩子们》· 伊迪丝·内斯比特')
};
const join=(a,b)=>a+' · '+b;
const at=(c,term)=>join(L(c.name),L(term));
// All authored text variants can be collected without running the tour or typing notes.
for(const lang of ['en','zh']) for(const c of chapters){
  for(const term of [labels.pinned,labels.confidence]){
    texts.push([join(c.name[lang],term[lang]),lang]);
  }
  texts.push([labels.next[lang]+' · '+c.name[lang]+' →',lang]);
}
const illustrations=[
 '<path d="M9 17h46v36H9z" fill="#ae613a"/><rect x="7" y="14" width="50" height="35" rx="5" fill="#e2a45d"/><path d="M24 14V8h16v6M7 29h50M18 15v34m28-34v34" fill="none" stroke="#774433" stroke-width="4"/><rect x="28" y="26" width="8" height="9" rx="2" fill="#fff2ae"/>',
 '<path d="M19 55 43 7M45 55 21 7" stroke="currentColor" stroke-width="3"/><path d="M42 8Q30 1 24 11L12 8l9 18q8-7 14-4M22 8q11-5 17 3l15-4-8 19q-6-7-17-4" fill="#ee6048" stroke="#bd3d32"/><path d="M22 8 30 22" stroke="#982924" stroke-width="2"/>',
 '<path d="M12 28h40v26H12z" fill="#edb477"/><path d="M7 29 32 7l25 22Z" fill="#bb4938"/><path fill="#774534" d="M35 35h11v19H35zM17 35h12v12H17z"/><path stroke="#ffe788" stroke-width="3" d="M18 37h10m-10 6h10"/><path d="M43 9v10l6 6V9" fill="#c36a46"/>'
];
const button=(action,host)=>{
  const b=document.createElement('button');
  b.type='button'; b.addEventListener('click',action); host.append(b);return b;
};
const put=(id,value)=>{$(id).textContent=L(value)};
const pressed=(b,value)=>b.setAttribute('aria-pressed',String(value));
const fresh=()=>({
  i:0,claim:null,revised:false,respond:1,draft:'',zoom:false,
  notes:chapters.map(c=>({
    pin:null,confidence:3,note:'',open:false,seen:false,
    threads:c.phrases.map(()=>({ask:'',example:false,answer:''}))
  }))
});
let state=fresh(), backup=null, timer=null, rolling=false;
const current=()=>state.notes[state.i];
const selected=i=>chapters[i].phrases[state.notes[i].pin ?? 0];
const discussion=i=>state.notes[i].threads[state.notes[i].pin ?? 0];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const audio=$('voice');
const windows=[],pins=[],partners=[],ledger=[];
const claim=()=>state.claim??L(initial);
function setup(){
  chapters.forEach((c,i)=>{
    const win=button(()=>visit(i),$('windows'));
    win.innerHTML='<svg viewBox="0 0 64 64" aria-hidden="true">'+illustrations[i]+'</svg><span></span><b></b>';
    windows.push(win);
    const cell=document.createElement('div');
    $('ledger').append(cell);
    const link=button(()=>go(i),cell);
    const value=document.createElement('strong');
    value.dataset.noread='';value.style.display='block';
    const quote=document.createElement('p');quote.className='line';
    const note=document.createElement('p');note.dataset.noread='';
    const slider=$('confidence').cloneNode(false);
    slider.id='confidence-'+i;
    bindRating(slider,()=>i);
    cell.append(slider,value,quote,note);
    ledger.push({link,value,quote,note,slider});
    partners.push(button(()=>{state.respond=i;renderWriter()},$('partners')));
  });
  for(let p=0;p<2;p++){
    pins.push(button(()=>{
      const n=current();
      n.pin=n.pin===p?null:p;
      n.open=n.pin!==null;
      n.seen=n.open;
      if(n.open) state.respond=state.i;
      $('saveStatus').hidden=true;
      render();
    },$('phrases')));
  }
}
function showClaim(){
  $('first').toggleAttribute('data-noread',state.claim!==null && !!state.claim.trim());
  put('first',claim().trim()?claim():labels.missing);
}
function renderLedger(){
  const count=state.notes.filter(n=>n.pin!==null).length;
  $('count').textContent=count===3?'★ '+L(labels.done):L(labels.met)+' '+count+' / 3';
  showClaim();
  const points=state.notes.map((n,i)=>{
    const row=ledger[i], c=chapters[i];
    row.link.textContent=L(c.name);
    row.slider.setAttribute('aria-label',at(c,labels.confidence));
    row.slider.value=n.confidence;
    row.value.textContent=n.confidence+' / 5';
    row.slider.setAttribute('aria-valuetext',row.value.textContent);
    row.link.setAttribute('aria-current',String(state.i===i));
    row.quote.textContent=L(n.pin===null?labels.empty:selected(i).quote);
    row.note.textContent=n.note;
    const x=50+i*100,y=86-n.confidence*15;
    return {x,y};
  });
  $('trace').setAttribute('points',points.map(p=>p.x+','+p.y).join(' '));
  $('dots').innerHTML=points.map(({x,y},i)=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="'+(state.i===i?'var(--rust)':'var(--surface)')+'" stroke="currentColor" stroke-width="2"/>').join('');
}
function renderWriter(){
  put('model',state.revised?better:initial);
  put('why',state.revised?after:before);
  put('revise',state.revised?labels.back:labels.compare);
  partners.forEach((b,i)=>{b.textContent=L(chapters[i].name);pressed(b,state.respond===i)});
  const i=state.respond,d=discussion(i);
  put('sourceQuote',selected(i).quote);
  put('alternative',selected(i).peer);
  $('answer').value=d.answer;
  showFollowup();
}
function showFollowup(){
  const i=state.respond,d=discussion(i);
  const lines=[];
  if(d.ask)lines.push(join(L(labels.me),d.ask));
  if(d.example)lines.push(join(L(labels.sample),L(selected(i).ask)));
  $('followup').hidden=!lines.length;
  $('followup').textContent=lines.join('\n');
}
function renderZoom(){
  $('frame').classList.toggle('zoomed',state.zoom);
  put('viewText',state.zoom?labels.near:labels.wide);
  put('zoom',state.zoom?labels.out:labels.zoom);
  $('photo').alt=L(labels.alt);
}
function renderCarry(){
  const i=state.i-1, box=$('carried');
  box.replaceChildren();
  const n=state.notes[i];
  $('carry').hidden=!n || !(n.seen || n.pin!==null || n.note);
  if($('carry').hidden)return;
  const add=(s,personal=false)=>{
    const p=document.createElement('p');
    if(personal)p.dataset.noread='';
    p.textContent=L(s);box.append(p);
  };
  const c=chapters[i];
  add(c.name);
  if(n.pin!==null || n.seen)add(selected(i).quote);
  if(n.note){add(labels.myNote);add(n.note,true)}
  if(n.seen){
    const d=discussion(i);
    add(labels.peer);add(selected(i).peer);
    if(d.ask){add(labels.me);add(d.ask,true)}
    if(d.example){add(labels.sample);add(selected(i).ask)}
    if(d.answer){add(labels.myReply);add(d.answer,true)}
  }
  add(c.bridge);
}
function renderAsk(){
  const d=discussion(state.i);
  put('suggest',d.example?labels.clear:labels.try);
  $('suggest').setAttribute('aria-expanded',String(d.example));
  $('sample').hidden=!d.example;
  put('sample',selected(state.i).ask);
  showFollowup();
}
function renderPartner(){
  const n=current();
  put('reveal',n.open?labels.hide:labels.show);
  $('reveal').setAttribute('aria-expanded',n.open);
  $('dialog').hidden=!n.open;
  $('replyQuote').hidden=$('reply').hidden=!n.open;
  put('replyQuote',selected(state.i).quote);
  put('reply',n.open?selected(state.i).peer:'');
  renderAsk();
}
// A native range updates on pointerdown. Restore its prior value on cancellation.
let drag=null;
function cancelRating(){
  if(!drag)return;
  const {note,start}=drag;
  drag=null;
  note.confidence=start;
  renderRating();
}
function bindRating(slider,index){
  slider.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    cancelRating();
    const note=state.notes[index()];
    drag={id:e.pointerId,note,start:note.confidence};
  });
  slider.oninput=()=>{
    state.notes[index()].confidence=Number(slider.value);
    renderRating();
    $('saveStatus').hidden=true;
  };
}
function renderRating(){
  const n=current();
  $('confidence').value=n.confidence;
  $('rating').textContent=n.confidence+' / 5';
  $('confidence').setAttribute('aria-valuetext',n.confidence+' / 5');
  renderLedger();
}
function render(){
  const i=state.i,c=chapters[i],n=current();

  $('scene').setAttribute('aria-live',rolling?'off':'polite');
  $('railway').dataset.stop=i;
  put('stamp',c.title);put('moment',c.moment);
  windows.forEach((b,j)=>{
    const a=chapters[j],marked=state.notes[j].pin!==null;
    b.querySelector('span').textContent=L(a.name);
    b.querySelector('b').textContent=L(a.stop);
    b.classList.toggle('marked',marked);
    b.setAttribute('aria-label',join(L(a.title),L(a.stop))+(marked?' · '+L(labels.pinned):''));
    pressed(b,i===j);
  });
  put('scene',c.title);put('context',c.scene);put('excerpt',c.excerpt);
  $('safety').hidden=i!==1;
  pins.forEach((b,j)=>{b.textContent=L(c.phrases[j].quote);pressed(b,n.pin===j)});
  put('pinTitle',n.pin===null?labels.pin:at(c,labels.pinned));
  put('reason',n.pin===null?c.prompt:selected(i).reason);
  put('confLabel',at(c,labels.confidence));
  put('listen',audio.paused?labels.read:labels.stop);
  renderPlay();
  put('next',i===2?labels.finish:join(L(labels.next),L(chapters[i+1].name))+' →');
  $('claim').value=claim();
  $('note').value=n.note;
  $('ask').value=discussion(i).ask;
  $('draft').value=state.draft;
  $('undo').hidden=!backup;
  renderPartner();renderCarry();renderRating();renderWriter();renderZoom();
}
let clipRequest=0;
function stopClip(){
  clipRequest++;
  audio.pause();
  if(audio.currentTime)audio.currentTime=0;
  put('listen',labels.read);
  $('audioIssue').hidden=true;
}
function motionPaused(value){
  const stage=$('railway').querySelector('.panorama');
  for(const a of stage.getAnimations?.({subtree:true})??[]){
    if(a.transitionProperty) value?a.pause():a.play();
  }
}
const dwell=5400;
let remaining=null,deadline=0;
function renderPlay(){
  put('play',rolling?labels.pause:remaining===null?labels.play:labels.resume);
}
function pause(){
  if(rolling)remaining=Math.max(0,deadline-performance.now());
  clearTimeout(timer);rolling=false;
  $('railway').classList.remove('rolling');
  $('scene').setAttribute('aria-live','polite');
  motionPaused(true);
  renderPlay();
}
function visit(i){
  cancelRating();
  pause();stopClip();remaining=null;
  $('railway').classList.remove('approach');
  state.i=i;render();
  motionPaused(false);
}
function go(i){
  visit(i);
  $('scene').focus({preventScroll:true});
  $('desk').scrollIntoView({block:'start'});
}
function schedule(ms){
  deadline=performance.now()+ms;
  timer=setTimeout(()=>{
    if(!rolling)return;
    $('railway').classList.remove('approach');
    if(state.i===chapters.length-1){
      pause();remaining=null;renderPlay();return;
    }
    state.i++;render();schedule(dwell);
  },ms);
}
function tour(replay=false){
  const stage=$('railway');
  const resume=!replay && remaining!==null;
  const wait=resume?remaining:dwell;
  if(replay || (!resume && state.i===2))visit(0);
  stopClip();rolling=true;remaining=null;
  if(!resume && state.i===0){
    stage.classList.remove('approach');
    void stage.offsetWidth;
    stage.classList.add('approach');
  }
  motionPaused(false);
  stage.classList.add('rolling');
  render();schedule(wait);
}
function exportText(){
  const rows=[L(labels.book),L(labels.first),claim()];
  chapters.forEach((c,i)=>{
    const n=state.notes[i];
    rows.push('',L(c.title),L(n.pin===null?labels.empty:selected(i).quote),L(labels.confidence)+' '+n.confidence+' / 5',n.note);
    n.threads.forEach((d,p)=>{
      const item=c.phrases[p];
      if(!d.ask && !d.answer && !d.example && !(n.seen && (n.pin??0)===p))return;
      rows.push(join(L(c.name),L(item.quote)),L(labels.peer),L(item.peer));
      if(d.ask)rows.push(L(labels.me),d.ask);
      if(d.example)rows.push(L(labels.sample),L(item.ask));
      if(d.answer)rows.push(L(labels.myReply),d.answer);
    });
  });
  rows.push('',L(labels.myDraft),state.draft);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\uFEFF',rows.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  a.download=Lab.lang==='zh'?'铁路边的孩子们-阅读笔记.txt':'railway-reading-notes.txt';
  document.body.append(a);a.click();$('saveStatus').hidden=false;a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const questions=[
  {q:t('Which note lets another reader find and weigh the evidence?','哪条笔记方便书友找到证据并判断它的作用？'),
   options:[t('Chapter 6, before the train arrives. The word “trembled” suggests fear.','第六章，火车到来前。“颤抖”暗示她害怕。'),t('Somewhere near the middle she feels brave.','故事中间有一处，她觉得自己很勇敢。'),t('I marked a great sentence about hands.','有一句描写双手的句子很精彩，我画了线。')],
   explain:t('Give a chapter, a moment and a short quotation. Then explain what the words suggest.','写清章号和情境，引用关键词。再解释这些词说明了什么。')},
  {q:t('In Chapter 1, Bobbie admires Mother’s laugh. What can we infer most directly?','第一章中，鲍比佩服妈妈还能笑。最直接能推断出什么？'),
   options:[t('Bobbie sees courage in Mother’s effort.','鲍比从妈妈的努力中看到了勇气。'),t('Mother has forgotten all her worries.','妈妈忘记了所有烦恼。'),t('Bobbie laughs whenever she feels worried.','鲍比一担心就会笑。')],
   explain:t('Bobbie praises Mother privately. Her words reveal what she values. Her own actions need separate evidence.','鲍比私下称赞妈妈，表明了她看重什么。她自己怎样做，还要另找证据。')},
  {q:t('Lin says steady hands mean fear has passed. Which follow-up invites several readings?','小林说手稳了就说明不怕了。哪句追问能引出多种解释？'),
   options:[t('How does Bobbie’s doubt about stopping the train fit with those steady hands?','她的手稳了，心里却还担心火车不会停。这两点怎样放在一起理解？'),t('Do you agree that she was calm?','你同意她很冷静吗？'),t('Was the flag red?','旗子是红色的吗？')],
   explain:t('An open follow-up asks a reader to connect details. A yes or no cannot settle it.','开放式追问邀请对方联系细节来解释。只答“是”或“不是”还不够。')},
  {q:t('What does “now” add when Bobbie’s hands stop trembling?','写到鲍比的手不抖时，“现在”一词有何作用？'),
   options:[t('It sets this moment against her earlier shaking.','让人对照她先前发抖的样子。'),t('It proves that she will never feel afraid again.','证明她以后再也不会害怕。'),t('It gives the train’s exact arrival time.','给出火车到达的准确时刻。')],
   explain:t('The time word marks a change in her body. Her thoughts may still be unsettled.','这个时间词点明身体反应的变化。她的内心仍可能不安。')},
  {q:t('Which reply connects Lin’s idea about caring for Mother to a later chapter?','小林说鲍比体贴妈妈。哪句回应联系了后文？'),
   options:[t('Your idea about caring for Mother fits Chapter 14 too. Bobbie chooses her words carefully at home.','你说她体贴妈妈，第十四章也有线索。她进屋时还在斟酌怎么开口。'),t('I enjoyed Chapter 14 because it had a happy ending.','我喜欢第十四章，因为结局很圆满。'),t('I agree with everything you said earlier.','你先前说的我全都赞同。')],
   explain:t('Name the earlier idea and bring in a new detail. Others can then check the connection.','先点明原来的看法，再带入新细节。这样别人就能判断两者的联系。')},
  {q:t('Which detail most clearly challenges “Bobbie always hides her feelings”?','哪个细节最能质疑“鲍比总是藏住感情”？'),
   options:[t('She calls out to Father on the platform.','她在站台上大声喊爸爸。'),t('She whispers to herself before the move.','搬家前她轻声自语。'),t('She tries to keep her eyes from giving away the news.','她努力不让眼神泄露消息。')],
   explain:t('People hear her joy when she calls out to Father on the platform. That moment shows why “always” is too strong.','她在站台上大声喊爸爸，旁人听得出她的喜悦。这一处就能说明“总是”不准确。')},
  {q:t('Your confidence drops from 4 to 2. What belongs in the discussion?','你对原来推断的把握从四格降到两格。讨论时该补充什么？'),
   options:[t('The later detail that made the first idea harder to defend.','后文哪个细节让原来的看法难以成立。'),t('A claim that Bobbie became half as brave.','说鲍比只剩原来一半的勇气。'),t('A rule that everyone must lower their number.','规定每个人都要降低自己的数值。')],
   explain:t('Confidence belongs to the reader. The reason for the change is what others can discuss.','数字表示读者自己的把握。大家可以讨论的是改变看法的理由。')},
  {q:t('Which revision explains why a reading changed across chapters?','哪一句既修正了看法，又说明了跨章阅读带来的变化？'),
   options:[t('Her whisper suggested restraint. After the station cry, I think she holds back only sometimes.','低语让我觉得她很克制。读到站台上的喊声，我改成了“她有时会克制自己”。'),t('The family moves, a train stops and Father returns.','他们搬了家，火车停下，爸爸回来了。'),t('My new idea is better because I finished the book.','我读完了全书，所以新想法更好。')],
   explain:t('The revision keeps the early clue, weighs a challenge and changes the wording. A plot list leaves the reasoning out.','修正时保留早先的线索，考虑反例，再改措辞。单列情节还缺少推理。')}
].map(q=>({...q,answer:0}));
function bind(){
  $('play').onclick=()=>rolling?pause():tour();
  $('replay').onclick=()=>tour(true);
  $('reset').onclick=()=>{
    cancelRating();
    if(!backup || JSON.stringify(state)!==JSON.stringify(fresh()))backup=state;
    state=fresh();
    $('saveStatus').hidden=true;
    $('passage').open=false;
    visit(0);
  };
  $('undo').onclick=()=>{
    cancelRating();
    state=backup;backup=null;
    $('saveStatus').hidden=true;
    visit(state.i);$('reset').focus();
  };
  for(const event of ['pointerdown','focusin'])document.querySelector('main').addEventListener(event,()=>{if(rolling)pause()});
  $('windows').addEventListener('focusin',()=>{if(rolling)pause()});
  if('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting && rolling)pause();
  }).observe($('railway'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelRating();if(rolling)pause();stopClip()}});
  motion.addEventListener('change',()=>{if(motion.matches)pause()});
  document.querySelector('main').addEventListener('input',()=>{$('saveStatus').hidden=true});
  $('claim').oninput=e=>{state.claim=e.target.value;showClaim()};
  $('note').oninput=e=>{current().note=e.target.value;ledger[state.i].note.textContent=e.target.value};
  bindRating($('confidence'),()=>state.i);
  window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null},true);
  window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancelRating()},true);
  window.addEventListener('blur',cancelRating);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelRating()});
  $('reveal').onclick=()=>{current().open=!current().open;current().seen=true;renderPartner()};
  $('ask').oninput=e=>{discussion(state.i).ask=e.target.value;showFollowup()};
  $('suggest').onclick=()=>{
    const d=discussion(state.i);
    d.example=!d.example;
    $('saveStatus').hidden=true;
    renderAsk();
  };
  $('next').onclick=()=>{
    if(state.i<2) go(state.i+1);
    else { $('thread').scrollIntoView();$('thread').querySelector('h2').focus({preventScroll:true}) }
  };
  $('revise').onclick=()=>{state.revised=!state.revised;renderWriter()};
  $('answer').oninput=e=>{
    discussion(state.respond).answer=e.target.value;
    state.notes[state.respond].seen=true;
    if(state.respond===state.i-1)renderCarry();
  };
  $('draft').oninput=e=>state.draft=e.target.value;
  $('save').onclick=exportText;
  $('zoom').onclick=()=>{state.zoom=!state.zoom;renderZoom()};
  function noImage(){
    $('photoIssue').hidden=false;
    $('frame').hidden=true;$('zoom').hidden=true;$('viewText').hidden=true;
  }
  $('photo').onerror=noImage;
  if($('photo').complete && !$('photo').naturalWidth) noImage();
  $('listen').onclick=async()=>{
    if(rolling)pause();
    if(!audio.paused){stopClip();return}
    const request=++clipRequest;
    Lab.stopSpeech();
    $('audioIssue').hidden=true;
    audio.src='long-text-discussion-thread/chapter-'+[1,6,14][state.i]+'.mp3';
    try {await audio.play()}
    catch(e){if(request===clipRequest && e.name!=='AbortError')unavailable()}
  };
  audio.onplaying=()=>put('listen',labels.stop);
  audio.onpause=()=>put('listen',labels.read);
  function unavailable(){
    $('audioIssue').hidden=false;
    $('passage').open=true;
    put('listen',labels.read);
  }
  audio.onerror=()=>{if(audio.error)unavailable()};
}
Lab.ready(()=>{
  const staticTexts=[['CC BY-SA 2.0','en']];
  document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>{
    staticTexts.push([el.dataset.en??el.textContent,'en'],[el.dataset.zh,'zh']);
  });
  document.querySelectorAll('[data-zh-placeholder]').forEach(el=>{
    staticTexts.push([el.dataset.enPh??el.placeholder,'en'],[el.dataset.zhPlaceholder,'zh']);
  });
  const bank=questions.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(v=>[[v.en,'en'],[v.zh,'zh']]);
  for(const lang of ['en','zh']){
    for(const key of ['right','nextQ','again'])texts.push([Lab.UI[key][lang],lang]);
    for(const q of questions)bank.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
    for(const c of chapters){
      for(const suffix of ['', ' · '+labels.pinned[lang]]){
        texts.push([join(c.title[lang],c.stop[lang])+suffix,lang]);
      }
    }
  }
  Lab.readAll(()=>[...texts,...staticTexts]);
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(bank);
  setup();bind();
  const quiz=$('quiz');
  Lab.quiz(quiz,questions,{count:questions.length});
  quiz.querySelector('.feedback').setAttribute('role','status');
  quiz.querySelector('.explain').setAttribute('aria-live','polite');
  const question=quiz.querySelector('.qtext');
  question.tabIndex=-1;
  quiz.querySelector('.qnext').addEventListener('click',()=>question.focus());
  quiz.querySelector('.opts').addEventListener('click',e=>{
    if(e.target.closest('.opt') && e.detail===0)quiz.querySelector('.qnext').focus();
  });
  Lab.onLang(()=>{
    stopClip();
    cancelRating();
    const standard=document.querySelector('.lab-footer p');
    if(standard)standard.textContent=L(labels.alignment);
    document.title=L(labels.page)+' · '+L(Lab.UI.home);
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    render();
  });
  if(!motion.matches && !location.hash){
    tour();
  }
});
})();
