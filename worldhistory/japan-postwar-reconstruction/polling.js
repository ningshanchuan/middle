(() => {
  'use strict';
  const canvas = document.querySelector('#polling-canvas');
  const g = canvas.getContext('2d');
  const grain = document.createElement('canvas');
  grain.width = 900;
  grain.height = 420;
  const dust = grain.getContext('2d');
  // Cache the paper texture so each frame only composites it once.
  if (dust) for (let i = 0; i < 1200; i++) {
    const x = (i * 4271 % 9001) / 10;
    const y = (i * 1249 % 4201) / 10;
    dust.fillStyle = i % 2 ? '#fff1dc13' : '#141d2b16';
    dust.fillRect(x, y, 1.2, .8);
  }
  const assets = [
    { coat: '#bd886b', shade: '#835d58', skirt: '#614f54', hair: '#26282c', bag: '#b39c77', bun: true },
    { coat: '#545d69', shade: '#394755', skirt: '#434955', hair: '#353132', bag: '#aa815b', bun: false },
    { coat: '#8c9a87', shade: '#59736f', skirt: '#474f52', hair: '#313134', bag: '#cf975d', bun: true },
    { coat: '#bb9b71', shade: '#886d5b', skirt: '#61584c', hair: '#393338', bag: '#8e524a', bun: false },
    { coat: '#a56d67', shade: '#7e4e53', skirt: '#5a444f', hair: '#272b36', bag: '#caa36e', bun: true },
    { coat: '#74868a', shade: '#4b6771', skirt: '#365660', hair: '#333038', bag: '#916e58', bun: false }
  ];
  const poly = (fill, points) => {
    g.fillStyle = fill;
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
  };
  function ellipse(x, y, rx, ry, color) {
    g.fillStyle = color;
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    g.fill();
  }
  function rect(x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function stroke(color, weight, points) {
    g.strokeStyle = color;
    g.lineWidth = weight;
    g.lineCap = 'round';
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.stroke();
  }

  function person(x, y, scale, index, step) {
    const { coat, shade, skirt, hair, bag, bun } = assets[index % assets.length];
    const swing = Math.sin(step) * 4;
    g.save();
    g.translate(x, y);
    g.scale(scale * (canvas.clientWidth < 530 ? 1.45 : 1), scale);
    ellipse(-7, -1, 25, 5, '#1b243f45');
    stroke('#c29278', 4, [[-8, -28], [-8 - swing, -8]]);
    stroke('#cc9d84', 4, [[4, -29], [6 + swing, -8]]);
    stroke('#2a3037', 4, [[-9 - swing, -6], [-3 - swing, -6]]);
    stroke('#2a3037', 4, [[6 + swing, -6], [12 + swing, -6]]);
    poly(skirt, [[-15, -49], [11, -48], [14, -21], [-15, -18]]);
    poly(shade, [[-13, -80], [-4, -85], [10, -80], [15, -50], [12, -39], [-15, -40], [-20, -52]]);
    poly(coat, [[-12, -78], [-3, -83], [9, -77], [11, -52], [8, -41], [-9, -42], [-14, -58]]);
    poly('#ede0bd', [[-5, -83], [6, -82], [8, -73], [0, -76]]);
    stroke(shade, 2, [[0, -74], [3, -63], [1, -44]]);
    stroke(shade, 6, [[-12, -74], [-12, -62], [-4, -54]]);
    ellipse(-4, -54, 3, 3, '#dbab87');
    ellipse(0, -91, 8, 11, '#c38e71');
    ellipse(-2, -95, 8, 8, hair);
    if (bun) ellipse(-9, -97, 5, 5, hair);
    if (!bun) rect(-10, -100, 18, 4, hair);
    ellipse(7, -91, 2, 3, '#d2a07c');
    stroke('#b4826f', 1, [[7, -89], [5, -88]]);
    if (index === 2 || index === 4) {
      poly('#f6dfb7', [[-3, -57], [9, -63], [12, -55], [1, -50]]);
    } else {
      stroke('#30363d', 1.6, [[-2, -53], [2, -53], [5, -45]]);
      poly(bag, [[-5, -46], [7, -47], [10, -34], [-7, -33]]);
    }
    g.restore();
  }

  function draw(progress, time) {
    if (!g || !canvas.clientWidth) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    g.setTransform(pixelWidth / 900, 0, 0, pixelHeight / 420, 0, 0);

    const sky = g.createLinearGradient(0, 0, 0, 340);
    sky.addColorStop(0, '#293e4e');
    sky.addColorStop(.67, '#536971');
    sky.addColorStop(1, '#d2af84');
    rect(0, 0, 900, 420, sky);

    const narrow = width < 650;
    const horizon = narrow ? 263 : 246;
    ellipse(narrow ? 807 : 783, 113, narrow ? 73 : 47, 47, '#efb888');
    poly('#455762', [[0, 205], [106, 160], [160, 171], [236, 132], [277, 143], [431, 194], [700, 242], [0, 282]]);
    poly('#6a7773', [[0, 229], [69, 219], [136, 232], [260, 171], [312, 179], [373, 173], [504, 231], [680, 269], [0, 280]]);
    for (let i = 0; i < 9; i++) {
      const x = 95 + i * 49;
      const h = 22 + i % 3 * 9;
      rect(x, horizon - h, 34, h, '#5e6663');
      poly('#444e54', [[x - 6, horizon - h + 2], [x + 7, horizon - h - 8], [x + 29, horizon - h - 8], [x + 37, horizon - h + 2]]);
      rect(x + 6, horizon - h + 7, 9, 10, '#b9a78a');
    }

    const ground = g.createLinearGradient(0, horizon - 10, 0, 420);
    ground.addColorStop(0, '#b3a78d');
    ground.addColorStop(1, '#5a5962');
    rect(0, horizon, 900, 420 - horizon, ground);
    poly('#c3aa8d', [[608, horizon], [780, horizon], [899, 367], [900, 420], [325, 420]]);
    poly('#867f78', [[653, horizon], [683, horizon], [745, 420], [582, 420]]);

    const buildingX = narrow ? 545 : 645;
    const buildingY = narrow ? 117 : 121;
    const wide = narrow ? 280 : 185;
    rect(buildingX, buildingY + 27, wide, horizon + 18 - buildingY - 27, '#ba9e80');
    rect(buildingX + wide - 24, buildingY + 27, 24, horizon + 18 - buildingY - 27, '#947664');
    poly('#363d46', [[buildingX - 15, buildingY + 28], [buildingX + 27, buildingY - 3], [buildingX + wide - 17, buildingY - 3], [buildingX + wide + 15, buildingY + 28]]);
    poly('#73807e', [[buildingX + 6, buildingY + 17], [buildingX + 28, buildingY + 1], [buildingX + wide - 17, buildingY + 1], [buildingX + wide + 1, buildingY + 17]]);
    stroke('#383e45', 2, [[buildingX + 4, buildingY + 19], [buildingX + wide + 1, buildingY + 19]]);
    for (let i = 0; i < 2; i++) {
      const x = buildingX + 15 + i * (wide - 62);
      rect(x, buildingY + 49, 34, 43, '#675a54');
      rect(x + 3, buildingY + 52, 28, 37, '#e0bd85');
      rect(x + 16, buildingY + 52, 2, 37, '#675a54');
      rect(x + 3, buildingY + 68, 28, 2, '#675a54');
    }
    const door = buildingX + wide * .5 - 33;
    rect(door - 5, buildingY + 47, 64, horizon + 14 - buildingY - 47, '#816451');
    rect(door + 2, buildingY + 53, 49, horizon + 14 - buildingY - 53, '#3b4551');
    rect(door + 5, buildingY + 59, 29, horizon + 12 - buildingY - 59, '#e4b883');
    rect(door - 7, horizon + 13, 69, 6, '#776b66');
    rect(door - 12, horizon + 19, 79, 5, '#887870');
    for (let i = 0; i < 5; i++) {
      const y = buildingY + 100 + i * 8;
      if (y > horizon + 12) break;
      stroke('#9e826b', 1, [[buildingX + 1, y], [door - 8, y]]);
      stroke('#9e826b', 1, [[door + 60, y], [buildingX + wide - 24, y]]);
    }

    // Draw the people from the doorway to the foreground so their silhouettes overlap naturally.
    const approach = Math.min(1, progress * 1.65);
    g.save();
    g.globalAlpha = 1 - Math.min(1, Math.max(0, (progress - .42) / .48));
    for (let i = 0; i < 6; i++) {
      const depth = .11 + i * .15;
      const x = door + 17 - depth * (narrow ? 410 : 365) + approach * 18;
      const y = horizon + 12 + depth * (narrow ? 130 : 142);
      const scale = (.55 + depth * .63) * (narrow ? 1.14 : 1);
      const bob = Math.sin(time * 3 + i * .7) * 1.05 * (1 - approach);
      person(x, y + bob, scale, i, time * 2.2 + i);
    }

    g.restore();

    g.drawImage(grain, 0, 0);
  }

  window.drawJapanPolling = draw;
})();
