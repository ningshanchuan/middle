/* The drawing uses the same meter coordinates as the model and the scale bar. */
window.CourtyardMap = (() => {
  const box = { width: 28, height: 21.5, x: 2, y: 1.4 };
  const colors = {
    cream: '#fff6df', paving: '#edca9d', edge: '#997453', timber: '#a85b3a',
    teal: '#337e73', green: '#74984f', ink: '#20473f', water: '#15648a'
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

  function sampler(points) {
    const lengths = points.slice(1).map((p, i) => distance(points[i], p));
    const total = lengths.reduce((sum, length) => sum + length, 0);
    return fraction => {
      let left = fraction * total;
      for (let i = 0; i < lengths.length; i++) {
        if (lengths[i] && left <= lengths[i]) return between(points[i], points[i + 1], left / lengths[i]);
        left -= lengths[i];
      }
      return points.at(-1);
    };
  }

  function rect(ctx, x, y, w, h, r, fill, stroke, width = .08) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width = .08, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function line(ctx, points, color, width, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function arrow(ctx, x, y, dx, dy, color, width) {
    const [ex, ey] = [x + dx, y + dy];
    const angle = Math.atan2(dy, dx);
    line(ctx, [[x, y], [ex, ey]], color, width);
    line(ctx, [
      [ex - .38 * Math.cos(angle - .55), ey - .38 * Math.sin(angle - .55)], [ex, ey],
      [ex - .38 * Math.cos(angle + .55), ey - .38 * Math.sin(angle + .55)]
    ], color, width);
  }

  function tree(ctx, x, y, size, palette) {
    const [dark, light] = palette;
    oval(ctx, x + .48 * size, y + .55 * size, size, size * .69, '#1c4e3838');
    oval(ctx, x, y, size, size * .83, dark, '#2d664c', .08);
    oval(ctx, x - size * .16, y - size * .27, size * .73, size * .53, light);
    oval(ctx, x - size * .43, y - size * .34, size * .19, size * .12, '#f8f1b078');
    oval(ctx, x + size * .28, y + size * .09, size * .29, size * .24, '#36675032');
  }

  function baseLayer(ctx) {
    const { x, y, width, height } = box;
    const ambient = ctx.createLinearGradient(0, -y, 24, height - y);
    ambient.addColorStop(0, '#f2ecce');
    ambient.addColorStop(1, '#a9c9ae');
    ctx.fillStyle = ambient;
    ctx.fillRect(-x, -y, width, height);
    rect(ctx, -.15, .24, 24.3, 18.5, .75, '#355a46');
    rect(ctx, -.15, 0, 24.3, 18.4, .75, '#8a9c6a');
    const grass = ctx.createLinearGradient(0, 0, 24, 18);
    grass.addColorStop(0, '#e3e7ac');
    grass.addColorStop(.48, '#c4d49e');
    grass.addColorStop(1, '#a1c2a1');
    rect(ctx, 0, 0, 24, 18, .67, grass, '#788d63');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(0, 0, 24, 18, .67);
    ctx.clip();
    for (let n = 0; n <= 24; n += 2) line(ctx, [[n, 0], [n, 18]], '#48684739', .039);
    for (let n = 0; n <= 18; n += 2) line(ctx, [[0, n], [24, n]], '#48684739', .039);
    for (let n = 0; n < 180; n++) {
      const px = (n * 47.117) % 24;
      const py = (n * 17.631) % 18;
      oval(ctx, px, py, .043, .045, n % 3 ? '#244f3829' : '#fffae5ac');
    }
    for (const k of [3.5, 9, 14.5]) {
      line(ctx, [[0, k + 3.1], [5, k + 1.7], [10, k + .7], [16, k + .2], [24, k - 1.1]], '#66856092', .06, [.18, .31]);
    }
    const terraces = [[1.2, 7.4], [3.3, 13.8], [6, 16.6], [9.8, 16.4], [23, 8.1], [23, 3.1], [21.2, 1.3]];
    for (const [i, [tx, ty]] of terraces.entries()) {
      rect(ctx, tx - .96, ty - .63, 1.9, 1.35, .6, '#9fbd84', '#789d64', .05);
      tree(ctx, tx, ty, .7 + i % 3 * .16, i % 2 ? ['#5a9365', '#85b677'] : ['#438366', '#74ad83']);
    }
    for (const [ax, ay] of [[3.3, 7.7], [8.7, 8.3], [12.9, 13.25], [21.3, 12.1]]) {
      arrow(ctx, ax, ay, .95, .62, '#3c634f', .13);
    }
    ctx.restore();
    for (let i = 1; i < 6; i++) {
      const px = 1.2 + i * .72;
      oval(ctx, px, 1.28 + .22 * Math.sin(i), .086, .085, '#f7e9ae', '#87985a', .03);
    }
    for (const side of [0, 24]) {
      rect(ctx, side - .58, 10.37, 1.16, 1.49, .21, '#345c55');
      rect(ctx, side - .56, 10.32, 1.12, .3, .1, '#7aa29a');
      rect(ctx, side - .57, 11.43, 1.14, .33, .11, '#1e4e49');
    }
    line(ctx, [[1.15, 18.62], [1.15, 18.94], [5.15, 18.94], [5.15, 18.62]], '#254d44', .12);
    line(ctx, [[3.15, 18.72], [3.15, 18.94]], '#254d44', .1);
  }

  function drawRoute(ctx, model, emphasis, time, motion, rain) {
    const { route, steps, block, walkAt } = model;
    line(ctx, route, '#684b3650', 1.75);
    line(ctx, route, colors.edge, 1.47);
    line(ctx, route, colors.paving, 1.32);
    line(ctx, route, '#fff6df', emphasis ? .145 : .10, [.29, .27]);
    rect(ctx, 11.2, 10.23, 1.6, 1.54, .12, '#ba9a79', '#795b45');
    for (const x of [11.54, 11.91, 12.28, 12.65]) {
      line(ctx, [[x, 10.29], [x, 11.7]], '#87674c', .085);
      line(ctx, [[x + .07, 10.29], [x + .07, 11.7]], '#f0d6ae', .09);
    }
    if (rain) return;
    const walkStop = block ? block.progress : 1;
    const stop = Math.min(walkStop, steps ? .46 : 1);
    for (let i = 0; i < 3; i++) {
      const wheel = i === 0;
      const cap = wheel ? stop : walkStop;
      const period = cap === 1 ? 1 : 1.38;
      const progress = motion || time > 0
        ? Math.min(cap, (time * .122 + i * .32) % period * cap)
        : cap * (wheel && cap < 1 ? .98 : .32 + i * .2);
      for (let j = 6; j > 0; j--) {
        if (progress < j * .016) continue;
        const [px, py] = walkAt(progress - j * .016);
        oval(ctx, px, py + (i - 1) * .25 + (j % 2 ? .08 : -.08), .095, .063, `rgba(41,86,74,${.53 - j * .07})`);
      }
      const [px, py] = walkAt(progress);
      const offset = (i - 1) * .26;
      oval(ctx, px + .10, py + offset + .11, .25, .17, '#63493150');
      if (wheel) {
        oval(ctx, px, py + offset + .08, .26, .22, '#335c6a', colors.cream, .08);
        oval(ctx, px, py + offset + .08, .11, .095, '#8bb7bf', colors.cream, .05);
      } else oval(ctx, px, py + offset, .18, .15, i === 1 ? '#994f3e' : '#366459', colors.cream, .04);
      oval(ctx, px - .02, py + offset - .10, .09, .09, '#f5d9a5');
    }
  }

  function drawBench(ctx, [x, y], active) {
    if (active) oval(ctx, x, y, 1.22, .77, '#fdf3c5ad', '#79452b', .1);
    rect(ctx, x - .94, y - .12, 2.02, .66, .12, '#3a593c50');
    rect(ctx, x - .85, y - .41, 1.7, .7, .12, '#744c39');
    rect(ctx, x - .78, y - .39, 1.56, .53, .09, '#d9975d', '#794a34');
    line(ctx, [[x - .69, y - .24], [x + .69, y - .24]], '#8d5236', .11);
    line(ctx, [[x - .69, y - .01], [x + .69, y - .01]], '#f6c38a', .07);
  }

  function drawCanopy(ctx, [x, y]) {
    for (const dx of [-1.37, 1.37]) {
      oval(ctx, x + dx, y + .58, .14, .14, '#294940');
      line(ctx, [[x + dx, y + .64], [x + dx, y + .07]], '#49625b', .12);
    }
    rect(ctx, x - 1.65, y - .9, 3.30, 1.37, .27, '#27665f', '#23554d');
    rect(ctx, x - 1.65, y - 1.02, 3.30, 1.30, .28, '#6cb6a2', '#295e51');
    for (let i = 1; i <= 4; i++) {
      const stripe = x - 1.55 + .62 * i;
      line(ctx, [[stripe, y - .92], [stripe + .17, y + .17]], '#dcecc194', .16);
    }
    line(ctx, [[x - 1.36, y - .86], [x + 1.39, y - .86]], '#e0efc8', .075);
  }

  function drawGarden(ctx, [x, y], wet) {
    oval(ctx, x + .13, y + .22, 2.04, 1.24, '#3b63428c');
    oval(ctx, x, y, 2.03, 1.3, '#76976c', '#416855');
    oval(ctx, x, y - .10, 1.81, .99, wet ? '#659a9b' : '#8ca66a', '#9db688', .14);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.399;
      const d = .22 + (i % 6) * .092;
      const px = x + 2.25 * Math.cos(a) * d;
      const py = y + 1.42 * Math.sin(a) * d;
      oval(ctx, px, py + .02, .19, .12, '#3c6e50');
      line(ctx, [[px, py + .13], [px - .09, py - .14], [px - .16, py - .24]], '#dbecd0', .059);
      line(ctx, [[px, py + .10], [px + .09, py - .25]], '#d3e8a1', .065);
      if (i % 3 === 1) oval(ctx, px + .09, py - .24, .11, .09, '#fae8a9', '#7e7253', .035);
    }
  }

  function drawRunoff(ctx, streams, time, moving) {
    streams.forEach(({ points, caught, at }, i) => {
      line(ctx, points, caught ? '#164c75' : '#306881', .092, caught ? [.06, .29] : [.42, .17]);
      for (let j = 0; j < 2; j++) {
        const t = moving || time > 0 ? (time * .21 + i * .115 + j * .51) % 1 : .39 + j * .36;
        const [x, y] = at(t);
        oval(ctx, x, y, .13, .2, '#e5fcff', colors.water, .08, -.55);
      }
      const [x, y] = points.at(-1);
      if (caught) {
        const radius = .15 + (moving ? (time * .5 + i * .1) % 1 : .5) * .36;
        oval(ctx, x, y, radius, radius * .64, '#c8f4f832', '#effaf7', .054);
      } else oval(ctx, x, y, .3, .12, '#77a9b3', '#477587', .055);
    });
  }

  function drawBlock(ctx, [x, y]) {
    oval(ctx, x, y, .64, .64, '#fff3d9', '#813c2c', .10);
    line(ctx, [[x - .26, y - .26], [x + .26, y + .26]], '#813c2c', .12);
    line(ctx, [[x - .26, y + .26], [x + .26, y - .26]], '#813c2c', .12);
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    const board = document.createElement('canvas');
    const ground = board.getContext('2d');
    let scale = 1;

    function resize() {
      const dpr = Math.min(2.5, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      if (width === canvas.width && board.width === width && board.height === canvas.height && scale !== 1) return;
      canvas.width = board.width = width;
      canvas.height = board.height = Math.round(width * box.height / box.width);
      scale = width / box.width;
      ground.setTransform(scale, 0, 0, scale, box.x * scale, box.y * scale);
      baseLayer(ground);
    }

    function draw({ scene, model, hour, time, moving, emphasis, items, held, shadow }) {
      const rain = scene === 'rain';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(board, 0, 0);
      ctx.setTransform(scale, 0, 0, scale, box.x * scale, box.y * scale);
      if (rain || hour > 14) {
        ctx.fillStyle = rain ? '#36658031' : `rgba(237,170,95,${(hour - 14) * .045})`;
        ctx.fillRect(-box.x, -box.y, box.width, box.height);
      }
      drawRoute(ctx, model, emphasis === 'route', time, moving, rain);
      if (!rain) {
        const [cx, cy] = items.canopy;
        line(ctx, [[cx, cy], [cx + shadow.dx, cy + shadow.dy]], '#203c4662', .7);
        oval(ctx, cx + shadow.dx, cy + shadow.dy, shadow.rx, shadow.ry, '#233b526b', '#29495e', .08);
      }
      drawGarden(ctx, items.garden, rain && model.caught > 0);
      drawCanopy(ctx, items.canopy);
      drawBench(ctx, items.bench, emphasis === 'shade');
      if (!rain && model.shadeNow) {
        oval(ctx, ...items.bench, .98, .43, '#293f6842');
      }
      if (rain) drawRunoff(ctx, model.streams, time, moving);
      if (model.block) drawBlock(ctx, model.block.point);
      if (held) {
        const [key, point] = held;
        ctx.save();
        ctx.globalAlpha = .64;
        if (key === 'garden') drawGarden(ctx, point, rain);
        if (key === 'canopy') drawCanopy(ctx, point);
        if (key === 'bench') drawBench(ctx, point, true);
        ctx.restore();
      }
    }

    return { resize, draw };
  }

  function profile(canvas, feature, progress) {
    const ratio = Math.min(2.5, window.devicePixelRatio || 1);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(width / 2.7);
    }
    const ctx = canvas.getContext('2d');
    const scale = canvas.width / 24;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = '#e5efe9';
    ctx.fillRect(0, 0, 24, 9);
    rect(ctx, 0, 3.65, 24, 5.35, 0, '#c49d72');
    rect(ctx, 0, 6.4, 24, 2.6, 0, '#a68567');
    let flow;
    if (feature === 'garden') {
      oval(ctx, 12.3, 3.65, 5.6, 1.04, '#b4cbd2', '#557971', .15);
      rect(ctx, 0, 3.05, 6.8, .65, .12, '#888e87');
      for (const x of [10, 11.1, 13.3, 14.9]) tree(ctx, x, 3.48, .44, ['#4f7961', '#8fb273']);
      arrow(ctx, 4.2, 2.4, 4.6, 1.0, colors.water, .15);
      arrow(ctx, 11.4, 4.4, 0, 2.0, colors.water, .15);
      arrow(ctx, 13.2, 4.5, 0, 1.7, colors.water, .15);
      flow = [[1.3, 2.65], [6.75, 2.76], [8.7, 3.55], [11.4, 3.8], [11.4, 7]];
    } else {
      rect(ctx, 0, 3.55, 24, 2.85, 0, '#d8bd92');
      for (let x = .4; x < 24; x += 1.4) rect(ctx, x, 3.3, 1.13, .48, .06, '#677c73');
      for (let i = 0; i < 46; i++) oval(ctx, (i * 3.375) % 24, 4.15 + i % 7 * .29, .15, .11, '#987d67');
      for (const x of [3.05, 8.65, 14.25, 19.85]) arrow(ctx, x, 1.1, 0, 5.05, colors.water, .15);
      flow = [[3.05, .8], [3.05, 6]];
    }
    line(ctx, flow, '#176586', .12, [.16, .22]);
    const [x, y] = sampler(flow)(progress);
    oval(ctx, x, y, .29, .38, '#dff8f8', '#114e75', .14);
  }

  return { box, create, profile, distance, sampler };
})();
