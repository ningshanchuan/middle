(() => {
  'use strict';

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const point = (x, y) => ({ x, y });
  const initialTrack = [
    [264, 320], [389, 319], [495, 308], [544, 249], [523, 146],
    [454, 108], [397, 154], [340, 187], [281, 162], [247, 115],
    [171, 103], [102, 141], [92, 221], [133, 279], [197, 314]
  ].map(([x, y]) => point(x, y));

  function course(knots) {
    const points = [];
    const size = knots.length;
    // Interpolate between the sketch points with a closed Catmull–Rom spline.
    const axis = (a, b, c, d, t) => b + 0.5 * t *
      (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    knots.forEach((b, i) => {
      const a = knots[(i + size - 1) % size];
      const c = knots[(i + 1) % size];
      const d = knots[(i + 2) % size];
      const slices = Math.max(2, Math.ceil(distance(b, c) / 4));
      for (let j = 0; j < slices; j++) {
        const t = j / slices;
        points.push(point(axis(a.x, b.x, c.x, d.x, t), axis(a.y, b.y, c.y, d.y, t)));
      }
    });
    let length = 0;
    const segments = points.map((a, i) => {
      const b = points[(i + 1) % points.length];
      const gap = distance(a, b);
      const segment = { a, dx: b.x - a.x, dy: b.y - a.y, gap, start: length };
      length += gap;
      return segment;
    });
    return { points, segments, length };
  }

  function nearest(track, x, y, around) {
    let d2 = Infinity;
    let index = around;
    let arc = 0;
    const size = track.segments.length;
    const radius = Math.min(32, Math.floor(size / 2));
    for (let offset = -radius; offset <= radius; offset++) {
      const i = (around + offset + size) % size;
      const { a, dx, dy, gap, start } = track.segments[i];
      const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (gap * gap || 1), 0, 1);
      const error = (x - a.x - t * dx) ** 2 + (y - a.y - t * dy) ** 2;
      if (error < d2) {
        d2 = error;
        index = i;
        arc = start + t * gap;
      }
    }
    return { d2, index, arc };
  }

  function sense(track, robot) {
    const dx = Math.cos(robot.heading);
    const dy = Math.sin(robot.heading);
    // Sensor footprints are 17 cm ahead and 11 cm to either side of the chassis center.
    const read = side => {
      const x = robot.x + dx * 17 - dy * 11 * side;
      const y = robot.y + dy * 17 + dx * 11 * side;
      return Math.exp(-nearest(track, x, y, robot.index).d2 / (2 * 10 ** 2));
    };
    robot.left = read(-1);
    robot.right = read(1);
    return robot.right - robot.left;
  }

  function makeRobot(track) {
    const { a, dx, dy } = track.segments[0];
    const robot = {
      ...a, heading: Math.atan2(dy, dx), yaw: 0, index: 0, arc: 0, progress: 0,
      seconds: 0, gapSum: 0, samples: 0, lostTime: 0, derivative: 0, result: '',
      turns: 0, turnSide: 0,
      trail: [a]
    };
    robot.previous = sense(track, robot);
    return robot;
  }

  function drive(track, robot, settings, dt) {
    if (robot.result) return;
    const error = sense(track, robot);
    const slope = (error - robot.previous) / dt;
    robot.derivative += (slope - robot.derivative) * (1 - Math.exp(-dt / 0.10));
    robot.previous = error;
    let turn = 0;
    if (settings.mode === 'hard' && Math.abs(error) > 0.035) turn = 3.6 * Math.sign(error);
    if (settings.mode === 'p') turn = clamp(settings.gain * error + settings.brake * robot.derivative, -3.6, 3.6);
    robot.yaw += (turn - robot.yaw) * (1 - Math.exp(-dt / 0.16));
    if (Math.abs(robot.yaw) > 0.20) {
      const side = Math.sign(robot.yaw);
      if (robot.turnSide && side !== robot.turnSide) robot.turns++;
      robot.turnSide = side;
    }
    robot.heading += robot.yaw * dt;
    robot.x += 96 * Math.cos(robot.heading) * dt;
    robot.y += 96 * Math.sin(robot.heading) * dt;
    robot.seconds += dt;
    const position = nearest(track, robot.x, robot.y, robot.index);
    robot.index = position.index;
    let advance = position.arc - robot.arc;
    if (advance < -track.length / 2) advance += track.length;
    if (advance > track.length / 2) advance -= track.length;
    robot.arc = position.arc;
    robot.progress += advance;
    robot.samples++;
    robot.gapSum += Math.sqrt(position.d2);
    robot.lostTime = Math.max(robot.left, robot.right) < 0.035 ? robot.lostTime + dt : 0;
    if (!(robot.samples % 5)) robot.trail.push(point(robot.x, robot.y));
    if (robot.progress >= track.length && position.d2 < 20 ** 2) robot.result = 'lap';
    if (robot.lostTime > 0.41 || robot.x < 8 || robot.x > 632 || robot.y < 8 || robot.y > 416) robot.result = 'lost';
    if (!robot.result && robot.seconds > 26) robot.result = 'limit';
  }

  function makeBalance(angle = 7 * Math.PI / 180) {
    return { x: 0, speed: 0, angle, rate: 0, seconds: 0, done: false, fell: false, trail: [] };
  }

  function balanceStep(cart, feedback, dt) {
    const { x, speed, angle, rate } = cart;
    const accel = feedback ? clamp(27 * angle + 9 * rate + 2.2 * x + 3.8 * speed, -9, 9) : 0;
    cart.rate += (9.81 * Math.sin(angle) - accel * Math.cos(angle)) * dt / 0.68;
    cart.angle += cart.rate * dt;
    cart.speed += accel * dt;
    cart.x += cart.speed * dt;
    cart.seconds += dt;
    if (Math.abs(cart.angle) >= Math.PI / 2) {
      cart.angle = Math.sign(cart.angle) * Math.PI / 2;
      cart.fell = true;
    }
    if (Math.abs(cart.x) > 1.25) cart.fell = true;
    cart.done = cart.fell || cart.seconds >= 5;
    if (cart.trail.length === 0 || cart.seconds - cart.trail.at(-1).t >= 0.07) {
      const tip = balanceTip(cart);
      cart.trail.push({ ...tip, t: cart.seconds });
    }
  }

  function balanceTip(cart) {
    return point(320 + 176 * cart.x + 136 * Math.sin(cart.angle), 270 - 136 * Math.cos(cart.angle));
  }

  function makeHeat(target = 20) {
    return {
      minute: 0, timer: 20, feedback: 20, target, heating: false, timerOn: true,
      windowOpen: false, drafts: [],
      history: [{ minute: 0, timer: 20, feedback: 20 }]
    };
  }

  function setDraft(rooms, open) {
    rooms.windowOpen = open;
    rooms.drafts.push(rooms.minute);
  }

  function heatStep(rooms, dt) {
    rooms.minute = Math.min(16, rooms.minute + dt);
    const loss = rooms.windowOpen ? 0.085 : 0.024;
    // The timer stays on half the time. The thermostat switches across a narrow band.
    rooms.timerOn = Math.floor(rooms.minute) % 2 === 0;
    if (rooms.feedback < rooms.target - 0.2) rooms.heating = true;
    if (rooms.feedback > rooms.target + 0.2) rooms.heating = false;
    const heaterPower = 0.86;
    rooms.timer += ((rooms.timerOn ? heaterPower : 0) - loss * (rooms.timer - 12)) * dt;
    rooms.feedback += ((rooms.heating ? heaterPower : 0) - loss * (rooms.feedback - 12)) * dt;
    if (rooms.minute - rooms.history.at(-1).minute >= 0.13 || rooms.minute >= 16) {
      rooms.history.push({ minute: rooms.minute, timer: rooms.timer, feedback: rooms.feedback });
    }
  }

  function line(ctx, points) {
    if (!points.length) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  }

  function round(ctx, x, y, width, height, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function dot(ctx, x, y, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function trackPainter(canvas) {
    const ctx = canvas.getContext('2d');
    const mat = document.createElement('canvas');
    mat.width = canvas.width;
    mat.height = canvas.height;
    const background = mat.getContext('2d');
    const terrain = background.createRadialGradient(330, 195, 40, 330, 195, 414);
    terrain.addColorStop(0, '#275453');
    terrain.addColorStop(0.6, '#18393c');
    terrain.addColorStop(1, '#091c24');
    background.fillStyle = terrain;
    background.fillRect(0, 0, 640, 424);
    for (let x = 16; x < 640; x += 16) {
      for (let y = 16; y < 424; y += 16) {
        dot(background, x, y, (x % 64 === 0 && y % 64 === 0) ? 1.5 : 0.7, '#b2d6ba35');
      }
    }
    let cachedCourse;
    const surface = document.createElement('canvas');
    surface.width = canvas.width;
    surface.height = canvas.height;
    const road = surface.getContext('2d');
    // The bright shoulder makes the reflectance contrast visible at phone size.
    function paintCourse(track) {
      road.drawImage(mat, 0, 0);
      road.lineJoin = 'round';
      for (const [width, color] of [[62, '#10262699'], [55, '#3e605c'], [50, '#81988a'], [43, '#dde6cd'], [17, '#152823']]) {
        line(road, track.points);
        road.closePath();
        road.lineWidth = width;
        road.strokeStyle = color;
        road.stroke();
      }
      const { a, dx, dy } = track.segments[0];
      road.save();
      road.translate(a.x, a.y);
      road.rotate(Math.atan2(dy, dx));
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 2; col++) {
          const y = -20 + 5 * row;
          if (row > 1 && row < 6) continue;
          road.fillStyle = (row + col) % 2 ? '#243a32' : '#f9f5db';
          road.fillRect(-5 + 5 * col, y, 5, 5);
        }
      }
      road.restore();
    }

    return (track, robot, sketch, previousTrail) => {
      if (cachedCourse !== track) {
        cachedCourse = track;
        paintCourse(track);
      }
      ctx.drawImage(sketch ? mat : surface, 0, 0);
      if (sketch) {
        if (!sketch.length) {
          line(ctx, [point(310, 208), point(330, 208)]);
          ctx.moveTo(320, 198);
          ctx.lineTo(320, 218);
          ctx.strokeStyle = '#e7f4e9';
          ctx.lineWidth = 3;
          ctx.stroke();
          return;
        }
        line(ctx, sketch);
        ctx.strokeStyle = '#dceba9';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        dot(ctx, sketch[0].x, sketch[0].y, 8, '#efb77d');
        dot(ctx, sketch.at(-1).x, sketch.at(-1).y, 4, '#f3ffcb');
        return;
      }
      previousTrail?.forEach(p => dot(ctx, p.x, p.y, 1.4, '#fffbe181'));
      robot.trail.forEach(p => {
        dot(ctx, p.x, p.y, 5, '#4bdfd332');
        dot(ctx, p.x, p.y, 2.5, '#a5ffec');
      });
      ctx.save();
      ctx.translate(robot.x, robot.y);
      ctx.rotate(robot.heading);
      const beams = ctx.createLinearGradient(12, 0, 57, 0);
      beams.addColorStop(0, '#ffdda0bb');
      beams.addColorStop(1, '#f9d77d00');
      ctx.fillStyle = beams;
      for (const side of [-11, 11]) {
        line(ctx, [point(14, side), point(57, side - 10), point(57, side + 10)]);
        ctx.fill();
      }
      ctx.shadowColor = '#060e0d99';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 4;
      round(ctx, -21, -15, 39, 30, 9, '#153a35');
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      round(ctx, -15, -19, 18, 7, 3, '#132624');
      round(ctx, -15, 12, 18, 7, 3, '#132624');
      round(ctx, -18, -13, 34, 26, 8, robot.result === 'lost' ? '#e4ae7e' : '#b6edba');
      round(ctx, -10, -8, 15, 16, 5, '#398076');
      round(ctx, -6, -4, 7, 8, 2, '#daffd7');
      ctx.fillStyle = '#184637';
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.lineTo(13, 0);
      ctx.lineTo(6, 4);
      ctx.fill();
      for (const [side, darkness] of [[-1, robot.left], [1, robot.right]]) {
        dot(ctx, 17, side * 11, 5, '#203b33');
        dot(ctx, 17, side * 11, 3.5, darkness > 0.46 ? '#f3bd83' : '#f8ffeb');
      }
      ctx.restore();
    };
  }

  function drawBalance(canvas, cart) {
    const ctx = canvas.getContext('2d');
    const fill = ctx.createLinearGradient(0, 0, 0, 370);
    fill.addColorStop(0, '#264846');
    fill.addColorStop(1, '#142a2b');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 640, 370);
    for (let x = 32; x < 640; x += 24) {
      for (let y = 26; y < 330; y += 24) dot(ctx, x, y, 1, '#d1ead244');
    }
    round(ctx, 44, 298, 552, 8, 4, '#77958a');
    round(ctx, 44, 311, 552, 4, 2, '#365452');
    for (let x = 65; x <= 575; x += 17) round(ctx, x, 311, 2, 9, 1, '#52736b');
    ctx.setLineDash([4, 7]);
    line(ctx, [point(320, 107), point(320, 299)]);
    ctx.strokeStyle = '#c2d6b888';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    const at = 320 + 176 * cart.x;
    const tip = balanceTip(cart);
    cart.trail.forEach(p => dot(ctx, p.x, p.y, 2.4, '#64c7c9'));
    dot(ctx, at - 28, 292, 12, '#0c201e');
    dot(ctx, at + 28, 292, 12, '#0c201e');
    round(ctx, at - 40, 254, 80, 35, 10, '#a5e2b9');
    round(ctx, at - 27, 278, 54, 5, 2, '#4c8b75');
    ctx.lineCap = 'round';
    line(ctx, [point(at, 270), tip]);
    ctx.strokeStyle = '#f6cd89';
    ctx.lineWidth = 8;
    ctx.stroke();
    dot(ctx, at, 270, 8, '#235c50');
    dot(ctx, tip.x, tip.y, 13, '#eeaf76');
    dot(ctx, tip.x - 3, tip.y - 4, 4, '#ffe1ab');
  }

  function drawHeat(canvas, rooms) {
    const ctx = canvas.getContext('2d');
    const { width, height } = canvas;
    const dark = getComputedStyle(canvas).colorScheme === 'dark' ||
      (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    const x = minute => minute / 16 * (width - 12) + 6;
    const y = temp => (22 - temp) / 6 * (height - 16) + 8;
    ctx.clearRect(0, 0, width, height);
    for (let temp = 16; temp <= 22; temp += 2) {
      line(ctx, [point(x(0), y(temp)), point(x(16), y(temp))]);
      ctx.lineWidth = temp === 20 ? 2 : 1;
      ctx.strokeStyle = dark ? '#516171' : '#c6d4d3';
      ctx.stroke();
    }
    for (const minute of rooms.drafts) {
      line(ctx, [point(x(minute), y(22)), point(x(minute), y(16))]);
      ctx.strokeStyle = dark ? '#6597ad' : '#a1b9ca';
      ctx.stroke();
    }
    ctx.setLineDash([2, 6]);
    line(ctx, [point(x(0), y(rooms.target)), point(x(16), y(rooms.target))]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = dark ? '#a8bbdb' : '#536888';
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [key, color, dash] of [
      ['timer', dark ? '#f1b483' : '#a04b26', [11, 7]],
      ['feedback', dark ? '#a8e5c4' : '#175c51', []]
    ]) {
      ctx.setLineDash(dash);
      line(ctx, rooms.history.map(p => point(x(p.minute), y(p[key]))));
      ctx.lineWidth = 4;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.setLineDash([]);
      dot(ctx, x(rooms.minute), y(rooms[key]), 5, color);
    }
  }

  window.RobotModels = {
    initialTrack, course, makeRobot, drive, makeBalance, balanceStep, makeHeat, setDraft, heatStep,
    trackPainter, drawBalance, drawHeat, clamp, distance, point
  };
})();
