/* Original, joint-driven 2D drawings for the motion capture studio. */
window.MotionStage = (() => {
  'use strict';
  const width = 300;
  const height = 320;
  const backgrounds = new WeakMap();
  const links = [[0,1],[0,2],[1,2],[1,3],[3,5],[2,4],[4,6],[1,7],[2,8],[7,8],[7,9],[9,11],[8,10],[10,12]];
  const midpoint = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const mix = (a, b, t) => a.map((p, i) => p.map((value, axis) => value + (b[i][axis] - value) * t));

  function start(canvas, w = width, h = height) {
    const displayWidth = canvas.clientWidth || w;
    const scale = Math.min(window.devicePixelRatio || 1, 2) * displayWidth / w;
    const pixels = [Math.round(w * scale), Math.round(h * scale)];
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
      canvas.width = pixels[0];
      canvas.height = pixels[1];
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return ctx;
  }

  function line(ctx, a, b, stroke, size = 2) {
    ctx.beginPath();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = size;
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  }

  function oval(ctx, x, y, rx, ry, fill, border, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function shape(ctx, points, fill, stroke, size = 2) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p => ctx.lineTo(...p));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = size; ctx.stroke(); }
  }

  function box(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }

  function glow(ctx, x, y, radius, light) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, '#11182e00');
    return gradient;
  }

  function backdrop(ctx, tone, character) {
    ctx.fillStyle = '#151b30';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = glow(ctx, 150, 137, 204, tone);
    ctx.fillRect(0, 0, width, height);
    for (let x = 15; x < width; x += 15) {
      for (let y = 15; y < 277; y += 15) oval(ctx, x, y, 1, 1, '#d1dbff26');
    }
    if (character) {
      oval(ctx, 150, 148, 107, 124, null, '#bcb8ff40', -.19);
      oval(ctx, 150, 148, 119, 133, null, '#bcb8ff23', -.19);
      for (const [x, y] of [[36, 80], [254, 117], [70, 38], [228, 48], [62, 233]]) {
        shape(ctx, [[x, y-6],[x+2,y-2],[x+6,y],[x+2,y+2],[x,y+6],[x-2,y+2],[x-6,y],[x-2,y-2]], '#dfd0ffad');
      }
    } else {
      line(ctx, [150, 14], [150, 280], '#b6c9ff26', 1);
      line(ctx, [12, 160], [288, 160], '#b6c9ff26', 1);
      for (const [x, y, dx, dy] of [[14,14,1,1],[286,14,-1,1],[14,304,1,-1],[286,304,-1,-1]]) {
        line(ctx, [x, y], [x + 15 * dx, y], '#c2ceff7c', 2);
        line(ctx, [x, y], [x, y + 15 * dy], '#c2ceff7c', 2);
      }
    }
    for (let x = -66; x < 390; x += 36) line(ctx, [150, 245], [x, 320], '#aabaff22', 1);
    [278, 287, 300, 319].forEach(y => line(ctx, [0, y], [300, y], '#aabaff22', 1));
    oval(ctx, 150, 280, 109, 21, '#a2a8e91c', '#a9b0ff4d');
    oval(ctx, 150, 282, 91, 12, '#141b2fa8');
  }

  function skeleton(ctx, pose, color, targetJoints, weak = []) {
    links.forEach(([a,b]) => line(ctx, pose[a], pose[b], weak[a] || weak[b] ? '#77829c' : color, a === 0 ? 2 : 3));
    pose.forEach(([x,y], i) => oval(ctx, x, y, 4, 4, weak[i] ? '#1b233a' : color, weak[i] ? '#aab4cb' : '#151b30'));
    targetJoints.forEach(i => {
      const [x,y] = pose[i];
      oval(ctx, x, y, 13, 13, null, '#ffcdb4');
    });
  }

  function character(ctx, points, type) {
    const panda = type === 'panda';
    const dancer = type === 'dancer';
    const theme = panda ? {
      edge:'#111622', limb:'#33364d', trim:'#a199b8', cloth:'#faf1e7', chest:'#d6d5e8', face:'#fff7eb'
    } : dancer ? {
      edge:'#302039', limb:'#9a76df', trim:'#c7a9ff', cloth:'#af86ec', chest:'#fad8ff', face:'#dc9875'
    } : {
      edge:'#17243c', limb:'#89d9ce', trim:'#cafff0', cloth:'#b3f2df', chest:'#4f8c88', face:'#b3f5e2'
    };
    const p = points.map(([x,y]) => [150 + (x - 150) * (panda ? .94 : 1), 275 + (y - 275) * (panda ? .90 : 1)]);
    const neck = midpoint(p[1], p[2]);
    const waist = midpoint(p[7], p[8]);
    const armWidth = panda ? 25 : dancer ? 13 : 19;
    const legWidth = panda ? 26 : dancer ? 17 : 20;
    const bone = (a, b, size) => {
      line(ctx, p[a], p[b], panda ? theme.trim : theme.edge, size + 5);
      line(ctx, p[a], p[b], theme.limb, size);
      if (!panda) line(ctx, p[a], p[b], theme.trim, 3);
    };
    [[7,9],[9,11],[8,10],[10,12]].forEach(([a,b]) => bone(a,b,legWidth));
    [[1,3],[3,5],[2,4],[4,6]].forEach(([a,b]) => bone(a,b,armWidth));
    [11,12].forEach(i => oval(ctx, p[i][0], p[i][1] + 2, panda ? 17 : 15, 9, theme.limb, panda ? theme.trim : theme.edge));
    [5,6].forEach(i => oval(ctx, ...p[i], panda ? 13 : 10, 10, dancer ? theme.face : theme.limb, panda ? theme.trim : theme.edge));
    line(ctx, p[0], neck, theme.edge, 18);
    line(ctx, p[0], neck, theme.limb, 10);
    if (panda) {
      oval(ctx, (neck[0]+waist[0])/2, (neck[1]+waist[1])/2 + 5, 38, Math.max(25, Math.abs(waist[1] - neck[1]) / 2 + 10), theme.cloth, theme.edge);
      oval(ctx, waist[0], waist[1] - 7, 24, 18, '#e0d9d6');
    } else {
      const body = ctx.createLinearGradient(115, 110, 182, 190);
      body.addColorStop(0, theme.cloth);
      body.addColorStop(1, dancer ? '#7957c4' : '#62acae');
      shape(ctx, [[p[1][0]-4,p[1][1]-5],[p[2][0]+4,p[2][1]-5],[p[8][0]+3,p[8][1]+13],[p[7][0]-3,p[7][1]+13]], body, theme.edge, 3);
      if (dancer) {
        shape(ctx, [[neck[0]-19,neck[1]],[neck[0]-4,neck[1]],[waist[0]+17,waist[1]+8],[waist[0]+3,waist[1]+8]], theme.chest);
        line(ctx, [p[7][0]-2,p[7][1]], [p[8][0]+2,p[8][1]], '#f6bbeb', 6);
      } else {
        box(ctx, (neck[0]+waist[0])/2 - 17, (neck[1]+waist[1])/2 - 11, 34, 22, 6, theme.edge);
        box(ctx, (neck[0]+waist[0])/2 - 11, (neck[1]+waist[1])/2 - 5, 22, 10, 4, '#fed391');
      }
    }
    if (!panda) [1,2,3,4,9,10].forEach(i => oval(ctx, ...p[i], dancer ? 5 : 7, dancer ? 5 : 7, theme.trim, theme.edge));
    const [x,y] = p[0];
    if (panda) {
      oval(ctx,x-23,y-25,13,13,theme.limb,theme.edge);
      oval(ctx,x+23,y-25,13,13,theme.limb,theme.edge);
      oval(ctx,x,y,33,27,theme.face,theme.edge);
      oval(ctx,x-13,y,9,12,theme.limb,null,.35);
      oval(ctx,x+13,y,9,12,theme.limb,null,-.35);
      oval(ctx,x-12,y-2,2.8,3.7,'#fff');
      oval(ctx,x+12,y-2,2.8,3.7,'#fff');
      oval(ctx,x,y+9,4.5,3,theme.edge);
    } else if (dancer) {
      oval(ctx,x,y-26,12,12,'#4a2947',theme.edge);
      oval(ctx,x,y,23,26,theme.face,theme.edge);
      shape(ctx, [[x-23,y+2],[x-22,y-14],[x-12,y-24],[x+11,y-25],[x+21,y-17],[x+23,y-4],[x+13,y-15],[x-7,y-7]], '#4a2947', theme.edge);
      oval(ctx,x-8,y+3,2.2,3.2,theme.edge);
      oval(ctx,x+8,y+3,2.2,3.2,theme.edge);
      line(ctx,[x-4,y+12],[x+4,y+12],'#913b59',2);
      oval(ctx,x-21,y+13,3,4,'#ffdca4');
      oval(ctx,x+21,y+13,3,4,'#ffdca4');
    } else {
      line(ctx,[x,y-20],[x+7,y-35],theme.limb,4);
      oval(ctx,x+7,y-36,5,5,'#ffc993',theme.edge);
      box(ctx,x-31,y-21,62,43,14,theme.face,theme.edge);
      box(ctx,x-25,y-13,50,27,10,theme.edge);
      oval(ctx,x-10,y-1,3.5,6,'#9df8df');
      oval(ctx,x+10,y-1,3.5,6,'#9df8df');
      line(ctx,[x-4,y+7],[x+4,y+7],'#ffd397',2);
    }
  }

  function draw(canvas, pose, type, weak, targetJoints = [], guide = []) {
    const ctx = start(canvas);
    const avatar = ['panda','dancer','robot'].includes(type);
    const target = type === 'target';
    const style = avatar ? 'avatar' : type;
    let background = backgrounds.get(canvas);
    if (!background || background.style !== style || background.image.width !== canvas.width || background.image.height !== canvas.height) {
      const image = document.createElement('canvas');
      image.width = canvas.width;
      image.height = canvas.height;
      const bg = image.getContext('2d');
      bg.scale(image.width / width, image.height / height);
      const tone = avatar ? '#9b72c66b' : target ? '#ba79775e' : '#3d789668';
      backdrop(bg, tone, avatar);
      background = {style, image};
      backgrounds.set(canvas, background);
    }
    ctx.drawImage(background.image, 0, 0, width, height);
    if (avatar) character(ctx, pose, type);
    else {
      ctx.setLineDash([4, 3]);
      guide.forEach(([x,y]) => oval(ctx, x, y, 14, 14, null, '#ffcdb4'));
      ctx.setLineDash([]);
      skeleton(ctx, pose, target ? '#ffd0b3' : '#9af4d9', target ? targetJoints : [], weak);
    }
  }

  function vision(canvas, side, revealed) {
    const ctx = start(canvas, 420, 240);
    ctx.fillStyle = '#232b45';
    ctx.fillRect(0, 0, 420, 240);
    ctx.fillStyle = glow(ctx, 173, 107, 200, '#668ecd70');
    ctx.fillRect(0, 0, 420, 240);
    for (let x = 0; x < 470; x += 35) line(ctx, [198, 168], [x, 240], '#c5d3fb38', 1);
    [182,194,213,238].forEach(y => line(ctx, [0,y], [420,y], '#c5d3fb38', 1));
    oval(ctx, 207, 202, 110, 14, '#10172f72');
    const wrist = side ? [272,107] : [248,103];
    const shoulder = side ? [179,88] : [188,88];
    const elbow = side ? [221,120] : [226,120];
    const wall = side ? [[94,53],[135,69],[135,197],[94,208]] : [[218,52],[304,68],[304,197],[218,209]];
    box(ctx, 150, 82, 50, 65, 13, '#aa92e7', '#181b35');
    oval(ctx, 177, 64, 20, 22, '#d0b5ff', '#181b35');
    [[[155,135],[146,190]],[[186,134],[195,192]],[[154,87],[131,123]],[[131,123],[113,108]],[shoulder,elbow],[elbow,wrist]].forEach(([a,b]) => {
      line(ctx,a,b,'#22203b',15);
      line(ctx,a,b,'#d0b5ff',11);
    });
    oval(ctx,...wrist,6,6,'#9af4d9','#161f37');
    shape(ctx,wall,'#526a9b','#a6b8e4');
    for (let y = 83; y < 192; y += 14) line(ctx, [wall[0][0]+7,y], [wall[1][0]-7,y+10], '#748ab8', 1);
    if (revealed || side) oval(ctx, ...wrist, 14, 14, null, side ? '#9af4d9' : '#ffcda8');
    if (revealed && !side) {
      line(ctx, wrist, elbow, '#ffd0b3b0', 2);
      ctx.fillStyle = '#fff1e4';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = Math.max(18, 16 * 420 / (canvas.clientWidth || 420));
      ctx.font = `bold ${fontSize}px system-ui`;
      ctx.fillText('?',wrist[0],wrist[1]);
    }
    box(ctx, 346, 154, 25, 19, 4, '#1b233a', '#d1dcfc');
    shape(ctx, [[346,160],[334,155],[334,172],[346,167]], '#8c9fce', '#d1dcfc');
    line(ctx,[358,174],[358,190],'#d1dcfc',2);
    line(ctx,[349,197],[358,188],'#d1dcfc',2);
    line(ctx,[368,197],[358,188],'#d1dcfc',2);
  }

  return {width, height, mix, draw, vision};
})();
