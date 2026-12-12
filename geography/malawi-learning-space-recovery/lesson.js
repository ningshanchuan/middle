(() => {
  const $ = id => document.getElementById(id);
  const pair = (en,zh) => ({en,zh});
  const L = Lab.L;
  const text = {
    tent:[pair('Pitch a tent','搭起帐篷'),pair('Remove tent','收起帐篷')],
    kit:[pair('Place a kit','放置用品箱'),pair('Remove kit','收起用品箱')],
    room:pair('Classroom','教室'), lost:pair('Damaged','受损'), home:pair('Shelter','安置区'),
    more:pair('Increase damaged rooms','增加受损教室数'), less:pair('Decrease damaged rooms','减少受损教室数'),
    tryTent:pair('Use the left + to pitch a teaching tent. Watch the space count.','点左边的加号搭起教学帐篷，看看场地数怎样变化。'),
    tryKit:pair('The tent adds one space. Try the kit on the right to supply a group.','帐篷增加了一处场地。再试试右边的用品箱，给小组添些文具。'),
    tryBoth:pair('The kit holds supplies. Add a tent on the left to make room for another group.','用品箱里有文具。在左边搭顶帐篷，就能多容纳一个小组。'),
    compare:pair('The tent adds space. The kit adds supplies. Remove either one to compare.','帐篷增加场地，用品箱补充文具。试着收起其中一样，看看有什么变化。'),
    onlyTent:pair('The tent is the only space for lessons. Families still have shelter.','只有帐篷能用来上课。居民仍有地方住。'),
    none:pair('Two rooms are damaged. The third shelters families. A tent could add space.','两间教室受损，另一间用于安置居民。搭顶帐篷就有地方上课了。'),
    tentOn:pair('The tent adds one teaching space.','帐篷增加了一处上课场地。'),
    housingOn:pair('One intact room shelters families.','一间完好的教室用来安置居民。'),
    spaceOff:pair('Only intact rooms are available for lessons.','只有完好的教室可供上课。'),
    kitNote:[pair('This group still needs learning materials.','这个小组还缺学习用品。'),pair('The kit provides materials. The space count stays the same.','用品箱提供了学习用品。场地数不变。')],
    road:[pair('Flooded','积水阻断'),pair('Open','可以通行')],
    supplies:[pair('Kit missing','缺用品箱'),pair('Kit placed','已有用品箱')],
    openRoad:pair('Reopen road','恢复通行'), closeRoad:pair('Flood road','模拟水淹'),
    block:pair('Water blocks the only route.','唯一的路被淹了。'),
    crowded:pair('Two rooms are damaged and one shelters families. A tent would give the group space.','两间教室受损，一间用于安置居民。搭顶帐篷，小组就有场地了。'),
    needKit:pair('The group still needs a kit for writing supplies.','小组还缺一个装有文具的用品箱。'),
    ready:pair('One group now has a route, space and supplies. Only an attendance count can tell us how many came.','一个小组已有路可走，有地方上课，也有文具。实际来了多少人，还要看出勤记录。'),
    photo:pair('A tan river bends near round green fields in southern Malawi.','马拉维南部，一条浅棕色的河流在圆形农田附近转弯。'),
    views:[
      pair('Find the cluster of circles at lower left. Use the buttons to look closer.','找找左下方那一簇圆形。点按钮放大细看。'),
      pair('Notice the faint straight line inside some circles. A long sprinkler arm turning around the centre could trace a round field like this.','看看有些圆圈里那条淡淡的直线。绕中心旋转的长喷管能洒出这样的圆形田地。'),
      pair('Follow the tan channel around the bend. This single image cannot show how long a road stayed flooded.','沿着浅棕色河道看它怎样转弯。单凭这张图，无法判断道路被淹了多久。')
    ],
    standard:pair('PEP Geography · Grade 7, second volume · Africa　|　Georgia 7.T.RA.2 · SS7CG2a (access only)','人教版地理七年级下册 · 非洲　|　佐治亚州 7.T.RA.2 · SS7CG2a（仅涉及可达性）')
  };
  const initial = () => ({loss:1, shelter:true, tent:false, kit:false, road:true});
  let state = initial(), view=0, drag;
  const set = (id,content) => {
    const value=L(content);
    if($(id).textContent!==value) $(id).textContent=value;
  };
  const name = (id,content) => $(id).setAttribute('aria-label',L(content));
  const opening = () => {
    const roof=$('roof');
    roof.classList.remove('lifting');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches){
      void roof.getBoundingClientRect();
      roof.classList.add('lifting');
    }
  };
  const stop = () => $('roof').classList.remove('lifting');
  const render = () => {
    const {loss,shelter,tent,kit,road} = state;
    const rooms = 3-loss-Number(shelter), available=rooms+Number(tent);
    $('scene').className=['scene','loss-'+loss,shelter?'housing':'',tent?'with-tent':'',kit?'with-kit':''].join(' ');
    ['a','b','c'].forEach((id,i)=>{
      const occupied = i===2 && shelter;
      set(id, i<loss ? text.lost : occupied ? text.home : text.room);
      $(id).className= i<loss ? 'broken' : occupied ? 'occupied' : '';
    });
    ['tent','kit'].forEach(id=>{
      const active=state[id];
      $(id).setAttribute('aria-pressed',active);
      $(id).firstElementChild.textContent=active?'−':'+';
      set(id+'-action',text[id][+active]);
    });
    set('model-tip',tent ? kit?text.compare:text.tryKit : kit?text.tryBoth:text.tryTent);
    set('count',String(available));
    set('math',pair(`${rooms} room${rooms===1?'':'s'} + ${+tent} tent${tent?'':'s'}`,`${rooms} 间教室 ＋ ${+tent} 顶帐篷`));
    [...$('capacity').children].forEach((slot,i)=>{
      slot.classList.toggle('free',i===3 ? tent : i>=loss && !(i===2 && shelter));
    });
    $('loss-value').textContent=loss;
    $('loss').value=loss;
    $('loss').setAttribute('aria-valuetext', L(pair(loss+' damaged out of three', '共三间，受损 '+loss+' 间')));
    $('down').setAttribute('aria-disabled',loss===0);
    $('up').setAttribute('aria-disabled',loss===2);
    name('down',text.less); name('up',text.more);
    $('shelter').setAttribute('aria-checked',shelter);
    set('space-note',rooms===0 ? tent?text.onlyTent:text.none : tent?text.tentOn:shelter?text.housingOn:text.spaceOff);
    set('kit-note',text.kitNote[+kit]);
    set('road-status',text.road[+road]);
    $('place-status').textContent=L(pair(available===1?'1 space':available+' spaces', available+' 处场地'));
    set('materials-status',text.supplies[+kit]);
    for (const [id,met,action] of [
      ['road',road,road?text.closeRoad:text.openRoad],
      ['add-space',available>0,text.tent[+tent]],
      ['add-kit',kit,text.kit[+kit]]
    ]){
      const button=$(id);
      button.classList.toggle('met',met);
      set(button.querySelector('small').id,action);
    }
    const missing=[!road && text.block,!available && text.crowded,!kit && text.needKit].filter(Boolean);
    $('progress').textContent=(missing.length?'':'★ ')+(3-missing.length)+' / 3';
    set('chain-reason',missing.length ? describe(missing) : text.ready);
  };
  const describe=barriers=>barriers.map(L).join(Lab.lang==='zh'?'':' ');
  function change(patch){
    stop();
    Object.assign(state,patch);
    render();
  }
  const reset = () => {cancel(); change(initial())};
  $('reset').onclick=$('chain-reset').onclick=reset;
  $('replay').onclick=()=>{reset();opening()};
  $('shelter').onclick=()=>change({shelter:!state.shelter});
  $('tent').onclick=$('tent-site').onclick=$('add-space').onclick=()=>change({tent:!state.tent});
  $('kit').onclick=$('kit-site').onclick=$('add-kit').onclick=()=>change({kit:!state.kit});
  $('road').onclick=()=>change({road:!state.road});
  $('all-lost').onclick=()=>change({loss:2,shelter:true,tent:false});
  $('down').onclick=()=>{if(state.loss>0)change({loss:state.loss-1})};
  $('up').onclick=()=>{if(state.loss<2)change({loss:state.loss+1})};
  const range=$('loss');
  // Native ranges may keep sending input after Escape or a lost capture.
  // Ignore that pointer until a new gesture or keyboard edit starts.
  let cancelled=false;
  range.oninput=()=>{
    if(cancelled)range.value=state.loss;
    else change({loss:+range.value});
  };
  range.onpointerdown=e=>{
    if(e.isPrimary && e.button===0){
      cancelled=false;
      drag={id:e.pointerId,loss:state.loss};
      if(e.isTrusted)range.setPointerCapture(e.pointerId);
    }
  };
  const cancel=()=>{
    if(drag!=null){const previous=drag.loss;drag=null;cancelled=true;change({loss:previous})}
  };
  range.onpointercancel=range.onlostpointercapture=e=>{if(e.pointerId===drag?.id)cancel()};
  range.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null};
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape')cancel();
    else if(e.target===range && /^(Arrow|Home|End|Page)/.test(e.key))cancelled=false;
  });
  range.onblur=cancel;
  window.addEventListener('blur',cancel);

  const satellite=$('satellite');
  const showLens = () => {
    if(satellite.hidden)return;
    const [x,y]=[[50,50],[22,65],[56,48]][view];
    satellite.style.transform=view?`scale(3) translate(${50-x}%,${50-y}%)`:'none';
    $('reticle').hidden=!view;
    satellite.alt=L(text.photo);
    set('observation',text.views[view]);
    document.querySelectorAll('[data-view]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.view===view));
  };
  function imageUnavailable(){
    satellite.hidden=true;
    $('photo-fallback').hidden=false;
    document.querySelector('.lens').hidden=true;
    $('reticle').hidden=true;
    $('observation').hidden=true;
  }
  satellite.onerror=imageUnavailable;
  if(satellite.complete && !satellite.naturalWidth)imageUnavailable();
  document.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>{view=+el.dataset.view;showLens()});
  $('school-grid').innerHTML='<i></i>'.repeat(250);
  document.querySelectorAll('[data-report]').forEach(el=>el.onclick=()=>{
    const report=+el.dataset.report;
    document.querySelectorAll('[data-report]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.report===report));
    $('local').hidden=report!==0;
    $('wide').hidden=report===0;
  });

  // Lab shuffles both the questions and the choices.
  const q=(question,answer,other1,other2,explain)=>({q:question,options:[answer,other1,other2],answer:0,explain});
  const quiz=[
    q(pair('One intact room shelters families. How should the model count it?','一间完好的教室用来安置居民。模型应怎样统计？'),
      pair('In use for shelter','正用作临时住所'),pair('Destroyed by the storm','已被风灾摧毁'),pair('Free for lessons at that moment','此时可以空出来上课'),
      pair('The room still stands. It meets a need for shelter during that time.','房间还在。此时它满足了人们的住宿需要。')),
    q(pair('Of three rooms, two are damaged. One shelters families. What does one tent add?','三间教室中，两间受损，一间用于安置。搭一顶教学帐篷后怎样？'),
      pair('One space for lessons','有一处场地可以上课'),pair('Two repaired rooms','修好了两间教室'),pair('A count of returning students','得到了返校人数'),
      pair('All three rooms are unavailable for lessons. The tent provides one new space.','三间教室都不能用来上课。帐篷新增了一处场地。')),
    q(pair('A group has a room but lacks notebooks. Which delivery addresses that gap?','一个小组有教室，却缺少笔记本。送什么最对症？'),
      pair('A kit with writing supplies','装有文具的用品箱'),pair('Another tent','另一顶帐篷'),pair('A satellite picture','一张卫星图'),
      pair('A kit can replace lost materials. It leaves the number of rooms unchanged.','用品箱能补充丢失的学习用品。教室数量不变。')),
    q(pair('Which detail comes from the March photo caption?','哪条信息来自三月报道中的照片图注？'),
      pair('A classroom at Chingoli was destroyed.','钦戈利小学的一间教室被毁。'),pair('The first phase reached 150 schools.','第一阶段覆盖了 150 所学校。'),pair('The school had resumed full attendance.','全校学生均已返校。'),
      pair('The caption identifies the place and damage. The campaign totals come from April.','图注交代了地点和损坏情况。行动总数来自四月的公告。')),
    q(pair('What did the 250 in the April announcement count?','四月公告中的 250 指什么？'),
      pair('Schools in the campaign plan','行动计划覆盖的学校数'),pair('Students back at Chingoli','钦戈利小学的返校人数'),pair('Schools already reached in phase one','第一阶段已得到支持的学校数'),
      pair('The first phase reached 150 schools. Another 100 were planned for the second phase.','第一阶段已覆盖 150 所学校。第二阶段计划再覆盖 100 所。')),
    q(pair('Which record would best show whether attendance recovered?','哪项记录最能说明出勤情况是否恢复？'),
      pair('Dated school attendance totals before and after the storm','同一所学校风灾前后带日期的出勤汇总'),pair('A receipt for tents','帐篷收据'),pair('A photograph of new desks','新课桌的照片'),
      pair('Compare actual use over similar school days. Delivery records measure inputs.','比较相近上课日的实际出勤情况。交付记录反映的是投入。')),
    q(pair('The only road is flooded. Why might a nearby school still be hard to reach?','唯一的路被淹了。为什么很近的学校也可能到不了？'),
      pair('A short route can be blocked.','路虽短，却可能过不去。'),pair('A classroom must have collapsed.','教室肯定倒了。'),pair('The school must have moved.','学校肯定搬走了。'),
      pair('Distance alone cannot show whether a route is usable.','只看距离，无法判断道路能否通行。')),
    q(pair('Which claim do the two reports together support?','两份材料合起来支持哪种说法？'),
      pair('The storm disrupted learning. The wider campaign provided learning spaces.','风灾影响了上课。多地的援助行动提供了教学场地。'),pair('Every school received the same kit.','每所学校都收到了同样的用品箱。'),pair('Chingoli received a tent in the first phase.','钦戈利小学在第一阶段收到了帐篷。'),
      pair('The March account documents damage. The April figures cover many schools. They cannot confirm a delivery to Chingoli.','3 月的报道记录了校舍受损的情况。4 月的统计涉及多所学校。无法据此确认钦戈利小学收到了什么。'))
  ];

  const clips = items => items.map(item=>[L(item),Lab.lang]);
  const variants = Object.values(text).flat();
  Lab.readAll(()=>clips(variants));
  // A status paragraph is read as a whole, even when several barriers remain.
  Lab.readAll(()=>[
    [text.block,text.crowded], [text.block,text.needKit],
    [text.crowded,text.needKit], [text.block,text.crowded,text.needKit]
  ].map(barriers=>[describe(barriers),Lab.lang]));
  const quizFeedback = [
    pair('Correct!','答对了！'),pair('Next question','下一题'),pair('Play again','再来一轮'),
    ...quiz.map(({options,answer})=>pair('Not quite. Answer: '+options[answer].en,'不对，正确答案：'+options[answer].zh))
  ];
  Lab.readAll(()=>clips(quizFeedback));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>clips(quiz.flatMap(item=>[item.q,...item.options,item.explain])));
  }
  Lab.ready(()=>{
    // Include both source panels, the optional note, and control labels in the speech inventory.
    const staticLabels=[...document.querySelectorAll('header [data-zh],main [data-zh],header [data-zh-html],main [data-zh-html],.headline-stat strong')].map(el=>{
      const copy=el.cloneNode(true);
      if(el.dataset.zhHtml)copy.innerHTML=el.dataset.zhHtml;
      return pair(el.textContent,el.dataset.zh || copy.textContent);
    });
    Lab.readAll(()=>clips(staticLabels));
    const std=document.querySelector('.lab-footer > p');
    if(std){std.textContent=text.standard.en;std.dataset.zh=text.standard.zh}
    Lab.quiz($('quiz'),quiz,{count:quiz.length});
    const box=$('quiz');
    const question=box.querySelector('.qtext');
    question.tabIndex=-1;
    box.querySelector('.feedback').setAttribute('role','status');
    box.querySelector('.explain').id='quiz-why';
    box.querySelector('.qnext').setAttribute('aria-describedby','quiz-why');
    box.addEventListener('click',event=>{
      if(event.target.closest('.qnext')) question.focus();
      else if(event.target.closest('.opt')) box.querySelector('.qnext').focus();
    });
    Lab.onLang(()=>{
      render();showLens();
      // The shared nav collapses these links to icons on phones.
      for(const a of document.querySelectorAll('.lab-nav .home,.lab-nav .crumb a')){
        a.setAttribute('aria-label',a.querySelector('span').textContent);
      }
    });
    opening();
  });
})();
