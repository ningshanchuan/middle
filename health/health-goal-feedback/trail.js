/* Draw the illustrated trail behind the six stops in the walking log. */
window.WalkingTrail = function WalkingTrail(canvas, states) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const backdrop = document.createElement('canvas');
  const bg = backdrop.getContext('2d');
  if (!bg) return () => {};
  const colors = { done: '#f9dfa0', short: '#d9f1c3', tutor: '#f8ae85', storm: '#d0e9f5' };
  let width = 0;
  let height = 0;
  let ratio = 1;
  let route = [];
  let reveal = 1;
  let selected = [];

  function trace(g, points) {
    g.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    });
  }

  function ridge(color, level, phase, size) {
    const points = Array.from({ length: 71 }, (_, i) => {
      const x = i / 70;
      const y = level + size * (.68 * Math.sin(x * 9 + phase) + .4 * Math.cos(x * 17 + phase));
      return [x * width, y * height];
    });
    trace(bg, points);
    bg.lineTo(width, height);
    bg.lineTo(0, height);
    bg.closePath();
    bg.fillStyle = color;
    bg.fill();
  }

  function pine(x, y, scale, color) {
    bg.fillStyle = color;
    bg.fillRect(x - scale * .04, y - scale * .4, scale * .08, scale * .4);
    for (let tier = 0; tier < 3; tier++) {
      const tip = y - scale + tier * scale * .22;
      const spread = scale * (.16 + tier * .045);
      trace(bg, [[x, tip], [x + spread, tip + scale * .47], [x - spread, tip + scale * .47]]);
      bg.fill();
    }
  }

  function landscape() {
    const sky = bg.createLinearGradient(0, 0, 0, height * .8);
    sky.addColorStop(0, '#f0ba8d');
    sky.addColorStop(.6, '#f9dbad');
    sky.addColorStop(1, '#c1d8a2');
    bg.fillStyle = sky;
    bg.fillRect(0, 0, width, height);
    const sunX = width * .76;
    const sunY = height * .24;
    const halo = bg.createRadialGradient(sunX, sunY, 1, sunX, sunY, height * .35);
    halo.addColorStop(0, '#fff3c7');
    halo.addColorStop(.55, '#fff3c761');
    halo.addColorStop(1, '#fff3c700');
    bg.fillStyle = halo;
    bg.fillRect(0, 0, width, height);
    bg.fillStyle = '#fff1c3';
    bg.beginPath();
    bg.arc(sunX, sunY, height * .092, 0, 2 * Math.PI);
    bg.fill();
    ridge('#a6ba8c', .55, 1, .135);
    ridge('#79a283', .63, 2.5, .15);
    ridge('#528b73', .70, .7, .12);
    ridge('#3c775f', .78, 2, .13);
    ridge('#285e50', .89, 4, .13);
    const noise = n => (Math.sin(n * 127.1 + 43.1) * 43758.5453) % 1 + 1;
    const random = n => noise(n) % 1;
    for (let i = 0; i < 55; i++) {
      const x = random(i + 14);
      const y = .67 + .31 * random(i + 91);
      if (x > .13 && x < .87 && y > .73) continue;
      pine(x * width, y * height, height * (.05 + .19 * random(i + 211)), y > .86 ? '#184c42' : '#3b725b');
    }
    for (let i = 0; i < 390; i++) {
      const x = random(i + 280) * width;
      const y = random(i + 920) * height;
      bg.fillStyle = i % 2 ? '#fff7cf24' : '#1b4d3924';
      bg.fillRect(x, y, 1 + (i % 3), 1);
    }
    bg.lineCap = 'round';
    bg.lineJoin = 'round';
    trace(bg, route);
    bg.strokeStyle = '#1a564c';
    bg.lineWidth = 14;
    bg.stroke();
    bg.strokeStyle = '#edd5a495';
    bg.lineWidth = 7;
    bg.stroke();
    bg.setLineDash([2, 6]);
    bg.strokeStyle = '#ffedc1bb';
    bg.lineWidth = 1.4;
    bg.stroke();
    bg.setLineDash([]);
  }

  function marker(x, y, state, active) {
    const radius = active ? 14 : 10;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = '#173e35';
    ctx.fill();
    ctx.strokeStyle = colors[state];
    ctx.lineWidth = active ? 3 : 1.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 1.8;
    if (state === 'done') {
      ctx.moveTo(x - 4, y); ctx.lineTo(x - 1, y + 3); ctx.lineTo(x + 5, y - 3);
    } else if (state === 'short') {
      ctx.arc(x, y, 3.5, -Math.PI / 2, Math.PI / 2);
    } else if (state === 'tutor') {
      ctx.moveTo(x - 2, y - 4); ctx.lineTo(x - 2, y + 4);
      ctx.moveTo(x + 2, y - 4); ctx.lineTo(x + 2, y + 4);
    } else {
      ctx.moveTo(x + 1, y - 5); ctx.lineTo(x - 2, y); ctx.lineTo(x + 2, y); ctx.lineTo(x - 1, y + 5);
    }
    ctx.stroke();
  }

  function footprint(index, side) {
    const [x, y] = route[index];
    const [px, py] = route[index - 1];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y - py, x - px));
    ctx.fillStyle = '#fff4bd';
    ctx.beginPath();
    ctx.ellipse(0, side * 5, 2.7, 1.6, 0, 0, 2 * Math.PI);
    ctx.ellipse(-3.7, side * 5, 1.1, 1, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    if (!width || !height) return;
    ctx.drawImage(backdrop, 0, 0, width, height);
    const last = route.length - 1;
    const dayProgress = reveal * 14;
    states.forEach(({ day, minutes, stop }) => {
      if (!minutes || dayProgress <= day) return;
      const stopIndex = Math.round(stop * last);
      const total = minutes === 10 ? 5 : 3;
      const count = Math.min(total, Math.floor((dayProgress - day) * total));
      for (let step = 0; step < count; step++) {
        footprint(stopIndex + (step - 2) * 3, step % 2 ? 1 : -1);
      }
    });
    states.forEach(({ state, day, stop }, i) => {
      if (dayProgress < day + 1) return;
      const [x, y] = route[Math.round(stop * last)];
      marker(x, y, state, selected.includes(i));
    });
    if (reveal > 0 && reveal < 1) {
      const cursor = reveal * last;
      const [fromX, fromY] = route[Math.floor(cursor)];
      const [toX, toY] = route[Math.ceil(cursor)];
      const mix = cursor % 1;
      const x = fromX + mix * (toX - fromX);
      const y = fromY + mix * (toY - fromY);
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 16);
      glow.addColorStop(0, '#fff0a2');
      glow.addColorStop(1, '#fff0a200');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 16, y - 16, 32, 32);
    }
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = backdrop.width = Math.round(width * ratio);
    canvas.height = backdrop.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    bg.setTransform(ratio, 0, 0, ratio, 0, 0);
    route = Array.from({ length: 91 }, (_, i) => {
      const t = i / 90;
      return [width * (.065 + .875 * t), height * (.83 - .33 * t + .102 * Math.sin(t * 9.3 + .3))];
    });
    landscape();
    draw();
  }

  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();
  return (progress, activeStops) => {
    reveal = progress;
    selected = activeStops;
    draw();
  };
};
