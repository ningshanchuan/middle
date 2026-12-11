(function () {
  const canvas = document.querySelector('#nightMarket');
  const ctx = canvas.getContext('2d');
  const worldWidth = 1000;
  const worldHeight = 370;
  const pins = [
    [document.querySelector('[data-street="gate"]'), 284, 195],
    [document.querySelector('[data-street="trade"]'), 470, 261],
    [document.querySelector('[data-street="bridge"]'), 708, 228]
  ];
  let width = 0;
  let height = 0;
  let backdrop;
  let backdropMood = -1;
  const noise = seed => {
    const v = Math.sin(seed * 91.345 + 23.721) * 43265.83;
    return v - Math.floor(v);
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  function fade(start, end, value) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }
  function tone(a, b, t) {
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  }
  function rect(x, y, w, h, fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  function dot(x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function path(draw, fill, stroke, weight = 1) {
    ctx.beginPath();
    draw(ctx);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  function polygon(points, fill, stroke, weight) {
    path(p => {
      p.moveTo(...points[0]);
      points.slice(1).forEach(pair => p.lineTo(...pair));
      p.closePath();
    }, fill, stroke, weight);
  }
  function line(x1, y1, x2, y2, color, weight) {
    path(p => { p.moveTo(x1, y1); p.lineTo(x2, y2); }, null, color, weight);
  }
  function glow(x, y, radius, strength) {
    const shine = ctx.createRadialGradient(x, y, 0, x, y, radius);
    shine.addColorStop(0, 'rgba(255,212,127,' + strength + ')');
    shine.addColorStop(.35, 'rgba(247,164,88,' + strength * .52 + ')');
    shine.addColorStop(1, 'rgba(247,164,88,0)');
    rect(x - radius, y - radius, radius * 2, radius * 2, shine);
  }
  function roof(x, y, w, h, shade, ridge = '#6b716b') {
    path(p => {
      p.moveTo(x, y + h - 5);
      p.quadraticCurveTo(x + w * .15, y + h, x + w * .34, y + 2);
      p.quadraticCurveTo(x + w * .5, y + 8, x + w * .66, y + 1);
      p.quadraticCurveTo(x + w * .84, y + h, x + w, y + h - 7);
      p.quadraticCurveTo(x + w * .95, y + h + 6, x + w * .5, y + h + 5);
      p.quadraticCurveTo(x + w * .05, y + h + 5, x, y + h - 5);
    }, shade, '#22292d', 1);
    path(p => {
      p.moveTo(x + 2, y + h - 5);
      p.quadraticCurveTo(x + w * .15, y + h, x + w * .34, y + 2);
      p.quadraticCurveTo(x + w * .5, y + 8, x + w * .66, y + 1);
      p.quadraticCurveTo(x + w * .84, y + h, x + w - 2, y + h - 7);
    }, null, ridge, 1.5);
    for (let i = 2; i < 11; i++) {
      const f = i / 12;
      line(x + w * (.34 + f * .32), y + 5, x + w * f, y + h + 3, '#a191772d');
    }
  }
  function house(x, y, w, h, wall, top) {
    rect(x + w * .12, y - h, w * .76, h, wall);
    rect(x + w * .18, y - h * .66, w * .64, h * .53, '#242e33');
    for (let i = 1; i <= 5; i++) rect(x + w * (.16 + i * .11), y - h * .68, 2, h * .57, wall);
    roof(x, y - h - w * .22, w, w * .22, top);
  }
  function tree(x, y, size, seed) {
    line(x, y, x + size * .12, y - size, '#263637', size * .035);
    for (let i = 0; i < 18; i++) {
      const tipX = x + (noise(seed + i * 3) - .48) * size * 1.23;
      const tipY = y - (noise(seed + i * 3 + 1) * .59 + .48) * size;
      path(p => {
        p.moveTo(x + size * .04, y - size * (.32 + noise(i + seed) * .37));
        p.quadraticCurveTo(tipX, y - size * .65, tipX, tipY);
      }, null, '#344143', 1 + size * .008);
      dot(tipX, tipY + 3, size * (.057 + noise(i + 9) * .058), size * .037, '#566351ac');
    }
  }
  const houses = Array.from({length:25}, (_, i) => [
    22 + i * 42 + noise(i + 20) * 20, 181 + noise(i + 52) * 29,
    42 + noise(i + 80) * 29, 15 + noise(i + 49) * 30
  ]);
  const stalls = [
    [345,240,62,29,'#a97053'], [398,277,76,33,'#aa664d'],
    [471,288,79,38,'#8d644d'], [536,267,66,30,'#a78c62'],
    [577,242,55,24,'#808668'], [618,251,48,23,'#8d634f']
  ];
  const walks = [
    [275,315,12,'#516967'], [333,332,15,'#ab725a'], [393,314,13,'#6f8271'],
    [440,335,15,'#927552'], [525,321,15,'#8b5b53'], [557,303,13,'#626e83'],
    [604,291,10,'#878062'], [653,230,10,'#7c5650'], [725,220,9,'#7b7765'],
    [764,233,10,'#758171'], [792,263,9,'#955c50'], [481,349,17,'#52696a']
  ];
  function hill(base, seed, color) {
    path(p => {
      p.moveTo(-20, base);
      for (let i = 0; i < 7; i++) {
        const x = i * 170 - 30;
        const rise = 5 + noise(seed + i) * 20;
        p.bezierCurveTo(x + 54, base - rise * .4, x + 86, base - rise * 1.6, x + 170, base - 5);
      }
      p.lineTo(1050, 212);
      p.lineTo(-20, 212);
      p.closePath();
    }, color);
  }
  function town(night) {
    const sky = ctx.createLinearGradient(0, 0, 0, 218);
    sky.addColorStop(0, tone([95,103,133], [13,24,46], night));
    sky.addColorStop(.55, tone([184,129,133], [38,54,83], night));
    sky.addColorStop(1, tone([247,181,126], [110,114,137], night));
    rect(0, 0, worldWidth, worldHeight, sky);
    for (let i = 0; i < 52; i++) {
      const x = noise(i + 70) * worldWidth;
      const y = 12 + noise(i + 301) * 134;
      dot(x, y, .42 + noise(i) * 1.1, .42 + noise(i) * 1.1, 'rgba(255,235,185,' + night * (.21 + noise(i + 1) * .52) + ')');
    }
    glow(748, 77, 82, .22 + night * .2);
    dot(748, 77, 21, 21, tone([255,210,158], [255,232,174], night));
    for (let i = 0; i < 4; i++) {
      const x = 80 + noise(i + 51) * 850;
      const y = 57 + noise(i + 35) * 78;
      path(p => {
        p.moveTo(x - 110, y + 9);
        p.quadraticCurveTo(x - 40, y - 12, x + 115, y + 3);
        p.quadraticCurveTo(x + 17, y + 5, x - 110, y + 9);
      }, tone([241,199,161], [66,83,108], night));
    }
    hill(150, 21, tone([152,125,116], [62,79,100], night));
    hill(170, 35, tone([119,112,111], [47,65,82], night));
    hill(184, 47, tone([94,101,102], [40,57,69], night));
    houses.forEach(([x, y, w, h], i) => {
      house(x, y, w, h, tone([122 + i % 4 * 6,108,93], [56,68,68], night), '#3b474b');
    });
    for (let i = 0; i < 4; i++) house(849 + i * 8, 179 - i * 18, 67 - i * 16, 16, '#635956', '#374249');
    const water = ctx.createLinearGradient(0, 170, 0, 370);
    water.addColorStop(0, tone([142,140,127], [72,95,109], night));
    water.addColorStop(.5, tone([105,125,124], [45,77,91], night));
    water.addColorStop(1, tone([52,89,92], [29,54,70], night));
    rect(0, 204, 1000, 166, water);
    path(p => {
      p.moveTo(0, 203); p.quadraticCurveTo(332, 192, 631, 217);
      p.quadraticCurveTo(848, 220, 1000, 202);
    }, null, '#b5aa826c', 2);
    path(p => {
      p.moveTo(0, 204); p.bezierCurveTo(263, 206, 462, 194, 583, 223);
      p.quadraticCurveTo(711, 242, 632, 282); p.bezierCurveTo(594, 308, 597, 337, 676, 370);
      p.lineTo(0, 370); p.closePath();
    }, tone([132,111,93], [78,77,73], night), '#c0a5836e', 2);
    path(p => {
      p.moveTo(0, 254); p.bezierCurveTo(172, 250, 364, 253, 540, 323);
      p.quadraticCurveTo(594, 342, 617, 370); p.lineTo(167, 370);
      p.quadraticCurveTo(89, 318, 0, 323); p.closePath();
    }, tone([163,129,100], [93,83,77], night));
    for (let i = 0; i < 235; i++) {
      const x = noise(i + 782) * 595;
      const y = 218 + noise(i + 951) * 152;
      line(x, y, x + 1 + noise(i + 193) * 12, y, i % 2 ? '#231e2d24' : '#e6c79128');
    }
    rect(0, 189, 230, 48, tone([105,98,87], [57,67,71], night));
    for (let i = 0; i < 6; i++) {
      rect(14 + i * 42, 183, 24, 7, '#64635e');
      line(0, 193 + i * 7, 238, 193 + i * 7, '#20273538');
    }
    polygon([[231,233],[240,171],[321,171],[341,238]], tone([145,113,90], [83,82,78], night), '#3f403a');
    path(p => {
      p.moveTo(263,233); p.lineTo(264,211); p.quadraticCurveTo(284,183,305,211);
      p.lineTo(307,235); p.closePath();
    }, '#222831', '#b2a17b6e', 2);
    house(223,177,120,40,tone([146,101,80],[93,71,66],night),'#354247');
    roof(238,108,91,24,'#354247','#a4937b');
    tree(176,241,93,58);
    tree(912,232,62,44);
    tree(950,226,77,83);
    tree(53,274,126,84);
  }
  function bridge() {
    const arch = (x, y, depth, fill, stroke, weight) => path(p => {
      p.moveTo(x, y); p.bezierCurveTo(x + 43, y - depth, x + 112, y - depth, x + 181, y + 3);
    }, fill, stroke, weight);
    arch(615,271,65,null,'#342c2c',13);
    arch(615,268,65,null,'#8c6c51',7);
    arch(615,264,65,null,'#d1a77a',1.6);
    arch(615,254,65,null,'#a78969',2);
    for (let i = 1; i < 14; i++) {
      const t = i / 14;
      const f = 1 - t;
      const x = 615 + 129 * f * f * t + 336 * f * t * t + 181 * t * t * t;
      const y = 266 - 195 * t * f + 3 * t * t * t;
      line(x, y + 3, x, y - 12, '#ae8b68', 1.8);
      if (i % 2) line(x, y + 4, x + 7, y + 9, '#3f3432', 2);
    }
  }
  function stallLight(time, index) {
    const delay = index < 4 ? index * .036 : (index - 4) * .026;
    return index < 4
      ? fade(.03 + delay, .10 + delay, time) * (1 - fade(.55 + delay / 2, .64 + delay / 2, time))
      : fade(.81 + delay, .89 + delay, time);
  }
  function stall(x, y, w, h, cloth, time, i) {
    const lit = stallLight(time, i);
    rect(x + 7, y - h, 3, h + 4, '#47392e');
    rect(x + w - 9, y - h, 3, h + 4, '#47392e');
    rect(x + 11, y - 13, w - 22, 14, '#6e5142');
    rect(x + 9, y - 14, w - 18, 3, '#b99363');
    polygon([[x+10,y-h-9],[x+w-11,y-h-9],[x+w,y-h+3],[x,y-h+3]],cloth,'#503f39',1);
    for (let j = 1; j < 6; j++) line(x + j * w/6, y - h + 3, x + 9 + j * (w-18)/6, y - h - 9, '#f1cb965e');
    for (let j = 0; j < 5; j++) {
      dot(x + 15 + j * (w - 30) / 4, y - 15, 3, 2, ['#b28c60','#c68d59','#9b7254'][j % 3]);
    }
    const lx = x + 13 + (i % 2) * (w - 26);
    const ly = y - h + 11;
    if (lit > .01) {
      glow(lx, ly + 3, 22 + h * .75, .88 * lit);
      dot(lx + 2, y + 4, w * .46, 5, 'rgba(255,188,98,' + lit * .17 + ')');
    }
    line(lx, ly - 3, lx, ly - 8, '#382c25');
    dot(lx, ly, 4.5, 6.3, tone([139,88,62],[255,204,114],lit));
    line(lx - 2, ly - 5, lx - 2, ly + 4, '#7c472c66');
    line(lx + 2, ly - 5, lx + 2, ly + 4, '#7c472c66');
    if (lit > .1 && i % 2 === 0) {
      path(p => {
        p.moveTo(x + w * .54, y - 19);
        p.bezierCurveTo(x + w * .42, y - 31, x + w * .75, y - 29, x + w * .62, y - 48 - Math.sin(time * 54 + i) * 2);
      }, null, 'rgba(241,214,177,' + lit * .44 + ')', 1.2);
    }
  }
  function walker(x, y, size, cloth, stride) {
    dot(x + 2, y, size * .44, size * .12, '#28282950');
    line(x, y - size * .38, x - stride * 2, y, '#333239', 2);
    line(x, y - size * .38, x + stride * 2, y - 1, '#333239', 2);
    polygon([[x-size*.21,y-size*.73],[x+size*.19,y-size*.73],[x+size*.38,y-size*.24],[x-size*.35,y-size*.24]], cloth);
    dot(x,y-size*.87,size*.16,size*.16,'#c59d78');
    line(x-size*.27,y-size*.93,x+size*.25,y-size*.93,'#44392e',2);
  }
  function boat(x, y, size, night) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    path(p => {
      p.moveTo(-39, 2); p.quadraticCurveTo(-16, 10, 45, 5); p.quadraticCurveTo(50, 3, 58, -4);
    }, null,'#c9b99064',1);
    polygon([[-45,-4],[-30,2],[32,2],[52,-9],[24,-5],[-24,-5]],'#573e36','#ad8a66',1);
    path(p => {
      p.moveTo(-23,-6); p.bezierCurveTo(-15,-25,3,-24,15,-7); p.closePath();
    },'#987456','#473a32');
    for (let i = 0; i < 5; i++) line(-16+i*6,-16,-19+i*7,-6,'#cfab766d');
    walker(27,-5,12,'#7d6d54',.2);
    line(22,-15,47,6,'#ae8766',1);
    glow(14,-9,15,night*.48);
    dot(14,-9,2.4,3.3,tone([141,98,68],[255,207,103],night));
    ctx.restore();
  }
  function reflection(x, y, depth, strength, time) {
    for (let i = 0; i < 16; i++) {
      const spread = 3 + i * .9;
      const mid = x + Math.sin(time * 70 + i * 1.6) * spread * .55;
      const sy = y + i * depth / 16;
      const alpha = strength * (1 - i / 16) * (.3 + noise(i + 290) * .7);
      line(mid - spread, sy, mid + spread, sy, 'rgba(250,193,113,' + alpha + ')', .8 + noise(i + 230) * 1.3);
    }
  }
  function dimensions() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const nextWidth = Math.round(bounds.width * dpr);
    const nextHeight = Math.round(bounds.height * dpr);
    if (nextWidth !== width || nextHeight !== height) {
      width = canvas.width = nextWidth;
      height = canvas.height = nextHeight;
      backdrop = document.createElement('canvas');
      backdrop.width = width;
      backdrop.height = height;
      backdropMood = -1;
    }
    return true;
  }
  function draw(time) {
    if (!ctx || !dimensions()) return;
    const scale = Math.max(width / worldWidth, height / worldHeight);
    const dx = (width - worldWidth * scale) / 2;
    const dy = (height - worldHeight * scale) * .52;
    const night = .38 + .62 * fade(0,.32,time) - .70 * fade(.75,1,time);
    const mood = Math.round(night * 65);
    if (backdropMood !== mood) {
      ctx.setTransform(scale,0,0,scale,dx,dy);
      town(night);
      const bg = backdrop.getContext('2d');
      bg.clearRect(0,0,width,height);
      bg.drawImage(canvas,0,0);
      backdropMood = mood;
      for (const [pin, x, y] of pins) {
        pin.style.setProperty('--pin-x', ((x * scale + dx) / width * 100) + '%');
        pin.style.setProperty('--pin-y', ((y * scale + dy) / height * 100) + '%');
      }
    }
    ctx.resetTransform();
    ctx.drawImage(backdrop,0,0);
    ctx.setTransform(scale,0,0,scale,dx,dy);
    for (let i = 0; i < 88; i++) {
      const y = 213 + noise(i + 102) * 157;
      const x = (y > 275 ? 668 : 632) + noise(i + 97) * 310 + Math.sin(time * 28 + i) * 5;
      const tint = Math.abs(x - 748) < 56 ? '#eed19a62' : '#c1d2c13b';
      line(x,y,x + noise(i + 58) * 16 + 2,y,tint,.8);
    }
    const boatX = 787 - time * 95;
    const boatY = 303 - time * 22 - Math.sin(time * 15) * 1.4;
    reflection(748, 247, 123, .37 * night, time);
    reflection(boatX + 11, boatY + 3, 32, .74 * night, time);
    reflection(648, 255, 42, .54 * stallLight(time, 5), time);
    bridge();
    boat(boatX, boatY, 1.13, night);
    boat(974 - time * 142, 238, .48, night);
    stalls.forEach((params, i) => stall(...params, time, i));
    walks.forEach(([x,y,size,cloth], i) => {
      const sway = Math.sin(time * (21 + i % 4) + i);
      const drift = Math.sin(time * 4 + i) * (6 + i % 6 * 3);
      walker(x + drift, y, size, cloth, sway);
    });
    glow(280,219,26,night*.41);
  }
  window.SongMarketScene = { draw };
})();
