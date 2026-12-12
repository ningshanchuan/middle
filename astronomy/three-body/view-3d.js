import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const app = window.ThreeBodySandbox;
const stage = document.getElementById('orbitStage');
const home = new THREE.Vector3(2.65, -3.15, 2.5);
const vertical = new THREE.Vector3(0, 0, 1);

class ZUpOrbitControls extends OrbitControls {
  constructor(camera, canvas) {
    camera.up.copy(vertical);
    super(camera, canvas);
  }
}

let context;
try {
  context = Lab3D.stage(stage, {
    THREE, OrbitControls: ZUpOrbitControls, camera: home.toArray(), fov: 40,
    renderOnDemand: true, lights: false, near: 0.025, far: 110, minDistance: 1.25, maxDistance: 32, pan: false
  });
} catch {
  // The working canvas is already active if WebGL creation fails.
}

if (context && app) activate(context);
else app?.use3d(null,true);

function activate(ctx) {
  const { scene, camera, renderer, controls } = ctx, canvas = renderer.domElement;
  const { colors, maxTrail } = app;
  canvas.setAttribute('role', 'img');
  ctx.setHover(false);
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  let width = stage.clientWidth, height = stage.clientHeight;

  // ---- Look (owner: "做最漂亮的模拟页面"): filmic tone mapping + bloom so the stars truly glow.
  // Lab3D calls renderer.render itself; route that call through a composer. Bloom is skipped on small or
  // reduced-motion screens, where the plain renderer (with the same tone mapping) keeps 60 fps.
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wantBloom = () => width >= 640 && !reduced.matches;
  let composer = null, bloom = null, composing = false;
  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), 0.59, 0.5, 0.2);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
    composer.setSize(width, height);
  } catch { composer = null; }
  // Glow slider (owner: 光晕有点大，可改小一下，再让用户设置一下). 0–100 %, default 40 %, remembered per browser.
  const glowInput = document.getElementById('orbitGlow'), glowText = document.getElementById('glowText');
  let glowLevel = 0.4;
  try {
    const saved = localStorage.getItem('threeBodyGlow');
    // R10's flat view saved percentages. The original 3D renderer saves fractions.
    if (saved !== null && +saved >= 0 && +saved <= 100) glowLevel = +saved > 1 ? +saved / 100 : +saved;
  } catch {}
  let haloScale = 1, haloAlpha = 1;
  const applyGlow = () => {
    if (bloom) bloom.strength = 1.1 * glowLevel + (glowLevel > 0 ? 0.15 : 0);
    haloScale = 0.45 + 1.0 * glowLevel; haloAlpha = Math.min(1.2, 0.35 + glowLevel * 1.15);
    if (glowInput) glowInput.value = Math.round(glowLevel * 100);
    if (glowText) glowText.textContent = Math.round(glowLevel * 100) + '%';
  };
  glowInput?.addEventListener('input', () => {
    glowLevel = (+glowInput.value || 0) / 100; applyGlow();
    try { localStorage.setItem('threeBodyGlow', String(glowLevel)); } catch {}
  });
  applyGlow();
  const plainRender = renderer.render.bind(renderer);
  renderer.render = (s, c) => {
    if (composing || !composer || !wantBloom() || glowLevel === 0) return plainRender(s, c);
    composing = true;
    try { composer.render(); } finally { composing = false; }
  };
  new ResizeObserver(([entry]) => {
    ({ width, height } = entry.contentRect);
    if (renderer.getPixelRatio() > 1.5) renderer.setPixelRatio(1.5);
    if (composer && width > 0 && height > 0) composer.setSize(width, height);
  }).observe(stage);

  // Deep-space backdrop: a soft radial vignette with faint teal and violet nebulae (static, one texture).
  const backdrop = document.createElement('canvas');
  backdrop.width = backdrop.height = 512;
  const bg = backdrop.getContext('2d');
  const space = bg.createRadialGradient(260, 236, 6, 260, 236, 360);
  space.addColorStop(0, '#13213f');
  space.addColorStop(0.55, '#0a1226');
  space.addColorStop(1, '#04070f');
  bg.fillStyle = space;
  bg.fillRect(0, 0, 512, 512);
  let nebulaSeed = 917;
  const nrand = () => ((nebulaSeed = (Math.imul(nebulaSeed, 1103515245) + 12345) >>> 0) / 4294967296);
  [['#2bd4c3', 150, 330, 190], ['#7d5cff', 360, 170, 210], ['#ff6f91', 400, 390, 150], ['#3f7bff', 110, 120, 170]].forEach(([c, x, y, r]) => {
    for (let k = 0; k < 7; k++) {
      const cx = x + (nrand() - 0.5) * r * 0.9, cy = y + (nrand() - 0.5) * r * 0.9, rr = r * (0.35 + nrand() * 0.5);
      const g = bg.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, c + '0b'); g.addColorStop(0.55, c + '05'); g.addColorStop(1, c + '00');
      bg.fillStyle = g; bg.fillRect(0, 0, 512, 512);
    }
  });
  scene.background = new THREE.CanvasTexture(backdrop);
  scene.background.colorSpace = THREE.SRGBColorSpace;

  function glowTexture() {
    const image = document.createElement('canvas');
    image.width = image.height = 64;
    const g = image.getContext('2d'), gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.12, '#ffffffc7');
    gradient.addColorStop(0.37, '#ffffff52');
    gradient.addColorStop(0.63, '#ffffff14');
    gradient.addColorStop(1, '#ffffff00');
    g.fillStyle = gradient; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(image);
  }

  // Seeded, static stars rendered in a single draw call.
  const sky = new THREE.BufferGeometry(), stars = new Float32Array(920 * 3);
  let seed = 1731;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < stars.length; i += 3) {
    const z = (2 * random() - 1) * 39, a = random() * Math.PI * 2, radius = Math.sqrt(39 ** 2 - z * z);
    stars[i] = radius * Math.cos(a); stars[i + 1] = radius * Math.sin(a); stars[i + 2] = z;
  }
  sky.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, '#ffffff'); r.addColorStop(0.35, '#ffffffaa'); r.addColorStop(1, '#ffffff00'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  scene.add(new THREE.Points(sky, new THREE.PointsMaterial({ color: '#9fb4dc', size: 2.0, map: dot, sizeAttenuation: false, transparent: true, opacity: 0.6, depthWrite: false })));
  // A second, sparse layer of brighter, slightly tinted stars gives the sky depth.
  const brightSky = new THREE.BufferGeometry(), bright = new Float32Array(140 * 3), tints = new Float32Array(140 * 3);
  const palette = [[1, 0.93, 0.82], [0.78, 0.86, 1], [1, 1, 1], [1, 0.8, 0.7]];
  for (let i = 0; i < bright.length; i += 3) {
    const z = (2 * random() - 1) * 37, a = random() * Math.PI * 2, radius = Math.sqrt(37 ** 2 - z * z);
    bright[i] = radius * Math.cos(a); bright[i + 1] = radius * Math.sin(a); bright[i + 2] = z;
    tints.set(palette[Math.floor(random() * palette.length)], i);
  }
  brightSky.setAttribute('position', new THREE.BufferAttribute(bright, 3));
  brightSky.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  scene.add(new THREE.Points(brightSky, new THREE.PointsMaterial({ size: 3.4, map: dot, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })));
  scene.add(new THREE.HemisphereLight('#e8f5ff', '#344c88', 2.0));
  const light = new THREE.DirectionalLight('#fff3e7', 2.0);
  light.position.set(-2, 3, 5);
  scene.add(light);

  // Reference plane: fine glowing grid lines that fade out with distance, instead of a hard-edged grid.
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShaderMaterial({
    uniforms: { lineColor: { value: new THREE.Color('#6f93c4') }, axisColor: { value: new THREE.Color('#8fe3d6') } },
    vertexShader: `varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform vec3 lineColor, axisColor; varying vec2 p;
      float gridLine(vec2 q, float step) { vec2 g = abs(fract(q / step - 0.5) - 0.5) / fwidth(q / step); return 1.0 - min(min(g.x, g.y), 1.0); }
      void main(){
        float fade = 1.0 - smoothstep(0.9, 3.6, length(p));
        float fine = gridLine(p, 0.3142) * 0.55, coarse = gridLine(p, 1.2566);
        float axis = (1.0 - min(abs(p.x) / fwidth(p.x), 1.0)) + (1.0 - min(abs(p.y) / fwidth(p.y), 1.0));
        vec3 col = mix(lineColor, axisColor, clamp(axis, 0.0, 1.0));
        float a = max(max(fine, coarse) * 0.19, clamp(axis, 0.0, 1.0) * 0.2) * fade;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, extensions: { derivatives: true }
  }));
  grid.renderOrder = -1;
  scene.add(grid);

  function lines(length, color, opacity) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(length * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color, opacity, transparent: true, depthWrite: false }));
    lines.frustumCulled = false;
    scene.add(lines);
    return lines;
  }
  const drops = lines(6, '#a6c5e6', 0.42), nodes = lines(2, '#ffd889', 0.72);
  const footprintGeometry = new THREE.RingGeometry(0.019, 0.025, 18);
  const footprints = colors.map(color => {
    const ring = new THREE.Mesh(footprintGeometry, new THREE.MeshBasicMaterial({
      color, opacity: 0.46, transparent: true, depthWrite: false, side: THREE.DoubleSide
    }));
    scene.add(ring);
    return ring;
  });

  const glow = glowTexture();
  const ball = new THREE.SphereGeometry(1, 20, 14);
  function bodies(opacity) {
    return colors.map(color => {
      const group = new THREE.Group();
      // A white-hot core tinted by the body's colour, bright enough to bloom; an additive halo around it.
      const core = new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.45);
      const mesh = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({
        color: core, emissive: color, emissiveIntensity: 1.35, roughness: 0.35,
        transparent: opacity < 1, opacity, depthWrite: opacity >= 1
      }));
      mesh.scale.setScalar(0.053);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow, color, transparent: true, opacity: 0.72 * opacity,
        depthWrite: false, blending: THREE.AdditiveBlending
      }));
      halo.scale.setScalar(0.59);
      group.add(halo, mesh);
      scene.add(group);
      return group;
    });
  }
  const original = bodies(1), copy = bodies(0.37);
  const nudge = new THREE.ArrowHelper(vertical, new THREE.Vector3(), 1, '#fff7ac');
  // Keep even tiny changes visible on top of the luminous star.
  for (const part of [nudge.line, nudge.cone]) {
    part.material.depthTest = false;
    part.material.transparent = true;
    part.renderOrder = 10;
  }
  scene.add(nudge);

  const selection = new THREE.Sprite(new THREE.SpriteMaterial({
    map: markerTexture(), color: '#e4f4ff', transparent: true, depthWrite: false, opacity: 0.8
  }));
  selection.scale.setScalar(0.25);
  const marker = selection.clone();
  marker.material = marker.material.clone();
  marker.scale.setScalar(0.13);
  const label = document.createElement('span');
  label.className = 'trojan-label';
  stage.append(label);
  scene.add(selection, marker);
  const arrows = colors.map(color => {
    const arrow = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, color);
    scene.add(arrow);
    return arrow;
  });
  const restHandles = colors.map(color => {
    const handle = new THREE.Sprite(new THREE.SpriteMaterial({
      map: selection.material.map, color, transparent: true, depthWrite: false
    }));
    handle.scale.setScalar(0.09);
    scene.add(handle);
    return handle;
  });
  const direction = new THREE.Vector3(), tip = new THREE.Vector3();

  const referenceGeometry = new THREE.BufferGeometry();
  const reference = new THREE.Line(referenceGeometry, new THREE.LineBasicMaterial({
    color: '#aaabd0', transparent: true, opacity: 0.26, depthWrite: false
  }));
  scene.add(reference);
  let referenceData = null;
  const edges = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({
    color: '#b1caee', transparent: true, opacity: 0.37, depthWrite: false
  }));
  edges.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
  edges.frustumCulled = false;
  scene.add(edges);

  function trails(fade) {
    return colors.map(color => {
      const geometry = new THREE.BufferGeometry();
      const position = new THREE.BufferAttribute(new Float32Array((maxTrail + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage);
      const age = new THREE.BufferAttribute(new Float32Array(maxTrail + 1), 1).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('position', position);
      geometry.setAttribute('age', age);
      const line = new THREE.Line(geometry, new THREE.ShaderMaterial({
        uniforms: {
          hue: { value: new THREE.Color(color) }, opacity: { value: fade },
          phase: { value: 0 }, windowSize: { value: maxTrail }, inverseSpan: { value: 1 },
          warm: { value: new THREE.Color('#ff966c') }, cool: { value: new THREE.Color('#639bff') }
        },
        vertexShader: `
          attribute float age;
          uniform float phase, windowSize, inverseSpan;
          varying float intensity, height;
          void main() {
            float remaining = max(0.0, 1.0 - max(0.0, age + phase) / windowSize);
            intensity = remaining * remaining;
            height = position.z * inverseSpan;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          uniform vec3 hue, warm, cool;
          uniform float opacity;
          varying float intensity, height;
          void main() {
            vec3 tint = mix(hue, height >= 0.0 ? warm : cool, 0.69 * (1.0 - exp(-5.0 * abs(height))));
            // Brighter, whiter near the body (the newest part of the trail), so the head glows under bloom.
            vec3 hot = mix(tint, vec3(1.0), 0.2 * intensity * intensity);
            gl_FragColor = vec4(hot * (0.8 + 0.7 * intensity), opacity * intensity);
            #include <colorspace_fragment>
          }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      line.frustumCulled = false;
      scene.add(line);
      return line;
    });
  }
  const brightTrail = trails(0.94), faintTrail = trails(0.38);

  function updateTrails(lines, histories, points, drawCount, span, phase, active, ages) {
    lines.forEach((line, i) => {
      const { count, head, values } = histories[i];
      const length = Math.min(drawCount, count);
      const addTip = !active || active[i];
      const elapsed = ages?.[i] ?? 0;
      line.visible = length > 0 && elapsed < drawCount;
      if (!line.visible) return;
      const inverseSpan = 1 / span, uniforms = line.material.uniforms;
      line.scale.setScalar(inverseSpan);
      uniforms.inverseSpan.value = inverseSpan;
      uniforms.windowSize.value = Math.max(1, drawCount - 1);
      uniforms.phase.value = phase + elapsed;
      const { position, age } = line.geometry.attributes;
      if (line.userData.head !== head || line.userData.length !== length || line.userData.values !== values || line.userData.addTip !== addTip) {
        Object.assign(line.userData, { head, length, values, addTip });
        for (let k = 0; k < length; k++) {
          const j = ((head - length + k + maxTrail) % maxTrail) * 3;
          position.setXYZ(k, values[j], values[j + 1], values[j + 2]);
          age.setX(k, length - 1 - k);
        }
        age.setX(length, -1);
        age.needsUpdate = true;
        position.addUpdateRange(0, (length + 1) * 3);
        line.geometry.setDrawRange(0, addTip ? length + 1 : length);
      } else {
        position.addUpdateRange(length * 3, 3);
      }
      if (addTip) {
        const [x, y, z] = points[i];
        position.setXYZ(length, x * span, y * span, z * span);
      }
      position.needsUpdate = true;
    });
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), temp = new THREE.Vector3();
  let dragging = false, autoStart = 0, spin = 0;
  // Opening shot: the camera glides in from far out to the home view (skipped for reduced motion).
  const introTarget = camera.position.clone();
  let intro = !reduced.matches;
  reduced.addEventListener('change', () => { if (reduced.matches && intro) setPose(introTarget); });
  if (intro) camera.position.copy(introTarget).multiplyScalar(2.1).applyAxisAngle(vertical, -0.5);
  controls.addEventListener('start', () => { intro = false; });
  controls.addEventListener('start', () => { dragging = true; spin = 0; });
  controls.addEventListener('end', () => { dragging = false; autoStart = performance.now() + 450; });
  function setPose(position) {
    intro = false;
    const damping = controls.enableDamping;
    controls.enableDamping = false;
    controls.reset();
    spin = 0;
    camera.position.copy(position);
    controls.target.set(0, 0, 0);
    controls.update();
    controls.enableDamping = damping;
    camera.updateMatrixWorld();
  }
  const view = {
    canvas,
    zoom(factor) {
      intro = false;
      const offset = camera.position.clone().sub(controls.target);
      offset.setLength(THREE.MathUtils.clamp(offset.length()/factor,controls.minDistance,controls.maxDistance));
      camera.position.copy(controls.target).add(offset);
      controls.update();
    },
    turn(key) {
      intro = false;
      const axis = key==='a' || key==='d' ? vertical : new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      camera.position.applyAxisAngle(axis, key==='a' || key==='w' ? 0.12 : -0.12);
      controls.update();
    },
    active(value) { ctx.paused = !value; },
    show(value) { canvas.hidden = !value; if (!value) label.hidden = true; },
    home() { setPose(home); },
    edge() {
      setPose(new THREE.Vector3(camera.position.distanceTo(controls.target), 0, 0));
    },
    project(point) {
      temp.fromArray(point).project(camera);
      if (temp.z > 1 || temp.z < -1) return null;
      return [(temp.x + 1) * width / 2, (1 - temp.y) * height / 2];
    },
    dragPlane(point, event) {
      intro = false;
      const p = new THREE.Vector3().fromArray(point), normal = camera.getWorldDirection(new THREE.Vector3());
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, p);
      const rect = canvas.getBoundingClientRect();
      const intersect = (e, out) => {
        ndc.set((e.clientX - rect.left) * 2 / rect.width - 1, 1 - (e.clientY - rect.top) * 2 / rect.height);
        ray.setFromCamera(ndc, camera);
        return ray.ray.intersectPlane(plane, out);
      };
      const initial = intersect(event, new THREE.Vector3());
      if (!initial) return null;
      const hit = new THREE.Vector3();
      return e => intersect(e, hit) && hit.sub(initial).toArray();
    }
  };

  let lost = false;
  app.use3d(view);
  app.setupDrag(canvas, view);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    canvas.hidden = true;
    label.hidden = true;
    app.use3d(null,true);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    canvas.hidden = false;
    app.use3d(view);
  });

  ctx.onFrame((dt, t) => {
    if (lost) return;
    app.tick(dt, t * 1000);
    if (intro) {
      camera.position.lerp(introTarget, -Math.expm1(-dt / 0.85));
      camera.lookAt(controls.target);
      if (camera.position.distanceTo(introTarget) < 0.01) { camera.position.copy(introTarget); intro = false; }
    }
    const data = app.picture();
    if (!data) return;
    if (app.canRotate() && !dragging && t * 1000 > autoStart) {
      spin += (0.115 - spin) * -Math.expm1(-dt / 0.65);
      camera.position.applyAxisAngle(vertical, spin * dt);
      camera.lookAt(controls.target);
    } else spin = 0;
    camera.updateMatrixWorld();
    const drop = drops.geometry.attributes.position;
    original.forEach((body, i) => {
      body.visible = data.active[i];
      body.position.fromArray(data.points[i]);
      body.scale.setScalar(data.physicalRadii ? 1 : data.radii[i]);
      const [halo, mesh] = body.children, radius = data.physicalRadii?.[i];
      mesh.scale.setScalar(radius ?? 0.053);
      halo.scale.setScalar((radius === undefined ? 0.59 : Math.max(0.16, radius * 2 + 0.09)) * haloScale);
      halo.material.opacity = 0.72 * haloAlpha;
      const [x, y, z] = data.points[i];
      const ring = footprints[i];
      ring.material.opacity = 0.46 * Math.min(1, Math.abs(z) * 14);
      ring.visible = body.visible && ring.material.opacity > 0;
      ring.position.set(x, y, 0);
      drop.setXYZ(i * 2, x, y, body.visible ? z : 0);
      drop.setXYZ(i * 2 + 1, x, y, 0);
      copy[i].visible = !!data.ghost;
      if (data.ghost) {
        copy[i].position.fromArray(data.ghost[i]);
        copy[i].scale.setScalar(0.9 * data.radii[i]);
      }
      const arrow = arrows[i], handle = data.handles?.[i];
      restHandles[i].visible = !!handle?.atRest;
      if (handle?.atRest) restHandles[i].position.fromArray(handle.tip);
      arrow.visible = !!handle && !handle.atRest;
      if (arrow.visible) {
        arrow.position.copy(body.position);
        tip.fromArray(handle.tip);
        direction.subVectors(tip, body.position);
        arrow.setLength(direction.length(), 0.087, 0.061);
        arrow.setDirection(direction.normalize());
      }
    });
    drop.needsUpdate = true;
    nodes.visible = data.node !== undefined;
    if (nodes.visible) {
      const positions = nodes.geometry.attributes.position;
      const x = Math.cos(data.node) * 1.52, y = Math.sin(data.node) * 1.52;
      positions.setXYZ(0, -x, -y, 0);
      positions.setXYZ(1, x, y, 0);
      positions.needsUpdate = true;
    }
    nudge.visible = !!data.vector;
    if (data.vector) {
      nudge.position.fromArray(data.vector[0]);
      direction.fromArray(data.vector[1]).sub(nudge.position);
      nudge.setLength(Math.max(0.23,direction.length()),0.075,0.07);
      if (direction.lengthSq()) nudge.setDirection(direction.normalize());
    }
    selection.visible = !!data.handles;
    if (data.handles) selection.position.copy(original[data.selected].position);
    updateTrails(brightTrail, data.trails, data.points, data.trailCount, data.span, data.trailPhase, data.active, data.trailAges);
    updateTrails(faintTrail, data.comparisonTrails, data.ghost, data.ghost ? data.trailCount : 0, data.span, data.trailPhase);
    reference.visible = !!data.reference && data.trailCount > 0;
    if (data.reference && referenceData !== data.reference) {
      referenceData = data.reference;
      referenceGeometry.setFromPoints(referenceData[0].map(p => new THREE.Vector3().fromArray(p)));
    }
    reference.scale.setScalar(1 / data.span);
    edges.visible = !!data.edge;
    if (data.edge) {
      const points = data.edge === 'triangle' ? [...data.points, data.points[0]]
        : data.landmark ? [data.points[0], data.points[1], data.landmark, data.points[0]]
          : [data.points[0], data.points[2]];
      points.forEach(([x, y, z], i) => edges.geometry.attributes.position.setXYZ(i, x, y, z));
      edges.geometry.attributes.position.needsUpdate = true;
      edges.geometry.setDrawRange(0, points.length);
    }
    marker.visible = !!data.landmark;
    let screen;
    if (data.landmark) {
      marker.position.fromArray(data.landmark);
      screen = view.project(data.landmark);
      if (screen) {
        if (label.textContent !== data.landmarkName) label.textContent = data.landmarkName;
        label.style.transform = 'translate(' + (screen[0] + 9) + 'px,' + (screen[1] + 7) + 'px)';
      }
    }
    if (label.hidden === !!screen) label.hidden = !screen;
  });
}

function markerTexture() {
  const image = document.createElement('canvas');
  image.width = image.height = 40;
  const ctx = image.getContext('2d');
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(20, 20, 17, 0, Math.PI * 2); ctx.stroke();
  return new THREE.CanvasTexture(image);
}
