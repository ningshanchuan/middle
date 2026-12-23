/* All prose is original teaching paraphrase. Numeric live outputs bypass the recording pool. */
(() => {
'use strict';
const fixed = [];
const B = (en, zh) => { const o = {en, zh}; fixed.push(o); return o; };
const $ = id => document.getElementById(id);
const put = (el, o) => { el.dataset.en = o.en; el.dataset.zh = o.zh; el.textContent = Lab.L(o); };
const text = (tag, o, cls='') => { const el = document.createElement(tag); if(cls) el.className=cls; put(el,o); return el; };
const U = {
 pauseRock:B('Pause rotation','暂停转动'), playRock:B('Rotate model','转动模型'),
 canvas:B('A simplified rock illustration. Drag sideways or use the angle slider to turn it.','月岩简化示意模型。左右拖动或使用角度滑块转动。'),
 photo:B('Pale lunar sample 60025 held in a museum mount.','浅色月岩60025固定在展陈支架上。'),
 up:B('Move earlier','向前移动'), down:B('Move later','向后移动'),
 select:B('Select a reason, then attach it to a proposal.','选一张依据卡，再放入某种假说。'),
 selected:B('Selected. Choose an attachment button beside a hypothesis.','已选中。点击某种假说下的放入依据按钮。'),
 removed:B('The selected reason is back on the desk. You can place it again.','所选依据已收回，可以重新放置。'),
 empty:B('No reason attached yet.','暂未放入依据。'), desk:B('On the reason desk','尚未放置'),
 mismatch:B('This pairing needs another link. Compare what the reason discusses with this proposal’s mechanism.','这组搭配还缺少联系。对照依据讨论的问题与假说的形成机制。'),
 compare:B('Compare reversed order','对照倒序提纲'), return:B('Return to the saved order','回到刚才的顺序'),
 same:B('The essay’s three neighboring links remain. Giant impact follows the earlier proposals and their difficulties.','课文中的三组相邻关系都保留了。大碰撞说接在前面假说及其疑难之后。'),
 changed:B('Some neighboring links have changed. Read the final comparison with fission: has fission already been explained?','部分相邻关系已改变。读到末尾与分裂说的比较时，分裂说是否已经介绍过？'),
 pause:B('Pause reading','暂停阅读'), resume:B('Continue reading','继续阅读'), done:B('Reading finished','阅读结束'),
 time:B('Reading step','阅读步骤'),
 moved:B('Paragraph moved. The reading route now follows the displayed order.','段落已移动，阅读路线会按当前提纲顺序进行。'),
 video:B('NASA Ames: a computer simulation of lunar formation, October 2022.','NASA 艾姆斯研究中心：月球形成的计算机模拟，2022年10月。'),
 loaded:B('Video loaded below','视频已加载在下方')
};
const proposals = [
 {name:B('Fission','分裂说'), summary:B('A rapidly spinning early Earth sheds material that becomes the Moon.','早期地球高速自转，甩出物质形成月球。'),
 attach:B('Attach reason to fission','放入分裂说的依据'), location:B('Attached to fission','已放入分裂说'),
 reason:B('An inclined orbital plane','轨道平面的夹角'), evidence:B('The Moon’s orbital plane differs from Earth’s equatorial plane.','月球轨道平面与地球赤道平面存在夹角。'),
 source:B('Essay: the fission paragraph','课文：分裂说段落'),
 match:B('This challenges equatorial ejection. That proposal needs an explanation for the orbital-plane difference.','这对赤道甩出物质的解释提出疑难。该假说需要说明两个平面的差异。'),
 symbol:'fission'},
 {name:B('Capture','俘获说'), summary:B('An independently formed Moon passes Earth and becomes trapped in orbit.','月球原先独立形成，靠近地球后被引力俘获。'),
 attach:B('Attach reason to capture','放入俘获说的依据'), location:B('Attached to capture','已放入俘获说'),
 reason:B('Capturing a large body','俘获大天体的困难'), evidence:B('Earth would have difficulty capturing a body as large as the Moon.','地球要俘获月球这样大的天体，存在困难。'),
 source:B('Essay: the capture paragraph','课文：俘获说段落'),
 match:B('This tests capture’s feasibility. A passing body must lose enough orbital energy to remain bound.','这在考察俘获是否可行。路过的天体需要损失足够的轨道能量，才能留下。'),
 symbol:'capture'},
 {name:B('Co-formation','同源说'), summary:B('Earth and Moon form from the same early cloud of gas and dust.','地球和月球由同一块早期气体尘埃云凝聚而成。'),
 attach:B('Attach reason to co-formation','放入同源说的依据'), location:B('Attached to co-formation','已放入同源说'),
 reason:B('The heat calculation','热量计算的疑难'), evidence:B('The essay describes too little heating to account for a molten lunar surface.','文中指出，这种过程的热量不足以解释月面曾经熔融。'),
 source:B('Essay: the co-formation paragraph','课文：同源说段落'),
 match:B('This challenges the proposal’s heat budget. Forming two bodies together must also explain their thermal history.','这指出了该假说的热量疑难。共同形成的解释还需说明热演化历史。'),
 symbol:'cloud'},
 {name:B('Giant impact','大碰撞说'), summary:B('A large body strikes early Earth. Some ejected material forms the Moon.','大天体撞击早期地球，部分抛出的物质形成月球。'),
 attach:B('Attach reason to giant impact','放入大碰撞说的依据'), location:B('Attached to giant impact','已放入大碰撞说'),
 reason:B('Planetesimals near early Earth','早期地球附近的星子'), evidence:B('Leftover planetesimals near early Earth made collisions possible.','早期地球附近的残余星子，使碰撞有发生的可能。'),
 source:B('Essay: the giant-impact comparison','课文：大碰撞说的比较分析'),
 match:B('This supports a possible collision setting. It does not identify a particular collision or establish its outcome.','这支持碰撞可能发生的环境，尚不能确定某次碰撞及其结果。'),
 symbol:'impact'}
];
const route = [
 {title:B('Opening: define the problem','开头：明确问题'),body:B('The basic measurements introduce the Moon. The focus then shifts to when and how it formed.','基本数据先介绍月球。接着，说明重点转向月球形成的时间和过程。')},
 {title:B('Fission: explain, then examine a difficulty','分裂说：先解释，再指出疑难'),body:B('The paragraph describes material separating from Earth. It then compares the expected and observed orbital planes.','本段先说明地球物质分离的设想，再比较预期与实际的轨道平面。')},
 {title:B('Capture: examine another proposed origin','俘获说：考察另一种来源'),body:B('An independently formed Moon offers another explanation. The paragraph considers the difficulty of capturing it.','月球独立形成，提供了另一种解释。本段继续讨论俘获的困难。')},
 {title:B('Co-formation: examine a shared origin','同源说：考察共同来源'),body:B('A shared cloud could produce both bodies. The essay asks whether the proposed process supplies enough heat.','共同的气体尘埃云可能形成两个天体。文中接着考察形成过程能否提供足够热量。')},
 {title:B('Giant impact: compare the cause of separation','大碰撞说：比较物质分离的原因'),body:B('Impact ejects material through a collision. The author looks back at fission, where rotation causes separation.','大碰撞说用撞击解释物质抛出。作者回看分裂说，对照自转造成分离的设想。')},
 {title:B('Ending: keep the conclusion cautious','结尾：保留结论的限度'),body:B('The word “perhaps” keeps possibility visible. A later proposal still needs testing against evidence.','“也许”保留了可能性。较后的假说仍需接受证据检验。')}
];
const records = [
 {tab:B('Photo','照片'),kind:B('OBSERVATION','观察记录'),title:B('Cracks on a pale surface','浅色表面的裂纹'),statement:B('The photograph shows an uneven, pale surface with cracks.','照片显示表面浅色，起伏不平，并有裂纹。'),limit:B('Lighting affects appearance. This photo alone gives neither a measured age nor a formation mechanism.','光照会影响外观。这张照片不能直接给出测定年龄或形成机制。')},
 {tab:B('Laboratory','实验室'),kind:B('MEASUREMENT-BASED ESTIMATE','基于测量的估计'),title:B('An age estimate for the sample','样品的年龄估计'),statement:B('NASA’s catalog reports an age derived from scientific analysis. The display photograph cannot supply that estimate.','NASA 目录给出科学分析所得的年龄。展陈照片本身无法提供这一估计。'),limit:B('A sample age helps constrain lunar history. It does not date every stage of the Moon’s formation.','样品年龄可约束月球历史，不能代表月球形成每个阶段的时间。')},
 {tab:B('Model','模型'),kind:B('MODEL AND INFERENCE','模型与推断'),title:B('Material ejected by an impact','撞击抛出的物质'),statement:B('A model follows material after a collision under chosen starting conditions.','模型在选定的初始条件下，追踪碰撞后的物质。'),limit:B('A model can show a possible process. Agreement with several independent observations strengthens its explanation.','模型能显示可能的过程。与多项独立观测相符，会增强解释的可信度。')}
];
const claims = [
 {tab:B('Proves','证实'),sentence:B('Nearby planetesimals prove that a particular impact formed the Moon.','附近星子的存在，证实了某次碰撞形成月球。'),feedback:B('This wording identifies an event and outcome that this reason alone cannot establish.','这一说法确定了事件和结果，超出了这条依据的支持范围。')},
 {tab:B('Makes plausible','支持可能性'),sentence:B('Nearby planetesimals make an early impact plausible; its outcome still needs evidence.','附近星子的存在支持早期碰撞的可能性，其结果仍需证据。'),feedback:B('The wording matches the reason’s scope. It leaves the particular event and outcome open.','这一表述符合依据的范围，保留了具体事件及其结果的未定之处。')},
 {tab:B('Says little','未说明关系'),sentence:B('Nearby planetesimals existed, and the Moon has an interesting history.','附近存在星子，月球的历史值得研究。'),feedback:B('The sentence omits the link between planetesimals and the possibility of a collision.','这句话没有说明星子与碰撞可能性之间的联系。')}
];
const QUIZ = [
 {q:B('What central problem organizes Bian Yulin’s essay?','什么问题贯穿卞毓麟这篇文章？'),options:[B('When and how the Moon formed','月球何时、怎样形成'),B('How to photograph the Moon','怎样拍摄月球'),B('How to choose a telescope','怎样选择望远镜')],answer:0,explain:B('The measurements introduce the subject. The four hypotheses address its origin.','基本数据介绍对象，四种假说共同解释月球起源。')},
 {q:B('Which outline follows the essay’s four proposals?','哪一种顺序对应课文的四种假说？'),options:[B('Impact → capture → fission → co-formation','大碰撞说→俘获说→分裂说→同源说'),B('Fission → capture → co-formation → impact','分裂说→俘获说→同源说→大碰撞说'),B('Capture → impact → co-formation → fission','俘获说→大碰撞说→同源说→分裂说')],answer:1,explain:B('The later impact discussion looks back at fission and compares the cause of material separation.','后文讨论大碰撞说时，回看分裂说，比较物质分离的原因。')},
 {q:B('What does the orbital-plane difference do in the fission discussion?','轨道平面的差异在分裂说段落中起什么作用？'),options:[B('It establishes the sample’s age','确定样品年龄'),B('It proves capture happened','证实发生过俘获'),B('It raises a difficulty for equatorial ejection','对赤道甩出物质的解释提出疑难')],answer:2,explain:B('The paragraph compares a prediction with observation. The mismatch needs an explanation.','本段把预期与观察对照，差异需要得到解释。')},
 {q:B('Which statement is a direct observation from the photograph?','哪一句属于对照片的直接观察？'),options:[B('Cracks cross the pale surface','浅色表面有裂纹'),B('A collision certainly formed the Moon','一次碰撞必定形成了月球'),B('The exact formation time is visible','能看出准确的形成时间')],answer:0,explain:B('The cracks are visible. Age and origin require additional measurements and reasoning.','裂纹可以看见。年龄与起源还需测量和推理。')},
 {q:B('What does the planetesimal reason support?','有关星子的依据支持什么？'),options:[B('Every impact produces a moon','每次碰撞都会形成月球'),B('A collision near early Earth was possible','早期地球附近有发生碰撞的可能'),B('The exact impact angle is known','已经知道准确撞击角度')],answer:1,explain:B('Available colliding bodies make the event plausible. This alone does not establish its details.','存在可能碰撞的天体，使事件具有可能性，尚不能确定细节。')},
 {q:B('Why does “perhaps” matter near a conclusion?','结论附近的“也许”为什么重要？'),options:[B('It replaces all supporting reasons','它代替全部依据'),B('It says every proposal is equally supported','它表示所有假说获得同样的支持'),B('It preserves uncertainty about the proposed explanation','它保留了对这一解释的不确定性')],answer:2,explain:B('A qualifier marks the writer’s degree of certainty. Removing it can strengthen the claim beyond its evidence.','限定词表示把握程度。删除它，可能使结论超出依据范围。')},
 {q:B('What should accompany the 2023 mantle report in a comparison?','比较2023年地幔研究报道时，应保留哪些信息？'),options:[B('Its date, source, and evidence type','日期、来源与证据类型'),B('Only the most striking illustration','只保留最醒目的插图'),B('An assertion that it is part of the original essay','断言它就是课文的一部分')],answer:0,explain:B('A dated source helps distinguish a later model-based study from the essay’s own presentation.','注明来源和日期，能区分后来的模型研究与课文本身的说明。')},
 {q:B('Which conclusion stays within the sample record’s scope?','哪个结论符合样品记录的支持范围？'),options:[B('One sample dates every lunar event','一个样品能确定月球所有事件的年代'),B('The sample age constrains part of lunar history','样品年龄可约束月球历史的一部分'),B('A museum photo measures the collision’s speed','展陈照片能量出撞击速度')],answer:1,explain:B('One sample supplies a constraint. Other events and processes need additional evidence.','一个样品提供一项约束。其他事件和过程还需更多证据。')}
];

const S = {order:[0,1,2,3],placed:[0,null,null,null],selected:null,saved:null,step:0,playing:false,timer:null,record:0,claim:1,message:null};
function svg(kind){
 const common='<svg viewBox="0 0 110 76" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" opacity=".8">';
 const shapes={
 fission:'<circle cx="36" cy="42" r="21" fill="#7cabb4"/><path d="M14 40q23-24 45 0M49 22q14-8 31-2"/><circle cx="84" cy="18" r="9" fill="#e4cba3"/><path d="m76 14 5 5-7 2"/>',
 capture:'<circle cx="39" cy="40" r="20" fill="#7cabb4"/><ellipse cx="39" cy="40" rx="34" ry="28" stroke-dasharray="3 3"/><path d="M105 10Q60 11 73 39"/><circle cx="87" cy="15" r="8" fill="#e4cba3"/><path d="m68 34 5 6 4-6"/>',
 cloud:'<path d="M15 24q7-18 24-8 17-17 28 0 24-5 27 14 17 16-1 26H23Q3 50 15 24Z" stroke-dasharray="3 3"/><circle cx="41" cy="38" r="15" fill="#7cabb4"/><circle cx="76" cy="42" r="8" fill="#e4cba3"/>',
 impact:'<circle cx="43" cy="44" r="23" fill="#7cabb4"/><circle cx="73" cy="28" r="13" fill="#e4cba3"/><path d="m66 24-6 14 13-5M82 15l6-7M90 28l12-1M83 39l8 7"/><path d="M23 20Q60-7 95 50" stroke-dasharray="2 4"/>'};
 return common+shapes[kind]+'</g></svg>';
}
function stop(){clearTimeout(S.timer);S.timer=null;S.playing=false;}
function reset(){stop();S.order=[0,1,2,3];S.placed=[0,null,null,null];S.selected=null;S.saved=null;S.step=0;S.message=null;}
function attach(target, reason){
 if(reason===null) {S.message=U.select;renderStatus();return;}
 const fromQuick=document.activeElement?.closest('#quickTargets');
 const fromOutline=document.activeElement?.closest('.attach-row');
 stop();S.placed[reason]=target;S.selected=reason;
 S.message=target===reason ? proposals[reason].match : U.mismatch;
 render();
 if(fromQuick)$('quickTargets').children[target]?.focus();
 else if(fromOutline)document.querySelector(`[data-para="${target}"] .attach-row button`)?.focus();
}
function move(id, direction){
 stop();const i=S.order.indexOf(id),j=i+direction;if(j<0||j>3)return;
 [S.order[i],S.order[j]]=[S.order[j],S.order[i]];S.message=U.moved;render();
 const b=document.querySelector(`[data-para="${id}"] [data-move="${direction}"]`);
 (b?.disabled ? document.querySelector(`[data-para="${id}"] h3`) : b)?.focus();
}
function renderStatus(){put($('placement'),S.message || (S.selected===null?U.select:U.selected));}
function render(){
 const list=$('paragraphs');list.replaceChildren();
 S.order.forEach((id,index)=>{
 const p=proposals[id],li=document.createElement('li');li.className='paragraph';li.dataset.para=id;
 li.classList.toggle('active',S.step===id+1);
 const top=document.createElement('div');top.className='paragraph-top';
 const n=document.createElement('span');n.className='para-number';n.dataset.readLive='';n.textContent=String(index+1).padStart(2,'0');top.append(n);
 const h=text('h3',p.name);h.tabIndex=-1;h.id='proposal-'+id;top.append(h);
 const tools=document.createElement('div');tools.className='move-tools';
 [-1,1].forEach(d=>{const b=document.createElement('button');b.textContent=d===-1?'↑':'↓';b.dataset.move=d;b.setAttribute('aria-label',Lab.L(d===-1?U.up:U.down));b.setAttribute('aria-describedby',h.id);b.disabled=(d===-1&&index===0)||(d===1&&index===3);b.onclick=()=>move(id,d);tools.append(b);});top.append(tools);li.append(top);
 const body=document.createElement('div');body.className='para-body';body.innerHTML=svg(p.symbol);body.append(text('p',p.summary));li.append(body);
 const row=document.createElement('div');row.className='attach-row';const placed=S.placed.map((v,k)=>v===id?k:-1).filter(k=>k!==-1);
 if(!placed.length)row.append(text('p',U.empty,'fine'));
 placed.forEach(k=>row.append(text('p',proposals[k].evidence,'placed-reason')));
 const b=text('button',p.attach);b.onclick=()=>attach(id,S.selected);row.append(b);li.append(row);
 li.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/x-moon-reason')){e.preventDefault();e.dataTransfer.dropEffect='move';li.classList.add('drag-over');}});
 li.addEventListener('dragleave',e=>{if(!li.contains(e.relatedTarget))li.classList.remove('drag-over');});
 li.addEventListener('drop',e=>{e.preventDefault();li.classList.remove('drag-over');const raw=e.dataTransfer.getData('text/x-moon-reason');if(/^[0-3]$/.test(raw))attach(id,Number(raw));});
 list.append(li);
 });
 const desk=$('reasons');desk.replaceChildren();
 proposals.forEach((p,id)=>{
 const b=document.createElement('button');b.className='reason-card';b.draggable=true;b.dataset.reason=id;b.setAttribute('aria-pressed',String(S.selected===id));
 b.append(text('span',p.reason,'reason-name'),text('span',p.evidence,'reason-text'),text('span',S.placed[id]===null?U.desk:proposals[S.placed[id]].location,'reason-location'));
 b.onclick=()=>{stop();S.selected=S.selected===id?null:id;S.message=null;render();document.querySelector(`[data-reason="${id}"]`)?.focus();};
 b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/x-moon-reason',String(id));e.dataTransfer.effectAllowed='move';b.classList.add('dragging');});
 b.addEventListener('dragend',()=>{b.classList.remove('dragging');document.querySelectorAll('.drag-over').forEach(n=>n.classList.remove('drag-over'));});
 desk.append(b);
 });
 $('quickPlace').hidden=S.selected===null;$('reasonSource').hidden=S.selected===null;
 $('quickTargets').replaceChildren();
 if(S.selected!==null){
 put($('reasonSource'),proposals[S.selected].source);
 proposals.forEach((p,id)=>{const b=text('button',p.name);b.setAttribute('aria-label',Lab.L(p.attach));b.onclick=()=>attach(id,S.selected);$('quickTargets').append(b);});
 }
 $('attached').textContent=S.placed.filter(v=>v!==null).length+' / 4';
 $('detach').disabled=S.selected===null||S.placed[S.selected]===null;
 let count=0;for(let i=0;i<3;i++)if(S.order[i+1]===S.order[i]+1)count++;
 $('links').textContent=count+' / 3';put($('orderEffect'),count===3?U.same:U.changed);
 put($('compare'),S.saved?U.return:U.compare);renderStatus();renderRoute();
}
function renderRoute(){
 const current=S.step>0&&S.step<5?S.order[S.step-1]+1:S.step;
 put($('routeTitle'),route[current].title);put($('routeText'),route[current].body);
 put($('pause'),S.playing?U.pause:S.step===5?U.done:U.resume);$('pause').disabled=S.step===5;
 $('step').disabled=S.step===5;$('stepCount').textContent=Lab.L(U.time)+' '+(S.step+1)+' / 6';
 document.querySelectorAll('.paragraph').forEach(el=>{
 const active=Number(el.dataset.para)===current-1&&S.step>0&&S.step<5;
 el.classList.toggle('active',active);if(active)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
 });
}
function next(){const focused=document.activeElement?.closest('.route-actions');if(S.step<5)S.step++;if(S.step===5)stop();renderRoute();if(S.step===5&&focused)$('replay').focus();}
function tick(){clearTimeout(S.timer);if(!S.playing)return;S.timer=setTimeout(()=>{next();if(S.playing)tick();},4200);}
function renderRecords(){
 const tabs=$('recordTabs');tabs.replaceChildren();
 records.forEach((r,i)=>{const b=text('button',r.tab);b.setAttribute('aria-pressed',String(S.record===i));b.onclick=()=>{S.record=i;renderRecords();$('recordTabs').children[i].focus();};tabs.append(b);});
 const r=records[S.record];put($('recordKind'),r.kind);put($('recordTitle'),r.title);put($('recordStatement'),r.statement);put($('recordLimit'),r.limit);
 let datum=$('recordDatum');if(!datum){datum=document.createElement('p');datum.id='recordDatum';datum.dataset.readLive='';$('recordStatement').after(datum);}datum.hidden=S.record!==1;datum.textContent=Lab.lang==='zh'?'60025 · 约44亿年':'60025 · about 4.4 billion years';
 const ct=$('claimTabs');ct.replaceChildren();claims.forEach((c,i)=>{const b=text('button',c.tab);b.setAttribute('aria-pressed',String(S.claim===i));b.onclick=()=>{S.claim=i;renderRecords();$('claimTabs').children[i].focus();};ct.append(b);});
 put($('claimSentence'),claims[S.claim].sentence);put($('claimFeedback'),claims[S.claim].feedback);
}

/* A small deterministic triangle mesh. No per-dot canvas texture or clipped drawing loop. */
const rock={angle:25,playing:!matchMedia('(prefers-reduced-motion: reduce)').matches,frame:0,last:0};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const verts=[], faces=[];const rings=7,sides=13;
for(let r=0;r<=rings;r++){
 const t=Math.PI*r/rings;
 for(let k=0;k<sides;k++){
 const a=k*2*Math.PI/sides+(r%2)*.15;
 const rough=1+.13*Math.sin(k*12.3+r*7.7)+.07*Math.cos(k*3.2-r);
 verts.push([Math.sin(t)*Math.cos(a)*rough*1.05,Math.cos(t)*rough*1.17,Math.sin(t)*Math.sin(a)*rough*.85]);
 }
}
for(let r=0;r<rings;r++)for(let k=0;k<sides;k++){const a=r*sides+k,b=r*sides+(k+1)%sides,c=(r+1)*sides+k,d=(r+1)*sides+(k+1)%sides;faces.push([a,b,c],[b,d,c]);}
function drawRock(){
 const c=$('rock'),ctx=c.getContext('2d');if(!ctx)return;
 const W=c.width,H=c.height;ctx.clearRect(0,0,W,H);
 const s=W/720;ctx.save();ctx.scale(s,s);
 let grad=ctx.createRadialGradient(360,400,4,360,400,182);grad.addColorStop(0,'#90b6bb45');grad.addColorStop(1,'#90b6bb00');ctx.fillStyle=grad;ctx.beginPath();ctx.ellipse(360,405,220,80,0,0,7);ctx.fill();
 ctx.fillStyle='#142535';ctx.strokeStyle='#6c949a';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(360,412,165,35,0,0,7);ctx.fill();ctx.stroke();
 ctx.fillStyle='#192f3d';ctx.beginPath();ctx.ellipse(360,397,165,35,0,0,7);ctx.fill();ctx.stroke();
 const a=rock.angle*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 const transformed=verts.map(([x,y,z])=>{const X=x*cs+z*sn,Z=-x*sn+z*cs,Y=y*.965-Z*.26;return[X,Y,Z*.965+y*.26];});
 const sorted=faces.map((f,i)=>({f,i,z:f.reduce((v,j)=>v+transformed[j][2],0)/3})).sort((a,b)=>a.z-b.z);
 sorted.forEach(({f,i})=>{
 const [A,C,D]=f.map(j=>transformed[j]);const u=C.map((v,j)=>v-A[j]),v=D.map((v,j)=>v-A[j]);
 let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;n=n.map(v=>v/len);
 const light=Math.abs(n[0]*-.45+n[1]*.65+n[2]*.6);const l=36+light*39+Math.sin(i*8.31)*5;
 ctx.fillStyle=`hsl(38 14% ${l}%)`;ctx.strokeStyle=`hsl(38 14% ${l}%)`;ctx.lineWidth=.6;ctx.beginPath();
 f.forEach((j,k)=>{const p=transformed[j],x=360+p[0]*130,y=240-p[1]*123;k?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.closePath();ctx.fill();ctx.stroke();
 });
 ctx.restore();
 $('angle').value=String(Math.round(rock.angle));$('angleValue').textContent=Math.round(rock.angle)+'°';
}
function rockUI(){put($('rotate'),rock.playing?U.pauseRock:U.playRock);$('rotate').setAttribute('aria-pressed',String(rock.playing));$('rock').setAttribute('aria-label',Lab.L(U.canvas));}
function frame(time){
 if(rock.playing&&!document.hidden&&inView){if(rock.last&&time-rock.last<250)rock.angle=(rock.angle+(time-rock.last)*.009)%360;drawRock();}
 rock.last=time;rock.frame=requestAnimationFrame(frame);
}
let inView=true;
if(window.IntersectionObserver)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;rock.last=0;}).observe($('rock'));

Lab.ready(()=>{
 $('compare').onclick=()=>{stop();if(S.saved){S.order=S.saved;S.saved=null;}else{S.saved=S.order.slice();S.order=S.order.slice().reverse();}render();};
 $('reset').onclick=()=>{reset();render();};
 $('detach').onclick=()=>{if(S.selected!==null){stop();S.placed[S.selected]=null;S.message=U.removed;render();document.querySelector(`[data-reason="${S.selected}"]`)?.focus();}};
 $('replay').onclick=()=>{reset();S.playing=true;render();tick();};
 $('pause').onclick=()=>{S.playing=!S.playing;if(S.playing)tick();else clearTimeout(S.timer);renderRoute();};
 $('step').onclick=()=>{stop();next();};
 $('rotate').onclick=()=>{rock.playing=!rock.playing;rock.last=0;rockUI();};
 $('angle').oninput=()=>{rock.playing=false;rock.angle=Number($('angle').value);drawRock();rockUI();};
 $('rockReset').onclick=()=>{rock.angle=25;rock.playing=!reduced.matches;rock.last=0;drawRock();rockUI();};
 // Preview the turn while dragging; cancelling restores the entire starting state.
 let drag=null;
 const finishDrag=cancel=>{
  if(!drag)return;const previous=drag;drag=null;
  if(cancel){rock.angle=previous.angle;rock.playing=previous.playing;}
  rock.last=0;drawRock();rockUI();
  if($('rock').hasPointerCapture(previous.id))$('rock').releasePointerCapture(previous.id);
 };
 $('rock').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,angle:rock.angle,playing:rock.playing};
  rock.playing=false;rockUI();$('rock').setPointerCapture(e.pointerId);
 });
 $('rock').addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id){rock.angle=((drag.angle+(e.clientX-drag.x)*.6)%360+360)%360;drawRock();}});
 $('rock').addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)finishDrag(false);});
 $('rock').addEventListener('pointercancel',()=>finishDrag(true));
 $('rock').addEventListener('lostpointercapture',()=>finishDrag(true));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drag)finishDrag(true);});
 reduced.addEventListener('change',()=>{if(reduced.matches){rock.playing=false;rockUI();}});
 const photoFailed=()=>{$('samplePhoto').hidden=true;document.querySelector('.photo-fallback').hidden=false;};
 $('samplePhoto').addEventListener('error',photoFailed);
 if($('samplePhoto').complete&&!$('samplePhoto').naturalWidth)photoFailed();
 $('loadVideo').onclick=()=>{const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/kRlhlCWplqk';f.title=Lab.L(U.video);f.allow='fullscreen; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';$('videoHost').replaceChildren(f);$('loadVideo').disabled=true;put($('loadVideo'),U.loaded);};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finishDrag(true);rock.last=0;if(document.hidden&&S.playing){stop();renderRoute();}});
 window.addEventListener('blur',()=>finishDrag(true));
 render();renderRecords();drawRock();rockUI();requestAnimationFrame(frame);
 Lab.quiz($('quiz'),QUIZ,{count:8});
 $('quiz').querySelector('.feedback').setAttribute('role','status');
 // Keep the shared quiz usable when its selected button becomes disabled or hidden.
 $('quiz').addEventListener('click',e=>{
  if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus();
  else if(e.target.closest('.qnext'))($('quiz').querySelector('.opt')||$('quiz').querySelector('.qnext')).focus();
 });
 const markLive=()=>$('quiz').querySelectorAll('.qtext [data-noread]').forEach(el=>el.dataset.readLive='');
 markLive();new MutationObserver(markLive).observe($('quiz').querySelector('.qtext'),{childList:true,subtree:true});
});
Lab.onLang(()=>{
 render();renderRecords();rockUI();$('samplePhoto').alt=Lab.L(U.photo);const f=$('videoHost').querySelector('iframe');if(f)f.title=Lab.L(U.video);
});
// Register every alternate panel, step, reason, label and quiz explanation, in both languages.
Lab.readAll(()=>[
 ...fixed.map(o=>[Lab.L(o),Lab.lang]),
 ...Array.from(document.querySelectorAll('main [data-zh],header [data-zh]'))
 .filter(el=>!el.closest('[data-read-live],[data-noread]'))
 .map(el=>[Lab.lang==='zh'?el.dataset.zh:(el.dataset.en||el.textContent),Lab.lang]),
 ...Array.from(document.querySelectorAll('[data-zh-placeholder]'))
 .map(el=>[Lab.lang==='zh'?el.dataset.zhPlaceholder:(el.dataset.enPh||el.placeholder),Lab.lang])
]);
Lab.readAll(()=>[
 ...QUIZ.map(q=>[Lab.L(Lab.UI.wrong)+Lab.L(q.options[q.answer]),Lab.lang]),
 ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].map(o=>[Lab.L(o),Lab.lang])
]);
if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(fixed.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]));
})();
