(() => {
  const TAU = 2 * Math.PI;
  const palette = {
    carbon: { line: '#185d52', glow: '#91f5d6', core: '#ecfff6' },
    energy: { line: '#815223', glow: '#ffd078', core: '#fff1b2' },
    heat: { line: '#8a4637', glow: '#ffb697', core: '#ffe4bb' }
  };

  const locations = {
    sun: [.15, .29], air: [.51, .27], grass: [.16, .49],
    hopper: [.50, .49], bird: [.82, .49], litter: [.20, .80],
    fungi: [.55, .80], heat: [.86, .80]
  };

  const bends = {
    'sun:grass': [-.16, .00], 'air:grass': [-.04, -.13],
    'grass:hopper': [0, -.12], 'hopper:bird': [0, -.12],
    'grass:litter': [-.14, 0], 'hopper:litter': [-.01, .12],
    'grass:air': [-.17, -.04], 'hopper:air': [.14, -.07], 'bird:air': [.05, -.17],
    'grass:heat': [-.04, .24], 'hopper:heat': [.05, .12], 'bird:heat': [.13, .02],
    'litter:fungi': [0, -.08], 'fungi:air': [.15, -.04], 'fungi:heat': [0, -.13]
  };

  function ellipse(ctx, x, y, rx, ry, color, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function leaf(ctx, x, y, size, tilt, fill, vein) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-.35 * size, -.30 * size, -.27 * size, -.69 * size, 0, -size);
    ctx.bezierCurveTo(.27 * size, -.69 * size, .35 * size, -.30 * size, 0, 0);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -.83 * size);
    ctx.strokeStyle = vein;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function ridge(ctx, w, h, height, color, offset) {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let step = 0; step <= 45; step += 1) {
      const x = step / 45;
      const y = height + .033 * Math.sin(x * 9 + offset) + .014 * Math.sin(x * 16 + offset);
      ctx.lineTo(x * w, y * h);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function grasshopper(ctx, size) {
    ctx.scale(size, size);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ellipse(ctx, 0, 20, 30, 5, '#13393044');
    ctx.strokeStyle = '#204839';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-32, -18);
    ctx.lineTo(-16, 13);
    ctx.lineTo(-28, 18);
    ctx.moveTo(12, 2);
    ctx.lineTo(8, 15);
    ctx.lineTo(20, 16);
    ctx.moveTo(20, 0);
    ctx.lineTo(26, 12);
    ctx.lineTo(34, 12);
    ctx.stroke();
    ellipse(ctx, -5, -3, 28, 9, '#759449', -.19);
    ellipse(ctx, -9, -1, 23, 5, '#355f41', -.15);
    ellipse(ctx, 18, -9, 10, 9, '#b7b665');
    ellipse(ctx, 22, -11, 3, 3, '#192f26');
    ellipse(ctx, 23, -12, 1, 1, '#f6f5d7');
    ctx.strokeStyle = '#31523a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(22, -15);
    ctx.quadraticCurveTo(30, -29, 40, -24);
    ctx.moveTo(20, -14);
    ctx.quadraticCurveTo(22, -28, 32, -30);
    ctx.stroke();
  }

  function bird(ctx, size) {
    ctx.scale(size, size);
    ellipse(ctx, 4, 22, 29, 5, '#13393040');
    ctx.strokeStyle = '#52392f';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.lineTo(-4, 19);
    ctx.lineTo(-12, 19);
    ctx.moveTo(6, 7);
    ctx.lineTo(7, 17);
    ctx.lineTo(1, 18);
    ctx.stroke();
    ellipse(ctx, 23, -2, 28, 5, '#35483d', -.4);
    ellipse(ctx, 2, -2, 25, 16, '#5a6c50', -.14);
    ellipse(ctx, -9, 2, 17, 12, '#c77d55', .30);
    ellipse(ctx, 10, -6, 23, 8, '#405644', .16);
    ellipse(ctx, -17, -15, 12, 11, '#415b48');
    ellipse(ctx, -21, -15, 4, 4, '#e9e1bc');
    ellipse(ctx, -22, -15, 2.5, 2.5, '#233228');
    ctx.beginPath();
    ctx.moveTo(-27, -16);
    ctx.lineTo(-38, -13);
    ctx.lineTo(-27, -10);
    ctx.closePath();
    ctx.fillStyle = '#e5a74d';
    ctx.fill();
  }

  function mushrooms(ctx, size) {
    ctx.scale(size, size);
    const caps = [[-20, -4, 15, '#db915d'], [3, -15, 22, '#c5714c'], [24, 3, 12, '#e6a570']];
    for (const [x, y, r, fill] of caps) {
      ctx.fillStyle = '#d9ca9c';
      ctx.fillRect(x - 2.5, y + 1, 5, 19 - y);
      ellipse(ctx, x, y + 3, r, 4.5, '#e3c487');
      ctx.beginPath();
      ctx.ellipse(x, y + 2, r, r * .65, 0, Math.PI, TAU);
      ctx.fillStyle = fill;
      ctx.fill();
      ellipse(ctx, x - r * .30, y - r * .30, r * .17, 1.7, '#fae7b0a0', -.4);
    }
  }

  function makeBackdrop(ctx, w, h) {
    let seed = 739391;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const sky = ctx.createLinearGradient(0, 0, 0, h * .58);
    sky.addColorStop(0, '#79a99e');
    sky.addColorStop(.56, '#c1cdb0');
    sky.addColorStop(1, '#fbe3a6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const [sx, sy] = locations.sun;
    const sunRadius = Math.min(h * .083, w * .102);
    const halo = ctx.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, sunRadius * 3);
    halo.addColorStop(0, '#ffe8a5');
    halo.addColorStop(.46, '#ffe3a899');
    halo.addColorStop(1, '#ffe3a800');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, w, h * .52);
    ellipse(ctx, sx * w, sy * h, sunRadius, sunRadius, '#ffedb5');
    ctx.strokeStyle = '#fff2d06e';
    for (let i = 1; i <= 3; i += 1) {
      ctx.beginPath();
      ctx.arc(sx * w, sy * h, sunRadius + i * 5, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < 22; i += 1) {
      const radius = 8 + rand() * 40;
      ellipse(ctx, w * (.35 + .65 * rand()), h * (.10 + .27 * rand()), radius, radius * .10, '#fff3d622', -.05);
    }
    const [ax, ay] = locations.air;
    [-17, -6, 6, 19].forEach((offset, i) => ellipse(ctx, ax * w + offset, ay * h - (i < 2 ? 4 : 0), 19, 7, '#f7f1caa6'));

    ridge(ctx, w, h, .45, '#90a984', 0);
    ridge(ctx, w, h, .52, '#718e67', 2.5);
    ridge(ctx, w, h, .60, '#4e7652', 4);
    const turf = ctx.createLinearGradient(0, h * .57, 0, h * .78);
    turf.addColorStop(0, '#55764b');
    turf.addColorStop(1, '#264b3b');
    ridge(ctx, w, h, .64, turf, 1.6);
    for (let i = 0; i < w * .65; i += 1) {
      const x = rand() * w;
      const y = (.51 + rand() * .20) * h;
      const length = (3 + rand() * 17) * ((y / h - .27) * 2.5);
      const sway = (rand() - .43) * 13;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sway * .3, y - length * .7, x + sway, y - length);
      ctx.strokeStyle = ['#385d4261', '#e0ce8250', '#a2aa655c', '#dae3a25c'][i % 4];
      ctx.stroke();
      if (i % 13 === 0 && y / h > .56) {
        ellipse(ctx, x + sway, y - length, 2.7, 1.7, i % 2 ? '#eed28d' : '#efd0ae');
      }
    }

    const soil = ctx.createLinearGradient(0, h * .69, 0, h);
    soil.addColorStop(0, '#394e3c');
    soil.addColorStop(1, '#1c352e');
    ridge(ctx, w, h, .727, soil, 0);
    for (let i = 0; i < w * .24; i += 1) {
      const x = rand() * w;
      const y = h * (.77 + rand() * .23);
      ellipse(ctx, x, y, 1 + rand() * 3, .7 + rand() * 1.2, i % 3 ? '#bdab7c38' : '#ebd09967', rand());
    }
    ctx.strokeStyle = '#d8c99836';
    for (let i = 0; i < 28; i += 1) {
      const x = rand() * w;
      const y = h * .722;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 10, y + 34, x + (rand() - .5) * 46, y + h * (.06 + rand() * .12));
      ctx.stroke();
    }
    for (let i = 0; i < w * 2.1; i += 1) {
      ctx.fillStyle = i % 2 ? '#fcf2d416' : '#1c412817';
      ctx.fillRect(rand() * w, rand() * h, 1.2, 1.2);
    }

    const symbolScale = Math.min(1.35, Math.max(.75, w / 550));
    const place = (id, draw) => {
      ctx.save();
      ctx.translate(locations[id][0] * w, locations[id][1] * h);
      draw(ctx, symbolScale);
      ctx.restore();
    };
    place('grass', (pen, scale) => {
      ellipse(pen, 0, 18, 34 * scale, 5, '#21483857');
      for (let i = 0; i < 9; i += 1) {
        const x = (i - 4) * 4.2 * scale;
        leaf(pen, x, 15, (33 + 12 * rand()) * scale, (i - 4) * .26,
          ['#395c36', '#5a8142', '#93a958'][i % 3], '#e6ed9f76');
      }
    });
    place('hopper', grasshopper);
    place('bird', bird);
    place('litter', (pen, scale) => {
      leaf(pen, -16 * scale, 8, 29 * scale, -.83, '#c68956', '#ffe0a870');
      leaf(pen, -4 * scale, 9, 33 * scale, 1.19, '#a96349', '#ffe0a870');
      leaf(pen, 7 * scale, 12, 23 * scale, 1.06, '#e0a65a', '#f9e9bc88');
      ellipse(pen, 13 * scale, 8, 4 * scale, 3, '#8e7256');
      ellipse(pen, 23 * scale, 11, 4 * scale, 3, '#8e7256');
    });
    place('fungi', mushrooms);
    place('heat', (pen, scale) => {
      pen.strokeStyle = '#ffbb8cb5';
      pen.lineWidth = 2;
      for (const shift of [-12, 0, 12]) {
        const x = shift * scale;
        pen.beginPath();
        pen.moveTo(x, 9);
        pen.bezierCurveTo(x - 12, 0, x + 10, -6, x, -16);
        pen.stroke();
      }
    });
  }

  function trailCurve(trail, w, h) {
    const { from, to, kind } = trail;
    const [x0, y0] = locations[from];
    const [x1, y1] = locations[to];
    const [dx, dy] = bends[from + ':' + to];
    const shared = kind === 'energy' && from !== 'sun';
    const shift = shared ? 10 : 0;
    const start = [x0 * w, y0 * h + shift];
    const end = [x1 * w, y1 * h + shift];
    const middle = [(x0 + x1) * w / 2 + dx * Math.min(w, 650), (y0 + y1) * h / 2 + dy * h + shift];
    return t => {
      const s = 1 - t;
      return [s * s * start[0] + 2 * s * t * middle[0] + t * t * end[0],
        s * s * start[1] + 2 * s * t * middle[1] + t * t * end[1]];
    };
  }

  function line(ctx, point, from, to, width, color, dashes = []) {
    ctx.beginPath();
    for (let i = 0; i <= 18; i += 1) {
      ctx.lineTo(...point(from + (to - from) * i / 18));
    }
    ctx.lineCap = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.setLineDash(dashes);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawTrail(ctx, trail, w, h, time, moving) {
    const { kind, amount, order, preview } = trail;
    const colors = palette[kind];
    const point = trailCurve(trail, w, h);
    const width = kind === 'energy' ? 2.5 + Math.sqrt(amount) * .72 : 2;
    const phase = ((time / 1950 - order * .18) % 1 + 1) % 1;
    const lap = (time / 1120) % 4;
    const activeDot = !preview || order === (moving ? Math.floor(lap) : 0);
    const t = moving ? .06 + (preview && kind === 'carbon' ? lap % 1 : phase) * .87 : .54;
    const [x, y] = point(t);
    const dash = kind === 'carbon' ? [2, 7] : kind === 'heat' ? [6, 5] : [];

    line(ctx, point, .08, .90, width + 2.5, colors.line);
    line(ctx, point, .08, .90, width, colors.glow, dash);
    const [tipX, tipY] = point(.93);
    const [tailX, tailY] = point(.89);
    const angle = Math.atan2(tipY - tailY, tipX - tailX);
    ctx.save();
    ctx.translate(tipX, tipY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(-5, -4.5);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-5, 4.5);
    ctx.closePath();
    ctx.fillStyle = colors.core;
    ctx.strokeStyle = colors.line;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fill();
    ctx.restore();

    if (kind === 'carbon' && activeDot) {
      const halo = ctx.createRadialGradient(x, y, 2, x, y, 19);
      halo.addColorStop(0, '#c3ffe3a6');
      halo.addColorStop(1, '#c3ffe300');
      ellipse(ctx, x, y, 19, 19, halo);
      ellipse(ctx, x, y, 8, 8, '#10473d');
      ellipse(ctx, x, y, 6.5, 6.5, colors.glow);
      ellipse(ctx, x - 1, y - 1, 3, 3, colors.core);
    } else if (kind === 'energy') {
      line(ctx, point, Math.max(.07, t - .20), Math.min(.92, t + .035), width, colors.core);
    } else if (kind === 'heat') {
      ctx.strokeStyle = colors.core;
      ctx.lineWidth = 1.8;
      const spread = moving ? phase * 5 : 2;
      ctx.save();
      ctx.globalAlpha = moving ? .65 + .35 * Math.sin(phase * Math.PI) : 1;
      for (const r of [5, 9, 13]) {
        ctx.beginPath();
        ctx.arc(x, y, r + spread, angle - .85, angle + .85);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  window.createMeadowScene = function (canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { show() {} };
    const backdrop = document.createElement('canvas');
    const background = backdrop.getContext('2d');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0;
    let h = 0;
    let frame = 0;
    let visible = false;
    let playing = false;
    let trails = [];
    let leaves = 0;
    let began = performance.now();

    function paint(now) {
      if (!w || !h) return;
      const moving = playing && !reduced.matches;
      const elapsed = moving ? now - began : 0;
      ctx.drawImage(backdrop, 0, 0, w, h);
      for (let i = 0; i < leaves; i += 1) {
        const fall = moving ? (elapsed / 1900 + i * .21) % 1 : (i + 1) / (leaves + 1);
        const x = w * (.18 + .021 * Math.sin(fall * 8 + i));
        const y = h * (.61 + .18 * fall);
        leaf(ctx, x, y, 12, fall * 5 + i, '#e5ad65', '#f8e4b1');
      }
      trails.forEach(trail => drawTrail(ctx, trail, w, h, elapsed, moving));
    }

    function tick(now) {
      frame = 0;
      paint(now);
      if (playing && visible && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
    }

    function refresh() {
      if (frame) cancelAnimationFrame(frame);
      tick(performance.now());
    }

    new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = backdrop.width = Math.round(w * ratio);
      canvas.height = backdrop.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      background.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (w && h) makeBackdrop(background, w, h);
      refresh();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    reduced.addEventListener('change', refresh);

    return {
      show(nextTrails, nextLeaves, nextPlaying) {
        if (trails !== nextTrails || (!playing && nextPlaying)) began = performance.now();
        trails = nextTrails;
        leaves = nextLeaves;
        playing = nextPlaying;
        refresh();
      }
    };
  };
})();
