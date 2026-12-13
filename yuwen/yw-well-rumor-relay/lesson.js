(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const L = Lab.L;
  const originalStyle = {style:'wenyan', work:'穿井得一人'};
  const controls = {
    play:B('▶ Play','▶ 播放'), pause:B('Ⅱ Pause','Ⅱ 暂停'), restart:B('↻ Replay','↻ 重播'),
    alt:B('People working beside a temporary well in a field in Shandong.','山东的田野里，人们在临时水井旁劳作。'),
    start:B('First line ↺','回到首句 ↺'), next:B('Next line →','下一句 →')
  };
  // The moving ribbon always carries actual words from the text.
  // Interpretations and reconstructions belong in the commentary below it.
  const stops = [
    [237,163,B('Home','丁家'),'吾穿井得一人。',B('We dug a well and gained a person.','我家打井，得了一个人。'),
      B('The Dings · Direct quotation','丁氏 · 原话'),
      B('The Dings know who used to fetch water. Their short sentence leaves that part out.','丁家人都知道从前是谁出门打水。可说这句话时，他们省去了这层意思。')],
    [460,159,B('Retell','转述'),'丁氏穿井得一人。',B('The Dings dug a well and gained a person.','丁家打井，得了一个人。'),
      B('A listener · Retelling','听者 · 转述'),
      B('“We” becomes “the Dings.” The listener repeats “gained a person” without saying what that person did.','“吾”换成了“丁氏”。“得一人”三个字照样传了下去，还是没说这个人原先做什么。')],
    [628,160,B('City','都城'),'国人道之，闻之于宋君。',B('People talk. The story reaches the ruler of Song.','都城里的人议论此事，宋君也听说了。'),
      B('The crowd · A possible misunderstanding','都城里 · 可能的误解'),
      B('You might picture someone down in the well. The narrator tells us people talked. We never hear their exact words.','只听到“穿井”“得一人”，就容易想到井里有人。叙述者只说人们在议论，没有写他们的原话。')],
    [1039,145,B('Court','宋君'),'宋君令人问之于丁氏，',B('The ruler sends someone to ask the Dings.','宋君派人去问丁家。'),
      B('The ruler · Sending someone to ask the Dings','宋君 · 派人问丁家'),
      B('The story reaches the ruler of Song. Even if ten people pass on the same report, the ruler still has to ask the Dings what they meant.','消息传到了宋君耳中。即使有十个人传同一条消息，宋君也得问丁家，才能知道那句话原本是什么意思。')],
    [237,163,B('Reply','答复'),'得一人之使，非得一人于井中也。',B('We gained one person’s labor. We found nobody in the well.','我们省下了一个人的劳力。井里没挖出人来。'),
      B('The Dings · Clarification','丁氏 · 解开误会'),
      B('The Dings add two characters, 之使. Now the water carrier can do other jobs. Nobody came out of the well.','丁氏补上了“之使”二字。原来打水的人能做别的事了。井里并没有挖出人来。')]
  ].map(([x,y,name,quote,translation,speaker,voice]) => ({x,y,name,quote,translation,speaker,voice}));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, playing = !reduced.matches, visible = true, timer, drag, sliding;
  function syncMotion(){
    clearTimeout(timer);
    const active = playing && !drag && visible && !document.hidden;
    $('relay').classList.toggle('at-rest', !active);
    $('play').textContent = L(playing ? controls.pause : current === stops.length-1 ? controls.restart : controls.play);
    $('captions').setAttribute('aria-live', playing ? 'off' : 'polite');
    if (active) timer = setTimeout(() => showStop(current+1, true), current===0 ? 4500 : 7200);
  }
  function showStop(index,auto=false){
    current = index;
    playing = auto && index < stops.length-1;
    const step = stops[index];
    const css = $('landscape').style;
    css.setProperty('--at', step.x / 12 + '%');
    css.setProperty('--pan', step.x * 877 / 1200 + 'px');
    css.setProperty('--sx', step.x + 'px');
    css.setProperty('--sy', step.y + 'px');
    // Keep the original characters intact for copying and read-aloud.
    const focus = ['吾','丁氏','道','问','之使'][index];
    const [before,after] = step.quote.split(focus);
    const word = document.createElement('mark');
    word.textContent = focus;
    $('phrase').replaceChildren(before,word,after);
    $('meaning').textContent = L(step.translation);
    $('landscape').classList.toggle('imagine',index===2);
    $('landscape').classList.toggle('reply',index===4);
    Array.from($('captions').children).forEach((panel,i)=>panel.setAttribute('aria-hidden',i!==index));
    Array.from($('stops').children).forEach((b,i)=> b.setAttribute('aria-pressed', i===index));
    syncMotion();
  }
  function listen(text,button){
    playing = false;
    syncMotion();
    const help=$('audioHelp');
    help.hidden=true;
    const reading=Lab.speak(text, {lang:'zh',rate:.85,...originalStyle});
    if(!reading || !window.speechSynthesis){
      button.closest('.actions').after(help);
      help.hidden=false;
    }
  }
  stops.forEach((step,i) => {
    // Overlap all captions in a single grid cell so autoplay never moves the controls.
    const panel=document.createElement('div');
    panel.innerHTML='<p class="rubric"></p><p></p>';
    $('captions').append(panel);
    const b = document.createElement('button');
    b.className = 'pline';
    b.dataset.step=i;
    b.onclick = () => { Lab.stopSpeech(); showStop(i); };
    b.onkeydown = e => {
      if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      const next = (i+(e.key==='ArrowRight'?1:-1)+stops.length)%stops.length;
      $('stops').children[next].focus();
      $('stops').children[next].click();
    };
    $('stops').append(b);
  });
  $('play').onclick = () => {
    Lab.stopSpeech();
    if (playing){ playing=false; syncMotion(); }
    else showStop(current===stops.length-1?0:current, true);
  };
  $('hear').onclick = () => listen(stops[current].quote,$('hear'));
  $('rewind').onclick = () => { Lab.stopSpeech(); showStop(0); };
  document.addEventListener('visibilitychange', syncMotion);
  reduced.addEventListener('change', () => { if (reduced.matches){ playing=false; syncMotion(); } });
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    syncMotion();
  }).observe($('relay'));
  const art = $('landscape');
  art.onpointerdown = e => {
    if (drag || sliding || !e.isPrimary || e.button!==0) return;
    art.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,step:current,resume:playing,unit:Math.min(140,art.clientWidth/6)};
    syncMotion();
  };
  art.onpointermove = e => {
    if (e.pointerId!==drag?.id) return;
    const distance = e.clientX-drag.x;
    if (!drag.moved && Math.abs(distance)<7) return;
    if (!drag.moved) {
      Lab.stopSpeech();
      art.classList.add('scrubbing');
      drag.moved=true;
    }
    const target = Math.max(0,Math.min(stops.length-1,drag.step+Math.round(distance/drag.unit)));
    if (target!==current || playing) showStop(target);
  };
  function finishDrag(cancel){
    if (!drag) return;
    const {step,resume,id}=drag;
    drag=null;
    if (art.hasPointerCapture(id)) art.releasePointerCapture(id);
    art.classList.remove('scrubbing');
    if (cancel) showStop(step,resume);
    else syncMotion();
  }
  art.onpointerup = e => {
    if(e.pointerId!==drag?.id) return;
    art.onpointermove(e);
    finishDrag(false);
  };
  art.onpointercancel = art.onlostpointercapture = e => {
    if(e.pointerId===drag?.id) finishDrag(true);
  };

  const jobs=[
    B('One person often works away from home, fetching water for the fields.','常有一个人得在外打水浇地。'),
    B('With a well at home, the same person has time for other work.','家里有了井，这个人就可以腾出手来干别的活儿。')
  ];
  const trip=$('trip'), ends=[...document.querySelectorAll('.ends button')];
  function moveWorker(position=Number(trip.value)){
    trip.value=position;
    document.querySelector('.carrier').classList.toggle('homeward',!!position);
    ends.forEach((b,i)=>b.setAttribute('aria-pressed',i===position));
    trip.setAttribute('aria-valuetext',ends[position].textContent);
    $('job').textContent=L(jobs[position]);
  }
  ends.forEach((b,i)=>b.onclick=()=>moveWorker(i));
  trip.oninput=()=>moveWorker();
  // Keep native keyboard and assistive input. Own the pointer until commit or rollback.
  function previewTrip(e){
    if (!sliding || e.pointerId!==sliding.id) return;
    const rect=trip.getBoundingClientRect();
    const position=Number(e.clientX>=rect.left+rect.width/2);
    if(position!==Number(trip.value)) moveWorker(position);
  }
  trip.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    e.preventDefault();
    if (sliding || drag) return;
    trip.focus({preventScroll:true});
    sliding={id:e.pointerId,start:Number(trip.value)};
    trip.setPointerCapture(e.pointerId);
    previewTrip(e);
  };
  trip.onpointermove=previewTrip;
  trip.onpointerup=e=>{
    if (!sliding || e.pointerId!==sliding.id) return;
    previewTrip(e);
    sliding=null;
  };
  function cancelGestures(){
    finishDrag(true);
    if(sliding){
      const {id,start}=sliding;
      sliding=null;
      if(trip.hasPointerCapture(id)) trip.releasePointerCapture(id);
      moveWorker(start);
    }
  }
  trip.onpointercancel=trip.onlostpointercapture=e=>{ if(e.pointerId===sliding?.id) cancelGestures(); };
  window.addEventListener('blur',cancelGestures);
  document.addEventListener('keydown',e=>{ if(e.key==='Escape') cancelGestures(); });

  const patches = [
    ['常一人居外', B('Before the well','打井以前')],
    ['一人之使', B('What they gained','省下的劳力')],
    ['非得一人于井中也', B('What they denied','排除误解')]
  ];
  const sewing = [
    [B('The Dings dug a well and gained a person.','丁家打井，得了一个人。'),
     B('Without context, “gained” could mean “found.”','前因后果没说清，“得”就容易被听成“找到”。')],
    [B('Someone used to fetch water. Then the Dings dug a well and gained a person.','从前常有一个人在外打水。后来丁家打井，得了一个人。'),
     B('Now we know someone used to go out for water. What can that person do once the family has a well?','现在知道打井前有人在外打水。再找找，打井后这个人能做什么？')],
    [B('The Dings’ new well freed up one person’s labor.','丁家打了井，省下了一个人的劳力。'),
     B('We know what they gained. Add the earlier job to show why.','“得”的是什么已经清楚了。再补上这个人原来的活儿，就能看出原因。')],
    [B('The new well freed the Dings’ water carrier for other work.','丁家有了井，原来在外打水的人就能做别的活儿了。'),
     B('With a well at home, the person who used to go out for water can do other work.','有了井，原来出门打水的人就能做别的活儿了。')],
    [B('The Dings gained a person by digging a well, but they found nobody in it.','丁家打井得了一个人，却没有从井里挖出人来。'),
     B('These words rule out finding someone in the well. We still need to say what the family gained.','这句话只说井里没挖出人。还得补一句，说明丁家省下了什么。')],
    [B('The Dings used to send someone out for water and found nobody in their new well.','丁家原先常有人在外打水，新井里也没有挖出人来。'),
     B('We know someone went out for water and that nobody was found in the well. We still need to explain how the well changed that person’s job.','现在知道有人在外打水，也知道井里没挖出人。还得说明打井后这个人的活儿有什么变化。')],
    [B('The Dings gained one person’s labor and found nobody in the well.','丁家省下了一个人的劳力，井里并没有挖出人来。'),
     B('The reply settles the meaning. The opening tells us whose labor they saved.','答话点明了原意。再读开头，就知道省下了谁的劳力。')],
    [B('The well freed the water carrier for other work. The Dings found nobody inside.','丁家打井后，原来打水的人能干别的活儿了。井里并没有挖出人来。'),
     B('The beginning explains the job. The ending clears up the misunderstanding.','开头交代了差事，结尾澄清了误会。两头合起来，原意就清楚了。')]
  ];
  const patchTitles = [B('A short retelling','一句转述'),B('Retelling with clues','补上线索的转述'),B('★ Context restored','★ 上下文补齐了')];
  let mask=0;
  $('resetContext').onclick=()=>{
    cancelGestures();
    mask=0;
    moveWorker(0);
    stitch();
  };
  patches.forEach((piece,i)=>{
    const b=document.createElement('button');
    b.innerHTML='<span class="pline" lang="zh" data-read-style="wenyan" data-work="穿井得一人">'+piece[0]+'</span><span class="pline"></span>';
    b.onclick=()=>{ mask^=1<<i; stitch(); };
    $('pieces').append(b);
  });
  function stitch(){
    Array.from($('pieces').children).forEach((b,i)=>{
      b.lastElementChild.textContent=L(patches[i][1]);
      b.setAttribute('aria-pressed',!!(mask & (1<<i)));
    });
    $('object').innerHTML=mask&2 ? '一人<mark>之使</mark>' : '一人';
    $('patchTitle').textContent=L(patchTitles[mask===0?0:mask===7?2:1]);
    $('sewn').textContent=L(sewing[mask][0]);
    $('insight').textContent=L(sewing[mask][1]);
    if (!reduced.matches) $('sewn').animate?.([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:260});
  }

  // A bar marks a possible sense break. It never enters the spoken or copied text.
  const lines=[
    ['宋之丁氏，|家无井|而出溉汲，|常一人居外。','sòng zhī dīng shì jiā wú jǐng ér chū gài jí cháng yī rén jū wài',
      B('The Ding family in the state of Song had no well. They went out to draw water for irrigation. One person was often away doing this.','宋国有一户姓丁的人家。家里没井，得外出打水浇地，常有一个人在外忙这件事。'),
      B('溉 means to water crops. 汲 means to draw water. Read 溉汲 together. The job explains why someone was away.','“溉”是浇灌，“汲”是打水。“溉汲”连读，交代了一个人常在外的缘由。')],
    ['及其家穿井，|告人曰：|“吾穿井|得一人。”','jí qí jiā chuān jǐng gào rén yuē wú chuān jǐng dé yī rén',
      B('After digging a well, they told someone, “We dug a well and gained a person.”','等到家里挖了井，丁家人告诉别人说：“我家打井，得了一个人。”'),
      B('及 means “by the time.” 穿 means “dig” here. 吾 is the speaker’s “I,” translated as “we” for the household.','“及”是等到。“穿”在这里指挖掘。“吾”指说话的自己，联系上下文可译为“我家”。')],
    ['有闻而传之者：|“丁氏穿井|得一人。”','yǒu wén ér chuán zhī zhě dīng shì chuān jǐng dé yī rén',
      B('Someone heard and passed it on. “The Dings dug a well and gained a person.”','有人听了就传给别人：“丁家打井，得了一个人。”'),
      B('闻 means “hear.” 之 points back to the words. Keep 有 … 者 together in meaning, “there was someone who …”','“闻”是听到。“之”指丁氏说的话。“有……者”合起来看，意思是“有一个……的人”。')],
    ['国人道之，|闻之于宋君。','guó rén dào zhī wén zhī yú sòng jūn',
      B('People in the capital discussed it and brought the report to the ruler of Song.','都城里的人议论这件事，让宋国国君也听说了。'),
      B('国人 means residents of the capital here. 道 means “tell about, spread.” This 闻 means “cause someone to hear.”','“国人”在这里指国都中的人。“道”是讲述。“闻”在这里是使人听到。')],
    ['宋君令人|问之于丁氏，|丁氏对曰：','sòng jūn lìng rén wèn zhī yú dīng shì dīng shì duì yuē',
      B('The ruler sent someone to ask the Dings about it. The family replied,','宋君派人向丁家询问这件事。丁家人回答说，'),
      B('令 means “send someone to do something.” 问之 gives the topic. 于丁氏 tells us whom to ask. 对 means “reply.”','“令”是派遣。“问之”说明问什么，“于丁氏”说明向谁问。“对”是回答。')],
    ['“得一人之使，|非得一人|于井中也。”','dé yī rén zhī shǐ fēi dé yī rén yú jǐng zhōng yě',
      B('“We gained one person’s labor. We didn’t find anyone in the well.”','“我们省下了一个人的劳力，并没有从井里挖出一个人来。”'),
      B('使 means labor here. Keep 一人之使 together as the object of 得. 非 … 也 rules out the second reading.','“使”指劳力。“一人之使”要连起来读，整体作“得”的宾语。“非……也”表示否定。')],
    ['求闻之若此，|不若无闻也。','qiú wén zhī ruò cǐ bù ruò wú wén yě',
      B('If asking around brings you news like this, you’re better off hearing nothing.','打听消息要是得到这样的结果，还不如没听说。'),
      B('The narrator speaks again. 若此 means “like this.” 不若 means “not as good as.” The criticism falls on unchecked reports.','这里又是叙述者在说话。“若此”是像这样，“不若”是比不上。末句批评的是不加核实的传闻。')]
  ].map(([groups,py,meaning,note])=>({groups:groups.split('|'),text:groups.replaceAll('|',''),py:py.split(' '),meaning,note}));
  const whole = lines.map(l=>l.text).join('');
  const mobile=matchMedia('(max-width:760px)');
  let selected=0;
  lines.forEach((line,i)=>{
    const b=document.createElement('button');
    b.className='pline verse';
    b.dataset.step=i;
    b.dataset.readStyle='wenyan';
    b.dataset.work='穿井得一人';
    b.lang='zh';
    b.dataset.nopy='';
    b.innerHTML=line.groups.map(g=>'<span class="group">'+g+'</span>').join('');
    b.onclick=()=>{Lab.stopSpeech();pickLine(i,true);};
    $('original').append(b);
  });
  function pickLine(index,fromClick=false){
    selected=index;
    const line=lines[index];
    const buttons=[...document.querySelectorAll('.verse')];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    const active=buttons[index];
    const notes=$('margin');
    if(mobile.matches){
      if(active.nextElementSibling!==notes) active.after(notes);
    }else if(notes.parentNode===$('original')) document.querySelector('.leaves').append(notes);
    let n=0;
    $('pronunciation').innerHTML=line.groups.map(group=>'<span class="group">'+Array.from(group,c=>
      /\p{Script=Han}/u.test(c)?'<ruby>'+c+'<rt>'+line.py[n++]+'</rt></ruby>':c).join('')+'</span>').join('');
    $('modern').textContent=line.meaning.zh;
    $('english').textContent=line.meaning.en;
    $('gloss').textContent=L(line.note);
    $('nextLine').textContent=L(index===lines.length-1?controls.start:controls.next);
    if(fromClick && mobile.matches){
      active.focus({preventScroll:true});
      active.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
    }
  }
  mobile.addEventListener('change',()=>pickLine(selected));
  $('nextLine').onclick=()=>{ Lab.stopSpeech(); pickLine((selected+1)%lines.length,true); };
  $('hearLine').onclick=()=>listen(lines[selected].text,$('hearLine'));
  $('readAll').onclick=()=>listen(whole,$('readAll'));
  $('stop').onclick=()=>Lab.stopSpeech();
  const endings = [
    ['求闻之若此，不若无闻也。',B('The textbook reads 求闻, seeking news. Here the narrator warns how easily a report can mislead us. Use this wording when reciting the textbook.','课文作“求闻”，即打听消息。传闻失实，听了反而受误导。背诵课文时用这一句。')],
    ['求能之若此，不若无闻也。',B('This Wikisource text has 能 where the textbook has 闻. It also adds 曰, “said,” after 有闻而传之者. The difference alone cannot tell us which wording came first.','维基文库这个版本作“求能”。在“有闻而传之者”后还多一个“曰”字。单凭这处差异，不能断定哪种写法更早。')]
  ];
  let variant=0;
  function compare(value){
    variant=value;
    const [text,note]=endings[value];
    $('school').setAttribute('aria-pressed',value===0);
    $('annals').setAttribute('aria-pressed',value===1);
    $('reporting').innerHTML=lines[2].text.replace('：',value ? '<mark>曰</mark>：' : '：');
    $('ending').innerHTML='求<mark>'+text[1]+'</mark>'+text.slice(2);
    $('variantNote').textContent=L(note);
  }
  $('school').onclick=()=>compare(0);
  $('annals').onclick=()=>compare(1);

  const Q=(q,correct,a,b,explain)=>({q,options:[correct,a,b],answer:0,explain});
  const quiz=[
    Q(B('In 得一人之使, which words name what the family gained?','“得一人之使”中，哪几个字合起来说明丁家得到了什么？'),
      B('一人之使 · one person’s labor','一人之使'),B('得一 · gain one','得一'),B('一人 · one person','一人'),
      B('得 is the verb. 一人之使 supplies its whole object. If you pause after 一人, a listener might think the family gained a person.','“得”是动词，“一人之使”整体作宾语。读到“一人”就停，听的人容易把“得一人”理解成得到了一个人。')),
    Q(B('What work kept someone away in 家无井而出溉汲?','“家无井而出溉汲”写了什么活儿？'),
      B('Fetching water to irrigate crops','外出打水浇地'),B('Digging wells for neighbors','帮邻居挖井'),B('Selling grain in the capital','进城卖粮'),
      B('汲 means to draw water. 溉 tells us its purpose, watering the fields.','“汲”是打水，“溉”是浇灌。家里没井，浇地用的水得从外面打来。')),
    Q(B('How should a translator read 穿 in 及其家穿井?','“及其家穿井”中的“穿”是什么意思？'),
      B('Dig','挖掘'),B('Wear','穿戴'),B('Pass through','穿过'),
      B('The family previously had no well. Now they dig one, so 穿 means “dig.”','前文说“家无井”，后来家中有了井。“穿”在这里就是挖掘。')),
    Q(B('Who are 国人 in this passage?','本文中的“国人”指谁？'),
      B('People in the capital','国都里的人'),B('All the rulers','各国的国君'),B('Only the Ding family','只有丁家人'),
      B('Here 国 refers to the capital. 道之 describes residents discussing the report.','这里的“国”指国都。“道之”写都城里的人议论这件事。')),
    Q(B('Compare 闻 in 有闻而传之者 and 闻之于宋君. What changes?','比较“有闻而传之者”和“闻之于宋君”，两个“闻”依次是什么意思？'),
      B('Hear, then cause someone to hear','听到，使听到'),B('Ask, then answer','询问，回答'),B('Hear, then personally verify','听到，亲自证实'),
      B('A listener hears the words. The report then reaches the ruler. He checks it in the next line.','先是有人听到，后来人们使宋君听到。核实消息是下一句才写的事。')),
    Q(B('Which detail is an interpretation that the Dings deny?','哪一种说法是丁氏明确否认的误解？'),
      B('They found a person inside the well.','从井里挖出了一个人。'),B('They dug a well.','丁家打了井。'),B('Someone used to go out for water.','从前有人外出打水。'),
      B('The listener never says “inside.” The family introduces 井中 in its denial, 非得一人于井中也.','传话人的引语里没有“井中”。“非得一人于井中也”是丁氏在否认这种理解。')),
    Q(B('Which paraphrase keeps the family’s meaning?','哪一句转述保留了丁家的原意？'),
      B('The well freed someone for other work.','打井让一个人腾出手来做别的事。'),B('A new worker came to live with them.','有个新帮工搬到了丁家。'),B('A neighbor dug the well for them.','邻居帮丁家打了井。'),
      B('Read 常一人居外 with 得一人之使. Once the family had a well, the person who used to fetch water could do other work.','联系“常一人居外”和“得一人之使”。打井以后，原来在外打水的人能做别的事了。')),
    Q(B('How did the ruler check the story?','宋君怎样核实传闻？'),
      B('He sent someone to ask the Dings.','派人向丁氏询问。'),B('He counted how many people agreed.','数一数有多少人这么说。'),B('He went to inspect the well himself.','亲自去井边察看。'),
      B('问之于丁氏 names the source. Repeated reports might all come from one listener.','“问之于丁氏”点明询问的对象。即使很多人都这样说，也可能出自同一个听者。'))
  ];

  Lab.onLang(()=>{
    cancelGestures();
    if(!Lab.topic) document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
    $('field').alt=L(controls.alt);
    const standard=document.querySelector('.lab-footer p span')?.nextSibling;
    if(standard?.nodeType===Node.TEXT_NODE && Lab.topic){
      standard.textContent=L(B('Grade 7 · Volume 1 · Unit 6 · Four Fables · Digging a Well and Gaining a Person',Lab.topic.std));
    }
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    stops.forEach((s,i)=>{
      $('stops').children[i].textContent=L(s.name);
      const panel=$('captions').children[i];
      panel.firstElementChild.textContent=L(s.speaker);
      panel.lastElementChild.textContent=L(s.voice);
    });
    showStop(current,playing);
    moveWorker();
    stitch();
    pickLine(selected);
    compare(variant);
  });
  Lab.quiz($('quiz'),quiz,{count:quiz.length});
  const feedback=$('quiz').querySelector('.feedback');
  feedback.setAttribute('role','status');
  feedback.tabIndex=-1;
  feedback.classList.add('pline');
  $('quiz').querySelector('.qnext').classList.add('pline');
  $('quiz').addEventListener('click',e=>{
    if(e.target.closest('.qnext')){
      const q=$('quiz').querySelector('.qtext');
      q.tabIndex=-1;
      q.focus();
    } else if(e.detail===0 && e.target.closest('.opt')) feedback.focus({preventScroll:true});
  });

  // Include the alternate panels, collapsed model and the exact strings sent to Lab.speak.
  const pairs=[
    ...Object.values(controls),...jobs,...stops.flatMap(s=>[s.name,s.translation,s.speaker,s.voice]),
    ...patches.map(p=>p[1]),...sewing.flat(),...patchTitles,
    ...lines.flatMap(l=>[l.meaning,l.note]),...endings.map(e=>e[1])
  ];
  const rows=items=>items.flatMap(item=>[[item.en,'en'],[item.zh,'zh']]);
  const wenyan=[whole,...lines.map(l=>l.text),...stops.map(s=>s.quote),...endings.map(e=>e[0]),...patches.map(p=>p[0]),
    '得','一人',lines[2].text.replace('：','曰：'),'“丁氏穿井得一人。”','穿井得一人','有闻而传之者','闻之于宋君'];
  const staticCopy=[...document.querySelectorAll('header [data-zh],main [data-zh]')]
    .map(el=>B(el.dataset.en ?? el.textContent,el.dataset.zh));
  const plainTitle=html=>new DOMParser().parseFromString(html,'text/html').body.textContent;
  const title=document.querySelector('h1');
  staticCopy.push(B(plainTitle(title.dataset.enHtml ?? title.innerHTML),plainTitle(title.dataset.zhHtml)));
  const feedbackCopy=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
    ...quiz.map(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh))];
  // Match the shared block reader, which strips decorative symbols from labels.
  function spokenRows(items){
    return rows(items).map(([t,lang])=>[t.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu,' ').replace(/\s+/g,' ').trim(),lang]);
  }
  Lab.readAll(()=>[
    ...spokenRows([...staticCopy,...pairs,...feedbackCopy]), ...wenyan.map(t=>[t,'zh',originalStyle])
  ]);
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
  }
})();
