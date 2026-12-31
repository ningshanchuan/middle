/* A wagon-handling model, not a reconstruction of a particular historical ferry. */
(() => {
  'use strict';
  const host = document.querySelector('#f04-crossing');
  const $ = s => host.querySelector(s), B = (en,zh) => ({en,zh}), L = x => Lab.L(x);
  const T = {
    split:B('Uncouple into short groups','解开车钩，分成短组'), load:B('Roll a group onto the ferry','把一组车厢推上渡船'),
    sail:B('Carry the wagons across','把车厢渡到对岸'), unload:B('Roll the group ashore','把这组车厢卸到岸上'),
    back:B('Bring the empty ferry back','空船返回'), couple:B('Couple the train again','重新连接车厢'),
    cross:B('Drive the whole train across','整列火车过桥'), done:B('Start this crossing again','重做这次过江'),
    show:B('Show me','演示给我看'), pause:B('Pause demonstration','暂停演示'),
    ready:B('The train is waiting. First, uncouple the wagons into groups that fit the ferry.','火车在岸边等候。先解开车钩，按渡船容量分组。'),
    separated:B('The gaps show the groups. Each group has at most three wagons.','车厢之间的空隙表示分组。每组最多三节。'),
    loaded:B('The group is on the ferry’s rails. Now carry it across the river.','这组车厢已停在渡船的铁轨上。现在渡江。'),
    arrived:B('The loaded ferry has reached the other bank. Roll its wagons ashore.','渡船已到对岸。把船上的车厢卸到岸上。'),
    more:B('These wagons are ashore. The empty ferry must return for the next group.','这组车厢已上岸。空船要返回接下一组。'),
    returned:B('The ferry is back. Load the next group.','渡船已返回。装上下一组。'),
    all:B('Every wagon is across. Join the groups into one train again.','所有车厢已渡江。把各组重新连成一列火车。'),
    finished:B('The wagons are coupled again. Compare the same train on the 1957 bridge.','车厢已重新连接。再比较同一列火车走1957年的大桥。'),
    bridgeReady:B('The railway is on the lower deck. Keep the wagons coupled and drive across.','铁路在下层。车厢保持相连，整列开过去。'),
    bridgeDone:B('The whole train is across. No loading, unloading or empty ferry return was needed.','整列火车已到对岸。省去了装船、卸船和空船返回。'),
    group:B('Ferry groups','轮渡分组'), upper:B('Upper deck: road','上层：公路'), lower:B('Lower deck: railway','下层：铁路'),
    railFerry:B('A ferry with rails. The small window shows it larger; the dashed boxes mark the three wagon places.','铺有铁轨的渡船。上方小窗是这条船的放大图，虚线框标出三节车厢的位置。'), truss:B('The steel triangles sit between the decks. Eight river piers support nine spans.','两层桥面之间有钢三角形。八个江中桥墩支撑九孔钢梁。'), diagram:B('Wagon ferry and double-deck steel-truss bridge across a wide river','宽阔江面上的车厢轮渡和双层钢桁架大桥'),
    method:B('Crossing method','过江方式'), wagons:B('Number of wagons','车厢数'), log:B('Handling steps','操作步骤'),
    noSteps:B('No handling steps yet.','还没有操作记录。'), ferry:B('Ferry','轮渡'), bridge:B('Bridge','大桥')
  };
  Lab.readAll(() => Object.values(T).flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
  const state = { n:7, mode:'ferry', phase:'split', delivered:0, batch:0, side:0, separated:false, coupled:false,
    loaded:0, empty:0, steps:[], bridgeSteps:[], demo:false, visible:false, introduced:false };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  const svg = $('#f04-train-scene');
  // Nine truss spans and eight river piers, matching the bridge's basic structure.
  const truss = Array.from({length:9},(_,i) => {const x=228+i*34;return `<path d="M${x} 155h34v-43h-34z M${x} 112l34 43 M${x} 155l34-43 M${x+17} 112v43 M${x} 133.5h34"/>`;}).join('');
  const piers = Array.from({length:8},(_,i)=>`<path d="M${255+i*34} 158h14l-2 109h-10z"/>`).join('');
  svg.innerHTML = `<defs><g id="f04-wagon"><rect x="0" y="0" width="23" height="20" rx="3" fill="#c47a39" stroke="#513f2f" stroke-width="1.5"/><path d="M5 3v14m7-14v14m6-14v14" stroke="#e9b675"/><path d="M-3 21h29" stroke="#3b3d40" stroke-width="2"/><circle cx="5" cy="24" r="4" fill="#283e46"/><circle cx="18" cy="24" r="4" fill="#283e46"/></g><g id="f04-engine"><rect x="0" y="-9" width="20" height="31" rx="2" fill="#284c50"/><rect x="22" y="1" width="22" height="20" rx="3" fill="#284c50"/><path d="M26 0v-11h9V0" fill="#284c50"/><rect x="4" y="-4" width="11" height="10" fill="#e4eee7"/><path d="M-2 22h49" stroke="#222e32" stroke-width="3"/><circle cx="9" cy="25" r="6" fill="#29343d" stroke="#c6d1d3"/><circle cx="26" cy="25" r="6" fill="#29343d" stroke="#c6d1d3"/><circle cx="40" cy="25" r="5" fill="#29343d" stroke="#c6d1d3"/></g></defs>
    <rect class="f04-sky" width="760" height="360" fill="#e6f0ec"/>
    <path d="M218 203Q380 180 542 203V360H218Z" fill="var(--water)"/>
    <path class="f04-bank" d="M0 180Q140 145 228 195V360H0Z M532 195Q625 145 760 180V360H532Z" fill="#91ad7c"/>
    <g stroke="#a6cdd0" opacity=".6" stroke-width="2"><path d="M280 290h50m40 28h70m-98-60h55m55 32h40m-220 46h40"/></g>
    <g id="f04-bridge-art"><g fill="#c0b7a0" stroke="#6d776f">${piers}</g><g stroke="var(--steel)" stroke-width="3" fill="none">${truss}<path d="M0 111H760 M0 158H760"/></g><path d="M0 104H760" stroke="#7b8b8c" stroke-width="8"/><path d="M0 150H760" stroke="#384d55" stroke-width="3"/><g fill="#c9bea0" stroke="#6d776f"><path d="M208 159v-70h15v70m314 0v-70h15v70"/><path d="M204 89l11-9 12 9m306 0 11-9 12 9" fill="#627668"/></g><g fill="#b45135"><path d="M363 95h23v8h-23z M367 91h12v4h-12z"/></g></g>
    <g id="f04-ferry-rails" stroke="#40565b" stroke-width="3"><path d="M0 244H228M532 244H760 M0 249H228M532 249H760"/><path d="M202 247l28 8m300 0 28-8" stroke="#c3b290" stroke-width="8"/></g>
    <g id="f04-ferry" class="f04-mover"><g id="f04-ferry-body"><path d="M-10 255H103l-13 20H2Z" fill="#c8ae78" stroke="#314c52" stroke-width="2"/><path d="M-2 250H95m-97-5H95" stroke="#344b50" stroke-width="3"/><path d="M-7 252v-23H5v23" fill="#f4e4b9"/><rect x="-5" y="232" width="8" height="8" fill="#3b7382"/></g></g>
    <g id="f04-ferry-zoom"><rect x="240" y="24" width="280" height="132" rx="15" fill="var(--surface-2)" stroke="#789297" stroke-width="2"/><use href="#f04-ferry-body" transform="translate(278 -402) scale(2)"/><g fill="none" stroke="#789297" stroke-dasharray="5 5" stroke-width="2"><rect x="298" y="32" width="46" height="65" rx="4"/><rect x="348" y="32" width="46" height="65" rx="4"/><rect x="398" y="32" width="46" height="65" rx="4"/></g><g id="f04-zoom-wagons"></g><path d="M380 164v22m-6-7 6 7 6-7" stroke="#789297" stroke-width="2" fill="none"/></g>
    <g id="f04-couplers" stroke="#314c52" stroke-width="2"></g>
    <g id="f04-wagons"></g><use id="f04-loco" class="f04-mover" href="#f04-engine"/><use id="f04-shunter" href="#f04-engine" transform="translate(710 214)"/>
    <g id="f04-ripples" stroke="#d6e7e5" fill="none" stroke-width="2"><path d="M0 0h24m-9 7h27"/></g>`;
  function buildWagons(){ $('#f04-wagons').innerHTML = Array.from({length:state.n},(_,i)=>`<use class="f04-mover" data-wagon="${i}" href="#f04-wagon"/>`).join(''); }
  function current(){ return state.mode === 'bridge' ? state.bridgeSteps : state.steps; }
  function phase(){ return state.mode === 'bridge' ? (state.bridgeSteps.length ? 'done' : 'cross') : state.phase; }
  function stop(){ state.demo=false; clearTimeout(timer); renderButtons(); }
  function renderButtons(){ $('#f04-show-train').textContent=L(state.demo?T.pause:T.show); $('#f04-train-step').textContent=L(T[phase()]); }
  function render(){
    const bridge=state.mode==='bridge', crossed=bridge&&state.bridgeSteps.length>0;
    host.dataset.mode=state.mode; host.dataset.phase=phase();
    $('#f04-bridge-art').style.display=bridge?'':'none'; $('#f04-ferry').style.display=bridge?'none':'';
    $('#f04-ferry-zoom').style.display=bridge?'none':'';
    $('#f04-zoom-wagons').innerHTML=Array.from({length:state.batch},(_,i)=>`<use href="#f04-wagon" transform="translate(${298+i*50} 32) scale(2)"/>`).join('');
    $('#f04-shunter').style.display=bridge?'none':'';
    $('#f04-ferry-rails').style.display=bridge?'none':''; $('#f04-ripples').style.display=bridge?'none':'';
    const fx=state.side?532:228;
    $('#f04-ferry').setAttribute('transform',`translate(${state.side?438:228} 0)`);
    const pts=[];
    host.querySelectorAll('[data-wagon]').forEach((w,i)=>{
      let x,y;
      if(bridge){x=(crossed?710:190)-(state.n-i)*17-6;y=123;}
      else if(i<state.delivered){x=542+i*17+Math.floor(i/3)*9;y=217;}
      else if(i<state.delivered+state.batch){x=fx+(state.side?-84:10)+(i-state.delivered)*25;y=217;}
      else {x=55+i*17+(state.separated?Math.floor(i/3)*10:0);y=217;}
      if(!bridge&&state.coupled)x=542+i*17;
      const onFerry=!bridge&&i>=state.delivered&&i<state.delivered+state.batch;
      w.setAttribute('transform',`translate(${x} ${y})${onFerry?'':' scale(.68 1)'}`);pts.push([x,y,onFerry?23:16]);
    });
    $('#f04-loco').setAttribute('transform',`translate(${bridge?(crossed?710:190):5} ${bridge?120:214})`);
    $('#f04-shunter').setAttribute('transform',`translate(${542+state.n*17+(state.coupled?3:18)} 214)`);
    // Couplers disappear at the group boundaries when the train is uncoupled.
    $('#f04-couplers').innerHTML=pts.slice(1).map((p,i)=>!bridge&&state.separated&&!state.coupled&&((i+1)%3===0||i+1===state.delivered||i+1===state.delivered+state.batch)?'':`<path d="M${pts[i][0]+pts[i][2]} ${p[1]+17}H${p[0]}"/>`).join('');
    $('#f04-ripples').setAttribute('transform',`translate(${state.side?450:235} 285)`);
    svg.setAttribute('aria-label',L(T.diagram));
    $('#f04-scene-caption').textContent=L(bridge?T.truss:T.railFerry);
    $('[role=group]').setAttribute('aria-label',L(T.method));
    $('#f04-wagon-number').setAttribute('aria-label',L(T.wagons));
    $('#f04-train-log').setAttribute('aria-label',L(T.log));
    let msg=bridge?(crossed?T.bridgeDone:T.bridgeReady):({split:T.ready,load:state.delivered?T.returned:T.separated, sail:T.loaded,unload:T.arrived,back:T.more,couple:T.all,done:T.finished})[state.phase];
    $('#f04-train-status').textContent=L(msg);
    const trips=Math.ceil(state.n/3), q=Math.floor(state.n/3), rem=state.n%3;
    $('#f04-wagon-value').textContent=state.n;
    $('#f04-division').textContent=L(B(`${state.n} ÷ 3 = ${q} remainder ${rem}. ${trips} loaded trips.`,`${state.n} ÷ 3 = ${q} 余 ${rem}。载车需 ${trips} 趟。`));
    $('#f04-rounding').textContent=L(rem?B(`The last ${rem} wagon${rem===1?'':'s'} still need a ferry trip. Round up to ${trips}.`,`最后 ${rem} 节仍需一趟船。向上取整，得 ${trips} 趟。`):B('No wagons are left over. No extra loaded trip is needed.','没有剩余车厢，无需多加一趟。'));
    $('#f04-ferry-count').textContent=L(B(`Ferry: ${state.steps.length} steps · ${state.loaded} loaded trip${state.loaded===1?'':'s'} · ${state.empty} empty return${state.empty===1?'':'s'}`, `轮渡：${state.steps.length} 步 · 载车 ${state.loaded} 趟 · 空返 ${state.empty} 趟`));
    $('#f04-bridge-count').textContent=L(B(`Bridge: ${state.bridgeSteps.length} step${state.bridgeSteps.length===1?'':'s'} · ${state.bridgeSteps.length} whole-train crossing${state.bridgeSteps.length===1?'':'s'}`, `大桥：${state.bridgeSteps.length} 步 · 整列过江 ${state.bridgeSteps.length} 次`));
    const log=$('#f04-train-log');log.replaceChildren(...current().map(x=>{const li=document.createElement('li');li.textContent=L(x);return li;}));
    if(!current().length){const li=document.createElement('li');li.textContent=L(T.noSteps);log.append(li);}
    log.scrollTop=log.scrollHeight;
    host.querySelectorAll('[data-cross-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.crossMode===state.mode)));
    renderButtons();
  }
  function step(){
    const p=phase();if(p==='done'){reset(state.mode);return;}
    current().push(T[p]);
    if(state.mode==='bridge'){render();return;}
    if(p==='split'){state.separated=true;state.phase='load';}
    else if(p==='load'){state.batch=Math.min(3,state.n-state.delivered);state.phase='sail';}
    else if(p==='sail'){state.side=1;state.loaded++;state.phase='unload';}
    else if(p==='unload'){state.delivered+=state.batch;state.batch=0;state.phase=state.delivered===state.n?'couple':'back';}
    else if(p==='back'){state.side=0;state.empty++;state.phase='load';}
    else if(p==='couple'){state.coupled=true;state.phase='done';}
    render();
  }
  function reset(mode='ferry',all=false){stop();state.mode=mode;if(all||mode==='ferry'){Object.assign(state,{phase:'split',delivered:0,batch:0,side:0,separated:false,coupled:false,loaded:0,empty:0,steps:[]});}if(all||mode==='bridge')state.bridgeSteps=[];buildWagons();render();}
  function schedule(){clearTimeout(timer);if(!state.demo||!state.visible||document.hidden)return;timer=setTimeout(()=>{if(!state.demo)return;step();if(phase()==='done')stop();else schedule();},1700);}
  $('#f04-train-step').onclick=()=>{stop();step();};
  $('#f04-show-train').onclick=()=>{if(state.demo)return stop();if(motion.matches){step();return;}if(phase()==='done')reset(state.mode);state.demo=true;renderButtons();schedule();};
  $('#f04-train-reset').onclick=()=>reset('ferry',true);
  $('#f04-wagon-number').oninput=e=>{state.n=+e.target.value;reset('ferry',true);};
  host.querySelectorAll('[data-cross-mode]').forEach(b=>b.onclick=()=>{stop();state.mode=b.dataset.crossMode;render();});
  // A pointer or keyboard action takes over before the next demonstration step.
  host.addEventListener('pointerdown',e=>{state.introduced=true;if(!e.target.closest('#f04-show-train'))stop();});
  host.addEventListener('keydown',e=>{state.introduced=true;if(!e.target.closest('#f04-show-train'))stop();});
  new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;svg.classList.toggle('f04-paused',!state.visible);if(state.visible&&!state.introduced){state.introduced=true;if(!motion.matches){state.demo=true;renderButtons();}}schedule();},{threshold:.25}).observe(svg);
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',()=>{if(motion.matches)stop();});
  Lab.onLang(render);buildWagons();render();
})();
