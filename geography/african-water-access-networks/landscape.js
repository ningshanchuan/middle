/* The terrain is decorative. The pipe graph and node positions share one coordinate system. */
window.WaterLandscape = (() => {
  const layouts = {
    wide: {
      stream: [.133, .43], split: [.263, .48], treatment: [.393, .36], tank: [.571, .38],
      clinic: [.785, .23], homes: [.86, .535], field: [.607, .785]
    },
    tall: {
      stream: [.19, .23], split: [.29, .35], treatment: [.58, .24], tank: [.71, .45],
      clinic: [.38, .55], homes: [.78, .69], field: [.36, .795]
    }
  };

  function fit(canvas, width, height) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return ctx;
  }

  function rng(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function stroke(ctx, path, color, width, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.setLineDash(dash);
    ctx.stroke(path);
    ctx.setLineDash([]);
  }

  function scatterTrees(ctx, centers, width, height, positions, random) {
    const trees = [];
    for (const [centerX, centerY, radiusX, radiusY, count] of centers) {
      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2;
        const radius = Math.sqrt(random());
        const x = width * (centerX + Math.cos(angle) * radiusX * radius);
        const y = height * (centerY + Math.sin(angle) * radiusY * radius);
        if (Object.values(positions).some(p => Math.hypot(p.x - x, p.y - y) < 36)) continue;
        trees.push({x, y, size: 3 + random() * 5, kind: random()});
      }
    }
    trees.sort((a, b) => a.y - b.y);
    for (const {x, y, size, kind} of trees) {
      ctx.fillStyle = '#102b23a8';
      ellipse(ctx, x + size * .5, y + 1, size * 1.18, size * .47);
      ctx.fillStyle = '#79664a';
      ctx.fillRect(x - .7, y - size * .7, 1.4, size);
      ctx.fillStyle = kind < .3 ? '#78904c' : kind < .65 ? '#567c4d' : '#b1a362';
      ellipse(ctx, x, y - size * .75, size * .82, size);
      ctx.fillStyle = '#e8df9330';
      ellipse(ctx, x - size * .26, y - size * 1.08, size * .43, size * .51);
    }
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHills(ctx, width, height) {
    const hills = [
      [.50, -.16, .58, .46, '#496e4d', '#102f2b'],
      [1.06, .34, .47, .56, '#648453', '#294d3b'],
      [.42, 1.11, .71, .55, '#65774a', '#244537'],
      [.94, .91, .32, .34, '#866f43', '#3e5940'],
      [-.16, .86, .46, .43, '#4a7757', '#183a31']
    ];
    for (const [cx, cy, rx, ry, light, shade] of hills) {
      const x = cx * width, y = cy * height;
      const fill = ctx.createLinearGradient(x, y - ry * height, x + rx * width * .45, y + ry * height);
      fill.addColorStop(0, light);
      fill.addColorStop(1, shade);
      ctx.fillStyle = fill;
      for (let j = 9; j >= 1; j--) {
        const outline = new Path2D();
        const radius = j / 9;
        for (let i = 0; i <= 100; i++) {
          const angle = i * Math.PI * 2 / 100;
          const wobble = 1 + Math.sin(angle * 3 + j * .18) * .08 + Math.cos(angle * 5) * .035;
          const px = x + Math.cos(angle) * rx * width * radius * wobble;
          const py = y + Math.sin(angle) * ry * height * radius * wobble;
          if (i === 0) outline.moveTo(px, py);
          else outline.lineTo(px, py);
        }
        outline.closePath();
        if (j === 9) ctx.fill(outline);
        stroke(ctx, outline, j % 3 ? '#bfd1a328' : '#cbd9a74a', j % 3 ? 1 : 1.35);
      }
    }
  }

  function paintLand(ctx, width, height, p, tall) {
    const ground = ctx.createLinearGradient(0, 0, width * .4, height);
    ground.addColorStop(0, '#21443c');
    ground.addColorStop(.6, '#45694d');
    ground.addColorStop(1, '#244639');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 0, width, height);
    drawHills(ctx, width, height);

    const random = rng(633);
    for (let i = 0; i < 2300; i++) {
      const x = random() * width, y = random() * height;
      ctx.fillStyle = i % 3 ? '#f3dea71a' : '#14282039';
      ctx.fillRect(x, y, .6 + random() * 1.4, .6 + random() * 1.1);
    }

    const river = new Path2D();
    river.moveTo(width * (tall ? .07 : .015), -24);
    river.bezierCurveTo(p.stream.x + width * .18, height * .12, p.stream.x - width * .1, p.stream.y - 39, p.stream.x, p.stream.y);
    river.bezierCurveTo(p.stream.x + width * .09, p.stream.y + height * .15, -width * .08, height * .73, width * .11, height + 24);
    const riverSize = tall ? 33 : 52;
    stroke(ctx, river, '#112f2c75', riverSize + 17);
    stroke(ctx, river, '#b7c291', riverSize + 4);
    stroke(ctx, river, '#24716e', riverSize);
    stroke(ctx, river, '#388b88', riverSize * .71);
    stroke(ctx, river, '#60aaa099', riverSize * .43);
    stroke(ctx, river, '#c5e9ca68', 1.6, [1, 34, 15, 40, 4, 26]);

    const bankClusters = tall
      ? [[.30,.19,.11,.07,30],[.89,.31,.10,.15,40],[.69,.88,.21,.075,35],[.12,.61,.075,.11,24]]
      : [[.21,.30,.09,.095,52],[.49,.20,.12,.09,66],[.90,.34,.10,.11,46],[.35,.81,.11,.095,54],[.84,.81,.10,.075,52],[.27,.58,.09,.08,35]];
    scatterTrees(ctx, bankClusters, width, height, p, random);

    for (const [x, y, size, rotate] of [
      [p.field.x + (tall ? 26 : 58), p.field.y + 11, tall ? 29 : 54, -.25],
      [p.field.x + (tall ? 84 : 157), p.field.y + 11, tall ? 23 : 40, -.38]
    ]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotate);
      ctx.fillStyle = '#a28a52';
      ctx.fillRect(-size, -20, size * 2, 42);
      ctx.fillStyle = '#867344';
      ctx.fillRect(-size + 3, -17, size * 2 - 6, 35);
      for (let row = -13; row <= 16; row += 5) {
        const furrow = new Path2D();
        furrow.moveTo(-size + 5, row);
        furrow.quadraticCurveTo(0, row - 5, size - 5, row);
        stroke(ctx, furrow, row % 2 ? '#c2bb79' : '#b0ad70', 1.8);
      }
      ctx.restore();
    }
    if (!tall) {
      for (const [x, y, size] of [[p.homes.x + 88, p.homes.y + 28, 10], [p.homes.x + 66, p.homes.y + 40, 8], [p.clinic.x + 57, p.clinic.y + 18, 8]]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(size / 10, size / 10);
        building(ctx, -8, -5, 16, '#d3a864', '#e2d2ab');
        ctx.restore();
      }
    }
  }

  function building(ctx, x, y, width, roof, wall) {
    ctx.fillStyle = wall;
    ctx.fillRect(x + 2, y + 5, width - 4, 12);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 1, y + 7);
    ctx.lineTo(x + width / 2, y - 3);
    ctx.lineTo(x + width + 1, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#224740';
    ctx.fillRect(x + width / 2 - 2, y + 10, 4, 7);
  }

  function paintMarker(ctx, p, key) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = '#102b25a8';
    ellipse(ctx, 1, 3, 26, 24);
    ctx.fillStyle = key === 'stream' || key === 'field' ? '#4b4c32' : '#1e4944';
    ellipse(ctx, 0, 0, 22, 22);
    ctx.strokeStyle = '#f5edb5a6';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (key === 'stream') {
      for (let y = -8; y <= 8; y += 8) {
        const wave = new Path2D();
        wave.moveTo(-12, y);
        wave.bezierCurveTo(-8, y - 6, -4, y + 6, 0, y);
        wave.bezierCurveTo(4, y - 6, 8, y + 6, 12, y);
        stroke(ctx, wave, '#f6dc9c', 2.3);
      }
    }
    if (key === 'treatment') {
      ctx.fillStyle = '#e9ead1';
      ctx.fillRect(-12, -10, 24, 20);
      ctx.fillStyle = '#3b817d';
      for (let y = -7; y <= 5; y += 6) ctx.fillRect(-9, y, 18, 3);
      ctx.fillRect(-3, 10, 6, 4);
    }
    if (key === 'tank') {
      stroke(ctx, new Path2D('M-8 4L-11 13 M8 4L11 13 M-9 9H9'), '#dce9c2', 2);
      ctx.fillStyle = '#67b8af';
      ctx.fillRect(-12, -9, 24, 12);
      ellipse(ctx, 0, 3, 12, 4);
      ctx.fillStyle = '#d8ebe0';
      ellipse(ctx, 0, -9, 12, 4);
    }
    if (key === 'clinic') {
      building(ctx, -13, -8, 26, '#c5d5b7', '#f9e6c6');
      ctx.fillStyle = '#a54333';
      ctx.fillRect(-2, -5, 4, 10);
      ctx.fillRect(-5, -2, 10, 4);
    }
    if (key === 'homes') {
      building(ctx, -1, -10, 15, '#e4a66b', '#e9d09b');
      building(ctx, -14, -4, 19, '#cf8455', '#fde2af');
    }
    if (key === 'field') {
      for (let x = -9; x <= 9; x += 9) {
        stroke(ctx, new Path2D(`M${x} 12V-10 M${x} 3l-4 -4 M${x} -2l4 -4`), '#f2df9d', 1.8);
      }
    }
    ctx.restore();
  }

  const network = [
    {id: 'intake', start: 'stream', end: 'split', raw: true},
    {id: 'plant', start: 'split', end: 'treatment', raw: true},
    {id: 'storage', start: 'treatment', end: 'tank'},
    {id: 'clinic', start: 'tank', end: 'clinic'},
    {id: 'homes', start: 'tank', end: 'homes'},
    {id: 'field', start: 'split', end: 'field', raw: true}
  ];
  const curves = {
    wide: {intake:[.17,.56,.21,.54], plant:[.30,.44,.30,.36], storage:[.46,.35,.50,.39], clinic:[.66,.36,.68,.22], homes:[.66,.43,.75,.61], field:[.39,.57,.43,.78]},
    tall: {intake:[.33,.24,.22,.32], plant:[.40,.36,.39,.23], storage:[.75,.28,.78,.31], clinic:[.57,.45,.45,.40], homes:[.76,.54,.60,.63], field:[.20,.46,.16,.69]}
  };

  function buildEdge(edge, points, controls, width, height) {
    const a = points[edge.start], b = points[edge.end];
    const [x1, y1, x2, y2] = controls;
    const path = new Path2D();
    path.moveTo(a.x, a.y);
    path.bezierCurveTo(x1 * width, y1 * height, x2 * width, y2 * height, b.x, b.y);
    const samples = [{...a, d: 0}];
    for (let i = 1; i <= 50; i++) {
      const t = i / 50, s = 1 - t;
      const x = s ** 3 * a.x + 3 * s * s * t * x1 * width + 3 * s * t * t * x2 * width + t ** 3 * b.x;
      const y = s ** 3 * a.y + 3 * s * s * t * y1 * height + 3 * s * t * t * y2 * height + t ** 3 * b.y;
      const previous = samples[i - 1];
      samples.push({x, y, d: previous.d + Math.hypot(x - previous.x, y - previous.y)});
    }
    return {...edge, path, samples, length: samples.at(-1).d};
  }

  function at(edge, d) {
    let low = 0, high = edge.samples.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (edge.samples[mid].d < d) low = mid;
      else high = mid;
    }
    const a = edge.samples[low], b = edge.samples[high], t = (d - a.d) / (b.d - a.d);
    return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t};
  }

  function paintEdge(ctx, edge, rate, time, muted, broken) {
    const color = edge.raw ? '#f0cc78' : '#78dfeb';
    ctx.globalAlpha = muted ? .27 : 1;
    stroke(ctx, edge.path, '#112923db', rate ? 11 : 8);
    stroke(ctx, edge.path, broken ? '#ffa992' : rate ? color : '#c7d6bc', rate ? 4.6 : 2.7,
      rate ? (edge.raw ? [2, 8] : []) : [7, 8]);
    if (rate) {
      const gap = Math.max(25, 59 - rate * 2.8);
      ctx.fillStyle = edge.raw ? '#fff3be' : '#effffc';
      for (let d = (time * (37 + rate * 2.8)) % gap; d < edge.length; d += gap) {
        const p = at(edge, d);
        ellipse(ctx, p.x, p.y, 3.6, 3.6);
      }
      const middle = edge.length * .58;
      const tip = at(edge, middle + 5);
      const tail = at(edge, middle - 5);
      const direction = Math.atan2(tip.y - tail.y, tip.x - tail.x);
      ctx.save();
      ctx.translate(tip.x, tip.y);
      ctx.rotate(direction);
      ctx.fillStyle = '#18372e';
      ellipse(ctx, -3, 0, 9, 9);
      stroke(ctx, new Path2D('M-7 -5 L0 0 L-7 5'), edge.raw ? '#fff3be' : '#effffc', 2.5);
      ctx.restore();
    }
    if (broken) {
      const p = at(edge, edge.length * .57);
      ctx.fillStyle = '#562d28';
      ellipse(ctx, p.x, p.y, 12, 12);
      const mark = new Path2D();
      mark.moveTo(p.x - 4, p.y - 4);
      mark.lineTo(p.x + 4, p.y + 4);
      mark.moveTo(p.x + 4, p.y - 4);
      mark.lineTo(p.x - 4, p.y + 4);
      stroke(ctx, mark, '#ffe3ca', 2);
    }
    ctx.globalAlpha = 1;
  }

  function create(land, water, width, height) {
    const tall = width < 610;
    const layout = tall ? 'tall' : 'wide';
    const positions = Object.fromEntries(Object.entries(layouts[layout]).map(([name, [x, y]]) =>
      [name, {x: x * width, y: y * height}]));
    const base = fit(land, width, height);
    paintLand(base, width, height, positions, tall);
    const ctx = fit(water, width, height);
    const edges = network.map(edge => buildEdge(edge, positions, curves[layout][edge.id], width, height));
    return {
      positions,
      draw(flow, time, route, blocked) {
        ctx.clearRect(0, 0, width, height);
        for (const edge of edges) paintEdge(ctx, edge, flow[edge.id], time, route && !route.includes(edge.id), blocked === edge.id);
        ctx.fillStyle = '#f3dfaa';
        ellipse(ctx, positions.split.x, positions.split.y, 5, 5);
        for (const key of Object.keys(positions)) {
          if (key !== 'split') paintMarker(ctx, positions[key], key);
        }
      }
    };
  }

  return {create};
})();
