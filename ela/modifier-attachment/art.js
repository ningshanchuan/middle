(() => {
  'use strict';

  const width = 620;
  const tau = 2 * Math.PI;
  const smooth = x => {
    const n = Math.min(1, Math.max(0, x));
    return n * n * (3 - 2 * n);
  };

  function box(ctx, x, y, w, h, radius, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function shape(ctx, points, fill) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function line(ctx, points, color, size) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.stroke();
  }

  function arch(ctx, x, y, w, h, fill) {
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, tau);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function painting(ctx, x, y, color) {
    box(ctx, x - 32, y, 64, 82, 3, '#14242d');
    box(ctx, x - 29, y + 3, 58, 76, 2, '#c79b61');
    box(ctx, x - 23, y + 9, 46, 64, 1, '#ead1a4');
    ctx.save();
    ctx.translate(x - 19, y + 13);
    box(ctx, 0, 0, 38, 56, 0, color);
    ellipse(ctx, 22, 18, 8, 8, '#f4cc89');
    shape(ctx, [[0,44],[12,26],[26,45],[38,29],[38,56],[0,56]], '#223d48');
    shape(ctx, [[0,51],[19,38],[38,49],[38,56],[0,56]], '#41616a');
    ctx.restore();
  }

  function room(canvas, kind) {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const ctx = layer.getContext('2d');
    const floor = canvas.height - 96;
    const doorway = kind === 'actor';
    const wall = ctx.createLinearGradient(0, 0, width, floor);
    wall.addColorStop(0, kind === 'visitor' ? '#3a484d' : '#354e5f');
    wall.addColorStop(.56, '#203846');
    wall.addColorStop(1, '#152a36');
    box(ctx, 0, 0, width, floor, 0, wall);
    const center = doorway ? 226 : 310;
    const insetY = doorway ? 51 : 27;
    arch(ctx, center - 103, insetY, 206, floor - insetY, '#6b726a');
    arch(ctx, center - 97, insetY + 7, 194, floor - insetY - 7, '#3a575d');
    arch(ctx, center - 83, insetY + 22, 166, floor - insetY - 22, '#102530');
    const light = ctx.createLinearGradient(center, insetY + 26, center, floor);
    light.addColorStop(0, '#274951');
    light.addColorStop(1, doorway ? '#a8a981' : '#739394');
    arch(ctx, center - 78, insetY + 28, 156, floor - insetY - 28, light);
    for (const x of [center - 118, center + 118]) {
      box(ctx, x - 5, 0, 10, floor, 0, '#273d47');
      box(ctx, x - 7, 0, 3, floor, 0, '#76958a33');
      box(ctx, x - 11, floor - 35, 22, 35, 3, '#2f4650');
    }
    if (doorway) {
      shape(ctx, [[center-75,floor],[center-60,floor-15],[center+60,floor-15],[center+75,floor]], '#d6bc83');
      painting(ctx, 463, 95, '#a86b50');
    } else {
      painting(ctx, 76, 60, '#477d80');
      painting(ctx, 544, 60, '#a86b50');
      // A brass orrery in the display niche.
      box(ctx, 258, 209, 104, 65, 2, '#3d5255');
      box(ctx, 254, 206, 112, 6, 2, '#b9c3a4');
      line(ctx, [[310,205],[310,160]], '#b39562', 4);
      ctx.save();
      ctx.translate(310, 157);
      ctx.rotate(-.42);
      ctx.beginPath();
      ctx.ellipse(0,0,38,11,0,0,tau);
      ctx.strokeStyle = '#efc382'; ctx.lineWidth = 2; ctx.stroke();
      ellipse(ctx, 0, 0, 12, 12, '#ecc484');
      ellipse(ctx, -26, 8, 5, 5, '#a8d2c4');
      ellipse(ctx, 30, -7, 5, 5, '#ebb28e');
      ctx.restore();
    }
    const slate = ctx.createLinearGradient(0, floor, 0, canvas.height);
    slate.addColorStop(0, '#507170');
    slate.addColorStop(1, '#1d3844');
    box(ctx, 0, floor, width, 96, 0, slate);
    for (const x of [-330, -95, 140, 375, 610, 845]) {
      line(ctx, [[center+(x-center)*.33,floor],[x,canvas.height]], '#a0aa8b42', 2);
    }
    for (const y of [floor + 1, floor + 19, floor + 46, floor + 85]) {
      line(ctx, [[0,y],[width,y]], '#a0aa8b50', 2);
    }
    const grain = ctx.createImageData(width, canvas.height);
    let seed = 42;
    for (let i = 0; i < grain.data.length; i += 4) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const v = seed >>> 24;
      grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = v;
      grain.data[i + 3] = 11;
    }
    const texture = document.createElement('canvas');
    texture.width = width;
    texture.height = canvas.height;
    texture.getContext('2d').putImageData(grain, 0, 0);
    ctx.drawImage(texture, 0, 0);
    return layer;
  }

  const guide = {sk:'#d69771', hair:'#172b33', coat:'#d9a253', seam:'#f4cc86', pants:'#20383e'};
  const visitor = {sk:'#ab6950', hair:'#261e27', coat:'#83bdad', seam:'#c9e3c7', pants:'#263649'};
  const mina = {sk:'#ba7b58', hair:'#222638', coat:'#d59883', seam:'#f3c2a2', pants:'#2d4355'};

  function telescope(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    box(ctx, -7, -8, 30, 16, 5, '#251f24');
    box(ctx, 10, -11, 35, 22, 4, '#c58a45');
    box(ctx, 20, -9, 24, 6, 3, '#f4ce83');
    box(ctx, 40, -15, 11, 30, 4, '#ffe0a0');
    box(ctx, 47, -13, 8, 26, 4, '#a06838');
    ellipse(ctx, 53, 0, 5, 11, '#244b57');
    ellipse(ctx, 54, -2, 2, 5, '#b9e5da');
    ctx.restore();
  }

  function person(ctx, x, floor, facing, palette, pose) {
    const {sk, hair, coat, seam, pants} = palette;
    const {scope = 0, using = false, wave = 0, step = 0, gaze = 0, phase = 0} = pose;
    ellipse(ctx, x, floor - 1, 56, 10, '#0b1a2382');
    ctx.save();
    ctx.translate(x, floor - Math.abs(step) * 4);
    ctx.scale(facing, 1);
    const tilt = gaze * 4;
    const stride = step * 18;
    line(ctx, [[-12,-62],[-24-stride,-12]], pants, 23);
    line(ctx, [[13,-61],[19+stride,-12]], pants, 23);
    line(ctx, [[-29-stride,-9],[-13-stride,-9]], '#13262e', 12);
    line(ctx, [[12+stride,-9],[29+stride,-9]], '#13262e', 12);
    const handX = scope ? 37 : 38 + wave * 13;
    const handY = scope ? -96 - (using ? 57 * gaze : 4 * Math.sin(phase)) : -75 - wave * 47;
    const backY = scope && !using ? -61 - 16 * (1 + Math.sin(phase)) : -61;
    line(ctx, [[-23,-111],[-42,-91],[-43,backY]], '#1c333e', 24);
    line(ctx, [[-23,-111],[-42,-91],[-43,backY]], coat, 18);
    ellipse(ctx, -43, backY, 9, 9, sk);
    shape(ctx, [[-23,-123],[17,-123],[30,-103],[26,-62],[15,-53],[-29,-57],[-32,-99]], coat);
    line(ctx, [[-22,-120],[-6,-105],[11,-120]], seam, 4);
    line(ctx, [[-1,-102],[-1,-61]], seam, 2);
    box(ctx, 4,-98,14,10,2,palette === guide ? '#f7e1aa' : seam);
    box(ctx, -8,-140,19,23,5,sk);
    ellipse(ctx, tilt, -152, 25, 29, sk);
    shape(ctx, [[19+tilt,-159],[30+tilt,-149],[20+tilt,-146]], sk);
    ctx.beginPath();
    ctx.ellipse(tilt - 5, -162, 24, 20, -.36, Math.PI, tau + .08);
    ctx.lineTo(tilt + 10, -166);
    ctx.lineTo(tilt - 15, -139);
    ctx.lineTo(tilt - 24, -145);
    ctx.closePath(); ctx.fillStyle = hair; ctx.fill();
    ellipse(ctx, tilt - 9, -151, 7, 8, sk);
    if (Math.sin(phase * 1.27) < -.992) {
      line(ctx, [[16+tilt,-155],[22+tilt,-155]], hair, 2);
    } else {
      ellipse(ctx, 19+tilt, -155, 3, 3.5, hair);
    }
    line(ctx, [[13+tilt,-137],[20+tilt,-138]], '#673c36', 2);
    if (scope) telescope(ctx, handX - 4, handY - 5, using ? -.48 + gaze * .5 : -.72);
    line(ctx, [[20,-108],[32,-91],[handX,handY]], '#203742', 23);
    line(ctx, [[20,-108],[32,-91],[handX,handY]], coat, 17);
    ellipse(ctx, handX, handY, 9, 9, sk);
    if (wave) line(ctx, [[handX,handY-2],[handX,handY-10]], sk, 8);
    ctx.restore();
  }

  function lantern(ctx, x, y, power) {
    const halo = ctx.createRadialGradient(x, y, 9, x, y, 124);
    halo.addColorStop(0, `rgba(255,198,99,${.48 * power})`);
    halo.addColorStop(1, 'rgba(255,198,99,0)');
    ellipse(ctx, x, y, 124, 124, halo);
    line(ctx, [[x,0],[x,y-26]], '#b0ac86', 2);
    ellipse(ctx, x,y-24,8,8,'#7e6447');
    box(ctx, x-18,y-22,36,42,6,'#251e25');
    box(ctx, x-12,y-15,24,30,4,`rgba(255,210,115,${.48 + .52 * power})`);
    line(ctx, [[x,y-16],[x,y+16]], '#93623b', 2);
    box(ctx, x-21,y+16,42,6,3,'#b78046');
  }

  function lensView(ctx, lift, phase) {
    const clarity = smooth((lift - .46) / .45);
    if (clarity === 0) return;
    ctx.save();
    ctx.globalAlpha = clarity;
    ellipse(ctx, 310, 99, 68, 68, '#112530');
    ellipse(ctx, 310, 96, 64, 64, '#f3c77d');
    ctx.beginPath();
    ctx.arc(310, 96, 60, 0, tau);
    ctx.clip();
    box(ctx, 241, 34, 138, 124, 0, '#476a6c');
    ctx.translate(310, 96);
    ctx.scale(1.45, 1.45);
    person(ctx, 7, 155, -1, visitor, {wave:.35, phase});
    ctx.restore();
  }

  function create(canvas, kind) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const background = room(canvas, kind);
    return (seconds, selected, connected) => {
      ctx.drawImage(background, 0, 0);
      const phase = seconds * 1.6;
      if (kind === 'actor') {
        const travel = smooth(seconds / 1.4);
        lantern(ctx, 468, 238, .65 + .20 * Math.sin(phase * 2.4) + .10 * Math.cos(phase * 4.7));
        if (connected) {
          const x = 210 + travel * 99;
          for (let i = 0; i < 5; i++) {
            if (travel >= i / 5) ellipse(ctx, 190+i*18, 382 + i*4, 7, 3, '#f2c9869a');
          }
          person(ctx, x, 403, 1, mina, {step: (1 - travel) * Math.sin(seconds * 14), gaze: .22, phase});
        }
        return;
      }
      const guideUses = kind === 'guide';
      const lift = .19 + .81 * smooth((Math.sin(phase - .3) + .68) / 1.22);
      for (let i = 0; i < 9; i++) {
        const x = 211 + i * 25 + Math.sin(phase * .65 + i) * 7;
        const y = 52 + (i * 29) % 169 + Math.cos(phase * .76 + i) * 6;
        ellipse(ctx, x, y, 1.3, 1.3, '#f3d8a064');
      }
      person(ctx, 145, 307, 1, guide, {scope: guideUses, using: guideUses, gaze:guideUses ? lift : .2, phase});
      person(ctx, 474, 307, -1, visitor, {scope: !guideUses, wave: guideUses ? .30 + .23 * Math.sin(phase + .8) : 0, phase:phase + 1.2});
      if (guideUses) lensView(ctx, lift, phase + 1.2);
      if (selected) {
        const x = guideUses ? 145 : 474;
        ellipse(ctx, x, 317, 31 + lift * 4, 3, '#f2c986a8');
      }
    };
  }

  window.ModifierArt = {create};
})();
