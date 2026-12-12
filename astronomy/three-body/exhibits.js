(() => {
  'use strict';
  const P = ThreeBodyPhysics, $ = id => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = ['#ffbd74','#74edff','#daabff'];
  const {play, pause} = ThreeBodyLesson;
  const powers = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const write = (id,value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };

  // One clock per exhibit. Discard wall time spent hidden or suspended.
  // The models consume a fixed grid, with smaller adaptive steps inside it.
  function clock(name, canvas, rate, advance, draw, reset) {
    const button = $(name+'Play');
    let visible = false, running = !motion.matches, done = false;
    let frame = 0, last = null, debt = 0, paint = true, report = 0;
    const label = () => write(button.id,Lab.L(running ? pause : play));
    function request() {
      if (!frame && visible && !document.hidden && (paint || running)) frame = requestAnimationFrame(update);
    }
    function update(now) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (running) {
        debt += last === null ? 0 : Math.min(0.08,(now-last)/1000)*rate;
        const until = performance.now()+3;
        while (debt >= 1 && performance.now()<until) {
          const result = advance();
          if (result === 'pending') break;
          if (result === 'end') { running = false; done = true; label(); break; }
          debt--;
        }
        debt = Math.min(debt,rate*0.12);
        last = now;
      }
      const publish = paint || !running || now-report >= 150;
      draw(publish);
      if (publish) report = now;
      paint = false;
      request();
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0; last = null; paint = true;
      label(); request();
    }
    function restart() {
      reset(); debt = 0; done = false; running = !motion.matches; sync();
    }
    button.onclick = () => {
      if (done) { reset(); debt = 0; done = false; }
      running = !running; sync();
    };
    if ($(name+'Reset')) $(name+'Reset').onclick = restart;
    motion.addEventListener('change', () => { if (motion.matches) running = false; sync(); });
    document.addEventListener('visibilitychange',sync);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas.closest('.exhibit'));
    Lab.onLang(sync);
    restart();
    return {restart,sync};
  }

  function surface(canvas, invalidate) {
    const g = canvas.getContext('2d');
    const view = {g,w:0,h:0};
    new ResizeObserver(([{contentRect:{width:w,height:h}}]) => {
      if (!w || !h) return;
      const d = Math.min(1.5,devicePixelRatio || 1);
      canvas.width = Math.round(w*d); canvas.height = Math.round(h*d);
      g.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      Object.assign(view,{w,h});
      invalidate();
    }).observe(canvas);
    return view;
  }

  function mark(g,x,y,color,r,diamond=false) {
    g.fillStyle = g.strokeStyle = color;
    g.beginPath();
    if (diamond) {
      g.moveTo(x,y-r); g.lineTo(x+r,y); g.lineTo(x,y+r); g.lineTo(x-r,y);
      g.closePath(); g.lineWidth = 2; g.stroke();
    } else {
      g.arc(x,y,r,0,Math.PI*2); g.fill();
    }
  }

  function path(g,points,color,width=1.5) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    for (const [x,y] of points) g.lineTo(x,y);
    g.stroke();
  }

  // Both universes have the same camera and scale, even during escape.
  function stars({g,w,h}, history, minimum, twins) {
    if (!w || !history.length) return;
    const latest = history.at(-1);
    const scale = 0.422 / Math.max(minimum/Math.min(w,h),
      ...latest.flatMap(s=>[0,6,12].map(k=>Math.max(Math.abs(s[k])/w,Math.abs(s[k+1])/h))));
    const x = v=>w/2+v*scale, y = v=>h/2-v*scale;
    g.clearRect(0,0,w,h);
    for (const r of [0.5,1]) {
      g.strokeStyle = '#94baff22'; g.lineWidth = 1;
      g.beginPath(); g.arc(w/2,h/2,r*minimum*scale,0,Math.PI*2); g.stroke();
    }
    if (!twins) {
      const [s] = latest;
      const cx = (s[0]+s[6])/2, cy = (s[1]+s[7])/2;
      g.setLineDash([3,5]);
      path(g,[[x(cx),y(cy)],[x(s[12]),y(s[13])]],'#bfd2ff77');
      g.setLineDash([]);
      mark(g,x(cx),y(cy),'white',3,true);
    }
    latest.forEach((s,run)=>{
      for (const [body,k] of [0,6,12].entries()) {
        const color = twins ? (run ? '#ffc277' : '#70edff') : ink[body];
        const track = history.map(row=>[x(row[run][k]),y(row[run][k+1])]);
        if (run) g.setLineDash([4,5]);
        path(g,track,color+'ab',run ? 1.8 : 1.4);
        g.setLineDash([]);
        const px = x(s[k]), py = y(s[k+1]);
        if (!run) {
          const light = g.createRadialGradient(px,py,1,px,py,24);
          light.addColorStop(0,color+'bb'); light.addColorStop(1,color+'00');
          mark(g,px,py,light,24);
        }
        mark(g,px,py,color,run ? 10 : 5,!!run);
        if (!run) mark(g,px,py,'#fff',2);
      }
    });
  }

  function orbits(twins) {
    const name = twins ? 'twin' : 'triple', canvas = $(name+'Sky');
    const input = $(twins ? 'twinShift' : 'ratio');
    let key = 'burrau', states, solver, width, t, n, history, log, crossing;
    const sky = surface(canvas,()=>timer.sync());
    const plot = twins && surface($('twinLog'),()=>timer.sync());
    function record() {
      history.push(states.map(s=>s.slice()));
      if (history.length>125) history.shift();
      if (twins) {
        const gap = P.gap(...states)/width;
        log.push(gap);
        if (gap>=0.01 && crossing === null) crossing = t;
      }
    }
    function reset() {
      const value = Number(input.value);
      const setup = !twins || key==='nested' ? P.hierarchy(twins ? 6 : value) : P.preset(key);
      const {s,masses,eps} = setup;
      solver = P.integrator(masses,eps);
      width = P.diameter(s); states = [s];
      if (twins) {
        const copy = s.slice();
        copy[12] += width * 10**value;
        states.push(copy);
        write('twinDelta','10⁻'+powers[-value]);
        for (const button of document.querySelectorAll('[data-system]')) {
          button.setAttribute('aria-pressed',button.dataset.system===key);
        }
      } else write('ratioValue',value.toFixed(1)+'×');
      history = []; log = []; crossing = null; t = n = 0;
      record();
    }
    function advance() {
      const target = (n+1)/40;
      const previous = t;
      t = solver.advance(states,t,target,64);
      if (t<target) return t===previous ? 'end' : 'pending';
      n++; record();
      if (twins && n===3200) return 'end';
    }
    function draw(publish) {
      stars(sky,history,width*(twins && key==='burrau' ? 0.76 : 0.63),twins);
      if (!twins) {
        if (publish) {
          const [s] = history.at(-1);
          write('spacing',Math.hypot(s[0]-s[6],s[1]-s[7]).toFixed(3));
          write('outer',Math.hypot(s[12]-(s[0]+s[6])/2,s[13]-(s[1]+s[7])/2).toFixed(3));
        }
        return;
      }
      if (publish) {
        write('separation',log.at(-1).toExponential(2));
        write('twinTime',(n/40).toFixed(2));
        write('horizon',crossing===null ? '—' : crossing.toFixed(3));
      }
      const {g,w,h} = plot;
      if (!w) return;
      g.clearRect(0,0,w,h);
      const y = power=>h*(2-power)/12;
      for (let j=-10;j<=2;j++) {
        if (j===-2) g.setLineDash([5,3]);
        path(g,[[0,y(j)],[w,y(j)]],j===-2 ? '#ffbd74' : '#46648999',1);
        g.setLineDash([]);
      }
      for (let j=0;j<=4;j++) path(g,[[w*j/4,0],[w*j/4,h]],'#46648999',1);
      g.beginPath();
      for (let i=0;i<log.length;i++) g.lineTo(w*i/3200,y(Math.log10(Math.max(1e-10,log[i]))));
      g.strokeStyle = '#86f8de'; g.lineWidth = 2; g.stroke();
      if (crossing!==null) mark(g,w*crossing/80,y(-2),'#ffbd74',4);
      mark(g,w*n/3200,y(Math.log10(log.at(-1))),'white',3);
    }
    const timer = clock(name,canvas,twins ? 240 : 100,advance,draw,reset);
    if (twins) for (const button of document.querySelectorAll('[data-system]')) {
      button.onclick = () => { key = button.dataset.system; timer.restart(); };
    }
    input.oninput = timer.restart;
  }

  function probes() {
    const {mu,points,probeStep,potential} = P.lunar;
    const canvas = $('probeSky'), field = $('field');
    const labels = [...field.querySelectorAll('span')];
    const worlds = [[-mu,0],[1-mu,0]];
    const buttons = [...document.querySelectorAll('[data-point]')];
    let index = 1, origin = [points[1][0]+0.002,0], s, steps, trail, scale, layer;
    const view = surface(canvas,()=>{ layer = null; timer.sync(); });
    const x = a => view.w/2 + a*scale, y = b => view.h/2 - b*scale;
    // Rasterize equipotentials once per geometry. Log spacing brings out
    // the shallow saddles without crowding the deep gravity wells.
    function landscape() {
      const {w,h} = view;
      scale = Math.min(w/2.95,h/2.36);
      layer = document.createElement('canvas');
      // Bound raster cost on wide screens. Draw the world icons at CSS resolution.
      const density = Math.min(1,360/w);
      layer.width = Math.round(w*density); layer.height = Math.round(h*density);
      const g = layer.getContext('2d');
      const raster = g.createImageData(layer.width,layer.height);
      for (let j=0,k=0;j<layer.height;j++) for (let i=0;i<layer.width;i++,k+=4) {
        const z = -potential((i/density-w/2)/scale,(h/2-j/density)/scale);
        const q = Math.log1p(32*Math.max(0,z-1.49));
        const line = 0.5+0.5*Math.cos(27*q);
        const peak = line*line*line*line;
        const shine = 55*peak*peak*peak + 32/(1+q);
        raster.data[k] = 6+shine*0.28;
        raster.data[k+1] = 15+shine;
        raster.data[k+2] = 37+shine*1.3;
        raster.data[k+3] = 255;
      }
      g.putImageData(raster,0,0);
      g.scale(density,density);
      [...worlds,...points].forEach(([a,b],i)=>{
        const px = x(a), py = y(b);
        labels[i].style.left = px+'px';
        labels[i].style.top = py+'px';
        if (i<2) {
          const r = i ? 7 : 16, sphere = g.createRadialGradient(px-4,py-4,1,px,py,r);
          sphere.addColorStop(0,'#fff'); sphere.addColorStop(0.55,i?'#cdd8e5':'#58acff');
          sphere.addColorStop(1,i?'#6e8398':'#1757aa');
          mark(g,px,py,sphere,r);
        } else mark(g,px,py,'#dbf6ff',5,true);
      });
    }
    function reset() {
      s = [...origin,0,0]; steps = 0; trail = [s];
      $('probeStop').hidden = true;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    }
    function advance() {
      if (Math.abs(s[0])>view.w/(2*scale) || Math.abs(s[1])>view.h/(2*scale)
        || worlds.some(([a,b],i)=>Math.hypot(a-s[0],b-s[1])<(i ? 0.01 : 0.025))) {
        $('probeStop').hidden = false;
        return 'end';
      }
      s = probeStep(s,0.0005);
      if (++steps%25===0) {
        trail.push(s);
        if (trail.length>1300) trail.shift();
      }
    }
    function draw(publish) {
      const {w,h,g} = view;
      if (!w) return;
      if (!layer) landscape();
      g.drawImage(layer,0,0,w,h);
      const [a,b] = points[index];
      mark(g,x(a),y(b),'#ffce75',11,true);
      path(g,trail.map(p=>[x(p[0]),y(p[1])]),'#ffd685',2);
      mark(g,x(s[0]),y(s[1]),'#ffac3e',5);
      mark(g,x(s[0]),y(s[1]),'white',2.8);
      if (publish) {
        write('probeGap','L'+(index+1)+' · '+Math.hypot(s[0]-a,s[1]-b).toFixed(4));
        write('probeTurns',(steps*0.0005/(2*Math.PI)).toFixed(2));
      }
    }
    const timer = clock('probe',canvas,3600,advance,draw,reset);
    function choose(i) {
      index = i; origin = [points[i][0]+0.002,points[i][1]]; timer.restart();
    }
    buttons.forEach((button,i)=>button.onclick=()=>choose(i));
    canvas.onclick = e=>{
      if (!scale) return;
      origin = [(e.offsetX-view.w/2)/scale,(view.h/2-e.offsetY)/scale];
      const distances = points.map(([a,b])=>Math.hypot(a-origin[0],b-origin[1]));
      index = distances.indexOf(Math.min(...distances)); timer.restart();
    };
    canvas.onkeydown = e=>{
      const arrows = {ArrowUp:[0,1],ArrowDown:[0,-1],ArrowRight:[1,0],ArrowLeft:[-1,0]};
      if (e.key==='Home' || e.key==='End') { e.preventDefault(); choose(index); }
      if (!Object.hasOwn(arrows,e.key)) return;
      e.preventDefault();
      origin = origin.map((v,i)=>v+arrows[e.key][i]*0.002);
      timer.restart();
    };
  }

  Lab.ready(()=>{ orbits(true); orbits(false); probes(); });
})();