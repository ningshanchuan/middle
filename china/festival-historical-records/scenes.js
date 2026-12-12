(() => {
  const canvas = document.getElementById('cities');
  const ctx = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  const base = backdrop.getContext('2d');
  const starlight = document.createElement('canvas');
  const starContext = starlight.getContext('2d');
  const lantern = document.createElement('canvas');
  const lanternContext = lantern.getContext('2d');
  const moldCanvas = document.getElementById('mold');
  const mold = moldCanvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = document.getElementById('night-stage');
  const lights = [[], []];
  const sky = Array.from({ length: 64 }, (_, i) => [noise(i + 1), noise(i + 88), noise(i + 217)]);
  let width = 0, height = 0, split = .5, splitTarget = .5;
  let active = false, playing = !reduced.matches, frame = 0, elapsed = 0, previous = 0;
  let demoFrame = 0, demoObserver;

  function noise(n) {
    const value = Math.sin(n * 128.29 + 23.14) * 47803.488;
    return value - Math.floor(value);
  }

  function line(c, color, weight, points, fill) {
    c.beginPath();
    points.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (color) { c.strokeStyle = color; c.lineWidth = weight; c.stroke(); }
  }

  function roof(c, x, y, half, rise, color, highlight) {
    c.beginPath();
    c.moveTo(x - half, y);
    c.quadraticCurveTo(x - half * .73, y - 2, x - half * .45, y - rise * .78);
    c.quadraticCurveTo(x, y - rise, x + half * .45, y - rise * .78);
    c.quadraticCurveTo(x + half * .73, y - 2, x + half, y);
    c.quadraticCurveTo(x + half * .48, y + 5, x, y + 3);
    c.quadraticCurveTo(x - half * .48, y + 5, x - half, y);
    c.fillStyle = color; c.fill();
    c.strokeStyle = highlight; c.lineWidth = 1.4; c.stroke();
    for (let rib = -3; rib <= 3; rib++) {
      line(c, '#7390a125', 1, [[x + rib * half * .12, y - rise * .78], [x + rib * half * .22, y + 1]]);
    }
  }

  function lodge(c, x, y, span, stories, seed, place, dim = false) {
    const story = 21 + span * .1;
    for (let floor = 0; floor < stories; floor++) {
      const top = y - floor * story;
      const half = span * (1 - floor * .12) / 2;
      c.fillStyle = dim ? '#263751' : place ? '#3a3548' : '#44384a';
      c.fillRect(x - half + 4, top - story + 1, half * 2 - 8, story);
      for (const position of [-.63, 0, .63]) {
        const px = x + half * position;
        const py = top - story * .56;
        const warm = !dim && noise(seed + floor * 7 + position) > .24;
        c.fillStyle = warm ? '#a35e4c' : '#233148';
        c.fillRect(px - 4.5, py - 5, 9, 11);
        line(c, warm ? '#f1ad72b5' : '#68718555', 1, [[px - 4.5, py], [px + 4.5, py]]);
        line(c, warm ? '#33293a' : '#68718555', 1, [[px, py - 5], [px, py + 6]]);
      }
      line(c, dim ? '#55617d50' : '#c38e697a', 1.5, [[x - half + 3, top], [x + half - 3, top]]);
      roof(c, x, top - story + 2, half + 7, 12 + half * .16, dim ? '#24334d' : '#202a43', dim ? '#57648055' : '#8992a781');
    }
    if (!dim) {
      for (const side of [-1, 1]) lights[place].push({ x: x + side * span * .39, y: y - story + 11, seed: seed + side });
    }
  }

  function ridge(c, place) {
    const peaks = place ? [[0, 286], [32, 232], [72, 185], [109, 207], [138, 195], [205, 265], [300, 222], [400, 262], [520, 215], [600, 243]] :
      [[0, 237], [56, 210], [99, 229], [154, 179], [219, 211], [257, 245], [337, 220], [448, 251], [518, 212], [600, 275]];
    c.beginPath(); c.moveTo(...peaks[0]);
    for (let i = 1; i < peaks.length; i++) {
      const [x, y] = peaks[i], [px, py] = peaks[i - 1];
      c.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y);
    }
    c.lineTo(600, 353); c.lineTo(0, 353); c.closePath();
    const fill = c.createLinearGradient(0, 170, 0, 351);
    fill.addColorStop(0, '#485d754e'); fill.addColorStop(1, '#304359');
    c.fillStyle = fill; c.fill();
  }

  function panorama(c, place) {
    ridge(c, place);
    for (let i = 0; i < 19; i++) {
      const x = i * 35 + noise(i + place * 30) * 15;
      lodge(c, x, 327 - noise(i + 71) * 23, 33 + noise(i + 4) * 31, 1 + (i % 4 === 0), i, place, true);
    }
    c.fillStyle = '#26334b'; c.fillRect(0, 342, 600, 29);
    const buildings = place ? [[25, 343, 69, 1], [89, 342, 66, 2], [152, 349, 74, 1], [221, 342, 70, 2], [304, 343, 95, 2], [381, 331, 96, 3], [465, 341, 75, 1], [541, 347, 92, 2], [599, 349, 52, 1]] :
      [[25, 345, 61, 1], [91, 343, 64, 2], [163, 340, 89, 3], [253, 346, 81, 2], [318, 348, 57, 1], [386, 343, 62, 2], [452, 347, 68, 2], [525, 345, 89, 1], [593, 343, 65, 2]];
    buildings.forEach(([x, y, span, stories], i) => lodge(c, x, y, span, stories, 100 + i * 17 + place * 81, place));
    if (place) {
      for (const x of [225, 307, 462]) {
        for (let n = 0; n < 7; n++) line(c, '#af987f80', 1, [[x - 25 + n * 8, 345], [x - 25 + n * 8, 357]]);
        line(c, '#c59873', 1.3, [[x - 27, 346], [x + 27, 346]]);
      }
    } else {
      const arch = new Path2D('M 317 375 Q 366 313 420 333 Q 456 337 490 371 L 467 373 Q 403 335 340 373 Z');
      c.fillStyle = '#111d34'; c.fill(arch); c.strokeStyle = '#ad896e'; c.lineWidth = 1.5; c.stroke(arch);
      for (const x of [349, 371, 393, 416, 440, 463]) {
        const y = 330 + (x - 402) ** 2 * .004;
        line(c, '#d19d73a1', 1.1, [[x, y], [x, y - 10]]);
        lights[place].push({ x, y: y - 8, seed: x });
      }
    }
    const water = c.createLinearGradient(0, 365, 0, 480);
    water.addColorStop(0, '#324760'); water.addColorStop(.48, '#1b2d4b'); water.addColorStop(1, '#0c152c');
    c.fillStyle = water; c.fillRect(0, 370, 600, 110);
    for (let i = 0; i < 102; i++) {
      const x = noise(i + 30) * 600, y = 373 + noise(i + 401) * 107;
      line(c, i % 3 ? '#91a3b529' : '#c4af9d3c', 1, [[x, y], [x + noise(i + 9) * 46 + 3, y]]);
    }
  }

  function resize() {
    width = stage.clientWidth; height = stage.clientHeight;
    if (!width || !height) return;
    const pixel = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixel); canvas.height = Math.round(height * pixel);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    starlight.width = canvas.width;
    starlight.height = Math.ceil(canvas.height * .52);
    starContext.scale(canvas.width / width, canvas.height / height);
    for (const [x, y, size] of sky) {
      starContext.fillStyle = `rgba(250, 227, 193, ${.23 + size * .44})`;
      starContext.beginPath(); starContext.arc(x * width, y * height * .52, .38 + size * .78, 0, Math.PI * 2); starContext.fill();
    }
    paint();
  }

  function scene(place, time) {
    const start = place ? split * width : 0;
    const length = place ? width - start : split * width;
    // Crop narrower views instead of squeezing roofs and boats into the available width.
    const sceneWidth = Math.max(length, width * .6, height * 1.125);
    ctx.save();
    ctx.beginPath(); ctx.rect(start, 0, length, height); ctx.clip();
    ctx.translate(start + (length - sceneWidth) / 2, 0); ctx.scale(sceneWidth / 600, height / 480);
    ctx.drawImage(backdrop, place * 600, 0, 600, 480, 0, 0, 600, 480);
    const wires = new Path2D(), bright = new Path2D(), faint = new Path2D();
    for (const { x, y, seed, reflection } of lights[place]) {
      const swing = Math.sin(time * 1.9 + seed) * 1.6;
      ctx.drawImage(lantern, x + swing - 17, y - 17);
      wires.moveTo(x, y - 8); wires.lineTo(x + swing, y - 3);
      for (let i = 0; i < 5; i++) {
        const rx = x + Math.sin(time * 1.5 + i + seed) * (3 + i * 2), ry = reflection + i * 8;
        const ripples = i < 2 ? bright : faint;
        ripples.moveTo(rx - 3 - i, ry); ripples.lineTo(rx + 3 + i, ry);
      }
    }
    ctx.strokeStyle = '#e2a577'; ctx.lineWidth = 1; ctx.stroke(wires);
    ctx.strokeStyle = '#fbc47975'; ctx.lineWidth = 1.4; ctx.stroke(bright);
    ctx.strokeStyle = '#d8944b48'; ctx.stroke(faint);
    const boatX = place ? 320 + 126 * Math.sin(time / 14 + .2) : 202 + 148 * Math.sin(time / 17 - .36);
    const boatY = 415 + place * 9 + Math.sin(time * 1.4) * 1.8;
    line(ctx, '#d29b79', 1.3, [[boatX - 26, boatY - 2], [boatX + 24, boatY - 2], [boatX + 15, boatY + 5], [boatX - 15, boatY + 5]], '#162036');
    roof(ctx, boatX - 2, boatY - 4, 14, 10, '#382e42', '#bb9679');
    ctx.fillStyle = '#ffc47f'; ctx.fillRect(boatX - 5, boatY - 5, 6, 4);
    for (let i = 0; i < 4; i++) line(ctx, '#dda47378', 1.3, [[boatX - 11 - i * 2, boatY + 10 + i * 3], [boatX + 8 + i * 3, boatY + 10 + i * 3]]);
    ctx.restore();
  }

  function paint() {
    if (!width || !height) return;
    const time = elapsed / 1000;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(starlight, 0, 0, width, starlight.height * height / canvas.height);
    for (let i = 0; i < 4; i++) {
      const x = width * (.12 + i * .24) + 14 * Math.sin(time / 8 + i);
      const at = height * (.27 + .09 * (i % 3));
      line(ctx, '#a2b1c035', 1.3, [[x - 55, at], [x + 28, at], [x + 37, at + 4], [x + 77, at + 4]]);
    }
    scene(0, time); scene(1, time);
    line(ctx, '#f7d79b91', 1, [[split * width, height * .48], [split * width, height]]);
  }

  function animate(now) {
    frame = 0;
    const dt = previous ? Math.min(now - previous, 34) : 16.7;
    if (playing) elapsed += dt;
    previous = now;
    split += (splitTarget - split) * (1 - Math.exp(-dt / 60));
    if (Math.abs(split - splitTarget) < .001) split = splitTarget;
    paint();
    updateFrame();
  }

  function updateFrame() {
    const shouldDraw = active && !document.hidden && (playing || split !== splitTarget);
    if (shouldDraw && !frame) frame = requestAnimationFrame(animate);
    if (!shouldDraw) { cancelAnimationFrame(frame); frame = 0; previous = 0; }
  }

  function pan(value) {
    splitTarget = value / 100;
    if (reduced.matches || !active) {
      split = splitTarget;
      paint();
    }
    updateFrame();
  }

  function setMotion(on) {
    playing = on;
    if (!on) { split = splitTarget; paint(); }
    updateFrame();
  }

  function disc(c, x, y, radius, light, dark) {
    const color = c.createLinearGradient(x - radius, y - radius, x + radius * .6, y + radius);
    color.addColorStop(0, light); color.addColorStop(1, dark);
    c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fillStyle = color; c.fill();
  }

  function pattern(c, x, y, light, dark, opacity) {
    c.save(); c.globalAlpha = opacity; c.translate(x, y);
    for (const [color, shift] of [[dark, 1.7], [light, -1.2]]) {
      c.save(); c.translate(0, shift);
      c.strokeStyle = color; c.lineWidth = 2.7; c.lineCap = 'round'; c.lineJoin = 'round';
      for (const radius of [74, 85]) { c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.stroke(); }
      c.stroke(new Path2D('M -51 -21 Q -39 -26 -30 -42 H 30 Q 39 -26 51 -21 Z M -31 -21 V -11 M 31 -21 V -11 M -55 7 Q -42 1 -36 -11 H 36 Q 42 1 55 7 Z M -41 8 V 38 H 41 V 8 M -17 38 V 13 H 17 V 38 M -51 39 H 51 M -41 46 H 41 M -31 53 H 31 M -20 59 H 20 M -31 -28 L -23 -39 M 31 -28 L 23 -39 M -28 3 L -21 -9 M 28 3 L 21 -9 M -42 -50 C -32 -55 -25 -48 -17 -54 M 17 -54 C 27 -48 32 -55 42 -50 M -63 12 Q -51 7 -52 20 Q -61 25 -64 18 M 63 12 Q 51 7 52 20 Q 61 25 64 18'));
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 14) {
        c.beginPath(); c.arc(Math.cos(angle) * 79.5, Math.sin(angle) * 79.5, 1.6, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    }
    c.restore();
  }

  function press(value) {
    const p = value / 100;
    mold.clearRect(0, 0, 580, 300);
    const bg = mold.createLinearGradient(0, 0, 580, 300);
    bg.addColorStop(0, '#384260'); bg.addColorStop(1, '#211c32');
    mold.fillStyle = bg; mold.fillRect(0, 0, 580, 300);
    for (let i = 0; i < 40; i++) {
      const at = 300 * noise(i + 11);
      line(mold, '#dbe2ff0c', 1, [[0, at], [580, at + 29]]);
    }
    disc(mold, 147, 171, 111, '#3e2130', '#130f20');
    disc(mold, 147, 158, 110, '#cc8a61', '#59313b');
    disc(mold, 147, 158, 100, '#673a3e', '#a7624b');
    pattern(mold, 147, 158, '#4d2931', '#df9b6e', .87);
    disc(mold, 431, 174, 105, '#9f6138', '#432337');
    disc(mold, 431, 159, 101, '#ffe2a4', '#bf7545');
    pattern(mold, 431, 159, '#ffebba', '#91522e', p);
    for (let i = 0; i < 3; i++) {
      const x = 270 + i * 16;
      line(mold, i < p * 3 ? '#ffda9d' : '#ad9ca9', 2.7, [[x, 150], [x + 7, 158], [x, 166]]);
    }
  }

  function stopDemo() {
    demoObserver?.disconnect();
    cancelAnimationFrame(demoFrame);
    demoFrame = 0;
  }

  function demo(draw) {
    demoObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || reduced.matches) return;
      demoObserver.disconnect();
      let start;
      function lift(now) {
        if (reduced.matches) { stopDemo(); return; }
        start ??= now;
        const t = Math.min((now - start) / 1250, 1);
        draw(Math.round(100 * t * t * (3 - 2 * t)));
        demoFrame = t < 1 ? requestAnimationFrame(lift) : 0;
      }
      demoFrame = requestAnimationFrame(lift);
    }, { threshold: .55 });
    demoObserver.observe(moldCanvas);
  }

  backdrop.width = 1200; backdrop.height = 480;
  panorama(base, 0);
  base.translate(600, 0);
  panorama(base, 1);
  lights.flat().forEach(light => { light.reflection = 379 + noise(light.seed) * 9; });
  lantern.width = lantern.height = 34;
  const glow = lanternContext.createRadialGradient(17, 17, 0, 17, 17, 17);
  glow.addColorStop(0, '#ffc06882'); glow.addColorStop(1, '#ffb05900');
  lanternContext.fillStyle = glow; lanternContext.fillRect(0, 0, 34, 34);
  lanternContext.fillStyle = '#ffc273'; lanternContext.beginPath();
  lanternContext.ellipse(17, 17, 3.7, 4.5, 0, 0, Math.PI * 2); lanternContext.fill();
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => { active = entry.isIntersecting; updateFrame(); }).observe(stage);
  document.addEventListener('visibilitychange', updateFrame);
  window.MoonScenes = { pan, setMotion, press, demo, stopDemo };
})();
