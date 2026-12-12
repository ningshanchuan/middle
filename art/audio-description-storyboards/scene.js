/* Original paper-cut set for The Moon Door. Its paper grain and landscape are cached. */
window.createMoonDoorScene = () => {
  const width = 800, height = 440;
  const set = document.createElement('canvas');
  set.width = width;
  set.height = height;
  const base = set.getContext('2d');
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const grain = tile.getContext('2d');
  let seed = 5247;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function path(context, color, points, stroke, line = 1) {
    context.beginPath();
    points.forEach(([x, y], index) => {
      if (index) context.lineTo(x, y);
      else context.moveTo(x, y);
    });
    if (color) {
      context.closePath();
      context.fillStyle = color;
      context.fill();
    }
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = line;
      context.stroke();
    }
  }

  function oval(context, color, x, y, rx, ry, angle = 0) {
    context.beginPath();
    context.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
  }

  function star(context, x, y, radius, color, angle = 0, tips = 4) {
    const points = Array.from({length: tips * 2}, (_, i) => {
      const a = Math.PI * i / tips + angle - Math.PI / 2;
      const r = i % 2 ? radius * .33 : radius;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r];
    });
    path(context, color, points);
  }

  function leaf(context, x, y, size, color, tilt) {
    context.save();
    context.translate(x, y);
    context.rotate(tilt);
    path(context, color, [[0, 2], [-size * .32, -size * .4], [0, -size], [size * .32, -size * .4]]);
    path(context, null, [[0, 2], [0, -size * .9]], '#dcd7a750');
    context.restore();
  }

  function branch(context, x, y, size, tilt, colors) {
    context.save();
    context.translate(x, y);
    context.rotate(tilt);
    path(context, null, [[0, 6], [3, -size * .53], [0, -size]], colors[0], 2);
    leaf(context, 1, -size * .17, size * .52, colors[1], -.82);
    leaf(context, 3, -size * .43, size * .48, colors[2], .67);
    leaf(context, 1, -size * .68, size * .4, colors[1], -.44);
    context.restore();
  }

  const pixels = grain.createImageData(128, 128);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = random() < .55 ? 235 : 6;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    pixels.data[i + 3] = Math.round(random() * 28);
  }
  grain.putImageData(pixels, 0, 0);
  const sky = base.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#163735');
  sky.addColorStop(.62, '#28605a');
  sky.addColorStop(1, '#4c7764');
  base.fillStyle = sky;
  base.fillRect(0, 0, width, height);

  // Card stock discs and a few flecks of foil give the background depth.
  oval(base, '#25514d', 599, 150, 176, 128);
  oval(base, '#396963', 599, 150, 143, 109);
  oval(base, '#628778', 599, 150, 109, 91);
  oval(base, '#f4d992', 599, 153, 77, 77);
  oval(base, '#fce7a7', 591, 145, 66, 65);
  oval(base, '#e6ca8a', 553, 147, 9, 6, -.4);
  oval(base, '#ecd38f', 604, 101, 12, 7, .2);
  oval(base, '#ecd38f', 622, 128, 6, 5);
  for (let i = 0; i < 61; i++) {
    const x = 21 + random() * 755, y = 12 + random() * 249;
    if (Math.hypot(x - 599, y - 153) > 84) {
      if (i % 8 === 0) star(base, x, y, 3 + random() * 4, '#eed492');
      else oval(base, '#e6d8a47a', x, y, .7 + random() * 1.2, .8);
    }
  }
  path(base, '#3e7168', [[0, 237], [68, 224], [141, 190], [217, 207], [279, 158], [368, 202], [439, 241], [546, 198], [660, 225], [735, 171], [800, 204], [800, 336], [0, 336]]);
  path(base, '#578375', [[0, 271], [104, 250], [202, 269], [324, 222], [448, 260], [530, 236], [613, 244], [730, 230], [800, 269], [800, 344], [0, 344]]);
  path(base, '#305e54', [[0, 298], [156, 286], [328, 306], [507, 279], [720, 278], [800, 291], [800, 440], [0, 440]]);
  path(base, '#44705e', [[0, 359], [132, 341], [290, 358], [410, 326], [548, 301], [682, 315], [800, 346], [800, 440], [0, 440]]);
  path(base, '#70907a', [[0, 380], [122, 371], [262, 382], [425, 342], [559, 318], [681, 328], [769, 350], [800, 378], [800, 397], [692, 358], [553, 346], [419, 366], [265, 410], [105, 395], [0, 412]]);
  const greens = ['#234942', '#7d9e82', '#b1ad73'];
  for (const [x, y, size, tilt] of [[20, 305, 71, -.24], [71, 313, 56, .35], [116, 297, 34, -.5], [207, 311, 27, .42], [334, 312, 31, .53], [487, 293, 58, -.42], [760, 320, 81, .32], [783, 323, 48, -.23], [722, 301, 38, -.38]]) {
    branch(base, x, y, size, tilt, greens);
  }
  base.fillStyle = base.createPattern(tile, 'repeat');
  base.fillRect(0, 0, width, height);

  const foreground = document.createElement('canvas');
  foreground.width = width;
  foreground.height = height;
  const front = foreground.getContext('2d');
  path(front, '#264f45', [[0, 411], [39, 397], [121, 411], [221, 426], [330, 410], [408, 432], [565, 428], [682, 409], [754, 403], [800, 414], [800, 440], [0, 440]]);
  for (const [x, y, size, tilt] of [[25, 430, 60, -.58], [49, 434, 66, .26], [90, 438, 45, .62], [164, 432, 32, -.36], [725, 431, 45, -.54], [770, 432, 71, .32], [793, 429, 77, -.45]]) {
    branch(front, x, y, size, tilt, ['#193d3a', '#4a7768', '#86a28a']);
  }

  const clamp = v => Math.max(0, Math.min(1, v));
  function ease(t, start, end) {
    const x = clamp((t - start) / (end - start));
    return x * x * (3 - 2 * x);
  }

  function lock(context, x, y) {
    oval(context, '#634e37', x, y, 12, 15);
    oval(context, '#edc579', x - 2, y - 2, 8.5, 10.5);
    oval(context, '#3e382c', x - 3, y - 3, 3.3, 3.3);
    path(context, '#3e382c', [[x - 5, y + 3], [x - 2, y - 5], [x + 1, y + 3]]);
  }

  function door(context, t) {
    const open = ease(t, 6.55, 7.4);
    oval(context, '#203d348c', 608, 355, 103, 16);
    oval(context, '#6b6554', 614, 277, 85, 83);
    oval(context, '#b6ad80', 609, 272, 84, 81);
    oval(context, '#d1c194', 608, 268, 76, 74);
    oval(context, '#625b4f', 609, 272, 69, 69);
    oval(context, open > 0 ? '#ffd779' : '#395b54', 608, 271, 62, 63);
    if (open > 0) {
      const glow = context.createRadialGradient(607, 269, 10, 607, 269, 115);
      glow.addColorStop(0, '#ffeda9');
      glow.addColorStop(.43, '#fed97f99');
      glow.addColorStop(1, '#fed97f00');
      oval(context, glow, 607, 269, 115, 115);
    }
    const hinge = 671;
    context.save();
    context.translate(hinge, 0);
    context.scale(1 - open * .86, 1);
    context.translate(-hinge, 0);
    oval(context, '#345048', 608, 271, 62, 63);
    oval(context, '#4d7468', 606, 268, 58, 58);
    oval(context, '#5d8374', 607, 267, 50, 50);
    path(context, null, [[647, 239], [643, 283], [648, 301]], '#85a48b', 1.4);
    path(context, null, [[580, 231], [578, 299]], '#85a48b', 1.4);
    star(context, 613, 259, 20, '#c0b77f');
    star(context, 633, 280, 8, '#b6ad80');
    star(context, 591, 252, 7, '#b6ad80');
    lock(context, 563, 276);
    context.restore();
    path(context, '#8e8569', [[538, 345], [557, 334], [640, 337], [672, 345], [665, 352], [543, 355]]);
    path(context, '#c0ae87', [[530, 355], [546, 346], [667, 344], [688, 350], [679, 358], [540, 362]]);
  }

  function key(context, x, y, angle) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    path(context, '#edc06c', [[0, -3], [33, -3], [35, 5], [28, 5], [28, 1], [24, 1], [24, 5], [20, 5], [20, 2], [0, 2]]);
    oval(context, '#edc06c', 0, 0, 8, 8);
    oval(context, '#5f5439', 0, 0, 3.5, 3.5);
    context.restore();
  }

  function fox(context, t) {
    const advance = ease(t, .05, 3.35);
    const tuck = ease(t, 3.5, 4.15) - ease(t, 5.5, 6.5);
    const look = ease(t, 7.45, 8.35);
    const step = Math.sin(t * 11) * (1 - ease(t, 2.75, 3.35));
    const x = 195 + advance * 230 - 20 * ease(t, 6, 7.4);
    const y = 310 + Math.abs(step) * 3;
    oval(context, '#1b433881', x + 12, 354 - advance * 14, 82, 11);
    context.save();
    context.translate(x, y);
    context.translate(0, -advance * 13);
    context.save();
    context.translate(-27, 8);
    context.rotate(step * .08 - look * .15);
    path(context, '#9d512e', [[15, -5], [-11, -23], [-34, -16], [-51, -1], [-96, -2], [-79, 20], [-46, 34], [-19, 32], [12, 17]]);
    path(context, '#cc733e', [[-10, -18], [-34, -13], [-49, 4], [-91, 0], [-76, 17], [-44, 30], [-23, 29], [8, 16]]);
    path(context, '#f3dca3', [[-96, -2], [-66, 0], [-69, 9], [-58, 17], [-61, 25], [-79, 20]]);
    context.restore();
    path(context, '#713e31', [[-23, 4], [-12, 12], [-15 + step * 11, 33], [-1 + step * 12, 38], [-3 + step * 12, 43], [-22 + step * 11, 42], [-27, 29]]);
    path(context, '#713e31', [[36, 5], [49, 11], [43 - step * 11, 31], [57 - step * 11, 38], [55 - step * 11, 42], [36 - step * 11, 41]]);
    path(context, '#d77c43', [[-36, 0], [-24, -20], [1, -26], [37, -21], [48, -8], [45, 13], [23, 25], [-13, 27], [-32, 16]]);
    path(context, '#bd663d', [[-29, 9], [-15, 14], [24, 11], [41, 3], [46, 13], [24, 24], [-15, 26], [-31, 16]]);
    path(context, '#f0d29e', [[31, -17], [44, -10], [46, 11], [29, 21], [19, 18], [29, 8]]);
    path(context, '#a75636', [[-24, 12], [-12, 18], [-9 - step * 9, 36], [3 - step * 11, 42], [0 - step * 11, 46], [-20 - step * 9, 44]]);
    path(context, '#a75636', [[23, 17], [34, 15], [32 + step * 9, 36], [45 + step * 11, 42], [44 + step * 11, 46], [24 + step * 9, 45]]);
    context.translate(42 + tuck * 5, -13 - tuck * 10);
    context.rotate(-look * .36 + tuck * .075 + step * .024);
    path(context, '#783e32', [[-14, -20], [-18, -65], [5, -41], [15, -43], [27, -70], [32, -31], [42, -20], [66, -4], [48, 9], [19, 13], [-4, 3]]);
    path(context, '#e38c4d', [[-12, -21], [-15, -60], [6, -38], [15, -41], [26, -65], [29, -30], [42, -18], [64, -4], [47, 7], [20, 11], [-2, 2]]);
    path(context, '#f1bc7f', [[-10, -51], [1, -37], [-8, -28]]);
    path(context, '#f1bc7f', [[24, -55], [26, -31], [16, -38]]);
    path(context, '#fae0aa', [[11, -6], [28, -9], [43, -13], [64, -4], [47, 7], [20, 11], [1, 4]]);
    oval(context, '#482f28', 36, -15, 3.5, t % 3.5 > 3.39 ? 1 : 4.6);
    oval(context, '#482f28', 62, -5, 5.1, 3.8, -.2);
    if (t < 4.05) key(context, 61, 0, -.12);
    context.restore();
    if (t >= 4.05 && t < 6.55) {
      const angle = -.12 + ease(t, 4.15, 5.46) * .9;
      key(context, 562 - 34 * Math.cos(angle), 274 - 34 * Math.sin(angle), angle);
    }
  }

  const flights = [
    {delay:0, x:302, y:102, radius:25, spin:1, color:'#ffdc83'},
    {delay:.19, x:449, y:76, radius:21, spin:-1.3, color:'#f9b584'},
    {delay:.38, x:548, y:47, radius:19, spin:.9, color:'#f4edbd'}
  ];
  function releasedStars(context, t) {
    for (const flight of flights) {
      const rise = ease(t, 7.22 + flight.delay, 10.25 + flight.delay);
      if (!rise) continue;
      const hover = Math.sin(t * 2.1 + flight.x) * 4;
      const x = 608 + (flight.x - 608) * rise;
      const y = 270 + (flight.y - 270) * rise + hover;
      const r = flight.radius * (.55 + .45 * rise);
      for (let i = 0; i < 5; i++) {
        const trail = clamp(rise - i * .045);
        const px = 608 + (flight.x - 608) * trail + Math.sin(i * 18 + t) * 13;
        const py = 270 + (flight.y - 270) * trail + Math.cos(i * 15 + t) * 16;
        star(context, px, py, 2 + (4 - i) * .8, '#fce6a5a8', t);
      }
      const halo = context.createRadialGradient(x, y, 5, x, y, r * 2.2);
      halo.addColorStop(0, '#ffd9778a');
      halo.addColorStop(1, '#ffd97700');
      oval(context, halo, x, y, r * 2.2, r * 2.2);
      star(context, x + 2, y + 3, r, '#92724b', rise * flight.spin, 5);
      star(context, x, y, r, flight.color, rise * flight.spin, 5);
      star(context, x - 2, y - 3, r * .42, '#fff4c4', rise * flight.spin, 5);
    }
  }

  return (canvas, t) => {
    const context = canvas.getContext('2d', {alpha:false});
    context.save();
    context.scale(canvas.width / width, canvas.height / height);
    context.drawImage(set, 0, 0);
    door(context, t);
    fox(context, t);
    releasedStars(context, t);
    context.drawImage(foreground, 0, 0);
    context.restore();
  };
};
