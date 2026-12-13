(() => {
  'use strict';
  const {$, $$, L} = Lab;
  // A touch reader opened before a phone rotation can retain its old horizontal position.
  window.addEventListener('resize',()=>{
    const reader=$('.lab-hsay');
    if(reader && reader.getBoundingClientRect().right>document.documentElement.clientWidth){
      reader.style.left=Math.max(0,document.documentElement.clientWidth-reader.offsetWidth-5)+'px';
    }
  });
  const copy = [];
  const t = (en, zh) => {
    const pair = {en,zh};
    copy.push(pair);
    return pair;
  };
  const rows = pairs => pairs.flatMap(p => [[p.en,'en'], [p.zh,'zh']]);
  const labels = {
    frames:t('Three moments in the story','故事中的三个时刻'),
    next:t('Next scene →','下一幕 →'), first:t('Back to the door ↺','回到木门 ↺'),
    play:t('▶ Play','▶ 播放'), pause:t('Ⅱ Pause','Ⅱ 暂停'),
    audio:t('Xiao Yu reads Pear Blossoms Along the Post Road in Mandarin','肖玉朗读《驿路梨花》'),
    photo:t('Sunlight passing through clusters of white pear blossoms on dark branches','深色树枝上，阳光透过一簇簇白梨花'),
    hide:t('Show one draft','只看一稿'), show:t('Compare drafts','对照两稿'),
    cues:t('Source details behind this draft','这篇改写的课文依据'),
    writing:t('Your opening','我的开头'), cut:t('A detail I cut and why','我舍去的细节和理由'),
    empty:t('Write a few words above to preview or download.','先在上面写几句话，再试读或下载。'),
    proof:t('Preview both','对照试读'), close:t('Close preview','收起试读'),
    saved:t('Download requested. Check your browser’s downloads.','已请求下载。请查看浏览器的下载记录。'),
    blank:t('Still to write','待补写'),
    standards:t('Chinese Language Arts · Grade 7, Book 2 · Choosing Material · Pear Blossoms Along the Post Road','统编语文七年级下册 · 写作《怎样选材》·《驿路梨花》'),
    standard:t('Georgia ELA 7.T.T.1','美国佐治亚州英语语言艺术 7.T.T.1')
  };
  const scenes = [
    {
      name:t('Door','木门'), quote:'“请进！”', gloss:'“Come in!”',
      alt:t('Two hikers approach a dark hut. A flashlight picks out the invitation on its door.','两名赶路人走近漆黑的小屋，手电筒照亮了门上的“请进”。'),
      line:t('We might have to sleep outside. Then Yu’s flashlight caught two words on a door. “Come in!”','眼看就要露宿山林了。老余的手电光一晃，木门上写着“请进”！'),
      note:t('The hut is dark and silent. The words on the door tell the hikers they can go inside and rest.','屋里没有灯，也没有人声。门上这两个字让赶路人知道，可以进去歇脚了。'),
      evidence:t('A charcoal invitation on a wooden door','木门上用黑炭写的邀请')
    },
    {
      name:t('Rice','送米'), quote:'“肩上扛着一袋米”', gloss:'“carrying a sack of rice on his shoulder”',
      alt:t('An older traveler carries a sack up the trail toward the glow of the fire.','屋里燃起了火。老人扛着米，沿山路走来。'),
      line:t('After supper, the door opened. An older man stood there with a sack of rice.','我们生了火，吃过了饭。门开了，老人肩上扛着一袋米。'),
      note:t('We first take him for the owner. He once ate here too. Now he has come back with supplies.','我们以为屋主回来了。原来老人也在这里吃过饭。这回，他专程来送粮。'),
      evidence:t('A former guest brings a sack of rice','曾在小屋吃过饭的老人扛米回来')
    },
    {
      name:t('Roof','补屋'), quote:'“给屋顶加点儿草”', gloss:'“add a little thatch to the roof”',
      alt:t('Morning sunlight falls on a bundle of fresh thatch lifted to the roof.','晨光里，一束新草被送上屋顶。'),
      line:t('At dawn, we stayed to help the older traveler mend the hut.','天亮了。我们没急着赶路，留下来和老人一起修小屋。'),
      note:t('The guests now help the next travelers. The story mentions thatch and drainage ditches. The ladder is the illustrator’s guess.','借宿的人也开始照顾后来人。课文写了给屋顶加草、挖深排水沟。梯子是画者的想象。'),
      evidence:t('Guests stay to repair the hut','借宿的人留下来修屋')
    }
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, playing = !motion.matches, timer, elapsed = 0, start;
  const length = 8500;
  const turn = $('#turn');
  function selectFrame(i){
    playing=false; frame=i; elapsed=0;
    $('#story').setAttribute('aria-live','polite');
    drawFrame(); schedule();
  }
  turn.onclick=()=>selectFrame((frame+1)%scenes.length);
  const frames = $('#frames');
  const shotButtons = scenes.map((scene,i) => {
    const b = document.createElement('button');
    b.onclick = () => selectFrame(i);
    frames.append(b);
    return b;
  });
  function drawFrame(){
    const scene = scenes[frame];
    $('#night').dataset.frame = frame;
    turn.textContent=L(frame===2?labels.first:labels.next);
    $('#hills').setAttribute('aria-label', L(scene.alt));
    $('#story').textContent = L(scene.line);
    $('#excerpt').textContent = scene.quote;
    $('#translation').hidden = Lab.lang === 'zh';
    $('#translation').textContent = Lab.lang === 'en' ? scene.gloss : '';
    $('#notice').textContent = L(scene.note);
    shotButtons.forEach((b,i) => b.setAttribute('aria-pressed', String(i===frame)));
  }
  function playLabel(){
    $('#night').classList.toggle('still', !playing);
    $('#story').setAttribute('aria-live',playing?'off':'polite');
    $('#play').textContent = L(playing ? labels.pause : labels.play);
  }
  function schedule(){
    clearTimeout(timer);
    playLabel();
    if (!playing) return;
    start=performance.now();
    timer=setTimeout(()=>{
      elapsed=0;
      if (frame===2) playing=false;
      else { frame++; drawFrame(); }
      schedule();
    }, length-elapsed);
  }
  function pause(){
    if (playing) elapsed = Math.min(length,elapsed+performance.now()-start);
    playing=false;
    schedule();
  }
  function replay(){
    frame=0; elapsed=0; playing=true;
    $('#hills').getAnimations({subtree:true}).forEach(a=>{ if (a.animationName) a.currentTime=0; });
    drawFrame(); schedule();
  }
  $('#play').onclick = () => {
    if (playing) pause();
    else if (frame===2 && elapsed===0) replay();
    else { playing=true; schedule(); }
  };
  $('#replay').onclick = replay;
  motion.addEventListener('change',()=>{ if(motion.matches) pause(); });
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) pause(); });
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting && playing) pause();
    }).observe($('.exhibit'));
  }
  const reading=$('#reading');
  $('#audioFile').href=reading.src;
  function audioFallback(show){
    $('#audioError').hidden=$('#audioFile').hidden=!show;
  }
  reading.onplay = () => { pause(); Lab.stopSpeech(); };
  reading.onplaying = () => audioFallback(false);
  reading.onerror = () => audioFallback(true);
  if(reading.error || !reading.canPlayType('audio/mp4; codecs="mp4a.40.2"')){
    reading.hidden=true;
    reading.onerror();
  }
  reading.ontimeupdate=()=>{ if(!reading.paused && Lab.speaking()) reading.pause(); };
  const photo = $('.photoSpread img');
  photo.onerror = () => { photo.closest('figure').hidden=true; $('.photoSpread').classList.add('noPhoto'); };
  if(photo.complete && !photo.naturalWidth) photo.onerror();

  // Index by scene. The two projects own independent permutations of the same budget.
  const plans = [
    {
      name:t('A · Finding shelter','甲 · 终于能歇脚'),
      aim:t('Let readers feel worry give way to relief.','让读者跟着赶路人，从担心露宿到安心歇脚。'),
      lead:[
        t('The cold wind makes us worry. The invitation lets us breathe again.','冷风吹得人发愁。读到“请进”，才松了一口气。'),
        t('The draft focuses on the man’s return and gives less space to the hikers’ relief.','老人再访成了重点。“我们”松一口气的过程写得少了。'),
        t('The digging draws attention away from the relief of finding shelter.','挖沟的动作写得细，读者就更关注清晨的劳动。安心借宿的感受反倒淡了。')
      ],
      hint:t('Start just before the hikers see the door.','可以从看见木门前的那一刻写起。')
    },
    {
      name:t('B · Passing it on','乙 · 把好意传下去'),
      aim:t('Show how people who receive help become helpers.','让读者看见，受人帮助的过路人怎样又帮了别人。'),
      lead:[
        t('The prepared bed and water show care before we arrived. Our own turn as helpers gets less room.','铺好的床和备好的水写出了前人的用心。轮到“我们”帮忙时，笔墨就少了。'),
        t('The flashback explains his return. The man who needed food now carries it up the mountain.','插叙点明了老人再来的原因。上回他吃了这里的米，这回他扛米上山。'),
        t('They deepen the ditches for the next people who need the shelter.','他们挖深排水沟，是为了让后来借宿的人也能用上小屋。')
      ],
      hint:t('Try starting with the sack on the man’s shoulder.','可以先让读者看见老人肩上的米袋。')
    }
  ];
  const cuts = [
    t('“Inside the hut” skips the moment when the hikers read “Come in!” on the door.','“进了小屋”只交代赶路人进了门，省掉了他们看见“请进”的经过。'),
    t('The delivery links night and morning. We lose the reason the man came back.','送米连起了夜晚和清晨。老人为什么回来，文中没有展开。'),
    t('Repairs make a brief ending. We learn that the guests helped, but never see them adding thatch.','修屋成了简短的收尾。读者知道他们帮了忙，却看不见加草的动作。')
  ];
  const cutBed=t('Moving straight from “Inside the hut” to the visitor skips the bedding someone prepared.','从“进了小屋”直接写到来客，就省掉了别人铺好的床。');
  const sizes = [null,t('Link','过渡'),t('Brief','略写'),t('Full','详写')];
  const original = () => [[3,2,1],[1,2,3]];
  let project=0, weights=original(), compare=false;

  // Use the same sentence in the close-up and the paragraph, even after a swap.
  const highlights=[
    [t('Then Yu’s flashlight caught “Come in!” on the door.','手电光落在门板上，照出了“请进”两个字。'),
     t('He had found rice here just when his food ran out.','干粮吃完了，幸亏这屋里有米。'),
     t('I remembered the wind and felt grateful for that roof.','想起昨晚的冷风，我才知道有个屋顶多好。')],
    [t('Someone had spread straw on the bamboo bed.','竹床上铺好了稻草。'),
     t('He wanted to replace the rice he had eaten here.','他一直惦记着给小屋补上米。'),
     t('The next traveler would have a dry place to sleep.','下一个赶夜路的人，也能在这里避雨了。')]
  ];
  const closeup=(p,w,lang)=>highlights[p][w.indexOf(3)][lang];
  function wording(p,w,lang){
    const [door,rice,roof] = w;
    const zh = lang==='zh';
    const highlight=closeup(p,w,lang);
    let a,b,c;
    if(zh){
      a = door===1 ? '进了小屋，' : [
        ['门板上写着“请进”。这下我们能安心过夜了。','山风吹得脸发凉，今晚怕是得睡在野外了。'+highlight+'我们总算有地方歇脚了。'],
        ['小屋里没人。竹床上却铺好了稻草。','小屋里不见人影，木门上却写着“请进”。'+highlight+'靠墙的竹筒里还装满了水。']
      ][p][door-2];
      b = rice===1 ? '老人送米后的第二天，' :
        (door===1?'我们吃了顿热饭。':'')+
        (rice===3?'一位老人推门进来了。上个月，他在山里迷了路。'+
          (p===0?highlight+'他大概也松了口气。':'他靠这里的米填饱了肚子。'+highlight)+'这回，他扛来了一袋米':
          '一位在这里吃过饭的老人扛米来了')+(roof===1?'，':'。');
      c = roof===1 ? '次日又和我们一起修屋。' :
        (rice===1?'':'天亮了，')+'我和老余跟老人一起给屋顶添草。'+
        (roof===3?'屋前屋后的排水沟，我们又往深处挖了挖。'+highlight:'');
    }else{
      a = door===1 ? 'Inside the hut, ' : [
        ['The door said “Come in!” We had a place to sleep at last. ','A cold wind stung our faces. We might have to sleep outside. '+highlight+' We could rest at last. '],
        ['The hut stood empty. Someone had laid straw on the bed. ','The hut stood empty, but the door said “Come in!” '+highlight+' A bamboo tube stood full of water by the wall. ']
      ][p][door-2];
      b = rice===1 ? 'The morning after a visitor brought rice, ' :
        (door===1?'we finished our meal. ':'')+
        (rice===3?'An older man came in. Last month he had lost his way. '+
          (p===0?highlight+' He must have felt the same relief. ':'He had found a meal in this hut. '+highlight+' ')+'This time he brought a sack of rice':
          'An older man who had eaten here brought rice')+(roof===1?' ':'. ');
      c = roof===1 ? 'and stayed for repairs at dawn.' :
        (rice===1?'':'At daybreak, ')+ 'Yu and I helped him thatch the roof.'+
        (roof===3?' We dug the drainage ditches deeper in front of the hut and behind it. '+highlight:'');
    }
    return [a,b,c];
  }
  const nums = [null,t('1 space','一格'),t('2 spaces','两格'),t('3 spaces','三格')];
  function key(i,n,lang){return [scenes[i].name[lang],sizes[n][lang],nums[n][lang]].join(' · ');}
  function cue(i,n,lang,p){
    let evidence = n===1 ? [tLink.door,tLink.rice,tLink.roof][i] : scenes[i].evidence;
    if(i===0 && p===1 && n>1) evidence=n===2?tLink.bed:tLink.water;
    if(i===1 && n===3) evidence=tLink.lost;
    if(i===2 && n>1) evidence=n===2?tLink.thatch:tLink.ditch;
    return [key(i,n,lang),evidence[lang]];
  }
  const tLink = {
    door:t('Entering the hut','进屋'),rice:t('A delivery of rice','老人送米'),roof:t('Morning repairs','清晨修屋'),
    bed:t('Straw on a bamboo bed','竹床上铺着稻草'),water:t('The invitation, straw bedding and a full bamboo water tube','门上的邀请、稻草铺和装满水的竹筒'),
    lost:t('The man lost his way last month. Now he brings rice.','上个月迷了路的老人，如今扛米回来'),
    thatch:t('Adding thatch to the roof','给屋顶加草'),ditch:t('Adding thatch and deepening the ditches','给屋顶加草，挖深排水沟')
  };
  const trade=(w,lang)=>{
    const full=scenes[w.indexOf(3)].name[lang], link=scenes[w.indexOf(1)].name[lang];
    const end=w[2]===1;
    return lang==='zh' ? '详写“'+full+'”，用“'+link+'”'+(end?'收尾。':'过渡。') :
      'Zoom in on the '+full.toLowerCase()+'. '+(end?'End with a hint of the repairs.':
        w[0]===1?'Enter the hut in a few words.':'Let the rice delivery link night and morning.');
  };
  function buildDesk(){
    $('#budget').innerHTML=scenes.map((s,i)=>`<div class="sceneRow"><b>${L(s.name)}</b>${[3,2,1].map(n=>
      `<button data-scene="${i}" data-cost="${n}" aria-label="${key(i,n,Lab.lang)}"><span class="pips" aria-hidden="true">${'<i></i>'.repeat(n)}</span>${L(sizes[n])}</button>`
    ).join('')}</div>`).join('');
    $('.meter').innerHTML=scenes.map(()=>'<span></span>').join('');
  }
  function paper(p){
    const w=weights[p], lang=Lab.lang;
    const prose=wording(p,w,lang).map((phrase,i)=>`<span class="${['','link','brief','full'][w[i]]}">${phrase}</span>`).join('');
    const cues=w.map((n,i)=>{
      const [name,detail]=cue(i,n,lang,p);
      return `<p><b>${name}</b> · ${detail}</p>`;
    }).join('');
    return `<article class="paper"><h3>${L(plans[p].name)}</h3><p class="prose">${prose}</p><div class="cues"><strong>${L(labels.cues)}</strong>${cues}</div></article>`;
  }
  function renderDesk(){
    const w=weights[project], plan=plans[project];
    $$('[data-focus]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===project)));
    $('#purpose').value=project;
    $('#purpose').setAttribute('aria-valuetext',L(plan.name));
    $('#purposeText').textContent=L(plan.aim);
    const shot=$('#closeup'), phrase=closeup(project,w,Lab.lang);
    if(shot.dataset.copy!==phrase){
      shot.dataset.copy=phrase;
      shot.textContent=phrase;
      if(!motion.matches) shot.animate?.([{opacity:.6,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:240});
    }
    $$('#budget button').forEach(b=>b.setAttribute('aria-pressed',String(w[b.dataset.scene]===+b.dataset.cost)));
    $$('.meter span').forEach((s,i)=>{
      s.style.flex=w[i];
      s.innerHTML=L(scenes[i].name)+'<b>×'+w[i]+'</b>';
    });
    $('#trade').textContent=trade(w,Lab.lang);
    $('.workbench').classList.toggle('both',compare);
    $('#compare').setAttribute('aria-pressed',String(compare));
    $('#compare').textContent=L(compare?labels.hide:labels.show);
    $('#drafts').innerHTML=paper(project)+(compare?paper(1-project):'');
    const cut=project===1 && w[0]===1 ? cutBed : cuts[w.indexOf(1)];
    $('#effect').innerHTML=`<p>${L(plan.lead[w.indexOf(3)])}</p><p>${L(cut)}</p>`;
  }
  function changeFocus(i){ project=i; renderDesk(); }
  $$('[data-focus]').forEach((b,i)=>b.onclick=()=>changeFocus(i));
  const slider=$('#purpose');
  let drag=null, cancelled=false;
  function cancelDrag(){
    if(!drag) return;
    const {prior}=drag;
    drag=null; cancelled=true;
    changeFocus(prior);
  }
  slider.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    cancelled=false;
    drag={id:e.pointerId,prior:project};
  };
  window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId) cancelDrag();});
  window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId) drag=null;});
  slider.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId) cancelDrag();});
  window.addEventListener('blur',cancelDrag);
  slider.onkeydown=e=>{
    if(e.key==='Escape') cancelDrag();
    else cancelled=false;
  };
  slider.oninput=()=>{
    if(cancelled){slider.value=project;return;}
    changeFocus(+slider.value);
  };
  $('#budget').onclick=e=>{
    const b=e.target.closest('button');
    if(!b) return;
    const w=weights[project], i=+b.dataset.scene, j=w.indexOf(+b.dataset.cost);
    [w[i],w[j]]=[w[j],w[i]];
    renderDesk();
  };
  $('#reset').onclick=()=>{weights=original(); compare=false; changeFocus(0);};
  $('#compare').onclick=()=>{
    compare=!compare; renderDesk();
    $('#compare').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});
  };

  const swap = [
    [t('White petals landed softly on our shoulders.','白花瓣轻轻落在我们肩上。'),
     t('The petals capture the quiet of the forest. The jump to a place to sleep leaves out how the travelers found shelter.','花瓣让人感到夜林的幽静。可从花瓣跳到有了住处，中间少了一步。')],
    [t('On a wooden door, in charcoal, we read “Come in!”','木门上，有人用黑炭写下了“请进”两个字。'),
     t('The sign explains the relief. Keep the petals for a piece about walking through a moonlit grove.','门上的字让人明白，我们为什么松了口气。要写月下穿过梨树林的感受，就可以留下花瓣。')]
  ];
  let choice=0;
  function swapDetail(i){
    choice=i;
    $('#swapLine').textContent=L(swap[i][0]);
    $('#swapNote').textContent=L(swap[i][1]);
    $('#keep').setAttribute('aria-pressed',String(i===0));
    $('#cut').setAttribute('aria-pressed',String(i===1));
  }
  $('#keep').onclick=()=>swapDetail(0);
  $('#cut').onclick=()=>swapDetail(1);

  // Keep student text local and separate from the lesson recording inventory.
  $('#notebooks').innerHTML=plans.map((_,i)=>`<div class="notebook">
    <h3 id="title${i}"></h3><p class="small"></p>
    <label for="first${i}" id="firstLabel${i}"></label><textarea id="first${i}" rows="4" aria-labelledby="title${i} firstLabel${i}"></textarea>
    <label for="reason${i}" id="reasonLabel${i}"></label><textarea id="reason${i}" rows="3" aria-labelledby="title${i} reasonLabel${i}"></textarea>
  </div>`).join('');
  function writing(){
    return plans.map((plan,i)=>[L(plan.name),$('#first'+i).value.trim(),$('#reason'+i).value.trim()]);
  }
  const empty=()=>writing().every(([,a,b])=>!a&&!b);
  function preview(){
    const box=$('#together');
    const open=!box.hidden;
    $('#proof').textContent=L(open?labels.close:labels.proof);
    $('#proof').setAttribute('aria-expanded',String(open));
    box.replaceChildren();
    if(!open) return;
    writing().forEach(([title,first,reason])=>{
      const card=document.createElement('article');
      card.className='proof';
      [title,L(labels.writing),first,L(labels.cut),reason].forEach((s,i)=>{
        const line=document.createElement(i===0?'h3':i%2?'strong':'p');
        line.textContent=s||L(labels.blank);
        card.append(line);
      });
      box.append(card);
    });
  }
  let message=labels.empty;
  function notify(pair){
    message=pair;
    $('#writeNote').hidden=false;
    $('#writeNote').textContent=L(message);
  }
  $('#notebooks').oninput=()=>{ $('#writeNote').hidden=true; preview(); };
  $('#proof').onclick=()=>{
    if(empty() && $('#together').hidden){ notify(labels.empty); return; }
    $('#together').hidden=!$('#together').hidden;
    preview();
  };
  $('#save').onclick=()=>{
    if(empty()){ notify(labels.empty); return; }
    const content=writing().map(([title,first,reason])=>[title,L(labels.writing),first,L(labels.cut),reason].join('\n')).join('\n\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF',content],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url; a.download=Lab.lang==='zh'?'小屋的两个开头.txt':'two-openings.txt';
    a.click();
    notify(labels.saved);
    setTimeout(()=>URL.revokeObjectURL(url),5000);
  };
  const quiz = [
    {
      q:t('Which focus would guide a short piece about a lost dog?','写一只走失的小狗，哪个中心最能帮你选材？'),
      options:[t('How the dog slowly learned to trust a stranger','小狗怎样一点点信任了陌生人'),t('Dogs in the neighborhood','附近的小狗'),t('Everything I saw on Saturday','周六的全部见闻'),t('A story in three paragraphs','一个分成三段的故事')],
      answer:0, explain:t('A change in trust gives you a reason to choose one action over another.','信任有了变化，就可以挑出能表现这种变化的动作。')
    },
    {
      q:t('A dog finally trusts a stranger. Which action shows the change most clearly?','小狗终于信任了陌生人。哪个动作最能表现变化？'),
      options:[t('The stranger wore a blue coat.','陌生人穿着蓝外套。'),t('The dog ran past a bench.','小狗跑过一张长椅。'),t('This time the dog rested its chin on her hand.','这回，小狗把下巴搁在她手心里。'),t('The wind lifted a leaf.','风卷起了一片树叶。')],
      answer:2, explain:t('“This time” hints at earlier hesitation. Resting its chin in the stranger’s hand shows that the dog is starting to trust her.','“这回”暗示从前有过迟疑。小狗肯把下巴放在陌生人的手心里，说明它开始信任她了。')
    },
    {
      q:t('Which detail best explains the hikers’ relief outside the hut?','哪处细节最能说明屋外的赶路人为什么松了口气？'),
      options:[t('The new moon','一弯新月'),t('The invitation written on the door','门上写的“请进”'),t('The white petals','白色花瓣'),t('The repaired ditch the next day','次日修好的排水沟')],
      answer:1, explain:t('The sign tells strangers they may enter. It settles the immediate worry about shelter.','门上的字告诉陌生人可以进去，眼下的住宿问题有了着落。')
    },
    {
      q:t('Which pair best shows help passing from person to person?','哪组材料最能写出好意怎样传下去？'),
      options:[t('Moonlight and falling petals','月光和落花'),t('Cold wind and a long trail','冷风和漫长的山路'),t('Salt and peppers in the hut','屋里的盐巴和辣子'),t('A former guest brings rice. New guests mend the roof.','借过宿的老人送米，新来的客人补屋顶。')],
      answer:3, explain:t('Both actions show people giving back after receiving help. Together they suggest the chain can continue.','两次行动都写出了受助后再助人。放在一起，就让人看到好意还能传下去。')
    },
    {
      q:t('In the six-space exercise, the roof gets three and the door gets two. What happens to the rice?','六格练习里，补屋占三格，木门占两格。送米怎样写？'),
      options:[t('Give it three more spaces.','再给它三格。'),t('Keep it as a short link.','用一个短语带过。'),t('It must disappear.','必须删光。'),t('Write a second ending.','另写一个结尾。')],
      answer:1, explain:t('One space remains. A phrase can keep the sequence clear without slowing down the repairs.','还剩一格。一个短语就能交代先后，把笔墨留给补屋。')
    },
    {
      q:t('A runner’s nerves show in shaking hands and trembling fingers. Which addition moves the story forward?','写赛前紧张，已有“手发抖”和“手指发颤”。再加哪句能推动故事？'),
      options:[t('Even her thumbs trembled.','连拇指也在抖。'),t('Both hands shook hard.','两只手抖得厉害。'),t('She took one breath and stepped up to the line.','她深吸一口气，走到起跑线前。'),t('She felt very nervous.','她心里特别紧张。')],
      answer:2, explain:t('One sign of nerves is enough here. A new action shows what she does with that feeling.','这里留一处发抖就够了。新动作让人看见她怎样面对紧张。')
    },
    {
      q:t('Which reason best supports cutting a beautiful sunset from a short rescue story?','写简短的救援故事，删去美丽的晚霞，哪个理由最充分？'),
      options:[t('The fading light already sets the time. I need space for the call for help.','天色变暗已交代了时间。我想详写呼救的过程。'),t('Stories should never describe the sky.','故事永远不能写天空。'),t('Shorter stories are always better.','故事总是越短越好。'),t('Nobody likes sunsets.','没人喜欢晚霞。')],
      answer:0, explain:t('A good reason names what the draft already covers and what needs the space more.','说清哪层意思已经写到，再指出省下的笔墨可以用在哪里，理由就具体了。')
    },
    {
      q:t('The illustration shows a ladder. The text mentions adding thatch. What can a source note safely say?','插画画了梯子，原文提到添草。依据原文，笔记可以怎样写？'),
      options:[t('The ladder was made of bamboo.','梯子是竹子做的。'),t('The owner lent them a ladder.','屋主借给他们一把梯子。'),t('The artist saw the repairs.','画者亲眼见过修屋的过程。'),t('The guests worked on the roof. The text does not specify a ladder.','客人动手补屋顶。原文没有交代是否用梯子。')],
      answer:3, explain:t('A drawing fills in gaps. Keep its imagined tools separate from actions the author describes.','画者会补充想象。做笔记时，要把想象的工具和原文明写的动作分开。')
    }
  ];
  const quizPairs=quiz.flatMap(q=>[q.q,...q.options,q.explain]);
  const pool=rows(quizPairs);
  // Include the exact joined feedback strings the shared quiz displays.
  for(const lang of ['en','zh']){
    for(const q of quiz) pool.push([Lab.UI.wrong[lang]+q.options[q.answer][lang],lang]);
    for(const k of ['right','nextQ','again']) pool.push([Lab.UI[k][lang],lang]);
  }
  if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(pool);
  const staticText=$$('.hut [data-zh]').flatMap(e=>[[e.dataset.en??e.textContent,'en'],[e.dataset.zh,'zh']]);
  const navText=$$('.hut [data-nav]').flatMap(e=>[[e.dataset.nav,'en'],[e.dataset.navZh,'zh']]);
  const inventory=[...staticText,...navText,...rows(copy.filter(pair=>!quizPairs.includes(pair)))];
  scenes.forEach((scene,i)=>{
    inventory.push([scene.quote,'zh',{style:'prose',work:'驿路梨花'}],[scene.gloss,'en']);
    for(const lang of ['en','zh']){
      for(const n of [1,2,3]){
        inventory.push([key(i,n,lang),lang]);
        for(const p of [0,1]) inventory.push([cue(i,n,lang,p).join(' · '),lang]);
      }
    }
  });
  for(const lang of ['en','zh']){
    for(const a of [1,2,3]) for(const b of [1,2,3]) if(a!==b){
      inventory.push([trade([a,b,6-a-b],lang),lang]);
      for(const p of [0,1]){
        inventory.push([wording(p,[a,b,6-a-b],lang).join(''),lang]);
      }
    }
  }
  Lab.readAll(()=>inventory);
  function translate(){
    $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
    if(Lab.subject) $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
    const crumb=$('.lab-nav .crumb');
    const entry=Lab.subject?.all?.find(item=>item.id===document.body.dataset.topic);
    if(crumb && !Lab.topic && entry){
      const tail=$('.t',crumb)||document.createElement('span');
      tail.className='t'; tail.textContent='/ '+L(entry);
      tail.setAttribute('aria-current','page');
      crumb.append(tail);
      document.title=L(entry)+' · '+L(Lab.UI.home);
    }
    const footer=$('.lab-footer p');
    if(footer){
      const code=document.createElement('a');
      code.href='https://georgiahomeroom.org/standards/code/7.T.T.1';
      code.textContent=L(labels.standard);
      footer.replaceChildren(L(labels.standards)+' · ',code);
    }
    photo.alt=L(labels.photo);
    $('#reading').setAttribute('aria-label',L(labels.audio));
    frames.setAttribute('aria-label',L(labels.frames));
    shotButtons.forEach((b,i)=>{
      b.innerHTML=`<b aria-hidden="true">0${i+1}</b>${L(scenes[i].name)}`;
      b.setAttribute('aria-label',L(scenes[i].name));
      b.setAttribute('aria-controls','night annotation');
    });
    drawFrame(); playLabel();
    buildDesk(); renderDesk(); swapDetail(choice);
    $$('.notebook').forEach((box,i)=>{
      $('h3',box).textContent=L(plans[i].name);
      $('p',box).textContent=L(plans[i].hint);
      $('#firstLabel'+i).textContent=L(labels.writing);
      $('#reasonLabel'+i).textContent=L(labels.cut);
    });
    $('#writeNote').textContent=L(message);
    preview();
  }
  Lab.ready(()=>{
    Lab.onLang(translate);
    schedule();
    const box=$('#quiz');
    Lab.quiz(box,quiz,{count:quiz.length});
    const next=$('.qnext',box), question=$('.qtext',box);
    question.tabIndex=-1;
    $('.feedback',box).id='answer';
    $('.explain',box).id='explanation';
    next.setAttribute('aria-describedby','answer explanation');
    box.addEventListener('click',e=>{
      if(e.target.closest('.opt')){
        next.focus({preventScroll:true});
        next.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
      }
      if(e.target.closest('.qnext')){
        question.focus({preventScroll:true});
        question.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'});
      }
    });
  });
})();

