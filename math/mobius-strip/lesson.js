/* Exhibit state, bilingual teaching copy, and accessible controls. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id), G=window.MobiusGeometry;
 const pool=[], B=(en,zh)=>{const p={en,zh};pool.push(p);return p;}, L=p=>Lab.L(p);
 const put=(id,p)=>{const el=typeof id==='string'?$(id):id;const s=L(p);if(el.dataset.mbText!==s){el.dataset.mbText=s;el.textContent=s;}};
 const PLAY=B('▶ Play','▶ 播放'), PAUSE=B('Ⅱ Pause','Ⅱ 暂停');
 const ORD=B('Two sides · two boundaries. Painting one side leaves the other unpainted.','两个面，两条边。涂完一个面，另一个面仍没有涂色。');
 const ODD=B('One side · one boundary. Continue through the seam to reach both former faces.','一个面，一条边。沿着接缝继续走，就能走过原来的正反两面。');
 const OPEN=B('The strip is open. Slide to “Joined” before tracing its surface.','纸条还没有粘合。先把制作过程推到“已粘合”，再描画纸面。');
 const STAGES=[B('Flat strip','平纸条'),B('Bending','弯曲'),B('Adding half twists','扭转'),B('Ends approaching','两端靠近'),B('Joined','已粘合')];
 const LEFT=B('At the start: a left handprint.','起点：左手图案。');
 const RIGHT=B('One lap: a right handprint, seen from the starting surface frame.','一圈后：沿起点纸面的方向看，成了右手图案。');
 const BACK=B('Two laps: the left handprint returns.','两圈后：左手图案复原。');
 const SAME=B('On the ordinary ring, every whole lap preserves the left handprint.','普通圆环上，每走完一圈，左手图案的方向都不变。');
 const TRAVEL=B('The handprint follows the local surface. Stop at one lap to compare thumbs.','手印跟着纸面走。停在一圈处，比较拇指方向。');
 const CUTWAIT=B('Follow the scissors through the seam','跟着剪刀走过接缝');
 const WAITREASON=B('Choose twists and a line. Start cutting, or move the replay slider. The result appears below when the cut finishes.','选好扭转次数和剪线。开始剪，或移动回放滑块。剪完后，下方会显示结果。');
 const EMPTY=B('No cuts recorded yet. Finish a cut to add it here.','还没有记录。完成一次剪纸，结果就会出现在这里。');
 const MID=B('Middle','中线'), THIRD=B('One third','三分之一');
 const CURRICULUM=B('Curriculum connections: PEP Grade 7, volume 1, geometric figures · CCSS 8.G.A.1','课程联系：人教七上“几何图形初步” · CCSS 8.G.A.1');
 const results=[
 {n:0,k:'middle',title:B('Two separate ordinary rings','两个分开的普通环'),
  detail:B('Each ring is as long as the original and half as wide. Each has two sides and no twist. There are four edges in all. The rings come apart freely (linking number 0).','每个环和原来一样长，宽度是原来的一半。每个都有两个面，没有扭转，一共四条边。两个环可以随便分开（缠绕数为 0）。'),
  why:[B('The untwisted seam joins each half to itself.','未扭转的接缝让每一半各自闭合。'),B('The old boundaries stay separate. The cut adds two boundaries, making four across two rings.','原来的两条边仍分开。剪口新增两条边，两个环合计四条。')]},
 {n:1,k:'middle',title:B('One long two-sided ring','一条双面的长带'),
  detail:B('The ring is twice as long as the original and half as wide. It now has two sides and two edges. Arrange it neatly and you can count four half twists. It has no knot.','这个环的长度是原来的两倍，宽度是原来的一半。它变成了两个面、两条边。整理好以后，可以数出四个半圈扭转。它没有打结。'),
  why:[B('The half twist swaps the two halves at the seam. Follow one half: it continues into the other.','半圈扭转让两半在接缝处交换。沿一半走，就会进入另一半。'),B('Both halves form one double-length band. The old boundary is one edge; the cut forms the other long edge.','两半连成一条双倍长带。原边是一条边；剪口连成另一条长边。')]},
 {n:2,k:'middle',title:B('Two linked two-sided rings','两个相扣的双面环'),
  detail:B('Each ring is as long as the original and half as wide, with two half twists. There are four edges in all. You cannot pull the rings apart without cutting one (linking number 1).','每个环和原来一样长，宽度是原来的一半，都有两个半圈扭转，一共四条边。不剪断其中一个，就没法把它们分开（缠绕数为 1）。'),
  why:[B('Two swaps bring each half back to itself. Each half therefore closes after one lap.','交换两次，每一半都回到自身。因此每一半走一圈就闭合。'),B('The full twist winds their paths around each other once. Opening the cut cannot separate the link.','一个整圈的扭转让两条路径相绕一次。拉开剪口也解不开相扣。')]},
 {n:3,k:'middle',title:B('One long band tied in a trefoil','一条打成三叶结的长带'),
  detail:B('The band is twice as long as the original and half as wide, with two sides and two edges. Arranged neatly, it has eight half twists. You cannot undo the knot without cutting the band.','这条带的长度是原来的两倍，宽度是原来的一半，有两个面、两条边。整理好以后，有八个半圈扭转。不剪断它，就解不开这个结。'),
  why:[B('Three swaps still exchange the halves. They join into one double-length band.','交换三次仍会把两半对调。它们连成一条双倍长带。'),B('Its centerline winds twice around the loop and three times around its tube: a trefoil knot. Turning it cannot undo that knot.','中线绕大环两周，绕管状区域三周，形成三叶结。转动它也不能解开这个结。')]},
 {n:0,k:'third',title:B('Two separate rings of unequal width','两个宽度不同的分离环'),
  detail:B('Both rings are as long as the original. One has a third of its width, the other two thirds. Each has two sides and no twist, with four edges in all. They come apart freely (linking number 0).','两个环都和原来一样长。一个的宽度是原来的三分之一，另一个是三分之二。每个都有两个面，没有扭转，一共四条边。它们可以随便分开（缠绕数为 0）。'),
  why:[B('The cut closes after one lap. It separates one narrow strip from one wide strip.','剪一圈就回到起点。一条窄带与一条宽带分开。'),B('The seam preserves each strip. The new edges cannot create a link in these untwisted paths.','接缝让两条带各自闭合。这两条未扭转的路径没有形成相扣。')]},
 {n:1,k:'third',title:B('A Möbius strip linked with a long ring','莫比乌斯带与长环相扣'),
  detail:B('The middle third is still a Möbius strip, as long as the original. The other ring is twice as long, with two sides and four half twists. Both are a third as wide as the original. There are three edges in all, and the two pieces cannot be pulled apart (linking number 1).','中间的三分之一仍然是莫比乌斯带，和原来一样长。另一个环的长度是原来的两倍，有两个面、四个半圈扭转。两条带的宽度都是原来的三分之一。一共三条边，两条带没法分开（缠绕数为 1）。'),
  why:[B('After one lap the scissors reach the other offset line. A second lap closes the cut.','剪一圈后，剪刀来到另一条偏线。再走一圈，剪线才闭合。'),B('The central third keeps its half twist. The two outer thirds join end to end and link it once.','中间三分之一保留半圈扭转。外侧两条三分之一首尾相接，与中带相绕一次。')]},
 {n:2,k:'third',title:B('Two unequal-width linked rings','两个宽度不同的相扣环'),
  detail:B('Both rings are as long as the original, with two half twists and two sides. One has a third of the original width, the other two thirds. There are four edges in all, and the rings cannot be pulled apart (linking number 1).','两个环都和原来一样长，都有两个半圈扭转和两个面。一个的宽度是原来的三分之一，另一个是三分之二。一共四条边，两个环没法分开（缠绕数为 1）。'),
  why:[B('Even twists bring the scissors back to the same offset line after one lap.','偶数次扭转让剪刀走一圈就回到同一条偏线。'),B('The two unequal strips each close. Their original full twist keeps their centerlines linked once.','宽窄两条带各自闭合。原来的整圈扭转让两条中线相绕一次。')]},
 {n:3,k:'third',title:B('A three-twist Möbius strip linked with a trefoil band','三扭莫比乌斯带与三叶结长带相扣'),
  detail:B('The middle third has one side and three half twists, and is as long as the original. The other band is twice as long, with two sides, and is tied in a trefoil knot. Arranged neatly, that band has eight half twists. There are three edges in all. The two pieces wind around each other three times (linking number 3).','中间的三分之一有一个面、三个半圈扭转，和原来一样长。另一条带的长度是原来的两倍，有两个面，还打成了三叶结；整理好以后，有八个半圈扭转。一共三条边，两条带互相绕了三次（缠绕数为 3）。'),
  why:[B('Odd twists carry the scissors to the other offset line. Two laps cut both lines.','奇数次扭转把剪刀送到另一条偏线。两圈剪过两条偏线。'),B('The central third stays one-sided. The joined outer thirds follow a trefoil path, winding three times around the central strip.','中间三分之一仍是单面带。外侧两条连成三叶结路径，与中带相绕三次。')]}
 ];
 const quiz=[
 [B('When does the ant regain its original face and orientation?','蚂蚁走几圈，才回到原来的纸面位置和朝向？'),[B('One lap','一圈'),B('Two laps','两圈'),B('Three laps','三圈')],1,B('One lap exchanges the former faces. A second exchange restores the start.','一圈交换原来的正反面。第二次交换使它复原。')],
 [B('Which choice gives a one-sided joined strip?','哪一种粘好的纸带只有一个面？'),[B('Zero half twists','零次半圈扭转'),B('Four half twists','四次半圈扭转'),B('Five half twists','五次半圈扭转')],2,B('Five is odd. An odd number of swaps joins top to bottom.','五是奇数。奇数次交换让正面接到反面。')],
 [B('A one-half-twist strip is cut down the middle. What remains?','扭半圈的带沿中线剪开，得到什么？'),[B('One longer two-sided band','一条更长的双面带'),B('Two separate rings','两个分开的环'),B('An open strip','一条不闭合的纸条')],0,B('The seam joins the two halves end to end. They form one band, twice as long as before.','接缝把两半首尾相接，形成一条带，长度是原来的两倍。')],
 [B('Why does the odd-twist one-third cut take two laps?','奇数扭转带在三分之一处剪，为什么要两圈？'),[B('The paper becomes thicker','纸变厚了'),B('The seam carries the cut to the opposite offset line','接缝把剪线接到另一侧偏线'),B('The scissors cross an edge','剪刀越过了边缘')],1,B('After one lap the scissors are a third of the way from the other edge. The second lap brings them back to where they started.','剪完一圈，剪刀到了离另一条边三分之一的地方。再剪一圈，才回到开始的地方。')],
 [B('Which middle cut produces a trefoil band?','沿中线剪哪条带，会得到三叶结长带？'),[B('Zero half twists','零个半圈'),B('One half twist','一个半圈'),B('Three half twists','三个半圈')],2,B('The two halves join into one long band. With three half twists, that band passes over and under itself and closes up as a trefoil knot.','两半接成一条长带。有三个半圈扭转时，这条长带上下穿绕，再首尾相接，就成了三叶结。')],
 [B('After one lap, the flat handprint is mirrored. What does this show?','平面手印走一圈成为镜像，说明什么？'),[B('The surface can reverse orientation','纸面能使定向反转'),B('The handprint crossed the boundary','手印越过了边缘'),B('Real fingers changed anatomy','真实手指改变了结构')],0,B('Transport on a non-orientable surface can reverse a flat pattern. The pattern never crosses the edge.','沿不可定向面移动，可以让平面图案反向。图案没有越过边。')],
 [B('A smooth ideal band is 3 cm wide. Which length clears the √3 limit?','平滑理想纸带宽 3 厘米。哪个长度超过 √3 界限？'),[B('5 cm','5 厘米'),B('5.1 cm','5.1 厘米'),B('5.3 cm','5.3 厘米')],2,B('3√3 is about 5.196 cm. Only 5.3 cm is greater. Actual tape and thickness can require more room.','3√3 约为 5.196 厘米。这里只有 5.3 厘米更大。胶带和厚度可能还需空间。')],
 [B('What remains after a one-third cut with three half twists?','三个半圈扭转的带，从三分之一处剪开后留下什么？'),[B('Three ordinary rings','三个普通环'),B('A one-sided central strip linked with a trefoil band','单面的中带，与三叶结长带相扣'),B('Two unlinked Möbius strips','两条互不相扣的莫比乌斯带')],1,B('The center keeps its three twists. The outer thirds join into a two-lap trefoil band. Their linking number has magnitude 3.','中间保留三个半圈扭转。外侧两条连成绕两圈的三叶结长带，缠绕数绝对值为 3。')]
 ].map(([q,options,answer,explain])=>({q,options,answer,explain}));
 // Shared quiz feedback and its controls are fixed text too; scores stay live.
 B('Correct!','答对了！');B('Next question','下一题');B('Play again','再来一轮');
 for(const q of quiz)B('Not quite. Answer: '+q.options[q.answer].en,'不对，正确答案：'+q.options[q.answer].zh);
 const S=window.MobiusState={hero:{lap:0,run:!matchMedia('(prefers-reduced-motion: reduce)').matches},
  make:{n:1,progress:1,paint:0,edge:0,painting:!matchMedia('(prefers-reduced-motion: reduce)').matches,tracing:false},cut:{n:1,kind:'middle',progress:0,spread:.9,run:!matchMedia('(prefers-reduced-motion: reduce)').matches},
  hand:{n:1,lap:0,run:!matchMedia('(prefers-reduced-motion: reduce)').matches},seen:new Set()};
 const selected=()=>results.find(x=>x.n===S.cut.n&&x.k===S.cut.kind);
 function notebook(){
   const host=$('seen');host.replaceChildren();
   if(!S.seen.size){const r=host.insertRow();const d=r.insertCell();d.colSpan=3;d.textContent=L(EMPTY);return;}
   for(const i of S.seen){const x=results[i],r=host.insertRow();r.insertCell().textContent=x.n+' · '+L(x.k==='middle'?MID:THIRD);r.insertCell().textContent=L(x.title);r.insertCell().textContent=G.components(x.n,x.k).reduce((a,c)=>a+c.edges,0);}
 }
 function fullTable(){const host=$('all-results');host.replaceChildren();for(const x of results){const r=host.insertRow();r.insertCell().textContent=x.n+' · '+L(x.k==='middle'?MID:THIRD);const d=r.insertCell();const b=document.createElement('b');b.textContent=L(x.title);d.append(b);const p=document.createElement('p');p.textContent=L(x.detail);d.append(p);r.insertCell().textContent=x.why.map(L).join(' ');}}
 function cutText(){const x=selected();put('cut-title',S.cut.progress>=1?x.title:CUTWAIT);const host=$('cut-reason');host.replaceChildren();const texts=S.cut.progress>=1?[x.detail,...x.why]:[WAITREASON];for(const t of texts){const p=document.createElement('p');p.textContent=L(t);host.append(p);}}
 function complete(){const index=results.indexOf(selected());if(!S.seen.has(index)){S.seen.add(index);notebook();}cutText();}
 let lastText=0;
 function refresh(){
   put('hero-play',S.hero.run?PAUSE:PLAY);put('hand-play',S.hand.run?PAUSE:PLAY);put('cut-pause',S.cut.run?PAUSE:PLAY);
   $('hero-read').textContent=Lab.lang==='zh'?`${S.hero.lap.toFixed(2)} 圈 · ${Math.floor(S.hero.lap)%2?'原 B 面':'原 A 面'}`:`${S.hero.lap.toFixed(2)} laps · former face ${Math.floor(S.hero.lap)%2?'B':'A'}`;
   $('hero-lap').value=S.hero.lap;
   const m=S.make,stage=m.progress===1?4:m.progress>.85?3:m.progress>.42?2:m.progress>0?1:0;
   put('make-read',STAGES[stage]);$('make-twist-read').textContent=String(m.n);
   put('make-result',m.progress<1?OPEN:m.n%2?ODD:ORD);
   $('paint').disabled=$('edge').disabled=m.progress<1;
   const coverage=m.paint/2*100;
   $('paint-result').textContent=Lab.lang==='zh'?`涂色：${coverage.toFixed(0)}% · 描边：${m.edge.toFixed(2)} 圈`:`Painted: ${coverage.toFixed(0)}% · edge traced: ${m.edge.toFixed(2)} laps`;
   const c=S.cut,cutPercent=Math.min(100,Math.round(c.progress/.74*100)),opening=Math.round(Math.max(0,(c.progress-.74)/.26)*100);
   $('cut-read').textContent=c.progress<.74?(Lab.lang==='zh'?`剪开 ${cutPercent}%`:`Cut ${cutPercent}%`):(Lab.lang==='zh'?`已剪完 · 张开剪口 ${opening}%`:`Cut complete · opening gaps ${opening}%`);
   $('cut-progress-read').textContent=Math.round(c.progress*100)+'%';
   $('cut-spread-read').textContent=Math.round(c.spread*100)+'%';
   $('cut-progress').value=c.progress*100;
   const h=S.hand;$('hand-read').textContent=h.lap.toFixed(2);
   $('hand-lap').value=h.lap;
   put('hand-result',h.n===0?SAME:h.lap===0?LEFT:Math.abs(h.lap-1)<1e-6?RIGHT:Math.abs(h.lap-2)<1e-6?BACK:TRAVEL);
   // Orthographic transverse projection: edge-on halfway between whole laps.
   // This inset uses the same transported transverse direction as the 3D hand.
   const transverse=Math.cos(h.n*Math.PI*h.lap)*.55;
   $('return-hand').setAttribute('transform',`translate(${163-8*transverse} 76) scale(${transverse} -.55)`);
 }
 function ratio(){const l=+$('length').value,w=+$('width').value,ratio=l/w,ok=ratio>Math.sqrt(3);
   $('length-read').textContent=l.toFixed(2);$('width-read').textContent=w.toFixed(1);
   $('ratio-paper').style.width=(l/12*260)+'px';$('ratio-paper').style.height=(w*24)+'px';$('ratio-paper').style.borderStyle=ok?'solid':'dashed';
   $('ratio-result').textContent=Lab.lang==='zh'?`${l.toFixed(2)} ÷ ${w.toFixed(1)} = ${ratio.toFixed(3)}。${ok?'超过界限：理想纸带可以存在。':'未超过界限：这些条件下不能做成。'}`:`${l.toFixed(2)} ÷ ${w.toFixed(1)} = ${ratio.toFixed(3)}. ${ok?'Above the limit: an ideal band can exist.':'At or below the limit: impossible under these assumptions.'}`;
 }
 function invalidate(){window.MobiusView?.invalidate();refresh();}
 function footerText(){const p=document.querySelector('.lab-footer>p');if(p)put(p,CURRICULUM);}
 Lab.ready(()=>{
   $('hero-play').onclick=()=>{S.hero.run=!S.hero.run;invalidate();};
   $('hero-one').onclick=()=>{S.hero.lap=1;S.hero.run=false;invalidate();};
   $('hero-reset').onclick=()=>{S.hero.lap=0;S.hero.run=true;window.MobiusView?.home('hero');invalidate();};
   $('hero-lap').oninput=e=>{S.hero.lap=+e.target.value;S.hero.run=false;invalidate();};
   for(const [id,key,scale] of [['make-progress','progress',100],['make-twist','n',1]])$(id).oninput=e=>{S.make[key]=+e.target.value/scale;Object.assign(S.make,{paint:0,edge:0,painting:false,tracing:false});invalidate();};
   $('paint').onclick=()=>{S.make.paint=0;S.make.painting=true;invalidate();};
   $('edge').onclick=()=>{S.make.edge=0;S.make.tracing=true;invalidate();};
   $('make-reset').onclick=()=>{Object.assign(S.make,{n:1,progress:0,paint:0,edge:0,painting:false,tracing:false});$('make-progress').value=0;$('make-twist').value=1;window.MobiusView?.home('make');invalidate();};
   for(const id of ['cut-twist','cut-kind'])$(id).onchange=()=>{Object.assign(S.cut,{n:+$('cut-twist').value,kind:$('cut-kind').value,progress:0,run:false});cutText();invalidate();};
   $('cut-go').onclick=()=>{S.cut.progress=0;S.cut.run=true;cutText();invalidate();};
   $('cut-pause').onclick=()=>{if(S.cut.progress>=1)S.cut.progress=0;S.cut.run=!S.cut.run;cutText();invalidate();};
   $('cut-reset').onclick=()=>{S.cut.progress=0;S.cut.run=false;S.cut.spread=.9;$('cut-spread').value=90;window.MobiusView?.home('cut');cutText();invalidate();};
   $('cut-progress').oninput=e=>{S.cut.progress=+e.target.value/100;S.cut.run=false;if(S.cut.progress>=1)complete();else cutText();invalidate();};
   $('cut-spread').oninput=e=>{S.cut.spread=+e.target.value/100;invalidate();};
   $('clear-seen').onclick=()=>{S.seen.clear();notebook();};
   $('hand-kind').onchange=e=>{S.hand.n=+e.target.value;S.hand.lap=0;invalidate();};
   $('hand-lap').oninput=e=>{S.hand.lap=+e.target.value;S.hand.run=false;invalidate();};
   $('hand-play').onclick=()=>{S.hand.run=!S.hand.run;invalidate();};
   $('hand-reset').onclick=()=>{S.hand.lap=0;S.hand.run=true;window.MobiusView?.home('hand');invalidate();};
   $('hand-one').onclick=()=>{S.hand.lap=1;S.hand.run=false;invalidate();};$('hand-two').onclick=()=>{S.hand.lap=2;S.hand.run=false;invalidate();};
   for(const id of ['length','width'])$(id).oninput=ratio;
   $('ratio-reset').onclick=()=>{$('length').value=6;$('width').value=3;ratio();};
   document.querySelectorAll('[data-home]').forEach(b=>b.onclick=()=>window.MobiusView?.home(b.dataset.home));
   Lab.quiz($('quiz'),quiz,{count:8});fullTable();notebook();cutText();ratio();refresh();footerText();
   // Fixed captions and control labels are not all covered by the shared block reader.
   const fixed=[...document.querySelectorAll('.mb-hero [data-zh], main [data-zh],.mb-number,.mb-year,.mb-formula,.mb-photos small,#ratio-paper span')].map(el=>({en:el.dataset.en??el.textContent,zh:el.dataset.zh??el.textContent}));
   Lab.readAll(()=>fixed.map(p=>[L(p),Lab.lang]));
   const liveQuiz=()=>{$('quiz').querySelectorAll('[data-noread]').forEach(el=>{el.removeAttribute('data-noread');el.setAttribute('data-read-live','');});};
   new MutationObserver(liveQuiz).observe($('quiz'),{childList:true,subtree:true});liveQuiz();
   // Dynamic fixed teaching copy: register the entire pool, never slider values.
   Lab.readAll(()=>pool.map(p=>[L(p),Lab.lang]));
   if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(pool.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]));
   import('./view.js').catch(e=>console.error('Möbius view:',e));
   matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){S.hero.run=S.hand.run=S.cut.run=S.make.painting=S.make.tracing=false;invalidate();}});
 });
 Lab.onLang(()=>{fullTable();notebook();cutText();ratio();refresh();footerText();document.querySelectorAll('.mb-stage').forEach(el=>el.setAttribute('aria-label',Lab.lang==='zh'?'可转动的纸带模型；方向键转动，Home 键复位':'Rotatable paper strip; arrow keys turn, Home resets'));document.querySelectorAll('[data-alt-zh]').forEach(el=>{el.dataset.enAlt??=el.alt;el.alt=Lab.lang==='zh'?el.dataset.altZh:el.dataset.enAlt;});window.MobiusView?.invalidate();});
 window.MobiusTick=(scene,dt)=>{
   let changed=false;
   if((scene==='hero'||scene==='hand')&&S[scene].run){const st=S[scene];st.lap+=dt/13;if(st.lap>2){st.lap=0;}changed=true;}
   if(scene==='make'){
     const st=S.make,lim=st.n%2?2:1;
     if(st.painting){st.paint=Math.min(lim,st.paint+dt/2.5);if(st.paint===lim)st.painting=false;changed=true;}
     if(st.tracing){st.edge=Math.min(lim,st.edge+dt/3);if(st.edge===lim)st.tracing=false;changed=true;}
   }
   if(scene==='cut'&&S.cut.run){S.cut.progress=Math.min(1,S.cut.progress+dt/8);if(S.cut.progress===1){S.cut.run=false;complete();}changed=true;}
   if(performance.now()-lastText>110){refresh();lastText=performance.now();}
   return changed;
 };
})();
