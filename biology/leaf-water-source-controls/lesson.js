/* Local teaching model. Humidity in percent; dt in modeled minutes. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const fixed = [];
  // Capture the authored HTML before the shared runtime applies its first translation.
  // This includes teaching paragraphs inside closed details elements.
  const authored = [...document.querySelectorAll('[data-zh],[data-zh-html]')].filter(el=>!el.closest('[data-read-live]')).flatMap(el=>{
    const zh=document.createElement('div');zh.innerHTML=el.dataset.zhHtml||'';
    return [[(el.innerText||el.textContent).replace(/\s+/g,' ').trim(),'en'],[el.dataset.zh||zh.textContent.trim(),'zh']];
  });
  const T = (en, zh) => { const o = {en, zh}; fixed.push(o); return o; };
  const L = o => Lab.L(o);
  const words = {
    title:T('Tracing Water from a Plant to the Air','用对照追踪叶片散失的水'),
    plant:T('Plant + wet soil','植物与湿土'), empty:T('Wet soil + solid rod','湿土与实心棒'),
    upper:T('Upper chamber','上室'), lower:T('Wet soil','湿土'), sealed:T('Sealed','已密封'), gap:T('Open gap','有缝隙'),
    cool:T('Cool wall','冷壁'), warm:T('Warm wall','温壁'), rh:T('Relative humidity','相对湿度'),
    dew:T('Condensed water','凝结水量'), pause:T('Pause','暂停'), play:T('Play','播放'), end:T('Replay this setup','重播当前装置'),
    min:T('min','分'), time:T('Time / min','时间 / 分'), unit:T('Schematic · not to scale','装置示意图 · 非实际比例'),
    noPlant:T('Both setups lack a plant. Their modeled humidity and condensation match.','两边都没有植物，模型中的湿度和凝结水量相同。'),
    withGap:T('Soil vapor enters both upper chambers through the gaps. The comparison cannot exclude direct soil evaporation.','土壤水蒸气从缝隙进入两边的上室。这个比较无法排除土壤直接蒸发的影响。'),
    sealedCool:T('The sealed partition blocks direct soil vapor. Higher humidity in A supports water release by the plant. Cooling makes some vapor visible as droplets.','密封隔板阻断土壤水蒸气的直接路径。A 的湿度较高，支持植物释放水。冷却使部分水蒸气凝结成可见水珠。'),
    beforeDew:T('A’s humidity has risen above B’s. Visible droplets have not formed yet. The sealed partition blocks soil vapor.','A 的湿度已高于 B，尚未出现可见水珠。密封隔板阻断了土壤水蒸气的直接路径。'),
    sealedWarm:T('The plant adds vapor to A, even with warm walls. Water loss can occur without visible droplets.','即使侧壁温暖，植物仍向 A 释放水蒸气。没有可见水珠，也可能发生失水。'),
    start:T('Both upper chambers start at 45%. Let the clock run to compare the water sources.','两个上室的初始相对湿度均为 45%。播放实验，比较水的来源。'),
    minute:T('min elapsed','分钟'), read:T('Read this stop','朗读这一站'),
    openGaps:T('Open both gaps','打开两边缝隙'),closeGaps:T('Seal both gaps','密封两边孔隙'),
    warmWalls:T('Warm both walls','换成温壁'),coolWalls:T('Cool both walls','换成冷壁')
  };
  const stops = [
    {tab:T('Roots','根'),state:T('Liquid water','液态水'),title:T('Roots take up water','根吸收水分'),text:T('Water enters root tissues from moist soil. It reaches water-conducting tubes inside the plant.','水从湿土进入根的组织，再进入植物体内运输水分的管道。')},
    {tab:T('Stem','茎'),state:T('Liquid water','液态水'),title:T('Xylem carries water upward','木质部向上运输水'),text:T('Xylem is water-conducting tissue. Its vessels carry water through the stem into leaf veins.','木质部是运输水分的组织。其中的导管把水沿茎送到叶脉。')},
    {tab:T('Leaf','叶'),state:T('Liquid → vapor','液态水 → 水蒸气'),title:T('Water evaporates inside the leaf','水在叶片内部蒸发'),text:T('Water evaporates from moist cell surfaces into leaf air spaces. Most vapor exits through stomata. This loss is transpiration.','水从湿润的细胞表面蒸发，进入叶片内部空隙。水蒸气主要经气孔散出。这种失水过程叫作蒸腾作用。')},
    {tab:T('Air','空气'),state:T('Water vapor','水蒸气'),title:T('Vapor mixes with chamber air','水蒸气进入上室空气'),text:T('Water vapor is an invisible gas. In the sealed upper chamber, added vapor raises humidity at constant temperature.','水蒸气是不可见的气体。密封上室的温度不变时，水蒸气增多会使湿度升高。')},
    {tab:T('Wall','侧壁'),state:T('Vapor → liquid','水蒸气 → 液态水'),title:T('A cool surface collects droplets','冷表面收集水珠'),text:T('Near a sufficiently cool wall, vapor condenses. Droplets establish a change of state; controls identify the source.','水蒸气在足够冷的壁面附近凝结。水珠说明发生了物态变化；确定来源还需要对照。')}
  ];
  const Q = (en,zh,options,answer,exen,exzh) => ({q:T(en,zh),options:options.map(x=>T(...x)),answer,explain:T(exen,exzh)});
  const quiz = [
    Q('Why seal the gap around the stem?','为什么要密封茎周围的孔隙？',[
      ['To block the direct soil-vapor route','阻断土壤水蒸气的直接路径'],['To stop water entering the roots','阻止水进入根'],['To make the leaves colder','使叶片变冷']],0,
      'The partition separates the air around the soil from the air around the leaves.','隔板把土壤周围的空气与叶片周围的空气分开。'),
    Q('Which comparison best excludes direct soil evaporation?','哪一组比较最能排除土壤直接蒸发的影响？',[
      ['A sealed plant setup and a matching sealed no-plant setup','密封的有植物装置与条件相同的密封无植物装置'],['A plant in sunlight and soil in darkness','阳光下的植物与黑暗中的土壤'],['A sealed plant setup and a no-plant setup with a gap','密封的有植物装置与有缝隙的无植物装置']],0,
      'Both soil chambers must be separated from the upper air. Keep other conditions matched.','两边的土壤都应与上室空气隔开，其他条件保持相同。'),
    Q('Droplets alone establish which process?','只看到水珠，能确定发生了什么过程？',[
      ['Condensation of water vapor','水蒸气凝结'],['All the water came through stomata','所有水都经过气孔'],['The plant made new water','植物制造了新的水']],0,
      'Droplets show vapor becoming liquid. Soil or another source could have supplied the vapor.','水珠说明水蒸气变成液态水。水蒸气也可能来自土壤或其他来源。'),
    Q('With sealed warm walls, A gains humidity without droplets. What does this support?','密封且壁面温暖时，A 的湿度升高但没有水珠。这支持什么判断？',[
      ['The plant released water vapor','植物释放了水蒸气'],['No water left the plant','植物没有失水'],['Vapor must be visible','水蒸气一定可见']],0,
      'Water vapor is invisible. A suitable cool surface is needed for droplets to accumulate.','水蒸气不可见。水珠积累需要合适的冷表面。'),
    Q('What is transpiration?','什么是蒸腾作用？',[
      ['Water loss as vapor from plants, mainly through stomata','植物以水蒸气形式失水，主要经过气孔'],['Soil soaking up rain','土壤吸收雨水'],['Liquid drops forming on a cool wall','液态水珠在冷壁上形成']],0,
      'Water evaporates within leaves and vapor leaves mainly through stomata.','水在叶片内部蒸发，水蒸气主要从气孔散出。'),
    Q('Which cells adjust a stoma’s opening?','哪些细胞调节气孔的开闭？',[
      ['Guard cells','保卫细胞'],['Root hair cells','根毛细胞'],['Xylem vessels','木质部导管']],0,
      'A pair of guard cells changes shape around the pore. Xylem carries water.','一对保卫细胞通过形状变化调节孔隙。木质部运输水分。'),
    Q('Why keep air temperature fixed while comparing humidity?','比较湿度时，为什么要保持空气温度相同？',[
      ['Temperature also changes relative humidity','温度也会影响相对湿度'],['Water cannot evaporate in warm air','温暖空气中水不能蒸发'],['Plants contain no liquid water','植物体内没有液态水']],0,
      'Cooling can raise relative humidity without adding vapor. Constant temperature makes the comparison clearer.','即使没有加入水蒸气，冷却也可能提高相对湿度。恒温使比较更清楚。'),
    Q('What can this model predict reliably?','这个模型适合说明哪一项？',[
      ['How sealing changes the possible routes of water','密封如何改变水可能经过的路径'],['The exact daily water loss of any tree','任意一棵树每天的准确失水量'],['A pore’s size in the photograph','照片中一个气孔的真实大小']],0,
      'The rates are illustrative. Species, light, and stomatal responses are not modeled.','模型速率只作示意，没有模拟物种、光照和气孔反应的差异。')
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {seal:true, plant:true, cold:true, time:30, playing:!reduced.matches, stop:0};
  let curves, last = 0;
  function simulate(hasPlant) {
    let u=45, lower=45, dew=0;
    const data=[{u,lower,dew}];
    for(let i=1;i<=600;i++){
      const leaf=hasPlant ? .85*(100-u)/55 : 0;
      const exchange=state.seal ? 0 : .05*(lower-u);
      const condense=state.cold ? Math.max(0,u-61)*.04 : 0;
      u += .1*(leaf+exchange-condense);
      lower += .1*(.11*(98-lower)-exchange);
      dew += .1*condense*.23; // 1 RH percentage point in 1 L at 25 °C ≈ 0.23 mg water.
      data.push({u,lower,dew});
    }
    return data;
  }
  function sample(data,t=state.time){
    const pos=Math.min(600,Math.max(0,t*10)), i=Math.floor(pos), f=pos-i;
    if(i===600)return data[i];
    return Object.fromEntries(['u','lower','dew'].map(k=>[k,data[i][k]*(1-f)+data[i+1][k]*f]));
  }
  function rebuild(){curves=[simulate(state.plant),simulate(false)];}
  // Geometry is drawn once per language/setup change. Frames only update existing readouts and paths.
  function apparatus(index){
    const plant=index===0&&state.plant;
    const leaves = `<path class="stem" d="M140 327V145Q139 106 160 76"/>
      <g class="leaf"><path d="M140 224Q75 218 62 161Q119 155 140 224Z"/><path d="M141 190Q191 189 217 133Q161 132 141 190Z"/><path d="M141 150Q94 136 95 96Q137 99 141 150Z"/><path d="M147 110Q184 99 190 62Q150 65 147 110Z"/></g>
      <g class="vein"><path d="M140 224 75 173m66 17 63-47m-63 7-38-43m44 3 34-38"/></g>
      <path class="root" d="M140 291v50m0-34-26 15-15 25m41-34 24 18 13 23m-37-28-18 26m42-21 18 4m-68-12-20 3"/>
      <path class="leaf-path vapor-route" d="M84 161Q70 120 87 80M192 140Q221 110 219 71M154 90Q155 69 144 54"/>`;
    const rod = `<path d="M140 315V110" stroke="#8e8e82" stroke-width="7" stroke-linecap="round"/>`;
    const seal = state.seal ? '<path class="seal" d="M122 257h36v14h-36z"/>' : '<path d="M119 259h8m26 0h8" stroke="#e9b67c" stroke-width="3"/><path class="soil-path vapor-route" d="M111 315Q98 280 117 241Q130 207 109 162M167 315Q180 273 163 242Q149 211 169 171"/>';
    const droplets=Array.from({length:16},(_,i)=>`<path class="droplet" data-drop="${i}" d="M${239+(i%2)*7} ${78+i*8}q-5 7 0 8q5-1 0-8" fill="#7ac9e3" stroke="#266b83" stroke-width=".6" opacity="0"/>`).join('');
    return `<article class="chamber"><div class="chamber-head"><span class="badge">${index?'B':'A'}</span><span>${L(plant?words.plant:words.empty)}</span></div><svg class="apparatus" viewBox="0 0 280 400" role="img" aria-labelledby="apparatus-caption-${index}">
      <title id="apparatus-caption-${index}">${L(words.unit)}</title>
      <defs><linearGradient id="glass-${index}"><stop stop-color="#7bc5ce" stop-opacity=".02"/><stop offset=".5" stop-color="#7bc5ce" stop-opacity=".13"/><stop offset="1" stop-color="#7bc5ce" stop-opacity=".03"/></linearGradient></defs>
      <ellipse cx="140" cy="374" rx="102" ry="9" fill="currentColor" opacity=".055"/>
      <path class="glass" d="M35 255 48 60Q49 44 65 44h150q16 0 17 16l13 195Z"/><path class="glass" d="M35 270 49 354q2 11 16 11h150q14 0 16-11l14-84Z"/>
      <path d="M42 306h196l-8 47q-1 8-15 8H65q-14 0-15-8Z" class="soil"/>
      <path d="M47 306q93-10 191 0" fill="none" stroke="#b89a70" stroke-width="3"/>
      <rect x="34" y="257" width="88" height="12" rx="3" fill="#a9977f"/><rect x="158" y="257" width="88" height="12" rx="3" fill="#a9977f"/>
      ${plant?leaves:rod}${seal}
      <path d="M240 77 249 217" stroke="${state.cold?'#7abbd7':'#afaaa0'}" stroke-width="8" stroke-linecap="round"/>${droplets}
      <path d="M56 58Q140 51 222 58M56 58 45 241" stroke="#b6d9dc" stroke-opacity=".45" stroke-width="3" fill="none"/>
      <path d="M24 25h54M205 25h50" class="label-line"/><text x="30" y="20">${L(words.upper)}</text>
      <text x="140" y="393" text-anchor="middle">${L(words.lower)}</text>
      <path d="M145 275v14h75" class="label-line"/><text x="225" y="294" text-anchor="end">${L(state.seal?words.sealed:words.gap)}</text>
      <text x="270" y="85" text-anchor="end" transform="rotate(90 270 85)">${L(state.cold?words.cool:words.warm)}</text>
      </svg><div class="readings"><b data-rh="${index}" data-read-live></b><small>${L(words.rh)}</small><div class="dew-read"><span>${L(words.dew)} </span><span data-dew="${index}" data-read-live></span></div></div></article>`;
  }
  function mount(){
    document.title=L(words.title)+' · '+(Lab.lang==='zh'?'天才课堂':'Genius Classroom');
    $('#chambers').innerHTML=[0,1].map(apparatus).join('');
    const width=innerWidth<=600?360:660;
    $('#chart').setAttribute('viewBox',`0 0 ${width} 260`);
    $('#chart').innerHTML=`${[40,60,80,100].map(v=>`<path d="M48 ${y(v)}H${width-20}" stroke="var(--line)"/><text x="39" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
      ${[0,15,30,45,60].map(t=>`<text x="${x(t)}" y="234" text-anchor="middle">${t}</text>`).join('')}
      <text x="16" y="15">%</text><text x="${width-20}" y="256" text-anchor="end">${L(words.time)}</text>
      <path id="trace-b" fill="none" stroke="var(--ochre)" stroke-width="4" stroke-dasharray="8 6"/>
      <path id="trace-a" fill="none" stroke="var(--water)" stroke-width="3"/>
      <path id="clock-line" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="2 5"/>
      <circle id="dot-b" r="5" fill="var(--ochre)"/><circle id="dot-a" r="4" fill="var(--water)"/>`;
    document.querySelectorAll('[data-setting]').forEach(b=>b.setAttribute('aria-pressed',String(state[b.dataset.setting]===Boolean(+b.dataset.value))));
    $('[data-aria-zh]').setAttribute('aria-label',Lab.lang==='zh'?'水的路径':'Water route');
    const img=$('.micrograph img'); img.alt=Lab.lang==='zh'?img.dataset.altZh:'Microscope photograph of leaf epidermal cells and stomata';
    render();
  }
  function x(t){return 48+t/60*((innerWidth<=600?360:660)-72);}
  function y(h){return 211-(h-40)/60*184;}
  function render(){
    const t=state.time, a=sample(curves[0]),b=sample(curves[1]);
    $('#time').value=t;
    $('#time-value').textContent=`${t.toFixed(1)} ${L(words.minute)}`;
    $('#time').setAttribute('aria-valuetext',$('#time-value').textContent);
    const playLabel=L(state.playing?words.pause:t>=60?words.end:words.play);
    $('#play').textContent=playLabel;
    $('#quick-play').textContent=playLabel;
    $('#quick-gap').textContent=L(state.seal?words.openGaps:words.closeGaps);
    $('#quick-wall').textContent=L(state.cold?words.warmWalls:words.coolWalls);
    $('#difference').textContent=Lab.lang==='zh'?`${(a.u-b.u).toFixed(1)} 个百分点`:`${(a.u-b.u).toFixed(1)} percentage points`;
    syncMotion();
    [a,b].forEach((v,i)=>{
      $(`[data-rh="${i}"]`).textContent=`${v.u.toFixed(1)}%`;
      $(`[data-dew="${i}"]`).textContent=`${v.dew.toFixed(2)} µL`;
      document.querySelectorAll(`.chamber:nth-child(${i+1}) [data-drop]`).forEach(d=>{const n=+d.dataset.drop;d.style.opacity=state.cold&&v.dew>(n+1)*.06?'1':'0';});
      const points=[];
      for(let k=0;k<=Math.floor(t*10);k++)points.push(`${k?'L':'M'}${x(k/10).toFixed(2)},${y(curves[i][k].u).toFixed(2)}`);
      points.push(`L${x(t).toFixed(2)},${y(v.u).toFixed(2)}`);
      $(`#trace-${i?'b':'a'}`).setAttribute('d',points.join(' '));
      const dot=$(`#dot-${i?'b':'a'}`);dot.setAttribute('cx',x(t));dot.setAttribute('cy',y(v.u));
    });
    $('#clock-line').setAttribute('d',`M${x(t)},25V213`);
    const finding=t<.05?words.start:!state.plant?words.noPlant:!state.seal?words.withGap:state.cold?(a.dew>.06?words.sealedCool:words.beforeDew):words.sealedWarm;
    if($('#finding').dataset.shown!==L(finding))$('#finding').textContent=$('#finding').dataset.shown=L(finding);
    // No future data appears: the table and traces stop at the shared clock.
    const times=[0,15,30,45,60].filter(v=>v<=t);
    if(!times.some(v=>Math.abs(v-t)<.05))times.push(t);
    $('#data-rows').innerHTML=times.map(v=>`<tr><td>${v.toFixed(1)}</td><td>${sample(curves[0],v).u.toFixed(1)}</td><td>${sample(curves[1],v).u.toFixed(1)}</td></tr>`).join('');
  }
  const routeDrawing=`<path d="M15 190H93M88 190Q103 184 116 192L168 187" stroke="#9c7754" stroke-width="30" fill="none"/>
    <path d="M104 188Q126 173 145 180M116 191l-6 22m16-25 18 18" stroke="#dac795" stroke-width="3" fill="none"/>
    <path d="M162 196V123Q161 84 194 63" fill="none" stroke="#72a975" stroke-width="12"/>
    <path d="M164 127Q201 79 249 98Q228 143 164 127Z" fill="#42916c"/><path d="M165 127 230 106" stroke="#c9e2a4" stroke-width="2"/>
    <path d="M165 191V127L215 110" stroke="#83cce8" stroke-width="3" fill="none"/>
    <path d="M252 107Q299 78 352 99" stroke="#64a8b1" stroke-width="3" fill="none" stroke-dasharray="3 7"/>
    <path d="M394 45v150" stroke="#75bfd6" stroke-width="12" stroke-linecap="round"/>
    <g fill="#8ccddd" stroke="#397c90"><path d="M378 84q-12 19 0 20q12-1 0-20Z"/><path d="M373 132q-9 15 0 15q9 0 0-15Z"/></g>`;
  function renderRoute(){
    $('#route-tabs').innerHTML=stops.map((s,i)=>`<button type="button" data-stop="${i}" aria-pressed="${state.stop===i}"><small>${String(i+1).padStart(2,'0')}</small>${L(s.tab)}</button>`).join('');
    const d=stops[state.stop];
    $('#route-state').textContent=L(d.state);$('#route-title').textContent=L(d.title);$('#route-text').textContent=L(d.text);
    const positions=[[112,185],[163,152],[210,114],[309,92],[392,119]],p=positions[state.stop];
    $('#route-art').innerHTML=routeDrawing+`<circle cx="${p[0]}" cy="${p[1]}" r="30" stroke="var(--water)" stroke-width="2" fill="none"/><circle cx="${p[0]}" cy="${p[1]}" r="36" stroke="var(--water)" stroke-opacity=".3" fill="none"/>`;
  }
  function defaultRun(play){timeDrag=null;cancelledTimeDrag=false;Object.assign(state,{seal:true,plant:true,cold:true,time:0,playing:play});rebuild();mount();last=0;}
  document.querySelectorAll('[data-setting]').forEach(btn=>btn.addEventListener('click',()=>{state[btn.dataset.setting]=Boolean(+btn.dataset.value);rebuild();mount();}));
  let timeDrag, cancelledTimeDrag=false;
  $('#time').addEventListener('input',()=>{
    if(cancelledTimeDrag){render();return;}
    state.time=+$('#time').value;state.playing=false;render();
  });
  $('#time').addEventListener('pointerdown',()=>{cancelledTimeDrag=false;timeDrag={time:state.time,playing:state.playing};});
  $('#time').addEventListener('keydown',e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','PageUp','PageDown'].includes(e.key))cancelledTimeDrag=false;
    if(e.key==='Escape'&&timeDrag){e.preventDefault();cancelTimeDrag();}
  });
  function cancelTimeDrag(){
    if(timeDrag){Object.assign(state,timeDrag);timeDrag=null;cancelledTimeDrag=true;last=0;render();}
  }
  $('#time').addEventListener('pointercancel',cancelTimeDrag);
  $('#time').addEventListener('lostpointercapture',cancelTimeDrag);
  window.addEventListener('pointerup',()=>{timeDrag=null;});
  function togglePlay(){if(state.time>=60)state.time=0;state.playing=!state.playing;last=0;render();}
  $('#play').addEventListener('click',togglePlay);
  $('#quick-play').addEventListener('click',togglePlay);
  $('#replay').addEventListener('click',()=>defaultRun(true));
  $('#reset').addEventListener('click',()=>defaultRun(false));
  $('#quick-gap').addEventListener('click',()=>{state.seal=!state.seal;rebuild();mount();});
  $('#quick-wall').addEventListener('click',()=>{state.cold=!state.cold;rebuild();mount();});
  let resizeFrame;
  window.addEventListener('resize',()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(mount);});
  $('#route-tabs').addEventListener('click',e=>{const btn=e.target.closest('[data-stop]');if(!btn)return;state.stop=+btn.dataset.stop;const index=state.stop;renderRoute();$(`[data-stop="${index}"]`).focus();});
  $('#route-speak').addEventListener('click',()=>{const d=stops[state.stop];Lab.speak(`${L(d.title)}. ${L(d.text)}`);});
  document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>{
    Object.assign(state,{seal:true,plant:true,cold:true,time:45,playing:false});
    if(btn.dataset.preset==='gap')state.seal=false;
    if(btn.dataset.preset==='empty')state.plant=false;
    if(btn.dataset.preset==='warm')state.cold=false;
    rebuild();mount();$('#experiment').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    $('#quick-gap').focus({preventScroll:true});
  }));
  let inView=true;
  function syncMotion(){
    $('.exhibit').classList.toggle('bench-paused',!state.playing||!inView||document.hidden);
  }
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;last=0;syncMotion();},{threshold:.03}).observe($('#experiment'));
  document.addEventListener('visibilitychange',()=>{last=0;syncMotion();});
  reduced.addEventListener('change',()=>{if(reduced.matches){state.playing=false;render();}});
  function frame(now){
    if(state.playing&&inView&&!document.hidden){
      if(last){state.time=Math.min(60,state.time+Math.min((now-last)/1000,.1)*2);if(state.time>=60)state.playing=false;render();}
      last=now;
    }else last=0;
    requestAnimationFrame(frame);
  }
  rebuild();
  Lab.ready(()=>{
    Lab.quiz($('#quiz'),quiz,{count:8});
    $('#quiz .feedback').setAttribute('role','status');
    $('#quiz .feedback').setAttribute('aria-atomic','true');
    $('#quiz').addEventListener('click',e=>{
      if(e.target.closest('.qnext'))queueMicrotask(()=>{
        ($('#quiz .opt')||$('#quiz .qnext')).focus({preventScroll:true});
      });
    });
    // The shared quiz supplies changing counters. Keep them on the live read-aloud path locally.
    const markQuizLive=()=>$('#quiz').querySelectorAll('.qtext small[data-noread],.qtext span[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
    new MutationObserver(markQuizLive).observe($('#quiz'),{childList:true,subtree:true});
    markQuizLive();
    // Lab.quiz registers its bank too. The explicit guarded pool includes every dynamic panel and label.
    if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool([
      ...authored,...fixed.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]),
      // Register the exact compound strings sent by the stop's read button.
      ...stops.flatMap(s=>['en','zh'].map(lang=>[`${s.title[lang]}. ${s.text[lang]}`,lang])),
      // Shared quiz feedback includes the correct option when an answer is wrong.
      ...quiz.flatMap(q=>[
        ['❌ Not quite. Answer: '+q.options[q.answer].en,'en'],
        ['❌ 不对，正确答案：'+q.options[q.answer].zh,'zh']
      ]),
      ['✅ Correct!','en'],['✅ 答对了！','zh'],
      ['Next question ▶','en'],['下一题 ▶','zh'],
      ['Play again ↺','en'],['再来一轮 ↺','zh'],
      ['CC BY-SA 4.0','en'],['CC BY-SA 4.0','zh']
    ]);
    Lab.onLang(()=>{mount();renderRoute();});
    requestAnimationFrame(frame);
  });
})();
