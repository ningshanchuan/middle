/* Puberty Signals: fictional model controls only; no activity persistence or network requests. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const fixed = new Map();
  const B = (en, zh) => { fixed.set(en + '\u0000' + zh, {en, zh}); return {en, zh}; };
  const L = x => window.Lab ? Lab.L(x) : x.en;
  const live = (en, zh) => (window.Lab && Lab.lang === 'zh') ? zh : en;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const UI = {
    play:B('Play','播放'), pause:B('Pause','暂停'),
    mapTitle:B('A quiet bedroom, and the first puberty signals','安静的卧室，最早的青春期信号'),
    mapDesc:B('A teenager sleeps under a blanket. Brain signals reach the pituitary and the ovaries or testes. In the morning, the mirror shows no new change.','少年盖着被子睡觉。大脑信号传到垂体，再到卵巢或睾丸。早晨照镜子，还看不出新变化。'),
    photoAlts:[B('Portrait of Andrew Schally','安德鲁·沙利的肖像'),B('Portrait of Roger Guillemin','罗杰·吉耶曼的肖像')],
    brain:B('Brain','大脑'), pituitary:B('Pituitary','垂体'), ovaries:B('Ovaries','卵巢'), testes:B('Testes','睾丸'),
    level:B('Hormone signal in blood','血液中的激素信号'),
    age:B('Shared age of the six invented classmates','六位虚构同学的共同年龄'),
    pulseButton:B('Send a pulse and watch','发送脉冲，看图变化'),
    snapshot:B('Signal sent. The night is still paused.','信号已发出，夜景仍然暂停。'),
    sent:B('Follow the warm light from the brain.','沿着暖色亮点，看信号怎样从大脑传出。'),
    delivered:B('Pulse delivered. Playback will continue with the next pulse.','脉冲已送达。播放将从下一次脉冲继续。'),
    paused:B('Night paused. The clock and signals are still.','夜景已暂停，时钟与信号都停下了。'),
    running:B('Watch the warm lights carry the message while our student sleeps.','少年睡着时，暖色亮点正把信号传出去。'),
    reset:B('Back to bedtime. The hormone model is reset.','回到睡前，激素模型也重置了。'),
    cap:B('The pulse reached the 100-unit model limit. Lower the slider to compare.','这次脉冲达到了模型的100单位上限。可调低滑块再比较。'),
    girl:B('Girl','女孩'), boy:B('Boy','男孩'),
    stages:[B('Brain: a pulse of GnRH','大脑：释放一次GnRH脉冲'),B('Pituitary: releases LH and FSH','垂体：释放LH和FSH'),B('Ovaries or testes: more hormones','卵巢或睾丸：增加激素分泌'),B('Messages travel on to the body','信号继续传到身体各处')],
  };
  const tissues = [
    {id:'sweat',name:B('Skin and sweat','皮肤与汗'),
      text:B('Puberty activates apocrine sweat glands, especially under the arms. Bacteria break down their secretions, producing body odor.','青春期使顶泌汗腺更活跃，腋下尤其明显。细菌分解分泌物，产生体味。'),
      extra:B('Adrenal androgens help too. In this close-up, a drop travels through a skin pore.','肾上腺雄激素也会参与。放大图中，一滴汗正从毛孔出来。')},
    {id:'oil',name:B('Oil glands','皮脂腺'),
      text:B('Androgens tell skin glands to make more oil. Oil can block pores and contribute to acne.','雄激素让皮肤腺体分泌更多油脂。油脂可能堵塞毛孔，参与痤疮形成。'),
      extra:B('Androgens come from the adrenal glands as well as the ovaries or testes. Acne care is in Puberty Care.','肾上腺、卵巢或睾丸都会产生雄激素。痤疮照护在《青春期保健》一课。')},
    {id:'bones',name:B('Bones','骨骼'),
      text:B('Sex hormones work with growth hormone and other signals to speed bone growth. Later, growth plates close.','性激素与生长激素等信号一起，促进骨骼生长。之后，生长板会闭合。'),
      extra:B('Estrogen helps growth plates close in girls and boys. Here, you can see new cells in the growth plate.','女孩和男孩的生长板闭合都需要雌激素参与。这里可以看到生长板里的新细胞。')},
    {id:'hair',name:B('Body hair','体毛'),
      text:B('Androgens make some hair follicles grow thicker, darker hair. Underarm and pubic hair can appear in girls and boys.','雄激素使部分毛囊长出较粗、较深的毛。女孩和男孩都可能出现腋毛与阴毛。'),
      extra:B('Adrenal signals matter here. Hair amount varies widely; it cannot measure maturity or health.','这里也有肾上腺信号的作用。毛发多少差异很大，不能用来衡量成熟或健康。')},
    {id:'breast',name:B('Chest','胸部'),
      text:B('Estrogens stimulate breast tissue growth. Girls often notice a small breast bud first.','雌激素促进乳房组织生长。女孩常先注意到小小的乳房芽。'),
      extra:B('Some boys have temporary swelling too. The close-up shows branching ducts and the tissue around them.','一些男孩也会暂时出现乳房肿胀。放大图画的是分支的导管与周围组织。')},
    {id:'voice',name:B('Voice box','喉与声音'),
      text:B('Hormones help the voice box and vocal folds grow. Testosterone usually produces a larger change in boys.','激素促进喉和声带生长。睾酮通常使男孩的变化更明显。'),
      extra:B('Longer, thicker vocal folds vibrate more slowly, making a lower voice. Girls’ voices can change too.','声带变长、变厚，振动较慢，声音会变低。女孩的声音也会变化。')},
    {id:'mood',name:B('Brain and mood','大脑与情绪'),
      text:B('Hormones interact with a developing brain. Feelings also depend on sleep, experiences, and relationships.','激素与正在发育的大脑相互作用。感受还受到睡眠、经历和人际关系影响。'),
      extra:B('Hormones are only one part of mood. Here, a friend listens; support and everyday experiences matter too.','激素只是影响情绪的一部分。图里的朋友在倾听，别人的支持和日常经历也很重要。')},
    {id:'sleep',name:B('Sleep timing','睡眠时间'),
      text:B('During adolescence, the body clock often shifts later. Melatonin, a sleep-related hormone, follows a later pattern.','青春期时，生物钟常向后移。与睡眠相关的褪黑素，其节律也会变晚。'),
      extra:B('Hormones are only one part of sleep. Light and daily routines affect the body clock too.','激素只是影响睡眠的一部分。光线和日常作息也会影响生物钟。')}
  ];
  const FAQ = [
    {tag:B('Breast growth','乳房发育'),q:B('Why is one side bigger than the other?','为什么两边不一样大？'),
      a:B('One breast bud may appear before the other. Hormone-sensitive tissue does not grow at exactly the same pace. This is common.','一侧乳房芽可能先出现。对激素敏感的组织，生长速度不完全相同。这很常见。'),
      help:B('Ask a doctor about a red, hot area, nipple discharge, a new unusual lump, or worrying pain.','局部发红、发热，乳头流液，出现异常肿块或疼痛让人担心时，请就医。')},
    {tag:B('Breast swelling in boys','男孩乳房肿胀'),q:B('Why is there a tender bump in my chest?','为什么胸前有个碰着会痛的小包？'),
      a:B('Changing hormone effects can briefly enlarge breast tissue in boys. It may feel tender. It commonly settles with time.','激素作用的变化，会使一些男孩乳房组织暂时增大。可能有触痛，常会随时间缓解。'),
      help:B('A doctor can check swelling that persists, grows quickly, or worries the person. Redness or discharge also needs checking.','肿胀持续、长得很快或令人担心时，可请医生检查。发红或流液也应就医。')},
    {tag:B('Erections','勃起'),q:B('Why does an erection happen by itself?','为什么会自己勃起？'),
      a:B('Blood can fill spongy tissue in the penis, making it firmer. This can happen without sexual thoughts. It is ordinary.','血液进入阴茎的海绵状组织，使它变硬。这可以在没有性念头时发生，属于常见现象。'),
      help:B('Tell an adult and get urgent medical help for pain or an erection lasting over one hour.','勃起疼痛或持续超过一小时，应告诉成年人，及时寻求医疗帮助。')},
    {tag:B('Wet dreams','遗精'),q:B('Why are my clothes damp when I wake up?','为什么睡醒后衣服湿了一点？'),
      a:B('As the reproductive system matures, semen may leave the penis during sleep. This is a wet dream. A sexual dream is not required.','生殖系统逐渐成熟，精液可能在睡眠中从阴茎排出，叫遗精。不一定伴有性梦。'),
      help:B('Some people have wet dreams and some do not; both are ordinary. Ask a doctor about pain or blood.','有人会遗精，有人不会，都很普通。出现疼痛或血液时，应请医生判断。')},
    {tag:B('Vaginal discharge','阴道分泌物'),q:B('What are these clear or white marks?','这些透明或白色的痕迹是什么？'),
      a:B('Estrogen changes the vaginal lining and its secretions. A little clear or white discharge is ordinary, sometimes before the first period.','雌激素使阴道内壁与分泌物发生变化。少量透明或白色分泌物很常见，也可能早于初潮。'),
      help:B('Ask a doctor about strong unpleasant odor, green discharge, itching, or pain. Discharge with fever or lower-belly pain needs prompt care.','有明显异味、绿色分泌物、瘙痒或疼痛时，应就医。分泌物伴发热或下腹痛，应及时就医。')},
    {tag:B('Body hair','体毛'),q:B('Why is my body hair getting darker?','为什么体毛颜色变深了？'),
      a:B('Androgens change hair follicles. Underarm and pubic hair can thicken. Amount and timing vary widely.','雄激素影响毛囊。腋毛和阴毛可能变粗。毛量与出现时间都有很大差异。'),
      help:B('Very early hair growth or rapid changes deserve a check. A doctor looks at other signs too, because hair can arrive on its own timetable.','毛发很早出现或变化很快，可请医生检查。体毛有自己的时间表，医生还会看其他变化。')}
  ];
  const people = [
    {name:B('Lin','小林'),girl:true,start:8.8,times:[8.8,9.5,11.3,14],color:'#9a8dbf',skin:'#dcb38d',hair:'#34455b'},
    {name:B('Mei','小梅'),girl:true,start:10.6,times:[10.6,11.2,13.1,15.7],color:'#638e9d',skin:'#b67f59',hair:'#293545'},
    {name:B('An','小安'),girl:true,start:12.6,times:[12.6,13.2,15,17.4],color:'#b18a63',skin:'#ecc7a7',hair:'#58493c'},
    {name:B('Kai','小凯'),girl:false,start:9.8,times:[9.8,11.1,13.3,15.5],color:'#7189b0',skin:'#dcb38d',hair:'#303f50'},
    {name:B('Noah','诺亚'),girl:false,start:11.9,times:[11.9,13.2,15.5,17.8],color:'#9b7f98',skin:'#8c5b43',hair:'#283544'},
    {name:B('Bo','小博'),girl:false,start:13.7,times:[13.7,15.1,17,18.8],color:'#6f9b8c',skin:'#ecc7a7',hair:'#59483a'}
  ];
  const quiz = [
    {q:B('Where does the main puberty signal begin?','青春期的主要启动信号来自哪里？'),options:[B('The hypothalamus in the brain','大脑中的下丘脑'),B('The hair follicles','毛囊'),B('The voice box','喉')],answer:0,explain:B('The hypothalamus releases GnRH pulses. These stimulate the pituitary to release LH and FSH.','下丘脑释放GnRH脉冲，刺激垂体释放LH和FSH。')},
    {q:B('Which route matches the model?','哪条路线符合模型？'),options:[B('Bones → skin → brain','骨骼→皮肤→大脑'),B('Brain → pituitary → ovaries or testes','大脑→垂体→卵巢或睾丸'),B('Hair → blood → voice box','毛发→血液→喉')],answer:1,explain:B('GnRH reaches the pituitary. Its LH and FSH travel in blood to the ovaries or testes.','GnRH到达垂体。垂体释放的LH和FSH随血液到达卵巢或睾丸。')},
    {q:B('What does the small sleep study support?','那项关于睡眠的小型研究支持什么？'),options:[B('Puberty starts on the same birthday for everyone','每个人都在同一天生日启动青春期'),B('Sleeping longer guarantees earlier puberty','睡得更久一定会更早发育'),B('Hormone changes can precede visible signs','激素变化可能早于可见体征')],answer:2,explain:B('Early nighttime LH changes suggested earlier brain signals. The small group comparison cannot predict anyone’s starting date.','早期夜间LH变化提示，大脑信号可能更早增强。小样本的组间比较不能预测个人启动日期。')},
    {q:B('Which statement about estrogens and testosterone is accurate?','关于雌激素和睾酮，哪句话准确？'),options:[B('Girls and boys make both, in different amounts','女孩和男孩都会产生，数量不同'),B('Only girls make any estrogens','只有女孩会产生雌激素'),B('Only boys make any testosterone','只有男孩会产生睾酮')],answer:0,explain:B('Both are present in girls and boys. Their amounts, effects, and changes over time differ.','两者在女孩和男孩体内都存在。数量、作用和随时间的变化有所不同。')},
    {q:B('What does stronger negative feedback do in this model?','模型中的负反馈增强后，会怎样？'),options:[B('Permanently stops puberty','永久停止青春期'),B('Makes the next automatic brain pulse weaker','使下一次自动大脑脉冲减弱'),B('Makes every tissue change instantly','使所有组织立刻变化')],answer:1,explain:B('Blood hormones feed back to the brain and pituitary. This commonly reduces further hormone release.','血液中的激素反馈到大脑和垂体，常会减少进一步分泌。')},
    {q:B('Two classmates are both 13 but have different puberty timelines. What follows?','两位同学都是13岁，发育进程不同。可以得出什么？'),options:[B('The earlier starter is more capable','早发育的人更有能力'),B('The later starter must be ill','晚发育的人一定生病了'),B('Age alone cannot tell their stage or ability','年龄本身不能说明发育阶段或能力')],answer:2,explain:B('Ordinary timing spans years. Genes and health influence timing; appearance cannot rank ability.','常见的启动时间跨越好几年。基因和健康影响时间，外表不能用来评比能力。')},
    {q:B('Which fictional case is a reason for a medical check?','哪位虚构人物需要请医生评估？'),options:[B('A girl with no breast development by 13','女孩到13岁仍未开始乳房发育'),B('A boy whose voice changes during puberty','男孩在青春期变声'),B('A girl whose breast buds start unevenly','女孩两侧乳房芽开始时间不同')],answer:0,explain:B('No breast development by 13 is a prompt to see a doctor. A prompt is not a diagnosis.','到13岁仍没有乳房发育，是就医提示。提示本身并非诊断。')},
    {q:B('Which change should be checked rather than assumed to be ordinary discharge?','哪种情况应就医，不能当作普通分泌物？'),options:[B('A little clear discharge without discomfort','少量透明分泌物，没有不适'),B('Discharge with itching or strong unpleasant odor','分泌物伴瘙痒或明显异味'),B('A little white discharge before the first period','初潮前少量白色分泌物')],answer:1,explain:B('Clear or white discharge can be ordinary. Itching, pain, strong odor, or green discharge deserves medical advice.','透明或白色分泌物可能很普通。瘙痒、疼痛、明显异味或绿色分泌物应请医生判断。')}
  ];
  // Include the exact fixed feedback phrases used by the shared quiz renderer.
  B('✅ Correct!','✅ 答对了！'); B('Next question ▶','下一题 ▶'); B('Play again ↺','再来一轮 ↺');
  quiz.forEach(q=>B('❌ Not quite. Answer: '+q.options[q.answer].en,'❌ 不对，正确答案：'+q.options[q.answer].zh));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {level:25,count:0,phase:0,night:0,playing:!reduce.matches,selected:0,age:13,girl:true,strength:1,delivered:false,agePlaying:false,ageAuto:false,tissuePlaying:!reduce.matches};
  const nightWords = [B('The room is quiet. A small signal begins in the brain.','房间很安静。一个小小的信号从大脑发出。'), B('As sleep continues, the early pulses come more often.','睡眠继续，早期的脉冲越来越频繁。'), B('Morning. Same face in the mirror. The first signals were sent long before anyone could see a change.','早晨，镜子里的脸还是原来的样子。最早的信号发出很久以后，身体变化才看得见。')];
  const labels = {
    pea:B('Pea-sized gland','豌豆大小'),girls:B('in girls','女孩体内'),boys:B('in boys','男孩体内'),
    pore:B('Skin pore','毛孔'),coil:B('Sweat gland','汗腺'),oil:B('Oil fills the gland','皮脂腺分泌油脂'),
    plate:B('Growth plate: new cells','生长板：新细胞'),hair:B('Hair follicle','毛囊'),duct:B('Milk ducts and branches','乳腺导管与分支'),
    folds:B('Vocal folds, seen from above','声带，俯视图'), mood:B('A friend can help','朋友也能帮忙'),sleep:B('The body clock shifts later','生物钟常会后移'),
    lower:B('Lower','较低'),higher:B('Higher','较高'), warmth:B('Warmer room → less heat','房间变暖 → 加热减弱'),
    brain:B('More hormones → weaker signal','激素增多 → 信号减弱'),agePlay:B('Play ages 8–19','播放8～19岁'),agePause:B('Pause growing','暂停长大'),
    closePause:B('Pause close-up','暂停放大图'),closePlay:B('Play close-up','播放放大图'),
    morningView:B('See morning','看看早晨'),nightView:B('See night','看看夜晚'),ageCompare:B('Compare ages 8 and 19','对比8岁和19岁')
  };
  let raf=0,last=0,status=null,lastArt='',lastPeople=-1,nextPulse=6;
  const relatedView=()=>['mood','sleep'].includes(tissues[state.selected].id);
  const say=x=>{status=x;$('#model-status').textContent=L(x);};
  function renderFixed(){
    document.title=L(B('How Puberty Starts: Signals from the Brain','青春期怎样开始：大脑发出的信号'))+' · '+L(B('Genius Classroom','天才课堂'));
    $('#mapTitle').textContent=L(UI.mapTitle);$('#mapDesc').textContent=L(UI.mapDesc);
    document.querySelectorAll('.ps-photo img').forEach((img,i)=>img.alt=L(UI.photoAlts[i]));
    for(const [id,key] of [['brain-label','brain'],['pituitary-label','pituitary'],['ovary-label','ovaries'],['testes-label','testes']]) $('#'+id).textContent=L(UI[key]);
    $('#pea-label').textContent=L(labels.pea);$('#girls-label').textContent=L(labels.girls);$('#boys-label').textContent=L(labels.boys);
    $('#stages').innerHTML=UI.stages.map((s,i)=>`<li data-step="${i}">${esc(L(s))}</li>`).join('');
    $('#people').setAttribute('aria-label',L(B('Class photo; scroll sideways to see everyone','六位同学的合照；可横向滚动看全')));$('#level').setAttribute('aria-label',L(UI.level));$('#age').setAttribute('aria-label',L(UI.age));
    $('#tissue-buttons').innerHTML=tissues.map((t,i)=>`<button class="ps-spot-button spot-${t.id}" type="button" data-tissue="${i}" aria-pressed="${state.selected===i}"><span class="ps-spot" aria-hidden="true"></span><span class="ps-spot-word">${esc(L(t.name))}</span></button>`).join('');
    $('#tissue-buttons').querySelectorAll('button').forEach(b=>b.onclick=()=>{
      state.selected=+b.dataset.tissue;renderTissue();if(matchMedia('(max-width:760px)').matches)$('#tissue-detail').scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
      $('#tissue-buttons').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    });
    $('#faq').innerHTML=FAQ.map(f=>`<article class="ps-faq"><span>${esc(L(f.tag))}</span><h3>${esc(L(f.q))}</h3><p>${esc(L(f.a))}</p><p class="ps-ask">${esc(L(f.help))}</p></article>`).join('');
    lastArt='';renderStanding();renderTissue();renderPeople();renderThermostat();renderModel();
  }
  function renderStanding(){
    const p={skin:'#d7a27e',hair:'#403b4c',color:state.girl?'#ba9fbe':'#88aea5',girl:state.girl};
    $('#standing-teen').innerHTML=`<svg viewBox="0 0 440 560" role="presentation"><ellipse cx="223" cy="526" rx="101" ry="13" fill="#7d968e" opacity=".15"/>${character(p,state.girl?1:3,1,'body')}<path id="body-leaders" fill="none" stroke="#8f8471" stroke-width="1.6" stroke-dasharray="3 4"/>${bodySpots()}</svg>`;drawLeaders();
    $('#standing-teen').querySelectorAll('[data-body-spot]').forEach(el=>el.onclick=()=>$('#tissue-buttons [data-tissue="'+el.dataset.bodySpot+'"]').click());
    $('#body-girl').setAttribute('aria-pressed',String(state.girl));$('#body-boy').setAttribute('aria-pressed',String(!state.girl));
  }
  const spotPoints=[[274,169],[200,80],[243,385],[152,228],[212,170],[224,114],[219,61],[242,49]];
  // Each line runs from its spot to the real edge of its label, at any width and with pinyin.
  function drawLeaders(){
    const path=$('#body-leaders'),box=path?.ownerSVGElement.getBoundingClientRect();if(!box?.width)return;
    const k=440/box.width;let d='';
    $('#tissue-buttons').querySelectorAll('button').forEach((b,i)=>{const r=b.getBoundingClientRect(),[x,y]=spotPoints[i],left=r.left+r.width/2<box.left+box.width/2;d+=`M${x} ${y}L${(((left?r.right:r.left)-box.left)*k).toFixed(1)} ${((r.top+r.height/2-box.top)*k).toFixed(1)}`;});
    path.setAttribute('d',d);
  }
  function bodySpots(){
    return spotPoints.map(([x,y],i)=>`<g data-body-spot="${i}" class="body-hotspot" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="22" fill="transparent"/><circle cx="${x}" cy="${y}" r="12" fill="#f3d496" opacity=".25"/><circle cx="${x}" cy="${y}" r="6" fill="#f3d496" stroke="#907947" stroke-width="1.5"/></g>`).join('');
  }
  // Smooth proportions change with each invented timeline. Clothes stay fully covering.
  function character(p,i,g,prefix='photo'){
    const adult=g, headY=173-107*g, headR=37-5*g, neckY=headY+headR-4;
    const shoulderY=neckY+20, waistY=shoulderY+92+26*g, ankleY=510;
    const width=56, slim=(48+8*g)/56, x=220, skin=p.skin, hair=p.hair, ink='#514653';
    const female=p.girl;
    const hairShapes=[
      `<path d="M${x-headR-5} ${headY+20}q-12-68 37-67 46-1 39 69l-15-33q-23 11-54 7"/>`,
      `<path d="M${x-headR-5} ${headY+39}q-11-77 38-79 51 0 42 82l-17-13-3-45q-27 18-53 10l-1 38Z"/>`,
      `<path d="M${x-headR-3} ${headY+15}q-13-64 39-60 45 2 36 60l-11-25q-27 12-60 0"/><path d="M${x+32} ${headY-17}q45-20 42 29l-13 27q-13-20-32-19Z"/>`,
      `<path d="M${x-headR-3} ${headY+7}l-5-30 13-3 2-14 14 4 11-13 12 11 17-5 5 14 13 6-3 30-16-18q-27 13-52 0Z"/>`,
      `<path d="M${x-headR-4} ${headY}q-15-23 0-31-4-17 13-19 11-13 22-3 17-11 27 2 19 0 16 19 16 10 4 31l-12-11q-21 9-59-3Z"/>`,
      `<path d="M${x-headR-4} ${headY+10}q-7-61 36-58 42-6 44 45l-17-12q-19 24-60 13Z"/>`
    ];
    let detail=i===0?`<path d="M185 ${shoulderY+30}h70m-70 18h70m-70 18h70" stroke="#eadbd8" stroke-width="7" opacity=".8"/>`:i===1?`<path d="M171 ${waistY-28}h98m-98 13h98" fill="none" stroke="#e3cdc1" stroke-width="5" opacity=".85"/>`:i===2?`<path d="M199 ${shoulderY+14}v45h42v-45m-47 22h52" fill="none" stroke="#f0dbb6" stroke-width="4"/>`:i===3?`<path d="M193 ${shoulderY+8}l27 24 27-24m-27 24v63" fill="none" stroke="#c7d6e0" stroke-width="4"/>`:i===4?`<rect x="198" y="${shoulderY+32}" width="43" height="30" rx="4" fill="#ddbb91"/><path d="M208 ${shoulderY+46}h23" stroke="#887868" stroke-width="3"/>`:`<path d="M185 ${shoulderY+40}h70v30h-70" fill="#e3dbbf" opacity=".8"/>`;
    const pimple=prefix==='photo'&&g>.18&&g<.86?`<circle cx="${x+18}" cy="${headY+13}" r="3.4" fill="#c57672"/>`:'';
    const glasses=i===0||i===5?`<g fill="none" stroke="${ink}" stroke-width="2.5"><rect x="193" y="${headY-3}" width="23" height="16" rx="6"/><rect x="224" y="${headY-3}" width="23" height="16" rx="6"/><path d="M216 ${headY+3}h8"/></g>`:'';
    const wavePeriod=12+g*(female?4:14),waveAmp=5+g*3;
    let wave='M300 '+(headY+5);for(let j=0;j<=60;j+=2)wave+=`L${300+j} ${headY+5+Math.sin(j/wavePeriod*Math.PI*2)*waveAmp}`;
    const voice=prefix==='photo'?`<g transform="translate(-98 ${-headR-46})"><path d="M290 ${headY-15}h77q8 0 8 8v27q0 8-8 8h-64l-15 9 5-15q-8-1-8-9v-20q0-8 8-8Z" fill="#fbf1dd" stroke="#b7aaa0" stroke-width="2"/><path d="${wave}" fill="none" stroke="#608d8c" stroke-width="${2+g*1.7}"/></g>`:'';
    return `<g stroke="${ink}" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(${x*(1-slim)} 0) scale(${slim} 1)">
      <path d="M${x-width+7} ${waistY-6}l4 ${ankleY-waistY}h31l15-${ankleY-waistY-16} 12 ${ankleY-waistY-16}h34l7-${ankleY-waistY}Z" fill="${i===2?'#8c929a':i===4?'#8a9a9e':'#687f91'}" stroke-width="3"/>
      <path d="M${x-width+9} ${ankleY-9}v16h37v-14m36-2v16h38l-6-17" fill="${i%2?'#e4ccb0':'#b6a3bd'}" stroke-width="3"/><path d="M${x-width+8} ${ankleY+7}h40m34 0h39" stroke-width="4"/>
      <path d="M${x-width} ${shoulderY+5}q-16 1-24 38l-9 64q-3 14 10 16 11-1 12-13l13-55m112-4 14 59q3 13 13 10 11-3 8-16l-15-68q-6-29-24-31" fill="${skin}" stroke-width="3"/>
      <path d="M${x-width} ${shoulderY}l-24 12-10 39 25 9 10-21-2 ${waistY-shoulderY-32}q51 9 ${width*2+3} 0l-2-${waistY-shoulderY-32} 10 21 26-11-12-40-24-10-25-8h-29Z" fill="${p.color}" stroke-width="3"/>
      ${detail}</g><path d="M204 ${neckY-8}v29q16 13 32-1v-28" fill="${skin}" stroke-width="2.5"/>
      ${i===1?`<path d="M181 ${headY+9}v57m77-57v57" stroke="${hair}" stroke-width="14"/>`:''}
      <ellipse cx="${x}" cy="${headY}" rx="${headR}" ry="${headR+6+2*g}" fill="${skin}" stroke-width="2.7"/>
      <g fill="${hair}" stroke="${hair}" stroke-width="2">${hairShapes[i%6]}</g>
      <path d="M${203+i%3} ${headY+5}h2m${27-i%3} 0h2m-27 17q${10+i%2} ${5+i%3} 22-1" fill="none" stroke-width="3"/>
      <path d="M221 ${headY+6}l-3 9 7 1" fill="none" stroke="#a87565" stroke-width="2"/>
      <path d="M202 ${headY-2}l7-1m22 0 7 1" stroke-width="${1.2+g*1.1}"/>${glasses}${pimple}${voice}
    </g>`;
  }
  function renderModel(){
    const v=Math.round(state.level),strength=1/(1+state.level/35);
    $('#level').value=v;$('#level-value').textContent=v+' / 100';
    $('#level').setAttribute('aria-valuetext',live(`${v} model units`,`${v}模型单位`));
    $('#feedback-fill').style.width=100*(1-strength)+'%';
    $('#feedback-value').textContent=live(`Next signal: ${Math.round(strength*100)}% strength in this model`,`下一次信号：模型强度${Math.round(strength*100)}%`);
    $('#pulse-count').textContent=live(`${state.count} ${state.count===1?'signal':'signals'} sent`, `已发出${state.count}次信号`);
    $('#play').textContent=L(reduce.matches?(state.night>=24?labels.nightView:labels.morningView):(state.playing?UI.pause:UI.play));$('#play').setAttribute('aria-pressed',String(state.playing));
    $('#exhibit').classList.toggle('is-paused',!state.playing||document.hidden);
    const stage=state.phase<.18?0:state.phase<.36?1:state.phase<.7?2:3;
    $('#stages').querySelectorAll('li').forEach((e,i)=>{e.classList.toggle('on',i===stage);if(i===stage)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current');});
    $('#pituitary-dot').setAttribute('fill',stage>=1?'#ffce7c':'#bc8b9c');
    $('#brain-glow').style.opacity=(state.phase<.25?1:.4)*state.strength+.15;
    // A messenger only leaves the pituitary after the brain's pulse reaches it.
    let routes,f;
    if(state.phase<.35){routes=['M131 153L144 188'];f=(state.phase-.12)/.23;}
    else if(state.phase<.7){routes=['M144 188Q250 260 348 153','M144 188Q430 270 638 155'];f=(state.phase-.35)/.35;}
    else {routes=['M348 153Q300 300 250 425','M638 155Q620 320 440 460','M348 153Q220 270 214 380'];f=(state.phase-.7)/.3;}
    for(let i=0;i<3;i++){
      const path=$('#messenger-path');path.setAttribute('d',routes[i%routes.length]);
      const point=path.getPointAtLength(path.getTotalLength()*Math.max(0,Math.min(1,f-(i>=routes.length?.08:0))));
      const dot=$('#traveller-'+i);dot.setAttribute('cx',point.x);dot.setAttribute('cy',point.y);dot.style.opacity=!reduce.matches&&state.phase<1&&f>0?1:0;
    }
    const morning=Math.max(0,Math.min(1,(state.night-19)/2.5));
    $('#sleep-scene').setAttribute('opacity',1-morning);$('#morning-scene').setAttribute('opacity',morning);
    $('#morning-wash').setAttribute('opacity',morning*.8);$('#morning-sky').setAttribute('opacity',morning);$('#sun').setAttribute('opacity',morning);$('#window-stars').setAttribute('opacity',1-morning);
    $('#moon').setAttribute('transform',`translate(${state.night*1.4} ${state.night*.6})`);$('#moon').setAttribute('opacity',1-morning);
    $('#clock-hand').setAttribute('transform',`rotate(${state.night*17})`);
    const hour=22+state.night/24*9,hh=Math.floor(hour)%24,mm=Math.floor((hour%1)*60/10)*10;
    $('#nighttime').textContent=`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
    $('#night-caption').textContent=L(nightWords[morning>.5?2:state.night>7?1:0]);
    $('#model-status').textContent=L(status||(state.playing?UI.running:UI.paused));
    $('#thermostat-art').style.setProperty('--signal',strength);
    $('#thermo-pointer')?.setAttribute('transform',`rotate(${-95+v*1.9} 88 74)`);
    $('#thermo-brain')?.setAttribute('opacity',.2+.8*strength);
    $('#radiator-heat')?.setAttribute('opacity',strength);
    renderTissueArt();
  }
  function renderThermostat(){
    $('#thermostat-art').innerHTML=`<svg viewBox="0 0 430 188"><rect x="18" y="15" width="140" height="120" rx="22" fill="#e7d8bd" stroke="#b29f8c" stroke-width="3"/><circle cx="88" cy="74" r="43" fill="#fbf2df" stroke="#b29f8c" stroke-width="3"/><path d="M52 91a40 40 0 0 1 73 0" fill="none" stroke="#ce976e" stroke-width="7"/><path id="thermo-pointer" d="M88 78V44" stroke="#6d616b" stroke-width="4" stroke-linecap="round"/><circle cx="88" cy="74" r="6" fill="#6d616b"/><path d="M170 72h59m-10-8 11 8-11 8" fill="none" stroke="#9ba99e" stroke-width="3"/><g id="thermo-brain"><path d="M302 39q-20-13-32 7-25-3-25 18-13 25 10 32 9 22 31 8 25 16 40-8 25-2 20-25 12-22-13-29-10-17-31-3Z" fill="#c5a0b3" stroke="#8b6b83" stroke-width="3"/><path d="M276 48q-13 12 1 24-19 7-9 22m34-48q16 6 5 22 16 12 6 23" fill="none" stroke="#8b6b83" stroke-width="3"/><circle cx="294" cy="80" r="18" fill="#f6c77e" filter="url(#warm-glow)"/><circle cx="294" cy="80" r="7" fill="#ffdb92"/></g><rect x="352" y="111" width="57" height="26" rx="5" fill="#d2b79b" stroke="#9b867c" stroke-width="2"/><path d="M364 114v20m11-20v20m11-20v20m11-20v20" stroke="#a18b80" stroke-width="3"/><g id="radiator-heat" fill="none" stroke="#d59f75" stroke-width="3"><path d="M365 105q-10-12 0-24t0-24m16 48q-10-12 0-24t0-24m16 48q-10-12 0-24t0-24"/></g><text x="215" y="168" text-anchor="middle" fill="currentColor" font-size="21">${esc(L(labels.brain))}</text></svg>`;
  }
  function pulse(manual=false){
    if(state.night>=19){state.night=0;nextPulse=6;}
    state.count++;state.phase=0;state.delivered=false;state.strength=1/(1+state.level/35);
    if(manual&&(!state.playing||reduce.matches)){state.phase=1;state.level=Math.min(100,state.level+26*state.strength);state.delivered=true;say(UI.snapshot);renderModel();return;}
    if(manual)say(UI.sent);renderModel();startFrame();
  }
  function startFrame(){if(!raf&&(state.playing||state.agePlaying)&&!document.hidden)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;if(document.hidden){last=0;return;}
    const dt=last?Math.min(.06,(now-last)/1000):0;last=now;
    if(state.playing){
      state.night=Math.min(24,state.night+dt);state.phase=Math.min(1,state.phase+dt/(state.night>10?1.8:2.8));
      if(state.phase>=.7&&!state.delivered){state.level=Math.min(100,state.level+26*state.strength);state.delivered=true;}
      if(state.phase>=1)state.level=Math.max(0,state.level-dt*1.8);
      if(state.night>=nextPulse&&state.night<19){nextPulse+=state.night<9?4:state.night<13?3:2;pulse();}
      if(state.night>=24){state.playing=false;status=null;}
      renderModel();
    }
    if(state.agePlaying){state.age=Math.min(19,state.age+dt*11/12);if(state.age>=19)state.agePlaying=false;renderPeople();}
    if(state.playing||state.agePlaying)startFrame();else last=0;
  }
  function reset(play){
    state.level=25;state.count=0;state.phase=0;state.night=0;state.delivered=false;state.strength=1/(1+25/35);state.playing=play&&!reduce.matches;nextPulse=6;last=0;status=null;
    if(state.playing)pulse();else{say(UI.reset);renderModel();}startFrame();
  }
  function art(id){
    const line='fill="none" stroke="#826a73" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    const txt=(key)=>`<text x="215" y="233" text-anchor="middle" fill="currentColor" font-size="21">${esc(L(labels[key]))}</text>`;
    const skin=`<path d="M25 72Q92 64 160 73T300 73T405 72V200H25Z" fill="#e5bc9c"/><path d="M25 100H405V200H25Z" fill="#e8cbb4"/><path d="M25 72Q92 64 160 73T300 73T405 72" ${line}/>`;
    let s='';
    if(id==='sweat')s=skin+`<path d="M212 70v37c-29 2-37 25-13 34 28 11 44-16 20-22-26-7-35 16-13 28 27 13 42-13 24-29" fill="none" stroke="#7c9f9e" stroke-width="10"/><path d="M212 70v37c-29 2-37 25-13 34 28 11 44-16 20-22-26-7-35 16-13 28 27 13 42-13 24-29" fill="none" stroke="#e3eee1" stroke-width="3"/><g class="sweat-drop"><path d="M212 29q-18 24 0 26 18-2 0-26Z" fill="#6badae" stroke="#487e88" stroke-width="2"/><path d="M207 43v4" stroke="#d8f3ec" stroke-width="3"/></g><path d="M218 73l57-26" ${line}/><text x="280" y="45" fill="currentColor" font-size="21">${esc(L(labels.pore))}</text>`+txt('coil');
    if(id==='oil')s=skin+`<path d="M210 53q-15 58-9 121 22 20 37-2l-6-93" fill="#bd947f" stroke="#8e7174" stroke-width="3"/><path d="M215 170q-13-64 1-145" fill="none" stroke="#63525a" stroke-width="7"/><path d="M237 106q30-29 45-1 30 1 14 28 4 30-24 26-30 6-35-16l-13-5" fill="#ead6aa" stroke="#b18f69" stroke-width="3"/><g class="oil-fill"><circle cx="263" cy="117" r="13" fill="#d9ab50"/><circle cx="278" cy="138" r="13" fill="#d9ab50"/><circle cx="254" cy="139" r="13" fill="#d9ab50"/></g><circle class="oil-bead" cx="216" cy="65" r="7" fill="#dfb459"/>`+txt('oil');
    if(id==='bones')s=`<path d="M145 24q-14-17-28-1-12 14 5 26v136q-18 18-2 28 14 8 25-5 10 13 25 5 16-10-1-28V49q17-12 4-26-13-16-28 1Z" fill="#eee0c2" stroke="#a59583" stroke-width="3"/><path d="M122 103h47v42h-47Z" fill="#acc5ba"/><path d="M172 124l60-22" ${line}/><rect x="238" y="28" width="154" height="172" rx="18" fill="#e0e7d8" stroke="#9aaa99" stroke-width="3"/>${Array.from({length:5},(_,r)=>`<g class="plate-row" data-row="${r}">${[0,1,2,3].map(c=>`<ellipse cx="${258+c*36}" cy="${52+r*29}" rx="12" ry="9" fill="${r<2?'#d9bd8e':'#95b9aa'}" stroke="#6d9286" stroke-width="1.5"/>`).join('')}</g>`).join('')}`+txt('plate');
    if(id==='hair')s=skin+`<path d="M186 77q-20 54-10 106 5 25 28 13 17-8 4-28l-2-91" fill="#c09884" stroke="#957479" stroke-width="3"/><g class="tissue-hair"><path d="M195 182q-17-98 30-162" fill="none" stroke="#504450" stroke-width="9" stroke-linecap="round"/><path d="M195 182q-17-98 30-162" fill="none" stroke="#887566" stroke-width="2"/></g><path d="M200 199l55-17" ${line}/><text x="263" y="187" fill="currentColor" font-size="21">${esc(L(labels.hair))}</text>`;
    if(id==='breast')s=`<path d="M75 37Q160 7 238 36T362 38V204H75Z" fill="#ead5c4"/><path d="M100 129h93q12 0 18-14l19-37m-32 48 33 17m-19-28 49-6m-31-31 29-22m-29 22-6-23m7 87 29 25m-29-25 42-2m-21-33 30-24m-30 24 34 13" fill="none" stroke="#b4819c" stroke-width="7" stroke-linecap="round"/><g class="duct-tips" fill="#c4a0be" stroke="#94748f" stroke-width="2">${[[260,56],[224,55],[290,85],[295,123],[274,141],[260,168]].map(([x,y])=>`<g style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="13"/><circle cx="${x+12}" cy="${y+3}" r="8"/><circle cx="${x-3}" cy="${y+12}" r="8"/></g>`).join('')}</g>`+txt('duct');
    if(id==='voice')s=`<path d="M215 24q-82 1-91 79-9 89 91 101 102-12 91-101-9-78-91-79Z" fill="#deb4aa" stroke="#9d7c86" stroke-width="3"/><path d="M215 56q-44 41-39 98l39 25 39-25q5-57-39-98Z" fill="#655465"/><g class="vocal-folds" fill="#f6dfcd" stroke="#b28e97" stroke-width="2"><path d="M215 59q-56 33-44 100l32 4q-13-54 12-104Z"/><path d="M215 59q56 33 44 100l-32 4q13-54-12-104Z"/></g><path class="voice-wave" d="M332 99q9-27 18 0t18 0 18 0" fill="none" stroke="#699f9c" stroke-width="4"/>`+txt('folds');
    if(id==='mood')s=`<path d="M56 186q54-18 115 0t127 0 77 0" fill="none" stroke="#bdcbbb" stroke-width="16"/><path d="M126 166v-39q34-28 67 0v39" fill="#b4a2c5" stroke="#7f748e" stroke-width="3"/><ellipse cx="160" cy="88" rx="27" ry="31" fill="#dbb18f"/><path d="M133 91q-14-45 24-39 32-5 29 31l-15-13q-21 17-38 12" fill="#504450"/><path d="M148 92h2m20 0h2m-19 12q8 4 14-1" ${line}/><path d="M244 166v-39q34-28 67 0v39" fill="#91b5a9" stroke="#708f88" stroke-width="3"/><ellipse cx="278" cy="88" rx="27" ry="31" fill="#a47459"/><path d="M251 86q-9-41 26-38 37-3 30 38l-14-16-42 8" fill="#403e4c"/><path d="M266 91h2m20 0h2m-19 13q8 6 14-1" ${line}/><path d="M174 136q40 30 90-2" fill="none" stroke="#d3ad8f" stroke-width="12" stroke-linecap="round"/><g class="friend-bubble"><path d="M213 34h69q15 0 15 15v13q0 15-15 15h-40l-16 14 3-14h-16q-15 0-15-15V49q0-15 15-15Z" fill="#f1dca5"/><path d="M237 53q-6-12-12-3-4 7 12 17 16-10 12-17-6-9-12 3Z" fill="#bd8a91"/></g>`+txt('mood');
    if(id==='sleep')s=`<path d="M47 187h245m-230 0v-78m209 78v-59" stroke="#ac8e7c" stroke-width="8" stroke-linecap="round"/><path d="M67 153q15-34 63-14l37 4 103 6v36H67Z" fill="#9abcb4" stroke="#719c98" stroke-width="3"/><ellipse cx="99" cy="131" rx="25" ry="20" fill="#d9ac8e"/><path d="M76 133q-9-31 20-29 25-3 29 22l-17-10q-11 17-32 17" fill="#514653"/><path d="M96 134q6 5 12 0" ${line}/><circle cx="330" cy="82" r="48" fill="#f3e6c9" stroke="#ad9c89" stroke-width="4"/><path d="M330 43v6m39 33h-6m-33 39v-6m-39-33h6" ${line}/><path class="sleep-hand" d="M330 82V52m0 30 23 9" stroke="#7e879a" stroke-width="4" stroke-linecap="round"/><path d="M232 42a20 20 0 1 0 22 23 23 23 0 0 1-22-23" fill="#d8bc78"/>`+txt('sleep');
    return `<svg viewBox="0 0 430 255" aria-hidden="true">${s}</svg>`;
  }
  function renderTissue(){
    const t=tissues[state.selected];$('#tissue-title').textContent=L(t.name);$('#tissue-text').textContent=L(t.text);$('#tissue-extra').textContent=L(t.extra);
    $('#detail-label').textContent=L(UI.level);$('#detail-level').setAttribute('aria-label',L(UI.level));
    document.querySelector('.ps-detail-controls').hidden=relatedView();
    $('#tissue-action-note').textContent='';
    $('#tissue-pulse').hidden=relatedView();$('#tissue-pulse').textContent=L(UI.pulseButton);
    $('#tissue-reset').hidden=relatedView();
    $('#tissue-motion').hidden=reduce.matches;$('#tissue-motion').textContent=L(state.tissuePlaying?labels.closePause:labels.closePlay);
    renderTissueArt();
  }
  function renderTissueArt(){
    const t=tissues[state.selected],v=Math.round(state.level),key=t.id+':'+live('en','zh');
    if(key!==lastArt){$('#tissue-art').innerHTML=art(t.id);lastArt=key;}
    const host=$('#tissue-art'),dose=v/100;
    host.style.setProperty('--dose',dose);host.style.setProperty('--drop-time',(2.8-dose*1.9)+'s');host.style.setProperty('--fold-time',(.22+dose*.2)+'s');
    if(host.querySelector('.sweat-drop'))host.querySelector('.sweat-drop').style.scale=.45+.8*dose;
    host.querySelector('.oil-fill')?.setAttribute('opacity',.15+.85*dose);
    host.querySelector('.oil-fill')?.setAttribute('transform',`translate(0 ${145*(1-(.25+.75*dose))}) scale(1 ${.25+.75*dose})`);
    host.querySelector('.oil-bead')?.setAttribute('r',2+dose*10);
    host.querySelector('.tissue-hair')?.setAttribute('transform',`scale(1 ${.7+.3*dose})`);
    host.querySelector('.tissue-hair path')?.setAttribute('stroke-width',3+dose*10);host.querySelector('.tissue-hair path')?.setAttribute('stroke',`rgb(${Math.round(148-70*dose)} ${Math.round(130-61*dose)} ${Math.round(116-43*dose)})`);
    host.querySelectorAll('.plate-row').forEach((row,i)=>row.setAttribute('opacity',i<2?1:Math.min(1,Math.max(.12,(dose-(i-2)*.25)*2))));
    host.querySelectorAll('.duct-tips>g').forEach(g=>g.style.scale=.55+.7*dose);
    host.querySelector('.vocal-folds')?.setAttribute('transform',`translate(0 ${-10*dose}) scale(1 ${1+.1*dose})`);
    $('#detail-level').value=v;$('#detail-value').textContent=v+' / 100';$('#detail-level').setAttribute('aria-valuetext',live(`${v} model units`,`${v}模型单位`));
    $('#tissue-reading').textContent='';
    $('#responses').classList.toggle('is-still',!state.tissuePlaying||document.hidden||reduce.matches);
  }
  function renderPeople(){
    const age=state.age;$('#age').value=age;$('#age-value').textContent=live(`${age.toFixed(1)} years`,`${age.toFixed(1)}岁`);$('#age').setAttribute('aria-valuetext',live(`${age.toFixed(1)} years`,`${age.toFixed(1)}岁`));
    $('#age-play').textContent=L(reduce.matches?labels.ageCompare:(state.agePlaying?labels.agePause:labels.agePlay));$('#age-play').setAttribute('aria-pressed',String(state.agePlaying));
    // One shared floor and a single class photo; no ordering or individual body scores.
    const key=Math.round(age*15)+live('en','zh');if(key===lastPeople)return;lastPeople=key;
    $('#people').innerHTML=`<svg viewBox="0 -55 1320 625" aria-hidden="true"><path d="M0 529q660-16 1320 0v41H0Z" fill="#d4d8c5"/>${people.map((p,i)=>{
      const t=p.times;let g=0;if(age>=t[3])g=1;else if(age>=t[2])g=.75+.25*(age-t[2])/(t[3]-t[2]);else if(age>=t[1])g=.32+.43*(age-t[1])/(t[2]-t[1]);else if(age>=t[0])g=.12+.2*(age-t[0])/(t[1]-t[0]);else g=Math.max(0,.12*(age-8)/(t[0]-8));
      // Each slot uses the same drawing scale, with small natural differences in final stature.
      const scale=.95+(i%3)*.02;return `<g transform="translate(${i*220-110} ${527*(1-scale)}) scale(${scale})">${character(p,i,g)}</g>`;
    }).join('')}</svg><div class="ps-photo-names">${people.map(p=>`<span><strong>${esc(L(p.name))}</strong><small>${esc(L(p.girl?UI.girl:UI.boy))}</small></span>`).join('')}</div>`;
  }
  $('#send').onclick=()=>pulse(true);
  $('#play').onclick=()=>{if(reduce.matches){state.night=state.night>=24?0:24;state.phase=1;state.playing=false;renderModel();return;}if(state.night>=24){reset(true);return;}state.playing=!state.playing;status=null;last=0;renderModel();startFrame();};
  $('#replay').onclick=()=>reset(true);$('#reset').onclick=()=>reset(false);
  $('#body-girl').onclick=()=>{state.girl=true;renderStanding();};$('#body-boy').onclick=()=>{state.girl=false;renderStanding();};
  $('#tissue-pulse').onclick=()=>{state.strength=1/(1+state.level/35);state.level=Math.min(100,state.level+26*state.strength);state.count++;renderModel();};
  $('#tissue-reset').onclick=()=>{state.level=25;renderModel();};
  $('#tissue-back').onclick=()=>$('.ps-body-panel').scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
  $('#tissue-motion').onclick=()=>{state.tissuePlaying=!state.tissuePlaying;renderTissue();};
  function stopAge(){state.agePlaying=false;state.ageAuto=true;}
  // Native ranges support keyboard/touch. A cancelled gesture restores its initial value.
  function range(id,get,set,render,freeze=false){
    const el=$(id);let gesture=null;
    const end=cancel=>{if(!gesture)return;const previous=gesture;gesture=null;if(cancel)set(previous.value);if(freeze){state.playing=previous.playing;last=0;startFrame();}render();};
    el.addEventListener('pointerdown',e=>{if(e.button!==0)return;gesture={value:get(),playing:state.playing};if(freeze)state.playing=false;el.setPointerCapture(e.pointerId);});
    el.addEventListener('input',()=>{set(+el.value);render();});el.addEventListener('pointerup',()=>end(false));el.addEventListener('pointercancel',()=>end(true));el.addEventListener('lostpointercapture',()=>end(true));
    el.addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture){e.preventDefault();end(true);}});window.addEventListener('blur',()=>end(true));
  }
  range('#level',()=>state.level,v=>state.level=v,renderModel,true);range('#detail-level',()=>state.level,v=>state.level=v,renderModel,true);
  range('#age',()=>state.age,v=>{stopAge();state.age=v;},renderPeople);
  $('#birthday').onclick=()=>{stopAge();state.age=13;renderPeople();};$('#age-back').onclick=()=>{stopAge();state.age=Math.max(8,state.age-1);renderPeople();};$('#age-next').onclick=()=>{stopAge();state.age=Math.min(19,state.age+1);renderPeople();};
  $('#age-play').onclick=()=>{state.ageAuto=true;if(reduce.matches){state.age=state.age>=19?8:19;renderPeople();return;}if(state.agePlaying)stopAge();else{state.age=8;state.agePlaying=true;}last=0;renderPeople();startFrame();};
  new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&!state.ageAuto){state.ageAuto=true;if(!reduce.matches){state.age=8;state.agePlaying=true;last=0;renderPeople();startFrame();}}},{threshold:.35}).observe($('#people'));
  document.addEventListener('visibilitychange',()=>{last=0;renderTissueArt();$('#exhibit').classList.toggle('is-paused',!state.playing||document.hidden);if(!document.hidden)startFrame();});
  reduce.addEventListener('change',()=>{if(reduce.matches){state.playing=false;state.agePlaying=false;state.tissuePlaying=false;renderModel();renderPeople();renderTissue();}});
  if(window.Lab){
    document.querySelectorAll('.ps-hero [data-zh], main [data-zh]').forEach(el=>{if(!el.closest('[data-read-live]'))B(el.dataset.en??el.textContent,el.dataset.zh);});
    Lab.quiz($('#quiz'),quiz,{count:8});
    const markQuizLive=()=>{$('#quiz').querySelectorAll('[data-noread]').forEach(e=>e.setAttribute('data-read-live',''));$('#quiz .feedback').setAttribute('role','status');};
    markQuizLive();new MutationObserver(markQuizLive).observe($('#quiz'),{childList:true,subtree:true});
    $('#quiz').addEventListener('click',e=>{if(e.target.closest('.opt'))$('#quiz .qnext').focus({preventScroll:true});else if(e.target.closest('.qnext')){const q=$('#quiz .qtext');q.tabIndex=-1;q.focus({preventScroll:true});}});
    Lab.onLang(renderFixed);
    const pool=()=>Array.from(fixed.values()).flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
    if(Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);else if(Lab.readAll)Lab.readAll(pool);
  }
  renderFixed();if(state.playing)pulse();
  const mapSize=new ResizeObserver(drawLeaders);mapSize.observe($('.ps-standing-map'));
  new MutationObserver(()=>requestAnimationFrame(drawLeaders)).observe($('#tissue-buttons'),{childList:true,subtree:true});
})();
