import { $, animation, background, clamp, listenRange, path, reduced, surface, text, watch, words, playState } from './core.js?v=15';

import { deepSponge } from './sponge-deep.js?v=16';

const MESH_ROUNDS = 3;   // more rounds than this are drawn by sponge-deep.js
const SIZE = 3.4;
const home = { yaw: .61, pitch: .45, zoom: 1 };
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
  let lab, mesh, deep, loading = false, frame = 0;
  let interacted = reduced.matches, paintAt = 0;
  const turntable = animation(canvas, (dt, now) => {
    pose.yaw += dt * .00017;
    if (now >= paintAt) { paintAt = now + 33; schedule(); }
  }, !reduced.matches);
  function updateRotation() {
    const rotating = !interacted;
    playState($('spongePlay'),rotating,words('Play rotation','播放旋转'),words('Pause rotation','暂停旋转'));
    turntable.playing = rotating && !lab;
    if (lab) {
      lab.controls.autoRotate = rotating;
      lab.invalidate();
    }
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
  const homeDistance = () => 9.35 * Math.max(1, .88 * stage.clientHeight / stage.clientWidth);

  function syncThree() {
    if (!lab) return;
    const { THREE, scene, controls } = lab;
    const surfaceColor = new THREE.Color(0x9bd6bb), cavityColor = new THREE.Color(0x5c9b91);
    const useDeep = level > MESH_ROUNDS;
    if (useDeep && !deep) scene.add(deep = deepSponge(lab, SIZE, surfaceColor, cavityColor));
    if (deep) {
      deep.visible = useDeep;
      deep.setRounds(level);
    }
    if (mesh) {
      scene.remove(mesh);
      mesh.traverse(part => { part.geometry.dispose(); part.material.dispose(); });
      mesh = null;
    }
    if (useDeep) { lab.invalidate(); return; }
    const positions = [], normals = [], colors = [], indices = [];
    for (const { axis, side, interior, corners } of quads) {
      const index = positions.length / 3;
      const normal = [0,0,0];
      normal[axis] = side;
      const color = interior ? cavityColor : surfaceColor;
      for (const corner of corners) {
        positions.push(...corner.map(value => SIZE * value));
        normals.push(...normal);
        colors.push(color.r, color.g, color.b);
      }
      indices.push(index, index + 1, index + 2, index, index + 2, index + 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
      vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
    }));
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({
      color: 0x163d4b, transparent: true, opacity: .43
    })));
    scene.add(mesh);
    controls.target.set(0, 0, 0);
    lab.invalidate();
  }
  // The flat drawing can show three rounds, so the slider stops there if 3D is unavailable.
  function limitRounds() {
    if (lab) return;
    $('sponge-level').max = MESH_ROUNDS;
    range.update();
  }
  async function startThree() {
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) { limitRounds(); return; }
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      const { THREE, OrbitControls } = await import('./sponge-three.js');
      const pos = perspective(pose).eye.map(value => value * homeDistance() / pose.zoom);
      lab = Lab3D.stage(stage, { THREE, OrbitControls, camera: pos, target: [0,0,0],
        minDistance: 3.05, maxDistance: 21, fov: 40, pan: false, renderOnDemand: true,
        lights: false, autoRotateSpeed: .48 });
      const key = new THREE.DirectionalLight(0xffedcb, 2.25);
      key.position.set(-3, 8, 7);
      const rim = new THREE.DirectionalLight(0x91d1f2, .9);
      rim.position.set(5, 2, -6);
      lab.scene.add(new THREE.HemisphereLight(0xd7f6ed, 0x5e779f, 1.25), key, rim);
      lab.controls.addEventListener('start', stopRotation);
      updateRotation();
      syncThree();
      canvas.style.visibility = 'hidden';
    } catch {
      limitRounds();
    }
  }
  function changePose(dx, dy, factor = 1) {
    if (lab) {
      const {camera, controls, THREE} = lab;
      const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      spherical.theta += dx;
      spherical.phi = clamp(spherical.phi - dy, .17, Math.PI - .17);
      spherical.radius = clamp(spherical.radius / factor, controls.minDistance, controls.maxDistance);
      camera.position.setFromSpherical(spherical).add(controls.target);
      controls.update();
      lab.invalidate();
      return;
    }
    pose.yaw += dx;
    pose.pitch = clamp(pose.pitch + dy, -1.4, 1.4);
    pose.zoom = clamp(pose.zoom * factor, .46, 1.8);
    schedule();
  }
  const touches = new Map();
  const distance = () => {
    const [[x,y],[u,v]] = touches.values();
    return Math.hypot(x-u,y-v);
  };
  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    stopRotation();
    if (lab || touches.size >= 2) return;
    touches.set(event.pointerId,[event.clientX,event.clientY]);
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointermove', event => {
    const previous = touches.get(event.pointerId);
    if (!previous) return;
    const pinch = touches.size === 2 ? distance() : 0;
    touches.set(event.pointerId,[event.clientX,event.clientY]);
    if (pinch) changePose(0,0,distance()/pinch);
    else changePose((previous[0] - event.clientX) * .012,(event.clientY - previous[1]) * .012);
  });
  for (const name of ['pointerup','pointercancel','lostpointercapture']) {
    stage.addEventListener(name, event => touches.delete(event.pointerId));
  }
  stage.addEventListener('wheel', event => {
    event.preventDefault();
    stopRotation();
    if (!lab) changePose(0,0,Math.exp(-clamp(event.deltaY,-160,160)*.0025));
  }, { passive: false });
  stage.addEventListener('keydown', event => {
    const adjustment = { ArrowLeft:[-.17,0], ArrowRight:[.17,0], ArrowUp:[0,.17], ArrowDown:[0,-.17], '+':[0,0,1.17], '=':[0,0,1.17], '-':[0,0,1/1.17] }[event.key];
    if (!adjustment) return;
    event.preventDefault();
    stopRotation();
    changePose(...adjustment);
  });
  $('sponge-home').addEventListener('click', () => {
    stopRotation();
    pose = {...home};
    if (lab) {
      const pos = perspective(home).eye.map(value => value * homeDistance());
      if (reduced.matches) {
        lab.camera.position.set(...pos); lab.controls.update(); lab.invalidate();
      } else lab.flyToPose(pos,[0,0,0],560);
    } else schedule();
  });
  function setLevel(value) {
    level = value;
    const drawn = Math.min(level, MESH_ROUNDS);
    n = 3 ** drawn;
    keep = cells(drawn);
    quads = outsideFaces(keep, n);
    text('sponge-count',(20 ** level).toLocaleString('en-US'));
    text('sponge-volume',(100 * (20/27) ** level).toFixed(1) + '%');
    if (lab) syncThree();
    else schedule();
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
