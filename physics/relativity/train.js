(() => {
  'use strict';

  function line(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function plate(ctx, x, y, width, height, radius, fill, border) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function gradient(ctx, y1, y2, stops) {
    const fill = ctx.createLinearGradient(0, y1, 0, y2);
    for (const [offset, color] of stops) fill.addColorStop(offset, color);
    return fill;
  }

  function prepare(canvas) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, width, height, ratio };
  }

  function platform(ctx, w, h) {
    ctx.fillStyle = gradient(ctx, 0, h, [[0, '#0c172b'], [.7, '#32566b'], [1, '#17263a']]);
    ctx.fillRect(0, 0, w, h);
    const horizon = h * .65;
    ctx.fillStyle = '#14263b';
    ctx.fillRect(0, horizon, w, h - horizon);
    for (let x = -5; x < w; x += 15) {
      const roof = horizon - (6 + ((x + 5) * 37 % 26)) * h / 150;
      ctx.fillStyle = '#233d54';
      ctx.fillRect(x, roof, 10, horizon - roof);
      ctx.fillStyle = '#a3c5d370';
      ctx.fillRect(x + 4, roof + 5, 2, 2);
    }
    for (const y of [.1, .19, .77, .86, .94]) {
      line(ctx, [[0, h * y], [w, h * y]], '#54708480', 1);
    }
    for (const x of [w * .07, w * .93]) {
      line(ctx, [[x, 0], [x, h * .67]], '#65829980', 4);
      line(ctx, [[x - 4, h * .18], [x + 4, h * .18]], '#c6e9ef', 2);
    }
    line(ctx, [[0, h * .90], [w, h * .90]], '#f7bd7b80', 2);
    ctx.fillStyle = '#0e1929';
    ctx.fillRect(0, h * .945, w, h * .06);
  }

  function cabin(ctx, w, h) {
    ctx.fillStyle = gradient(ctx, 0, h, [[0, '#172e43'], [.56, '#325970'], [1, '#132239']]);
    ctx.fillRect(0, 0, w, h);
    const windowFill = gradient(ctx, h * .14, h * .7, [[0, '#0e2036'], [.83, '#45738c'], [1, '#a6c8cb']]);
    for (const x of [.06, .52]) {
      plate(ctx, w * x, h * .115, w * .42, h * .60, 14, windowFill, '#92afb9');
      ctx.save();
      ctx.clip();
      for (let j = 0; j < 6; j++) {
        const peak = w * x + w * j * .118;
        ctx.beginPath();
        ctx.moveTo(peak - w * .16, h * .72);
        ctx.lineTo(peak, h * (.42 + (j % 3) * .065));
        ctx.lineTo(peak + w * .13, h * .72);
        ctx.fillStyle = j % 2 ? '#274357' : '#355b72';
        ctx.fill();
      }
      line(ctx, [[w * (x + .09), h * .69], [w * (x + .27), h * .137]], '#d6f8f219', w * .055);
      ctx.restore();
    }
    line(ctx, [[0, h * .055], [w, h * .055]], '#afeddfc0', 2);
    line(ctx, [[0, h * .8], [w, h * .8]], '#6a90aa', 2);
    for (const x of [w * .10, w * .78]) {
      plate(ctx, x, h * .65, w * .12, h * .27, 10, '#183748', '#7fa6b4');
      plate(ctx, x, h * .81, w * .15, h * .085, 5, '#5c9096', '#a0c8c7');
    }
  }

  function train(ctx, x, w, h, factor) {
    const half = w * .315 / factor;
    const top = h * .16;
    const bottom = h * .81;
    ctx.save();
    ctx.translate(x, 0);
    for (const wheel of [-half * .61, half * .56]) {
      plate(ctx, wheel - half * .21, h * .76, half * .42, h * .091, 5, '#0c1728', '#78929f');
    }
    ctx.beginPath();
    ctx.moveTo(-half, bottom);
    ctx.lineTo(-half, top + h * .105);
    ctx.quadraticCurveTo(-half, top, -half * .73, top);
    ctx.lineTo(half * .30, top);
    ctx.quadraticCurveTo(half * .74, top, half, h * .66);
    ctx.quadraticCurveTo(half * 1.04, bottom, half * .52, bottom);
    ctx.closePath();
    ctx.fillStyle = gradient(ctx, top, bottom, [[0, '#bbecdf'], [.44, '#5aa49e'], [.72, '#308076'], [1, '#234856']]);
    ctx.fill();
    ctx.strokeStyle = '#a6e6db';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    for (const offset of [-.83, -.41, .12, .51]) {
      plate(ctx, half * offset, top + h * .08, half * .26, h * .35, 3, '#142e47', '#86b5bd');
    }
    line(ctx, [[-half, h * .70], [half, h * .66]], '#c6ffdf', 2);
    line(ctx, [[-half, h * .76], [half, h * .72]], '#29576d', 4);
    ctx.restore();
    ctx.restore();
  }

  function photon(ctx, x, restX, shift, y, separation, fraction, trackColor) {
    const up = [restX + shift / 2, y - separation];
    const bottom = [x, y - separation * (1 - Math.abs(2 * fraction - 1))];
    // Draw only the portion of the path already traveled.
    if (fraction > 0) {
      ctx.shadowBlur = 7;
      ctx.shadowColor = trackColor;
      const route = fraction <= .5 ? [[restX, y], bottom] : [[restX, y], up, bottom];
      line(ctx, route, trackColor, 2);
      ctx.shadowBlur = 0;
    }
    for (const mirrorY of [y - separation, y]) {
      plate(ctx, x - 12, mirrorY - 2.5, 24, 5, 2, '#dcf3ff', '#406d8a');
    }
    const glow = ctx.createRadialGradient(...bottom, 2, ...bottom, 13);
    glow.addColorStop(0, trackColor);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(bottom[0] - 13, bottom[1] - 13, 26, 26);
    ctx.beginPath();
    ctx.arc(...bottom, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffe8';
    ctx.fill();
    if (fraction === 1) {
      ctx.beginPath();
      ctx.arc(...bottom, 8, 0, Math.PI * 2);
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function gamma(beta) {
    return 1 / Math.sqrt(1 - beta * beta);
  }

  const backgrounds = new WeakMap();
  function drawBackground(canvas, surface, paint) {
    const { ctx, width, height, ratio } = surface;
    let cached = backgrounds.get(canvas);
    if (!cached || cached.width !== width || cached.height !== height || cached.ratio !== ratio) {
      const image = document.createElement('canvas');
      image.width = canvas.width;
      image.height = canvas.height;
      const imageCtx = image.getContext('2d');
      imageCtx.scale(ratio, ratio);
      paint(imageCtx, width, height);
      cached = { image, width, height, ratio };
      backgrounds.set(canvas, cached);
    }
    ctx.drawImage(cached.image, 0, 0, width, height);
  }

  function draw(cabinCanvas, stationCanvas, beta, cabinFraction, stationFraction) {
    const inside = prepare(cabinCanvas);
    const outside = prepare(stationCanvas);
    if (!inside || !outside) return;
    const factor = gamma(beta);
    // A half tick spans one mirror gap vertically and beta * gamma gaps horizontally.
    const spread = 2 * beta * factor;
    const room = outside.width * (.91 - .63 / factor);
    const separation = Math.min(inside.height * .42, room / Math.max(1, spread));
    const shift = 2 * separation * beta * factor;
    const center = outside.width / 2 - shift / 2;
    const x = center + stationFraction * shift;
    drawBackground(cabinCanvas, inside, cabin);
    drawBackground(stationCanvas, outside, platform);
    train(outside.ctx, x, outside.width, outside.height, factor);
    photon(inside.ctx, inside.width / 2, inside.width / 2, 0, inside.height * .68, separation, cabinFraction, '#9cf8df');
    photon(outside.ctx, x, center, shift, outside.height * .68, separation, stationFraction, '#ffcd8d');
  }

  function plot(canvas, beta) {
    const surface = prepare(canvas);
    if (!surface) return;
    const { ctx, width, height } = surface;
    const left = 37;
    const right = width - 26;
    const floor = height - 28;
    const ceiling = 12;
    const x = b => left + (right - left) * b / .96;
    const y = g => floor - (floor - ceiling) * (g - 1) / 2.7;
    ctx.clearRect(0, 0, width, height);
    ctx.font = '14px system-ui';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d5e6f3';
    for (const g of [1, 2, 3]) {
      line(ctx, [[left, y(g)], [right, y(g)]], '#45647c');
      ctx.fillText(g + '×', left - 6, y(g));
    }
    ctx.textAlign = 'center';
    for (const b of [0, .48, .96]) {
      line(ctx, [[x(b), ceiling], [x(b), floor]], '#45647c');
      ctx.fillText(Math.round(b * 100) + '%', x(b), height - 12);
    }
    const curve = [];
    for (let i = 0; i <= 96; i++) curve.push([x(i / 100), y(gamma(i / 100))]);
    line(ctx, curve, '#9cf8df', 2.5);
    ctx.beginPath();
    ctx.arc(x(beta), y(gamma(beta)), 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffcd8d';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }

  window.RelativityTrain = { draw, gamma, plot };
})();
