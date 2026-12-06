(() => {
  'use strict';
  const { el, say, clamp, reduced, random, canvas, watchCanvas, onView } = NeuralLesson;

  function initHero() {
    const rng = random(1421);
    const nodes = [
      [.11, [.25, .41, .59, .75]],
      [.33, [.14, .31, .5, .69, .86]],
      [.57, [.24, .42, .58, .76]],
      [.84, [.35, .5, .65]]
    ];
    const edges = nodes.slice(1).flatMap(([x, ys], i) => {
      const [u, from] = nodes[i];
      return from.flatMap(v => ys.map(y => ({
        u, v, x, y, offset: rng(), strength: rng(), warm: rng() > .74
      })));
    });
    let time = .32;
    function draw() {
      const surface = canvas('hero-network');
      if (!surface) return;
      const { ctx, w, h } = surface;
      const backdrop = ctx.createRadialGradient(w * .6, h * .5, 0, w * .6, h * .5, w * .65);
      backdrop.addColorStop(0, '#1c514c');
      backdrop.addColorStop(1, '#0a292d');
      ctx.fillStyle = backdrop;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#caffea23';
      for (let x = 8; x < w; x += 15) {
        for (let y = 8; y < h; y += 15) ctx.fillRect(x, y, 1.3, 1.3);
      }
      for (const { u, v, x, y, offset, strength, warm } of edges) {
        const bend = (x - u) * w * .55;
        const fromX = u * w, fromY = v * h, toX = x * w, toY = y * h;
        ctx.beginPath();
        ctx.moveTo(fromX, fromY);
        ctx.bezierCurveTo(fromX + bend, fromY, toX - bend, toY, toX, toY);
        ctx.strokeStyle = warm ? '#ffca9b43' : '#9ef3d54b';
        ctx.lineWidth = .65 + strength * .85;
        ctx.stroke();
        if (strength < .54) continue;
        const p = (time * (1.15 + strength * .8) + offset) % 1;
        const q = 1 - p;
        const px = q ** 3 * fromX + 3 * q * p * (q * (fromX + bend) + p * (toX - bend)) + p ** 3 * toX;
        const py = fromY + (toY - fromY) * p * p * (3 - 2 * p);
        ctx.beginPath();
        ctx.arc(px, py, warm ? 2.8 : 2.1, 0, 2 * Math.PI);
        ctx.fillStyle = warm ? '#ffd1a7' : '#a9ffe7';
        ctx.globalAlpha = Math.sin(p * Math.PI) * .8 + .2;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      nodes.forEach(([x, ys], i) => ys.forEach((y, j) => {
        const active = i === 3 && j === 1;
        const radius = active ? 12 : 4.5;
        const px = x * w, py = y * h;
        const light = ctx.createRadialGradient(px, py, 1, px, py, radius * 2.7);
        light.addColorStop(0, active ? '#ffbd826a' : '#7cfbd35e');
        light.addColorStop(1, '#153c3a00');
        ctx.fillStyle = light;
        ctx.fillRect(px - radius * 3, py - radius * 3, radius * 6, radius * 6);
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, 2 * Math.PI);
        ctx.fillStyle = active ? '#ffd198' : '#205e57';
        ctx.strokeStyle = active ? '#fff2d5' : '#a3efd7';
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        if (!active) return;
        ctx.strokeStyle = '#70431f';
        ctx.beginPath();
        ctx.moveTo(px - 4, py + 1);
        ctx.lineTo(px - 1, py + 4);
        ctx.lineTo(px + 5, py - 4);
        ctx.stroke();
      }));
    }
    watchCanvas(['hero-network'], draw);
    onView(el('hero-network'), () => {
      if (reduced.matches) return;
      const started = performance.now();
      function flow(now) {
        const elapsed = now - started;
        time = .32 + clamp(elapsed / 4400, 0, 1);
        draw();
        if (elapsed < 4400 && !reduced.matches) requestAnimationFrame(flow);
      }
      requestAnimationFrame(flow);
    });
  }

  function initScan() {
    const zoom = el('scan-zoom'), scan = el('nn-scan');
    function render() {
      scan.style.setProperty('--nn-zoom', zoom.value);
      say('scan-zoom-value', Number(zoom.value).toFixed(2) + '×');
    }
    zoom.addEventListener('input', render);
    Lab.onLang(render);
  }

  initHero();
  initScan();
})();
