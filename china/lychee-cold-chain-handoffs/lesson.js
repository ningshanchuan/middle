(() => {
  'use strict';
  const { $, $$, L } = Lab;
  const t = (en, zh) => ({ en, zh });
  const strings = {
    play:t('Play','播放'), pause:t('Pause','暂停'), rewind:t('Rewind','回起点'),
    stage:t('Stage','本段'), complete:t('Trip complete','全程结束'),
    cooled:t('Cooled','有保冷措施'), gap:t('Uncooled','无保冷措施'),
    yes:t('Yes','有'), no:t('No','无'),
    room:t('The crate waits in a cold room. The time counts as both waiting and cooling.','果箱在冷库里排队。这段时间既算等待，也算保冷。'),
    bare:t('The truck has unloaded. Until the terminal takes over, the crate waits without cooling.','冷藏车已经卸货。货站接手前，排队的果箱没有保冷措施。'),
    cover:t('The crate stays cool in line. Moving it out would cut cooling time without changing arrival.','果箱在冷库里排队。移出冷库会减少保冷时间，上架时刻不变。'),
    open:t('Cooling stops when the truck unloads. Try moving the waiting crate into a cold room.','卸车后保冷中断了。试着让果箱在冷库里排队。'),
    zero:t('There is no queue to cool. Try adding an hour, then switch the cold room on and off.','现在不用排队。试着增加一小时，再开关冷库。'),
    start:t('The crate waits at the orchard. An earlier pickup cuts both elapsed and uncooled time.','果箱在果园等车。提早接货能同时缩短总用时和未保冷时间。'),
    immediate:t('The truck leaves at picking time. The first ride still takes two uncooled hours.','采摘后立刻发车。最初两小时的车程仍没有冷藏。'),
    late:t('The crate waits in cold storage. Each extra hour adds one hour to both cooling and total time.','果箱在冷库里等航班。每多等一小时，保冷时间和总用时就各增加一小时。'),
    direct:t('The crew loads the crate as soon as the terminal accepts it. There is no extra wait for a flight.','货站一接收果箱就装机，无需再等航班。'),
    zoom:t('Magnify the rind','放大果皮'), full:t('Show full photo','查看全图')
  };
  const titles = [t('Model · Plan A','模拟 · 方案 A'),t('Model · Plan B','模拟 · 方案 B')];
  const steps = [
    [t('Waiting under the trees','树下等车'),t('Picking starts the clock. The driver has yet to collect the crate.','从采摘开始计时。司机还没来接货，果箱留在树下。')],
    [t('First mile','最先一公里'),t('The first mile is the trip from the farm to the first handling site. Here a small truck heads to a packing station.','从果园到第一个处理点，叫“最先一公里”。小货车正把荔枝送往包装站。')],
    [t('Precooling and packing','预冷和包装'),t('Workers remove heat from the fruit and pack it in a cool room. The snowflake on the crate marks this stage as cooled.','工人先给荔枝降温，再在低温环境里包装。果箱上的雪花表示这段时间有保冷措施。')],
    [t('Road to the airport','冷藏车去机场'),t('The refrigerated truck keeps the boxes cool on the way to the cargo terminal.','冷藏车驶向机场货站。路上，车厢里的果箱一直有冷藏。')],
    [t('Terminal queue','货站排队'),strings.bare],
    [t('Waiting for the flight','冷库等航班'),t('The airport crew has accepted the crate. It stays in cold storage until loading.','货站已经接收果箱。装机前，荔枝在冷库里等航班。')],
    [t('Air freight','航空运输'),t('Air freight means moving goods by plane. This model assumes the crate stays cool during the flight.','用飞机运货叫空运。模型假设空运途中也有保冷措施。')],
    [t('Receiving in Dubai','迪拜接货'),t('The receiving crew checks the delivery and prepares the boxes for stores in a cooled space.','迪拜的收货人员在冷藏区验货，准备把果箱分送到门店。')],
    [t('Local delivery','送往门店'),t('A refrigerated truck takes the boxes from the warehouse to the shop.','冷藏车把荔枝从仓库送到门店。')],
    [t('On the shelf','荔枝上架'),t('Timing ends when the lychees reach the shelf. Compare the two plans below to see how the waits affect the total time.','荔枝上架，计时结束。对比下面两套方案，看看等待时间怎样影响总用时。')]
  ];
  const clues = [
    [t('June 4 · Gaozhou, Guangdong','6 月 4 日 · 广东高州'),
     t('One caption places the pickers in Gaozhou, part of Maoming in Guangdong. Another describes workers loading lychees into a truck with ice.','一则图注写明，果农在广东茂名高州采摘荔枝。另一则记录了工人把荔枝装入放有冰块的冷链车。'),
     t('The ice is evidence of cooling at loading. A photo cannot tell us how long the truck waited.','冰块说明装车时有保冷措施。照片无法告诉我们车等了多久。')],
    [t('June 20 · Dubai, United Arab Emirates','6 月 20 日 · 阿联酋迪拜'),
     t('One caption describes a warehouse worker checking the temperature of arriving boxes. Another places the fruit on a supermarket shelf.','一则图注写到仓库人员给刚到的荔枝箱测温。另一则图注标出了超市里的荔枝货架。'),
     t('The captions do not say that the photos show the same crate. June 4 and June 20 alone cannot tell us how long a shipment took.','图注没有说明两张照片拍的是同一箱货，单凭两个日期算不出这段行程的用时。')],
    [t('Within 48 hours · Picking to shelf','48 小时内 · 从采摘到上架'),
     t('The article reports two shipments a week, about two metric tons each. Its 48 hours cover the whole journey from Guangdong to the shelf in Dubai.','正文提到每周两批，每批约两吨。48 小时涵盖从广东采摘到迪拜上架的全程。'),
     t('“Within” means the trip took no more than 48 hours from picking to shelf. The time shown for each stage in the model is an assumption.','“48 小时内”指从采摘到上架最多用 48 小时。模拟时钟各段的用时都是假设。')]
  ];

  const defaults = () => [
    { pickup:4, queue:8, connection:10, room:false },
    { pickup:4, queue:8, connection:14, room:true }
  ];
  // Each interval has an activity, cooling coverage and a pair of positions on the drawing.
  function schedule(p) {
    let total = 0, cooled = 0, waiting = 0;
    const stages = [
      [p.pickup,'wait',false,11,11],
      [2,'move',false,11,34],
      [6,'work',true,34,34],
      [4,'move',true,34,55],
      [p.queue,'wait',p.room,55,55],
      [p.connection,'wait',true,55,55],
      [9,'move',true,55,78],
      [3,'work',true,78,78],
      [2,'move',true,78,90]
    ].map(([duration,kind,cold,from,to],i) => {
      const start = total;
      total += duration;
      if (cold) cooled += duration;
      if (kind === 'wait') waiting += duration;
      return {i,start,end:total,duration,kind,cold,from,to};
    });
    return { stages, total, cooled, waiting, gap:total-cooled };
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let plans = defaults(), active = 0, sims, clue = 0;
  let hour = 0, playing = !reduced.matches, frame = 0, last = null;
  let lastStage = -1, lastTime = -1, lastChange = '';
  const clock = $('#clock');
  const initial = $$('header.hero [data-zh],main [data-zh]').map(el =>
    [el,t(el.dataset.en ?? el.textContent.trim(),el.dataset.zh)]);
  const clips = text => Lab.paragraphClips && text.length > Lab.readMax(Lab.lang)
    ? Lab.paragraphClips(text,Lab.lang) : [text];
  function readable(el,text) {
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify(clips(text));
  }
  function write(el,pair) {
    if (typeof el === 'string') el = $(el);
    const text = L(pair);
    el.textContent = text;
    readable(el,text);
  }
  const zh = () => Lab.lang === 'zh';
  const hours = n => zh() ? n+' 小时' : n+' h';
  const spoken = n => zh() ? hours(n) : n+(n===1?' hour':' hours');
  const letter = i => i===0?'A':'B';
  function summary(i) {
    const {total,cooled,gap,waiting} = sims[i];
    return zh()
      ? `方案 ${letter(i)}，共 ${total} 小时。等待 ${waiting} 小时。有保冷措施 ${cooled} 小时，无保冷措施 ${gap} 小时。`
      : `Plan ${letter(i)} takes ${spoken(total)}, including ${spoken(waiting)} of waiting. Cooling covers ${spoken(cooled)}. Uncooled time is ${spoken(gap)}.`;
  }
  const rows = steps.slice(0,-1).map((_,i) => {
    const row = $('tbody').insertRow();
    row.innerHTML = '<td><button></button></td><td data-noread data-nopy></td><td></td>';
    $('button',row).onclick = () => jump(i,true);
    return row;
  });
  function renderTable() {
    write('#tableTitle',titles[active]);
    sims[active].stages.forEach(({i,start,end,duration,cold}) => {
      const row = rows[i];
      row.hidden = duration===0;
      write($('button',row),steps[i][0]);
      row.cells[1].textContent = start+'–'+end;
      write(row.cells[2],cold?strings.yes:strings.no);
    });
  }
  function renderCharts() {
    const bars = $('#bars');
    bars.replaceChildren();
    const history = $('.coverage');
    history.replaceChildren();
    const current = sims[active];
    for(const step of current.stages) {
      if(!step.duration) continue;
      const part = document.createElement('i');
      part.className = step.cold ? 'cool' : 'gap';
      part.style.width = step.duration/current.total*100+'%';
      history.append(part);
    }
    sims.forEach((s,i) => {
      const track = document.createElement('div');
      track.className = 'track';
      track.setAttribute('aria-hidden','true');
      for (const activity of [true,false]) {
        const band = document.createElement('div');
        band.className = 'band';
        for(const stage of s.stages) {
          if(!stage.duration) continue;
          const part = document.createElement('i');
          part.className = activity ? stage.kind : stage.cold ? 'cool' : 'gap';
          part.style.width = (stage.duration/60*100)+'%';
          band.append(part);
        }
        track.append(band);
      }
      if(i===active) {
        const point = document.createElement('b');
        point.className = 'pointer';
        track.append(point);
      }
      const metrics = document.createElement('div');
      metrics.className = 'metric';
      metrics.dataset.noread = metrics.dataset.nopy = '';
      const labels = zh()
        ? [letter(i)+' · 共 '+hours(s.total),'等待 '+hours(s.waiting),'已保冷 '+hours(s.cooled),'未保冷 '+hours(s.gap)]
        : [letter(i)+' · '+hours(s.total),'Wait '+hours(s.waiting),'Cooled '+hours(s.cooled),'Uncooled '+hours(s.gap)];
      labels.forEach((label,n) => {
        const el = document.createElement(n?'span':'strong');
        el.textContent = label;
        metrics.append(el);
      });
      bars.append(track,metrics);
    });
  }
  function compare() {
    const a = sims[0], b = sims[1];
    function contrast(d,unit) {
      if(zh()) return d===0 ? unit+'相同' : unit+(d>0?'多 ':'少 ')+hours(Math.abs(d));
      if(!d) return 'the same '+unit;
      return spoken(Math.abs(d))+(d>0?' more ':' less ')+unit;
    }
    const elapsed = contrast(b.total-a.total,zh()?'总用时':'total time');
    const gaps = contrast(b.gap-a.gap,zh()?'未保冷时间':'uncooled time');
    return zh() ? '方案 B 与 A 相比，'+elapsed+'，'+gaps+'。'
      : 'Compared with A, B has '+elapsed+' and '+gaps+'.';
  }
  function explain(change) {
    const p = plans[active], s = sims[active], diff = s.total-48;
    const delta = zh()
      ? diff===0?'正好 48 小时':`比 48 小时${diff<0?'少':'多'} ${Math.abs(diff)} 小时`
      : diff===0?'Exactly 48 hours':spoken(Math.abs(diff))+(diff<0?' under 48 hours':' over 48 hours');
    $('#delta').textContent = letter(active)+' · '+delta;
    $('#preview').textContent = zh()
      ? `${letter(active)} · 共 ${hours(s.total)}，未保冷 ${hours(s.gap)}`
      : `${letter(active)} · ${hours(s.total)} total · ${hours(s.gap)} uncooled`;
    $('#difference').textContent = compare();
    const key = change==='pickup' ? (p.pickup?'start':'immediate')
      : change==='connection' ? (p.connection?'late':'direct')
      : !p.queue?'zero':p.room?'cover':'open';
    write('#insight',strings[key]);
  }
  function sync(change = '') {
    lastChange = change;
    sims = plans.map(schedule);
    const p = plans[active];
    $$('[data-plan]').forEach((b,i) => b.setAttribute('aria-pressed',String(i===active)));
    $('#room').checked = p.room;
    $$('.slide input').forEach(el => {
      el.value = p[el.id];
      el.setAttribute('aria-valuetext',spoken(p[el.id]));
      $('output',el.parentNode).textContent = hours(p[el.id]);
    });
    write('#simTitle',titles[active]);
    clock.max = sims[active].total;
    hour = Math.min(hour,sims[active].total);
    renderCharts();
    renderTable();
    explain(change);
    lastStage = lastTime = -1;
    draw();
    playLabel();
  }
  // Count only the elapsed part of each cooled interval, including a partial hour.
  function coolingAt(s,time) {
    return s.stages.reduce((sum,step) => sum + (step.cold ?
      Math.max(0,Math.min(step.end,time)-step.start) : 0),0);
  }
  function draw() {
    const s = sims[active];
    const stage = s.stages.find(step => hour < step.end);
    const i = stage ? stage.i : 9;
    const fraction = stage ? (hour-stage.start)/stage.duration : 1;
    const x = stage ? stage.from+(stage.to-stage.from)*fraction : 90;
    $('#crate').style.left = x+'%';
    if (i===6 || lastStage!==i) {
      const flight = i<6 ? 0 : i>6 ? 1 : fraction;
      const lift = Math.sin(Math.PI*flight);
      const plane = $('#plane');
      plane.style.left = (49+24*flight)+'%';
      plane.style.top = (32-12*lift)+'%';
      plane.style.transform = 'translate(-50%,-50%) rotate('+(-11*Math.cos(Math.PI*flight))+'deg)';
      $('#crate').style.bottom = (3+19*lift)+'%';
    }
    $('.pointer').style.left = (hour/60*100)+'%';
    if (stage?.kind==='wait') $('#hand').setAttribute('transform','rotate('+(hour-stage.start)*30+' 71 18)');
    const value = Math.floor(hour*10)/10;
    if (lastTime !== value) {
      clock.value = value;
      clock.setAttribute('aria-valuetext',zh() ? `已过 ${value} 小时，共 ${s.total} 小时` : spoken(value)+' of '+spoken(s.total));
      $('#now').textContent = value.toFixed(1)+' / '+hours(s.total);
      const chilled = coolingAt(s,value);
      $('#chilled').textContent = hours(chilled.toFixed(1));
      $('#exposed').textContent = hours((value-chilled).toFixed(1));
      $('.coverage').style.setProperty('--elapsed',value/s.total*100+'%');
      lastTime = value;
    }
    if (i===lastStage) return;
    lastStage = i;
    $('#prevStage').disabled = !s.stages.some(step=>step.duration && step.i<i);
    $('#nextStage').disabled = !stage;
    $('#dial').style.display = stage?.kind==='wait'?'':'none';
    $('#stageTime').textContent = stage
      ? L(strings.stage)+' '+stage.start+'–'+hours(stage.end).replace(' ','\u00a0') : L(strings.complete);
    write('#phase',steps[i][0]);
    write('#story',i===4 && stage.cold ? strings.room : steps[i][1]);
    const cold = !!stage?.cold;
    $('#condition').hidden = !stage;
    write('#condition',cold?strings.cooled:strings.gap);
    $('.clockBox').classList.toggle('chill',cold);
    $('#crate').classList.toggle('coldbox',cold);
    $('#crate svg').classList.toggle('arrived',!stage);
    // A handoff between photos is not a flight or a shelf arrival.
    const photo = [0,1,null,1,null,null,6,null,1,9][i];
    $$('.strip button').forEach(b => b.setAttribute('aria-current',String(+b.dataset.jump===photo)));
    rows.forEach((row,n) => {
      row.classList.toggle('current',n===i);
      $('button',row).setAttribute('aria-current',String(n===i));
    });
  }
  function playLabel() {
    write('#play',playing?strings.pause:hour>=sims[active].total?strings.rewind:strings.play);
  }
  function tick(time) {
    if(!playing) return;
    if(last!==null) hour = Math.min(sims[active].total,hour+Math.min(100,time-last)/620);
    last = time;
    draw();
    if(hour>=sims[active].total) setPlaying(false);
    else frame = requestAnimationFrame(tick);
  }
  function setPlaying(next) {
    cancelAnimationFrame(frame);
    playing = next;
    last = null;
    if(next) {
      if(hour>=sims[active].total) hour = 0;
      draw();
      frame = requestAnimationFrame(tick);
    }
    playLabel();
  }
  function jump(i,scroll) {
    setPlaying(false);
    hour = sims[active].stages[i]?.start ?? sims[active].total;
    draw();
    playLabel();
    if(scroll) {
      $('#ride').scrollIntoView();
      $('#play').focus({preventScroll:true});
    }
  }
  function replay() {
    hour = 0;
    setPlaying(true);
  }
  $('#play').onclick = () => {
    if(hour>=sims[active].total) jump(0,false);
    else setPlaying(!playing);
  };
  $('#watch').onclick = e => {
    e.preventDefault();
    replay();
    $('#ride').scrollIntoView();
    $('#play').focus({preventScroll:true});
  };
  $('#replay').onclick = replay;
  function stepBy(direction) {
    const stops = sims[active].stages.filter(step=>step.duration).map(step=>step.i);
    stops.push(9);
    const button = direction<0 ? $('#prevStage') : $('#nextStage');
    jump(stops[stops.indexOf(lastStage)+direction],false);
    if (button.disabled) $(direction<0?'#nextStage':'#prevStage').focus({preventScroll:true});
  }
  $('#prevStage').onclick = () => stepBy(-1);
  $('#nextStage').onclick = () => stepBy(1);
  $$('.strip button').forEach(b => b.onclick = () => jump(+b.dataset.jump,false));
  reduced.addEventListener('change',() => { if(reduced.matches) setPlaying(false); });
  document.addEventListener('visibilitychange',() => { last = null; });
  $('#reset').onclick = () => {
    setPlaying(false);
    plans = defaults();
    active = hour = 0;
    sync();
  };
  $$('[data-plan]').forEach((b,i) => b.onclick = () => {
    setPlaying(false);
    active = i;
    sync();
  });
  $('#room').onchange = e => {
    setPlaying(false);
    plans[active].room = e.target.checked;
    sync('room');
  };
  // Keep native range keyboard and touch behavior. A drag is provisional until pointerup.
  let drag, cancelled;
  function cancelDrag() {
    if(!drag) return;
    const saved = drag;
    cancelled = saved.el;
    drag = null;
    plans[saved.index] = saved.plan;
    active = saved.index;
    hour = saved.hour;
    sync(saved.change);
    setPlaying(saved.playing);
  }
  window.addEventListener('pointercancel',e => {
    if(drag?.id===e.pointerId) cancelDrag();
  },true);
  window.addEventListener('pointerup',e => {
    if(drag?.id===e.pointerId) drag = null;
    cancelled = null;
  },true);
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('keydown',e => {
    if(e.key==='Escape') cancelDrag();
    else if(e.target===cancelled) cancelled = null;
  });
  $$('main input[type=range]').forEach(el => {
    el.addEventListener('pointerdown',e => {
      if(!e.isPrimary || e.button!==0) return;
      cancelled = null;
      drag = {el,id:e.pointerId,index:active,hour,playing,change:lastChange,plan:{...plans[active]}};
      setPlaying(false);
    });
    el.oninput = () => {
      // The native thumb can still emit input while the mouse is down after Escape.
      if(cancelled===el) {
        el.value = el===clock ? lastTime : plans[active][el.id];
        return;
      }
      setPlaying(false);
      if(el===clock) {
        hour = +clock.value;
        draw();
        playLabel();
      } else {
        plans[active][el.id] = +el.value;
        sync(el.id);
      }
    };
  });
  function speakLive(container,text) {
    const hint = $(container+' .voiceHint');
    hint.hidden = !!window.speechSynthesis;
    if(hint.hidden) Lab.speak(text);
  }
  $('#listen').onclick = () => {
    setPlaying(false);
    speakLive('#plans',summary(0)+' '+summary(1)+' '+compare()+' '+$('#delta').textContent);
  };
  $('#hearNow').onclick = () => {
    setPlaying(false);
    const stage = sims[active].stages[lastStage];
    const piece = stage ? (zh() ? '本段从第 '+stage.start+' 小时到第 '+stage.end+' 小时。'
      : 'From hour '+stage.start+' to hour '+stage.end+'. ') + L(stage.cold?strings.cooled:strings.gap) : '';
    const cooled = +coolingAt(sims[active],lastTime).toFixed(1);
    const gap = +(lastTime-cooled).toFixed(1);
    const totals = zh() ? `已保冷 ${hours(cooled)}，未保冷 ${hours(gap)}`
      : `${spoken(cooled)} cooled so far, ${spoken(gap)} uncooled`;
    speakLive('#ride',[L(titles[active]),clock.getAttribute('aria-valuetext'),L(steps[lastStage][0]),piece,totals].filter(Boolean).join(zh()?'。':'. '));
  };
  function showClue(i) {
    clue = i;
    $$('[data-clue]').forEach((b,n) => b.setAttribute('aria-pressed',String(i===n)));
    ['#when','#evidence','#limit'].forEach((sel,n) => write(sel,clues[i][n]));
  }
  $$('[data-clue]').forEach((b,i) => b.onclick = () => showClue(i));
  $('#zoom').onclick = () => {
    const big = $('#detail').classList.toggle('big');
    $('#zoom').setAttribute('aria-pressed',String(big));
    write('#zoom',big?strings.full:strings.zoom);
  };

  function question(q,a,b,c,explain) { return {q,options:[a,b,c],answer:0,explain}; }
  const quiz = [
    question(t('Which pair links the orchard and receiving market in Xinhua’s photos?','新华社照片中，果园和收货市场分别在哪里？'),
      t('Gaozhou and Dubai','高州和迪拜'),t('Conghua and Dubai','从化和迪拜'),t('Gaozhou and Melbourne','高州和墨尔本'),
      t('The orchard captions name Gaozhou in Guangdong. The supermarket captions name Dubai in the UAE.','果园图注写的是广东高州。超市图注写的是阿联酋迪拜。')),
    question(t('Which trip illustrates the first mile?','哪一段属于“最先一公里”？'),
      t('From orchard to the first cold store','从果园到第一座冷库'),t('From airport to overseas airport','从机场到海外机场'),t('From destination warehouse to supermarket','从销地仓库到超市'),
      t('The first mile links the grower to the first handling point. It can be longer or shorter than a mile.','最先一公里把果农和第一个处理点连起来。实际路程可长可短。')),
    question(t('Why cool the fruit soon after picking?','荔枝采摘后为什么要尽快预冷？'),
      t('Removing heat slows fruit respiration.','带走热量，减缓果实呼吸。'),t('Cooling shortens the truck route.','降温能缩短行车距离。'),t('Cooling stops elapsed time.','降温能让计时暂停。'),
      t('Fruit still respires after harvest. Precooling helps slow that process before long-haul transport.','采摘后果实仍在呼吸。长途运输前，预冷有助于减缓呼吸。')),
    question(t('A crate travels for 17 hours, waits for 11 and needs 9 for handling. How long altogether?','运输 17 小时，等待 11 小时，作业 9 小时。全程用了多久？'),
      t('37 hours','37 小时'),t('28 hours','28 小时'),t('26 hours','26 小时'),
      t('All three count. Adding 17, 11 and 9 gives 37 hours from picking to shelf.','三部分都计时。17 加 11 再加 9，从采摘到上架共 37 小时。')),
    question(t('An eight-hour queue moves into a cold room. Everything else stays fixed. What changes?','排队的八小时改在冷库里度过。其他条件不变，结果怎样？'),
      t('Eight more cooled hours, same arrival','冷藏多八小时，上架时刻不变'),t('The crate arrives eight hours earlier.','提前八小时上架。'),t('Eight fewer hours of travel','运输少八小时'),
      t('Cooling can continue during a wait. The room changes conditions without changing the schedule.','等待时也可以保冷。换了等候环境，时刻表没有变。')),
    question(t('Where could cooling lapse during a handoff?','哪次交接可能出现保冷中断？'),
      t('The driver unloads before a cold room opens.','司机卸了货，冷库还没开放。'),t('The box stays in cold storage until loading.','果箱一直冷藏到装机。'),t('A refrigerated truck waits with cooling on.','冷藏车等候时一直开着制冷。'),
      t('Cooling can lapse if the crate cannot go straight into cold storage. Arranging space before unloading can shorten that wait.','卸车后如果不能马上入冷库，保冷就可能中断。提前安排库位可以缩短这段等待。')),
    question(t('What does “within 48 hours” describe in the report?','报道中的“48 小时内”指什么？'),
      t('Picking to shelf took at most 48 hours in this case.','报道中从采摘到上架最多用 48 小时。'),t('Every flight lasted 48 hours.','每次飞行都用 48 小时。'),t('Each crate had exactly 48 hours of cooling.','每箱都冷藏了整整 48 小时。'),
      t('The figure covers the whole trip. It allows shorter trips and gives no cooling log.','这个数字说的是全程。用时可以更短，也没有逐时冷藏记录。')),
    question(t('Why can’t we time one crate using the June 4 and June 20 captions?','为什么不能用 6 月 4 日和 20 日的图注算一箱货的用时？'),
      t('The captions never identify the same crate.','图注没有说明是同一箱货。'),t('The dates give the flight duration only.','两个日期只记录了飞行时长。'),t('Waiting time never counts.','等待时间一律不算。'),
      t('The captions document scenes at two places. We would need matching shipment records to trace one crate.','图注记录了两地的场景。追踪同一箱果实，需要能对应起来的运单记录。')),
    question(t('In the original plans, B takes longer but has fewer uncooled hours. What does this show?','初始方案 B 比 A 用时长，未保冷时间却更短。这说明什么？'),
      t('A longer trip can include more protected waiting.','较长的行程可以包含更多冷藏等待。'),t('Plan B always delivers fresher fruit.','方案 B 送到的荔枝一定更新鲜。'),t('The article measured every wait in Plan B.','报道实测了方案 B 的每次等待。'),
      t('Compare the total time and the uncooled time for each plan. You would need to examine or test the fruit to judge its freshness.','对照两套方案的总用时和未保冷时间。荔枝是否新鲜，需要观察或检测果实。'))
  ];
  Lab.quiz($('#quiz'),quiz,{count:quiz.length});
  const quizTitle = $('#quiz .qtext');
  quizTitle.tabIndex = -1;
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .qnext').addEventListener('click',() => {
    quizTitle.focus({preventScroll:true});
    quizTitle.scrollIntoView({block:'nearest'});
  });
  const {right,wrong,again,nextQ,done,q} = Lab.UI;
  const rowsFor = pairs => pairs.flatMap(p => clips(L(p)).map(s => [s,Lab.lang]));
  Lab.readAll(() => rowsFor([...initial.map(entry=>entry[1]),...Object.values(strings),
    ...titles,...steps.flat(),...clues.flat(),right,again,nextQ]));
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const pool = quiz.flatMap(item => [item.q,...item.options,item.explain,
        t(wrong.en+item.options[0].en,wrong.zh+item.options[0].zh)]);
      const fill = (text,i) => text.replace('{n}',i).replace('{s}',i).replace('{t}',quiz.length);
      for(let i=0;i<=quiz.length;i++) {
        if(i) pool.push(t(fill(q.en,i),fill(q.zh,i)));
        pool.push(t(fill(done.en,i),fill(done.zh,i)));
      }
      return rowsFor(pool);
    });
  }
  function quizLabels() {
    $$('#quiz .qtext [data-noread],#quiz .feedback,#quiz .qnext').forEach(el => {
      const text = Lab.mixText(el);
      if(text) readable(el,text);
      else delete el.dataset.readPara;
    });
  }
  new MutationObserver(quizLabels).observe($('#quiz'),{childList:true,subtree:true});
  Lab.onLang(() => {
    const firstRender = !sims;
    // A preview can load before the topic appears in the published catalog.
    if(!Lab.topic) {
      const title = Lab.subject?.all?.find(item=>item.id===document.body.dataset.topic);
      document.title = (title ? L(title) : $('h1').textContent)+' · '+L(Lab.UI.home);
    }
    // The shared header collapses to icons on small screens.
    $$('.lab-nav .home,.lab-nav .crumb a').forEach(link=>{
      link.setAttribute('aria-label',$('span',link).textContent);
    });
    initial.forEach(([el,pair]) => readable(el,L(pair)));
    sync(lastChange);
    showClue(clue);
    write('#zoom',$('#detail').classList.contains('big')?strings.full:strings.zoom);
    quizLabels();
    if (firstRender) setPlaying(playing);
  });
})();
