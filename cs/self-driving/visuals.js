/* Original, schematic artwork shared by the sensor and detector views. */
window.DriveViews = (() => {
  const W = 768, H = 480;
  const palette = { amber:'#ffcb78', mint:'#a3f2cc', sky:'#163844' };

  function polygon(ctx, points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fill();
  }
  function line(ctx, points, color, width = 2) {
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function round(ctx, x, y, w, h, radius, fill) {
    ctx.beginPath(); ctx.roundRect(x,y,w,h,radius); ctx.fillStyle = fill; ctx.fill();
  }
  function oval(ctx,x,y,rx,ry,fill,stroke,width = 2) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function gradient(ctx, start, end, top, bottom) {
    const g = ctx.createLinearGradient(0,start,0,end);
    g.addColorStop(0,top); g.addColorStop(1,bottom);
    return g;
  }
  function tree(ctx,x,y,k = 1, warm = false) {
    ctx.save(); ctx.translate(x,y); ctx.scale(k,k);
    oval(ctx,5,4,35,8,'#2039343d');
    round(ctx,-2,-70,5,72,2,'#4b5043');
    oval(ctx,1,-62,26,34,warm ? '#d09a5d' : '#477368');
    oval(ctx,-13,-63,21,22,warm ? '#b47d51' : '#35655b');
    oval(ctx,9,-73,20,24,warm ? '#e2ad66' : '#5d8c73');
    ctx.restore();
  }
  function building(ctx, x, y, w, h, depth, wall, side, dark) {
    polygon(ctx,[[x+w,y],[x+w+depth,y+depth*.58],[x+w+depth,y+h-depth*.1],[x+w,y+h]],side);
    ctx.fillStyle = wall; ctx.fillRect(x,y,w,h);
    ctx.fillStyle = dark ? '#e6b781' : '#e6b894';
    ctx.fillRect(x,y,w,4);
    for (let yy=y+19; yy<y+h-18; yy+=25) {
      for (let xx=x+9; xx<x+w-9; xx+=17) {
        ctx.fillStyle = dark && (xx+yy)%4 ? '#fadd94' : '#344c59';
        ctx.fillRect(xx,yy,8,12);
        ctx.fillStyle = '#bcc9a86e'; ctx.fillRect(xx,yy,2,12);
      }
    }
  }
  function bike(ctx,x,y,k) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    ctx.lineCap = 'round';ctx.lineJoin = 'round';
    oval(ctx,0,3,42,7,'#1b313b5c');
    oval(ctx,-25,-14,16,16,null,'#222e39',4);
    oval(ctx,24,-14,16,16,null,'#222e39',4);
    oval(ctx,-25,-14,13,13,null,'#d3dad0',1);
    oval(ctx,24,-14,13,13,null,'#d3dad0',1);
    line(ctx,[[-25,-14],[-12,-37],[2,-14],[-25,-14]],'#f2b261',4);
    line(ctx,[[-12,-37],[17,-37],[2,-14],[24,-14],[16,-46],[23,-46]],'#f2b261',4);
    line(ctx,[[-17,-39],[-6,-39]],'#293844',5);
    line(ctx,[[-11,-45],[3,-32],[-6,-18]],'#e1ded2',7);
    line(ctx,[[-11,-45],[-13,-64],[1,-68],[13,-52],[22,-48]],'#f0a36c',7);
    line(ctx,[[-8,-64],[-12,-49]],'#ab675c',10);
    oval(ctx,0,-76,8,9,'#d79b78');
    oval(ctx,-1,-80,10,6,'#36756d');
    line(ctx,[[-4,-74],[6,-73]],'#40535d',2);
    ctx.restore();
  }
  function person(ctx,x,y,k,costume = false) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.lineCap='round';
    oval(ctx,0,1,23,6,'#1b313b54');
    line(ctx,[[-5,-33],[-9,-14],[-14,-2]],'#243845',8);
    line(ctx,[[6,-33],[12,-16],[13,-2]],'#293d49',8);
    line(ctx,[[-16,-2],[-10,-2]],'#ead3a2',5);
    line(ctx,[[11,-2],[18,-2]],'#ead3a2',5);
    line(ctx,[[-13,-61],[-19,-43]],'#986e6c',7);
    line(ctx,[[11,-58],[18,-49],[21,-58]],'#c68373',7);
    round(ctx,-14,-66,27,36,8,costume ? '#d29061' : '#398376');
    round(ctx,-9,-59,18,25,6,costume ? '#ffcf9e' : '#79b69f');
    if (costume) {
      oval(ctx,0,-77,17,15,'#d29061');
      oval(ctx,-12,-89,6,6,'#aa6254'); oval(ctx,12,-89,6,6,'#aa6254');
      oval(ctx,5,-73,6,4,'#f4bc8d'); oval(ctx,8,-73,2,2,'#352b35');
      oval(ctx,4,-80,2,2,'#322934');
    } else {
      oval(ctx,0,-76,9,12,'#bd8069'); oval(ctx,-2,-83,10,6,'#382e40');
    }
    ctx.restore();
  }
  function hatchback(ctx,x,y,k) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    oval(ctx,0,0,67,9,'#162f3f78');
    round(ctx,-53,-19,21,19,5,'#263843');round(ctx,33,-19,21,19,5,'#263843');
    polygon(ctx,[[-58,-31],[-39,-52],[-24,-59],[30,-59],[45,-49],[58,-29]],'#f7c88b');
    polygon(ctx,[[-39,-36],[-28,-52],[28,-52],[39,-36]],'#386578');
    polygon(ctx,[[-32,-40],[-22,-49],[12,-49],[-1,-41]],'#84aeb1');
    round(ctx,-62,-32,123,22,9,'#d58b69');
    round(ctx,-59,-30,118,11,5,'#ebad7e');
    round(ctx,-55,-25,23,7,3,'#ff7566');round(ctx,33,-25,21,7,3,'#ff7566');
    round(ctx,-16,-19,32,8,2,'#f6dabe');
    ctx.restore();
  }
  function sign(ctx,x,y,k,sticker = false) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    round(ctx,-3,-69,6,73,2,'#647b78');
    const octagon = [[-11,-92],[11,-92],[24,-79],[24,-58],[11,-45],[-11,-45],[-24,-58],[-24,-79]];
    polygon(ctx,octagon,'#ffecda');ctx.scale(.9,.96);
    polygon(ctx,octagon,'#b7434c');
    if (sticker) {
      round(ctx,-13,-76,18,17,2,'#e6b85c');round(ctx,2,-78,16,11,3,'#dabfa0');
      oval(ctx,10,-63,4,4,'#ffdea0');
    }
    ctx.restore();
  }
  function lamp(ctx,x,y,k,night) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    line(ctx,[[0,0],[0,-127],[7,-134],[27,-134]],'#38535a',4);
    if (night) {
      const light=ctx.createRadialGradient(24,-130,0,24,-130,52);
      light.addColorStop(0,'#ffda81b0');light.addColorStop(1,'#ffda8100');
      ctx.fillStyle=light;ctx.fillRect(-30,-183,108,106);
    }
    round(ctx,17,-135,18,5,3,night?'#ffe8a9':'#a9ab88');
    ctx.restore();
  }
  const objectArt = { person, bike, car:hatchback, sign };

  function camera(ctx, condition, target = null) {
    const night = condition === 'night';
    ctx.fillStyle = gradient(ctx,0,250,night?'#13263f':'#e2a084',night?'#45576a':'#f6d6a8');
    ctx.fillRect(0,0,W,H);
    oval(ctx,521,96,night?21:35,night?21:35,night?'#e9edf0':'#ffe2a0');
    oval(ctx,171,198,228,69,night?'#283f56':'#b29188');
    oval(ctx,602,211,231,85,night?'#30465c':'#b8a290');
    for (let i=0;i<17;i++) {
      const x=i*49-8,height=23+(i*31)%51;
      building(ctx,x,216-height,35,height,10,night?'#30485b':['#9d8d8d','#a7988d','#b4a492'][i%3],night?'#243e51':'#aa8e83',night);
    }
    ctx.fillStyle = gradient(ctx,214,H,night?'#455962':'#baa48c',night?'#243b43':'#a5ada0');
    ctx.fillRect(0,218,W,H-218);
    polygon(ctx,[[337,215],[432,215],[695,480],[61,480]],gradient(ctx,213,H,night?'#3d505b':'#7b8580',night?'#263b4d':'#566770'));
    polygon(ctx,[[335,215],[344,215],[77,480],[52,480]],night?'#5a676a':'#d5c4a4');
    polygon(ctx,[[429,215],[436,215],[716,480],[690,480]],night?'#5a676a':'#dfc8a4');
    for (let i=0;i<6;i++) {
      const y=223+i*i*9, w=1+i*.75;
      polygon(ctx,[[384-w,y],[384+w,y],[384+w*1.16,y+4+i*3],[384-w*1.16,y+4+i*3]],'#f5d38fbb');
    }
    for (let i=0;i<7;i++) {
      const x=218+i*49;
      polygon(ctx,[[x,353],[x+27,353],[x+30,365],[x-5,365]],night?'#b9c2c678':'#f7e4c3d9');
    }
    building(ctx,-20,53,96,215,43,night?'#224358':'#82636b',night?'#294a5d':'#a67977',night);
    building(ctx,125,105,63,132,40,night?'#274859':'#a97871',night?'#315465':'#c18e7b',night);
    building(ctx,682,60,100,209,-43,night?'#284758':'#8c766f',night?'#2b4b5e':'#ad8b7a',night);
    building(ctx,573,121,53,116,-18,night?'#2d4b5d':'#9e7770',night?'#375465':'#ba8c78',night);
    tree(ctx,107,340,1.6,true);tree(ctx,654,329,1.42,true);tree(ctx,205,256,.83);
    tree(ctx,574,255,.75);tree(ctx,256,234,.47);tree(ctx,516,232,.43);
    lamp(ctx,159,323,1.14,night);lamp(ctx,598,295,1,night);lamp(ctx,529,247,.54,night);
    if (target) {
      sign(ctx,622,336,.64);
      if (target.type !== 'car') hatchback(ctx,466,293,.53);
      if (target.type !== 'person') person(ctx,206,308,.6);
      if (target.type !== 'bike') bike(ctx,552,333,.5);
      objectArt[target.type](ctx,target.x,target.y,target.k,target.variant);
    } else {
      sign(ctx,602,326,.86); hatchback(ctx,459,300,.84); person(ctx,221,344,.96); bike(ctx,302,351,.87);
      // A small bit of the learner's vehicle anchors the first-person viewpoint.
      polygon(ctx,[[162,H],[247,443],[321,431],[476,429],[550,447],[611,H]],gradient(ctx,431,H,'#adc3bc','#355362'));
      line(ctx,[[244,450],[320,437],[479,435],[550,451]],'#d6dfbf',3);
    }
    if (condition === 'fog') {
      const haze=gradient(ctx,25,H,'#e5e9d9b3','#e8eee70a');
      haze.addColorStop(.65,'#e8eee7db');ctx.fillStyle=haze;ctx.fillRect(0,0,W,H);
      const bank=ctx.createRadialGradient(345,278,20,345,278,262);
      bank.addColorStop(0,'#f5f4df83');bank.addColorStop(1,'#f5f4df00');
      ctx.fillStyle=bank;ctx.fillRect(0,0,W,H);
    } else if (night) {
      ctx.fillStyle='#14273e45';ctx.fillRect(0,0,W,H);
      polygon(ctx,[[309,480],[354,313],[440,313],[531,480]],gradient(ctx,312,H,'#e6d8a000','#f6e5ad42'));
    }
  }

  // The same street as a small 3D scan: x = lateral, y = height, z = depth.
  const scan = [];
  function cloudBox(x,y,z,w,h,d,step,tone) {
    for (let yy=0;yy<=h;yy+=step) for (let xx=0;xx<=w;xx+=step) scan.push([x+xx,y+yy,z,tone]);
    for (let yy=0;yy<=h;yy+=step) for (let zz=step;zz<=d;zz+=step) scan.push([x+w,y+yy,z+zz,tone]);
    for (let xx=0;xx<=w;xx+=step) for (let zz=step;zz<=d;zz+=step) scan.push([x+xx,y+h,z+zz,tone]);
  }
  for (let z=2;z<39;z+=1.4) for (let x=-15;x<=15;x+=1.2) scan.push([x,0,z,0]);
  cloudBox(-16,0,13,6,8,8,.7,1);cloudBox(-13,0,26,5,7,7,.7,1);cloudBox(8,0,17,6,10,8,.7,1);
  cloudBox(7,0,31,5,7,7,.7,1);cloudBox(1.7,0,20,2.7,1.3,4.3,.25,2);
  cloudBox(2.1,1.25,20.5,2,.55,2.4,.25,2);
  cloudBox(-4.45,0,11.5,.55,1.85,.45,.17,2);cloudBox(6.3,0,15,.15,2.5,.15,.14,1);
  cloudBox(5.95,2.4,15,.85,.8,.12,.16,3);
  cloudBox(-2.7,.42,13.3,1.75,.12,.15,.12,3);cloudBox(-2.25,.75,13.3,.55,1.25,.38,.14,3);
  for (const x of [-2.65,-1.1]) for (let a=0;a<6.28;a+=.25) scan.push([x+Math.cos(a)*.34,.36+Math.sin(a)*.34,13.3,3]);

  function lidar(ctx, condition, angle, sweep) {
    ctx.fillStyle=gradient(ctx,0,H,'#0a142c','#0a2b33');ctx.fillRect(0,0,W,H);
    const halo=ctx.createRadialGradient(384,260,10,384,260,352);
    halo.addColorStop(0,'#2d737c57');halo.addColorStop(1,'#2d737c00');
    ctx.fillStyle=halo;ctx.fillRect(0,0,W,H);
    const a=angle*Math.PI/180, sin=Math.sin(a), cos=Math.cos(a);
    const project = (x,y,z) => {
      const px=x*cos+(z-17)*sin, pz=-x*sin+(z-17)*cos;
      const depth=37 + pz*.82 - y*.56, zoom=600/depth;
      return [384+px*zoom,270-(y*.82+pz*.56)*zoom,depth];
    };
    for (let x=-16;x<=16;x+=4) line(ctx,[project(x,0,1),project(x,0,40)],'#5bc2ba33',1);
    for (let z=1;z<=40;z+=4) line(ctx,[project(-16,0,z),project(16,0,z)],'#5bc2ba33',1);
    for (const edge of [-2.5,2.5]) {
      line(ctx,[project(edge,0,2),project(edge,0,38)],'#85edce5e',1.6);
    }
    const tones=['#4d9d9a','#7bc1e5','#adf5db','#ffdc97'];
    const nextScan=sweep==null ? -80 : 2+38*sweep;
    if (sweep!=null) {
      polygon(ctx,[project(-16,0,nextScan-3),project(16,0,nextScan-3),
        project(16,0,nextScan),project(-16,0,nextScan)],'#76ffdc23');
      line(ctx,[project(-16,0,nextScan),project(16,0,nextScan)],'#93ebd97d',1.5);
    }
    scan.forEach(([x,y,z,tone],i) => {
      if (condition==='fog' && (i%5===0 || (z>22 && i%4!==0))) return;
      const [sx,sy,depth]=project(x,y,z);
      const pulse=Math.max(0,1-Math.abs(z-nextScan)/3);
      const size=(tone>=2?3.5:1.4+20/depth)+pulse*1.5;
      ctx.globalAlpha=tone===0?.5+pulse*.5:.83+pulse*.17;
      ctx.fillStyle=tones[tone];ctx.fillRect(sx,sy,size,size);
    });
    ctx.globalAlpha=1;
    const base=project(0,0,2);
    polygon(ctx,[[base[0],base[1]-9],[base[0]+7,base[1]+6],[base[0]-7,base[1]+6]],'#eef8df');
  }

  function radar(ctx, condition) {
    ctx.fillStyle=gradient(ctx,0,H,'#0b2230','#132f39');ctx.fillRect(0,0,W,H);
    const x=384,y=409;
    ctx.lineWidth=1.5;
    ctx.strokeStyle='#75c2b16a';
    for (const radius of [70,140,210,280,350]) {
      ctx.beginPath();ctx.arc(x,y,radius,Math.PI,0);ctx.stroke();
    }
    [-60,-30,0,30,60].forEach(deg=>{
      const a=deg*Math.PI/180;
      line(ctx,[[x,y],[x+350*Math.sin(a),y-350*Math.cos(a)]],'#75c2b14a',1);
    });
    const beam=ctx.createLinearGradient(284,70,440,203);
    beam.addColorStop(0,'#49df9e05');beam.addColorStop(1,'#49df9e3e');
    polygon(ctx,[[x,y],[200,116],[381,63]],beam);
    const echoes=[[319,266,13,-21,3],[439,208,2,-36,4],[273,306,0,-13,2],[509,211,0,0,2],[401,127,0,0,3]];
    echoes.forEach(([xx,yy,vx,vy,r],i)=>{
      if (condition==='fog' && i===4) return;
      const color=i===0?palette.amber:palette.mint;
      oval(ctx,xx,yy,r*4.5,r*4.5,null,color+'5e',2);
      oval(ctx,xx,yy,r*2,r*2,color);
      if (i===0) oval(ctx,xx,yy,21,21,null,color,2.5);
      if (vx || vy) {
        const tip=[xx+vx,yy+vy], length=Math.hypot(vx,vy);
        const dx=vx/length, dy=vy/length;
        line(ctx,[[xx,yy],tip],color,3);
        polygon(ctx,[tip,[tip[0]-dx*8-dy*5,tip[1]-dy*8+dx*5],
          [tip[0]-dx*8+dy*5,tip[1]-dy*8-dx*5]],color);
      }
    });
    polygon(ctx,[[x,y-11],[x+11,y+8],[x-11,y+8]],'#eef8df');
  }

  function topCar(ctx,x,y,angle,color) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    oval(ctx,2,4,24,15,'#10232b72');
    [-15,9].forEach(xx=>{round(ctx,xx,-13,8,26,3,'#1e343a');});
    round(ctx,-23,-11,46,22,8,color);
    round(ctx,-11,-8,7,16,3,'#6a9193');round(ctx,8,-8,7,16,3,'#244653');
    round(ctx,-3,-7,10,14,3,'#edf7e387');
    round(ctx,19,-7,4,4,2,'#fff6cc');round(ctx,19,3,4,4,2,'#fff6cc');
    ctx.restore();
  }
  function smallActor(ctx,x,y,type,direction) {
    if (type==='car') { topCar(ctx,x,y,-Math.PI/2,'#e7ab80');return; }
    ctx.save();ctx.translate(x,y);
    oval(ctx,3,4,11,9,'#18323b84');
    if (type==='bike') {
      round(ctx,-4,-15,8,30,4,'#263c43');
      round(ctx,-2,-12,4,24,2,'#f8d58d');
      line(ctx,[[-8,direction*7],[8,direction*7]],'#f1c47f',3);
    } else { oval(ctx,-5,-5,4,7,'#f1c47f');oval(ctx,5,5,4,7,'#f1c47f'); }
    oval(ctx,0,0,8,8,'#ebaa72');oval(ctx,0,direction*2,4.2,4.2,'#fff0c0');
    ctx.restore();
  }
  function junction(ctx,frame) {
    const scale=25.6, px=n=>n*scale;
    const X=14, Y=10.5;
    const cx=px(X),cy=px(Y);
    ctx.fillStyle='#658579';ctx.fillRect(0,0,W,H);
    [
      [14,18,254,127,'#8aab94'],[482,20,272,125,'#a0ac87'],
      [13,356,250,109,'#98ab88'],[482,354,272,111,'#7b9e89']
    ].forEach(([x,y,w,h,color])=>round(ctx,x,y,w,h,13,color));
    const paving='#c6c6a8';
    round(ctx,0,154,W,194,12,paving);
    round(ctx,279,-10,158,H+20,10,paving);
    ctx.fillStyle='#4c6470';ctx.fillRect(0,168,W,166);ctx.fillRect(292,0,132,H);
    ctx.save();ctx.setLineDash([21,16]);
    line(ctx,[[0,224],[289,224]],'#f5cd83',2);line(ctx,[[426,224],[W,224]],'#f5cd83',2);
    ctx.restore();
    for (let i=0;i<5;i++) {
      round(ctx,307+i*22,176,11,27,2,'#eee0ba');
      round(ctx,307+i*22,303,11,25,2,'#eee0ba');
    }
    for (const [x,y,k,warm] of [[83,97,.8,false],[206,134,.66,true],[564,123,.73,true],[712,103,.9,false],[110,453,.71,true],[198,445,.6,false],[541,446,.7,false],[684,456,.72,true]]) {
      ctx.save();ctx.translate(x,y);ctx.scale(k,k);
      oval(ctx,5,9,39,24,'#315b535c');
      oval(ctx,-5,-4,29,24,warm?'#b89b68':'#4a7966');
      oval(ctx,8,5,24,19,warm?'#c9aa6b':'#568871');ctx.restore();
    }
    for (const [x,y] of [[148,65],[653,63],[78,392],[624,394]]) {
      round(ctx,x,y,52,31,6,'#5c8176');
      round(ctx,x,y-5,52,29,6,'#a5b69a');
      line(ctx,[[x+5,y+5],[x+47,y+5]],'#c1ccb0',3);
    }
    oval(ctx,cx,cy,24,24,'#ffe49f33','#ffe49f',2);
    line(ctx,[[cx-8,cy],[cx+8,cy]],'#ffe49f',2);
    line(ctx,[[cx,cy-8],[cx,cy+8]],'#ffe49f',2);
    if (frame.paths) {
      ctx.save();ctx.setLineDash([9,8]);
      line(ctx,[[px(frame.egoX),cy],[px(26),cy]],'#b0f4d0',3);
      line(ctx,[[cx,px(frame.actorY)],[cx,frame.direction>0?H:0]],'#ffdca5',3);
      ctx.restore();
    }
    if (frame.target && !frame.closest) {
      ctx.save();ctx.setLineDash([6,7]);
      const radius=px(frame.egoRadius+frame.target);
      oval(ctx,px(frame.egoX),cy,radius,radius,'#9ae3c51a','#b0f4d0',2.5);
      ctx.restore();
    }
    if (frame.closest) {
      const c=frame.closest;
      const a=px(c.egoX), b=px(c.actorY), r=px(frame.egoRadius), s=px(frame.actorRadius);
      if (c.gap>0) {
        const d=Math.hypot(cx-a,b-cy), dx=(cx-a)/d, dy=(b-cy)/d;
        line(ctx,[[a+r*dx,cy+r*dy],[cx-s*dx,b-s*dy]],'#fff2c0',4);
      }
      ctx.save();
      if (c.gap<=0) ctx.setLineDash([4,4]);
      oval(ctx,a,cy,r,r,null,'#fff2c0',3);
      oval(ctx,cx,b,s,s,null,'#ffe0ab',3);
      ctx.restore();
    }
    topCar(ctx,px(frame.egoX),cy,0,'#9ae3c5');
    smallActor(ctx,cx,px(frame.actorY),frame.type,frame.direction);
  }

  return { camera,lidar,radar,junction };
})();
