(() => {
  'use strict';
  const W = 560, H = 288;
  const paths = new Map();
  const backgrounds = new Map();
  const colors = {
    ant: { top:'#224946', sky:'#78a49a', glow:'#d7edc2', hill:'#567c69', middle:'#3d6d5c', bank:'#274d46', front:'#153c36' },
    wolf:{ top:'#493743', sky:'#bc8c73', glow:'#ffe0a2', hill:'#977661', middle:'#715b4d', bank:'#4d4837', front:'#37372d' }
  };

  function path(ctx, d, fill, stroke, width = 1) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const shape = paths.get(d);
    if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape); }
  }
  function oval(ctx, x, y, rx, ry, fill) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function line(ctx, x, y, x2, y2, fill, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = fill;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function layer(ctx, x, y, scale, tilt, draw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    draw();
    ctx.restore();
  }
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);

  function pine(ctx, x, y, s, fill) {
    layer(ctx, x, y, s, 0, () => {
      path(ctx, 'M0-94L14-59L7-61L24-34L14-38L31-10L4-14L4 2H-4V-14L-31-10L-15-37L-24-34L-7-61L-14-59Z', fill);
    });
  }
  function reeds(ctx, x, y, scale, fill) {
    layer(ctx, x, y, scale, 0, () => {
      path(ctx, 'M0 0Q-2-43-25-61Q-16-43-10-17Q-21-32-39-29Q-17-18-11 0ZM4 0Q6-61 28-73Q17-47 12-18Q22-39 39-43Q23-23 15 0Z', fill);
      path(ctx, 'M1 0Q-4-38 1-69M10 0Q26-31 25-53', null, fill, 2);
      oval(ctx, 1, -69, 3.5, 9, fill);
      oval(ctx, 25, -53, 3, 8, fill);
    });
  }
  function landscape(kind) {
    if (backgrounds.has(kind)) return backgrounds.get(kind);
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const c = colors[kind];
    const pond = kind === 'ant';
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, c.top);
    sky.addColorStop(.65, c.sky);
    sky.addColorStop(1, c.glow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    const sun = ctx.createRadialGradient(346, 87, 15, 346, 87, 102);
    sun.addColorStop(0, c.glow);
    sun.addColorStop(.5, c.glow + '46');
    sun.addColorStop(1, c.glow + '00');
    oval(ctx, 346, 87, 102, 102, sun);
    oval(ctx, 346, 87, 34, 34, c.glow);
    ctx.globalAlpha = .36;
    line(ctx, 263, 94, 382, 94, '#ffebca');
    line(ctx, 309, 101, 425, 101, '#ffebca');
    line(ctx, 160, 61, 242, 61, '#ffebca');
    ctx.globalAlpha = 1;
    path(ctx, 'M0 119Q65 94 125 131Q192 150 242 118Q296 86 352 130Q408 160 454 123Q501 89 560 104V288H0Z', c.hill);
    path(ctx, 'M0 154Q75 117 153 147T267 148T359 154Q448 166 498 132Q534 115 560 125V288H0Z', c.middle);
    for (let i = 0; i < 20; i++) {
      const x = 12 + i * 29;
      const y = 166 + Math.sin(i * .5) * 14;
      ctx.globalAlpha = .48 + (i % 3) * .13;
      pine(ctx, x, y, .36 + (.07 * (i % 5)), c.bank);
    }
    ctx.globalAlpha = 1;
    path(ctx, 'M0 156Q85 153 135 168Q221 185 307 157Q378 149 445 168Q502 142 560 147V288H0Z', c.bank);
    if (pond) {
      const water = ctx.createLinearGradient(0, 161, 0, H);
      water.addColorStop(0, '#8fbbb0');
      water.addColorStop(.42, '#487f76');
      water.addColorStop(1, '#245b58');
      path(ctx, 'M0 164Q120 181 224 172Q350 150 451 177L560 200V288H0Z', water);
      path(ctx, 'M0 175Q120 190 224 177Q333 161 436 183', null, '#d0d8a97c', 1.5);
      for (let i = 0; i < 11; i++) {
        const y = 172 + i * 5;
        const width = 12 + 27 * Math.sin(i * .88) ** 2;
        const x = 339 + 13 * Math.sin(i * 1.8);
        line(ctx, x - width, y, x + width, y, '#fff0b34a', 1 + i * .05);
      }
      path(ctx, 'M560 178Q472 174 444 220Q428 252 357 288H560Z', '#406553');
      path(ctx, 'M0 205Q60 212 89 248L142 288H0Z', '#406553');
      path(ctx, 'M0 231Q63 238 68 263L114 288H0ZM560 189Q520 214 517 251Q507 268 471 288H560Z', c.front);
      path(ctx, 'M0 76Q40 87 81 104Q133 114 165 96Q128 128 80 119Q37 107 0 108Z', '#2e4b3b');
    } else {
      const ground = ctx.createLinearGradient(0, 173, 0, H);
      ground.addColorStop(0, '#ad8764');
      ground.addColorStop(1, '#675644');
      path(ctx, 'M0 199Q53 169 146 187T327 182Q472 158 560 193V288H0Z', ground);
      path(ctx, 'M0 260Q103 234 203 250Q303 268 423 232Q483 218 560 229V288H0Z', '#594d3f');
      path(ctx, 'M0 278Q59 256 128 266Q205 279 263 288H0ZM560 247Q501 251 457 288H560Z', c.front);
      pine(ctx, 38, 210, 1.78, '#433f36');
      pine(ctx, 535, 213, 1.96, '#433f36');
    }
    reeds(ctx, 15, 289, 1.45, c.front);
    reeds(ctx, 56, 288, .75, c.front);
    reeds(ctx, 545, 292, 1.19, c.front);
    reeds(ctx, 498, 289, .56, c.front);
    let seed = 1103;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 11500; i++) {
      ctx.fillStyle = i % 2 ? '#fdf0ca1d' : '#122c251d';
      ctx.fillRect(random() * W, random() * H, .4 + random() * 1.1, .4 + random() * .9);
    }
    backgrounds.set(kind, canvas);
    return canvas;
  }

  function ant(ctx, x, y, s, t) {
    layer(ctx, x, y, s, -.06, () => {
      const ink = '#31262a';
      const step = 2 * Math.sin(t * 9);
      path(ctx, 'M-9-8L-20 0L-22 8M-2-7L-7 2L-6 9M4-8L11 0L10 6M12-21Q14-35 7-37M17-21Q28-29 29-24', null, ink, 2.3);
      line(ctx, -6, -8, -17, 6 + step, ink, 2);
      line(ctx, 0, -8, 1, 9 - step, ink, 2);
      line(ctx, 6, -8, 15, 5 + step, ink, 2);
      oval(ctx, -16, -10, 11, 8, '#6e3d30');
      oval(ctx, -14, -13, 6, 2, '#b2734c');
      oval(ctx, 0, -10, 7, 6, ink);
      oval(ctx, 11, -15, 9, 8, '#784535');
      oval(ctx, 14, -17, 2.5, 2.5, '#ffebbc');
      oval(ctx, 15, -17, 1.25, 1.25, ink);
    });
  }
  function leaf(ctx, x, y, s, tilt, straw) {
    layer(ctx, x, y, s, tilt, () => {
      if (straw) {
        path(ctx, 'M-57 4Q-20-4 52 1L69-3Q36 6-14 7L-57 8Z', '#edcd7b', '#704a32', 1);
        line(ctx, -49, 5, 30, 3, '#fff1b2', 1.5);
        return;
      }
      path(ctx, 'M-61 6Q-38-26-2-12Q33-3 67-13Q48 21 1 20Q-35 21-61 6Z', '#b3bd68', '#3a5c40', 1.7);
      path(ctx, 'M-61 6Q-27 4 12 7Q41 6 67-13Q48 21 1 20Q-35 21-61 6Z', '#72904f');
      path(ctx, 'M-77 9Q-26 2 12 7Q43 2 62-10M-25 5L-39-8M-6 6L-14-10M17 6L25-4M-21 6L-12 14M22 5L37 11', null, '#e1d88c', 1.55);
    });
  }
  function dove(ctx, x, y, s, tilt, t, flight) {
    layer(ctx, x, y, s, tilt, () => {
      path(ctx, 'M-26 11L-62 23L-54 11L-74 12L-62-2L-40-4Z', '#c7d9ce', '#668582', 1.3);
      path(ctx, 'M-40 10Q-28-17 7-12Q13-37 34-35Q49-32 49-17Q49-2 21 12Q-10 28-40 10Z', '#fcf1d7', '#668582', 1.4);
      path(ctx, 'M-36 11Q-17 18 11 5Q21-2 36-3Q22 14 4 19Q-19 24-36 11Z', '#d2ddd0');
      layer(ctx, 0, -5, 1, flight ? .58 * Math.sin(t * 7) : .065 * Math.sin(t * 2), () => {
        path(ctx, 'M10 0Q-12-43-45-47Q-48-32-40-24L-55-28Q-51-12-34-8L-49-12Q-42 2-27 7Q-9 12 10 0Z', '#f7f0d9', '#8caba6', 1.5);
        path(ctx, 'M-41-27Q-25-24-14-10M-38-12Q-22-12-14-5', null, '#b2c8bd', 1.5);
      });
      path(ctx, 'M46-23L62-18L46-15Z', '#d29b52');
      oval(ctx, 39, -25, 4, 4, '#283b3c');
      oval(ctx, 40, -26, 1.25, 1.25, '#ffffe5');
      if (!flight) path(ctx, 'M0 16L-2 24L8 23M12 13L11 23L20 24', null, '#c49255', 2.2);
    });
  }
  function wolf(ctx, x, y, t, scene, reach) {
    layer(ctx, x, y, 1.1, 0, () => {
      const mouth = 2 + 6 * reach;
      oval(ctx, 0, 48, 83, 8, '#332d2964');
      path(ctx, 'M-56-8Q-106 8-112-27Q-93-10-56-27Z', '#51464b');
      path(ctx, 'M-49-19L-24-11L-33 40L-49 46L-51 39L-43 31ZM9-12L26-14L29 38L19 46H8L15 34Z', '#51464b');
      path(ctx, 'M-71-12Q-70-43-37-37Q-13-38 14-43Q38-48 50-21L38 0L21 1L12 35L15 41L1 46H-7L-1 32L1-2L-31 5L-41 35L-39 42L-56 46L-57 38L-54 22Q-75 0-71-12Z', '#7d7271', '#453943', 1.6);
      path(ctx, 'M-66-18Q-46-45-17-31Q3-25 31-36Q36-17 16-11Q-18-20-33-8Q-51-5-66-18Z', '#948481');
      layer(ctx, 35, -33 + 1.2 * Math.sin(t * 2), 1, scene === 3 ? -.07 : -.17, () => {
        path(ctx, 'M-23 13L-12-10L-15-39L2-27L12-39L15-18Q28-14 36-4L64 1L60 10L41 16L23 15L10 33L1 24L-12 28Z', '#8b7c80', '#4d404a', 1.5);
        path(ctx, 'M-11-31L-8-16L1-23Z', '#cba097');
        path(ctx, 'M15 6Q34 5 45 7L62 4L57 14Q34 21 20 16L9 24Z', '#ddbeaa');
        oval(ctx, 59, 3, 7, 4.8, '#3f3038');
        path(ctx, 'M22-5Q28-12 35-7L31-2Z', '#ffdb92');
        oval(ctx, 31, -6, 1.8, 2.5, '#3f3038');
        line(ctx, 44, 13 + mouth, 58, 9, '#493742', 2.1);
      });
    });
  }
  function crane(ctx, x, y, t, reach) {
    layer(ctx, x, y, 1.08, 0, () => {
      oval(ctx, 4, 57, 49, 6, '#332d2950');
      path(ctx, 'M3 3L-1 29L-12 55H1M17 4L22 32L15 55H27', null, '#ae7754', 3.5);
      path(ctx, 'M-29 5Q-36-14-14-26Q15-36 39-17L59-6L40-6L53 4L34 5Q12 20-11 12Z', '#f7e9d0', '#71666b', 1.5);
      path(ctx, 'M-12-21Q14-29 41-12L58-7L35-7L47 2L22 0Q1 8-12-2Z', '#ad9b94');
      path(ctx, 'M34-10L55-8L40-5L53 4L34 3L26-1Z', '#575063');
      const headX = mix(-48, -84, reach), headY = mix(-75, -41, reach) + 1.3 * Math.sin(t * 2.4);
      ctx.beginPath();
      ctx.moveTo(-21, 1);
      ctx.bezierCurveTo(-42, -13, -31, -39, headX + 18, headY + 8);
      ctx.quadraticCurveTo(headX + 10, headY - 3, headX, headY);
      ctx.lineCap = 'round';
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#7d6d70';
      ctx.stroke();
      ctx.lineWidth = 13;
      ctx.strokeStyle = '#f6ecd4';
      ctx.stroke();
      layer(ctx, headX, headY, 1, mix(.05, -.09, reach), () => {
        path(ctx, 'M3 2L-43 6L-13-5Z', '#dbab6a', '#8a674e', 1);
        oval(ctx, 0, -3, 13, 9, '#f6ecd4');
        oval(ctx, 3, -9, 7, 3, '#a8594c');
        oval(ctx, -7, -4, 2.2, 2.2, '#413843');
      });
    });
  }

  function ripple(ctx, x, y, size, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * .16, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#f4efbe';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  function passerby(ctx, x, y, scene) {
    layer(ctx, x, y, .82, 0, () => {
      const ink = '#303d36';
      path(ctx, 'M-6-40L-3-2L-12 16L-8 23L4 21L9-4L13 18L23 18L23 12L18-8L16-40Z', ink);
      path(ctx, 'M-9-40L-11-72L4-85L17-77L22-49L8-39Z', '#786754');
      path(ctx, scene === 2 ? 'M5-73L-10-55L-27-64L-32-72' : 'M6-71L-3-52L-27-50', null, '#786754', 8);
      oval(ctx, 6, -90, 11, 12, '#ab8262');
      path(ctx, 'M-8-90Q-10-111 8-107Q20-104 21-91Z', ink);
      if (scene === 2) oval(ctx, -32, -78, 6, 5, '#5f6962');
    });
  }
  function drawPond(ctx, scene, t, straw, progress, closeup) {
    for (let i = 0; i < 23; i++) {
      const x = (i * 73 + 14 * t) % 480;
      const y = 174 + (i * 37) % 111;
      ctx.globalAlpha = .17 + .12 * Math.sin(t * 1.3 + i);
      line(ctx, x - 13, y, x + 18 + i % 15, y, i % 2 ? '#e8edb9' : '#d3f2d0');
    }
    ctx.globalAlpha = 1;
    if (scene === 1) {
      const x = mix(217, closeup ? 326 : 453, ease(progress)), y = 220 + 2.5 * Math.sin(t * 3);
      for (let i = 0; i < 3; i++) ripple(ctx, x - i * 9, y + 5, 32 + i * 16, .34 - i * .09);
      leaf(ctx, x, y, closeup ? 2.18 : 1.38, .05 * Math.sin(t * 2.8), straw);
      ant(ctx, x + 3, y - (straw ? 3 : 6), closeup ? 1.85 : 1.28, t * .3);
    } else if (scene === 0) {
      ripple(ctx, 264, 225, 36 + 4 * Math.sin(t * 2), .52);
      ripple(ctx, 264, 228, 53, .25);
      ant(ctx, 264, 225 + 3 * Math.sin(t * 4), 1.15, t);
    } else {
      passerby(ctx, 460, 242, scene);
      ant(ctx, scene === 2 ? mix(408, 451, ease(progress)) : 451, 257, 1.05, t);
      if (scene === 3) {
        line(ctx, 446, 240, 437, 234, '#f2ca84', 2);
        line(ctx, 443, 251, 431, 252, '#f2ca84', 2);
        const toss = Math.min(progress / .35, 1);
        if (toss < 1) {
          const x = mix(434, 262, toss);
          const y = mix(174, 198, toss) - 63 * 4 * toss * (1 - toss);
          oval(ctx, x, y, 5, 4, '#323f39');
        } else {
          const splash = (progress - .35) / .65;
          ripple(ctx, 262, 198, 7 + splash * 41, .58 * (1 - splash));
          ripple(ctx, 262, 198, 14 + splash * 49, .34 * (1 - splash));
        }
      }
    }
    const flight = scene === 3;
    dove(ctx, flight ? mix(101, 382, ease(progress)) : 101, flight ? mix(87, 48, ease(progress)) : 87,
      flight ? 1.25 : 1.17, flight ? -.24 : .06, t, flight);
  }
  function bone(ctx, x, y, tilt) {
    layer(ctx, x, y, .62, tilt, () => {
      path(ctx, 'M-10-3Q-18-11-21-3Q-24 2-18 3Q-18 11-10 5H11Q17 10 21 4Q24-1 19-3Q22-11 12-4Z', '#f6e4b8', '#765548', 1.5);
    });
  }
  function drawWoods(ctx, scene, t, progress) {
    const reach = scene === 2 ? ease(Math.min(1, progress * 4)) * (1 - ease(Math.max(0, (progress - .43) / .57))) : 0;
    const leave = scene === 3 ? ease(progress) : 0;
    wolf(ctx, mix(193, 149, leave), 187 - 2 * leave * Math.sin(progress * 17) ** 2, t, scene, reach);
    const craneX = mix(422, 408, reach);
    crane(ctx, craneX, 176, t, reach);
    if (scene === 0) {
      bone(ctx, 259, 171, -.42);
    } else if (scene === 2 && progress > .4) {
      const lift = ease((progress - .4) / .6);
      const drop = ease(Math.max(0, (progress - .78) / .22));
      bone(ctx, mix(276, 340, lift), mix(143, 109, lift) + 87 * drop, mix(-.42, .32, drop));
    } else if (scene === 3) {
      bone(ctx, 340, 196, .32);
    }
    const glow = scene === 1 ? 319 : 340;
    for (let i = 0; i < 5; i++) {
      const a = .7 + i * .88, d = 13 + i * 3;
      const opacity = scene === 1 ? .45 + .24 * Math.cos(t * 2 + i) : .23;
      ctx.globalAlpha = opacity;
      oval(ctx, glow + d * Math.cos(a), 107 + d * Math.sin(a), 2, 2, '#ffe6a4');
    }
    ctx.globalAlpha = 1;
  }
  function draw(canvas, kind, scene, progress, t, { straw = false, closeup = false } = {}) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.drawImage(landscape(kind), 0, 0, W, H);
    if (kind === 'ant') drawPond(ctx, scene, t, straw, progress, closeup);
    else drawWoods(ctx, scene, t, progress);
    for (let i = 0; i < 13; i++) {
      ctx.globalAlpha = .22 + .17 * Math.sin(t * 1.3 + i);
      oval(ctx, (32 + i * 83 + t * (4 + i % 3)) % W, 33 + (i * 19) % 168 + 4 * Math.sin(t + i), i % 3 ? 1.1 : 2, i % 3 ? 1.1 : 2, colors[kind].glow);
    }
    ctx.globalAlpha = 1;
  }
  window.FableArt = { draw };
})();
