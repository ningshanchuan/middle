(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const words = (en, zh) => ({ en, zh });
  const bilingualRows = items => items.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const { L } = Lab;
  const put = (selector, pair) => { $(selector).textContent = L(pair); };
  const fmt = (pair, values) => Lab.fmt(pair, values);
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  const svgNS = 'http://www.w3.org/2000/svg';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function toggleButtons(group, attribute, value) {
    $$(`[${attribute}]`, $(group)).forEach(button => {
      button.setAttribute('aria-pressed', String(button.getAttribute(attribute) === String(value)));
    });
  }

  function choices(host, items, selected, activate) {
    $(host).replaceChildren(...items.map(([key, label]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.choice = key;
      button.setAttribute('aria-pressed', String(key === selected));
      button.textContent = L(label);
      button.onclick = () => activate(key);
      return button;
    }));
  }

  const windText = {
    attached: words('Flow follows wing', '气流贴着机翼'),
    edge: words('Near lift peak', '接近升力峰值'),
    stalled: words('Stall · flow separates', '失速 · 气流分离'),
    stallNote: words('See the loops? Air peels away from the wing. Lift drops and drag grows.', '看到涡旋了吗？气流脱离翼面，升力下降，阻力增大。'),
    angleNote: words('The dashed wing line tilts into the wind. That tilt is the angle of attack.', '看机翼上的虚线。它和迎面气流的夹角叫作迎角。'),
    introCaption: words('Watch the air behind the wing. Picture a paper plane leaving that trail.', '看着机翼后方的气流，就像在看纸飞机留下的尾迹。'),
    right: words('★ You spotted the stall. The steeper wing gave less lift.', '★ 你猜到了！机翼抬得更高，升力反而下降了。这就是失速。'),
    surprise: words('The steeper wing gave less lift. That drop is called a stall.', '机翼抬得更高，升力反而下降了。这就是失速。'),
    dragCaption: words('Watch the wake behind the wing. Drag pushes right here, along the air’s motion.', '观察机翼后方的尾迹。机翼固定，阻力沿气流方向向右。')
  };

  const wingShapes = {
    curved: { stall: 15, lift: .24, slope: .074, profile: 'M108 112Q133 74 250 112Q163 122 108 112Z', high: 'M108 112Q164 122 250 112Q176 154 107 129Z', low: 'M108 112Q133 74 250 112Q175 56 112 88Z' },
    symmetric: { stall: 14, lift: 0, slope: .087, profile: 'M108 112Q135 82 250 112Q135 142 108 112Z', high: 'M108 112Q135 142 250 112Q172 163 106 128Z', low: 'M108 112Q135 82 250 112Q172 61 106 96Z' }
  };
  const wind = { guess: null, verdict: null };
  const degrees = value => words(`${value}°`, `${value}°`);
  const velocity = value => words(`${value} m/s`, `每秒 ${value} 米`);
  const newtons = value => words(`${value} N`, `${value} 牛`);
  const percent = value => words(`${value}%`, `${value}%`);
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const flowOffsets = [-77, -58, -39, -22, -10, 10, 22, 39, 58, 77];
  const streams = flowOffsets.map(() => {
    const pair = ['wind-stream', 'wind-sparks'].map(className => {
      const node = document.createElementNS(svgNS, 'path');
      node.setAttribute('class', className);
      $('#wind-lines').append(node);
      return node;
    });
    return pair;
  });

  // Illustrative lift and drag coefficients for a 0.2 m² model in air of density 1.225 kg/m³.
  // The loss past the critical angle is a drawn curve, not a calculation of separated flow.
  function windForce(angle, speed, shape) {
    const extra = Math.max(0, angle - shape.stall);
    const coefficient = shape.lift + shape.slope * Math.min(angle, shape.stall);
    const liftCoefficient = coefficient * (1 - .46 * (1 - Math.exp(-extra / 3.2)));
    const dragCoefficient = .035 + .060 * coefficient ** 2 + .016 * extra;
    const scale = .5 * 1.225 * .2 * speed ** 2;
    return { lift: scale * liftCoefficient, drag: scale * dragCoefficient };
  }

  function windPath(index, angle, shaped, stalled) {
    const offset = flowOffsets[index];
    const close = Math.exp(-Math.abs(offset) / 59);
    const strength = (shaped ? 4 : 0) + (stalled ? 11 : angle) * 1.45;
    const points = Array.from({ length: 39 }, (_, i) => {
      const x = i * 10 - 10;
      const bend = (1 + Math.tanh((x - 242) / 64)) / 2 * strength * close;
      const near = Math.exp(-(((x - 154) / 62) ** 2));
      const leading = Math.exp(-(((x - 112) / 35) ** 2));
      const upper = offset < 0;
      const wrap = upper ? -near * (shaped ? 29 : 20) - leading * angle * .38
        : near * (shaped ? 15 : 20) - leading * angle * .31 + Math.exp(-(((x - 211) / 47) ** 2)) * angle * .66;
      const shed = stalled && upper ? Math.exp(-(((x - 222) / 70) ** 2)) * -20 * close : 0;
      return `${x} ${(112 + offset + bend + wrap * close + shed).toFixed(1)}`;
    });
    return 'M' + points.join(' L');
  }

  function paintWind() {
    const angle = +$('#attack').value;
    const speed = +$('#airspeed').value;
    const shaped = $('#wing-shape').value === 'curved';
    const shape = wingShapes[$('#wing-shape').value];
    const force = windForce(angle, speed, shape);
    const stalled = angle > shape.stall;
    const condition = stalled ? windText.stalled : angle >= shape.stall - 2 ? windText.edge : windText.attached;
    put('#attack-value', degrees(angle));
    put('#airspeed-value', velocity(speed));
    $('#attack').setAttribute('aria-valuetext', L(words(`${angle} degrees`, `${angle} 度`)));
    $('#airspeed').setAttribute('aria-valuetext', L(words(`${speed} meters per second`, `每秒 ${speed} 米`)));
    put('#lift', newtons(force.lift.toFixed(1)));
    put('#drag', newtons(force.drag.toFixed(1)));
    put('#flow-state', condition);
    put('#wind-note', stalled ? windText.stallNote : windText.angleNote);
    $('#wind-wing').style.transform = `rotate(${angle}deg)`;
    $('#wind-profile').setAttribute('d', shape.profile);
    $('#wind-low').setAttribute('d', shape.low);
    $('#wind-high').setAttribute('d', shape.high);
    for (const id of ['wind-low', 'wind-high']) {
      $('#' + id).setAttribute('opacity', String(clamp(force.lift / (speed ** 2) * 7, 0, 1)));
    }
    $('#wind-visual').style.setProperty('--flow-speed', `${(13 / speed).toFixed(2)}s`);
    streams.forEach((pair, index) => {
      const path = windPath(index, angle, shaped, stalled);
      pair.forEach(node => node.setAttribute('d', path));
    });
    $('#wind-wake').innerHTML = stalled ? '<path d="M210 90q23-14 41 1t28 15m-34-5c20-10 24 17 10 12m18-3q20-9 35 8m-10 0q13-4 18 7"/>' : '';
    const liftLength = Math.min(67, force.lift * 1.41 + 8);
    $('#wind-lift-arrow').setAttribute('d', force.lift < .05 ? '' : `M170 85v-${liftLength}`);
    $('#wind-drag-arrow').setAttribute('d', `M257 ${112 + angle * 1.18}h${Math.min(57, force.drag * 3.5 + 8)}`);
    toggleButtons('#wind-guesses', 'data-guess', wind.guess);
    const revealed = Boolean(wind.verdict);
    $('#wind-test').hidden = !wind.guess;
    for (const selector of ['#wind-compare', '#wind-freeplay', '#wind-instruments', '#wind-options', '#wind-why', '#wind-model']) {
      $(selector).hidden = !revealed;
    }
    $('#pressure-key').hidden = !revealed || force.lift < .05;
    put('#wind-caption', revealed ? windText.dragCaption : windText.introCaption);
    toggleButtons('#wind-views', 'data-angle', shaped && speed === 12 ? angle : null);
    $('#wind-result').textContent = L(wind.verdict);
  }

  $$('#wind-guesses button').forEach(button => {
    button.onclick = () => {
      wind.guess = button.dataset.guess;
      paintWind();
    };
  });
  $('#wind-test').onclick = () => {
    $('#airspeed').value = 12;
    $('#wing-shape').value = 'curved';
    wind.verdict = wind.guess === 'less' ? windText.right : windText.surprise;
    $('#attack').value = 22;
    paintWind();
  };
  $$('#wind-views button').forEach(button => {
    button.onclick = () => {
      $('#airspeed').value = 12;
      $('#wing-shape').value = 'curved';
      $('#attack').value = button.dataset.angle;
      paintWind();
    };
  });
  $('#attack').oninput = paintWind;
  for (const selector of ['#airspeed', '#wing-shape']) {
    $(selector).oninput = paintWind;
  }
  $('#wind-reset').onclick = () => {
    wind.guess = null;
    wind.verdict = null;
    $('#attack').value = 14;
    $('#airspeed').value = 12;
    $('#wing-shape').value = 'curved';
    $('#wind-options').open = false;
    paintWind();
  };

  const droneText = {
    hover: words('Hold the drone still', '让无人机悬停'),
    climb: words('Lift the drone higher', '让无人机上升'),
    yaw: words('Turn the nose in place', '原地转动机头'),
    forward: words('Nudge the drone forward', '让无人机前飞'),
    flat: words('All at hover speed', '都用悬停转速'),
    fast: words('Speed up all four', '四个都加速'),
    diagonal: words('Speed one diagonal, slow the other', '一组对角旋翼加速，另一组减速'),
    rear: words('Boost rear, slow front', '后侧加速，前侧减速'),
    next: words('Next maneuver →', '下一个动作 →'),
    course: words('Open the obstacle course →', '打开绕障挑战 →'),
    practice: words('Back to practice', '返回练习'),
    fromMap: words('Follow the nose triangle past the rocks. Check your height in 3D.', '跟着机头的小三角绕过岩石。在立体图里查看高度。'),
    fromPractice: words('Follow the triangle on the nose. Longer trails show a stronger push.', '看准机头的小三角。旋翼下的尾迹越长，推力越大。'),
    north: words('North ↑', '朝北 ↑'),
    east: words('East →', '朝东 →'),
    south: words('South ↓', '朝南 ↓'),
    west: words('West ←', '朝西 ←'),
    column: words('Column {n}', '第 {n} 列'),
    row: words('Row {n}', '第 {n} 行'),
    gateCount: words('{n} of 2 gates', '已过 {n} / 2 道门'),
    step: words('Move {n} of 4', '第 {n} / 4 个动作'),
    altitude: words('Height {m} m', '高度 {m} 米'),
    gateHeight: words('You reached the ring. Adjust your height to 2 m.', '已经飞到圆环处。把高度调到 2 米。'),
    wrongGate: words('That’s gate B. Pass through gate A first.', '这里是 B 门。先穿过 A 门。'),
    passedA: words('✓ Gate A! Head north first, then go east toward B.', '✓ 穿过 A 门！先向北飞，再往东飞向 B 门。'),
    passedB: words('★ Both gates cleared. You linked climb, turn, and forward flight.', '★ 两道门都通过了。上升、转向、前飞，一气呵成！'),
    startCourse: words('Start by climbing to the rings’ height of 2 m.', '先升到圆环所在的高度：2 米。'),
    rock: words('A rock blocks that square. Turn and take the open path.', '岩石挡住了这一步。转个方向，从空处绕过去。'),
    boundary: words('You reached the map edge. Turn back toward the gates.', '到达地图边缘了。掉头飞向圆环。'),
    ceiling: words('That is the top of this map. The gates are at 2 m.', '这里已到地图的最高处。圆环在 2 米高处。'),
    floor: words('You reached the ground level of this model.', '已经降到模型的地面高度。'),
    onGround: words('Climb off the ground before flying forward.', '先离地上升，再向前飞。'),
    moved: words('The drone advanced one square along its nose.', '无人机沿着机头方向前进了一格。'),
    up: words('All four sped up. Total thrust rose and the drone climbed.', '四个旋翼一起加速，总推力增加，无人机上升。'),
    down: words('All four slowed. The drone descended.', '四个旋翼一起减速，无人机下降。'),
    turned: words('Unequal twisting forces turned the nose.', '两组旋翼的扭转作用不再抵消，机头转了。'),
    noClimb: words('It stayed level. Try speeding up all four rotors.', '它停在原处。试试让四个旋翼一起加速。'),
    noHover: words('It climbed. Bring all four back to hover speed to balance weight.', '它上升了。把四个旋翼调回悬停转速，让推力与重力平衡。'),
    noTurn: words('It climbed. To turn in place, change the two diagonal pairs differently.', '它上升了。要原地转向，两组对角旋翼的转速得有区别。'),
    noForward: words('The thrust stayed straight up. Give the rear rotors more push than the front.', '推力仍然竖直向上。试着让后侧旋翼的推力大于前侧。'),
    gotHover: words('✓ Hover! Upward thrust matches weight, and the opposing twists balance.', '✓ 悬停成功！向上的推力等于重力，两组相反的扭转作用也抵消了。'),
    gotClimb: words('✓ Climb! All four push harder, so thrust is greater than weight.', '✓ 上升成功！四个旋翼都更用力，推力超过了重力。'),
    gotYaw: words('✓ One pair twisted harder, so the nose turned. That turn is yaw.', '✓ 一组旋翼的扭转作用更强，机头转了过来。这种转动叫作偏航。'),
    gotForward: words('✓ The rear lifts, the nose dips, and part of the thrust points forward.', '✓ 后侧抬高，机头压低，一部分推力就朝向前方。'),
    manualHeight: words('Upward thrust', '向上的推力'),
    manualWeight: words('Weight', '重力'),
    manualHover: words('The vertical forces nearly balance.', '竖直方向上的力接近平衡。'),
    manualRise: words('The extra upward force makes it rise.', '合力向上，无人机上升。'),
    manualFall: words('Weight wins, so it moves downward.', '重力更大，无人机下降。'),
    manualTilt: words('Uneven thrust tilts the body.', '推力不均，机身倾斜。'),
    manualYaw: words('The diagonal pairs twist the body.', '两组对角旋翼的扭转作用使机身偏航。'),
    massRight: words('You predicted it. The lighter drone starts upward faster.', '猜对了！质量较小的无人机起步时向上加速更快。'),
    massSurprise: words('Compare the bars. The lighter drone starts upward faster.', '看两根条形。质量较小的无人机起步时向上加速更快。')
  };

  // In the model, thrust is proportional to squared rotor speed.
  // Square-root mixing keeps total thrust constant when redistributing push.
  const hoverSpeed = 50;
  const weight = .6 * 9.81;
  const rpmMix = thrusts => thrusts.map(value => hoverSpeed * Math.sqrt(value));
  const mixes = {
    hover: rpmMix([1, 1, 1, 1]),
    climb: rpmMix([1.45, 1.45, 1.45, 1.45]),
    down: rpmMix([.62, .62, .62, .62]),
    left: rpmMix([1.37, .63, 1.37, .63]),
    right: rpmMix([.63, 1.37, .63, 1.37]),
    forward: rpmMix([.70, .70, 1.33, 1.33])
  };
  const maneuvers = [
    { title: droneText.hover, prompt: words('Hover means staying in one spot. Which speeds can hold it still?', '悬停就是停在空中。选哪组转速能让它停稳？'), choices: [['hover', droneText.flat], ['climb', droneText.fast]], good: droneText.gotHover, retry: droneText.noHover },
    { title: droneText.climb, prompt: words('Which speeds give an extra upward push without tilting the drone?', '哪组转速能增加向上的推力，同时让机身保持水平？'), choices: [['climb', droneText.fast], ['hover', droneText.flat]], good: droneText.gotClimb, retry: droneText.noClimb },
    { title: droneText.yaw, prompt: words('Two rotors spin each way. Can you make one diagonal pair twist harder?', '两组对角旋翼转向相反。怎样让其中一组的扭转作用更强？'), choices: [['climb', droneText.fast], ['left', droneText.diagonal]], good: droneText.gotYaw, retry: droneText.noTurn },
    { title: droneText.forward, prompt: words('To move forward, the nose needs to dip. Which end should push harder?', '要向前飞，机头得往下压。哪一侧的旋翼该更用力？'), choices: [['hover', droneText.flat], ['forward', droneText.rear]], good: droneText.gotForward, retry: droneText.noForward }
  ];
  const correctMix = ['hover', 'climb', 'left', 'forward'];
  const headings = [droneText.north, droneText.east, droneText.south, droneText.west];
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const rocks = [[2, 2], [2, 3], [3, 2]];
  const gates = [[1, 2], [4, 1]];
  const rotorOffsets = [[-24, -24], [24, -24], [24, 24], [-24, 24]];
  const bladeRim = range(0, 15).map(i => [16 * Math.cos(i * Math.PI / 8), 16 * Math.sin(i * Math.PI / 8)]);
  const rotorLabels = [
    words('Rotor 1 ↻ · front left', '1 号旋翼 ↻ · 左前'),
    words('Rotor 2 ↺ · front right', '2 号旋翼 ↺ · 右前'),
    words('Rotor 3 ↻ · rear right', '3 号旋翼 ↻ · 右后'),
    words('Rotor 4 ↺ · rear left', '4 号旋翼 ↺ · 左后')
  ];
  const startDrone = () => ({ x: 0, y: 2, z: 1, yaw: 1, turn: 1, gates: 0, pitch: 0, roll: 0 });
  const drone = {
    step: 0, choice: null, tested: false, course: false, unlocked: false,
    pose: startDrone(), speeds: [...mixes.hover], courseMessage: droneText.startCourse, manual: null
  };
  let displayedPose = { ...drone.pose };
  let poseFrame = 0;
  let renderedStep = -1;
  let renderedPracticeLanguage = '';
  let parkedPractice;

  function stylePose(value) {
    return `translate(${50 + value.x * 56}px, ${40 + value.y * 51}px)`;
  }

  function modelPoints(pose) {
    const yaw = pose.turn * Math.PI / 2;
    const pitch = pose.pitch * Math.PI / 180;
    const roll = pose.roll * Math.PI / 180;
    const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
    const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
    const cosRoll = Math.cos(roll), sinRoll = Math.sin(roll);
    const ground = groundX(pose);
    return (x, y, z = 0) => {
      const ry = y * cosPitch - z * sinPitch;
      const rz = y * sinPitch + z * cosPitch;
      const rx = x * cosRoll + rz * sinRoll;
      const height = rz * cosRoll - x * sinRoll;
      const gx = rx * cosYaw - ry * sinYaw;
      const gy = rx * sinYaw + ry * cosYaw;
      return [ground + 1.02 * gx + .25 * gy, 172 - pose.z * 43 + .48 * gy - .28 * gx - height].map(n => n.toFixed(1));
    };
  }

  function svgPolygon(points, fill, stroke = 'none') {
    return `<polygon points="${points.map(point => point.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}"/>`;
  }

  const groundX = pose => 120 + (drone.course ? (pose.x - 2) * 8 : pose.x * 26);

  function paint3D(pose) {
    const project = modelPoints(pose);
    const [cx, cy] = project(0, 0);
    $('#drone-projection').setAttribute('d', `M${groundX(pose)} 192L${cx} ${cy}`);
    $('#drone-shadow').setAttribute('cx', groundX(pose));
    $('#drone-shadow').setAttribute('rx', 53 - pose.z * 9);
    $('#drone-shadow').setAttribute('opacity', .62 - pose.z * .12);
    const pairs = rotorOffsets.map(([x, y], i) => ({ i, x, y, center: project(x * 1.75, y * 1.75) }));
    pairs.sort((a, b) => +a.center[1] - +b.center[1]);
    const arms = pairs.map(({ center: [x, y] }) => `<path d="M${cx} ${+cy + 4}L${x} ${+y + 4}" stroke="#102638" stroke-width="9"/><path d="M${cx} ${cy}L${x} ${y}" stroke="#9bcbc8" stroke-width="5"/>`).join('');
    const rotors = pairs.map(({ i, x, y, center: [px, py] }) => {
      const power = (drone.speeds[i] / hoverSpeed) ** 2;
      const top = bladeRim.map(([u, v]) => project(x * 1.75 + u, y * 1.75 + v, 3));
      const [hx, hy] = project(x * 1.75, y * 1.75, 5);
      return `<path d="M${px} ${+py + 3}v${Math.min(34, 17 * power)}" stroke="#b6eee4" stroke-opacity=".66" stroke-width="${Math.max(1, 2 * power)}" stroke-dasharray="3 4"/>`
        + svgPolygon(top, power > 1.1 ? '#b79e65' : '#39727e', power > 1.1 ? '#ffe0a8' : '#ace5dd')
        + `<circle cx="${hx}" cy="${hy}" r="3" fill="#f5efcf"/>`;
    }).join('');
    const bodyCorners = [[-12, -16], [12, -16], [16, 11], [6, 17], [-6, 17], [-16, 11]];
    const deck = svgPolygon(bodyCorners.map(([x, y]) => project(x, y, -3)), '#285264', '#7abbbe')
      + svgPolygon(bodyCorners.map(([x, y]) => project(x, y, 7)), '#c9e2d1', '#f5f7dd')
      + svgPolygon([project(0, -14, 8), project(8, 3, 8), project(-8, 3, 8)], '#c77250', '#87442e');
    $('#drone-model').innerHTML = arms + rotors + deck;
  }

  function animatePose() {
    cancelAnimationFrame(poseFrame);
    const to = { ...drone.pose };
    const from = displayedPose;
    const start = performance.now();
    const draw = now => {
      const fraction = reduceMotion.matches ? 1 : clamp((now - start) / 400, 0, 1);
      const ease = 1 - (1 - fraction) ** 3;
      displayedPose = { ...to };
      for (const key of ['x', 'z', 'turn', 'pitch', 'roll']) displayedPose[key] = from[key] + (to[key] - from[key]) * ease;
      paint3D(displayedPose);
      if (fraction < 1) poseFrame = requestAnimationFrame(draw);
    };
    draw(start);
  }

  $('#map-body').innerHTML = `<path d="M-24-24l48 48m0-48-48 48" stroke="#bce4d9" stroke-width="5" stroke-linecap="round"/>`
    + rotorOffsets.map(([x, y], index) => `<circle class="map-rotor" cx="${x}" cy="${y}" r="12" data-index="${index}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#cee9df"/>`).join('')
    + '<rect x="-12" y="-15" width="24" height="29" rx="7" fill="#d7e4c5" stroke="#faffdf"/><path d="m0-13 8 12H-8z" fill="#b35b3f"/>';

  function paintMap() {
    const pose = drone.pose;
    const cells = drone.course ? Array.from({ length: 20 }, (_, i) => {
      const x = i % 5, y = Math.floor(i / 5);
      return `<rect x="${26 + x * 56}" y="${18 + y * 51}" width="48" height="44" rx="8" fill="#224b60" fill-opacity=".87" stroke="#507981"/>`;
    }).join('') : '';
    const stones = drone.course ? rocks.map(([x, y]) => {
      return `<g transform="translate(${50 + x * 56} ${40 + y * 51})"><path d="M-19-11l9-8 24 3 7 26-11 7-25-3z" fill="#7c6258" stroke="#edbb91" stroke-width="1.5"/><path d="m-19-11 18 3 15-8M-1-8l-2 19 13 6" stroke="#e8b993" fill="none" stroke-opacity=".62"/></g>`;
    }).join('') : '';
    const rings = drone.course ? gates.map(([x, y], i) => {
      const done = i < pose.gates;
      const color = done ? '#a0ead4' : '#f7d397';
      return `<g transform="translate(${50 + x * 56} ${40 + y * 51})"><circle r="18" fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="2" stroke-dasharray="${done ? 'none' : '4 3'}"/><text y="8">${done ? '✓' : 'AB'[i]}</text></g>`;
    }).join('') : '<circle cx="162" cy="114" r="53" fill="#80d4ce" fill-opacity=".07" stroke="#93d8cd" stroke-opacity=".58" stroke-dasharray="4 6"/><circle cx="162" cy="114" r="78" fill="none" stroke="#93d8cd" stroke-opacity=".2"/>';
    $('#map-course').innerHTML = cells + stones + rings;
    $('#map-craft').style.transform = drone.course ? stylePose(pose) : `translate(${162 + pose.x * 47}px, ${114 + pose.y * 40}px)`;
    $('#map-body').style.transform = `rotate(${pose.turn * 90}deg) scale(${drone.course ? .53 : 1.18})`;
    $$('.map-rotor').forEach((element, i) => { element.dataset.hot = String(drone.speeds[i] > 53); });
  }

  function paintDrone() {
    paintMap();
    animatePose();
    put('#drone-heading', headings[drone.pose.yaw]);
    $('#drone-height').textContent = fmt(droneText.altitude, { m: drone.pose.z.toFixed(drone.pose.z % 1 === 0 ? 0 : 1) });
    put('#drone-caption', drone.course ? droneText.fromMap : droneText.fromPractice);
    $('#rotor-readings').innerHTML = drone.speeds.map((speed, i) => `<div><span aria-label="${L(rotorLabels[i])}" data-read-label>${i + 1} ${i % 2 ? '↺' : '↻'}</span><strong>${L(percent(Math.round(speed)))}</strong></div>`).join('');
    $('#drone-practice').hidden = drone.course;
    $('#course-controls').hidden = !drone.course;
    $('#rotor-options').hidden = !drone.unlocked || drone.course;
    $('#drone-mode').hidden = !drone.unlocked && !drone.course;
    put('#drone-mode', drone.course ? droneText.practice : droneText.course);
    if (drone.course) {
      const { x, y, gates: count } = drone.pose;
      $('#course-location').replaceChildren(...[
        fmt(droneText.column, { n: x + 1 }), fmt(droneText.row, { n: y + 1 }),
        fmt(droneText.gateCount, { n: count })
      ].map(text => {
        const label = document.createElement('span');
        label.textContent = text;
        return label;
      }));
      put('#course-feedback', drone.courseMessage);
      $$('#course-actions button').forEach(button => { button.disabled = count === 2; });
    } else {
      const step = maneuvers[drone.step];
      put('#drone-task', step.title);
      $('#drone-step').textContent = fmt(droneText.step, { n: drone.step + 1 });
      put('#drone-prompt', step.prompt);
      if (renderedStep !== drone.step || renderedPracticeLanguage !== Lab.lang) {
        choices('#drone-choices', step.choices, drone.choice, key => {
          drone.choice = key;
          drone.tested = false;
          drone.manual = null;
          drone.speeds = [...mixes[key]];
          drone.pose = practicePose();
          paintDrone();
        });
        renderedStep = drone.step;
        renderedPracticeLanguage = Lab.lang;
      }
      toggleButtons('#drone-choices', 'data-choice', drone.choice);
      const win = drone.tested && drone.choice === correctMix[drone.step];
      $('#drone-pulse').hidden = !drone.choice;
      $('#drone-feedback').hidden = !drone.tested;
      put('#drone-feedback', win ? step.good : step.retry);
      $('#drone-next').hidden = !win;
      put('#drone-next', drone.step === maneuvers.length - 1 ? droneText.course : droneText.next);
    }
    $$('#rotor-sliders input').forEach((slider, i) => {
      const speed = Math.round(drone.speeds[i]);
      slider.value = speed;
      slider.setAttribute('aria-valuetext', L(words(`${speed} percent`, `百分之 ${speed}`)));
      slider.previousElementSibling.querySelector('output').value = `${speed}%`;
      slider.previousElementSibling.querySelector('span').textContent = L(rotorLabels[i]);
    });
    $('#manual-result').hidden = !drone.manual;
    if (drone.manual) {
      put('#manual-thrust-label', droneText.manualHeight);
      put('#manual-thrust', newtons(drone.manual.vertical.toFixed(1)));
      put('#manual-weight-label', droneText.manualWeight);
      put('#manual-weight', newtons(weight.toFixed(1)));
      $('#manual-feedback').replaceChildren(...manualSummary().map(text => {
        const line = document.createElement('span');
        line.textContent = L(text);
        return line;
      }));
    }
  }

  const practicePose = () => ({ ...startDrone(), x: 0, y: 0 });

  function startPractice(step = 0) {
    drone.step = step;
    drone.choice = null;
    drone.tested = false;
    drone.manual = null;
    drone.speeds = [...mixes.hover];
    drone.pose = practicePose();
  }

  function resetCourse() {
    drone.pose = startDrone();
    drone.speeds = [...mixes.hover];
    drone.courseMessage = droneText.startCourse;
  }

  function setCourse(value) {
    if (value) {
      parkedPractice = { pose: drone.pose, speeds: drone.speeds };
      resetCourse();
    } else Object.assign(drone, parkedPractice);
    drone.course = value;
    paintDrone();
  }

  function stepCourse(key) {
    const pose = drone.pose;
    drone.speeds = [...mixes[key]];
    pose.pitch = 0;
    if (key === 'climb' || key === 'down') {
      const delta = key === 'climb' ? 1 : -1;
      const height = clamp(pose.z + delta, 0, 3);
      drone.courseMessage = height === pose.z ? (delta > 0 ? droneText.ceiling : droneText.floor)
        : delta > 0 ? droneText.up : droneText.down;
      pose.z = height;
    } else if (key === 'left' || key === 'right') {
      pose.turn += key === 'left' ? -1 : 1;
      pose.yaw = (pose.turn % 4 + 4) % 4;
      drone.courseMessage = droneText.turned;
    } else if (pose.z === 0) drone.courseMessage = droneText.onGround;
    else {
      const [dx, dy] = directions[pose.yaw];
      const x = pose.x + dx, y = pose.y + dy;
      if (x < 0 || x > 4 || y < 0 || y > 3) drone.courseMessage = droneText.boundary;
      else if (rocks.some(([rx, ry]) => rx === x && ry === y)) drone.courseMessage = droneText.rock;
      else {
        Object.assign(pose, { x, y, pitch: 12 });
        drone.courseMessage = droneText.moved;
      }
    }
    const gate = gates.findIndex(([x, y]) => x === pose.x && y === pose.y);
    if (gate >= pose.gates && drone.courseMessage !== droneText.rock && drone.courseMessage !== droneText.boundary) {
      if (gate > pose.gates) drone.courseMessage = droneText.wrongGate;
      else if (pose.z !== 2) drone.courseMessage = droneText.gateHeight;
      else {
        pose.gates++;
        drone.courseMessage = gate === 0 ? droneText.passedA : droneText.passedB;
      }
    }
    paintDrone();
  }

  function manualSummary() {
    const { vertical, pitch, roll, twist } = drone.manual;
    const compare = Math.abs(vertical - weight) < .22 ? droneText.manualHover
      : vertical > weight ? droneText.manualRise : droneText.manualFall;
    const details = [compare];
    if (Math.abs(pitch) + Math.abs(roll) > 3) details.push(droneText.manualTilt);
    if (Math.abs(twist) > .13) details.push(droneText.manualYaw);
    return details;
  }

  $('#rotor-sliders').innerHTML = rotorLabels.map((label, i) =>
    `<div><label class="flight-slider" for="rotor-${i}"><span></span><output for="rotor-${i}"></output></label><input id="rotor-${i}" type="range" min="0" max="100" step="1" value="50"></div>`).join('');
  $$('#rotor-sliders input').forEach((slider, i) => {
    slider.oninput = () => {
      drone.speeds[i] = +slider.value;
      drone.choice = null;
      drone.tested = false;
      drone.manual = null;
      drone.pose = practicePose();
      paintDrone();
    };
  });
  $('#manual-pulse').onclick = () => {
    const [fl, fr, rr, rl] = drone.speeds.map(speed => (speed / hoverSpeed) ** 2);
    const pitch = clamp((rr + rl - fl - fr) * 13, -28, 28);
    const roll = clamp((fr + rr - fl - rl) * 13, -28, 28);
    const twist = fl + rr - fr - rl;
    const vertical = (fl + fr + rr + rl) * weight / 4 * Math.cos(pitch * Math.PI / 180) * Math.cos(roll * Math.PI / 180);
    drone.manual = { vertical, pitch, roll, twist };
    drone.pose = {
      ...startDrone(), x: clamp(pitch / 24 + roll / 24, -.78, .78), y: clamp(-roll / 25, -.65, .65),
      z: clamp(1 + (vertical - weight) * .18, 0, 2.6), pitch, roll,
      turn: 1 - clamp(twist, -1, 1), yaw: (1 - Math.round(clamp(twist, -1, 1)) + 4) % 4
    };
    paintDrone();
  };
  $('#drone-pulse').onclick = () => {
    drone.tested = true;
    drone.unlocked = true;
    drone.manual = null;
    drone.pose = {
      ...practicePose(), x: drone.choice === 'forward' ? .8 : 0,
      z: drone.choice === 'climb' ? 2 : 1, turn: drone.choice === 'left' ? 0 : 1,
      yaw: drone.choice === 'left' ? 0 : 1, pitch: drone.choice === 'forward' ? 12 : 0
    };
    paintDrone();
  };
  $('#drone-next').onclick = () => {
    if (drone.step === maneuvers.length - 1) {
      setCourse(true);
      $('#course-actions button').focus();
    } else {
      startPractice(drone.step + 1);
      paintDrone();
      $('#drone-choices button').focus();
    }
  };
  $('#drone-reset').onclick = () => {
    $('#rotor-options').open = false;
    if (drone.course) resetCourse();
    else {
      drone.unlocked = false;
      startPractice();
    }
    paintDrone();
  };
  $('#drone-mode').onclick = () => setCourse(!drone.course);
  $$('#course-actions button').forEach(button => {
    button.onclick = () => {
      stepCourse(button.dataset.mix);
      if (drone.pose.gates === 2) $('#drone-reset').focus();
    };
  });
  startPractice();

  let massGuess = null;
  $$('#mass-choices button').forEach(button => {
    button.onclick = () => {
      massGuess = button.dataset.mass;
      toggleButtons('#mass-choices', 'data-mass', massGuess);
      $('#mass-test').hidden = false;
      $('#mass-result').hidden = true;
    };
  });
  $('#mass-test').onclick = () => {
    $('#mass-result').hidden = false;
    put('#mass-feedback', massGuess === '0.6' ? droneText.massRight : droneText.massSurprise);
  };
  $('#mass-reset').onclick = () => {
    massGuess = null;
    toggleButtons('#mass-choices', 'data-mass', null);
    $('#mass-test').hidden = true;
    $('#mass-result').hidden = true;
    $('#mass-choices button').focus();
  };

  const flyerText = {
    air: words('In air', '有空气'),
    space: words('Vacuum near Earth', '近地真空'),
    remove: words('Remove the air', '抽走空气'),
    restore: words('Bring back air', '恢复空气'),
    right: words('You called it.', '猜对了。'),
    surprise: words('Look at what happened to the arrows.', '看看力的箭头有什么变化。'),
    lift: words('Lift', '升力'),
    weight: words('Weight', '重力'),
    thrust: words('Thrust', '推力'),
    rotorThrust: words('Rotor thrust', '旋翼推力'),
    drag: words('Drag', '阻力'),
    buoyancy: words('Buoyancy', '浮力')
  };
  const forceArrows = {
    lift: { name: flyerText.lift, symbol: '↑', path: 'M180 81V24', color: '#9ce8db' },
    weight: { name: flyerText.weight, symbol: '↓', path: 'M180 156v57', color: '#f6c986' },
    thrust: { name: flyerText.thrust, symbol: '→', path: 'M235 119h78', color: '#9ce8db' },
    drag: { name: flyerText.drag, symbol: '←', path: 'M120 119H42', color: '#f6c986' },
    rotorThrust: { name: flyerText.rotorThrust, symbol: '↑', path: 'M180 77V23', color: '#9ce8db' },
    buoyancy: { name: flyerText.buoyancy, symbol: '↑', path: 'M180 66V17', color: '#9ce8db' },
    rocketThrust: { name: flyerText.thrust, symbol: '↑', path: 'M180 72V17', color: '#9ce8db' },
    rocketDrag: { name: flyerText.drag, symbol: '↓', path: 'M218 144v38', color: '#f6c986' }
  };
  const flyers = [
    {
      key: 'plane', name: words('Airplane', '飞机'), forces: ['lift', 'weight', 'thrust', 'drag'],
      story: words('Wings make lift as the plane moves through air. Engines push it forward against drag, the air’s resistance.', '飞机穿过空气时，机翼产生升力。发动机提供向前的推力，克服空气阻力。'),
      vacuum: words('The wings lose lift. Ordinary jet engines also need air to run.', '机翼失去了升力。普通喷气发动机也需要空气才能工作。'),
      art: '<path d="M152 117l-24-43 13-1 58 42m-65 0-26-24-8 2 9 29" fill="#9dd0cc" stroke="#d6f3df"/><path d="M101 119q45-13 121-9 26 2 39 9-9 11-41 11H137z" fill="#f4efd6" stroke="#faffea" stroke-width="2"/><path d="M165 122 113 160l14 3 75-34" fill="#b9d8cd" stroke="#edffe4"/><path d="M225 111l16 2 9 6-16-2z" fill="#355d72"/><path d="M123 122h97" stroke="#a95843" stroke-width="2" stroke-dasharray="3 5"/>'
    },
    {
      key: 'helicopter', name: words('Helicopter', '直升机'), forces: ['rotorThrust', 'weight'],
      story: words('A main rotor’s spinning blades are wings. In a hover, rotor thrust balances weight.', '主旋翼的叶片像旋转的机翼。悬停时，向上的推力与重力平衡。'),
      vacuum: words('The blades have no air to push down. Upward rotor thrust drops away.', '没有空气可向下推，旋翼就失去了向上的推力。'),
      art: '<path d="m151 117-56-13-10-15-6 3 5 20 69 19" fill="#97cfc8" stroke="#d6f4e1"/><circle cx="85" cy="101" r="12" fill="none" stroke="#d7efcf" stroke-opacity=".75"/><path d="M145 128q2-28 35-26 43-2 53 26-3 14-29 16h-37q-20 0-22-16z" fill="#f2d29a" stroke="#ffe7ac" stroke-width="2"/><path d="M185 106q30 0 42 19h-39z" fill="#426c7b"/><path d="M178 104V87m-63 0h125m-76 57-4 10m54-10 4 10m-68 1h78" fill="none" stroke="#dfefdc" stroke-width="4" stroke-linecap="round"/>'
    },
    {
      key: 'drone', name: words('Quadcopter', '四旋翼无人机'), forces: ['rotorThrust', 'weight'],
      story: words('Four rotors share the work. Change their speeds together to rise, or tilt to move.', '四个旋翼一起出力。同时加速可以上升，倾斜机身可以横向移动。'),
      vacuum: words('All four rotors lose thrust. They need air to push down.', '四个旋翼都失去了推力。它们要靠向下推空气来飞。'),
      art: '<path d="m113 105 67 30 68-30m-128 33 60-18 65 18" fill="none" stroke="#99c9c6" stroke-width="7" stroke-linecap="round"/><circle cx="112" cy="104" r="17" fill="#5b939a" stroke="#b4eddc"/><circle cx="247" cy="104" r="17" fill="#5b939a" stroke="#b4eddc"/><circle cx="122" cy="137" r="19" fill="#5b939a" stroke="#b4eddc"/><circle cx="236" cy="137" r="19" fill="#5b939a" stroke="#b4eddc"/><path d="M158 115h44l10 12-12 13h-40l-12-13z" fill="#d7e8c9" stroke="#effde0"/><path d="m180 120 8 11h-16z" fill="#b16046"/>'
    },
    {
      key: 'balloon', name: words('Hot-air balloon', '热气球'), forces: ['buoyancy', 'weight'],
      story: words('Hot air is less dense than cooler air. Buoyancy is the surrounding air’s upward push. The balloon rises when buoyancy beats its total weight.', '热空气的密度比冷空气小。周围空气向上的托力叫作浮力。浮力大于气球的总重力时，气球就会上升。'),
      vacuum: words('Without surrounding air, there’s no upward buoyancy to hold the balloon.', '周围没有空气，就没有向上的浮力托住气球。'),
      art: '<path d="M162 140c-16-24-36-33-33-58 3-22 23-34 51-34s49 12 51 34c3 25-17 34-33 58z" fill="#e1a97f" stroke="#ffe7aa" stroke-width="2"/><path d="M169 140c-12-23-21-36-20-57 1-18 13-34 31-35-9 6-13 24-12 43 1 19 4 33 8 49zm15 0c5-20 7-34 7-49 1-21-3-37-11-43 19 1 30 18 31 35 1 21-6 36-20 57z" fill="#fff0b3"/><path d="m166 138 6 15m22-15-6 15" stroke="#fae7bf" stroke-width="2"/><rect x="169" y="152" width="22" height="12" rx="3" fill="#a16c4e" stroke="#f4cea3"/>'
    },
    {
      key: 'rocket', name: words('Rocket', '火箭'), forces: ['rocketThrust', 'weight', 'rocketDrag'],
      story: words('A rocket throws exhaust down. The exhaust pushes back up. Its propellants travel with it.', '火箭向下喷出高速燃气，燃气给火箭向上的反作用力。火箭自带推进剂。'),
      vacuum: words('Thrust stays! The rocket pushes out its own exhaust and works in a vacuum.', '推力还在！火箭喷出自身携带的推进剂产生的燃气，在真空中也能工作。'),
      art: '<path d="M171 152q-5 18 9 43 13-26 8-43z" fill="#f2b57d"/><path d="M176 153q-2 16 4 27 6-15 4-27z" fill="#fff0ad"/><path d="M163 131l-12 20 17-2m29-18 12 20-17-2" fill="#d99374" stroke="#ffd2a5"/><path d="M164 144v-40q1-25 16-42 15 17 16 42v40l-7 9h-18z" fill="#d8e6da" stroke="#f8ffe4" stroke-width="2"/><path d="M169 89q4-17 11-27 7 10 11 27z" fill="#bb644c"/><circle cx="180" cy="104" r="6" fill="#3e7084" stroke="#b6d9d7"/>'
    },
    {
      key: 'bird', name: words('Gliding bird', '滑翔的鸟'), forces: ['lift', 'weight', 'drag'],
      story: words('A gliding bird spreads its wings to make lift. As it loses height, it can keep moving forward.', '滑翔的鸟张开翅膀产生升力。缓缓降低高度时，它能继续向前滑翔。'),
      vacuum: words('Even a feathered wing needs air. In the vacuum, both lift and drag disappear.', '鸟的翅膀也需要空气。到了真空里，升力和阻力都消失了。'),
      art: '<path class="bird-wing" d="M178 119q-33-44-87-47l-34 9 40 10 44 31 30 8zm5 0q30-44 84-47l34 9-41 10-43 31-30 8z" fill="#d8bd88" stroke="#fff1c5" stroke-width="2"/><path d="M176 113l-16 31 16-4 4 16 4-16 16 4-15-31 2-10-7-9-7 9z" fill="#e9d4a1" stroke="#fff2cc"/><path d="m176 102 4-8 4 8" fill="#db8c5b"/>'
    }
  ];
  const skyLines = '<path d="M0 178q32-13 57-5 34-20 68 1m93-89q23-14 55-3 30-16 76 2M10 61q45-22 94-5m175 151q33-7 71-1" fill="none" stroke="#96cec9" stroke-opacity=".3" stroke-width="2"/><path d="M33 218Q170 197 327 219" fill="none" stroke="#84b9b8" stroke-opacity=".25"/>';
  const stars = '<path d="M32 46h9m-4-4v9m277 74h11m-5-5v10M86 174h7m-3-3v7m182-116h9m-4-4v9" fill="none" stroke="#d0dfdd" stroke-opacity=".8"/><circle cx="66" cy="112" r="1.3" fill="#d0dfdd"/><circle cx="267" cy="193" r="1.4" fill="#d0dfdd"/><circle cx="200" cy="49" r="1.1" fill="#d0dfdd"/>';
  const flyerState = { key: 'plane', guess: null, vacuum: false, explored: false };
  let flyerLanguage = '';

  function paintFlyers() {
    const flyer = flyers.find(item => item.key === flyerState.key);
    if (flyerLanguage !== Lab.lang) {
      choices('#flyer-choices', flyers.map(item => [item.key, item.name]), flyer.key, key => {
        Object.assign(flyerState, { key, guess: null, vacuum: false });
        paintFlyers();
        $('#vacuum-guesses button').focus();
      });
      flyerLanguage = Lab.lang;
    }
    toggleButtons('#flyer-choices', 'data-choice', flyer.key);
    toggleButtons('#vacuum-guesses', 'data-vacuum', flyerState.guess);
    $$('#vacuum-guesses button').forEach(button => { button.disabled = flyerState.vacuum; });
    put('#flyer-name', flyer.name);
    put('#flyer-medium', flyerState.vacuum ? flyerText.space : flyerText.air);
    put('#flyer-story', flyer.story);
    $('#flyer-story').hidden = !flyerState.vacuum;
    put('#vacuum-toggle', flyerState.vacuum ? flyerText.restore : flyerText.remove);
    $('#vacuum-toggle').hidden = !flyerState.guess;
    $('#flyer-options').hidden = !flyerState.explored;
    $('#vacuum-feedback').hidden = !flyerState.vacuum;
    if (flyerState.vacuum) {
      const correct = (flyerState.guess === 'yes') === (flyer.key === 'rocket');
      put('#vacuum-verdict', correct ? flyerText.right : flyerText.surprise);
      put('#vacuum-reason', flyer.vacuum);
    }
    $('.flyer-screen').classList.toggle('is-space', flyerState.vacuum);
    $('#flyer-setting').innerHTML = flyerState.vacuum ? stars : skyLines;
    const motion = !flyerState.vacuum || flyer.key === 'rocket';
    $('#flyer-object').innerHTML = `<g${motion ? ' class="flyer-motion"' : ''}>${flyer.art}</g>`;
    const activeForces = flyerState.vacuum
      ? flyer.forces.filter(force => force === 'weight' || force === 'rocketThrust') : flyer.forces;
    $('#flyer-forces').innerHTML = activeForces.map(force => {
      const arrow = forceArrows[force];
      let path = arrow.path;
      if (flyer.key === 'balloon' && force === 'weight') path = 'M180 173v43';
      if (flyer.key === 'rocket' && force === 'weight') path = 'M180 195v24';
      if (flyer.key === 'bird' && force === 'lift') path = 'M180 87l10 -63';
      if (flyer.key === 'bird' && force === 'drag') path = 'M127 132l-74 -13';
      return `<path class="flyer-vector" d="${path}" stroke="${arrow.color}"/>`;
    }).join('');
    $('#flyer-key').innerHTML = activeForces.map(force => {
      const { name, symbol } = forceArrows[force];
      const direction = flyer.key === 'bird' && symbol === '↑' ? '↗' : flyer.key === 'bird' && symbol === '←' ? '↖' : symbol;
      return `<div><span class="force-symbol" data-read-label aria-label="${L(forceDirections[direction])}">${direction}</span><strong>${L(name)}</strong></div>`;
    }).join('');
  }

  $$('#vacuum-guesses button').forEach(button => {
    button.onclick = () => { flyerState.guess = button.dataset.vacuum; paintFlyers(); };
  });
  $('#vacuum-toggle').onclick = () => {
    flyerState.vacuum = !flyerState.vacuum;
    flyerState.explored = true;
    if (!flyerState.vacuum) flyerState.guess = null;
    paintFlyers();
    if (!flyerState.vacuum) $('#vacuum-guesses button').focus();
  };
  $('#flyer-reset').onclick = () => {
    Object.assign(flyerState, { key: 'plane', guess: null, vacuum: false, explored: false });
    $('#flyer-options').open = false;
    paintFlyers();
  };

  const forceDirections = {
    '↑': words('Up', '向上'), '↓': words('Down', '向下'),
    '→': words('Right', '向右'), '←': words('Left', '向左'),
    '↗': words('Up and right', '斜向右上'), '↖': words('Up and left', '斜向左上')
  };
  const publicDomain = words('Public domain', '公有领域');
  const timelineMatch = words('✓ You got it!', '✓ 猜对了！');
  const timelineReveal = words('Here’s what happened.', '真实情况是这样的。');
  const milestones = [
    {
      year: '1903', date: words('December 17, 1903 · North Carolina, USA', '1903 年 12 月 17 日 · 美国北卡罗来纳州'),
      title: words('The Wright brothers get off the ground', '莱特兄弟的第一次动力飞行'),
      question: words('How long did the first flight last?', '第一次飞行持续了多久？'),
      guesses: [words('12 seconds', '12 秒'), words('About a minute', '约 1 分钟')],
      correct: 0,
      story: words('Orville Wright flew for 12 seconds. He covered about 37 meters, roughly two bowling lanes.', '奥维尔·莱特飞了 12 秒，飞行距离约 37 米，相当于两条保龄球球道。'),
      image: 'wright.jpg', size: [960, 622], caption: words('The first flight of the Wright Flyer. Wilbur runs alongside.', '“飞行者一号”首次飞行，威尔伯在机旁跑动。'),
      alt: words('A biplane lifts above the sand as Wilbur Wright runs beside it.', '一架双翼机飞离沙地，威尔伯·莱特在旁边跑动。'),
      credit: words('John T. Daniels · Wikimedia Commons', '约翰·T·丹尼尔斯 · 维基共享资源'), license: publicDomain,
      commons: 'https://commons.wikimedia.org/wiki/File:First_flight2.jpg',
      source: 'https://airandspace.si.edu/collection-objects/wright-1903-flyer/nasm_A19610048000', sourceName: words('Smithsonian · The Wright Flyer ↗', '史密森尼 · 飞行者一号 ↗')
    },
    {
      year: '1909', date: words('September 21, 1909 · Oakland, USA', '1909 年 9 月 21 日 · 美国奥克兰'),
      title: words('Feng Ru flies his own design', '冯如驾驶自己设计的飞机'),
      question: words('Which came first for Feng Ru?', '对冯如来说，哪件事先发生？'),
      guesses: [words('Return to China', '回到中国'), words('Test his biplane', '试飞双翼机')],
      correct: 1,
      story: words('The engineer from Guangdong built and flew a biplane in California. He later continued his aviation work in China.', '来自广东的冯如在加州造出双翼飞机，并亲自试飞。后来，他回到中国继续发展航空事业。'),
      image: 'feng.jpg', size: [459, 600], caption: words('A portrait of Feng Ru from 1909.', '1909 年刊登的冯如肖像。'),
      alt: words('A black-and-white portrait of Feng Ru.', '冯如的黑白肖像。'),
      credit: words('Unknown photographer · Wikimedia Commons', '摄影者不详 · 维基共享资源'), license: publicDomain,
      commons: 'https://commons.wikimedia.org/wiki/File:Feng_Ru.jpg',
      source: 'https://www.xinhuanet.com/english/2019-10/05/c_138450167.htm', sourceName: words('Xinhua · Feng Ru’s first airplane ↗', '新华社 · 冯如一号 ↗')
    },
    {
      year: '1952', date: words('May 2, 1952 · United Kingdom', '1952 年 5 月 2 日 · 英国'),
      title: words('The Comet opens the jet age', '“彗星”号开启喷气客运时代'),
      question: words('Was the first commercial jet built for 36 or 180 passengers?', '第一款喷气客机能搭载 36 人，还是 180 人？'),
      guesses: [words('36 passengers', '36 名乘客'), words('180 passengers', '180 名乘客')],
      correct: 0,
      story: words('The Comet carried up to 36 passengers. It was the first jet airliner in commercial service.', '“彗星”号最多搭载 36 名乘客。它是首款投入商业运营的喷气客机。'),
      image: 'comet.jpg', size: [1300, 704], caption: words('The first Comet prototype, photographed at Hatfield in 1949.', '1949 年在哈特菲尔德拍摄的首架“彗星”号原型机。'),
      alt: words('A black-and-white side view of the Comet prototype on the ground.', '地面上一架“彗星”号原型机的黑白侧面照。'),
      credit: words('British official photographer / IWM · Wikimedia Commons', '英国官方摄影师／帝国战争博物馆 · 维基共享资源'), license: publicDomain,
      commons: 'https://commons.wikimedia.org/wiki/File:Dh_Comet.jpg',
      source: 'https://www.rafmuseum.org.uk/our-collection/supporting-research/archive-exhibitions/comet-enters-service/', sourceName: words('RAF Museum · Comet enters service ↗', '英国皇家空军博物馆 · “彗星”号投入运营 ↗')
    },
    {
      year: '2017', date: words('May 5, 2017 · Shanghai, China', '2017 年 5 月 5 日 · 中国上海'),
      title: words('The C919 takes off', 'C919 首飞'),
      question: words('When could passengers first buy a ticket to fly on a C919?', '乘客在哪一年首次坐上了 C919 的商业航班？'),
      guesses: [words('2017', '2017 年'), words('2023', '2023 年')],
      correct: 1,
      story: words('The C919 first flew in Shanghai in 2017. Its first commercial flight took passengers from Shanghai to Beijing on May 28, 2023.', 'C919 于 2017 年在上海首飞。2023 年 5 月 28 日，它从上海飞往北京，完成了首次商业载客飞行。'),
      image: 'c919.jpg', size: [960, 540], caption: words('A China Eastern C919 at the 2024 Singapore Airshow.', '2024 年新加坡航展上的中国东方航空 C919。'),
      alt: words('A China Eastern C919 at the Singapore Airshow.', '新加坡航展上的中国东方航空 C919 客机。'),
      credit: words('S5A-0043 · Wikimedia Commons', 'S5A-0043 · 维基共享资源'), license: words('CC BY-SA 4.0', 'CC BY-SA 4.0'),
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      commons: 'https://commons.wikimedia.org/wiki/File:%28SGP-Singapore%29_China_Eastern_Airlines_Comac_C919-100ER_B-919A_%40_Singapore_Airshow_2024-02-25_%281%29.jpg',
      source: 'https://english.comac.cc/news/latest/202305/28/t20230528_7363001.shtml', sourceName: words('COMAC · First commercial C919 flight ↗', '中国商飞 · C919 商业首航 ↗')
    }
  ];
  let year = milestones[0].year;
  const timelineAnswers = new Map();
  let timelineReady = false;
  let timelineQuestion = '';
  function paintTimeline() {
    if (!timelineReady) {
      choices('#timeline-years', milestones.map(event => [event.year, words(event.year, event.year)]), year, key => {
        year = key;
        paintTimeline();
      });
      timelineReady = true;
    }
    const event = milestones.find(item => item.year === year);
    toggleButtons('#timeline-years', 'data-choice', year);
    for (const key of ['date', 'title', 'question', 'story', 'caption']) put('#timeline-' + key, event[key]);
    if (timelineQuestion !== year + Lab.lang) {
      choices('#timeline-guesses', event.guesses.map((label, i) => [i, label]), timelineAnswers.get(year), index => {
        timelineAnswers.set(year, index);
        paintTimeline();
      });
      timelineQuestion = year + Lab.lang;
    }
    const guess = timelineAnswers.get(year);
    toggleButtons('#timeline-guesses', 'data-choice', guess);
    $('#timeline-answer').hidden = guess == null;
    put('#timeline-verdict', guess === event.correct ? timelineMatch : timelineReveal);
    const image = $('#timeline-photo');
    const url = 'flight/' + event.image;
    if (image.getAttribute('src') !== url) image.setAttribute('src', url);
    [image.width, image.height] = event.size;
    image.alt = L(event.alt);
    $('#timeline-credit').href = event.commons;
    put('#timeline-credit', event.credit);
    const license = $('#timeline-license');
    if (event.licenseUrl) {
      const link = document.createElement('a');
      link.href = event.licenseUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = L(event.license);
      license.replaceChildren(' · ', link);
    } else license.textContent = ' · ' + L(event.license);
    $('#timeline-source').href = event.source;
    put('#timeline-source', event.sourceName);
  }

  const quiz = [
    {
      q: words('What two observations explain the same wing lift?', '哪两种现象能解释同一个机翼升力？'),
      options: [words('Pressure differs across the wing, and the air turns down.', '机翼上下有气压差，气流向下偏转。'), words('Weight disappears, and the air stops moving.', '重力消失，空气停止流动。'), words('Both air parcels must reach the trailing edge together.', '上下两团空气必须同时到达机翼后缘。')],
      answer: 0,
      explain: words('Pressure pushes on the wing. Together, wing and air exert opposite forces on each other.', '气压对机翼施力。机翼使气流向下偏转，空气也向上推机翼。')
    },
    {
      q: words('Lift suddenly drops as you tilt the wing up farther. What happened?', '继续增大迎角，升力却突然下降。发生了什么？'),
      options: [words('The wing stalled as airflow separated.', '气流分离，机翼失速。'), words('The air automatically sped up.', '气流自动加速。'), words('Gravity got stronger inside the tunnel.', '风洞里的重力变大了。')],
      answer: 0,
      explain: words('At a large angle, flow can peel away from the wing. Lift drops and drag rises.', '迎角过大时，气流可能脱离翼面，升力下降，阻力增大。')
    },
    {
      q: words('A plane flies straight and level at a steady speed. Which forces balance?', '飞机水平匀速直线飞行时，哪些力相互平衡？'),
      options: [words('Lift with weight, and thrust with drag.', '升力与重力平衡，推力与阻力平衡。'), words('Lift with thrust, and weight with drag.', '升力与推力平衡，重力与阻力平衡。'), words('The plane has no forces on it.', '飞机不受任何力。')],
      answer: 0,
      explain: words('Lift and weight balance vertically. Thrust and drag balance along the flight path.', '在竖直方向，升力与重力平衡。在飞行方向，推力与阻力平衡。')
    },
    {
      q: words('What starts a level, hovering drone climbing straight up?', '怎样让水平悬停的无人机开始竖直上升？'),
      options: [words('Speed up all four rotors equally.', '同时把四个旋翼加速同样多。'), words('Speed up only the front rotors.', '只加快前侧的旋翼。'), words('Slow down all four rotors equally.', '同时把四个旋翼减速同样多。')],
      answer: 0,
      explain: words('All four push harder. Upward thrust exceeds weight, and the drone accelerates up.', '四个旋翼一起增加推力。向上的推力超过重力，无人机向上加速。')
    },
    {
      q: words('How can a drone turn its nose in place?', '四旋翼无人机怎样原地转动机头？'),
      options: [words('Speed up one diagonal pair and slow the other.', '加快一组对角旋翼，减慢另一组。'), words('Set all four to the same speed.', '把四个旋翼设为相同转速。'), words('Give the back more thrust than the front.', '让后侧推力大于前侧。')],
      answer: 0,
      explain: words('The diagonal pairs spin in opposite directions. Unequal twisting forces turn the body.', '两组对角旋翼的转向相反。扭转作用不平衡时，机身会转动。')
    },
    {
      q: words('Why can a hot-air balloon rise on a calm day?', '为什么没有风时，热气球也能升空？'),
      options: [words('Buoyancy exceeds the total weight of the balloon and its contents.', '浮力超过气球和内部物体的总重力。'), words('A burner acts like a rocket engine.', '燃烧器像火箭发动机一样提供推力。'), words('The ground pushes air upward into its basket.', '地面把空气向上推入吊篮。')],
      answer: 0,
      explain: words('Outside air pushes upward. Hotter air inside has less mass per liter than cooler air.', '周围空气提供浮力。相同体积的空气，温度较高时质量较小。')
    },
    {
      q: words('Which can still create thrust in a vacuum?', '谁在真空中还能产生推力？'),
      options: [words('A rocket firing its engine.', '发动机正在工作的火箭。'), words('A helicopter hovering.', '正在悬停的直升机。'), words('A quadcopter climbing.', '正在上升的四旋翼无人机。')],
      answer: 0,
      explain: words('A rocket carries propellants. It pushes out its own exhaust even without surrounding air.', '火箭自带推进剂。即使周围没有空气，它也能喷出燃气产生推力。')
    },
    {
      q: words('Which flight belongs in 1909?', '哪一次飞行发生在 1909 年？'),
      options: [words('Feng Ru tested his biplane in California.', '冯如在加州试飞自己的双翼机。'), words('The C919 took its first flight in Shanghai.', 'C919 在上海首飞。'), words('The Comet began commercial jet service.', '“彗星”号开始运营商业航班。')],
      answer: 0,
      explain: words('Feng Ru flew his design in 1909. Comet service began in 1952. The C919 first flew in 2017.', '冯如在 1909 年试飞。“彗星”号于 1952 年投入运营。C919 于 2017 年首飞。')
    }
  ];

  const a11yText = [
    ['#wind-instruments', words('Wind tunnel readings', '风洞读数')],
    ['#lift', words('Lift', '升力')], ['#drag', words('Drag', '阻力')],
    ['#timeline-years', words('Flight milestones', '飞行里程碑')]
  ];
  const navLabels = [
    ['.lab-voice', words('Read-aloud voice', '朗读声音')],
    ['.lab-theme', Lab.UI.theme]
  ];
  const pageTitle = words('How Things Fly: Wings, Rotors and Drones', '飞行器是怎样飞起来的');
  const footerText = words('Physics enrichment', '物理 · 课外拓展');
  const paperFallback = words('Fly a paper airplane with NASA ↗', '跟 NASA 一起试飞纸飞机 ↗');
  const description = words('Tilt a wing, find its stall, and pilot a quadcopter.', '调整机翼迎角，观察失速，再驾驶四旋翼无人机。');
  const formatPair = (pair, values) => words(...['en', 'zh'].map(lang => Object.entries(values).reduce(
    (text, [key, value]) => text.replace('{' + key + '}', value), pair[lang]
  )));
  const quizText = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...range(1, quiz.length).map(n => formatPair(Lab.UI.q, { n, t: quiz.length })),
    ...range(0, quiz.length).map(s => formatPair(Lab.UI.done, { s, t: quiz.length })),
    ...quiz.map(({ options, answer }) => words(Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh))
  ];

  function registerNarration() {
    const staticCopy = $$('[data-zh]').filter(node => !node.closest('.lab-vpanel')).map(node =>
      words(node.dataset.en ?? node.textContent.trim(), node.dataset.zh));
    const dynamic = [
      ...Object.values(windText), ...Object.values(droneText), ...Object.values(flyerText),
      ...Object.values(forceDirections), ...maneuvers.map(step => step.prompt), ...rotorLabels,
      ...[...a11yText, ...navLabels].map(([, pair]) => pair), ...quizControls, footerText, paperFallback,
      timelineMatch, timelineReveal,
      ...flyers.flatMap(flyer => [flyer.name, flyer.story, flyer.vacuum]),
      ...milestones.flatMap(event => [words(event.year, event.year), event.date, event.title, event.story,
        event.question, ...event.guesses, event.caption, event.alt, event.credit, event.license, event.sourceName])
    ].filter(pair => !pair.en.includes('{'));
    Lab.readAll(() => bilingualRows([...staticCopy, ...dynamic]));
    if (!Lab.collectAll) return;
    Lab.registerPool(bilingualRows(quizText));
    Lab.registerPool(() => {
      const angles = range(0, 24);
      const speeds = range(6, 20);
      const forceValues = new Set(range(0, Math.round(weight * 40)).map(value => (value / 10).toFixed(1)));
      for (const shape of Object.values(wingShapes)) {
        for (const angle of angles) {
          for (const speed of speeds) {
            const { lift, drag } = windForce(angle, speed, shape);
            forceValues.add(lift.toFixed(1));
            forceValues.add(drag.toFixed(1));
          }
        }
      }
      return bilingualRows([
        ...angles.map(degrees), ...speeds.map(velocity), ...Array.from(forceValues, newtons), ...range(0, 100).map(percent),
        ...range(0, 30).map(n => formatPair(droneText.altitude, { m: n % 10 ? (n / 10).toFixed(1) : n / 10 })),
        ...range(1, 5).map(n => formatPair(droneText.column, { n })),
        ...range(1, 4).map(n => formatPair(droneText.row, { n })),
        ...range(1, 4).map(n => formatPair(droneText.step, { n })),
        ...range(0, 2).map(n => formatPair(droneText.gateCount, { n }))
      ]);
    });
  }

  const readTargets = [
    'h2', 'h3', 'p:not([data-read-split])', 'figcaption', 'summary', 'a', 'button', 'option', 'output', 'label > span',
    '.screen-labels span', '.flight-instruments span', '.flight-instruments strong', '[data-read-label]', '.rotor-readings strong',
    '.mass-figure div > span:first-child', '#course-location span', '.manual-forces span', '#manual-feedback span',
    '#vacuum-feedback span', '#timeline-answer span', '#timeline-license', '#quiz .qtext small', '#quiz .feedback', '#quiz .explain'
  ].join(',');
  const readText = node => node.matches('[data-read-label]') ? node.getAttribute('aria-label') :
    Lab.mixText ? Lab.mixText(node, Lab.lang) : node.textContent.trim();
  function listen(section) {
    const parts = $$(readTargets, $('#' + section)).filter(node => {
      if (!node.getClientRects().length || node.matches('[data-listen]')) return false;
      const closed = node.closest('details:not([open])');
      if (closed && node !== closed.querySelector('summary')) return false;
      return !node.parentElement.closest(readTargets);
    }).map(readText).filter(Boolean);
    if (section === 'check') {
      const question = $('#quiz .qtext').cloneNode(true);
      question.querySelector('small')?.remove();
      parts.splice(question.querySelector('[data-noread]') ? 1 : 2, 0, readText(question));
    }
    const sayNext = index => {
      if (index < parts.length) Lab.speak(parts[index], { lang: Lab.lang, onend: ok => { if (ok) sayNext(index + 1); } });
    };
    sayNext(0);
  }

  function quizFocus(event) {
    const target = event.target.closest('.opt, .qnext');
    if (!target) return;
    const focus = $(target.matches('.opt') ? '#quiz .feedback' : '#quiz .qtext');
    focus.tabIndex = -1;
    focus.focus();
  }

  Lab.ready(() => {
    const footer = $('.lab-footer > p');
    if (footer) {
      footer.dataset.en = footerText.en;
      footer.dataset.zh = footerText.zh;
    }
    registerNarration();
    const quizHost = $('#quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    quizHost.addEventListener('click', quizFocus);
    const feedback = $('.feedback', quizHost);
    const updateQuizTone = () => {
      if (feedback.textContent) feedback.dataset.correct = String(feedback.textContent === L(Lab.UI.right));
    };
    new MutationObserver(updateQuizTone).observe(feedback, { childList: true });
    $$('[data-listen]').forEach(button => { button.onclick = () => listen(button.dataset.listen); });
    const screen = $('.wind-screen');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => screen.classList.toggle('is-visible', entry.isIntersecting));
      observer.observe(screen);
    } else screen.classList.add('is-visible');
  });

  Lab.onLang(() => {
    a11yText.forEach(([selector, label]) => { $(selector)?.setAttribute('aria-label', L(label)); });
    for (const [selector, label] of navLabels) {
      const button = $(selector);
      if (!button) continue;
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    if (!Lab.topic) document.title = L(pageTitle) + ' · ' + L(Lab.UI.home);
    $('meta[name="description"]').content = L(description);
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L(footerText);
    const paper = $('#paper-link');
    const paperPublished = Lab.subject?.topics.some(topic => topic.id === 'paper-airplanes');
    const paperPending = /(^|\.)shanchuan\.org$/.test(location.hostname) && !paperPublished;
    if (paperPending) {
      paper.removeAttribute('data-lab-link');
      paper.href = paper.dataset.publishedFallback;
      paper.textContent = L(paperFallback);
    }
    paintWind();
    paintDrone();
    paintFlyers();
    paintTimeline();
    if (!$('#mass-result').hidden) put('#mass-feedback', massGuess === '0.6' ? droneText.massRight : droneText.massSurprise);
  });
})();
