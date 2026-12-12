(() => {
  'use strict';
  const base = document.querySelector('#city');
  const canvas = document.querySelector('#weather');
  const {width: W, height: H} = base;
  const bg = base.getContext('2d');
  const rain = canvas.getContext('2d');
  if (!bg || !rain) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let seed = 6894;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function area(ctx, color, points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fill();
  }
  function glow(ctx, x, y, radius, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function layer(width, height) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface;
  }
  function grain() {
    const tile = layer(112, 112);
    const ctx = tile.getContext('2d');
    for (let i = 0; i < 103; i++) {
      ctx.fillStyle = i % 3 ? '#e9efdb10' : '#07161322';
      ctx.fillRect(random() * tile.width, random() * tile.height, 1 + random() * 2.4, 1 + random() * 1.7);
    }
    return bg.createPattern(tile, 'repeat');
  }
  function frame() {
    const sky = bg.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#142a31');
    sky.addColorStop(.55, '#496160');
    sky.addColorStop(1, '#213535');
    bg.fillStyle = sky;
    bg.fillRect(0, 0, W, H);
    glow(bg, 720, 236, 320, '#a1bbb284');
    glow(bg, 853, 379, 199, '#5c907785');

    // Distant blocks break up the light at the end of the alley.
    for (let x = 381; x < W; x += 22) {
      const top = 190 + 118 * random();
      bg.fillStyle = ['#3d5859', '#405b5d', '#334e50'][Math.floor(random() * 3)];
      bg.fillRect(x, top, 26, 183);
      bg.fillStyle = random() > .5 ? '#cfc99e81' : '#bdd9cc30';
      bg.fillRect(x + 7, top + 12, 3, 7);
      bg.fillRect(x + 14, top + 29, 4, 9);
    }

    const road = bg.createLinearGradient(0, 325, 0, H);
    road.addColorStop(0, '#535d54');
    road.addColorStop(1, '#152c2b');
    area(bg, road, [[660, 315], [768, 324], [978, 520], [970, 560], [348, 560]]);
    for (let i = 0; i < 320; i++) {
      const y = 330 + random() * 222;
      const x = 695 + (random() - .58) * (1.1 * (y - 330) + 37);
      bg.fillStyle = i % 4 ? '#a1b8aa17' : '#bfc9aa41';
      bg.fillRect(x, y, 2 + random() * (y - 318) / 4, 1 + random() * 2);
    }

    area(bg, '#20393d', [[355, 95], [539, 171], [616, 264], [616, 350], [355, 500]]);
    area(bg, '#192f34', [[370, 115], [499, 139], [539, 171], [537, 392], [370, 527]]);
    area(bg, '#274244', [[539, 196], [595, 237], [595, 361], [539, 389]]);
    area(bg, '#102b30', [[898, 76], [960, 9], [960, 520], [898, 431]]);
    area(bg, '#1d393c', [[848, 157], [898, 76], [898, 431], [848, 391]]);
    area(bg, '#304a46', [[805, 250], [848, 193], [848, 393], [805, 363]]);
    const windows = [[427,200,32,52],[541,245,14,22],[572,259,13,21],[828,270,13,22],[865,199,22,46],[923,135,29,62],[928,255,23,45],[875,307,14,32]];
    for (const [x, y, w, h] of windows) {
      bg.fillStyle = '#10282a';
      bg.fillRect(x - 3, y - 3, w + 6, h + 6);
      const lights = bg.createLinearGradient(x, y, x + w, y + h);
      lights.addColorStop(0, '#d3a971');
      lights.addColorStop(.5, '#866c49');
      lights.addColorStop(1, '#4f5542');
      bg.fillStyle = lights;
      bg.fillRect(x, y, w, h);
      bg.fillStyle = '#2e5149';
      bg.fillRect(x + w / 2, y, 2, h);
      bg.fillRect(x, y + h / 2, w, 2);
    }

    bg.fillStyle = grain();
    bg.fillRect(0, 0, W, H);
    bg.lineWidth = 1;
    for (let i = 0; i < 71; i++) {
      const x = 485 + random() * 470;
      const y = random() * H;
      bg.strokeStyle = i % 3 ? '#c5e0d428' : '#dcebe345';
      bg.beginPath();
      bg.moveTo(x, y);
      bg.quadraticCurveTo(x - 6, y + 13, x - 5, y + 20 + random() * 53);
      bg.stroke();
    }
    const sash = bg.createLinearGradient(343, 0, 960, 0);
    sash.addColorStop(0, '#152b29');
    sash.addColorStop(.54, '#112725');
    sash.addColorStop(1, '#253c33');
    bg.fillStyle = sash;
    bg.fillRect(0, 0, W, 18);
    bg.fillRect(0, H - 32, W, 32);
    bg.fillRect(526, 16, 14, H);
    bg.fillRect(889, 16, 11, H);
    bg.fillStyle = '#9ab0a355';
    bg.fillRect(540, 18, 1, H - 50);
    bg.fillRect(900, 18, 1, H - 50);
    bg.fillRect(0, H - 33, W, 1);
  }
  function imageLayer(moon) {
    const scene = layer(W, H);
    const ctx = scene.getContext('2d');
    const x = moon ? 753 : 732;
    const y = moon ? 401 : 253;
    glow(ctx, x, y, moon ? 110 : 131, moon ? '#a8e4dc73' : '#ffb8689e');
    glow(ctx, x, y, moon ? 39 : 37, moon ? '#d3f7f596' : '#ffd68dcf');
    if (moon) {
      ctx.fillStyle = '#d7fff0';
      ctx.beginPath();
      ctx.ellipse(x, y, 30, 8, -.04, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = i % 2 ? '#93dfd495' : '#c7fff3bf';
        ctx.fillRect(x - 48 + 42 * random(), y - 18 + 3.5 * i, random() * 58 + 8, 1.3);
      }
    } else {
      ctx.fillStyle = '#354337';
      ctx.fillRect(x - 2, y, 4, 120);
      ctx.fillRect(x - 5, y - 13, 10, 5);
      area(ctx, '#fff1b9', [[x - 9, y - 7], [x + 9, y - 7], [x + 6, y + 9], [x - 6, y + 9]]);
      for (let i = 0; i < 35; i++) {
        ctx.fillStyle = '#f3be7761';
        ctx.fillRect(x - 13 - i * .48 + random() * (13 + i * 1.7), 368 + i * 4, 5 + random() * (4 + i / 2), 1.7);
      }
    }
    return scene;
  }

  frame();
  const lamp = imageLayer(false);
  const moon = imageLayer(true);
  const halo = layer(58, 58);
  glow(halo.getContext('2d'), 29, 29, 29, '#d7fffca1');
  const drops = Array.from({length: 54}, () => ({
    x: 350 + random() * 630,
    y: random() * H,
    speed: 53 + random() * 134,
    length: 5 + random() * 24,
  }));
  let image = 0;
  let blend = 0;
  let cut = 2;
  let progress = 0;
  let dropPosition = 0;
  let cycle = 0;
  let note = 'idle';
  let visible = true;
  let paused = false;
  let stamp = 0;
  let request = 0;
  const fallTime = 4.1;
  const pauseTime = .65;
  const stops = [.23, .47, .71];

  function draw(time) {
    request = 0;
    const dt = stamp ? Math.min(.05, (time - stamp) / 1000) : 0;
    stamp = time;
    const animate = !motion.matches && !paused;
    blend = animate ? blend + (image - blend) * (1 - Math.exp(-7 * dt)) : image;
    const stop = stops[cut - 1];
    let held = note === 'pause';
    if (animate && note === 'idle') cycle = (cycle + dt) % (fallTime + pauseTime);
    if (note === 'idle') {
      const dwell = Math.min(pauseTime, Math.max(0, cycle - stop * fallTime));
      progress = (cycle - dwell) / fallTime;
      held = dwell > 0 && dwell < pauseTime;
    } else if (animate && note === 'first') {
      progress = Math.min(stop, progress + dt * .19);
    } else if (animate && note === 'second') {
      progress = Math.min(1, progress + dt * .24);
    }
    rain.clearRect(0, 0, W, H);
    rain.globalAlpha = 1 - blend;
    if (blend < .999) rain.drawImage(lamp, 0, 0);
    rain.globalAlpha = blend;
    if (blend > .001) rain.drawImage(moon, 0, 0);
    rain.globalAlpha = 1;
    rain.beginPath();
    for (const drop of drops) {
      if (animate) drop.y = (drop.y + drop.speed * dt) % H;
      const x = drop.x - .2 * drop.y;
      rain.moveTo(x, drop.y);
      rain.lineTo(x - 3.5, drop.y + drop.length);
    }
    rain.strokeStyle = '#c2ded350';
    rain.lineWidth = 1.1;
    rain.stroke();

    if (!animate || (progress < .04 && dropPosition > .94)) {
      dropPosition = progress;
    } else {
      dropPosition += (progress - dropPosition) * (1 - Math.exp(-17 * dt));
    }
    const p = motion.matches ? stop : dropPosition;
    const x = 832 - p * 108 + Math.sin(p * 19) * 5;
    const y = 35 + 452 * p;
    const radius = held ? 29 : 14;
    rain.drawImage(halo, x - radius, y - radius, radius * 2, radius * 2);
    rain.fillStyle = '#e0fff0';
    rain.beginPath();
    rain.ellipse(x, y, 2.6, 5.1, .29, 0, Math.PI * 2);
    rain.fill();
    if (held || motion.matches) {
      rain.strokeStyle = '#e1fff3a1';
      rain.beginPath();
      rain.ellipse(x, y, 13, 13, 0, 0, Math.PI * 2);
      rain.stroke();
    }
    if (visible && animate) request = requestAnimationFrame(draw);
  }

  function resume() {
    if (!request && visible) {
      stamp = 0;
      request = requestAnimationFrame(draw);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) resume();
    else if (request) {
      cancelAnimationFrame(request);
      request = 0;
    }
  });
  observer.observe(base);
  motion.addEventListener('change', resume);
  window.RainWindow = {
    setPaused(value) {
      paused = value;
      resume();
    },
    set(position, subject, phase = 'idle') {
      cut = position;
      image = subject === 'moon' ? 1 : 0;
      const stop = stops[cut - 1];
      if (phase === 'pause') progress = stop;
      if (phase === 'first') progress = .03;
      if (phase === 'idle' && note !== 'idle') {
        cycle = progress * fallTime + (progress >= stop ? pauseTime : 0);
      }
      note = phase;
      resume();
    },
  };
  resume();
})();
