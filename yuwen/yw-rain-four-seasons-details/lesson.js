(() => {
  'use strict';
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const phrases=[],t=(en,zh)=>{const p={en,zh};phrases.push(p);return p},L=p=>Lab.L(p);
  const seasons=[t('Spring','春'),t('Summer','夏'),t('Autumn','秋'),t('Winter','冬')];
  const places=[t('Paragraph 2 · Spring','第2段 · 春雨'),t('Paragraph 3 · Summer','第3段 · 夏雨'),t('Paragraph 4 · Autumn','第4段 · 秋雨'),t('Paragraph 5 · Winter','第5段 · 冬雨')];
  const anchors=['“花苞”','“芳甜”','“豆粒般”','“蛙鼓”','“水声”','“水花”','“木刻”','“温暖”'];
  const gloss=[t('flower buds','还没开放的花骨朵儿'),t('sweetly fragrant','芳香甜美'),t('the size of beans','如豆粒一般'),t('frogs drumming','蛙声如鼓'),t('the sound of water','水的声音'),t('splashes','溅起的水花'),t('woodcut','在木板上刻画后印出的版画'),t('warmth','温暖的感觉')];
  const senses=[t('◉ Sight','◉ 视觉'),t('≋ Sound','≋ 听觉'),t('⌁ Touch','⌁ 触觉'),t('♧ Smell','♧ 嗅觉')];
  const untagged=t('Choose a sense','待标注感官');
  const details=[
    {season:0,sense:0,name:t('A dripping bud','花苞滴水'),text:t('Drops hang from flower buds after the shower.','雨后，花苞上仍有水滴。'),
      note:t('Sight: the remaining drops show how rain has moistened the buds. This is indirect description.','视觉：残留的水滴写出花苞的湿润。这是借景物表现雨的侧面描写。')},
    {season:0,sense:3,name:t('Spring air','春天的空气'),text:t('The spring air seems to carry a sweet, fruity scent.','春天的空气带着果子般的芳甜。'),
      note:t('Smell: Liu compares the air with fragrant fruit. He gives an impression, without claiming fruit is nearby.','嗅觉：作者用果子的芳甜写空气。这是感受，不说明附近真有果子。')},
    {season:1,sense:2,name:t('Large drops','大雨点'),text:t('Bean-sized summer drops strike the body.','豆粒般的夏雨打在身上。'),
      note:t('Touch: drops hitting skin convey summer rain’s force. Their size also gives a visual impression.','触觉：雨点打在皮肤上，写出夏雨的劲头。大小也能带来视觉印象。')},
    {season:1,sense:1,name:t('Frogs near the pond','池塘边的蛙声'),text:t('Nearby frogs call as rain falls on lotus leaves.','雨落荷叶时，近处传来蛙鸣。'),
      note:t('Sound: nearby frogs help create a lively summer scene. Their calls describe the surroundings.','听觉：近处的蛙鸣使夏日雨景显得热闹。这是周围环境的声音。')},
    {season:2,sense:1,name:t('Water under the eaves','檐下水声'),text:t('Water sounds under the eaves accompany sleep.','檐下水声陪伴夜里的梦。'),
      note:t('Sound: water near a sleeping person supports the paragraph’s quiet, reflective mood.','听觉：伴人入梦的水声，烘托了秋雨段的安静与沉思。')},
    {season:2,sense:0,name:t('Spray on glass','玻璃上的水花'),text:t('Spray marks the window glass on an autumn night.','秋夜，窗玻璃上溅起水花。'),
      note:t('Sight: marks on the glass give autumn rain a close, visible location.','视觉：玻璃上的水花，使秋雨有了近在眼前的形态。')},
    {season:3,sense:0,name:t('Harvested fields','收割后的田野'),text:t('Bare branches and wet haystacks stand against the winter sky.','光枝和湿草垛衬着冬日的天空。'),
      note:t('Sight: the simple outlines suggest a woodcut. Surrounding objects convey winter rain indirectly.','视觉：简洁的轮廓让作者想到木刻。借周围景物写雨，属于侧面描写。')},
    {season:3,sense:2,name:t('A feeling of warmth','温暖的感觉'),text:t('Winter moisture brings the writer a feeling of warmth.','冬雨的湿润使作者感到温暖。'),
      note:t('Touch and feeling: moisture brings relief after harsh, dry wind. This does not measure the rain’s temperature.','触觉与感受：干冷之后的湿润带来舒适。这里不能读出雨水的实际温度。')}
  ];
  const viewLabels=[t('Left rain scene: next detail','左侧雨景：下一处细节'),t('Right rain scene: next detail','右侧雨景：下一处细节')];
  const selectLabels=[t('Left illustration: season','左侧雨景的季节'),t('Right illustration: season','右侧雨景的季节')];
  const pause=t('Pause rain','暂停雨景'),play=t('Play rain','播放雨景');
  const paints=all('.paint'),panes=all('.pane'),selectors=all('.glass select');
  const state={season:[0,1],detail:[0,0],paused:matchMedia('(prefers-reduced-motion: reduce)').matches,time:0};
  let last=0,onscreen=true;
  panes.forEach(p=>{const row=document.createElement('div');row.className='detail-controls';p.querySelector('.reading').append(row)});
  function draw(){paints.forEach((p,i)=>RainPaint.draw(p.querySelector('canvas'),state.season[i],state.detail[i],state.time))}
  function renderPair(){
    panes.forEach((p,i)=>{
      const s=state.season[i],idx=s*2+state.detail[i],d=details[idx];
      const sel=selectors[i];sel.innerHTML=seasons.map((v,j)=>`<option value="${j}">${L(v)}</option>`).join('');sel.value=s;sel.setAttribute('aria-label',L(selectLabels[i]));
      const r=p.querySelector('.reading');r.querySelector('.folio').textContent=L(places[s]);r.querySelector('.anchor').textContent=anchors[idx];
      r.querySelector('.gloss').textContent=L(gloss[idx]);
      r.querySelector('.gloss').lang=Lab.lang;
      r.querySelector('[id^="cap"]').textContent=L(d.note);
      p.querySelector('.paint').setAttribute('aria-label',L(viewLabels[i]));
      r.querySelector('.detail-controls').innerHTML=details.slice(s*2,s*2+2).map((v,j)=>`<button aria-pressed="${j===state.detail[i]}" data-detail="${j}">${L(v.name)}</button>`).join('');
      r.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{state.detail[i]=+b.dataset.detail;renderPair();r.querySelector(`[data-detail="${state.detail[i]}"]`).focus({preventScroll:true})});
    });
    $('#motion').textContent=L(state.paused?play:pause);$('#motion').setAttribute('aria-pressed',String(state.paused));draw();
  }
  selectors.forEach((s,i)=>s.onchange=()=>{state.season[i]=+s.value;state.detail[i]=0;renderPair()});
  paints.forEach((p,i)=>p.onclick=()=>{state.detail[i]=1-state.detail[i];renderPair()});
  $('#motion').onclick=()=>{state.paused=!state.paused;last=0;renderPair()};
  $('#replay').onclick=()=>{state.time=0;last=0;state.paused=false;renderPair()};
  $('#start').onclick=()=>{state.season=[0,1];state.detail=[0,0];state.time=0;last=0;state.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;renderPair()};
  new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;last=0},{rootMargin:'70px'}).observe($('#pair'));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change',e=>{if(e.matches){state.paused=true;renderPair()}});
  function frame(now){if(!document.hidden&&onscreen&&!state.paused){if(last)state.time+=Math.min((now-last)/1000,.04);draw();last=now}else last=0;requestAnimationFrame(frame)}
  requestAnimationFrame(frame);

  /* Reversible sensory notebook. Only a completed drop changes a tag. */
  const tags=Array(8).fill(null);let selected=0,dragged=null,picks=[0,4];
  const tagCount=t('details tagged','处细节已标注');
  const reference=t('Show one reading','填入一种读法'),clearTag=t('Remove this tag','撤销这张标注');
  const tagMessages=[t('Pick a detail and try a sensory tag.','选一处细节，试着标注感官。'),t('Tag saved. Your choice remains on the card.','标注已保存。卡片上保留了你的选择。'),t('Tag removed. You can choose another sense.','标注已撤销。可以再选一种感官。'),t('One reading added to all eight cards. You can change any tag.','八张卡片已填入一种读法。每处标注都可以修改。'),t('Tags cleared. Spring and autumn examples are restored.','标注已清除。对照例子已恢复为春雨和秋雨。')];
  let tagMessage=0;
  const selectedText=t('Selected detail','当前细节');
  const compareLabel=t('Comparison examples','对照例子');
  const arts=[
    '<path d="M0 65Q38 14 150 28"/><path d="M40 40Q60 8 91 12"/><ellipse cx="100" cy="31" rx="22" ry="7" transform="rotate(20 100 31)"/><circle cx="144" cy="46" r="4"/>',
    '<path d="M70 75L80 38"/><ellipse cx="80" cy="40" rx="49" ry="11"/><path d="M34 6l-4 18m42-22l-4 18m44-17l-4 18m47-13l-4 18"/>',
    '<path d="M16 6H160V72H16ZM87 6V72M16 40H160"/><path d="M45 16l-3 15m78-12l-3 15m-56 18l-3 15"/>',
    '<path d="M45 76L60 15M54 42L25 20M56 35L90 13M105 68Q125 16 146 68ZM0 74H180"/>'
  ];
  function notePick(idx){const s=details[idx].season,old=picks.findIndex(v=>details[v].season===s);if(old>=0)picks[old]=idx;else picks=[...picks.slice(-1),idx];}
  function renderCards(){
    $('#pages').innerHTML=seasons.map((s,j)=>`<article class="season-page"><div class="season-art" aria-hidden="true"><svg viewBox="0 0 180 80" fill="none" stroke="currentColor" stroke-width="2">${arts[j]}</svg></div><h3>${L(places[j])}</h3>${details.map((d,i)=>d.season===j?`<button draggable="true" class="detail-card ${i===selected?'selected':''}" data-card="${i}" aria-pressed="${i===selected}"><span>${L(d.text)}</span><small>${tags[i]===null?L(untagged):L(senses[tags[i]])}</small></button>`:'').join('')}</article>`).join('');
    $('#senses').innerHTML=senses.map((s,i)=>`<button data-sense="${i}" aria-pressed="${tags[selected]===i}">${L(s)}</button>`).join('')+`<button id="removeTag">${L(clearTag)}</button>`;
    all('[data-card]').forEach(b=>{
      const idx=+b.dataset.card;
      b.onclick=()=>{selected=idx;notePick(idx);renderCards();renderPicks();$(`[data-card="${idx}"]`).focus({preventScroll:true})};
      b.ondragstart=e=>{dragged=idx;e.dataTransfer.setData('application/x-rain-detail',String(idx));e.dataTransfer.setData('text/plain',String(idx));e.dataTransfer.effectAllowed='copy';b.classList.add('dragging')};
      b.ondragend=cancelDrag;
    });
    all('[data-sense]').forEach(b=>{
      const i=+b.dataset.sense;
      b.onclick=()=>{tags[selected]=tags[selected]===i?null:i;tagMessage=tags[selected]===null?2:1;renderCards();$(`[data-sense="${i}"]`).focus({preventScroll:true})};
      b.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-rain-detail')){e.preventDefault();e.dataTransfer.dropEffect='copy';b.classList.add('dragover')}};
      b.ondragleave=()=>b.classList.remove('dragover');
      b.ondrop=e=>{e.preventDefault();if(!e.dataTransfer.types.includes('application/x-rain-detail'))return;const id=Number(e.dataTransfer.getData('application/x-rain-detail'));if(dragged===null||id!==dragged||!Number.isInteger(id)||id<0||id>=details.length)return;selected=id;tags[selected]=i;tagMessage=1;notePick(selected);cancelDrag();renderCards();renderPicks();$(`[data-sense="${i}"]`).focus({preventScroll:true})};
    });
    $('#removeTag').onclick=()=>{tags[selected]=null;tagMessage=2;renderCards();$('#removeTag').focus({preventScroll:true})};
    $('#count').textContent=`${tags.filter(v=>v!==null).length} / 8 · ${L(tagCount)}`;
    $('#sort').textContent=L(reference);
    $('#reason h3').textContent=L(details[selected].name);$('#reason p:last-child').textContent=L(details[selected].note);
    $('#tag-feedback').textContent=L(tagMessages[tagMessage]);
    // Selected and assigned states stay separate: the note is a reading, never a correctness claim.
    $('#reason').setAttribute('aria-label',L(selectedText));
  }
  function cancelDrag(){dragged=null;all('.dragover,.dragging').forEach(b=>b.classList.remove('dragover','dragging'))}
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
  // Native HTML dragging itself emits pointercancel; dragend handles cancellation.
  window.addEventListener('blur',cancelDrag);
  $('#sort').onclick=()=>{details.forEach((d,i)=>tags[i]=d.sense);tagMessage=3;renderCards()};
  $('#clear').onclick=()=>{tags.fill(null);selected=0;picks=[0,4];tagMessage=4;cancelDrag();renderCards();renderPicks()};
  function renderPicks(){
    $('#picks').setAttribute('aria-label',L(compareLabel));
    $('#picks').innerHTML=picks.map(i=>`<article><p class="folio">${L(places[details[i].season])}</p><p>${L(details[i].text)}</p></article>`).join('');
  }
  const showSample=t('Read an example','查看例文'),hideSample=t('Hide example','收起例文');
  $('#example').onclick=()=>{$('#sample').hidden=!$('#sample').hidden;renderSample()};
  function renderSample(){$('#example').textContent=L($('#sample').hidden?showSample:hideSample);$('#example').setAttribute('aria-expanded',String(!$('#sample').hidden))}
  $('#undo').onclick=()=>{picks.reverse();renderPicks()};
  // Student writing remains in the browser and survives language changes.

  /* The structure thread keeps all four paragraphs between two movable pins. */
  let pins=[true,true],opening=0;
  const pinFirst=t('Pin the opening','固定开头'),unpinFirst=t('Unpin the opening','松开开头');
  const pinLast=t('Pin the ending','固定结尾'),unpinLast=t('Unpin the ending','松开结尾');
  const echoes=[
    t('Pin both ends to trace one feeling through the four seasons.','固定两端，看看同一种感情怎样贯穿四季。'),
    t('The opening states the writer’s affection. Each season gives it specific support.','开头先表明喜欢雨。四季段落为这份喜欢提供具体内容。'),
    t('The ending returns to affection after the seasonal descriptions. Add the opening to compare.','结尾在四季描写之后再次抒情。固定开头，作一个对照。'),
    t('Opening and ending express affection. Between them, seasonal details make that affection concrete. This is an echo.','开头和结尾都表达爱雨之情。中间的四季细节使这份感情具体可感。这叫首尾呼应。')
  ];
  const beginnings=[
    {start:t('New leaves and swaying buds introduce spring.','从初生的叶子和摇动的花苞写起。'),why:t('The season appears through plants. Rain then changes their appearance.','先写植物带出春天，再写雨使它们改变。')},
    {start:t('Summer is introduced in comparison with spring.','承接春雨，转入夏天的不同情趣。'),why:t('The transition invites comparison before describing forceful drops.','过渡句先引出比较，再写有劲的雨点。')},
    {start:t('Golden fields and ripening fruit introduce autumn.','从金黄的田野和成熟的果实写起。'),why:t('Harvest marks the season before the mood becomes reflective.','先用收获景象点明季节，再转入沉思。')},
    {start:t('Winter rain often becomes snow. Rain still visits the south occasionally.','先写冬天的雨常化作雪，再写南国偶有冬雨。'),why:t('The opening signals a seasonal change. Later descriptions emphasize simple outlines.','开头交代季节变化，后文着重写简洁的轮廓。')}
  ];
  function renderThread(){
    $('#first').textContent=L(pins[0]?unpinFirst:pinFirst);$('#last').textContent=L(pins[1]?unpinLast:pinLast);
    ['first','last'].forEach((id,i)=>$('#'+id).setAttribute('aria-pressed',String(pins[i])));
    $('#line').classList.toggle('connected',pins.every(Boolean));
    $('#line').innerHTML=seasons.map((s,i)=>`<button data-opening="${i}" aria-pressed="${opening===i}">${L(s)}</button>`).join('');
    all('[data-opening]').forEach(b=>b.onclick=()=>{opening=+b.dataset.opening;renderThread();$(`[data-opening="${opening}"]`).focus({preventScroll:true})});
    $('#echo').textContent=L(echoes[(pins[0]?1:0)+(pins[1]?2:0)]);
    const pair=opening===3?[2,3]:[opening,opening+1];
    $('#openings').innerHTML=pair.map(i=>`<article><h4>${L(places[i])}</h4><p>${L(beginnings[i].start)}</p><p>${L(beginnings[i].why)}</p></article>`).join('');
  }
  $('#first').onclick=()=>{pins[0]=!pins[0];renderThread()};$('#last').onclick=()=>{pins[1]=!pins[1];renderThread()};
  $('#thread-reset').onclick=()=>{pins=[true,true];opening=0;renderThread()};

  /* Study the same local image at three reversible magnifications. */
  let crop=0,imagine=false;
  const cropNotes=[
    {title:t('Visible evidence · Full print','可见证据 · 全图'),body:t('Slanted rain lines cross the river and bridge. The bridge leads your eye toward the walkers.','斜雨线穿过河面与桥面。桥的斜向走势把目光引向行人。'),origin:'50% 50%',zoom:1},
    {title:t('Visible evidence · Raft','可见证据 · 木筏'),body:t('Thin dark lines continue across the open river. A small figure stands on the narrow raft.','细密的深色雨线穿过开阔河面。小小的人影站在细长木筏上。'),origin:'27% 53%',zoom:2.3},
    {title:t('Visible evidence · Walkers','可见证据 · 行人'),body:t('Umbrellas and bent bodies show people responding to rain. This resembles indirect description in writing.','伞与俯身行走的姿态，写出人对雨的反应。这与文字中的侧面描写相似。'),origin:'59% 66%',zoom:2.2}
  ];
  const imagineOn=t('Add an imagined sound','加一处想象的声音'),imagineOff=t('Return to visible evidence','回到可见证据');
  const imagined=t('Imagined sound: rain pattering on umbrellas. This is a possible addition by a viewer. The print contains no recording.','想象的声音：雨点打在伞面上，发出啪嗒声。这是观者的补充想象。版画没有记录声音。');
  const evidenceOnly=t('Visible evidence is on the image. An imagined sound needs to be labelled as an inference.','可见证据能在图上指出来。联想到的声音需要注明是推想。');
  const imageAlt=t('Hiroshige’s print: slanting rain, a raft, and people crossing a wooden bridge with umbrellas.','广重版画：斜雨中有一只木筏，行人撑伞走过木桥。');
  function renderPrint(){
    $('#frame').style.setProperty('--zoom',cropNotes[crop].zoom);$('#frame').style.setProperty('--origin',cropNotes[crop].origin);
    $('#frame img').alt=L(imageAlt);all('#crops button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===crop)));
    $('#study .folio').textContent=L(cropNotes[crop].title);$('#study p:last-child').textContent=L(cropNotes[crop].body);
    $('#listen').textContent=L(imagine?imagineOff:imagineOn);$('#listen').setAttribute('aria-expanded',String(imagine));
    $('#imagined').textContent=L(imagine?imagined:evidenceOnly);
  }
  all('#crops button').forEach((b,i)=>b.onclick=()=>{crop=i;renderPrint()});
  $('#listen').onclick=()=>{imagine=!imagine;renderPrint()};
  function imageFailed(){$('#frame img').hidden=true;$('#imageFallback').hidden=false;all('#crops button').forEach(b=>b.disabled=true)}
  $('#frame img').addEventListener('error',imageFailed);if($('#frame img').complete&&!$('#frame img').naturalWidth)imageFailed();

  const q=(en,zh,options,answer,exEn,exZh)=>({q:t(en,zh),options:options.map(v=>t(...v)),answer,explain:t(exEn,exZh)});
  const quiz=[
    q('What does the opening establish?','开头首先交代什么？',[
      ['The writer likes rain in every season.','作者喜欢各个季节的雨。'],['The dates of four storms.','四场雨的具体日期。'],['A scientific definition of rain.','雨的科学定义。']],0,
      'Affection is stated first. The seasonal scenes develop that feeling.','先表明爱雨的感情，后用四季雨景展开。'),
    q('How are the middle paragraphs arranged?','中间四个段落按什么顺序展开？',[
      ['From the loudest storm to the quietest.','从最响的雨写到最轻的雨。'],['Spring, summer, autumn, winter.','春、夏、秋、冬。'],['From the nearest place to the farthest.','从近处写到远处。']],1,
      'The seasonal sequence gives the descriptions a clear order.','四季的时间顺序，使描写有清楚的条理。'),
    q('Which detail mainly appeals to hearing?','哪处细节主要诉诸听觉？',[
      ['Green new leaves.','碧绿的新叶。'],['A moist feeling on skin.','皮肤感到湿润。'],['Water sounding under the eaves.','屋檐下传来水声。']],2,
      'The water sound is auditory evidence. The other choices suggest sight and touch.','水声是听觉细节。另两项分别偏向视觉和触觉。'),
    q('Which example shows rain indirectly?','哪一例通过侧面描写表现雨？',[
      ['A drop is bean-sized.','雨点像豆粒般大。'],['Buds keep dripping after a shower.','雨后花苞继续滴水。'],['Drops strike someone’s skin.','雨点打在人的皮肤上。']],1,
      'The bud shows rain’s effect on a surrounding object.','花苞的变化，表现了雨对周围景物的作用。'),
    q('What does the return to affection near the ending do?','结尾再次表达爱雨之情，有什么作用？',[
      ['It echoes the opening after the seasonal scenes.','在四季描写后，与开头相呼应。'],['It begins a fifth seasonal description.','开始写第五个季节。'],['It changes the subject to a different author.','把话题改为另一位作者。']],0,
      'The middle supplies concrete experiences for the affection stated at both ends.','中间的具体感受，为首尾表达的爱雨之情提供了内容。'),
    q('How do the spring and summer openings differ?','春雨段与夏雨段的开头有何不同？',[
      ['Both begin by stating a temperature.','都先报气温。'],['Summer begins with a harvest scene.','夏雨段先写收获。'],['Spring begins with plants; summer introduces a comparison.','春雨段先写植物，夏雨段承接比较。']],2,
      'Spring uses leaves and buds. The summer transition prepares a contrast in rain’s character.','春雨段从叶子、花苞写起。夏雨段的过渡引出雨的不同性情。'),
    q('Which statement stays within the print’s evidence?','哪项说法符合版画提供的证据？',[
      ['The rain measured 30 millimeters.','这场雨的雨量为30毫米。'],['Slanted lines depict rain near people carrying umbrellas.','斜线表现雨，行人撑着伞。'],['The umbrella sounded louder than the river.','伞面的雨声比河水更响。']],1,
      'Lines and umbrellas are visible. Rainfall totals and loudness need other evidence.','雨线和伞可以看见。雨量和响度需要其他证据。'),
    q('Which comparison connects a sense with paragraph meaning?','哪项比较把感官细节与段意联系起来？',[
      ['Spring buds show moisture; autumn water sounds support quiet reflection.','春日花苞显出湿润；秋夜水声烘托沉思。'],['Both passages contain the word rain.','两段都有雨字。'],['All rain must feel the same to every writer.','每个作者对雨的感觉都相同。']],0,
      'A useful comparison names a detail, its sense, and the effect in its paragraph.','有效的比较要说明具体细节、感官，以及它在段落中的作用。')
  ];

  /* Inventory includes all fixed states. Numeric counters and student writing stay live. */
  all('.rain [data-zh]').forEach(el=>t(el.textContent,el.dataset.zh));
  const fixed=all('.rain [lang]:not([data-zh])').filter(el=>el.textContent.trim()&&!el.closest('[data-read-live]')).map(el=>[el.textContent,el.lang]);
  function inventory(){
    const rows=phrases.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]);rows.push(...fixed,...anchors.map(v=>[v,'zh',{style:'prose',work:'雨的四季'}]));
    for(const el of all('.rain [data-nav]'))rows.push([el.dataset.nav,'en'],[el.dataset.navZh,'zh']);
    for(const el of all('.rain [data-label-en]'))rows.push([el.dataset.labelEn,'en'],[el.dataset.labelZh,'zh']);
    for(const lang of ['en','zh']){
      rows.push([Lab.UI.right[lang],lang],[Lab.UI.wrong[lang],lang],[Lab.UI.nextQ[lang],lang],[Lab.UI.again[lang],lang]);
      for(const item of quiz)rows.push([Lab.UI.wrong[lang]+item.options[item.answer][lang],lang]);
    }
    return rows;
  }
  Lab.ready(()=>{
    Lab.quiz($('#quiz'),quiz,{count:quiz.length});
    const qroot=$('#quiz');qroot.querySelector('.feedback').setAttribute('role','status');
    qroot.querySelector('.qtext').tabIndex=-1;
    qroot.addEventListener('click',e=>{
      if(e.target.closest('.opt'))qroot.querySelector('.qnext').focus({preventScroll:true});
      if(e.target.closest('.qnext'))qroot.querySelector('.qtext').focus({preventScroll:true});
    });
    // A completed quiz score varies with the learner. It is a browser-voice live value.
    new MutationObserver(()=>{qroot.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''))}).observe(qroot,{childList:true,subtree:true});
    Lab.readAll(()=>Lab.blockTexts($('.rain')));
    if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(inventory);
    else Lab.readAll(inventory);
  });
  Lab.onLang(()=>{cancelDrag();renderPair();renderCards();renderPicks();renderSample();renderThread();renderPrint();
    all('[data-label-en]').forEach(el=>el.setAttribute('aria-label',el.dataset[Lab.lang==='zh'?'labelZh':'labelEn']));
    $('#draft').setAttribute('lang',Lab.lang==='zh'?'zh-CN':'en');
    document.title=$('.rain h1').textContent+' | '+L(Lab.UI.home);
  });
})();
