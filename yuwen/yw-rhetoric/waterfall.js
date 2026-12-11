function mountWaterfall(canvas, seek, motion, onValue) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, previous = 0, elapsed = 0, paused = false, visible = true;
  let view = Number(seek.value) / 100, target = view;
  let width, height, fallX, day, night;
  let seed = 2351;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = Array.from({length:145}, () => [random(), random(), random()]);
  const water = Array.from({length:172}, () => [random(), random(), random(), random()]);

  function silhouette(paint, points, color) {
    paint.fillStyle = color;
    paint.beginPath();
    points.forEach(([x, y], i) => i ? paint.lineTo(x, y) : paint.moveTo(x, y));
    paint.closePath();
    paint.fill();
  }

  function scenery(dark) {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const p = layer.getContext('2d');
    p.scale(layer.width / width, layer.height / height);
    const sky = p.createLinearGradient(0, 0, width * 0.8, height);
    sky.addColorStop(0, dark ? '#10192c' : '#142a35');
    sky.addColorStop(0.56, dark ? '#31335b' : '#386167');
    sky.addColorStop(1, dark ? '#695c81' : '#c3a780');
    p.fillStyle = sky;
    p.fillRect(0, 0, width, height);

    const glowX = width * .9, glowY = height * .23;
    const glow = p.createRadialGradient(glowX, glowY, 0, glowX, glowY, height * .62);
    glow.addColorStop(0, dark ? '#97a9ff65' : '#ffd697a0');
    glow.addColorStop(1, '#e9d7ac00');
    p.fillStyle = glow;
    p.fillRect(0, 0, width, height);
    if (!dark) {
      p.fillStyle = '#f7d8a2';
      p.beginPath();
      p.arc(glowX, glowY, height * .047, 0, Math.PI * 2);
      p.fill();
    }

    for (let i = 0; i < 4; i++) {
      const points = [[0, height]];
      for (let j = 0; j <= 18; j++) {
        const rise = Math.sin(j * .9 + i * 1.2) * 26 + Math.sin(j * 2.3) * 16;
        points.push([width * j / 18, height * (.57 + .10 * i) + rise]);
      }
      points.push([width, height]);
      const colors = dark ? ['#50536e','#3f465f','#303e53','#263749'] : ['#94a59c','#658a86','#466f6e','#315b5d'];
      silhouette(p, points, colors[i]);
    }

    const left = fallX - 186, rim = height * .22, floor = height * .9;
    const rock = p.createLinearGradient(left, rim, fallX + 135, floor);
    rock.addColorStop(0, dark ? '#313b52' : '#4e6964');
    rock.addColorStop(1, dark ? '#131f33' : '#172e38');
    silhouette(p, [[left-102,floor],[left-65,rim+147],[left-19,rim+108],[left-5,rim+36],[left+35,rim+14],[left+69,rim+25],[left+114,rim-4],[fallX+9,rim],[fallX+49,rim+52],[fallX+34,rim+101],[fallX+95,rim+232],[fallX+145,floor],[fallX+128,height],[left-100,height]], rock);
    silhouette(p, [[left-44,floor],[left-5,rim+74],[left+42,rim+46],[left+67,rim+124],[left+43,rim+169],[left+65,floor]], dark ? '#454e64' : '#6f8475');
    silhouette(p, [[left+59,floor],[left+89,rim+124],[left+118,rim+55],[fallX+10,rim+14],[fallX+35,rim+58],[fallX-17,rim+88],[fallX-27,rim+166],[fallX+4,floor]], dark ? '#485268' : '#587773');
    silhouette(p, [[fallX-29,floor],[fallX+8,rim+92],[fallX+21,rim+141],[fallX+61,rim+240],[fallX+114,floor]], dark ? '#202d43' : '#29484b');
    for (let i = 0; i < 210; i++) {
      const [u, v, hue] = water[i % water.length];
      const x = left - 22 + u * 292, y = rim + 104 + v * 260;
      p.fillStyle = hue > .48 ? '#e5e5c312' : '#0b1f2d23';
      p.fillRect(x, y, 1 + hue * 2, 3 + hue * 12);
    }
    const shadow = p.createLinearGradient(0, height * .79, 0, height);
    shadow.addColorStop(0, '#0b1e2e00');
    shadow.addColorStop(1, '#0b1e2e');
    p.fillStyle = shadow;
    p.fillRect(0, height * .79, width, height * .21);
    return layer;
  }

  function paint() {
    ctx.globalAlpha = 1;
    ctx.drawImage(day, 0, 0, width, height);
    ctx.globalAlpha = view;
    ctx.drawImage(night, 0, 0, width, height);
    ctx.globalAlpha = 1;

    const start = height * (.23 - view * .25);
    const end = height * .89;
    const fall = v => fallX - 14 + v * 31 + Math.sin(v * 3.2) * (6 + view * 22);
    const spread = v => 12 + v * (24 + view * 45);
    const veil = ctx.createLinearGradient(0, start, 0, end);
    veil.addColorStop(0, 'rgba(235,255,250,.10)');
    veil.addColorStop(.24, 'rgba(231,250,255,.58)');
    veil.addColorStop(.76, 'rgba(199,235,255,.28)');
    veil.addColorStop(1, 'rgba(226,246,255,0)');
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const v = i / 20;
      ctx.lineTo(fall(v) - spread(v), start + (end - start) * v);
    }
    for (let i = 20; i >= 0; i--) {
      const v = i / 20;
      ctx.lineTo(fall(v) + spread(v), start + (end - start) * v);
    }
    ctx.closePath();
    ctx.fillStyle = veil;
    ctx.fill();

    for (const [u, v, light] of stars) {
      const drift = .82 + .18 * Math.sin(elapsed * (1 + light) + u * 21);
      const near = Math.max(.12, 1 - Math.abs(u * width - fallX) / 300);
      ctx.globalAlpha = view * light * drift * near;
      ctx.fillStyle = light > .75 ? '#ffe7b7' : '#dcecff';
      const size = light > .88 ? 2.5 : 1.2;
      const x = u * width, y = v * height * .83;
      ctx.fillRect(x, y, size, size);
      if (light > .96) {
        ctx.fillRect(x - 3, y + 1, 8, 1);
        ctx.fillRect(x + 1, y - 3, 1, 8);
      }
    }
    for (const [u, v, light, speed] of water) {
      const pos = (v + elapsed * (.27 + speed * .25)) % 1;
      const y = start + (end - start) * pos;
      const x = fall(pos) + (u - .5) * 2 * spread(pos);
      ctx.globalAlpha = Math.sin(pos * Math.PI) * (.12 + light * .63);
      ctx.fillStyle = light > .82 && view > .55 ? '#ffebc9' : '#edfbff';
      const length = 5 + light * (21 - view * 18);
      ctx.fillRect(x, y, .75 + light * 1.35, length);
    }
    ctx.globalAlpha = 1;
    const mist = ctx.createRadialGradient(fall(.94), end, 0, fall(.94), end, 154);
    mist.addColorStop(0, '#d7f7ff70');
    mist.addColorStop(1, '#d7f7ff00');
    ctx.save();
    ctx.translate(0, end * .75);
    ctx.scale(1, .25);
    ctx.fillStyle = mist;
    ctx.fillRect(fall(.94) - 154, end - 154, 308, 308);
    ctx.restore();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    height = 490;
    width = height * rect.width / Math.max(1, rect.height);
    if (width <= 0) return;
    fallX = width * (rect.width < 580 ? .76 : .71);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    day = scenery(false);
    night = scenery(true);
    paint();
  }

  const running = () => !paused && !reduced.matches && visible && !document.hidden;
  function tick(now) {
    frame = 0;
    const dt = previous ? Math.min(.04, (now - previous) / 1000) : 1 / 60;
    previous = now;
    if (running()) elapsed += dt;
    view += (target - view) * Math.min(1, dt * 13);
    if (Math.abs(target - view) < .0005) view = target;
    if (day) paint();
    schedule();
  }
  function schedule() {
    if (frame) return;
    if (running() || view !== target) frame = requestAnimationFrame(tick);
    else previous = 0;
  }
  seek.addEventListener('input', () => {
    target = Number(seek.value) / 100;
    if (reduced.matches || paused) {
      view = target;
      if (day) paint();
    }
    onValue(paused, reduced.matches);
    schedule();
  });
  motion.addEventListener('click', () => {
    paused = !paused;
    onValue(paused, reduced.matches);
    schedule();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      view = target;
      if (day) paint();
    }
    onValue(paused, reduced.matches);
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  resize();
  onValue(paused, reduced.matches);
  Lab.onLang(() => onValue(paused, reduced.matches));
  schedule();
}
