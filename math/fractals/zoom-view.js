import { clamp, reduced } from './core.js?v=15';

// Zoom and move a flat drawing: buttons, wheel, pinch, drag, double-click and keys.
// The view is { x, y, z }: the drawing point in the middle of the picture, and the enlargement.
export function zoomView({ canvas, w, h, zoomIn, zoomOut, whole, factor, max, reachX, reachY, aim, hold = true, near, change }) {
  const home = { x: w / 2, y: h / 2, z: 1 };
  let view = home, target = null, gliding = 0, goal = 1;

  function look(x, y, z) {
    z = clamp(z, 1, max);
    if (z < 1.02 && z < view.z) z = 1;
    const free = 1 - 1 / z;   // at 1x the drawing sits in the middle; zoomed in, its edges can reach the middle
    view = { x: home.x + clamp(x - home.x, -reachX * free, reachX * free), y: home.y + clamp(y - home.y, -reachY * free, reachY * free), z };
    zoomIn.disabled = z >= max * .9999;
    zoomOut.disabled = z === 1;
    whole.hidden = z === 1;
    canvas.classList.toggle('zoomed', z > 1);
    change(view);
  }
  function stop() { cancelAnimationFrame(gliding); gliding = 0; }
  function release() { stop(); target = null; }
  function spot({ clientX, clientY }) {
    const box = canvas.getBoundingClientRect();
    return [view.x + ((clientX - box.left) / box.width - .5) * w / view.z, view.y + ((clientY - box.top) / box.height - .5) * h / view.z];
  }
  // [px, py] keeps its place on the screen
  function about([px, py], by) {
    const z = clamp(view.z * by, 1, max), k = view.z / z;
    look(px + (view.x - px) * k, py + (view.y - py) * k, z);
  }
  // hold: the point keeps its place on the screen; otherwise it moves to the middle
  function glide(by, point, hold) {
    stop();
    const from = view, end = clamp(from.z * by, 1, max), start = performance.now(), length = reduced.matches ? 0 : 460;
    function step(now) {
      const u = length ? clamp((now - start) / length, 0, 1) : 1, e = u * u * (3 - 2 * u);
      const z = from.z * (end / from.z) ** e, k = point ? from.z / z * (hold ? 1 : 1 - e) : 1;
      const [px, py] = point || [0, 0];
      look(point ? px + (from.x - px) * k : from.x, point ? py + (from.y - py) * k : from.y, u === 1 ? end : z);
      gliding = u < 1 ? requestAnimationFrame(step) : 0;
    }
    gliding = requestAnimationFrame(step);
  }
  function press(by) {
    goal = clamp((gliding ? goal : view.z) * by, 1, max);   // quick presses add up
    if (view.z === 1) target = { point: aim, hold };
    if (by > 1 && !target) target = { point: near(), hold: false };
    glide(goal / view.z, target?.point, target?.hold);
  }
  zoomIn.addEventListener('click', () => press(factor));
  zoomOut.addEventListener('click', () => press(1 / factor));
  whole.addEventListener('click', () => { goal = 1; target = null; glide(1 / view.z); zoomIn.focus({ preventScroll: true }); });
  canvas.addEventListener('wheel', event => {
    if (event.deltaY > 0 && view.z === 1) return;   // nothing left to zoom out: let the page scroll
    event.preventDefault();
    release();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1;
    about(spot(event), Math.exp(-clamp(event.deltaY * units, -240, 240) * .0032));
  }, { passive: false });

  const hands = new Map();
  function grip() {
    const [a, b] = hands.values();
    return b && { clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2, span: Math.max(8, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)) };
  }
  canvas.addEventListener('pointerdown', event => {
    if (event.button || hands.size > 1) return;
    release();
    hands.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    try { canvas.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
  });
  canvas.addEventListener('pointermove', event => {
    const old = hands.get(event.pointerId);
    if (!old) return;
    const two = grip(), before = spot(two || old);
    hands.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    const now = grip() || event;
    if (two) about(before, now.span / two.span);
    if (view.z === 1) return;
    const after = spot(now);
    look(view.x + before[0] - after[0], view.y + before[1] - after[1], view.z);
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(name, event => hands.delete(event.pointerId));
  canvas.addEventListener('dblclick', event => { const point = spot(event); release(); glide(factor, point); });
  canvas.addEventListener('keydown', event => {
    const by = 45 / view.z, move = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[event.key];
    if (move && view.z > 1) { release(); look(view.x + move[0], view.y + move[1], view.z); }
    else if (event.key === '+' || event.key === '=') press(factor);
    else if (event.key === '-') press(1 / factor);
    else if (event.key === 'Home' && view.z > 1) whole.click();
    else return;
    event.preventDefault();
  });
  look(home.x, home.y, 1);
  return { look(x, y, z) { release(); look(x, y, z); } };
}
