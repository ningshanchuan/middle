(() => {
  const $ = id => document.getElementById(id);
  const S = window.Straits;
  const {pair, places, routes, history, lockSteps, sources, media} = S;
  const L = Lab.L;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const assetRoot = new URL('straits-and-routes/', document.baseURI);
  const ocean = new Image(), density = new Image();
  const loadImage = (img, name) => {
    img.src = new URL(name, assetRoot);
    return img.decode();
  };
  const images = Promise.all([loadImage(ocean,'ocean.webp'), loadImage(density,'ship-density.webp')]);
  const words = {
    pause:pair('Pause motion','暂停动画'), play:pair('Play motion','播放动画'),
    flat:pair('Drag sideways or use the arrows to pan the map. Gold traces the route via Suez. Select any marked passage.','横向拖动或用箭头移动地图。金线是苏伊士航线。选一处标出的水道，查看详情。'),
    globe:pair('Drag the globe or turn it with the arrows. Gold traces the route via Suez. Select any marked passage.','拖动地球，或用箭头转动它。金线是苏伊士航线。选一处标出的水道，查看详情。'),
    strait:pair('Natural strait','天然海峡'), canal:pair('Built canal','人工运河'),
    width:pair('Passage width','水道宽度'), transits:pair('Tracked transits · 2023','2023 年追踪到的通行次数'),
    portwatch:pair('IMF PortWatch · counts','IMF PortWatch · 船舶通行数据'),
    widthLink:pair('Width source','宽度资料'), impactLink:pair('Trade source','贸易资料'),
    shanghai:pair('Shanghai','上海'), rotterdam:pair('Rotterdam','鹿特丹'),
    model:pair('Choose a route, change its conditions, then sail.','选择航线，调节航行条件，再启航。'),
    sail:pair('Sail this route','沿这条航线启航'), cancel:pair('Stop voyage','停止航行'), underway:pair('Under way to Rotterdam. The map speeds up the voyage.','正在驶向鹿特丹。地图加快了航行演示。'),
    iceClosed:pair('No passage in this ice scenario. Try lighter ice or choose another route.','模拟中的海冰封住了航道。可以调低海冰等级，或试走另一条航线。'),
    collected:pair('★ All three routes sailed.','★ 三条航线都走过了。'),
    queue:pair('Suez wait','苏伊士排队'), storms:pair('Extra days from Cape storms','好望角风浪额外耗时'), ice:pair('Arctic sea ice','北极海冰'),
    iceLevels:[pair('Light','少量'),pair('Patchy','零散'),pair('Heavy','较多'),pair('Passage closed','封住航道')],
    closed:pair('Closed in this scenario','当前模拟条件下无法通行'),
    east:pair('Eastbound','向东航行'), west:pair('Westbound','向西航行'),
    spacings:[pair('Shared track','共用航迹'),pair('Narrow gap','间距较小'),pair('Wide gap','间距较大')],
    laneNotes:[pair('The tracks cross head-on. Real crews agree how to pass and follow collision rules.','两艘船在同一条航迹上迎面驶来。实际航行中，船员要协调会船方式，并遵守避碰规则。'),
      pair('With a narrow gap, the hulls pass close together. The model exaggerates the ship sizes.','间距较小时，两艘船的船身擦得很近。模型放大了船只，方便观察。'),
      pair('Separate lanes give opposing ships space. Crews still follow collision rules.','分道通航为相向航行的船只留出了空间。船员仍要遵守避碰规则。')],
    densityNote:pair('Moving lights represent ships. The historical layer shows where ships reported their positions from 2015 to 2021. Brighter turquoise means more reports.','移动的光点代表船只。历史图层来自 2015—2021 年的船位报告。青绿色越亮，报告越多。'),
    densityOff:pair('Moving lights represent ships. Turn on historical ship tracks to compare the routes with actual ship reports.','移动的光点代表船只。打开历史船位图层，可以对照示意航线和真实的船位报告。'),
    mapNotes:pair('Brightness is scaled so faint ship tracks stay visible. Counts use PortWatch’s 365 daily records for 2023 and are rounded to hundreds. A ship can cross more than once. Oil shares use the EIA’s 2023 world seaborne oil total. The same cargo can cross several passages. Map lines show approximate routes.','船位亮度经过调整，让稀少的轨迹也看得见。通行次数汇总自 PortWatch 2023 年全年 365 天的记录，取整到百位。同一艘船可以多次通行。石油占比以美国能源信息署公布的 2023 年全球海运石油总量为分母。同一批货可能经过多处水道。图中航线为示意。'),
    photoSource:pair('Photo source','照片来源'), enlarge:pair('Enlarge photo','放大照片'), closePhoto:pair('Close photo','关闭照片'),
    photoError:pair('Photo unavailable','暂时无法加载照片'), watchVideo:pair('Watch on YouTube ↗','在 YouTube 观看 ↗')
  };

  const format = n => Math.round(n).toLocaleString('en-US');
  const wrapLongitude = lon => ((lon + 180) % 360 + 360) % 360 - 180;
  const transitText = n => pair(`About ${format(Math.round(n/100)*100)}`,`约 ${format(Math.round(n/100)*100)} 次`);
  const dayText = n => pair(`${format(n)} ${Math.round(n) === 1 ? 'day' : 'days'}`,`${format(n)} 天`);
  const distanceText = n => pair(`${format(n)} nmi`,`${format(n)} 海里`);
  const fuelText = n => pair(`${format(n)} t fuel`,`${format(n)} 吨燃油`);
  const arrivalText = n => pair(`Arrived in ${dayText(n).en}. Explore another route.`,`用时 ${dayText(n).zh}，抵达鹿特丹。可以接着试试别的航线。`);
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max,n));
  const ease = a => {const t=clamp(a); return t*t*(3-2*t);};
  const lerp = (a,b,t) => a+(b-a)*t;
  const sourceLink = (key, label = sources[key][0]) => `<a href="${sources[key][1]}" target="_blank" rel="noopener">${L(label)}</a>`;
  const setPressed = (el, value) => el.setAttribute('aria-pressed', String(value));
  const setCaption = (button, moving) => {
    const caption = L(moving ? words.pause : words.play);
    if (button.dataset.caption !== caption) {button.textContent = caption;button.dataset.caption=caption;}
  };
  function showProgress(slider, output, progress) {
    const percent = Math.round(progress*100), value = `${percent}%`;
    if (Number(slider.value) !== percent) slider.value = percent;
    if (output.value !== value) {output.value=value;slider.setAttribute('aria-valuetext',value);}
  }

  function setupCanvas(canvas, paint) {
    const g = canvas.getContext('2d');
    const draw = () => {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(devicePixelRatio,2);
      const w = Math.round(width*ratio), h = Math.round(height*ratio);
      if (canvas.width !== w || canvas.height !== h) {canvas.width = w; canvas.height = h;}
      g.setTransform(ratio,0,0,ratio,0,0);
      g.clearRect(0,0,width,height);
      paint(g,width,height);
    };
    new ResizeObserver(draw).observe(canvas);
    return draw;
  }

  function setupAnimation(el, enabled, step, localize) {
    let active = false, frame = 0, previous = null;
    const schedule = () => { if (active && !document.hidden && enabled() && !frame) frame = requestAnimationFrame(tick); };
    function tick(now) {
      frame = 0;
      if (!active || document.hidden || !enabled()) {previous = null; return;}
      step(previous === null ? 0 : Math.min(.05,(now-previous)/1000));
      previous = now;
      if (!enabled()) previous = null;
      schedule();
    }
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (!active) previous = null;
      schedule();
    }).observe(el);
    document.addEventListener('visibilitychange', () => {previous = null; schedule();});
    Lab.onLang(localize);
    return schedule;
  }

  function drawBase(g, w, h, [left,right,bottom,top], useDensity = false) {
    g.fillStyle = '#103c50'; g.fillRect(0,0,w,h);
    const draw = img => {
      if (!img.complete || !img.naturalWidth) return;
      const x = 360*w/(right-left), y = 180*h/(top-bottom);
      const offset = (-180-left)*w/(right-left), dy = (top-90)*h/(top-bottom);
      for (let i = -1; i <= 2; i++) g.drawImage(img,offset+i*x,dy,x,y);
    };
    draw(ocean);
    if (useDensity) draw(density);
    return ([lon,lat]) => [(lon-left)*w/(right-left),(top-lat)*h/(top-bottom)];
  }

  function line(g, points, color, width, dash = []) {
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash(dash);
    g.beginPath(); points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.stroke(); g.setLineDash([]);
  }
  function pathPoint(path, progress) {
    const lengths = path.slice(1).map(([x,y],i) => Math.hypot(x-path[i][0],y-path[i][1]));
    let distance = clamp(progress) * lengths.reduce((a,b)=>a+b,0);
    for (let i=0; i<lengths.length; i++) {
      if (distance <= lengths[i] || i === lengths.length-1) {
        const [x,y] = path[i], [x2,y2] = path[i+1];
        const t = lengths[i] ? clamp(distance/lengths[i]) : 0;
        return [lerp(x,x2,t),lerp(y,y2,t),Math.atan2(y2-y,x2-x)];
      }
      distance -= lengths[i];
    }
  }

  function dot(g,x,y,r,ink,stroke = '#092b34') {
    g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=ink; g.fill();
    if (stroke) {g.lineWidth=1.25;g.strokeStyle=stroke;g.stroke();}
  }
  function chartLabel(g,x,y,value,align='left') {
    g.font = '700 14px system-ui, sans-serif'; g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = '#071e2b'; g.strokeText(value,x,y);
    g.fillStyle = '#fff9e4'; g.fillText(value,x,y);
  }
  function chartShip(g,path,t,color) {
    const [x,y,angle] = pathPoint(path,t);
    g.save(); g.translate(x,y); g.rotate(angle);
    g.shadowColor=color; g.shadowBlur=9; g.fillStyle=color; g.strokeStyle='#091e29'; g.lineWidth=1.5;
    g.beginPath(); g.moveTo(10,0); g.lineTo(2,-4); g.lineTo(-6,-4); g.lineTo(-7,4); g.lineTo(2,4);
    g.closePath(); g.fill(); g.stroke(); g.restore();
  }

  function chartConditions(g, project, [queue, storms, ice]) {
    if (queue) {
      const [x,y]=project([32.33,30.43]);
      const waiting=Math.ceil(queue/3);
      for (let i=0;i<waiting;i++) dot(g,x+5+i*5,y+7+i*3,2.1,'#ffdc96');
    }
    if (storms) {
      const [x,y]=project([18.4,-36.5]);
      for (let i=0;i<Math.ceil(storms/2);i++) {
        const row=y+5+i*4;
        line(g,[[x-14,row],[x-9,row-2],[x-4,row+1],[x+1,row-2],[x+6,row+1],[x+11,row-2]],'#bcfff1',1.2);
      }
    }
    if (ice) {
      const [x,y]=project([173,72]);
      for (let i=0;i<ice*3;i++) {
        const dx=x+(i%3-1)*6, dy=y+Math.floor(i/3)*5;
        line(g,[[dx-2,dy+1],[dx+1,dy-2],[dx+3,dy+1]],'#e6e1ff',1.3);
      }
      if (ice===3) {
        dot(g,x,y+5,7,'#e8ddff');
        line(g,[[x-3,y+2],[x+3,y+8]],'#30284f',1.5);
        line(g,[[x-3,y+8],[x+3,y+2]],'#30284f',1.5);
      }
    }
  }

  function initAtlas() {
    const stage = $('earth'), cv = $('earth-flat');
    const motion = $('earth-motion'), layer = $('earth-layer');
    const labels = $('place-buttons'), card = $('place-card');
    let current = places[0], moving = !preference.matches, tracks = true, centre = 51, flatPoints = [], globe = null, elapsed = 0;
    const drawFlat = setupCanvas(cv, (g,w,h) => {
      const height = Math.min(h-14,w*.54), y = (h-height)/2;
      g.save(); g.translate(0,y);
      g.beginPath(); g.roundRect(0,0,w,height,12); g.clip();
      const left = centre-180;
      const project = drawBase(g,w,height,[left,centre+180,-85,85],tracks);
      const wrapLon = lon => ((lon-left)%360+360)%360 + left;
      for (const lane of S.lanes) {
        const points = lane.map(([lon,lat]) => project([wrapLon(lon),lat]));
        for (let i=1; i<points.length; i++) if (Math.abs(points[i][0]-points[i-1][0])<w/2) {
          line(g,points.slice(i-1,i+1),lane===S.lanes[0]?'#ffe5a5':'#70bfb59c',1.25);
        }
      }
      for (let i=0; i<11; i++) {
        const [lon,lat] = pathPoint(S.lanes[0], (elapsed*.034+i/11)%1);
        const [x,cy] = project([wrapLon(lon),lat]);
        g.shadowColor = '#ffd690'; g.shadowBlur = 9;
        dot(g,x,cy,2.2,'#fff6d2',null);
      }
      g.shadowBlur = 0;
      flatPoints = places.map(p => [p,...project([wrapLon(p.point[0]),p.point[1]])]);
      for (const [p,x,cy] of flatPoints) dot(g,x,cy,p===current?6:3.2,p===current?'#ffd690':'#d6faf2');
      const [,x,cy] = flatPoints.find(([p]) => p===current);
      g.font = '700 14px system-ui';
      const offset = g.measureText(L(current.name)).width / 2 + 10;
      chartLabel(g,clamp(x,offset,w-offset),cy+23<height ? cy+21 : cy-20,L(current.name),'center');
      g.restore();
      flatPoints = flatPoints.map(([p,x,cy]) => [p,x,cy+y]);
    });

    function renderCard() {
      const {name,canal,joins,width,transits,impact,widthSource,impactSource} = current;
      labels.querySelectorAll('button').forEach(button => setPressed(button,button.dataset.place===current.id));
      card.innerHTML = `<h3>${L(name)} <small>${L(canal ? words.canal : words.strait)}</small></h3>
        <p class="connects">${L(joins)}</p><dl class="place-stats"><div><dt>${L(words.width)}</dt><dd>${L(width)}</dd></div>
        <div><dt>${L(words.transits)}</dt><dd>${L(transitText(transits))}</dd></div></dl>
        <p>${L(impact)}</p><div class="source-links">${sourceLink('portwatch',words.portwatch)} ${sourceLink(widthSource,words.widthLink)} ${impactSource ? sourceLink(impactSource,words.impactLink) : ''}</div>`;
    }
    function select(id, animate = true) {
      current = places.find(place => place.id===id);
      if (animate) centre = current.point[0];
      globe?.focus(current,animate,preference.matches);
      renderCard(); drawFlat();
    }
    const updateMotion = () => {
      setCaption(motion,moving);
      globe?.move(moving,preference.matches);
      kickFlat();
    };
    const turn = direction => {
      centre = wrapLongitude(centre + direction*27);
      globe?.turn(direction); drawFlat();
    };
    const caption=$('earth-caption');
    const legend = document.createElement('p');
    legend.className = 'density-note';
    caption.after(legend);
    const showLegend=()=>{
      caption.textContent=L(globe?words.globe:words.flat);
      legend.textContent=L(tracks ? words.densityNote : words.densityOff);
    };
    const kickFlat = setupAnimation(cv,()=>!globe && moving,dt=>{elapsed+=dt;drawFlat();},()=>{});
    motion.addEventListener('click',() => {moving=!moving; updateMotion();});
    layer.addEventListener('click',() => {tracks=!tracks;setPressed(layer,tracks);globe?.density(tracks);showLegend();drawFlat();});
    $('earth-controls').querySelectorAll('[data-turn]').forEach(b => b.addEventListener('click', () => turn(b.dataset.turn==='left' ? -1 : 1)));
    labels.addEventListener('click',e => {const button=e.target.closest('[data-place]'); if (button) select(button.dataset.place);});

    let pointer = null;
    cv.addEventListener('pointerdown',e => {
      if (!e.isPrimary || e.button !== 0) return;
      pointer = {x:e.clientX, y:e.clientY, centre, id:e.pointerId, dragged:false};
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove',e => {
      if (pointer?.id !== e.pointerId || (!pointer.dragged && Math.abs(e.clientX-pointer.x)<5)) return;
      pointer.dragged = true;
      centre = wrapLongitude(pointer.centre + (pointer.x-e.clientX)*360/cv.clientWidth);
      drawFlat();
    });
    cv.addEventListener('pointerup',e => {
      if (pointer?.id !== e.pointerId) return;
      if (!pointer.dragged && Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<8) {
        const b = cv.getBoundingClientRect();
        const pin = flatPoints.map(([p,x,y])=>[Math.hypot(e.clientX-b.left-x,e.clientY-b.top-y),p]).sort((a,b)=>a[0]-b[0])[0];
        if (pin && pin[0]<22) select(pin[1].id,false);
      }
      pointer = null;
    });
    cv.addEventListener('lostpointercapture',() => {pointer=null;});
    function fallback() {
      globe = null;
      stage.querySelectorAll('canvas:not(#earth-flat),.lab-label3d').forEach(el=>{el.hidden=true;});
      cv.hidden = false;
      stage.dataset.ready = 'fallback';
      updateMotion(); showLegend(); drawFlat();
    }
    Lab.onLang(() => {
      const active = document.activeElement?.dataset.place;
      labels.innerHTML = places.map(p=>`<button type="button" data-place="${p.id}">${L(p.name)}</button>`).join('');
      if (active) labels.querySelector(`[data-place="${active}"]`)?.focus();
      renderCard(); drawFlat(); updateMotion(); showLegend();
    });
    preference.addEventListener('change', () => {moving = !preference.matches; updateMotion();});
    Promise.all([images,import(new URL('globe.js',assetRoot))]).then(([,m]) => {
      globe = m.buildGlobe(stage,ocean,density, centre, select, fallback);
      cv.hidden = true;
      globe.focus(current,false,preference.matches); globe.density(tracks); updateMotion(); showLegend();
    }).catch(fallback);
    images.then(drawFlat).catch(() => {});
    updateMotion();
  }

  const weather = [
    {id:'queue', label:words.queue, max:14, value:0},
    {id:'storms', label:words.storms, max:6, value:0},
    {id:'ice', label:words.ice, max:3, value:1}
  ];
  function voyageModel(route, [queue,storms,ice] = weather.map(w=>w.value)) {
    const sail = route.nm/384;
    if (route.id==='suez') return {time:sail + 1 + queue, fuel:sail*50 + 25 + queue*6};
    if (route.id==='cape') return {time:sail + storms, fuel:sail*50 + storms*34};
    if (ice===3) return null;
    const outside = (route.nm-2900)/384, polar = 2900/(24*[13,10,6][ice]);
    return {time:outside+polar, fuel:outside*50 + polar*58};
  }

  function initVoyage() {
    const canvas = $('voyage-map'), button = $('launch'), controls = $('route-buttons'), motion = $('voyage-motion');
    let route = routes[0], preview = 4, trip = null, status = words.model, moving = !preference.matches;
    const completed = new Set();
    const styles = ['solid','dashed','dotted'];
    const edges = ['#aa7020','#258377','#7962b2'];
    const draw = setupCanvas(canvas,(g,w,h) => {
      const project = drawBase(g,w,h,[-45,194,-53,86]);
      const drawRoute = (r,selected) => {
        const path = r.points.map(project);
        const model = voyageModel(r), blocked = !model;
        g.globalAlpha = blocked ? .35 : selected ? 1 : .64;
        if (selected) line(g,path,'#062633c9',6);
        line(g,path,r.color,selected?2.8:1.35,r.dash);
        g.globalAlpha = 1;
        if (!blocked) {
          const position = selected && trip ? trip.position : (preview/(5 + model.time/8))%1;
          chartShip(g,path,position,r.color);
        }
      };
      routes.filter(r=>r!==route).forEach(r=>drawRoute(r,false)); drawRoute(route,true);
      chartConditions(g,project,weather.map(w=>w.value));
      const [startX,startY] = project(routes[0].points[0]);
      const [endX,endY] = project(routes[0].points.at(-1));
      dot(g,startX,startY,4,'#fff5cd'); dot(g,endX,endY,4,'#fff5cd');
      chartLabel(g,startX+7,startY+12,L(words.shanghai)); chartLabel(g,endX+8,endY-9,L(words.rotterdam));
    });
    function showStatus() {
      $('voyage-status').textContent = L(status);
      button.textContent = L(trip?.moving ? words.cancel : words.sail);
      setCaption(motion,moving);
    }
    function showConditions() {
      weather.forEach(w => {
        const value = L(w.id==='ice' ? words.iceLevels[w.value] : dayText(w.value));
        $(w.id+'-value').textContent = value;
        $(w.id+'-input').setAttribute('aria-valuetext',value);
      });
      $('route-results').innerHTML = routes.map((r,i) => {
        const m = voyageModel(r);
        const result = m ? `<span>${L(dayText(m.time))}</span><span>${L(fuelText(Math.round(m.fuel/10)*10))}</span>` : `<span>${L(words.closed)}</span>`;
        const bar = m ? `<div class="route-meter" aria-hidden="true"><i style="width:${m.time/45*100}%"></i></div>` : '';
        return `<article class="route-tile" style="--route-edge:${edges[i]};--route-style:${styles[i]}"${r===route?' aria-current="true"':''}>
          <h3>${L(r.label)}</h3><div class="route-metrics"><span>${L(distanceText(r.nm))}</span>${result}</div>${bar}<p>${L(r.risk)}</p></article>`;
      }).join('');
      showStatus(); draw();
    }
    $('weather-controls').innerHTML = weather.map(w=>`<div class="weather-control"><label class="scrub" for="${w.id}-input"><span id="${w.id}-label"></span><output id="${w.id}-value" for="${w.id}-input"></output></label><input id="${w.id}-input" type="range" min="0" max="${w.max}" value="${w.value}"></div>`).join('');
    weather.forEach(w=>$(w.id+'-input').addEventListener('input',e=>{
      w.value = Number(e.target.value); trip=null; status=words.model; showConditions(); kick();
    }));
    controls.addEventListener('click',e=>{
      const b = e.target.closest('[data-route]'); if (!b) return;
      route = routes.find(r=>r.id===b.dataset.route); trip=null; status=words.model;
      controls.querySelectorAll('button').forEach(el=>setPressed(el,el===b));
      showConditions(); kick();
    });
    function finish() {
      completed.add(route.id);
      status = arrivalText(trip.model.time);
      trip.moving=false; trip.position=1;
      $('voyage-award').hidden = completed.size !== routes.length;
      showStatus();
    }
    motion.addEventListener('click',()=>{moving=!moving;showStatus();kick();});
    button.addEventListener('click',()=>{
      if (trip?.moving) {trip=null; status=words.model;}
      else {
        const model = voyageModel(route);
        if (!model) status=words.iceClosed;
        else {
          trip={model,position:0,moving:true}; status=words.underway;
          if (preference.matches) finish();
          else moving=true;
        }
      }
      showStatus(); draw(); kick();
    });
    const kick = setupAnimation(canvas,()=>moving,dt=>{
      if (trip?.moving) {
        trip.position += dt/(5 + trip.model.time/8);
        if (trip.position>=1) finish();
      }
      preview+=dt;
      draw();
    },()=>{
      controls.innerHTML = routes.map((r,i)=>`<button type="button" data-route="${r.id}" aria-pressed="${r===route}" style="--route-color:${r.color};--route-style:${styles[i]}"><span aria-hidden="true"></span>${L(r.label)}</button>`).join('');
      weather.forEach(w=>{$(w.id+'-label').textContent=L(w.label);});
      $('voyage-award').textContent=L(words.collected);
      showConditions();
    });
    preference.addEventListener('change',()=>{
      moving=!preference.matches;
      if (trip?.moving && preference.matches) finish();
      showStatus();draw();kick();
    });
    images.then(draw).catch(()=>{});
  }

  function initHistory() {
    const canvas = $('history-map'), slider = $('history-slider'), button = $('history-motion'), controls = $('history-buttons');
    let entry=0, progress=.14, playing=!preference.matches;
    const draw = setupCanvas(canvas,(g,w,h)=>{
      const project=drawBase(g,w,h,[-45,131,-42,62]);
      g.fillStyle='#271e1b42'; g.fillRect(0,0,w,h);
      const item=history[entry], path = item.points.map(project);
      line(g,path,'#172e32',5); line(g,path,'#f1c37b',2,[5,4]);
      item.stops.forEach((stop,i)=>{
        const [x,y]=project(stop);
        dot(g,x,y,8.5,'#172e32','#f1c37b');
        chartLabel(g,x,y,i+1,'center');
      });
      chartShip(g,path,progress,'#fff0bc');
    });
    const update = () => {
      showProgress(slider,$('history-progress'),progress);
      setCaption(button,playing); draw();
    };
    function story() {
      const item=history[entry];
      controls.querySelectorAll('button').forEach((b,i)=>setPressed(b,i===entry));
      const stops = L(item.stopText).split(' → ');
      $('history-card').innerHTML=`<h3>${L(item.era)}</h3><ol class="archive-ports">${stops.map(stop=>`<li>${stop}</li>`).join('')}</ol><p>${L(item.body)}</p><div class="source-links">${sourceLink(item.source)}</div>`;
      update();
    }
    controls.addEventListener('click',e=>{
      const choice=e.target.closest('[data-history]'); if (!choice) return;
      entry=Number(choice.dataset.history); progress=0; story(); kick();
    });
    slider.addEventListener('input',()=>{playing=false; progress=Number(slider.value)/100; update();});
    button.addEventListener('click',()=>{playing=!playing; update();kick();});
    const kick=setupAnimation(canvas,()=>playing,dt=>{progress=(progress+dt/14)%1;update();},()=>{
      controls.innerHTML=history.map((item,i)=>`<button type="button" data-history="${i}">${L(item.label)}</button>`).join(''); story();
    });
    preference.addEventListener('change',()=>{playing=!preference.matches;update();kick();});
    images.then(draw).catch(()=>{});
  }

  function drawLock(g,w,h,progress) {
    g.save(); g.scale(w/840,h/350);
    const sky=g.createLinearGradient(0,0,0,250);
    sky.addColorStop(0,'#153742'); sky.addColorStop(1,'#3d6968');
    g.fillStyle=sky; g.fillRect(0,0,840,350);
    const bank=(color,points)=>{g.fillStyle=color;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();};
    bank('#305556',[[0,188],[92,130],[170,163],[258,125],[339,194],[400,170],[487,195],[631,102],[708,113],[798,46],[840,67],[840,350],[0,350]]);
    bank('#436458',[[0,210],[85,185],[163,212],[265,178],[373,199],[495,165],[571,127],[675,140],[790,84],[840,100],[840,350],[0,350]]);
    const y=lerp(218,127,ease((progress-.34)/.43));
    function water(x,top,width) {
      const wash=g.createLinearGradient(0,top,0,320);
      wash.addColorStop(0,'#48a8ab');wash.addColorStop(1,'#1c5365');
      g.fillStyle=wash;g.fillRect(x,top,width,320-top);
      g.fillStyle='#b0e7da';g.fillRect(x,top,width,3);
      for(let i=0;i<3;i++) line(g,[[x+7,top+12+i*13],[x+width-8,top+12+i*13]],'#91ded032',1.5,[14,9]);
    }
    water(0,218,235); water(235,y,370); water(605,127,235);
    g.fillStyle='#465b59';g.fillRect(0,309,840,41);
    g.fillStyle='#849385';g.fillRect(0,309,840,5);
    const leftOpen=1-ease((progress-.24)/.10), rightOpen=ease((progress-.77)/.11);
    function gate(x, top, opened) {
      const thickness=lerp(20,0,opened);
      g.fillStyle='#263b3d';g.fillRect(x-thickness*.5,top,thickness,310-top);
      g.fillStyle='#e3c793';g.fillRect(x-thickness*.5,top,thickness,5);
      for(let gy=top+15;gy<310;gy+=15) {g.fillStyle='#8fa492';g.fillRect(x-thickness*.5,gy,thickness,2);}
    }
    gate(235,171,leftOpen); gate(605,84,rightOpen);
    if(progress>.34 && progress<.77) {
      for(let i=0;i<4;i++) {
        const x=557-i*34-24*Math.sin(progress*19+i), top=283-i*6;
        line(g,[[x+20,top],[x,top]],'#b0eee0bc',3); bank('#b0eee0bc',[[x-5,top],[x+6,top-5],[x+6,top+5]]);
      }
    }
    const shipX=lerp(88,420,ease(progress/.24))+350*ease((progress-.88)/.12);
    g.save();g.translate(shipX,y);
    bank('#eed295',[[-69,-17],[71,-17],[57,2],[46,9],[-53,9],[-68,3]]);
    bank('#78382d',[[-64,1],[58,1],[46,9],[-53,9]]);
    g.fillStyle='#e7ede1';g.fillRect(-59,-43,20,27);g.fillRect(-54,-50,13,7);
    for(let i=0;i<4;i++) {
      g.fillStyle=['#78c8c1','#e8af72','#afe0cf','#de8c58'][i];g.fillRect(-35+24*i,-34,22,16);
    }
    g.fillStyle='#1c4853';g.fillRect(-55,-40,11,5);g.restore();g.restore();
  }

  function initLock() {
    const canvas=$('lock-map'), slider=$('lock-slider'), button=$('lock-motion');
    let progress=.13, playing=!preference.matches, stage=-1;
    const draw=setupCanvas(canvas,(g,w,h)=>drawLock(g,w,h,progress));
    function update(reset=false) {
      showProgress(slider,$('lock-progress'),progress);
      const live=playing?'off':'polite';
      if ($('lock-card').getAttribute('aria-live')!==live) $('lock-card').setAttribute('aria-live',live);
      const phase=progress<.24?0:progress<.34?1:progress<.77?2:3;
      if (phase!==stage || reset) {
        stage=phase; const [title,body]=lockSteps[phase];
        $('lock-card').innerHTML=`<h3>${L(title)}</h3><p>${L(body)}</p>`;
      }
      setCaption(button,playing); draw();
    }
    slider.addEventListener('input',()=>{playing=false;progress=Number(slider.value)/100;update();});
    button.addEventListener('click',()=>{playing=!playing;update();kick();});
    const kick=setupAnimation(canvas,()=>playing,dt=>{progress=(progress+dt/11.5)%1;update();},()=>update(true));
    preference.addEventListener('change',()=>{playing=!preference.matches;update();kick();});
  }

  function initCooperation() {
    const channel=$('channel'), spacing=$('lane-spacing'), motion=$('channel-motion');
    let moving=!preference.matches, inView=false;
    const render=()=>{
      const width = Number(spacing.value), value = L(words.spacings[width]);
      channel.dataset.lanes=String(width); channel.dataset.moving=String(moving && inView);
      $('lane-value').value=value;
      spacing.setAttribute('aria-valuetext',value);
      setCaption(motion,moving);
      $('channel-upper').textContent=L(words.east);
      $('channel-lower').textContent=L(words.west);
      const note=$('channel-note'), next=L(words.laneNotes[width]);
      if (note.textContent!==next) note.textContent=next;
    };
    new IntersectionObserver(([e])=>{inView=e.isIntersecting;render();}).observe(channel);
    spacing.addEventListener('input',render);
    motion.addEventListener('click',()=>{moving=!moving;render();});
    preference.addEventListener('change',()=>{moving=!preference.matches;render();});
    Lab.onLang(render);
  }

  function initMedia() {
    const dialog = document.createElement('dialog');
    dialog.className = 'ocean-photo-view';
    dialog.setAttribute('aria-labelledby','large-photo-caption');
    dialog.innerHTML = '<button type="button" id="close-photo" autofocus></button><img><p id="large-photo-caption"></p><p class="media-credit" id="large-photo-credit"></p>';
    document.body.append(dialog);
    let current = null, opener = null;
    const credit = (item) => `${L(item.credit)} · <a href="${item.page}" target="_blank" rel="noopener">${L(words.photoSource)}</a>`;
    function labelPhoto() {
      if (!current) return;
      $('large-photo-caption').textContent = L(current);
      $('large-photo-credit').innerHTML = credit(current);
      $('close-photo').textContent = L(words.closePhoto);
    }
    $('close-photo').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>opener?.focus());
    Object.entries(media).forEach(([section, items]) => {
      const gallery = $(section+'-media');
      gallery.innerHTML = items.map((item,i) => item.type==='youtube' ? `<a class="ocean-video" href="https://www.youtube.com/watch?v=${item.yt}" target="_blank" rel="noopener" aria-labelledby="video-title video-action">
        <div class="video-water" aria-hidden="true"><span>▶</span></div>
        <div class="media-copy"><h3 id="video-title"></h3><p></p><p class="media-credit"></p><span id="video-action"></span></div></a>` : `<figure class="ocean-photo">
        <button type="button" data-photo="${i}" aria-describedby="${section}-photo-caption"><img src="${item.src}" loading="lazy" decoding="async" alt=""><span></span></button>
        <figcaption id="${section}-photo-caption"></figcaption><p class="media-credit"></p></figure>`).join('');
      gallery.addEventListener('click',e=>{
        const button = e.target.closest('[data-photo]');
        if (!button) return;
        opener = button;
        current = items[+button.dataset.photo];
        const image = dialog.querySelector('img');
        image.src = current.src;
        image.alt = '';
        labelPhoto(); dialog.showModal();
      });
      const photo = gallery.querySelector('.ocean-photo');
      const image = photo.querySelector('img'), photoButton = photo.querySelector('button');
      image.addEventListener('error',()=>{
        photoButton.disabled=true;
        photoButton.lastElementChild.textContent=L(words.photoError);
      });
      Lab.onLang(()=>{
        const [item,video] = items;
        photoButton.lastElementChild.textContent = L(photoButton.disabled ? words.photoError : words.enlarge);
        photo.querySelector('figcaption').textContent = L(item);
        photo.querySelector('.media-credit').innerHTML = credit(item);
        if (video) {
          const card = gallery.querySelector('.ocean-video');
          card.querySelector('h3').textContent = L(video);
          card.querySelector('p').textContent = L(video.guide);
          card.querySelector('.media-credit').textContent = L(video.credit);
          $('video-action').textContent = L(words.watchVideo);
        }
        labelPhoto();
      });
    });
  }

  function initQuiz() {
    const quiz = $('quiz');
    Lab.quiz(quiz,S.quiz,{count:S.quiz.length});
    const prompt = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback'), explanation = quiz.querySelector('.explain');
    prompt.tabIndex = -1;
    feedback.setAttribute('role','status');
    quiz.addEventListener('click',e=>{
      if (e.target.closest('.opt')) {
        const next = quiz.querySelector('.qnext');
        explanation.id = 'quiz-explanation';
        next.setAttribute('aria-describedby',explanation.id);
        next.focus({preventScroll:true});
      } else if (e.target.closest('.qnext')) {
        prompt.focus();
      }
    });
  }

  function readAloud() {
    const bilingual = value => {
      if (value && typeof value==='object') {
        if (typeof value.en==='string' && typeof value.zh==='string') return [[value.en,'en'],[value.zh,'zh']];
        return Object.values(value).flatMap(bilingual);
      }
      return [];
    };
    const outcomes = routes.flatMap((r,i) => Array.from({length:weather[i].max+1},(_,n) => {
      const conditions=[0,0,0]; conditions[i]=n;
      const value=voyageModel(r,conditions);
      return value ? [dayText(value.time),fuelText(Math.round(value.fuel/10)*10),arrivalText(value.time)] : [];
    }));
    const {q, right, wrong, nextQ, done, again} = Lab.UI, count = S.quiz.length;
    const quizText = (template,n,key) => pair(...['en','zh'].map(lang=>template[lang].replace(`{${key}}`,n).replace('{t}',count)));
    Lab.readAll(()=>[
      ...bilingual([words,places,routes,history,lockSteps,sources,media,outcomes,routes.map(r=>distanceText(r.nm)),
        places.map(p=>transitText(p.transits)),Array.from({length:15},(_,n)=>dayText(n)),
        right,nextQ,again,Array.from({length:count},(_,i)=>quizText(q,i+1,'n')),
        Array.from({length:count+1},(_,i)=>quizText(done,i,'s'))]),
      ...Array.from({length:101},(_,i)=>[[`${i}%`,'en'],[`${i}%`,'zh']]).flat(),
      ...history.flatMap(item=>['en','zh'].flatMap(lang=>item.stopText[lang].split(' → ').map(stop=>[stop,lang]))),
      ...[...document.querySelectorAll('main [data-zh]')].flatMap(el=>[[el.dataset.en??el.textContent,'en'],[el.dataset.zh,'zh']]),
      ...[...document.querySelectorAll('main [data-title-en]')].flatMap(el=>[[el.dataset.titleEn,'en'],[el.dataset.titleZh,'zh']])
    ]);
    if (Lab.collectAll) Lab.registerPool(bilingual(S.quiz.flatMap(item=>{
      const answer = item.options[item.answer];
      return [item,pair(wrong.en+answer.en,wrong.zh+answer.zh)];
    })));
  }

  Lab.ready(()=>{
    initAtlas(); initVoyage(); initHistory(); initLock(); initCooperation(); readAloud();
    initQuiz(); initMedia();
    Lab.onLang(()=>{
      document.title = `${Lab.lang==='zh'?'海峡、运河与航线':'Straits, Canals and Sea Routes'} · ${L(Lab.UI.home)}`;
      document.querySelectorAll('[data-title-en]').forEach(el=>{
        const label=Lab.lang==='zh'?el.dataset.titleZh:el.dataset.titleEn;
        el.setAttribute('aria-label',label);
        if(el.hasAttribute('title'))el.title=label;
      });
      $('sources-list').innerHTML=`<p>${L(words.mapNotes)}</p><ul>${Object.keys(sources).map(k=>`<li>${sourceLink(k)}</li>`).join('')}</ul>`;
    });
  });
})();
