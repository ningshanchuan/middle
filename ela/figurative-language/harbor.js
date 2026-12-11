(() => {
  const canvas = document.querySelector('#harbor');
  const range = document.querySelector('#fogRange');
  const value = document.querySelector('#fogValue');
  const motion = document.querySelector('#fogMotion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { width: w, height: h } = canvas;
  const horizon = 373;
  let phase = .32;
  let playing = !reduced.matches;
  let inView = false;
  let frame = 0;
  let last = 0;
  let shown;
  let seed = 424;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const ease = (lo, hi, x) => {
    const p = Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
    return p * p * (3 - 2 * p);
  };
  function layer(width, height, paint) {
    const buffer = document.createElement('canvas');
    buffer.width = width;
    buffer.height = height;
    paint(buffer.getContext('2d'));
    return buffer;
  }

  function ridge(g, color, points) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, horizon + 10);
    for (const [x, y] of points) g.lineTo(x, y);
    g.lineTo(w, horizon + 10);
    g.fill();
  }

  const harbor = layer(w, h, g => {
    const sky = g.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#102b43');
    sky.addColorStop(.6, '#3e6376');
    sky.addColorStop(1, '#c39480');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(745, 145, 18, 745, 145, 210);
    glow.addColorStop(0, '#fae4b28a');
    glow.addColorStop(.36, '#f7d4a638');
    glow.addColorStop(1, '#f7d4a600');
    g.fillStyle = glow;
    g.fillRect(480, 0, 480, 370);
    g.fillStyle = '#ffe8ba';
    g.beginPath();
    g.arc(745, 145, 42, 0, 2 * Math.PI);
    g.fill();
    for (let i = 0; i < 86; i++) {
      const x = random() * w, y = random() * 228;
      g.fillStyle = random() < .21 ? '#fce3b5c0' : '#fce3b553';
      g.fillRect(x, y, 1.1 + random(), 1.3);
    }

    const water = g.createLinearGradient(0, horizon, 0, h);
    water.addColorStop(0, '#5f7d85');
    water.addColorStop(.5, '#345568');
    water.addColorStop(1, '#172f45');
    g.fillStyle = water;
    g.fillRect(0, horizon, w, h - horizon);
    for (let i = 0; i < 660; i++) {
      const y = horizon + random() * (h - horizon), x = random() * w;
      const long = 1 + random() * (y - horizon) * .25;
      const moonlit = Math.abs(x - 745) < 20 + (y - horizon) * .57 && random() < .73;
      g.fillStyle = moonlit ? '#f9cc996e' : (random() < .65 ? '#c5dad426' : '#162f467a');
      g.fillRect(x, y, long, .65 + (y - horizon) / 160);
    }
    ridge(g, '#6e7d88', [[0,300],[84,268],[165,239],[249,267],[354,311],[455,298],[526,331],[628,320],[746,335],[855,293],[1000,267]]);
    ridge(g, '#465e72', [[0,323],[112,295],[216,309],[293,336],[400,321],[508,348],[636,344],[768,333],[885,350],[1000,313]]);

    // Two banks of buildings with lit windows at different distances.
    for (const bank of [{ from: 24, to: 454, ground: 377, fill: '#354b61' }, { from: 776, to: 1000, ground: 386, fill: '#2b4559' }]) {
      const { from, to, ground, fill } = bank;
      for (let x = from; x < to;) {
        const wide = 13 + random() * 33, tall = 12 + random() * 64;
        g.fillStyle = fill;
        g.fillRect(x, ground - tall, wide, tall);
        if (random() < .58) {
          g.beginPath();
          g.moveTo(x - 3, ground - tall + 2);
          g.lineTo(x + wide * .5, ground - tall - 10 - random() * 8);
          g.lineTo(x + wide + 3, ground - tall + 2);
          g.fill();
        }
        for (let y = ground - tall + 8; y < ground - 4; y += 9) {
          for (let bx = x + 5; bx < x + wide - 4; bx += 8) {
            if (random() > .4) continue;
            g.fillStyle = random() < .5 ? '#deb38b' : '#f5cc9f';
            g.fillRect(bx, y, 2.5, 3.2);
          }
        }
        x += wide + 2 + random() * 7;
      }
      g.fillStyle = '#253c4c';
      g.fillRect(from - 14, ground - 3, to - from + 26, 9);
      for (let i = 0; i < 130; i++) {
        g.fillStyle = i % 3 ? '#d5a87845' : '#eac39865';
        g.fillRect(from + random() * (to - from), ground + 9 + random() * 42, random() * 10, 1.4);
      }
    }

    g.fillStyle = '#253f52';
    g.beginPath();
    g.moveTo(507, 426);
    g.lineTo(592, 426);
    g.lineTo(577, 439);
    g.lineTo(524, 439);
    g.fill();
    g.fillRect(532, 415, 36, 11);
    g.fillRect(549, 388, 2.5, 33);
    g.fillStyle = '#f6cf92';
    g.fillRect(553, 417, 10, 5);
  });

  const dock = layer(w, h, g => {
    g.fillStyle = '#102535';
    g.beginPath();
    g.moveTo(0, 582);
    g.bezierCurveTo(190, 546, 300, 540, 433, 536);
    g.bezierCurveTo(648, 537, 771, 557, 1000, 550);
    g.lineTo(1000, h);
    g.lineTo(0, h);
    g.fill();
    g.strokeStyle = '#ffffff13';
    for (let i = 0; i < 21; i++) {
      const x = 10 + random() * w, y = 582 + random() * 16;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 10 + random() * 62, y + 1);
      g.stroke();
    }
  });
  const mist = layer(430, 128, g => {
    for (let i = 0; i < 32; i++) {
      const x = 47 + random() * 336, y = 36 + random() * 54, r = 20 + random() * 26;
      g.save();
      g.translate(x, y);
      g.scale(1.75, .76);
      const puff = g.createRadialGradient(0, 0, 1, 0, 0, r);
      puff.addColorStop(0, '#d5e3e9a6');
      puff.addColorStop(.4, '#b9d3df74');
      puff.addColorStop(1, '#b9d3df00');
      g.fillStyle = puff;
      g.fillRect(-r, -r, 2 * r, 2 * r);
      g.restore();
    }
  });

  function drawCat(x, ground, pace, sitting) {
    ctx.save();
    ctx.translate(x, ground);
    ctx.fillStyle = '#131f30';
    ctx.strokeStyle = '#131f30';
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (sitting) {
      ctx.moveTo(-14, -7);
      ctx.bezierCurveTo(-17, -7, -39, 0, -48, -8);
    } else {
      ctx.moveTo(-25, -24);
      ctx.bezierCurveTo(-47, -17, -45, -53, -60, -45);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-7, sitting ? -19 : -25, sitting ? 14 : 26, sitting ? 19 : 11, 0, 0, Math.PI * 2);
    ctx.fill();
    const headY = sitting ? -39 : -31;
    ctx.beginPath();
    ctx.moveTo(5, headY - 2);
    ctx.lineTo(5, headY - 18);
    ctx.lineTo(14, headY - 10);
    ctx.lineTo(19, headY - 18);
    ctx.lineTo(23, headY - 7);
    ctx.quadraticCurveTo(33, headY + 3, 20, headY + 9);
    ctx.quadraticCurveTo(8, headY + 12, 5, headY - 2);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const root = sitting ? -13 + i * 8 : -25 + i * 12;
      const step = sitting ? 0 : Math.sin(pace + i * Math.PI * .94);
      ctx.beginPath();
      ctx.moveTo(root, -17);
      ctx.lineTo(root + step * 7 + 4, -2 - Math.max(0, -step) * 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#f9ce88';
    ctx.fillRect(21, headY - 1, 2.5, 2);
    ctx.restore();
  }

  function draw() {
    const arrival = ease(0, .38, phase), departure = ease(.63, 1, phase);
    const stroll = arrival + departure;
    ctx.drawImage(harbor, 0, 0);
    const sheets = [
      [.52, -650, 290, 920, 160],
      [.67, -890, 329, 1130, 190],
      [.54, -750, 363, 1040, 213],
      [.39, -710, 409, 965, 175],
    ];
    sheets.forEach(([alpha, x, y, width, height], index) => {
      ctx.globalAlpha = alpha;
      ctx.drawImage(mist, x + 1000 * stroll + Math.sin(phase * 12 + index) * 20, y, width, height);
    });
    ctx.globalAlpha = 1;
    ctx.drawImage(dock, 0, 0);
    const catX = -80 + 585 * stroll;
    const sitting = phase > .38 && phase < .63;
    drawCat(catX, 555 + Math.max(0, catX - 475) * .015, stroll * 85, sitting);

    const percent = Math.round(phase * 100);
    if (shown !== percent) {
      shown = percent;
      range.value = percent;
      value.value = percent + '%';
    }
  }

  function animate(now) {
    frame = 0;
    if (!playing || !inView || document.hidden) return;
    if (last) phase = (phase + Math.min(now - last, 50) / 20000) % 1;
    last = now;
    draw();
    frame = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    last = 0;
    cancelAnimationFrame(frame);
    frame = playing && inView && !document.hidden ? requestAnimationFrame(animate) : 0;
  }
  function renderButton() {
    motion.textContent = Lab.L(playing ? { en: 'Pause', zh: '暂停' } : { en: 'Play', zh: '播放' });
  }

  range.addEventListener('input', () => {
    playing = false;
    phase = Number(range.value) / 100;
    draw();
    renderButton();
    syncAnimation();
  });
  motion.addEventListener('click', () => {
    playing = !playing;
    renderButton();
    syncAnimation();
  });
  reduced.addEventListener('change', event => {
    if (event.matches) {
      playing = false;
      renderButton();
      syncAnimation();
    }
  });
  document.addEventListener('visibilitychange', syncAnimation);
  if (window.IntersectionObserver) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    }).observe(canvas);
  } else {
    inView = true;
    syncAnimation();
  }
  Lab.onLang(renderButton);
  draw();
})();
