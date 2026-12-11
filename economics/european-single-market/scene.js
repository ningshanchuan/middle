(() => {
  'use strict';

  function rounded(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function line(ctx, points, color, width, dash = []) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function buildPath(start, end, rise) {
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const points = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      points.push([start[0] + dx * t, start[1] + dy * (t * t * (3 - 2 * t)) + rise * Math.sin(Math.PI * t) ** 2]);
    }
    return points;
  }

  function at(points, progress) {
    const index = Math.max(0, Math.min(100, progress * 100));
    const i = Math.min(99, Math.floor(index));
    const [x, y] = points[i];
    const dx = points[i + 1][0] - x;
    const dy = points[i + 1][1] - y;
    return [x + dx * (index - i), y + dy * (index - i), Math.atan2(dy, dx)];
  }

  function terrain(ctx, w, h, cities) {
    const water = ctx.createLinearGradient(0, 0, w, h);
    water.addColorStop(0, '#102f43');
    water.addColorStop(1, '#102832');
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, w, h);
    // These coast and contour shapes are schematic. No country boundaries are drawn.
    function coast(offset) {
      ctx.beginPath();
      ctx.moveTo(-20, h * .76 + offset);
      ctx.bezierCurveTo(w * .10, h * .73 + offset, w * .116, h * .40 + offset, w * .26, h * .43 + offset);
      ctx.bezierCurveTo(w * .34, h * .42 + offset, w * .38, h * .48 + offset, w * .47, h * .30 + offset);
      ctx.bezierCurveTo(w * .57, h * .06 + offset, w * .58, h * .45 + offset, w * .71, h * .24 + offset);
      ctx.bezierCurveTo(w * .80, h * .11 + offset, w * .86, h * .28 + offset, w + 20, h * .12 + offset);
    }
    for (const offset of [-68, -44, -23, -8]) {
      coast(offset);
      ctx.strokeStyle = '#274858';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    coast(0);
    ctx.strokeStyle = '#456e74';
    ctx.stroke();
    ctx.lineTo(w + 20, h + 4);
    ctx.lineTo(-20, h + 4);
    const land = ctx.createLinearGradient(0, 0, w * .85, h);
    land.addColorStop(0, '#294d53');
    land.addColorStop(.54, '#23464b');
    land.addColorStop(1, '#132f39');
    ctx.fillStyle = land;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let y = 16; y < h; y += 21) {
      for (let x = 10; x < w; x += 21) dot(ctx, x, y, .85, '#a0ccc12d');
    }
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.ellipse(w * .79, h * 1.16, w * (.16 + i * .035), 65 + i * 12, -.25, 3.1, 6.3);
      ctx.strokeStyle = '#7db5a22d';
      ctx.stroke();
    }
    ctx.restore();
    cities.forEach(([x, y], i) => {
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 76);
      glow.addColorStop(0, '#76d8b956');
      glow.addColorStop(1, '#76d8b900');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 76, y - 76, 152, 152);
      for (let j = 0; j < 51; j++) {
        const a = j * 2.4 + i * .9;
        const r = 20 + (j * 31 % 46);
        dot(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * .62, j % 6 === 0 ? 2 : 1, j % 6 === 0 ? '#edc979a8' : '#b7e9cb61');
      }
    });
  }

  function vehicle(ctx, path, progress, truck, scale) {
    const [x, y, angle] = at(path, progress);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    const beam = ctx.createLinearGradient(11, 0, 49, 0);
    beam.addColorStop(0, '#ffe5a4b0');
    beam.addColorStop(1, '#ffe5a400');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(12, -2);
    ctx.lineTo(49, -12);
    ctx.lineTo(49, 12);
    ctx.lineTo(12, 2);
    ctx.fill();
    if (!truck) {
      for (let i = 3; i >= 1; i--) {
        const [cx, cy, ca] = at(path, progress - (.25 + .57 * i) * scale / (path[100][0] - path[0][0]) * 31);
        ctx.save();
        // Coaches follow their own point on the curve.
        ctx.rotate(-angle);
        ctx.translate((cx - x) / scale, (cy - y) / scale);
        ctx.rotate(ca);
        if (progress > i * .047) {
          rounded(ctx, -8, -6, 17, 12, 3, '#112932');
          rounded(ctx, -7, -4, 14, 8, 2, i % 2 ? '#83c5a5' : '#c7895a');
          line(ctx, [[-4, -3], [-4, 3]], '#173742', 1);
          line(ctx, [[0, -3], [0, 3]], '#173742', 1);
          line(ctx, [[4, -3], [4, 3]], '#173742', 1);
        }
        ctx.restore();
      }
    }
    if (truck) {
      rounded(ctx, -14, -8, 22, 16, 3, '#102733');
      rounded(ctx, -13, -6, 16, 12, 2, '#8ce6ce');
      rounded(ctx, 4, -5, 9, 10, 3, '#f9c877');
      line(ctx, [[9, -3], [9, 3]], '#235161', 2);
    } else {
      rounded(ctx, -13, -7, 27, 14, 4, '#102733');
      rounded(ctx, -12, -5, 24, 10, 3, '#ffd784');
      rounded(ctx, 5, -4, 4, 8, 1, '#235161');
    }
    dot(ctx, 12, -3, 1.6, '#fff7bb');
    dot(ctx, 12, 3, 1.6, '#fff7bb');
    ctx.restore();
  }

  const smooth = fraction => fraction * fraction * (3 - 2 * fraction);

  window.MarketScene = function createScene(canvas) {
    const parent = canvas.parentElement;
    const labels = [...parent.querySelectorAll('.map-label')];
    const ctx = canvas.getContext('2d');
    const background = document.createElement('canvas');
    const bg = background.getContext('2d');
    let cities, paths, w, h, dpr;

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = background.width = Math.round(w * dpr);
      canvas.height = background.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bg.setTransform(dpr, 0, 0, dpr, 0, 0);
      cities = labels.map(label => {
        const style = getComputedStyle(label);
        return [parseFloat(style.left), parseFloat(style.top)];
      });
      paths = {
        west: buildPath(cities[0], cities[1], h * .045),
        east: buildPath(cities[1], cities[2], -h * .075)
      };
      terrain(bg, w, h, cities);
      bg.lineCap = 'round';
      Object.values(paths).forEach(path => line(bg, path, '#91acb1', 2, [2, 6]));
    }

    function render(route, lane, time, fullRoute) {
      const ready = lane === 'shared' ? .13 : .28;
      const phase = time < ready ? lane : time < .76 ? 'rail' : time < .98 ? 'truck' : 'arrive';
      if (!w || !h) return phase;
      ctx.drawImage(background, 0, 0, w, h);
      ctx.lineCap = 'round';
      const path = paths[route];
      if (fullRoute) line(ctx, paths[route === 'west' ? 'east' : 'west'], '#69928b', 3, [2, 6]);
      const transfer = 80;
      const rail = path.slice(0, transfer + 1);
      const road = path.slice(transfer);
      line(ctx, rail, '#102b35', 13);
      line(ctx, rail, '#d79f57', 7);
      line(ctx, rail, '#253d43', 3);
      line(ctx, rail, '#ffe2a3', 2, [1, 6]);
      line(ctx, road, '#142c35', 11);
      line(ctx, road, '#82d7bf', 6);
      line(ctx, road, '#1a454a', 2, [4, 4]);
      cities.forEach(([x, y], i) => {
        const active = fullRoute || i === 1 || (route === 'west' ? i === 0 : i === 2);
        dot(ctx, x, y, 11, active ? '#90e3c66b' : '#9cb9bf34');
        dot(ctx, x, y, 6, active ? '#b9f2d9' : '#a6babd');
        dot(ctx, x, y, 2.5, '#15333e');
      });
      const [transferX, transferY] = path[transfer];
      dot(ctx, transferX, transferY, 7, '#142c35');
      dot(ctx, transferX, transferY, 4, '#e0f8dc');
      const truck = phase === 'truck' || phase === 'arrive';
      if (truck) {
        vehicle(ctx, path, .8 + .2 * smooth(Math.min(1, (time - .76) / .22)), true, w < 520 ? .89 : 1.08);
      } else {
        const progress = .8 * smooth(Math.max(0, (time - ready) / (.76 - ready)));
        vehicle(ctx, path, progress, false, w < 520 ? .79 : 1.02);
      }
      if (phase === lane) {
        const [x, y] = path[0];
        const count = lane === 'shared' ? 1 : 3;
        for (let i = 0; i < count; i++) {
          const left = x - 6 + (i - (count - 1) / 2) * 15;
          rounded(ctx, left, y + 14, 12, 16, 2, '#ffe4a8');
          line(ctx, [[left + 3, y + 19], [left + 9, y + 19]], '#26494f', 1);
          line(ctx, [[left + 3, y + 23], [left + 8, y + 23]], '#26494f', 1);
        }
      }
      return phase;
    }

    return { resize, render };
  };
})();
