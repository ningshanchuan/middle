/* The labels and time controls live in the DOM. This canvas draws the botanical plates. */
window.BloomArt = (() => {
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const openingStart = .84;
  const leaf = new Path2D('M0 0C9-13 17-16 23-15L22-18 31-16 34-20 39-17 46-18 47-15 57-14 65-8 73-7C58 4 47 10 32 11L33 7 23 11 23 7C12 9 5 6 0 0Z');
  const petal = new Path2D('M0 6C-11 6-19-4-24-16C-29-30-23-41-12-43C-2-46 5-41 11-43C25-46 33-35 28-22C24-10 13 3 0 6Z');
  const bud = new Path2D('M0 6C-13 1-13-12-5-21C2-30 9-21 12-14C17-4 7 5 0 6Z');
  const sepals = new Path2D('M-12-10Q-16 3 0 9Q16 4 12-10Q8-3 0 0Q-8-3-12-10Z');
  const plates = {
    bench: {
      stem: '#a1c78c', blade: '#588854', veins: '#d0dd9b',
      leaves: [[-3,-33,198,1.23],[-1,-53,-23,1.08],[-5,-83,193,.9],[-5,-107,-37,.72],[-2,-135,196,.56]],
      sprigs: [[-5,-93,-63,-144,.44],[-2,-118,59,-162,.39],[2,-143,-37,-177,.35],[3,-165,34,-199,.32]],
      angle: -6
    },
    field: {
      stem: '#afd19a', blade: '#668d63', veins: '#dbe5aa',
      leaves: [[-2,-33,-12,1.37],[-7,-57,206,1.25],[-11,-79,-21,1],[-8,-104,191,.82],[-3,-125,-23,.71]],
      sprigs: [[-10,-91,-66,-125,.39],[-7,-112,65,-150,.49],[0,-143,-45,-173,.38],[3,-161,44,-191,.33]],
      angle: 12
    }
  };

  function drawLeaf(ctx, x, y, angle, size, plate) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle * Math.PI / 180);
    ctx.scale(size, size);
    ctx.fillStyle = plate.blade;
    ctx.strokeStyle = '#b8d296a3';
    ctx.lineWidth = 1;
    ctx.fill(leaf);
    ctx.stroke(leaf);
    ctx.strokeStyle = plate.veins;
    ctx.globalAlpha *= .65;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(32, -3, 62, -6);
    for (const x of [15, 26, 37, 48]) {
      ctx.moveTo(x, -3);
      ctx.lineTo(x + 8, -12);
      ctx.moveTo(x, -3);
      ctx.lineTo(x + 9, 4);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawBud(ctx, x, y, size, angle = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.fillStyle = '#afa657';
    ctx.strokeStyle = '#dadd8b';
    ctx.lineWidth = 1;
    ctx.fill(bud);
    ctx.stroke(bud);
    ctx.fillStyle = '#719354';
    ctx.fill(sepals);
    ctx.restore();
  }

  function drawBloom(ctx, x, y, open, phase, plate, fills) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(plate.angle * Math.PI / 180 + phase * .36);
    const size = .18 + .94 * open;
    ctx.scale(size, size);
    ctx.globalAlpha *= .38 + .62 * open;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 2);
      ctx.scale(.35 + .65 * open, .77 + .23 * open);
      ctx.fillStyle = fills[i];
      ctx.strokeStyle = '#fff0a9d0';
      ctx.lineWidth = .75;
      ctx.fill(petal);
      ctx.stroke(petal);
      ctx.strokeStyle = '#a3622c53';
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-10, -13, -16, -29);
      ctx.moveTo(2, -2);
      ctx.quadraticCurveTo(7, -15, 12, -33);
      ctx.moveTo(-1, -1);
      ctx.quadraticCurveTo(-4, -17, -1, -39);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#815322';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 8.5, -.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe48c';
    for (let i = 0; i < 6; i++) {
      const theta = i * Math.PI / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(theta) * 8, Math.sin(theta) * 6, 3, 1.8, theta, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlate(ctx, width, height, field) {
    ctx.strokeStyle = '#b4d5ad35';
    ctx.lineWidth = 1;
    if (field) {
      for (let i = 0; i < 4; i++) {
        const y = height * (.67 + .067 * i);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(width * .19, y - 42, width * .24, y + 20, width * .56, y - 6);
        ctx.bezierCurveTo(width * .77, y - 26, width * .87, y - 37, width, y - 14);
        ctx.stroke();
      }
    } else {
      for (const x of [.08, .26, .74, .92]) {
        ctx.beginPath();
        ctx.moveTo(x * width, 0);
        ctx.lineTo(x * width, height * .91);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, height * .75);
      ctx.lineTo(width, height * .75);
      ctx.stroke();
    }
    const radius = Math.min(width * .41, height * .43);
    const x = width * .54;
    const y = height * .46;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.15);
    glow.addColorStop(0, field ? '#a8c4a23a' : '#c8d79041');
    glow.addColorStop(1, '#142e2c00');
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius * 1.15, y - radius * 1.15, radius * 2.3, radius * 2.3);
    ctx.strokeStyle = '#cdddaf5a';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([1, 5]);
    ctx.beginPath();
    ctx.arc(x, y, radius + 6, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function mount(canvas, kind, firstFlower) {
    const plate = plates[kind];
    const ctx = canvas.getContext('2d');
    const cache = document.createElement('canvas');
    const backdrop = cache.getContext('2d');
    if (!ctx || !backdrop) return () => {};
    const fills = ['#ffdc60', '#ffed98', '#ffc644', '#ffe47d'].map(tip => {
      const gradient = ctx.createLinearGradient(0, 5, 0, -44);
      gradient.addColorStop(0, '#da8d2e');
      gradient.addColorStop(.47, tip);
      gradient.addColorStop(1, '#fff0a4');
      return gradient;
    });
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let currentDay = 0;
    let lastRatio = -1;

    function draw(day) {
      currentDay = day;
      if (!width || !height) return;
      const ratio = clamp(day / firstFlower);
      if (ratio === lastRatio) return;
      lastRatio = ratio;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'copy';
      ctx.drawImage(cache, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const growth = ease(ratio * 1.26);
      const open = ease((ratio - openingStart) / (1 - openingStart));
      const scale = Math.min(width / 330, height / 550);
      ctx.save();
      ctx.translate(width * .2, height * .96);
      ctx.scale(scale, scale);
      if (kind === 'bench' && ratio < .16) {
        ctx.fillStyle = '#cd9f66';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 5, -.4, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.globalAlpha = kind === 'bench' ? ease(ratio / .14) : 1;
      ctx.scale(.63 + .37 * growth, .045 + .955 * growth);
      ctx.lineCap = 'round';
      ctx.strokeStyle = plate.stem;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-4, -63, -18, -103, 3, -155);
      ctx.quadraticCurveTo(8, -181, 3, -210);
      for (const [x, y, ax, ay] of plate.sprigs) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo((x + ax) / 2, y - 3, ax, ay);
      }
      ctx.stroke();
      for (const params of plate.leaves) drawLeaf(ctx, ...params, plate);
      for (const [, , x, y, size] of plate.sprigs) drawBud(ctx, x, y, size, x * .013);
      if (open < .96) drawBud(ctx, 3, -210, 1.18 - .5 * open);
      if (open > 0) drawBloom(ctx, 3, -213, open, 1 - open, plate, fills);
      ctx.restore();

      const detail = ease((ratio - .4) / .29);
      if (detail === 0) return;
      const radius = Math.min(width * .41, height * .43);
      ctx.save();
      ctx.translate(width * .54, height * .46);
      ctx.scale(radius / 56, radius / 56);
      ctx.globalAlpha = detail * (1 - open);
      drawBud(ctx, 0, 9, 1.62 - .6 * open, .24);
      ctx.globalAlpha = detail;
      if (open > 0) drawBloom(ctx, 0, 0, open, 1 - open, plate, fills);
      ctx.restore();
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = cache.width = Math.round(width * pixelRatio);
      canvas.height = cache.height = Math.round(height * pixelRatio);
      backdrop.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      drawPlate(backdrop, width, height, kind === 'field');
      lastRatio = -1;
      draw(currentDay);
    }
    new ResizeObserver(resize).observe(canvas);
    resize();
    return draw;
  }
  return { mount, openingStart };
})();
