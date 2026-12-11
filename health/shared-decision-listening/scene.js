(() => {
  'use strict';
  const canvas = document.getElementById('courtyard-art');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function shape(path, fill, stroke, width = 1) {
    const outline = new Path2D(path);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(outline);
    }
  }

  function circle(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  function friend(x, y, scale, who) {
    const lin = who === 'lin';
    const coat = lin ? '#63b9aa' : '#df8e75';
    const seam = lin ? '#357f7f' : '#ac5a58';
    const skin = lin ? '#efb78d' : '#b67452';
    const hair = lin ? '#243741' : '#372c36';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(lin ? scale : -scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    shape('M-43 51 Q-61 42-54 15 Q-51 2-38 4 Q-28 12-27 42Z', lin ? '#d19a58' : '#5a8c90');
    shape('M-15 33 Q-4 29 14 36 L34 69 26 105 13 105 10 77 -24 69Z', '#203b4a');
    shape('M-38 46 Q-28 39-8 48 L13 70 -5 109 -19 107 -12 77 -34 74 Q-46 63-38 46Z', '#315464');
    shape('M-18 102 L-5 104 6 113 Q5 118-20 116 Q-26 113-18 102Z', '#f0d4a6');
    shape('M14 101 L27 102 39 110 Q44 117 12 115Z', '#f0d4a6');
    shape('M-37 11 Q-26-3-13-5 L-4-6 Q12 1 16 19 L22 38 Q-3 59-38 51 Q-43 30-37 11Z', coat);
    shape('M-11-14 L-4 4 Q-1 10 8 7 L13-4 2-22Z', skin);
    shape('M-26-48 Q-16-64 3-57 Q16-55 20-41 L20-31 26-24 20-20 Q17 1 4-1 Q-7-2-20-16L-29-34Z', skin);
    if (lin) {
      shape('M-25-17 Q-38-30-31-47 Q-27-62-5-63 Q15-65 21-49 L21-43 Q13-45 8-49 Q3-41-10-37 L-13-21 Q-22-24-25-17Z', hair);
      shape('M-28-41 Q-40-40-43-28 Q-46-15-36-7 Q-35-25-26-25Z', hair);
    } else {
      shape('M-26-17 Q-36-24-35-35 Q-40-50-29-55 Q-29-65-17-66 Q-10-74-2-67 Q9-72 16-63 Q27-60 27-51 Q30-44 20-40 L12-48 Q6-40-8-40 L-14-20Z', hair);
    }
    circle(-12, -26, 4, skin);
    circle(14, -33, 1.7, '#26313b');
    shape('M12-17 Q15-15 19-18', null, '#683d3c', 1.3);
    shape('M-13 11 Q-2 13 4 26 L13 34 34 24', null, seam, 14);
    shape('M32 24 Q39 19 44 21 Q48 24 45 27 L34 32Z', skin);
    shape('M-12 9 Q-2 12 4 24 L13 32 30 25', null, coat, 11);
    shape('M-31 20 Q-36 33-34 43', null, '#ffffff35', 1.8);
    ctx.restore();
  }

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpi = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpi);
    canvas.height = Math.round(height * dpi);
    const scale = canvas.height / 280;
    const w = canvas.width / scale;
    const c = w / 2;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const sky = ctx.createLinearGradient(0, 0, 0, 275);
    ['#263753', '#414965', '#86718b', '#e5a684'].forEach((color, i) => sky.addColorStop(i / 3, color));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, 280);
    const halo = ctx.createRadialGradient(c, 187, 4, c, 187, Math.min(w * .47, 210));
    halo.addColorStop(0, '#fcd49792');
    halo.addColorStop(1, '#f5a99000');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 75, w, 205);
    circle(c, 183, 24, '#ffdb9b');

    shape(`M0 159 Q${w * .14} 141 ${w * .28} 160 T${w * .55} 178 T${w * .82} 159 T${w} 156 V242 H0Z`, '#68637c');
    shape(`M0 182 Q${w * .2} 163 ${w * .38} 187 T${w * .7} 185 T${w} 177 V252 H0Z`, '#4b596e');
    for (const [edge, direction] of [[0, 1], [w, -1]]) {
      ctx.save();
      ctx.translate(edge, 0);
      ctx.scale(direction, 1);
      const edgeWidth = w * .22;
      shape(`M0 127 H${edgeWidth * .82} L${edgeWidth} 147 H0Z`, '#304454');
      shape(`M0 145 H${edgeWidth - 6} V214 H0Z`, '#3b515e');
      for (let x = 5; x + 8 < edgeWidth; x += 15) {
        ctx.fillStyle = '#e9b583';
        ctx.fillRect(x, 156, 6, 9);
        ctx.fillRect(x, 172, 6, 7);
      }
      shape(`M0 194 Q24 170 ${edgeWidth} 192 Q${edgeWidth + 20} 186 ${edgeWidth + 33} 208 L0 226Z`, '#35565d');
      ctx.restore();
    }
    shape(`M0 209 Q${c} 190 ${w} 207 V280 H0Z`, '#35535c');
    shape(`M${c - 20} 199 Q${c - 19} 231 0 260 V280 H${w} V259 Q${c + 19} 230 ${c + 26} 199Z`, '#a98b83');
    shape(`M${c + 4} 203 Q${c - 19} 231 ${c - 70} 260 M${c + 13} 209 Q${c + 33} 242 ${c + 113} 276`, null, '#d6af9168', 1.8);
    shape(`M0 244 Q${w * .11} 220 ${w * .24} 246 L${w * .29} 280 H0Z M${w} 252 Q${w * .91} 227 ${w * .77} 247 L${w * .70} 280 H${w}Z`, '#264954');

    for (const side of [-1, 1]) {
      const x = c + side * w * .16;
      shape(`M${x} 212 V155 q0 -7 ${side * 8} -7`, null, '#233d4c', 2.4);
      const glow = ctx.createRadialGradient(x + side * 8, 149, 0, x + side * 8, 149, 21);
      glow.addColorStop(0, '#ffdc9ab8');
      glow.addColorStop(1, '#f8bb7600');
      circle(x + side * 8, 149, 21, glow);
      circle(x + side * 8, 149, 3.4, '#ffda9a');
    }

    const personScale = Math.max(.70, Math.min(1.04, w / 560));
    for (const [fraction, who] of [[.18, 'lin'], [.82, 'alex']]) {
      const x = w * fraction;
      const y = 235 - 52 * personScale;
      shape(`M${x - 50 * personScale} 236 h${88 * personScale} M${x - 43 * personScale} 238 v24 M${x + 31 * personScale} 238 v24`, null, '#223741', 4);
      friend(x, y, personScale, who);
    }
    for (let i = 0; i < 18; i++) {
      const x = w * ((i * 47 % 101) / 101);
      circle(x, 23 + (i * 59 % 220), i % 3 === 0 ? 1.6 : .8, '#fff0b884');
    }
  }

  draw();
  if (window.ResizeObserver) new ResizeObserver(draw).observe(canvas);
  else window.addEventListener('resize', draw);
})();
