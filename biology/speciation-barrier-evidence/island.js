(() => {
  const canvas = document.getElementById('island');
  const bridge = document.getElementById('bridge');
  const context = canvas.getContext('2d');
  const layer = document.createElement('canvas');
  const landscape = layer.getContext('2d');
  const width = 1000;
  const height = 440;
  const shore = new Path2D('M-75 262 C1 188 8 76 136 44 C238 18 293 62 369 41 C473 11 528 13 590 42 C642 71 676 58 733 43 C849 7 931 63 953 138 C970 195 1031 202 1039 277 C1050 359 985 414 864 421 C755 428 706 379 619 401 C532 424 472 417 373 420 C276 424 239 391 143 411 C29 435 -50 376 -75 262 Z');
  const channel = new Path2D('M456 -25 C422 41 528 90 492 152 C468 197 423 212 447 256 C475 302 528 326 470 387 C450 411 427 432 416 469 L567 469 C569 425 610 394 600 351 C588 299 551 272 552 233 C553 190 615 147 585 102 C551 49 561 18 573 -25 Z');
  const branch = new Path2D('M492 269 C590 246 653 286 714 320 C777 356 808 349 858 327 C918 301 969 320 1024 356 L1024 406 C957 373 913 349 862 365 C800 390 758 397 695 361 C625 321 586 294 520 314 Z');
  const current = new Path2D('M512 -15 C489 44 554 103 541 138 C528 176 481 211 501 252 C527 301 557 332 532 374 C516 404 495 431 492 466');
  const branchCurrent = new Path2D('M522 284 C651 257 726 379 805 362 C899 342 913 310 1023 382');
  const order = [0, 11, 6, 13, 3, 9, 4, 14, 7, 12, 2, 10, 1, 8, 15, 5];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cssWidth = 0;
  let cssHeight = 0;
  let density = 1;
  let onscreen = false;
  let counts = [8, 8];
  let previous = counts;
  let running = false;
  let started = 0;
  let crossedAt = -Infinity;
  let travelers = null;
  let frame = 0;

  function drawTerrain() {
    landscape.setTransform(layer.width / width, 0, 0, layer.height / height, 0, 0);
    const sea = landscape.createLinearGradient(0, 0, 580, 440);
    sea.addColorStop(0, '#1c4147');
    sea.addColorStop(.49, '#317675');
    sea.addColorStop(1, '#1b505c');
    landscape.fillStyle = sea;
    landscape.fillRect(0, 0, width, height);

    landscape.strokeStyle = '#83d5be21';
    for (const line of [33, 23, 13]) {
      landscape.lineWidth = line;
      landscape.stroke(shore);
    }
    landscape.save();
    landscape.clip(shore);
    const earth = landscape.createLinearGradient(100, 60, 910, 415);
    earth.addColorStop(0, '#c4a35d');
    earth.addColorStop(.25, '#a18751');
    earth.addColorStop(.6, '#527064');
    earth.addColorStop(1, '#253e3b');
    landscape.fillStyle = earth;
    landscape.fillRect(0, 0, width, height);

    // A fixed seed keeps the miniature landscape identical between redraws.
    let seed = 1729;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const range = (low, high) => low + (high - low) * random();

    for (const [x, y, color, radius] of [[173, 188, '#f2ce766b', 225], [332, 333, '#547653a8', 142], [815, 126, '#83a28082', 252], [699, 317, '#263e3bba', 213]]) {
      const area = landscape.createRadialGradient(x, y, 2, x, y, radius);
      area.addColorStop(0, color);
      area.addColorStop(1, '#3a545000');
      landscape.fillStyle = area;
      landscape.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }

    for (let i = 0; i < 36; i++) {
      const x = range(15, 980);
      const y = range(14, 430);
      landscape.beginPath();
      landscape.ellipse(x, y, range(30, 130), range(12, 46), -.26, 0, Math.PI * 2);
      landscape.strokeStyle = x < 500 ? '#ffefb01e' : '#c9eec820';
      landscape.lineWidth = 1.4;
      landscape.stroke();
    }

    for (let i = 0; i < 2200; i++) {
      const x = range(0, 1000);
      const y = range(25, 440);
      landscape.fillStyle = x < 500
        ? (i % 3 ? '#ffe9a34b' : '#523b2944')
        : (i % 3 ? '#b3cf9f46' : '#102a2790');
      landscape.fillRect(x, y, range(.8, 3), range(.8, 2));
    }

    for (let i = 0; i < 230; i++) {
      const x = range(18, 987);
      const y = range(48, 433);
      const stature = range(4, 12);
      landscape.lineCap = 'round';
      landscape.lineWidth = 1.35;
      landscape.strokeStyle = x < 500 ? (i % 3 ? '#e4d387bb' : '#5c7148') : (i % 3 ? '#9aaf86b0' : '#91b7a1');
      landscape.beginPath();
      if (x < 500) {
        landscape.moveTo(x - 4, y - stature / 2);
        landscape.quadraticCurveTo(x, y - 3, x, y);
        landscape.quadraticCurveTo(x + 2, y - stature * .8, x + 6, y - stature);
        landscape.moveTo(x, y);
        landscape.lineTo(x - 1, y - stature);
      } else {
        landscape.ellipse(x, y, stature / 2, 2.2, -.55 + i % 3, 0, Math.PI * 2);
      }
      landscape.stroke();
    }

    for (const [x, y, radius] of [[78, 164, 35], [93, 325, 25], [357, 65, 42], [405, 351, 31], [145, 372, 19], [708, 73, 33], [873, 114, 44], [943, 226, 37], [637, 165, 18], [931, 287, 23], [771, 400, 22]]) {
      for (let i = 0; i < 18; i++) {
        const angle = range(0, Math.PI * 2);
        const offset = range(2, radius);
        const leafX = x + Math.cos(angle) * offset;
        const leafY = y + Math.sin(angle) * offset * .61;
        const leaf = range(3, 10);
        landscape.beginPath();
        landscape.ellipse(leafX + 3, leafY + 5, leaf * 1.22, leaf * .72, -.22, 0, Math.PI * 2);
        landscape.fillStyle = '#143c34a6';
        landscape.fill();
        landscape.beginPath();
        landscape.ellipse(leafX, leafY, leaf * 1.1, leaf * .69, -.22, 0, Math.PI * 2);
        landscape.fillStyle = ['#405b44','#487454','#6f8b60','#8b9e69','#acc484'][i % 5];
        landscape.fill();
      }
    }

    const water = landscape.createLinearGradient(456, 55, 680, 400);
    water.addColorStop(0, '#6cb6a5');
    water.addColorStop(.42, '#3f8f8b');
    water.addColorStop(1, '#307179');
    landscape.lineJoin = 'round';
    for (const river of [channel, branch]) {
      landscape.lineWidth = 11;
      landscape.strokeStyle = '#eddda05a';
      landscape.stroke(river);
      landscape.lineWidth = 4;
      landscape.strokeStyle = '#31685b';
      landscape.stroke(river);
    }
    landscape.fillStyle = water;
    landscape.fill(channel);
    landscape.fill(branch);
    landscape.restore();
  }

  function beetle(x, y, scale, angle, striped, alpha = 1) {
    context.save();
    context.globalAlpha = alpha;
    context.translate(x, y);
    context.rotate(angle);
    context.scale(scale, scale);

    context.beginPath();
    context.ellipse(2, 3, 10, 7, 0, 0, Math.PI * 2);
    context.fillStyle = '#102b24a8';
    context.fill();
    context.strokeStyle = '#242328';
    context.lineWidth = 1.3;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.beginPath();
    for (const x of [-5, 0, 5]) {
      context.moveTo(x - 1, -3);
      context.lineTo(x, -7);
      context.lineTo(x - 3, -8.5);
      context.moveTo(x - 1, 3);
      context.lineTo(x, 7);
      context.lineTo(x - 3, 8.5);
    }
    context.moveTo(8, -2);
    context.lineTo(11, -4.5);
    context.lineTo(12.5, -4);
    context.moveTo(8, 2);
    context.lineTo(11, 4.5);
    context.lineTo(12.5, 4);
    context.stroke();

    context.beginPath();
    context.ellipse(7, 0, 3.7, 3.1, 0, 0, Math.PI * 2);
    context.fillStyle = '#30252b';
    context.fill();
    context.beginPath();
    context.ellipse(-1.8, 0, 8.1, 5.5, 0, 0, Math.PI * 2);
    context.fillStyle = striped ? '#ffc766' : '#9965aa';
    context.fill();
    context.strokeStyle = '#30252b';
    context.lineWidth = 1.15;
    context.stroke();
    if (striped) {
      context.strokeStyle = '#744630';
      context.lineWidth = 1.5;
      context.beginPath();
      for (const y of [-2.6, 2.6]) {
        context.moveTo(-7, y * .6);
        context.quadraticCurveTo(-2.5, y * 1.38, 3.9, y * .8);
      }
      context.stroke();
    } else {
      context.fillStyle = '#ffe9e9';
      for (const [x, y] of [[-6, -1], [-3, 2.6], [0, -2.6], [3, 1]]) {
        context.beginPath();
        context.arc(x, y, 1.2, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.restore();
  }

  function paint(now) {
    frame = 0;
    if (!onscreen || !cssWidth || !cssHeight) return;
    const elapsed = now - started;
    const motion = !reduced.matches;
    context.setTransform(density, 0, 0, density, 0, 0);
    context.drawImage(layer, 0, 0, cssWidth, cssHeight);

    context.save();
    context.scale(cssWidth / width, cssHeight / height);
    context.lineCap = 'round';
    context.lineDashOffset = motion ? -now / 54 : 0;
    context.setLineDash([20, 23, 5, 9, 27, 48]);
    context.strokeStyle = '#d9ffff85';
    context.lineWidth = 1.8;
    context.stroke(current);
    context.stroke(branchCurrent);
    context.restore();

    const fade = motion ? Math.min(1, Math.max(0, elapsed / 540)) : 1;
    const ease = fade * fade * (3 - 2 * fade);
    const scale = Math.min(1.36, .77 + cssWidth / 1580);
    const sway = motion && (running || elapsed < 1050) ? 1 : 0;
    counts.forEach((count, bank) => {
      order.forEach((rank, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        const phase = now / 530 + index * 2.1 + bank;
        const x = cssWidth * ((bank ? .626 : .121) + col * .075) + Math.sin(phase) * 2.4 * sway;
        const y = cssHeight * (.295 + row * (bank ? .103 : .112)) + Math.cos(phase * .66) * 3.8 * sway + (col % 2) * 4;
        const striped = rank < count;
        const wasStriped = rank < previous[bank];
        const angle = (bank ? 2.9 : -.29) + Math.sin(index * 1.7) * .83;
        if (striped !== wasStriped && ease < 1) {
          const leaving = ease < .5;
          const presence = leaving ? 1 - 2 * ease : 2 * ease - 1;
          beetle(x, y, scale * (.72 + .28 * presence), angle, leaving ? wasStriped : striped, presence);
        } else {
          beetle(x, y, scale, angle, striped);
        }
      });
    });

    const travel = (now - crossedAt) / 1100;
    if (motion && travel >= 0 && travel < 1) {
      const bridgeWidth = bridge.offsetWidth;
      const distance = bridgeWidth * 1.6 * (travel * travel * (3 - 2 * travel) - .5);
      const opacity = Math.sin(travel * Math.PI);
      beetle(cssWidth * .5 + distance, cssHeight * .54 - 18, scale * .78, 0, travelers[0], opacity);
      beetle(cssWidth * .5 - distance, cssHeight * .54 + 18, scale * .78, Math.PI, travelers[1], opacity);
    }

    if (motion && (running || elapsed < 1050 || travel < 1)) frame = requestAnimationFrame(paint);
  }

  function queue() {
    if (onscreen && !frame) frame = requestAnimationFrame(paint);
  }

  function resize() {
    cssWidth = canvas.clientWidth;
    cssHeight = canvas.clientHeight;
    if (!cssWidth || !cssHeight) return;
    density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = layer.width = Math.round(cssWidth * density);
    canvas.height = layer.height = Math.round(cssHeight * density);
    drawTerrain();
    queue();
  }

  new ResizeObserver(resize).observe(canvas);
  reduced.addEventListener('change', queue);
  window.RiverIsland = {
    visible(value) {
      onscreen = value;
      queue();
    },
    show(next, hasBridge, playing, crossingPatterns) {
      if (counts !== next) {
        previous = counts;
        counts = next;
        started = performance.now();
        travelers = crossingPatterns;
        crossedAt = travelers ? started : -Infinity;
      }
      if (!hasBridge) crossedAt = -Infinity;
      running = playing;
      queue();
    }
  };
  resize();
})();
