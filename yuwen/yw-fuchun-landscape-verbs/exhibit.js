(()=>{
'use strict';
const $=id=>document.getElementById(id), L=Lab.L, pair=(en,zh)=>({en,zh});
const press=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const pool=[],register=(...items)=>pool.push(...items);
const clips=items=>items.flatMap(t=>typeof t==='string'?[[t,'zh']]:[[t.en,'en'],[t.zh,'zh']]);
Lab.readAll(()=>clips(pool));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const play=pair('Play','播放'),pause=pair('Pause','暂停');
register(play,pause);

function panorama(){
  // The same landscape sits under both drafts. Only the original adds a reading path.
  const versions=[
    [
      [['负势竞上','Race upward','凭势争上','竞 turns a slope into a race. Follow the first ridge from its foot to its tip.','“竞”让山有了好胜心。顺着第一道山脊，从山脚看到山顶。'],
       ['互相轩邈','Reach higher and farther','向高远处伸展','互相 means “one another.” 轩 describes the peaks reaching upward, and 邈 describes them reaching farther.','“互相”写的是一座座山彼此相比。“轩”写向高处伸展，“邈”写向远处伸展。'],
       ['争高直指','Point skyward','争着直插云天','争 echoes 竞. The last stroke points almost straight up, as if this peak wanted to win.','“争”回应前面的“竞”。最后一笔直指天空，好像这座山非要争个第一。']],
      [['山势很陡','Steep slopes','山势陡','“Steep” describes a shape. Take away 竞 and the peaks lose their urge to race.','“陡”交代山的形状。少了“竞”，就看不出山也想争先。'],
       ['山高而远','High and far','山又高又远','The draft lists two qualities. Put 轩邈 back to make each peak reach beyond its neighbor.','改写只说高和远。换回“轩邈”，山就像要越过身边的同伴。'],
       ['山峰很高','Tall peaks','山峰高','“Tall” describes height. 直指 adds a direction for the eye to follow.','“高”写出了高度。“直指”还给视线指明了方向。']]]
    ,[
      [['急湍甚箭','Outrun an arrow','急流比箭快','甚 means “surpass.” Here the rapids are faster than an arrow.','“甚”是超过。这里写急流比箭还快。'],
       ['猛浪若奔','Gallop like horses','浪如奔马','若 means “like.” The second stroke rises and falls like the backs of galloping horses.','“若”是像。第二笔一起一伏，仿佛一匹匹奔马的背脊。']],
      [['水流很快','Fast water','水流快','“Fast” describes the current. The arrow gives readers something to compare it with.','“快”交代水流的速度。用箭作比，读者就有了参照。'],
       ['波浪很大','Big waves','波浪大','The draft tells us size. The galloping horses also suggest surging force.','“大”只写浪的大小。奔马还让人感到浪扑过来的力量。']]]
  ].map(scene=>scene.map(draft=>draft.map(([word,e,z,a,b])=>({word,label:pair(e,z),why:pair(a,b)}))));
  versions.flat(2).forEach(r=>register(r.word,r.label,r.why));
  const landscape=fuchunLandscape($('land')), trace=$('trace'), ink=$('inscription');
  const seek=pair('Trace the reading from left to right','左右滑动，逐句跟读');
  register(seek,'富春江');
  const thumb=trace.firstElementChild,underline=ink.querySelector('i');
  let width=trace.clientWidth,lastPercent=-1;
  let scrub=null;
  let water=false,plain=false,time=0,step=0,progress=0,playing=!reduce.matches,visible=true,then=0,frame=0;
  const rows=()=>versions[+water][+plain];
  function draw(){
    const t=Math.min(1,progress*1.32);
    const fraction=reduce.matches?1:.14+.86*t*(2-t);
    landscape.draw({water,plain,time,step,frac:fraction});
    const position=(step+progress)/rows().length,percent=Math.round(position*100);
    thumb.style.transform='translateX('+position*(width-12)+'px)';
    if(percent!==lastPercent){trace.setAttribute('aria-valuenow',percent);lastPercent=percent}
    underline.style.transform='scaleX('+fraction+')';
  }
  function tick(stamp){
    frame=0;
    const dt=then?Math.min(.08,(stamp-then)/1000):0;
    then=stamp;
    if(!reduce.matches)time+=dt;
    progress+=dt/(water?3.2:4.6);
    if(progress>=1){progress=0;step=(step+1)%rows().length;mark();draw()}
    else if(!reduce.matches)draw();
    schedule();
  }
  function schedule(){
    if(playing&&visible){
      if(!frame)frame=requestAnimationFrame(tick);
    }else{cancelAnimationFrame(frame);frame=0;then=0}
  }
  function mark(){
    [...$('strokes').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===step)));
    $('effect').setAttribute('aria-live',playing?'off':'polite');
    const {word,label,why}=rows()[step];
    ink.querySelector('b').textContent=word;
    ink.querySelector('span').textContent=L(label);
    trace.setAttribute('aria-label',L(seek));
    trace.setAttribute('aria-valuetext',word+' · '+L(label));
    if($('effect').dataset.copy!==L(why)){
      $('effect').dataset.copy=L(why);$('effect').textContent=L(why);
    }
    $('play').textContent=L(playing?pause:play);
  }
  // Scrubbing previews the same clock used for playback. Escape and scroll restore it.
  function seekTo(position){
    const point=Math.max(0,Math.min(rows().length,position));
    const previous=step,wasPlaying=playing;
    playing=false;step=Math.min(rows().length-1,Math.floor(point));
    progress=point-step;
    if(wasPlaying||step!==previous)mark();
    draw();schedule();
  }
  function preview(e){
    if(scrub?.id!==e.pointerId)return;
    const rect=trace.getBoundingClientRect();
    seekTo((e.clientX-rect.left-6)*rows().length/(rect.width-12));
  }
  function rollback(){
    if(!scrub)return;
    ({step,progress,playing}=scrub);scrub=null;mark();draw();schedule();
  }
  trace.onpointerdown=e=>{
    if(e.button||!e.isPrimary||scrub)return;
    scrub={id:e.pointerId,step,progress,playing};
    trace.setPointerCapture(e.pointerId);preview(e);
  };
  trace.onpointermove=preview;
  trace.onpointerup=e=>{if(scrub?.id===e.pointerId){preview(e);scrub=null}};
  trace.onpointercancel=trace.onlostpointercapture=e=>{if(scrub?.id===e.pointerId)rollback()};
  trace.onkeydown=e=>{
    const pos=step+progress;
    const keys={ArrowLeft:pos-.1,ArrowDown:pos-.1,ArrowRight:pos+.1,ArrowUp:pos+.1,
      PageUp:step+1,PageDown:Math.max(0,step-1),Home:0,End:rows().length};
    if(Object.hasOwn(keys,e.key)){e.preventDefault();rollback();seekTo(keys[e.key])}
  };
  window.addEventListener('blur',rollback);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')rollback()});
  function refresh(){
    scrub=null;
    press('water',water);press('hills',!water);press('plain',plain);press('original',!plain);
    $('strokes').replaceChildren(...rows().map((r,i)=>{
      const b=document.createElement('button');
      b.innerHTML='<b lang="zh">'+r.word+'</b><span>'+L(r.label)+'</span>';
      b.onclick=()=>{scrub=null;playing=false;step=i;progress=1;mark();draw();schedule()};
      return b;
    }));
    mark();draw();schedule();
  }
  function restart(reset){
    if(reset){plain=false;water=false}
    time=step=progress=then=0;
    playing=!reduce.matches || !reset;
    refresh();
  }
  $('play').onclick=()=>{
    scrub=null;
    if(progress>=1){progress=0}
    playing=!playing;mark();schedule();
  };
  $('replay').onclick=()=>restart(false);
  $('reset').onclick=()=>restart(true);
  $('water').onclick=$('hills').onclick=e=>{
    water=e.currentTarget.id==='water';
    step=0;progress=playing?0:1;
    refresh();
  };
  $('original').onclick=$('plain').onclick=e=>{
    plain=e.currentTarget.id==='plain';
    playing=false;progress=1;
    refresh();
  };
  reduce.addEventListener('change',()=>{playing=false;progress=1;refresh()});
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;then=0;schedule()}).observe($('land'));
  new ResizeObserver(()=>{width=trace.clientWidth;landscape.paint();draw()}).observe($('land'));
  landscape.paint();Lab.onLang(()=>{rollback();refresh()});
}

// A short, silent introduction. Any interaction takes control immediately.
function introduce(id){
  const el=$(id);
  if(!window.IntersectionObserver||reduce.matches)return;
  const observer=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    observer.disconnect();
    if(!reduce.matches){
      el.classList.add('preview');
      setTimeout(end,3200);
    }
  },{threshold:.35});
  observer.observe(el);
  const end=()=>{observer.disconnect();el.classList.remove('preview')};
  for(const type of ['pointerdown','focusin','click'])el.closest('section').addEventListener(type,end,{once:true});
}

let audio;
const tones=new Set(),beats=new Set();
function silence(channel=tones){
  for(const o of channel){o.disconnect();o.stop()}
  channel.clear();
}
function unlock(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!audio)audio=new AC();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function note(from,to,len,delay=0,level=.045,channel=tones){
  if(!audio||audio.state==='closed')return;
  const o=audio.createOscillator(),v=audio.createGain(),start=audio.currentTime+delay;
  o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+len);
  v.gain.setValueAtTime(.00001,start);v.gain.exponentialRampToValueAtTime(level,start+.013);v.gain.exponentialRampToValueAtTime(.00001,start+len);
  channel.add(o);o.onended=()=>channel.delete(o);
  o.connect(v).connect(audio.destination);o.start(start);o.stop(start+len+.02);
}
function valley(){
  const voices=[
    ['泉水','激石','Spring','Strikes rock','泉声','撞击岩石',
     '泉水激石，泠泠作响。','The spring strikes rock. Two clear notes mark 泠泠.','“激”是撞击。水碰到石头，两声清音读作“泠泠”。',
     '<path fill="#618e86" d="M0 73Q23 12 69 21L91 75Z"/><path fill="#bbded2" d="M12 29Q57 17 61 47T97 70H132V76H46Q38 32 12 29"/><path d="M46 77Q73 47 84 69Q111 53 133 77" fill="#295456"/><path stroke="#388f8d" d="M82 54l7-9m-1 13 12-7M78 46v-6"/>',
     'M4 94H35L40 83 46 108 51 92 56 94H92L98 83 103 108 109 92 115 94H156',
     ()=>{note(1100,820,.43);note(1350,1000,.42,.24)}],
    ['好鸟','相鸣','Birds','Answer','鸟声','互相应和',
     '好鸟相鸣，嘤嘤成韵。','One bird calls. Another answers. Here 相 means “one another.”','一只鸟叫，另一只应答。“相”在这里是“互相”的意思。',
     '<path d="M0 78Q80 44 159 70" stroke="#305754" fill="none" stroke-width="4"/><path fill="#2a5b57" d="M12 60L38 43Q52 13 66 39L78 40 67 44Q67 71 12 60M148 60L116 43Q102 12 91 39L80 40 91 44Q89 67 148 60"/><path fill="#e6a75c" d="M38 51Q49 34 61 50Q49 61 38 51M117 51Q102 34 95 50Q105 62 117 51"/><path d="M73 32l-5-9m12 9 3-14m3 14 6-7" stroke="#bd5835" stroke-width="2"/>',
     'M4 94H23Q41 92 47 80Q48 97 62 94H89Q107 92 113 80Q114 97 128 94H156',
     ()=>{note(880,1810,.22);note(1190,2050,.26,.32)}],
    ['蝉','千转','Cicada','Trills','蝉声','长鸣',
     '蝉则千转不穷。','转 sounds like zhuàn here. 千 suggests a long trill. We don’t count a thousand calls.','“转”读 zhuàn，同“啭”。“千”写蝉鸣不断，不必数满一千声。',
     '<path d="M76 20Q54 25 80 70Q106 25 84 20Z" fill="#305653"/><path d="M76 29Q40 33 44 75Q68 72 76 29M84 29Q120 33 116 75Q92 72 84 29" fill="#a1cdb7" stroke="#487976" stroke-width="2"/><path d="M74 32L45 72M86 32L115 72M63 17Q52 21 48 30M97 17Q108 21 112 30M55 10Q41 16 38 27M105 10Q119 16 122 27" stroke="#487976" fill="none" stroke-width="2"/>',
     'M4 94H23'+'l3 -8 3 16 3 -8'.repeat(13)+'H156',
     ()=>{for(let j=0;j<10;j++)note(1550,1460,.09,j*.068,.019)}],
    ['猿','百叫','Gibbon','Calls','猿声','反复啼叫',
     '猿则百叫无绝。','The gibbon’s calls echo across a longer space. 百 answers 千 in the previous line.','一声猿啼，余音未绝，又来一声。“百”与前句的“千”相对。',
     '<path d="M0 27Q79 4 160 23" stroke="#457167" stroke-width="5" fill="none"/><path d="M44 20Q49 50 79 49Q115 54 118 22M80 46L83 63 67 76M83 63L103 71" stroke="#2c4b49" fill="none" stroke-linecap="round" stroke-width="8"/><ellipse cx="80" cy="52" rx="12" ry="15" fill="#2c4b49"/><circle cx="79" cy="34" r="12" fill="#2c4b49"/><circle cx="79" cy="35" r="8" fill="#f3d5a4"/><circle cx="79" cy="37" r="4" fill="#2c4b49"/>',
     'M4 94H12Q26 68 43 94T80 94Q94 74 107 94T139 94H156',
     ()=>{note(620,275,.63);note(531,212,.49,.43,.024)}]
  ].map(([noun,verb,n,v,title,act,quote,en,zh,pic,wave,sound])=>({noun,verb,n:pair(n,noun),v:pair(v,act),title:pair(n,title),quote,why:pair(en,zh),pic,wave,sound}));
  const start=pair('Tap 泉水 to hear the spring. Add 激石 to see what it strikes.','点“泉水”，听见泉声。再点“激石”，看水撞上了什么。');
  const done=pair('All eight words are in place. 千 and 百 both suggest calls that go on and on.','八个词都归位了。“千”和“百”都写出了鸣叫声的绵延。');
  const retry=pair('The word is still here. Tap it to send it to its picture.','词牌还在原处。轻点一下，就能放到相应的图上。');
  const placedText=pair('Placed','已放入'),stop=pair('Stop sounds','停止演奏');
  const quiet=pair('If you can’t hear the tones, follow the highlighted picture and its rhythm.','如果听不到声音，可以看亮起的图和节奏线。');
  register(retry,placedText,stop,quiet);
  let missed=false,series=false;
  const all=pair('Play all four','依次演奏');
  register(start,done);
  voices.forEach((r,i)=>register(r.noun,r.verb,r.quote,r.n,r.v,r.title,r.why,
    r.noun+(i>1?'则':'')+r.verb,...(i>1?[r.noun+'则','则'+r.verb]:[])));
  let active=-1,timer,drag,ignore=false;
  const placed=new Set(),tracks=[],tiles=[];
  function show(){
    $('hear').textContent=L(series?stop:all);
    tracks.forEach((b,i)=>{
      const v=voices[i];
      b.querySelector('.name').textContent=L(v.title);
      const noun=placed.has(2*i)?v.noun:i>1?'·':'··';
      const link=i>1&&(placed.has(2*i)||placed.has(2*i+1))?'则':i>1?'·':'';
      const call=b.querySelector('.call');
      call.textContent=noun+link+(placed.has(2*i+1)?v.verb:'··');
      call.setAttribute('aria-hidden','true');
      b.setAttribute('aria-label',L(v.title)+' '+call.textContent.replaceAll('·','').trim());
      b.classList.toggle('lit',active===i);
    });
    tiles.forEach(b=>{
      const k=+b.dataset.tile,v=voices[k>>1];
      b.querySelector('span').textContent=Lab.lang==='zh' && k%2===0?'':L(k%2?v.v:v.n);
      b.classList.toggle('set',placed.has(k));
      b.querySelector('i').textContent=placed.has(k)?'✓':'';
      const word=k%2?v.verb:v.noun;
      b.setAttribute('aria-label',[word,b.querySelector('span').textContent,placed.has(k)?L(placedText):''].filter(Boolean).join(' '));
    });
    const v=voices[active];
    $('valley').replaceChildren();
    if(missed){
      const hint=document.createElement('p');hint.textContent=L(retry);$('valley').append(hint);
    }else if(v){
      for(const s of [v.quote,L(v.why),placed.size===8?L(done):'',audio?.state!=='running'?L(quiet):''].filter(Boolean)){
        const el=document.createElement('p');
        if(s===v.quote)el.lang='zh';
        el.textContent=(s===L(done)?'★ ':'')+s;
        $('valley').append(el);
      }
    }else{
      const hint=document.createElement('p');hint.textContent=L(start);$('valley').append(hint);
    }
  }
  function voice(i){
    missed=false;active=i;silence();voices[i].sound();
    const wave=tracks[i].querySelector('.wave');
    wave.getAnimations().forEach(a=>{a.currentTime=0;a.play()});
    show();
  }
  function halt(){
    clearTimeout(timer);series=false;silence();
    tracks[active]?.querySelector('.wave').getAnimations().forEach(a=>a.finish());
    $('hear').textContent=L(all);
  }
  function add(k){
    halt();unlock();placed.add(k);voice(k>>1);
  }
  voices.forEach((r,i)=>{
    const b=document.createElement('button');
    b.dataset.track=i;
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 160 112">'+r.pic+'<path class="wave" pathLength="1" d="'+r.wave+'"/></svg><span class="name"></span><span class="call" lang="zh" data-nopy></span>';
    b.onclick=()=>{halt();unlock();voice(i)};
    tracks.push(b);$('tracks').append(b);
  });
  function cancel(){
    if(drag)ignore=true;
    drag?.ghost.remove();drag=null;
    tracks.forEach(b=>b.classList.remove('over'));
  }
  for(const k of [0,5,2,7,3,6,1,4]){
    const v=voices[k>>1],word=k%2?v.verb:v.noun;
    const b=document.createElement('button');
    b.dataset.tile=k;b.innerHTML='<i aria-hidden="true"></i><b lang="zh">'+word+'</b><span></span>';
    b.onclick=e=>{if(!ignore||e.detail===0)add(k)};
    b.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary||drag)return;
      ignore=false;
      b.setPointerCapture(e.pointerId);
      const ghost=document.createElement('div');
      ghost.className='floating';ghost.setAttribute('aria-hidden','true');ghost.textContent=word;
      drag={ghost,id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      if(!ignore&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
      ignore=true;
      if(!drag.ghost.isConnected)document.body.append(drag.ghost);
      Object.assign(drag.ghost.style,{left:e.clientX+'px',top:e.clientY+'px'});
      tracks[k>>1].classList.add('over');
    };
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-track]');
      if(ignore&&target===tracks[k>>1])add(k);
      else if(ignore){missed=true;show()}
      const moved=ignore;
      cancel();ignore=moved;
    };
    b.onlostpointercapture=b.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel()};
    tiles.push(b);$('tiles').append(b);
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag){ignore=true;cancel()}});
  window.addEventListener('blur',cancel);
  $('clear').onclick=()=>{cancel();halt();missed=false;placed.clear();active=-1;show()};
  $('hear').onclick=()=>{
    if(series){halt();return}
    unlock();series=true;
    function next(i){
      voice(i);
      timer=setTimeout(()=>i<3?next(i+1):halt(),1100);
    }
    next(0);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancel();halt()}});
  introduce('tracks');
  Lab.onLang(()=>{cancel();show()});
}

function rhythm(){
  // All character positions and rests share one clock. Speed is in beats per minute.
  const pieces=[
    [pair('Water & birds','泉与鸟'),['泉水激石泠泠作响','好鸟相鸣嘤嘤成韵'],[2,4,6],[4],
      pair('Water strikes stone, ringing clear. Birds answer, chirping in tune.','泉水击石，清脆作响。好鸟相和，叫声动听。'),
      pair('Each line has four groups of two characters. 激石 pairs with 相鸣. Both sound words are in the third group.','每行四组，每组两字。“激石”对“相鸣”。两组拟声词都落在第三组。'),
      pair('Pause once in each line. The first four characters show an action. The next four give its sound.','每行只在中间停一次。前四字写动作，后四字写声音。')],
    [pair('Long calls','蝉与猿'),['蝉则千转不穷','猿则百叫无绝'],[2,4],[2],
      pair('Cicadas trill without end. Gibbons keep calling.','蝉声绵长，猿啼不绝。'),
      pair('The short pairs put 千转 right above 百叫. 千 and 百 both mean “many” here.','每两字一停，“千转”正对“百叫”。“千”和“百”都表示次数多。'),
      pair('Pause after 蝉则 and 猿则. Read the last four characters together to suggest a call that keeps going.','在“蝉则”“猿则”后停。后四字连着读，试着读出叫声持续不断的感觉。')],
    [pair('Visitors','看山人'),['鸢飞戾天者望峰息心','经纶世务者窥谷忘反'],[5,7],[5],
      pair('Seekers of fame see peaks and quiet their ambition. Busy officials see valleys and forget to return.','追逐名利的人望峰息心。忙于政务的人窥谷忘返。'),
      pair('Five characters name the people. Two show what they see. Two show a change inside them.','先用五字写人，再用两字写看见的景，末两字写人的变化。'),
      pair('Pause after 者. The first five characters say what keeps these people busy. The last four say how they react when they see the peaks or valleys.','只在“者”后停。前五字说这些人忙于什么，后四字写他们看见山峰或山谷后的反应。')]
  ];
  const modes=[pair('Short groups','分小组读'),pair('One pause per line','每行停一次')];
  const start=pair('Play beat','打拍子');
  register(...modes,start);
  pieces.forEach(([title,lines,,,gloss,a,b])=>register(title,...lines,gloss,a,b));
  let piece=0,mode=0,seq=[],idx=0,running=false,fraction=0,last=0,frame;
  function mark(){
    for(const c of $('score').querySelectorAll('span'))c.classList.remove('rest','beat');
    const s=seq[idx];
    if(s)s.c.classList.add(s.rest?'rest':'beat');
  }
  function tick(now){
    if(!running)return;
    if(last)fraction+=(now-last)*Number($('pace').value)/60000;
    last=now;
    if(fraction>=1){
      idx+=Math.floor(fraction);fraction%=1;
      if(idx>=seq.length){stop();idx=0;fraction=0;mark();return}
      sound();mark();
    }
    frame=requestAnimationFrame(tick);
  }
  function sound(){const s=seq[idx];if(!s.rest)note(s.high?655:440,s.high?522:360,.17,0,.048,beats)}
  function stop(){
    if(running)silence(beats);
    running=false;cancelAnimationFrame(frame);last=0;$('conduct').textContent=L(start);
  }
  function run(fromStart){
    unlock();stop();
    if(fromStart){fraction=0;idx=0}
    running=true;$('conduct').textContent=L(pause);
    mark();if(!fraction)sound();frame=requestAnimationFrame(tick);
  }
  function render(){
    const [title,lines,a,b,gloss,small,large]=pieces[piece],breaks=mode?b:a;
    [...$('scores').children].forEach((btn,i)=>{btn.textContent=L(pieces[i][0]);btn.setAttribute('aria-pressed',i===piece)});
    [...$('pauses').children].forEach((btn,i)=>{btn.textContent=L(modes[i]);btn.setAttribute('aria-pressed',i===mode)});
    $('score').replaceChildren();seq=[];
    lines.forEach((line,j)=>{
      const p=document.createElement('p');p.lang='zh';
      [...line].forEach((ch,i)=>{
        const c=document.createElement('span');c.textContent=ch;p.append(c);
        c.style.setProperty('--delay',breaks.filter(n=>n<=i).length*.72+'s');
        if(breaks.includes(i)){
          c.className='gap';seq.push({c,rest:true});
        }
        seq.push({c,high:j===1});
      });
      $('score').append(p);
    });
    $('tempo').textContent=$('pace').value;
    $('scoreGloss').textContent=L(gloss);
    $('breath').textContent=L(mode?large:small);
    $('conduct').textContent=L(running?pause:start);
    mark();
  }
  function edit(){
    const resume=running;
    stop();fraction=idx=0;render();
    if(resume)run(true);
  }
  for(const [id,list] of [['scores',pieces],['pauses',modes]]){
    list.forEach((_,i)=>{
      const btn=document.createElement('button');
      btn.onclick=()=>{if(id==='scores')piece=i;else mode=i;edit()};
      $(id).append(btn);
    });
  }
  $('conduct').onclick=()=>running?stop():run(false);
  $('again').onclick=()=>run(true);
  $('steady').onclick=()=>{stop();dragValue=undefined;piece=mode=0;$('pace').value=140;edit()};
  const pace=$('pace');
  let dragValue,cancelledValue;
  function restoreTempo(){
    if(dragValue===undefined)return;
    cancelledValue=dragValue;dragValue=undefined;pace.oninput();
  }
  pace.oninput=()=>{
    if(cancelledValue!==undefined)pace.value=cancelledValue;
    $('tempo').textContent=pace.value;
  };
  pace.onpointerdown=()=>{cancelledValue=undefined;dragValue=pace.value};
  pace.onkeydown=e=>{if(e.key!=='Escape')cancelledValue=undefined};
  pace.onpointercancel=restoreTempo;
  window.addEventListener('pointerup',()=>{dragValue=cancelledValue=undefined});
  window.addEventListener('blur',restoreTempo);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')restoreTempo()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  introduce('score');
  Lab.onLang(render);
}

function photo(){
  const looks=[
    pair('横柯上蔽 draws a roof of branches. Even the middle of the day feels dim.','“横柯上蔽”写枝条像屋顶一样遮住天空。难怪白天也显得昏暗。'),
    pair('Now look through a gap. 有时 means “now and then.” A flash of light breaks the shade.','从枝条的空隙望出去。“有时”让人感到，暗处偶尔才透进一线光。')
  ];
  register(...looks);
  let gap=false;
  function show(){
    press('shade',!gap);press('sun',gap);
    $('framing').classList.toggle('open',gap);
    $('glimpse').textContent=L(looks[+gap]);
  }
  $('shade').onclick=()=>{gap=false;show()};
  $('sun').onclick=()=>{gap=true;show()};
  const fallback=()=>{
    $('framing').hidden=$('sceneCaption').hidden=$('photoNote').hidden=true;
    $('noPhoto').hidden=false;
  };
  $('river').onerror=fallback;
  if($('river').complete&&!$('river').naturalWidth)fallback();
  Lab.onLang(show);
}

function quiz(){
  const q=(prompt,options,explain)=>({q:prompt,options,answer:0,explain});
  const bank=[
    q(pair('Which translation keeps 轩邈 doing the same job as 竞上?','哪种译法能让“轩邈”和“竞上”一样写出动作？'),
      [pair('Each peak reaches higher and farther.','群峰竞相向高处、远处伸展。'),pair('The mountains are tall and distant.','群山高而远。'),pair('The peaks have steep slopes.','山坡很陡。')],
      pair('轩 and 邈 usually describe qualities. Here they work as verbs, continuing the upward race.','轩、邈本来表示高和远。这里都作动词，接着写山峦争先的样子。')),
    q(pair('What makes the mountains seem human in 负势竞上?','“负势竞上”中，哪个细节把山写得像人？'),
      [pair('They compete to get ahead.','山峦争着向上。'),pair('They have steep slopes.','山势高峻。'),pair('Trees grow on both banks.','两岸长满树木。')],
      pair('负势 means relying on steep terrain. 竞 gives the peaks a human wish to win.','“负势”说山峦凭借地势。“竞”赋予山峦人的好胜心，构成拟人。')),
    q(pair('Why place fish and pebbles just after 水皆缥碧?','“水皆缥碧”后接写游鱼和细石，有什么用？'),
      [pair('They show how clearly we see through the pale blue-green water.','让人看出浅青色的水有多清。'),pair('They measure the river’s exact depth.','量出江水的实际深度。'),pair('They show how quickly the boat travels.','说明船行得有多快。')],
      pair('缥碧 gives the color. Seeing tiny stones at the bottom gives evidence of clarity.','“缥碧”写颜色。连水底小石头都看得见，才显出水清。')),
    q(pair('What picture does 猛浪若奔 give us?','“猛浪若奔”的“奔”让人看见什么？'),
      [pair('Horses at a gallop','飞奔的马'),pair('A boat changing direction','转弯的船'),pair('A bird gliding overhead','滑翔的鸟')],
      pair('若 introduces a comparison. 奔 stands for galloping horses and suggests the force of waves.','若，像。奔，指飞奔的马。用奔马作比，写出浪的气势。')),
    q(pair('Which two words imitate sounds in matching positions?','哪两个词都模仿声音，又在对句中处于相同位置？'),
      [pair('The two words 泠泠 and 嘤嘤','泠泠和嘤嘤'),pair('The two words 千丈 and 千百','千丈和千百'),pair('The two words 东西 and 世务','东西和世务')],
      pair('Each repeats a syllable after four characters. First we hear the spring, then the birds.','都在四字之后，都是叠词。一处摹写泉声，一处摹写鸟鸣。')),
    q(pair('Where could you pause to match 望峰 / 息心?','怎样停顿能和“望峰 / 息心”相对？'),
      [pair('窥谷 / 忘反','窥谷 / 忘反'),pair('窥 / 谷忘反','窥 / 谷忘反'),pair('窥谷忘 / 反','窥谷忘 / 反')],
      pair('Both openings name what someone sees. Both endings show its effect on the person.','前两字都写看景，后两字都写人的变化。这样停顿，意思和节奏都相称。')),
    q(pair('What do the peaks quiet in 望峰息心?','“望峰息心”中平静下来的是什么？'),
      [pair('A person’s desire for fame','追逐名利的心'),pair('A frightened bird’s heartbeat','受惊的鸟的心跳'),pair('A traveler’s fear of waves','游人对风浪的恐惧')],
      pair('The kite, a high-flying bird, stands for someone chasing fame. The peaks quiet that ambition.','“鸢飞戾天者”比喻追求名利的人。山峰让那份争名逐利的心平静下来。')),
    q(pair('What can we infer from 窥谷忘反?','从“窥谷忘反”可以读出什么？'),
      [pair('Even busy people want to linger.','连忙人都舍不得走。'),pair('The traveler lost the way home.','游人找不到回家的路。'),pair('The valley has no exit.','山谷没有出口。')],
      pair('反 stands for 返, “return.” Forgetting to leave suggests how deeply the view draws people in.','反，同“返”。连回去都忘了，从侧面写出山谷多么吸引人。'))
  ];
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(clips(bank.flatMap(r=>[r.q,...r.options,r.explain])));
  }
  const host=$('quiz');
  Lab.quiz(host,bank,{count:bank.length});
  host.querySelector('.feedback').setAttribute('role','status');
  host.querySelector('.explain').setAttribute('aria-live','polite');
  host.addEventListener('click',e=>{
    if(e.target.closest('.opt'))host.querySelector('.qnext').focus();
    if(e.target.closest('.qnext')){
      const q=host.querySelector('.qtext');q.tabIndex=-1;q.focus();
      q.scrollIntoView({block:'nearest'});
    }
  });
  Lab.readAll(()=>clips([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...bank.map(q=>pair(
    Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh))]));
}

Lab.ready(()=>{
  panorama();valley();rhythm();fuchunReader($,pair,press,register);photo();quiz();
  register(pair('CC BY-SA 3.0','CC BY-SA 3.0'),pair('Full screen','全屏'),pair('Exit full screen','退出全屏'));
  register(pair('Photo by Gisling, 2011 · Wikimedia Commons · CC BY-SA 3.0','摄影 Gisling，2011 年 · 维基共享资源 · CC BY-SA 3.0'));
  Lab.readAll(()=>[...document.querySelectorAll('header [data-zh],main [data-zh]')].flatMap(el=>[[el.dataset.en,'en'],[el.dataset.zh,'zh']]));
});
})();
