(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const pool = [];
  const B = (en, zh) => { const o = {en, zh}; pool.push(o); return o; };
  const L = o => Lab.L(o);
  const set = (el, o) => { el.textContent = L(o); el.dataset.zh = o.zh; el.dataset.en = o.en; };
  const T = {
    pale:B('Pale granite','浅色花岗岩'), lava:B('Dark lava','深色熔岩'),
    pauseMotion:B('Pause mouse motion','暂停小鼠动画'), playMotion:B('Play mouse motion','播放小鼠动画'),
    play:B('Run generations','连续繁殖'), pause:B('Pause generations','暂停繁殖'), finished:B('12 generations complete','已完成 12 代'),
    selection:B('Mismatched coats have lower model survival. Their alleles contribute less to the next generation.','模型中，不匹配的毛色存活率较低。这类个体向下一代传递的等位基因也较少。'),
    equal:B('Both coat types have equal survival. Their expected proportions stay unchanged in this model.','两种毛色的存活率相同。模型预测的比例保持不变。'),
    dd:B('dd: two d copies. The model hair has a pale band, as in the studied light-coated mice.','dd：有两个 d。示意毛发带有浅色带，对应研究中的浅色毛。'),
    Dd:B('Dd: one D and one d. D is dominant here, so the coat is dark.','Dd：有一个 D 和一个 d。这里 D 为显性，毛色为深色。'),
    DD:B('DD: two D copies. The coat is dark in this studied population.','DD：有两个 D。在这个研究种群中，毛色为深色。'),
    noNote:B('Choose a source note, then place it here.','先选一张资料卡，再放在这里。'),
    choose:B('Select a note on the left before placing it.','先选择一张资料卡，再放入箭头框。'),
    place:B('Place selected note here','将所选资料放在这里'),
    source:B('Open cited source ↗','打开引用来源 ↗'),
    modelLink:B('View the model assumptions ↑','查看模型假设 ↑'),
    support:B('This note supports this link. Keep its stated limit in the report.','这张资料支持此处解释。报告中也要保留它的局限。'),
    mismatch:B('This note concerns a different link. Choose a closer source, or state the missing evidence.','这张资料涉及其他环节。可换一张资料，或说明此处缺少证据。'),
    temporal:B('This is a comparison across sites. It cannot demonstrate change across generations.','这是样地之间的比较，不能显示连续几代的变化。'),
    association:B('These site comparisons do not measure survival or reproduction directly.','这些样地比较未直接测量存活与繁殖。'),
    defaultClaim:B('Inherited coat differences can affect camouflage. Habitat and DNA observations support selection; the simulation illustrates a possible process.','可遗传的毛色差异会影响隐蔽程度。栖地与 DNA 观察支持自然选择；模拟展示一种可能的过程。'),
    placeholder:B('Use a source observation, a mechanism, and a limit.','写出来源中的观察、作用过程及局限。'),
    reportTitle:B('Rock Pocket Mouse Evidence Report','岩袋鼠毛色证据报告'),
    claim:B('Claim','结论'), chain:B('Evidence for each link','各环节的依据'),
    settings:B('Current model snapshot','当前模型记录'), limit:B('Limits','局限'),
    overallLimit:B('Site samples show association. Survival settings are illustrative. The model omits migration, mutation, and drift. It does not measure years or prove predation rates.','样地采样显示关联。存活率是教学设置。模型忽略迁移、突变和遗传漂变，未测量真实年数或捕食率。'),
    incomplete:B('Some links are empty or have unsuitable notes. Review the feedback beside each arrow.','有的环节尚未填写，或资料不匹配。请查看各箭头旁的说明。'),
    selected:B('Note selected. Tap an arrow box to place it. You can also drag a note.','已选中资料。轻点箭头框即可放入，也可以拖动资料。'),
    started:B('The first link has an example. Select a note to fill another link.','第一条已有示例。选一张资料，填写其他环节。'),
    complete:B('Evidence chain complete. The report keeps the distinction between observations and model assumptions.','证据链已完成。报告会保留观察与模型假设的区分。'),
    downloaded:B('Report downloaded. It keeps your claim, evidence, and current model snapshot.','报告已下载，包含你的结论、所选依据和当前模型记录。'),
    film:B('HHMI film: Natural Selection and Adaptation','HHMI 短片：自然选择与适应'),
    habitatAlt:B('Two habitats with pale and dark mouse icons. Current percentages are shown below each habitat.','两个栖地中有深浅两种小鼠图标，各栖地的当前比例显示在图下。'),
    graphAlt:B('Dark-coated proportions across model generations','深色鼠占比随模型代数变化的曲线'),
    photoAlt:B('A rock pocket mouse beside pale stones','浅色石块旁的一只岩袋鼠'),
    photoFail:B('Photo unavailable. The cell diagram and all model controls remain available.','照片暂时无法显示。细胞示意图和模型仍可使用。'),
    points:B('percentage points','个百分点'),
    showOutlines:B('Show mouse outlines','显示小鼠轮廓'),hideOutlines:B('Hide mouse outlines','隐藏小鼠轮廓'),
    arrow0:B('Inherited difference → pigment and coat','遗传差异 → 色素与毛色'),
    arrow1:B('Coat → substrate match','毛色 → 与地表的匹配'),
    arrow2:B('Match → survival and reproduction','匹配程度 → 存活与繁殖'),
    arrow3:B('Reproduction → offspring proportions','繁殖 → 后代中的比例'),
    missing:B('Evidence not supplied','尚未提供依据'),
    print:B('Print / save PDF','打印／保存为 PDF')
  };
  // This pool contains fixed teaching text only. Numeric snapshots never enter it.
  const staticPassages = [...document.querySelectorAll('[data-zh]')]
    .filter(el => !el.closest('[data-read-live]'))
    .map(el => ({en:el.textContent.trim(), zh:el.dataset.zh}));
  const staticLayout = [$('.hero'),$('main')].map(el=>el.cloneNode(true));
  let layoutRecordings;
  function fixedLayoutRecordings(){
    if(layoutRecordings)return layoutRecordings;
    const host=document.createElement('div');
    host.inert=true;host.style.cssText='position:absolute;left:-100000px;top:0;width:1000px;pointer-events:none';
    host.append(...staticLayout.map(el=>el.cloneNode(true)));
    host.querySelectorAll('[data-read-live],script').forEach(el=>el.remove());
    host.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    host.querySelectorAll('details').forEach(el=>el.open=true);
    document.body.append(host);
    layoutRecordings=[];
    try{
      for(const lang of ['en','zh']){
        host.querySelectorAll('[data-zh]').forEach(el=>{
          if(el.dataset.en==null)el.dataset.en=el.textContent;
          el.textContent=el.dataset[lang];
        });
        layoutRecordings.push(...Lab.blockTexts(host));
      }
    }finally{host.remove();}
    return layoutRecordings;
  }

  const source2003 = 'https://doi.org/10.1073/pnas.0431157100';
  const source2004 = 'https://www.nachmanlab.org/uploads/1/1/9/0/119054643/hoekstra_nachman_2004.pdf';
  const notes = [
    {id:'E1', title:B('E1 · Gene and pigment','E1 · 基因与色素'), text:B('In Pinacate mice, Mc1r variants were associated with dark coats. MC1R acts in pigment cells.','Pinacate 鼠的 Mc1r 变异与深色毛相关。MC1R 在色素细胞中发挥作用。'), limit:B('Nachman et al., 2003. This genetic explanation is specific to the studied population.','Nachman 等，2003。该遗传解释针对所研究的种群。'), url:source2003, supports:[0]},
    {id:'E2', title:B('E2 · Coats and rocks','E2 · 毛色与岩石'), text:B('Six field samples contain different proportions of dark and light coats on different substrates.','六个野外样地中，深浅毛色的比例随地表不同而变化。'), limit:B('Hoekstra et al., 2004, Table 1. An association does not measure survival directly.','Hoekstra 等，2004，表 1。关联不能直接测量存活率。'), url:source2004+'#page=3', supports:[1]},
    {id:'M1', title:B('M1 · Survival assumption','M1 · 存活假设'), text:B('The model gives mismatched coats a survival penalty. This represents visual predation.','模型给不匹配的毛色设置存活率损失，用来表示视觉捕食的影响。'), limit:B('Teaching model. These survival probabilities were chosen for the exhibit, not measured in the field.','教学模型。这里的存活概率由展项设定，并非野外实测。'), url:'#habitat-caption', supports:[2]},
    {id:'M2', title:B('M2 · Inheritance calculation','M2 · 遗传计算'), text:B('Survivors contribute alleles to a randomly mating population. Offspring proportions follow that allele pool.','幸存者向随机交配的种群传递等位基因。后代比例由这个等位基因库计算。'), limit:B('Teaching model. Large populations; no migration, new mutation, or genetic drift.','教学模型。种群足够大；忽略迁移、新突变和遗传漂变。'), url:'#sources', supports:[3]},
    {id:'E5', title:B('E5 · DNA across sites','E5 · 样地之间的 DNA'), text:B('Along a 35-km transect, coat and Mc1r allele frequencies were associated with habitat color.','研究覆盖 35 千米样带。毛色和 Mc1r 等位基因频率与栖地颜色相关。'), limit:B('Hoekstra et al., 2004. A spatial sample does not track consecutive generations.','Hoekstra 等，2004。空间采样未追踪连续几代。'), url:source2004, supports:[1]}
  ];

  const sites = [
    {name:B('Christmas Pass','Christmas Pass 样地'),lava:false,light:6,dark:0},
    {name:B('Tule Well','Tule Well 样地'),lava:false,light:80,dark:5},
    {name:B('Lava (West)','西部熔岩样地'),lava:true,light:0,dark:7},
    {name:B('Lava (Mid)','中部熔岩样地'),lava:true,light:0,dark:5},
    {name:B('Lava (East)','东部熔岩样地'),lava:true,light:3,dark:42},
    {name:B('O’Neill Pass','O’Neill Pass 样地'),lava:false,light:34,dark:43}
  ];
  let selectedSite = 5;
  let genotype = 'Dd';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = !reduced.matches, outlined = false, swapped = false;
  let equal = false, savedPenalty = 40, running = false, lastStep = 0;
  let qs, history, gen;
  const darkFraction = q => 1-(1-q)**2;
  const penalty = () => equal ? 0 : Number($('#pressure').value)/100;
  const isLava = i => swapped ? i===0 : i===1;
  const habitat = i => isLava(i) ? T.lava : T.pale;
  const pct = v => (100*v).toFixed(1)+'%';
  const weights = i => isLava(i) ? [.9,.9-penalty()] : [.9-penalty(),.9];
  function restart(){
    qs=[1-Math.sqrt(.5),1-Math.sqrt(.5)]; history=[[.5,.5]]; gen=0; running=false; lastStep=0;
    renderModel();
  }
  function advance(){
    if(gen>=12) return;
    qs=qs.map((q,i)=>{const [wd,wl]=weights(i),p=darkFraction(q);return q*wd/(p*wd+(1-p)*wl);});
    gen++; history.push(qs.map(darkFraction));
    if(gen===12) running=false;
    renderModel();
  }
  function renderModel(){
    if(!history) return;
    const ps=history[gen];
    set($('#motion'),moving?T.pauseMotion:T.playMotion);
    $('#motion').setAttribute('aria-pressed',String(moving));
    set($('#outlines'),outlined?T.hideOutlines:T.showOutlines);
    set($('#play'),gen>=12?T.finished:running?T.pause:T.play);
    const endedOnControl=gen>=12&&['play','step'].includes(document.activeElement?.id);
    $('#play').disabled=gen>=12; $('#step').disabled=gen>=12;
    if(endedOnControl)$('#replay').focus();
    $('#compare').setAttribute('aria-pressed',String(equal));
    $('#pressureValue').textContent = (100*penalty()).toFixed(0)+' '+L(T.points);
    $('#pressure').disabled=equal;
    $('#generation').textContent = Lab.lang==='zh'?`第 ${gen} 代 / 共 12 代`:`Generation ${gen} / 12`;
    set($('#modelReason'),penalty()===0?T.equal:T.selection);
    const low=(90-100*penalty()).toFixed(0);
    $('#survivalReadout').textContent=Lab.lang==='zh'?`模型存活率：熔岩上深色 90%、浅色 ${low}%；浅岩上深色 ${low}%、浅色 90%。`:`Model survival: lava, dark 90%, light ${low}%; pale rock, dark ${low}%, light 90%.`;
    const compact=$('#graph').clientWidth<400,gw=compact?320:540,gh=compact?230:270;
    const gx=58,gr=gw-14,gy=24,gb=gh-44;
    $('#graph').setAttribute('viewBox',`0 0 ${gw} ${gh}`);
    $('#graph .grid-lines path').setAttribute('d',[gy,(gy+gb)/2,gb].map(y=>`M${gx} ${y}H${gr}`).join(''));
    [...$('#graph').querySelectorAll('.axis-labels text')].forEach((el,i)=>{
      const positions=[[gx-10,gy+5],[gx-10,(gy+gb)/2+5],[gx-10,gb+5],[gx-4,gh-19],[(gx+gr)/2-4,gh-19],[gr-10,gh-19]];
      el.setAttribute('x',positions[i][0]);el.setAttribute('y',positions[i][1]);
      el.setAttribute('text-anchor',i<3?'end':'start');
    });
    for(let i=0;i<2;i++){
      set($('#patch'+i),habitat(i));
      $('#population'+i).textContent=Lab.lang==='zh'?`深色鼠 ${pct(ps[i])}`:`Dark coat ${pct(ps[i])}`;
      $('#tablePatch'+i).textContent=L(habitat(i));
      $('#tableNow'+i).textContent=pct(ps[i]);
      const pts=history.map((row,n)=>[gx+(gr-gx)*n/12,gb-(gb-gy)*row[i]]);
      $('#line'+i).setAttribute('d',pts.map((p,n)=>(n?'L':'M')+p.join(',')).join(' '));
      $('#dot'+i).setAttribute('cx',pts.at(-1)[0]); $('#dot'+i).setAttribute('cy',pts.at(-1)[1]);
    }
    $('#habitats').setAttribute('aria-label',L(T.habitatAlt));
    $('#graph').setAttribute('aria-label',L(T.graphAlt));
    $('#habitats').dataset.readLive='';
    drawMice(performance.now());
  }
  $('#swap').onclick=()=>{swapped=!swapped;restart();};
  $('#pressure').oninput=()=>{savedPenalty=Number($('#pressure').value);restart();};
  $('#compare').onclick=()=>{equal=!equal;$('#pressure').value=savedPenalty;restart();};
  $('#play').onclick=()=>{running=!running;lastStep=performance.now();renderModel();};
  $('#step').onclick=()=>{running=false;advance();};
  $('#replay').onclick=()=>{restart();running=true;lastStep=performance.now();renderModel();};
  $('#reset').onclick=()=>{swapped=false;equal=false;savedPenalty=40;$('#pressure').value=40;outlined=false;$('#outlines').setAttribute('aria-pressed','false');moving=!reduced.matches;restart();};
  $('#motion').onclick=()=>{moving=!moving;renderModel();};
  $('#outlines').onclick=()=>{outlined=!outlined;$('#outlines').setAttribute('aria-pressed',String(outlined));renderModel();};
  reduced.addEventListener('change',()=>{if(reduced.matches){moving=false;running=false;renderModel();}});

  // Render rocky textures once. Animation only composites the cached terrain and 48 mouse silhouettes.
  const terrain = [document.createElement('canvas'),document.createElement('canvas')];
  terrain.forEach((c,k)=>{
    c.width=600;c.height=430; const x=c.getContext('2d');
    x.fillStyle=k?'#3c3d40':'#d9c19b';x.fillRect(0,0,600,430);
    let seed=1337; const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let n=0;n<115;n++){
      const a=rand()*600,b=rand()*430,r=6+rand()*38;
      x.beginPath();for(let j=0;j<6;j++){const t=j*Math.PI/3,rr=r*(.65+.35*rand());const u=a+rr*Math.cos(t),v=b+rr*Math.sin(t);j?x.lineTo(u,v):x.moveTo(u,v);}x.closePath();
      x.fillStyle=k?['#333337','#4b4b4e','#414246','#303135'][n%4]:['#d3b991','#e5ceaa','#bfa780','#cbb38f'][n%4];x.fill();
      x.strokeStyle=k?'#22232655':'#9e896744';x.stroke();
    }
  });
  const canvas=$('#habitats'),ctx=canvas.getContext('2d');
  let canvasW=0,canvasH=0,inView=true;
  function resizeCanvas(){const r=canvas.getBoundingClientRect();canvasW=r.width;canvasH=r.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(canvasW*dpr);canvas.height=Math.round(canvasH*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);drawMice(performance.now());}
  function mouse(x,y,size,dark,phase){
    ctx.save();ctx.translate(x,y);ctx.rotate(moving?Math.sin(phase)*.055:0);ctx.scale(size,size);
    const coat=dark?'#353239':'#c9b08a';
    ctx.strokeStyle=dark?'#554c51':'#b19778';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(-11,3);ctx.bezierCurveTo(-21,3,-20,14,-29,12);ctx.stroke();
    ctx.fillStyle=coat;ctx.beginPath();ctx.ellipse(0,0,13,8,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(11,-2,7,5,-.25,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(8,-8,4,4.5,-.2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=dark?'#75636b':'#ab8980';ctx.beginPath();ctx.ellipse(8,-8,2.2,2.7,-.2,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#151317';ctx.beginPath();ctx.arc(14,-4,1.2,0,Math.PI*2);ctx.fill();
    if(outlined){ctx.strokeStyle='#fff4c9';ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(1,0,19,13,0,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function drawMice(t){
    if(!history||!canvasW)return;
    const w=canvasW,h=canvasH,gap=6,pw=(w-gap)/2;
    ctx.clearRect(0,0,w,h);
    for(let k=0;k<2;k++){
      const left=k*(pw+gap);ctx.drawImage(terrain[isLava(k)?1:0],left,0,pw,h);
      const cols=w<550?3:6,rows=24/cols,size=w<550?.61:.83;
      const count=Math.round(history[gen][k]*24);
      for(let n=0;n<24;n++){
        const col=n%cols,row=Math.floor(n/cols),rank=(n*7)%24;
        const phase=t/1050+n*2.3;
        const dx=moving?Math.sin(phase)*1.8:0,dy=moving?Math.cos(phase*.8)*1.3:0;
        const x=left+24+(pw-48)*(col+.5)/cols+dx,y=61+(h-116)*(row+.5)/rows+dy;
        mouse(x,y,size,rank<count,phase);
      }
    }
  }
  new ResizeObserver(resizeCanvas).observe(canvas);
  new ResizeObserver(()=>renderModel()).observe($('#graph'));
  new IntersectionObserver(e=>{inView=e[0].isIntersecting;},{rootMargin:'100px'}).observe(canvas);
  let lastDraw=0;
  function frame(t){
    if(!document.hidden){
      if(running&&t-lastStep>1400){lastStep=t;advance();}
      if(moving&&inView&&t-lastDraw>15){lastDraw=t;drawMice(t);}
    }else lastStep=t;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function renderGenotype(){
    $('#genotypes').querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.genotype===genotype));b.setAttribute('aria-label',L(T[b.dataset.genotype]));});
    $('#hair').setAttribute('fill',genotype==='dd'?'url(#hairBands)':'#53433c');
    set($('#genotypeText'),T[genotype]);
  }
  // Numbered callouts connect the labels to the nucleus, receptor, and hair.
  const diagram=$('.cell-diagram');
  for(const [label,x,y,tx,ty] of [['1',151,143,43,38],['2',275,110,301,26],['3',426,116,474,40]]){
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d',`M${x} ${y}L${tx} ${ty}`);line.setAttribute('class','callout-line');
    const circle=document.createElementNS(line.namespaceURI,'circle');circle.setAttribute('cx',tx);circle.setAttribute('cy',ty);circle.setAttribute('r',20);circle.setAttribute('class','callout-dot');
    const text=document.createElementNS(line.namespaceURI,'text');text.setAttribute('x',tx);text.setAttribute('y',ty+8);text.setAttribute('class','callout-number');text.textContent=label;
    diagram.append(line,circle,text);
  }
  $('#genotypes').onclick=e=>{const b=e.target.closest('[data-genotype]');if(b){genotype=b.dataset.genotype;renderGenotype();}};
  function renderSites(){
    $('#sites').replaceChildren();
    sites.forEach((s,i)=>{
      const n=s.light+s.dark,b=document.createElement('button');b.type='button';b.className='site-button';b.setAttribute('aria-pressed',String(i===selectedSite));
      const top=document.createElement('span');top.className='site-top';
      const name=document.createElement('span');set(name,s.name);
      const total=document.createElement('span');total.dataset.readLive='';total.textContent=Lab.lang==='zh'?`n = ${n} · ${s.lava?'熔岩':'浅色岩石'}`:`n = ${n} · ${s.lava?'lava':'pale rock'}`;
      top.append(name,total);const bar=document.createElement('span');bar.className='site-bar';bar.setAttribute('aria-hidden','true');const dark=document.createElement('i');dark.style.width=(100*s.dark/n)+'%';bar.append(dark);b.append(top,bar);
      b.setAttribute('aria-label',Lab.lang==='zh'?`${L(s.name)}：浅色 ${s.light}，深色 ${s.dark}`:`${L(s.name)}: ${s.light} light, ${s.dark} dark`);
      b.onclick=()=>{selectedSite=i;renderSiteDetail();$('#sites').querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));};
      $('#sites').append(b);
    });renderSiteDetail();
  }
  function renderSiteDetail(){
    const s=sites[selectedSite],n=s.light+s.dark;
    $('#siteTitle').textContent=L(s.name);
    $('#siteNumbers').textContent=Lab.lang==='zh'?`${s.dark} / ${n} 只为深色`:`${s.dark} of ${n} dark`;
    $('#siteDetail').textContent=Lab.lang==='zh'?`地表：${L(s.lava?T.lava:T.pale)}。浅色 ${s.light} 只，深色 ${s.dark} 只。深色占比 ${pct(s.dark/n)}。`:`Substrate: ${L(s.lava?T.lava:T.pale)}. ${s.light} light, ${s.dark} dark. Dark proportion: ${pct(s.dark/n)}.`;
  }
  let chosen=0,dragging=null,assigned=[0,null,null,null];
  let claimEdited=false;
  $('#claim').addEventListener('input',()=>claimEdited=true);
  function feedback(note,slot){
    if(notes[note].supports.includes(slot))return T.support;
    if(note===4&&slot===3)return T.temporal;
    if(note===4&&slot===2)return T.association;
    return T.mismatch;
  }
  function renderNotes(){
    $('#evidenceNotes').replaceChildren();
    notes.forEach((n,i)=>{
      const b=document.createElement('button');b.type='button';b.className='note';b.draggable=true;b.setAttribute('aria-pressed',String(chosen===i));
      for(const [tag,o] of [['b',n.title],['span',n.text],['small',n.limit]]){const el=document.createElement(tag);set(el,o);b.append(el);}
      b.dataset.readPara=JSON.stringify([L(n.title),L(n.text),L(n.limit)]);
      b.onclick=()=>{chosen=i;$('#evidenceNotes').querySelectorAll('button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));$('#evidenceStatus').dataset.complete='false';set($('#evidenceStatus'),T.selected);};
      b.ondragstart=e=>{dragging=i;e.dataTransfer.setData('text/plain',n.id);e.dataTransfer.effectAllowed='copy';};
      b.ondragend=()=>{dragging=null;document.querySelectorAll('.drop-ready').forEach(el=>el.classList.remove('drop-ready'));};
      $('#evidenceNotes').append(b);
    });
  }
  function assign(i,n){
    const focusSlot=document.activeElement===$('#slot'+i+' button');
    assigned[i]=n;renderSlots();$('#reportStatus').textContent='';
    const complete=assigned.every((n,k)=>n!==null&&notes[n].supports.includes(k));
    $('#evidenceStatus').dataset.complete=String(complete);
    set($('#evidenceStatus'),complete?T.complete:feedback(n,i));
    if(focusSlot)$('#slot'+i+' button').focus();
  }
  function renderSlots(){
    for(let i=0;i<4;i++){
      const host=$('#slot'+i);host.replaceChildren();
      const n=assigned[i],b=document.createElement('button');b.type='button';b.className='slot-button';
      set(b,n===null?T.noNote:notes[n].title);b.setAttribute('aria-label',L(T['arrow'+i])+': '+L(n===null?T.missing:notes[n].title)+'. '+L(T.place));
      b.onclick=()=>assign(i,chosen);host.append(b);
      if(n!==null){const p=document.createElement('p');set(p,feedback(n,i));host.append(p);const a=document.createElement('a');a.href=notes[n].url;set(a,n===2||n===3?T.modelLink:T.source);host.append(a);}
      host.ondragover=e=>{if(dragging!==null){e.preventDefault();e.dataTransfer.dropEffect='copy';host.classList.add('drop-ready');}};
      host.ondragleave=()=>host.classList.remove('drop-ready');
      host.ondrop=e=>{e.preventDefault();host.classList.remove('drop-ready');if(dragging!==null&&e.dataTransfer.getData('text/plain')===notes[dragging].id)assign(i,dragging);dragging=null;};
    }
  }
  $('#clearReport').onclick=()=>{assigned=[0,null,null,null];chosen=0;renderNotes();renderSlots();$('#evidenceStatus').dataset.complete='false';set($('#evidenceStatus'),T.started);$('#reportStatus').textContent='';};
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function snapshot(){
    const ps=history[gen];
    return Lab.lang==='zh'?`模型第 ${gen} 代。${L(habitat(0))}：深色 ${pct(ps[0])}；${L(habitat(1))}：深色 ${pct(ps[1])}。匹配存活率 90%；不匹配存活率 ${(90-100*penalty()).toFixed(0)}%。`:`Model generation ${gen}. ${L(habitat(0))}: ${pct(ps[0])} dark; ${L(habitat(1))}: ${pct(ps[1])} dark. Matching survival: 90%; mismatched survival: ${(90-100*penalty()).toFixed(0)}%.`;
  }
  $('#exportReport').onclick=()=>{
    const complete=assigned.every((n,i)=>n!==null&&notes[n].supports.includes(i));
    const entries=assigned.map((n,i)=>`<li><strong>${escape(L(T['arrow'+i]))}</strong><p>${n===null?escape(L(T.missing)):escape(L(notes[n].title))+': '+escape(L(notes[n].text))}</p>${n===null?'':`<small>${escape(L(notes[n].limit))} ${escape(L(feedback(n,i)))}</small><br><a href="${escape(notes[n].url.startsWith('#')?'https://shanchuan.org/middle/biology/rock-pocket-mouse-evidence-project.html'+notes[n].url:notes[n].url)}">${escape(notes[n].id)} · ${escape(L(T.source))}</a>`}</li>`).join('');
    const content=`<!doctype html><html lang="${Lab.lang==='zh'?'zh-Hans':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(L(T.reportTitle))}</title><style>body{max-width:760px;margin:28px auto;padding:0 22px;font:14px/1.55 system-ui,sans-serif;color:#24292c}h1{font-size:25px}h2{font-size:16px;margin:17px 0 7px}li{margin:0 0 12px;break-inside:avoid}p{margin:4px 0}small{color:#434b50}a{color:#12646b;font-size:11px}button{padding:10px;font:inherit}@page{size:A4;margin:15mm}@media print{body{margin:0;padding:0;font-size:11px}h1{font-size:21px}h2{font-size:14px}li{margin-bottom:8px}button{display:none}}</style><h1>${escape(L(T.reportTitle))}</h1><h2>${escape(L(T.claim))}</h2><p>${escape($('#claim').value||L(T.defaultClaim))}</p><h2>${escape(L(T.chain))}</h2><ol>${entries}</ol>${complete?'':`<p>${escape(L(T.incomplete))}</p>`}<h2>${escape(L(T.settings))}</h2><p>${escape(snapshot())}</p><h2>${escape(L(T.limit))}</h2><p>${escape(L(T.overallLimit))}</p><p><a href="https://shanchuan.org/middle/biology/rock-pocket-mouse-evidence-project.html">Genius Classroom · 天才课堂</a></p><button onclick="window.print()">${escape(L(T.print))}</button></html>`;
    const url=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='rock-pocket-mouse-evidence-report-'+Lab.lang+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    set($('#reportStatus'),complete?T.downloaded:T.incomplete);
  };
  let videoLoaded=false;
  $('#loadVideo').onclick=()=>{
    videoLoaded=true;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/sjeSEngKGrg';iframe.title=L(T.film);iframe.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';$('#videoMount').replaceChildren(iframe);
  };
  $('img[data-alt-zh]').addEventListener('error',e=>{e.target.hidden=true;let message=$('#photoError');if(!message){message=document.createElement('p');message.id='photoError';e.target.after(message);}set(message,T.photoFail);});
  const Q=(q,options,answer,explain)=>({q,options,answer,explain});
  const quiz=[
    Q(B('A mouse moves onto lava. What happens to its inherited coat color immediately?','一只鼠来到熔岩地面。它的遗传毛色会立刻怎样变化？'),[B('It stays the same','保持原样'),B('It turns dark on contact','接触地面就变深'),B('It chooses a new allele','主动选择新等位基因'),B('All its DNA disappears','全部 DNA 消失')],0,B('The background changes visibility. An individual does not acquire a needed allele by moving.','背景改变显眼程度。个体不会因换地方而获得需要的等位基因。')),
    Q(B('In the studied Pinacate case, which genotype has a light coat?','在所研究的 Pinacate 种群中，哪种基因型表现浅色毛？'),[B('DD','DD'),B('Dd','Dd'),B('dd','dd'),B('All three','三种都是')],2,B('D is dominant in this case. DD and Dd are dark; dd is light.','在这个案例中，D 为显性。DD、Dd 为深色，dd 为浅色。')),
    Q(B('What is a phenotype?','什么是表型？'),[B('A particular kind of rock','一种岩石'),B('An observable trait, such as coat color','毛色等可观察的性状'),B('Only a DNA letter','仅指一个 DNA 字母'),B('A count of predators','捕食者的数量')],1,B('Phenotype means an observable characteristic. Genes and environment can influence phenotypes.','表型是可观察的特征。基因和环境都可能影响表型。')),
    Q(B('With equal survival and the model’s other assumptions, what happens to coat proportions?','存活率相同，并保留模型的其他假设时，毛色比例怎样变化？'),[B('Dark coats must reach 100%','深色一定达到 100%'),B('Light coats must disappear','浅色一定消失'),B('Expected proportions remain constant','预测的比例保持不变'),B('Each mouse changes color','每只鼠改变毛色')],2,B('Without a survival difference, neither coat gains an advantage. The model omits random drift.','没有存活差异，两种毛色都没有获得优势。模型也忽略了遗传漂变。')),
    Q(B('Why does the O’Neill Pass sample matter?','O’Neill Pass 样本为什么有用？'),[B('It proves every pale site has only light mice','证明浅色样地全是浅色鼠'),B('It shows dark mice can occur at a pale site','说明浅色样地也有深色鼠'),B('It records 12 generations','记录了 12 代变化'),B('It measures every predator attack','测量了每次捕食')],1,B('The sample includes both coat types. Habitat patterns can have exceptions.','样本包含两种毛色。栖地与毛色的关联可以存在例外。')),
    Q(B('Which number is a teaching assumption in this lesson?','本课哪一个数值属于教学假设？'),[B('Six sampled sites','采样了六个样地'),B('A 35-km transect','35 千米样带'),B('175 mice sequenced','测序了 175 只鼠'),B('90% survival for a matching coat','匹配毛色的存活率为 90%')],3,B('The exhibit sets survival probabilities. The other values describe the published study.','展项自行设定存活概率。其余数值来自发表的研究。')),
    Q(B('Similar dark coats occur on different lava flows. What follows?','不同熔岩区都有深色鼠。可以据此得出什么？'),[B('The same mutation must occur everywhere','各处一定有同一突变'),B('Coat color alone identifies every allele','只看毛色就能认出每个等位基因'),B('Genetic evidence is needed to compare causes','比较遗传原因还需要基因证据'),B('Lava directs specific mutations','熔岩定向产生特定突变')],2,B('Similar phenotypes can arise through different genetic changes. Researchers must compare the genetic evidence.','相似表型可由不同遗传变化产生。研究者还需要比较遗传证据。')),
    Q(B('Which report statement separates observation from a model?','哪一句区分了观察与模型？'),[B('Our survival settings prove wild predation rates','我们的存活设置证明了野外捕食率'),B('Site counts show an association; chosen survival weights illustrate a mechanism','样地计数显示关联；设定的存活权重展示一种机制'),B('The field table is a film of each generation','野外表格记录了每一代'),B('The model directly measured every mouse','模型直接测量了每只鼠')],1,B('A report should identify measured data and state assumptions. A model’s output depends on its rules.','报告应标明实测数据并说明假设。模型输出取决于它的规则。'))
  ];
  Lab.quiz($('#finalQuiz'),quiz,{count:8});
  const markQuizValues=()=>$('#finalQuiz').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(markQuizValues).observe($('#finalQuiz'),{childList:true,subtree:true});
  markQuizValues();
  Lab.readAll(()=>staticPassages.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
  if(window.Lab&&Lab.collectAll&&Lab.registerPool&&Lab.blockTexts)Lab.registerPool(fixedLayoutRecordings);
  if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
  else Lab.readAll(()=>pool.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
  function renderLanguage(){
    const active=document.activeElement;
    const activeNote=[...$('#evidenceNotes').children].indexOf(active);
    const activeSlot=active?.closest('.evidence-slot')?.id;
    renderModel();renderGenotype();renderSites();renderNotes();renderSlots();
    if(activeNote>=0)$('#evidenceNotes').children[activeNote]?.focus();
    else if(activeSlot)$('#'+activeSlot+' button').focus();
    if(!$('#evidenceStatus').textContent)set($('#evidenceStatus'),T.started);
    $('#claim').placeholder=L(T.placeholder);
    if(!claimEdited)$('#claim').value=L(T.defaultClaim);
    $('img[data-alt-zh]').alt=L(T.photoAlt);
    if($('#photoError'))set($('#photoError'),T.photoFail);
    if(videoLoaded)$('#videoMount iframe').title=L(T.film);
    // Clear transient export feedback when the language changes.
    $('#reportStatus').textContent='';
  }
  Lab.onLang(renderLanguage);
  restart();resizeCanvas();renderLanguage();
})();
