(() => {
  'use strict';

  function line(ctx, points, color, width) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function gradient(ctx, x1, y1, x2, y2, colors) {
    const fill = ctx.createLinearGradient(x1, y1, x2, y2);
    colors.forEach(([position, color]) => fill.addColorStop(position, color));
    return fill;
  }

  function rimPath(ctx, x, y, radius, depth, lobe, from = 0, to = 2 * Math.PI) {
    const steps = Math.round((to - from) * 11);
    for (let i = 0; i <= steps; i++) {
      const a = from + (to - from) * i / steps;
      const r = radius * (1 + lobe * Math.cos(5 * (a - .16)));
      const px = x + r * Math.cos(a);
      const py = y + depth * r / radius * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }

  function bowl(canvas, angle, light, lobed) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const x = 210;
    const radians = angle * Math.PI / 180;
    const pitch = Math.sin(radians);
    const height = (lobed ? 94 : 87) * Math.cos(radians);
    const y = 135 - height * .48;
    const base = y + height;
    const rx = lobed ? 145 : 159;
    const depth = 3 + Math.abs(pitch) * .68 * rx;
    const lobes = lobed ? .055 : 0;
    const shine = x + light * rx * .72;
    const ivory = lobed ? '#e9d8b2' : '#ede7d5';

    const shadow = ctx.createRadialGradient(x, 218, 6, x, 218, 155);
    shadow.addColorStop(0, '#06100dba');
    shadow.addColorStop(1, '#06100d00');
    ctx.save();
    ctx.translate(0, 218);
    ctx.scale(1, .24);
    ctx.translate(0, -218);
    ellipse(ctx, x, 218, 155, 155, shadow);
    ctx.restore();

    const litBody = gradient(ctx, shine - 170, y - 38, shine + 162, base + 20,
      [[0, '#7d6b50'], [.25, '#bca883'], [.48, '#fff6df'], [.73, ivory], [1, '#7e6c53']]);
    const footRadius = lobed ? 52 : 53;
    const footDepth = Math.max(3, footRadius * Math.abs(pitch) * .68);
    if (pitch >= 0) {
      ellipse(ctx, x, base + 8, footRadius, footDepth + 4, lobed ? '#aa9470' : '#a0835f');
      ctx.fillStyle = litBody;
      ctx.beginPath();
      rimPath(ctx, x, y, rx, depth, lobes, Math.PI, 2 * Math.PI);
      ctx.bezierCurveTo(x + rx * .83, y + height * .64, x + footRadius + 19, base, x + footRadius, base);
      ctx.quadraticCurveTo(x, base + 24, x - footRadius, base);
      ctx.bezierCurveTo(x - 75, base + 2, x - rx * .83, y + height * .68, x - rx, y);
      ctx.closePath();
      ctx.fill();
      const interior = gradient(ctx, shine - 120, y - depth, shine + 39, y + depth,
        [[0, '#8a785b'], [.34, '#b4a17f'], [.71, ivory], [.96, '#fffae9'], [1, '#f5e5c6']]);
      ctx.beginPath();
      rimPath(ctx, x, y, rx, depth, lobes);
      ctx.closePath();
      ctx.fillStyle = interior;
      ctx.fill();
      ctx.strokeStyle = lobed ? '#d5b78b' : gradient(ctx, shine - 100, y, shine + 105, y,
        [[0, '#d4c19c'], [.52, '#fffbe9'], [1, '#e6d6b7']]);
      ctx.lineWidth = lobed ? 5 : 3;
      ctx.stroke();
      if (lobed) {
        ctx.beginPath();
        rimPath(ctx, x, y + 8, rx - 6, depth * .97, lobes, .05, Math.PI - .05);
        ctx.strokeStyle = '#b79264';
        ctx.lineWidth = 4;
        ctx.stroke();
        const dripStart = y + depth * .91 + 9;
        const dripEnd = Math.min(dripStart + 15, base + 2);
        if (dripEnd - dripStart > 4) {
          ctx.beginPath();
          ctx.moveTo(x + 61, dripStart);
          ctx.quadraticCurveTo(x + 54, (dripStart + dripEnd) / 2, x + 54, dripEnd);
          ctx.strokeStyle = '#f9d79a';
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
    } else {
      ctx.fillStyle = litBody;
      ctx.beginPath();
      rimPath(ctx, x, y, rx, depth, lobes, Math.PI, 2 * Math.PI);
      ctx.bezierCurveTo(x + rx * .81, y + height * .68, x + footRadius + 19, base + 5, x + footRadius, base + 5);
      ctx.quadraticCurveTo(x, base + footDepth + 28, x - footRadius, base + 5);
      ctx.bezierCurveTo(x - 75, base + 4, x - rx * .84, y + height * .71, x - rx, y);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      rimPath(ctx, x, y, rx, depth, lobes, Math.PI, 2 * Math.PI);
      ctx.strokeStyle = lobed ? '#be9c6e' : '#eee2c6';
      ctx.lineWidth = lobed ? 7 : 3;
      ctx.stroke();
      const foot = gradient(ctx, shine - 105, base, shine + 105, base + 20,
        [[0, '#786042'], [.54, lobed ? '#eee1c0' : '#caa374'], [1, '#776344']]);
      ellipse(ctx, x, base + 5, footRadius + 1, footDepth + 5, foot);
      ellipse(ctx, x, base + 6, footRadius - 10, Math.max(2, footDepth - 3), lobed ? '#beac88' : '#a17b51');
      ellipse(ctx, x + 2, base + 8, footRadius - 16, Math.max(2, footDepth - 7), lobed ? '#cbb897' : '#aa8459');
    }
  }

  const glaze = '#fff2d6';
  const copper = '#f0ad71';
  const glass = '#8bcdc5';
  const supportFill = '#80c7c42b';

  function profile(ctx, wideBand) {
    ctx.beginPath();
    ctx.moveTo(-184, -72);
    ctx.bezierCurveTo(-163, -13, -113, 38, -58, 52);
    ctx.lineTo(-55, 73);
    ctx.lineTo(-38, 73);
    ctx.lineTo(-38, 57);
    ctx.quadraticCurveTo(0, 54, 38, 57);
    ctx.lineTo(38, 73);
    ctx.lineTo(55, 73);
    ctx.lineTo(58, 52);
    ctx.bezierCurveTo(113, 38, 163, -13, 184, -72);
    ctx.lineTo(172, -74);
    ctx.bezierCurveTo(134, 7, 82, 36, 0, 41);
    ctx.bezierCurveTo(-82, 36, -134, 7, -172, -74);
    ctx.closePath();
    ctx.fillStyle = gradient(ctx, 0, -74, 0, 73, [[0, '#fff2d5'], [.6, '#f0debc'], [1, '#ae9471']]);
    ctx.fill();
    ctx.strokeStyle = glaze;
    ctx.lineWidth = 2;
    ctx.stroke();
    if (wideBand) {
      for (const dir of [-1, 1]) {
        line(ctx, [[dir * 180, -70], [dir * 176, -58], [dir * 169, -44]], '#d3955b', 11);
      }
    }
  }

  function support(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = supportFill;
    ctx.fill();
    ctx.strokeStyle = glass;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const contactPoints = {
    foot: [[-46, 73], [46, 73]],
    spurs: [[-32, 56.6], [0, 55.5], [32, 56.6]],
    hung: [[-177, -55], [177, -55]],
    rim: [[-180, -72], [180, -72]]
  };

  function drawSection(canvas, mode, display, fit = 1, trace = false, selected = false) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerY = canvas.height * (trace ? .46 : .43);
    const scale = canvas.width / (trace ? 440 : 620);
    const invert = mode === 'rim' && !display;
    const wideBand = trace || mode === 'hung';
    const touches = fit === 1;
    ctx.save();
    ctx.translate(canvas.width / 2, centerY);
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (!trace) {
      line(ctx, [[0, -108], [0, 108]], '#7faaa250', 1.5);
    }
    if (!display) {
      ctx.save();
      if (!touches) ctx.translate(0, 6 + 46 * (1 - fit));
      if (mode === 'foot') {
        support(ctx, [[-104, 73], [104, 73], [120, 99], [-120, 99]]);
      } else if (mode === 'spurs') {
        const [left, middle, right] = contactPoints.spurs;
        support(ctx, [[-75, 82], [-42, 82], left, [-22, 82], [-9, 82], middle,
          [9, 82], [22, 82], right, [42, 82], [75, 82], [85, 99], [-85, 99]]);
      } else if (mode === 'rim') {
        for (const dir of [-1, 1]) {
          support(ctx, [[165, 72], [199, 72], [217, 104], [155, 104]].map(([x, y]) => [dir * x, y]));
        }
      } else {
        for (const dir of [-1, 1]) {
          support(ctx, [[177, -55], [223, -55], [236, -30], [180, -30]].map(([x, y]) => [dir * x, y]));
        }
      }
      ctx.restore();
    }

    ctx.save();
    if (invert) ctx.scale(1, -1);
    profile(ctx, wideBand);
    if (display || touches) {
      ctx.globalAlpha = trace && !selected ? .66 : 1;
      const markColor = trace ? '#a04b29' : copper;
      for (const [x, y] of contactPoints[mode]) {
        if (mode === 'spurs') {
          ellipse(ctx, x, y, 5, 5, markColor);
          if (trace && selected) {
            ctx.beginPath();
            ctx.arc(x, y, 12, 0, Math.PI * 2);
            ctx.lineWidth = 3;
            ctx.strokeStyle = markColor;
            ctx.stroke();
          }
        } else {
          const width = mode === 'foot' ? 14 : 11;
          line(ctx, [[x - width / 2, y], [x + width / 2, y]], markColor, 6);
          if (trace && selected) {
            line(ctx, [[x, y - 10], [x, y - 26]], markColor, 3);
          }
        }
      }
    }
    ctx.restore();
    ctx.restore();
  }

  window.DingDraw = { bowl, drawSection };
})();
