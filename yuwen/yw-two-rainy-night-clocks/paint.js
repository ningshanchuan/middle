(() => {
  const WIDTH = 680;
  const HEIGHT = 390;
  const TAU = Math.PI * 2;
  const canvas = id => document.getElementById(id).getContext('2d');
  const candle = canvas('candle-art');
  const guest = canvas('guest-art');
  if (!candle || !guest) return;

  function seeded(seed) {
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const fill = (ctx, paint, path) => {
    ctx.fillStyle = paint;
    ctx.fill(new Path2D(path));
  };
  const stroke = (ctx, paint, width, path) => {
    ctx.strokeStyle = paint;
    ctx.lineWidth = width;
    ctx.stroke(new Path2D(path));
  };
  function linear(ctx, x, y, endX, endY, colors) {
    const gradient = ctx.createLinearGradient(x, y, endX, endY);
    colors.forEach(([stop, color]) => gradient.addColorStop(stop, color));
    return gradient;
  }
  function glow(ctx, x, y, radius, strength) {
    const gradient = ctx.createRadialGradient(x, y, 1, x, y, radius);
    gradient.addColorStop(0, `rgba(255,190,105,${strength})`);
    gradient.addColorStop(.35, `rgba(238,145,79,${strength * .64})`);
    gradient.addColorStop(1, 'rgba(224,137,73,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function oval(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function layer(draw) {
    const surface = document.createElement('canvas');
    surface.width = WIDTH;
    surface.height = HEIGHT;
    draw(surface.getContext('2d'));
    return surface;
  }

  // Make a small texture once and stamp it onto each static background.
  const paper = document.createElement('canvas');
  paper.width = paper.height = 96;
  const paperCtx = paper.getContext('2d');
  const grain = paperCtx.createImageData(96, 96);
  const nextGrain = seeded(3970);
  for (let i = 0; i < grain.data.length; i += 4) {
    const tone = nextGrain() < .5 ? 0 : 250;
    grain.data[i] = grain.data[i + 1] = grain.data[i + 2] = tone;
    grain.data[i + 3] = nextGrain() * 27;
  }
  paperCtx.putImageData(grain, 0, 0);
  function texture(ctx, path) {
    ctx.fillStyle = ctx.createPattern(paper, 'repeat');
    if (path) ctx.fill(new Path2D(path));
    else ctx.fillRect(0, 0, WIDTH, HEIGHT);
  }

  const mountains = layer(ctx => {
    ctx.fillStyle = linear(ctx, 0, 0, 0, HEIGHT, [[0, '#252739'], [.44, '#5a657b'], [1, '#3c5c72']]);
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    fill(ctx, '#535c73', 'M0 183Q56 167 82 124Q101 100 129 134L169 161Q202 159 252 88Q267 70 291 104L342 146Q373 157 425 103Q439 94 464 122L536 174 583 125Q615 99 680 125V261H0Z');
    fill(ctx, '#404e66', 'M0 180Q37 172 65 152Q97 124 138 160L192 184Q223 186 260 164Q285 138 313 163L387 223 464 197Q500 152 526 164Q549 162 583 191L626 177 680 123V275H0Z');
    fill(ctx, '#313b52', 'M0 198Q50 180 98 197Q136 233 180 206L223 182Q244 176 294 213L371 234 434 228Q485 223 537 231Q588 237 680 189V282H0Z');
    stroke(ctx, '#a1a7b326', 11, 'M8 221Q143 187 232 223T417 218T680 223');
    stroke(ctx, '#d9c7b830', 5, 'M123 227Q212 216 283 239T546 236');

    fill(ctx, '#242d42', 'M0 246Q126 218 187 249Q248 275 388 249Q524 202 680 235V390H0Z');
    fill(ctx, '#40586c', 'M0 267Q109 234 178 258Q255 284 393 258Q515 226 680 243V390H0Z');
    fill(ctx, linear(ctx, 0, 250, 0, 390, [[0, '#5a778a'], [1, '#1e3e53']]), 'M0 276Q111 243 178 265Q265 291 391 268Q538 228 680 250V390H0Z');
    const random = seeded(71);
    const ripples = new Path2D();
    for (let i = 0; i < 155; i++) {
      const y = 269 + random() * 120;
      const x = random() * WIDTH;
      ripples.moveTo(x, y);
      ripples.lineTo(x + 4 + random() * 55, y - random() * 3);
    }
    ctx.strokeStyle = '#b0bec13d';
    ctx.lineWidth = 1;
    ctx.stroke(ripples);

    // Ink-like foliage frames the pool without obscuring the water.
    stroke(ctx, '#171f2e', 7, 'M0 390Q53 284 57 139 M28 320Q91 229 136 199 M36 306Q30 243 0 214 M51 239Q83 182 100 159 M17 351Q76 327 107 274 M0 353Q18 289 15 258');
    const branches = new Path2D();
    for (let i = 0; i < 70; i++) {
      const y = 141 + random() * 173;
      const branch = (y - 141) / 173;
      const x = 46 - branch * 19 + (random() - .35) * (18 + branch * 154);
      branches.moveTo(x, y);
      branches.quadraticCurveTo(x + 7, y - 14, x + 22, y - 20);
    }
    ctx.strokeStyle = '#171f2dbd';
    ctx.lineWidth = 3;
    ctx.stroke(branches);
    fill(ctx, '#17232f', 'M0 374Q46 349 103 366Q121 377 184 384L220 390H0ZM680 345Q650 335 625 355L612 365Q574 369 550 390H680Z');
    stroke(ctx, '#2c4c5d', 4, 'M0 377Q57 361 114 377T201 389 M545 386Q573 374 622 370L650 355 680 353');
    texture(ctx);
  });

  const reunion = layer(ctx => {
    const wall = linear(ctx, 503, 103, 665, 266, [[0, '#55444d'], [1, '#251f2e']]);
    fill(ctx, wall, 'M492 147 642 132 670 165 670 293 492 293Z');
    fill(ctx, '#252030', 'M451 163Q477 155 489 142L549 98 642 110Q657 130 680 148L650 152 528 144 482 174Z');
    stroke(ctx, '#ab7866', 2, 'M452 162Q483 155 503 135L550 100 641 111Q658 136 680 148 M484 169 530 144 650 151');
    for (let i = 0; i < 10; i++) {
      const x = 510 + i * 14;
      stroke(ctx, '#403241', 1.3, `M${x} 275v-38m0 -62v-17`);
    }
    ctx.fillStyle = '#3d2830';
    ctx.fillRect(522, 154, 108, 95);
    ctx.fillStyle = linear(ctx, 526, 157, 626, 246, [[0, '#8c4a48'], [.5, '#df9863'], [1, '#ae6549']]);
    ctx.fillRect(528, 161, 96, 77);
    // Two people sit together, drawn as silhouettes so their identities stay open.
    fill(ctx, '#4d2c38', 'M534 231Q537 206 548 203Q542 198 543 191Q544 183 552 184Q565 186 561 198L558 204Q570 211 573 231ZM593 231Q594 212 606 204Q600 200 601 192Q602 184 610 184Q622 185 619 198L615 205Q624 210 624 231Z');
    stroke(ctx, '#492d39', 5, 'M526 192H626 M576 160V179 M576 215V241 M525 233H628');
    fill(ctx, '#242230', 'M476 280H670V295H468Z');
    stroke(ctx, '#8d6052', 2, 'M494 278H668 M520 245H633');
    texture(ctx, 'M451 163Q477 155 489 142L549 98 642 110Q657 130 680 148L650 152 670 165V295H468L476 280H492V170L482 174Z');
  });

  const room = layer(ctx => {
    ctx.fillStyle = linear(ctx, 0, HEIGHT, WIDTH, 0, [[0, '#312631'], [.55, '#282632'], [1, '#1e2536']]);
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    stroke(ctx, '#201d2b', 15, 'M0 214H680 M362 0V230 M0 62H680');
    stroke(ctx, '#85645737', 1.5, 'M0 207H680 M352 0V210 M374 0V208 M0 67H680');
    ctx.fillStyle = '#221d2d';
    ctx.fillRect(17, 82, 292, 110);
    ctx.fillStyle = linear(ctx, 17, 86, 309, 192, [[0, '#3f506a'], [1, '#667489']]);
    ctx.fillRect(26, 90, 274, 95);
    fill(ctx, '#3b4c63', 'M26 164Q67 126 105 150T160 152Q197 113 222 142T300 131V185H26Z');
    fill(ctx, '#2e4559', 'M26 170Q162 153 232 172Q281 183 300 164V184H26Z');
    stroke(ctx, '#a08a74', 2, 'M22 189H305V87H21V189');
    stroke(ctx, '#252132', 5, 'M109 87V189 M218 87V189 M21 137H304');
    fill(ctx, '#23202d', 'M455 223V119Q455 86 515 83Q574 87 574 119V223Z');
    fill(ctx, linear(ctx, 450, 90, 571, 215, [[0, '#29344d'], [1, '#616d81']]), 'M466 220V119Q466 95 515 91Q562 93 562 119V220Z');
    stroke(ctx, '#8e685b', 3, 'M455 223V119Q455 86 515 83Q574 87 574 119V223 M462 215H565');
    stroke(ctx, '#8f95a030', 2, 'M471 190 484 150 M502 161 510 139 M536 201 551 154 M477 213 488 180');
    fill(ctx, linear(ctx, 0, 230, 0, 390, [[0, '#65453f'], [.55, '#4d3033'], [1, '#2d2230']]), 'M0 235Q252 233 680 222V390H0Z');
    stroke(ctx, '#a87459', 2, 'M0 234 680 223');
    const random = seeded(122);
    const grainLines = new Path2D();
    for (let i = 0; i < 42; i++) {
      const y = 235 + random() * 155;
      const x = random() * 650 - 200;
      grainLines.moveTo(x, y);
      grainLines.quadraticCurveTo(x + 110, y + 4, x + 90 + random() * 270, y - 9);
    }
    ctx.strokeStyle = '#b4815c35';
    ctx.stroke(grainLines);
    glow(ctx, 357, 255, 165, .6);
    texture(ctx);
  });

  const board = layer(ctx => {
    fill(ctx, '#30232c', 'M144 265 408 267 542 356 105 352Z');
    fill(ctx, '#6a4437', 'M105 342 540 346 540 357 105 353Z');
    fill(ctx, linear(ctx, 0, 260, 0, 348, [[0, '#c3976d'], [1, '#906452']]), 'M150 262 413 262 540 346 105 342Z');
    const grid = new Path2D();
    for (let i = 0; i < 9; i++) {
      const x = i / 8;
      grid.moveTo(155 + x * 247, 268);
      grid.lineTo(125 + x * 385, 333);
      grid.moveTo(155 - x * 30, 268 + x * 65);
      grid.lineTo(402 + x * 108, 268 + x * 65);
    }
    ctx.strokeStyle = '#5c3e38';
    ctx.lineWidth = 1;
    ctx.stroke(grid);
    [[231, 283], [289, 300], [237, 323], [361, 320], [374, 283], [190, 302]].forEach(([x, y], index) => {
      oval(ctx, x + 2, y + 3, 11, 5, '#39282b66');
      oval(ctx, x, y, 11, 5.5, index % 2 ? '#e4ccaf' : '#282431');
      oval(ctx, x - 2, y - 2, 5, 1.5, index % 2 ? '#fff0d5' : '#615363');
    });
    oval(ctx, 357, 256, 35, 9, '#2c222c');
    oval(ctx, 357, 250, 30, 10, '#714c3d');
    oval(ctx, 357, 246, 30, 8, '#d0915c');
    oval(ctx, 357, 246, 24, 5, '#5c3d38');
    stroke(ctx, '#2b2026', 3, 'M355 246Q358 240 359 234');
  });

  const random = seeded(937);
  const drops = Array.from({length: 112}, () => [random(), random(), 7 + random() * 11]);
  function rain(ctx, time, x, y, width, height, count, alpha) {
    const lines = new Path2D();
    drops.slice(0, count).forEach(([startX, startY, length]) => {
      const top = y + ((startY + time * (.55 + length / 67)) % 1) * height;
      const left = x + ((startX + time * .21) % 1) * width;
      if (left + length * .4 > x + width || top + length > y + height) return;
      lines.moveTo(left, top);
      lines.lineTo(left + length * .4, top + length);
    });
    ctx.strokeStyle = `rgba(206,225,234,${alpha})`;
    ctx.lineWidth = .8;
    ctx.stroke(lines);
  }
  function rings(ctx, time, attention) {
    const curves = new Path2D();
    for (let i = 0; i < 10; i++) {
      const phase = (time * .75 + i * .27) % 1;
      const x = 122 + i * 43;
      const y = 274 + (i * 29) % 81;
      const rx = 2 + phase * 21;
      const ry = 1 + phase * 4;
      curves.moveTo(x + rx, y);
      curves.ellipse(x, y, rx, ry, 0, 0, TAU);
    }
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = attention ? '#f8d6a7b5' : '#c7e2e875';
    ctx.stroke(curves);
  }
  function flame(ctx, x, y, time, strength) {
    glow(ctx, x, y, 38, strength);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(time * 7) * .10);
    fill(ctx, '#ed9c62', 'M0 7Q-11 4 -4 -9Q-1 -15 0 -21Q10 -8 7 1Q5 6 0 7Z');
    fill(ctx, '#fff0af', 'M0 6Q-6 3 0 -10Q6 -1 3 4Z');
    ctx.restore();
  }
  function drawCandle(time, reunionLight, recallLight) {
    candle.drawImage(mountains, 0, 0);
    const rise = 10 * (1 - Math.exp(-time / .95));
    fill(candle, '#627b8d99',
      `M146 264Q197 ${260 - rise} 260 ${283 - rise}Q326 ${286 - rise} 413 264Q338 294 258 282Q202 273 146 264Z`);
    stroke(candle, '#97b8c177', 1.2,
      `M146 264Q197 ${260 - rise} 260 ${283 - rise}Q326 ${286 - rise} 413 264`);
    rain(candle, time, 0, 47, WIDTH, 284, 112, .34);
    rings(candle, time, recallLight > .5);
    if (reunionLight < .01) return;
    candle.save();
    candle.globalAlpha = reunionLight;
    glow(candle, 574, 218, 155, .3);
    candle.drawImage(reunion, 0, 0);
    glow(candle, 576, 203, 94, .51);
    fill(candle, '#f6d1a7', 'M573 224H580V211H573Z');
    flame(candle, 576, 208, time, .6);
    candle.globalAlpha = recallLight;
    glow(candle, 258, 312, 107, .53);
    candle.setLineDash([5, 7]);
    stroke(candle, '#ffdd9f', 2.2, 'M553 217C491 185 366 208 266 296');
    candle.setLineDash([]);
    stroke(candle, '#ffdd9f', 2.2, 'M271 281 265 297 282 296');
    candle.restore();
  }
  function clockFace(ctx, step) {
    const x = 613;
    const y = 121;
    oval(ctx, x, y, 27, 27, '#251e2a');
    oval(ctx, x, y, 24, 24, '#cf9f7b');
    oval(ctx, x, y, 21.5, 21.5, '#343043');
    const marks = new Path2D();
    for (let i = 0; i < 12; i++) {
      const angle = i * TAU / 12;
      marks.moveTo(x + Math.sin(angle) * 17, y - Math.cos(angle) * 17);
      marks.lineTo(x + Math.sin(angle) * 19, y - Math.cos(angle) * 19);
    }
    ctx.strokeStyle = '#ead6b4';
    ctx.lineWidth = 1.5;
    ctx.stroke(marks);
    const clockHand = (angle, length, width) => stroke(ctx, '#fff1ce', width,
      `M${x} ${y}L${x + Math.sin(angle) * length} ${y - Math.cos(angle) * length}`);
    clockHand((step - 4) * TAU / 48, 12, 2.3);
    clockHand(step * TAU / 4, 16, 1.3);
    oval(ctx, x, y, 2.1, 2.1, '#fff1ce');
  }
  function drawGuest(time, step, arrived, tapAge) {
    guest.drawImage(room, 0, 0);
    rain(guest, time, 27, 91, 271, 93, 38, .39);
    if (arrived) {
      fill(guest, '#272334', 'M481 220Q485 174 502 161Q493 154 494 142Q496 127 513 127Q533 129 533 147Q532 157 524 160Q545 172 549 220Z');
      stroke(guest, '#d3c6b990', 2, 'M494 141Q494 127 512 126Q532 127 534 146 M528 164Q547 176 550 219');
    }
    clockFace(guest, step);
    guest.drawImage(board, 0, 0);
    const lift = tapAge < .34 ? Math.sin(tapAge / .34 * Math.PI) * 22 : 0;
    oval(guest, 323, 317, 13 - lift * .18, 5, '#3124308a');
    oval(guest, 321, 313 - lift, 12, 6, '#e6ceb0');
    oval(guest, 318, 311 - lift, 5, 2, '#fff0d9');
    flame(guest, 359, 233, time, .53 - step * .014);
    const fall = (tapAge - .33) * 1.7;
    if (fall >= 0 && fall < 1) {
      glow(guest, 363 + fall * 28, 236 + fall * 36, 15, .5);
      oval(guest, 363 + fall * 28, 236 + fall * 36, 3.8, 3.0, '#ffd292');
      oval(guest, 359 + fall * 18, 233 + fall * 18, 1.1, 1.1, '#ffe3bb');
    }
  }
  window.RainNightArt = { drawCandle, drawGuest };
})();
