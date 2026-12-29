(() => {
  'use strict';
  const root=document.querySelector('#reach-window'), $=id=>root.querySelector('#rw-'+id);
  const B=(en,zh)=>({en,zh}), L=v=>Lab.L(v), rad=v=>v*Math.PI/180;
  const f=(n,d=2)=>n.toFixed(d);
  const ui={
    pause:B('Pause beam','暂停光束'), replay:B('Replay sweep','重播扫光'),
    aim:B('Aim here. Drag, or use arrow keys. Shift gives 0.1° steps.','在此瞄准。拖动或按方向键。按住 Shift 每次调 0.1°。'),
    rise:B('Opposite · rise above eyes','对边 · 比眼睛高出的部分'),
    run:B('Adjacent · horizontal distance','邻边 · 水平距离'),
    hyp:B('Hypotenuse · sloping beam','斜边 · 斜光束'),
    tan:B('Tangent finds the wall height.','正切求出光点离地高度。'),
    sincos:B('Sine and cosine locate the beam tip.','正弦和余弦确定光束末端位置。'),
    fit:B('Fit length to wall','把光束伸到墙上'),
    general:B('Change distance and aim. The wall and beam tip use the same scale.','改变距离和角度。墙和光束末端使用相同的比例。'),
    liveWall:B('Wall intersection','墙上光点'),
    lower:B('Aim higher to reach the window.','向上瞄准，接近窗口。'),
    higher:B('Aim lower to reach the window.','向下瞄准，接近窗口。'),
    aligned:B('The ray passes through the window. Extend the beam to reach it.','射线穿过窗口。伸长光束就能到达。'),
    hit:B('Light reaches the window. The small gap below shows the remaining center error.','光已到达窗口。下方小差值表示与窗口中心的偏差。'),
    lengthShort:B('The beam stops before the wall.','光束在墙前停止。'),
    lengthLong:B('The dashed extension runs beyond the wall.','虚线延长段越过了墙。'),
    lengthFit:B('The beam tip is at the wall, within 0.05 m.','光束末端距墙面不超过 0.05 米。'),
    eye:B('Eye height','眼高'), target:B('Window center','窗口中心')
  };
  const targets=[
    {name:B('Low window · 5.5 m','低窗 · 5.5 米'),d:4,h:5.5,angle:45,answer:B('At 4 m, aim at 45°. Rise = 4 × 1 = 4 m. Add 1.5 m: 5.5 m. Beam ≈ 5.66 m.','距离 4 米，瞄准 45°。高差为 4 × 1 = 4 米。加眼高 1.5 米，得 5.5 米。光束长约 5.66 米。')},
    {name:B('Tall window · 7.5 m','高窗 · 7.5 米'),d:8,h:7.5,angle:Math.atan(6/8)*180/Math.PI,answer:B('At 8 m, rise = 7.5 − 1.5 = 6 m. tan θ = 6/8. θ ≈ 36.87°; beam = 10 m.','距离 8 米，高差为 7.5 − 1.5 = 6 米。tan θ = 6/8。θ 约 36.87°；光束长 10 米。')},
    {name:B('Across the street · 4.5 m','街对面 · 4.5 米'),d:4,h:4.5,angle:Math.atan(3/4)*180/Math.PI,answer:B('At 4 m, rise = 4.5 − 1.5 = 3 m. tan θ = 3/4. θ ≈ 36.87°; beam = 5 m.','距离 4 米，高差为 4.5 − 1.5 = 3 米。tan θ = 3/4。θ 约 36.87°；光束长 5 米。')},
    {name:B('Free mode','自由模式'),d:6,h:6.5,angle:Math.atan(5/6)*180/Math.PI,answer:B('Use any settings. For the window center, θ = arctan((height − 1.5)/distance). Beam length = √(distance² + rise²).','可自由调整。瞄准窗口中心时，θ = arctan((高度 − 1.5)/距离)。光束长 = √(距离² + 高差²)。')}
  ];
  let d=4,a=25,len=6,h=5.5,target=0,raf=0,playing=false,started=false,drag=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), svg=$('scene');
  let geo;
  const set=(id,attrs)=>Object.entries(attrs).forEach(([k,v])=>$(id).setAttribute(k,v));
  const text=(id,s)=>{if($(id).textContent!==s)$(id).textContent=s;};
  targets.forEach((t,i)=>{const o=document.createElement('option');o.value=i;$('target').append(o);});
  function draw(){
    const r=rad(a),rise=d*Math.tan(r),wall=rise+1.5,reach=d/Math.cos(r),tipX=len*Math.cos(r),tipY=len*Math.sin(r);
    // Uniform scale keeps the entire ray triangle in view, including extreme free settings.
    const scale=Math.min(295/Math.max(d,tipX),215/Math.max(6,h,wall,1.5+tipY));
    const ox=55, ground=282, oy=ground-1.5*scale, wx=ox+d*scale, wy=ground-h*scale, wallY=oy-rise*scale;
    const tx=ox+tipX*scale,ty=oy-tipY*scale;
    geo={ox,oy,scale};
    set('house',{x:wx,y:32,width:430-wx,height:250});
    set('roof',{d:`M${wx-12} 32H434`});
    set('window',{x:wx-9,y:wy-.25*scale,width:18,height:.5*scale});
    set('window-cross',{d:`M${wx-8} ${wy}h16 M${wx} ${wy-.25*scale}v${.5*scale}`});
    set('window-halo',{cx:wx,cy:wy,r:17});
    set('triangle',{points:`${ox},${oy} ${wx},${oy} ${wx},${wallY}`});
    set('components',{d:`M${ox} ${oy}H${tx}V${ty}`});
    set('base',{d:`M${ox} ${oy}H${wx}`});
    set('rise',{d:`M${wx} ${oy}V${wallY}`});
    set('ray',{d:`M${ox} ${oy}L${wx} ${wallY}`});
    const beamX=Math.min(tx,wx),beamY=oy-(beamX-ox)*Math.tan(r);
    set('beam',{d:`M${ox} ${oy}L${beamX} ${beamY}`});
    set('extension',{d:tx>wx?`M${wx} ${wallY}L${tx} ${ty}`:'M0 0'});
    set('tip',{cx:tx,cy:ty});
    set('wall-dot',{cx:wx,cy:wallY});
    set('eye',{cx:ox,cy:oy});
    set('person',{d:`M${ox} ${oy+8}V282 M${ox-9} 282L${ox} ${oy+24}l9 ${282-oy-24}`});
    set('corner',{d:`M${wx-10} ${oy}v-10h10`});
    const endX=ox+33*Math.cos(r),endY=oy-33*Math.sin(r);
    set('angle-arc',{d:`M${ox+33} ${oy}A33 33 0 0 0 ${endX} ${endY}`});
    set('angle-label',{x:ox+40,y:oy-9});text('angle-label',f(a,1)+'°');
    set('x-label',{x:(ox+wx)/2,y:Math.min(oy+22,307)});text('x-label','x = '+f(d)+' m');
    set('y-label',{x:wx+12,y:(oy+wallY)/2});text('y-label','y = '+f(rise)+' m');
    set('l-label',{x:(ox+tx)/2,y:(oy+ty)/2-14});text('l-label','L = '+f(len)+' m');
    set('e-label',{x:20,y:316});text('e-label','e = 1.50 m');
    const aligned=Math.abs(wall-h)<=.25, hit=aligned&&tipX>=d-.05;
    set('window-halo',{fill:hit?'#8ee3d744':'#ffda8e22',stroke:hit?'#8ee3d7':'#ffda8e'});
    text('distance-out',f(d)+' m');text('angle-out',f(a,1)+'°');text('length-out',f(len)+' m');text('height-out',f(h)+' m');
    text('step1',`tan(${f(a,1)}°) ≈ ${f(Math.tan(r),4)}`);
    text('step2',`y = ${f(d)} × tan(${f(a,1)}°) ≈ ${f(rise)} m`);
    text('step3',`H = y + 1.50 ≈ ${f(rise)} + 1.50 ≈ ${f(wall)} m`);
    text('step4',`L sin(${f(a,1)}°) ≈ ${f(len)} × ${f(Math.sin(r),4)} ≈ ${f(tipY)} m`);
    text('step5',`L cos(${f(a,1)}°) ≈ ${f(len)} × ${f(Math.cos(r),4)} ≈ ${f(tipX)} m`);
    text('wall-read',L(ui.liveWall)+': '+f(wall)+' m');
    text('gap',Lab.lang==='zh'?`光点 − 窗口中心 = ${f(wall-h)} 米；末端 − 墙 = ${f(tipX-d)} 米。`:`Spot − window center = ${f(wall-h)} m; tip − wall = ${f(tipX-d)} m.`);
    text('status',L(hit?ui.hit:aligned?ui.aligned:wall<h?ui.lower:ui.higher));
    text('length-note',L(Math.abs(tipX-d)<=.05?ui.lengthFit:tipX<d?ui.lengthShort:ui.lengthLong));
    text('solution',targets[target].answer[Lab.lang]);
    if(target===3)text('solution',L(targets[3].answer));
    const theta=Math.atan((h-1.5)/d)*180/Math.PI,idealLen=Math.hypot(d,h-1.5);
    text('current-answer',Lab.lang==='zh'?`当前窗口中心：θ ≈ ${f(theta)}°；L ≈ ${f(idealLen)} 米。`:`Current window center: θ ≈ ${f(theta)}°; L ≈ ${f(idealLen)} m.`);
    svg.setAttribute('aria-valuenow',f(a,1));svg.setAttribute('aria-valuetext',f(a,1)+'°');
  }
  function sync(){
    $('distance').value=d;$('angle').value=a;$('length').value=len;$('height').value=h;$('target').value=target;
    $('free-height').hidden=target!==3; draw();
  }
  function render(){
    [...$('target').options].forEach((o,i)=>o.textContent=L(targets[i].name));
    svg.setAttribute('aria-label',L(ui.aim));
    $('play').textContent=L(playing?ui.pause:ui.replay);$('play').setAttribute('aria-pressed',String(playing));
    $('fit').textContent=L(ui.fit);
    ['rise','run','hyp','tan','sincos'].forEach(id=>text(id+'-name',L(ui[id])));
    sync();
  }
  function stop(){cancelAnimationFrame(raf);playing=false;$('play').textContent=L(ui.replay);$('play').setAttribute('aria-pressed','false');}
  function replay(){
    stop();const t=targets[target];d=t.d;h=t.h;a=18;len=Math.hypot(d,h-1.5);sync();
    if(reduce.matches){a=Math.round(t.angle*10)/10;sync();return;}
    playing=true;render();let start;
    const end=t.angle;
    function frame(now){
      if(start==null)start=now;const p=Math.min(1,(now-start)/4200);
      a=Math.round((18+(end-18)*(1-Math.cos(p*Math.PI))/2)*10)/10;sync();
      if(p<1)raf=requestAnimationFrame(frame);else stop();
    }
    raf=requestAnimationFrame(frame);
  }
  for(const [id,key] of [['distance','d'],['angle','a'],['length','len'],['height','h']]){
    $(id).addEventListener('input',()=>{stop();const v=Number($(id).value);if(key==='d')d=v;if(key==='a')a=v;if(key==='len')len=v;if(key==='h')h=v;draw();});
  }
  $('target').addEventListener('change',()=>{stop();target=+$('target').value;const t=targets[target];d=t.d;h=t.h;a=25;len=6;sync();});
  $('fit').addEventListener('click',()=>{stop();len=d/Math.cos(rad(a));sync();});
  $('play').addEventListener('click',()=>playing?stop():replay());
  $('reset').addEventListener('click',()=>{stop();target=0;d=4;h=5.5;a=25;len=6;sync();});
  function aim(e){
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const local=p.matrixTransform(svg.getScreenCTM().inverse());
    a=Math.max(10,Math.min(65,Math.round(Math.atan2(geo.oy-local.y,Math.max(.1,local.x-geo.ox))*180/Math.PI*10)/10));sync();
  }
  svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;stop();drag={a,len,d,h};svg.setPointerCapture(e.pointerId);aim(e);});
  svg.addEventListener('pointermove',e=>{if(drag)aim(e);});
  svg.addEventListener('pointerup',e=>{drag=null;if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);});
  svg.addEventListener('pointercancel',e=>{if(drag){({a,len,d,h}=drag);drag=null;sync();}if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);});
  svg.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();stop();const s=e.shiftKey?.1:1;
    a=e.key==='Home'?10:e.key==='End'?65:Math.max(10,Math.min(65,Math.round((a+(['ArrowUp','ArrowRight'].includes(e.key)?s:-s))*10)/10));sync();
  });
  $('say').addEventListener('click',()=>{const clone=$('teaching').cloneNode(true);clone.querySelectorAll('rt,rp').forEach(n=>n.remove());Lab.speak(clone.textContent);});
  reduce.addEventListener('change',e=>{if(e.matches)stop();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  Lab.onLang(render); render();
  const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!started){started=true;if(!reduce.matches)replay();observer.disconnect();}},{threshold:.15});observer.observe(root);
  if(Lab.collectAll&&Lab.registerPool){
    const pool=[...Object.values(ui),...targets.flatMap(t=>[t.name,t.answer])];
    Lab.registerPool(pool.flatMap(v=>[[v.en,'en'],[v.zh,'zh']]));
  }
})();
