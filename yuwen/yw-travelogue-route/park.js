(() => {
  const spots = { gate: [132, 95], bridge: [484, 112], reeds: [233, 286], bluff: [575, 300] };
  const W = 720;
  const mapHeight = 440;
  const colors = {
    paper: '#f6e9c7', pine: '#214e46', leaf: '#5d8061', sage: '#9aad81',
    river: '#7eaaa0', glint: '#d8e6c8', red: '#a75940', darkRed: '#663e36'
  };
  const { paper, pine, leaf, sage, river, glint, red, darkRed } = colors;
  const frac = n => {
    const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return value - Math.floor(value);
  };

  function stroke(ctx, color, width, draw) {
    ctx.beginPath();
    draw(ctx);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  }

  function fill(ctx, color, draw) {
    ctx.beginPath();
    draw(ctx);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function oval(ctx, x, y, rx, ry, color) {
    fill(ctx, color, p => p.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI));
  }

  function grain(ctx, height) {
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = i % 2 ? '#253f3510' : '#fffbdd39';
      ctx.fillRect(frac(i + 4) * W, frac(i + 1504) * height, 1 + frac(i + 3020) * 2, 1);
    }
  }

  function tree(ctx, x, y, s, color) {
    stroke(ctx, pine, 2 * s, p => { p.moveTo(x, y - 9 * s); p.lineTo(x, y + 7 * s); });
    for (let layer = 0; layer < 3; layer++) {
      const rise = layer * 6 * s;
      fill(ctx, color, p => {
        p.moveTo(x, y - 19 * s + rise);
        p.lineTo(x - (6 + layer * 2) * s, y - 4 * s + rise);
        p.quadraticCurveTo(x, y - s + rise, x + (6 + layer * 2) * s, y - 4 * s + rise);
      });
    }
  }

  function reed(ctx, x, y, s, direction, color) {
    const tipX = x + 16 * s * direction;
    const tipY = y - 60 * s;
    stroke(ctx, color, 2.1 * s, p => {
      p.moveTo(x, y);
      p.quadraticCurveTo(x + 3 * s * direction, y - 37 * s, tipX, tipY);
    });
    fill(ctx, color, p => {
      p.moveTo(x + 2 * s * direction, y - 17 * s);
      p.quadraticCurveTo(x - 13 * s * direction, y - 36 * s, x - 24 * s * direction, y - 35 * s);
      p.quadraticCurveTo(x - 9 * s * direction, y - 35 * s, x + 2 * s * direction, y - 13 * s);
    });
    oval(ctx, tipX, tipY, 3 * s, 8 * s, '#916f51');
  }

  function waterlines(ctx, x, y, spread, height, count) {
    for (let i = 0; i < count; i++) {
      const a = x + frac(i + 20) * spread;
      const b = y + frac(i + 160) * height;
      const len = 7 + frac(i + 210) * 30;
      stroke(ctx, i % 3 ? '#e6efd67d' : '#366a6066', 1.4, p => {
        p.moveTo(a, b);
        p.quadraticCurveTo(a + len / 2, b - 2, a + len, b);
      });
    }
  }

  function map(canvas, route) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const base = ctx.createLinearGradient(0, 0, W, mapHeight);
    base.addColorStop(0, '#f2e5c2');
    base.addColorStop(1, '#b9c49a');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, mapHeight);

    for (let i = 0; i < 7; i++) {
      stroke(ctx, '#5379593b', 1.5, p => {
        p.moveTo(-20, 195 + 17 * i);
        p.bezierCurveTo(35 + 22 * i, 151 + 13 * i, 15 + 24 * i, 302 + 16 * i, 137 + 14 * i, 381 + 13 * i);
      });
      stroke(ctx, '#5379593b', 1.5, p => {
        p.moveTo(W, 173 + 18 * i);
        p.bezierCurveTo(635 - 15 * i, 182 + 13 * i, 652 - 14 * i, 294 + 16 * i, 624 - 14 * i, 460);
      });
    }
    const bend = p => {
      p.moveTo(611, -82);
      p.bezierCurveTo(548, 91, 437, 81, 463, 187);
      p.bezierCurveTo(486, 288, 274, 262, 300, 505);
    };
    stroke(ctx, '#eddfab', 104, bend);
    stroke(ctx, '#527d72', 93, bend);
    stroke(ctx, river, 80, bend);
    stroke(ctx, '#a9c6ab', 1.8, p => {
      p.moveTo(620, -55);
      p.bezierCurveTo(549, 95, 448, 91, 475, 187);
      p.bezierCurveTo(508, 279, 277, 285, 315, 483);
    });
    [[550, 25], [514, 69], [442, 166], [447, 210], [400, 260], [345, 297], [299, 365], [280, 413]]
      .forEach(([x, y]) => waterlines(ctx, x, y, 27, 24, 5));

    for (let i = 0; i < 37; i++) {
      const side = i % 2 === 0;
      const x = side ? 11 + frac(i + 7) * 163 : 624 + frac(i + 2) * 97;
      const y = side ? 170 + frac(i + 20) * 263 : frac(i + 20) * 440;
      tree(ctx, x, y, .55 + frac(i + 75) * .64, i % 3 ? leaf : pine);
    }
    stroke(ctx, darkRed, 13, p => { p.moveTo(437, 77); p.lineTo(534, 146); });
    stroke(ctx, '#cf9e72', 8, p => { p.moveTo(437, 77); p.lineTo(534, 146); });
    stroke(ctx, red, 6, p => { p.moveTo(95, 103); p.lineTo(95, 66); p.lineTo(160, 66); p.lineTo(160, 103); });
    stroke(ctx, darkRed, 7, p => { p.moveTo(87, 65); p.quadraticCurveTo(128, 77, 170, 65); });
    for (let i = 0; i < 11; i++) reed(ctx, 237 + i * 5, 278 + frac(i + 112) * 22, .23 + frac(i) * .2, i % 2 ? 1 : -1, leaf);
    stroke(ctx, pine, 4, p => { p.moveTo(547, 307); p.lineTo(549, 278); p.lineTo(598, 278); p.lineTo(601, 304); });
    stroke(ctx, red, 5, p => { p.moveTo(542, 282); p.lineTo(572, 261); p.lineTo(606, 282); });
    grain(ctx, mapHeight);

    const nodes = route.map(key => spots[key]);
    const trace = p => {
      p.moveTo(...nodes[0]);
      nodes.slice(1).forEach(point => p.lineTo(...point));
    };
    stroke(ctx, '#fbf4d4', 12, trace);
    stroke(ctx, pine, 5, trace);
    Object.values(spots).forEach(([x, y]) => {
      oval(ctx, x, y, 8, 8, paper);
      oval(ctx, x, y, 4, 4, pine);
    });
  }

  function hills(ctx, start, color, open) {
    fill(ctx, color, p => {
      p.moveTo(-30, start + 42);
      p.bezierCurveTo(83, start + 42, 111, start - 80, 216, start - 7);
      p.bezierCurveTo(277, start + 46, 335, start + 23, 391, start + 36);
      p.bezierCurveTo(536, start + 29, 568, start - open, 755, start + 16);
      p.lineTo(755, start + 81);
      p.lineTo(-30, start + 81);
    });
  }

  function bridge(ctx, near) {
    const scale = near ? 1.75 : .75;
    ctx.save();
    ctx.translate(near ? -136 : 254, near ? 138 : 200);
    ctx.scale(scale, scale);
    const deck = p => { p.moveTo(-12, 74); p.quadraticCurveTo(166, -6, 360, 72); };
    stroke(ctx, darkRed, 19, deck);
    stroke(ctx, '#bf7953', 12, deck);
    for (let i = 0; i < 10; i++) {
      const x = i * 39;
      const y = 38 + (x - 167) ** 2 / 850;
      stroke(ctx, darkRed, 4, p => { p.moveTo(x, y + 5); p.lineTo(x, y - 23); });
    }
    stroke(ctx, red, 6, p => { p.moveTo(-12, 47); p.quadraticCurveTo(166, -32, 360, 45); });
    ctx.restore();
    if (near) {
      for (let i = 0; i < 7; i++) {
        stroke(ctx, i % 2 ? '#416b5c80' : glint, 1.4, p => p.ellipse(252, 279, 6 + i * 8, 1 + i * 1.8, 0, 0, 2 * Math.PI));
      }
    }
  }

  function view(canvas, key, lens) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const h = canvas.height;
    const near = lens === 'near';
    const light = ctx.createLinearGradient(0, 0, 0, h);
    light.addColorStop(0, '#abc7b1');
    light.addColorStop(.51, '#faeac5');
    light.addColorStop(1, '#9eb8a0');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, h);
    oval(ctx, near ? 542 : 568, 78, 34, 34, '#fff2c5');
    hills(ctx, 117, '#94ad93', 62);
    hills(ctx, 157, '#688b77', 21);
    hills(ctx, 175, '#416b5c', 16);
    fill(ctx, river, p => {
      p.moveTo(0, 213);
      p.bezierCurveTo(242, 242, 395, 182, 720, 223);
      p.lineTo(720, h);
      p.lineTo(0, h);
    });
    waterlines(ctx, -10, 237, W, 107, 63);
    fill(ctx, '#a5b886', p => { p.moveTo(0, 350); p.lineTo(0, 245); p.quadraticCurveTo(76, 290, 224, 350); });
    fill(ctx, sage, p => { p.moveTo(720, 350); p.lineTo(720, 229); p.quadraticCurveTo(614, 249, 574, 350); });
    for (let i = 0; i < 9; i++) tree(ctx, 8 + i * 15, 256 + frac(i + 70) * 23, .7 + frac(i + 30), i % 2 ? leaf : pine);

    if (key === 'gate') {
      const x = near ? 175 : 78;
      const y = near ? 325 : 293;
      const s = near ? 1.5 : .65;
      fill(ctx, paper, p => {
        p.moveTo(x - 72 * s, h); p.quadraticCurveTo(x + 12, y - 11, x + 148 * s, y - 51);
        p.lineTo(x + 159 * s, y - 43); p.quadraticCurveTo(x + 41, y - 9, x + 54 * s, h);
      });
      stroke(ctx, darkRed, 11 * s, p => {
        p.moveTo(x - 43 * s, y); p.lineTo(x - 43 * s, y - 103 * s);
        p.lineTo(x + 49 * s, y - 103 * s); p.lineTo(x + 49 * s, y);
      });
      stroke(ctx, red, 16 * s, p => {
        p.moveTo(x - 59 * s, y - 110 * s); p.quadraticCurveTo(x, y - 93 * s, x + 65 * s, y - 114 * s);
      });
      if (near) {
        fill(ctx, '#7d8d74', p => { p.moveTo(100, 327); p.lineTo(140, 307); p.lineTo(247, 316); p.lineTo(207, 341); });
        for (let i = 0; i < 13; i++) oval(ctx, 122 + frac(i) * 85, 323 + frac(i + 77) * 9, 3, 1.2, '#d8d7a9');
      }
    }
    if (key === 'bridge') bridge(ctx, near);
    if (key === 'reeds') {
      for (let i = 0; i < (near ? 31 : 24); i++) {
        const x = near ? 12 + frac(i + 9) * 697 : i * 11;
        const y = near ? 351 + frac(i + 99) * 28 : 300 + frac(i + 90) * 50;
        const s = (near ? 1.65 : .52) * (.5 + frac(i + 92));
        reed(ctx, x, y, s, i % 6 === 0 ? -1 : 1, i % 3 ? pine : leaf);
      }
      if (near) oval(ctx, 504, 248, 3, 3, glint);
    }
    if (key === 'bluff') {
      const edge = near ? 259 : 304;
      fill(ctx, '#7c8666', p => { p.moveTo(0, h); p.lineTo(0, edge + 14); p.lineTo(W, edge); p.lineTo(W, h); });
      if (near) {
        stroke(ctx, '#4b5042', 28, p => { p.moveTo(-10, 251); p.lineTo(733, 171); });
        stroke(ctx, '#9d9c78', 20, p => { p.moveTo(-10, 246); p.lineTo(733, 166); });
        for (let i = 0; i < 9; i++) oval(ctx, 337 + frac(i + 42) * 26, 207 + frac(i + 63) * 9, 3, 1.5, glint);
        stroke(ctx, pine, 11, p => { p.moveTo(126, 232); p.lineTo(128, h); p.moveTo(567, 189); p.lineTo(569, h); });
      } else {
        stroke(ctx, glint, 5, p => { p.moveTo(473, 238); p.quadraticCurveTo(542, 234, 588, 241); });
        stroke(ctx, '#e6ddaf', 7, p => { p.moveTo(626, 324); p.quadraticCurveTo(588, 313, 546, 328); });
      }
    }
    grain(ctx, h);
  }

  window.TraveloguePark = { spots, map, view };
})();
