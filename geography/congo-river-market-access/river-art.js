(() => {
  'use strict';

  const WIDTH = 800;
  const HEIGHT = 480;
  const START_A = [211, 352];
  const START_B = [215, 82];
  const MARKET = [627, 223];
  const RIVER = [[-30, 405], [107, 381], [215, 310], [304, 270], [386, 285],
    [478, 344], [548, 336], [623, 286], [673, 225], [738, 178], [841, 143]];
  const DOCK = [648, 255];
  const CANOE = [START_A, [230, 307], ...RIVER.slice(3, 8), DOCK];
  const ROAD = [START_B, [295, 114], [358, 107], [409, 155], [479, 163],
    [535, 136], [592, 149], MARKET];

  function route(points) {
    const line = new Path2D();
    const steps = [];
    let length = 0;
    points.slice(0, -1).forEach((start, index) => {
      const before = points[Math.max(0, index - 1)];
      const end = points[index + 1];
      const after = points[Math.min(points.length - 1, index + 2)];
      for (let i = 0; i <= 20; i++) {
        if (i === 0 && index) continue;
        const t = i / 20;
        const [x, y] = start.map((p, axis) => {
          const a = before[axis], b = end[axis], c = after[axis];
          return .5 * (2 * p + (-a + b) * t +
            (2 * a - 5 * p + 4 * b - c) * t ** 2 + (-a + 3 * p - 3 * b + c) * t ** 3);
        });
        const last = steps.at(-1);
        if (last) length += Math.hypot(x - last.x, y - last.y);
        if (last) line.lineTo(x, y);
        else line.moveTo(x, y);
        steps.push({x, y, length});
      }
    });
    return {
      line,
      at(progress) {
        const target = Math.max(0, Math.min(1, progress)) * length;
        let lo = 0, hi = steps.length - 1;
        while (hi - lo > 1) {
          const mid = Math.floor((lo + hi) / 2);
          if (steps[mid].length >= target) hi = mid;
          else lo = mid;
        }
        const a = steps[lo], b = steps[hi];
        const fraction = (target - a.length) / (b.length - a.length);
        return {x:a.x + (b.x - a.x) * fraction, y:a.y + (b.y - a.y) * fraction,
          angle:Math.atan2(b.y - a.y, b.x - a.x)};
      }
    };
  }

  function makeRandom(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function ellipse(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function stroke(ctx, path, color, width, dash = []) {
    ctx.setLineDash(dash);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);
    ctx.setLineDash([]);
  }

  function terrain() {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH * 2;
    canvas.height = HEIGHT * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const random = makeRandom(639);
    const earth = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    earth.addColorStop(0, '#547f51');
    earth.addColorStop(.55, '#39654b');
    earth.addColorStop(1, '#18392f');
    ctx.fillStyle = earth;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Shaded canopy tiles give the shore a relief-map look.
    const canopy = ['#27513d', '#3f6948', '#4c794d', '#598353', '#6b935b'];
    const trees = [];
    for (let i = 0; i < 3100; i++) {
      const x = random() * WIDTH, y = random() * HEIGHT, size = 2.5 + random() ** 2 * 10;
      trees.push({x, y, size, color:canopy[Math.floor(random() * canopy.length)]});
    }
    trees.sort((a, b) => a.y - b.y);
    for (const tree of trees) {
      const {x, y, size, color} = tree;
      ellipse(ctx, x + 2, y + 3, size, size * .82, '#163b3266');
      ellipse(ctx, x, y, size, size * .84, color);
      if (size > 7) ellipse(ctx, x - 2, y - 2, size * .55, size * .52, '#a2ba6e36');
    }

    const river = route(RIVER);
    const water = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    water.addColorStop(0, '#538c7b');
    water.addColorStop(.62, '#3d8986');
    water.addColorStop(1, '#28636c');
    stroke(ctx, river.line, '#153d35a8', 111);
    stroke(ctx, river.line, '#a4a36a', 101);
    stroke(ctx, river.line, '#7a9c7d', 93);
    stroke(ctx, river.line, water, 87);
    stroke(ctx, river.line, '#b4ded214', 67);

    for (let i = 0; i < 185; i++) {
      const p = river.at(random());
      const offset = (random() - .5) * 70;
      ctx.save();
      ctx.translate(p.x - Math.sin(p.angle) * offset, p.y + Math.cos(p.angle) * offset);
      ctx.rotate(p.angle);
      ellipse(ctx, 0, 0, 3 + random() * 14, .45 + random() * .7, '#c5e4be32');
      ctx.restore();
    }

    const clearings = [[218, 75, 52, 29], [191, 352, 36, 21], [605, 214, 50, 29]];
    clearings.forEach(([x, y, w, h]) => {
      ellipse(ctx, x, y, w, h, '#95a169');
      ellipse(ctx, x - 1, y - 1, w * .8, h * .82, '#a9ac70');
    });
    const road = route(ROAD);
    stroke(ctx, road.line, '#284334bd', 13);
    stroke(ctx, road.line, '#c2aa74', 8);
    stroke(ctx, road.line, '#aa8857', 2);

    function roof(x, y, w, h, color, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#18342a7d';
      ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);
      ctx.fillStyle = color;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = '#ffdf9d4d';
      ctx.fillRect(-w / 2, -h / 2, w, h / 2);
      ctx.fillStyle = '#543d3663';
      ctx.fillRect(-w / 2, 0, w, 1);
      ctx.restore();
    }

    [[180, 72], [194, 60], [235, 60], [232, 90], [251, 75], [171, 344], [190, 338], [178, 362]]
      .forEach(([x, y], i) => roof(x, y, 11 + i % 3 * 3, 9, '#ad6844', i % 3 * .22 - .35));
    [[584, 207], [600, 196], [618, 195], [633, 203], [577, 224], [602, 222], [610, 234]]
      .forEach(([x, y], i) => roof(x, y, 15, 10, ['#be6945', '#ddaa59', '#d28f62'][i % 3], -.38));
    const jetty = new Path2D('M623 225 L652 252');
    stroke(ctx, jetty, '#26493999', 12);
    stroke(ctx, jetty, '#d9b97b', 8);
    for (let i = 0; i < 5; i++) ellipse(ctx, 625 + i * 6, 223 + i * 6, 2.3, 2.3, '#f6dda1');

    const light = ctx.createRadialGradient(253, 60, 10, 380, 202, 470);
    light.addColorStop(0, '#ffeab435');
    light.addColorStop(.55, '#ffeab400');
    light.addColorStop(1, '#0b292d50');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    return {canvas, river, road};
  }

  const hull = new Path2D('M-13 0 Q-7 -7 7 -4 L14 0 L7 4 Q-7 7 -13 0Z');

  function boat(ctx, point, offset, color, scale, wake = true) {
    const {x, y, angle} = point;
    ctx.save();
    ctx.translate(x - Math.sin(angle) * offset, y + Math.cos(angle) * offset);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    if (wake) {
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#e8f8cdb0';
      ctx.beginPath();
      ctx.moveTo(-9, -1);
      ctx.quadraticCurveTo(-19, -4, -35, -12);
      ctx.moveTo(-9, 1);
      ctx.quadraticCurveTo(-19, 4, -35, 12);
      ctx.stroke();
    }
    ellipse(ctx, 1, 2, 13, 5, '#113d35bd');
    ctx.fillStyle = color;
    ctx.fill(hull);
    ellipse(ctx, -4, 0, 2.2, 3.1, '#53372b');
    ellipse(ctx, 3, 0, 3.4, 2.8, '#f3d281');
    ctx.strokeStyle = '#f8e6bc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(-1, 7);
    ctx.stroke();
    ctx.restore();
  }

  function cart(ctx, point, color) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(point.angle);
    ctx.fillStyle = '#262e28';
    ctx.fillRect(-8, -6, 13, 12);
    ctx.fillStyle = color;
    ctx.fillRect(-9, -4, 18, 8);
    ctx.fillStyle = '#593828';
    ctx.fillRect(-6, -3, 6, 6);
    ctx.restore();
  }

  function barrier(ctx, [x, y]) {
    ellipse(ctx, x, y, 12, 12, '#51352c');
    stroke(ctx, new Path2D(`M${x - 4} ${y - 4}l8 8m0 -8l-8 8`), '#fff7de', 2.5);
  }

  function mountRiver(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const base = terrain();
    const canoe = route(CANOE);
    const arrivals = route([...RIVER.slice(0, 8), DOCK]);
    const transfer = new Path2D(`M${DOCK.join(' ')}L${MARKET.join(' ')}`);
    const chords = new Path2D('M211 352L627 223L215 82');
    const routes = [
      {line:canoe.line, id:'a', link:'landing', color:'#baf5dd', dash:[]},
      {line:base.road.line, id:'b', link:'road', color:'#ffd1a1', dash:[9, 8]}
    ];
    return (state, seconds) => {
      const scaledWidth = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
      const scaledHeight = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2));
      if (!scaledWidth || !scaledHeight) return;
      if (canvas.width !== scaledWidth || canvas.height !== scaledHeight) {
        canvas.width = scaledWidth;
        canvas.height = scaledHeight;
      }
      ctx.setTransform(scaledWidth / WIDTH, 0, 0, scaledHeight / HEIGHT, 0, 0);
      ctx.drawImage(base.canvas, 0, 0, WIDTH, HEIGHT);
      if (state.wet) {
        ctx.fillStyle = '#234b6427';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        stroke(ctx, base.road.line, '#5e4639bb', 10);
      }
      if (state.chords) {
        stroke(ctx, chords, '#273c39bd', 5, [2, 8]);
        stroke(ctx, chords, '#fff6dc', 2.5, [2, 8]);
      }
      const selected = Number(state.route === 'b');
      for (const {line, id, link, color, dash} of [routes[1 - selected], routes[selected]]) {
        const open = state[link];
        const width = id === state.route ? 4.5 : 2.6;
        stroke(ctx, line, '#16382fbd', width + 3, open ? dash : [4, 10]);
        stroke(ctx, line, open ? color : '#c8c6b6', width, open ? dash : [4, 10]);
      }
      if (state.landing) {
        stroke(ctx, transfer, '#16382fbd', 6);
        stroke(ctx, transfer, '#baf5dd', 3);
      }
      // Background traffic heads for the dock when possible. Fade the loop at each end.
      for (let i = 0; i < 3; i++) {
        const position = (.16 + i * .27 + seconds * .051) % 1;
        const towardDock = state.landing && i !== 1;
        const clearance = towardDock ? 1 - position ** 5 : 1;
        const offset = [18, -24, -18][i] * clearance;
        ctx.globalAlpha = Math.min(1, position * 16, (1 - position) * 13);
        boat(ctx, (towardDock ? arrivals : base.river).at(position), offset, '#f9d69a', 1);
      }
      ctx.globalAlpha = 1;
      if (!state.landing) barrier(ctx, DOCK);
      if (!state.road) barrier(ctx, [409, 155]);
      if (state.minutes > 0) {
        if (state.landing && state.minutes < 50) {
          const traveling = state.minutes > 5 && state.minutes < 45;
          boat(ctx, canoe.at((state.minutes - 5) / 40), 0, '#fff1a4', 1.2, traveling);
        }
        if (state.road && state.minutes < state.roadTime) cart(ctx, base.road.at(state.minutes / state.roadTime), '#ffb87a');
        const deliveries = [state.landing && state.minutes >= 50, state.road && state.minutes >= state.roadTime];
        deliveries.forEach((arrived, i) => {
          if (!arrived) return;
          const x = MARKET[0] - 15 - i * 12, y = MARKET[1] - 12;
          ctx.fillStyle = '#423c28';
          ctx.fillRect(x - 1, y + 2, 10, 8);
          ctx.fillStyle = i ? '#ffc084' : '#baf5dd';
          ctx.fillRect(x, y, 9, 8);
        });
      }
    };
  }

  window.CongoRiverArt = {mountRiver};
})();
