(() => {
  const pigments = { H: ['#e2fff5', '#7be2cd', '#236f77'], O: ['#fff0db', '#ff9e72', '#a13d55'], N: ['#eee8ff', '#b7a0ff', '#52449d'] };
  const shape = {
    HH: [[-.51, 0], [.51, 0]],
    OO: [[-.62, 0], [.62, 0]],
    NN: [[-.62, 0], [.62, 0]],
    OHH: [[0, -.23], [-.72, .53], [.72, .53]],
    NHHH: [[0, -.18], [-.79, .17], [.79, .17], [0, .72]]
  };
  const ease = t => t * t * (3 - 2 * t);
  const mix = (start, end, t) => start + (end - start) * t;

  window.ParticleChamber = function (canvas) {
    const ctx = canvas.getContext('2d');
    const surface = document.createElement('canvas');
    const base = surface.getContext('2d');
    let width = 0, height = 0, unit, scale, x, y, sprites, layout;

    function path(context, points) {
      context.beginPath();
      points.forEach(([px, py], i) => i ? context.lineTo(px, py) : context.moveTo(px, py));
      context.stroke();
    }
    function ring(context, px, py, size) {
      context.beginPath();
      context.arc(px, py, size, 0, 2 * Math.PI);
      context.stroke();
    }
    function slot(side, index) {
      if (side === 2) return [x(.72 + (index % 3) * .10), y(.31 + Math.floor(index / 3) * .154)];
      return [x(.078 + (index % 3) * .10), y((side ? .678 : .239) + Math.floor(index / 3) * .074)];
    }
    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const nextScale = Math.min(window.devicePixelRatio || 1, 2);
      if (width === bounds.width && height === bounds.height && scale === nextScale) return;
      ({ width, height } = bounds);
      if (!width || !height || !ctx || !base) return;
      scale = nextScale;
      canvas.width = surface.width = Math.round(width * scale);
      canvas.height = surface.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      base.setTransform(scale, 0, 0, scale, 0, 0);
      x = fraction => fraction * width;
      y = fraction => fraction * height;
      unit = Math.min(16, width * .0265);
      sprites = Object.fromEntries(Object.keys(pigments).map(element => [element, atomSprite(element)]));
      const radius = Math.min(width * .105, 74);
      layout = { center: [x(.50), y(.49)], radius };
      drawChamber();
    }
    function atomSprite(element) {
      const sprite = document.createElement('canvas');
      const size = unit * (element === 'H' ? .43 : .59) * scale;
      sprite.width = sprite.height = Math.ceil(2 * size + 2);
      const paint = sprite.getContext('2d');
      const c = sprite.width / 2;
      const colors = pigments[element];
      const glass = paint.createRadialGradient(c - size * .37, c - size * .50, 0, c, c, size);
      glass.addColorStop(0, colors[0]);
      glass.addColorStop(.52, colors[1]);
      glass.addColorStop(1, colors[2]);
      paint.fillStyle = glass;
      paint.beginPath();
      paint.arc(c, c, size, 0, 2 * Math.PI);
      paint.fill();
      paint.strokeStyle = colors[1];
      paint.lineWidth = .7 * scale;
      paint.stroke();
      return sprite;
    }
    function drawChamber() {
      base.fillStyle = '#86c5d31e';
      for (let py = 10; py < height; py += 16) {
        for (let px = 9; px < width; px += 16) base.fillRect(px, py, 1.2, 1.2);
      }
      base.lineWidth = 1;
      base.strokeStyle = '#69c8c443';
      base.setLineDash([2, 5]);
      for (const i of [0, 1, 2]) {
        const left = x(i === 2 ? .657 : .026);
        const top = y(i === 1 ? .623 : .192);
        base.beginPath();
        base.roundRect(left, top, x(.302), y(i === 2 ? .735 : .294), 12);
        base.stroke();
      }
      base.setLineDash([]);
      const [cx, cy] = layout.center;
      const r = layout.radius;
      base.strokeStyle = '#6cbdc359';
      path(base, [[x(.33), y(.35)], [x(.38), y(.35)], [cx - r * .70, cy]]);
      path(base, [[x(.33), y(.74)], [x(.38), y(.74)], [cx - r * .70, cy]]);
      path(base, [[cx + r * .70, cy], [x(.635), cy], [x(.656), y(.40)]]);
      const glow = base.createRadialGradient(cx, cy, 0, cx, cy, r * 1.2);
      glow.addColorStop(0, '#69f5d53e');
      glow.addColorStop(1, '#69f5d500');
      base.fillStyle = glow;
      base.fillRect(cx - r * 1.2, cy - r * 1.2, r * 2.4, r * 2.4);
      base.strokeStyle = '#82e6d791';
      ring(base, cx, cy, r * .70);
      base.setLineDash([3, 6]);
      ring(base, cx, cy, r * .96);
      base.setLineDash([]);
      base.strokeStyle = '#85e6d447';
      for (const side of [-1, 1]) {
        path(base, [[cx + side * r * 1.16, cy - 6], [cx + side * r * 1.16, cy + 6]]);
        path(base, [[cx - 6, cy + side * r * 1.16], [cx + 6, cy + side * r * 1.16]]);
      }
    }
    function coordinates(type, [px, py], magnification = 1) {
      return shape[type].map(([dx, dy]) => [px + dx * unit * magnification, py + dy * unit * magnification]);
    }
    function drawAtoms(type, points, cfg) {
      const { bond, trace, magnification = 1 } = cfg;
      if (bond > 0) {
        ctx.strokeStyle = `rgba(184,224,232,${bond * (trace ? .34 : .86)})`;
        ctx.lineWidth = unit * .20;
        for (let n = 1; n < points.length; n++) path(ctx, [points[0], points[n]]);
      }
      points.forEach(([px, py], i) => {
        const sprite = sprites[type[i]];
        const size = sprite.width / scale * magnification;
        ctx.globalAlpha = trace && trace !== type[i] ? .28 : 1;
        ctx.drawImage(sprite, px - size / 2, py - size / 2, size, size);
        if (trace === type[i]) {
          ctx.strokeStyle = '#f2fff2';
          ctx.lineWidth = 1.15;
          ring(ctx, px, py, size * .5 + 1.1);
        }
      });
      ctx.globalAlpha = 1;
    }
    function molecule(type, center, selected, trace) {
      if (selected) {
        ctx.strokeStyle = '#f5dca8';
        ctx.fillStyle = '#f5dca81b';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.roundRect(center[0] - unit * 1.65, center[1] - unit * 1.03, unit * 3.3, unit * 2.13, 5);
        ctx.fill();
        ctx.stroke();
      }
      drawAtoms(type, coordinates(type, center), { bond: 1, trace });
    }
    function animateGroup(types, needs, done, time, trace) {
      const [cx, cy] = layout.center;
      const r = layout.radius;
      const starts = [], sourceMolecules = [];
      const approachProgress = ease(Math.min(1, time / .42));
      const approachScale = 1 + .22 * approachProgress;
      for (const side of [0, 1]) {
        for (let i = 0; i < needs[side]; i++) {
          const source = slot(side, done * needs[side] + i);
          const approach = [cx + (i - (needs[side] - 1) / 2) * r * .63, cy + (side ? 1 : -1) * r * .8];
          const arrived = [mix(source[0], approach[0], approachProgress), mix(source[1], approach[1], approachProgress)];
          const points = coordinates(types[side], arrived, approachScale);
          sourceMolecules.push({ type: types[side], points });
          points.forEach(([px, py], k) => starts.push({ element: types[side][k], px, py }));
        }
      }
      if (time < .42) {
        sourceMolecules.forEach(({ type, points }) => drawAtoms(type, points, { bond: 1, trace, magnification: approachScale }));
        return;
      }
      const t = ease(Math.min(1, (time - .42) / .25));
      const fly = ease(Math.max(0, (time - .67) / .33));
      const flash = Math.sin(Math.PI * Math.min(1, (time - .42) / .36));
      ctx.strokeStyle = `rgba(140,255,225,${.72 * flash})`;
      ctx.lineWidth = 2.4;
      ring(ctx, cx, cy, r * (.45 + t * .8));
      const product = types[2];
      const magnification = mix(mix(approachScale, 1.32, t), 1, fly);
      for (let i = 0; i < needs[2]; i++) {
        const form = [cx + (i ? .42 : -.42) * r, cy + (i ? .28 : -.18) * r];
        const target = slot(2, done * needs[2] + i);
        const points = coordinates(product, [mix(form[0], target[0], fly), mix(form[1], target[1], fly)], magnification);
        const moved = [...product].map((element, k) => {
          const at = starts.findIndex(atom => atom.element === element);
          const [{ px, py }] = starts.splice(at, 1);
          return [mix(px, points[k][0], t), mix(py, points[k][1], t)];
        });
        drawAtoms(product, moved, { bond: t, trace, magnification });
      }
    }
    return function draw({ types, needs, counts, groups, position, focus }) {
      if (!ctx || !base) return;
      resize();
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(surface, 0, 0, width, height);
      const done = Math.floor(position);
      const time = position - done;
      const moving = time > 0 && done < groups;
      const trace = focus?.trace;
      for (const side of [0, 1]) {
        const start = (done + Number(moving)) * needs[side];
        for (let i = start; i < counts[side]; i++) {
          const selected = focus?.calc === 'left' || (focus?.calc === 'groups' && i < groups * needs[side]) ||
            (focus?.term === (side ? 'b' : 'a') && i < needs[side]);
          molecule(types[side], slot(side, i), selected, trace);
        }
      }
      for (let i = 0; i < done * needs[2]; i++) {
        molecule(types[2], slot(2, i), focus?.calc === 'made' || (focus?.term === 'p' && i < needs[2]), trace);
      }
      if (moving) animateGroup(types, needs, done, time, trace);
    };
  };
})();
