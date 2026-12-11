(() => {
  'use strict';
  const clamp = v => Math.max(0, Math.min(1, v));
  const smooth = v => clamp(v) ** 2 * (3 - 2 * clamp(v));
  const artColors = { gold: '#f2d48a', green: '#b7dd91', mint: '#7dd4d0', cream: '#edf0cc' };

  function ellipse(ctx, x, y, rx, ry, angle, fill, stroke) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function line(ctx, coordinates, color, width = 2) {
    ctx.beginPath();
    ctx.moveTo(...coordinates[0]);
    coordinates.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function panel(canvas, render, frameWidth = 480, frameHeight = 252) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    let last;
    function draw(value = last) {
      last = value;
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(bounds.width * ratio);
      const height = Math.round(bounds.height * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const scale = Math.min(width / frameWidth, height / frameHeight);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.setTransform(scale, 0, 0, scale, (width - frameWidth * scale) / 2, (height - frameHeight * scale) / 2);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      render(ctx, value, Math.max(1, ratio / scale));
    }
    new ResizeObserver(() => draw()).observe(canvas);
    return draw;
  }

  const spores = Array.from({ length: 28 }, (_, i) => ({
    size: 2.2 + (i % 7) * .43,
    x: 200 + 29 * Math.sin(i * 2.399) * Math.sqrt(i / 28),
    y: 113 + 30 * Math.cos(i * 2.399) * Math.sqrt(i / 28),
    dx: 100 + (i * 17 % 138),
    dy: (i * 23 % 125) - 69
  }));

  function spore(ctx, time = 0) {
    const { gold, cream } = artColors;
    const opening = smooth((time - .1) / .39);
    const recoil = .43 * smooth((time - .515) / .05);
    const closure = .56 * smooth((time - .76) / .24);
    const open = opening * (1 - recoil - closure);
    const flight = clamp((time - .54) / .37);
    for (let ring = 34; ring < 180; ring += 29) ellipse(ctx, 186, 129, ring, ring, 0, null, '#c1dcad20');
    line(ctx, [[54, 130], [448, 130]], '#d1e9bd1b');
    line(ctx, [[186, 22], [186, 238]], '#d1e9bd1b');
    for (let i = 0; i < 37; i++) {
      ellipse(ctx, 20 + (i * 103 % 440), 20 + (i * 67 % 220), 1 + (i % 4) / 3, 1, 0, '#e6f6b439');
    }
    const start = [199, 171];
    const a = [115 - 24 * open, 170 - 18 * open];
    const b = [113 - 32 * open, 53 + 19 * open];
    const tip = [218 - 108 * open, 69 - 32 * open];
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#a8c28b';
    ctx.fillStyle = '#6b956749';
    ctx.beginPath();
    ctx.moveTo(...start);
    ctx.bezierCurveTo(...a, ...b, ...tip);
    ctx.quadraticCurveTo(tip[0] + 56, tip[1] + 38, 217 - open * 80, 134 - open * 54);
    ctx.quadraticCurveTo(249 - open * 105, 159 - open * 50, ...start);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(187, 223);
    ctx.quadraticCurveTo(203, 189, ...start);
    ctx.strokeStyle = '#9fb082';
    ctx.lineWidth = 9;
    ctx.stroke();
    for (let i = 0; i <= 15; i++) {
      const t = i / 15;
      const s = 1 - t;
      const cubic = axis => s ** 3 * start[axis] + 3 * s ** 2 * t * a[axis] + 3 * s * t ** 2 * b[axis] + t ** 3 * tip[axis];
      const x = cubic(0);
      const y = cubic(1);
      ctx.lineWidth = 1.5;
      ellipse(ctx, x, y, 8.7, 7.1, t, i % 2 ? '#c29050' : '#a9743a', gold);
      ellipse(ctx, x - 1, y - 1.5, 3.3, 2.3, t, '#f6d99685');
    }
    const drift = 1 - (1 - flight) ** 2;
    ctx.save();
    ctx.globalAlpha = 1 - .22 * smooth((flight - .58) / .42);
    for (const grain of spores) {
      const x = grain.x - 11 * open + grain.dx * drift;
      const y = grain.y + grain.dy * drift + 34 * flight ** 2;
      if (flight > 0 && flight < .7) {
        line(ctx, [[x - 21 * (1 - flight), y - grain.dy * .06], [x, y]], '#f5d88b43', 1.5);
      }
      if (flight > 0) {
        ctx.shadowColor = '#f8d68a';
        ctx.shadowBlur = 7;
      }
      ellipse(ctx, x, y, grain.size, grain.size * .77, grain.dy / 145, cream);
    }
    ctx.restore();
  }

  function marker(ctx, number, x, y, toX, toY, ratio) {
    line(ctx, [[x, y], [toX, toY]], '#fff8d4');
    ellipse(ctx, toX, toY, 3, 3, 0, '#fff8d4');
    ellipse(ctx, x, y, 12 * ratio, 12 * ratio, 0, '#fbefc6');
    ctx.fillStyle = '#102c25';
    ctx.font = `bold ${16 * ratio}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, x, y);
  }

  function moss(ctx, ratio) {
    const { gold, green } = artColors;
    for (let i = 0; i < 9; i++) {
      const x = 121 + i * 19;
      const h = 38 + i * 11 % 31;
      line(ctx, [[x - 10, 225], [x, 208], [x + 4, 204 - h]], '#6ba37c', 3);
      for (let j = 0; j < 4; j++) {
        ellipse(ctx, x - 8, 202 - j * 10, 5, 12, -.8, '#8cbf76');
        ellipse(ctx, x + 8, 201 - j * 11, 4, 13, .8, green);
      }
      line(ctx, [[x - 10, 225], [x - 21, 229 + 5 * (i % 3)]], '#ac875e');
    }
    line(ctx, [[197, 205], [190, 126], [201, 83]], '#d0a366', 4);
    ellipse(ctx, 210, 74, 22, 15, .19, '#6f5a38', gold);
    for (let i = 0; i < 9; i++) ellipse(ctx, 198 + i * 7 % 24, 69 + i * 9 % 14, 2, 2, 0, gold);
    ellipse(ctx, 232, 74, 5, 14, .19, '#b68047');
    marker(ctx, 1, 303, 75, 218, 76, ratio);
    marker(ctx, 2, 322, 224, 248, 226, ratio);
  }

  function fern(ctx, ratio) {
    const { gold, green, mint } = artColors;
    line(ctx, [[188, 223], [222, 182], [246, 139], [258, 82], [256, 40]], '#a5c68e', 5);
    for (let i = 0; i < 7; i++) {
      const x = 257 - i * i * 1.42;
      const y = 55 + i * 21;
      const length = 18 + 5.8 * i;
      for (const sign of [-1, 1]) {
        ellipse(ctx, x + length * .84 * sign, y + 5, length, 8.5, .16 * sign, i % 2 ? '#8ec277' : green);
        for (let j = 1; j < 5; j++) ellipse(ctx, x + (j * length / 3) * sign, y + 8, 2.4, 2.4, 0, '#925328');
      }
    }
    ellipse(ctx, 329, 176, 43, 35, 0, '#1b4035', gold);
    ellipse(ctx, 329, 176, 29, 24, 0, '#607949');
    ellipse(ctx, 329, 175, 16, 11, -.3, mint);
    for (let i = 0; i < 4; i++) ellipse(ctx, 319 + 7 * i, 176 + (i % 2) * 3, 2.4, 2.4, 0, '#245951');
    marker(ctx, 1, 129, 95, 222, 103, ratio);
    marker(ctx, 2, 401, 178, 328, 177, ratio);
    marker(ctx, 3, 402, 225, 340, 196, ratio);
  }

  function maidenhair(ctx) {
    const { gold, green } = artColors;
    const leaves = [[191, 191, -.8], [270, 171, .7], [194, 144, -.6], [277, 117, .6], [216, 95, -.4], [259, 65, .1]];
    line(ctx, [[195, 225], [232, 178], [240, 132], [246, 100], [249, 68]], '#9b805b', 4);
    leaves.forEach(([x, y, tilt], i) => {
      const join = [230 + i * 3, 182 - i * 22];
      line(ctx, [join, [x, y]], '#9b805b', 3);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-17, -9, -27, -29);
      ctx.quadraticCurveTo(-27, -43, -14, -36);
      ctx.quadraticCurveTo(-4, -50, 6, -39);
      ctx.quadraticCurveTo(19, -48, 28, -29);
      ctx.quadraticCurveTo(16, -10, 0, 0);
      ctx.fillStyle = i % 2 ? '#84bb83' : green;
      ctx.fill();
      for (const tip of [-20, -9, 5, 18]) {
        line(ctx, [[0, -3], [tip, -32]], '#49745b', 1);
        ellipse(ctx, tip, -33, 3.5, 1.8, 0, gold);
      }
      ctx.restore();
    });
  }

  function pine(ctx, ratio) {
    const { gold } = artColors;
    ctx.beginPath();
    ctx.moveTo(107, 175);
    ctx.bezierCurveTo(144, 137, 247, 100, 340, 131);
    ctx.bezierCurveTo(300, 174, 192, 221, 107, 175);
    ctx.fillStyle = '#a87243';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f3bd75';
    ctx.stroke();
    for (let i = 0; i < 4; i++) line(ctx, [[141, 171 + i * 5], [211, 153 + i * 9], [306, 138 + i * 5]], '#6d4b36');
    for (const [x, y] of [[201, 128], [245, 134]]) {
      ellipse(ctx, x + 19, y - 19, 30, 9, -.59, '#e8c482');
      ellipse(ctx, x, y, 14, 8.5, -.54, '#5a3827', gold);
    }
    marker(ctx, 1, 329, 77, 230, 133, ratio);
    marker(ctx, 2, 353, 184, 282, 167, ratio);
  }

  function apple(ctx, ratio, tomato = false) {
    const x = 239;
    const y = 131;
    const { gold } = artColors;
    ellipse(ctx, x, y, 108, 82, 0, tomato ? '#b95045' : '#c35e4f', '#f3b77c');
    ellipse(ctx, x, y, 101, 74, 0, tomato ? '#e17e63' : '#f1dba6');
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * .4 - Math.PI / 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      ellipse(ctx, x + dx * 38, y + dy * 33, 25, 12, angle, tomato ? '#a94f47' : '#bdab86');
      ellipse(ctx, x + dx * 41, y + dy * 35, 9, 5, angle, tomato ? gold : '#5d3829');
    }
    if (!tomato) {
      marker(ctx, 1, 347, 66, 240, 96, ratio);
      marker(ctx, 2, 369, 179, 315, 150, ratio);
    }
  }

  function algae(ctx, ratio) {
    for (const y of [99, 155]) {
      ctx.fillStyle = '#4b8356';
      ctx.fillRect(96, y - 20, 259, 40);
      for (let i = 0; i < 4; i++) {
        const x = 96 + i * 65;
        ctx.strokeStyle = '#b7dd91';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y - 20, 65, 40);
        ctx.beginPath();
        ctx.moveTo(x + 2, y - 10);
        ctx.bezierCurveTo(x + 22, y + 30, x + 40, y - 30, x + 63, y + 10);
        ctx.lineWidth = 5;
        ctx.stroke();
      }
    }
    marker(ctx, 1, 384, 99, 356, 99, ratio);
    marker(ctx, 2, 373, 211, 286, 157, ratio);
  }

  const models = { moss, fern, pine, apple, algae, maidenhair, tomato: (ctx, ratio) => apple(ctx, ratio, true) };
  window.PlantArt = { panel, spore, specimen: (ctx, key, ratio) => models[key ?? 'fern'](ctx, ratio) };
})();
