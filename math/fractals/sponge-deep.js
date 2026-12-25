// Rounds 4 and up have far too many walls for a mesh (round 6: over 100 million).
// Here one plain cube is drawn, and every pixel follows its line of sight through the tunnels until it meets a wall.
const vertexShader = `
varying vec3 vQ; varying vec3 vN;
void main() {
  vQ = position + .5; vN = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
}`;

const fragmentShader = `
precision highp float;
varying vec3 vQ; varying vec3 vN;
uniform int uRounds; uniform float uPixel; uniform float uSize;
uniform vec3 uShade[12]; uniform vec3 uLine;
const float EPS = .00025;

// Is this point inside a hole cut in the first n rounds? cellsPerSide tells how small that hole is.
bool hollow(vec3 q, int n, out float cellsPerSide) {
  cellsPerSide = 1.;
  vec3 f = q;
  for (int k = 0; k < n; k++) {
    cellsPerSide *= 3.; f *= 3.;
    vec3 c = floor(f); f -= c;
    vec3 middle = step(vec3(.5), c) * step(c, vec3(1.5));
    if (middle.x + middle.y + middle.z > 1.5) return true;
  }
  return false;
}
bool open(vec3 q, int n) {
  float unused;
  return any(lessThan(q, vec3(0.))) || any(greaterThan(q, vec3(1.))) || hollow(q, n, unused);
}
int roundsWiderThan(float width) {
  int n = 0; float hole = 1.;
  for (int k = 0; k < uRounds; k++) { hole /= 3.; if (hole < width) break; n++; }
  return n;
}
vec4 look(vec3 start, vec3 eye) {
  vec3 ray = normalize(start - eye);
  ray = mix(ray, vec3(1e-6), vec3(lessThan(abs(ray), vec3(1e-6))));
  float t = distance(start, eye), side = 1.;
  int n = roundsWiderThan(.6 * uPixel * t);          // holes smaller than a pixel only darken the wall
  vec3 outward = vN;
  vec3 q = clamp(start, EPS, 1. - EPS);
  bool inner = false, hit = false;
  for (int i = 0; i < 96; i++) {
    if (!hollow(q, n, side)) { hit = true; break; }
    vec3 low = floor(q * side) / side, high = low + 1. / side;
    vec3 ahead = step(0., ray), reach = (mix(low, high, ahead) - eye) / ray;
    vec3 axis = reach.x < reach.y && reach.x < reach.z ? vec3(1, 0, 0) : reach.y < reach.z ? vec3(0, 1, 0) : vec3(0, 0, 1);
    t = dot(reach, axis);
    vec3 forward = axis * sign(ray);
    vec3 plane = mix(low, high, ahead) + forward * EPS;
    if (dot(plane, axis) < 0. || dot(plane, axis) > 1.) return vec4(0.);
    q = mix(clamp(eye + ray * t, EPS, 1. - EPS), plane, axis);
    outward = -forward; inner = true;
  }
  if (!hit) return vec4(0.);

  vec3 a = abs(outward);
  int face = (a.x > .5 ? 0 : a.y > .5 ? 2 : 4) + (dot(outward, vec3(1.)) > 0. ? 0 : 1) + (inner ? 6 : 0);
  vec3 color = uShade[face];
  color *= mix(.62, 1., pow(8. / 9., float(uRounds - n)));

  // Thin outline wherever the wall ends or meets another wall
  float pixel = uPixel * t;
  int m = min(n, roundsWiderThan(5. * pixel));
  vec3 air = q + outward * 2. * EPS;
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
  vec3 eye = cameraPosition / uSize + .5, dx = dFdx(vQ), dy = dFdy(vQ);
  vec4 sum = look(vQ + .125 * dx + .375 * dy, eye) + look(vQ - .375 * dx + .125 * dy, eye)
           + look(vQ - .125 * dx - .375 * dy, eye) + look(vQ + .375 * dx - .125 * dy, eye);
  if (sum.a == 0.) discard;
  gl_FragColor = vec4(sum.rgb / sum.a, sum.a / 4.);
}`;

export function deepSponge(lab, size, surfaceColor, cavityColor) {
  const { THREE, camera, renderer, scene } = lab;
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
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, toneMapped: false,
    uniforms: {
      uRounds: { value: 4 }, uPixel: { value: .001 }, uSize: { value: size },
      uShade: { value: shades }, uLine: { value: new THREE.Vector3(0x16 / 255, 0x3d / 255, 0x4b / 255) }
    }
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
  mesh.scale.setScalar(size);
  mesh.onBeforeRender = () => {
    material.uniforms.uPixel.value = 2 * Math.tan(camera.fov * Math.PI / 360) / renderer.domElement.height;
    material.uniformsNeedUpdate = true;
  };
  mesh.setRounds = value => { material.uniforms.uRounds.value = value; };
  return mesh;
}
