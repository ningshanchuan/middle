(() => {
  'use strict';

  function painter(canvas, width, height, draw) {
    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    if (!ctx) return () => {};
    let paintLast = () => {};
    let lastArgs = [];
    const resize = () => {
      const bounds = parent.getBoundingClientRect();
      const density = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(bounds.width * density));
      const pixelHeight = Math.max(1, Math.round(bounds.height * density));
      if (canvas.width === pixelWidth && canvas.height === pixelHeight) return;
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      paintLast();
    };
    if (window.ResizeObserver) new ResizeObserver(resize).observe(parent);
    else addEventListener('resize', resize);
    resize();
    return (...args) => {
      if (args.every((arg, i) => arg === lastArgs[i])) return;
      lastArgs = args;
      paintLast = () => {
        ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        draw(ctx, ...args);
      };
      paintLast();
    };
  }

  function gradient(ctx, height, colors) {
    const fill = ctx.createLinearGradient(0, 0, 0, height);
    colors.forEach(([stop, color]) => fill.addColorStop(stop, color));
    return fill;
  }

  function line(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  }

  function oval(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  const shore = [
    [0, 274], [77, 267], [155, 257], [203, 251], [245, 239], [275, 219], [308, 211],
    [333, 198], [355, 195], [373, 212], [385, 230], [414, 249], [450, 256], [479, 254],
    [501, 244], [530, 218], [553, 186], [582, 161], [617, 155], [637, 142], [675, 147],
    [708, 132], [743, 136], [790, 120], [820, 127], [875, 114], [900, 108]
  ];
  const SW = 900;
  const SH = 340;
  const rim = 195;
  const lowSea = 254;
  const rise = 133;
  const curve = 1.45;
  const rimCrossing = Math.asin(((lowSea - rim) / rise) ** (1 / curve)) / Math.PI;
  const seaLevel = phase => lowSea - rise * Math.sin(Math.PI * phase) ** curve;
  const grainRand = random(42);
  const grain = Array.from({ length: 420 }, () => [
    grainRand() * SW, 106 + grainRand() * 234, 1 + grainRand() * 3, grainRand() * .13
  ]);
  const sparkleRand = random(86);
  const sparkles = Array.from({ length: 70 }, () => [
    sparkleRand() * SW, sparkleRand(), sparkleRand() * 22 + 5, sparkleRand()
  ]);

  function water(ctx, x, right, level, time, isPool) {
    const wave = dx => Math.sin(dx / 21 - time * 1.3) * (isPool ? 1 : 2.5) +
      Math.cos(dx / 15 + time * 1.6) * (isPool ? .5 : 1.25);
    const waterPath = (left, end) => {
      ctx.beginPath();
      ctx.moveTo(left, level + wave(left));
      for (let px = left + 5; px < end; px += 5) ctx.lineTo(px, level + wave(px));
      ctx.lineTo(end, level + wave(end));
    };
    waterPath(x, right);
    ctx.lineTo(right, SH);
    ctx.lineTo(x, SH);
    ctx.closePath();
    const fill = ctx.createLinearGradient(0, level, 0, SH);
    fill.addColorStop(0, isPool ? '#507f7d' : '#4d8d8e');
    fill.addColorStop(.35, isPool ? '#2b6264' : '#256369');
    fill.addColorStop(1, '#0c333f');
    ctx.fillStyle = fill;
    ctx.fill();
    waterPath(x, right);
    ctx.strokeStyle = isPool ? '#e9ecd1' : '#bae2d6';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.lineWidth = 1;
    for (const [sx, sy, length, light] of sparkles) {
      if (sx < x + 5 || sx > right - length) continue;
      const y = level + (isPool ? 68 : 112) * sy + 7;
      const xOffset = Math.sin(time + sy * 12) * 6;
      line(ctx, [[sx + xOffset, y], [sx + xOffset + length, y]]);
      ctx.strokeStyle = `rgba(211,244,219,${(.09 + light * .3) * (1 - sy * .6)})`;
      ctx.stroke();
    }
  }

  function drawSky(ctx) {
    ctx.fillStyle = gradient(ctx, SH, [[0, '#163444'], [.32, '#628e89'], [.57, '#efb985'], [1, '#192e3d']]);
    ctx.fillRect(0, 0, SW, SH);
    const glow = ctx.createRadialGradient(675, 103, 5, 675, 103, 213);
    glow.addColorStop(0, '#ffe4a8b0');
    glow.addColorStop(.45, '#ffe4a829');
    glow.addColorStop(1, '#ffe4a800');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, SW, SH);
    const scale = ctx.getTransform();
    oval(ctx, 675, 103, 20 * Math.sqrt(scale.d / scale.a), 20 * Math.sqrt(scale.a / scale.d), '#ffe4ab');
    for (const [x, y, rx, ry] of [[103, 88, 90, 2], [290, 49, 52, 1], [605, 68, 53, 2], [770, 89, 64, 2], [539, 106, 118, 2]]) {
      oval(ctx, x, y, rx, ry, '#ffe7b643');
    }
    line(ctx, [[0, 146], [60, 154], [128, 137], [200, 151], [267, 130], [310, 146], [397, 159], [473, 149], [537, 162], [900, 156], [900, SH], [0, SH]]);
    ctx.fillStyle = '#435d62';
    ctx.fill();
    line(ctx, [[0, 176], [89, 169], [136, 176], [258, 155], [355, 176], [442, 162], [559, 177], [680, 171], [900, 180], [900, SH], [0, SH]]);
    ctx.fillStyle = '#365e61';
    ctx.fill();

  }

  function drawRock(ctx) {
    ctx.save();
    line(ctx, shore);
    ctx.lineTo(SW, SH);
    ctx.lineTo(0, SH);
    ctx.closePath();
    ctx.fillStyle = gradient(ctx, SH, [[0, '#a17c57'], [.53, '#825e48'], [.76, '#544750'], [1, '#252d3a']]);
    ctx.fill();
    ctx.clip();
    ctx.lineJoin = 'round';
    for (const [offset, width, shade] of [[9, 5, '#d5a97882'], [20, 10, '#574548'], [33, 8, '#a27a5d8d'], [48, 15, '#292f3a66'], [64, 5, '#ba896451'], [86, 12, '#35404a']]) {
      line(ctx, shore.map(([x, y], i) => [x, y + offset + Math.sin(i * .75 + offset) * 8]));
      ctx.strokeStyle = shade;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    for (const [x, y, size, alpha] of grain) {
      ctx.fillStyle = `rgba(255,214,159,${alpha})`;
      ctx.fillRect(x, y, size, .8);
    }
    line(ctx, shore);
    ctx.strokeStyle = '#ebc491';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  function tideLayer(canvas, draw) {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const ctx = layer.getContext('2d');
    ctx.scale(layer.width / SW, layer.height / SH);
    draw(ctx);
    return layer;
  }

  function tide(canvas) {
    let sky;
    let rock;
    return painter(canvas, SW, SH, (ctx, phase, time) => {
      if (sky?.width !== canvas.width || sky.height !== canvas.height) {
        sky = tideLayer(canvas, drawSky);
        rock = tideLayer(canvas, drawRock);
      }
      const level = seaLevel(phase);
      ctx.drawImage(sky, 0, 0, SW, SH);
      water(ctx, 0, SW, level, time, false);
      if (level > rim) water(ctx, 354, 571, rim + 2, time, true);
      ctx.drawImage(rock, 0, 0, SW, SH);

      if (level > rim + 6) {
        for (let i = 0; i < 5; i++) {
          const x = 390 + i * 26;
          const y = 209 + (i % 2) * 7;
          oval(ctx, x + Math.cos(time + i * 1.7) * 5, y, 1.4, 1.4, '#d4e3cb98');
        }
      }
    });
  }

  const dewRand = random(59);
  const dew = Array.from({ length: 41 }, () => [dewRand(), dewRand(), dewRand(), dewRand()]);
  const GW = 540;
  const GH = 340;

  function drop(ctx, x, y, radius) {
    oval(ctx, x + .8, y + 2, radius, radius * 1.2, '#111f40aa');
    oval(ctx, x, y, radius, radius * 1.12, '#7dc4dc99');
    oval(ctx, x - radius * .35, y - radius * .42, radius * .29, radius * .37, '#f7ffffdc');
  }

  function glass(ctx, amount, time) {
    ctx.fillStyle = gradient(ctx, GH, [[0, '#1e2f51'], [.72, '#2d5970'], [1, '#142c44']]);
    ctx.fillRect(0, 0, GW, GH);
    const light = ctx.createRadialGradient(341, 131, 5, 341, 131, 210);
    light.addColorStop(0, '#a3d1c361');
    light.addColorStop(1, '#a3d1c300');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, GW, GH);
    oval(ctx, 283, 288, 155, 18, '#102a3e97');
    const blue = ctx.createLinearGradient(177, 0, 386, 0);
    blue.addColorStop(0, '#a9dbea9c');
    blue.addColorStop(.2, '#6dacad92');
    blue.addColorStop(.57, '#33748bbb');
    blue.addColorStop(.86, '#568eaecc');
    blue.addColorStop(1, '#e6fafadb');
    ctx.beginPath();
    ctx.moveTo(178, 105);
    ctx.lineTo(199, 270);
    ctx.bezierCurveTo(203, 293, 357, 295, 366, 267);
    ctx.lineTo(386, 105);
    ctx.closePath();
    ctx.fillStyle = blue;
    ctx.fill();
    ctx.strokeStyle = '#cce7ed';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    oval(ctx, 282, 105, 104, 27, '#a5d6e5');
    oval(ctx, 282, 105, 97, 20, '#3b7591');
    for (const [x, y, angle] of [[249, 104, -.25], [280, 107, .3], [310, 101, -.32]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#b4ecedc9';
      ctx.fillRect(-16, -7, 32, 14);
      ctx.strokeStyle = '#d4ffffb8';
      ctx.strokeRect(-16, -7, 32, 14);
      ctx.restore();
    }
    line(ctx, [[195, 134], [209, 250], [221, 262]]);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d5f4fba5';
    ctx.stroke();
    for (const [ux, uy, size, delay] of dew) {
      if (delay > .57) continue;
      const travel = Math.max(0, amount - .2) * 29;
      const opacity = Math.max(.12, .53 - amount * .17);
      const x = 24 + ux * 125 + travel + Math.sin(time * .72 + delay * 10) * 6;
      const y = 103 + uy * 132 + Math.cos(time + ux * 10) * 4;
      oval(ctx, x, y, 1.3 + size * 2.1, 1.3 + size * 2.1, `rgba(206,241,229,${opacity})`);
    }
    for (const [ux, uy, size, delay] of dew) {
      const appearance = Math.max(0, Math.min(1, (amount - .95 - delay * .8) * 4));
      if (!appearance) continue;
      const y = 133 + uy * 126;
      const x = 203 + ux * 153;
      ctx.globalAlpha = appearance;
      drop(ctx, x, y, 1.5 + size * 2.8);
    }
    ctx.globalAlpha = Math.max(0, Math.min(1, (amount - 1.7) * 4));
    const slip = Math.min(1, time / 4.6);
    drop(ctx, 328 + slip * 2, 156 + slip * slip * 105, 5);
    ctx.globalAlpha = 1;
  }

  window.WritingScenes = {
    tide,
    glass: canvas => painter(canvas, GW, GH, glass),
    rimCrossing,
    seaPercent: phase => seaLevel(phase) / SH * 100
  };
})();
