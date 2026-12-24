/* Original teaching marks; no ancient inscription is reconstructed or translated. */
(() => {
'use strict';
const $ = s => document.querySelector(s), B = (en,zh) => ({en,zh}), t = o => Lab.L(o);
const fixed = [];
const F = (en,zh) => {const o=B(en,zh);fixed.push(o);return o;};
const ui = {
 pause:F('Pause light','暂停光源'), play:F('Move light','移动光源'),
 show:F('Replace annotations','放回标记'), lift:F('Lift annotations','暂时移开标记'),
 stop:F('Stop replay','停止播放'), replay:F('Replay','从头播放'),
 face:F('Teaching shell with branching cracks, invented incised strokes, and an irregular broken edge.','教学龟甲模型：可见分支裂纹、虚构刻划线和不规则断边。'),
 back:F('Reverse of the teaching shell, with three prepared hollows.','教学龟甲模型的另一面，可见三个钻凿凹坑。'),
 group:F('Choose a feature to inspect and annotate','选择要观察和标记的痕迹'),
 top:F('B · Prepared face','B · 钻凿面'), bottom:F('A · Incised face','A · 刻划面'),
 saved:F('Record downloaded. Your annotations remain on the model.','记录已下载。模型上的标记已保留。'),
 empty:F('Add marks using the example button or by tracing the model.','按“标记示例”或在模型上描线，添加记录。'),
 photo:F('Inscribed bone fragment FSC-O-26, with a centimetre scale on a light background.','刻有文字的骨残片 FSC-O-26，浅色背景下附有厘米标尺。'),
 photoView:F('Zoomed photograph. Swipe or use arrow keys to inspect its edges.','放大照片。可滑动或用方向键查看边缘。'),
 section:F('Simplified section of preparation, heating, cracking and inscription.','钻凿、加热、开裂和刻写的简化剖面图。'),
 ready:F('Trace a line, or add an example with the button. Escape cancels a stroke.','可描线，也可按按钮添加示例。按 Esc 可取消当前一笔。'),
 added:F('Mark added. Its annotation layer is visible.','已添加标记，并显示所在标记层。'),
 undone:F('Last mark removed.','已撤销最后一笔。'),
 cancelled:F('Stroke cancelled. The record is unchanged.','已取消这一笔，记录未改变。'),
 short:F('Move your finger or pointer to trace a line, then release.','按住并移动手指或鼠标，描线后松开。'),
 lifted:F('Annotations are lifted. Replace them before tracing.','标记已移开。放回标记后可继续描线。'),
 reset:F('Exhibit reset. The annotation record is empty.','展台已重置，标记记录已清空。'),
 layerOn:F('This annotation layer is visible.','这一层标记已显示。'),
 layerOff:F('This annotation layer is hidden. Adding a stroke will show it again.','这一层标记已隐藏。添加新线会重新显示这一层。')
};
const FEATURES = [
 {name:F('Prepared hollow','钻凿凹坑'), side:'back', symbol:'○', color:'#88d7bc', x:228,y:153,rx:40,ry:29,
  path:'M203 153C203 128 253 128 253 153C253 178 203 178 203 153',
  text:F('A shallow cavity removes material. In this model, three hollows lie opposite three crack origins.','凹坑使局部材料变薄。本模型的三个凹坑，对应另一面的三处裂纹起点。')},
 {name:F('Branching crack','分支裂纹'),side:'face',symbol:'Y',color:'#f0b66d',x:330,y:154,rx:65,ry:48,
  path:'M327 120L333 144L318 161L325 185M333 144L361 151L381 139',
  text:F('The line branches from a model heating site. Branching is a clue; a real crack needs closer examination.','这条线从模型的加热对应位置分出支线。分支是线索；实物裂纹仍需仔细检查。')},
 {name:F('Incised strokes','刻划笔画'),side:'face',symbol:'≡',color:'#95cbe8',x:244,y:206,rx:43,ry:46,
  path:'M222 181L249 178M235 177L231 207M215 216L249 211M250 191L258 222',
  text:F('These short cuts show how incised strokes can cluster. They are invented and have no linguistic meaning.','这些短刻线示意笔画的排列。它们是虚构痕迹，没有文字含义。')},
 {name:F('Broken edge','断裂边缘'),side:'face',symbol:'⌁',color:'#e3a7bb',x:159,y:348,rx:62,ry:33,
  path:'M109 336L143 351L161 343L184 369L211 358',
  text:F('The irregular edge marks missing material. The model leaves its cause and date unknown.','不规则边缘表示材料缺失。模型未确定断裂的原因和年代。')}
];
const STEPS = [
 {name:F('1 · Select and prepare the material','1 · 选材与整治'),text:F('A shell or shoulder blade provides a hard working surface. Cleaning and smoothing prepare it for use.','龟甲或肩胛骨提供坚硬表面。使用前，先清理、整治材料。')},
 {name:F('2 · Cut a hollow','2 · 钻凿凹坑'),text:F('Cutting removes material at a chosen spot. The opposite face remains intact at this stage.','在选定部位钻凿，使局部变薄。此时，对面仍保持完整。')},
 {name:F('3 · Apply local heat','3 · 局部加热'),text:F('A heated implement contacts the hollow. Uneven expansion creates internal forces, called thermal stress.','灼热工具接触凹坑。各处膨胀不均，产生内部作用力，称为热应力。')},
 {name:F('4 · Examine the crack','4 · 观察裂纹'),text:F('A crack reaches the opposite face in this model. Diviners interpreted cracks as omens.','模型中的裂纹延伸到另一面。占卜者曾把裂纹解释为征兆。')},
 {name:F('5 · Add a written record','5 · 刻写记录'),text:F('Some surfaces received inscriptions related to the divination. A surviving record may omit parts of the event.','有些表面刻有相关记录。留存的刻辞可能只记下事件的一部分。')}
];
const shape='M142 64Q228 30 320 48L387 67L405 91L425 128L416 176L443 217L426 258L435 301L410 338L381 345L357 371L319 360L292 388L250 372L211 358L184 369L161 343L143 351L109 336L124 303L111 269L126 233L113 191L132 156L121 116Z';
const crackPaths=['M327 120L333 144L318 161L325 185M333 144L361 151L381 139','M329 214L341 232L330 249L343 268M341 232L376 222L393 231','M330 289L319 305L334 320L328 342M319 305L286 312'];
const strokePaths=['M222 181L249 178M235 177L231 207M215 216L249 211M250 191L258 222','M224 254L248 260M233 249L231 283M216 283L247 278','M276 105L291 110M278 119L294 128M285 99L281 137'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const state={side:'face',both:false,lift:false,layers:[true,true,true,true],feature:1,marks:[],light:-35,moving:!motion.matches,step:3,replaying:false,status:'ready'};
let drawing=null, replayTimer=0, visible=true, lastFrame=0, elapsed=Math.asin(-35/75)*3200, processVisited=false;
function feedback(key){state.status=key;$('#markStatus').textContent=t(ui[key]);}
const namespace='http://www.w3.org/2000/svg';
function svgNode(tag,attrs){const n=document.createElementNS(namespace,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));return n;}
function setupSurface(side){
 const svg=$('#'+side), p=side;
 svg.innerHTML=`<title id="${p}Title"></title><defs>
 <linearGradient id="${p}Bone" gradientUnits="userSpaceOnUse" x1="100" y1="100" x2="450" y2="350"><stop stop-color="#eddbac"/><stop offset=".48" stop-color="#d2b47d"/><stop offset="1" stop-color="#8c704d"/></linearGradient>
 <radialGradient id="${p}Pit"><stop stop-color="#463a29"/><stop offset=".65" stop-color="#8f754d"/><stop offset="1" stop-color="#cfb680"/></radialGradient>
 <pattern id="${p}Grain" width="49" height="31" patternUnits="userSpaceOnUse"><path d="M3 8l17-2m9 14 13-3M8 28l20-3" stroke="#614b2c" opacity=".14" stroke-width=".7"/><path d="M5 11l18-2m9 14 10-2" stroke="#fff3cf" opacity=".18" stroke-width=".7"/></pattern>
 <clipPath id="${p}Clip"><path d="${shape}"/></clipPath></defs>
 <ellipse cx="282" cy="405" rx="152" ry="15" fill="#0a1517" opacity=".45"/>
 <path d="${shape}" transform="translate(0 7)" fill="#695b40"/>
 <path class="bone-shape" d="${shape}" fill="url(#${p}Bone)" stroke="#e4d1a7" stroke-width="1.4"/>
 <path d="${shape}" fill="url(#${p}Grain)"/>
 <g clip-path="url(#${p}Clip)"><path d="M276 43L268 120L278 192L264 270L278 380M127 160Q276 174 421 151M119 261Q270 279 434 254" fill="none" stroke="#866e49" opacity=".3" stroke-width="1.8"/>
 <g class="relief"></g><g class="details"></g><g class="marks"></g><g class="pending"></g></g><ellipse class="feature-focus" hidden/>`;
 const details=svg.querySelector('.details'), relief=svg.querySelector('.relief');
 if(side==='face'){
  for(const d of crackPaths){relief.append(svgNode('path',{d,fill:'none',stroke:'#fff2c8','stroke-width':3.6}));details.append(svgNode('path',{d,fill:'none',stroke:'#594328','stroke-width':2.2,'stroke-linejoin':'round'}));}
  for(const d of strokePaths){relief.append(svgNode('path',{d,fill:'none',stroke:'#f7dfad','stroke-width':3}));details.append(svgNode('path',{d,fill:'none',stroke:'#6b4d2e','stroke-width':2,'stroke-linecap':'round'}));}
 }else{
  [153,239,314].forEach((y,i)=>{
   details.append(svgNode('ellipse',{cx:228,cy:y,rx:27-i*2,ry:19-i,fill:`url(#${p}Pit)`,stroke:'#96794f','stroke-width':2}));
   details.append(svgNode('path',{d:`M${206+i*2} ${y+2}q20 23 ${44-i*4} 0`,fill:'none',stroke:'#eee0b3','stroke-width':2,opacity:'.65',class:'pit-rim'}));
  });
 }
 svg.addEventListener('pointerdown',e=>startDraw(e,side));
 svg.addEventListener('pointermove',moveDraw);
 svg.addEventListener('pointerup',finishDraw);
 svg.addEventListener('pointercancel',cancelDraw);
 svg.addEventListener('lostpointercapture',cancelDraw);
}
function point(e,svg){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return {x:Math.round(p.x),y:Math.round(p.y)};}
function startDraw(e,side){
 if(e.button!==0||drawing)return;
 if(state.lift){feedback('lifted');return;}
 const svg=e.currentTarget,p=point(e,svg);
 if(!svg.querySelector('.bone-shape').isPointInFill(new DOMPoint(p.x,p.y)))return;
 svg.setPointerCapture(e.pointerId);
 drawing={side,feature:state.feature,points:[p],pointer:e.pointerId,svg};
 // A hidden layer stays unchanged until the stroke is committed.
 e.preventDefault();
}
function moveDraw(e){
 if(!drawing||e.pointerId!==drawing.pointer)return;
 const p=point(e,drawing.svg);
 if(!drawing.svg.querySelector('.bone-shape').isPointInFill(new DOMPoint(p.x,p.y)))return;
 const last=drawing.points.at(-1);if(Math.hypot(p.x-last.x,p.y-last.y)<3)return;
 drawing.points.push(p);
 const pending=drawing.svg.querySelector('.pending');pending.replaceChildren(markNode({feature:drawing.feature,path:pathPoints(drawing.points)}));
}
function pathPoints(points){return points.map((p,i)=>(i?'L':'M')+p.x+' '+p.y).join(' ');}
function finishDraw(e){
 if(!drawing||e.pointerId!==drawing.pointer)return;
 const d=drawing;drawing=null;d.svg.querySelector('.pending').replaceChildren();
 if(d.svg.hasPointerCapture(d.pointer))d.svg.releasePointerCapture(d.pointer);
 if(d.points.length>1){state.layers[d.feature]=true;state.marks.push({side:d.side,feature:d.feature,path:pathPoints(d.points)});feedback('added');}
 else feedback('short');
 renderSurface();
}
function cancelDraw(){if(drawing){const d=drawing;drawing=null;d.svg.querySelector('.pending').replaceChildren();if(d.svg.hasPointerCapture(d.pointer))d.svg.releasePointerCapture(d.pointer);feedback('cancelled');}}
function markNode(m){return svgNode('path',{d:m.path,class:'annotation',stroke:FEATURES[m.feature].color,'stroke-dasharray':['2 10','18 6','9 5','1 11'][m.feature]});}
function renderMarks(){
 for(const side of ['face','back']){
  const marks=$('#'+side+' .marks');marks.replaceChildren(...state.marks.filter(m=>m.side===side&&state.layers[m.feature]).map(markNode));marks.style.visibility=state.lift?'hidden':'visible';
 }
 $('#markCount').textContent=state.marks.length;
 $('#undo').disabled=!state.marks.length;
 const lines=FEATURES.map((f,i)=>`${t(f.name)}: ${state.marks.filter(m=>m.feature===i).length}`);
 $('#recordRows').replaceChildren(...lines.map(line=>{const p=document.createElement('div');p.textContent=line;return p;}));
 if(!state.marks.length){const p=document.createElement('p');p.textContent=t(ui.empty);$('#recordRows').replaceChildren(p);}
}
function renderLight(){
 const a=state.light*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a);
 for(const side of ['face','back']){
  const grad=$('#'+side+'Bone');grad.setAttribute('x1',280+dx*230);grad.setAttribute('y1',225+dy*230);grad.setAttribute('x2',280-dx*230);grad.setAttribute('y2',225-dy*230);
  const pit=$('#'+side+'Pit');pit.setAttribute('fx',50+dx*27+'%');pit.setAttribute('fy',50+dy*27+'%');
  $('#'+side+' .relief').setAttribute('transform',`translate(${-dx*1.6} ${-dy*1.6})`);
  $('#'+side).querySelectorAll('.pit-rim').forEach(n=>n.setAttribute('transform',`translate(${dx*1.5} ${dy*2})`));
 }
 $('#light').value=Math.round(state.light);$('#lightValue').textContent=Math.round(state.light)+'°';
}
function renderSurface(){
 $('#faceCard').hidden=!state.both&&state.side!=='face';$('#backCard').hidden=!state.both&&state.side!=='back';
 $('#surfaceGrid').classList.toggle('compare',state.both);
 $('#both').setAttribute('aria-pressed',state.both);$('#lift').setAttribute('aria-pressed',state.lift);
 $('#lift').textContent=t(state.lift?ui.show:ui.lift);
 $('#autoLight').textContent=t(state.moving?ui.pause:ui.play);$('#autoLight').setAttribute('aria-pressed',state.moving);
 $('#faceTitle').textContent=t(ui.face);$('#backTitle').textContent=t(ui.back);
 const f=FEATURES[state.feature];$('#featureName').textContent=t(f.name);$('#featureText').textContent=t(f.text);$('#showLayer').checked=state.layers[state.feature];
 $('#featureButtons').setAttribute('aria-label',t(ui.group));
 $('#markStatus').textContent=t(ui[state.status]);
 $('#objectPhoto').alt=t(ui.photo);
 $('#photoWindow').setAttribute('aria-label',t(ui.photoView));
 $('#featureButtons').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',i===state.feature);b.lastChild.textContent=t(FEATURES[i].name);});
 for(const side of ['face','back']){const focus=$('#'+side+' .feature-focus');focus.toggleAttribute('hidden',side!==f.side);['cx','cy','rx','ry'].forEach((k,i)=>focus.setAttribute(k,[f.x,f.y,f.rx,f.ry][i]));}
 renderMarks();renderLight();
}
function renderStep(){
 const n=state.step;$('#step').value=n;$('#stepValue').textContent=(n+1)+' / 5';
 $('#stepName').textContent=t(STEPS[n].name);$('#stepText').textContent=t(STEPS[n].text);
 $('#plainSection').style.display=n===0?'':'none';$('#hollowSection').style.display=n>0?'':'none';
 $('#heating').style.display=n===2?'':'none';$('#sectionCrack').style.display=n>=3?'':'none';$('#sectionCuts').style.display=n>=4?'':'none';
 [1,3,4].forEach((stage,i)=>$('#processPin'+(i+1)).style.display=n>=stage?'':'none');
 $('#sectionTopLabel').textContent=t(ui.top);$('#sectionBottomLabel').textContent=t(ui.bottom);
 $('#processTitle').textContent=t(ui.section);
 $('#step').setAttribute('aria-valuetext',t(STEPS[n].name));
 $('#previousStep').disabled=n===0;$('#nextStep').disabled=n===4;$('#replay').textContent=t(state.replaying?ui.stop:ui.replay);
}
function stopReplay(){clearTimeout(replayTimer);state.replaying=false;}
function startReplay(){state.step=0;state.replaying=true;renderStep();replayTimer=setTimeout(playStep,2600);}
function playStep(){
 if(!state.replaying)return;
 if(state.step===4){stopReplay();renderStep();return;}
 state.step++;renderStep();replayTimer=setTimeout(playStep,2600);
}
function zoom(){const z=+$('#zoom').value,photo=$('#objectPhoto'),view=$('#photoWindow');$('#zoomValue').textContent=z.toFixed(1)+'×';if(photo.dataset.zoom!==String(z)){photo.dataset.zoom=z;photo.style.width=photo.style.height=(z*100)+'%';view.scrollLeft=(view.scrollWidth-view.clientWidth)/2;view.scrollTop=(view.scrollHeight-view.clientHeight)/2;}}
const QUIZ=[
 {q:B('Which feature was deliberately prepared before heating?','加热前，哪种痕迹由人工预先制作？'),options:[B('A cut hollow','钻凿凹坑'),B('A later broken edge','后来的断裂边缘'),B('Any branching line','任何分支线')],answer:0,explain:B('Preparing a hollow removes material at a selected location.','钻凿在选定部位去除材料，形成凹坑。')},
 {q:B('Why inspect both faces of an oracle bone?','为什么要观察甲骨的两面？'),options:[B('Both faces must contain identical writing','两面一定有相同文字'),B('Hollows and cracks may appear on opposite faces','凹坑与裂纹可能分处两面'),B('One side gives its exact age','一面能显示精确年代')],answer:1,explain:B('Working marks on one face can relate to cracks on the other.','一面的加工痕迹，可能与另一面的裂纹有关。')},
 {q:B('What does moving the raking light change?','移动侧光会改变什么？'),options:[B('The ancient meaning','古代含义'),B('The object’s material','实物材质'),B('The shadows around surface relief','表面起伏周围的阴影')],answer:2,explain:B('Lighting helps reveal relief. It does not supply a translation.','光线帮助显示起伏。释读仍需要其他证据。')},
 {q:B('Which sequence does the process model show?','工序模型展示了哪种顺序？'),options:[B('Prepare a hollow, heat, examine a crack, add a record','钻凿、加热、看裂纹、刻写记录'),B('Translate, break, choose a bone','翻译、打碎、选骨'),B('Heat, select material, cut every crack','加热、选材、刻出每条裂纹')],answer:0,explain:B('This is a simplified common sequence. Surviving inscriptions vary.','这是常见工序的简化顺序。留存刻辞的情况有差异。')},
 {q:B('What does FSC-O-26 identify?','FSC-O-26 是什么？'),options:[B('A translation of the whole inscription','整段刻辞的译文'),B('One object in a collection','馆藏中的一件实物'),B('The date of every mark','每条痕迹的年代')],answer:1,explain:B('An accession number lets readers find the matching object record.','馆藏号帮助读者找到对应实物的档案。')},
 {q:B('Can the rain description for S2012.9.445 translate FSC-O-26?','能用 S2012.9.445 的雨事介绍释读 FSC-O-26 吗？'),options:[B('Yes, all oracle bones record rain','能，所有甲骨都记雨事'),B('Yes, if both objects are old','能，只要两件都很古老'),B('No; they are different objects','不能，它们是不同实物')],answer:2,explain:B('A description or translation must stay with the object it describes.','介绍或释文必须对应其所描述的实物。')},
 {q:B('How should an unidentified sign be recorded?','遇到尚不能释读的符号，应怎样记录？'),options:[B('Keep it unresolved and describe the visible strokes','保留疑问，描述可见笔画'),B('Choose a modern word that looks similar','选一个外形相似的现代词'),B('Borrow another object’s translation','借用另一件实物的释文')],answer:0,explain:B('A careful record separates visible evidence from an uncertain reading.','严谨记录应区分可见证据与尚未确定的释读。')},
 {q:B('What can these objects help historians study?','这些实物能帮助历史学者研究什么？'),options:[B('The exact life of every Shang person','每个商代人的完整生活'),B('Some concerns recorded during the Shang period','商代记录中的部分社会关切'),B('A proven way to predict tomorrow’s weather','已经证实的明日天气预测法')],answer:1,explain:B('Inscriptions preserve selected concerns. Their survival gives us an incomplete historical record.','刻辞保留了特定关切。留存的历史材料仍不完整。')}
];
function downloadRecord(){
 const out=['Surface record / 表面记录','Object / 对象: Original teaching model / 原创教学模型','Modern label / 现代标签: '+$('#recordLabel').value,'No physical scale; annotations are observations on a teaching model. / 无实物比例；标记是对教学模型的观察。',''];
 state.marks.forEach((m,i)=>{const f=FEATURES[m.feature];out.push(`${i+1}. ${m.side==='face'?'A':'B'} · ${f.name.en} / ${f.name.zh} · ${m.path}`);});
 out.push('','Unresolved / 尚未确定: '+$('#openQuestion').value,'','Real photo reference only / 实物照片另记: FSC-O-26','https://asia-archive.si.edu/object/FSC-O-26/');
 const url=URL.createObjectURL(new Blob([out.join('\n')],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='oracle-bone-surface-record.txt';a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
 $('#downloadStatus').textContent=t(ui.saved);
}
Lab.ready(()=>{
 setupSurface('face');setupSurface('back');
 FEATURES.forEach((f,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=`<span class="feature-symbol" style="--swatch:${f.color}" aria-hidden="true">${f.symbol}</span><span></span>`;b.onclick=()=>{cancelDraw();state.feature=i;state.side=f.side;renderSurface();};$('#featureButtons').append(b);});
 $('#flip').onclick=()=>{cancelDraw();state.side=state.side==='face'?'back':'face';state.both=false;renderSurface();};
 $('#both').onclick=()=>{cancelDraw();state.both=!state.both;renderSurface();};
 $('#lift').onclick=()=>{cancelDraw();state.lift=!state.lift;feedback(state.lift?'lifted':'ready');renderSurface();};
 $('#autoLight').onclick=()=>{state.moving=!state.moving;if(state.moving)elapsed=Math.asin(state.light/75)*3200;renderSurface();};
 $('#light').oninput=()=>{state.moving=false;state.light=+$('#light').value;renderSurface();};
 $('#mark').onclick=()=>{cancelDraw();const f=FEATURES[state.feature];state.side=f.side;state.lift=false;state.layers[state.feature]=true;state.marks.push({side:f.side,feature:state.feature,path:f.path});feedback('added');renderSurface();};
 $('#showLayer').onchange=()=>{cancelDraw();state.layers[state.feature]=$('#showLayer').checked;feedback(state.layers[state.feature]?'layerOn':'layerOff');renderMarks();};
 $('#undo').onclick=()=>{cancelDraw();state.marks.pop();feedback('undone');renderMarks();};
 $('#reset').onclick=()=>{cancelDraw();Object.assign(state,{side:'face',both:false,lift:false,layers:[true,true,true,true],feature:1,marks:[],light:-35,moving:!motion.matches});elapsed=Math.asin(-35/75)*3200;feedback('reset');renderSurface();};
 $('#step').oninput=()=>{processVisited=true;stopReplay();state.step=+$('#step').value;renderStep();};
 $('#previousStep').onclick=()=>{processVisited=true;stopReplay();state.step=Math.max(0,state.step-1);renderStep();};
 $('#nextStep').onclick=()=>{processVisited=true;stopReplay();state.step=Math.min(4,state.step+1);renderStep();};
 $('#replay').onclick=()=>{processVisited=true;if(state.replaying){stopReplay();renderStep();return;}startReplay();};
 $('#zoom').oninput=zoom;$('#download').onclick=downloadRecord;
 $('#objectPhoto').onerror=()=>{$('#objectPhoto').hidden=true;$('#photoFail').hidden=false;};
 if($('#objectPhoto').complete&&!$('#objectPhoto').naturalWidth)$('#objectPhoto').onerror();
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:.05}).observe($('#surfaceGrid'));
 new IntersectionObserver(entries=>{const shown=entries[0].isIntersecting;if(shown&&!processVisited){processVisited=true;if(!motion.matches)startReplay();}else if(!shown&&state.replaying){stopReplay();renderStep();}},{threshold:.35}).observe($('#processArt'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDraw();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDraw();if(state.replaying){stopReplay();renderStep();}}});
 window.addEventListener('blur',cancelDraw);
 motion.addEventListener('change',e=>{if(e.matches){state.moving=false;stopReplay();renderSurface();renderStep();}});
 function frame(time){const delta=lastFrame?Math.min(time-lastFrame,60):0;lastFrame=time;if(state.moving&&visible&&!document.hidden){elapsed+=delta;state.light=75*Math.sin(elapsed/3200);renderLight();}requestAnimationFrame(frame);}
 requestAnimationFrame(frame);
 renderSurface();renderStep();zoom();Lab.quiz($('#quiz'),QUIZ,{count:8});
 const quizStatus=document.createElement('div');quizStatus.setAttribute('role','status');
 $('#quiz .feedback').before(quizStatus);quizStatus.append($('#quiz .feedback'),$('#quiz .explain'));
 $('#quiz .qtext').tabIndex=-1;
 $('#quiz .qnext').addEventListener('click',()=>$('#quiz .qtext').focus({preventScroll:true}));
 // The shared quiz uses data-noread for its counters. Mark those live locally, too.
 const liveQuiz=()=>$('#quiz').querySelectorAll('[data-noread]').forEach(n=>n.setAttribute('data-read-live',''));
 liveQuiz();new MutationObserver(liveQuiz).observe($('#quiz'),{childList:true,subtree:true});
});
Lab.onLang(()=>{
 if(!$('#face .bone-shape'))return;
 cancelDraw();renderSurface();renderStep();zoom();
 if($('#downloadStatus').textContent)$('#downloadStatus').textContent=t(ui.saved);
});
// Include every fixed state and the full quiz pool; numerical outputs stay on the live path.
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 Lab.registerPool(()=>[...fixed,...QUIZ.flatMap(q=>[q.q,...q.options,q.explain]),
  Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
  ...QUIZ.map(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh)),
  ...Array.from(document.querySelectorAll('header [data-zh], main [data-zh]'))
   .filter(n=>!n.closest('[data-read-live]')).map(n=>B(n.dataset.en||n.textContent,n.dataset.zh)),
  ...Array.from($('#recordLabel').options).map(n=>B(n.textContent,n.textContent))
 ].flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
}
})();
