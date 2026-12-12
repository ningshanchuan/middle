(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const all=sel=>Array.from(document.querySelectorAll(sel));
 const words=[];
 const value=(en,zh)=>({en,zh});
 function pair(en,zh){const o=value(en,zh);words.push(o);return o}
 const put=(id,o)=>{
   const el=$(id),v=Lab.L(o);
   if(el.dataset.last!==v){
     el.textContent=v;el.dataset.last=v;
     el.dataset.readPara=JSON.stringify([v]);
   }
 };
 const press=(el,on)=>el.setAttribute('aria-pressed',String(on));
 // Slider readouts remain available to on-demand speech only.
 const leaves=[value('Open gap','中间敞开'),value('Sparse','稀疏'),value('Light cover','略有遮挡'),value('Leafy','茂密'),value('Dense','浓密')];
 const water=[value('Drained','排干'),value('Thin film','薄薄一层'),value('Shallow','较浅'),value('Midway','中等水深'),value('Deepest here','图中最深')];
 const play=pair('Play','播放'),pause=pair('Pause','暂停');
 const remove=pair('Remove fish','移走田鱼'),restore=pair('Bring fish back','放回田鱼');
 const refill=pair('Refill with fish','加水并放回鱼');
 const back=pair('Trace back','往回追踪'),forward=pair('Follow forward','顺着看');
 const paths=[
   {
     chain:pair('Rice leaves → shade → cooler water for fish','稻叶 → 遮阴 → 鱼身边的水更凉'),
     reverse:pair('Cooler water ← less sunlight ← rice leaves','水温较低 ← 阳光较少 ← 稻叶遮挡'),
     active:pair('Leaves intercept sunlight. Shaded water can heat up more slowly on a hot day.','稻叶挡住阳光。炎热的日子里，荫下的水可能升温更慢。'),
     history:pair('Follow the dot back from the carp. Look up for leaves that could have blocked the sunlight.','跟着光点从鱼背往上找。看看哪些稻叶可能挡住了阳光。'),
     title:pair('Rice can cool the water for carp.','稻叶遮阴，水温可能降低。'),
     evidence:pair('On hot days in 2007, researchers compared plots from noon to 2 p.m. Surface water was cooler with rice and fish than with fish alone.','2007 年夏天，研究人员选了些晴热的日子。他们在中午十二点到下午两点测水温。与只养鱼的田相比，稻鱼田的表层水温较低。'),
     limit:pair('A thermometer would tell us how cool the water was.','水温有多低，还得用温度计量。')
   },
   {
     chain:pair('Carp → fewer weeds → less competition for rice','田鱼取食 → 杂草减少 → 水稻面临的竞争减弱'),
     reverse:pair('Less competition ← fewer weeds ← feeding carp','竞争减弱 ← 杂草减少 ← 田鱼取食'),
     active:pair('Carp can nibble weeds or loosen them as they search the mud. The short plants show possible grazing over time.','田鱼会啃食杂草，也会在觅食时把草拱松。矮草表示一段时间后可能出现的变化。'),
     history:pair('Trace the dots back from rice to weeds, then to carp. Fish feeding here could explain the shorter weeds.','跟着光点从稻株往回看，经过杂草再找到鱼。杂草矮，可能是因为田鱼吃过草。'),
     title:pair('Carp can reduce weeds.','田鱼能减少杂草。'),
     evidence:pair('Researchers sampled five one-square-meter patches in each plot. They dried and weighed the parts of weeds growing above ground. These weighed less in rice plots with fish.','研究人员在每块试验田里选了五处，每处一平方米。他们把杂草的地上部分烘干、称重。稻鱼田里这些杂草的干重更小。'),
     limit:pair('We would need weed samples from both kinds of field.','还得在两种田里分别取杂草样本。'),
     label:pair('Carp ↑ fewer weeds','田鱼 ↑ 减少杂草')
   },
   {
     chain:pair('Fish waste → released nutrients → rice roots','鱼的排泄物 → 分解释放养分 → 稻根吸收'),
     reverse:pair('Rice roots ← available nutrients ← fish waste','稻根吸收 ← 可利用的养分 ← 鱼的排泄物'),
     active:pair('Tiny organisms break down fish waste. This releases nutrients containing nitrogen, an element rice needs to grow. Follow the dot to the roots that absorb them.','微生物分解鱼的排泄物，释放含氮的养分。氮是水稻生长需要的元素。顺着光点找到吸收养分的稻根。'),
     history:pair('Trace nitrogen back from a rice root. Some may come from fish waste. Soil and leftover feed can supply it too.','从稻根往回追踪氮的来源。有些氮可能来自鱼的排泄物。土壤和残留饲料也能提供氮。'),
     title:pair('Some nutrients can reach rice roots.','一部分养分能到达稻根。'),
     evidence:pair('Researchers compared rice–fish plots with and without added fish feed. They estimated that feed supplied about a third of the nitrogen in rice grain and straw. Some could come from fish waste. Uneaten feed releases nitrogen too.','研究人员比较了投喂和不投喂饲料的稻鱼田。据估算，稻谷和稻草中约三分之一的氮来自饲料。其中一部分可能来自鱼的排泄物。残留的饲料也能释放氮。'),
     limit:pair('A photo cannot follow nitrogen into a root.','照片追踪不到氮怎样进入稻根。'),
     label:pair('Carp ↑ nutrients for rice','田鱼 ↑ 提供养分')
   }
 ];
 const dry=pair('No standing water remains here. Fish cannot swim through this patch.','这里没有积水，田鱼游不进来。');
 const film=pair('Only a film of water remains. The carp cannot swim here, so the fish links fade.','田里只剩一层薄水。鱼游不进来，和鱼有关的箭头就变淡了。');
 const missing=pair('With the carp removed, all three rice–fish links are on hold.','移走田鱼后，三条稻鱼联系都中断了。');
 const open=pair('The carp still has room to swim. Only the shade link has faded.','田鱼还能游动。只有遮阴这条联系中断了。');
 const noShade=pair('The gap between plants is open to sunlight.','稻丛中间敞开，阳光能照进来。');
 const stillShade=pair('Rice still casts shade on the water. Without fish, the shade cannot benefit a carp here.','稻叶依旧在水面投下影子。这里没有鱼来乘凉。');
 const noWeeds=pair('The taller weeds show what might grow without grazing. Other animals could still eat some.','高一些的草表示田鱼不来啃食时的可能情形。其他动物也可能吃草。');
 const noWaste=pair('The fish waste route is missing. The rice can still get nutrients from soil.','来自鱼的这条养分路径断了。稻根仍然能从土壤中吸收养分。');
 const liveCover=pair('More leaves widen the shadows. Watch them cross the carp’s back.','稻叶越密，阴影越宽。看看影子怎样掠过鱼背。');
 const swim=pair('There is room to swim here. Try lowering the water one step at a time.','这里有游动的空间。试试把水位一格格调低。');
 const levels=pair('The carp has less room above the mud. The arrows show links that can still work.','泥面上方的游动空间变小了。清晰的箭头表示联系仍可能存在。');
 const album=[
   {
     src:'longxian.jpg',credit:$('credit').href,point:[54,73],
     observed:pair('Low, curved banks divide patches of water below wooded hills.','山坡上林木茂密，山脚下弯弯的田埂隔开一块块积水。'),
     detail:pair('Follow the narrow ridge as it bends. This raised strip of earth is a field bank. It helps hold water on each step of the slope.','沿着细细的土埂看它怎样转弯。田边垒高的土带叫田埂。山坡上一层层的田靠它蓄水。'),
     pin:pair('The paddy photo shows where water collects.','水田照能看出水积在哪里。')
   },
   {
     src:'carp.jpg',credit:'https://commons.wikimedia.org/wiki/File:%E7%93%AF%E6%B1%9F%E5%BD%A9%E9%B2%A4%EF%BC%88%E7%94%B0%E9%B1%BC%EF%BC%89%EF%BC%8C%E6%91%84%E4%BA%8E%E9%9D%92%E7%94%B0%E5%8E%BF%E6%88%BF%E5%B1%B1%E4%B9%A1%E9%BE%99%E7%8E%B0%E6%9D%91.jpg',point:[55,51],
     observed:pair('Orange Oujiang carp gather in the water along a grassy edge.','橙红色的瓯江彩鲤聚在长着草的水边。'),
     detail:pair('Look for the fins among the orange backs. Local people call these carp field fish. The two photos were taken in the same village, possibly in different waters.','在橙红色的鱼背之间找找鱼鳍。当地人把这种鲤鱼叫田鱼。两张照片摄于同一村庄，水域可能不同。'),
     pin:pair('The carp photo shows the fish beside grass.','田鱼照能看出鱼靠近水边的草。')
   }
 ];
 const zoomOut=pair('Full photo','看全图'),zoomIn=pair('Zoom in','放大细节');
 const none=pair('Choose a photo to save a clue here. Tap its button again to unpin it.','选张照片，把线索贴在这里。再点一次就能取下。');
 const notebookDone=pair('★ All three links have a photo.','★ 三条线索都配上了照片。');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const pond=PaddyScene($('pond')),drawing=PaddyScene($('drawing'));
 let state,playing,time,frame,last,visible=true;
 let photo=0,zoom=false,note=0,up=1,pins=[null,null,null];
 function draw(){pond(state,time)}
 function sketch(){drawing({leaf:3,water:4,fish:true,route:up,highlight:note},0,true)}
 function tick(now){
   if(last!=null)time+=Math.min(.06,(now-last)/1000);
   last=now; draw(); frame=requestAnimationFrame(tick);
 }
 function schedule(){
   cancelAnimationFrame(frame);last=null;
   if(playing&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
   put('run',playing?pause:play);
 }
 function reset(auto){
   time=0;playing=auto;
   state={leaf:3,water:4,withFish:true,route:0,reverse:false};
   $('leaves').value=3;$('water').value=4;
   up=1;chooseNote(0);update();schedule();
 }
 function update(){
   const s=state;
   s.fish=s.withFish&&s.water>=2;
   const p=paths[s.route],active=s.fish&&(s.route!==0||s.leaf>0);
   put('compare',s.water<2?refill:s.withFish?remove:restore);
   put('reverse',s.reverse?forward:back);
   put('foliage',leaves[s.leaf]);put('depth',water[s.water]);
   $('leaves').setAttribute('aria-valuetext',Lab.L(leaves[s.leaf]));
   $('water').setAttribute('aria-valuetext',Lab.L(water[s.water]));
   all('[data-route]').forEach(b=>press(b,s.route===+b.dataset.route));
   put('watch',!s.water?dryView:!s.fish?emptyView:!s.leaf?gapView:waterView);
   put('chain',s.reverse?p.reverse:p.chain);
   $('chain').classList.toggle('inactive',!active);
   $('count').textContent=(s.fish?(s.leaf?3:2):0)+' / 3';
   let effect=s.reverse?p.history:p.active;
   if(!active)effect=s.route===0?(s.water===0||!s.leaf?noShade:stillShade):s.route===1?noWeeds:noWaste;
   if(!s.water&&s.leaf&&s.route===0)effect=bareSoil;
   put('effect',effect);
   put('condition',s.water===0?dry:s.water===1?film:!s.withFish?missing:
     !s.leaf?open:s.water===2?levels:s.route===0?liveCover:swim);
   put('run',playing?pause:play);draw();
 }
 const bareSoil=pair('The leaves now shade bare mud. There is no pool to cool.','现在稻叶只给泥地遮阴。这里已经没有水了。');
 const dryView=pair('Look at the exposed mud and roots. Raise the water to bring the pool back.','看看露出的泥地和稻根。调高水位，让水漫过泥面。');
 const emptyView=pair('Look for taller weeds without fish. The underwater view is enlarged.','看看没有鱼的稻田剖面。杂草更高了。图中放大了水下部分。');
 const gapView=pair('Sunlight reaches the carp. Slide the leaves back to restore the shadows.','阳光照进稻丛之间的空隙。拨动稻叶滑块，让阴影再出现。');
 function showPhoto(){
   const a=album[photo],el=$('photo');
   if(el.getAttribute('src')!==base+a.src)el.src=base+a.src;
   el.alt=Lab.L(a.observed);
   $('credit').href=a.credit;
   const [x,y]=a.point;
   el.style.transformOrigin=x+'% '+y+'%';
   $('mark').style.left=x+'%';$('mark').style.top=y+'%';
   el.parentNode.classList.toggle('close',zoom);
   put('zoom',zoom?zoomOut:zoomIn);
   put('observed',a.observed);put('detail',a.detail);
   all('[data-photo]').forEach(b=>press(b,+b.dataset.photo===photo));
 }
 const base='qingtian-rice-fish-field/';
 function chooseNote(i){note=i;if(i!==0)up=i;showNotes()}
 function showNotes(){
   const p=paths[note],pinned=pins[note];
   put('keep',pinLabels[note]);
   put('up',paths[up].label);put('inference',p.title);put('study',p.evidence);
   $('down').classList.toggle('lit',note===0);
   $('up').classList.toggle('lit',note!==0);
   all('[data-note]').forEach(b=>{
     const n=+b.dataset.note,id=pins[n];
     press(b,n===note);b.classList.toggle('pinned',id!=null);
     if(id==null)delete b.dataset.picture;
     else b.dataset.picture=String(id);
     b.setAttribute('aria-label',[Lab.L(routeName[n]),id==null?'':Lab.L(album[id].pin)].join(' ').trim());
   });
   all('[data-pin]').forEach(b=>press(b,+b.dataset.pin===pinned));
   const status=pinned==null?[none]:[album[pinned].pin,p.limit];
   if(!pins.includes(null))status.push(notebookDone);
   const el=$('pinText');el.replaceChildren(...status.map(o=>{
     const s=document.createElement('span');s.textContent=Lab.L(o);s.dataset.readPara=JSON.stringify([Lab.L(o)]);return s
   }));
   sketch();
 }
 const routeName=all('[data-route]').map(b=>pair(b.textContent,b.dataset.zh));
 const pinLabels=[
   pair('Pin this photo to shade','给稻荫这条线索贴上这张照片'),
   pair('Pin this photo to weeds','给杂草这条线索贴上这张照片'),
   pair('Pin this photo to nutrients','给养分这条线索贴上这张照片')
 ];
 const heading=pair('Paddy cutaway','稻田剖面');
 const waterView=pair($('watch').textContent,$('watch').dataset.zh);
 $('watch').removeAttribute('data-zh');
 const staticItems=all('header [data-zh],main [data-zh]').map(el=>[el,pair(el.dataset.en||el.textContent,el.dataset.zh)]);
 function render(){
   document.title=document.querySelector('h1').textContent+' · '+Lab.L(Lab.UI.home);
   staticItems.forEach(([el,o])=>{el.dataset.readPara=JSON.stringify([Lab.L(o)])});
   $('paddy').setAttribute('aria-label',Lab.L(heading));
   update();showPhoto();showNotes();
 }
 $('run').onclick=()=>{playing=!playing;schedule()};
 $('reset').onclick=()=>reset(!motion.matches);
 $('replay').onclick=()=>reset(true);
 $('compare').onclick=()=>{
   if(state.water<2){state.water=4;$('water').value=4;state.withFish=true}
   else state.withFish=!state.withFish;
   update();
 };
 $('reverse').onclick=()=>{state.reverse=!state.reverse;update()};
 for(const [id,key] of [['water','water'],['leaves','leaf']]){
   const el=$(id);let drag=null;
   function cancel(){
     if(!drag)return;
     state[key]=drag.before;el.value=drag.before;drag=null;update();
   }
   el.onpointerdown=e=>{
     if(e.button!==0||drag)return;
     drag={id:e.pointerId,before:state[key]};
   };
   window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null},true);
   window.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancel()},true);
   window.addEventListener('blur',cancel);
   el.oninput=()=>{if(state[key]!==+el.value){state[key]=+el.value;update()}};
 }
 all('[data-route]').forEach(b=>b.onclick=()=>{state.route=+b.dataset.route;chooseNote(state.route);update()});
 all('[data-photo]').forEach(b=>b.onclick=()=>{photo=+b.dataset.photo;zoom=false;showPhoto()});
 $('zoom').onclick=()=>{zoom=!zoom;showPhoto()};
 $('toPhoto').onclick=()=>{
   photo=state.route===0?0:1;zoom=false;showPhoto();chooseNote(state.route);
   const exhibit=document.querySelector('.exhibit.lab-fs-active');
   if(exhibit){
     if(document.fullscreenElement||document.webkitFullscreenElement){
       const go=()=>$('photos').scrollIntoView();
       document.addEventListener('fullscreenchange',go,{once:true});
     }
     LabFS.toggle(exhibit);
   }
 };
 $('keep').onclick=()=>{pins[note]=photo;showNotes()};
 all('[data-note]').forEach(b=>b.onclick=()=>chooseNote(+b.dataset.note));
 all('[data-pin]').forEach(b=>b.onclick=()=>{
   const id=+b.dataset.pin;pins[note]=pins[note]===id?null:id;showNotes();
 });
 $('clear').onclick=()=>{pins.fill(null);showNotes()};
 $('again').onclick=()=>{state.route=note;update()};
 motion.addEventListener('change',()=>{if(motion.matches){playing=false;schedule()}});
 document.addEventListener('visibilitychange',schedule);

 const quiz=[
   [pair('Where is Longxian Village in this lesson?','本课的龙现村在哪里？'),
    pair('Qingtian County in southern Zhejiang','浙江省南部的青田县'),
    pair('Northern Zhejiang near Hangzhou','浙江北部的杭州附近'),
    pair('The dry interior of northwest China','中国西北部干旱的内陆'),
    pair('Qingtian is in Lishui, south of Hangzhou in southeast China.','青田县属于丽水市，在杭州以南，地处中国东南部。')],
   [pair('Why do low banks matter on a rainy hillside?','山坡上雨水不少，为什么还要筑田埂？'),
    pair('They hold water on level steps.','让一层层平整的田块蓄住水。'),
    pair('They make every field drain immediately.','让每块田都立刻排干。'),
    pair('They bring more rain to the hillside.','让山坡上的降雨增多。'),
    pair('Rain can run downhill. A raised edge helps keep a paddy flooded between rains.','雨水会顺坡流走。田边垒高了，两场雨之间也能存住水。')],
   [pair('How can rice leaves help carp on a sunny afternoon?','晴朗的午后，稻叶能怎样帮助田鱼？'),
    pair('They block some sunlight and slow water warming.','遮住部分阳光，让水升温慢一些。'),
    pair('They make the water deeper by casting shadows.','投下影子，让水变深。'),
    pair('They keep all sunlight out of the field.','让阳光完全照不到稻田。'),
    pair('The canopy can shade part of the fish habitat. Shaded water receives less direct sunlight.','冠层能给鱼的部分栖息地遮阴。荫下的水受到的阳光直射较少。')],
   [pair('Which pair describes two ways carp can help rice?','哪一组说的是田鱼帮助水稻的两种方式？'),
    pair('Disturb weeds and return nutrients through waste','拱动杂草，通过排泄物归还养分'),
    pair('Raise field banks and guide rain into the paddy','垒高田埂，把雨水引进田里'),
    pair('Shade the leaves and prevent all water loss','给稻叶遮阴，阻止所有水分流失'),
    pair('Feeding can reduce competition. As waste breaks down, it can release nutrients for roots.','田鱼取食能减弱竞争。排泄物分解后能释放养分，供稻根吸收。')],
   [pair('Which example completes a feedback loop?','哪一项形成了反馈？'),
    pair('Rice shelters carp. Carp reduce weeds, helping rice grow.','稻为鱼遮阴，鱼又能除草，帮助稻生长。'),
    pair('Rain falls and water flows downhill.','雨落下来，水往坡下流。'),
    pair('Farmers harvest grain and carry it home.','农民收割稻谷，运回家里。'),
    pair('Follow the effect back to the start. Here the rice can benefit from the fish it shelters.','顺着影响走一圈又回到起点。水稻为鱼遮阴，自己也可能受益。')],
   [pair('Only a thin film of water remains. What can no longer happen in the model?','田里只剩一层薄水。模型里哪种现象会消失？'),
    pair('Fish swim among rice stems and graze.','田鱼在稻株间游动吃草。'),
    pair('Leaves block sunlight.','稻叶遮挡阳光。'),
    pair('Banks separate neighboring fields.','田埂隔开相邻的田块。'),
    pair('Fish need enough water to move. The model gives them no deeper refuge.','鱼游动需要足够的水。这个模型没有能让鱼躲进去的深沟。')],
   [pair('How could you test the effect of fish on weeds?','怎样检验田鱼对杂草的影响？'),
    pair('Compare weed mass in similar rice plots with and without fish.','选条件相近的稻田，比较有鱼和无鱼时杂草的重量。'),
    pair('Count the fish in one photograph.','数一张照片里的鱼。'),
    pair('Compare a dry hillside with a flooded rice field.','比较干燥山坡和蓄水稻田。'),
    pair('Keep the rice and water conditions similar. Change the presence of fish and measure weeds.','让水稻和水分条件尽量相同。改变有没有鱼这个条件，再测量杂草。')],
   [pair('Which statement fits the six-year farm survey?','哪种说法符合六年的农田调查？'),
    pair('Rice yields were steadier with fish, with no clear difference in average yield.','稻鱼田水稻单产更稳定，平均单产没有明显差别。'),
    pair('Every rice–fish field produced twice as much grain.','每块稻鱼田的稻谷都增产一倍。'),
    pair('A single photo proved that rice yields rose.','一张照片就证明水稻单产提高了。'),
    pair('A steadier yield changes less between years. That alone does not mean a higher average.','单产更稳定，表示各年之间的波动较小。仅凭这一点，不能说平均单产更高。')]
 ].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
 Lab.quiz($('questions'),quiz);
 const qtext=$('questions').querySelector('.qtext');
 qtext.tabIndex=-1;
 const progress=document.createElement('small');
 qtext.before(progress);
 $('questions').querySelector('.feedback').setAttribute('role','status');
 $('questions').querySelector('.explain').setAttribute('aria-live','polite');
 $('questions').addEventListener('click',e=>{
   if(e.target.closest('.qnext'))qtext.focus();
   else if(e.target.closest('.opt'))$('questions').querySelector('.qnext').focus({preventScroll:true});
 });
 function readQuiz(){
   // Keep shuffled question numbers separate from the question recording.
   const counter=qtext.querySelector('small[data-noread]');
   if(counter)counter.hidden=true;
   const label=counter?.textContent||'';
   if(progress.textContent!==label){
     progress.textContent=label;
     progress.dataset.readPara=JSON.stringify(label?[label]:[]);
   }
   const score=qtext.querySelector('span[data-noread],span[data-score]');
   if(score&&!score.hasAttribute('data-score')){
     score.removeAttribute('data-noread');score.dataset.score='';
     score.textContent=score.textContent.replace(/^🎉\s*/,'');
   }
   if(score)qtext.dataset.readPara=JSON.stringify([score.textContent]);
   else delete qtext.dataset.readPara;
   all('#questions .feedback,#questions .qnext').forEach(el=>{
     const text=Lab.mixText(el);
     el.dataset.readPara=JSON.stringify(text?[text]:[]);
   });
 }
 new MutationObserver(readQuiz).observe($('questions'),{subtree:true,childList:true});
 readQuiz();
 // Include panels even when hidden and all branches even when never selected.
 const ui=Lab.UI;
 const clips=()=>words.concat([ui.right,ui.nextQ,ui.again]).map(o=>[Lab.L(o),Lab.lang]);
 Lab.readAll(clips);
 if(window.Lab&&Lab.collectAll&&Lab.registerPool){
   Lab.registerPool(()=>quiz.flatMap(({q,options,explain},i)=>[
     ...[q,...options,explain].map(o=>[Lab.L(o),Lab.lang]),
     [Lab.L(ui.wrong)+Lab.L(options[0]),Lab.lang],
     [Lab.fmt(ui.q,{n:i+1,t:quiz.length}),Lab.lang]
   ]).concat(Array.from({length:quiz.length+1},(_,s)=>[Lab.fmt(ui.done,{s,t:quiz.length}).replace(/^🎉\s*/,''),Lab.lang])));
 }
 reset(!motion.matches);
 Lab.onLang(render);
 const sizeObserver=new ResizeObserver(()=>{draw();sketch()});
 sizeObserver.observe($('pond'));sizeObserver.observe($('drawing'));
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()}).observe($('pond'));
})();
