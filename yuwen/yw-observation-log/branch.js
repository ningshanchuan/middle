(() => {
  const width = 720;
  const height = 442;
  const crop = { x: 145, y: 31, width: 505, height: 310 };
  const maple = new Path2D('M0 0 C-20 -5 -37 -13 -47 -26 L-34 -30 L-58 -58 L-34 -54 L-38 -78 L-17 -65 L-12 -94 L-2 -87 L5 -120 L17 -91 L26 -98 L25 -67 L43 -82 L39 -57 L60 -62 L42 -36 L53 -32 C33 -14 19 -4 0 0Z');
  const wood = new Path2D('M23 447 C97 398 146 365 222 333 C289 299 336 283 369 262 C411 237 431 222 455 205 L462 214 C434 240 415 251 380 277 C345 302 296 321 235 352 C157 387 112 417 70 447Z');
  const fork = new Path2D('M349 281 C351 251 340 219 322 197 Q303 174 307 150 L314 149 Q314 170 333 188 C354 208 368 231 369 266Z');

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function backdrop() {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    const ctx = layer.getContext('2d');
    const base = ctx.createLinearGradient(48, 420, 620, 21);
    base.addColorStop(0, '#223a31');
    base.addColorStop(.48, '#516543');
    base.addColorStop(1, '#97a777');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    function glow(x, y, radius, color) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, color.slice(0, 7) + '00');
      ctx.fillStyle = g;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    glow(535, 108, 305, '#f3d894b5');
    glow(166, 60, 165, '#b3cfa06b');
    glow(682, 395, 270, '#122f2de0');
    glow(68, 263, 182, '#1c322fc4');

    let next = random(512);
    ctx.save();
    ctx.filter = 'blur(12px)';
    for (let i = 0; i < 24; i++) {
      const x = next() * width;
      const y = next() * height;
      const radius = 13 + next() * 46;
      ctx.fillStyle = ['#fff0ac26','#d8df9d32','#1f3f3130','#ecb87530'][i % 4];
      ctx.beginPath();
      ctx.ellipse(x, y, radius * 1.35, radius, -.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#20392e77';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-20, 400);
    ctx.bezierCurveTo(132, 290, 108, 131, 251, -20);
    ctx.moveTo(126, 228);
    ctx.quadraticCurveTo(88, 107, 9, 70);
    ctx.moveTo(726, 280);
    ctx.quadraticCurveTo(635, 269, 593, 341);
    ctx.stroke();
    ctx.restore();

    next = random(922);
    const grain = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < grain.data.length; i += 4) {
      const delta = (next() - .5) * 30;
      grain.data[i] += delta;
      grain.data[i + 1] += delta;
      grain.data[i + 2] += delta;
    }
    ctx.putImageData(grain, 0, 0);
    return layer;
  }

  function line(ctx, points, color, thickness) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }

  function bark(ctx) {
    ctx.save();
    ctx.shadowColor = '#172b24aa';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#815944';
    ctx.fill(fork);
    ctx.fill(wood);
    ctx.restore();

    const grain = ctx.createLinearGradient(184, 297, 206, 350);
    grain.addColorStop(0, '#d9a777');
    grain.addColorStop(.52, '#99664a');
    grain.addColorStop(1, '#493730');
    ctx.fillStyle = grain;
    ctx.fill(wood);
    ctx.strokeStyle = '#503a2e';
    ctx.lineWidth = 1.4;
    ctx.stroke(wood);

    ctx.save();
    ctx.clip(wood);
    const next = random(144);
    for (let i = 0; i < 430; i++) {
      const x = 45 + next() * 410;
      const y = 448 - x * .52 + (next() - .5) * 52;
      const span = 2 + next() * 11;
      line(ctx, [[x, y], [x + span, y - span * .5]], i % 3 ? '#53342641' : '#f7c49b74', .75);
    }
    ctx.restore();

    line(ctx, [[344,288],[349,280],[355,278]], '#49382f', 5);
    line(ctx, [[345,287],[350,281],[357,278]], '#f2cea5', 2);
    line(ctx, [[310,154],[315,179],[327,193]], '#b58962', 2);

    ctx.save();
    ctx.translate(310, 151);
    ctx.rotate(-.38);
    ctx.fillStyle = '#7c523e';
    ctx.beginPath();
    ctx.ellipse(0, -9, 5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function scales(ctx, opening) {
    ctx.save();
    ctx.translate(457, 211);
    ctx.rotate(.37);
    const shell = ctx.createLinearGradient(-15, -28, 17, 0);
    shell.addColorStop(0, '#e3a875');
    shell.addColorStop(.46, '#aa6246');
    shell.addColorStop(1, '#603d34');
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      ctx.rotate(opening * .96);
      ctx.scale(1, 1 - opening * .39);
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(18, -7, 15, -28, 0, -44);
      ctx.bezierCurveTo(3, -31, -6, -17, 0, 4);
      ctx.fillStyle = shell;
      ctx.fill();
      ctx.strokeStyle = '#66402e';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      line(ctx, [[3,-3],[8,-14],[8,-22],[3,-36]], '#f5c18b83', 1.2);
      ctx.restore();
    }
    ctx.restore();
  }

  function leaf(ctx, x, y, angle, stretch, size, front) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size * stretch, size);
    line(ctx, [[0,13], [0,0], [2,-12]], '#ae714c', 2.8);

    const green = ctx.createLinearGradient(-52, -25, 52, -67);
    green.addColorStop(0, front ? '#659251' : '#4e723e');
    green.addColorStop(.6, front ? '#b1ca72' : '#86a859');
    green.addColorStop(1, '#e3d88d');
    ctx.fillStyle = green;
    ctx.fill(maple);
    ctx.lineWidth = 1.45;
    ctx.strokeStyle = '#577543';
    ctx.stroke(maple);

    ctx.save();
    ctx.clip(maple);
    ctx.fillStyle = '#edf2a647';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-5, -48, 5, -120);
    ctx.lineTo(65,-115);
    ctx.lineTo(61,-36);
    ctx.fill();
    const next = random(front ? 491 : 291);
    for (let i = 0; i < 168; i++) {
      const x = next() * 120 - 60;
      const y = -next() * 120;
      ctx.fillStyle = i % 2 ? '#4c6d3e27' : '#fff3b866';
      ctx.fillRect(x, y, .4 + next() * 1.7, .8);
    }
    line(ctx, [[0,0],[-1,-33],[.5,-61],[4,-105]], '#eef3a9bb', 1.8);
    line(ctx, [[0,-2],[-15,-13],[-30,-32],[-49,-53]], '#e2eba190', 1.35);
    line(ctx, [[0,-3],[17,-17],[31,-32],[53,-57]], '#edf0acb0', 1.35);
    line(ctx, [[0,-15],[-13,-42],[-32,-72]], '#eff0aa85', 1.12);
    line(ctx, [[0,-16],[15,-41],[37,-75]], '#f0f2b194', 1.12);
    ctx.restore();
    ctx.restore();
  }

  function tips(ctx, opening) {
    const splay = Math.max(0, opening - .5) * 2;
    const stem = 15 * splay;
    const size = .1 + .25 * Math.min(1, opening * 2) + .65 * splay;
    const spread = .12 + .18 * opening + .7 * splay;
    const reach = .22 + .55 * splay;
    line(ctx, [[457,210],[451 - stem,199 - stem],[447 - stem,187 - stem]], '#b67b50', 4.5);
    line(ctx, [[458,208],[462 + stem,198 - stem],[470 + stem,190 - stem]], '#ce9c68', 4.5);
    leaf(ctx, 447 - stem, 187 - stem, -.06 - spread, reach, size * .92, false);
    leaf(ctx, 470 + stem, 190 - stem, .17 + spread, reach, size, true);
  }

  window.ObservationBranch = canvas => {
    const ctx = canvas.getContext('2d');
    const background = backdrop();
    bark(background.getContext('2d'));
    return opening => {
      const box = canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const density = Math.min(devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(box.width * density);
      const pixelHeight = Math.round(box.height * density);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      const scaleX = canvas.width / crop.width;
      const scaleY = canvas.height / crop.height;
      ctx.setTransform(scaleX, 0, 0, scaleY, -crop.x * scaleX, -crop.y * scaleY);
      ctx.drawImage(background, 0, 0);
      if (opening > .02) {
        ctx.globalAlpha = Math.min(1, opening * 7);
        tips(ctx, opening);
        ctx.globalAlpha = 1;
      }
      scales(ctx, opening);
    };
  };
})();
