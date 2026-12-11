(() => {
  'use strict';

  const WIDTH = 1000;
  const HEIGHT = 540;
  const END = 12;
  const ROAD_X = 490;
  const routes = {
    dry: [[103,145],[208,143],[303,173],[436,191],[490,191],[568,191],[685,167],[821,177],[890,218]],
    wet: [[99,248],[181,266],[282,305],[432,348],[490,348],[575,348],[675,365],[770,374],[812,397]]
  };
  const cameras = { trail: [288,131], pool: [748,327] };
  const animals = [
    ...Array.from({length:4}, (_, i) => ({route:'dry', id:'D' + (i + 1), offset:i, start:.25 + .77 * i, duration:6.85 + .10 * i})),
    ...Array.from({length:6}, (_, i) => ({route:'wet', id:'S' + (i + 1), offset:i, start:.7 + .59 * i, duration:7.35 + .12 * i}))
  ];
  const clamp = n => Math.max(0, Math.min(1, n));
  const open = (layout, route) => !layout.road || layout[route];

  function tally(layout, night = END) {
    let dry = 0;
    let wet = 0;
    for (const animal of animals) {
      if (!open(layout, animal.route) || night < animal.start + animal.duration) continue;
      if (animal.route === 'dry') dry++;
      else wet++;
    }
    return {dry, wet, breeding:Math.min(wet, !layout.road || layout.pool ? 6 : 4)};
  }

  function records(layout, location, night = END) {
    const trail = location === 'trail';
    if (!trail && !open(layout, 'wet')) return [];
    return animals.filter(animal => trail
      ? animal.route === 'dry' && [0,2,3].includes(animal.offset)
      : animal.route === 'wet' && [0,2,4].includes(animal.offset))
      .flatMap(animal => {
        const time = animal.start + animal.duration * (trail ? .247 : .869);
        const event = {time, id:animal.id, route:animal.route};
        return animal.offset === 0 ? [event, {...event, time:time + .19}] : [event];
      })
      .filter(record => record.time <= night)
      .sort((a, b) => a.time - b.time);
  }

  // Smooth each path through the same waypoints used by the crossing and camera positions.
  function position(route, progress, offset) {
    const points = routes[route];
    const step = clamp(progress) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(step));
    const t = step - i;
    const a = points[Math.max(0, i - 1)];
    const b = points[i];
    const c = points[i + 1];
    const d = points[Math.min(points.length - 1, i + 2)];
    const curve = (axis) => .5 * (2*b[axis] + (-a[axis]+c[axis])*t +
      (2*a[axis]-5*b[axis]+4*c[axis]-d[axis])*t*t +
      (-a[axis]+3*b[axis]-3*c[axis]+d[axis])*t*t*t);
    const lane = (offset - (route === 'dry' ? 1.5 : 2.5)) * 10;
    return [curve(0) + lane * .57, curve(1) + lane];
  }

  function seeded(seed) {
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(ctx, points, color, width, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const lake = new Path2D('M722 370 C742 350 767 351 788 342 C834 323 875 343 897 367 C923 399 892 432 858 437 C829 441 807 427 780 434 C736 447 705 411 722 370Z');
  const creek = new Path2D('M-20 435 C75 414 134 467 221 457 C340 443 360 398 440 414 C541 434 596 493 673 461 C725 439 744 478 809 476 C879 474 929 465 1019 451');

  function crown(ctx, tree) {
    const {x,y,r,hue,pine} = tree;
    ellipse(ctx, x+5, y+10, r*1.1, r*.74, '#0b242181', -.36);
    ellipse(ctx, x, y+6, r*.82, r*.78, '#0a2825');
    if (pine) {
      ctx.save();
      ctx.translate(x,y);
      for (let tier = 2; tier >= 0; tier--) {
        const size = r * (.66 + tier * .17);
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.13 + tier * r * .32);
        ctx.lineTo(size, r * .34 + tier * r * .22);
        ctx.quadraticCurveTo(0, r*.7 + tier*r*.14, -size, r*.37 + tier*r*.17);
        ctx.closePath();
        ctx.fillStyle = `hsl(${hue+12} 36% ${29-tier*4}%)`;
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    for (const [dx,dy,scale,jitter] of [[.25,.05,.74,0],[-.29,.17,.71,2],[0,-.22,.8,5],[-.2,-.34,.44,8]]) {
      ellipse(ctx,x+dx*r,y+dy*r,r*scale,r*scale*.91,`hsl(${hue} 32% ${21+jitter}%)`, -.4);
    }
    ellipse(ctx,x-r*.23,y-r*.46,r*.28,r*.15,`hsl(${hue-7} 28% 38% / .57)`, -.34);
  }

  function makeBack(w, h) {
    const bitmap = document.createElement('canvas');
    bitmap.width = w;
    bitmap.height = h;
    const ctx = bitmap.getContext('2d');
    ctx.scale(w/WIDTH,h/HEIGHT);
    ctx.lineCap = 'round';
    const random = seeded(88);
    const ground = ctx.createLinearGradient(200, 0, 710, HEIGHT);
    ground.addColorStop(0,'#254b43');
    ground.addColorStop(.5,'#415747');
    ground.addColorStop(1,'#193b39');
    ctx.fillStyle = ground;
    ctx.fillRect(0,0,WIDTH,HEIGHT);

    for (const [x,y,rx,ry,color] of [
      [143,173,257,173,'#204a39'],[256,247,219,101,'#2e5943'],[117,338,183,86,'#264c38'],
      [819,161,238,133,'#284e3b'],[934,254,179,121,'#355c42'],[641,266,148,79,'#49654a'],
      [787,391,200,102,'#41664e'],[127,515,280,90,'#163b35'],[639,510,269,63,'#214d41']
    ]) ellipse(ctx,x,y,rx,ry,color,-.19);

    // Fine topography, leaf litter and marsh grass keep the map readable at either scale.
    for (let i=0;i<1600;i++) {
      const x = random()*WIDTH, y = random()*HEIGHT;
      const len = 1 + random()*6;
      line(ctx, [[x,y],[x+len,y+len*.33]], i%3 ? '#aeb6731e' : '#071c1b37', 1);
    }
    for (let i=0;i<19;i++) {
      ctx.beginPath();
      ctx.ellipse(i%2 ? 208 : 807, i%2 ? 210 : 179, 74+i*9, 48+i*4, -.42, Math.PI*.12, Math.PI*1.81);
      ctx.lineWidth = .8;
      ctx.strokeStyle = '#abd0a227';
      ctx.stroke();
    }
    for (const key of Object.keys(routes)) {
      const points = Array.from({length:81},(_, i)=>position(key,i/80,key === 'dry' ? 1.5 : 2.5));
      line(ctx,points,key === 'dry' ? '#7c8065' : '#62947d',key === 'dry' ? 10 : 14);
      line(ctx,points,'#c9d7ad4b',1.5,[4,7]);
    }
    for (const [width,color] of [[29,'#658c65'],[22,'#214f50'],[12,'#39817c'],[3,'#7eb7a18c']]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke(creek);
    }
    ctx.save();
    ctx.translate(0,6);
    ctx.fillStyle = '#183a32';
    ctx.fill(lake);
    ctx.restore();
    ctx.fillStyle = '#64a391';
    ctx.fill(lake);
    ctx.save();
    ctx.clip(lake);
    const water = ctx.createLinearGradient(730,360,890,441);
    water.addColorStop(0,'#377d75');
    water.addColorStop(.63,'#245d60');
    water.addColorStop(1,'#143e46');
    ctx.fillStyle = water;
    ctx.fillRect(720,325,215,130);
    for (let i=0;i<21;i++) {
      const x=721+random()*175, y=344+random()*91;
      line(ctx,[[x,y],[x+5+random()*32,y]], '#abe1cb55', 1);
    }
    ctx.restore();
    ctx.strokeStyle = '#97c0a2a6';
    ctx.lineWidth = 2;
    ctx.stroke(lake);

    const trees = [];
    for (let i=0;i<550;i++) {
      const x = random()*WIDTH, y = random()*HEIGHT;
      const inWood = (x < 332 && y < 401) || (x > 671 && y < 292) || (y > 450 && x < 379) ||
        (x > 900 && y > 267) || (x > 544 && x < 679 && y > 434);
      const nearbyRoute = Object.keys(routes).some(key => Array.from({length:25},(_, j) => position(key,j/24,key==='dry' ? 1.5 : 2.5))
        .some(([px,py]) => Math.hypot(px-x,py-y) < 27));
      if (!inWood || nearbyRoute || (x>700 && x<915 && y>319 && y<453)) continue;
      trees.push({x,y,r:7+random()*15,hue:119+random()*33,pine:random()>.63});
    }
    trees.sort((a,b)=>a.y-b.y).forEach(tree=>crown(ctx,tree));
    for (let i=0;i<74;i++) {
      const angle = random()*Math.PI*2;
      const x = 806 + Math.cos(angle)*(95+random()*18);
      const y = 392 + Math.sin(angle)*(44+random()*13);
      line(ctx,[[x,y],[x-3,y-8-random()*6]],i%2 ? '#9ba66e' : '#64855a',1.2);
      line(ctx,[[x,y],[x+4,y-5-random()*5]],'#8ba276',1.1);
    }
    const light = ctx.createRadialGradient(675,51,16,617,166,698);
    light.addColorStop(0,'#f3db9c56');
    light.addColorStop(.48,'#dacfa721');
    light.addColorStop(1,'#0317198c');
    ctx.fillStyle = light;
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    return bitmap;
  }

  function drawRoad(ctx, opacity, layout) {
    if (!opacity) return;
    ctx.save();
    ctx.globalAlpha = opacity;
    const road = [[ROAD_X,-10],[ROAD_X,HEIGHT+10]];
    line(ctx,road,'#152420dd',84);
    line(ctx,road,'#96a391',69);
    line(ctx,road,'#314047',61);
    line(ctx,road,'#e3cb7fa3',2,[12,12]);
    for (const x of [ROAD_X-26, ROAD_X+26]) line(ctx,[[x,0],[x,HEIGHT]],'#a9b7b0',1);
    for (const key of ['dry','wet']) {
      const y = key === 'dry' ? 191 : 348;
      if (layout[key]) {
        line(ctx,[[432,y],[553,y]],'#163d37',35);
        line(ctx,[[433,y],[552,y]],key==='dry' ? '#a69b63' : '#6ea996',26);
        line(ctx,[[435,y],[550,y]],'#eef2cdcc',2,[5,5]);
        for (const dy of [-18,18]) line(ctx,[[436,y+dy],[548,y+dy]],'#92be8b',3);
      } else {
        for (const x of [451,529]) line(ctx,[[x,y-17],[x,y+17]],'#f2ba77',5,[4,5]);
      }
    }
    ctx.restore();
  }

  const deerShape = new Path2D('M-22 3l7-7 18 1 6-8 6-3 6 3-2 5-5 2L7 6 12 16 8 17 1 8-8 8-13 16-17 15-14 6-20 8Z');
  const salamanderShape = new Path2D('M-22 4Q-16-5-8-1L-4-4-8-9-5-10 1-5 7-6 11-12 14-10 12-5Q25-9 25-1t-12 6l2 6-4 1-4-7-7 1-4 7-4-2 4-6Q-14 0-22 4Z');

  function drawAnimal(ctx, animal, day, layout, barrier, glyphScale) {
    const deer = animal.route === 'dry';
    const raw = clamp((day - animal.start) / animal.duration);
    const gate = .413;
    const travel = raw + (Math.min(raw,gate)-raw)*barrier;
    const [x,y] = position(animal.route,travel,animal.offset);
    const points = Array.from({length:13},(_, i)=>position(animal.route,Math.max(0,travel-.18+i*.015),animal.offset));
    line(ctx,points,deer ? '#f4aa454d' : '#76e2c561',deer ? 12 : 9);
    line(ctx,points,deer ? '#ffcf7cdc' : '#b1ffe6d9',deer ? 3.3 : 2.8);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(glyphScale,glyphScale);
    const shape = deer ? deerShape : salamanderShape;
    ellipse(ctx,0,1,25,16,deer ? '#ffbd5e44' : '#a2f4d63f');
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#142e27';
    ctx.fillStyle = deer ? '#ffdb90' : '#8adfc0';
    ctx.fill(shape);
    ctx.stroke(shape);
    if (deer) ellipse(ctx,-16,0,3.1,1.8,'#fff3ca',-.35);
    else for (const [sx,sy] of [[-12,1],[-4,2],[3,-1],[11,1],[18,-2]]) ellipse(ctx,sx,sy,1.9,1.5,'#fff0a4');
    ctx.restore();
  }

  function makeView(canvas) {
    const ctx = canvas.getContext('2d');
    const random = seeded(91);
    const motes = Array.from({length:29},()=>[20+random()*960,62+random()*430,random()*6.28]);
    let terrain;
    let road = 0;
    const barriers = {dry:0,wet:0};
    let glyphScale = 1;

    function resize() {
      const box = canvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1,Math.round(box.width*scale));
      const h = Math.max(1,Math.round(box.height*scale));
      glyphScale = Math.min(1.2,Math.max(.68,410/Math.max(1,box.width)));
      if (terrain && canvas.width===w && canvas.height===h) return;
      canvas.width = w;
      canvas.height = h;
      terrain = makeBack(w,h);
    }

    function draw(layout, day, time, camera, instant, showField = false) {
      if (!terrain) return;
      ctx.setTransform(1,0,0,1,0,0);
      ctx.drawImage(terrain,0,0);
      ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
      ctx.lineCap = 'round';
      const target = Number(layout.road);
      road = instant || Math.abs(target-road)<.008 ? target : road + (target-road)*.122;
      for (const key of ['dry','wet']) {
        const blocked = Number(!open(layout,key));
        barriers[key] = instant || Math.abs(blocked-barriers[key])<.008 ? blocked : barriers[key]+(blocked-barriers[key])*.18;
      }
      drawRoad(ctx,road,layout);
      if (layout.road && layout.pool) {
        ctx.strokeStyle = '#c4eb9e';
        ctx.lineWidth = 3;
        ctx.setLineDash([6,5]);
        ctx.stroke(lake);
        ctx.setLineDash([]);
      }
      for (const [x,y,phase] of motes) {
        const brightness = .24 + .25*(1+Math.sin(time*1.28 + phase));
        ellipse(ctx,x+Math.sin(time*.46+phase)*7,y+Math.sin(time*.83+phase)*4,2.6,1.8,`rgba(228,240,163,${brightness})`);
      }
      for (let i=0;i<3;i++) {
        const f = (time*.31+i/3)%1;
        ctx.beginPath();
        ctx.ellipse(837,397,6+31*f,2+9*f,0,0,Math.PI*2);
        ctx.strokeStyle = `rgba(180,230,203,${.48*(1-f)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      const [cx,cy] = cameras[camera];
      if (showField) {
        ctx.beginPath();
        ctx.moveTo(cx,cy);
        ctx.arc(cx,cy,111,.19,1.93);
        ctx.closePath();
        ctx.fillStyle = '#ffe0873d';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#f7e6a3';
        ctx.stroke();
      }
      for (const animal of animals) drawAnimal(ctx,animal,day,layout,barriers[animal.route],glyphScale);
      const last = records(layout,camera,day).at(-1);
      const triggered = last && day-last.time < .27;
      ellipse(ctx,cx,cy,22,20,triggered ? '#f7dc8a' : '#112824');
      ctx.fillStyle = triggered ? '#172921' : '#dcf0d6';
      ctx.beginPath();
      ctx.roundRect(cx-13,cy-9,26,18,3);
      ctx.fill();
      ellipse(ctx,cx,cy,5.5,5.5,triggered ? '#ffe4a0' : '#1e4742');
    }
    return {resize, draw};
  }

  window.WoodlandExhibit = {END, tally, records, makeView};
})();
