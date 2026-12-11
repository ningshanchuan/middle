(() => {
  'use strict';
  Lab.ready(() => {
    const canvas = document.querySelector('#harborCanvas');
    const ctx = canvas.getContext('2d');
    const backdrop = document.createElement('canvas');
    backdrop.width = 960;
    backdrop.height = 430;
    const still = backdrop.getContext('2d');
    const slider = document.querySelector('#craneScrub');
    const play = document.querySelector('#cranePlay');
    const value = document.querySelector('#craneValue');
    const stage = document.querySelector('#harborStage');
    const story = document.querySelector('#harborStory');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const scenes = [
      { en:'Lift', zh:'起吊', story:{ en:'A lifting frame grips the box at its four corners and raises it above the ship.', zh:'吊具锁住箱顶四角，把箱子吊离货船。' } },
      { en:'Cross', zh:'横移', story:{ en:'A trolley rolls along the crane beam and carries the box over the dock.', zh:'小车沿着岸桥的横梁移动，把箱子带到码头上方。' } },
      { en:'Set down', zh:'落箱', story:{ en:'The box lands on a yard truck’s trailer. The truck can take it to the rail yard.', zh:'箱子落在场内牵引车的拖车上。牵引车可把箱子送到铁路货场。' } }
    ];
    const actions = {
      pause:{ en:'Pause', zh:'暂停' }, play:{ en:'Play lift', zh:'播放吊运' }, resume:{ en:'Resume', zh:'继续播放' }
    };
    let progress = motion.matches ? .48 : .18;
    let running = !motion.matches;
    let visible = true;
    let frame = 0;
    let previous = 0;
    let lastScene = -1;
    let lastPercent = -1;

    function polygon(g, points, fill) {
      g.beginPath();
      points.forEach(([x,y], i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    }
    function line(g, points, color, width = 1) {
      g.beginPath();
      points.forEach(([x,y], i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
      g.lineWidth = width;
      g.strokeStyle = color;
      g.stroke();
    }
    function box(g, x, y, w, h, palette) {
      const [front, top, side, rib] = palette;
      polygon(g, [[x,y],[x+14,y-9],[x+w+14,y-9],[x+w,y]], top);
      polygon(g, [[x+w,y],[x+w+14,y-9],[x+w+14,y+h-9],[x+w,y+h]], side);
      g.fillStyle = front;
      g.fillRect(x,y,w,h);
      for (let u = 5; u < w - 3; u += 6) line(g,[[x+u,y+3],[x+u,y+h-3]],rib);
      g.fillStyle = top;
      g.fillRect(x+2,y+2,4,3);
      g.fillRect(x+w-6,y+2,4,3);
    }
    const boxes = [
      ['#ae6056','#e38d75','#794c50','#d08474'], ['#407b80','#77aead','#2c5b66','#64969b'],
      ['#c79665','#edbd88','#956b50','#ddb087'], ['#526482','#819ab0','#414f68','#778ba3']
    ];
    const gold = ['#ffc253','#ffe3a2','#b9692e','#ffe099'];

    function drawBackdrop(g) {
      const sky = g.createLinearGradient(0,0,0,252);
      sky.addColorStop(0,'#18374f');
      sky.addColorStop(.55,'#4d6575');
      sky.addColorStop(1,'#eea878');
      g.fillStyle = sky;
      g.fillRect(0,0,960,430);
      const aura = g.createRadialGradient(752,122,12,752,122,124);
      aura.addColorStop(0,'#ffce8ea8');
      aura.addColorStop(1,'#ffce8e00');
      g.fillStyle = aura;
      g.fillRect(625,0,255,250);
      g.beginPath();
      g.arc(752,122,37,0,Math.PI*2);
      g.fillStyle = '#ffce8f';
      g.fill();
      for (let i = 0; i < 22; i++) {
        const x = (i * 149 + 41) % 950;
        const y = 54 + (i * 31) % 132;
        line(g,[[x,y],[x+25+i%7*9,y]],'#ffe3bf24');
      }
      polygon(g,[[0,229],[103,208],[227,221],[294,210],[471,229],[612,209],[691,228],[842,203],[960,221],[960,267],[0,267]],'#384f5b');
      for (let i = 0; i < 26; i++) {
        const x = (i * 41 + 9) % 960;
        const h = 4 + (i * 97) % 25;
        g.fillStyle = i % 2 ? '#49606a' : '#415862';
        g.fillRect(x,229-h,18+i%4*4,h+11);
      }
      const water = g.createLinearGradient(0,228,0,430);
      water.addColorStop(0,'#5b7d86');
      water.addColorStop(.52,'#286071');
      water.addColorStop(1,'#14374e');
      g.fillStyle = water;
      g.fillRect(0,233,960,197);
      for (let i = 0; i < 78; i++) {
        const x = (i * 163 + 8) % 965;
        const y = 237 + (i * 37) % 190;
        line(g,[[x,y],[x+9+i%9*5,y]],i%3 ? '#a0d5cb2e' : '#ffd49c47');
      }
      polygon(g,[[451,290],[960,207],[960,430],[395,430],[395,346]],'#37545b');
      polygon(g,[[395,369],[960,276],[960,290],[395,385]],'#77918b');
      polygon(g,[[395,385],[960,290],[960,430],[395,430]],'#263d48');
      for (let i = 0; i < 13; i++) {
        const x = 402+i*45, y = 385-i*7.6;
        polygon(g,[[x,y],[x+8,y-2],[x+8,y+35],[x,y+39]],'#172f3c');
        line(g,[[x+12,y],[x+32,y-3]],i%3 ? '#7d9188' : '#eed09a',2);
      }
      for (let i = 0; i < 18; i++) {
        const x = 469+i*28, y = 351-i*4.7;
        line(g,[[x-4,y-8],[x+6,y+7]],'#8b7774',4);
      }
      line(g,[[459,348],[960,264]],'#d6a68c',2);
      line(g,[[469,358],[960,276]],'#d6a68c',2);
      line(g,[[459,345],[960,261]],'#627984',1);
      line(g,[[469,355],[960,273]],'#627984',1);
      for (let i = 0; i < 8; i++) {
        const x = 742+(i%4)*45+(i>3?16:0);
        const y = 232-(i%4)*7+(i>3?14:0);
        box(g,x,y,27,12,boxes[(i+1)%4]);
      }
      polygon(g,[[45,319],[78,305],[310,308],[381,324],[354,358],[323,377],[113,376],[63,350]],'#111f33');
      polygon(g,[[45,319],[315,315],[381,324],[344,346],[72,343]],'#6f4250');
      polygon(g,[[72,343],[344,346],[325,365],[97,365]],'#934c55');
      polygon(g,[[98,305],[124,290],[332,294],[369,315],[327,329],[65,327]],'#56727c');
      polygon(g,[[88,295],[93,251],[132,251],[134,298]],'#ebc5a6');
      polygon(g,[[93,251],[106,240],[148,240],[132,251]],'#f5debc');
      polygon(g,[[132,251],[148,240],[150,293],[134,298]],'#967983');
      g.fillStyle = '#adb8af';
      g.fillRect(99,233,27,10);
      for (let i=0;i<3;i++) g.fillRect(96+i*12,257,7,4);
      line(g,[[114,233],[114,210],[123,210]],'#eacaae',2);
      for (let i=0;i<5;i++) {
        const x = 152+i*41, y = 299+i%2*3;
        box(g,x,y,31,17,boxes[i%4]);
        if (i !== 2) box(g,x,y-17,31,17,boxes[(i+1)%4]);
      }
      for (let i=0;i<3;i++) box(g,176+i*47,315,34,12,boxes[(i+2)%4]);
      for (let i=0;i<9;i++) line(g,[[108+i*24,351],[113+i*24,351]],'#efc38e9c',2);
      for (let i=0;i<3;i++) {
        const x=728+i*62, y=309-i*10;
        trainCar(g,x,y);
        if (i<2) box(g,x+4,y-17,43,16,boxes[i===0?1:3]);
      }
      trainCar(g,622,327);
      trainCar(g,557,338);
      line(g,[[530,343],[730,310]],'#d2b59a66',2);
      craneFrame(g, 732, 142, .45, '#627e83', '#3e5762', '#8ca3a0');
      craneFrame(g, 516, 92, 1, '#778e93', '#526b77', '#a7bdad');
      yardTruck(g,605,326);
    }

    function yardTruck(g,x,y) {
      g.fillStyle = '#252937';
      g.fillRect(x,y,78,12);
      g.fillStyle = '#e4b99a';
      g.fillRect(x,y,61,4);
      polygon(g,[[x+61,y+9],[x+61,y-13],[x+74,y-13],[x+84,y-5],[x+84,y+9]],'#c7e1da');
      polygon(g,[[x+70,y-10],[x+74,y-10],[x+80,y-4],[x+70,y-4]],'#375464');
      for (const offset of [8,17,74]) {
        g.beginPath();
        g.arc(x+offset,y+12,5,0,Math.PI*2);
        g.fillStyle = '#182736';
        g.fill();
        g.beginPath();
        g.arc(x+offset,y+12,2,0,Math.PI*2);
        g.fillStyle = '#94a8aa';
        g.fill();
      }
    }

    function trainCar(g,x,y) {
      polygon(g,[[x,y],[x+10,y-5],[x+80,y-16],[x+75,y-8],[x+2,y+4]],'#637986');
      line(g,[[x+10,y+3],[x+70,y-7]],'#182e3b',6);
      for (const u of [14,25,57,68]) {
        g.beginPath();
        g.arc(x+u,y+4-u*.145,3.8,0,Math.PI*2);
        g.fillStyle='#122432';
        g.fill();
      }
    }
    function craneFrame(g,x,y,s,front,shade,light) {
      g.save();
      g.translate(x,y);
      g.scale(s,s);
      for (const d of [30,0]) {
        const color = d ? shade : front;
        line(g,[[d+2,2],[d+3,188],[d-42,256]],color,9);
        line(g,[[d+117,24],[d+104,176],[d+132,219]],color,9);
        line(g,[[d+2,155],[d+110,127]],color,6);
        line(g,[[d+3,151],[d+109,72],[d+3,55]],color,4);
        line(g,[[d-306,84],[d+3,-18],[d+145,75]],color,3);
        line(g,[[d+3,-17],[d+3,74]],color,6);
        polygon(g,[[d-318,85],[d+150,85],[d+158,92],[d-317,93]],color);
        line(g,[[d-317,85],[d+151,85]],light,1.5);
      }
      g.restore();
    }
    const ease = n => n*n*(3-2*n);
    function render() {
      const w = canvas.width, h = canvas.height;
      const scale = Math.max(w/960,h/430);
      ctx.setTransform(scale,0,0,scale,(w-960*scale)/2,(h-430*scale)/2);
      ctx.drawImage(backdrop,0,0);
      const t = Math.min(progress * 1.18,1);
      const x = 234 + 405 * ease(Math.max(0,Math.min(1,(t-.30)/.38)));
      const y = t < .30 ? 279 - 65 * ease(t/.30) : 214 + 92 * ease(Math.max(0,(t-.68)/.32));
      const released = Math.max(0,(progress-.87)/.13);
      const lift = y - 5 - 21 * ease(released);
      ctx.fillStyle = '#eac28a';
      ctx.fillRect(x-23,179,46,7);
      line(ctx,[[x-16,186],[x-21,lift],[x+21,lift],[x+16,186]],'#fff1cf',1.6);
      line(ctx,[[x-24,lift],[x+24,lift]],'#e8ab68',4);
      box(ctx,x-24,y,48,20,gold);
      ctx.beginPath();
      ctx.arc(x+1,183,4,0,Math.PI*2);
      ctx.fillStyle = '#ffeea5';
      ctx.fill();
      const scene = progress < .255 ? 0 : progress < .575 ? 1 : 2;
      const percent = Math.round(progress * 100);
      if (percent !== lastPercent) {
        value.textContent = percent + '%';
        value.dataset.readPara = JSON.stringify([value.textContent]);
        slider.value = percent;
        lastPercent = percent;
      }
      if (scene !== lastScene) {
        stage.textContent = Lab.L(scenes[scene]);
        stage.dataset.readPara = JSON.stringify([stage.textContent]);
        story.textContent = Lab.L(scenes[scene].story);
        document.querySelectorAll('.handoff-flow li').forEach((item,index) => {
          if (index === (scene === 2 ? 2 : 1)) item.setAttribute('aria-current','step');
          else item.removeAttribute('aria-current');
        });
        lastScene = scene;
      }
    }
    function tick(now) {
      progress = (progress + (previous ? Math.min(now-previous,60)/8200 : 0)) % 1;
      previous = now;
      render();
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previous = 0;
      play.textContent = Lab.L(running ? actions.pause : progress === 0 || progress === 1 ? actions.play : actions.resume);
      if (running && visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    drawBackdrop(still);
    new ResizeObserver(() => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1,2);
      canvas.width = Math.max(1,Math.round(bounds.width*dpr));
      canvas.height = Math.max(1,Math.round(bounds.height*dpr));
      render();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',() => { if (motion.matches) running = false; sync(); });
    slider.addEventListener('input',() => { running = false; progress = Number(slider.value)/100; render(); sync(); });
    play.addEventListener('click',() => { if (progress === 1) progress = 0; running = !running; sync(); });
    Lab.onLang(() => { value.lang = Lab.lang; lastScene = -1; render(); sync(); });
    const read = [...scenes.flatMap(item => [item,item.story]),...Object.values(actions)];
    Lab.readAll(() => [
      ...read.map(item => [Lab.L(item),Lab.lang]),
      ...Array.from({length:101},(_,percent) => [percent + '%',Lab.lang])
    ]);
  });
})();
