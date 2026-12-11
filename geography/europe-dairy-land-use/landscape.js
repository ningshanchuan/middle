(() => {
  'use strict';

  const canvas = document.querySelector('#milk-landscape');
  const ctx = canvas.getContext('2d');
  const art = document.createElement('canvas');
  const ground = art.getContext('2d');
  const width = 1000;
  const height = 440;
  const exitRoad = 'M852 298Q915 325 997 270L1020 258';
  art.width = width;
  art.height = height;

  const shape = (context, path, color) => {
    context.fillStyle = color;
    context.fill(new Path2D(path));
  };
  const stroke = (context, path, color, size) => {
    context.strokeStyle = color;
    context.lineWidth = size;
    context.stroke(path);
  };
  function oval(context, x, y, rx, ry, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    context.fill();
  }
  function box(context, x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  }
  function tree(x, y, size, hue) {
    ground.save();
    ground.translate(x, y);
    ground.scale(size, size);
    oval(ground, 4, 1, 14, 5, '#29473543');
    box(ground, -1.5, -13, 3, 14, '#564c33');
    oval(ground, -4, -17, 9, 9, hue);
    oval(ground, 3, -21, 9, 11, hue);
    oval(ground, 10, -14, 8, 8, hue);
    oval(ground, 4, -23, 5, 6, '#e9eea639');
    ground.restore();
  }
  function cow(x, y, size, flip) {
    ground.save();
    ground.translate(x, y);
    ground.scale(size * flip, size);
    oval(ground, 2, 3, 16, 4, '#263c2b52');
    for (const leg of [-8, -3, 7, 10]) box(ground, leg, -6, 2, 10, '#353d35');
    oval(ground, 0, -9, 13, 7, '#fff5db');
    oval(ground, -6, -10, 5, 6, '#333d33');
    oval(ground, 7, -7, 5, 3.5, '#333d33');
    oval(ground, 13, -6, 5, 5, '#f8edd6');
    oval(ground, 16, -3, 3.8, 2.7, '#d6ab92');
    oval(ground, 14, -7, 1, 1, '#26372f');
    ground.restore();
  }
  function hay(x, y) {
    oval(ground, x + 3, y + 2, 12, 4, '#374b3252');
    box(ground, x - 7, y - 11, 13, 14, '#b4a46a');
    oval(ground, x + 6, y - 4, 6, 7, '#e9d397');
    oval(ground, x + 6, y - 4, 3, 4, '#c4ad73');
  }
  function building(x, y, size, walls, roof) {
    ground.save();
    ground.translate(x, y);
    ground.scale(size, size);
    shape(ground, 'M-1 3L38 12L104 -3L65 -18Z', '#1c3e2d42');
    shape(ground, 'M0 0L43 8V-24L20 -44L0 -31Z', walls[0]);
    shape(ground, 'M43 8L97 -10V-41L43 -24Z', walls[1]);
    shape(ground, 'M0 -31L20 -44L74 -62L53 -46Z', roof[0]);
    shape(ground, 'M20 -44L43 -24L97 -41L74 -62Z', roof[1]);
    shape(ground, 'M10 2V-18L27 -15V5Z', '#455242');
    shape(ground, 'M14 -14L23 -12V1L14 -1Z', '#748474');
    shape(ground, 'M57 -20L67 -23V-12L57 -9ZM75 -26L85 -29V-19L75 -16Z', '#4f7770');
    ground.restore();
  }
  function silo(x, y, tall) {
    const sides = ground.createLinearGradient(x - 14, 0, x + 14, 0);
    sides.addColorStop(0, '#648878');
    sides.addColorStop(.42, '#e5ebd9');
    sides.addColorStop(.68, '#cad9c9');
    sides.addColorStop(1, '#7d9f8d');
    oval(ground, x + 6, y + 2, 17, 5, '#284e3b45');
    oval(ground, x, y, 14, 4.5, '#87a99b');
    box(ground, x - 14, y - tall, 28, tall, sides);
    oval(ground, x, y - tall, 14, 6, '#eef2d9');
    box(ground, x - 2, y - tall - 8, 4, 7, '#70a498');
    box(ground, x - 12, y - tall + 11, 24, 1.2, '#779486');
  }

  const fields = [
    ['M-10 192Q180 129 390 196L413 232Q187 194 -10 260Z', '#98b276', '#b6b881'],
    ['M-10 273Q190 203 368 234Q421 258 453 312Q189 307 -10 392Z', '#87a95e', '#b7b478'],
    ['M-10 407Q164 319 340 328Q394 330 413 350L346 454H-10Z', '#a4bd61', '#c7bf78'],
    ['M359 443L436 340Q476 350 504 386L489 454Z', '#88a85d', '#a8a46b'],
    ['M523 156Q652 128 768 149L745 185Q634 167 532 212Z', '#91ad79', '#b1b78d'],
    ['M538 220Q627 172 739 193L712 230L537 274Z', '#a9b870', '#c2bf87'],
    ['M684 336Q841 334 1008 280V365Q821 390 641 422Z', '#9fbd71', '#b5b975'],
    ['M625 439Q794 410 1008 379V450Z', '#7fa16c', '#acb680']
  ];
  function paintField([edge, green, dormant], index, open) {
    const path = new Path2D(edge);
    const gradient = ground.createLinearGradient(120, 152, 320, 450);
    gradient.addColorStop(0, open ? green : dormant);
    gradient.addColorStop(1, open ? '#83a16a' : '#b9aa72');
    ground.fillStyle = gradient;
    ground.fill(path);
    ground.save();
    ground.clip(path);
    for (let r = 0; r < 25; r++) {
      const y = 93 + r * 17;
      const wave = index < 4 ? -83 : 92;
      stroke(ground, new Path2D('M-30 ' + y + ' Q390 ' + (y + wave) + ' 1050 ' + (y - 34)), r % 2 ? '#204c2b1c' : '#f0f0b735', r % 2 ? 1.1 : 2.2);
    }
    ground.restore();
    stroke(ground, path, '#46604790', 2.3);
  }
  function randomTexture() {
    let state = 572;
    function random() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    for (let i = 0; i < 4300; i++) {
      const x = random() * width;
      const y = 144 + random() * (height - 144);
      box(ground, x, y, .7 + random() * 2.1, 1, i % 2 ? '#19362928' : '#fffbcb3b');
    }
  }
  function paintLand(days, distance) {
    const sky = ground.createLinearGradient(0, 0, 0, 242);
    sky.addColorStop(0, '#b4d3c1');
    sky.addColorStop(.8, '#f5ecc4');
    sky.addColorStop(1, '#e3e4b5');
    box(ground, 0, 0, width, height, sky);
    const sun = ground.createRadialGradient(775, 106, 8, 775, 106, 120);
    sun.addColorStop(0, '#fff3c6d9');
    sun.addColorStop(1, '#fff3c600');
    oval(ground, 775, 106, 120, 120, sun);
    oval(ground, 775, 106, 34, 34, '#fff1c0');
    shape(ground, 'M0 164Q110 98 244 150T460 145Q628 78 751 139Q893 178 1000 110V450H0Z', '#9fbca4');
    shape(ground, 'M0 139Q108 99 214 147T440 164Q502 189 636 152Q777 121 891 170Q940 180 1000 160V450H0Z', '#82a588');
    shape(ground, 'M0 177Q135 130 245 179Q362 204 502 173Q659 123 802 189Q914 236 1000 167V450H0Z', '#668d6b');

    // Broken rows of hedges keep field boundaries legible through the season changes.
    for (let i = 0; i < 30; i++) {
      const x = i * 35 - 4;
      tree(x, 173 + Math.sin(i * .42) * 14, .26 + (i % 3) * .05, '#5d8466');
    }
    const land = ground.createLinearGradient(0, 168, 0, 440);
    land.addColorStop(0, '#88a974');
    land.addColorStop(1, '#557a52');
    shape(ground, 'M0 189Q170 125 356 192Q466 219 530 181Q742 126 1000 201V442H0Z', land);
    const active = Math.round(2 + (days - 150) / 150 * 6);
    const grazingOrder = [0, 3, 5, 6, 7, 2, 1, 4];
    fields.forEach((field, i) => paintField(field, i, grazingOrder[i] < active));
    randomTexture();

    const river = new Path2D('M536 152Q492 174 511 233C530 270 498 313 510 351S564 397 532 448');
    ground.lineCap = 'round';
    stroke(ground, river, '#496c4b', 29);
    stroke(ground, river, '#73a59a', 22);
    stroke(ground, river, '#a7cfba', 14);
    stroke(ground, river, '#e9ead782', 2);

    const grove = [[45,221,.9],[67,211,.8],[92,210,.72],[361,221,.63],[386,233,.54],[565,215,.62],[581,210,.74],[603,203,.66],[669,188,.63],[718,201,.7],[917,194,.84],[956,217,1.1],[979,221,.8],[383,399,1.2],[412,371,.9],[610,374,1.08],[635,367,.87],[665,382,1.02],[901,370,1.36],[928,356,.94],[967,355,1.16],[14,378,1.25]];
    grove.forEach(([x,y,s], i) => tree(x, y, s, ['#345c4b','#446d51','#597e55'][i % 3]));

    const directness = (distance - 10) / 80;
    const dip = 239 + 113 * directness;
    const road = 'M157 271 C216 267 208 296 274 294 C337 292 341 ' + dip +
      ' 411 ' + dip + ' S548 ' + (dip + 47) + ' 607 ' + (dip + 11) +
      ' C664 ' + (dip - 22) + ' 681 289 744 297 L852 298';
    const path = new Path2D(road);
    const exit = new Path2D(exitRoad);
    const yard = 'M698 306L724 264L851 227L947 264L907 312L760 334Z';
    shape(ground, yard, '#648273');
    shape(ground, 'M706 306L727 270L851 233L938 264L905 308L760 329Z', '#aab5a0');
    for (const route of [path, exit]) {
      stroke(ground, route, '#35504a', 27);
      stroke(ground, route, '#ebd9a8', 23);
      stroke(ground, route, '#707975', 18);
      ground.setLineDash([10, 10]);
      stroke(ground, route, '#ffefbe', 1.8);
      ground.setLineDash([]);
    }
    const cows = [[57,305,.85,1],[94,324,.82,-1],[145,311,.88,1],[178,351,1.06,-1],[120,380,1.09,1],[242,379,.91,1],[299,354,.84,-1],[329,396,1.11,1]];
    const grazingCows = Math.round((days - 150) / 150 * 7) + 1;
    cows.forEach(([x,y,s,flip], i) => {
      if (i < grazingCows) cow(x,y,s,flip);
      else hay(x,y);
    });

    building(99, 250, 1.14, ['#f0dcaa','#c6b186'], ['#9d5647','#b97155']);
    building(185, 228, .59, ['#e4d8ac','#b0ab87'], ['#748982','#617772']);
    silo(133, 261, 28);
    building(749, 267, 1.08, ['#e9e9d4','#b5c5b2'], ['#537f77','#47746c']);
    building(800, 260, 1.24, ['#f6ebce','#a4bbac'], ['#668e82','#47746c']);
    silo(900, 266, 66);
    silo(929, 261, 80);
    silo(958, 255, 58);
    shape(ground, 'M818 278L877 278L903 263L844 263Z', '#ded8aa');
    box(ground, 820, 278, 57, 5, '#426358');
    box(ground, 821, 282, 4, 14, '#3a5c53');
    box(ground, 871, 282, 4, 14, '#3a5c53');

    return sampleRoad(road, 240);
  }
  // Sample each road once so playback follows the drawn curves.
  function sampleRoad(road, segments) {
    const svgPath = document.createElementNS('http://www.w3.org/2000/svg','path');
    svgPath.setAttribute('d', road);
    const length = svgPath.getTotalLength();
    return Array.from({length: segments + 1}, (_, i) => svgPath.getPointAtLength(i * length / segments));
  }
  function roadPosition(points, progress) {
    const sample = progress * (points.length - 1);
    const i = Math.floor(sample);
    const start = points[i];
    const next = points[Math.min(i + 1, points.length - 1)];
    const ahead = points[Math.min(i + 2, points.length - 1)];
    const behind = points[Math.max(0, i - 2)];
    return {
      x: start.x + (next.x - start.x) * (sample - i),
      y: start.y + (next.y - start.y) * (sample - i),
      angle: Math.atan2(ahead.y - behind.y, ahead.x - behind.x)
    };
  }
  const exitPoints = sampleRoad(exitRoad, 60);
  function truck(x, y, angle, size, delivery = false) {
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size,size);
    oval(ctx, 2, 4, 29, 13, '#1b362e60');
    for (const wheel of [-19,-8,16]) {
      box(ctx,wheel,-12,5,5,'#203730');
      box(ctx,wheel,7,5,5,'#203730');
    }
    box(ctx,-25,-8,44,17,'#3b544c');
    if (delivery) {
      box(ctx,-25,-10,32,20,'#e9ae62');
      box(ctx,-22,-9,28,8,'#ffd58e');
    } else {
      const steel = ctx.createLinearGradient(0,-10,0,10);
      steel.addColorStop(0,'#edf1d5');
      steel.addColorStop(.32,'#fffae4');
      steel.addColorStop(.74,'#d0ded1');
      steel.addColorStop(1,'#89a99e');
      oval(ctx,-21,0,7,10,steel);
      box(ctx,-21,-10,24,20,steel);
      oval(ctx,3,0,7,10,steel);
      oval(ctx,-8,-4,3,2,'#90aca0');
      box(ctx,-16,-9,1.6,18,'#73938873');
    }
    shape(ctx,'M9 -8H23L28 -5V6L23 9H9Z','#efb76b');
    box(ctx,20,-6,4,13,'#3b6761');
    box(ctx,27,-6,2,3,'#fff2b8');
    box(ctx,27,3,2,3,'#fff2b8');
    box(ctx,-26,3,2,4,'#dd8569');
    ctx.restore();
  }
  const stageAt = phase => phase < .14 ? 0 : phase < .64 ? 1 : phase < .77 ? 2 : phase < .90 ? 3 : 4;
  const ease = t => t * t * (3 - 2 * t);
  function paintScene(points, phase) {
    if (!ctx || !points) return;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.drawImage(art, 0, 0);
    const cloudX = 272 + Math.sin(phase * Math.PI * 2) * 12;
    oval(ctx, cloudX, 101, 61, 7, '#fff9e878');
    oval(ctx, cloudX - 12, 96, 37, 7, '#fff9e85a');
    oval(ctx, 585 - (cloudX - 272), 71, 83, 6, '#fff9e864');
    oval(ctx, 606 - (cloudX - 272), 67, 42, 5, '#fff9e879');

    const stage = stageAt(phase);
    let progress = 0;
    if (stage === 1) progress = ease((phase - .14) / .50) * .84;
    if (stage === 2) progress = .84 + .05 * ease(Math.max(0, (phase - .71) / .06));
    if (stage >= 3) progress = .89 + .11 * ease(Math.min(1, (phase - .77) / .05));
    const point = roadPosition(points, progress);
    if (stage <= 2) {
      const ahead = phase < .64
        ? roadPosition(points, .955)
        : phase < .68
          ? roadPosition(points, .955 + .045 * ease((phase - .64) / .04))
          : roadPosition(exitPoints, Math.min(1, Math.pow((phase - .68) / .09, 1.4)));
      truck(ahead.x, ahead.y, ahead.angle, .74);
    }
    truck(point.x, point.y, point.angle, 1.24);
    if (stage === 0 || (stage === 3 && phase >= .82)) {
      const x = stage === 0 ? 141 : 844;
      const y = stage === 0 ? 255 : 276;
      const hose = new Path2D('M' + x + ' ' + y + ' Q' + point.x + ' ' + y + ' ' + point.x + ' ' + (point.y - 6));
      stroke(ctx, hose, '#244f43', 3);
      const glow = 3 + Math.sin(phase * 100) * 1.5;
      oval(ctx, point.x, point.y - 6, glow, glow, '#fff0b4');
    }
    if (stage === 4) {
      const truckAt = roadPosition(exitPoints, .34 + .60 * ease((phase - .90) / .10));
      truck(truckAt.x, truckAt.y, truckAt.angle, .91, true);
    }
  }

  window.DairyScenery = {
    terrain: (days, distance) => ctx ? paintLand(days, distance) : null,
    paint: paintScene,
    stageAt,
    resize() {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const density = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(bounds.width * density);
      canvas.height = Math.round(bounds.height * density);
    }
  };
})();
