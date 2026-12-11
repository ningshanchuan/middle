(() => {
  'use strict';

  const colors = [
    ['#ffc69e','#c96f68','#ffdfbe'], ['#f4a7c5','#a65485','#ffdaec'],
    ['#8ce0c5','#408994','#ceffe6'], ['#eac1fb','#8466b7','#f4dfff'],
    ['#f8d77c','#b77858','#fff0be'], ['#a4c9ff','#636ab7','#dbeaff']
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const topPoint = ({x, y}, w, h) => [w * (.11 + .78 * x), h * (.23 + .56 * y)];
  const frontPoint = ({x, y}, w, h) => [w * (.5 + (x - .5) * (.63 + .22 * y)), h * (.56 + .27 * y)];
  const facingAngle = {front:0, right:Math.PI / 2, back:Math.PI, left:-Math.PI / 2};
  const backgrounds = new WeakMap();

  function line(ctx, points, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function oval(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function spotlight(ctx, x, y, radius, color, center = '#30213c00') {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
    glow.addColorStop(0, color);
    glow.addColorStop(1, center);
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function scenery(ctx, w, h, overhead) {
    const back = ctx.createLinearGradient(0, 0, 0, h);
    back.addColorStop(0, '#251b34');
    back.addColorStop(.55, '#432941');
    back.addColorStop(1, '#1c182b');
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h);

    if (overhead) {
      const x = .08 * w, y = .18 * h;
      const floor = ctx.createLinearGradient(x, y, w - x, h - y);
      floor.addColorStop(0, '#523e58');
      floor.addColorStop(1, '#2c233f');
      ctx.beginPath();
      ctx.roundRect(x, y, w - 2 * x, .66 * h, 12);
      ctx.fillStyle = floor;
      ctx.fill();
      ctx.strokeStyle = '#99829d';
      ctx.lineWidth = 1;
      ctx.stroke();
      for (let k = 1; k < 10; k++) {
        const f = k / 10;
        const [gx, gy] = topPoint({x:f, y:f}, w, h);
        line(ctx, [[gx, y],[gx, .84 * h]], '#ede0ff23');
        line(ctx, [[x, gy],[w - x, gy]], '#ede0ff23');
      }
      line(ctx, [[w / 2,y],[w / 2,.84 * h]], '#f9d9be7f');
      return;
    }

    // Three soft lighting zones help the silhouettes read at both ends of the stage.
    [[.19,'#df855854'],[.51,'#ec9a9657'],[.83,'#a987df66']].forEach(([x, color]) => {
      spotlight(ctx, x * w, .35 * h, Math.max(w * .29, h * .65), color);
    });
    // The taper makes the lights read as beams, with their brightest edge over the floor.
    for (const [source, pool, tint] of [[.23, .32, '#ffb887'], [.52, .53, '#ffd9a5'], [.78, .68, '#cdb1ff']]) {
      const fader = ctx.createLinearGradient(0, 0, 0, .75 * h);
      fader.addColorStop(0, tint + '25');
      fader.addColorStop(.6, tint + '16');
      fader.addColorStop(1, tint + '00');
      ctx.fillStyle = fader;
      ctx.beginPath();
      ctx.moveTo(w * (source - .018), 0);
      ctx.lineTo(w * (source + .018), 0);
      ctx.lineTo(w * (pool + .18), .75 * h);
      ctx.lineTo(w * (pool - .18), .75 * h);
      ctx.fill();
    }
    for (const side of [-1, 1]) {
      const edge = side === -1 ? 0 : w;
      const drape = ctx.createLinearGradient(edge, 0, edge - side * .16 * w, 0);
      drape.addColorStop(0, '#1b132c');
      drape.addColorStop(.45, '#44263f');
      drape.addColorStop(1, '#42213900');
      ctx.fillStyle = drape;
      ctx.beginPath();
      ctx.moveTo(edge, 0);
      ctx.lineTo(edge - side * .19 * w, 0);
      ctx.quadraticCurveTo(edge - side * .095 * w, .35 * h, edge - side * .075 * w, .57 * h);
      ctx.lineTo(edge, .61 * h);
      ctx.fill();
      for (let fold = 1; fold < 5; fold++) {
        ctx.beginPath();
        ctx.moveTo(edge - side * fold * w * .027, 0);
        ctx.quadraticCurveTo(edge - side * fold * w * .016, .32 * h, edge - side * fold * w * .012, .55 * h);
        ctx.strokeStyle = '#ffd5be25';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
    const floor = ctx.createLinearGradient(0, .53 * h, 0, h);
    floor.addColorStop(0, '#735567');
    floor.addColorStop(.45, '#47334f');
    floor.addColorStop(1, '#201b32');
    ctx.fillStyle = floor;
    ctx.fillRect(0, h * .53, w, h * .47);
    for (let i = 0; i <= 14; i++) {
      const x = i / 14 - .5;
      line(ctx, [[w * (.5 + x * .63),h * .53],[w * (.5 + x * 1.4),h]], '#f7d6f023');
    }
    [.59,.66,.745,.85,.975].forEach(y => line(ctx, [[0,y * h],[w,y * h]], '#f7d6f025'));
    spotlight(ctx, w / 2, h * .73, w * .52, '#edab8a35');
    line(ctx, [[0,h * .923],[w,h * .923]], '#f2bf9066', 1.5);
    for (let i = 0; i < 13; i++) {
      oval(ctx, w * ((i + 1) / 14), h * .944, 2, 1.5, '#f2bf9070');
    }
  }

  function backdrop(canvas, ctx, w, h, overhead) {
    let cached = backgrounds.get(canvas);
    if (!cached || cached.layer.width !== canvas.width || cached.layer.height !== canvas.height || cached.overhead !== overhead) {
      const layer = cached?.layer ?? document.createElement('canvas');
      layer.width = canvas.width;
      layer.height = canvas.height;
      const paint = layer.getContext('2d');
      paint.setTransform(layer.width / w, 0, 0, layer.height / h, 0, 0);
      scenery(paint, w, h, overhead);
      cached = {layer, overhead};
      backgrounds.set(canvas, cached);
    }
    ctx.drawImage(cached.layer, 0, 0, w, h);
  }

  function makePose(move, level, t) {
    const pulse = Math.sin(Math.PI * t);
    const pose = {hip:28, shoulder:51, sway:0, lift:0, spread:9, stepLeft:0, stepRight:0, turn:0,
      left:[-18,30], right:[18,30], bend:0};
    if (move === 'wave') {
      pose.right = [19 + 10 * pulse, 47 + 26 * pulse];
      pose.left = [-20,40 + 7 * pulse];
      pose.sway = -3 * pulse;
    } else if (move === 'step') {
      pose.stepRight = 16 * smooth(Math.min(1, t * 2));
      pose.stepLeft = 16 * smooth(Math.max(0, t * 2 - 1));
      pose.sway = (pose.stepRight + pose.stepLeft) * .5;
      pose.left = [-23, 38 - pose.sway / 2];
      pose.right = [23, 38 + pose.sway / 2];
    } else if (move === 'turn') {
      pose.turn = smooth(t) * Math.PI * 2;
      pose.left = [-21,47];
      pose.right = [21,43];
    } else if (move === 'jump') {
      pose.lift = 16 * pulse;
      pose.spread = 9 + 9 * pulse;
      pose.left = [-19 - 7 * pulse,43 + 27 * pulse];
      pose.right = [19 + 7 * pulse,43 + 27 * pulse];
    } else if (move === 'dip') {
      pose.bend = 8 * pulse;
      pose.left = [-22,39 - 12 * pulse];
      pose.right = [22,39 - 12 * pulse];
    } else {
      pose.left = [-18,42];
      pose.right = [21,36];
    }
    pose.bend += level === 'low' ? 12 : level === 'high' ? -5 : 0;
    return pose;
  }

  function poseAt(dancer) {
    const next = makePose(dancer.move, dancer.level, dancer.phase);
    if (!dancer.previous || dancer.phase >= .20) return next;
    const prev = makePose(dancer.previous.move, dancer.previous.level, 1);
    const mix = smooth(dancer.phase / .2);
    for (const key of ['hip','shoulder','sway','lift','spread','stepLeft','stepRight','bend']) {
      next[key] = lerp(prev[key], next[key], mix);
    }
    for (const key of ['left','right']) next[key] = next[key].map((v, i) => lerp(prev[key][i], v, mix));
    return next;
  }

  function mannequin(ctx, dancer, x, y, size) {
    const [light, shade, skin] = colors[dancer.index];
    const p = poseAt(dancer);
    const angle = facingAngle[dancer.facing] + p.turn * (dancer.mirror ? -1 : 1);
    const cos = Math.cos(angle);
    const side = (cos < 0 ? -1 : 1) * Math.max(.36, Math.abs(cos)) * (dancer.mirror ? -1 : 1);
    const profile = Math.sin(angle) * 4;
    const hip = p.hip - p.bend;
    const shoulder = p.shoulder - p.bend;
    const armY = p.bend;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    oval(ctx, 0, 2, 24, 5.7, '#09091669');
    ctx.translate(0, -p.lift);
    ctx.scale(side, 1);
    const joint = (px, py) => [px, -py];
    const hipJoint = joint(p.sway, hip);
    const neck = joint(p.sway * .75 + profile, shoulder);

    for (const sign of [-1, 1]) {
      const step = sign === -1 ? p.stepLeft : p.stepRight;
      const knee = sign * (p.spread * .82 + Math.max(0, p.bend) * .58) + (p.sway + step) * .5;
      const leg = [hipJoint, joint(knee, hip * .48), joint(sign * p.spread + step, 2)];
      line(ctx, leg, '#23182e', 11);
      line(ctx, leg, sign === -1 ? shade : light, 7);
      line(ctx, [leg[2], [leg[2][0] + sign * 5, -1]], '#fbecdc', 4);
    }
    const suit = ctx.createLinearGradient(-15, 0, 17, 0);
    suit.addColorStop(0, shade);
    suit.addColorStop(1, light);
    line(ctx, [hipJoint, neck], '#2b1931', 22);
    line(ctx, [hipJoint, neck], suit, 17);
    line(ctx, [joint(hipJoint[0] - 5, hip + 4), joint(hipJoint[0] + 5, hip + 4)], '#fff6e099', 1.8);

    for (const [s, arm] of [[-1,p.left],[1,p.right]]) {
      const hand = joint(arm[0] + p.sway * .6, arm[1] - armY);
      const start = [neck[0] + s * 7, neck[1] + 2];
      const elbow = [(start[0] + hand[0]) / 2 + s * 3, (start[1] + hand[1]) / 2 + 4];
      line(ctx, [start, elbow, hand], '#291a30', 8);
      line(ctx, [start, elbow, hand], light, 5.4);
      oval(ctx, ...hand, 3.2, 3.2, skin);
    }

    const hx = neck[0] + profile * .4, hy = neck[1] - 15;
    oval(ctx, hx, hy, 10, 11.5, '#291b31');
    oval(ctx, hx, hy + 1, 8.5, 9.6, skin);
    oval(ctx, hx - 1, hy - 6.3, 8.3, 5.1, shade);
    if (cos > .24) {
      oval(ctx, hx + 3.3, hy + 1, .95, 1.2, '#35263b');
      oval(ctx, hx - 3.3, hy + 1, .95, 1.2, '#35263b');
    } else if (cos < -.24) {
      oval(ctx, hx, hy, 8.4, 8.8, shade);
    }
    ctx.restore();
  }

  function number(ctx, index, x, y, light, radius) {
    oval(ctx, x, y, radius, radius, light);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 14px system-ui, sans-serif';
    ctx.fillStyle = '#231b31';
    ctx.fillText(index + 1, x, y + .5);
  }

  function overheadDancer(ctx, dancer, x, y, selected, warning) {
    const [light] = colors[dancer.index];
    const p = poseAt(dancer);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(facingAngle[dancer.facing] + p.turn * (dancer.mirror ? -1 : 1));
    const dir = dancer.mirror ? -1 : 1;
    line(ctx, [[-16 * dir,2],[-Math.abs(p.left[0]) * dir, 9]], light, 3);
    line(ctx, [[16 * dir,2],[Math.abs(p.right[0]) * dir, p.right[1] > 52 ? -11 : 8]], light, 3);
    line(ctx, [[-4,18],[0,23],[4,18]], '#fff2dc', 2.1);
    ctx.restore();
    oval(ctx, x, y, 19, 19, warning ? '#ffd084' : selected ? '#fff0db' : '#1b172b');
    oval(ctx, x, y, 16, 16, '#211a30');
    number(ctx, dancer.index, x, y, light, 13);
  }

  function path(ctx, from, to, color, active) {
    const distance = Math.hypot(to[0] - from[0], to[1] - from[1]);
    if (distance < 4) return;
    ctx.setLineDash([5, 5]);
    line(ctx, [from, to], color, active ? 2.4 : 1.7);
    ctx.setLineDash([]);
    oval(ctx, ...to, 4, 4, color);
  }

  function draw(canvas, scene) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    backdrop(canvas, ctx, w, h, scene.overhead);
    if (scene.beat && !scene.overhead) line(ctx, [[0,h * .923],[w,h * .923]], '#f2bf9077', 1.5);
    if (scene.overhead) {
      scene.dancers.forEach(dancer => {
        const from = topPoint(dancer.from, w, h), to = topPoint(dancer.to, w, h);
        const color = colors[dancer.index][0];
        path(ctx, from, to, color, dancer.index === scene.selected);
      });
      scene.dancers.forEach(dancer => {
        const [x,y] = topPoint(dancer, w, h);
        overheadDancer(ctx, dancer, x, y, dancer.index === scene.selected, scene.warning?.pair.includes(dancer.index));
      });
      if (scene.warning) {
        const [x,y] = topPoint(scene.warning, w, h);
        const label = y > .65 * h ? y - 25 : y + 25;
        line(ctx, [[x,y],[x,label]], '#ffe3a4', 1.5);
        oval(ctx, x, label, 9, 9, '#ffe3a4');
        line(ctx, [[x - 3,label - 3],[x + 3,label + 3]], '#412c38', 2);
        line(ctx, [[x - 3,label + 3],[x + 3,label - 3]], '#412c38', 2);
      }
      return;
    }

    const figures = [...scene.dancers].sort((a, b) => a.y - b.y);
    figures.forEach(dancer => {
      const [x,y] = frontPoint(dancer, w, h);
      const size = scene.solo ? Math.min(h / 132, w / 135) :
        Math.min(h / 140, w / (scene.dancers.length * 59)) * (.83 + dancer.y * .28);
      if (scene.highlight && dancer.move === 'wave') {
        const color = colors[dancer.index][0];
        const intensity = Math.sin(Math.PI * dancer.phase);
        ctx.save();
        ctx.globalAlpha = intensity;
        spotlight(ctx, x, y - 33 * size, 54 * size, color + '62');
        ctx.beginPath();
        ctx.ellipse(x, y + 1, 24 * size, 6 * size, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }
      mannequin(ctx, dancer, x, y, size);
    });
    if (!scene.solo) {
      figures.forEach(dancer => {
        const [x,y] = frontPoint(dancer, w, h);
        number(ctx, dancer.index, x, y + 14, colors[dancer.index][0], 10);
      });
    }
  }

  window.ChoreoStage = {draw, topPoint};
})();
