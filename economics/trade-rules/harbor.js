/* The harbor is drawn in CSS pixels. Its model values and readable labels are in the DOM. */
window.TradeHarbor = function (canvas) {
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0;
  let height = 0;
  let sky;
  let sea;
  let visible = true;
  let paused = motion.matches;
  let frame = 0;
  let previous = 0;
  let clock = 2.1;
  let crates = 6;
  let targetCrates = crates;
  let duty = 0;
  const cargoColors = ['#ffd080','#7ed7c6','#f99886','#a9c9e3'];

  function shape(fill, points) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fill();
  }

  function rect(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }

  function oval(x, y, rx, ry, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function line(points, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  }

  function box(x, y, color) {
    rect(x,y,13,10,color);
    rect(x,y,13,2,'#fff4d65b');
    line([[x+2,y+2],[x+2,y+9],[x+11,y+9]], '#152c4d64');
    line([[x+7,y+2],[x+7,y+8]], '#152c4d50');
  }

  function building(x, y, type) {
    ctx.save();
    ctx.translate(x,y);
    if (type === 'shop') {
      rect(-45,-47,83,49,'#dba981');
      rect(-45,-47,5,49,'#b77e65');
      shape('#c86a63',[[-51,-47],[-35,-67],[23,-67],[44,-47]]);
      line([[-49,-47],[43,-47]],'#ffc898',2);
      rect(-11,-32,19,34,'#593d4c');
      rect(-36,-29,18,12,'#ffe5ac');
      rect(15,-29,16,12,'#ffe5ac');
      for(let i=0;i<8;i++) rect(-45+i*10,-43,10,7,i%2 ? '#ffc7a5' : '#f57868');
      rect(21,-17,4,5,'#dc6f62');
    } else {
      const small = type === 'local';
      const side = small ? '#63889a' : '#5ab0a5';
      const face = small ? '#92adab' : '#90c7ae';
      rect(-16,-98,13,61,small ? '#567282' : '#367e84');
      rect(-19,-99,19,6,small ? '#aac1b6' : '#79bcb3');
      for(let i=0;i<3;i++){
        const t=(clock*.28+i/3)%1;
        oval(-9+t*22,-105-t*21,4+t*8,2+t*4,`rgba(202,228,217,${(1-t)*.19})`);
      }
      rect(-49,-47,96,49,face);
      rect(-49,-47,15,49,side);
      shape(side,[[-50,-48],[-31,-67],[-31,-49],[-10,-67],[-10,-49],[12,-67],[12,-49],[34,-67],[49,-48]]);
      line([[-49,-47],[48,-47]],'#d2e4bd',2);
      for(let i=0;i<3;i++) {
        rect(-26+i*20,-34,14,13,'#254e55');
        rect(-24+i*20,-32,10,9,'#f3cb8e');
        rect(-20+i*20,-32,1,9,'#789a90');
      }
      rect(8,-13,39,15,'#315260');
      line([[12,-9],[43,-9]],'#6f9099');
      box(-43,-7,'#e2996d');
    }
    ctx.restore();
  }

  function island(x, y, side, scale) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale * side,scale);
    oval(-29,21,122,32,'#071f32a0');
    shape('#37636b',[[-230,1],[-97,-14],[-69,-31],[20,-26],[74,-15],[95,5],[54,28],[-230,30]]);
    shape('#6b9b85',[[-230,-7],[-92,-18],[-67,-34],[21,-29],[75,-16],[97,2],[52,17],[-230,19]]);
    shape('#73af98',[[-223,-10],[-90,-21],[-66,-34],[19,-29],[73,-16],[49,-5],[-223,8]]);
    rect(32,0,79,9,'#db9c6f');
    rect(31,9,80,6,'#956755');
    for(let i=0;i<5;i++){
      rect(37+i*16,14,4,16-i,'#563f4a');
      line([[39+i*16,1],[39+i*16,8]],'#f8c88f');
    }
    shape('#27636b',[[-60,-23],[-50,-56],[-39,-23]]);
    shape('#21515a',[[-75,-21],[-65,-49],[-54,-21]]);
    ctx.scale(side,1);
    if (side === 1) {
      building(-5,-13,'factory');
      ctx.save();
      ctx.translate(61,0);
      line([[0,2],[0,-49],[41,-49]],'#efbc79',4);
      line([[3,-48],[16,-54],[39,-49],[3,-29],[3,-49]],'#de9f6c',1.5);
      line([[36,-47],[36,-22],[33,-18]],'#ffcc8a',1.3);
      box(28,-16,'#eb9c7f');
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(45,-22);
      ctx.scale(.71,.71);
      building(0,0,'local');
      ctx.restore();
      building(-7,-11,'shop');
    }
    ctx.restore();
  }

  function tower(x, y, scale) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    oval(0,17,35,12,'#1b4859');
    shape('#738f83',[[-28,6],[-17,-5],[17,-5],[31,5],[20,14],[-20,15]]);
    rect(-15,-54,30,61,'#e6b38d');
    rect(4,-54,11,61,'#b27869');
    rect(-15,-44,30,8,'#a96e66');
    rect(-9,-63,18,13,'#fff0a5');
    shape('#de806e',[[-18,-64],[0,-75],[18,-64]]);
    rect(-5,-23,10,30,'#305464');
    oval(0,-57,2.5,2.5,'#fffce1');
    ctx.restore();
  }

  function ship(x, y, scale, freight, alpha) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    ctx.globalAlpha = alpha;
    for(let i=0;i<4;i++){
      const offset = Math.sin(clock*3+i) * 5;
      line([[-95+offset-i*5,6+i*4],[-43-i*5,6+i*5]], '#a4e3de77', 1.4);
    }
    shape('#122840',[[-45,-2],[55,-2],[43,13],[-33,13]]);
    shape('#f28a76',[[-44,-6],[58,-6],[49,3],[-38,3]]);
    line([[-39,-5],[53,-5]],'#ffe1a2',1.8);
    rect(-33,-23,17,17,'#f6d7a0');
    rect(-31,-22,13,5,'#2d6977');
    rect(-28,-31,5,8,'#f5f1c0');
    line([[-24,-33],[-24,-24]],'#e3d7a8',1.5);
    for(let i=0;i<freight;i++) {
      ctx.globalAlpha = alpha * Math.min(1, freight - i);
      box(-12+i%4*14,-16-Math.floor(i/4)*10,cargoColors[i%4]);
    }
    ctx.restore();
  }

  function landscape() {
    rect(0,0,width,height,sky);
    const base = height*.48;
    const sunX = width*.72;
    const sunY = height*.23;
    const radius = height*.106;
    oval(sunX,sunY,radius*2.05,radius*2.05,'#ffaa7720');
    oval(sunX,sunY,radius*1.4,radius*1.4,'#ffbf7a29');
    oval(sunX,sunY,radius,radius,'#ffc489');
    shape('#2e5b65',[[0,base],[width*.1,base-14],[width*.22,base-35],[width*.32,base-17],[width*.43,base-23],[width*.57,base-5],[width*.68,base-18],[width*.78,base-9],[width*.88,base-25],[width,base-11],[width,base+24],[0,base+24]]);
    rect(0,base,width,height-base,sea);
    for(let i=0;i<54;i++){
      const d=(i*29%59)/59;
      const y=base+d*d*(height-base);
      const x=(((i*83%101)/101)*width+Math.sin(clock*.9+i)*7);
      line([[x,y],[x+8+d*34,y]],i%3 ? '#b3e7d72d' : '#fcce8a6e');
    }
    for(let i=0;i<12;i++){
      const spread = Math.sin(i*2.6)*i*2.5;
      const y=base+3+i*3.2;
      oval(sunX+spread,y,7+i*.7,.8,'#f7c68c63');
    }
    const s = Math.max(.58,Math.min(1.25,width/680));
    island(width*.16,height*.63,1,s);
    island(width*.84,height*.63,-1,s);
    tower(width*.5,height*.61,s*.9);
    return s;
  }

  function draw() {
    if (!width || !height || !ctx) return;
    const s = landscape();
    const y = height*.78;
    for(let i=0;i<2;i++){
      const phase = (clock/9+i*.5)%1;
      const x = width*(.18+phase*.64);
      const alpha = Math.min(1,phase*12,(1-phase)*12);
      ship(x,y+i*9+Math.sin(clock*2.2+i)*2,s*(i ? .75 : 1),crates,alpha);
      const ping = paused ? 1 : Math.max(0,1-Math.abs(phase-.53)*16);
      if (duty && ping) {
        ctx.globalAlpha = ping;
        const coinX = width*.5+17*s;
        const coinY = y-32*s-ping*11;
        oval(coinX,coinY,12*s,12*s,'#ffbd6c39');
        oval(coinX,coinY,6*s,6*s,'#ffe1a4');
        oval(coinX,coinY,3.2*s,3.2*s,'#d78b5d');
        ctx.globalAlpha = 1;
      }
    }
  }

  function tick(now) {
    frame = 0;
    const dt = previous ? Math.min(.04,(now-previous)/1000) : 0;
    clock += dt;
    crates += (targetCrates - crates) * (1 - Math.exp(-dt * 15));
    if (Math.abs(crates - targetCrates) < .01) crates = targetCrates;
    previous = now;
    draw();
    if (visible && !paused) frame = requestAnimationFrame(tick);
  }

  function updateLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (visible && !paused) frame = requestAnimationFrame(tick);
    else { crates = targetCrates; draw(); }
  }

  new ResizeObserver(() => {
    if (!ctx) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(width*scale);
    canvas.height = Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    sky = ctx.createLinearGradient(0,0,0,height*.65);
    sky.addColorStop(0,'#102e40');
    sky.addColorStop(.65,'#315e6b');
    sky.addColorStop(1,'#a08978');
    sea = ctx.createLinearGradient(0,height*.48,0,height);
    sea.addColorStop(0,'#35707a');
    sea.addColorStop(.55,'#235366');
    sea.addColorStop(1,'#112e40');
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateLoop();
  }).observe(canvas);

  return {
    setModel(imports, rate) {
      targetCrates = Math.ceil(imports / 10);
      if (paused || !visible) crates = targetCrates;
      duty = rate;
      draw();
    },
    setPaused(value) { paused = value; updateLoop(); },
    get paused() { return paused; },
    motion
  };
};
