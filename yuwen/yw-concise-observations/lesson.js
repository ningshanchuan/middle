(() => {
'use strict';
const $ = id => document.getElementById(id);
const pool = [];
function t(en,zh){const pair={en,zh}; pool.push(pair); return pair}
const L = pair => Lab.L(pair);
const chinese = () => Lab.lang === 'zh';
const set = (id,pair) => {$(id).textContent=L(pair)};
const countHan = s => (s.match(/\p{Script=Han}/gu)||[]).length;
const countWords = s => (s.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.min(1,Math.max(0,x));
const ease = x => (1-Math.cos(Math.PI*clamp(x)))/2;

// All artwork is vector geometry. Each flower pivots around its own calyx.
function branch(id) {
  const fill = name => 'url(#'+id+name+')';
  const foliage = (x,y,r,s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M0 0 Q26 -61 101 -43 Q60 10 0 0" fill="${fill('leaf')}"/>
    <path d="M0 0 Q44 -28 98 -43 M27 -15l15 -18 M41 -22l22 1 M56 -28l13 -12" fill="none" stroke="#c6dfab" stroke-opacity=".6" stroke-width="1.8"/></g>`;
  const wings = dir => `<g transform="scale(${dir} 1)">
    <g class="wing">
      <path d="M0 0 C-31 -4 -54 -51 -32 -85 Q-15 -110 -2 -94 C-12 -60 12 -36 0 0" fill="${fill('rose')}" stroke="#ffd4d5" stroke-width="1.4"/>
      <path d="M-2 -5 Q-34 -49 -15 -88 M-6 -6 Q-44 -57 -26 -83 M-6 -10 Q-26 -56 -19 -69" stroke="#ac325f" opacity=".33" stroke-width="1.25" fill="none"/>
      <path d="M-2 -2 Q-56 -27 -38 -70 Q-12 -60 -2 -2" fill="${fill('blush')}"/>
      <path d="M-5 -4 Q-42 -42 -36 -65" stroke="#eb8a97" stroke-width="2" fill="none"/>
    </g></g>`;
  const bud = (x,y,r,s,position) => `<g class="${position}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <circle class="glow" cy="-69" r="110" fill="${fill('aura')}"/>
    <path d="M0 0 Q-36 -65 -7 -98 L6 -98 Q34 -70 0 0" fill="${fill('rose')}"/>
    <g class="heart">
      <path d="M0 0 Q-50 -65 -6 -101 Q0 -96 5 -102 Q49 -74 0 0" fill="${fill('core')}"/>
      ${[-2,-1,0,1,2].map(n=>`<path d="M0 -12 Q${n*3} -53 ${n*6} ${-88+3*Math.abs(n)}" fill="none" stroke="#ffd67b" stroke-width="2"/><ellipse cx="${n*6}" cy="${-88+3*Math.abs(n)}" rx="2.8" ry="5" fill="#fff7ac"/>`).join('')}
    </g>
    ${wings(1)}${wings(-1)}
    <path class="glint" fill="#fffaca" d="M0 -120 Q1 -101 13 -100 Q1 -99 0 -83 Q-1 -99 -13 -100 Q-1 -101 0 -120Z"/>
    <path d="M0 5 Q-24 -1 -29 -32 Q-20 -17 -7 -16 L-2 -33 L9 -14 Q22 -21 28 -29 Q21 1 0 5" fill="${fill('cup')}"/>
    <path d="M1 1L-2 -25 M-1 1L-23 -24" stroke="#fec3ac" stroke-width="1.4" opacity=".65"/>
    <ellipse cx="-30" cy="-47" rx="4" ry="6" fill="#fff" opacity=".7"/>
  </g>`;
  return `<svg viewBox="0 0 540 288" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}sky" x2=".9" y2="1"><stop stop-color="#0c3040"/><stop offset=".52" stop-color="#195457"/><stop offset="1" stop-color="#49776c"/></linearGradient>
    <radialGradient id="${id}light"><stop stop-color="#fff2c4" stop-opacity=".8"/><stop offset="1" stop-color="#ffd4a3" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}aura"><stop stop-color="#ffd76c" stop-opacity=".8"/><stop offset="1" stop-color="#ffca48" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}wood" x1="0" y1=".25" x2=".3" y2=".8"><stop stop-color="#b68760"/><stop offset=".4" stop-color="#543e40"/><stop offset="1" stop-color="#251e30"/></linearGradient>
    <linearGradient id="${id}rose" x2=".18" y2="1"><stop stop-color="#fff8ec"/><stop offset=".33" stop-color="#ffc5ce"/><stop offset="1" stop-color="#c63267"/></linearGradient>
    <linearGradient id="${id}blush" x2=".8" y2=".7"><stop stop-color="#ffecdc"/><stop offset="1" stop-color="#ed7294"/></linearGradient>
    <linearGradient id="${id}core" x2="0" y2="1"><stop stop-color="#fffce3"/><stop offset=".28" stop-color="#efaf38"/><stop offset="1" stop-color="#b83154"/></linearGradient>
    <linearGradient id="${id}leaf" x2=".72" y2=".8"><stop stop-color="#e0e299"/><stop offset=".62" stop-color="#6d9969"/><stop offset="1" stop-color="#1e5351"/></linearGradient>
    <linearGradient id="${id}cup"><stop stop-color="#93b46c"/><stop offset="1" stop-color="#632843"/></linearGradient>
  </defs>
  <path fill="${fill('sky')}" d="M0 0H540V288H0Z"/>
  <circle cx="457" cy="42" r="196" fill="${fill('light')}" opacity=".58"/>
  <circle cx="457" cy="42" r="26" fill="#fff2c9" opacity=".87"/>
  <g opacity=".28" fill="#b4e4ce">${Array.from({length:21},(_,i)=>`<circle cx="${i*197%540}" cy="${i*i*121%286}" r="${i%4*6+4}" opacity="${.14+i%5*.09}"/>`).join('')}</g>
  <g fill="none" stroke="#0b343c" opacity=".4"><path d="M-16 31Q72 55 128 -24 M363 318 Q450 225 566 203" stroke-width="13"/>
  <path d="M464 244Q479 137 580 99M64 33L84 -8" stroke-width="5"/></g>
  <g fill="#fff6b5">${Array.from({length:25},(_,i)=>`<circle cx="${(11+i*147)%540}" cy="${(66+i*i*17)%288}" r="${.75+i%3*.43}" opacity="${.24+i%5*.12}"/>`).join('')}</g>
  <path d="M-22 297 Q55 253 145 242 C250 225 336 177 554 173 L556 178 Q358 187 209 250 Q61 279 12 329Z" fill="${fill('wood')}"/>
  <path d="M-10 293 Q64 252 145 243 C250 226 336 178 550 174" fill="none" stroke="#daaf75" stroke-width="3"/>
  <path d="M173 244 Q151 229 130 184 M246 223 Q256 181 268 147 M357 198 Q394 189 410 151" fill="none" stroke="#613843" stroke-width="9"/>
  <path d="M171 244 Q149 229 128 184 M244 223 Q254 181 266 147 M355 196 Q392 187 408 151" fill="none" stroke="#e3ae74" stroke-width="3"/>
  ${foliage(156,223,221,.83)}${foliage(170,238,-26,.75)}${foliage(247,221,200,.72)}${foliage(263,178,-9,.8)}${foliage(392,182,36,.78)}${foliage(396,184,1,1)}
  ${foliage(142,256,168,1)}${foliage(286,213,58,1.1)}${foliage(289,211,90,.9)}
  ${bud(131,186,-19,1.08,'left')}${bud(268,149,7,1.12,'middle')}${bud(409,155,19,.89,'right')}
  ${id.startsWith('lane')?`<g class="light" opacity="0"><circle r="34" fill="${fill('aura')}"/><circle r="5" fill="#fff7c6"/></g>`:''}
  </svg>`;
}
function openBuds(node,a,b){
  if(node.style.getPropertyValue('--one')===String(a)&&node.style.getPropertyValue('--two')===String(b))return;
  node.style.setProperty('--left',(-9*a)+'deg');
  node.style.setProperty('--middle',(-9*b)+'deg');
  node.style.setProperty('--one',a);
  node.style.setProperty('--two',b);
}

const first = t('First draft','初稿'), second = t('Tighter edit','改稿');
const date = t('March 16.','三月十六日，');
const arrival = t('I went to the window.','我走到窗前，');
const look = t('I looked closely at three buds.','仔细看了看三枚花苞。');
const again = t('Here is what I saw.','我看到的情况是这样的。');
const left = t('The left bud opened slightly.','左边那枚花苞微微张开。');
const mid = t('Then the middle bud opened slightly.','接着，中间那枚也微微张开。');
const readings = [[date,arrival,look,again,left,mid],[date,left,mid]];
const pacing = t('The model skips 16 words at 2.5 words per second. It ignores punctuation and pauses. Listening pauses the animation because voices read at different speeds.',
  '改稿少读了二十四个字。按每秒五个汉字计算，忽略标点和停顿。实际语速因人而异，听读时动画暂停。');
const seekName=t('Reading progress in seconds','朗读进度（秒）');
const noVoice=t('Audio is unavailable. You can still compare both texts.','暂时没有可用的语音。仍可对照阅读两版文字。');
const join = (list,lang=Lab.lang) => list.map(o=>o[lang]).join(lang==='zh'?'':' ');
const playName=t('Play','播放'), pauseName=t('Pause','暂停'), hear=t('Listen','听读'), stop=t('Stop audio','停止朗读');
const before=t('Three closed buds.','三枚花苞紧闭。'), one=t('Only the left bud has opened slightly.','只有左边那枚微微张开。'),two=t('Left and middle buds slightly open. Right bud closed.','左边和中间的花苞微微张开，右边那枚仍紧闭。');
let tracks, duration, elapsed=0, playing=false, frame=0, last, voice=null, audioTimer;
function restoreVoice(){
  clearInterval(audioTimer);
  if(voice){
    voice.textContent=voice.dataset.idle;
    if(voice.dataset.label)voice.setAttribute('aria-label',voice.dataset.label);
    voice=null;
  }
}
function silence(){
  restoreVoice();
  $('audio-msg').hidden=$('edit-audio').hidden=true;
  Lab.stopSpeech();
}
function say(btn,s,lang=Lab.lang){
  const cancel=voice===btn;
  silence();
  if(cancel)return;
  pause();
  const notice=btn.closest('#studio')?$('edit-audio'):$('audio-msg');
  function finish(ok){
    if(voice!==btn)return;
    if(!ok){notice.textContent=L(noVoice);notice.hidden=false}
    restoreVoice();
  }
  voice=btn;btn.dataset.idle=btn.textContent;btn.textContent=L(stop);
  if(btn.hasAttribute('aria-label')){
    btn.dataset.label=btn.getAttribute('aria-label');btn.setAttribute('aria-label',L(stop));
  }
  audioTimer=setInterval(()=>{
    if(Lab.speaking())return;
    finish(Boolean(window.speechSynthesis||Lab.recordingUrl(s,lang)));
  },350);
  Lab.speak(s,{lang,onend:finish});
}
function timings(lang){
  const seconds = pair => lang==='zh'?countHan(pair.zh)/5:countWords(pair.en)/2.5;
  return readings.map(list=>{
    let sum=0;
    const ends=list.map(p=>sum=Math.round((sum+seconds(p))*10)/10);
    return {list,ends,hit:ends.at(-2),end:sum};
  });
}
const clueTime=(time,lang)=>lang==='zh'?'读完线索需 '+time.toFixed(1)+' 秒':'Clue at '+time.toFixed(1)+' s';
const gain=(pair,lang)=>{
  const diff=(pair[0].hit-pair[1].hit).toFixed(1);
  return lang==='zh'?'提前 '+diff+' 秒':diff+' s earlier';
};
function mount(){
  tracks=timings(Lab.lang);
  duration=tracks[0].end;
  $('seek').max=duration;
  $('seek').setAttribute('aria-label',L(seekName));
  $('twins').innerHTML=tracks.map(({list,hit},i)=>`<article class="track">
    <div class="scene">${branch('lane'+i)}
      <div class="badge">${L([first,second][i])}</div>
    </div>
    <div class="bar" aria-hidden="true"><i></i><b style="left:${100*hit/tracks[i].end}%"></b></div>
    <blockquote>${list.map(p=>`<span>${L(p)}</span>`).join(chinese()?'':' ')}</blockquote>
    <div class="row foot"><span class="hit">${clueTime(hit,Lab.lang)}</span>
    <button>${L(hear)}</button></div></article>`).join('');
  tracks.forEach((tr,i)=>{
    const el=$('twins').children[i];
    tr.scene=el.querySelector('.scene');tr.bar=el.querySelector('.bar i');
    tr.picture=tr.scene.querySelector('svg');
    tr.light=tr.scene.querySelector('.light');
    tr.picture.removeAttribute('aria-hidden');
    tr.picture.setAttribute('role','img');
    tr.spans=el.querySelectorAll('blockquote span');
    const btn=el.querySelector('button');
    btn.setAttribute('aria-label',L([first,second][i])+' · '+L(hear));
    btn.onclick=()=>{pause();say(btn,join(tr.list))};
  });
  $('gain').textContent=gain(tracks,Lab.lang);
  set('pace',pacing);
}
function paint(){
  const clock=elapsed.toFixed(1)+' / '+duration.toFixed(1)+(chinese()?' 秒':' s');
  if($('clock').textContent!==clock||+$('seek').value!==+elapsed.toFixed(1)){
    $('seek').value=elapsed.toFixed(1);
    $('clock').textContent=clock;
    $('seek').setAttribute('aria-valuetext',clock);
  }
  tracks.forEach(({scene,picture,light,bar,spans,ends,end,hit})=>{
    const amount=time=>motion.matches?Number(elapsed>=time):ease((elapsed-time+.75)/.75);
    const a=amount(hit),b=amount(end);
    openBuds(scene,a,b);
    // A point of light travels from the sun to each bud on the reading clock.
    if(motion.matches||elapsed>=end)light.setAttribute('opacity',0);
    else{
      const firstLeg=elapsed<=hit;
      const u=firstLeg?elapsed/hit:(elapsed-hit)/(end-hit);
      const x=firstLeg?457-361*u:96+186*u;
      const y=(firstLeg?42+42*u:84-46*u)-(firstLeg?42:30)*Math.sin(Math.PI*u);
      light.setAttribute('transform',`translate(${x} ${y})`);
      light.setAttribute('opacity',Math.min(1,6*u,6*(1-u)));
    }
    const label=L(b>0?two:a>0?one:before);
    if(picture.getAttribute('aria-label')!==label)picture.setAttribute('aria-label',label);
    bar.style.transform='scaleX('+clamp(elapsed/end)+')';
    spans.forEach((s,i)=>{
      s.classList.toggle('read',elapsed>=ends[i]);
      s.classList.toggle('now',(i===0||elapsed>ends[i-1])&&elapsed<=ends[i]);
    });
  });
}
function pause(){playing=false;cancelAnimationFrame(frame);set('play',playName)}
function tick(now){
  elapsed=Math.min(duration,elapsed+Math.max(0,now-last)/1000);last=now;paint();
  if(elapsed>=duration)pause();else frame=requestAnimationFrame(tick);
}
function run(){
  silence();pause();
  if(elapsed>=duration)elapsed=0;
  last=performance.now();playing=true;set('play',pauseName);paint();frame=requestAnimationFrame(tick);
}
$('play').onclick=()=>playing?pause():run();
$('replay').onclick=()=>{elapsed=0;run()};
function seek(v){pause();if(voice)silence();elapsed=v;paint()}
const slider=$('seek');
let drag=null;
slider.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0){drag={id:e.pointerId,start:elapsed};pause()}
});
function cancelSeek(){
  if(!drag)return;
  drag.cancelled=true;
  seek(drag.start);
}
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelSeek()});
window.addEventListener('pointercancel',e=>{
  if(drag?.id===e.pointerId){cancelSeek();drag=null}
},true);
window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null},true);
window.addEventListener('blur',()=>{cancelSeek();drag=null});
slider.oninput=e=>seek(drag?.cancelled?drag.start:+e.target.value);
$('freeze').onclick=()=>seek(tracks[1].hit);
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelSeek();drag=null;pause()}});
motion.addEventListener('change',()=>{pause();paint()});
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe($('twins'));

// Independent changes to the actual wording. The same text drives speech and counts.
const edits = [
  [t('Trim the window scene','删去窗前的动作'),t('Restore the window scene','恢复窗前的动作'),
   t('Walking to the window, standing by it and looking through the glass all delay the buds. Go straight to the branch.','走到窗前、站在窗边、透过玻璃，连写几步才写到花苞。直接写枝头就行。'),
   t('The window gives a viewpoint. Keep it for a personal story if that viewpoint matters.','窗前交代了观察位置。写个人经历时，如果位置重要，可以留下。')],
  [t('Cut the second count','删去重复的数量'),t('Restore the second count','恢复重复的数量'),
   t('“Three buds” already gives the total. The second count adds no new bud.','“三枚花苞”已经交代总数。再数一遍，数量并没有变。'),
   t('A recount could matter if the number changed. Here both counts give three.','如果数量有变，重数就有用。这里两次都是三枚。')],
  [t('Cut “changed”','删去“有了变化”一句'),t('Restore “changed”','恢复“有了变化”一句'),
   t('The verb “opened” shows the change. Now check what names the second bud.','“张开”已经写出变化。再看看，后一句有没有点明是哪一枚。'),
   t('This sentence introduces the middle bud, but “changed” leaves the reader waiting for a picture.','这句点明了中间那枚，可“有了变化”还没让读者看见变化。')],
  [t('Name the middle bud','把“它”换成“中间那枚”'),t('Use “it”','换回“它”'),
   t('A name points straight to the middle bud. A few extra characters can save a second reading.','写出“中间那枚”，读者一眼就能找到它。多写几个字，读者就不用回头找了。'),
   t('A pronoun saves space only when its meaning is clear. Look one sentence back.','代词能省字，前提是指代清楚。回看上一句，找找它指谁。')],
  [t('Trim the ending','精简结尾'),t('Restore the ending','恢复结尾'),
   t('“Stayed shut” already rules out opening. Keep “stayed” to show the contrast over time.','“紧闭”已说明没打开。“仍然”写出别的花苞变了，它却没变。'),
   t('Both phrases tell us the right bud is closed. The second adds emphasis, but no new detail.','两处都说右边那枚没开。后一句加强了语气，但没有增添细节。')],
  [t('Cut the first “slightly”','删去第一个“微微”'),t('Restore “slightly”','补回“微微”'),
   t('The left bud could now be open wide. The narrow gold line hints at size, but “slightly” states it.','现在看不出左边那枚张开了多少。“一线金黄”能暗示缝小，“微微”说得更清楚。'),
   t('The first “slightly” tells us how far the left bud opened.','第一个“微微”写清了左边那枚只开了一点。')],
  [t('Remove the date','删去日期'),t('Restore March 16','补回三月十六日'),
   t('Without a date, another observer cannot place this note in a series.','少了日期，后来的人就不知道该把它放在哪一天的记录里。'),
   t('The date anchors this visit. It need not be the first day of flowering.','日期说明这次观察在何时。至于哪天开始开花，还需要别的记录。')]
];
const modelMask=31, overMask=119;
const has=(n,i)=>Boolean(n & (1<<i));
function lines(n,lang){
  const [trim,count,cut,name,end,degree,day]=edits.map((_,i)=>has(n,i));
  if(lang==='zh')return [
    (day?'':'三月十六日早晨，')+(trim?'':'我来到窗前，站在窗边，透过窗户玻璃，仔仔细细地观察窗外的樱花。')+
      '枝头有三枚花苞'+(count?'。':'，数一数正好是三枚。'),
    '左边那枚先'+(degree?'':'微微')+'张开，露出一线金黄。',
    '过了一会儿，'+(cut?'':'中间那枚也有了变化。')+(name?'中间那枚':'它')+'也微微张开。',
    '右边那枚仍然紧闭'+(end?'。':'，一点儿也没有打开。')
  ];
  const intro=trim?'Three buds sat on the branch':'I went to the window and stood by it. Through the glass, I studied the cherry blossoms outside. Three buds sat on the branch';
  return [
    (day?'':'March 16, morning. ')+intro+(count?'.':'. I counted exactly three.'),
    'First, the left bud opened'+(degree?'':' slightly')+', revealing a thread of gold.',
    (cut?'A little later, ':'A little later, the middle bud changed too. ')+(name?(cut?'the':'The')+' middle bud':cut?'it':'It')+' also opened slightly.',
    'The right bud stayed shut.'+(end?'':' It did not open at all.')
  ];
}
const draftText=(n,lang)=>lines(n,lang).join(lang==='zh'?'':' ');
const introNote=t('Start with the window. Try cutting the actions that tell us where the writer stood.','从窗前的动作改起。试着删去交代观察者站在哪里的话。');
const shortNote=t('Restore March 16 and the first “slightly.” Then name the middle bud so readers can follow the sequence.','试着补回日期和第一个“微微”。再把“它”换成“中间那枚”，让读者看清先后。');
const modelNote=t('This version keeps a small pause between buds. Read it aloud and listen for the two matching verbs.','这版在两枚花苞之间留了一小段时间。读一读，听听两次“张开”的节奏。');
const notes=[
  t('“It” now seems to mean the left bud. Name the middle one.','“它”读起来像是左边那枚。写明“中间那枚”就清楚了。'),
  t('The observation has no date yet.','这份记录还缺日期。'),
  t('The degree of the first opening is unclear.','第一枚花苞张开的程度还不明确。'),
  t('The middle bud is named twice in succession. Trim the vague sentence.','两句连着点名“中间那枚”。可删掉只说“有了变化”的一句。'),
  t('The date, order and degree are clear. There’s still room to trim.','日期、先后和程度都清楚。还有可以压缩的地方。'),
  t('★ The date, order and small opening all survived the edit.','★ 日期、先后和微微张开的程度都留下了。')
];
const labels=[t('Show Chinese','看中文原文'),t('Show English','看英文译文')];
const missingLink=t('“It” has no clear link to the middle bud. Replace it with “the middle bud.”','“它”指的是哪枚还不清楚。换成“中间那枚”，读者才知道第二个动作是谁做的。');
const doubleName=t('Both sentences now name the middle bud. Cut the sentence that only says it changed.','两句都写了“中间那枚”。可以删掉只说“有了变化”的一句。');
const actions=[t('Show original','对照初稿'),t('Hide original','收起初稿')];
const hearEdit=t('Hear this edit','朗读改稿'),hearFirst=t('Hear original','朗读初稿');
const originalCount=countHan(draftText(0,'zh'));
// Replacing the pronoun before trimming anything can add three characters.
const meterMax=countHan(draftText(1<<3,'zh'));
$('length').parentElement.style.setProperty('--baseline',(100*originalCount/meterMax)+'%');
let mask=0, history=[],recent=-1, currentNote=introNote,other=false;
function renderEdit(){
  const number=countHan(draftText(mask,'zh'));
  $('count').textContent=number+' / '+originalCount+(chinese()?' 字':' Chinese characters');
  $('length').style.transform='scaleX('+number/meterMax+')';
  const current=other?(chinese()?'en':'zh'):Lab.lang;
  const focusLine=[0,0,2,2,3,1,0][recent];
  $('mobile-count').textContent=$('count').textContent;
  $('snippet').hidden=recent<0;
  $('snippet').lang=current;
  $('snippet').textContent=lines(mask,current)[focusLine]||'';
  $('draft').innerHTML='<p lang="'+current+'">'+lines(mask,current).map((s,i)=>i===focusLine?'<mark>'+s+'</mark>':s).join(current==='zh'?'':' ')+'</p>';
  $('original-text').textContent=draftText(0,current);
  $('original-text').lang=current;
  $('original').hidden=$('compare').getAttribute('aria-expanded')!=='true';
  set('compare',actions[Number(!$('original').hidden)]);
  set('source',labels[Number(current==='zh')]);
  const hint=has(mask,2)&&!has(mask,3)?0:has(mask,6)?1:has(mask,5)?2:!has(mask,2)&&has(mask,3)?3:mask===modelMask?5:4;
  const linkEdit=recent===2||recent===3;
  let advice=currentNote;
  if(linkEdit&&has(mask,2)&&!has(mask,3))advice=missingLink;
  if(linkEdit&&!has(mask,2)&&has(mask,3))advice=doubleName;
  set('note',hint===5&&recent>=0?notes[5]:advice);
  set('summary',notes[hint]);
  $('undo').disabled=!history.length;
  $('edits').querySelectorAll('button').forEach((btn,i)=>{
    const on=has(mask,i);
    btn.classList.toggle('changed',on);
    btn.classList.toggle('latest',recent===i);
    btn.textContent=L(edits[i][Number(on)]);
  });
}
function edit(next,detail,idx=-1){
  silence();
  if(next!==mask)history.push({mask,recent,currentNote});
  mask=next;recent=idx;currentNote=detail;renderEdit();
}
edits.forEach((item,i)=>{
  const btn=document.createElement('button');
  btn.onclick=()=>{
    edit(mask^(1<<i),item[has(mask,i)?3:2],i);
    const margin=$('note').closest('.margin');
    if(margin.getBoundingClientRect().bottom>innerHeight&&matchMedia('(max-width:740px)').matches){
      const delta=Math.min(margin.getBoundingClientRect().bottom-innerHeight+8,btn.getBoundingClientRect().top-76);
      if(delta>0)window.scrollBy({top:delta,behavior:'instant'});
    }
  };
  $('edits').append(btn);
});
$('reset').onclick=()=>{
  history=[];mask=0;other=false;
  $('compare').setAttribute('aria-expanded','false');edit(0,introNote);
};
$('short').onclick=()=>edit(overMask,shortNote);
$('model').onclick=()=>edit(modelMask,modelNote);
$('undo').onclick=()=>{
  if(!history.length)return;
  silence();({mask,recent,currentNote}=history.pop());renderEdit();
};
$('compare').onclick=()=>{
  silence();$('compare').setAttribute('aria-expanded',String($('original').hidden));renderEdit();
};
$('source').onclick=()=>{silence();other=!other;renderEdit()};
for(const id of ['listen','listen-first'])$(id).onclick=()=>{
  const lang=$('original-text').lang;
  say($(id),draftText(id==='listen'?mask:0,lang),lang);
};

const uses=[
  [t('The left bud opened slightly. Then the middle bud opened slightly. The right bud stayed shut.',
    '左边那枚微微张开，接着中间那枚微微张开，右边那枚仍然紧闭。'),
   t('The repeated verb gives each change a beat. “Then” sets the order. The matching phrases make the closed bud stand out.',
    '两个“微微张开”各占一拍。“接着”点明先后。前两句写法相似，衬出第三枚的不同。')],
  [t('Two of the three buds opened slightly. One stayed shut.','三枚花苞中，两枚微微张开，一枚仍然紧闭。'),
   t('A tally needs the total and each group’s size. This shorter caption loses the order, so it won’t work as a timeline.',
    '统计时，总数和各有几枚最重要。这版省去了先后，拿来写变化过程就不够了。')]
];
let view=0;
const beats=[t('1 · Left opens','1 · 左边先开'),t('2 · Middle follows','2 · 中间接着开'),t('2 of 3 slightly open','三枚中有两枚微微张开')];
function rhythm(){
  const count=view===1;
  $('strip').innerHTML=(count?[beats[2]]:beats.slice(0,2)).map((label,i)=>`<div class="scene">${branch('beat'+i)}<b>${L(label)}</b></div>`).join('');
  Array.from($('strip').children).forEach((el,i)=>openBuds(el,1,Number(count||i===1)));
  set('verse',uses[view][0]);set('purpose-note',uses[view][1]);
  $('purpose').querySelectorAll('button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(view===i)));
}
$('purpose').querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{view=i;rhythm()});
const circle=[t('Zoom in on the upper-left pair','放大左上角的一对花苞'),t('Show the full photo','看完整照片')];
const sample=[t('Compare a sample','对照示例'),t('Hide sample','收起示例')];
const alt=t('Two pink cherry buds hang side by side at the upper left of a branch.','画面左上方，两枚粉红色樱花花苞并排下垂。');
const detail=t('Close-up of two dangling pink buds. A narrow shadow crosses the right bud.','两枚粉色花苞的特写。右边那枚上有一道斜斜的影子。');
function missing(){
  $('missing').hidden=false;
  $('photo').hidden=$('ring').hidden=$('locate').hidden=true;
}
$('photo').onerror=missing;
if($('photo').complete&&!$('photo').naturalWidth)missing();
function field(){
  const zoom=$('ring').classList.contains('on');
  $('photo').alt=L(zoom?detail:alt);
  set('locate',circle[Number(zoom)]);
  set('example',sample[Number(!$('sample').hidden)]);
  const s=$('caption').value;
  const han=countHan(s),n=countWords(s.replace(/\p{Script=Han}/gu,' '));
  const words=n+(chinese()?' 个词或数字':n===1?' word':' words');
  const chars=han+(chinese()?' 个汉字':han===1?' Chinese character':' Chinese characters');
  $('words').textContent=han&&n?chars+' · '+words:han||(!n&&chinese())?chars:words;
}
$('caption').oninput=field;
$('locate').onclick=()=>{
  const zoom=$('ring').classList.toggle('on');
  $('photo').classList.toggle('zoom',zoom);
  $('locate').setAttribute('aria-pressed',String(zoom));field();
  if($('photo').getBoundingClientRect().top<0&&innerHeight>525){
    $('photo').parentElement.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
  }
};
$('example').onclick=()=>{$('sample').hidden=!$('sample').hidden;$('example').setAttribute('aria-expanded',String(!$('sample').hidden));field()};

const q=(q,options,explain)=>({q,options,answer:0,explain});
const quiz=[
  q(t('A reader wants to follow the order of opening. Which line helps most?','读者想知道花苞开放的先后。哪句最有用？'),[
    t('The left bud opened first, then the middle one.','左边那枚先开，接着中间那枚也开了。'),
    t('Two buds opened on the branch.','枝上开了两枚花苞。'),
    t('The buds were a beautiful pink.','花苞是好看的粉红色。')],
    t('“First” and “then” link the positions to a sequence. A count alone cannot do that.','“先”和“接着”把位置与顺序连起来。只写数量看不出先后。')),
  q(t('“The branch held four buds, four in all.” What can you cut without losing a fact?','“枝头有四枚花苞，一共四枚。”删去哪处不会丢掉事实？'),[
    t('“Four in all”','“一共四枚”'),t('Both uses of “four”','两处“四”'),t('“Buds”','“花苞”')],
    t('The first count already tells us the total. Keep the noun so readers know what was counted.','第一次就说清了总数。留下“花苞”，读者才知道数的是什么。')),
  q(t('The petals parted just a little. Which revision preserves that detail?','花瓣只分开一点点。哪种改法保留了这个程度？'),[
    t('The petals parted slightly.','花瓣微微张开。'),t('The petals opened wide.','花瓣完全张开。'),t('The petals moved.','花瓣动了。')],
    t('“Slightly” gives the degree. “Wide” changes it, and “moved” leaves out the size and direction.','“微微”交代程度。“完全”改变了原意，“动了”连怎么动都没交代。')),
  q(t('“The left and middle buds touched. It opened.” Only the middle one opened. How can you make that clear?','“左边和中间的花苞挨在一起。它开了。”只有中间那枚开了。怎样写清楚？'),[
    t('The middle bud opened.','中间那枚开了。'),t('It opened slowly.','它慢慢地开了。'),t('They opened.','它们开了。')],
    t('Either bud could be “it.” Naming the middle bud fixes the reference.','“它”可能指任何一枚。点明“中间那枚”，指代就清楚了。')),
  q(t('Two leaves moved. “One leaf curled. One leaf fell.” Why keep both uses of “one leaf”?','两片叶子动了。“一片叶子卷起来，一片叶子落下去。”为什么保留两次“一片叶子”？'),[
    t('The matching phrases separate two actions on different leaves.','相似的句式分开写了两片叶子的不同动作。'),
    t('Every observation needs two identical phrases.','每条观察记录都得重复两次。'),
    t('The repetition proves the wind blew.','重复能证明当时刮风。')],
    t('Parallel structure puts the two leaves side by side. Each action adds information.','整齐的句式让两片叶子形成对照。两个动作各有新意。')),
  q(t('You used the garden’s time-lapse for a caption. Which opening credits the source?','你根据植物园的延时短片写题注。怎样开头能交代来源？'),[
    t('Brooklyn Botanic Garden’s footage shows …','据布鲁克林植物园的影像……'),
    t('On my walk through Brooklyn, I saw …','我在布鲁克林散步时看到……'),
    t('Everyone knows that …','大家都知道……')],
    t('Credit the footage you studied. Claiming a visit would change how you learned the facts.','写明所看影像的出处。把看影像写成亲自到访，就改变了事实来源。')),
  q(t('A single photo shows two closed buds. What can the caption safely say?','一张照片里有两枚紧闭的花苞。题注可以确定地写什么？'),[
    t('Two buds are closed in this frame.','画面中两枚花苞都紧闭着。'),
    t('They will open tomorrow.','它们明天就开。'),t('Cold weather kept them closed.','天气冷，所以它们没开。')],
    t('A still image records one moment. It cannot establish tomorrow’s timing or the cause.','照片记录了一个瞬间。它无法确定明天的花期，也不能说明原因。')),
  q(t('The April 3 note says only the tip turned pale green. Which shorter entry keeps the evidence?','四月三日的记录写着，只有芽尖变成了浅绿色。哪条简写保留了证据？'),[
    t('April 3. Only the bud tip turned pale green.','四月三日，仅芽尖转为浅绿。'),
    t('April 3. The whole bud turned green.','四月三日，整枚芽都绿了。'),
    t('The bud looked nicer.','芽更好看了。')],
    t('Keep the date, the exact part and the shade. “Only” limits how much changed.','留下日期、具体部位和颜色。“仅”限定了变化的范围。'))
];
function render(){
  const resume=playing;
  cancelSeek();drag=null;
  // Map each interval separately so a paused comparison keeps the same buds open.
  const marks=pair=>[0,...[pair[1].hit,pair[1].end,pair[0].hit,pair[0].end].flatMap(t=>[t-.75,t])];
  const previous=tracks&&marks(tracks);
  silence();pause();other=false;
  set('listen',hearEdit);set('listen-first',hearFirst);
  mount();
  if(previous){
    const i=previous.findIndex((v,i)=>i>0&&elapsed<=v);
    const next=marks(tracks);
    const ratio=(elapsed-previous[i-1])/(previous[i]-previous[i-1]);
    elapsed=ratio===1?next[i]:next[i-1]+ratio*(next[i]-next[i-1]);
  }else if(motion.matches)elapsed=tracks[1].hit;
  if(!Lab.topic)document.title=L(title);
  paint();renderEdit();rhythm();field();
  if(resume&&!motion.matches)run();
}
const title=t('Shorten the Description Without Losing the Clue · Genius Classroom','把观察文字写简明，留下关键线索 · 天才课堂');
Lab.ready(()=>{
  Lab.onLang(render);
  Lab.quiz($('quiz'),quiz,{count:quiz.length});
  const quizBox=$('quiz'),question=quizBox.querySelector('.qtext'),feedback=quizBox.querySelector('.feedback');
  question.tabIndex=feedback.tabIndex=-1;
  feedback.setAttribute('aria-describedby','why');
  quizBox.querySelector('.explain').id='why';
  quizBox.addEventListener('click',e=>{
    if(e.target.closest('.opt')){
      feedback.focus({preventScroll:true});
      quizBox.querySelector('.qnext').scrollIntoView({block:'nearest',behavior:'instant'});
    }
    if(e.target.closest('.qnext'))question.focus();
  });
  // Include hidden text, button labels and every authored edit. Exclude live clocks,
  // computed counts and anything typed by the learner.
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>{
      const rows=[];
      for(const lang of ['en','zh']){
        const all=new Set(pool.map(p=>p[lang]));
        const addText=s=>{
          if(!s)return;
          const p=document.createElement('p');
          p.textContent=s;
          all.add(s.replace(/\s+/g,' ').trim());
          for(const part of Lab.readUnits?.(p)?.parts||[])all.add(part);
        };
        for(const el of document.querySelectorAll('#bud [data-zh], #bud [data-zh-html], #bud figcaption, #check .fine')){
          const copy=el.cloneNode(true);
          for(const item of [copy,...copy.querySelectorAll('[data-zh]')]){
            if(item.dataset.zhHtml)item.innerHTML=item.dataset[lang+'Html'];
            else if(item.dataset.zh)item.textContent=item.dataset[lang];
          }
          copy.querySelectorAll('rt,rp,.py').forEach(node=>node.remove());
          addText(copy.textContent);
        }
        for(const s of [...all])addText(s);
        const pair=timings(lang);
        pair.forEach(track=>addText(clueTime(track.hit,lang)));
        addText(gain(pair,lang));
        for(const key of ['right','nextQ','again'])addText(Lab.UI[key][lang]);
        quiz.forEach(q=>addText(Lab.UI.wrong[lang]+q.options[q.answer][lang]));
        readings.forEach(list=>all.add(join(list,lang)));
        for(let n=0;n<128;n++){
          addText(draftText(n,lang));
          lines(n,lang).forEach(line=>all.add(line));
        }
        for(const s of all)if(s)rows.push([s,lang]);
      }
      return rows;
    });
  }
  if(!motion.matches)run();
});
})();
