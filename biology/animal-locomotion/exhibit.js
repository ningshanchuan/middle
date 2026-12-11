(() => {
  'use strict';

  const bilingual = (en, zh) => ({ en, zh });
  const copy = {
    play: bilingual('Play catch', '播放接球'),
    pause: bilingual('Pause catch', '暂停接球'),
    resume: bilingual('Resume catch', '继续接球演示'),
    nextPose: bilingual('Next catch pose', '下一幅接球姿势'),
    signalPlay: bilingual('Play the sequence', '播放全过程'),
    signalPause: bilingual('Pause the sequence', '暂停播放'),
    signalResume: bilingual('Resume the sequence', '继续播放'),
    signalReplay: bilingual('Replay the sequence', '重播全过程'),
    waiting: bilingual('The ball falls', '球下落'),
    braking: bilingual('The arm gives a little', '前臂稍稍下沉'),
    lifting: bilingual('Flexors lift the forearm', '屈肌抬起前臂'),
    holding: bilingual('The arm holds the ball', '手臂托住球'),
    resetting: bilingual('The catch starts again', '回到接球前的姿势'),
    bend: bilingual('Biceps pulls through its tendon', '肱二头肌通过肌腱拉动前臂'),
    extend: bilingual('Triceps pulls through its tendon', '肱三头肌通过肌腱拉动前臂'),
    manual: bilingual('Manual control', '手动控制'),
    level: bilingual('Level forearm', '前臂水平'),
    all: bilingual('Select a numbered label to highlight a structure.', '点选编号标签，突出显示对应的结构。'),
    bones: bilingual('The upper arm contains the humerus. The radius and ulna run side by side here. With the palm up, the radius is on the thumb side.', '肱骨位于上臂。图中桡骨和尺骨并排。掌心朝上时，桡骨在拇指一侧。'),
    joint: bilingual('The elbow is where the arm bones meet. It works like a hinge during a bend.', '上臂骨和前臂骨在肘关节相接。屈伸时，肘关节像铰链一样转动。'),
    biceps: bilingual('The biceps sits at the front of the upper arm. It helps bend the elbow.', '肱二头肌在上臂前侧，能帮助屈肘。'),
    triceps: bilingual('The triceps sits at the back of the upper arm. It helps straighten the elbow.', '肱三头肌在上臂后侧，能帮助伸肘。'),
    tendons: bilingual('Tendons are tough bands that connect muscles to bones. They pass the pull on to the bones.', '肌腱是坚韧的带状组织，连接肌肉和骨。它们把肌肉的拉力传给骨。'),
    gripPlay: bilingual('Show one grip', '演示一次抓握'),
    gripPause: bilingual('Pause the grip', '暂停抓握演示'),
    gripClose: bilingual('Close the finger', '弯曲手指'),
    gripRelease: bilingual('Open the finger', '伸开手指'),
    gripOpen: bilingual('The model finger is open.', '模型手指张开。'),
    gripTurning: bilingual('Cable pull turns both hinges.', '拉索带动两个关节转动。'),
    gripClosed: bilingual('The fingertip wraps around the ball.', '指尖弯到球的另一侧。'),
    previewTitle: bilingual('Make an Elbow Move', '透视手臂运动')
  };

  const signalSteps = [
    {
      title: bilingual('A command leaves the brain', '脑发出运动指令'),
      note: bilingual('A command travels from the brain to the spinal cord. Motor neurons are nerve cells that carry signals from there to the flexors.', '运动指令由脑传到脊髓。运动神经元是一类神经细胞，把信号从脊髓传到屈肌。')
    },
    {
      title: bilingual('Muscle pull reaches bone', '肌腱把拉力传给骨'),
      note: bilingual('Motor signals make the fibers in the muscle pull. The biceps tendon passes this pull to the radius.', '运动信号使肌肉里的纤维出力。肱二头肌的肌腱把拉力传给桡骨。')
    },
    {
      title: bilingual('The forearm turns about the elbow', '前臂绕肘关节转动'),
      note: bilingual('The forearm starts to rise when the flexors turn it more strongly than gravity pulls it down. The bones turn at the elbow.', '屈肌使前臂向上转，重力使它向下转。屈肌的力矩更大时，静止的前臂就会绕肘抬起。')
    },
    {
      title: bilingual('Sensors send information back', '感受器传回信息'),
      note: bilingual('Sensory neurons carry information back about muscle length and tendon pull. This feedback keeps arriving as you move and helps guide each adjustment.', '感觉神经元传回肌肉长度和肌腱受力的信息。这些信息叫感觉反馈。它们在整个动作中不断传回，帮助调节运动。')
    }
  ];

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(bilingual('Which bone is in the upper arm?', '哪块骨位于上臂？'),
      [bilingual('Radius', '桡骨'), bilingual('Humerus', '肱骨'), bilingual('Ulna', '尺骨')], 1,
      bilingual('The humerus is in the upper arm. The radius and ulna are in the forearm.', '肱骨位于上臂，桡骨和尺骨位于前臂。')),
    question(bilingual('What passes the biceps’ pull to the radius?', '什么结构把肱二头肌的拉力传给桡骨？'),
      [bilingual('The elbow joint', '肘关节'), bilingual('A motor neuron', '运动神经元'), bilingual('A tendon', '肌腱')], 2,
      bilingual('A tendon links muscle and bone. The elbow joint is where the bones meet and move.', '肌腱连接肌肉和骨。肘关节是骨相接并发生相对运动的地方。')),
    question(bilingual('Keep your upper arm still and curl a ball toward your shoulder. What happens at the elbow?', '上臂不动，把球抬向肩膀。肘关节做什么运动？'),
      [bilingual('Flexion, helped by the biceps', '屈肘，有肱二头肌参与'), bilingual('Extension, helped by the triceps', '伸肘，有肱三头肌参与'), bilingual('There is no movement at the elbow', '肘关节没有运动')], 0,
      bilingual('Flexion bends the elbow. The biceps is one of the muscles that pulls the forearm toward the upper arm.', '屈肘就是弯曲肘关节。肱二头肌等屈肌把前臂拉向上臂。')),
    question(bilingual('How can the same joint bend and straighten?', '同一个肘关节怎样既能屈又能伸？'),
      [bilingual('The biceps pulls to bend and pushes to straighten', '屈肘时肱二头肌拉骨，伸肘时它推骨'), bilingual('The biceps and triceps can pull in opposite turning directions', '肱二头肌和肱三头肌的拉力可使前臂朝相反方向转动'), bilingual('A tendon contracts to reverse the motion', '肌腱收缩，使前臂反向转动')], 1,
      bilingual('Muscles pull. The biceps helps bend the elbow and the triceps helps straighten it.', '肌肉收缩时产生拉力。肱二头肌帮助屈肘，肱三头肌帮助伸肘。')),
    question(bilingual('A 4 N ball moves from 10 cm to 30 cm from the elbow. The forearm stays level. What triples?', '前臂保持水平。把重力为 4 牛的球从离肘 10 厘米移到 30 厘米，什么变成三倍？'),
      [bilingual('The ball’s weight', '球受到的重力'), bilingual('The ball’s turning effect at the elbow', '球的重力对肘的力矩'), bilingual('The length of the forearm', '前臂的长度')], 1,
      bilingual('The weight stays 4 N. Its distance triples, so its torque rises from 0.40 to 1.20 N·m.', '球的重力仍为 4 牛。力臂变成三倍，力矩也从 0.40 牛·米增到 1.20 牛·米。')),
    question(bilingual('Which path carries a command for a voluntary bend?', '主动屈肘时，哪条路径传递运动指令？'),
      [bilingual('Brain → spinal cord → motor neuron → muscle', '脑 → 脊髓 → 运动神经元 → 肌肉'), bilingual('Muscle → tendon → motor neuron → bone', '肌肉 → 肌腱 → 运动神经元 → 骨'), bilingual('Elbow joint → bone → brain → tendon', '肘关节 → 骨 → 脑 → 肌腱')], 0,
      bilingual('The brain sends a command through the spinal cord. Motor neurons activate skeletal muscle fibers.', '脑通过脊髓传递运动指令，运动神经元再把信号传给骨骼肌纤维。')),
    question(bilingual('How can you sense your elbow’s position with your eyes closed?', '闭眼时，你怎样感觉到肘关节的位置？'),
      [bilingual('The humerus measures light', '肱骨能感受光线'), bilingual('Tendons push the arm uphill', '肌腱把手臂向上推'), bilingual('Sensory signals report stretch and tension', '感觉信号传回肌肉伸展和肌腱受力的信息')], 2,
      bilingual('The brain uses feedback from muscles and tendons to sense limb position and movement.', '脑利用肌肉和肌腱传回的信息感知肢体的位置和运动。')),
    question(bilingual('The ball lands and the forearm dips a little. What can the flexors do during that dip?', '球刚落下，前臂稍稍下沉。这时屈肌能起什么作用？'),
      [bilingual('Keep pulling and slow the dip', '继续拉住前臂，减缓下沉'), bilingual('Push the forearm down through their tendons', '通过肌腱向下推前臂'), bilingual('Always relax fully as the elbow straightens', '只要肘伸开，就一定会完全放松')], 0,
      bilingual('A loaded muscle can lengthen while it pulls. That pull can brake a movement.', '肌肉承受负荷时可以一边被拉长，一边继续出力，从而减缓运动。'))
  ];

  const { $, $$, L } = Lab;
  const radians = Math.PI / 180;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (start, end, fraction) => start + (end - start) * fraction;
  const progress = (t, start, end) => clamp((t - start) / (end - start), 0, 1);
  const smooth = t => t * t * (3 - 2 * t);
  const renderedText = new WeakMap();
  const put = (el, value) => {
    if (renderedText.get(el) === value) return;
    renderedText.set(el, value);
    el.textContent = value;
  };
  const centimeters = value => bilingual(`${value} cm`, `${value} 厘米`);
  const newtons = value => bilingual(`${value} N`, `${value} 牛`);
  const torques = value => bilingual(`${value.toFixed(2)} N·m`, `${value.toFixed(2)} 牛·米`);
  const angles = value => bilingual(`${value} degrees`, `${value} 度`);
  const steps = value => bilingual(`Step ${value} of 4`, `第 ${value} 步，共 4 步`);
  const percentages = value => bilingual(`${value} percent`, `百分之 ${value}`);
  const minDistance = 10;
  const maxDistance = 30;
  const ballUnits = 7.15;
  const ballPosition = distance => distance * ballUnits;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const catchPoses = [0.18, 0.41, 0.57, 0.74];

  const W = 550;
  const H = 400;
  const pivot = { x: 204, y: 227 };
  const stage = $('#armStage');
  const canvas = $('#armCanvas');
  const ctx = canvas.getContext('2d');
  const handle = $('#ballHandle');
  const angleInput = $('#armAngle');
  const armDistanceInput = $('#armDistance');
  const leverDistanceInput = $('#leverDistance');
  const weightInput = $('#ballWeight');
  const toggle = $('#catchToggle');
  const partButtons = $$('[data-part]');
  const signalButtons = $$('[data-step]');
  const backToLever = $('#backToLever');
  let previewTitle = null;

  let distance = maxDistance;
  let weight = 4;
  let angle = 90;
  let part = 'all';
  let manualPhase = 'manual';
  let activeMuscle = '';
  let scene = { scale: 1, x: 0, y: 0, dpr: 1 };
  let catchPlaying = !motion.matches;
  let inDemo = true;
  let catchPose = 2;
  let catchTime = motion.matches ? catchPoses[catchPose] : 0;
  let armVisible = false;
  let armFrame = 0;
  let lastFrame = null;
  let transition = null;
  let drag = null;

  function demoPose(t) {
    const reach = smooth(progress(t, 0.04, 0.31));
    const dip = smooth(progress(t, 0.33, 0.46));
    const curl = smooth(progress(t, 0.46, 0.68));
    const reset = smooth(progress(t, 0.82, 1));
    const phase = t < .33 ? 'waiting' : t < .46 ? 'braking' : t < .68 ? 'lifting' : t < .84 ? 'holding' : 'resetting';
    return { angle: 91 + 5 * reach - 17 * dip + 33 * curl - 21 * reset, phase,
      loadFall: progress(t, 0.06, 0.33) ** 2, loadAlpha: 1 - smooth(progress(t, 0.83, 0.96)),
      pull: 0.16 + 0.51 * dip + 0.26 * curl - 0.74 * reset,
      motor: t < 0.21 ? progress(t, 0.015, 0.20) : t >= 0.45 && t < 0.64 ? progress(t, 0.45, 0.64) : -1,
      feedback: t > 0.33 && t < 0.55 ? progress(t, 0.33, 0.55) : -1 };
  }

  function bone(path, alpha, color = '#cde7df') {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#f2fff0';
    ctx.lineWidth = 1.15;
    ctx.fill(path);
    ctx.stroke(path);
    ctx.restore();
  }

  const silhouette = new Path2D('M141 51 Q165 36 197 44 Q227 49 241 75 Q258 103 249 137 Q238 174 240 212 Q244 239 221 252 Q199 265 180 251 Q160 244 152 216 Q139 184 135 150 Q125 102 129 76 Z');
  const humerus = new Path2D('M179 68 Q175 57 188 52 Q206 48 213 63 Q215 76 205 84 Q203 104 204 131 L210 204 Q213 220 218 226 Q220 239 208 244 Q187 249 186 233 Q187 223 193 213 L188 125 Q187 97 180 87 Q174 80 179 68 Z');
  const forearm = new Path2D('M-25 -18 Q-11 -33 14 -30 Q43 -31 66 -22 Q121 -13 178 -15 L198 -22 Q218 -30 239 -25 Q252 -22 251 -15 Q251 -10 241 -8 Q260 -7 257 0 Q254 8 235 8 Q247 14 237 18 Q226 22 193 14 L169 16 Q108 15 55 27 Q17 34 -11 26 Q-30 16 -25 -18 Z');
  const radius = new Path2D('M23 -10 Q31 -18 43 -16 Q64 -11 99 -10 L162 -11 Q177 -16 188 -12 Q195 -6 188 0 Q179 4 169 1 L102 0 Q63 0 36 -5 Q25 1 23 -10 Z');
  const ulna = new Path2D('M-20 3 Q-13 -6 -6 1 Q1 11 16 13 Q45 17 96 9 L168 5 Q182 3 187 9 Q188 16 173 15 L94 17 Q39 28 3 24 Q-17 22 -20 3 Z');
  const handBones = new Path2D('M188 -6 Q198 -11 204 -6 L229 -17 L230 -14 L207 -1 L234 -4 L234 0 L207 4 L226 10 L225 13 L201 8 Q189 13 188 5 Z');

  function stroke(points, color, width, dash = []) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function disk(x, y, radius, color, outline, lineWidth = 1) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    if (color) { ctx.fillStyle = color; ctx.fill(); }
    if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }

  function arrow(start, end, color, width = 2.2) {
    const direction = Math.atan2(end.y - start.y, end.x - start.x);
    const wing = turn => ({ x: end.x - 8 * Math.cos(direction + turn), y: end.y - 8 * Math.sin(direction + turn) });
    stroke([start, end], color, width);
    stroke([wing(-0.5), end, wing(0.5)], color, width);
  }

  function muscle(x, y, end, girth, bulge, colors, opacity) {
    const length = Math.hypot(end.x - x, end.y - y);
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(end.y - y, end.x - x) - Math.PI / 2);
    const gradient = ctx.createLinearGradient(-girth, 0, girth, 0);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.54, colors[1]);
    gradient.addColorStop(1, colors[2]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(bulge - girth, length * .22, -girth, length * .65, 0, length);
    ctx.bezierCurveTo(girth + bulge, length * .70, girth + bulge, length * .30, 0, 0);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#ffebe22d';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.clip();
    for (let fiber = -3; fiber <= 3; fiber++) {
      const offset = fiber * girth / 3.7;
      ctx.beginPath();
      ctx.moveTo(offset * .22, 5);
      ctx.bezierCurveTo(bulge * .65 + offset, length * .34, offset, length * .62, offset * .07, length - 4);
      ctx.strokeStyle = fiber % 2 ? '#ffeddb55' : '#402d444d';
      ctx.lineWidth = fiber % 2 ? 1.1 : 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function tendon(from, control, to, effort, opacity, selected) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.quadraticCurveTo(control.x, control.y, to.x, to.y);
    ctx.strokeStyle = '#1b3940';
    ctx.lineCap = 'round';
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.strokeStyle = selected || effort > .5 ? '#fff4c5' : '#d4e4cf';
    ctx.lineWidth = 4 + 3 * effort;
    ctx.stroke();
    disk(to.x, to.y, 3.5, '#ecf4d4');
    if (effort > .5) {
      const vector = { x: from.x - to.x, y: from.y - to.y };
      const length = Math.hypot(vector.x, vector.y);
      arrow({ x: to.x + .18 * vector.x + 8, y: to.y + .18 * vector.y },
        { x: to.x + .18 * vector.x + 8 + 23 * vector.x / length, y: to.y + .18 * vector.y + 23 * vector.y / length }, '#fff4c5');
    }
    ctx.restore();
  }

  function landmark(number, tip, end, key, color) {
    const selected = part === key;
    stroke([tip, end], selected ? '#fff6d3' : '#88abad', selected ? 1.7 : 1.1);
    disk(tip.x, tip.y, 2.6, color);
    const badgeRadius = Math.max(11.4, 10 / scene.scale);
    disk(end.x, end.y, badgeRadius, selected ? '#fff2cf' : '#102e3b', color, (selected ? 2 : 1.2) / scene.scale);
    // The key below the canvas is also the accessible label for each marker.
    ctx.fillStyle = selected ? '#102e3b' : '#ecfffa';
    ctx.font = `700 ${Math.max(15, 14 / scene.scale)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(number, end.x, end.y);
  }

  function drawBall(x, y, alpha, trail) {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (trail) {
      for (let i = 4; i >= 1; i--) disk(x, y - i * 21, 11 - i, `rgba(255,199,113,${.16 - i * .025})`);
    }
    const halo = ctx.createRadialGradient(x, y, 8, x, y, 54);
    halo.addColorStop(0, '#ffb35352');
    halo.addColorStop(1, '#ffb35300');
    disk(x, y, 54, halo);
    const light = ctx.createRadialGradient(x - 7, y - 8, 1, x, y, 22);
    light.addColorStop(0, '#fff4c6');
    light.addColorStop(.45, '#ffd184');
    light.addColorStop(1, '#c7732e');
    disk(x, y, 19.5, light, '#ffe0a2', 1.3);
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 18.5, -.45, 0, 2 * Math.PI);
    ctx.strokeStyle = '#9250218c';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  }

  function renderArm(manualMotor = -1) {
    const demo = inDemo ? demoPose(catchTime) : null;
    const shownAngle = demo ? demo.angle : angle;
    const turn = (90 - shownAngle) * radians;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    const point = (x, y) => ({ x: pivot.x + c * x - s * y, y: pivot.y + s * x + c * y });
    const radialEnd = point(43, -9);
    const ulnarEnd = point(-14, 9);
    const tilt = progress(shownAngle, 40, 120);
    const loadShare = weight * distance * c / 180;
    const heldPull = activeMuscle === 'biceps' ? .66 + .27 * loadShare : .18 + .44 * loadShare;
    const musclePull = demo ? demo.pull * (.82 + .18 * loadShare) : heldPull;
    const tricepsPull = !demo && activeMuscle === 'triceps' ? .9 : .16;
    const bicepsEnd = { x: 226 + 2 * tilt, y: 198 - 42 * tilt };
    const tricepsEnd = { x: 164 + 3 * tilt, y: 181 + 27 * tilt };
    const on = (...keys) => part === 'all' || keys.includes(part);
    const loadPoint = point(ballPosition(distance), -17);
    const landingTurn = -6 * radians;
    const landingX = pivot.x + Math.cos(landingTurn) * ballPosition(distance) + Math.sin(landingTurn) * 17;
    const ball = { x: demo && demo.loadFall < 1 ? landingX : loadPoint.x, y: mix(51, loadPoint.y - 22, demo?.loadFall ?? 1) };
    const feedback = demo?.feedback ?? -1;
    const motor = demo?.motor ?? manualMotor;

    if (ctx) {
      const { scale, x, y, dpr } = scene;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      // The faint arc traces the path of a point near the wrist around the elbow.
      ctx.beginPath();
      ctx.arc(pivot.x, pivot.y, 217, -.57, .91);
      ctx.strokeStyle = '#8bbcb978';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([2, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      for (const theta of [-.52, 0, .87]) {
        stroke([214, 223].map(r => ({ x: pivot.x + r * Math.cos(theta), y: pivot.y + r * Math.sin(theta) })), '#8bbcb980', 1.2);
      }
      stroke([{ x: 76, y: pivot.y }, { x: 474, y: pivot.y }], '#8bbcb933', 1, [3, 6]);

      ctx.fillStyle = '#91d6c52b';
      ctx.strokeStyle = '#a1e7d37d';
      ctx.lineWidth = 1.5;
      ctx.fill(silhouette);
      ctx.stroke(silhouette);
      ctx.save();
      ctx.translate(pivot.x, pivot.y);
      ctx.rotate(turn);
      ctx.fill(forearm);
      ctx.stroke(forearm);
      bone(ulna, on('bones', 'joint') ? .86 : .38, '#a8d3cd');
      bone(radius, on('bones', 'joint') ? .92 : .4);
      bone(handBones, on('bones') ? .65 : .3);
      ctx.restore();
      bone(humerus, on('bones', 'joint') ? .8 : .34);

      muscle(159, 79, tricepsEnd, 20 + 6 * tricepsPull, -8, ['#704263', '#d78ca8', '#985878'], on('triceps') ? .9 : .32);
      muscle(211, 82, bicepsEnd, 20 + 7 * tilt, 10, ['#a54c57', '#ffb596', '#cd6d67'], on('biceps') ? .99 : .34);
      tendon(tricepsEnd, { x: 168, y: 218 }, ulnarEnd, tricepsPull, on('triceps', 'tendons') ? .94 : .28, part === 'tendons');
      tendon(bicepsEnd, { x: 240, y: 208 - 16 * tilt }, radialEnd, musclePull, on('biceps', 'tendons') ? .98 : .28, part === 'tendons');

      const start = { x: 117, y: 76 };
      const junction = { x: 119, y: 145 };
      const muscleTip = !demo && activeMuscle === 'triceps' ? { x: 157, y: 159 } : { x: 215, y: 142 };
      const nerveColor = '#a6f1ce';
      const visibleNerve = part === 'all' || motor >= 0 || feedback >= 0;
      if (visibleNerve) stroke([start, junction, muscleTip], '#a6f1ce75', 1.5, [3, 5]);
      if (motor >= 0 || feedback >= 0) {
        const pulse = motor >= 0 ? motor : 1 - feedback;
        const leg = pulse < .42 ? [start, junction, pulse / .42] : [junction, muscleTip, (pulse - .42) / .58];
        const [from, to, fraction] = leg;
        const px = mix(from.x, to.x, fraction);
        const py = mix(from.y, to.y, fraction);
        disk(px, py, 10, null, motor >= 0 ? '#a6f1ce6b' : '#ffcc858f');
        disk(px, py, 4.5, motor >= 0 ? nerveColor : '#ffcc85');
      }

      disk(pivot.x, pivot.y, part === 'joint' ? 17 : 13, '#aaf7dd20', '#a6f1ce', 1.65);
      disk(pivot.x, pivot.y, 4, '#d3ffe9');
      const boneTip = point(118, 6);
      const tendonTip = { x: mix(tricepsEnd.x, ulnarEnd.x, .45), y: mix(tricepsEnd.y, ulnarEnd.y, .65) };
      landmark('1', boneTip, point(112, 46), 'bones', '#cee8dc');
      landmark('2', { x: pivot.x - 6, y: pivot.y + 10 }, { x: 154, y: 277 }, 'joint', '#a6f1ce');
      landmark('3', { x: 231, y: 122 }, { x: 278, y: 105 }, 'biceps', '#ffbc9d');
      landmark('4', { x: 150, y: 136 }, { x: 83, y: 167 }, 'triceps', '#f5adda');
      landmark('5', tendonTip, { x: 91, y: 232 }, 'tendons', '#fae6ae');

      if (demo && catchTime > .325 && catchTime < .49) {
        const ripple = progress(catchTime, .325, .49);
        disk(ball.x, ball.y + 13, 22 + 40 * ripple, null, `rgba(255,201,120,${.55 * (1 - ripple)})`, 2);
      }
      const resting = !demo || demo.loadFall === 1;
      if (resting && distance < 28) {
        stroke([{ x: ball.x, y: ball.y + 19 }, loadPoint], '#ffd18aa6', 1.2, [2, 3]);
      }
      drawBall(ball.x, ball.y, demo?.loadAlpha ?? 1, !!demo && demo.loadFall < 1 && catchTime > .13);
      if (!demo && manualPhase === 'level') {
        arrow({ x: ball.x, y: ball.y + 8 }, { x: ball.x, y: ball.y + 35 + weight * 4 }, '#ffd18a');
      }
    }

    const displayed = Math.round(shownAngle);
    if (+angleInput.value !== displayed) angleInput.value = displayed;
    const angleText = L(angles(displayed));
    if (angleInput.getAttribute('aria-valuetext') !== angleText) angleInput.setAttribute('aria-valuetext', angleText);
    put($('#angleValue'), `${displayed}°`);
    put($('#armPhase'), L(copy[demo?.phase ?? manualPhase]));
    handle.style.left = `${scene.x + ball.x * scene.scale}px`;
    handle.style.top = `${scene.y + ball.y * scene.scale}px`;
    handle.hidden = !ctx;
  }

  function resizeArm() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = Math.min(width / W, height / H);
    scene = { scale, x: (width - W * scale) / 2, y: (height - H * scale) / 2, dpr };
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    renderArm();
  }

  function armTick(now) {
    armFrame = 0;
    if (catchPlaying && armVisible && !document.hidden) {
      catchTime = (catchTime + (lastFrame === null ? 0 : Math.min(now - lastFrame, 45) / 5100)) % 1;
      lastFrame = now;
    }
    let motor = -1;
    if (transition) {
      const t = progress(now, transition.start, transition.start + 660);
      angle = mix(transition.from, transition.to, smooth(progress(t, .17, 1)));
      if (t < .34) motor = t / .34;
      if (t === 1) transition = null;
    }
    renderArm(motor);
    queueArm();
  }

  function queueArm() {
    if (!armFrame && ((catchPlaying && armVisible && !document.hidden) || transition)) armFrame = requestAnimationFrame(armTick);
  }

  function updateTransport() {
    put(toggle, L(motion.matches ? copy.nextPose : catchPlaying ? copy.pause : inDemo ? copy.resume : copy.play));
    $('#bend').setAttribute('aria-pressed', String(manualPhase === 'bend' && !inDemo));
    $('#extend').setAttribute('aria-pressed', String(manualPhase === 'extend' && !inDemo));
  }

  function enterManual() {
    if (inDemo) angle = demoPose(catchTime).angle;
    catchPlaying = false;
    inDemo = false;
    lastFrame = null;
    transition = null;
  }

  function runCatch(restart) {
    transition = null;
    if (motion.matches) {
      catchPose = restart || !inDemo ? 0 : (catchPose + 1) % catchPoses.length;
      catchTime = catchPoses[catchPose];
    } else if (restart || !inDemo) {
      catchTime = 0;
    }
    inDemo = true;
    catchPlaying = !motion.matches;
    lastFrame = null;
    updateTransport();
    renderArm();
    queueArm();
  }

  function moveArm(target, phase, muscleName = '') {
    enterManual();
    manualPhase = phase;
    activeMuscle = muscleName;
    if (!motion.matches && Math.abs(angle - target) > .1 && muscleName) {
      transition = { from: angle, to: target, start: performance.now() };
      queueArm();
    } else {
      angle = target;
    }
    updateTransport();
    renderArm();
  }

  function updateLoad() {
    const nearTorque = weight * minDistance / 100;
    const farTorque = weight * distance / 100;
    const distanceText = L(centimeters(distance));
    const weightText = L(newtons(weight));
    armDistanceInput.value = leverDistanceInput.value = distance;
    handle.setAttribute('aria-valuenow', distance);
    for (const control of [handle, armDistanceInput, leverDistanceInput]) control.setAttribute('aria-valuetext', distanceText);
    weightInput.setAttribute('aria-valuetext', weightText);
    for (const id of ['armDistanceValue', 'leverDistanceValue', 'farDistance']) put($(`#${id}`), distanceText);
    put($('#nearDistance'), L(centimeters(minDistance)));
    put($('#weightValue'), weightText);
    put($('#nearTorque'), L(torques(nearTorque)));
    put($('#farTorque'), L(torques(farTorque)));
    $('#trialRig').style.setProperty('--load-span', `${2.3 * distance}%`);
    for (const rig of $$('.rig')) rig.style.setProperty('--arrow-size', `${27 + 5 * weight}px`);
    $('#nearMeter').style.transform = `scaleX(${nearTorque / 1.8})`;
    $('#farMeter').style.transform = `scaleX(${farTorque / 1.8})`;
    renderArm();
  }

  function changeDistance(value, pause) {
    if (pause) {
      enterManual();
      manualPhase = 'manual';
      activeMuscle = '';
      updateTransport();
    }
    distance = clamp(value, minDistance, maxDistance);
    updateLoad();
  }

  handle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    changeDistance(distance, true);
    const turn = (90 - angle) * radians;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, distance, c: Math.cos(turn), s: Math.sin(turn) };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const projected = (event.clientX - drag.x) * drag.c + (event.clientY - drag.y) * drag.s;
    changeDistance(Math.round(drag.distance + projected / (scene.scale * ballUnits)), false);
  });
  handle.addEventListener('lostpointercapture', () => { drag = null; });
  handle.addEventListener('keydown', event => {
    const target = { ArrowLeft: distance - 1, ArrowDown: distance - 1, ArrowRight: distance + 1, ArrowUp: distance + 1, Home: minDistance, End: maxDistance }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    changeDistance(target, true);
  });
  handle.addEventListener('focus', () => {
    if (handle.matches(':focus-visible') && catchPlaying) {
      catchPlaying = false;
      lastFrame = null;
      if (catchTime >= .84) { catchTime = catchPoses[3]; renderArm(); }
      updateTransport();
    }
  });

  toggle.addEventListener('click', () => {
    if (!catchPlaying) { runCatch(false); return; }
    catchPlaying = false;
    lastFrame = null;
    updateTransport();
  });
  $('#catchReplay').addEventListener('click', () => runCatch(true));
  $('#bend').addEventListener('click', () => moveArm(116, 'bend', 'biceps'));
  $('#extend').addEventListener('click', () => moveArm(43, 'extend', 'triceps'));
  angleInput.addEventListener('input', () => moveArm(+angleInput.value, 'manual'));
  angleInput.addEventListener('focus', () => {
    if (!catchPlaying) return;
    catchPlaying = false;
    lastFrame = null;
    updateTransport();
  });
  armDistanceInput.addEventListener('input', () => changeDistance(+armDistanceInput.value, true));
  leverDistanceInput.addEventListener('input', () => changeDistance(+leverDistanceInput.value, true));
  weightInput.addEventListener('input', () => { weight = +weightInput.value; updateLoad(); });
  $('#showHorizontal').addEventListener('click', () => {
    moveArm(90, 'level');
    backToLever.hidden = false;
    stage.tabIndex = -1;
    stage.focus({ preventScroll: true });
    $('#catch-lab').scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
  });
  backToLever.addEventListener('click', event => {
    event.preventDefault();
    const button = $('#showHorizontal');
    button.scrollIntoView({ block: 'center', behavior: motion.matches ? 'instant' : 'smooth' });
    button.focus({ preventScroll: true });
    backToLever.hidden = true;
  });

  function updatePart() {
    for (const button of partButtons) button.setAttribute('aria-pressed', String(button.dataset.part === part));
    put($('#partNote'), L(copy[part]));
    renderArm();
  }
  for (const button of partButtons) button.addEventListener('click', () => {
    part = part === button.dataset.part ? 'all' : button.dataset.part;
    updatePart();
  });

  const signalFigure = $('.signal-figure');
  const signalToggle = $('#signalToggle');
  const signalInput = $('#signalTime');
  let signalStep = 0;
  let signalTimer = 0;
  let signalPlayed = false;
  let signalPaused = false;

  function renderSignal() {
    const step = signalSteps[signalStep];
    const playing = Boolean(signalTimer);
    signalFigure.dataset.playing = String(playing);
    signalFigure.dataset.signalPhase = String(signalStep);
    signalFigure.dataset.return = String(signalStep === 3);
    signalInput.value = signalStep;
    signalInput.setAttribute('aria-valuetext', L(step.title));
    for (const button of signalButtons) button.setAttribute('aria-pressed', String(+button.dataset.step === signalStep));
    put($('#signalTitle'), L(step.title));
    put($('#signalNote'), L(step.note));
    put($('#signalCount'), `${signalStep + 1} / 4`);
    put(signalToggle, L(playing ? copy.signalPause : signalPaused ? copy.signalResume : signalPlayed && signalStep === 3 ? copy.signalReplay : copy.signalPlay));
  }

  function chooseStep(step, paused = false) {
    clearTimeout(signalTimer);
    signalTimer = 0;
    signalStep = step;
    signalPlayed = true;
    signalPaused = paused;
    renderSignal();
  }

  function playSignal(step = 0) {
    signalPlayed = true;
    signalPaused = false;
    signalStep = step;
    signalTimer = window.setTimeout(() => {
      if (step === signalSteps.length - 1) chooseStep(step);
      else playSignal(step + 1);
    }, 2100);
    renderSignal();
  }

  for (const button of signalButtons) button.addEventListener('click', () => chooseStep(+button.dataset.step));
  signalInput.addEventListener('input', () => chooseStep(+signalInput.value));
  signalToggle.addEventListener('click', () => {
    if (signalTimer) chooseStep(signalStep, true);
    else playSignal(signalPaused ? signalStep : 0);
  });
  $('#hearSignal').addEventListener('click', () => {
    if (signalTimer) chooseStep(signalStep, true);
    const step = signalSteps[signalStep];
    Lab.speak(L(step.title), { onend: ok => { if (ok) Lab.speak(L(step.note)); } });
  });
  $('#hearArm').addEventListener('click', () => {
    const caption = $('#armCaption');
    const text = L(caption.dataset);
    const note = L(copy[part]);
    Lab.speak(text, { onend: ok => { if (ok) Lab.speak(note); } });
  });

  const gripStage = $('.grip-stage');
  const gripCanvas = $('#gripCanvas');
  const gripContext = gripCanvas.getContext('2d');
  const gripInput = $('#gripPull');
  const gripButton = $('#gripDemo');
  let gripValue = 0;
  let gripFrame = 0;
  let gripPlayed = false;

  function drawGrip(value) {
    if (!gripContext) return;
    const pen = gripContext;
    const scale = Math.min(gripCanvas.width / 420, gripCanvas.height / 240);
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, gripCanvas.width, gripCanvas.height);
    pen.setTransform(scale, 0, 0, scale, (gripCanvas.width - 420 * scale) / 2 + 25 * scale, (gripCanvas.height - 240 * scale) / 2);
    const line = (points, width, color) => {
      pen.beginPath();
      points.forEach(([x, y], index) => index === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y));
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.lineCap = 'round';
      pen.lineJoin = 'round';
      pen.stroke();
    };
    const circle = (x, y, radius, color) => {
      pen.beginPath();
      pen.arc(x, y, radius, 0, 2 * Math.PI);
      pen.fillStyle = color;
      pen.fill();
    };
    const fraction = value / 100;
    const curl = fraction ** .85;
    const first = mix(-20, 6, curl) * radians;
    const second = first + 83 * curl * radians;
    const base = [153, 82];
    const middle = [base[0] + 101 * Math.cos(first), base[1] + 101 * Math.sin(first)];
    const tip = [middle[0] + 67 * Math.cos(second), middle[1] + 67 * Math.sin(second)];

    const ballLight = pen.createRadialGradient(199, 130, 1, 218, 149, 44);
    ballLight.addColorStop(0, '#f4cab4');
    ballLight.addColorStop(.55, '#d38776');
    ballLight.addColorStop(1, '#874d56');
    circle(214, 144, 39, ballLight);
    line([[58, 160], [123, 160], base], 41, '#183744');
    line([[58, 160], [123, 160], base], 33, '#76a6a3');
    line([[122, 161], [166, 174], [190, 173]], 19, '#76a6a3');
    line([base, middle, tip], 25, '#0b2433');
    line([base, middle, tip], 18, '#aadad0');
    line([[59, 144], [119, 144], [base[0] + 7, base[1] + 10], [middle[0] - 8, middle[1] + 9], [tip[0] - 5, tip[1]]], 3.5, '#ffce7f');
    const reel = 105 - value * .28;
    line([[reel + 8, 134], [reel, 144], [reel + 8, 154]], 3, '#ffce7f');
    for (const [x, y] of [base, middle]) {
      circle(x, y, 12, '#d8f4e8');
      circle(x, y, 8, '#1b4651');
      circle(x, y, 3.5, '#c5e8dc');
    }
  }

  function renderGrip() {
    const percent = Math.round(gripValue / 5) * 5;
    if (+gripInput.value !== percent) gripInput.value = percent;
    const valueText = L(percentages(percent));
    if (gripInput.getAttribute('aria-valuetext') !== valueText) gripInput.setAttribute('aria-valuetext', valueText);
    put($('#gripValue'), `${percent}%`);
    put($('#gripNote'), L(percent === 0 ? copy.gripOpen : percent === 100 ? copy.gripClosed : copy.gripTurning));
    const action = motion.matches ? (gripValue < 50 ? copy.gripClose : copy.gripRelease) : (gripFrame ? copy.gripPause : copy.gripPlay);
    put(gripButton, L(action));
    drawGrip(gripValue);
  }

  function stopGrip() {
    cancelAnimationFrame(gripFrame);
    gripFrame = 0;
    renderGrip();
  }

  function playGrip() {
    gripPlayed = true;
    if (motion.matches) {
      gripValue = gripValue < 50 ? 100 : 0;
      renderGrip();
      return;
    }
    const startAt = performance.now();
    const from = gripValue;
    function tick(now) {
      const travel = smooth(progress(now, startAt, startAt + 950));
      const release = smooth(progress(now, startAt + 1450, startAt + 2350));
      gripValue = mix(mix(from, 100, travel), 0, release);
      gripFrame = release === 1 ? 0 : requestAnimationFrame(tick);
      renderGrip();
    }
    gripFrame = requestAnimationFrame(tick);
    renderGrip();
  }

  gripInput.addEventListener('focus', () => {
    if (gripFrame) stopGrip();
  });
  gripInput.addEventListener('input', () => {
    gripPlayed = true;
    gripValue = +gripInput.value;
    stopGrip();
  });
  gripButton.addEventListener('click', () => {
    if (gripFrame) stopGrip();
    else playGrip();
  });

  function updateLanguage() {
    for (const element of $$('[data-aria-zh], [data-alt-zh]')) {
      const isAlt = element.hasAttribute('data-alt-zh');
      const attribute = isAlt ? 'alt' : 'aria-label';
      element.dataset.originalLabel ??= element.getAttribute(attribute);
      element.setAttribute(attribute, Lab.lang === 'zh' ? (isAlt ? element.dataset.altZh : element.dataset.ariaZh) : element.dataset.originalLabel);
    }
    const zh = Lab.lang === 'zh';
    const navLabels = [
      [$('.lab-nav .home'), L(Lab.UI.home)],
      [$('.lab-nav .crumb a'), L(Lab.subject)],
      [$('.lab-nav .lab-voice'), zh ? '朗读声音设置' : 'Read-aloud voice settings'],
      [$('.lab-nav .lab-theme'), L(Lab.UI.theme)]
    ];
    for (const [control, label] of navLabels) {
      if (!control) continue;
      control.setAttribute('aria-label', label);
      control.title = label;
    }
    const plate = `forearm-${zh ? 'zh' : 'en'}.png`;
    const plateSource = `https://commons.wikimedia.org/wiki/File:1120_Muscles_that_Move_the_Forearm_Humerus_Flex_Sin${zh ? '_zh' : ''}.png`;
    $('#atlasImage').setAttribute('src', `animal-locomotion/${plate}`);
    $('#atlasZoom').href = `animal-locomotion/${plate}`;
    $('#atlasCredit').href = plateSource;
    $('#robotReport').href = zh ? 'https://news.ustc.edu.cn/info/1001/90525.htm' : 'https://en.ustc.edu.cn/info/1007/5002.htm';
    if (previewTitle) {
      const title = L(previewTitle.topic);
      put(previewTitle.label, title);
      document.title = `${title} · ${L(Lab.UI.home)}`;
    }
    updateTransport();
    updatePart();
    updateLoad();
    renderSignal();
    renderGrip();
  }

  function spokenPairs(entries) {
    return entries.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  }

  Lab.ready(() => {
    // Upcoming entries are omitted from Lab.topic until they are published.
    const crumb = $('.lab-nav .crumb');
    const listedTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (!Lab.topic && listedTopic && crumb) {
      const item = document.createElement('span');
      const label = document.createElement('span');
      item.className = 't';
      item.append('/ ', label);
      crumb.append(item);
      previewTitle = { topic: copy.previewTitle, label };
    }
    const quizHost = $('#elbowQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizText = $('.qtext', quizHost);
    const quizNext = $('.qnext', quizHost);
    const quizFeedback = $('.feedback', quizHost);
    const quizExplanation = $('.explain', quizHost);
    quizText.tabIndex = -1;
    quizFeedback.id = 'elbowFeedback';
    quizExplanation.id = 'elbowExplanation';
    quizFeedback.setAttribute('role', 'status');
    quizNext.setAttribute('aria-describedby', 'elbowFeedback elbowExplanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) quizText.focus();
    });

    const { right, wrong, q, done, nextQ, again } = Lab.UI;
    const answerFeedback = answer => bilingual(wrong.en + answer.en, wrong.zh + answer.zh);
    const allQuizSpeech = quiz.flatMap(item => [item.q, ...item.options, item.explain, answerFeedback(item.options[item.answer])]);
    Lab.registerPool(() => spokenPairs(allQuizSpeech));
    const substitute = (label, values) => bilingual(
      label.en.replace(/\{(\w+)\}/g, (_, key) => values[key]),
      label.zh.replace(/\{(\w+)\}/g, (_, key) => values[key])
    );
    const staticSpeech = $$('.elbow-hero [data-zh], main [data-zh], main [data-aria-zh], main [data-alt-zh]').map(el => {
      if (el.dataset.zh) return bilingual(el.dataset.en ?? el.textContent, el.dataset.zh);
      if (el.dataset.altZh) return bilingual(el.dataset.originalLabel ?? el.alt, el.dataset.altZh);
      return bilingual(el.dataset.originalLabel ?? el.getAttribute('aria-label'), el.dataset.ariaZh);
    });
    const markerSpeech = partButtons.map((button, index) => {
      const label = $('[data-zh]', button);
      return bilingual(`${index + 1}. ${label.dataset.en ?? label.textContent}`, `${index + 1}. ${label.dataset.zh}`);
    });
    const distances = Array.from({ length: 21 }, (_, index) => index + minDistance);
    const weights = [2, 3, 4, 5, 6];
    const unitLabels = Array.from({ length: 81 }, (_, index) => index + 40);
    const gripLabels = Array.from({ length: 21 }, (_, index) => index * 5);
    const numberedSteps = [1, 2, 3, 4];
    const same = value => bilingual(value, value);
    Lab.readAll(() => spokenPairs([
      ...staticSpeech, ...markerSpeech, ...Object.values(copy),
      ...signalSteps.flatMap(step => [step.title, step.note]),
      ...distances.map(centimeters), ...weights.map(newtons),
      ...weights.flatMap(force => distances.map(length => torques(force * length / 100))),
      ...unitLabels.flatMap(value => [angles(value), same(`${value}°`)]),
      ...gripLabels.flatMap(value => [percentages(value), same(`${value}%`)]),
      ...numberedSteps.flatMap(value => [steps(value), same(`${value} / 4`)]),
      same('CC BY 3.0'), same('CC BY-SA 4.0'),
      right, nextQ, again,
      ...quiz.map((_, index) => substitute(q, { n: index + 1, t: quiz.length })),
      ...Array.from({ length: quiz.length + 1 }, (_, score) => substitute(done, { s: score, t: quiz.length }))
    ]));
    $$('main output').forEach(output => output.setAttribute('aria-live', 'off'));
    Lab.onLang(updateLanguage);
    new ResizeObserver(resizeArm).observe(stage);
    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      gripCanvas.width = Math.max(1, Math.round(width * dpr));
      gripCanvas.height = Math.max(1, Math.round(height * dpr));
      drawGrip(gripValue);
    }).observe(gripStage);
    new IntersectionObserver(([entry]) => {
      armVisible = entry.isIntersecting;
      lastFrame = null;
      queueArm();
    }).observe(stage);
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches && !signalPlayed) playSignal();
    }, { threshold: .3 }).observe(signalFigure);
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && signalTimer) chooseStep(signalStep, true);
    }).observe($('.signal-card'));
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches && !gripPlayed) playGrip();
      else if (!entry.isIntersecting && gripFrame) stopGrip();
    }, { threshold: .3 }).observe(gripStage);
    motion.addEventListener('change', () => {
      if (motion.matches) {
        catchPlaying = false;
        catchPose = catchPoses.reduce((closest, time, index) => Math.abs(time - catchTime) < Math.abs(catchPoses[closest] - catchTime) ? index : closest, 0);
        if (transition) { angle = transition.to; transition = null; }
        if (signalTimer) chooseStep(signalStep, true);
        if (gripFrame) stopGrip();
      }
      updateTransport();
      renderArm();
      renderGrip();
    });
    document.addEventListener('visibilitychange', () => { lastFrame = null; queueArm(); });
    resizeArm();
  });
})();
