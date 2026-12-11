(() => {
  'use strict';

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = x => (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, x)))) / 2;
  const tooth = new Path2D('M163 63C199 43 216 76 245 68C285 44 321 54 329 88C342 125 313 149 306 181C295 218 297 270 277 301C263 324 251 310 244 280C237 249 240 212 227 209C211 205 209 257 196 285C184 313 163 304 158 277C151 243 158 199 147 169C130 136 124 85 163 63Z');
  const dentin = new Path2D('M231 85C257 90 288 61 310 80C333 103 305 146 296 175C281 222 288 272 268 297C254 320 251 211 229 196C214 186 207 231 201 249C202 216 190 190 196 154C198 122 214 99 231 85Z');
  const pulp = new Path2D('M233 150C245 135 268 132 281 145C288 155 274 182 269 200C262 223 267 272 264 281C256 269 255 219 247 203C239 189 229 188 221 196C222 181 221 165 233 150Z');
  const lens = {x: 459, y: 171, radius: 101};
  const mineralRods = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      mineralRods.push({x: 363 + col * 22 + row * 5, y: 107 + row * 18, shade: (row * 7 + col * 3) % 11});
    }
  }

  function gradient(ctx, x0, y0, x1, y1, colors) {
    const paint = ctx.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, index) => paint.addColorStop(index / (colors.length - 1), color));
    return paint;
  }

  function line(ctx, path, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }

  function circle(ctx, x, y, size, paint) {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fillStyle = paint;
    ctx.fill();
  }

  function drawTooth(ctx, phase, loss, hole) {
    const float = 3 * Math.sin(phase * 1.5);
    ctx.save();
    ctx.translate(0, float + 9);
    ctx.shadowBlur = 30;
    ctx.shadowColor = '#051919';
    ctx.fillStyle = gradient(ctx, 130, 63, 310, 284, ['#eafef9', '#fbf4db', '#78a9a0', '#428487']);
    ctx.fill(tooth);
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.clip(tooth);
    circle(ctx, 182, 104, 65, '#ffffff13');
    ctx.fillStyle = gradient(ctx, 153, 174, 215, 306, ['#afd1bb', '#689c91', '#487b7e']);
    ctx.fill(new Path2D('M129 176Q174 163 205 180Q246 200 319 169L334 318H123Z'));
    ctx.fillStyle = gradient(ctx, 223, 79, 293, 290, ['#ffe6ad', '#cc9d65', '#a07257']);
    ctx.fill(dentin);
    line(ctx, dentin, '#fff0cc88', 2);
    ctx.save();
    ctx.clip(dentin);
    for (let k = 0; k < 13; k++) {
      const y = 88 + k * 13;
      line(ctx, new Path2D(`M197 ${y + 16} Q250 ${y + 48} 324 ${y - 5}`), '#7d503a2e', 1.25);
    }
    ctx.restore();
    ctx.fillStyle = gradient(ctx, 236, 145, 275, 236, ['#ffb6aa', '#c55e6b', '#81394f']);
    ctx.fill(pulp);
    line(ctx, pulp, '#f09f9b', 1.2);
    line(ctx, new Path2D('M252 156Q245 176 256 198Q261 221 261 249'), '#843c57', 2);
    line(ctx, new Path2D('M255 158Q249 172 259 189Q265 207 265 241'), '#ffcfb7', 1.5);
    line(ctx, new Path2D('M145 107C147 70 177 63 200 78C215 88 230 94 248 84'), '#fffef4b0', 4);
    line(ctx, new Path2D('M150 113C142 133 154 162 160 174'), '#e9fffc8a', 2);
    ctx.save();
    ctx.globalAlpha = loss;
    const glow = ctx.createRadialGradient(279, 70, 1, 279, 70, 25);
    glow.addColorStop(0, '#fff9e5');
    glow.addColorStop(.5, '#fffdf2');
    glow.addColorStop(1, '#fffdf200');
    circle(ctx, 279, 70, 25, glow);
    ctx.restore();
    if (hole) {
      const pit = new Path2D('M259 66L268 70L274 83L284 87L295 76L303 60Z');
      ctx.fillStyle = '#472e37';
      ctx.fill(pit);
      line(ctx, pit, '#b97c4d', 2);
    }
    ctx.restore();
    line(ctx, tooth, '#e4f8e379', 1.7);
    line(ctx, new Path2D('M294 75Q328 73 357 116'), '#baf3db9e', 1.6);
    line(ctx, new Path2D('M296 88Q322 105 358 159'), '#baf3db55', 1.2);
    line(ctx, new Path2D('M295 74a17 17 0 1 1-34 0a17 17 0 1 1 34 0'), '#aff7dc', 1.5);
    ctx.restore();
  }

  function drawLens(ctx, phase, loss, hole, recovering) {
    const {x, y, radius} = lens;
    ctx.save();
    ctx.shadowBlur = 26;
    ctx.shadowColor = '#092124';
    circle(ctx, x, y, radius + 4, '#59918b');
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.clip();
    circle(ctx, x, y, radius, gradient(ctx, 392, 83, 510, 260, ['#537f7a', '#254e54', '#162f3d']));

    ctx.fillStyle = gradient(ctx, 403, 106, 514, 264, ['#c1e4ce', '#6faa9d', '#36737c']);
    ctx.fill(new Path2D('M344 104Q409 82 458 120Q520 154 568 131L579 290H344Z'));
    line(ctx, new Path2D('M344 105Q409 82 458 120Q520 154 568 131'), '#f0ffe1', 3);
    for (const rod of mineralRods) {
      const {x: rx, y: ry, shade} = rod;
      const surface = 100 + 36 * ease((rx - 399) / 115);
      if (ry < surface + 8) continue;
      const distance = Math.hypot((rx - 462) * .8, (ry - 139) * 1.35);
      const softened = distance < loss * (31 + (shade % 3) * 4);
      if (hole && distance < 36) continue;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(-.33 + shade * .012);
      ctx.fillStyle = softened ? '#447681' : shade < 4 ? '#d9f2d799' : '#a2d1be85';
      ctx.beginPath();
      ctx.roundRect(-6, -6, 12, 19, 5);
      ctx.fill();
      if (!softened) line(ctx, new Path2D('M-2 -3V9'), '#f2fce98a', 1);
      ctx.restore();
    }
    if (hole) {
      const pit = new Path2D('M423 104Q449 117 460 116Q492 138 520 142L497 147L485 178L465 191L449 175L441 142Z');
      ctx.fillStyle = gradient(ctx, 451, 114, 477, 192, ['#254951', '#242832', '#512f37']);
      ctx.fill(pit);
      line(ctx, new Path2D('M423 104L441 142L449 175L465 191L485 178L497 147L520 142'), '#e2ac77', 2);
    }
    for (let n = 0; n < 19; n++) {
      const drift = (phase * (6 + n % 4) + n * 16) % 52;
      const px = 405 + (n * 23 % 113) + Math.sin(phase + n) * 4;
      const py = (recovering ? 69 + drift : 121 - drift) + (px - 405) * .16;
      const warm = !hole && n / 19 < loss;
      circle(ctx, px, py, 1 + .48 * (n % 3), warm ? '#f7be9a' : '#d9ffebbd');
    }
    ctx.restore();
    line(ctx, new Path2D(`M${x + radius} ${y}a${radius} ${radius} 0 1 1-${2 * radius} 0a${radius} ${radius} 0 1 1 ${2 * radius} 0`), '#c4eee3', 2);
    line(ctx, new Path2D('M371 116Q398 68 444 65'), '#e7fff4ad', 3.5);
  }

  function drawEnamel(ctx, seconds, loss, hole, spot, recovering) {
    for (let i = 0; i < 35; i++) {
      const x = ((i * 127) % 600) + 10;
      const y = ((i * 67) % 286) + 28;
      circle(ctx, x + Math.sin(seconds + i) * 3, y, i % 6 ? 1.05 : 2, i % 4 ? '#83d6bd55' : '#bbefcfa0');
    }
    line(ctx, new Path2D('M23 299C168 341 331 311 398 290S523 273 593 285'), '#91c8b735', 1);
    line(ctx, new Path2D('M30 314C169 359 350 322 412 306S524 284 590 302'), '#91c8b728', 1);
    drawTooth(ctx, seconds, Number(spot && !hole), hole);
    drawLens(ctx, seconds, loss, hole, recovering);
  }

  const pairShape = new Path2D('M-39 0C-49-34-20-53 3-43C30-52 48-32 40-5C38 11 29 19 24 39C15 65 5 51 1 30C-3 52-16 55-24 40C-29 28-34 11-39 0Z');
  const chewShape = new Path2D('M-43-3C-49-34-20-52 2-43C29-53 50-27 44-4C53 27 27 48 5 41C-24 53-48 30-43-3Z');

  function drawCare(ctx, seconds, zone) {
    const wash = ctx.createRadialGradient(236, 95, 30, 236, 95, 211);
    wash.addColorStop(0, '#336461');
    wash.addColorStop(1, '#102e34');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, 480, 222);
    const top = zone === 2;
    if (!top) {
      ctx.fillStyle = gradient(ctx, 180, 113, 180, 195, ['#d88b8d', '#644953', '#4d404c00']);
      ctx.fill(new Path2D('M93 153Q141 111 198 128Q241 148 284 126Q337 108 386 151L386 196H93Z'));
    }
    [192, 288].forEach(x => {
      ctx.save();
      ctx.translate(x, top ? 108 : 98);
      ctx.fillStyle = gradient(ctx, -32, -48, 40, 62, ['#f9f6dc', '#e6f2e2', '#6b9c97']);
      ctx.fill(top ? chewShape : pairShape);
      if (top) line(ctx, new Path2D('M-19-19Q-7-21 0 0Q22-14 27-9M0 0Q5 11 18 20M0 0L-19 13'), '#739f92', 3);
      else line(ctx, new Path2D('M-28-14Q-28-34-8-36'), '#fffff1ce', 3);
      ctx.restore();
    });
    const glide = Math.sin(seconds * 3);
    if (zone === 3) {
      const reflection = Math.floor(seconds / 2.4) % 2;
      if (reflection) { ctx.translate(480, 0); ctx.scale(-1, 1); }
      const floss = new Path2D(`M219 31Q239 43 238 ${76 + glide * 7}Q230 ${95 + glide * 7} 209 ${93 + glide * 7}Q224 ${106 + glide * 7} 238 ${100 + glide * 7}L264 117`);
      line(ctx, floss, '#f4bd6d78', 7);
      line(ctx, floss, '#fff0c9', 2.6);
      return;
    }
    const mirrored = zone === 1;
    const x = (mirrored ? 284 : 195) + glide * 13;
    const y = top ? 133 : 112;
    ctx.save();
    ctx.translate(x, y);
    if (mirrored) ctx.scale(-1, 1);
    ctx.rotate(top ? -.12 : .18);
    ctx.fillStyle = '#308b83';
    ctx.fill(new Path2D('M-141-10H20Q31-10 32 0Q30 13 17 13H-141Q-155 2-141-10Z'));
    const bristles = gradient(ctx, 0, -27, 0, -8, ['#ffead7', '#b9e6dc', '#85cabe']);
    ctx.fillStyle = bristles;
    for (let k = 0; k < 12; k++) ctx.fillRect(k * 4 - 22, -27 + Math.abs(k - 6) * .55, 2.8, 18);
    line(ctx, new Path2D('M-126-3H8'), '#7edcc4', 2);
    ctx.restore();
  }

  // Each canvas only animates in view. Reduced motion retains the same controls and stills.
  function mount(canvas, width, height, paint, animates) {
    const ctx = canvas.getContext('2d');
    let frame = 0;
    let seen = false;
    let previous = null;
    let time = 0;
    const moving = () => seen && !reduced.matches && animates(time / 1000);
    function render(elapsed = 0) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const pixels = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const rows = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== pixels || canvas.height !== rows) {
        canvas.width = pixels;
        canvas.height = rows;
      }
      ctx.setTransform(pixels / width, 0, 0, rows / height, 0, 0);
      ctx.clearRect(0, 0, width, height);
      paint(ctx, time / 1000, elapsed);
    }
    function tick(timestamp) {
      frame = 0;
      const elapsed = previous === null ? 0 : Math.min(timestamp - previous, 60);
      time += elapsed;
      previous = timestamp;
      render(elapsed);
      if (moving()) frame = requestAnimationFrame(tick);
      else previous = null;
    }
    function update() {
      if (!moving() && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = null;
      }
      render();
      if (!frame && moving()) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(update).observe(canvas);
    new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; update(); }).observe(canvas);
    reduced.addEventListener('change', update);
    return {update, reset() { time = 0; previous = null; update(); }};
  }

  window.OralArt = {
    reduced,
    enamel(canvas, position, isPlaying, isCavity, isSpot, advance) {
      return mount(canvas, 620, 346, (ctx, time, elapsed) => {
        if (elapsed) advance(elapsed);
        const day = position();
        const loss = day < 51 ? ease((day - 22) / 29) : 1 - ease((day - 51) / 43);
        drawEnamel(ctx, time, isCavity() ? 1 : loss, isCavity(), isSpot(), day > 51);
      }, isPlaying);
    },
    care(canvas, zone, isPlaying) {
      return mount(canvas, 480, 222, (ctx, time) => drawCare(ctx, time, zone()), isPlaying);
    }
  };
})();
