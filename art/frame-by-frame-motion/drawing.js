/* Original ink-fox artwork. All coordinates are in drawing units. */
window.MotionDrawing = (() => {
  const width = 840;
  const height = 382;
  const floor = 303;
  const ink = '#2d2b23';
  const backdrop = document.createElement('canvas');
  backdrop.width = width * 2;
  backdrop.height = height * 2;
  const bg = backdrop.getContext('2d');
  bg.scale(2, 2);

  function shape(ctx, path, fill, stroke, weight = 1.5) {
    const figure = typeof path === 'string' ? new Path2D(path) : path;
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(figure);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke(figure);
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke) {
    const figure = new Path2D();
    figure.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    shape(ctx, figure, fill, stroke);
  }

  function wash(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    return g;
  }

  let seed = 645;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function spark(ctx, x, y, size, color) {
    shape(ctx, `M${x-size} ${y} Q${x} ${y-1} ${x} ${y-size} Q${x+1} ${y} ${x+size} ${y}
      Q${x} ${y+1} ${x} ${y+size} Q${x-1} ${y} ${x-size} ${y}Z`, color);
  }

  function sprig(ctx, x, y, scale, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    shape(ctx, 'M0 0 Q8 -17 1 -42 M5 -14 Q17 -22 22 -34 M4 -19 Q-7 -25 -12 -35 M2 -32 Q8 -42 12 -49', null, color, 1.3);
    shape(ctx, 'M20 -30 Q20 -40 29 -42 Q29 -34 20 -30 M-10 -32 Q-22 -35 -23 -43 Q-13 -41 -10 -32 M10 -46 Q9 -56 16 -59 Q21 -53 10 -46 M2 -37 Q-7 -42 -6 -49 Q2 -50 2 -37', color);
    ctx.restore();
  }

  function paintBackdrop() {
    const sky = bg.createLinearGradient(0, 0, width, height);
    sky.addColorStop(0, '#142d26');
    sky.addColorStop(.52, '#294e3f');
    sky.addColorStop(1, '#122d26');
    bg.fillStyle = sky;
    bg.fillRect(0, 0, width, height);
    bg.fillStyle = wash(bg, 664, 103, 207, '#b5c99c44');
    bg.fillRect(410, 0, 430, 320);
    ellipse(bg, 658, 109, 55, 55, '#e9d5a4');
    ellipse(bg, 678, 96, 52, 51, '#3c5947');
    for (let i = 0; i < 115; i++) {
      const x = 415 + random() * 425;
      const y = 19 + random() * 253;
      if (Math.hypot(x - 656, y - 105) > 57) ellipse(bg, x, y, .5 + random() * 1.05, .6, '#e6ddac69');
    }
    for (const [x, y, r] of [[486,75,6],[567,113,5],[731,64,7],[758,140,4],[799,94,5],[535,185,4],[613,42,4],[742,220,4]]) {
      spark(bg, x, y, r, '#f9e3a1');
    }
    shape(bg, 'M385 300 Q470 252 519 252 T615 229 Q661 218 704 236 T840 239 V382 H380Z', '#284638');
    shape(bg, 'M391 316 Q504 268 595 278 Q681 288 723 266 Q776 240 840 276 V382 H391Z', '#243f34');
    shape(bg, 'M389 325 Q470 298 565 312 Q660 336 725 302 Q791 274 840 293 V382 H389Z', '#1f3a2f');
    shape(bg, 'M401 310 Q522 293 617 318 T839 295 M421 331 Q494 317 567 331 T794 322 M633 345 Q733 354 802 331', null, '#96aa754a', 1.4);
    for (let i = 0; i < 68; i++) {
      const x = 426 + random() * 410;
      const y = 309 + random() * 72;
      shape(bg, `M${x} ${y} q5 -2 ${3 + random() * 10} -2`, null, '#a8bd9255', .8);
    }
    for (const [x, y, s] of [[478,355,.63],[593,374,.56],[702,355,.83],[722,344,.56],[791,368,1.03],[815,342,.52]]) {
      sprig(bg, x, y, s, '#9bae80');
    }

    bg.save();
    bg.shadowColor = '#0b1b15aa';
    bg.shadowBlur = 28;
    bg.shadowOffsetY = 12;
    shape(bg, 'M77 51 L427 44 L449 301 L414 330 L88 342 Q81 337 81 326Z', '#b3915f');
    bg.restore();
    shape(bg, 'M82 48 L423 43 L445 298 L413 326 L87 340Z', '#f1d9a8', '#a88956');
    const page = new Path2D('M95 42 L425 37 Q424 59 427 96 L444 294 Q418 291 408 321 L96 333 Q87 331 87 323Z');
    const paper = bg.createLinearGradient(80, 45, 445, 319);
    paper.addColorStop(0, '#f8e6bb');
    paper.addColorStop(.49, '#f3deb1');
    paper.addColorStop(1, '#d4ad75');
    shape(bg, page, paper, '#9d8254');
    bg.save();
    bg.clip(page);
    for (let i = 0; i < 24; i++) shape(bg, `M85 ${59+i*12} L449 ${51+i*12}`, null, '#867a5d29', .8);
    for (let i = 0; i < 31; i++) shape(bg, `M${93+i*12} 36 L${89+i*12} 336`, null, '#867a5d25', .8);
    for (let i = 0; i < 1680; i++) {
      const x = 86 + random() * 360;
      const y = 37 + random() * 300;
      const alpha = .075 + random() * .075;
      const length = .3 + random() * 1.1;
      bg.fillStyle = `rgba(97,67,33,${alpha})`;
      bg.fillRect(x, y, length, .7);
    }
    shape(bg, 'M104 287 Q168 269 212 282 Q240 288 270 281 Q314 275 395 293 M103 302 Q156 280 226 295 Q280 306 352 297', null, '#86794796', 1.1);
    shape(bg, 'M105 212 L138 177 L152 190 L190 134 L232 176 L256 146 L310 204 M125 207 L144 192 L159 199 M177 155 L190 134 L207 154 M232 177 L254 152 L272 170', null, '#817c5891', 1.25);
    ellipse(bg, 151, 119, 21, 21, null, '#9f865d');
    ellipse(bg, 151, 119, 25, 25, null, '#9f865d75');
    for (const [x, y, s] of [[122,307,.64],[153,295,.4],[202,315,.33],[338,309,.52],[378,296,.43]]) sprig(bg, x, y, s, '#817e55');
    shape(bg, 'M109 67 L109 57 L132 57 M392 52 L409 52 L409 69 M107 307 L107 318 L132 317', null, '#896b47', 1.3);
    bg.restore();
    shape(bg, 'M408 321 Q415 294 444 294 Q436 307 413 325Z', '#fff0c8', '#a48455');
    shape(bg, 'M410 322 Q425 311 438 304', null, '#b99b69', .8);
    for (let i = 0; i < 9; i++) {
      const y = 73 + i * 27;
      ellipse(bg, 94, y, 3.4, 3.4, '#705d40');
      shape(bg, `M95 ${y+1} C68 ${y+2} 67 ${y-10} 85 ${y-10}`, null, '#a5ab82', 3);
    }
    for (const [x, y, r] of [[454,229,5],[471,209,3],[469,263,4],[488,274,3],[495,242,2]]) {
      spark(bg, x, y, r, '#ffdb8ea0');
    }
  }
  paintBackdrop();

  // Paths are reused for every drawing. The legs and tail get separate transforms.
  const tail = new Path2D('M4 -9 C-21 -5 -35 6 -59 2 C-84 -3 -105 -24 -119 -47 C-127 -59 -126 -65 -129 -70 C-107 -67 -97 -55 -78 -46 C-58 -35 -31 -45 -13 -27 Q-4 -20 4 -9Z');
  const tailTip = new Path2D('M-84 -11 C-98 -18 -111 -33 -119 -47 C-127 -59 -126 -65 -129 -70 C-108 -66 -96 -54 -78 -46 L-76 -36 L-88 -33 L-80 -21Z');
  const torso = new Path2D('M-55 -10 C-53 -37 -26 -43 -1 -34 C14 -29 30 -33 43 -33 C63 -38 68 -18 58 5 C52 28 26 33 8 27 C-10 22 -38 34 -52 19 Q-59 10 -55 -10Z');
  const chest = new Path2D('M29 -29 Q42 -28 53 -35 Q70 -30 63 -10 Q58 15 41 23 Q24 27 11 23 Q25 15 28 5 L21 3 Q29 -9 29 -29Z');
  const earBack = new Path2D('M30 -16 C28 -32 29 -59 38 -64 Q54 -57 58 -29 L58 -9Z');
  const head = new Path2D('M-22 4 Q-30 -17 -16 -29 Q-15 -52 1 -77 C15 -78 27 -43 32 -33 Q51 -33 61 -17 Q71 -8 98 -2 Q104 3 94 11 Q80 24 59 26 Q34 32 11 27 Q-6 28 -17 16 L-26 17Z');
  const innerEar = new Path2D('M-11 -28 Q-10 -49 2 -65 Q12 -61 23 -36 Q5 -37 -11 -28Z');
  const muzzle = new Path2D('M19 1 Q32 -8 43 3 Q55 12 70 4 L92 -3 Q102 0 94 11 Q81 24 59 26 Q35 33 11 27 L-4 23 L3 17 L-10 15Z');
  const scarf = new Path2D('M-8 -4 Q7 10 22 10 L29 20 Q13 22 2 18 L-14 12 Q-21 7 -17 1Z');

  function fox(ctx, p, ghost) {
    const y = floor - 47 + p.dy;
    ctx.save();
    ctx.translate(p.x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (ghost) ctx.setLineDash(ghost === 'previous' ? [7, 6] : [1, 5]);
    const stroke = ghost === 'previous' ? '#edfff1' : ghost ? '#fff0b6' : ink;
    function draw(path, fill, weight = 2.35) {
      if (ghost) shape(ctx, path, null, '#213a30a0', weight + 1.6);
      shape(ctx, path, ghost ? null : fill, stroke, weight);
    }

    ctx.save();
    ctx.translate(-42, -7);
    ctx.rotate(p.tail * Math.PI / 180);
    draw(tail, '#ba602c');
    if (!ghost) {
      draw(tailTip, '#ffe7b7', 1.4);
      shape(ctx, 'M-106 -49 Q-83 -23 -60 -18 Q-41 -15 -26 -21 M-71 -34 Q-54 -31 -44 -33 M-60 -6 Q-44 -2 -28 -9', null, '#6e4735', 1);
    }
    ctx.restore();

    function leg(hip, reach, lift, back) {
      const knee = hip + reach * .54 - 5;
      const toe = hip + reach;
      const sole = 47 - lift;
      draw(`M${hip-8} 9 Q${hip+5} 5 ${hip+13} 19 Q${knee+10} ${sole-14} ${toe+1} ${sole-7}
        Q${toe+15} ${sole-8} ${toe+17} ${sole-1} Q${toe+13} ${sole+3} ${toe-4} ${sole+1}
        Q${toe-11} ${sole-1} ${knee-5} ${sole-13} Q${hip-7} 15 ${hip-8} 9Z`, back ? '#935635' : '#e29b54');
      if (!ghost) shape(ctx, `M${toe+8} ${sole-3} l3 2 M${toe+3} ${sole-3} l2 2`, null, ink, 1);
    }

    leg(-39, p.hind * -.77 + 12, p.backLift * .46 + 3, true);
    leg(26, p.fore * -.55 - 7, p.frontLift * .55 + 4, true);
    leg(-34, p.hind, p.backLift, false);
    leg(37, p.fore, p.frontLift, false);

    ctx.save();
    ctx.rotate(p.lean * Math.PI / 180);
    ctx.scale(p.stretch, 1 / Math.sqrt(p.stretch));
    draw(torso, '#e8954a');
    if (!ghost) {
      draw(chest, '#ffe7b6', 1.15);
      shape(ctx, 'M-48 -11 Q-40 -31 -14 -31 M-43 -7 Q-32 -26 -17 -24 M-47 4 q6 13 13 14 M-35 7 l5 8 M-27 6 l5 6 M-4 14 l4 4 M4 13 l5 4', null, '#915439', 1.05);
    }
    ctx.translate(37, -38);
    ctx.rotate(p.nod * Math.PI / 180);
    if (!ghost) {
      draw(scarf, '#7abda1', 1.7);
      draw('M-12 9 Q-25 19 -45 16 L-33 26 L-49 31 Q-29 35 -9 18Z', '#9fd1af', 1.6);
    }
    draw(earBack, '#a85b36');
    draw(head, '#eda454');
    if (!ghost) {
      draw(innerEar, '#af664c', 1.5);
      draw(muzzle, '#ffe9c2', 1.2);
      shape(ctx, 'M88 -3 Q98 -6 101 0 Q103 4 97 7 Q89 5 88 -3Z', ink);
      shape(ctx, 'M88 13 Q79 20 70 16 M16 -20 Q27 -25 37 -21 M-15 5 q9 1 13 -4 M-8 -2 q5 1 9 -3 M44 21 l-4 3 M51 23 l-4 3', null, ink, 1.3);
      if (p.blink > .5) shape(ctx, 'M42 -9 Q48 -4 55 -9', null, ink, 2.6);
      else {
        ellipse(ctx, 49, -8, 4.6, 6.1, ink);
        ellipse(ctx, 50.5, -10.4, 1.4, 1.6, '#fff6d8');
      }
      ellipse(ctx, 21, 12, 5.6, 2.6, '#d27b54');
    }
    ctx.restore();
    ctx.restore();
  }

  function camera(canvas) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const scale = Math.min(w / width, h / height);
    return {w, h, scale, left: (w - width * scale) / 2, top: (h - height * scale) / 2};
  }

  function canvasContext(canvas, {w, h, scale, left, top}) {
    if (!w || !h) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(w * pixelRatio);
    const pixelsHigh = Math.round(h * pixelRatio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, pixelRatio * left, pixelRatio * top);
    return ctx;
  }

  function render(canvas, pose, previous, next) {
    const ctx = canvasContext(canvas, camera(canvas));
    if (!ctx) return;
    ctx.drawImage(backdrop, 0, 0, width, height);
    ellipse(ctx, pose.x + 13, floor + 2, 62, 7.5, '#172c2456');
    ellipse(ctx, pose.x + 40, floor + 2, 30, 4.5, '#172c2448');
    if (previous) fox(ctx, previous, 'previous');
    if (next) fox(ctx, next, 'next');
    fox(ctx, pose);
  }

  function thumbnail(canvas, pose) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const scale = Math.min(w / 375, h / 220);
    const ctx = canvasContext(canvas, {
      w, h, scale,
      left: w / 2 - (pose.x - 5) * scale,
      top: h / 2 - (floor - 75) * scale
    });
    if (!ctx) return;
    ctx.drawImage(backdrop, 0, 0, width, height);
    ellipse(ctx, pose.x + 13, floor + 2, 62, 7.5, '#172c2456');
    fox(ctx, pose);
  }

  function handlePosition(canvas, pose) {
    const {scale, left, top} = camera(canvas);
    return {left: left + (pose.x + 7) * scale, top: top + (floor - 12 + pose.dy) * scale};
  }

  return {render, thumbnail, camera, handlePosition};
})();
