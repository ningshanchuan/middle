(() => {
  'use strict';

  const tau = 2 * Math.PI;
  const leafShape = new Path2D('M-174 4C-121-97-31-136 74-129C123-126 160-92 211-90C191-49 174 11 132 59C66 132-74 126-174 4Z');
  const stem = new Path2D('M-222 52Q-196 20-164 3');
  const veins = new Path2D('M-222 52Q-156-16 205-88 M-135-11Q-106-44-81-78 M-93-29Q-76-68-36-103 M-43-45Q-19-90 18-112 M10-57Q49-103 77-114 M66-68Q96-105 122-105 M119-78Q143-95 165-97 M-113-20Q-73 32-37 53 M-62-39Q-20 24 37 60 M-8-54Q45 13 96 37 M48-64Q92-22 137-11 M105-75Q137-49 163-42');

  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function gradient(ctx, x, y, radius, stops) {
    const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stops.forEach(([at, color]) => fill.addColorStop(at, color));
    return fill;
  }

  function dot(ctx, x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const flecks = [new Path2D(), new Path2D()];
  const leafRng = random(814);
  for (let n = 0; n < 620; n++) {
    const x = leafRng() * 410 - 188, y = leafRng() * 250 - 134, r = .4 + leafRng() * 1.2;
    const path = flecks[Number(n % 3 === 0)];
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, tau);
  }

  function wavyEdge(ctx, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    ctx.bezierCurveTo(a.x + dx / 3 - dy * .25, a.y + dy / 3 + dx * .25,
      a.x + dx * 2 / 3 + dy * .25, a.y + dy * 2 / 3 - dx * .25, b.x, b.y);
  }

  function makeTissue(w, h, seed, side) {
    const canvas = Object.assign(document.createElement('canvas'), {width: w, height: h});
    const ctx = canvas.getContext('2d');
    const rng = random(seed);
    const cols = Math.ceil(w / 67) + 2, rows = Math.ceil(h / 63) + 2;
    const points = Array.from({length: rows}, (_, y) => Array.from({length: cols}, (_, x) => ({
      x: (x - 1) * 67 + (rng() - .5) * 39,
      y: (y - 1) * 63 + (rng() - .5) * 40
    })));
    ctx.fillStyle = '#143c34';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < rows - 1; y++) {
      for (let x = 0; x < cols - 1; x++) {
        const vertices = [points[y][x], points[y][x+1], points[y+1][x+1], points[y+1][x]];
        const [first] = vertices;
        const middleX = (first.x + vertices[2].x) / 2, middleY = (first.y + vertices[2].y) / 2;
        const base = (side ? 41 : 36) + rng() * 19;
        const hue = (side ? 104 : 147) + rng() * 20;
        ctx.beginPath();
        ctx.moveTo(first.x, first.y);
        vertices.forEach((v, n) => wavyEdge(ctx, v, vertices[(n + 1) % 4]));
        ctx.fillStyle = gradient(ctx, middleX - 8, middleY - 7, 60, [
          [0, `hsl(${hue} 41% ${base}%)`], [1, `hsl(${hue + 17} 38% ${base - 21}%)`]
        ]);
        ctx.fill();
        ctx.lineWidth = 2.1;
        ctx.strokeStyle = '#143d32a8';
        ctx.stroke();
        ctx.lineWidth = .65;
        ctx.strokeStyle = '#cee3a781';
        ctx.stroke();
        dot(ctx, middleX - 5 + rng() * 12, middleY - 5 + rng() * 12, 1 + rng() * 1.4, '#d3eba868');
      }
    }
    for (let i = 0; i < 2700; i++) {
      dot(ctx, rng() * w, rng() * h, .6 + rng() * 1.1, i % 3 ? '#eaf9a218' : '#082f2a26');
    }
    ctx.fillStyle = gradient(ctx, w * .45, h * .39, Math.max(w, h) * .65, [[0, '#f3ee8b28'], [.53, '#15324312'], [1, '#1127248f']]);
    ctx.fillRect(0, 0, w, h);
    return canvas;
  }

  function paintLeaf(ctx, underside) {
    ctx.strokeStyle = underside ? '#c1c581' : '#a7c07b';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.stroke(stem);
    ctx.fillStyle = gradient(ctx, -32, -65, 270, underside
      ? [[0, '#e1e8a5'], [.37, '#9cbe70'], [1, '#365a3d']]
      : [[0, '#bbd988'], [.35, '#579955'], [1, '#194b3d']]);
    ctx.shadowColor = '#082016af';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fill(leafShape);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = underside ? '#d7e3a7' : '#a4cb80';
    ctx.lineWidth = 2;
    ctx.stroke(leafShape);
    ctx.save();
    ctx.clip(leafShape);
    ctx.fillStyle = '#eff7ad30';
    ctx.fill(flecks[0]);
    ctx.fillStyle = '#1a482b40';
    ctx.fill(flecks[1]);
    ctx.lineWidth = underside ? 2.8 : 2;
    ctx.strokeStyle = underside ? '#f1edb48f' : '#e4f1a680';
    ctx.stroke(veins);
    ctx.restore();
  }

  const leafPlates = [false, true].map(underside => {
    const plate = Object.assign(document.createElement('canvas'), {width: 560, height: 390});
    const ctx = plate.getContext('2d');
    ctx.translate(280, 195);
    ctx.scale(1.14, 1.14);
    paintLeaf(ctx, underside);
    return plate;
  });

  function drawLeaf(ctx, x, y, scale, flip) {
    const squash = Math.max(.065, Math.abs(Math.cos(flip * Math.PI)));
    const plate = leafPlates[Number(flip > .5)];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-.13 + flip * .26);
    ctx.scale(scale / 1.14, scale * (squash + .08) / 1.14);
    ctx.drawImage(plate, -plate.width / 2, -plate.height / 2);
    ctx.restore();
  }

  function guardCells(ctx, x, y, scale, angle, opening) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const gap = 13 * opening;
    ctx.beginPath();
    ctx.ellipse(0, 0, gap + .6, 26, 0, 0, tau);
    ctx.fillStyle = '#081c25';
    ctx.fill();
    for (const mirror of [-1, 1]) {
      ctx.save();
      ctx.scale(mirror, 1);
      ctx.beginPath();
      ctx.moveTo(0, -29);
      ctx.bezierCurveTo(22 + gap, -33, 34 + gap, -4, 21 + gap, 18);
      ctx.bezierCurveTo(15 + gap / 3, 30, 4, 32, 0, 29);
      ctx.bezierCurveTo(gap * 1.44, 18, gap * 1.44, -18, 0, -29);
      ctx.fillStyle = gradient(ctx, 13 + gap, -12, 53, [[0, '#e7ed92'], [.37, '#a4c665'], [.73, '#548f58'], [1, '#2f6653']]);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#e4f6ae';
      ctx.stroke();
      for (const [dx, dy] of [[12,-17], [18,-7], [19,4], [15,13], [9,21]]) {
        dot(ctx, dx + gap * (1 - Math.abs(dy) / 31), dy, 1.6, '#3d7959');
      }
      ctx.restore();
    }
    ctx.restore();
  }

  const lensX = 727, lensY = 282, lensR = 189;
  const insetPores = [
    [649, 209, -.44, .71], [787, 151, .56, .35], [777, 374, -.68, .28],
    [589, 335, .73, .84], [706, 287, -.32, .94], [800, 241, .42, .65],
    [712, 415, -.73, .75], [675, 131, .08, .28], [847, 321, .6, .52]
  ];
  const lensPlates = [761, 284].map((seed, side) => {
    const plate = makeTissue(390, 390, seed, side);
    const ctx = plate.getContext('2d');
    insetPores.slice(0, side ? 9 : 3).forEach(([x, y, angle, opening], i) => {
      guardCells(ctx, x - lensX + 195, y - lensY + 195, i === 0 ? 1.28 : .93, angle, opening);
    });
    return plate;
  });
  const heroSpecks = Array.from({length: 30}, (_, i) => {
    const rng = random(i * 379 + 221);
    return [rng() * 960, rng() * 560, 1 + rng() * 2.5, rng() * tau];
  });

  function hero(ctx, flip, time) {
    ctx.clearRect(0, 0, 960, 570);
    const sway = Math.sin(time * .0009);
    ctx.fillStyle = gradient(ctx, 632, 280, 390, [[0, '#c9e58a35'], [.73, '#54875910'], [1, '#54875900']]);
    ctx.fillRect(150, 0, 810, 570);
    for (const [x, y, r, phase] of heroSpecks) {
      ctx.globalAlpha = .35 + .23 * Math.sin(phase + time * .001);
      dot(ctx, x, y + Math.sin(phase + time * .0007) * 13, r, '#d5e8a7');
    }
    ctx.globalAlpha = 1;
    drawLeaf(ctx, 269, 292 + sway * 6, 1.12, flip);
    ctx.beginPath();
    ctx.moveTo(316, 246 + sway * 6);
    ctx.bezierCurveTo(395, 236, 463, 122, 660, 109);
    ctx.moveTo(316, 289 + sway * 6);
    ctx.bezierCurveTo(414, 311, 470, 428, 651, 454);
    ctx.strokeStyle = '#dbeba089';
    ctx.lineWidth = 1.7;
    ctx.setLineDash([3, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#edf3bb';
    ctx.strokeRect(272, 246 + sway * 6, 44, 43);
    dot(ctx, lensX, lensY, lensR + 15, '#192f23');
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR + 10, 0, tau);
    ctx.strokeStyle = '#8aab7c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR, 0, tau);
    ctx.clip();
    const blend = Math.max(0, Math.min(1, (flip - .25) * 2));
    const radius = 195 + 13 * Math.sin(Math.PI * blend);
    ctx.drawImage(lensPlates[0], lensX - radius, lensY - radius, 2 * radius, 2 * radius);
    if (blend > 0) {
      ctx.globalAlpha = blend;
      ctx.drawImage(lensPlates[1], lensX - radius, lensY - radius, 2 * radius, 2 * radius);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = gradient(ctx, lensX - 75, lensY - 99, lensR * 1.55, [[0, '#f3f6aa36'], [.63, '#fff7ad05'], [1, '#0b211d66']]);
    ctx.fillRect(lensX - lensR, lensY - lensR, 2 * lensR, 2 * lensR);
    const glint = ctx.createLinearGradient(lensX - 230, lensY - 100, lensX + 140, lensY + 100);
    glint.addColorStop(0, '#f4f8bc00');
    const band = .45 + sway * .08;
    glint.addColorStop(band - .13, '#f4f8bc00');
    glint.addColorStop(band, '#f4f8bc29');
    glint.addColorStop(band + .12, '#f4f8bc00');
    glint.addColorStop(1, '#f4f8bc00');
    ctx.fillStyle = glint;
    ctx.fillRect(lensX - lensR, lensY - lensR, 2 * lensR, 2 * lensR);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR, 0, tau);
    ctx.strokeStyle = '#d9e8a9';
    ctx.lineWidth = 2.7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lensX, lensY, lensR + 22, -2.75, -1.95);
    ctx.moveTo(lensX + (lensR + 22) * Math.cos(.4), lensY + (lensR + 22) * Math.sin(.4));
    ctx.arc(lensX, lensY, lensR + 22, .4, 1.1);
    ctx.strokeStyle = '#cee6ac55';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function map(ctx, side) {
    ctx.clearRect(0, 0, 760, 190);
    ctx.save();
    ctx.translate(0, 13);
    ctx.scale(1, .75);
    drawLeaf(ctx, 360, 99, 1.61, side);
    ctx.restore();
  }

  const arrangements = [
    [0, 6, 9], [2, 4, 6, 9, 11], [1, 3, 6, 8],
    [0, 2, 3, 5, 6, 8, 10, 11], [1, 2, 4, 5, 7, 8, 10], [0, 1, 3, 4, 5, 7, 8, 9, 11]
  ];
  const fields = arrangements.map((slots, i) => {
    const rng = random(4141 + i * 317);
    return slots.map((slot, n) => ({
      x: .14 + (slot % 4) * .24 + (rng() - .5) * .06,
      y: .18 + Math.floor(slot / 4) * .32 + (rng() - .5) * .075,
      angle: (rng() - .5) * 2.3,
      opening: n % 3 === 1 ? 0 : .35 + rng() * .63
    }));
  });
  const plateCache = new Map();
  function field(ctx, number, marks, focus, width, outlines) {
    const {width: plateWidth, height: plateHeight} = ctx.canvas;
    if (!plateCache.has(number)) plateCache.set(number, makeTissue(plateWidth, plateHeight, 751 + number * 629, Number(number >= 3)));
    ctx.drawImage(plateCache.get(number), 0, 0);
    fields[number].forEach(({x, y, angle, opening}, i) => {
      x *= plateWidth;
      y *= plateHeight;
      guardCells(ctx, x, y, 1.03, angle, i === focus ? width : opening);
      if (!outlines && !marks.has(i)) return;
      ctx.beginPath();
      ctx.ellipse(x, y, 41, 37, angle, 0, tau);
      ctx.lineWidth = marks.has(i) ? 3 : 2;
      ctx.strokeStyle = marks.has(i) ? '#eff8b4' : '#f7f6d0';
      ctx.setLineDash(marks.has(i) ? [] : [4, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }

  const guardTissue = makeTissue(720, 400, 722, 0);
  function anatomy(ctx, opening) {
    ctx.drawImage(guardTissue, 0, 0);
    ctx.fillStyle = gradient(ctx, 355, 188, 435, [[0, '#24483c33'], [.7, '#12332977'], [1, '#081c19dc']]);
    ctx.fillRect(0, 0, 720, 400);
    dot(ctx, 361, 202, 135, '#173b34b3');
    ctx.beginPath();
    ctx.arc(361, 202, 142, 0, tau);
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 9]);
    ctx.strokeStyle = '#ddedab7d';
    ctx.stroke();
    ctx.setLineDash([]);
    guardCells(ctx, 361, 202, 3.45, 0, opening);

    const leftCell = 318 - 29 * opening;
    const rightCell = 404 + 29 * opening;
    ctx.beginPath();
    ctx.moveTo(154, 62);
    ctx.lineTo(223, 91);
    ctx.lineTo(leftCell, 154);
    ctx.moveTo(223, 91);
    ctx.lineTo(rightCell, 154);
    ctx.moveTo(618, 349);
    ctx.lineTo(468, 311);
    ctx.lineTo(361, 240);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#fcf4bd';
    ctx.stroke();
    for (const [x, y] of [[leftCell, 154], [rightCell, 154], [361, 240]]) {
      dot(ctx, x, y, 4.5, '#fcf4bd');
    }
  }

  window.StomataScene = { hero, map, field, fields, anatomy };
})();
