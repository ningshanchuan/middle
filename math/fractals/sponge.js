import { $, animation, background, clamp, digits, listenRange, path, reduced, surface, text, watch, words, playState } from './core.js?v=15';

import { MAX_ROUNDS, camera, deepSponge, meet, solid } from './sponge-deep.js?v=20';

const FLAT_ROUNDS = 3, FLAT_ZOOM = 1.8;   // limits of the plain drawing, used when 3D is unavailable
const PRESS = 3, MAX_ZOOM = 3 ** (MAX_ROUNDS - 1);
const middle = [.5, .5, .5];
const home = { yaw: .61, pitch: .45, zoom: 1, focus: middle };   // focus: the point looked at; the cube reaches from 0 to 1
const axes = [0,1,2];
const faces = [
  { axis:0, side:1, shade:'#6db5ac', tunnel:'#3a797b' }, { axis:0, side:-1, shade:'#5d9b99', tunnel:'#305b68' },
  { axis:1, side:1, shade:'#d0ebcd', tunnel:'#8bb19b' }, { axis:1, side:-1, shade:'#6c9d98', tunnel:'#345866' },
  { axis:2, side:1, shade:'#9dd6b8', tunnel:'#578c81' }, { axis:2, side:-1, shade:'#7bb6af', tunnel:'#4a777e' }
];

function cells(level) {
  let keep = [[0,0,0]];
  for (let n = 0; n < level; n++) {
    const next = [];
    for (const [x,y,z] of keep) for (const a of axes) for (const b of axes) for (const c of axes) {
      if (Number(a===1) + Number(b===1) + Number(c===1) < 2) next.push([x*3+a,y*3+b,z*3+c]);
    }
    keep = next;
  }
  return keep;
}
function outsideFaces(keep, n) {
  const keys = new Set(keep.map(cell => cell.join(',')));
  const result = [];
  for (const cell of keep) for (const face of faces) {
    const { axis, side } = face;
    const adjacent = cell.slice();
    adjacent[axis] += side;
    if (keys.has(adjacent.join(','))) continue;
    const a = (axis+1)%3, b = (axis+2)%3;
    const corners = [[0,0],[1,0],[1,1],[0,1]].map(([u,v]) => {
      const point = cell.slice();
      point[axis] += Number(side === 1);
      point[a] += u;
      point[b] += v;
      return point.map(coord => coord / n - .5);
    });
    const interior = Math.abs(corners[0][axis]) < .5;
    result.push({ axis, side, shade: interior ? face.tunnel : face.shade, interior,
      corners: side === 1 ? corners : corners.reverse() });
  }
  return result;
}
function perspective({ yaw, pitch }) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  return {
    eye: [sy * cp, sp, cy * cp],
    transform: ([x, y, z]) => {
      const forward = x * sy + z * cy;
      return [x * cy - z * sy, y * cp - forward * sp, forward * cp + y * sp];
    }
  };
}

export function setupSponge() {
  const stage = $('sponge-stage');
  const scene = surface('sponge-view');
  const { canvas, g, w, h } = scene;
  let pose = { ...home }, level = $('sponge-level').valueAsNumber, keep, quads, n;
  let lab, deep, loading = false, frame = 0;
  let interacted = reduced.matches, paintAt = 0;
  let sway = -1;
  const turntable = animation(canvas, (dt, now) => {
    if (!lab) pose.yaw += dt * .00017;
    else if (!turn(sway * dt * .00005, 0)) sway = -sway;   // a wall is in the way: turn back
    if (now >= paintAt) { paintAt = now + (lab ? 0 : 33); schedule(); }
  }, !reduced.matches);
  function updateRotation() {
    const rotating = !interacted;
    playState($('spongePlay'),rotating,words('Play rotation','播放旋转'),words('Pause rotation','暂停旋转'));
    turntable.playing = rotating;
  }
  function stopRotation() {
    if (interacted) return;
    interacted = true;
    updateRotation();
  }
  $('spongePlay').onclick = () => { interacted = !interacted; updateRotation(); };
  reduced.addEventListener('change', stopRotation);
  updateRotation();
  function render() {
    frame = 0;
    if (lab) { show(); return; }
    const { eye, transform } = perspective(pose);
    const scale = h * .61 * pose.zoom;
    background(scene, '#1f434d', '#080f20');
    const viewFaces = [];
    for (const face of quads) {
      const { axis, side, shade, corners } = face;
      if (eye[axis] * side <= 0) continue;
      const projected = corners.map(transform);
      const depth = projected.reduce((sum, vertex) => sum + vertex[2], 0) / 4;
      viewFaces.push({ shade, depth, projected });
    }
    viewFaces.sort((a,b) => a.depth - b.depth);
    for (const { shade, projected } of viewFaces) {
      path(g, projected.map(([x,y]) => [w / 2 + x * scale, h / 2 - y * scale]), true);
      g.strokeStyle = shade;
      g.lineWidth = .55;
      g.stroke();
      g.fillStyle = shade;
      g.fill();
      g.strokeStyle = '#091a263d';
      g.lineWidth = level < 2 ? .85 : .43;
      g.stroke();
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }

  // Step back on tall, narrow stages so the whole cube fits.
  const homeDistance = () => 2.75 * Math.max(1, .88 * stage.clientHeight / stage.clientWidth);
  const cameraAt = place => camera(place, homeDistance() / place.zoom);
  const blocked = place => solid(cameraAt(place).eye, level);

  // Slow computers draw one line of sight per pixel while the cube moves, and four when it rests.
  let lastShow = 0, slow = 0, settle = 0;
  function show() {
    const now = performance.now(), gap = now - lastShow;
    lastShow = now;
    if (gap < 400) slow = slow * .85 + gap * .15;
    const quick = gap < 400 && slow > 30;
    deep.show(cameraAt(pose), level, quick ? 1 : 4);
    lab.invalidate();
    clearTimeout(settle);
    if (quick) settle = setTimeout(() => { deep.show(cameraAt(pose), level, 4); lab.invalidate(); }, 220);
  }
  // The flat drawing can show three rounds, so the slider stops there if 3D is unavailable.
  function limitRounds() {
    if (lab) return;
    $('sponge-level').max = FLAT_ROUNDS;
    range.update();
  }
  async function startThree() {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) { limitRounds(); return; }
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      const { THREE, OrbitControls } = await import('./sponge-three.js');
      const stage3D = Lab3D.stage(stage, { THREE, OrbitControls, camera: [0,0,9], target: [0,0,0],
        fov: 40, pan: false, renderOnDemand: true, lights: false });
      stage3D.controls.enabled = false;   // turning and zooming are done below: they must work at any depth
      const key = new THREE.DirectionalLight(0xffedcb, 2.25);
      key.position.set(-3, 8, 7);
      const rim = new THREE.DirectionalLight(0x91d1f2, .9);
      rim.position.set(5, 2, -6);
      stage3D.scene.add(new THREE.HemisphereLight(0xd7f6ed, 0x5e779f, 1.25), key, rim);
      stage3D.scene.add(deep = deepSponge(stage3D, new THREE.Color(0x9bd6bb), new THREE.Color(0x5c9b91)));
      lab = stage3D;
      show();
      new ResizeObserver(schedule).observe(stage);
      move(pose.focus, pose.zoom);
      canvas.style.visibility = 'hidden';
    } catch {
      limitRounds();
    }
  }
  // Show the cube from here. At 1x the middle is looked at; zoomed in, any point can be.
  const maxZoom = () => lab ? MAX_ZOOM : FLAT_ZOOM;
  const spongeIn = $('sponge-in'), spongeOut = $('sponge-out'), whole = $('sponge-whole');
  function move(focus, zoom, yaw = pose.yaw, pitch = pose.pitch) {
    zoom = clamp(zoom, 1, maxZoom());
    if (zoom < 1.02 && zoom < pose.zoom) zoom = 1;
    const free = .5 * (1 - 1 / zoom ** 2);
    pose = { yaw, pitch, zoom, focus: focus.map(value => clamp(value, .5 - free, .5 + free)) };
    spongeIn.disabled = zoom >= maxZoom() * .999;
    spongeOut.disabled = whole.hidden = zoom === 1;
    readout();
    schedule();
  }
  function readout() {
    const { zoom } = pose, label = $('sponge-zoom');
    label.hidden = zoom === 1;
    text(label, '×' + (zoom < 9.95 && Math.abs(zoom - Math.round(zoom)) > .04 ? zoom.toFixed(1) : digits.format(Math.round(zoom))));
    const large = zoom > 1.5 && 3 ** -level > .36 * homeDistance() / zoom;   // the smallest cubes fill half the picture
    $('sponge-more').hidden = !large;
    $('sponge-tiny').hidden = large;
  }
  // Turn around the point looked at. The eye stays out of the solid parts.
  function turn(dx, dy) {
    const pitch = clamp(pose.pitch + dy, -1.4, 1.4), here = lab && blocked(pose);
    for (const next of [{ ...pose, yaw: pose.yaw + dx, pitch }, { ...pose, yaw: pose.yaw + dx }, { ...pose, pitch }]) {
      if (next.yaw === pose.yaw && next.pitch === pose.pitch) continue;
      if (lab && !here && blocked(next)) continue;
      pose = next;
      schedule();
      return true;
    }
    return false;
  }
  // The place on the sponge under the pointer; beside the sponge, a place at the same distance as the focus.
  const wall = (x, y) => meet(cameraAt(pose), x, y, stage.clientWidth / stage.clientHeight, level);
  function spot({ clientX, clientY }) {
    if (!lab) return pose.focus;
    const box = stage.getBoundingClientRect(), x = 2 * (clientX - box.left) / box.width - 1, y = 1 - 2 * (clientY - box.top) / box.height;
    const { right, up, distance } = cameraAt(pose), wide = Math.tan(Math.PI / 9) * distance;
    return wall(x, y) || pose.focus.map((value, i) => value + right[i] * x * wide * box.width / box.height + up[i] * y * wide);
  }
  // the wall nearest to the middle of the picture
  function near() {
    if (lab) for (let r = 0; r < .95; r += .05) for (let i = 0; i < (r ? 16 : 1); i++) {
      const point = wall(r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8));
      if (point) return point;
    }
    return pose.focus;
  }
  // point keeps its place in the picture
  function about(point, by) {
    const zoom = clamp(pose.zoom * by, 1, maxZoom()), k = pose.zoom / zoom;
    move(point.map((value, i) => value + (pose.focus[i] - value) * k), zoom);
  }
  let gliding = 0, goal = 1, target = null;
  function release() { cancelAnimationFrame(gliding); gliding = 0; target = null; }
  function glide(zoom, { point, hold = true, yaw = pose.yaw, pitch = pose.pitch } = {}) {
    cancelAnimationFrame(gliding);
    const from = pose, end = clamp(zoom, 1, maxZoom()), start = performance.now(), length = reduced.matches ? 0 : 520;
    const turnBy = Math.atan2(Math.sin(yaw - from.yaw), Math.cos(yaw - from.yaw));
    function step(now) {
      const u = length ? clamp((now - start) / length, 0, 1) : 1, e = u * u * (3 - 2 * u);
      const z = u === 1 ? end : from.zoom * (end / from.zoom) ** e, k = from.zoom / z * (hold ? 1 : 1 - e);
      move(point ? point.map((value, i) => value + (from.focus[i] - value) * k) : from.focus, z, from.yaw + turnBy * e, from.pitch + (pitch - from.pitch) * e);
      gliding = u < 1 ? requestAnimationFrame(step) : 0;
    }
    gliding = requestAnimationFrame(step);
  }
  function press(by) {
    stopRotation();
    goal = clamp((gliding ? goal : pose.zoom) * by, 1, maxZoom());   // quick presses add up
    if (pose.zoom === 1) target = { point: cameraAt(pose).back.map(value => Number(value > 0)), hold: false };   // the nearest corner of the cube
    if (by > 1 && !target) target = { point: near() };
    glide(goal, target || {});
  }
  spongeIn.addEventListener('click', () => press(PRESS));
  spongeOut.addEventListener('click', () => press(1 / PRESS));
  whole.addEventListener('click', () => { release(); goal = 1; glide(1); spongeIn.focus({ preventScroll: true }); });

  const touches = new Map();
  const onButton = event => event.target.closest('button');
  function pair() {
    const [[x,y],[u,v]] = touches.values();
    return { clientX: (x+u)/2, clientY: (y+v)/2, span: Math.max(8, Math.hypot(x-u,y-v)) };
  }
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || onButton(event)) return;
    stopRotation();
    release();
    if (touches.size >= 2) return;
    touches.set(event.pointerId,[event.clientX,event.clientY]);
    try { stage.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
  });
  stage.addEventListener('pointermove', event => {
    const previous = touches.get(event.pointerId);
    if (!previous) return;
    const before = touches.size === 2 && pair();
    touches.set(event.pointerId,[event.clientX,event.clientY]);
    if (before) about(spot(before), pair().span / before.span);
    else {
      const speed = 2 * Math.PI / stage.clientHeight;
      turn((previous[0] - event.clientX) * speed, (event.clientY - previous[1]) * speed);
    }
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    stage.addEventListener(name, event => touches.delete(event.pointerId));
  }
  stage.addEventListener('wheel', event => {
    if (event.deltaY > 0 && pose.zoom === 1) return;   // nothing left to zoom out: let the page scroll
    event.preventDefault();
    stopRotation();
    release();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    const by = Math.exp(-clamp(event.deltaY * units,-240,240) * .0032);
    if (by > 1) about(spot(event), by);
    else move(pose.focus, pose.zoom * by);
  }, { passive: false });
  stage.addEventListener('dblclick', event => {
    if (onButton(event)) return;
    const point = spot(event);
    release();
    glide(pose.zoom * PRESS, { point });
  });
  stage.addEventListener('keydown', event => {
    const way = { ArrowLeft:[-.17,0], ArrowRight:[.17,0], ArrowUp:[0,.17], ArrowDown:[0,-.17] }[event.key];
    if (way) { stopRotation(); release(); turn(...way); }
    else if (event.key === '+' || event.key === '=') press(PRESS);
    else if (event.key === '-') press(1 / PRESS);
    else if (event.key === 'Home' && pose.zoom > 1) whole.click();
    else return;
    event.preventDefault();
  });
  $('sponge-home').addEventListener('click', () => {
    stopRotation();
    release();
    glide(1, { yaw: home.yaw, pitch: home.pitch });
  });
  function setLevel(value) {
    level = value;
    const drawn = Math.min(level, FLAT_ROUNDS);
    n = 3 ** drawn;
    keep = cells(drawn);
    quads = outsideFaces(keep, n);
    text('sponge-count',(20 ** level).toLocaleString('en-US'));
    text('sponge-volume',(100 * (20/27) ** level).toFixed(1) + '%');
    // fewer rounds can close the tunnel the eye is in: step back out of the wall
    if (lab) while (pose.zoom > 1 && blocked(pose)) move(pose.focus, pose.zoom / 1.2);
    readout();
    schedule();
  }
  const range = listenRange('sponge-level', value => {
    if (value !== level) stopRotation();
    setLevel(value);
  });
  range.update();
  watch(stage, visible => {
    if (visible && !loading) { loading = true; startThree(); }
  });
}
