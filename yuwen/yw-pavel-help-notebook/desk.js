(() => {
  'use strict';
  const { $, $$, L } = Lab;
  // These book-specific words are absent from the shared dictionary. Use its
  // ruby markup and toggle so its normal refresh also removes our readings.
  const readings={靴:'xuē',拎:'līn',裹:'guǒ',皱:'zhòu',缦:'màn',棣:'dì',敖:'áo',涅:'niè',濂:'lián',重写:'chóng xiě',重新:'chóng xīn'};
  const words=new RegExp(Object.keys(readings).join('|'),'g');
  function annotate(block){
    const seen=new Set($$('ruby.lpy',block).map(r=>r.firstChild.nodeValue));
    const walker=document.createTreeWalker(block,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()) nodes.push(walker.currentNode);
    for(const n of nodes){
      if(n.parentElement.closest('ruby,svg,input,textarea,[data-nopy]')) continue;
      let last=0;
      const frag=document.createDocumentFragment();
      for(const m of n.data.matchAll(words)){
        if(seen.has(m[0])) continue;
        seen.add(m[0]);
        const ruby=document.createElement('ruby'),rt=document.createElement('rt');
        ruby.className='lpy';rt.textContent=readings[m[0]];rt.setAttribute('aria-hidden','true');
        ruby.append(m[0],rt);frag.append(n.data.slice(last,m.index),ruby);
        last=m.index+m[0].length;
      }
      if(last){frag.append(n.data.slice(last));n.replaceWith(frag)}
    }
  }
  function addReadings(){
    if(Lab.lang==='zh' && $('.lab-py')?.getAttribute('aria-pressed')==='true'){
      $$('.pv :is(h1,h2,h3,p,button,summary,figcaption,.qtext,.explain,label)').forEach(annotate);
    }
  }
  let readingFrame;
  const watcher=new MutationObserver(changes=>{
    if(changes.every(m=>m.target.closest?.('svg,#amount,.artboard,ruby')||m.addedNodes[0]?.matches?.('ruby.lpy')))return;
    if(!readingFrame)readingFrame=requestAnimationFrame(()=>{readingFrame=0;addReadings()});
  });
  watcher.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
  const texts = [];
  function pair(en,zh) { const s = {en,zh}; texts.push(s); return s; }
  const chapters = [
    {
      label:pair('Part II · Chapter 2 · The railway','第二部第二章 · 筑路'),
      title:pair('The sole stays in the mud','靴底留在了泥里'),
      story:pair('Pavel Korchagin is helping build a narrow-gauge railway to haul firewood. He pulls his foot out of the mud. The sole comes off. With one foot bare in the icy mud, he has to stop.','雨中，保尔·柯察金正和大家修窄轨铁路运木柴。他用力拔脚，靴底却掉了。一只脚光着泡在冷泥里，他没法干活了。'),
      notes:[
        pair('He takes the boot to the kitchen. Odarka thinks he is dodging work.','他拎着破靴去了厨房。奥达尔卡以为他在偷懒。'),
        pair('Odarka takes a closer look at Pavel and apologizes. She examines the boot. It is beyond repair.','奥达尔卡仔细看了看保尔，向他道了歉。她再看那只靴子，已经没法补了。'),
        pair('Odarka brings linen and one overshoe. Pavel wraps his foot and slips it inside. He thanks her with a look.','奥达尔卡送来麻布和一只套鞋。保尔裹好脚，穿上套鞋。他只用感激的目光看了看她。')
      ],
      edges:[pair('Worn boot','看破靴'),pair('Overshoe','看套鞋')],
      views:[pair('A boot hangs above its detached sole in the rain.','雨中，一只靴子和脱落的靴底分开了。'),
        pair('A detached sole in the rain and an overshoe beside folded cloth by the stove.','雨里，靴底脱落了。炉火旁摆着套鞋和折好的麻布。'),
        pair('An overshoe and folded cloth rest by the stove.','炉火旁摆着套鞋和折好的麻布。')],
      context:pair('Odarka suspects Pavel is avoiding work. She hears the cook suggest a repair and looks again at Pavel. She apologizes, examines the boot and brings him an overshoe and linen.','奥达尔卡起初以为保尔偷懒。听厨师说起补鞋，她又看了看保尔，向他道歉。她细看破靴后，拿来了套鞋和麻布。'),
      link:pair('Read Chapter 2 in Chinese','核对第二章原文'),
      turn:pair('Turn to the lost draft →','翻到失稿一页 →'),
      url:'https://doosho.com/yi/419/2/2'
    },{
      label:pair('Part II · Chapter 9 · The lost draft','第二部第九章 · 失稿'),
      title:pair('Six months in one envelope','信封里的六个月'),
      story:pair('Pavel has lost his sight. He sends three chapters of his novel to old friends in Odesa for comments. Their reply praises his work. His only copy goes missing in the return mail.','此时保尔已经失明。他把小说的前三章寄给敖德萨的老战友征求意见。大家回信称赞他，唯一的底稿却在寄回途中丢了。'),
      notes:[
        pair('Those chapters took six months. Pavel is furious. He tells Ledenev what happened.','这三章花了他六个月的心血。保尔气极了，把事情告诉列杰涅夫。'),
        pair('Ledenev encourages him, finds paper and arranges typing. Pavel rewrites the first chapter in a month and a half.','列杰涅夫劝他重新开始，找来纸，还帮忙送稿打字。一个半月后，第一章重新写成了。'),
        pair('Ledenev finds paper for a fresh start. Later, Galya reads the day’s work aloud. Pavel listens, frowns and revises.','列杰涅夫找来纸，保尔重新动笔。后来，加莉亚读稿，保尔听着，时而皱眉。他亲自重写不满意的段落。')
      ],
      edges:[pair('Lost draft','看信封'),pair('Fresh paper','看纸笔')],
      views:[pair('A sealed envelope lies beneath a dotted postal route.','一条虚线标出信封寄送的路线。'),
        pair('A sealed envelope gives way to fresh paper, pencil and revision marks.','封好的信封渐渐让位给纸笔和修改的痕迹。'),
        pair('A pencil rests on pages with crossed-out lines.','铅笔放在稿纸上，几行字被划掉了。')],
      context:pair('Three chapters, six months of work, vanish on the way back. Ledenev finds paper and arranges typing. Pavel writes Chapter 1 again in a month and a half. Later Galya reads aloud. Pavel revises by ear.','三章底稿在寄回途中丢了。六个月的心血就这样没了。列杰涅夫找纸，帮忙送稿打字。保尔用一个半月重写了第一章。后来，加莉亚读，保尔听了再改。'),
      link:pair('Read Chapter 9 in Chinese','核对第九章原文'),
      turn:pair('← Return to the railway','← 翻回筑路一页'),
      url:'https://doosho.com/yi/419/2/9'
    }
  ];
  // In narrative order. Each pin has an exact fragment, a gloss, a paraphrase and a reading.
  const pin = (aid,quote,en,zh,line,note) => ({aid,quote:'“'+quote+'”',gloss:pair(en,zh),line,note});
  const pages = [
    [
      pin(false,'捡起那片靴底','Picks up the sole · Pavel','保尔 · 捡靴底',
        pair('Pavel picks the sole out of the mud.','保尔从泥里捡起靴底。'),
        pair('“Picks up” makes the damage visible. He can hold the sole separately from the boot.','一个“捡”字让破损有了形状。靴底已经能单独拿在手里了。')),
      pin(true,'她拿来一只高统套鞋','She brings one high overshoe · Odarka','奥达尔卡 · 送套鞋',
        pair('Odarka brings him one high overshoe.','奥达尔卡给他拿来一只高筒套鞋。'),
        pair('“She” refers to Odarka. An overshoe usually goes over a shoe. Here it replaces a ruined boot.','“她”指奥达尔卡。套鞋通常罩在鞋外。这里，保尔用它顶替了破靴。')),
      pin(true,'还有一块粗麻布','And a piece of coarse linen · Odarka','奥达尔卡 · 送麻布',
        pair('Odarka brings coarse linen for his foot.','奥达尔卡拿来粗麻布给他裹脚。'),
        pair('“And” keeps the same giver. The rough cloth explains how Pavel can cover his bare foot.','“还有”接着写同一个人拿来的东西。粗麻布让保尔有了裹脚的材料。')),
      pin(false,'用粗布把脚包好','Wraps his foot in coarse cloth · Pavel','保尔 · 裹脚',
        pair('Pavel wraps his foot in coarse cloth.','保尔用粗布裹住脚。'),
        pair('Pavel does the wrapping. Naming him here and Odarka in the other column shows two parts of one solution.','裹脚的是保尔。把这个动作和奥达尔卡送布的动作并排看，就能读出两个人的配合。'))
    ],[
      pin(true,'弄来了一些纸','Gets some paper · Ledenev','列杰涅夫 · 找纸',
        pair('After the loss, Ledenev gets Pavel some paper.','失稿后，列杰涅夫给保尔找来纸。'),
        pair('Ledenev offers more than encouragement. He gets paper and helps send the manuscript for typing.','列杰涅夫既劝慰保尔，又找来纸，还帮忙把写好的原稿送去打字。')),
      pin(true,'念给保尔听','Reads aloud to Pavel · Galya','加莉亚 · 读稿',
        pair('Galya reads the day’s work aloud to Pavel.','加莉亚把当天的稿子读给保尔听。'),
        pair('Galya reads the words back. Pavel can hear his sentences and decide what needs changing.','加莉亚把稿子读出来。保尔听到自己的句子，就能判断哪里需要改。')),
      pin(false,'时而皱起眉头','Frowns now and then · Pavel','保尔 · 皱眉',
        pair('Listening to his draft, Pavel sometimes frowns.','保尔听着自己的稿子，时而皱眉。'),
        pair('A frown alone could mean many things. His next words and revisions point to dissatisfaction with the writing.','单看皱眉，原因可能有很多。联系后面的话和改稿的动作，才看出他对文字不满意。')),
      pin(false,'亲自动手重写','Rewrites it himself · Pavel','保尔 · 重写',
        pair('Pavel rewrites the passages he finds weak.','保尔亲自重写不满意的段落。'),
        pair('“Himself” places the choice with Pavel. This is revision after listening, distinct from rebuilding the lost chapters.','“亲自”点明改稿的人是保尔。这里写的是听后修改，和失稿后从头再写是两件事。'))
    ]
  ];
  const models=[
    [pair('What cloth and paper make possible','一块布，几张纸'),
     pair('The cloth lets Pavel protect his foot. With fresh paper, he can begin his novel again. In both scenes, someone gives him a practical way to keep going.','有了奥达尔卡送的布，保尔能裹住脚。有了列杰涅夫找来的纸，他又能动笔。两件小东西，让他的坚持有了着落。'),
     pair('Pairing each gift with an action shows how support and effort work together.','把物件和动作配成对，就能看见帮助和努力怎样接在一起。')],
    [pair('From a grateful look to a frown','从感激的一眼到皱起的眉头'),
     pair('Pavel thanks Odarka with a look. Later, he frowns as Galya reads. He revises weak passages himself. He accepts help and still decides what to change.','保尔感激地看了奥达尔卡一眼。后来听加莉亚读稿，他时而皱眉，亲手改写。他接受了帮助，也保留了自己的判断。'),
     pair('A look can mean many things. Read what Pavel does next to understand the frown.','两处神态写出了不同的反应。联系改稿的动作，才读得懂皱眉的意思。')]
  ];
  const links=[
    [pair('Odarka brings cloth','奥达尔卡送布'),pair('Pavel wraps his foot','保尔裹脚'),
     pair('Ledenev finds paper','列杰涅夫找纸'),pair('Pavel starts again','保尔重新动笔')],
    [pair('Odarka brings an overshoe','奥达尔卡送套鞋'),pair('Pavel gives a grateful look','保尔投去感激的目光'),
     pair('Galya reads aloud','加莉亚读稿'),pair('Pavel frowns and revises','保尔皱眉，动手改稿')]
  ];
  const looks=[
    pair('A sheet curls above the typewriter. Ledenev helps arrange typing in the novel. The photo cannot tell us what is on this sheet.','一张纸从打字机上方卷出来。小说中，列杰涅夫帮忙送稿打字。照片不能告诉我们纸上写了什么。'),
    pair('Notice the open pages on the right. The photograph records a book in someone’s hands. We cannot hear whether anyone is reading aloud.','看右边摊开的书页。照片能留下手捧书本的样子。至于有没有人在朗读，照片没有声音，无法判断。')
  ];
  const pause=pair('Pause','暂停'), resume=pair('Resume','继续'), replay=pair('Replay','重播');
  const fold=pair('Fold help','折起帮助栏'), show=pair('Restore help','展开帮助栏');
  const listen=pair('Hear sketch','朗读小传'), silence=pair('Stop reading','停止朗读');
  const unavailable=pair('Audio is unavailable. You can read the same lines below.','暂时无法播放语音。下方小传就是朗读的内容。');
  const pinned=pair('Pinned','已钉入笔记'), unpinned=pair('Unpinned','未钉入笔记');
  const saved=pair('Notes prepared. Check your downloads.','笔记已生成，请查看下载列表。');
  const stepLabel=pair('Next view','下一幅');
  const empty=pair('No excerpts are pinned yet. Choose a line above.','还没有钉上摘抄。试试点选上面的短句。');
  const hiddenPins=pair('All your pins are in the folded column. Restore help to see them.','钉住的摘抄都在折起的帮助栏里。展开就能看到。');
  const writerAlt=pair('Ostrovsky reclines on the left. A woman sits at a typewriter. His wife holds an open book.','奥斯特洛夫斯基躺在左边。一位女士坐在打字机前，右边是手捧书本的作家妻子。');
  const notices=[
    pair('Only Pavel’s responses appear. Pin a helper’s line to hear who helped him.','这里只写了保尔的反应。钉一条帮助栏的摘抄，听听谁帮了他。'),
    pair('The help column is folded. Its pins are safe. Unfold it to compare the two tellings.','帮助栏已折起，摘抄仍在。展开就能比较两种叙述。'),
    pair('The sketch includes help. Fold the help column to hear what disappears.','小传写到了帮助保尔的人。折起帮助栏，听听哪些内容消失了。'),
    pair('Both pages show Pavel and a helper. Try folding the help column.','两页都有保尔的反应和别人的帮助了。试试折起帮助栏。'),
    pair('You have pinned help only. Add one of Pavel’s actions to show his response.','现在只钉了别人的帮助。加上保尔的动作，写出他的回应。'),
    pair('Start with one action and one gift.','试着先钉一个动作，再钉一件别人送来的东西。')
  ];
  const initial=()=>[[false,false,true,true],[true,false,false,true]];
  let pins=initial(), ch=0, selected=3, folded=false, model=0, look=0, shown=[], frame=0, phase=-1;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const range=$('#reveal'), board=$('.artboard');
  const put=(id,t)=>{
    const el=$('#'+id), value=L(t);
    if(el.dataset.value!==value){el.textContent=value;el.dataset.value=value}
  };
  const press=(sel,n)=>$$(sel).forEach(b=>b.setAttribute('aria-pressed',String(+b.getAttribute(sel.slice(1,-1))===n)));
  function reveal(v) {
    range.value=v;
    const pct=+range.value;
    board.style.setProperty('--edge',pct+'%');
    board.style.setProperty('--handle',(25-.5*pct)+'px');
    put('amount',pct+'%');
    range.setAttribute('aria-valuetext',Lab.lang==='zh'?'帮助画面露出 '+pct+'%':pct+'% of the help scene revealed');
    const step=pct<33?0:pct<68?1:2;
    if(step!==phase){
      phase=step;
      put('detail',chapters[ch].notes[phase]);
      $('#art').setAttribute('aria-label',L(chapters[ch].views[phase]));
    }
  }
  function motionLabel(){
    put('motion',reduced.matches?stepLabel:frame?pause:+range.value>0&&+range.value<100?resume:replay);
  }
  function stop() {
    cancelAnimationFrame(frame); frame=0;
    board.classList.remove('running');
    motionLabel();
  }
  function play() {
    stop();
    if(+range.value===100) reveal(0);
    if(reduced.matches) return;
    // Resume on the same eased curve, including when the seam was moved by hand.
    const offset= Math.acos(1-Number(range.value)/50)/Math.PI;
    let start, last=+range.value;
    const tick=now=>{
      start??=now+(offset?0:850);
      // Hold the scene while the shared reader is speaking. A manual seek,
      // pause or chapter change invalidates this particular frame.
      if(Lab.speaking()){
        const waiting=frame;
        board.classList.remove('running');
        Lab.whenSpoken().then(()=>{
          if(frame!==waiting)return;
          start+=performance.now()-now+2500;
          board.classList.add('running');
          frame=requestAnimationFrame(tick);
        });
        return;
      }
      const t=Math.min(1,offset+Math.max(0,now-start)/7000);
      const pct=Math.round(50-50*Math.cos(Math.PI*t));
      if(last!==pct){reveal(pct); last=pct}
      if(t<1) frame=requestAnimationFrame(tick);
      else stop();
    };
    board.classList.add('running');
    frame=requestAnimationFrame(tick); motionLabel();
  }
  function seek(value){reveal(value);stop()}
  range.oninput=()=>seek(range.value);
  // Keep the native range for keyboard and assistive input. Own the pointer
  // gesture so a vertical page scroll cannot commit a native track jump.
  let drag=null;
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    const box=board.getBoundingClientRect();
    seek(Math.round(100*(e.clientX-box.left-25)/(box.width-50)));
  }
  function cancelDrag(){
    if(!drag)return;
    const {id,value}=drag; drag=null;
    if(board.hasPointerCapture(id)) board.releasePointerCapture(id);
    seek(value);
  }
  board.onpointerdown=e=>{
    if(drag || e.button!==0 || e.isPrimary===false)return;
    stop(); range.focus({preventScroll:true});
    drag={id:e.pointerId,value:range.value};
    board.setPointerCapture(e.pointerId);
    move(e);
  };
  board.onpointermove=move;
  board.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);drag=null}};
  board.onpointercancel=board.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
  window.addEventListener('blur',cancelDrag);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
  $('#before').onclick=()=>{cancelDrag();seek(0)};
  $('#after').onclick=()=>{cancelDrag();seek(100)};
  $('#motion').onclick=()=>{
    cancelDrag();
    if(reduced.matches) seek(phase===0?50:phase===1?100:0);
    else if(frame) stop();
    else play();
  };
  reduced.addEventListener('change',stop);
  $('#openNotes').onclick=stop;
  function story() {
    const c=chapters[ch];
    press('[data-ch]',ch);
    $$('.scene').forEach((s,i)=>s.style.display=(i>>1)===ch?'block':'none');
    put('chapter',c.label); put('headline',c.title); put('storyText',c.story);
    put('before',c.edges[0]); put('after',c.edges[1]); motionLabel();
    phase=-1; reveal(range.value);
  }

  let narration=null;
  function endReading(){
    if(narration){narration=null;Lab.stopSpeech()}
    put('audioNote','');
    put('listen',listen);
  }
  function sketch() {
    endReading();
    put('saved','');
    const host=$('#portrait');
    host.replaceChildren(); shown=[];
    let acts=0, aid=0, complete=0;
    pages.forEach((items,p)=>{
      const visible=items.filter((x,i)=>pins[p][i]&&(!folded||!x.aid));
      if(!visible.length) return;
      if(visible.some(x=>x.aid)&&visible.some(x=>!x.aid)) complete++;
      const h=document.createElement('p'); h.className='folio'; h.textContent=L(chapters[p].label);
      host.append(h); shown.push(h.textContent);
      for(const x of visible){
        const line=document.createElement('p'); line.textContent=L(x.line);
        if(x.aid){line.className='aid';aid++} else acts++;
        host.append(line); shown.push(line.textContent);
      }
    });
    const count=pins.flat().filter(Boolean).length;
    if(!shown.length) {
      const p=document.createElement('p'); p.textContent=L(count?hiddenPins:empty); host.append(p);
    }
    $('#listen').disabled=!shown.length;
    put('total',Lab.lang==='zh'?'两页共钉了 '+count+' / 8 条':count+' / 8 pinned across both pages');
    put('fold',folded?show:fold);
    $('#fold').setAttribute('aria-expanded',String(!folded));
    put('foldNote',notices[!count?5:folded?1:!aid?0:!acts?4:complete===2?3:2]);
  }
  function mark(){
    $$('button.strip').forEach(b=>b.setAttribute('aria-pressed',String(pins[ch][+b.dataset.pin])));
    const item=pages[ch][selected];
    put('pinState',pins[ch][selected]?pinned:unpinned);
    put('verb',item.gloss); put('why',item.note);
    sketch();
  }
  function notebook(){
    const c=chapters[ch];
    put('context',c.context); put('source',c.link); $('#source').href=c.url; put('turn',c.turn);
    $('#help').hidden=folded; $('#unfold').hidden=!folded;
    $('#acts').replaceChildren(); $('#help').replaceChildren();
    pages[ch].forEach((item,i)=>{
      const b=document.createElement('button'); b.className='strip'; b.dataset.pin=i;
      const q=document.createElement('span'); q.className='excerpt pline'; q.lang='zh-CN'; q.textContent=item.quote;
      const g=document.createElement('span'); g.className='fine pline'; g.textContent=L(item.gloss);
      b.append(q,g);
      b.onclick=()=>{pins[ch][i]=!pins[ch][i];selected=i;mark()};
      $(item.aid?'#help':'#acts').append(b);
    });
    mark();
  }
  function openChapter(n,auto=false) {
    cancelDrag(); stop(); ch=n; selected=3; range.value=0; story(); notebook();
    if(auto) play();
  }
  $$('[data-ch]').forEach(b=>b.onclick=()=>openChapter(+b.dataset.ch,b.closest('header')!==null));
  $('#turn').onclick=()=>{openChapter(1-ch); $('#notes').scrollIntoView({block:'start'});$('#notes [data-ch="'+ch+'"]').focus({preventScroll:true})};
  $('#fold').onclick=()=>{folded=!folded;if(folded&&pages[ch][selected].aid)selected=ch?3:0;notebook()};
  $('#unfold').onclick=()=>{folded=false;notebook();$('#help button').focus()};
  $('#all').onclick=()=>{pins=pins.map(p=>p.map(()=>true));folded=false;notebook()};
  $('#reset').onclick=()=>{pins=initial();folded=false;openChapter(0)};
  $('#listen').onclick=()=>{
    if(narration){endReading();return}
    const queue=narration=shown.slice();
    put('audioNote',''); put('listen',silence);
    function next(ok=true){
      if(queue!==narration)return;
      if(!ok||!queue.length){
        narration=null;put('listen',listen);
        if(!ok&&!window.speechSynthesis)put('audioNote',unavailable);
        return;
      }
      // Only the last line may advance shared auto-play to the next card.
      Lab.speak(queue.shift(),{lang:Lab.lang,inner:queue.length>0,onend:next});
    }
    next();
    // Some browsers never fire onend when speech is cancelled or no voice
    // exists and the recording is missing.
    Lab.whenSpoken().then(()=>{if(queue===narration)next(false)});
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')endReading()});
  function examples(){
    press('[data-model]',model);
    ['exampleTitle','example','technique'].forEach((id,i)=>put(id,models[model][i]));
    ['railCue','railAct','draftCue','draftAct'].forEach((id,i)=>put(id,links[model][i]));
    press('[data-look]',look); press('[data-spot]',look); put('observe',looks[look]);
  }
  $$('[data-model]').forEach(b=>b.onclick=()=>{model=+b.dataset.model;examples()});
  $$('[data-look],[data-spot]').forEach(b=>b.onclick=()=>{look=Number(b.dataset.look??b.dataset.spot);examples()});
  const img=$('#writer');
  img.onerror=()=>$('#photo').hidden=true;
  if(img.complete&&!img.naturalWidth)img.onerror();

  const drafts={en:{},zh:{}};
  for(const id of ['heading','judgment']) $('#'+id).oninput=e=>{drafts[Lab.lang][id]=e.target.value;put('saved','')};
  $('#save').onclick=()=>{
    const out=['《钢铁是怎样炼成的》 · How the Steel Was Tempered','奥斯特洛夫斯基 · Nikolai Ostrovsky','曹缦西、王志棣译 · Cao Manxi & Wang Zhidi · 译林出版社 / Yilin Press · ISBN 978-7-5447-7452-9','中文摘抄与英文释义 · Chinese excerpts with English glosses'];
    chapters.forEach((c,p)=>{
      out.push('',c.label.zh+' / '+c.label.en,c.url);
      for(const aid of [false,true]){
        out.push(aid?'他人的帮助 / Help from others':'保尔的反应 / Pavel’s responses');
        pages[p].forEach((x,i)=>{if(pins[p][i]&&x.aid===aid)out.push(x.quote+' · '+x.gloss.zh+' / '+x.gloss.en)});
      }
    });
    out.push('','我的判断 / My claim',drafts.zh.heading||'',drafts.zh.judgment||'',drafts.en.heading||'',drafts.en.judgment||'');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\uFEFF'+out.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    a.download='Pavel-双语笔记.txt'; a.click();put('saved',saved);setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  // The bilingual edition panel already supplies both curriculum references.
  Lab.ready(()=>$('.lab-footer>p')?.remove());
  Lab.onLang(lang=>{
    for(const id of ['heading','judgment']) $('#'+id).value=drafts[lang][id]||'';
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    cancelDrag(); img.alt=L(writerAlt); put('saved','');
    story(); notebook(); examples();
  });
  Lab.readAll(()=>[
    ...texts.map(t=>[L(t),Lab.lang]),
    ...pages.flat().map(item=>[item.quote,'zh']),
    ...$$('.pv [data-zh],.lab-footer [data-zh],.lab-nav [data-zh]').map(el=>[el.dataset[Lab.lang],Lab.lang]),
    ...$$('.pv [data-zh-html]').map(el=>[Lab.speechNorm(el.dataset[Lab.lang+'Html']),Lab.lang]),
    ...$$('.pv [data-zh-placeholder]').map(el=>[el.placeholder,Lab.lang])
  ]);
  const quizzes=[];
  function add(q,options,explain){quizzes.push({q,options,answer:0,explain})}
  add(pair('Who translated these passages into Chinese?','本课摘录的中文出自哪两位译者？'),
    [pair('Cao Manxi and Wang Zhidi','曹缦西、王志棣'),pair('Ostrovsky and Pavel','奥斯特洛夫斯基、保尔'),pair('Ledenev and Galya','列杰涅夫、加莉亚')],
    pair('The Yilin edition credits Cao Manxi and Wang Zhidi. Ostrovsky wrote the novel.','译林版署名曹缦西、王志棣译。奥斯特洛夫斯基是作者。'));
  add(pair('Why does Pavel stop working in the rain?','雨中，保尔为什么停了工？'),
    [pair('His boot loses its sole in the mud.','他的靴底掉在泥里了。'),pair('A cook calls him in for lunch.','厨师叫他去吃午饭。'),pair('The last rail is already in place.','最后一段铁轨已经铺好了。')],
    pair('In Part II, Chapter 2, his bare foot sinks into icy mud at the railway site.','第二部第二章写筑路工地的雨天。靴底掉了，光脚泡在冰冷的泥里，保尔没法干活。'));
  add(pair('Which note gives the right person credit?','哪条笔记写清了东西是谁送的？'),
    [pair('Odarka brings one overshoe and some linen.','奥达尔卡拿来一只套鞋和一块麻布。'),pair('The cook brings two new boots.','厨师送来一双新靴子。'),pair('Odarka’s husband sews the sole back on.','奥达尔卡的丈夫缝好了靴底。')],
    pair('Follow “she” back to Odarka. The cook only suggests asking her husband.','往前读，“她”指奥达尔卡。厨师只是提议请她丈夫帮忙。'));
  add(pair('Which note is an interpretation?','哪一句是读者的解读？'),
    [pair('The cloth suggests that Pavel’s persistence depends partly on others.','麻布让我读出，保尔的坚持也离不开别人的帮助。'),pair('Odarka brings a piece of cloth.','奥达尔卡拿来一块布。'),pair('Pavel wraps his foot.','保尔把脚裹好。')],
    pair('An interpretation explains what a detail suggests. The other notes retell actions.','解读写出了细节的含义。另两句只是用自己的话转述了动作。'));
  add(pair('What happens to the three chapters sent to Odesa?','寄去敖德萨的三章手稿后来怎样了？'),
    [pair('Friends praise them. The only copy disappears on the way back.','老战友给了好评。唯一的底稿在寄回途中丢失。'),pair('The chapters disappear before anyone reads them.','还没人读过，手稿就丢了。'),pair('Pavel keeps a copy and mails it again.','保尔把留下的副本又寄了一次。')],
    pair('The reply reaches Pavel first. Six months of work are lost because there is no spare copy.','保尔先收到了回信。他没有留副本，六个月的心血就这样没了。'));
  add(pair('Which sequence matches the events in Chapter 9?','哪组动作符合第九章的先后顺序？'),
    [pair('Ledenev finds paper. Pavel rewrites Chapter 1. Galya later reads aloud.','列杰涅夫找纸，保尔重写第一章，后来加莉亚读稿。'),pair('Galya finds the missing chapters. Ledenev reads them aloud.','加莉亚找回失稿，列杰涅夫读稿。'),pair('Ledenev writes Chapter 1. Pavel types it for him.','列杰涅夫写第一章，保尔帮他打字。')],
    pair('Ledenev helps Pavel start over. Pavel takes a month and a half to rewrite Chapter 1.','列杰涅夫帮保尔重新开始。过了一个半月，第一章重新写成。'));
  add(pair('Why pair Pavel’s frown with his next action?','读到皱眉，为什么还要看保尔接下来的动作？'),
    [pair('His decision to rewrite suggests he is unhappy with the wording.','重写说明他对稿子有不满意的地方。'),pair('Frowning always means anger at the reader.','皱眉一定是对读稿人生气。'),pair('It proves that no one helps him.','这样能证明没人帮他。')],
    pair('A facial expression can have several meanings. Pavel revises passages that sound weak to him.','神态可能有多种含义。保尔听了又改，说明他在推敲文字。'));
  add(pair('Which ending keeps the evidence from both episodes?','哪个结尾兼顾了两章的证据？'),
    [pair('Pavel wraps his foot and revises his prose. Others supply cloth and read aloud.','保尔自己裹脚、改稿。也有人为他送布、读稿。'),pair('Pavel does everything alone, from finding cloth to reading the draft.','从找布到读稿，所有事都是保尔独自完成的。'),pair('The helpers make every decision for Pavel.','每一个决定都是别人替保尔做的。')],
    pair('The paired details preserve Pavel’s choices and the specific work of others.','两组细节既保留了保尔的选择，也写清了别人具体怎样帮忙。'));
  add(pair('Which note would help another reader locate the cloth passage?','哪条笔记最方便别人找回送布的原文？'),
    [pair('Yilin edition, Part II, Chapter 2. Look for Odarka and the overshoe.','译林版，第二部第二章。找奥达尔卡和套鞋。'),pair('A page number with no edition.','只写页码，不写版本。'),pair('Part II, Chapter 9. Look for the typewriter.','第二部第九章。找打字机。')],
    pair('Page numbers vary. An edition, chapter and distinctive object narrow the search.','不同版本的页码可能不同。记下版本、章节和有特点的物件，更容易找回原文。'));
  add(pair('Which detail can you check in the photograph alone?','只看照片，可以确认哪个细节？'),
    [pair('A book lies open on the right.','右边有一本摊开的书。'),pair('Someone is reading the book aloud.','有人正把书读出声。'),pair('The pages in the typewriter are Pavel’s lost draft.','打字机上的纸就是保尔丢失的底稿。')],
    pair('You can see the open pages. A silent photograph cannot establish what someone said or identify a fictional manuscript.','书页摊开，照片里看得见。照片录不下声音，也无法证明纸上是小说人物的稿子。'));
  const quiz=$('#quiz');
  Lab.quiz(quiz,quizzes,{count:quizzes.length});
  const question=$('.qtext',quiz), feedback=$('.feedback',quiz), advance=$('.qnext',quiz);
  question.tabIndex=-1;
  feedback.classList.add('pline');feedback.setAttribute('role','status');
  $('.explain',quiz).setAttribute('aria-live','polite');
  advance.classList.add('pline');
  advance.addEventListener('click',()=>question.focus());
  Lab.onLang(()=>{if(advance.style.display==='none')advance.textContent=''});
  if(Lab.collectAll){
    Lab.registerPool(()=>{
      const rows=quizzes.flatMap(q=>[q.q,...q.options,q.explain].map(s=>[L(s),Lab.lang]));
      const ui=Lab.UI;
      const feedbackTexts=[L(ui.right),L(ui.nextQ),L(ui.again),
        ...quizzes.map(q=>L(ui.wrong)+L(q.options[q.answer]))];
      for(const text of feedbackTexts){
        rows.push([text,Lab.lang]);
        const block=document.createElement('p');block.textContent=text;
        for(const part of Lab.readUnits(block)?.parts||[]) rows.push([part,Lab.lang]);
      }
      return rows;
    });
  }
  play();
})();
