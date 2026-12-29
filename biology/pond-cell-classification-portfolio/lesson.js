(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const pool = [];
  const B = (en, zh) => { const value = {en, zh}; pool.push(value); return value; };
  const L = value => Lab.L(value);
  const put = (selector, value) => { const el = typeof selector === 'string' ? $(selector) : selector; const text = L(value); if (el.textContent !== text) el.textContent = text; };
  const escape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pathBase = 'pond-cell-classification-portfolio/';
  const specimens = [
    {id:'A', name:B('Paramecium','草履虫'), file:'paramecium.jpg', w:751,h:689,
      source:'https://commons.wikimedia.org/wiki/File:Paramecium.jpg', author:'Barfooz', license:'CC BY-SA 3.0', licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/', date:'2003-10-10',
      alt:B('Paramecium micrograph with an elongated cell and round vacuoles.','草履虫显微照片：身体呈长形，内部可见圆形液泡。'),
      caption:B('The outer edge encloses one cell. Round vacuoles lie within it; they are not separate cells.','外边界围住一个细胞。圆形液泡在细胞内部，并非一个个独立细胞。'),
      evidence:B('One elongated body encloses internal vacuoles. The source identifies Paramecium; cilia appear blurred along its surface.','长形身体内可见液泡。来源记录为草履虫；表面的纤毛影像较模糊。'),
      limit:B('The source gives a species name. This lesson records the genus; the photograph alone cannot verify that species.','来源给出了种名。本页只记录到属；仅凭这张照片不能核实具体物种。'),
      outline:B('Guide: approximate outer edge of one cell, which is also the whole organism.','参考轮廓：一个细胞的近似外边界，也是整个生物体的边界。'),
      guide:'M66 570C18 469 150 294 256 192C350 101 567 14 635 36C731 84 656 245 556 359C447 486 163 727 66 570Z', traits:{appendage:false,filament:false,crosswall:false,motion:null}},
    {id:'B', name:B('Daphnia','水蚤'), file:'daphnia.jpg',w:960,h:1440,
      source:'https://commons.wikimedia.org/wiki/File:Daphnia.sp.jpg',author:'Janek Lass',license:'CC BY 4.0',licenseUrl:'https://creativecommons.org/licenses/by/4.0/',date:'2022-07-09',
      alt:B('Daphnia with an eye, jointed antennae, and embryos in its brood chamber.','水蚤照片：可见眼、分节触角及育儿囊内的胚胎。'),
      caption:B('The outline follows the main body and tail spine; the long appendages extend beyond it.','轮廓沿主要身体和尾刺绘制，长附肢伸在轮廓之外。'),
      evidence:B('An eye and jointed antennae belong to one animal. Embryos lie inside its brood chamber.','眼和分节触角属于同一只动物。育儿囊内可见胚胎。'),
      limit:B('Record Daphnia sp.: genus known, species unresolved. A still photograph cannot establish heartbeat or swimming speed.','记录为水蚤属未定种。静止照片不能确定心率或游泳速度。'),
      outline:B('Guide: main body and tail spine of a multicellular animal; long appendages are omitted.','参考轮廓：多细胞动物的主要身体与尾刺，未描出长附肢。'),
      guide:'M411 374Q464 314 474 249Q483 174 552 189C678 185 739 318 736 447Q753 548 714 642C691 775 659 905 587 999Q506 1058 469 1101L414 1395L425 1101C326 1010 272 904 263 782C250 668 266 535 356 437Z', traits:{appendage:true,filament:false,crosswall:false,motion:null}},
    {id:'C',name:B('Spirogyra','水绵'),file:'spirogyra.jpg',w:1280,h:850,
      source:'https://commons.wikimedia.org/wiki/File:The_freshwater_alga_Spirogyra.jpg',author:'Wiedehopf20',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',date:'2015-09-17',
      alt:B('Spirogyra filaments with cross-walls and spiral green chloroplasts.','水绵显微照片：细胞丝具有横隔和绿色螺旋叶绿体。'),
      caption:B('Cross-walls are the walls separating neighboring cells in a filament. Green spiral bands are chloroplasts inside those cells.','横隔是细胞丝中分隔相邻细胞的壁。绿色螺旋带是细胞内的叶绿体。'),
      evidence:B('Repeated cross-walls and spiral chloroplasts support the source identification as Spirogyra, a filamentous green alga.','反复出现的横隔和螺旋叶绿体，支持来源中的水绵记录。水绵是丝状绿藻。'),
      limit:B('A filament contains multiple cells. This image does not show its complete ends or establish a species.','一条细胞丝包含多个细胞。图中未展示完整两端，也不能据此确定物种。'),
      outline:B('Guide: one approximate cell region between two cross-walls. The filament continues outside this region.','参考轮廓：两道横隔间的一个近似细胞区域。细胞丝还向两侧延伸。'),
      guide:'M615 421L767 365L795 438L639 494Z', traits:{appendage:false,filament:true,crosswall:true,motion:null}}
  ];
  const words = {
    pause:B('Pause motion','暂停动画'), play:B('Play motion','播放动画'), still:B('Motion off','动画已关闭'), replay:B('Replay motion','重播动画'), source:B('Source record ↗','来源记录 ↗'),
    clear:B('No outline yet. Add a guide, or draw your own.','尚未添加轮廓。可加参考轮廓，也可手绘。'),
    drawing:B('Drawing is on. Trace one visible boundary, then release.','手绘已开启。沿一条可见边界描线，然后松手。'),
    custom:B('Your outline is saved. A drawn line is an interpretation of the visible evidence.','手绘轮廓已保存。画出的线是对可见证据的解释。'),
    needOutline:B('Add an outline before saving this panel.','请先加轮廓，再保存这一页。'),
    saved:B('Panel saved. Later desk edits need another save.','这一页已保存。之后的修改需再次保存。'),
    dirty:B('Desk changed. Save this panel to update the portfolio.','观察台已修改。再次保存可更新档案。'),
    cancelled:B('Drawing cancelled. The previous outline is unchanged.','已取消手绘。原轮廓保持不变。'),
    shortLine:B('The line was too short to save. Trace a boundary, or use a guide outline.','线条太短，未保存。请沿边界描线，或使用参考轮廓。'),
    cropped:B('Zoom enlarges the center of this photograph. Lower the zoom to see its edges again.','放大显示照片中央区域。调低倍数可重新看到边缘。'),
    empty:B('Not saved yet','尚未保存'), recorded:B('Annotated panel saved','已保存标注记录'), edit:B('Return to desk','返回观察台'),
    yes:B('Yes','有'), no:B('No','无'), unknown:B('Unknown','未知'), distinct:B('Separate path','独立路径'), unresolved:B('Shared or unknown path','路径相同或未知'),
    resultTitle:B('Result in this set','这套照片中的结果'),
    goodKey:B('These traits separate all three specimens in this set. The key does not verify species names.','这些特征能分开本组的三个标本。检索表不能据此核实种名。'),
    repeat:B('Repeating a trait adds no new split. Choose another structural feature to separate the remaining specimens.','重复特征不会增加分支。可换一个结构特征，区分剩余标本。'),
    motion:B('Every movement entry is unknown: these sources supply still photographs. Absence of motion evidence cannot mean “does not move.”','运动栏均为未知，因为这里使用静止照片。缺少运动证据，不等于不会运动。'),
    partial:B('Some specimens still share a path. Jointed appendages separate Daphnia; a spiral-chloroplast filament separates Spirogyra.','仍有标本走同一路径。分节附肢可区分水蚤；带螺旋叶绿体的细胞丝可区分水绵。'),
    compare:B('Compare movement only','比较仅用运动的结果'), restore:B('Restore structure comparison','恢复结构比较'),
    exportTitle:B('Pond-life evidence portfolio','池塘生物观察档案'), photoScale:B('No physical scale. Image zoom only.','无实物尺度。倍数仅指图像放大。'),
    exportMissing:B('An image could not be embedded. Reload the lesson, then try downloading again.','有照片未能嵌入。请重新加载课程后再下载。'),
    exportReady:B('Portfolio downloaded with three image panels and source links.','观察档案已下载，含三张图片记录和来源链接。'),
    exportWorking:B('Preparing the offline portfolio…','正在生成离线观察档案……'),
    annotation:B('Photo with learner annotation; original image license applies to this annotated panel.','附学习者标注的照片；此标注图片沿用原图许可。'),
    traits:B('Key traits','检索特征'), limits:B('Evidence limits','证据限度'), note:B('Additional observation','补充观察'),
    evidenceTitle:B('Evidence','证据'), limitTitle:B('Limit','限度'), outlineTitle:B('Outline','轮廓'),
    defocus:B('Simulated blur','模拟模糊'), zoom:B('Image zoom','图像放大'), noMeasurement:B('No calibrated specimen size or heart rate was measured.','未测量有标定的实物尺寸或心率。')
  };
  const traits = [
    {id:'appendage',label:B('Jointed appendages','分节附肢')},
    {id:'filament',label:B('Filament with spiral chloroplasts','有螺旋叶绿体的细胞丝')},
    {id:'crosswall',label:B('Repeated cell cross-walls','重复的细胞横隔')},
    {id:'motion',label:B('Movement shown in the photograph','照片显示运动')}
  ];
  const bodyParts = [
    {id:'heart',label:B('Heart','心脏'),x:363,y:115,end:380,
      note:B('The heart lies on the back side, ahead of the brood chamber. Muscle contraction pumps hemolymph around the animal.','心脏在背侧，位于育儿囊前方。肌肉收缩推动血淋巴在体内流动。')},
    {id:'gut',label:B('Gut','消化道'),x:302,y:179,end:380,
      note:B('The gut processes food. Materials absorbed from food support the cells throughout this multicellular body.','消化道处理食物。吸收的营养物质供全身细胞利用。')},
    {id:'brood',label:B('Brood chamber','育儿囊'),x:349,y:219,end:365,
      note:B('Embryos are developing young. They grow inside the brood chamber. Each circle represents an embryo containing many cells.','胚胎是发育中的幼体，在育儿囊内生长。每个圆形表示一个胚胎，含有许多细胞。')}
  ];
  specimens.forEach(s=>{B(s.author,s.author);B(s.license,s.license);B(s.author+' · '+s.date,s.author+' · '+s.date);B(s.name.en+' · '+s.author+' · '+s.date+' · '+s.license,s.name.zh+' · '+s.author+' · '+s.date+' · '+s.license);});
  document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
  const fixedStatic = [...document.querySelectorAll('.hero [data-zh],main [data-zh]')].filter(el => !el.closest('[data-read-live]')).map(el=>({en:el.textContent.trim(),zh:el.dataset.zh}));
  // Values and user text are deliberately excluded from the studio recording inventory.
  let selected=0, zoom=1, focus=0, outline='', outlineKind='none', drawing=false, gesture=null;
  let paused=matchMedia('(prefers-reduced-motion:reduce)').matches, part=0, motionCompare=false, comparisonBackup=['appendage','filament'];
  const snapshots=[null,null,null];
  const drafts=[null,null,null];
  let exporting=false, exportStatus=null;
  let status=null;
  const photo=$('#specimenPhoto'), frame=$('#photoFrame'), overlay=$('#photoOverlay');
  function makeButton(label, handler, parent) {
    const button=document.createElement('button');button.type='button';button.className='pond-btn';button.onclick=handler;parent.append(button);return {button,label};
  }
  function returnToDesk(index){choose(index);$('#viewer').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});tabs[index].button.focus({preventScroll:true});}
  const picks=specimens.map((s,i)=>makeButton(s.name,()=>returnToDesk(i),$('#heroPicks')));
  const tabs=specimens.map((s,i)=>makeButton(s.name,()=>choose(i),$('#specimenTabs')));
  const partButtons=bodyParts.map((p,i)=>makeButton(p.label,()=>{part=i;renderBody();},$('#bodyButtons')));
  traits.forEach(t=>['#trait1','#trait2'].forEach(id=>{const o=document.createElement('option');o.value=t.id;$(id).append(o);}));
  $('#trait1').value='appendage';$('#trait2').value='filament';
  const replay=makeButton(words.replay,()=>{document.body.classList.add('pond-still');void $('#pondScene').getBoundingClientRect();document.body.classList.remove('pond-still');paused=matchMedia('(prefers-reduced-motion:reduce)').matches;renderMotion();},$('.pond-intro')).button;
  function cancelGesture(){const old=gesture;gesture=null;$('#draftPath').setAttribute('d','');if(old&&overlay.hasPointerCapture(old.id))overlay.releasePointerCapture(old.id);}
  function setDrawing(value){cancelGesture();drawing=value;$('#draw').setAttribute('aria-pressed',String(value));$('#photoViewport').classList.toggle('is-drawing',value);renderHelp();}
  function choose(index){drafts[selected]={zoom,focus,outline,outlineKind,status};selected=index;const saved=drafts[index]||snapshots[index];zoom=saved?.zoom||1;focus=saved?.focus||0;outline=saved?.outline||'';outlineKind=saved?.outlineKind||'none';status=saved?.status||null;setDrawing(false);renderViewer();}
  function markDirty(){status=snapshots[selected]?words.dirty:null;exportStatus=null;}
  function fitPhoto(){const s=specimens[selected],box=$('#photoViewport');const height=Math.min(box.clientHeight,box.clientWidth*s.h/s.w);frame.style.width=(height*s.w/s.h)+'px';frame.style.height=height+'px';}
  function renderHelp(){put('#outlineHelp',drawing?words.drawing:outlineKind==='guide'?specimens[selected].outline:outline?words.custom:words.clear);}
  function renderViewer(){
    const s=specimens[selected];
    if(photo.getAttribute('src')!==pathBase+s.file){$('#photoFailed').hidden=true;photo.src=pathBase+s.file;}
    photo.alt=L(s.alt);overlay.setAttribute('viewBox',`0 0 ${s.w} ${s.h}`);
    frame.style.transform=`scale(${zoom})`;photo.style.filter=`blur(${focus}px)`;
    $('#savedPath').setAttribute('d',outline);$('#zoom').value=zoom;$('#focus').value=focus;
    put('#zoomValue',zoom.toFixed(1)+'×');put('#focusValue',Lab.lang==='zh'?`${focus} / 6`:`${focus} / 6`);
    $('#zoomHint').hidden=zoom===1;put('#zoomHint',words.cropped);
    $('#zoom').setAttribute('aria-valuetext',zoom.toFixed(1)+(Lab.lang==='zh'?' 倍图像放大':' times image zoom'));
    $('#focus').setAttribute('aria-valuetext',Lab.lang==='zh'?`模拟离焦 ${focus}，共 6 级`:`Simulated defocus ${focus} of 6`);
    put('#specimenCode',s.id+' · '+s.date);put('#specimenName',s.name);put('#photoCaption',s.caption);put('#evidence',s.evidence);put('#limit',s.limit);
    put('#photoSource',words.source);$('#photoSource').href=s.source;put('#photoCredit',s.author+' · '+s.date);put('#photoLicense',s.license);$('#photoLicense').href=s.licenseUrl;
    picks.forEach(({button,label},i)=>{put(button,label);button.setAttribute('aria-pressed',String(i===selected));});
    tabs.forEach(({button,label},i)=>{put(button,label);button.setAttribute('aria-pressed',String(i===selected));});
    renderHelp();put('#saveStatus',status||'');fitPhoto();
  }
  photo.addEventListener('load',()=>{$('#photoFailed').hidden=true;fitPhoto();});
  photo.addEventListener('error',()=>{$('#photoFailed').hidden=false;});
  $('#zoom').addEventListener('input',e=>{cancelGesture();zoom=Number(e.target.value);markDirty();renderViewer();});
  $('#focus').addEventListener('input',e=>{cancelGesture();focus=Number(e.target.value);markDirty();renderViewer();});
  $('#guide').onclick=()=>{outline=specimens[selected].guide;outlineKind='guide';markDirty();setDrawing(false);renderViewer();};
  $('#clear').onclick=()=>{outline='';outlineKind='none';markDirty();setDrawing(false);renderViewer();};
  $('#draw').onclick=()=>setDrawing(!drawing);
  $('#resetView').onclick=()=>{zoom=1;focus=0;outline='';outlineKind='none';markDirty();setDrawing(false);renderViewer();};
  const point=event=>{const box=overlay.getBoundingClientRect(),s=specimens[selected];return [Math.max(0,Math.min(s.w,(event.clientX-box.left)/box.width*s.w)),Math.max(0,Math.min(s.h,(event.clientY-box.top)/box.height*s.h))];};
  const toPath=points=>points.map((p,i)=>(i?'L':'M')+p.map(x=>x.toFixed(1)).join(' ')).join('');
  overlay.addEventListener('pointerdown',e=>{if(!drawing||!e.isPrimary||e.button!==0)return;e.preventDefault();gesture={id:e.pointerId,points:[point(e)]};overlay.setPointerCapture(e.pointerId);});
  overlay.addEventListener('pointermove',e=>{if(!gesture||e.pointerId!==gesture.id)return;if(gesture.points.length<600)gesture.points.push(point(e));$('#draftPath').setAttribute('d',toPath(gesture.points));});
  overlay.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;gesture.points.push(point(e));const points=gesture.points,first=points[0];if(points.some(p=>Math.hypot(p[0]-first[0],p[1]-first[1])>5)){outline=toPath(points);outlineKind='custom';markDirty();}else{status=words.shortLine;}cancelGesture();setDrawing(false);renderViewer();});
  function cancelledGesture(){if(!gesture)return;cancelGesture();status=words.cancelled;renderViewer();}
  overlay.addEventListener('pointercancel',cancelledGesture);overlay.addEventListener('lostpointercapture',cancelledGesture);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawing){e.preventDefault();cancelGesture();setDrawing(false);status=words.cancelled;renderViewer();$('#draw').focus();}});
  $('#record').onclick=()=>{if(!outline){status=words.needOutline;renderViewer();return;}snapshots[selected]={zoom,focus,outline,outlineKind};status=words.saved;exportStatus=null;renderViewer();renderPortfolio();};
  function renderMotion(){const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;document.body.classList.toggle('pond-paused',paused);put('#motion',reducedMotion?words.still:paused?words.play:words.pause);$('#motion').disabled=reducedMotion;$('#motion').setAttribute('aria-pressed',String(paused));$('#motionPreference').hidden=!reducedMotion;put(replay,words.replay);replay.disabled=reducedMotion;}
  $('#motion').onclick=()=>{paused=!paused;renderMotion();};
  function renderBody(){
    const p=bodyParts[part];put('#mapLabel',p.label);$('#mapLabel').setAttribute('x',515);$('#mapLabel').setAttribute('text-anchor','end');$('#mapLine').setAttribute('d',`M${p.x} ${p.y}L${p.end-15} 45H515`);$('#mapDot').setAttribute('cx',p.x);$('#mapDot').setAttribute('cy',p.y);put('#bodyNote',p.note);
    partButtons.forEach(({button,label},i)=>{put(button,label);button.setAttribute('aria-pressed',String(i===part));});
  }
  function labelTrait(id){return traits.find(t=>t.id===id).label;}
  // A known difference suffices; unknown evidence never counts as an observed difference.
  const separatePaths=paths=>paths.map((p,i)=>paths.every((other,j)=>i===j||p.some((v,k)=>v!==null&&other[k]!==null&&v!==other[k])));
  function renderKey(){
    ['#trait1','#trait2'].forEach(id=>[...$(id).options].forEach(o=>o.textContent=L(labelTrait(o.value))));
    const first=$('#trait1').value,second=$('#trait2').value,paths=specimens.map(s=>[s.traits[first],s.traits[second]]);
    const distinct=separatePaths(paths);
    const count=distinct.filter(Boolean).length;
    put('#firstHead',labelTrait(first));put('#secondHead',labelTrait(second));
    put('#keyCount',Lab.lang==='zh'?`${count} / 3 个标本有独立路径`:`${count} / 3 specimens have separate paths`);
    put('#keyReason',first==='motion'||second==='motion'?words.motion:first===second?words.repeat:count===3?words.goodKey:words.partial);
    put('#compareMotion',motionCompare?words.restore:words.compare);
    $('#keyRows').replaceChildren(...specimens.map((s,i)=>{const row=document.createElement('tr');row.setAttribute('role','row');[s.name,...paths[i].map(v=>v===null?words.unknown:v?words.yes:words.no),distinct[i]?words.distinct:words.unresolved].forEach((value,j)=>{const cell=document.createElement(j===0?'th':'td');cell.setAttribute('role',j===0?'rowheader':'cell');if(j===0)cell.scope='row';else cell.dataset.label=L(j===1?labelTrait(first):j===2?labelTrait(second):words.resultTitle);if(j===3&&distinct[i])cell.className='key-unique';put(cell,value);row.append(cell);});return row;}));
  }
  ['#trait1','#trait2'].forEach(id=>$(id).onchange=()=>{motionCompare=false;renderKey();});
  $('#compareMotion').onclick=()=>{if(motionCompare){[$('#trait1').value,$('#trait2').value]=comparisonBackup;motionCompare=false;}else{comparisonBackup=[$('#trait1').value,$('#trait2').value];$('#trait1').value='motion';$('#trait2').value='motion';motionCompare=true;}renderKey();};
  $('#resetKey').onclick=()=>{$('#trait1').value='appendage';$('#trait2').value='filament';motionCompare=false;renderKey();};
  function thumb(s,saved){
    const box=document.createElement('div');box.className=saved?'pond-thumb':'pond-thumb-empty';
    if(!saved){box.textContent=s.id;box.setAttribute('aria-hidden','true');return box;}
    const inner=document.createElement('div');inner.className='pond-thumb-view';inner.style.transform=`scale(${saved.zoom})`;box.append(inner);
    const img=document.createElement('img');img.src=pathBase+s.file;img.alt=L(s.alt);img.style.filter=`blur(${saved.focus}px)`;inner.append(img);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox',`0 0 ${s.w} ${s.h}`);svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',saved.outline);svg.append(path);inner.append(svg);return box;
  }
  function renderPortfolio(){
    $('#portfolioCards').replaceChildren(...specimens.map((s,i)=>{const saved=snapshots[i],card=document.createElement('article');card.className='pond-portfolio-card'+(saved?' is-saved':'');card.append(thumb(s,saved));const name=document.createElement('h3');put(name,s.name);card.append(name);const note=document.createElement('p');put(note,saved?words.recorded:words.empty);card.append(note);if(saved){const values=document.createElement('p');values.setAttribute('data-read-live','');values.textContent=L(words.zoom)+': '+saved.zoom.toFixed(1)+'× · '+L(words.defocus)+': '+saved.focus+'/6';card.append(values);}const entry=makeButton(words.edit,()=>returnToDesk(i),card);put(entry.button,words.edit);entry.button.setAttribute('aria-label',L(words.edit)+': '+L(s.name));return card;}));
    const count=snapshots.filter(Boolean).length;put('#portfolioCount',exportStatus||(Lab.lang==='zh'?`已保存 ${count} / 3 页`:`${count} / 3 panels saved`));$('#exportPortfolio').disabled=exporting||count!==3;$('#resetAll').disabled=exporting;
  }
  function renderCredits(){
    $('#sourceCredits').replaceChildren(...specimens.map(s=>{const row=document.createElement('p');row.className='pond-credit-row';const source=document.createElement('a');source.href=s.source;source.target='_blank';source.rel='noopener';put(source,s.name);row.append(source,document.createTextNode(` · ${s.author} · ${s.date} · `));const license=document.createElement('a');license.href=s.licenseUrl;license.textContent=s.license;license.target='_blank';license.rel='noopener';row.append(license);return row;}));
  }
  $('#resetAll').onclick=()=>{snapshots.fill(null);drafts.fill(null);selected=0;$('#resetView').click();exportStatus=null;$('#portfolioNote').value='';part=0;paused=matchMedia('(prefers-reduced-motion:reduce)').matches;$('#resetKey').click();choose(0);renderPortfolio();renderBody();renderMotion();};
  $('#exportPortfolio').onclick=async()=>{
    if(exporting||snapshots.some(s=>!s))return;
    exporting=true;exportStatus=words.exportWorking;renderPortfolio();
    // Capture the reviewed state before any asynchronous work or subsequent desk edits.
    const lang=Lab.lang, panels=snapshots.map(s=>({...s})),note=$('#portfolioNote').value,key=[$('#trait1').value,$('#trait2').value];
    const tr=value=>value[lang]??value.en??value;
    try{
      const images=await Promise.all(specimens.map(async s=>{const response=await fetch(pathBase+s.file);if(!response.ok)throw new Error('image');const blob=await response.blob();return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(blob);});}));
      const paths=specimens.map(s=>key.map(id=>s.traits[id])); const keySeparated=separatePaths(paths).filter(Boolean).length;
      const html=`<!doctype html><html lang="${lang==='zh'?'zh-CN':'en'}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(tr(words.exportTitle))}</title><style>body{font:17px/1.65 system-ui,sans-serif;background:#f3f5ef;color:#17352f;max-width:960px;padding:25px;margin:auto}article{padding:22px;margin:24px 0;background:white;border:1px solid #c8d6ca;border-radius:16px}h1{line-height:1.25}h2{margin:0 0 12px}a{color:#246552;overflow-wrap:anywhere}.stage{height:clamp(260px,65vw,435px);overflow:hidden;background:#e8e9e3;display:grid;place-items:center}.photo{position:relative;line-height:0;min-width:0;width:100%;height:100%}.photo img{width:100%;height:100%;object-fit:contain}.photo svg{position:absolute;inset:0;width:100%;height:100%}.photo path{stroke:#ffe000;stroke-width:5;fill:none;vector-effect:non-scaling-stroke;filter:drop-shadow(0 1px 1px #17352f)}small{display:block}p{white-space:pre-wrap}@media print{article{break-inside:avoid}.stage{height:330px}}</style><h1>${escape(tr(words.exportTitle))}</h1><p>${escape(tr(words.noMeasurement))}</p>${specimens.map((s,i)=>{const v=panels[i];return `<article><h2>${s.id} · ${escape(tr(s.name))}</h2><div class="stage"><div class="photo" style="transform:scale(${v.zoom})"><img alt="${escape(tr(s.alt))}" src="${images[i]}" style="filter:blur(${v.focus}px)"><svg viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true"><path d="${escape(v.outline)}"/></svg></div></div><small>${escape(tr(words.zoom))}: ${v.zoom.toFixed(1)}× · ${escape(tr(words.defocus))}: ${v.focus}/6. ${escape(tr(words.photoScale))}</small><p><b>${escape(tr(words.outlineTitle))}:</b> ${escape(tr(v.outlineKind==='guide'?s.outline:words.custom))}</p><p><b>${escape(tr(words.evidenceTitle))}:</b> ${escape(tr(s.evidence))}</p><p><b>${escape(tr(words.limitTitle))}:</b> ${escape(tr(s.limit))}</p><p><a href="${s.source}">${escape(tr(words.source))}</a> · ${escape(s.author)} · ${s.date} · <a href="${s.licenseUrl}">${s.license}</a></p><small>${escape(tr(words.annotation))}</small></article>`;}).join('')}<h2>${escape(tr(words.traits))}</h2><p>${key.map(id=>escape(tr(labelTrait(id)))).join(' → ')}</p><p>${escape(tr(key.includes('motion')?words.motion:key[0]===key[1]?words.repeat:keySeparated===3?words.goodKey:words.partial))}</p><h2>${escape(tr(words.limits))}</h2><p>${escape(fixedStatic.find(x=>x.zh.startsWith('照片和来源支持'))[lang])}</p>${note?`<h2>${escape(tr(words.note))}</h2><p>${escape(note)}</p>`:''}</html>`;
      const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`pond-life-portfolio-${lang}.html`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);exportStatus=words.exportReady;
    }catch(error){exportStatus=words.exportMissing;}finally{exporting=false;renderPortfolio();}
  };
  const Q=(q,correct,a,b,explain)=>({q,options:[correct,a,b],answer:0,explain});
  const quiz=[
    Q(B('Which outline can enclose one cell and one whole organism?','哪种轮廓能同时围住一个细胞和整个生物体？'),specimens[0].name,specimens[1].name,B('A whole Spirogyra filament','整条水绵细胞丝'),B('A Paramecium is a unicellular organism. Its outer boundary encloses one cell carrying out life activities.','草履虫是单细胞生物。它的外边界围住一个能完成生命活动的细胞。')),
    Q(B('What supports the claim that a Spirogyra filament contains several cells?','什么证据支持水绵细胞丝含有多个细胞？'),B('Repeated cross-walls','重复出现的横隔'),B('Its green color alone','仅凭绿色'),B('Its long outline alone','仅凭细长的外形'),B('Cross-walls separate neighboring cells along a filament. Color and length alone do not count cells.','横隔分开细胞丝中的相邻细胞。仅凭颜色和长度，不能判断细胞数目。')),
    Q(B('Which feature separates Daphnia from the other two specimens in this set?','哪项特征可把水蚤与本组另两个标本分开？'),B('Jointed appendages','分节附肢'),B('Being photographed under magnification','被放大拍摄'),B('Having a visible outer edge','有可见外边界'),B('The jointed antennae are arthropod appendages. Neither of the other two specimens has jointed appendages.','分节触角是节肢动物的附肢。本组另外两个标本没有分节附肢。')),
    Q(B('The Daphnia heart is best described as what?','怎样描述水蚤的心脏最恰当？'),B('An organ made of tissues','由组织构成的器官'),B('The animal’s only cell','动物唯一的细胞'),B('A chloroplast','叶绿体'),B('The heart contains tissues including muscle. Its pumping supports the many cells of the animal.','心脏包含肌肉等组织。它的泵送作用服务于动物体内的许多细胞。')),
    Q(B('Why does swimming alone fail to identify an animal kingdom member?','为什么不能仅凭游泳就判定属于动物界？'),B('Some unicellular protists also swim','有些单细胞原生生物也能游动'),B('All swimmers are one cell','所有会游动的生物都只有一个细胞'),B('Swimming proves an organism has a heart','游泳证明生物有心脏'),B('Paramecium swims using cilia. Daphnia swims using appendages. Shared movement does not establish shared kingdom membership.','草履虫用纤毛游动，水蚤用附肢游动。都能运动，不能证明属于同一个界。')),
    Q(B('Can image zoom reveal this Daphnia’s actual length?','图像放大能显示这只水蚤的实际体长吗？'),B('No; a calibrated physical scale is missing','不能，缺少有标定的实物尺度'),B('Yes; multiply pixels by the zoom value','能，用像素乘放大倍数'),B('Yes; every Daphnia has the same length','能，水蚤体长都一样'),B('Image zoom changes display size. Actual length requires a scale bar or reliable calibration for that photograph.','图像放大改变显示大小。实际长度需要照片中的实物标尺或可靠标定。')),
    Q(B('What does “Daphnia sp.” communicate?','“水蚤属未定种”表示什么？'),B('The genus is recorded; the species remains unresolved','记录到属，物种仍未确定'),B('The animal has no cells','动物没有细胞'),B('The exact species has been proved','已经证明具体物种'),B('“sp.” marks an unspecified species within the named genus. Clearer diagnostic evidence is needed to identify species.','“sp.”表示该属内尚未指明的种。要定种，还需要更清楚的诊断特征。')),
    Q(B('What makes a useful classification record?','怎样的分类记录更有用？'),B('A source, observed traits, and stated uncertainty','有来源、可见特征和不确定性说明'),B('A species name chosen from color alone','仅凭颜色选出的种名'),B('A simulated heartbeat reported as a measurement','把模拟心跳写成测量结果'),B('A reader can check the source and follow the reasoning. Stated limits prevent unsupported measurements and identifications.','读者可以核对来源，理解推理过程。注明限度，可避免缺乏依据的测量和鉴定。'))
  ];
  Lab.quiz($('#pondQuiz'),quiz,{count:8,pool:quiz});
  $('.pond-table').setAttribute('role','table');$('#keyRows').setAttribute('role','rowgroup');
  // Shared quiz feedback can combine a fixed prefix with any correct answer.
  ['right','nextQ','again'].forEach(key=>B(Lab.UI[key].en,Lab.UI[key].zh));
  quiz.forEach(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh));
  const quizHost=$('#pondQuiz');
  quizHost.querySelector('.feedback').setAttribute('role','status');
  function markLiveQuiz(){quizHost.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));}
  new MutationObserver(markLiveQuiz).observe(quizHost.querySelector('.qtext'),{childList:true,subtree:true});markLiveQuiz();
  quizHost.addEventListener('click',e=>{if(e.target.closest('.opt'))quizHost.querySelector('.qnext').focus({preventScroll:true});else if(e.target.closest('.qnext')){const next=quizHost.querySelector('.opt');if(next)next.focus({preventScroll:true});}});
  function render(){renderViewer();renderMotion();renderBody();renderKey();renderPortfolio();renderCredits();}
  Lab.readAll(()=>[...fixedStatic,...pool].flatMap(v=>[[v.en,'en'],[v.zh,'zh']]));
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(v=>[[v.en,'en'],[v.zh,'zh']]));
  Lab.onLang(render);render();
  new ResizeObserver(fitPhoto).observe($('#photoViewport'));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');reduced.addEventListener('change',e=>{if(e.matches)paused=true;renderMotion();});
})();
