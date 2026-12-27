(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const B = (en, zh) => ({en, zh});
  const text = {
    below:B('Below rated voltage','低于额定电压'), near:B('Near rated voltage','接近额定电压'), above:B('Above rated voltage','高于额定电压'),
    open:B('Switch open','开关已断开'), blocked:B('Connection blocked','接法已拦截'),
    closeSwitch:B('Close switch','闭合开关'), openSwitch:B('Open switch','断开开关'),
    noCurrent:B('The switch is open. Current and lamp power are zero. Change wiring or ranges now.','开关断开，电流和灯泡功率为零。现在可以修改接线或量程。'),
    dimReason:B('More voltage is dropped across the rheostat. The lamp transfers less energy each second.','变阻器分担了较多电压，灯泡每秒转化的电能较少。'),
    ratedReason:B('The displayed voltage is within 0.02 V of the rating. Compare its power with 0.75 W.','显示电压与额定值相差不超过 0.02 V。把当前功率与 0.75 W 比较。'),
    brightReason:B('The lamp exceeds its rated voltage. This comparison is allowed only in the model.','灯泡电压超过额定值。这种比较只在模型中进行。'),
    badA:B('An ammeter across X–Y bypasses the lamp. The model blocks power to protect the circuit.','电流表跨接 X、Y 会旁路灯泡。模型阻止通电，保护电路。'),
    badVSource:B('V measures B+–Y across the lamp and rheostat. With the switch closed, this equals supply voltage.','V 测量 B+、Y 间的电压，包含灯泡和变阻器。闭合开关时，它等于电源电压。'),
    openVSource:B('The switch is open. B+ and Y are at the same potential, so V reads zero.','开关已断开。B+ 与 Y 的电势相同，V 的示数为零。'),
    overRange:B('Over range','超出量程'),
    badVSame:B('Both voltmeter leads touch Y. Their potential difference is zero. Move the positive lead to X.','电压表两端都接在 Y，电势差为零。把正接线端改到 X。'),
    startNote:B('Try a dimmer setting, the rated voltage, and a brighter model setting. Save each pair.','试试较暗、额定电压和模型中稍亮的状态，各记录一组。'),
    recorded:B('Pair saved. Its numbered point stays on the graph as you adjust the lamp.','读数已记录。继续调节时，数字点会留在图上。'),
    replaced:B('The latest pair replaced the earlier pair in this voltage region.','这个电压区间已用最新读数替换原记录。'),
    complete:B('★ Three regions recorded. Compare each power with the 0.75 W rating.','★ 三个区间都已记录。把各组功率与额定值 0.75 W 比较。'),
    cannotRecord:B('Close the switch with A in series and V across X–Y before recording lamp power.','先把 A 串联、V 跨接 X、Y，再闭合开关，才能记录灯泡功率。'),
    wiringClosed:B('Open the switch before changing a connection or range.','先断开开关，再改变接线或量程。'),
    wiringReady:B('Switch open. Use the buttons or menus to change connections.','开关已断开。可用按钮或下拉菜单改接线。'),
    wiringGood:B('A is in series; V spans X–Y. The circuit is ready.','A 已串联，V 跨接 X、Y。电路已就绪。'),
    sourceLead:B('Source terminal B+: connect voltmeter positive here','电源正极 B+：将电压表正接线端接在这里'),
    xLead:B('Lamp terminal X: connect voltmeter positive here','灯泡左端 X：将电压表正接线端接在这里'),
    yLead:B('Lamp terminal Y: connect voltmeter positive here','灯泡右端 Y：将电压表正接线端接在这里'),
    circuitTitle:B('A low-voltage lamp circuit with a series ammeter and parallel voltmeter','低压灯泡电路：电流表串联，电压表并联'),
    circuitDesc:B('Follow the wires from the source through the switch, rheostat, ammeter and lamp. The selected voltmeter leads and ammeter position follow the wiring controls.','沿导线查看电源、开关、变阻器、电流表和灯泡组成的回路。电压表接线与电流表位置随接线控件变化。'),
    rheostat:B('Rheostat','滑动变阻器'), series:B('Series','串联'), parallel:B('Parallel','并联'), switch:B('Switch','开关'),
    wrongLead:B('B+–Y','B+—Y'), sameLead:B('Same terminal','同一接线端'),
    vNameLamp:B('Lamp voltage U','灯泡电压 U'),vNameSource:B('B+–Y voltage','B+—Y 间电压'),vNameSame:B('Voltage across Y–Y','Y—Y 间的电压'),
    flow:B('Dashes show conventional current, not electron speed.','短线示意电流方向，不表示电子速度。'),
    graphTitle:B('Illustrative current–voltage curve and captured meter readings','示意电流—电压曲线与记录的电表读数'),
    graphDesc:B('The horizontal axis is lamp voltage in volts. The vertical axis is current in amperes. The curve is nonlinear. The ring marks current readings; numbered points are saved pairs.','横轴为灯泡电压，单位伏特；纵轴为电流，单位安培。曲线为非线性。空心点表示当前读数，数字点表示已记录读数。'),
    voltage:B('Voltage U / V','电压 U / V'), current:B('Current I / A','电流 I / A'),
    resume:B('Resume sweep','继续调节'), pause:B('Pause sweep','暂停调节'),
    exportTitle:B('Lamp measurement notebook','小灯泡功率实验记录'),
    exportModel:B('Illustrative model · 4.50 V DC · Lamp rating: 2.50 V / 0.75 W','教学模型 · 直流 4.50 V · 灯泡额定值：2.50 V / 0.75 W'),
    exportColumns:B('Voltage region                  U / V          I / A          P / W','电压区间                         U / V          I / A          P / W'),
    empty:B('No pair saved','尚未记录'),
    exportNote:B('Each power uses one paired reading. Different voltages are different operating conditions.','每组功率由同一时刻的读数计算。不同电压对应不同工作条件。'),
    downloadDone:B('SVG download started. Your browser may ask where to save it.','已开始下载 SVG。浏览器可能会询问保存位置。'),
    photoError:B('The photo could not load. Follow the KMJ credit link below to view the original.','照片未能加载。可通过下方 KMJ 署名链接查看原图。')
  };
  const QUIZ = [
    {q:B('Where should the ammeter go to measure lamp current?','测量通过灯泡的电流，电流表应接在哪里？'),options:[B('In series with the lamp','与灯泡串联'),B('Across the lamp','与灯泡并联'),B('Across the supply only','只跨接电源')],answer:0,explain:B('The lamp and a series ammeter carry the same current.','串联的电流表与灯泡通过相同的电流。')},
    {q:B('Where should the voltmeter leads connect?','测量灯泡电压，电压表两端应接在哪里？'),options:[B('Both at terminal Y','都接在 Y 点'),B('Across lamp terminals X and Y','分别接在灯泡两端 X、Y'),B('In place of a series wire','代替一段串联导线')],answer:1,explain:B('A voltmeter measures the potential difference between the lamp’s two ends.','电压表测量灯泡两端的电势差。')},
    {q:B('Before changing a meter range, what should you do?','改换电表量程前，应先做什么？'),options:[B('Open the switch','断开开关'),B('Remove the rheostat while powered','通电时拆掉变阻器'),B('Raise the supply voltage','增大电源电压')],answer:0,explain:B('Open the switch before changing connections or ranges. Start with a large range if uncertain.','改接线或量程前先断开开关。读数未知时先选大量程。')},
    {q:B('At 2.00 V and 250 mA, what is the lamp’s power?','灯泡两端电压为 2.00 V，电流为 250 mA，功率是多少？'),options:[B('500 W','500 W'),B('0.125 W','0.125 W'),B('0.500 W','0.500 W')],answer:2,explain:B('250 mA = 0.250 A. P = UI = 2.00 × 0.250 = 0.500 W.','250 mA = 0.250 A。P = UI = 2.00 × 0.250 = 0.500 W。')},
    {q:B('The slider moved between two readings. Which pair should you use?','移动滑片后，应该怎样选取读数？'),options:[B('Old voltage with new current','旧电压与新电流'),B('Voltage and current at the same operating point','同一工作状态下的电压与电流'),B('The largest voltage and smallest current','最大电压与最小电流')],answer:1,explain:B('P = UI needs voltage and current from the same instant and operating condition.','P = UI 需要同一时刻、同一工作状态下的电压与电流。')},
    {q:B('A lamp is rated 2.50 V, 0.75 W. When is its rated power measured?','灯泡标有 2.50 V、0.75 W，应在何时测量额定功率？'),options:[B('When its voltage is 2.50 V','灯泡电压为 2.50 V 时'),B('At any voltage','任意电压下'),B('After averaging powers at several voltages','对不同电压下的功率取平均后')],answer:0,explain:B('Rated power belongs to the rated voltage. Different voltages describe different conditions.','额定功率对应额定电压。不同电压下测得的功率属于不同工作条件。')},
    {q:B('Why does a hot filament’s current–voltage graph bend?','热灯丝的电流—电压图为什么会弯曲？'),options:[B('Its resistance rises as it heats','灯丝升温，电阻增大'),B('The current is always zero','电流总为零'),B('A volt is the same unit as a watt','伏特与瓦特是同一单位')],answer:0,explain:B('Heating changes the metal filament’s resistance. Current is not proportional to voltage.','金属灯丝升温会改变电阻，电流与电压不成正比。')},
    {q:B('What does a measured electrical power of 0.750 W tell you?','测得电功率为 0.750 W，能说明什么？'),options:[B('The lamp emits exactly 0.750 W of visible light','灯泡恰好发出 0.750 W 可见光'),B('The filament temperature is 750 degrees','灯丝温度为 750 度'),B('The lamp transfers 0.750 J of electrical energy each second','灯泡每秒转化 0.750 J 电能')],answer:2,explain:B('Power is energy per second. U and I alone do not tell us lighting efficiency or temperature.','功率是每秒转化的能量。仅凭 U、I 不能得出发光效率或温度。')}
  ];
  const L = x => Lab.L(x);
  const set = (id, value) => {const el=$(id); if(el.textContent!==value) el.textContent=value;};
  const ratedR = (4.5-2.5)/0.3;
  const state = {r:ratedR,closed:true,a:'series',v:'lamp',vr:3,ar:.6,records:[null,null,null],status:'startNote',wiringStatus:null,tour:false,paused:false,elapsed:0,last:0};
  let latest = null, current = null, frame = 0, graphPoint = null, graphSaved = null;
  const currentAt = u => .3 * Math.pow(Math.max(0,u)/2.5,.6);
  const resistanceAt = u => (4.5-u)/currentAt(u);
  function operatingPoint(){
    if(!state.closed || state.a!=='series') return {u:0,i:0};
    let lo=0,hi=4.5;
    for(let n=0;n<48;n++){ const mid=(lo+hi)/2; if(mid+currentAt(mid)*state.r>4.5) hi=mid; else lo=mid; }
    const u=(lo+hi)/2; return {u,i:currentAt(u)};
  }
  const roundStep=(v,s)=>Math.round(v/s)*s;
  const region=u=>Math.abs(u-2.5)<=.02+1e-9?1:u<2.5?0:2;
  const regionKey=k=>['below','near','above'][k];
  function readings(){
    const p=operatingPoint();
    const vu=state.v==='lamp'?p.u:state.v==='source'&&state.closed?4.5:0;
    const vs=state.vr===3?.01:.05,as=state.ar===.6?.001:.005;
    const u=roundStep(vu,vs),i=roundStep(p.i,as);
    return {...p,mu:u,mi:i,power:u*i,vs,as,over:u>state.vr+1e-9,valid:state.closed&&state.a==='series'&&state.v==='lamp'};
  }
  function makeTerminals(){
    const ns='http://www.w3.org/2000/svg';
    [['x',355,244,'X','xLead'],['y',375,244,'Y','yLead'],['source',90,195,'B+','sourceLead']].forEach(([value,x,y,label,key])=>{
      const g=document.createElementNS(ns,'g');g.setAttribute('aria-hidden','true');
      g.innerHTML=`<circle cx="${x}" cy="${y}" r="5" fill="#17283d" stroke="#f7c576" stroke-width="2"/>`;
      if(value==='source')g.insertAdjacentHTML('beforeend','<text x="110" y="201" fill="#f7c576" font-size="17" font-family="system-ui,sans-serif">B+</text>');
      $('circuit').appendChild(g);
    });
  }
  function initGraph(){
    const x=u=>64+u/3.2*440,y=i=>275-i/.4*220;
    let html='';
    for(let u=0;u<=3;u++){const xx=x(u);html+=`<path class="grid-line" d="M${xx} 55V275"/><text x="${xx}" y="300" text-anchor="middle">${u}</text>`;}
    for(let n=0;n<=4;n++){const i=n/10,yy=y(i);html+=`<path class="grid-line" d="M64 ${yy}H504"/><text x="53" y="${yy+5}" text-anchor="end">${i.toFixed(1)}</text>`;}
    let path='';for(let n=0;n<=120;n++){const u=n*3/120;path+=`${n?'L':'M'}${x(u).toFixed(2)} ${y(currentAt(u)).toFixed(2)}`;}
    html+=`<path class="axis" d="M64 45V275H514"/><text x="284" y="331" text-anchor="middle">${L(text.voltage)}</text><text x="64" y="26">${L(text.current)}</text>`;
    html+=`<path class="constant" id="constantCurve" d="M64 275L${x(3)} ${y(.36)}"/><path class="curve" d="${path}"/><g id="graphSaved" data-read-live></g><circle class="live-dot" id="graphPoint" data-read-live r="18" cx="0" cy="0"/>`;
    $('graphDrawing').innerHTML=html;graphPoint=$('graphPoint');graphSaved=$('graphSaved');
    $('constantCurve').hidden=!$('compare').checked;
    $('constantCurve').style.display=$('compare').checked?'':'none';
    renderSaved();
  }
  function renderGraph(){
    if(!graphPoint)return;
    graphPoint.style.display=current.valid?'':'none';
    if(current.valid){graphPoint.setAttribute('cx',64+current.mu/3.2*440);graphPoint.setAttribute('cy',275-current.mi/.4*220);}
  }
  function renderSaved(){
    $('readings').innerHTML=state.records.map((r,k)=>`<tr><td>${k+1} · ${L(text[regionKey(k)])}</td><td data-read-live>${r?r.u.toFixed(2):'—'}</td><td data-read-live>${r?r.i.toFixed(3):'—'}</td><td data-read-live>${r?r.p.toFixed(3):'—'}</td></tr>`).join('');
    set('recordCount',`${state.records.filter(Boolean).length} / 3`);
    set('captureStatus',L(text[state.status]));
    set('lastCalculation',latest?`${latest.u.toFixed(2)} V × ${latest.i.toFixed(3)} A = ${latest.p.toFixed(3)} W`:'—');
    if(graphSaved)graphSaved.innerHTML=state.records.map((r,k)=>r?`<g><circle class="saved-dot" cx="${64+r.u/3.2*440}" cy="${275-r.i/.4*220}" r="14"/><text class="point-number" x="${64+r.u/3.2*440}" y="${280-r.i/.4*220}" text-anchor="middle">${k+1}</text></g>`:'').join('');
  }
  function renderWiring(){
    $('aWiring').value=state.a;$('vWiring').value=state.v;$('vRange').value=state.vr;$('aRange').value=state.ar;
    for(const id of ['aWiring','vWiring','vRange','aRange'])$(id).disabled=state.closed;
    document.querySelectorAll('[data-connect]').forEach(el=>el.disabled=state.closed);
    document.querySelectorAll('[data-terminal]').forEach(el=>{el.setAttribute('aria-label',L(text[el.dataset.labelKey]));el.setAttribute('aria-disabled',String(state.closed));});
    set('wiringHint',L(text[state.wiringStatus||(state.closed?'wiringClosed':'wiringReady')]));
    const a=$('aSymbol');if(a)a.setAttribute('transform',state.a==='parallel'?'translate(382 110)':'');
    $('aBypass').setAttribute('d',state.a==='parallel'?'M127 90H179':'');
    $('aFaultLeads').setAttribute('d',state.a==='parallel'?'M355 244H490V200H509M561 200H580V270H375V244':'');
    $('vLeadPlus').setAttribute('d',state.v==='lamp'?'M355 244V295H347':state.v==='same'?'M375 244H325V295H347':'M90 195H240V295H347');
    set('vLabel',L(text[state.v==='lamp'?'parallel':state.v==='source'?'wrongLead':'sameLead']));
    set('aLabel',state.a==='series'?L(text.series):'');
  }
  function render(){
    current=readings();
    const blocked=state.a!=='series';
    const k=region(state.v==='lamp'?current.mu:current.u),key=blocked?'blocked':!state.closed?'open':regionKey(k);
    set('operatingBadge',L(text[key]));
    set('voltageName',L(text[state.v==='lamp'?'vNameLamp':state.v==='source'?'vNameSource':'vNameSame']));
    set('voltage',blocked?'—':current.over?L(text.overRange):`${current.mu.toFixed(2)} V`);
    set('current',blocked?'—':`${current.mi.toFixed(3)} A`);
    set('power',state.a==='series'&&state.v==='lamp'?`${current.power.toFixed(3)} W`:'—');
    const zh=Lab.lang==='zh';
    set('vResolution',zh?`量程 0–${state.vr} V · 步长 ${current.vs.toFixed(2)} V`:`0–${state.vr} V · step ${current.vs.toFixed(2)} V`);
    set('aResolution',zh?`量程 0–${state.ar} A · 步长 ${current.as.toFixed(3)} A`:`0–${state.ar} A · step ${current.as.toFixed(3)} A`);
    set('rValue',`${state.r.toFixed(2)} Ω`);$('resistance').value=state.r;
    set('quickRValue',`${state.r.toFixed(2)} Ω`);$('quickResistance').value=state.r;
    $('resistance').setAttribute('aria-valuetext',`${state.r.toFixed(2)} ${zh?'欧姆':'ohms'}`);
    $('quickResistance').setAttribute('aria-valuetext',`${state.r.toFixed(2)} ${zh?'欧姆':'ohms'}`);
    set('toggleSwitch',L(text[state.closed?'openSwitch':'closeSwitch']));$('toggleSwitch').setAttribute('aria-pressed',String(state.closed));
    const reason=blocked?'badA':!state.closed?(state.v==='source'?'openVSource':'noCurrent'):state.v==='source'?'badVSource':state.v==='same'?'badVSame':['dimReason','ratedReason','brightReason'][k];
    set('benchReason',L(text[reason]));
    document.querySelector('.bench').classList.toggle('circuit-off',!state.closed||blocked);
    document.querySelector('.bench').classList.toggle('sweep-paused',state.paused);
    $('switchBlade').setAttribute('d',state.closed?'M530 338H575':'M530 338L568 317');
    const intensity=Math.min(1.15,current.u*current.i/.75);
    $('lampHalo').style.opacity=intensity*.9;$('filamentGlow').style.opacity=intensity*.38;
    $('filamentWire').setAttribute('stroke',intensity===0?'#778595':`rgb(255,${Math.round(148+Math.min(1,intensity)*82)},${Math.round(55+Math.min(1,intensity)*110)})`);
    $('rheostatArrow').setAttribute('transform',`translate(${(state.r-5)/20*40-40} 0)`);
    $('capture').disabled=!current.valid;
    $('pause').disabled=!state.tour&&!state.paused;
    set('pause',L(text[state.paused?'resume':'pause']));
    renderGraph();
  }
  function pauseTour(){
    if(state.tour){state.tour=false;state.paused=true;cancelAnimationFrame(frame);}
  }
  function endTour(){state.tour=false;state.paused=false;cancelAnimationFrame(frame);}
  function setVoltage(u){endTour();state.r=resistanceAt(u);render();}
  function rewire(which,value){
    if(state.closed){state.wiringStatus='wiringClosed';renderWiring();return;}
    state[which]=value;state.wiringStatus=state.a==='series'&&state.v==='lamp'?'wiringGood':state.a==='parallel'?'badA':state.v==='source'?'badVSource':'badVSame';
    renderWiring();render();
  }
  function record(){
    pauseTour();current=readings();
    if(!current.valid){state.status='cannotRecord';renderSaved();render();return;}
    const k=region(current.mu),existed=!!state.records[k];
    latest={u:current.mu,i:current.mi,p:current.power};state.records[k]={...latest};
    state.status=state.records.every(Boolean)?'complete':existed?'replaced':'recorded';
    renderSaved();render();
  }
  function reset(sweep=false){
    endTour();Object.assign(state,{r:sweep?25:ratedR,closed:true,a:'series',v:'lamp',vr:3,ar:.6,records:[null,null,null],status:'startNote',wiringStatus:null,elapsed:0,last:0});
    latest=null;$('compare').checked=false;$('wiringPanel').open=false;initGraph();renderWiring();renderSaved();render();
  }
  function animate(now){
    if(!state.tour)return;
    const delta=state.last?Math.min(100,now-state.last):0;state.last=now;state.elapsed+=delta;
    const t=state.elapsed/12000;
    // A complete low-to-high sweep, then a return to the rated operating point.
    if(t>=1){state.r=ratedR;endTour();render();return;}
    const ease=x=>x*x*(3-2*x);
    state.r=t<.75?25+(5-25)*ease(t/.75):5+(ratedR-5)*ease((t-.75)/.25);
    render();frame=requestAnimationFrame(animate);
  }
  function saveNotebook(){
    const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('xmlns',ns);svg.setAttribute('viewBox','0 0 800 860');svg.setAttribute('width','800');svg.setAttribute('height','860');
    const add=(tag,attrs,content)=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));if(content)el.textContent=content;svg.appendChild(el);return el;};
    add('rect',{width:800,height:860,fill:'#101e31'});
    add('text',{x:40,y:48,fill:'#f2d098','font-size':25,'font-family':'system-ui,Microsoft YaHei,sans-serif'},L(text.exportTitle));
    add('text',{x:40,y:80,fill:'#d9e7f5','font-size':14,'font-family':'system-ui,Microsoft YaHei,sans-serif'},L(text.exportModel));
    const diagram=$('circuit').cloneNode(true);diagram.setAttribute('x','40');diagram.setAttribute('y','90');diagram.setAttribute('width','720');diagram.setAttribute('height','430');diagram.querySelectorAll('.terminal-hit').forEach(el=>el.remove());
    diagram.querySelector('#flow').remove();svg.appendChild(diagram);
    const exportCell=(x,y,value,color='#e2edf7')=>add('text',{x,y,fill:color,'font-size':16,'font-family':'monospace,Microsoft YaHei,sans-serif'},value);
    [L(B('Voltage region','电压区间')),'U / V','I / A','P / W'].forEach((s,k)=>exportCell([40,340,470,600][k],555,s,'#f2d098'));
    state.records.forEach((r,k)=>{exportCell(40,600+k*42,`${k+1} · ${L(text[regionKey(k)])}`);if(r)[r.u.toFixed(2),r.i.toFixed(3),r.p.toFixed(3)].forEach((s,j)=>exportCell([340,470,600][j],600+k*42,s));else exportCell(340,600+k*42,L(text.empty));});
    add('text',{x:40,y:755,fill:'#c1d3e4','font-size':14,'font-family':'system-ui,Microsoft YaHei,sans-serif'},L(text.exportNote));
    add('text',{x:40,y:790,fill:'#c1d3e4','font-size':13,'font-family':'system-ui,Microsoft YaHei,sans-serif'},'Genius Classroom · 天才课堂 · shanchuan.org/middle/');
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=`lamp-notebook-${Lab.lang}.svg`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    state.status='downloadDone';renderSaved();
  }
  function translate(){
    for(const [id,key] of [['circuitTitle','circuitTitle'],['circuitDesc','circuitDesc'],['rLabel','rheostat'],['sLabel','switch'],['flowLabel','flow'],['graphTitle','graphTitle'],['graphDesc','graphDesc']])set(id,L(text[key]));
    $('bulbPhoto').alt=Lab.lang==='zh'?$('bulbPhoto').dataset.zhAlt:'A clear glass incandescent bulb with a fine coiled filament';
    initGraph();renderWiring();renderSaved();render();
  }
  Lab.ready(()=>{
    // Group the ammeter so its symbol follows the selected connection.
    const ns='http://www.w3.org/2000/svg';
    const aGroup=document.createElementNS(ns,'g');aGroup.id='aSymbol';
    const circle=$('circuit').querySelector('circle[cx="153"]'),label=$('circuit').querySelector('text[x="153"]');
    circle.parentNode.insertBefore(aGroup,circle);aGroup.append(circle,label);label.setAttribute('fill','#e2edf6');label.setAttribute('stroke','none');label.setAttribute('font-size','23');label.setAttribute('text-anchor','middle');label.setAttribute('font-family','system-ui,sans-serif');
    for(const id of ['aBypass','aFaultLeads']){const p=document.createElementNS(ns,'path');p.id=id;p.setAttribute('fill','none');p.setAttribute('stroke',id==='aBypass'?'#8aa6bd':'#ffac91');p.setAttribute('stroke-width','3');aGroup.parentNode.insertBefore(p,aGroup);}
    $('circuit').querySelector('path[d="M90 243V90H127 M179 90H217 M327 90H355V119 M375 119V90H625V338H90V283"]').setAttribute('d','M90 243V90H127 M179 90H217 M277 90H292V244H355V232 M375 232V244H460V90H625V338H575 M530 338H90V283');
    $('circuit').querySelector('path[d="M217 79H307V101H217Z"]').setAttribute('d','M217 79H277V101H217Z');
    $('leftLead').setAttribute('d','');$('rightLead').setAttribute('d','');
    // Match the flowing marks to the actual series wires without crossing the lamp glass.
    $('flow').firstElementChild.setAttribute('d','M90 243V90H127 M179 90H217 M277 90H292V244H355V232 M375 232V244H460V90H625V338H575 M530 338H90V283');
    makeTerminals();
    // Native range inputs keep the low-floor keyboard and touch path.
    // Restore the last committed resistance when a gesture is cancelled.
    for(const id of ['resistance','quickResistance']){
      const slider=$(id);let before=null;
      slider.addEventListener('pointerdown',()=>{before=state.r;});
      slider.addEventListener('pointerup',()=>{before=null;});
      const cancel=()=>{if(before===null)return;endTour();state.r=before;before=null;render();};
      slider.addEventListener('pointercancel',cancel);
      slider.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
    }
    $('resistance').addEventListener('input',()=>{endTour();state.r=+$('resistance').value;render();});
    $('quickResistance').addEventListener('input',()=>{endTour();state.r=+$('quickResistance').value;render();});
    document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>setVoltage(+b.dataset.preset)));
    $('toggleSwitch').addEventListener('click',()=>{pauseTour();state.closed=!state.closed;state.wiringStatus=null;renderWiring();render();});
    $('capture').addEventListener('click',record);
    $('reset').addEventListener('click',()=>reset());
    $('sweep').addEventListener('click',()=>{reset(true);state.tour=true;state.last=0;render();frame=requestAnimationFrame(animate);});
    $('pause').addEventListener('click',()=>{if(state.tour)pauseTour();else if(state.paused){state.tour=true;state.paused=false;state.last=0;frame=requestAnimationFrame(animate);}render();});
    for(const [id,key] of [['aWiring','a'],['vWiring','v']])$(id).addEventListener('change',()=>rewire(key,$(id).value));
    document.querySelectorAll('[data-connect]').forEach(el=>el.addEventListener('click',()=>rewire('v',el.dataset.connect)));
    for(const [id,key] of [['vRange','vr'],['aRange','ar']])$(id).addEventListener('change',()=>{if(!state.closed)state[key]=+$(id).value;renderWiring();render();});
    $('compare').addEventListener('change',()=>{$('constantCurve').style.display=$('compare').checked?'':'none';$('constantCurve').hidden=!$('compare').checked;});
    $('saveNotebook').addEventListener('click',saveNotebook);
    const photoError=()=>{if(document.querySelector('.photo-error'))return;const p=document.createElement('p');p.className='photo-error';p.dataset.en=text.photoError.en;p.dataset.zh=text.photoError.zh;p.textContent=L(text.photoError);$('bulbPhoto').hidden=true;$('bulbPhoto').after(p);};
    $('bulbPhoto').addEventListener('error',photoError);
    if($('bulbPhoto').complete&&!$('bulbPhoto').naturalWidth)photoError();
    document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseTour();render();}});
    Lab.quiz($('quiz'),QUIZ,{count:8,pool:QUIZ});
    // Keep changing quiz counters out of the recording inventory.
    const quiz=$('quiz');
    const markQuizLive=()=>quiz.querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
    markQuizLive();new MutationObserver(markQuizLive).observe(quiz,{childList:true,subtree:true});
    quiz.querySelector('.feedback').setAttribute('role','status');
    quiz.querySelector('.qtext').setAttribute('tabindex','-1');
    quiz.addEventListener('click',e=>{
      if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});
      else if(e.target.closest('.qnext'))quiz.querySelector('.qtext').focus({preventScroll:true});
    });
    Lab.onLang(translate);
    // Fixed alternative controls, feedback and SVG descriptions all enter the inventory.
    // Live numeric readings and generated equations are deliberately excluded.
    Lab.readAll(()=>Object.values(text).map(value=>[L(value),Lab.lang]));
    Lab.readAll(()=>Array.from(document.querySelectorAll('main [data-zh],header [data-zh]')).filter(el=>!el.closest('[data-read-live]')).map(el=>[Lab.lang==='zh'?el.dataset.zh:el.dataset.en||el.textContent,Lab.lang]));
    Lab.readAll(()=>['A','V','X','Y','B+','4.50 V','230 V · 60 W','0.750 W','U / V','I / A','P / W','2.50 V × 0.300 A','= 0.750 W','KMJ · 2004-06-26','CC BY-SA 3.0'].map(s=>[s,Lab.lang]));
    if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(QUIZ.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(v=>[[v.en,'en'],[v.zh,'zh']]));
  });
})();
