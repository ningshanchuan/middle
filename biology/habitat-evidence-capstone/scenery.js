/* Original illustrated backdrops and field silhouettes. The backdrops never redraw during play. */
window.HabitatArt = (() => {
  const width = 960;
  const height = 520;
  const sprites = new Map();

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function gradient(ctx, x, y, endX, endY, colors) {
    const fill = ctx.createLinearGradient(x, y, endX, endY);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function ellipse(ctx, x, y, rx, ry, fill, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function hill(ctx, fill, start, points) {
    ctx.beginPath();
    ctx.moveTo(-10, start);
    points.forEach(p => ctx.bezierCurveTo(...p));
    ctx.lineTo(width + 10, height);
    ctx.lineTo(-10, height);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function ground(ctx, rng, woodland) {
    const grass = woodland ? ['#42664c', '#67815b', '#a1a173', '#354f3e'] : ['#545f35', '#748143', '#9ba55d', '#d6c36e'];
    const tile = document.createElement('canvas');
    tile.width = 192;
    tile.height = 128;
    const grain = tile.getContext('2d');
    const textureRandom = random(woodland ? 922 : 199);
    for (let i = 0; i < 50; i++) {
      grain.globalAlpha = .14 + textureRandom() * .42;
      grain.fillStyle = grass[i % grass.length];
      grain.fillRect(textureRandom() * 186, textureRandom() * 126, 1 + textureRandom() * 5, 1);
    }
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 280, width, height - 280);

    for (let i = 0; i < 162; i++) {
      const x = rng() * width;
      const y = 224 + rng() * 310;
      const tall = (6 + rng() * 21) * (y - 176) / 232;
      const bend = (rng() - .35) * tall;
      ctx.strokeStyle = grass[i % grass.length];
      ctx.lineWidth = 1 + tall / 22;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + bend * .12, y - tall * .68, x + bend, y - tall);
      ctx.stroke();
      if (!woodland && i % 4 === 0) {
        ellipse(ctx, x + bend, y - tall, tall * .19, tall * .108, i % 3 === 0 ? '#fff0b5' : '#e8bd69', -.22);
        ellipse(ctx, x + bend, y - tall, tall * .06, tall * .06, '#a67a44');
      }
    }
  }

  function meadow(ctx, rng) {
    ctx.fillStyle = gradient(ctx, 0, 0, 80, height, ['#83afb0', '#d0d3a5', '#f1d397']);
    ctx.fillRect(0, 0, width, height);
    const light = ctx.createRadialGradient(155, 116, 8, 155, 116, 200);
    light.addColorStop(0, '#fff7cd');
    light.addColorStop(.48, '#fff1b87a');
    light.addColorStop(1, '#fff4bf00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, 330);
    ellipse(ctx, 155, 113, 46, 46, '#fff2bf');

    for (let i = 0; i < 14; i++) {
      const x = 235 + i * 55 + rng() * 25;
      const y = 80 + rng() * 76;
      ellipse(ctx, x, y, 36 + rng() * 53, 4 + rng() * 6, '#fcf2d43a', -.07);
    }
    hill(ctx, '#9cae84', 205, [[132, 128, 256, 179, 370, 190], [575, 213, 692, 112, 970, 191]]);
    hill(ctx, '#7f9d73', 213, [[185, 234, 218, 169, 382, 179], [640, 187, 690, 259, 970, 177]]);
    hill(ctx, gradient(ctx, 0, 200, 50, 520, ['#a3ab67', '#808d4f', '#4c693d']), 234, [[235, 180, 333, 216, 522, 241], [708, 253, 836, 187, 970, 224]]);
    hill(ctx, '#d4c18134', 252, [[270, 221, 288, 232, 475, 294], [664, 349, 818, 259, 970, 275]]);
    hill(ctx, '#48673f42', 386, [[204, 353, 298, 415, 547, 392], [714, 371, 837, 350, 970, 384]]);
    ground(ctx, rng, false);
  }

  function woodland(ctx, rng) {
    ctx.fillStyle = gradient(ctx, 0, 0, 0, height, ['#234d4c', '#749273', '#264849']);
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 35; i++) {
      const x = rng() * width;
      const y = 129 + rng() * 130;
      ellipse(ctx, x, y, 32 + rng() * 95, 23 + rng() * 44, ['#6c8c6a', '#779373', '#587d69', '#83a07b'][i % 4]);
      ctx.fillStyle = '#345b5290';
      ctx.fillRect(x, 0, 4 + rng() * 11, y + 24);
    }
    hill(ctx, gradient(ctx, 0, 236, 0, height, ['#768461', '#4b684d', '#284639']), 253, [[143, 228, 244, 238, 420, 275], [641, 304, 810, 180, 970, 220]]);
    hill(ctx, '#bdad7540', 315, [[318, 301, 460, 233, 663, 255], [826, 257, 918, 257, 970, 283]]);
    for (let i = 0; i < 6; i++) {
      const x = [-29, 142, 336, 663, 852, 956][i];
      const y = [548, 302, 254, 275, 364, 532][i];
      const girth = [96, 41, 24, 31, 48, 74][i];
      ctx.fillStyle = gradient(ctx, x, 0, x + girth, 0, ['#26433e', '#36574d', '#193b39']);
      ctx.beginPath();
      ctx.moveTo(x - girth * .32, y + 19);
      ctx.quadraticCurveTo(x + girth * .2, y * .65, x - 9, -20);
      ctx.lineTo(x + girth, -20);
      ctx.quadraticCurveTo(x + girth * .61, y * .73, x + girth * 1.27, y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#23423e';
      ctx.lineWidth = Math.min(20, girth / 3);
      ctx.beginPath();
      ctx.moveTo(x + girth * .42, y * .42);
      ctx.quadraticCurveTo(x + girth * .48, y * .26, x + 95, y * .12 - 24);
      ctx.stroke();
    }
    for (let i = 0; i < 89; i++) {
      const x = rng() * width;
      const y = rng() * (122 - 59 * Math.sin(x * Math.PI / width)) - 30;
      ellipse(ctx, x, y, 15 + rng() * 59, 10 + rng() * 22, ['#274f43', '#375e4b', '#40664e', '#507757'][i % 4], -.19);
    }
    const beam = ctx.createRadialGradient(558, 93, 3, 558, 93, 410);
    beam.addColorStop(0, '#f3e6a77a');
    beam.addColorStop(1, '#f3e6a700');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(550, 18);
    ctx.lineTo(852, 451);
    ctx.lineTo(621, 437);
    ctx.lineTo(520, 19);
    ctx.fill();
    ground(ctx, rng, true);
    for (let i = 0; i < 16; i++) {
      const x = 16 + rng() * 928;
      const y = 281 + rng() * 228;
      const scale = .3 + (y - 273) / 405;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.rotate((rng() - .5) * 1.45);
      fern(ctx, ['#789869', '#62805a', '#93a574', '#507957'][i % 4]);
      ctx.restore();
    }
  }

  function backdrop(canvas, side) {
    const ctx = canvas.getContext('2d');
    const rng = random(side ? 6619 : 661);
    if (side) woodland(ctx, rng);
    else meadow(ctx, rng);
    const edge = ctx.createRadialGradient(480, 260, 155, 480, 260, 570);
    edge.addColorStop(0, '#13282b00');
    edge.addColorStop(1, '#0b222b66');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, height);
  }

  function stem(ctx, color, x, y) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 9);
    ctx.quadraticCurveTo(-3, -15, x, y);
    ctx.stroke();
  }

  function fern(ctx, color) {
    stem(ctx, color, 10, -54);
    for (let i = 0; i < 8; i++) {
      const w = 13 - i * 1.38;
      const x = i * 1.2;
      const y = -5 - 6 * i;
      ellipse(ctx, x - w, y, w + 3, 3.2, color, .36);
      ellipse(ctx, x + w, y - 3, w + 3, 3.2, color, -.5);
    }
  }

  function drawShape(ctx, kind, color) {
    switch (kind) {
      case 'monarch':
        for (const mirror of [-1, 1]) {
          ctx.save();
          ctx.scale(mirror, 1);
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.bezierCurveTo(11, -43, 41, -44, 28, -18);
          ctx.quadraticCurveTo(20, -6, 4, -6);
          ctx.quadraticCurveTo(43, 7, 19, 18);
          ctx.quadraticCurveTo(6, 19, 0, -7);
          ctx.fillStyle = color;
          ctx.fill();
          ctx.restore();
        }
        ellipse(ctx, 0, -7, 3, 16, color);
        break;
      case 'bee':
        ellipse(ctx, -12, -16, 16, 7, color, .5);
        ellipse(ctx, 7, -22, 13, 7, color, -.68);
        ellipse(ctx, 0, -3, 22, 13, color, -.23);
        ellipse(ctx, 17, -10, 9, 9, color);
        ctx.strokeStyle = '#263631';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-9, -15); ctx.lineTo(-5, 9);
        ctx.moveTo(2, -15); ctx.lineTo(8, 8);
        ctx.stroke();
        break;
      case 'fern':
        fern(ctx, color);
        break;
      case 'maple':
        stem(ctx, color, 1, -20);
        ctx.fillStyle = color;
        ctx.beginPath();
        [[0,-57],[9,-34],[23,-43],[21,-27],[36,-28],[25,-13],[11,-9],[15,-5],[-15,-5],[-11,-9],[-25,-13],[-36,-28],[-21,-27],[-23,-43],[-9,-34]].forEach(([x, y]) => ctx.lineTo(x, y));
        ctx.closePath();
        ctx.fill();
        break;
      case 'goldenrod':
        stem(ctx, '#a4b58a', 2, -48);
        for (let i = 0; i < 12; i++) {
          const y = -20 - i * 2.65;
          const x = Math.cos(i * 2.4) * (14 - i) + i * .33;
          ellipse(ctx, x, y, 5, 3.3, color, -.35);
        }
        break;
      case 'clover':
        stem(ctx, '#a4b58a', 0, -36);
        ellipse(ctx, -9, -13, 10, 4, '#a4b58a', .55);
        ellipse(ctx, 9, -17, 9, 4, '#a4b58a', -.44);
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          ellipse(ctx, 9 * Math.cos(angle), -39 + 8 * Math.sin(angle), 6, 5, color);
        }
        break;
      default:
        ellipse(ctx, -8, -16, 17, 6, color, .58);
        ellipse(ctx, 9, -19, 12, 5, color, -.52);
        ellipse(ctx, 0, -8, 13, 4, color, -.1);
    }
  }

  function sprite(kind) {
    if (!sprites.has(kind)) {
      const canvas = document.createElement('canvas');
      canvas.width = 112;
      canvas.height = 104;
      const ctx = canvas.getContext('2d');
      const colors = {monarch:'#edaa65', bee:'#ecca71', fern:'#b8d497', maple:'#e4b67c', goldenrod:'#f5ce75', clover:'#fff0d0', unknown:'#d9e7cb'};
      ctx.translate(56, 70);
      ctx.shadowColor = '#132522';
      ctx.shadowBlur = 8;
      drawShape(ctx, kind, colors[kind]);
      sprites.set(kind, canvas);
    }
    return sprites.get(kind);
  }

  function reveal(canvas, records, position, phase = 0) {
    const ctx = canvas.getContext('2d');
    const left = position * width / 3;
    ctx.clearRect(0, 0, width, height);
    records.forEach(({kind, x, y}, i) => {
      const center = x * width;
      const distance = Math.min(center - left, left + width / 3 - center);
      if (distance < -9) return;
      const flying = kind === 'bee' || kind === 'monarch' || kind === 'unknown';
      const bob = phase && flying ? Math.sin(phase * 2.7 + i) * 5 : 0;
      ctx.globalAlpha = Math.min(1, (distance + 9) / 26);
      ctx.drawImage(sprite(kind), center - 65, y * height + bob - 80, 130, 120);
    });
    ctx.globalAlpha = 1;
  }

  return {backdrop, reveal};
})();
