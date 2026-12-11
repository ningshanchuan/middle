/* Canvas illustrations use fixed design coordinates and no embedded text. */
window.ClimateArt = (() => {
  function path(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function oval(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function gradient(ctx, x, y, endX, endY, colors) {
    const fill = ctx.createLinearGradient(x, y, endX, endY);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  const project = (x, y, z = 0) => [360 + (x - y) * 32, 64 + (x + y) * 17 - z];
  const blockColors = {
    cream: ['#f9e8be', '#cf9c65', '#e6bb83'], mint: ['#c0e2ce', '#609887', '#8ab6a5'],
    blue: ['#c3dee4', '#6392a0', '#80b2bd'], plum: ['#ded7ed', '#8f82aa', '#aca0c0'],
    clay: ['#f7c392', '#b77758', '#d39669'], green: ['#b0d6a1', '#73976e', '#88b782'],
    dark: ['#57737e', '#314954', '#3e5b64'], white: ['#f4fbef', '#99b5b5', '#c4d9d5']
  };

  function block(ctx, x, y, w, d, base, h, colors) {
    const corners = z => [project(x,y,z), project(x+w,y,z), project(x+w,y+d,z), project(x,y+d,z)];
    const [a,b,c,e] = corners(base + h);
    const [,B,C,E] = corners(base);
    path(ctx, [e,c,C,E], colors[1]);
    path(ctx, [b,c,C,B], colors[2]);
    path(ctx, [a,b,c,e], colors[0]);
  }

  function building(ctx, x, y, w, d, h, color, solar = false, insulated = false) {
    block(ctx,x+.10,y+.10,w,d,0,0,['#275b5a38']);
    block(ctx,x,y,w,d,0,h,blockColors[color]);
    for (let z = 11; z < h - 5; z += 11) {
      for (let i = .17; i < w - .1; i += .29) {
        path(ctx, [project(x+i,y+d,z),project(x+i+.13,y+d,z),project(x+i+.13,y+d,z+5),project(x+i,y+d,z+5)], '#fff2bf');
      }
      for (let i = .18; i < d - .1; i += .29) {
        path(ctx, [project(x+w,y+i,z),project(x+w,y+i+.13,z),project(x+w,y+i+.13,z+5),project(x+w,y+i,z+5)], '#24576579');
      }
    }
    if (insulated) block(ctx,x-.025,y-.025,w+.05,d+.05,h,4,blockColors.mint);
    if (solar) {
      for (const offset of [.11,.46]) {
        if (offset > w - .3) continue;
        block(ctx,x+offset,y+.14,.28,d-.28,h+5,2,['#214669','#1a314c','#63c7cb']);
        for (let v = .25; v < d - .15; v += .15) {
          path(ctx,[project(x+offset,y+v,h+8),project(x+offset+.28,y+v,h+8)],null,'#78c9d9',.8);
        }
      }
    }
  }

  function tree(ctx, x, y, size, color) {
    const [px, py] = project(x,y);
    oval(ctx,px+5,py+2,7*size,3*size,'#27554945');
    path(ctx,[[px,py],[px,py-13*size]],null,'#6e6751',2*size);
    oval(ctx,px,py-16*size,7*size,9*size,color);
    oval(ctx,px-3*size,py-19*size,3*size,4*size,'#f0f9b34f');
  }

  function turbine(ctx, x, y, size, angle, colors = ['#f7fbef','#9dc9c6'], pitch = 0) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    path(ctx,[[-2,2],[2,2],[6,84],[-6,84]],colors[1]);
    oval(ctx,8,1,15,7,colors[1]);
    ctx.rotate(angle);
    for (let blade = 0; blade < 3; blade++) {
      ctx.rotate(Math.PI * 2 / 3);
      const width = 10 - pitch * .09;
      ctx.beginPath();
      ctx.moveTo(0,4); ctx.quadraticCurveTo(-width,-8,-width*.9,-27);
      ctx.quadraticCurveTo(-width*.6,-52,1,-66); ctx.quadraticCurveTo(5,-35,4,-22);
      ctx.lineTo(3,4); ctx.fillStyle = colors[0]; ctx.fill();
    }
    oval(ctx,0,0,5.4,5.4,colors[0]);
    oval(ctx,0,0,2.2,2.2,'#438882');
    ctx.restore();
  }

  function cloud(ctx, x, y, size, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    oval(ctx,x,y,32*size,10*size,'#f9ffef');
    oval(ctx,x-13*size,y-5*size,13*size,9*size,'#f9ffef');
    oval(ctx,x+4*size,y-8*size,16*size,13*size,'#f9ffef');
    ctx.restore();
  }

  const projectSites = {
    solar: [2.7,3.5,66], park: [2.8,8.6,19], wind: [7.3,1.2,63], bus: [5.6,5.4,6],
    pump: [5.5,4.4,55], insulation: [6.4,6.5,39], capture: [9.3,7.8,36]
  };

  function city(ctx, progress, seconds, still, highlighted) {
    const active = id => progress[id] > 0;
    ctx.fillStyle = gradient(ctx,0,0,300,265,['#78b4c7','#cbe0c8','#f9ddaa']); ctx.fillRect(0,0,720,440);
    const sun = ctx.createRadialGradient(566,83,22,566,83,106);
    sun.addColorStop(0,'#fff3bddd'); sun.addColorStop(1,'#fff5bf00');
    oval(ctx,566,83,106,106,sun); oval(ctx,566,83,38,38,'#fff0ac');
    cloud(ctx,180+(still ? 0 : Math.sin(seconds*.14)*9),58,.94,.7);
    cloud(ctx,496,43,.67,.72); cloud(ctx,645,90,.68,.62);
    path(ctx,[[0,156],[65,108],[110,132],[182,84],[226,129],[301,110],[385,164],[473,123],[516,145],[577,113],[640,126],[720,107],[720,295],[0,295]],'#7cb3a6');
    path(ctx,[[0,174],[58,150],[105,165],[164,126],[226,171],[270,146],[343,183],[404,143],[453,161],[501,137],[548,160],[607,135],[674,158],[720,134],[720,286],[0,286]],'#6ba895');
    path(ctx,[[0,227],[83,192],[146,210],[211,177],[281,268],[0,312]],'#80b491');
    path(ctx,[[720,201],[657,173],[619,188],[575,164],[477,224],[720,302]],'#83b790');
    ctx.fillStyle = gradient(ctx,0,219,32,440,['#76bdb7','#286978']); ctx.fillRect(0,223,720,217);
    for (let i = 0; i < 58; i++) {
      const sway = still ? 0 : Math.sin(seconds*.62+i)*7;
      const x = (i * 151) % 730 + sway, y = 230 + (i * 67) % 210;
      path(ctx,[[x,y],[x+8+(i%9)*3,y]],null,i%5 ? '#caf4dd4b' : '#f7e3ac93',i%5 ? 1 : 2);
    }
    for (let i=0; i<20; i++) {
      const x = 574 + Math.sin(i*3.9)*(12+i*4), y = 224+i*8;
      const length = (8+i*1.3)*(still ? .8 : .8+.2*Math.sin(seconds*1.2+i));
      path(ctx,[[x-length,y],[x+length,y]],null,i%3 ? '#f5daa658' : '#ffefaa87',2);
    }
    oval(ctx,360,299,310,117,'#21687547');
    block(ctx,0,0,10,10,-14,14,['#c0d69c','#517f82','#7c9f85']);
    for (let x = 0; x < 10; x++) {
      for (let y = 0; y < 10; y++) {
        const road = x === 4 || y === 5 || (x > 4 && y === 8);
        const shades = ['#a9c58c','#bad298','#accb93','#b4cd91'];
        block(ctx,x,y,1,1,0,0,[road ? '#647b7c' : shades[(x*3+y*5)%4]]);
        if (x === 4 && y !== 5) path(ctx,[project(x+.5,y+.14),project(x+.5,y+.85)],null,'#f7de97',1.6);
        if (y === 5 && x !== 4) path(ctx,[project(x+.12,y+.5),project(x+.86,y+.5)],null,'#f7de97',1.6);
      }
    }
    const features = [];
    const add = (x,y,draw) => features.push({depth:x+y,draw});
    const buildings = [
      [1.1,2.1,.72,.72,29,'blue','solar'],[2.17,1.1,.69,.7,37,'mint','solar'],[3.06,2,.79,.81,51,'plum','solar'],
      [1.06,3.18,.72,.74,34,'cream','solar'],[2.04,3.02,.8,.81,56,'blue','solar'],[2.98,3.2,.87,.70,73,'mint','solar'],
      [.97,4.14,.77,.69,22,'clay','solar'],[2.03,4.21,.8,.66,29,'cream','solar'],[3.16,4.16,.64,.69,36,'plum','solar'],
      [5.26,3.1,.7,.7,26,'white','heat'],[5.16,4.13,.76,.72,44,'blue','heat'],[6.12,4.17,.7,.62,31,'mint','heat'],
      [1.18,6.24,.72,.68,22,'cream','home'],[2.23,6.15,.72,.7,25,'clay','home'],[3.2,6.36,.64,.56,24,'cream','home'],
      [1.31,7.2,.67,.66,18,'clay','home'],[2.3,7.3,.67,.62,21,'cream','home'],[3.24,7.37,.6,.55,25,'mint','home'],
      [5.2,6.32,2.4,1.32,13,'clay','school'],[6.02,6.17,.9,.74,25,'cream','school'],[7.95,6.44,1.48,1.28,30,'dark','factory'],
      [8.19,5.98,.36,.42,47,'clay','stack'],[8.89,6.04,.27,.38,39,'clay','stack']
    ];
    buildings.forEach(([x,y,w,d,h,color,kind]) => add(x+w,y+d,() => {
      building(ctx,x,y,w,d,h,color,active('solar') && kind === 'solar',active('insulation') && ['home','school'].includes(kind));
      if (kind === 'heat' && active('pump')) {
        block(ctx,x+.13,y+d-.33,.30,.24,h,5,blockColors.white);
        const [px, py] = project(x+.25,y+d-.2,h+6); oval(ctx,px,py,4,2.4,'#44968e');
      }
    }));
    for (const [x,y,s] of [[.38,1.61,.8],[1.6,.6,.75],[.47,3.24,1],[.43,4.4,.78],[3.65,.62,.64],[.46,6.61,.62],[.51,8.07,.95],[4.84,9.10,.8],[6.7,9.54,.84],[9.47,7.69,.7],[7.34,4.7,.67],[9.3,4.45,.75]]) {
      add(x,y,() => tree(ctx,x,y,s,'#3d8d72'));
    }
    for (let i=0; i<12; i++) {
      const x = 1.17 + (i%4)*.65, y = 8.45 + Math.floor(i/4)*.43;
      add(x,y,() => {
        if (active('park')) tree(ctx,x,y,.45+progress.park*.65,i%3 ? '#238369' : '#4a9564');
        else if (i%4===0) tree(ctx,x,y,.32,'#749d6f');
      });
    }
    for (const [x,y,s,phase] of [[5.8,.88,.53,.6],[7.1,1.2,.64,1.8],[8.6,1.43,.76,2.7]]) {
      if (!active('wind')) continue;
      add(x,y,() => {
        const [px,py] = project(x,y);
        oval(ctx,px+10,py+2,17,4,'#27554943');
        turbine(ctx,px,py-84*s,s,phase+(still ? 0 : seconds*1.45));
      });
    }
    if (active('capture')) add(9.57,7.86,() => {
      block(ctx,8.68,7.63,.35,.33,0,18,blockColors.mint);
      block(ctx,9.09,7.72,.27,.27,0,25,blockColors.white);
      path(ctx,[project(8.95,7.72,14),project(9.19,7.82,14),project(9.19,7.82,23)],null,'#bff3db',3);
    });
    const bus = still ? 5.7 : .8 + ((seconds*.76+5) % 8.1);
    add(bus,5.5,() => {
      const x=bus, y=5.26;
      block(ctx,x,y,.68,.35,0,0,['#25373c55']);
      block(ctx,x,y,.68,.35,2,10,active('bus') ? ['#cdf4c7','#258378','#63bfa9'] : ['#ffe3a7','#bf754d','#e7a36a']);
      path(ctx,[project(x+.08,y+.35,9),project(x+.59,y+.35,9)],null,'#23475b',3);
      path(ctx,[project(x+.68,y+.06,10),project(x+.68,y+.30,10)],null,'#23475b',3);
      if (active('bus')) {
        path(ctx,[[.37,8],[.23,5],[.35,5],[.31,2],[.50,6],[.39,6]].map(([u,z])=>project(x+u,y+.36,z)),'#fff1b3');
      }
    });
    features.sort((a,b) => a.depth-b.depth).forEach(feature => feature.draw());
    const [sx,sy] = project(8.38,6.15,47);
    for (let i=0;i<6;i++) {
      const drift = still ? i/6 : (seconds*.22+i/6)%1;
      ctx.globalAlpha = (1-drift)*.58;
      oval(ctx,sx+drift*53,sy-drift*44,3+drift*13,2+drift*9,'#718988');
      ctx.globalAlpha = 1;
    }
    if (highlighted) {
      const [x,y] = project(...projectSites[highlighted]);
      const radius = still ? 16 : 16 + 2 * Math.sin(seconds * 4);
      ctx.beginPath();
      ctx.arc(x,y,radius,0,Math.PI * 2);
      ctx.strokeStyle = '#20444b'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = '#ffe5a5'; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  function arrow(ctx, points, color, width) {
    path(ctx,points,null,color,width);
    const [x,y] = points.at(-1), [px,py] = points.at(-2);
    const angle = Math.atan2(y-py,x-px);
    path(ctx,[[x,y],[x-12*Math.cos(angle-.46),y-12*Math.sin(angle-.46)],[x-12*Math.cos(angle+.46),y-12*Math.sin(angle+.46)]],color);
  }

  function heat(ctx, level, seconds, still) {
    ctx.fillStyle = gradient(ctx,0,0,0,282,['#112a43','#1e5263','#7caa94']); ctx.fillRect(0,0,480,282);
    for (let i=0;i<34;i++) oval(ctx,(i*61+8)%480,(i*41+5)%118,1.1,1.1,'#d3f3ea77');
    ctx.fillStyle = gradient(ctx,0,79,0,207,['#71dad400','#71dad44a','#71dad400']); ctx.fillRect(0,79,480,128);
    oval(ctx,75,57,27,27,'#ffe099');
    oval(ctx,75,57,36,36,'#ffe09935');
    path(ctx,[[0,223],[82,215],[135,229],[199,201],[254,220],[304,209],[369,226],[434,207],[480,215],[480,282],[0,282]],'#386c68');
    path(ctx,[[0,244],[78,222],[132,238],[195,222],[258,241],[315,222],[370,239],[429,224],[480,234],[480,282],[0,282]],'#234e52');
    arrow(ctx,[[87,84],[123,145],[160,215]],'#ffdd8b',3);
    arrow(ctx,[[105,75],[146,139],[190,202]],'#ffdd8b',3);
    const gasDots = 5 + level * 4;
    for (let i=0;i<gasDots;i++) {
      const x=27+(i*83)%417, y=109+(i*31)%51;
      oval(ctx,x,y,4.7,4.7,'#a9ddd0cc');
      oval(ctx,x-6,y+2,2.9,2.9,'#ffd1a9cc'); oval(ctx,x+6,y-2,2.9,2.9,'#ffd1a9cc');
    }
    for (let i=0;i<4;i++) {
      const absorbed = i <= level;
      const x0 = 220+i*54;
      const wave = (x,y,dx,dy) => Array.from({length:49},(_,j) => {
        const t=j/48;
        return [x+dx*t+Math.sin(t*Math.PI*8)*3.4,y+dy*t];
      });
      const rising = wave(x0,215,absorbed ? -10 : 14,absorbed ? -76 : -181);
      arrow(ctx,rising,'#ffb08a',2.7);
      let paths = [rising];
      if (absorbed) {
        const [hitX,hitY] = rising.at(-1);
        oval(ctx,hitX,hitY,6,6,'#b7eee0');
        const down = wave(hitX+8,hitY+7,27,65);
        const sideways = wave(hitX+11,hitY-6,17,-37);
        arrow(ctx,down,'#ffb08a',2.7);
        arrow(ctx,sideways,'#ffb08a',1.8);
        paths = [rising,down,sideways];
      }
      paths.forEach((points,segment) => {
        const pulse = points[still ? 16 : Math.floor((seconds*.45+i*.2+segment*.49)%1*points.length)];
        oval(ctx,...pulse,4,4,'#fff2bb');
      });
    }
  }

  function bulb(ctx, x, y, power) {
    const glow = ctx.createRadialGradient(x,y,7,x,y,57);
    glow.addColorStop(0,`rgba(255,218,130,${.85*power})`); glow.addColorStop(1,'#ffdb8200');
    oval(ctx,x,y,57,57,glow);
    oval(ctx,x,y,18,18,power > .018 ? `rgba(255,224,143,${.25+.75*power})` : '#417072');
    path(ctx,[[x-7,y+15],[x+7,y+15],[x+6,y+28],[x-6,y+28]],'#a4bbb0');
    path(ctx,[[x-6,y+21],[x+6,y+21]],null,'#2d555a',2);
    path(ctx,[[x-5,y+1],[x-2,y+8],[x+2,y+8],[x+5,y+1]],null,'#fff3c0',1.5);
  }

  function solar(ctx, angle, clouds, power, seconds, still) {
    ctx.fillStyle = gradient(ctx,0,0,0,282,['#162f42','#1a5057']); ctx.fillRect(0,0,480,282);
    ctx.globalAlpha = 1-clouds*.005;
    oval(ctx,125,54,23,23,'#ffda86'); oval(ctx,125,54,32,32,'#ffda8640');
    ctx.globalAlpha = 1;
    if (clouds) { cloud(ctx,151,63,1.1,clouds/115); cloud(ctx,95,68,.83,clouds/125); }
    const a = angle*Math.PI/180, x = 151, y = 156;
    const coords = (u,v) => [x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
    const wire = [coords(62,10),[285,234],[381,234],[381,144]];
    path(ctx,[coords(-62,15),[52,237],[52,257],[403,257],[403,151],[390,144]],null,'#74a6a7',2);
    path(ctx,wire,null,'#b3e9dc',3);
    const rays = Math.round(6*Math.cos(a));
    for (let i=0;i<rays;i++) {
      const u = rays === 1 ? 0 : -57+i*110/(rays-1);
      const at=coords(u,-7), start=[at[0],80-(i%2)*10];
      if (start[1]>=at[1]-8) continue;
      ctx.globalAlpha = Math.max(.14,1-clouds/125);
      path(ctx,[start,at],null,'#ffd98f77',1.6);
      const phase=still ? .47 : (seconds*.88+i*.19)%1;
      oval(ctx,start[0]+(at[0]-start[0])*phase,start[1]+(at[1]-start[1])*phase,3.2,3.2,'#ffdf8c');
      ctx.globalAlpha = 1;
    }
    ctx.save(); ctx.translate(x,y); ctx.rotate(a);
    path(ctx,[[-69,2],[69,2],[78,15],[-62,15]],'#3e8593');
    path(ctx,[[-69,-7],[69,-7],[69,2],[-69,2]],'#79d9cf');
    path(ctx,[[-62,15],[78,15],[78,23],[-62,23]],'#21465e');
    for (let i=0;i<7;i++) {
      const u=-55+i*17;
      oval(ctx,u,8,2.5,2.5,'#73c6bd');
    }
    if (power>.018) {
      for (let i=0;i<3;i++) {
        const phase = still ? (i+1)/4 : (seconds*(.38+power*.24)+i/3)%1;
        oval(ctx,-63+phase*127,8,3,2.6,'#a6fff0');
      }
    }
    ctx.restore();
    const dots = Math.ceil(5*power);
    for (let i=0;i<dots;i++) {
      const phase=(still ? i/dots : (seconds*(.27+power*.32)+i/dots)%1)*3;
      const index=Math.min(2,Math.floor(phase)), rel=phase-index;
      const [a,b]=wire.slice(index,index+2);
      oval(ctx,a[0]+(b[0]-a[0])*rel,a[1]+(b[1]-a[1])*rel,3.4,3.4,'#9fffdf');
    }
    bulb(ctx,381,116,power);
  }

  function wind(ctx, speed, pitch, power, rotation, seconds, still) {
    ctx.fillStyle = gradient(ctx,0,0,0,282,['#182f43','#427b88','#6aa991']); ctx.fillRect(0,0,480,282);
    path(ctx,[[0,202],[53,159],[105,185],[163,154],[219,204],[281,176],[341,208],[411,175],[480,193],[480,282],[0,282]],'#416f73');
    path(ctx,[[0,227],[85,194],[171,227],[255,208],[327,230],[411,207],[480,219],[480,282],[0,282]],'#295a5d');
    for (let i=0;i<12;i++) {
      const phase=still ? 0 : seconds*speed*5;
      const x = (phase+i*79)%528-44, y=39+(i*31)%137;
      if (speed>0) path(ctx,[[x,y],[x+13+speed*1.14,y]],null,'#b4eee1a0',1.7);
      if (speed>0) oval(ctx,x+13+speed*1.14,y,2.3,2.3,'#d6f4e5');
    }
    path(ctx,[[211,110],[229,233],[371,233],[371,147]],null,'#b9e8d4',3);
    oval(ctx,212,235,47,9,'#183f486b');
    turbine(ctx,211,110,1.45,rotation,['#fbf5dc','#bcdbd3'],pitch);
    oval(ctx,228,110,5,5,power>.02 ? '#ffe0a0' : '#719996');
    bulb(ctx,371,119,power);
  }

  function timeline(ctx, values, index, color, baseline) {
    ctx.clearRect(0,0,480,155);
    const point=(value,i) => [16+i*22.4,139-value*1.02];
    const points=values.map(point);
    path(ctx,[point(0,0),point(0,20)],null,baseline+'75');
    path(ctx,[point(60,0),point(60,20)],null,baseline+'75');
    path(ctx,[[16,142],...points,[464,142]],baseline+'35');
    ctx.save(); ctx.setLineDash([7,6]);
    path(ctx,[point(100,0),point(100,20)],null,baseline,2);
    ctx.restore();
    path(ctx,points,null,color,3);
    const [x,y]=points[index];
    path(ctx,[[x,y],[x,142]],null,baseline,1);
    oval(ctx,x,y,6,6,color);
  }

  return {city,heat,solar,wind,timeline};
})();
