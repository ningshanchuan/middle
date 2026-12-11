/* Lines and surfaces are drawn in model coordinates so that the brass deck pivots at its hinge. */
function makeInterviewModel(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return Object.assign(() => {}, { resize() {} });
  const width = 800;
  const height = 480;
  const origin = [383, 274];
  const point = ([x, y, z = 0]) => [origin[0] + .92 * x + .60 * y, origin[1] + .23 * x - .42 * y - z];

  function polygon(points, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    points.forEach((vertex, index) => {
      if (index === 0) ctx.moveTo(...vertex);
      else ctx.lineTo(...vertex);
    });
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function plane(points, fill, stroke, weight) {
    polygon(points.map(point), fill, stroke, weight);
  }

  function disc([x, y], rx, ry, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function box(x, y, z, w, d, h, colors) {
    const [top, front, side] = colors;
    plane([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], front);
    plane([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], side);
    plane([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
  }

  const marble = ['#b0a58a', '#7b755f', '#675e4c'];
  const wood = ['#b47b50', '#7a4b38', '#553331'];
  const brass = ['#f2ca80', '#ba7740', '#81502e'];
  const steel = ['#75958e', '#395f5b', '#2b4545'];
  const river = ctx.createLinearGradient(275, 163, 475, 338);
  river.addColorStop(0, '#153c42');
  river.addColorStop(.6, '#3c8581');
  river.addColorStop(1, '#67a49a');

  function background(ctx) {
    const light = ctx.createRadialGradient(420, 160, 14, 395, 205, 460);
    light.addColorStop(0, '#305653');
    light.addColorStop(.58, '#173a3e');
    light.addColorStop(1, '#0d242c');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, width, height);
  }

  function grid() {
    for (let i = 0; i < 42; i++) {
      const y = 190 + 9 * i;
      polygon([[0, y - 162], [800, y + 31]], null, 'rgba(142,196,180,.055)');
    }
    for (let i = -9; i < 20; i++) {
      const x = 57 * i;
      polygon([[x, 480], [x + 330, 77]], null, 'rgba(142,196,180,.055)');
    }
    for (let i = 0; i < 8; i++) {
      disc([410, 328 + 2 * i], 257 - i * 9, 79 - i * 4, 'rgba(5,14,20,.075)');
    }
  }

  function riverBed(seconds) {
    box(-274, -132, -28, 548, 264, 24, wood);
    box(-266, -124, -4, 532, 248, 9, marble);
    plane([[-119, -124, 6], [111, -124, 6], [111, 124, 6], [-119, 124, 6]], river);
    plane([[-115, -124, 6], [-106, -124, 6], [-106, 124, 6], [-115, 124, 6]], '#317570');
    plane([[103, -124, 6], [109, -124, 6], [109, 124, 6], [103, 124, 6]], '#315e5c');
    for (let i = 0; i < 29; i++) {
      const x = -101 + ((31 * i + 8) % 196);
      const y = -119 + ((19 * i + 5) % 228);
      const sweep = seconds * 1.8;
      const shine = .15 + .07 * Math.sin(i + seconds * .75);
      plane([[x, y, 7], [x + 4, y + 7 + sweep % 7, 7], [x + 1, y + 17, 7]], null, `rgba(216,250,220,${shine})`);
    }
    for (const x of [-257, 135]) {
      for (let i = 0; i < 6; i++) {
        const y = -110 + i * 41;
        plane([[x, y, 6], [x + 110, y, 6]], null, '#9c9076');
      }
    }
    for (const x of [-241, 210]) {
      box(x, 65, 5, 33, 38, 8, steel);
      box(x + 4, 70, 13, 25, 27, 5, ['#98a194', '#405653', '#354b4a']);
      disc(point([x + 17, 82, 19]), 2.7, 1.5, '#f3cb7d');
    }
    for (const x of [-154, 111]) {
      box(x, -50, 5, 43, 100, 29, marble);
      box(x - 2, -52, 34, 47, 104, 5, brass);
      for (const y of [-44, 37]) box(x + 7, y, 39, 25, 8, 12, steel);
    }
    box(-221, -36, 5, 68, 72, 28, marble);
    box(155, -36, 5, 69, 72, 28, marble);
    for (const x of [-220, 154]) {
      box(x, -37, 33, 68, 74, 6, steel);
      for (let i = 0; i < 6; i++) {
        const rung = x + i * 11 + 4;
        plane([[rung, -35, 39.2], [rung, 35, 39.2]], null, 'rgba(220,238,209,.23)');
      }
    }
    box(-192, -84, 5, 47, 28, 18, ['#a77e5b', '#8e6449', '#6c4433']);
    box(-189, -82, 23, 41, 24, 3, brass);
    disc(point([-170, -69, 29]), 6, 3.4, '#9c5441', '#f2c67b');
    plane([[-191, -65, 16], [-199, -50, 9], [-189, -31, 9], [-187, -12, 17]], null, '#392b29', 2);
  }

  function deck(angle, jammed) {
    const hinge = -131;
    const xLen = 259;
    const bridge = (u, y, v = 0) => [
      hinge + u * Math.cos(angle) - v * Math.sin(angle), y,
      42 + u * Math.sin(angle) + v * Math.cos(angle)
    ];
    const edge = (coords, fill, stroke, weight) =>
      plane(coords.map(([u, y, v]) => bridge(u, y, v)), fill, stroke, weight);

    edge([[0, 35, 2], [xLen, 35, 2], [xLen, 35, 34], [0, 35, 34]], 'rgba(231,180,103,.11)');
    for (const y of [36, -36]) {
      const drawRail = () => {
        edge([[0, y, 33], [xLen, y, 33]], null, y > 0 ? '#e4b06a' : '#ffd68c', 4);
        edge([[0, y, 36], [xLen, y, 36]], null, '#ffdf9c', 1);
        for (let u = 0; u < xLen; u += 32) {
          edge([[u, y, 1], [u, y, 31], [Math.min(u + 32, xLen), y, 1]], null, '#dbaa67', 2.4);
        }
        edge([[xLen, y, 2], [xLen, y, 34]], null, '#f2c27b', 3);
      };
      if (y > 0) {
        drawRail();
        edge([[0, -36, 1], [xLen, -36, 1], [xLen, 36, 1], [0, 36, 1]], '#72857a');
        edge([[0, -36, -8], [xLen, -36, -8], [xLen, -36, 1], [0, -36, 1]], '#b47240');
        edge([[xLen, -36, -8], [xLen, 36, -8], [xLen, 36, 1], [xLen, -36, 1]], '#71462f');
        for (let u = 7; u < xLen; u += 12) {
          edge([[u, -33, 1.3], [u, 33, 1.3]], null, 'rgba(25,60,57,.46)');
        }
        edge([[0, 0, 1.5], [xLen, 0, 1.5]], null, 'rgba(241,228,180,.65)');
      } else {
        drawRail();
      }
    }
    box(-145, -48, 39, 29, 9, 14, brass);
    box(-144, 39, 39, 27, 9, 13, brass);
    const pin = point([-136, -52, 49]);
    polygon([[pin[0] - 12, pin[1] + 5], pin, [pin[0] + 9, pin[1] - (jammed ? 8 : 5)]], null, '#9f632e', 8);
    polygon([[pin[0] - 14, pin[1] + 3], [pin[0] + 9, pin[1] - (jammed ? 9 : 6)]], null, '#ffce72', 4);
    return pin;
  }

  function detail(pin, seconds, reveal) {
    const [px, py] = pin;
    const center = [576, 128];
    ctx.globalAlpha = reveal;
    ctx.setLineDash([4, 5]);
    disc(pin, 24, 22, 'rgba(252,198,112,.1)', '#ffcb7e', 1.3);
    polygon([[px + 23, py - 10], [px + 62, py - 52], [center[0] - 54, center[1] + 12]], null, '#f4b970', 1.4);
    ctx.setLineDash([]);
    disc(center, 59, 59, 'rgba(8,26,31,.56)');
    disc(center, 53, 53, '#162f35', '#e4b475', 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(...center, 50, 0, Math.PI * 2);
    ctx.clip();
    for (let i = -4; i < 5; i++) {
      polygon([[center[0] - 55, center[1] + 16 * i], [center[0] + 54, center[1] + 16 * i]], null, '#26484a');
      polygon([[center[0] + 16 * i, center[1] - 55], [center[0] + 16 * i, center[1] + 55]], null, '#26484a');
    }
    ctx.translate(...center);
    const shift = Math.max(0, Math.min(1, (seconds - 15.7) / 1.8));
    ctx.rotate(-.55 + .55 * shift);
    polygon([[-31, -9], [31, -9], [31, 9], [-31, 9]], '#bc7a3d');
    polygon([[-31, -9], [31, -9], [31, -4], [-31, -4]], '#ffe0a0');
    disc([-31, 0], 6, 9, '#e1a557', '#ffe0a0');
    disc([31, 0], 5.5, 8.5, '#925a2b');
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  const ease = n => {
    const t = Math.max(0, Math.min(1, n));
    return t * t * (3 - 2 * t);
  };

  const backdrop = document.createElement('canvas');
  backdrop.width = width;
  backdrop.height = height;
  background(backdrop.getContext('2d'));
  let zoom = 0;
  let left = 0;
  let top = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const density = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(rect.width * density);
    const pixelHeight = Math.round(rect.height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    zoom = Math.min(pixelWidth / width, pixelHeight / height);
    left = (pixelWidth - width * zoom) / 2;
    top = (pixelHeight - height * zoom) / 2;
  }

  function paint(seconds) {
    if (!zoom) return;
    ctx.setTransform(zoom, 0, 0, zoom, left, top);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.drawImage(backdrop, 0, 0);
    grid();
    riverBed(seconds);
    // A tiny stalled twitch and a full lift after the illustrated pin is aligned.
    const twitch = .06 * (ease((seconds - 1) / 1.4) - ease((seconds - 3.3) / 1.1));
    const lift = .68 * ease((seconds - 16.9) / 3);
    const pin = deck(.055 + twitch + lift, seconds < 17);
    detail(pin, seconds, .40 + .60 * ease((seconds - 10) / 2));
  }
  paint.resize = resize;
  resize();
  return paint;
}
