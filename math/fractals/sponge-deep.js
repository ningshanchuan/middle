// The sponge has far too many walls for a mesh (round 6: over 100 million, round 15: more than a computer can hold).
// Nothing is built here: every pixel follows its line of sight through the tunnels until it meets a wall.
//
// Graphics cards keep about seven digits, too few for a close look. So the cube is described from the point
// being looked at: for every round, the nearest cut (a multiple of 1/3, 1/9, 1/27 ...) and the numbers beside it.
export const MAX_ROUNDS = 15;
const FINE = 3 ** 20;   // the point of view is tied to this fine grid, whose whole numbers are exact
const tangent = Math.tan(20 * Math.PI / 180);   // the picture is 40 degrees high

const vertexShader = `
varying vec2 vP;
void main() { vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }`;

const fragmentShader = `
precision highp float;
varying vec2 vP;
uniform int uRounds, uSamples; uniform float uPixel, uStart;
uniform vec3 uEye, uRight, uUp, uForward;
uniform vec3 uCut[${MAX_ROUNDS + 1}], uDigit[${MAX_ROUNDS + 1}]; uniform float uSide[${MAX_ROUNDS + 1}];   // [0] is the whole cube
uniform vec3 uFar;
uniform vec3 uShade[12]; uniform vec3 uLine;

// Is this point inside a hole cut in the first n rounds? low and high are the corners of that hole.
bool hollow(vec3 q, int n, out vec3 low, out vec3 high) {
  low = high = q;
  for (int k = 1; k <= n; k++) {
    vec3 cell = floor((q - uCut[k]) / uSide[k]), digit = uDigit[k] + cell;
    digit -= 3. * floor((digit + .5) / 3.);
    vec3 middle = step(abs(digit - 1.), vec3(.5));
    if (middle.x + middle.y + middle.z > 1.5) { low = uCut[k] + cell * uSide[k]; high = low + uSide[k]; return true; }
  }
  return false;
}
bool open(vec3 q, int n) {
  vec3 low, high;
  return any(lessThan(q, uCut[0])) || any(greaterThan(q, uFar)) || hollow(q, n, low, high);
}
int roundsWiderThan(float width) {
  int n = 0;
  for (int k = 1; k <= uRounds; k++) { if (uSide[k] < width) break; n++; }
  return n;
}
vec4 look(vec2 p) {
  vec3 ray = normalize(uForward + uRight * p.x + uUp * p.y);
  ray = mix(ray, vec3(1e-6), vec3(lessThan(abs(ray), vec3(1e-6))));
  vec3 ahead = step(0., ray);
  vec3 into = (mix(uFar, uCut[0], ahead) - uEye) / ray, away = (mix(uCut[0], uFar, ahead) - uEye) / ray;
  float t = max(into.x, max(into.y, into.z)), last = min(away.x, min(away.y, away.z));
  if (t > last || last < uStart) return vec4(0.);
  bool inner = t < uStart;
  vec3 axis, q, low, high;
  float near = uPixel * .1;                           // a tenth of a pixel, at distance 1
  if (inner) {
    t = max(uStart, 1e-3);
    vec3 size = abs(uForward);
    axis = size.x > size.y && size.x > size.z ? vec3(1, 0, 0) : size.y > size.z ? vec3(0, 1, 0) : vec3(0, 0, 1);
    q = uEye + ray * t;
  } else {
    axis = into.x == t ? vec3(1, 0, 0) : into.y == t ? vec3(0, 1, 0) : vec3(0, 0, 1);
    q = mix(uEye + ray * t, mix(uFar, uCut[0], ahead) + sign(ray) * near * t, axis);
  }
  vec3 outward = -axis * sign(ray);
  q = clamp(q, uCut[0] + near * t, uFar - near * t);
  // First find the wall with its large holes only. Its slant then tells which smaller holes can still be seen;
  // holes thinner than a pixel only darken the wall.
  bool hit = false, fine = false; float hole = inner ? uSide[0] : 0., least = 8.; int n = 0;
  for (int i = 0; i < 160; i++) {
    n = roundsWiderThan(least * uPixel * t);
    if (!hollow(q, n, low, high)) {
      if (fine) { hit = true; break; }
      fine = true;
      least = .8 / max(.1, abs(dot(ray, outward)));
      continue;
    }
    hole = high.x - low.x;
    vec3 plane = mix(low, high, ahead), reach = (plane - uEye) / ray;
    axis = reach.x < reach.y && reach.x < reach.z ? vec3(1, 0, 0) : reach.y < reach.z ? vec3(0, 1, 0) : vec3(0, 0, 1);
    t = dot(reach, axis);
    plane += sign(ray) * near * t;
    if (dot(step(plane, uCut[0]) + step(uFar, plane), axis) > .5) return vec4(0.);
    q = mix(clamp(uEye + ray * t, uCut[0] + near * t, uFar - near * t), plane, axis);
    outward = -axis * sign(ray); inner = true;
  }
  if (!hit) return vec4(0.);

  vec3 a = abs(outward);
  int face = (a.x > .5 ? 0 : a.y > .5 ? 2 : 4) + (dot(outward, vec3(1.)) > 0. ? 0 : 1);
  // The walls of a tunnel are dark. Once the tunnel is wider than the picture, its wall looks like an outer face.
  vec3 color = mix(uShade[face], uShade[face + 6], inner ? 1. - smoothstep(.45, 1.5, hole / t) : 0.);
  color *= mix(.62, 1., pow(8. / 9., float(min(uRounds - n, 3))));

  // Thin outline wherever the wall ends or meets another wall
  float pixel = uPixel * t;
  int m = min(n, roundsWiderThan(5. * pixel / max(.12, abs(dot(ray, outward)))));   // no outlines where a slanted wall would drown in them
  vec3 air = q + outward * 2. * near * t;
  if (open(air, m)) {
    bool edge = false;
    for (int k = 0; k < 3; k++) {
      vec3 along = vec3(k == 0, k == 1, k == 2);
      if (dot(along, a) > .5) continue;
      float d = dot(along, ray);
      vec3 step1 = along * .5 * pixel / max(.2, sqrt(1. - d * d));
      if (open(q + step1, m) || open(q - step1, m) || !open(air + step1, m) || !open(air - step1, m)) { edge = true; break; }
    }
    if (edge) color = mix(color, uLine, .43);
  }
  return vec4(color, 1.);
}
void main() {
  vec2 dx = dFdx(vP), dy = dFdy(vP);
  vec4 sum;
  if (uSamples == 1) sum = look(vP) * 4.;
  else sum = look(vP + .125 * dx + .375 * dy) + look(vP - .375 * dx + .125 * dy)
           + look(vP - .125 * dx - .375 * dy) + look(vP + .375 * dx - .125 * dy);
  if (sum.a == 0.) discard;
  gl_FragColor = vec4(sum.rgb / sum.a, sum.a / 4.);
}`;

const add = (a, b, k) => a.map((value, i) => value + b[i] * k);

// The cube reaches from 0 to 1. Where is the eye, and which way are back, right and up?
export function camera({ focus, yaw, pitch }, distance) {
  const sy = Math.sin(yaw), cy = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
  const back = [sy * cp, sp, cy * cp];
  return { focus, eye: add(focus, back, distance), back, right: [cy, 0, -sy], up: [-sp * sy, cp, -sp * cy], distance };
}
// the hole around a point: its place in the grid of its round, or null in the solid part
function hole(q, rounds) {
  for (let k = 1, side = 3; k <= rounds; k++, side *= 3) {
    const cell = q.map(value => Math.floor(value * side));
    if (cell.filter(value => value % 3 === 1).length > 1) return { cell, side };
  }
  return null;
}
export const solid = (q, rounds) => q.every(value => value > 0 && value < 1) && !hole(q, rounds);

// Follow the line of sight through a place in the picture (-1 to 1 both ways). Gives the point on the wall, or null.
export function meet({ eye, back, right, up, distance }, x, y, aspect, rounds) {
  let ray = back.map((value, i) => -value + right[i] * x * tangent * aspect + up[i] * y * tangent);
  const length = Math.hypot(...ray);
  ray = ray.map(value => Math.abs(value) < 1e-9 ? 1e-9 : value / length);
  let t = 0, end = Infinity, entry = -1;
  ray.forEach((value, i) => {
    const a = ((value > 0 ? 0 : 1) - eye[i]) / value;
    if (a > t) { t = a; entry = i; }
    end = Math.min(end, ((value > 0 ? 1 : 0) - eye[i]) / value);
  });
  if (t >= end) return null;
  for (let step = 0; step < 400; step++) {
    const tiny = Math.max(t, distance * 1e-3) * 1e-4;
    const q = add(eye, ray, t).map((value, i) => i === entry ? value + Math.sign(ray[i]) * tiny : value);
    if (step && (q[entry] <= 0 || q[entry] >= 1)) return null;
    // holes too small to see do not count
    const visible = Math.floor(-Math.log(.001 * Math.max(t, distance * 1e-3)) / Math.log(3));
    const gap = hole(q.map(value => Math.min(1 - 1e-13, Math.max(1e-13, value))), Math.min(rounds, Math.max(0, visible)));
    if (!gap) return add(eye, ray, t);
    t = Infinity;
    gap.cell.forEach((cell, i) => {
      const reach = ((cell + (ray[i] > 0 ? 1 : 0)) / gap.side - eye[i]) / ray[i];
      if (reach < t) { t = reach; entry = i; }
    });
  }
  return null;
}

export function deepSponge(lab, surfaceColor, cavityColor) {
  const { THREE, renderer, scene, camera: lens } = lab;
  // Each wall faces one of six directions, so its light can be worked out once.
  const lights = [];
  scene.traverse(part => { if (part.isLight) lights.push(part); });
  const shades = [];
  for (const color of [surfaceColor, cavityColor]) for (const axis of [0, 1, 2]) for (const side of [1, -1]) {
    const normal = new THREE.Vector3().setComponent(axis, side), light = new THREE.Color(0, 0, 0);
    for (const part of lights) {
      if (part.isHemisphereLight) light.add(part.groundColor.clone().lerp(part.color, normal.y / 2 + .5).multiplyScalar(part.intensity));
      else if (part.isDirectionalLight) light.add(part.color.clone().multiplyScalar(part.intensity * Math.max(0, normal.dot(part.position.clone().normalize()))));
    }
    const shade = color.clone().multiply(light).multiplyScalar(1 / Math.PI).convertLinearToSRGB();
    shades.push(new THREE.Vector3(...shade.toArray().map(value => Math.min(1, value))));
  }
  const vector = () => new THREE.Vector3(), list = make => Array.from({ length: MAX_ROUNDS + 1 }, make);
  const right = vector();
  const uniforms = {
    uRounds: { value: 0 }, uSamples: { value: 4 }, uPixel: { value: .001 }, uStart: { value: 0 },
    uEye: { value: vector() }, uRight: { value: vector() }, uUp: { value: vector() }, uForward: { value: vector() },
    uCut: { value: list(vector) }, uDigit: { value: list(vector) }, uSide: { value: list(() => 1) }, uFar: { value: vector() },
    uShade: { value: shades }, uLine: { value: new THREE.Vector3(0x16 / 255, 0x3d / 255, 0x4b / 255) }
  };
  const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, toneMapped: false, depthTest: false, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.onBeforeRender = () => {
    uniforms.uPixel.value = 2 * tangent / renderer.domElement.height;
    uniforms.uRight.value.copy(right).multiplyScalar(tangent * lens.aspect);
    material.uniformsNeedUpdate = true;
  };
  // view: see camera(). All lengths are sent as multiples of the viewing distance.
  mesh.show = ({ focus, eye, back, right: aside, up, distance }, rounds, samples) => {
    const middle = focus.map(value => Math.round(value * FINE));
    uniforms.uRounds.value = rounds;
    uniforms.uSamples.value = samples;
    uniforms.uEye.value.set(...eye.map((value, i) => (value - middle[i] / FINE) / distance));
    right.set(...aside);
    uniforms.uUp.value.set(...up).multiplyScalar(tangent);
    uniforms.uForward.value.set(...back).negate();
    uniforms.uCut.value[0].set(...middle.map(value => -value / FINE / distance));
    uniforms.uFar.value.set(...middle.map(value => (FINE - value) / FINE / distance));
    for (let k = 1; k <= MAX_ROUNDS; k++) {
      const size = FINE / 3 ** k, cuts = middle.map(value => Math.round(value / size));
      uniforms.uCut.value[k].set(...cuts.map((value, i) => (value * size - middle[i]) / FINE / distance));
      uniforms.uDigit.value[k].set(...cuts.map(value => value % 3));
      uniforms.uSide.value[k] = 1 / 3 ** k / distance;
    }
    // If the eye is inside a solid piece (it can be while backing out of a tunnel), start seeing where the air begins.
    let start = 0;
    if (solid(eye, rounds)) do start += .02; while (start < .98 && solid(add(eye, back, -start * distance), rounds));
    uniforms.uStart.value = start;
  };
  return mesh;
}
