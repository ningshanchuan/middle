/* Four authored clues, using the existing map's stop keys and chronology. */
(() => {
  'use strict';
  const root=document.querySelector('#f04-notes'), $=s=>root.querySelector(s), B=(en,zh)=>({en,zh}), L=x=>Lab.L(x);
  const notes=[
    {key:'jinsha',name:B('Jinsha River · Jiaopingdu','金沙江·皎平渡'),py:'Jīnshā Jiāng · Jiǎopíngdù',date:B('Early May 1935','1935年5月初'),
      note:B('We crossed the river in small boats. The crossings continued for several days.','我们坐小船渡江。渡运持续了好几天。'),
      clue:B('“Small boats” and “several days” point to the Jinsha crossing at Jiaopingdu.','“小船”和“好几天”指向皎平渡渡过金沙江。'),
      land:B('Here the Jinsha River runs through a deep valley. Boats carried people between the banks.','这里的金沙江流经深谷。小船往返两岸载人过江。'),
      short:B('River valley · boat crossing','河谷·乘船渡江'),icon:'≈'},
    {key:'luding',name:B('Luding Bridge · Dadu River','泸定桥·大渡河'),py:'Lúdìng Qiáo · Dàdù Hé',date:B('May 1935','1935年5月'),
      note:B('Iron chains stretch between the two banks. The river flows below the bridge.','铁链连着两岸。桥下流着江水。'),
      clue:B('“Iron chains” point to Luding Bridge over the Dadu River.','“铁链”指向大渡河上的泸定桥。'),
      land:B('Luding Bridge hangs from iron chains above the Dadu River in a mountain valley.','泸定桥用铁链悬在大渡河上，周围是山谷。'),
      short:B('River valley · iron-chain bridge','河谷·铁索桥'),icon:'⌒'},
    {key:'xueshan',name:B('Jiajin Mountain','夹金山'),py:'Jiājīn Shān',date:B('June 1935','1935年6月'),
      note:B('Snow lies under our feet. We are high in the mountains, where the air is thin.','脚下是积雪。我们走在高山上，空气稀薄。'),
      clue:B('“Snow”, “high” and “thin air” point to Jiajin Mountain.','“积雪”“高山”“空气稀薄”指向夹金山。'),
      land:B('The crossing is over 4,000 metres high. Snow and cold made walking difficult, even in June.','翻越的高山海拔超过4000米。即使在六月，积雪和寒冷也使行走困难。'),
      short:B('High mountain · snow and thin air','高山·积雪与稀薄空气'),icon:'△'},
    {key:'caodi',name:B('Songpan grasslands','松潘草地'),py:'Sōngpān Cǎodì',date:B('August 1935','1935年8月'),
      note:B('Water lies between the clumps of grass. The ground is soft, and food is scarce.','草丛间积着水。地面松软，粮食也很少。'),
      clue:B('“Water”, “soft ground” and scarce food point to the marshy Songpan grasslands.','“积水”“松软的地面”和缺粮指向松潘沼泽草地。'),
      land:B('These northwest Sichuan grasslands include cold, waterlogged marshes. Grass can hide soft mud beneath it.','川西北这片草地有寒冷、积水的沼泽。草下面可能是松软的泥。'),
      short:B('High grasslands · marshy ground','高地草原·沼泽'),icon:'♧'}
  ];
  const T={
    show:B('Show me','指给我看'), pause:B('Pause the scene','暂停画面'), play:B('Move the scene','播放画面'),
    stops:B('Stops on the route map','路线图上的站点'),
    altAir:B('High mountain and widely spaced air dots','高山与稀疏分布的空气圆点'),
    altCold:B('Thermometer and snow','温度计与雪花'),
    altWet:B('A boot pressing into wet ground','靴子踩在湿地上'),
    altFood:B('A bowl with very little grain','碗里只有少量粮食'),
    prompt:B('Choose a stop here or tap the same stop on the map above. The drawing follows your choice.','在这里选一站，或点上方地图的同名站点。画面会显示所选地貌。'),
    same:B('The note and this landscape fit.','便条中的线索与这处地貌相符。'),
    other:B('You can look around here too. Compare this landscape with the words in the note.','这里也可以看看。把眼前地貌与便条中的词对照。'),
    air:B('Thin air: each breath brings less oxygen at high altitude, so walking takes more effort.','空气稀薄：高处每次呼吸获得的氧气较少，走路更费力。'),
    cold:B('Cold: low temperatures and wet clothing make the body lose heat.','寒冷：低温和湿衣服会让身体散失热量。'),
    wet:B('Wet ground: waterlogged mud can give way under a person’s weight.','湿地：积水的软泥可能承受不住人的重量。'),
    food:B('Little food: without enough food, people have less energy for a long walk.','缺粮：食物不足，人就缺少长途行走所需的能量。')
  };
  Lab.readAll(()=>[...Object.values(T),...notes.flatMap(n=>[n.name,n.date,n.note,n.clue,n.land,n.short]),B('This note belongs at','这张便条对应'),B('You opened','你打开的是')].flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const state={note:0,chosen:3,answered:false,visible:false,running:false,touched:false,time:0,last:0,raf:0};
  const river=`<path d="M0 75L125 35 245 145 265 380H0Z" fill="#7e957f"/><path d="M760 52L628 30 535 145 502 380H760Z" fill="#6b8370"/><path d="M345 110Q415 135 385 210T435 380H255Q365 263 323 215T345 110Z" fill="#38829a"/><g stroke="#b4d3d8" stroke-width="3" fill="none"><path d="M335 168h35m-11 85h34m-60 60h70m-51 28h28"/></g>`;
  const boat=`<g id="f04-land-motion"><path d="M300 250h100l-14 22h-68z" fill="#79553b" stroke="#3d4647" stroke-width="3"/><path d="M320 249v-14h60v14" fill="#b89564"/><path d="M370 239l31 35" stroke="#d5c09a" stroke-width="4"/><g fill="#475a65"><circle cx="337" cy="225" r="6"/><path d="M332 232h10l4 16h-18z"/><circle cx="362" cy="225" r="6"/><path d="M357 232h10l4 16h-18z"/></g></g>`;
  function bridge(){
    const deck=Array.from({length:9},(_,i)=>`<path d="M145 ${202+i*2.7}Q380 ${257+i*2.7} 610 ${202+i*2.7}"/>`).join('');
    const side=Array.from({length:4},(_,i)=>`<path d="M145 ${156+i*9}Q380 ${214+i*9} 610 ${156+i*9}"/>`).join('');
    const links=Array.from({length:18},(_,i)=>{const x=155+i*25,t=(x-145)/465,y=168+4*51*t*(1-t);return `<path d="M${x} ${y}v48"/>`;}).join('');
    return `${river}<g class="f04-landmark"><g fill="#9f9480" stroke="#5e675f" stroke-width="3"><path d="M116 249v-93h42v93zm481 0v-93h42v93z"/></g><g stroke="#40545b" stroke-width="3" fill="none">${deck}${side}${links}</g><g fill="#b79975" stroke="#49534c" stroke-width="2"><path d="M111 156h50v-39h-50z m481 0h50v-39h-50z"/><path d="M102 118l34-20 34 20z m481 0 34-20 34 20z" fill="#5f6050"/></g><path d="M145 205Q380 260 610 205" stroke="#d0c5a5" fill="none" stroke-width="5" opacity=".7"/></g><g id="f04-land-motion" fill="none" stroke="#b9dbe2" stroke-width="3"><path d="M305 302h60m38 22h44m-96 25h38"/></g>`;
  }
  const snow=`<path d="M0 300L130 155 205 248 355 48 490 222 578 115 760 295V380H0Z" fill="#748a91"/><path d="M225 220L355 48 470 195 402 166 372 195 341 154 303 204 284 183Z M490 222l88-107 95 94-71-33-22 25-27-27Z" fill="#f2f5ef"/><path d="M0 355l185-45 115 18 100-65 152 43 208 12v62H0Z" fill="#d3e0dd"/><path d="M320 360l-29-19 32-20-12-19 42-29-13-30" stroke="#6f8992" stroke-width="4" fill="none" stroke-dasharray="6 8"/><g id="f04-land-motion" stroke="#f5f7f4" stroke-width="3"><path d="M125 115h34m70 20h24m212-29h48m37 125h42M150 245h24"/></g>`;
  const grass=`<path d="M0 205Q150 139 320 185T760 175V380H0Z" fill="#90aa75"/><path d="M0 285Q180 232 350 277T760 250V380H0Z" fill="#6f946e"/><g fill="#5895a0" stroke="#447e86" stroke-width="2"><ellipse cx="175" cy="260" rx="88" ry="20"/><ellipse cx="450" cy="311" rx="125" ry="26"/><ellipse cx="645" cy="230" rx="60" ry="13"/><ellipse cx="98" cy="344" rx="70" ry="17"/></g><g stroke="#3f654c" stroke-width="4" fill="none">${[[70,240],[260,270],[330,225],[590,307],[690,355],[230,357],[510,229]].map(([x,y])=>`<path d="M${x} ${y}q-24-12-20-40m20 40q-9-24 3-52m-3 52q13-21 28-33m-28 33q-3-23-10-30"/>`).join('')}</g><g id="f04-land-motion" stroke="#c5e2dd" fill="none" stroke-width="2"><ellipse cx="450" cy="310" rx="56" ry="8"/><ellipse cx="175" cy="258" rx="35" ry="5"/></g>`;
  function scene(){
    const n=notes[state.chosen], art=[river+boat,bridge(),snow,grass][state.chosen];
    $('#f04-landscape').innerHTML=`<rect class="f04-sky" width="760" height="380" fill="#d8e9eb"/><g class="f04-cloud" fill="#f0f4ec" opacity=".75"><path d="M70 70q10-27 37-15 17-28 43-2 28-5 31 20H70Z"/><path d="M520 60q10-20 30-12 17-20 35-2 25-6 34 18H520Z"/></g><g class="f04-landmark">${art}</g>`;
    $('#f04-landscape').setAttribute('aria-label',L(n.name)+'. '+L(n.land));
    $('#f04-land-name').textContent=L(n.name);
    $('#f04-land-caption').textContent=L(n.land);
  }
  function buttons(){ $('#f04-scene-play').textContent=L(state.running?T.pause:T.play);$('#f04-scene-play').setAttribute('aria-pressed',String(state.running)); }
  function render(){
    const n=notes[state.note];root.dataset.note=n.key;root.dataset.chosen=notes[state.chosen].key;
    $('.f04-places').setAttribute('aria-label',L(T.stops));
    root.querySelectorAll('.f04-terrain-strip svg').forEach((el,i)=>el.setAttribute('aria-label',L([T.altAir,T.altCold,T.altWet,T.altFood][i])));
    $('#f04-note-number').textContent=L(B(`Note ${state.note+1} / ${notes.length}`,`便条 ${state.note+1} / ${notes.length}`));
    $('#f04-note-date').textContent=L(n.date);$('#f04-note-text').textContent=L(n.note);
    root.querySelectorAll('[data-note-place]').forEach((b,i)=>{b.setAttribute('aria-pressed',String(state.answered&&state.chosen===i));b.querySelector('b').textContent=L(notes[i].name);b.querySelector('span').textContent=Lab.lang==='en'?notes[i].py:L(notes[i].short);});
    $('#f04-note-answer').textContent=L(state.answered?(state.note===state.chosen?T.same:T.other):T.prompt);
    $('#f04-note-clue').textContent=state.answered?L(n.clue):'';
    $('#f04-note-land').textContent=state.answered?L(notes[state.chosen].short):'';
    buttons();scene();
  }
  function halt(){state.running=false;cancelAnimationFrame(state.raf);state.raf=0;state.last=0;buttons();}
  function tick(t){state.raf=0;if(!state.running||!state.visible||document.hidden||motion.matches)return;
    const dt=state.last?Math.min(.05,(t-state.last)/1000):0;state.last=t;state.time+=dt;
    const obj=$('#f04-land-motion');if(obj){const x=state.chosen===0?Math.sin(state.time*.7)*46:Math.sin(state.time*.9)*12;obj.setAttribute('transform',`translate(${x.toFixed(2)} ${state.chosen===0?(Math.sin(state.time*1.2)*2).toFixed(2):0})`);}
    state.raf=requestAnimationFrame(tick);
  }
  function start(){if(motion.matches)return;state.running=true;state.last=0;buttons();if(!state.raf&&state.visible&&!document.hidden)state.raf=requestAnimationFrame(tick);}
  function choose(key,fromMap=false){const i=notes.findIndex(n=>n.key===key);if(i<0)return;state.chosen=i;state.answered=true;state.touched=true;halt();render();
    if(!fromMap){window.RV?.select(key);document.dispatchEvent(new CustomEvent('f04-note-stop',{detail:key}));}
    if(!motion.matches)start();
  }
  // Existing map pins and its stop chips answer the note as well as the four buttons here.
  const original=window.RV.select;
  window.RV.select=function(key,...args){const result=original.call(this,key,...args);choose(key,true);return result;};
  root.querySelectorAll('[data-note-place]').forEach(b=>b.onclick=()=>choose(b.dataset.notePlace));
  $('#f04-show-note').onclick=()=>choose(notes[state.note].key);
  root.querySelectorAll('[data-note-turn]').forEach(b=>b.onclick=()=>{halt();state.touched=true;state.note=(state.note+Number(b.dataset.noteTurn)+notes.length)%notes.length;state.answered=false;render();});
  $('#f04-note-reset').onclick=()=>{halt();state.touched=true;Object.assign(state,{note:0,chosen:3,answered:false,time:0});render();};
  $('#f04-scene-play').onclick=()=>{state.touched=true;if(state.running)halt();else if(!motion.matches)start();else {state.time+=1;const el=$('#f04-land-motion');el?.setAttribute('transform',`translate(${state.time%2?24:0} 0)`);}};
  root.addEventListener('pointerdown',e=>{state.touched=true;if(e.target.closest('#f04-scene-play'))return;halt();});
  root.addEventListener('keydown',e=>{state.touched=true;if(e.target.closest('#f04-scene-play'))return;halt();});
  new IntersectionObserver(entries=>{state.visible=entries[0].isIntersecting;$('#f04-landscape').classList.toggle('f04-paused',!state.visible);if(!state.visible){cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}else if(!state.touched&&!motion.matches)start();else if(state.running)start();},{threshold:.2}).observe($('#f04-landscape'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(state.raf);state.raf=0;state.last=0;}else if(state.running)start();});
  motion.addEventListener('change',()=>{if(motion.matches)halt();});
  Lab.onLang(render);render();
})();
