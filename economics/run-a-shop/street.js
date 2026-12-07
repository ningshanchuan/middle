/* The street is an original miniature. A cached backdrop leaves only walkers and steam to redraw. */
window.makeTeaStreet = (canvas, stage) => {
  const ctx = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  const bg = backdrop.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let scene, visitors = [], width = 570, ratio = 1, scale = 1;
  let frame = 0, last = 0, time = 1.6, burst = -10, paused = false, onScreen = true;
  const height = 390;
  const palette = ['#b95e50','#70619a','#358473','#d49851','#4e749d','#ad6c83'];
  const skins = ['#f5ccaa','#d99066','#875141','#e2ae81'];

  function box(c, x, y, w, h, r, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    c.fill();
  }
  function oval(c, x, y, rx, ry, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,2 * Math.PI);
    c.fill();
  }
  function shape(c, points, fill) {
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.closePath();
    c.fill();
  }
  function line(c, x1, y1, x2, y2, color, weight) {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.beginPath();
    c.moveTo(x1,y1);
    c.lineTo(x2,y2);
    c.stroke();
  }
  function drink(c, x, y, size, fruit = false) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    line(c,3,-7,6,-19,'#fff4cf',3.3);
    shape(c,[[-11,-8],[11,-8],[8,12],[-8,12]],fruit ? '#ef9882' : '#e3a965');
    oval(c,0,-8,11,2.4,'#fff3d7');
    oval(c,-4,7,1.8,1.8,'#553742');
    oval(c,1,9,1.7,1.7,'#553742');
    oval(c,5,5,1.6,1.6,'#553742');
    c.restore();
  }
  function tree(c, x, y, s, pink = false) {
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    oval(c,10,11,25,11,'#36324b27');
    box(c,-4,-6,8,26,3,'#784f4c');
    oval(c,0,-9,23,22,pink ? '#a85069' : '#3c7060');
    oval(c,-6,-17,18,16,pink ? '#e99599' : '#79a77d');
    oval(c,6,-20,12,12,pink ? '#f4b2a5' : '#a0bc82');
    oval(c,-12,-12,3,2,pink ? '#ffd4b9' : '#d1d79b');
    c.restore();
  }
  function kiosk(c, x, y, s, rival = false) {
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    const top = rival ? '#826592' : '#43897a';
    const trim = rival ? '#4e395e' : '#285b55';
    oval(c,11,101,118,20,'#382c462f');
    box(c,-107,15,209,89,9,'#b87d60');
    box(c,-107,15,196,81,8,'#ffe7bb');
    shape(c,[[89,16],[112,-8],[112,80],[89,97]],'#d29476');
    box(c,-83,33,148,45,7,trim);
    box(c,-78,38,138,27,5,rival ? '#6d4d75' : '#38514e');
    if (!rival) {
      // The barista, cups and jars peek out under the awning.
      oval(c,-19,54,16,12,'#ed926e');
      oval(c,-19,44,8,8,'#edbc90');
      oval(c,-21,40,8,4,'#503842');
      for (let i = 0; i < 4; i++) box(c,12 + i * 10,47,7,16,2,i % 2 ? '#e6a363' : '#f8dca1');
      box(c,-71,52,19,12,2,'#9bcbb2');
    }
    box(c,-87,68,153,8,3,'#e6af7a');
    box(c,-83,77,145,11,3,'#bf805e');
    shape(c,[[-112,17],[-88,-28],[116,-28],[95,17]],top);
    shape(c,[[95,17],[116,-28],[121,-20],[105,23],[95,23]],trim);
    for (let stripe = 0; stripe < 9; stripe++) {
      const a = -112 + stripe * 23;
      shape(c,[[a,17],[a+24,-28],[a+35,-28],[a+11,17]],stripe % 2 ? '#ffffff26' : '#ffffff48');
      box(c,a,16,23,14,[0,0,5,5],stripe % 2 ? trim : top);
    }
    oval(c,2,-2,31,27,rival ? '#f7c8d5' : '#ffe6a6');
    oval(c,2,-3,25,21,trim);
    drink(c,2,-1,1.12,rival || scene.menu === 'fruit');
    if (!rival && scene.ads) {
      shape(c,[[109,67],[126,64],[132,99],[109,99]],'#543c4b');
      box(c,112,68,16,21,2,'#fff1ce');
      drink(c,120,78,.44,true);
    }
    c.restore();
  }
  function paintBackdrop() {
    bg.setTransform(ratio * scale,0,0,ratio * scale,0,0);
    const dusk = scene.dark;
    const rain = scene.weather === 'rain';
    const grass = dusk ? '#394d58' : rain ? '#91a99a' : '#a7bd88';
    const paving = dusk ? '#665565' : rain ? '#b4a39b' : '#edc39d';
    const road = dusk ? '#3d3b55' : rain ? '#777c8c' : '#91839a';
    const mid = width / 2;
    bg.fillStyle = grass;
    bg.fillRect(0,0,width,height);
    shape(bg,[[0,30],[width,8],[width,322],[0,335]],paving);
    for (let x = mid % 42 - 42; x < width; x += 42) {
      for (let y = 40; y < 226; y += 25) {
        box(bg,x + (y % 50 ? 11 : 0),y,39,22,2,dusk ? '#9372872b' : '#fff3d437');
      }
    }
    box(bg,0,230,width,13,0,dusk ? '#a08383' : '#fff0c8');
    box(bg,0,242,width,74,0,road);
    box(bg,0,314,width,10,0,dusk ? '#a08383' : '#fbe3ba');
    box(bg,0,325,width,38,0,paving);
    for (let x = -5; x < width; x += 44) box(bg,x,278,23,2,1,dusk ? '#9b8ca5' : '#e4d4be');
    const cross = scene.location === 'park' ? mid + 80 : mid - 146;
    for (let y = 247; y < 309; y += 11) box(bg,cross,y,35,5,1,dusk ? '#aa98a7' : '#f5e1ca');

    // The shapes beyond the window change with the stall's neighborhood.
    if (scene.location === 'station') {
      box(bg,mid-270,68,110,68,10,dusk ? '#55566e' : '#c28e78');
      box(bg,mid-279,60,126,32,8,dusk ? '#847396' : '#c37270');
      for (let i = 0; i < 3; i++) box(bg,mid-255 + 26*i,102,15,26,4,'#f6ca90');
    } else if (scene.location === 'market') {
      for (let i = 0; i < 3; i++) {
        box(bg,mid-264 + i*34,87,27,53,5,'#ae7168');
        box(bg,mid-269 + i*34,84,37,21,4,i % 2 ? '#c77b91' : '#f0b77b');
      }
    } else {
      oval(bg,mid-208,101,59,40,dusk ? '#517979' : '#77b7b0');
      oval(bg,mid-221,93,29,3,dusk ? '#6c9290' : '#b7d7bf');
      tree(bg,mid-166,134,.85);
    }
    tree(bg,mid-177,52,.88,true);
    tree(bg,mid+179,110,1.28,true);
    tree(bg,mid+231,154,.88);
    tree(bg,mid-211,194,.92);
    tree(bg,mid-127,357,1.05);
    tree(bg,mid+201,373,1.3,true);
    tree(bg,mid-277,351,1.24,true);
    if (scene.rival) kiosk(bg,mid+77,322,.61,true);
    else {
      box(bg,mid+30,340,100,18,6,dusk ? '#495963' : '#a8b58a');
      box(bg,mid+44,338,50,7,3,dusk ? '#a48692' : '#b7816b');
      tree(bg,mid+115,342,.64);
    }
    kiosk(bg,mid,69,1.12);
    if (scene.weather === 'fair') {
      line(bg,mid-188,49,mid+176,67,'#674e51',1.5);
      for (let i = 0; i < 14; i++) {
        const x = mid-184 + i*26;
        const y = 49 + i*1.3;
        shape(bg,[[x,y],[x+13,y+1],[x+6,y+13]],palette[i % palette.length]);
      }
    }
    const light = bg.createLinearGradient(0,0,width,height);
    light.addColorStop(0,dusk ? '#f9bda322' : '#ffe7b146');
    light.addColorStop(.54,'#ffffff00');
    light.addColorStop(1,dusk ? '#161f43a0' : rain ? '#44537355' : '#6d4d6d27');
    bg.fillStyle = light;
    bg.fillRect(0,0,width,height);
  }

  function person(c, x, y, i, sold, pace) {
    oval(c,x,y+3,10,4,'#40273633');
    const stride = Math.sin(pace * 11) * 2.5;
    line(c,x-3,y-5,x-4,y+stride,'#4c3a4b',3.5);
    line(c,x+3,y-5,x+4,y-stride,'#4c3a4b',3.5);
    box(c,x-8,y-21,16,16,5,palette[i % palette.length]);
    oval(c,x,y-23,6,6,skins[i % skins.length]);
    oval(c,x-1,y-27,5,3,'#4c3542');
    if (scene.weather === 'rain' && !sold) {
      oval(c,x,y-30,11,5,palette[(i+2) % palette.length]);
      line(c,x,y-35,x,y-18,'#f5dcca',1);
    }
    if (sold) {
      drink(c,x+10,y-14,.45,i % 3 === 2 || scene.menu === 'fruit');
      oval(c,x+8,y-13,2.4,2.4,skins[i % skins.length]);
    }
  }

  function render() {
    ctx.setTransform(1,0,0,1,0,0);
    ctx.drawImage(backdrop,0,0);
    ctx.setTransform(ratio*scale,0,0,ratio*scale,0,0);
    const mid = width/2;
    const sample = visitors;
    for (let i = 0; i < sample.length; i++) {
      const p = ((time * (.080 + i % 3 * .009) + i / sample.length) % 1 + 1) % 1;
      const visitor = sample[i];
      const dir = i % 2 ? -1 : 1;
      const foot = 213 + (i % 3) * 5;
      if (visitor) {
        const approach = Math.min(p / .44, 1);
        const leave = Math.max(0,(p - .57) / .43);
        const windowX = mid + (i % 3 - 1) * 22;
        const span = mid + 27;
        const x = windowX + dir * (leave * span - (1-approach) * span);
        const turnProgress = Math.max(0,1-Math.max(.44-p,p-.57,0)/.17);
        const turn = turnProgress*turnProgress*(3-2*turnProgress);
        const y = foot - 28*turn;
        const served = visitor === 'served';
        person(ctx,x,y,i,served && p >= .55,time+i);
        if (served && p >= .47 && p < .55) {
          // Carry the cup from the lit counter to the customer's hand.
          const t = (p - .47) / .08;
          const eased = t*t*(3-2*t);
          const wave = Math.sin(Math.PI*t);
          const cupX = windowX + 10*eased;
          const cupY = 148 + (y - 162)*eased - 13*wave;
          oval(ctx,cupX,cupY,10+8*wave,10+8*wave,`rgba(255,222,141,${.18+.22*wave})`);
          drink(ctx,cupX,cupY,.45+.36*wave,scene.menu === 'fruit' || (scene.menu === 'both' && i % 3 === 2));
        }
      } else {
        person(ctx,mid+(p-.5)*(width+54)*dir,foot,i,false,time+i);
      }
    }
    for (let j = 0; j < 6; j++) {
      const p = (time*.43 + j/6) % 1;
      oval(ctx,mid+12 + Math.sin(p*5+j)*9,118-p*39,2.8+p*3,2+p*3,`rgba(255,240,199,${.46*(1-p)})`);
    }
    if (scene.weather === 'rain') {
      for (let i = 0; i < 34; i++) {
        const y = (i*37 + time*112) % height;
        const x = (i*59 - y*.25 + width) % width;
        line(ctx,x,y,x-2,y+8,'#fffaed6a',1);
      }
    }
    const age = time - burst;
    if (age < 1.15) {
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        const distance = 9 + 60 * (1 - (1 - age/1.15)**3);
        oval(ctx,mid + Math.cos(angle)*distance,149+Math.sin(angle)*distance,3.4-age*2,3.4-age*2,i%2 ? '#fff1c3' : '#e38b87');
      }
    }
  }
  const running = () => !paused && !reduced.matches && onScreen && !document.hidden;
  function animate(now) {
    frame = 0;
    if (!running() || !scene) return;
    if (last) time += Math.min(now-last,44)/1000;
    last = now;
    render();
    frame = requestAnimationFrame(animate);
  }
  function schedule() {
    if (!running()) {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    } else if (scene && !frame) {
      frame = requestAnimationFrame(animate);
    }
  }
  function resize() {
    if (!scene) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    ratio = Math.min(2,window.devicePixelRatio || 1);
    scale = bounds.height/height;
    width = bounds.width/scale;
    canvas.width = backdrop.width = Math.round(bounds.width*ratio);
    canvas.height = backdrop.height = Math.round(bounds.height*ratio);
    paintBackdrop();
    render();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    schedule();
  }).observe(stage);
  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);

  return {
    update(next) {
      const repaint = !scene || ['location','menu','ads','rival','weather','dark'].some(key => scene[key] !== next[key]);
      scene = next;
      const people = Math.min(13, Math.max(5,Math.round(scene.traffic/5)));
      const interested = Math.round(people*scene.demand/scene.traffic);
      const served = Math.round(people*scene.sold/scene.traffic);
      let stop = 0;
      visitors = Array.from({length:people},(_, i) => {
        if (Math.floor((i+1)*interested/people) === Math.floor(i*interested/people)) return null;
        stop++;
        return Math.floor(stop*served/interested) > Math.floor((stop-1)*served/interested) ? 'served' : 'unfilled';
      });
      if (repaint) resize();
      else render();
      schedule();
    },
    pause(value) { paused = value; schedule(); },
    served() { if (running()) burst = time; }
  };
};
