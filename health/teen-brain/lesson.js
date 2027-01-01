/* Teaching models only. No activity state is persisted or transmitted. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const O = (en, zh) => ({en, zh}), L = o => o[window.Lab?.lang === 'zh' ? 'zh' : 'en'];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const T = {
    play:O('Play','播放'), pause:O('Pause','暂停'), age:O('Age','年龄'), days:O('days','天'),
    signalStep:O('Next signal step','信号下一步'), storyPlay:O('Continue story','继续情节'), storyPause:O('Pause story','暂停情节'),
    brain:O('A schematic brain with glowing paths; the prefrontal area is at the right.','发光通路构成的大脑示意图，前额叶位于右侧。'),
    network:O('A model of Lin’s selected practice pathways. Sleeves below represent example myelin.','小林所选活动的通路模型。下方短套管表示示例髓鞘。'),
    month:O('Play the month','播放一个月'), endMonth:O('Replay the month','重播一个月'),
    alone:O('Round 1 · Kai drives alone','第一轮 · 小凯独自开车'), peers:O('Round 2 · Friends watch','第二轮 · 朋友观看'),
    ready:O('The light is yellow. Choose for Kai whenever you are ready.','黄灯亮了。准备好时，替小凯选择停或走。'),
    stopped:O('Kai stops at the line. Waiting avoids crossing traffic.','小凯停在线前，等待可以避开横向来车。'),
    went:O('Kai crosses before traffic arrives. This time the risky choice saved waiting.','小凯在来车前通过。这次冒险省去了等待。'),
    blocked:O('Crossing traffic appears. Kai has to wait behind the barrier. A risky choice can also cost time.','横向来车出现，小凯被挡在路障后。冒险也可能多花时间。'),
    roundEnd:O('The first round is complete. Replay the same route with friends watching.','第一轮结束。接着在朋友观看时走同一路线。'),
    finished:O('Both rounds are complete. Compare the counts. They describe this play only, not a person.','两轮都完成了。比较次数；它们只描述这次游戏，不能评价一个人。'),
    next:O('Next light','下一个路口'), withFriends:O('Play with friends watching','开始朋友观看的一轮'), finish:O('See the comparison','查看比较'), done:O('Both rounds complete','两轮完成'),
    road:O('Kai’s car approaches a yellow light on a fictional road.','小凯的车驶近虚构道路上的黄灯。'),
    yellow:O('YELLOW','黄灯'), stop:O('STOP LINE','停车线'), friends:O('Friends watching','朋友在观看'),
    message:O('“Nobody wants you on the team.”','“谁都不想跟你一队。”'),
    msgStart:O('A hurtful message arrives. Play either version of Lin’s reply.','一条伤人的信息到了。播放小林的两种回复。'),
    msgQuick:O('Lin sends an angry reply at once. The conversation becomes harder.','小林马上回了一句气话，接下来的交流更困难了。'),
    msgBreath:O('Lin puts the phone down for a few slow breaths.','小林放下手机，慢慢呼吸几次。'),
    msgName:O('Lin names the feeling: “I feel angry and hurt.”','小林说出感受：“我又生气又难过。”'),
    msgPlan:O('Lin remembers a plan: wait before sending a hurtful reply.','小林想起事先的决定：伤人的回复先不发送。'),
    msgSend:O('Lin considers a conversation when safe: “That hurt. Can we talk?”','小林考虑在安全时沟通：“这话让我难过。能谈谈吗？”'),
    nextStep:O('Next pause step','暂停情节的下一步'),pauseReply:O('Play with a pause','播放暂停后回复'),
    detailStart:O('The message draws attention quickly. Planning and feeling networks are both available.','信息很快吸引了注意。计划网络和感受网络都在工作。'),
    detailQuick:O('In this story, Lin sends before weighing the outcome. A quick reply can spread the conflict.','这段情节中，小林没考虑后果就发送了。立即回击可能扩大冲突。'),
    detailBreath:O('Waiting interrupts the immediate action. Slow breathing may ease the body’s stress response.','等待中断了立即回击的动作。慢呼吸可能减轻身体的紧张反应。'),
    detailName:O('Naming a feeling helps Lin recognize what needs attention. The feeling is still allowed.','说出感受，帮助小林辨认需要关注什么。感受本身可以存在。'),
    detailPlan:O('A prepared step is easier to recall than inventing a whole plan while upset.','想起事先准备的一步，比激动时临时想整套办法容易。'),
    detailSend:O('Lin considers consequences before choosing words. For bullying or threats, Lin can leave the message unanswered and seek help.','小林考虑后果，再选择措辞。遇到欺凌或威胁，可以不回复，并向大人求助。'),
    replyHot:O('“Then I don’t want you either.”','“我也不想跟你一队。”'),
    replyCalm:O('“That hurt. Can we talk?”','“这话让我难过。能谈谈吗？”'),
    breath:O('Pause','暂停'), name:O('Angry + hurt','生气，也难过'), plan:O('Wait before sending','先等一等再发送'),
    room:O('Lin, an invented teenager, practices in a room or on a basketball court.','虚构少年小林在房间或篮球场上练习。'),
    messageScene:O('Lin sits at a desk with a phone. The face and reply change as the story plays.','小林坐在书桌旁拿着手机。情节播放时，表情和回复会改变。'),
    axon:O('Two axons over the same distance. Insulating myelin segments surround the lower axon.','两根轴突传过相同距离。下方轴突外包着分段的髓鞘。')
  };
  const skills = [
    {name:O('Piano','钢琴'), color:'#a69bd9', detail:O('Repeated finger and sound patterns strengthen their shared pathways. Several brain networks take part.','反复练习指法和声音模式，相关连接得到加强。多种脑网络共同参与。')},
    {name:O('Basketball','篮球'), color:'#edba72', detail:O('Tracking a moving ball and aiming use vision and movement together. Practice improves their coordination.','追踪移动的球、瞄准投篮，都要视觉和动作配合。练习帮助它们协调。')},
    {name:O('A language','一门语言'), color:'#88cdbd', detail:O('Repeating sounds and meanings helps link them. Language uses a distributed network, not one colored patch.','重复声音和词义，有助于把它们联系起来。语言涉及分布的网络，并非一块颜色区。')},
    {name:O('Scrolling','刷信息'), color:'#83b5e2', detail:O('Repeated swiping can make a checking habit easier. Content and attention matter; this model cannot measure screen effects.','重复滑动可能让查看信息成为更熟练的习惯。内容和注意方式也重要；此模型不能测量屏幕影响。')}
  ];
  const state = {age:10, agePlay:!reduce.matches, ageFlow:0, skillFlow:0, day:0, month:!reduce.matches, skill:0, round:0, junction:0, choices:[[],[]], choice:null, driveDone:false, reply:0, replyTime:0, replyPlaying:false, signalTime:reduce.matches?4:0, signalPlay:!reduce.matches, lastChoice:null};
  let clock=0, last=0, networkKey='', skillKey='', paintKey='';
  const lastText=new WeakMap();
  const text=(id,o)=>{const el=$(id),s=L(o);if(lastText.get(el)!==s){el.textContent=s;lastText.set(el,s);}};
  const title=(s,o)=>s.setAttribute('aria-label',L(o));
  // Cache thousands of static paths. Each animation frame draws only small moving signals.
  const outline = new Path2D('M140 279C92 224 126 176 164 156C147 106 197 75 242 83C265 39 325 44 359 56C405 20 467 37 494 55C552 30 618 51 644 73C704 47 757 85 764 118C829 105 881 146 873 187C921 213 906 275 873 296C871 342 809 366 754 351C716 388 663 369 627 348C579 369 541 343 500 338C449 355 407 343 386 320C326 341 277 312 265 292C219 314 161 311 140 279Z');
  const cache=document.createElement('canvas');cache.width=1080;cache.height=490;const cx=cache.getContext('2d');
  const skillCache=document.createElement('canvas');skillCache.width=640;skillCache.height=300;const sx=skillCache.getContext('2d');
  let seed=2701; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const nodes=[],edges=[];
  for(let y=52;y<370;y+=14)for(let x=115;x<916;x+=14){const nx=x+random()*13,ny=y+random()*13;if(cx.isPointInPath(outline,nx,ny))nodes.push({x:nx,y:ny});}
  nodes.forEach((a,i)=>{for(let j=i+1;j<Math.min(nodes.length,i+100);j++){const b=nodes[j],d=Math.hypot(b.x-a.x,b.y-a.y);if(d<38&&random()<.4)edges.push({a,b,group:Math.floor(random()*4),busy:random()>.43,fade:random(),bend:(random()-.5)*20});}});
  const groups=new Map();
  edges.forEach(e=>{const front=e.a.x>715,key=[e.group,e.busy,front].join(':');
    if(!groups.has(key))groups.set(key,{group:e.group,busy:e.busy,front,path:new Path2D()});
    const p=groups.get(key).path;p.moveTo(e.a.x,e.a.y);p.quadraticCurveTo((e.a.x+e.b.x)/2+e.bend,(e.a.y+e.b.y)/2-e.bend,e.b.x,e.b.y);
  });
  const nodePaths=[new Path2D(),new Path2D()];
  nodes.forEach((n,i)=>{if(i%9)return;const p=nodePaths[n.x>715?1:0];p.moveTo(n.x+1.5,n.y);p.arc(n.x,n.y,1.5,0,Math.PI*2);});
  const brainCanvas=$('#brain'), skillCanvas=$('#skill-network');
  const bctx=brainCanvas.getContext('2d'), sctx=skillCanvas.getContext('2d');
  function buildNetwork(ctx,age,chosen=-1,day=0){
    ctx.clearRect(0,0,1080,490);ctx.fillStyle='#102638';ctx.fillRect(0,0,1080,490);
    ctx.fillStyle='#183346';ctx.fill(outline);ctx.strokeStyle='#668395';ctx.lineWidth=2;ctx.stroke(outline);
    ctx.beginPath();ctx.moveTo(425,338);ctx.quadraticCurveTo(447,386,489,412);ctx.lineTo(517,401);ctx.quadraticCurveTo(478,367,481,343);ctx.strokeStyle='#668395';ctx.lineWidth=2;ctx.stroke();
    ctx.beginPath();ctx.ellipse(282,334,82,37,.15,0,Math.PI*2);ctx.fillStyle='#234153';ctx.fill();ctx.strokeStyle='#53788d';ctx.stroke();
    for(let n=0;n<7;n++){ctx.beginPath();ctx.ellipse(282,334,20+n*9,8+n*3,.15,Math.PI,Math.PI*2);ctx.stroke();}
    const maturity=(age-10)/15;
    groups.forEach(e=>{
      const practiced=chosen>=0?e.group===chosen:e.busy;
      const progress=chosen>=0?day/30:maturity*(e.front?.76:1);
      const alpha=practiced?.32+progress*.55:.2*(1-progress*.9);
      ctx.globalAlpha=alpha;ctx.strokeStyle=chosen>=0?skills[e.group].color:(e.front?'#b59adf':e.busy?'#78cdbc':'#537387');ctx.lineWidth=practiced?.65+progress*1.8:.55;
      ctx.stroke(e.path);
    });
    ctx.globalAlpha=1;
    nodePaths.forEach((p,i)=>{ctx.fillStyle=i?'#d8c4f3':'#c9f0dc';ctx.fill(p);});
    if(chosen<0&&innerWidth>540){ctx.strokeStyle='#9e88c3';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(805,160);ctx.lineTo(940,105);ctx.stroke();}
    if(chosen>=0){
      ctx.beginPath();ctx.moveTo(180,449);ctx.lineTo(885,449);ctx.strokeStyle='#7798aa';ctx.lineWidth=5;ctx.stroke();
      const n=Math.round(day/30*9);ctx.strokeStyle=skills[chosen].color;ctx.lineWidth=20;ctx.lineCap='round';
      for(let i=0;i<n;i++){ctx.beginPath();ctx.moveTo(200+i*75,449);ctx.lineTo(245+i*75,449);ctx.stroke();}ctx.lineCap='butt';
    }
  }
  function buildCaches(){
    const key=Math.round(state.age*2);if(networkKey!==key){networkKey=key;buildNetwork(cx,key/2);}
    const sk=state.skill+':'+Math.round(state.day);if(skillKey!==sk){skillKey=sk;sx.save();sx.scale(640/1080,300/490);buildNetwork(sx,15,state.skill,state.day);sx.restore();}
  }
  function drawSignals(ctx,small=false){
    const scale=small?640/1080:1,ys=small?300/490:1;
    ctx.save();ctx.scale(scale,ys);
    for(let i=0;i<42;i++){
      const e=edges[(i*97+17)%edges.length];
      if(small&&e.group!==state.skill)continue;
      const speed=small?.14+state.day/30*.32:.12+(state.age-10)/15*.2;
      const t=((small?state.skillFlow:state.ageFlow)*speed+i*.037)%1;
      ctx.fillStyle=small?skills[state.skill].color:e.a.x>715?'#dec9ff':'#d9f8d9';
      ctx.beginPath();ctx.arc(e.a.x+(e.b.x-e.a.x)*t,e.a.y+(e.b.y-e.a.y)*t,small?4:2.5,0,Math.PI*2);ctx.fill();
    }ctx.restore();
  }
  function drawNetworks(){buildCaches();bctx.drawImage(cache,0,0);sctx.drawImage(skillCache,0,0);if(!reduce.matches){drawSignals(bctx);drawSignals(sctx,true);}}
  const roomBase = `<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e7e9d9"/><stop offset="1" stop-color="#d1dfd8"/></linearGradient></defs><rect width="680" height="420" fill="url(#wall)"/><path d="M0 328H680V420H0Z" fill="#c9b8a1"/><path d="M0 330H680" stroke="#b29f87" stroke-width="4"/><rect x="445" y="38" width="157" height="161" rx="35" fill="#a4c9d2" stroke="#f6ead4" stroke-width="10"/><path d="M522 40V197M447 115H600" stroke="#f6ead4" stroke-width="6"/><path d="M450 170Q478 140 518 165T597 150V193H450Z" fill="#80a39d"/><path d="M76 110H197V181H76Z" fill="#faf1dd" stroke="#b9a994" stroke-width="5"/><path d="M88 165L119 133 144 151 166 123 185 164Z" fill="#99b3a5"/><path d="M577 316v-68m-25-6q-3-32 25-23-5 31-25 23m25 16q34-42 43-17-12 29-43 17" fill="#71967b" stroke="#4b7461" stroke-width="4"/><path d="M553 306H604L593 349H564Z" fill="#b88973" stroke="#85695f" stroke-width="3"/>`;
  function person(pose='sit',mood='calm'){
    const arms=pose==='piano'?'M-24 7Q-5 20 35 21M25 7L65 19':pose==='ball'?'M-27 5L-58-33-29-75M25 7L60-35 48-76':pose==='phone'?'M-25 8L-38 40 9 29M25 9L43 28 19 28':pose==='book'?'M-26 8L-37 34 4 33M26 8L43 34 19 33':'M-24 8L-42 37 3 32M25 8L42 36 15 31';
    return `<g stroke="#605563" stroke-linecap="round" stroke-linejoin="round"><ellipse cy="131" rx="78" ry="12" fill="#756f6725" stroke="none"/>${pose==='ball'?'<path d="M-17 52L-32 122m47-70 30 70" fill="none" stroke="#555d80" stroke-width="22"/>':'<path d="M-19 50L35 76 45 123m-25-72 42 17 5 54" fill="none" stroke="#646080" stroke-width="20"/><path d="M-37 47h67v13h-67m-1 0-6 70m69-70 7 70" stroke="#a3846e" stroke-width="8" fill="none"/>'}<path d="M-36 127h24m53 0h23" stroke="#f3e3cc" stroke-width="11"/><path d="M-26-6Q0-20 27-5L33 52Q0 65-32 52Z" fill="#a995c5" stroke-width="3"/><path d="${arms}" fill="none" stroke="#a995c5" stroke-width="17"/><path d="M-6-21v16q7 7 15-1v-17" fill="#d6a27e" stroke-width="2"/><ellipse cy="-51" rx="31" ry="36" fill="#dfb08e" stroke-width="2.5"/><path d="M-31-48Q-44-94-6-94 38-94 33-51L18-72Q-7-52-31-61Z" fill="#413b4b" stroke="#413b4b" stroke-width="2"/><path d="M-16-48h2m27 0h2" stroke-width="4"/><path d="M2-46l-2 9h5" fill="none" stroke-width="1.7"/>${mood==='angry'?'<path d="M-21-57l12 4m17 0 12-5M-10-23q10-9 20 0" fill="none" stroke-width="2.5"/>':mood==='hurt'?'<path d="M-20-55l11-3m19 0 10 3M-9-25q9-5 18 0" fill="none" stroke-width="2.5"/>':'<path d="M-9-26q10 8 19-1" fill="none" stroke-width="2.5"/>'}<ellipse cx="-21" cy="-33" rx="6" ry="3.5" fill="#c78076" opacity=".45"/>${pose==='phone'||pose==='sit'?'<g transform="translate(14 17) rotate(15)"><rect x="-12" y="-13" width="25" height="39" rx="5" fill="#38475b" stroke-width="2"/><rect x="-8" y="-8" width="17" height="26" rx="2" fill="#b8d3d6"/></g>':''}${pose==='book'?'<path d="M-12 14Q0 5 17 14 35 5 48 13V52Q29 43 17 51-1 43-12 52Z" fill="#f6edcf" stroke-width="2"/><path d="M17 15V49" stroke-width="2"/>':''}</g>`;
  }
  function renderRoom(){
    const activeSkill=$('#skill-buttons button:focus')?.dataset.skill;
    const pose=['piano','ball','book','phone'][state.skill];
    let objects='';
    if(pose==='piano')objects=`<g stroke="#535161" stroke-width="3"><path d="M312 244H534V310H312Z" fill="#585262"/><path d="M321 257H525V281H321Z" fill="#fbf5e7"/>${Array.from({length:16},(_,i)=>`<path d="M${324+i*13} 258v23" stroke-width="1"/>`).join('')}${[0,1,3,4,5,7,8,10,11,12,14].map(i=>`<rect x="${331+i*13}" y="258" width="7" height="14" fill="#343743" stroke="none"/>`).join('')}<path d="M329 310v72m185-72v72" stroke-width="9"/><path d="M391 239v-48h65v48" fill="#f7ecd3" stroke="#aa9485" stroke-width="3"/><path d="M404 204h40m-40 9h40m-40 10h40" stroke="#888b96" stroke-width="1"/></g>`;
    const basketball=`<rect width="680" height="420" fill="#d4e3dd"/><path d="M0 290H680V420H0Z" fill="#b89d7e"/><path d="M0 330H680M400 290V420" stroke="#e9e1ce" stroke-width="4"/><path d="M0 230H680" stroke="#82a394" stroke-width="6"/><path d="M550 290V61H471" stroke="#697c83" stroke-width="9" fill="none"/><rect x="444" y="48" width="112" height="75" rx="8" fill="#d9ebec" stroke="#71828c" stroke-width="5"/><path d="M478 79h46v31h-46" stroke="#d9ac75" stroke-width="4" fill="none"/><ellipse cx="490" cy="124" rx="37" ry="7" fill="none" stroke="#bc7e4b" stroke-width="5"/><path d="M457 128l13 43h39l14-43m-55 3 23 39 19-39m-48 18h54" stroke="#f8e9d0" fill="none" stroke-width="2"/><circle id="practice-ball" cx="320" cy="118" r="23" fill="#d89b59" stroke="#77583f" stroke-width="2"/><path id="ball-lines" d="M297 118h46m-23-23q-17 23 0 46m0-46q17 23 0 46" fill="none" stroke="#77583f" stroke-width="2"/>`;
    $('#practice-scene').innerHTML=`<title>${L(T.room)}</title>${pose==='ball'?basketball:roomBase}${pose==='ball'?'<g transform="translate(272 250)">': '<g transform="translate(259 250)">'}${person(pose)}</g>${objects}`;
    const scene=$('#practice-scene');
    if(pose==='piano')scene.insertAdjacentHTML('beforeend','<g id="practice-action" fill="#e5bb70"><rect x="377" y="273" width="11" height="8"/><rect x="416" y="273" width="11" height="8"/></g>');
    if(pose==='book')scene.insertAdjacentHTML('beforeend','<g id="practice-action" stroke="#427d78" stroke-width="3"><path d="M253 278h14m-14 7h14m17-7h14m-14 7h14"/></g>');
    if(pose==='phone')scene.insertAdjacentHTML('beforeend','<g id="practice-action" stroke="#427d78" stroke-width="1.5" stroke-linecap="round"><path d="M269 263h9m-9 4h7m-7 4h9"/><circle cx="280" cy="279" r="4" fill="#dfb08e" stroke="#605563"/></g>');
    const wrap=$('#skill-buttons');wrap.innerHTML=skills.map((s,i)=>`<button class="tb-btn" type="button" data-skill="${i}" aria-pressed="${i===state.skill}">${L(s.name)}</button>`).join('');
    if(activeSkill!=null)wrap.querySelector(`[data-skill="${activeSkill}"]`)?.focus({preventScroll:true});
    wrap.querySelectorAll('button').forEach(b=>b.onclick=()=>{state.skill=+b.dataset.skill;skillKey='';renderRoom();renderPractice();drawNetworks();});
  }
  function renderPractice(){
    $('#day').value=Math.round(state.day);$('#day-readout').textContent=`${Math.round(state.day)} / 30 ${L(T.days)}`;
    text('#month-play',state.month?T.pause:state.day>=30?T.endMonth:T.month);text('#skill-detail',skills[state.skill].detail);
    title(skillCanvas,T.network);title($('#practice-scene'),T.room);
  }
  function renderAge(){
    $('#age').value=state.age;$('#age-number').textContent=Math.floor(state.age);$('#age-output').textContent=state.age.toFixed(1);text('#age-play',state.agePlay?T.pause:T.play);title(brainCanvas,T.brain);title($('#age'),T.age);
  }
  function passenger(x,y,shirt){return `<g transform="translate(${x} ${y})"><path d="M-22 33Q0 17 24 33L29 81h-56Z" fill="${shirt}" stroke="#565565" stroke-width="2"/><ellipse cy="4" rx="22" ry="26" fill="#d9aa87" stroke="#66565e" stroke-width="2"/><path d="M-23 2Q-30-27-5-28 25-29 24-1L13-14Q-6-3-23-9Z" fill="#403d4b"/><path d="M-10 6h2m17 0h2m-13 11q7 5 13 0" stroke="#625364" stroke-width="2" fill="none"/></g>`;}
  function renderRoad(){
    const c=state.choice??(state.driveDone?state.lastChoice:null),x=c==='go'?(state.junction===1?424:640):c==='stop'?395:250;
    $('#road-friends').hidden=state.round!==1;
    title($('#road'),c===null?T.road:c==='stop'?T.stopped:state.junction===1?T.blocked:T.went);
    $('#road').innerHTML=`<title>${L(T.road)}</title><rect width="820" height="350" fill="#dce9e4"/><g fill="#b6cdc6"><path d="M22 159V48h130v111m42 0V19h130v140m35 0V67h97v92M607 159V30h170v129"/></g><g fill="#eef2e1">${[45,83,121,215,253,291,382,420,633,677,721].map((x,i)=>`<rect x="${x}" y="${i<6?85:93}" width="16" height="24" rx="3"/>`).join('')}</g><path d="M0 167H820V326H0Z" fill="#7c8e94"/><path d="M0 246H820" stroke="#dfe6da" stroke-width="4" stroke-dasharray="35 23"/><path d="M479 168V324" stroke="#f9f0ce" stroke-width="7"/><path d="M539 167V326" stroke="#b8c4c4" stroke-width="5"/><g transform="translate(470 31)"><path d="M0 38v101" stroke="#606d77" stroke-width="8"/><rect x="-19" y="0" width="38" height="104" rx="12" fill="#3e4c5b"/><circle cy="20" r="10" fill="#756168"/><circle cy="52" r="12" fill="#f5ce72" stroke="#fff0b6" stroke-width="2"/><circle cy="83" r="10" fill="#567870"/></g><g id="kai-car" transform="translate(${x} 220)" style="transition:transform .65s"><ellipse cy="67" rx="81" ry="12" fill="#4b5e6260"/><path d="M-72 15l28-40h73l31 40 19 7v38H-84V26Z" fill="#d8ad76" stroke="#695b5f" stroke-width="3"/><path d="M-38-17h29v33h-52Zm38 0h26l24 33H0Z" fill="#adccd0" stroke="#695b5f" stroke-width="2"/><path d="M-3-18v34m-62 9H54" stroke="#b78a5d" stroke-width="2"/><circle cx="-49" cy="58" r="18" fill="#424854" stroke="#f2dfc0" stroke-width="5"/><circle cx="47" cy="58" r="18" fill="#424854" stroke="#f2dfc0" stroke-width="5"/><path d="M-80 29h13m129 0h15" stroke="#f9e8b0" stroke-width="5"/></g>${c==='go'&&state.junction===1?'<g><path d="M550 195v89m-32-65h66m-66 32h66" stroke="#eed9ab" stroke-width="11"/><rect x="593" y="208" width="39" height="65" rx="8" fill="#749aac" stroke="#4e6572" stroke-width="3"/></g>':''}${state.round===1?`<g>${passenger(80,45,'#9e8bb5')}${passenger(140,45,'#7aa89a')}</g>`:''}`;
  }
  function renderDrive(){
    text('#drive-condition',state.driveDone?T.done:state.round===0?T.alone:T.peers);
    $('#drive-count').textContent=`${state.driveDone?3:state.junction+1} / 3`;
    $('#alone-count').textContent=state.choices[0].filter(x=>x==='go').length+' / 3';$('#peer-count').textContent=state.choices[1].filter(x=>x==='go').length+' / 3';
    const chosen=state.choice!==null;
    $('#drive-stop').disabled=$('#drive-go').disabled=chosen||state.driveDone;
    $('#drive-next').hidden=!chosen||state.driveDone;
    text('#drive-next',state.junction===2?(state.round===0?T.withFriends:T.finish):T.next);
    let feedback=state.driveDone?T.finished:chosen?(state.choice==='stop'?T.stopped:state.junction===1?T.blocked:T.went):T.ready;
    if(chosen&&state.junction===2&&state.round===0)feedback=O(feedback.en+' '+T.roundEnd.en,feedback.zh+T.roundEnd.zh);
    text('#drive-feedback',feedback);renderRoad();
  }
  function chooseDrive(choice){if(state.choice!==null||state.driveDone)return;state.choice=state.lastChoice=choice;state.choices[state.round].push(choice);renderDrive();if(!reduce.matches){const x=choice==='stop'?395:state.junction===1?424:640;$('#kai-car').animate([{transform:'translate(250px,220px)'},{transform:`translate(${x}px,220px)`}],{duration:800,easing:'ease-in-out'});}$('#drive-next').focus({preventScroll:true});}
  function renderMessage(){
    const step=state.reply,mood=step===1?'angry':step<4?'hurt':'calm';
    const bubble=step===1?L(T.replyHot):step>=5?L(T.replyCalm):step===2?L(T.breath):step===3?L(T.name):step===4?L(T.plan):'';
    const scaledRoom=roomBase.replace('id="wall"','id="msg-wall"').replace('url(#wall)','url(#msg-wall)');
    const resting=step>=2&&step<5;
    $('#message-scene').innerHTML=`<title>${L(T.messageScene)}</title>${scaledRoom}<g transform="translate(201 241)">${person(resting?'rest':'phone',mood)}</g><g stroke="#8d776b" stroke-width="5"><path d="M276 294H526v16H276Z" fill="#bd9b78"/><path d="M291 311v69m219-69v69"/></g>${resting?'<rect x="432" y="284" width="49" height="9" rx="4" fill="#405063" stroke="#adccd0" stroke-width="2"/>':''}${step===2?'<circle id="breath-ring" cx="195" cy="193" r="72" fill="none" stroke="#78b5a7" stroke-width="5" opacity=".7"/>':''}`;
    const feedback=[T.msgStart,T.msgQuick,T.msgBreath,T.msgName,T.msgPlan,T.msgSend][step];const detail=[T.detailStart,T.detailQuick,T.detailBreath,T.detailName,T.detailPlan,T.detailSend][step];
    text('#reply-step',feedback);text('#reply-detail',detail);text('#message-quote',T.message);$('#reply-quote').hidden=!bubble;$('#reply-quote').textContent=bubble;$('#feeling-focus').classList.toggle('tb-story-focus',step<2);$('#planning-focus').classList.toggle('tb-story-focus',step>=2);
    title($('#message-scene'),T.messageScene);text('#reply-pause',reduce.matches&&state.reply>=2&&state.reply<5?T.nextStep:T.pauseReply);
    $('#reply-motion').hidden=reduce.matches||step<2||step>=5;
    text('#reply-motion',state.replyPlaying?T.storyPause:T.storyPlay);
  }
  function resetReply(){state.reply=0;state.replyTime=0;state.replyPlaying=false;paintKey='';renderMessage();}
  const quiz=[
    {q:O('What can keep changing after the brain is nearly adult-sized?','大脑接近成人大小后，什么还会改变？'),options:[O('Its connections and coordination','连接及其协作方式'),O('Only the outside of the head','只有头部外形'),O('Nothing can change','什么都不再改变')],answer:0,explain:O('Brain size approaches adult size early. Connection patterns and network coordination continue changing for years.','大脑较早接近成人大小，连接模式和网络协作仍会改变很多年。')},
    {q:O('What does synaptic pruning mean?','突触修剪是什么意思？'),options:[O('Removing some connections between neurons','移除神经元之间的一部分连接'),O('Losing every skill you stop practicing','不练的技能都会消失'),O('Removing whole parts of the brain','切掉整块脑组织')],answer:0,explain:O('Pruning removes some synapses. Experience and biological development both contribute; missing practice does not erase a skill.','修剪会移除部分突触，受经验和生物发育共同影响。少练几次不会抹去一项技能。')},
    {q:O('How does myelin help many axons?','髓鞘怎样帮助许多轴突？'),options:[O('It insulates them and supports faster signal conduction','提供绝缘，帮助信号更快传导'),O('It makes every person 100 times smarter','让每个人聪明100倍'),O('It prevents any future change','阻止今后一切变化')],answer:0,explain:O('Myelin supports rapid conduction between gaps. Speed also depends on fiber diameter; it is not a measure of intelligence.','髓鞘帮助信号在间隙之间快速传导。速度也受纤维粗细影响，不能据此测量智力。')},
    {q:O('What did the peer studies show?','同伴研究发现了什么？'),options:[O('Peers increased risk-taking more in younger groups, on average','平均来看，同伴对年轻组冒险行为的影响更大'),O('Every teenager takes risks with friends','每个青少年和朋友在一起都会冒险'),O('Adults can never be influenced','成人永远不受影响')],answer:0,explain:O('The studies describe group averages. Chein’s small adult group showed no significant change; that does not prove immunity.','研究描述群体平均结果。Chein研究的小成人组未见显著变化，不能证明成人绝不受影响。')},
    {q:O('Why might a pause help Lin reply?','暂停为什么可能帮助小林回复？'),options:[O('It gives time to consider consequences','多出考虑后果的时间'),O('It switches all feelings off','关闭所有感受'),O('It guarantees a friendly answer','保证对方友好回应')],answer:0,explain:O('A pause interrupts the immediate action. Slow breathing may ease tension. Feelings remain, and outcomes are never guaranteed.','暂停中断立即行动，慢呼吸可能减轻紧张。感受仍然存在，结果也没有保证。')},
    {q:O('What does the London taxi study support?','伦敦出租车研究支持什么结论？'),options:[O('Adult brains can change during learning','成人的大脑仍能随学习改变'),O('Only teenagers can learn routes','只有青少年能学路线'),O('A scan can count every new synapse','扫描能数出每个新突触')],answer:0,explain:O('Qualified trainees showed a posterior hippocampal gray matter increase over years. MRI could not count new synapses.','考取资格的学员，多年后海马体后部灰质体积增加。磁共振不能数出新增突触。')},
    {q:O('How should we use the “two systems” picture?','应怎样使用“两类系统”这幅图？'),options:[O('As a simplified way to discuss cooperating networks','作为讨论相互合作的脑网络的简化图'),O('As two independent brain switches','当作两个独立的脑开关'),O('As an excuse for hurting others','当作伤害他人的借口')],answer:0,explain:O('Many networks cooperate. Biology helps explain influences; it does not excuse harm or decide someone’s future.','许多网络相互合作。生理知识帮助理解影响，不能替伤害开脱，也不能决定未来。')},
    {q:O('What is sensible when worry keeps disrupting daily life?','担心持续影响日常生活时，怎样做合适？'),options:[O('Ask a trusted adult or health professional for help','向可信赖的大人或专业人员求助'),O('Wait until age 25','一直等到25岁'),O('Use this game to diagnose the problem','用这款游戏诊断问题')],answer:0,explain:O('Support is available now. A parent, school nurse, counselor, or doctor can help; a lesson game cannot diagnose.','现在就可以获得支持。家长、校医、心理老师或医生能帮忙；课程游戏不能诊断。')}
  ];
  // Native ranges support touch and keyboard. Cancelled gestures restore their initial state.
  function range(selector,read,write,render){
    const el=$(selector),play=selector==='#age'?'agePlay':selector==='#day'?'month':'signalPlay',flow=selector==='#age'?'ageFlow':selector==='#day'?'skillFlow':null;let gesture=null;
    const end=cancel=>{if(!gesture)return;const g=gesture;gesture=null;if(cancel){write(g.value);state[play]=g.play;if(flow)state[flow]=g.flow;}render();drawNetworks();};
    el.addEventListener('pointerdown',e=>{if(e.button!==0)return;gesture={value:read(),play:state[play],flow:state[flow]};el.setPointerCapture(e.pointerId);state[play]=false;});
    el.addEventListener('input',()=>{write(+el.value);state[play]=false;render();drawNetworks();});
    el.addEventListener('pointerup',()=>end(false));el.addEventListener('pointercancel',()=>end(true));el.addEventListener('lostpointercapture',()=>end(true));el.addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture){e.preventDefault();end(true);}});addEventListener('blur',()=>end(true));
  }
  range('#age',()=>state.age,v=>state.age=v,renderAge);range('#day',()=>state.day,v=>state.day=v,renderPractice);
  range('#signal-time',()=>state.signalTime*25,v=>state.signalTime=v/25,renderSignal);
  $('#age-play').onclick=()=>{if(state.age>=25)state.age=10;state.agePlay=!state.agePlay;renderAge();};
  $('#age-reset').onclick=()=>{state.age=10;state.ageFlow=0;state.agePlay=!reduce.matches;networkKey='';renderAge();drawNetworks();};
  $('#month-play').onclick=()=>{if(state.day>=30)state.day=0;state.month=!state.month;renderPractice();};
  $('#month-reset').onclick=()=>{state.day=0;state.skill=0;state.skillFlow=0;state.month=false;skillKey='';renderRoom();renderPractice();drawNetworks();};
    function renderSignal(){
    const elapsed=state.signalTime*25;
    $('#signal-time').value=elapsed;$('#signal-output').textContent=elapsed.toFixed(1)+' '+L(O('ms','毫秒'));
    $('#slow-signal').setAttribute('cx',35+510*Math.min(1,elapsed/100));
    $('#fast-signal').setAttribute('cx',35+510*Math.min(1,elapsed));
    text('#signal-play',reduce.matches?T.signalStep:state.signalPlay?T.pause:T.play);
  }
  $('#signal-play').onclick=()=>{if(reduce.matches){state.signalTime=state.signalTime>=4?0:state.signalTime<.04?.04:4;state.signalPlay=false;}else{if(state.signalTime>=4)state.signalTime=0;state.signalPlay=!state.signalPlay;}renderSignal();};
  $('#signal-replay').onclick=()=>{state.signalTime=reduce.matches?4:0;state.signalPlay=!reduce.matches;renderSignal();};
  $('#drive-stop').onclick=()=>chooseDrive('stop');$('#drive-go').onclick=()=>chooseDrive('go');
  $('#drive-next').onclick=()=>{if(state.choice===null||state.driveDone)return;if(state.junction<2)state.junction++;else if(state.round===0){state.round=1;state.junction=0;}else state.driveDone=true;state.choice=null;renderDrive();if(!state.driveDone)$('#drive-stop').focus({preventScroll:true});else $('#drive-reset').focus({preventScroll:true});};
  $('#drive-reset').onclick=()=>{state.round=0;state.junction=0;state.choices=[[],[]];state.choice=null;state.lastChoice=null;state.driveDone=false;renderDrive();};
  $('#reply-quick').onclick=()=>{state.reply=1;state.replyTime=0;state.replyPlaying=false;renderMessage();};
  // With reduced motion, each press advances a still scene at the learner's pace.
  $('#reply-pause').onclick=()=>{state.reply=reduce.matches&&state.reply>=2&&state.reply<5?state.reply+1:2;state.replyTime=0;state.replyPlaying=!reduce.matches;paintKey='';renderMessage();};$('#reply-replay').onclick=resetReply;
  $('#reply-motion').onclick=()=>{state.replyPlaying=!state.replyPlaying;renderMessage();};
  const visibility=new Map();
  const io=new IntersectionObserver(entries=>entries.forEach(e=>visibility.set(e.target.id,e.isIntersecting)),{rootMargin:'100px'});
  ['network-exhibit','practice','pause','axon'].forEach(id=>{visibility.set(id,false);io.observe($('#'+id));});
  function frame(now){
    const dt=last?Math.min((now-last)/1000,.08):0;last=now;
    if(!document.hidden){
      if(!reduce.matches)clock+=dt;
      if(state.agePlay&&visibility.get('network-exhibit')){state.ageFlow+=dt;state.age=Math.min(25,state.age+dt*.65);if(state.age>=25)state.agePlay=false;renderAge();}
      if(state.month&&visibility.get('practice')){state.skillFlow+=dt;state.day=Math.min(30,state.day+dt*5);if(state.day>=30)state.month=false;renderPractice();}
      if(visibility.get('network-exhibit')||visibility.get('practice')){if(state.agePlay||state.month)drawNetworks();}
      if(visibility.get('practice')){
        if(state.signalPlay&&!reduce.matches&&visibility.get('axon')){state.signalTime=Math.min(4,state.signalTime+dt);if(state.signalTime>=4)state.signalPlay=false;renderSignal();}
        const ball=$('#practice-ball');if(ball&&state.month&&!reduce.matches){const u=(state.skillFlow*.45)%1,x=320+170*u,y=118-170*4*u*(1-u)+6*u;ball.setAttribute('cx',x);ball.setAttribute('cy',y);$('#ball-lines').setAttribute('transform',`translate(${x-320} ${y-118})`);}
      }
      const action=$('#practice-action');if(action&&state.month&&!reduce.matches&&visibility.get('practice')){const u=state.skillFlow*3;action.setAttribute('transform',state.skill===3?`translate(0 ${Math.sin(u)*3})`:'');action.style.opacity=.35+.65*(.5+.5*Math.sin(u));}
      if(state.replyPlaying&&state.reply>=2&&state.reply<5&&!reduce.matches&&visibility.get('pause')){state.replyTime+=dt;const key=Math.floor(state.replyTime/2.5);if(paintKey!==key){paintKey=key;state.reply=Math.min(5,2+key);if(state.reply===5)state.replyPlaying=false;renderMessage();}const ring=$('#breath-ring');if(ring)ring.setAttribute('r',70+Math.sin(state.replyTime*2)*6);}
    }requestAnimationFrame(frame);
  }
  function renderLang(){renderSignal();renderAge();renderRoom();renderPractice();renderDrive();renderMessage();title($('#axon'),T.axon);$$('img[data-alt-zh]').forEach(el=>{if(!el.dataset.altEn)el.dataset.altEn=el.alt;el.alt=Lab.lang==='zh'?el.dataset.altZh:el.dataset.altEn;});drawNetworks();}
  reduce.addEventListener('change',()=>{if(reduce.matches){state.agePlay=false;state.month=false;state.signalTime=4;state.signalPlay=false;if(state.reply>=2)state.reply=5;}renderLang();});
  document.addEventListener('visibilitychange',()=>{last=0;});
  addEventListener('resize',()=>{networkKey='';drawNetworks();});
  if(window.Lab){
    const staticFixed=$$('.tb-hero [data-zh],main [data-zh]').filter(el=>!el.closest('[data-read-live]')).map(el=>O(el.dataset.en??el.textContent,el.dataset.zh));
    // Captions and their complete credit lines must also be available as whole read-aloud clips.
    const captionFixed=$$('figcaption').flatMap(el=>[el,...el.querySelectorAll('small')].map(block=>{
      const content=lang=>{const copy=block.cloneNode(true);copy.querySelectorAll('rt,rp').forEach(n=>n.remove());copy.querySelectorAll('[data-zh]').forEach(n=>n.textContent=lang==='zh'?n.dataset.zh:n.dataset.en??n.textContent);return copy.textContent.replace(/\s+/g,' ').trim();};
      return O(content('en'),content('zh'));
    }));
    Lab.quiz($('#quiz'),quiz,{count:8});
    const markLive=()=>$('#quiz').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
    markLive();new MutationObserver(markLive).observe($('#quiz'),{childList:true,subtree:true});
    const pool=()=>[...staticFixed,...captionFixed,...Object.values(T),...[T.stopped,T.went].map(o=>O(o.en+' '+T.roundEnd.en,o.zh+T.roundEnd.zh)),...skills.flatMap(s=>[s.name,s.detail]),...quiz.flatMap(q=>[q.q,...q.options,q.explain])].flatMap(o=>[[o.en,'en'],[o.zh,'zh']]);
    if(Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);else if(Lab.readAll)Lab.readAll(pool);
    Lab.onLang(renderLang);
  }
  renderLang();if(reduce.matches)state.signalTime=4;requestAnimationFrame(frame);
})();
