/* Salt-solution calibration exhibit. No reference calibration data are implied. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const say = pair => Lab.L(pair);
  const S = {salt:10, water:190, temperature:20, uncertainty:1, sample:0, measured:true, revealed:false,
    records:[], replay:false, paused:false, step:0};
  const samples = [7.5,12,3]; // Fixed sequence, not random; recipes remain hidden until requested.
  const density = (c,t=20) => .9982 + .0072*c - .00025*(t-20);
  const immersion = (c,t=20) => (12/density(c,t)-10)/.020;
  const concentration = () => 100*S.salt/(S.salt+S.water);
  const average = a => a.reduce((x,y)=>x+y,0)/a.length;
  const measurement = c => [-.4,0,.4].map(offset => Math.round(immersion(c)+offset));
  const texts = {
    initial:B('Two endpoint standards are ready. Add an intermediate standard to refine the curve.','两个端点标准液已记录。补测中间标准液，让曲线更细。'),
    recorded:B('Three readings recorded. The mean now appears in the table and on the graph.','已记录三次读数。表格与曲线已显示平均值。'),
    empty:B('Replay started with an empty record. Watch each standard add a point.','重播从空记录开始。观察每种标准液怎样添上一个点。'),
    complete:B('Calibration replay finished. The unknown sample is now measured at 20 °C.','标定重播结束。未知液已在 20 °C 下测量。'),
    pause:B('Pause replay','暂停重播'), resume:B('Resume replay','继续重播'),
    paused:B('Replay paused. Resume or reset to mix your own solution.','重播已暂停。继续重播，或重置后自由配液。'),
    playing:B('Replay is running. Pause to inspect each step, or reset to mix freely.','正在重播。暂停可查看当前步骤；重置可自由配液。'),
    exploring:B('The diamond follows your mixture. Record readings to add a calibration point.','菱形跟随当前溶液。记录读数后，曲线上会新增圆点。'),
    wait:B('Place the float in the unknown to compare its reading with the curve.','把浮计放入未知液，比较读数与校准曲线。'),
    temp:B('Match temperatures first','先统一温度'),
    tempReason:B('The standards are at 20 °C. Restore the unknown to 20 °C before estimating concentration.','标准液为 20 °C。请将未知液恢复到 20 °C，再估计质量分数。'),
    few:B('Record at least two standards','至少记录两种标准液'),
    outside:B('Outside the recorded calibration range','超出已记录的标定范围'),
    outsideReason:B('Add standards on both sides. Extending a line beyond measured standards is unreliable.','请补测两侧的标准液。在已测范围外延长线段，结果不可靠。'),
    bracket:B('Bracket from adjacent standards','相邻标准液夹出的区间'),
    coincidence:B('Reading coincides with a standard','读数与某个标准液相同'),
    sameReason:B('An equal rounded reading does not prove an identical concentration. Keep the uncertainty interval.','取整后读数相同，不能证明浓度相同。仍要保留不确定区间。'),
    rangeNote:B('The pale band includes both reading uncertainties. Its edges use piecewise linear interpolation.','浅色带包含两种读数的不确定度。边界采用分段线性插值。'),
    clipped:B('The band reaches beyond measured standards. More calibration points are needed to bound the full interval.','误差带越过了已测标准液。需要补测，才能限定完整区间。'),
    photoError:B('Photo unavailable. The labeled diagrams still show the reading method.','照片未能加载。仍可通过标注示意图学习读数方法。'),
    curveAxis:B('Salt mass fraction / %','食盐质量分数 / %'),
    depthAxis:B('Immersed stem / mm','浸入茎长 / mm'),
    current:B('Current mixture · model','当前溶液 · 模型值'),
    graphTitle:B('Calibration curve with the current mixture and unknown reading','校准曲线、当前溶液与未知液读数'),
    unknownTitle:B('Hydrometer in an unknown salt solution','未知食盐水中的浮计'),
    unknown:B('Unknown','未知液'), line:B('Waterline','液面'),
    water:B('Water','纯水'), mixture:B('Your mixture','当前溶液'), salt:B('Salt solution','食盐水')
  };
  let status = texts.initial;
  let replayTimer = null;
  const fmt = (v,n=1) => Number(v).toFixed(n);
  // Keep close, known recipes distinct; reading-based estimates still use one decimal place.
  const standardLabel = c => Math.abs(c*10-Math.round(c*10))<1e-7 ? fmt(c) : String(Number(c.toFixed(3)));
  const svgText = (x,y,text,attrs='') => `<text x="${x}" y="${y}" ${attrs}>${text}</text>`;
  function restoreRecords(){
    S.records = [0,15].map(c=>({c,readings:measurement(c)}));
  }
  function stopReplay(){
    if(S.replay)status=texts.exploring;
    clearInterval(replayTimer); replayTimer=null;
    S.replay=false; S.paused=false;
  }
  function setRecipe(c){ S.salt=2*c; S.water=200-S.salt; }
  function record(){
    const c=concentration(), readings=measurement(c);
    S.records=S.records.filter(r=>Math.abs(r.c-c)>.001);
    S.records.push({c,readings}); S.records.sort((a,b)=>a.c-b.c);
    status=texts.recorded;
  }
  function floatShape(x,top,scale=1,ghost=false,marks=false){
    // Physical stem: 140 mm at 1.5 SVG units/mm. Bulb and glass are schematic.
    let out=`<g transform="translate(${x} ${top}) scale(${scale})" ${ghost?'opacity=".42" stroke-dasharray="4 4"':''}>
      <path d="M-9 0h18v210c37 12 40 65 0 70h-18c-40-5-37-58 0-70z" fill="${ghost?'none':'url(#porcelain)'}" stroke="#d8edf0" stroke-width="2"/>
      ${ghost?'':`<rect x="-7" y="7" width="12" height="196" fill="url(#ruling)"/><path d="M-16 258h32l-5 13h-22z" fill="#8a6e5f"/>`}`;
    if(marks) for(const r of S.records){
      const y=210-average(r.readings)*1.5;
      out+=`<path d="M-14 ${y}h28" stroke="#b37e2e" stroke-width="3"/>`;
    }
    return out+'</g>';
  }
  function vessel(x,waterY=200,bottom=440){
    return `<path d="M${x-63} 32v${bottom-48}q0 16 16 16h94q16 0 16-16V32" fill="url(#glass)" stroke="#9bcbd6" stroke-opacity=".55" stroke-width="2"/>
      <path d="M${x-60} ${waterY}h120v${bottom-waterY-6}h-120z" fill="url(#liquid)"/>
      <path d="M${x-54} 45v355" stroke="#def5fb" stroke-opacity=".18" stroke-width="3"/>`;
  }
  function drawFloats(){
    const cs=[0,concentration(),15],xs=[112,330,548];
    $('floatVessels').innerHTML=xs.map(x=>vessel(x)).join('');
    $('floatObjects').innerHTML=cs.map((c,i)=>floatShape(xs[i],200-(140-immersion(c))*1.5,1,false,i===1)).join('');
    $('waterSurfaces').innerHTML=xs.map(x=>`<path d="M${x-61} 200q22 4 48 0m26 0q26 4 48 0" fill="none" stroke="#a8e4e7" stroke-width="2"/><ellipse cx="${x}" cy="200" rx="59" ry="7" fill="none" stroke="#b6e8ea" stroke-opacity=".18"/>`).join('');
    const shoulder=200+immersion(cs[1])*1.5;
    $('waterSurfaces').innerHTML+=`<path d="M366 200h12m-6 0v${shoulder-200}m-6 0h12" fill="none" stroke="#f3d69c" stroke-width="2"/>`+svgText(385,(200+shoulder)/2+8,'h','fill="#f3d69c" font-size="29" font-style="italic"');
    $('floatLabels').innerHTML=cs.map((c,i)=>svgText(xs[i],483,`${fmt(c)}%`,'text-anchor="middle" fill="#e9f7f5" font-size="29" font-family="inherit"')).join('');
    const objects=$('floatObjects').children;
    [...objects].forEach((g,i)=>g.setAttribute('aria-label',`${say([texts.water,texts.mixture,texts.salt][i])}: ${fmt(cs[i])}%`));
  }
  function graph(){
    const x=c=>78+c*31.1, y=h=>282-(h-30)*2.8;
    const records=S.records.map(r=>({c:r.c,h:average(r.readings)}));
    let out=`<title id="graphTitle">${say(texts.graphTitle)}</title><g data-read-live>`;
    for(const h of [40,60,80,100]) out+=`<path class="gridline" d="M78 ${y(h)}H550"/>`+svgText(65,y(h)+6,h,'text-anchor="end"');
    for(const c of [0,5,10,15])out+=`<path class="gridline" d="M${x(c)} 52V282"/>`+svgText(x(c),309,c,'text-anchor="middle"');
    out+='</g><g>'+svgText(78,29,say(texts.depthAxis),'font-weight="700"')+svgText(550,343,say(texts.curveAxis),'text-anchor="end"')+'</g><g data-read-live>';
    if(S.measured){
      const h=unknownReading(),band=2*S.uncertainty;
      out+=`<rect class="band" x="78" y="${y(h+band)}" width="472" height="${2*band*2.8}"/><path class="unknown-line" d="M78 ${y(h)}H550"/>`;
    }
    if(records.length>1)out+=`<path class="curve" d="${records.map((r,i)=>`${i?'L':'M'}${x(r.c)} ${y(r.h)}`).join(' ')}"/>`;
    for(const r of S.records){
      for(const h of r.readings)out+=`<path d="M${x(r.c)-5} ${y(h)}h10" stroke="var(--sea)" stroke-opacity=".45" stroke-width="2"/>`;
      out+=`<circle class="point" cx="${x(r.c)}" cy="${y(average(r.readings))}" r="5"/>`;
    }
    const cx=x(concentration()),cy=y(immersion(concentration()));
    out+=`<path class="current-point" d="M${cx} ${cy-8}l8 8-8 8-8-8z"/>`;
    out+='</g>';
    $('calGraph').innerHTML=out;
  }
  function unknownReading(){ return Math.round(immersion(samples[S.sample],S.temperature)); }
  function invert(h,side='middle'){
    const a=S.records.map(r=>({c:r.c,h:average(r.readings)}));
    if(a.length<2||h>a[0].h||h<a[a.length-1].h)return null;
    const equal=a.filter(r=>Math.abs(r.h-h)<1e-9);
    if(equal.length)return side==='low'?equal[0].c:side==='high'?equal.at(-1).c:(equal[0].c+equal.at(-1).c)/2;
    for(let i=0;i<a.length-1;i++) if(h<=a[i].h && h>=a[i+1].h){
      // Nearby recipes can have identical rounded means. Never divide by that flat segment.
      if(Math.abs(a[i].h-a[i+1].h)<1e-9)return (a[i].c+a[i+1].c)/2;
      return a[i].c+(a[i].h-h)/(a[i].h-a[i+1].h)*(a[i+1].c-a[i].c);
    }
    return null;
  }
  function unknownResult(){
    if(!S.measured)return `<p>${say(texts.wait)}</p>`;
    const h=unknownReading();
    let out=`<p data-read-live>h = ${h} mm · ${S.temperature} °C</p>`;
    if(S.temperature!==20)return out+`<strong>${say(texts.temp)}</strong><p>${say(texts.tempReason)}</p>`;
    if(S.records.length<2)return out+`<strong>${say(texts.few)}</strong>`;
    const estimate=invert(h);
    if(estimate===null)return out+`<strong>${say(texts.outside)}</strong><p>${say(texts.outsideReason)}</p>`;
    const rec=S.records.map(r=>({c:r.c,h:average(r.readings)}));
    const exact=rec.find(r=>Math.abs(r.h-h)<.0001);
    if(exact)out+=`<p>${say(texts.coincidence)}</p><strong data-read-live>${standardLabel(exact.c)}%</strong><p>${say(texts.sameReason)}</p>`;
    else{
      const low=rec.filter(r=>r.c<estimate).at(-1), high=rec.find(r=>r.c>estimate);
      out+=`<p>${say(texts.bracket)}</p><strong data-read-live>${standardLabel(low.c)}% – ${standardLabel(high.c)}%</strong>`;
    }
    const lo=invert(h+2*S.uncertainty,'low'), hi=invert(h-2*S.uncertainty,'high');
    if(lo===null||hi===null)out+=`<p>${say(texts.clipped)}</p>`;
    else out+=`<p>${say(B('Approximate interval with reading uncertainty','计入读数不确定度的近似区间'))}</p><strong data-read-live>${fmt(lo)}% – ${fmt(hi)}%</strong><p>${say(texts.rangeNote)}</p>`;
    return out;
  }
  function drawUnknown(){
    // Definitions are cloned from the main SVG, keeping both scenes available offline.
    const c=samples[S.sample],h=immersion(c,S.temperature),h20=immersion(c);
    let out=`<title id="unknownTitle">${say(texts.unknownTitle)}</title><g data-read-live>`;
    if(S.measured){
      out+=`<path d="M111 30v325q0 14 14 14h110q14 0 14-14V30" fill="url(#glass)" stroke="#9bcbd6" stroke-width="2"/>
      <path d="M114 156h132v207H114z" fill="url(#liquid)"/>`;
      const top=156-(140-h)*1.3, top20=156-(140-h20)*1.3;
      if(S.temperature!==20)out+=floatShape(180,top20,1.3/1.5,true);
      out+=floatShape(180,top,1.3/1.5,false,true);
      out+=`<path d="M113 156h134" stroke="#a8e4e7" stroke-width="2"/>
      <path d="M198 156h53m0 0 10-10" fill="none" stroke="#e9c68b" stroke-width="2"/>`;
      out+=svgText(269,143,say(texts.line),'fill="#e8eee6" font-size="23" font-family="inherit"');
      out+=svgText(180,393,`h = ${unknownReading()} mm`,'text-anchor="middle" fill="#e8eee6" font-size="26" font-family="inherit"');
    }else{
      out+=`<path d="M115 155h130v194q0 20-20 20h-90q-20 0-20-20z" fill="url(#liquid)" stroke="#8dbbc8" stroke-width="2"/>
      <path d="M115 155q65 13 130 0" fill="none" stroke="#b2e9eb" stroke-width="2"/>`;
      out+=svgText(180,270,'?','text-anchor="middle" fill="#dceeed" font-size="75" font-family="Georgia,serif"');
    }
    $('unknownScene').innerHTML=out+'</g>';
  }
  function render(){
    $('floatObjects').classList.remove('settling');
    $('salt').value=S.salt; $('water').value=S.water;
    $('saltOut').textContent=`${S.salt} g`; $('waterOut').textContent=`${S.water} g`;
    $('saltBar').style.width=`${concentration()}%`;
    $('fraction').textContent=`${fmt(concentration())}%`;
    $('massEquation').textContent=`${S.salt} ÷ (${S.salt} + ${S.water}) × 100% = ${fmt(concentration())}%`;
    $('density').textContent=`${fmt(density(concentration()),3)} g/mL`;
    $('depth').textContent=`${fmt(immersion(concentration()))} mm`;
    $('volume').textContent=`${fmt(12/density(concentration()),2)} mL`;
    document.querySelectorAll('#salt,#water,#temperature,#uncertainty,[data-standard],#record,#recordHere,#sample,#nextSample,#matchTemp').forEach(el=>{el.disabled=S.replay;});
    $('quickSalt').disabled=S.replay||S.salt>=30;
    $('temperature').value=S.temperature; $('tempOut').textContent=`${S.temperature} °C`;
    $('uncertainty').value=S.uncertainty; $('uncertaintyOut').textContent=`±${S.uncertainty} mm`;
    $('pause').hidden=!S.replay; $('pause').textContent=say(S.paused?texts.resume:texts.pause);
    $('pause').setAttribute('aria-pressed',String(S.paused));
    if($('recordStatus').textContent!==say(status))$('recordStatus').textContent=say(status);
    $('recordRows').innerHTML=S.records.map(r=>`<tr><td>${standardLabel(r.c)}%</td><td>${r.readings.join(' · ')}</td><td>${fmt(average(r.readings))}</td></tr>`).join('');
    document.querySelectorAll('[data-standard]').forEach(b=>{
      b.setAttribute('aria-pressed',String(Math.abs(concentration()-Number(b.dataset.standard))<.0001));
      b.setAttribute('aria-label',say(B(`${b.dataset.standard}% standard`,`${b.dataset.standard}% 标准液`)));
    });
    $('presets').setAttribute('aria-label',say(B('Calibration standards','校准标准液')));
    $('sampleName').textContent=say(texts.unknown)+' '+String.fromCharCode(65+S.sample);
    $('sample').setAttribute('aria-pressed',String(S.measured));
    const result=unknownResult();
    if($('unknownResult').innerHTML!==result)$('unknownResult').innerHTML=result;
    $('reveal').disabled=!S.measured;
    $('recipeReveal').textContent=S.revealed?say(B(`Sample recipe: ${2*samples[S.sample]} g salt + ${200-2*samples[S.sample]} g water = 200 g; ${samples[S.sample]}%.`,`样品配方：${2*samples[S.sample]} g 食盐 + ${200-2*samples[S.sample]} g 水 = 200 g；质量分数 ${samples[S.sample]}%。`)):'';
    if($('realPhoto'))$('realPhoto').alt=say(B('Hydrometer in a graduated cylinder during a soil sediment test','土壤颗粒分析实验中，浮计漂浮在量筒内'));
    // English book titles must not make a Chinese bibliography use an English voice.
    document.querySelectorAll('.sources li[data-zh]').forEach(el=>{
      el.lang=Lab.lang;
      el.dataset.readPara=JSON.stringify([Lab.lang==='zh'?el.dataset.zh:el.dataset.en]);
    });
    drawFloats(); graph(); drawUnknown();
  }
  function replayStep(){
    if(!S.replay||S.paused)return;
    if(S.step<4){setRecipe([0,5,10,15][S.step]);record();S.step++;}
    else{S.measured=true;stopReplay();status=texts.complete;}
    render();
  }
  function reset(){
    stopReplay();Object.assign(S,{salt:10,water:190,temperature:20,uncertainty:1,sample:0,measured:true,revealed:false,step:0});
    restoreRecords();status=texts.initial;render();
  }
  const questions=[
    {q:B('What is the salt mass fraction in 10 g salt and 190 g water?','10 g 食盐与 190 g 水配成的溶液，质量分数是多少？'),options:[B('5%','5%'),B('About 5.3%','约 5.3%'),B('10%','10%')],answer:0,explain:B('Divide salt mass by total solution mass: 10 ÷ 200 × 100% = 5%.','食盐质量除以溶液总质量：10 ÷ 200 × 100% = 5%。')},
    {q:B('What makes a solution a calibration standard?','校准标准液需要具备什么条件？'),options:[B('Its concentration is known.','浓度已知。'),B('It has a strong color.','颜色很深。'),B('It fills the cylinder completely.','装满整个量筒。')],answer:0,explain:B('Known composition lets us link an instrument reading to concentration.','组成已知，才能建立仪器读数与浓度的关系。')},
    {q:B('The same float rises in denser liquid. What happens to displaced volume?','同一浮计在更密的液体中上升，排液体积怎样变化？'),options:[B('It decreases.','减小。'),B('It increases.','增大。'),B('It must double.','一定加倍。')],answer:0,explain:B('Displaced mass stays equal to float mass. Higher density needs a smaller volume.','排开液体的质量等于浮计质量。密度越大，所需排液体积越小。')},
    {q:B('An unknown reading falls between the 5% and 10% standards. What is supported?','未知液读数位于 5% 和 10% 标准液之间，可以得出什么结论？'),options:[B('Its mass fraction is between 5% and 10%, under the same conditions.','相同条件下，质量分数在 5%～10% 之间。'),B('It is exactly 7.500%.','恰好是 7.500%。'),B('It must contain only salt.','它一定只含食盐。')],answer:0,explain:B('Bracketing gives an interval. The reading alone does not justify extra decimal places.','夹逼得到的是区间。仅凭读数，不能随意增加小数位数。')},
    {q:B('Standards are at 20 °C and an unknown is at 35 °C. What should happen first?','标准液为 20 °C，未知液为 35 °C。应先做什么？'),options:[B('Bring the unknown to 20 °C.','把未知液温度调至 20 °C。'),B('Add salt until the float rises.','加盐，直到浮计上升。'),B('Report a precise concentration immediately.','立即报告精确浓度。')],answer:0,explain:B('Temperature changes density. Matching temperature avoids this source of systematic bias.','温度影响密度。统一温度，可避免由此引入的系统偏差。')},
    {q:B('Reading uncertainty grows. What happens to the supported concentration interval?','读数不确定度增大，可报告的浓度区间怎样变化？'),options:[B('It becomes wider.','变宽。'),B('It becomes narrower.','变窄。'),B('It always becomes exactly 5%.','总会变成恰好 5%。')],answer:0,explain:B('More possible readings correspond to more possible concentrations. The interval widens.','可能的读数范围变大，对应的浓度范围也变大。')},
    {q:B('Which position gives a useful hydrometer reading?','哪种状态适合读取浮计示数？'),options:[B('Floating freely, with eyes level at the specified meniscus.','自由漂浮，视线与规定的液面位置齐平。'),B('Resting on the cylinder bottom.','浮计抵住量筒底部。'),B('Pressed against the cylinder wall.','浮计紧靠量筒内壁。')],answer:0,explain:B('Wall or bottom contact adds forces. Read the meniscus according to the instrument instructions.','碰壁或触底会引入其他力。按仪器说明读取凹液面。')},
    {q:B('Why can this salt calibration fail for sugar water?','为什么这套食盐水刻度不能直接用于糖水？'),options:[B('Different solutes can have different density–concentration relationships.','不同溶质的密度与浓度关系可能不同。'),B('Sugar water cannot support a float.','糖水不能使浮计漂浮。'),B('Every liquid has the same density.','所有液体的密度都相同。')],answer:0,explain:B('The float senses density. A concentration scale depends on the solution used for calibration.','浮计反映密度。浓度刻度取决于标定时所用的溶液。')}
  ];
  Lab.ready(()=>{
    restoreRecords();
    // Native sliders support keyboard and touch. Cancel restores the value before the gesture.
    for(const key of ['salt','water','temperature','uncertainty']){
      const input=$(key);let gesture=null,cancelled=false;
      input.setAttribute('data-read-live','');
      input.addEventListener('pointerdown',e=>{if(!input.disabled){cancelled=false;gesture={pointer:e.pointerId,value:S[key],status};}});
      const cancel=()=>{if(!gesture)return;S[key]=gesture.value;status=gesture.status;gesture=null;cancelled=true;render();};
      input.addEventListener('pointercancel',cancel);
      input.addEventListener('lostpointercapture',cancel);
      window.addEventListener('blur',cancel);
      input.addEventListener('pointerup',()=>{gesture=null;cancelled=false;});
      input.addEventListener('keydown',e=>{if(e.key==='Escape'&&gesture){e.preventDefault();cancel();input.blur();}else if(!gesture)cancelled=false;});
      input.addEventListener('input',e=>{if(cancelled){input.value=S[key];return;}S[key]=Number(e.target.value);if(key==='salt'||key==='water')status=texts.exploring;render();});
    }
    $('quickSalt').onclick=()=>{stopReplay();S.salt=Math.min(30,S.salt+5);status=texts.exploring;render();};
    document.querySelectorAll('[data-standard]').forEach(b=>b.onclick=()=>{stopReplay();setRecipe(Number(b.dataset.standard));status=texts.exploring;render();});
    $('record').onclick=()=>{stopReplay();record();render();};
    $('recordHere').onclick=$('record').onclick;
    $('reset').onclick=reset;
    $('sample').onclick=()=>{stopReplay();S.measured=true;render();};
    $('nextSample').onclick=()=>{stopReplay();S.sample=(S.sample+1)%samples.length;S.revealed=false;S.measured=true;render();};
    $('matchTemp').onclick=()=>{stopReplay();S.temperature=20;render();};
    $('reveal').onclick=()=>{S.revealed=true;render();};
    $('replay').onclick=()=>{
      reset();S.records=[];S.measured=false;S.replay=true;S.step=0;status=texts.empty;render();
      replayTimer=setInterval(replayStep,1200);
    };
    $('pause').onclick=()=>{S.paused=!S.paused;status=S.paused?texts.paused:texts.playing;render();};
    const photo=$('realPhoto');
    const photoFailure=()=>{if(!$('realPhoto'))return;const p=document.createElement('p');p.className='panel';p.textContent=say(texts.photoError);photo.replaceWith(p);p.id='photoFallback';};
    photo.onerror=photoFailure;
    if(photo.complete&&!photo.naturalWidth)photoFailure();
    Lab.quiz($('quiz'),questions,{count:8});
    const markQuizLive=()=>document.querySelectorAll('#quiz [data-noread]').forEach(el=>{el.dataset.readLive='';});
    markQuizLive();
    new MutationObserver(markQuizLive).observe($('quiz'),{childList:true,subtree:true});
    Lab.onLang(()=>{render();if($('photoFallback'))$('photoFallback').textContent=say(texts.photoError);});
    render();
    const settle=()=>{
      $('floatObjects').classList.remove('settling');
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){void $('floatObjects').getBoundingClientRect();$('floatObjects').classList.add('settling');}
    };
    $('reset').addEventListener('click',settle);
    settle();
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.replay&&!S.paused){S.paused=true;status=texts.paused;render();}});
    // Studio inventory: fixed templates only. All number-dependent output is data-read-live.
    if(window.Lab && Lab.collectAll && Lab.registerPool){
      const pool=Object.values(texts).flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
      const fixed=[B('Calibration curve','校准曲线'),B('Approximate interval with reading uncertainty','计入读数不确定度的近似区间'),B('Hydrometer in a graduated cylinder during a soil sediment test','土壤颗粒分析实验中，浮计漂浮在量筒内')];
      for(const c of [0,5,10,15])fixed.push(B(`${c}% standard`,`${c}% 标准液`));
      for(const c of [5,10,15])fixed.push(B(`${c}%`,`${c}%`));
      document.querySelectorAll('[data-nav]').forEach(el=>fixed.push(B(el.dataset.nav,el.dataset.navZh)));
      fixed.push(B('Correct!','答对了！'),B('Next question','下一题'),B('Play again','再来一轮'));
      questions.forEach(q=>fixed.push(B('Not quite. Answer: '+q.options[q.answer].en,'不对，正确答案：'+q.options[q.answer].zh)));
      fixed.forEach(t=>pool.push([t.en,'en'],[t.zh,'zh']));
      document.querySelectorAll('[data-zh],[data-zh-html]').forEach(el=>{
        if(el.closest('[data-read-live]'))return;
        const toText=html=>{const d=document.createElement('div');d.innerHTML=html;return d.textContent.trim();};
        const en=el.dataset.enHtml??el.dataset.en??el.textContent,zh=el.dataset.zhHtml??el.dataset.zh;
        if(en&&zh)pool.push([toText(en),'en'],[toText(zh),'zh']);
      });
      questions.forEach(q=>[q.q,...q.options,q.explain].forEach(t=>pool.push([t.en,'en'],[t.zh,'zh'])));
      Lab.registerPool(pool);
    }
  });
})();
