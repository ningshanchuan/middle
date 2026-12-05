/* The stand and both build orientations share the same dimensions, in millimeters. */
const PrintDrawing = (() => {
  const part = ['#a2e6cf', '#409c87', '#27776b'];
  const support = ['#ffe0a0', '#d29a4f', '#ac7638'];
  const label = ['#ffe5a4', '#efbb6a', '#be8541'];
  const sag = ['#ffc2b3', '#f48778', '#a84e52'];

  function path(ctx, points, fill, stroke) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function prism(ctx, point, { x, y, z, w, d, h, color }, seams = true) {
    const bottom = [point(x, y, z), point(x + w, y, z), point(x + w, y + d, z), point(x, y + d, z)];
    const top = [point(x, y, z + h), point(x + w, y, z + h), point(x + w, y + d, z + h), point(x, y + d, z + h)];
    const edge = '#123f38';
    path(ctx, [top[1], top[2], bottom[2], bottom[1], top[1]], color[2], edge);
    path(ctx, [top[2], top[3], bottom[3], bottom[2], top[2]], color[1], edge);
    path(ctx, [...top, top[0]], color[0], edge);
    if (!seams) return;
    ctx.lineWidth = .8;
    for (let gap = 1.25; gap < h - .35; gap += 1.25) {
      const level = z + h - gap;
      path(ctx, [point(x + w, y, level), point(x + w, y + d, level), point(x, y + d, level)], null, '#123f386e');
    }
    ctx.lineWidth = 1.6;
  }

  function stand(wall, hasSupport, hasSag) {
    const boxes = [
      { x: 0, y: 0, z: 0, w: 32, d: 48, h: 3, color: part },
      { x: 15.4 - wall, y: 0, z: 3, w: wall, d: 48, h: 13, color: part },
      { x: 22.8, y: 0, z: 3, w: wall, d: 48, h: 15, color: part },
      { x: 18, y: 0, z: 13, w: 4.8, d: 48, h: 5, color: part }
    ];
    if (hasSupport) {
      for (let y = 0; y < 48; y += 6) boxes.push({ x: 18.25, y, z: 3, w: 4.5, d: 1.25, h: 10, color: support });
    }
    if (hasSag) {
      for (let y = 0; y < 48; y += 4) {
        const drop = 1.1 + (y % 12) * .21;
        boxes.push({ x: 17.5, y, z: 13 - drop, w: 1.7, d: 3.3, h: drop + 1, color: sag });
      }
    }
    return boxes;
  }

  function project(cx, cy, scale, length, depth) {
    return (x, y, z) => [
      cx + scale * ((x - length / 2) * .95 - (y - depth / 2) * .72),
      cy + scale * ((x - length / 2) * .38 + (y - depth / 2) * .43 - z * .92)
    ];
  }

  function plate(ctx, point, x, y) {
    const boundary = z => [point(-7, -7, z), point(x + 7, -7, z), point(x + 7, y + 7, z), point(-7, y + 7, z)];
    const [a, b, c, d] = boundary(0);
    const [, lowerB, lowerC, lowerD] = boundary(-2);
    path(ctx, [b, c, d, lowerD, lowerC, lowerB, b], '#2d665a', '#569383');
    path(ctx, [a, b, c, d, a], '#164239', '#72b6a3');
    ctx.lineWidth = 1;
    for (let i = -2; i < x + 6; i += 4) path(ctx, [point(i, -7, 0), point(i, y + 7, 0)], null, '#69a89b4d');
    for (let i = -2; i < y + 6; i += 4) path(ctx, [point(-7, i, 0), point(x + 7, i, 0)], null, '#69a89b4d');
    ctx.lineWidth = 1.6;
  }

  function showCover(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 1.6;
    const point = project(485, 521, 9.3, 32, 48);
    plate(ctx, point, 32, 48);
    const [base, front, back, lip] = stand(2, false, false);
    prism(ctx, point, base);
    prism(ctx, point, back);
    prism(ctx, point, lip);
    prism(ctx, point, { x: 15.6, y: 3, z: 10, w: 2.2, d: 42, h: 37, color: label }, false);
    for (const [z, d] of [[37, 24], [32, 17], [29, 20]]) {
      path(ctx, [point(17.82, 38, z), point(17.82, 38 - d, z)], null, '#805723');
    }
    prism(ctx, point, front);
  }

  function showSketch(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2;
    for (let x = 25; x < 640; x += 22) path(ctx, [[x, 12], [x, 388]], null, '#4b817340');
    for (let y = 14; y < 400; y += 22) path(ctx, [[21, y], [619, y]], null, '#4b817340');
    ctx.lineWidth = 3;
    path(ctx, [[100, 310], [450, 310], [450, 280], [370, 280], [370, 120], [308, 120], [308, 169], [348, 169], [348, 280], [254, 280], [254, 140], [232, 140], [232, 280], [100, 280], [100, 310]], '#61ad9a', '#b8f2dd');
    ctx.lineWidth = 2;
    const dim = '#ffdb8b';
    path(ctx, [[254, 134], [254, 87], [308, 87], [308, 114]], null, dim);
    path(ctx, [[262, 81], [254, 87], [262, 93]], null, dim);
    path(ctx, [[300, 81], [308, 87], [300, 93]], null, dim);
    path(ctx, [[378, 120], [492, 120], [492, 310], [458, 310]], null, dim);
    path(ctx, [[486, 128], [492, 120], [498, 128]], null, dim);
    path(ctx, [[486, 302], [492, 310], [498, 302]], null, dim);
    path(ctx, [[100, 315], [100, 342], [450, 342], [450, 315]], null, dim);
    path(ctx, [[108, 336], [100, 342], [108, 348]], null, dim);
    path(ctx, [[442, 336], [450, 342], [442, 348]], null, dim);
  }

  function showBuild(canvas, result, group, total) {
    const ctx = canvas.getContext('2d');
    const { orientation, thickness, hasSupport, hasSag } = result;
    const onEnd = orientation === 'end';
    const depth = onEnd ? 18 : 48;
    const height = onEnd ? 48 : 18;
    const point = project(450, onEnd ? 484 : 438, 8.7, 32, depth);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineWidth = 1.6;
    plate(ctx, point, 32, depth);
    const built = height * group / total;
    const boxes = stand(thickness, hasSupport, hasSag && group >= 9).map(box => onEnd
      ? { ...box, y: box.z, z: box.y, d: box.h, h: box.d } : box);
    // Draw from the bed up, back to front within each band.
    boxes.sort((a, b) => a.x + a.y - b.x - b.y);
    for (let low = 0; low < built; low += height / total) {
      const high = Math.min(built, low + height / total);
      for (const box of boxes) {
        const z = Math.max(box.z, low);
        const h = Math.min(box.z + box.h, high) - z;
        if (h > .01) prism(ctx, point, { ...box, z, h });
      }
    }
  }

  return { showCover, showSketch, showBuild };
})();
