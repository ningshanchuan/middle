import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const app = window.ThreeBodySandbox;
const stage = document.getElementById('orbitStage');
const home = new THREE.Vector3(0, -0.82, 4.25);

let context;
try {
  context = Lab3D.stage(stage, {
    THREE, OrbitControls, camera: home.toArray(), fov: 40,
    lights: false, near: 0.025, far: 110, minDistance: 1.25, maxDistance: 32, pan: false
  });
} catch {
  // The working canvas is already active if WebGL creation fails.
}

if (context && app) activate(context);

function activate(ctx) {
  const { scene, camera, renderer, controls } = ctx, canvas = renderer.domElement;
  const { colors, maxTrail } = app;
  canvas.setAttribute('role', 'img');
  ctx.setHover(false);
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  controls.enablePan = false;

  const backdrop = document.createElement('canvas');
  backdrop.width = backdrop.height = 256;
  const bg = backdrop.getContext('2d');
  const space = bg.createRadialGradient(130, 118, 3, 130, 118, 173);
  space.addColorStop(0, '#142241');
  space.addColorStop(0.6, '#0b1328');
  space.addColorStop(1, '#060b17');
  bg.fillStyle = space;
  bg.fillRect(0, 0, 256, 256);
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
  scene.add(new THREE.Points(sky, new THREE.PointsMaterial({ color: '#95acd8', size: 1.15, sizeAttenuation: false, transparent: true, opacity: 0.58 })));
  scene.add(new THREE.HemisphereLight('#e8f5ff', '#344c88', 2.0));
  const light = new THREE.DirectionalLight('#fff3e7', 2.0);
  light.position.set(-2, 3, 5);
  scene.add(light);

  const glow = glowTexture();
  const ball = new THREE.SphereGeometry(1, 20, 14);
  function bodies(opacity) {
    return colors.map(color => {
      const group = new THREE.Group();
      const mesh = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({
        color, emissive: color, emissiveIntensity: 0.34, roughness: 0.44,
        transparent: opacity < 1, opacity, depthWrite: opacity >= 1
      }));
      mesh.scale.setScalar(0.053);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow, color, transparent: true, opacity: 0.66 * opacity,
        depthWrite: false
      }));
      halo.scale.setScalar(0.59);
      group.add(halo, mesh);
      scene.add(group);
      return group;
    });
  }
  const original = bodies(1), copy = bodies(0.37);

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
      const position = new THREE.BufferAttribute(new Float32Array(maxTrail * 3), 3).setUsage(THREE.DynamicDrawUsage);
      const alpha = new THREE.BufferAttribute(new Float32Array(maxTrail), 1).setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('position', position);
      geometry.setAttribute('strength', alpha);
      const line = new THREE.Line(geometry, new THREE.ShaderMaterial({
        uniforms: { hue: { value: new THREE.Color(color) }, opacity: { value: fade } },
        vertexShader: 'attribute float strength; varying float intensity; void main() { intensity = strength; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform vec3 hue; uniform float opacity; varying float intensity; void main() { gl_FragColor = vec4(hue, opacity * intensity);\n#include <colorspace_fragment>\n}',
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      line.frustumCulled = false;
      scene.add(line);
      return line;
    });
  }
  const brightTrail = trails(0.94), faintTrail = trails(0.38);

  function updateTrails(lines, histories, drawCount, span) {
    lines.forEach((line, i) => {
      const { count, head, values } = histories[i];
      const length = Math.min(drawCount, count);
      line.geometry.setDrawRange(0, length);
      line.scale.setScalar(1 / span);
      if (line.userData.head === head && line.userData.length === length && line.userData.values === values) return;
      Object.assign(line.userData, { head, length, values });
      const { position, strength } = line.geometry.attributes;
      for (let k = 0; k < length; k++) {
        const j = ((head - length + k + maxTrail) % maxTrail) * 3;
        position.setXYZ(k, values[j], values[j + 1], values[j + 2]);
        strength.setX(k, 0.13 + 0.87 * k / Math.max(1, length - 1));
      }
      position.needsUpdate = strength.needsUpdate = true;
    });
  }

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), temp = new THREE.Vector3();
  const view = {
    canvas,
    home() {
      controls.reset();
      camera.position.copy(home);
      controls.target.set(0, 0, 0);
      controls.update();
      camera.updateMatrixWorld();
    },
    project(point) {
      temp.fromArray(point).project(camera);
      if (temp.z > 1 || temp.z < -1) return null;
      return [(temp.x + 1) * canvas.clientWidth / 2, (1 - temp.y) * canvas.clientHeight / 2];
    },
    dragPlane(point, event) {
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
    app.use3d(null);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    canvas.hidden = false;
    app.use3d(view);
  });

  ctx.onFrame((dt, t) => {
    if (lost) return;
    app.tick(dt, t * 1000);
    const data = app.picture();
    if (!data) return;
    original.forEach((body, i) => {
      body.position.fromArray(data.points[i]); body.scale.setScalar(data.radii[i]);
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
    selection.visible = !!data.handles;
    if (data.handles) selection.position.copy(original[data.selected].position);
    updateTrails(brightTrail, data.trails, data.trailCount, data.span);
    updateTrails(faintTrail, data.comparisonTrails, data.ghost ? data.trailCount : 0, data.span);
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
    label.hidden = !data.landmark;
    if (data.landmark) {
      marker.position.fromArray(data.landmark);
      const screen = view.project(data.landmark);
      label.hidden = !screen;
      if (screen) {
        label.textContent = data.landmarkName;
        label.style.transform = 'translate(' + (screen[0] + 9) + 'px,' + (screen[1] + 7) + 'px)';
      }
    }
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
