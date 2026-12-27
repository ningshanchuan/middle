import { $, animation, clamp, digits, listenRange, reduced, text, watch, words, playState } from './core.js?v=15';

import { MAX_ROUNDS, camera, meet, solid, spongePainter } from './sponge-deep.js?v=24';

const PRESS = 3, MAX_ZOOM = 3 ** (MAX_ROUNDS - 1);
const middle = [.5, .5, .5];
const home = { yaw: .61, pitch: .45, zoom: 1, focus: middle };   // focus: the point looked at; the cube reaches from 0 to 1

export function setupSponge() {
  const stage = $('sponge-stage');
  const canvas = $('sponge-view'), paint = spongePainter(canvas);
  let pose = { ...home }, level = $('sponge-level').valueAsNumber;
  let ready = false, frame = 0;
  let interacted = reduced.matches;
  let sway = -1, sliding = false;   // sliding: the zoom slider leads, the picture follows
  const turntable = animation(canvas, dt => {
    if (!turn(sway * dt * .00005, 0)) sway = -sway;   // a wall is in the way: turn back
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
    if (ready) paint(cameraAt(pose), level, turntable.playing);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }

  // Step back on tall, narrow stages so the whole cube fits.
  const homeDistance = () => 2.75 * Math.max(1, .88 * stage.clientHeight / stage.clientWidth);
  const cameraAt = place => camera(place, homeDistance() / place.zoom);
  const blocked = place => solid(cameraAt(place).eye, level);

  // Show the cube from here. At 1x the middle is looked at; zoomed in, any point can be.
  const spongeIn = $('sponge-in'), spongeOut = $('sponge-out'), whole = $('sponge-whole'), scale = $('sponge-scale');
  function move(focus, zoom, yaw = pose.yaw, pitch = pose.pitch) {
    zoom = clamp(zoom, 1, MAX_ZOOM);
    if (zoom < 1.02 && zoom < pose.zoom) zoom = 1;
    const free = .5 * (1 - 1 / zoom ** 2);
    pose = { yaw, pitch, zoom, focus: focus.map(value => clamp(value, .5 - free, .5 + free)) };
    spongeIn.disabled = zoom >= MAX_ZOOM * .999;
    spongeOut.disabled = whole.hidden = zoom === 1;
    readout();
    schedule();
  }
  function readout() {
    const { zoom } = pose, label = $('sponge-zoom');
    const times = '×' + (zoom < 9.95 && Math.abs(zoom - Math.round(zoom)) > .04 ? zoom.toFixed(1) : digits.format(Math.round(zoom)));
    label.hidden = zoom === 1;
    text(label, times);
    text('sponge-scale-value', times);
    if (!sliding) scale.value = Math.log(zoom) / Math.log(PRESS);
    scale.setAttribute('aria-valuetext', times);
    const large = zoom > 1.5 && 3 ** -level > .36 * homeDistance() / zoom;   // the smallest cubes fill half the picture
    $('sponge-more').hidden = !large;
    $('sponge-tiny').hidden = large;
  }
  // Turn around the point looked at. The eye stays out of the solid parts.
  function turn(dx, dy) {
    const pitch = clamp(pose.pitch + dy, -1.4, 1.4), here = blocked(pose);
    for (const next of [{ ...pose, yaw: pose.yaw + dx, pitch }, { ...pose, yaw: pose.yaw + dx }, { ...pose, pitch }]) {
      if (next.yaw === pose.yaw && next.pitch === pose.pitch) continue;
      if (!here && blocked(next)) continue;
      pose = next;
      schedule();
      return true;
    }
    return false;
  }
  // The place on the sponge under the pointer; beside the sponge, a place at the same distance as the focus.
  const wall = (x, y) => meet(cameraAt(pose), x, y, stage.clientWidth / stage.clientHeight, level);
  function spot({ clientX, clientY }) {
    const box = stage.getBoundingClientRect(), x = 2 * (clientX - box.left) / box.width - 1, y = 1 - 2 * (clientY - box.top) / box.height;
    const { right, up, distance } = cameraAt(pose), wide = Math.tan(Math.PI / 9) * distance;
    return wall(x, y) || pose.focus.map((value, i) => value + right[i] * x * wide * box.width / box.height + up[i] * y * wide);
  }
  // the wall nearest to the middle of the picture
  function near() {
    for (let r = 0; r < .95; r += .05) for (let i = 0; i < (r ? 16 : 1); i++) {
      const point = wall(r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8));
      if (point) return point;
    }
    return pose.focus;
  }
  // point keeps its place in the picture
  function about(point, by) {
    const zoom = clamp(pose.zoom * by, 1, MAX_ZOOM), k = pose.zoom / zoom;
    move(point.map((value, i) => value + (pose.focus[i] - value) * k), zoom);
  }
  let gliding = 0, goal = 1, target = null;
  function release() { cancelAnimationFrame(gliding); gliding = 0; target = null; sliding = false; }
  function glide(zoom, { point, hold = true, yaw = pose.yaw, pitch = pose.pitch } = {}) {
    cancelAnimationFrame(gliding);
    const from = pose, end = clamp(zoom, 1, MAX_ZOOM), start = performance.now(), length = reduced.matches ? 0 : 520;
    const turnBy = Math.atan2(Math.sin(yaw - from.yaw), Math.cos(yaw - from.yaw));
    function step(now) {
      const u = length ? clamp((now - start) / length, 0, 1) : 1, e = u * u * (3 - 2 * u);
      const z = u === 1 ? end : from.zoom * (end / from.zoom) ** e, k = from.zoom / z * (hold ? 1 : 1 - e);
      move(point ? point.map((value, i) => value + (from.focus[i] - value) * k) : from.focus, z, from.yaw + turnBy * e, from.pitch + (pitch - from.pitch) * e);
      gliding = u < 1 ? requestAnimationFrame(step) : 0;
      if (!gliding) sliding = false;
    }
    gliding = requestAnimationFrame(step);
  }
  function press(by) {
    stopRotation();
    aim(clamp((gliding ? goal : pose.zoom) * by, 1, MAX_ZOOM));   // quick presses add up
  }
  function aim(next) {
    const closer = next > pose.zoom;
    goal = next;
    if (pose.zoom === 1) target = { point: cameraAt(pose).back.map(value => Number(value > 0)), hold: false };   // the nearest corner of the cube
    if (closer && !target) target = { point: near() };
    glide(goal, target || {});
  }
  spongeIn.addEventListener('click', () => press(PRESS));
  spongeOut.addEventListener('click', () => press(1 / PRESS));
  whole.addEventListener('click', () => { release(); goal = 1; glide(1); spongeIn.focus({ preventScroll: true }); });

  scale.addEventListener('input', () => { stopRotation(); sliding = true; aim(PRESS ** scale.valueAsNumber); });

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
    text('sponge-count',(20 ** level).toLocaleString('en-US'));
    text('sponge-volume',(100 * (20/27) ** level).toFixed(1) + '%');
    // fewer rounds can close the tunnel the eye is in: step back out of the wall
    while (pose.zoom > 1 && blocked(pose)) move(pose.focus, pose.zoom / 1.2);
    readout();
    schedule();
  }
  const range = listenRange('sponge-level', value => {
    if (value !== level) stopRotation();
    setLevel(value);
  });
  range.update();
  watch(stage, visible => {
    if (!visible || ready) return;
    ready = true;
    new ResizeObserver(schedule).observe(stage);
    schedule();
  });
}
