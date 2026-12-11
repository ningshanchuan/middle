(() => {
  'use strict';

  const paths = {
    emilia: [[122, 115], [193, 133], [261, 152], [318, 181], [396, 195], [461, 217], [531, 245], [601, 254]],
    mountains: [[407, 330], [367, 307], [358, 275], [319, 258], [301, 224], [318, 181]]
  };
  const routeDuration = 8400;
  const routeScrubber = document.getElementById('route-progress');
  const routeValue = document.getElementById('route-value');
  const lane = [[65, 354], [132, 236], [233, 192], [326, 222], [412, 254], [558, 204], [664, 220]];
  const walks = [
    [[65, 354], [132, 236], [166, 168], [233, 192], [326, 222], [412, 254], [554, 245]],
    [[621, 411], [558, 339], [435, 315], [382, 312], [309, 324], [316, 378]]
  ];

  function trace(ctx, points, close = false) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
    if (close) ctx.closePath();
  }

  function fill(ctx, points, color, outline) {
    trace(ctx, points, true);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function line(ctx, points, color, width, dash = []) {
    trace(ctx, points);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  const measurements = new Map();
  function pointAlong(points, fraction) {
    if (!measurements.has(points)) {
      const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
      measurements.set(points, { lengths, distance: lengths.reduce((sum, length) => sum + length, 0) });
    }
    const { lengths, distance } = measurements.get(points);
    let remaining = distance * fraction;
    for (let i = 0; i < lengths.length; i++) {
      const start = points[i];
      const end = points[i + 1];
      if (remaining <= lengths[i]) {
        const ratio = remaining / lengths[i];
        return [start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio];
      }
      remaining -= lengths[i];
    }
    return points.at(-1);
  }

  function routeDrawing(ctx, route) {
    const shore = [[539, 0], [504, 44], [497, 77], [526, 111], [518, 139], [536, 173], [574, 193], [601, 232], [635, 253], [649, 283], [697, 312], [720, 356]];
    ctx.fillStyle = '#ead6aa';
    ctx.fillRect(0, 0, 720, 420);
    fill(ctx, [...shore, [720, 0]], '#a8c9c9');
    line(ctx, shore, '#597d7d', 2.5);
    fill(ctx, [[0, 78], [119, 79], [227, 111], [320, 124], [459, 118], [518, 139], [536, 173], [574, 193], [601, 232], [635, 253], [573, 261], [497, 235], [388, 219], [278, 187], [171, 162], [94, 148], [0, 154]], '#ddd8a8');
    fill(ctx, [[0, 181], [83, 184], [172, 206], [250, 209], [335, 236], [386, 246], [495, 268], [579, 290], [647, 327], [698, 359], [720, 420], [0, 420]], '#d5ba8a');
    line(ctx, [[0, 64], [54, 60], [103, 76], [150, 67], [207, 81], [251, 75], [294, 92], [345, 84], [395, 76], [427, 88], [497, 77]], '#7da7a2', 4);
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 10; i++) {
        const x = 15 + i * 65 + row * 16;
        const y = 215 + i * 12 + row * 37 + Math.sin(i * 2) * 14;
        line(ctx, [[x - 12, y + 9], [x, y - 10], [x + 13, y + 9]], '#a88661', 2);
        line(ctx, [[x - 4, y - 4], [x + 1, y - 2], [x + 5, y - 4]], '#f1dbb1', 2);
      }
    }
    for (let i = 0; i < 5; i++) {
      const x = 575 + i % 2 * 63;
      const y = 36 + i * 38;
      line(ctx, [[x, y], [x + 22, y - 4], [x + 41, y]], '#7da8a9', 2);
    }
    const inactive = route === 'emilia' ? 'mountains' : 'emilia';
    line(ctx, paths[inactive], '#887862', 3, inactive === 'mountains' ? [9, 8] : []);
    line(ctx, paths[route], '#fff1c9', 12, route === 'mountains' ? [9, 9] : []);
    line(ctx, paths[route], route === 'emilia' ? '#94442b' : '#325c53', 6, route === 'mountains' ? [9, 9] : []);
    [[122, 115], [318, 181], [601, 254], [407, 330]].forEach(([x, y]) => {
      dot(ctx, x, y, 10, '#fff4da');
      dot(ctx, x, y, x === 318 ? 7 : 5, '#653b2a');
    });
  }

  function routeMarker(ctx, route, time) {
    const fraction = (time ?? 0) / routeDuration;
    const [x, y] = pointAlong(paths[route], fraction <= 1 ? fraction : fraction % 1);
    dot(ctx, x, y, 8, '#fffbe8');
    dot(ctx, x, y, 5, '#915322');
    const percent = Math.round((fraction <= 1 ? fraction : fraction % 1) * 100);
    if (routeValue.value !== percent + '%') {
      routeScrubber.value = percent;
      routeValue.value = percent + '%';
      routeScrubber.setAttribute('aria-valuetext', percent + '%');
    }
  }

  function building(ctx, x, y, width, height, roof, wall = '#f0ce92', awning) {
    const d = width * .28;
    const back = y - d * .57;
    const eave = y - height;
    const edge = x + width;
    fill(ctx, [[x - 4, y + 2], [edge, y + 8], [edge + d + 12, back + 8], [edge + d, back - 3]], '#80603b38');
    fill(ctx, [[x, y], [edge, y], [edge, eave], [x, eave]], wall, '#75533a');
    fill(ctx, [[edge, y], [edge + d, back], [edge + d, back - height], [edge, eave]], '#bf9767', '#75533a');
    fill(ctx, [[x - 4, eave + 1], [x + width * .5, eave - d], [edge + 4, eave + 1]], roof, '#714636');
    fill(ctx, [[x + width * .5, eave - d], [x + width * .5 + d, eave - d * 1.57], [edge + d + 4, back - height + 1], [edge + 4, eave + 1]], roof, '#714636');
    for (let i = 1; i <= 3; i++) {
      line(ctx, [[edge + 3 - i * width / 10, eave - i * d / 5], [edge + d + 2 - i * width / 10, back - height - i * d / 5]], '#6c352c47', 1);
    }
    ctx.fillStyle = '#6d4936';
    ctx.fillRect(x + width * .43, y - height * .47, width * .14, height * .47);
    ctx.fillRect(x + width * .16, y - height * .65, width * .13, height * .19);
    ctx.fillRect(x + width * .71, y - height * .65, width * .13, height * .19);
    if (awning) {
      fill(ctx, [[x + 4, y - height * .55], [edge - 3, y - height * .55], [edge - 6, y - height * .26], [x, y - height * .26]], awning, '#765742');
      for (let i = 1; i <= 3; i++) {
        const bar = x + i * width / 4;
        line(ctx, [[bar + 4, y - height * .55], [bar, y - height * .26]], '#fae4b8', 4);
      }
    }
  }

  function townDrawing(ctx, study) {
    const border = [[59, 217], [117, 120], [351, 84], [582, 104], [666, 186], [660, 311], [580, 405], [385, 449], [147, 405], [57, 335]];
    ctx.fillStyle = '#e8d8ad';
    ctx.fillRect(0, 0, 720, 500);
    const river = [[686, -18], [669, 52], [651, 95], [661, 145], [694, 196], [704, 262], [687, 330], [651, 382], [640, 432], [667, 505]];
    line(ctx, river, '#b5ad86', 31);
    line(ctx, river, '#789e9b', 22);
    line(ctx, river, '#b8cbc0', 2);
    for (let i = 0; i < 25; i++) {
      const x = 44 + i * 27;
      const y = 64 + Math.cos(i / 4) * 20;
      line(ctx, [[x - 7, y + 10], [x, y + 1], [x + 7, y + 10]], '#9b9267', 1.2);
    }
    fill(ctx, border, '#e8cda0');
    const wall = [...border, border[0]];
    line(ctx, wall, '#a47557', 12);
    line(ctx, wall, '#eed1a2', 4, [10, 4]);
    const alleys = [
      lane, [[164, 125], [233, 192], [235, 258], [204, 303], [147, 405]],
      [[351, 84], [328, 161], [326, 222], [309, 324], [343, 439]],
      [[533, 104], [495, 182], [454, 212], [412, 254], [435, 315], [503, 394]],
      [[204, 303], [309, 324], [382, 312], [435, 315], [558, 339], [638, 317]]
    ];
    alleys.forEach(points => line(ctx, points, '#f9e9bf', 16));
    alleys.forEach(points => line(ctx, points, '#c7a47a', 1.5, [2, 6]));
    fill(ctx, [[300, 219], [466, 233], [443, 296], [283, 277]], '#f5e3ba', '#bd996b');
    for (let y = 239; y <= 269; y += 10) {
      line(ctx, [[306, y], [438, y + 7]], '#dcc49b', 1);
    }
    const roofs = ['#9d503e', '#b76a4b', '#a35c49', '#93664f'];
    const houses = [
      [204,149,38,35], [250,162,38,41], [365,141,31,57], [404,154,44,45], [571,150,39,39],
      [113,203,29,35], [278,210,28,30], [364,212,28,33], [512,200,35,40], [596,209,32,32],
      [146,280,35,37], [217,272,33,40], [265,299,33,36], [488,281,34,39], [587,273,31,37],
      [102,323,33,40], [160,344,38,39], [376,347,32,35], [565,325,45,38],
      [185,391,37,34], [226,399,48,48], [383,408,38,48], [432,395,37,37], [488,408,45,41], [560,378,33,39]
    ];
    const sites = [
      [123, 158, 69, 49, study ? '#825447' : '#9d503e', '#f3d7a6'],
      [520, 232, 67, 41, '#9a513d', '#f0cc94', study ? '#3e6c5c' : undefined],
      [274, 371, 85, 58, study ? '#436b62' : '#9d503e', '#f0d6a4']
    ];
    const market = [
      [313, 251, 28, 22, '#9a634c', '#e5c693', '#b76644'],
      [356, 264, 29, 22, '#9a634c', '#e5c693', '#567366'],
      [401, 269, 28, 22, '#9a634c', '#e5c693', '#9d503e']
    ];
    houses.map((house, i) => [...house, roofs[i % roofs.length]])
      .concat(sites, market).sort((a, b) => a[1] - b[1]).forEach(house => building(ctx, ...house));
    if (study) {
      walks.forEach((walk, i) => line(ctx, walk, i === 0 ? '#396655' : '#a65440', 3.5, [5, 8]));
    }
    for (const [x, y] of [[88, 140], [74, 162], [632, 116], [635, 351], [606, 392], [98, 398], [110, 423], [483, 448], [505, 461], [648, 461]]) {
      line(ctx, [[x, y], [x, y - 14]], '#886849', 2);
      dot(ctx, x, y - 16, 8, '#7d875b');
      dot(ctx, x - 2, y - 19, 4, '#adb084');
    }
  }

  function townMarkers(ctx, study, time) {
    const walkers = study ? [...walks, lane] : [lane];
    walkers.forEach((path, i) => {
      const fraction = time == null ? .38 + i * .15 : (time / (9300 + i * 2100) + i * .31) % 1;
      const [x, y] = pointAlong(path, fraction);
      dot(ctx, x, y, 7, '#fff3cc');
      dot(ctx, x, y, 4.5, ['#396655', '#a65440', '#705437'][i]);
    });
  }

  function animateMap(map, width, height, readLayer, drawBase, drawMarkers) {
    const canvas = map.querySelector('canvas');
    const backdrop = document.createElement('canvas');
    const backdropContext = backdrop.getContext('2d');
    const ctx = canvas.getContext('2d');
    if (!ctx || !backdropContext) return () => {};
    let frame = 0;
    let inView = false;
    let layer;
    let started;
    let elapsed = null;
    const paint = time => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(backdrop, 0, 0);
      ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      drawMarkers(ctx, layer, time);
    };
    function tick(time) {
      started ??= time - (elapsed ?? 0);
      elapsed = time - started;
      paint(elapsed);
      frame = requestAnimationFrame(tick);
    }
    function refresh(seekTime) {
      cancelAnimationFrame(frame);
      const next = readLayer();
      if (next !== layer || canvas.width !== backdrop.width || canvas.height !== backdrop.height) {
        if (next !== layer) elapsed = null;
        layer = next;
        backdrop.width = canvas.width;
        backdrop.height = canvas.height;
        backdropContext.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
        drawBase(backdropContext, layer);
      }
      if (typeof seekTime === 'number') elapsed = seekTime;
      paint(elapsed);
      started = undefined;
      if (inView && !map.hasAttribute('data-paused') && !document.hidden) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      refresh();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    return refresh;
  }

  const town = document.getElementById('street-map');
  const region = document.getElementById('route-map');
  const refreshRegion = animateMap(region, 720, 420, () => region.dataset.route, routeDrawing, routeMarker);
  window.BolognaMaps = {
    refreshTown: animateMap(town, 720, 500, () => town.dataset.layer === 'study', townDrawing, townMarkers),
    refreshRegion,
    seekRoute: percent => refreshRegion(routeDuration * percent / 100)
  };
})();
