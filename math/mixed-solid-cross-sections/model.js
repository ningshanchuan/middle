/* Geometry and canvas views for the slice studio. Distances are in model units. */
(() => {
  'use strict';
  const radians = Math.PI / 180;
  const diagonal = Math.SQRT1_2;
  const epsilon = 1e-8;
  const radius = 0.9;
  const tau = 2 * Math.PI;
  const curved = {
    cylinder: { low: -1.3, high: 1.3, tip: false },
    cone: { low: -1.2, high: 1.2, tip: true }
  };
  const cube = Array.from({ length: 8 }, (_, i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
  const faces = [[0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3], [0, 2, 3, 1], [4, 5, 7, 6]];
  const edges = cube.flatMap((_, i) => [1, 2, 4].filter(bit => !(i & bit)).map(bit => [i, i | bit]));
  const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const fan = (count, make) => Array.from({ length: count }, (_, i) => make(tau * i / count, i));

  function plane(height, degrees) {
    const cos = Math.cos(degrees * radians);
    const sin = Math.sin(degrees * radians);
    const slope = sin / cos;
    const point = (u, v) => [diagonal * (u * cos - v), diagonal * (u * cos + v), height + u * sin];
    const flat = ([x, y]) => [diagonal * (x + y) / cos, diagonal * (y - x)];
    const side = ([x, y, z]) => z - height - diagonal * slope * (x + y);
    return { height, degrees, sin, cos, slope, point, flat, side };
  }

  function cubeCut(p) {
    const hits = [];
    const values = cube.map(p.side);
    function add(point, edge) {
      if (!hits.some(hit => Math.hypot(...hit.point.map((x, i) => x - point[i])) < epsilon)) {
        hits.push({ point, flat: p.flat(point), edge });
      }
    }
    edges.forEach(([a, b], i) => {
      const va = values[a], vb = values[b];
      if (Math.abs(va) < epsilon) add(cube[a], null);
      if (Math.abs(vb) < epsilon) add(cube[b], null);
      if (va * vb < 0 && Math.abs(va) >= epsilon && Math.abs(vb) >= epsilon) {
        add(mix(cube[a], cube[b], va / (va - vb)), i);
      }
    });
    const center = hits.reduce(([u, v], hit) => [u + hit.flat[0] / hits.length, v + hit.flat[1] / hits.length], [0, 0]);
    hits.sort((a, b) => Math.atan2(a.flat[1] - center[1], a.flat[0] - center[0]) -
      Math.atan2(b.flat[1] - center[1], b.flat[0] - center[0]));
    return {
      flat: hits.map(hit => hit.flat),
      marks: hits.map(hit => hit.point),
      edgeIds: hits.flatMap(hit => hit.edge === null ? [] : [hit.edge]),
      kind: ['empty', 'point', 'line', 'triangle', p.degrees === 0 ? 'square' : 'quad', 'pentagon', 'hexagon'][hits.length]
    };
  }

  function roundCut(p, solid) {
    const { low, high, tip } = curved[solid];
    const shrink = tip ? radius / (high - low) : 0;
    const reach = tip ? shrink * (high - p.height) : radius;
    const changing = shrink * p.slope;
    let left = -radius, right = radius;
    // Bound the slice by the end faces and by both sides of the silhouette.
    function keep(bias, rate) {
      if (rate > epsilon) right = Math.min(right, bias / rate);
      else if (rate < -epsilon) left = Math.max(left, bias / rate);
      else if (bias < -epsilon) right = -Infinity;
    }
    keep(high - p.height, p.slope);
    keep(p.height - low, -p.slope);
    keep(reach, 1 + changing);
    keep(reach, changing - 1);
    if (left > right + epsilon) return { flat: [], rims: [], marks: [], kind: 'empty' };
    if (right - left < epsilon) {
      const u = (left + right) / (2 * p.cos);
      return { flat: [[u, 0]], rims: [], marks: [p.point(u, 0)], kind: 'point', left, right };
    }
    const halfWidth = x => Math.sqrt(Math.max(0, (reach - changing * x) ** 2 - x ** 2));
    const atApex = tip && Math.abs(p.height - high) < epsilon;
    const samples = atApex ? 2 : 81;
    const upper = Array.from({ length: samples }, (_, i) => {
      const x = left + (right - left) * (1 - Math.cos(Math.PI * i / (samples - 1))) / 2;
      return [x / p.cos, halfWidth(x)];
    });
    const rims = [upper[0], upper.at(-1)].flatMap(([u, v]) => v > 1e-6 ? [[[u, -v], [u, v]]] : []);
    const kind = p.degrees === 0 ? 'circle' : atApex ? (rims.length ? 'triangle' : 'line') :
      rims.length === 2 ? 'twoRims' : rims.length ? 'rim' : 'ellipse';
    const lower = upper.slice().reverse().filter(([, v]) => v > epsilon).map(([u, v]) => [u, -v]);
    return {
      flat: upper.concat(lower),
      rims, kind, left, right,
      marks: rims.flat().map(([u, v]) => p.point(u, v))
    };
  }

  function cut(solid, height, tilt) {
    const p = plane(height, tilt);
    const result = solid === 'cube' ? cubeCut(p) : roundCut(p, solid);
    return { ...result, p, solid, path: result.flat.map(([u, v]) => p.point(u, v)) };
  }

  function frame(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const wide = Math.round(w * ratio), high = Math.round(h * ratio);
    if (canvas.width !== wide || canvas.height !== high) {
      canvas.width = wide;
      canvas.height = high;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(wide / w, 0, 0, high / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function drawPath(ctx, points, { closed = false, fill, line, width = 1, dash = [] } = {}) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(...points[0].slice(0, 2));
    points.slice(1).forEach(([x, y]) => ctx.lineTo(x, y));
    if (closed) ctx.closePath();
    if (fill && points.length > 2) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (line) {
      ctx.strokeStyle = line;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function dot(ctx, [x, y], color, size, square = false) {
    ctx.fillStyle = color;
    if (square) ctx.fillRect(x - size, y - size, size * 2, size * 2);
    else {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, tau);
      ctx.fill();
    }
  }

  function projection(yaw, pitch, scale, cx, cy) {
    const ca = Math.cos(yaw), sa = Math.sin(yaw);
    const cb = Math.cos(pitch), sb = Math.sin(pitch);
    return ([x, y, z]) => {
      const across = ca * x - sa * y;
      const away = sa * x + ca * y;
      return [cx + across * scale, cy - (cb * z - sb * away) * scale, cb * away + sb * z];
    };
  }

  function shell(solid) {
    if (solid === 'cube') return faces.map(f => f.map(i => cube[i]));
    const { low, high, tip } = curved[solid];
    const base = fan(48, a => [radius * Math.cos(a), radius * Math.sin(a), low]);
    const top = base.map(([x, y]) => tip ? [0, 0, high] : [x, y, high]);
    const tiles = base.map((point, i) => [point, base[(i + 1) % base.length], top[(i + 1) % top.length], top[i]]);
    return [base.slice().reverse(), ...tiles, ...(tip ? [] : [top])];
  }
  const shells = Object.fromEntries(['cube', 'cylinder', 'cone'].map(solid => [solid, shell(solid)]));

  function model(canvas, section, yaw, pitch, compact = false) {
    const surface = frame(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const scale = Math.min(w / (compact ? 4.7 : 4.9), h / (compact ? 3.9 : 4.15));
    const project = projection(yaw, pitch, scale, w / 2, h * (compact ? .50 : .51));
    const polygon = (points, style) => drawPath(ctx, points.map(project), style);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (!compact) {
      for (let i = -5; i <= 5; i++) {
        polygon([[i * .43, -2.15, -1.4], [i * .43, 2.15, -1.4]], { line: '#85bcea26' });
        polygon([[-2.15, i * .43, -1.4], [2.15, i * .43, -1.4]], { line: '#85bcea26' });
      }
    }

    const visible = [];
    const panels = shells[section.solid].map((points, i) => {
      const coords = points.map(project);
      const [a, b, c] = coords;
      const front = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
      return { coords, i, front, depth: coords.reduce((sum, p) => sum + p[2] / coords.length, 0) };
    }).sort((a, b) => a.depth - b.depth);
    for (const { coords, i, front } of panels) {
      if (front && section.solid === 'cube') visible.push(faces[i]);
      const fill = front ? '#87caff23' : '#2587d921';
      const line = section.solid !== 'cube' && coords.length > 4 ? '#93d9fc99' : undefined;
      drawPath(ctx, coords, { closed: true, fill, line });
    }
    if (section.solid === 'cube') {
      edges.forEach(([a, b]) => polygon([cube[a], cube[b]], { line: '#8ebcdf7c', dash: [4, 5] }));
    }

    const p = section.p;
    const center = -p.height * p.sin;
    const extent = compact ? 1.44 : 1.69;
    const glass = [[-extent, -extent], [extent, -extent], [extent, extent], [-extent, extent]]
      .map(([u, v]) => p.point(u + center, v));
    polygon(glass, { closed: true, fill: '#62f1da16', line: '#7ce6dc8a', dash: [5, 5] });
    if (!compact) {
      for (const at of [-1, -.5, 0, .5, 1]) {
        polygon([p.point(center + at, -extent), p.point(center + at, extent)], { line: '#a7f4e429' });
        polygon([p.point(center - extent, at), p.point(center + extent, at)], { line: '#a7f4e429' });
      }
    }

    if (section.solid === 'cube') {
      edges.forEach(([a, b], i) => {
        const hit = section.edgeIds.includes(i);
        const front = visible.some(face => face.includes(a) && face.includes(b));
        if (front || hit) polygon([cube[a], cube[b]], { line: hit ? '#ffcf81' : '#a6ddff', width: hit ? 2 : 1.45 });
      });
    }
    const fill = ctx.createLinearGradient(w * .22, h * .34, w * .78, h * .64);
    fill.addColorStop(0, '#ffe4aaef');
    fill.addColorStop(1, '#ffa958d9');
    ctx.shadowColor = '#ffb34b99';
    ctx.shadowBlur = compact ? 8 : 19;
    polygon(section.path, { closed: true, fill, line: '#fff0c0', width: compact ? 2 : 2.4 });
    ctx.shadowBlur = 0;
    for (const line of section.rims || []) {
      polygon(line.map(([u, v]) => p.point(u, v)), { line: '#fff8e7', width: 2.5, dash: [4, 3] });
    }
    section.marks.forEach(point => {
      const xy = project(point);
      dot(ctx, xy, '#19233a', compact ? 4.1 : 5, section.solid !== 'cube');
      dot(ctx, xy, '#fff1c8', compact ? 2.2 : 2.9, section.solid !== 'cube');
    });
  }

  function flat(canvas, section, options = {}) {
    const surface = frame(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const { shadow = false } = options;
    const scale = Math.min(w, h) / 4.25;
    // Center by bounds, preserving size and orientation between views.
    const coords = shadow ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : section.flat;
    const mid = coords.length ? [0, 1].map(axis => {
      const values = coords.map(p => p[axis]);
      return (Math.max(...values) + Math.min(...values)) / 2;
    }) : [0, 0];
    const xy = ([u, v]) => [w / 2 + (u - mid[0]) * scale, h / 2 - (v - mid[1]) * scale];
    ctx.lineJoin = 'round';
    const unit = scale / 2;
    for (let x = w / 2 % unit; x < w; x += unit) {
      drawPath(ctx, [[x, 0], [x, h]], { line: '#b0d8e72a' });
    }
    for (let y = h / 2 % unit; y < h; y += unit) {
      drawPath(ctx, [[0, y], [w, y]], { line: '#b0d8e72a' });
    }
    drawPath(ctx, coords.map(xy), {
      closed: true, fill: shadow ? '#91c9ed49' : '#ffc4784b',
      line: shadow ? '#b4dffd' : '#ffd287', width: 2.4
    });
    if (shadow) return;
    for (const rim of section.rims || []) {
      drawPath(ctx, rim.map(xy), { line: '#fff2d0', width: 2.5, dash: [4, 3] });
      rim.forEach(p => dot(ctx, xy(p), '#fff2d0', 2.5, true));
    }
    if (section.solid === 'cube' || section.kind === 'point') {
      coords.forEach(p => {
        dot(ctx, xy(p), '#12243c', 4.4);
        dot(ctx, xy(p), '#ffe4a7', 2.7);
      });
    }
  }

  function side(canvas, section) {
    const surface = frame(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const { low, high, tip } = curved[section.solid];
    const s = Math.min(w, h) / 3.45;
    const xy = ([x, z]) => [w / 2 + x * s, h / 2 - z * s];
    const outline = [[-radius, low], [radius, low], ...(tip ? [[0, high]] : [[radius, high], [-radius, high]])];
    drawPath(ctx, outline.map(xy), { closed: true, fill: '#5aa2dd2c', line: '#9adcff', width: 1.7 });
    drawPath(ctx, [[0, low], [0, high]].map(xy), { line: '#add9f37f', dash: [3, 5] });
    const p = section.p;
    const line = x => xy([x, p.height + p.slope * x]);
    drawPath(ctx, [line(-1.4), line(1.4)], { line: '#ffd08a99', dash: [4, 5], width: 1.5 });
    if (!section.flat.length) return;
    drawPath(ctx, [line(section.left), line(section.right)], { line: '#ffcd80', width: 3 });
    if (section.kind === 'point') dot(ctx, line(section.left), '#ffdfa0', 3);
    [...new Set((section.rims || []).map(rim => rim[0][0] * p.cos))]
      .forEach(x => dot(ctx, line(x), '#fff2d0', 3, true));
  }

  function orange(canvas, height) {
    const surface = frame(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const r = Math.min(w * .19, h * .40);
    const y = h / 2;
    const left = w * .26, right = w * .74;
    const cutY = y - r * height;
    const slice = r * Math.sqrt(Math.max(0, 1 - height ** 2));
    dot(ctx, [left, y], '#bc581b', r);
    dot(ctx, [right, y], '#e9952936', r);
    drawPath(ctx, [[left - r, y], [left + r, y]], { line: '#ffefc6', dash: [3, 5] });
    drawPath(ctx, [[left - slice, cutY], [left + slice, cutY]], { line: '#fff4d5', width: 3 });
    dot(ctx, [left - slice, cutY], '#fff4d5', 2.8);
    dot(ctx, [left + slice, cutY], '#fff4d5', 2.8);
    dot(ctx, [right, y], '#ffac45', Math.max(2.5, slice));
    if (!slice) return;
    fan(9, a => [right + slice * Math.cos(a), y + slice * Math.sin(a)])
      .forEach(end => drawPath(ctx, [[right, y], end], { line: '#fff0c5a0', width: 1.4 }));
    drawPath(ctx, [[right, y], [right + slice, y]], { line: '#fff4d5', width: 2.5 });
    dot(ctx, [right, y], '#fff4d5', 2.8);
  }

  window.SliceModel = { cut, model, flat, side, orange };
})();
