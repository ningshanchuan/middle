(() => {
  'use strict';

  const canvas = document.getElementById('forestCanvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const background = document.createElement('canvas');
  const soil = document.createElement('canvas');
  const TAU = Math.PI * 2;
  let width = 0;
  let height = 0;
  let ratio = 1;

  function randomFrom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function ellipse(g, x, y, rx, ry, fill, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, angle, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  }

  function leafOutline(seed) {
    const random = randomFrom(seed);
    const path = new Path2D();
    path.moveTo(-113, 4);
    for (const side of [-1, 1]) {
      for (let step = 1; step <= 52; step++) {
        const t = side === -1 ? step / 52 : 1 - step / 52;
        const wave = Math.sin(Math.PI * t);
        const lobes = 1 + .12 * Math.cos(t * 39) + (step % 2 ? .075 : -.045);
        path.lineTo(-113 + 226 * t, 9 * Math.sin(t * 4) + side * wave * lobes * (49 + 11 * random()));
      }
    }
    path.closePath();
    return path;
  }
  const outline = leafOutline(42);

  function textureGround(g) {
    const random = randomFrom(116);
    const ground = g.createRadialGradient(width * .48, height * .35, 15, width * .5, height * .55, Math.max(width, height) * .7);
    ground.addColorStop(0, '#6c7850');
    ground.addColorStop(.42, '#3b543b');
    ground.addColorStop(.85, '#1a3027');
    ground.addColorStop(1, '#12241e');
    g.fillStyle = ground;
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < 50; i++) {
      const x = random() * width;
      const y = random() * height;
      const r = 15 + random() * 43;
      const spot = g.createRadialGradient(x, y, 0, x, y, r);
      spot.addColorStop(0, i % 3 === 0 ? '#d8be5839' : '#0e211b65');
      spot.addColorStop(1, '#182c2000');
      ellipse(g, x, y, r, r, spot);
    }
    for (let i = 0; i < 23; i++) {
      const x = random() * width;
      const y = random() * height;
      if (Math.abs(x - width * .5) < width * .27 && Math.abs(y - height * .43) < height * .16) continue;
      g.save();
      g.translate(x, y);
      g.rotate(random() * TAU);
      const scale = .15 + random() * .35;
      g.scale(scale, scale);
      g.fillStyle = ['#776d42', '#394b32', '#916646', '#84945b', '#4a3427'][i % 5];
      g.globalAlpha = .65;
      g.fill(outline);
      g.lineWidth = 2;
      g.strokeStyle = '#b69b65';
      g.beginPath();
      g.moveTo(-105, 4);
      g.quadraticCurveTo(0, -2, 105, 0);
      g.stroke();
      g.restore();
    }
    for (let i = 0; i < 1700; i++) {
      const light = i % 3 === 0 ? '#e1ce835b' : '#15271c7c';
      ellipse(g, random() * width, random() * height, .3 + random() * 2.25, .25 + random() * .9, light, random() * TAU);
    }
    // A rim of moss and small shoots frames the specimen.
    for (let i = 0; i < 155; i++) {
      const x = random() * width;
      const y = height * (.82 + random() * .21) + Math.sin(x * .031) * 11;
      const stem = 3 + random() * 17;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x - 4, y - stem * .7, x + Math.sin(i) * 9, y - stem);
      g.lineWidth = .7;
      g.strokeStyle = i % 2 ? '#8ba363ae' : '#344f32';
      g.stroke();
      ellipse(g, x + Math.sin(i) * 9, y - stem, 2.8, 1.4, i % 3 ? '#9db271' : '#536e46', i);
    }
  }

  function textureSoil(g) {
    const random = randomFrom(871);
    const haze = g.createLinearGradient(0, 0, 0, height * .48);
    haze.addColorStop(0, '#655037');
    haze.addColorStop(.27, '#463628');
    haze.addColorStop(1, '#211c17');
    g.fillStyle = haze;
    g.fillRect(0, 0, width, height);
    for (let i = 0; i < 900; i++) {
      const x = random() * width;
      const y = random() * height * .53;
      ellipse(g, x, y, .4 + random() * (y < 34 ? 6 : 3), .6 + random() * 1.55, ['#a382536e', '#140e0b63', '#dcc38b51', '#80614970'][i % 4], random() * TAU);
    }
    for (let i = 0; i < 9; i++) {
      const x = width * (.05 + i * .106);
      const y = 20 + random() * height * .25;
      g.lineWidth = 1.4;
      g.strokeStyle = '#b49b74a6';
      g.beginPath();
      g.moveTo(x, 2);
      g.quadraticCurveTo(x + 36 * Math.sin(i), y * .6, x + 16 * Math.cos(i), y);
      g.stroke();
      g.beginPath();
      g.moveTo(x + 9 * Math.sin(i), y * .38);
      g.quadraticCurveTo(x - 12, y * .7, x - 18, y * 1.22);
      g.stroke();
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    if (!rect.width || !rect.height || (width === rect.width && height === rect.height && ratio === pixelRatio)) return;
    width = rect.width;
    height = rect.height;
    ratio = pixelRatio;
    for (const layer of [canvas, background, soil]) {
      layer.width = Math.round(width * ratio);
      layer.height = Math.round(height * ratio);
      layer.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    textureGround(background.getContext('2d'));
    textureSoil(soil.getContext('2d'));
  }

  const freckles = Array.from({ length: 420 }, randomFrom(981));
  const leafTexture = document.createElement('canvas');
  leafTexture.width = 230;
  leafTexture.height = 114;
  const speckles = leafTexture.getContext('2d');
  for (let i = 0; i < freckles.length; i += 3) {
    ellipse(speckles, 115 + (freckles[i] - .5) * 222, 57 + (freckles[i + 1] - .5) * 111,
      .5 + freckles[i + 2] * 2.6, .9, i % 2 ? '#ffd2824f' : '#4f281b63', i);
  }
  const holes = [[77, -25, 10], [51, 23, 8], [96, 10, 12], [8, -39, 13], [-40, 40, 11], [19, 39, 9], [-62, -22, 7], [31, -17, 6], [-76, 26, 8], [69, 31, 12], [-8, 16, 6], [-24, -45, 13]];
  const vein = new Path2D();
  vein.moveTo(-116, 5);
  vein.quadraticCurveTo(-14, -14, 114, 0);
  for (let i = 0; i < 10; i++) {
    const x = i * 18 - 91;
    const y = i < 4 ? -i * 1.07 : -4;
    for (const side of [-1, 1]) {
      const spread = Math.sin((i + 1) * Math.PI / 11) * 54;
      vein.moveTo(x, y);
      vein.quadraticCurveTo(x + 17, y + side * spread * .32, x + 35, y + side * spread);
      vein.moveTo(x + 15, y + side * spread * .42);
      vein.quadraticCurveTo(x + 24, y + side * spread * .55, x + 25, y + side * spread * .85);
    }
  }

  function drawLeaf(age) {
    const surface = new Path2D(outline);
    holes.forEach(([x, y, size], i) => {
      const r = Math.max(0, Math.min(1, (age - .08 - i * .038) * 2.5)) * size;
      if (!r) return;
      surface.moveTo(x + r, y);
      for (let j = 1; j <= 13; j++) {
        const angle = j * TAU / 13;
        const edge = r * (1 + .16 * Math.sin(i + j * 2));
        surface.lineTo(x + Math.cos(angle) * edge, y + Math.sin(angle) * edge * .86);
      }
      surface.closePath();
    });
    ctx.save();
    ctx.translate(1, 4);
    ctx.fillStyle = '#11151370';
    ctx.fill(surface, 'evenodd');
    ctx.restore();
    const flesh = ctx.createLinearGradient(-80, -46, 65, 48);
    flesh.addColorStop(0, `hsl(${36 - age * 3} 76% ${67 - age * 24}%)`);
    flesh.addColorStop(.53, `hsl(${25 + age * 7} 70% ${57 - age * 24}%)`);
    flesh.addColorStop(1, '#6d371f');
    ctx.fillStyle = flesh;
    ctx.fill(surface, 'evenodd');
    ctx.save();
    ctx.clip(surface, 'evenodd');
    ctx.strokeStyle = '#ffd5a08c';
    ctx.lineWidth = 2;
    ctx.stroke(outline);
    ctx.globalAlpha = .45 + age * .55;
    ctx.drawImage(leafTexture, -115, -57);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffd49c9a';
    ctx.lineWidth = .85;
    ctx.stroke(vein);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-107, 4);
    ctx.quadraticCurveTo(-124, 3, -147, 14);
    ctx.strokeStyle = '#a57443';
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }

  function fungalThreads(x, y, length, growth, seed) {
    const random = randomFrom(seed);
    ctx.lineCap = 'round';
    for (let i = 0; i < 17; i++) {
      const angle = random() * TAU;
      const reach = length * (random() * .7 + .3) * growth;
      const dx = Math.cos(angle) * reach;
      const dy = Math.sin(angle) * reach * .72;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx * .35, y + dy * .86, x + dx, y + dy);
      ctx.moveTo(x + dx * .53, y + dy * .7);
      ctx.quadraticCurveTo(x + dx * .77, y + dy * .1, x + dx * .96, y + dy * .32);
      ctx.strokeStyle = i % 3 ? '#e2edc3a7' : '#fff0c9dc';
      ctx.lineWidth = i % 3 ? .65 : 1.1;
      ctx.stroke();
    }
  }

  function woodlouse(x, y, scale, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#cfb69a';
    ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      const leg = i * 4;
      ctx.beginPath();
      ctx.moveTo(leg - 2, -11);
      ctx.lineTo(leg, -5);
      ctx.moveTo(leg, 5);
      ctx.lineTo(leg - 2, 11);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(14, -4);
    ctx.quadraticCurveTo(19, -10, 25, -11);
    ctx.moveTo(14, 4);
    ctx.quadraticCurveTo(19, 10, 25, 11);
    ctx.stroke();
    ellipse(ctx, -1, 1, 19, 10, '#221c17');
    for (let i = -3; i <= 3; i++) {
      ellipse(ctx, i * 4.3, 0, 4.3, 9 - i * i * .45, ['#797772', '#999388', '#626967'][Math.abs(i) % 3], -.12);
    }
    ellipse(ctx, 14, -3, 1.35, 1.35, '#1b2420');
    ctx.restore();
  }

  function draw(age, cut, time) {
    if (!width || !height) return;
    ctx.drawImage(background, 0, 0, width, height);
    const boundary = height * (1 - .43 * cut);
    const leafX = width * .51;
    const leafY = height * (.49 - .13 * cut);
    const leafScale = Math.min(width / 305, height / 212) * (1 - age * .08);
    const glow = ctx.createRadialGradient(leafX, leafY, 15, leafX, leafY, height * .58);
    glow.addColorStop(0, '#eac38045');
    glow.addColorStop(1, '#eac38000');
    ellipse(ctx, leafX, leafY, height * .58, height * .58, glow);
    ctx.save();
    ctx.translate(leafX, leafY);
    ctx.rotate(-.32 + Math.sin(time * .0018) * .012);
    ctx.scale(leafScale, leafScale);
    if (age > .15) fungalThreads(18, 27, 77, (age - .15) / .85, 92);
    drawLeaf(age);
    if (age > .28) {
      fungalThreads(17, 19, 55, (age - .28) / .72, 664);
      for (let i = 0; i < 11; i++) {
        const drift = (age - .28) * (18 + i * 5);
        const x = 40 + i * 6 - Math.sin(i * 3) * drift;
        const y = 24 + Math.cos(i * 5) * drift;
        ctx.fillStyle = i % 2 ? '#b97548' : '#d0a16e';
        ctx.globalAlpha = Math.min(1, (age - .28) * 6);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 6 + i % 4, y - 2);
        ctx.lineTo(x + 3, y + 5);
        ctx.lineTo(x - 2, y + 3);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    woodlouse(width * (.21 + .13 * age), leafY + leafScale * 40, Math.min(width / 345, 1.2), -.45);
    if (cut > .002) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, boundary);
      ctx.bezierCurveTo(width * .27, boundary - 20, width * .72, boundary + 13, width, boundary - 5);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(soil, 0, boundary - 9, width, height);
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#c3a474';
      ctx.stroke();
      if (cut > .15) {
        const fx = leafX * .94;
        const fy = boundary + 25;
        fungalThreads(fx, fy, height * .23, cut * (.55 + age * .45), 74);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(.3);
        ctx.scale(.13, .13);
        drawLeaf(.7);
        ctx.restore();
      }
      ctx.restore();
    }
    for (let i = 0; i < 16; i++) {
      const x = width * freckles[i * 3] + Math.sin(i + time * .00055) * 12;
      const y = (boundary - 10) * freckles[i * 3 + 1] + Math.cos(i + time * .001) * 5;
      ellipse(ctx, x, y, 1 + i % 3 * .45, 1 + i % 3 * .45, '#f7dfa788');
    }
  }

  window.LeafLitterScene = { resize, draw };
})();
