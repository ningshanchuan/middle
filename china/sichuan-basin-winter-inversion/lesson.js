/* All trajectories are illustrative. The two satellite dates are independent observations. */
(() => {
  'use strict';
  const B = (en, zh) => ({en, zh});
  const $ = id => document.getElementById(id);
  const words = {
    pause:B('Pause','暂停'), play:B('Play','播放'), replay:B('Replay release','重放释放过程'),
    full:B('Show full scene','看完整图像'), detail:B('Show detail','看局部细节'),
    inverse:B('Warmer air lies above the floor','盆底上方的空气更暖'),
    flat:B('The lowest layer has equal temperatures','最低一层的气温相同'),
    normal:B('Temperature falls with height','气温随高度升高而降低'),
    inverseWhy:B('The lowest 400 m has an inversion. The model reduces vertical movement as cooling increases.','最低的 400 米出现逆温。降温越多，模型中空气的竖直运动幅度越小。'),
    flatWhy:B('Floor air and air at 400 m are equally warm. This is an isothermal layer. It still resists vertical mixing.','盆底与上方 400 米处的气温相同，称为等温层。这一层仍会抑制上下混合。'),
    normalWhy:B('The lowest 400 m has no inversion. Cooling still reduces vertical movement in this simplified model.','最低的 400 米没有逆温。在这个简化模型中，降温仍会减小竖直运动幅度。'),
    uncooledWhy:B('No cooling is applied. The lowest 400 m has no inversion. Solid dots and uncooled rings follow identical paths.','当前没有降温。最低的 400 米没有逆温。实心点与降温前的空心点沿相同路径运动。'),
    cancelled:B('Adjustment cancelled. Previous settings restored.','已取消调节，恢复原来的设置。'),
    cloudAlt:B('White low clouds fill the Sichuan Basin and reach into surrounding valleys, 9 December 2008.','2008 年 12 月 9 日，白色低云铺在四川盆地内，并伸进周围的山谷。'),
    hazeAlt:B('Gray haze obscures the Sichuan Basin; ridges remain visible in the northeast, 31 January 2023.','2023 年 1 月 31 日，灰白色的霾遮住四川盆地，东北部仍露出几道山脊。')
  };
  const questions = [
    {q:B('Which description fits a basin?','哪种描述符合盆地的地形特点？'), options:[B('Low ground surrounded by higher land','四周地势较高，中间较低'),B('A mountain summit','山的顶部'),B('A level surface higher than nearby land','高于周围地面的平坦高地')],answer:0,explain:B('The basin floor is lower than its surrounding rim. Hills can still occur inside it.','盆底比周围的盆缘低。盆地内部也可以有丘陵。')},
    {q:B('Which temperature pair shows an inversion?','哪一组气温表明有逆温？'),options:[B('Floor: 4°C; 400 m above: 8°C','盆底 4°C；上方 400 米处 8°C'),B('Floor: 12°C; 400 m above: 8°C','盆底 12°C；上方 400 米处 8°C'),B('Floor: 8°C; 400 m above: 8°C','盆底 8°C；上方 400 米处 8°C')],answer:0,explain:B('An inversion has increasing temperature with height within a layer. Equal temperatures form an isothermal layer.','逆温层内，气温随高度升高而升高。上下气温相同则是等温层。')},
    {q:B('What can help cold air collect on a winter night?','冬夜，什么条件有利于冷空气聚在盆底？'),options:[B('Ground cooling and weak winds','地面降温，风力较弱'),B('Strong sunshine warming the ground','强烈阳光使地面升温'),B('Mountains creating pollutants','山地自行产生污染物')],answer:0,explain:B('The ground loses heat and cools nearby air. Cold air can drain downhill into the basin.','地面散失热量，使附近的空气变冷。山坡上的冷空气也能沿坡流入盆地。')},
    {q:B('Why can an inversion favor pollution buildup?','逆温为什么可能使污染物积聚？'),options:[B('It reduces vertical mixing of air','它使上下层空气的混合减弱'),B('It creates vehicle exhaust','它产生汽车尾气'),B('It removes all horizontal winds','它使水平方向完全没有风')],answer:0,explain:B('Pollutants come from emissions. Weak mixing can keep more of them near the ground. Winds also matter.','污染物来自排放。混合减弱时，它们更容易留在近地面。风也会影响污染物扩散。')},
    {q:B('What do the model’s glowing dots represent?','模型里的亮点表示什么？'),options:[B('Markers carried by moving air','随空气运动的标记点'),B('A measured number of PM₂.₅ particles','实测的 PM₂.₅ 颗粒数量'),B('Water droplets falling as rain','正在降落的雨滴')],answer:0,explain:B('The markers trace illustrative air movement. Their counts are not measurements of pollution or cloud droplets.','标记点用来展示空气运动。它们的数量不代表污染物或云滴的实测数量。')},
    {q:B('What can the 2008 satellite image directly show?','2008 年的卫星图能直接显示什么？'),options:[B('The visible shape of the low cloud layer','低云层可见的形状'),B('The exact air temperature beneath it','云下空气的准确温度'),B('The same weather event as the 2023 image','与 2023 年图像相同的一次天气过程')],answer:0,explain:B('Cloud edges and textures are visible. A temperature profile needs measurements at different heights.','图上可以看到云的边缘和纹理。要得到气温剖面，需要测量不同高度的气温。')},
    {q:B('Which statement about clouds and haze is supported?','关于低云和霾，哪种说法有依据？'),options:[B('Clouds contain droplets or ice; haze involves tiny particles','云中有水滴或冰晶；霾与微小颗粒有关'),B('Every white satellite patch is pollution','卫星图上所有白色区域都是污染'),B('Clouds and haze cannot occur together','低云和霾不可能同时出现')],answer:0,explain:B('Clouds and haze need different labels. They may occur together; color alone cannot identify everything.','低云和霾需要分别标注。两者可以同时出现，只凭颜色不能判断所有现象。')},
    {q:B('Which extra measurement would best test for an inversion?','哪项补充测量最能帮助判断有没有逆温？'),options:[B('Air temperatures at several heights near the same place and time','同一地点附近、同一时段不同高度的气温'),B('A second photo from a different year','另一年份的照片'),B('The number of buildings on a map','地图上建筑物的数量')],answer:0,explain:B('A radiosonde measures air temperature as it rises. Comparing heights reveals warmer layers above colder ones.','探空仪上升时可测量沿途气温。对照不同高度，就能判断冷空气上方是否有暖空气。')}
  ];
  Lab.ready(() => {
    const scene = basinScene($('mountains'), $('plot'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const state = {cool:8, t:0, overlay:false, playing:!reduced.matches, view:'cloud'};
    let last=0, frame=0, intro=0, inView=true;
    const text = o => Lab.L(o);
    const written=new WeakMap();
    function write(id,value){
      const el=$(id);
      if(written.get(el)!==value){el.textContent=value;written.set(el,value);}
    }
    function setView(view) {
      state.view=view; $('display').dataset.view=view;
      if(view!=='model' && frame){cancelAnimationFrame(frame);frame=0;}
      document.querySelectorAll('[data-view]').forEach(el => {
        if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(el.dataset.view===view));
      });
      document.querySelectorAll('[data-for]').forEach(el => el.hidden=el.dataset.for!==view);
      scene.resize(); paint();
    }
    function stopIntro(){clearTimeout(intro);intro=0;}
    function paint(){
      scene.resize();
      const [n,ref]=scene.draw(state.cool,state.t,state.overlay);
      scene.plot(state.cool);
      $('cool').value=state.cool; $('time').value=Math.round(state.t*100);
      write('degrees',state.cool+'°C');
      write('base',(12-state.cool)+'°C');write('top','8°C');
      write('count',n+' / 60');write('ref',ref+' / 60');
      write('progress',Math.round(state.t*100)+'%');
      $('cool').setAttribute('aria-valuetext',Lab.lang==='zh'?'降温 '+state.cool+' 摄氏度':'Cooling by '+state.cool+' degrees Celsius');
      $('time').setAttribute('aria-valuetext',Math.round(state.t*100)+(Lab.lang==='zh'?'%，示意进度':' percent, illustrative progress'));
      const active=state.playing && state.view==='model';
      write('play',text(active?words.pause:state.t>=1?words.replay:words.play));
      $('play').setAttribute('aria-pressed',String(active));
      $('ghost').setAttribute('aria-pressed',String(state.overlay));
      const key=state.cool>4?'inverse':state.cool===4?'flat':'normal';
      write('state',text(words[key]));write('reason',text(state.cool===0?words.uncooledWhy:words[key+'Why']));
      document.querySelectorAll('[data-cool]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.cool===state.cool)));
    }
    function tick(now){
      frame=0;
      if(state.playing && inView && !document.hidden && state.view==='model'){
        state.t=Math.min(1,state.t+Math.min((now-last)/1000,.05)/16);
        if(state.t>=1)state.playing=false;
        paint();
      }
      last=now;
      if(state.playing && inView && !document.hidden && state.view==='model')frame=requestAnimationFrame(tick);
    }
    function schedule(){
      if(!frame && state.playing && inView && !document.hidden && state.view==='model'){
        last=performance.now(); frame=requestAnimationFrame(tick);
      }
    }
    function model(){stopIntro();setView('model');}
    function startIntro(){
      stopIntro();
      if(!reduced.matches)intro=setTimeout(()=>{setView('model');schedule();},2800);
    }
    document.querySelectorAll('button[data-view]').forEach(b=>b.onclick=()=>{
      stopIntro();setView(b.dataset.view);schedule();
    });
    $('cool').oninput=()=>{state.cool=+$('cool').value;model();schedule();};
    document.querySelectorAll('[data-cool]').forEach(b=>b.onclick=()=>{state.cool=+b.dataset.cool;model();schedule();});
    $('ghost').onclick=()=>{state.overlay=!state.overlay;model();schedule();};
    $('release').onclick=()=>{state.t=0;state.playing=!reduced.matches;model();paint();schedule();};
    $('play').onclick=()=>{state.playing=state.view!=='model'||!state.playing;if(state.t>=1){state.t=0;state.playing=true;}model();paint();schedule();};
    $('time').oninput=()=>{state.playing=false;state.t=+$('time').value/100;model();paint();};
    $('reset').onclick=()=>{
      stopIntro();state.cool=8;state.t=0;state.overlay=false;state.playing=!reduced.matches;
      setView('cloud');startIntro();
    };
    document.querySelectorAll('[data-lens]').forEach(b=>b.onclick=()=>{
      const lens=$(b.dataset.lens);lens.classList.toggle('wide');
      b.setAttribute('aria-pressed',String(!lens.classList.contains('wide')));
      b.textContent=text(lens.classList.contains('wide')?words.detail:words.full);
    });
    function balloon(){
      const z=+$('height').value, temp=z<=300?2+z/100:5-(z-300)/150, y=239-190*z/600;
      $('sonde').setAttribute('transform','translate(204 '+y+')');
      $('thread').setAttribute('d','M204 239V'+y);
      const unit=Lab.lang==='zh'?' 米':' m';
      $('alt').textContent=z+unit;
      const readout=document.querySelector('.sondeValue');readout.style.top=(y/274*100)+'%';
      readout.textContent=z+unit+' · '+temp.toFixed(1)+'°C';
      $('height').setAttribute('aria-valuetext',z+unit+'，'+temp.toFixed(1)+(Lab.lang==='zh'?' 摄氏度':' degrees Celsius'));
      document.querySelectorAll('[data-height]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.height===z)));
    }
    $('height').oninput=balloon;
    document.querySelectorAll('[data-height]').forEach(b=>b.onclick=()=>{$('height').value=b.dataset.height;balloon();});
    // Native ranges keep keyboard support. Cancelled pointer gestures are transactions:
    // restore the complete preview state, including time and the selected view.
    let gesture=null;
    document.querySelectorAll('input[type=range]').forEach(input=>{
      input.addEventListener('pointerdown',e=>{
        if(e.button!==0)return;
        stopIntro();
        gesture={input,id:e.pointerId,state:{...state},height:$('height').value,cancelled:false};
      });
      input.addEventListener('input',e=>{
        if(gesture?.cancelled){e.stopImmediatePropagation();restoreGesture();}
      },true);
      input.addEventListener('change',()=>{
        if(!gesture?.cancelled)announce(input);
      });
    });
    function announce(input){
      const label=document.querySelector('label[for="'+input.id+'"]');
      $('controlStatus').textContent=label.textContent+' · '+input.getAttribute('aria-valuetext');
    }
    function restoreGesture(){
      if(!gesture)return;
      Object.assign(state,gesture.state);$('height').value=gesture.height;
      setView(state.view);balloon();schedule();
      $('controlStatus').textContent=text(words.cancelled);
    }
    document.addEventListener('pointercancel',e=>{
      if(gesture?.id===e.pointerId){restoreGesture();gesture=null;}
    },true);
    document.addEventListener('pointerup',e=>{
      if(gesture?.id===e.pointerId){
        if(gesture.cancelled)restoreGesture();else announce(gesture.input);
        gesture=null;
      }
    },true);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && gesture){e.preventDefault();gesture.cancelled=true;restoreGesture();}
    });
    const resize=new ResizeObserver(()=>{scene.resize();paint();});
    resize.observe($('mountains'));resize.observe($('plot'));
    new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule();},{threshold:0}).observe($('basin'));
    document.addEventListener('visibilitychange',schedule);
    reduced.addEventListener('change',()=>{if(reduced.matches){stopIntro();state.playing=false;paint();}});
    // Image failures leave the captions, source link and local simulation usable.
    document.querySelectorAll('.orbital img,.lens img').forEach(img=>{
      const fail=()=>{img.hidden=true;img.parentElement.classList.add('image-missing');};
      img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();
    });
    function language(){
      document.title=text(B('Winter Inversions in the Sichuan Basin · Genius Classroom','四川盆地的冬季逆温 · 天才课堂'));
      paint();balloon();
      document.querySelectorAll('[data-lens]').forEach(b=>b.textContent=text($(b.dataset.lens).classList.contains('wide')?words.detail:words.full));
      document.querySelectorAll('img').forEach(img=>img.alt=text(img.src.includes('20081209')?words.cloudAlt:words.hazeAlt));
    }
    // Fixed hidden panels and every quiz item are available to the recording crawler.
    // Readouts and learner writing use data-read-live and are never pooled.
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      const pool=[];
      document.querySelectorAll('main [data-zh],header [data-zh]').forEach(el=>{
        if(!el.closest('[data-read-live]'))pool.push([(el.dataset.en ?? el.textContent).trim(),'en'],[el.dataset.zh,'zh']);
      });
      Object.values(words).forEach(o=>pool.push([o.en,'en'],[o.zh,'zh']));
      questions.forEach(q=>[q.q,...q.options,q.explain].forEach(o=>pool.push([o.en,'en'],[o.zh,'zh'])));
      // The shared quiz composes each correction from a prefix and the answer.
      // Register these fixed sentences too, without enumerating scores or counters.
      [B('✅ Correct!','✅ 答对了！'),B('Next question ▶','下一题 ▶'),B('Play again ↺','再来一轮 ↺')]
        .forEach(o=>pool.push([o.en,'en'],[o.zh,'zh']));
      questions.forEach(q=>{
        const answer=q.options[q.answer];
        pool.push(['❌ Not quite. Answer: '+answer.en,'en'],['❌ 不对，正确答案：'+answer.zh,'zh']);
      });
      // A figure credit is spoken as one block, including its source and licence.
      document.querySelectorAll('.sample figcaption').forEach(el=>{
        ['en','zh'].forEach(lang=>{
          const value=[...el.querySelectorAll('[data-zh]')].map(n=>lang==='zh'?n.dataset.zh:n.dataset.en??n.textContent).join(' ');
          pool.push([value.replace(/\p{Extended_Pictographic}/gu,' ').replace(/\s+/g,' ').trim(),lang]);
        });
      });
      Lab.registerPool(pool);
    }
    Lab.quiz($('quiz'),questions,{count:8});
    // Preserve a useful keyboard path after shared quiz buttons disable or rerender.
    const quiz=$('quiz');
    quiz.querySelector('.feedback').setAttribute('role','status');
    function quizLabels(){
      quiz.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
      quiz.querySelector('.qtext').tabIndex=-1;
    }
    new MutationObserver(quizLabels).observe(quiz,{childList:true,subtree:true});
    quiz.addEventListener('click',e=>{
      if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
      else if(e.target.closest('.qnext')){
        const target=quiz.querySelector('.opts button')?quiz.querySelector('.qtext'):quiz.querySelector('.qnext');
        target.focus({preventScroll:true});
      }
    });
    quizLabels();
    Lab.onLang(language);
    language();setView('cloud');startIntro();
  });
})();
