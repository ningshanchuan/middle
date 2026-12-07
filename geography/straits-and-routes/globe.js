import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const {places, lanes} = window.Straits;
const radius = 1.002;
const cameraDistance = 3.22;
const radians = Math.PI / 180;

function sphere([lon, lat], r = radius) {
  const a = lon * radians, b = lat * radians;
  return new THREE.Vector3(r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a));
}

function sampleRoute(points) {
  const path = [];
  for (let i = 1; i < points.length; i++) {
    const [lon, lat] = points[i - 1];
    const dx = points[i][0] - lon, dy = points[i][1] - lat;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 1.25));
    for (let j = 0; j < steps; j++) path.push(sphere([lon + dx * j / steps, lat + dy * j / steps], 1.011));
  }
  path.push(sphere(points.at(-1), 1.011));
  return {
    points:path,
    position(t, out) {
      const offset = t * (path.length - 1), index = Math.floor(offset);
      out.lerpVectors(path[index], path[Math.min(index + 1, path.length - 1)], offset - index);
    }
  };
}

function shipGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 48;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(24,24,0,24,24,24);
  grad.addColorStop(0,'#fffef0'); grad.addColorStop(.13,'#fffef0');
  grad.addColorStop(.23,'#fbdf9c'); grad.addColorStop(.43,'#eac7707a'); grad.addColorStop(1,'#eac77000');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,48,48);
  return new THREE.CanvasTexture(canvas);
}

export function buildGlobe(stage, base, density, longitude, onSelect, onStaticFallback) {
  const start = sphere([longitude,20], cameraDistance);
  const ctx = Lab3D.stage(stage, {THREE, OrbitControls, camera:start.toArray(), fov:40,
    minDistance:cameraDistance, maxDistance:cameraDistance, pan:false, lights:false, renderOnDemand:true});
  ctx.controls.enableZoom = false;
  ctx.controls.autoRotateSpeed = -.48;
  ctx.controls.minPolarAngle = .08;
  ctx.controls.maxPolarAngle = Math.PI - .08;
  const cv = ctx.renderer.domElement;
  cv.setAttribute('aria-hidden','true');
  cv.style.touchAction = 'pan-y';

  const geo = new THREE.SphereGeometry(1, 96, 64);
  const baseTexture = new THREE.Texture(base);
  baseTexture.colorSpace = THREE.SRGBColorSpace;
  baseTexture.anisotropy = Math.min(8, ctx.renderer.capabilities.getMaxAnisotropy());
  baseTexture.needsUpdate = true;
  ctx.scene.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:baseTexture})));

  const air = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    vertexShader:'varying vec3 n; varying vec3 v; void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n; varying vec3 v; void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.7);gl_FragColor=vec4(.30,.83,.77,f*.58);}',
    transparent:true, depthWrite:false, side:THREE.BackSide, blending:THREE.AdditiveBlending
  }));
  air.scale.setScalar(1.045);
  ctx.scene.add(air);

  const densityTexture = new THREE.Texture(density);
  densityTexture.colorSpace = THREE.SRGBColorSpace;
  densityTexture.needsUpdate = true;
  const tracks = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:densityTexture, transparent:true,
    depthWrite:false, opacity:.76}));
  tracks.scale.setScalar(1.003);
  ctx.scene.add(tracks);

  const glow = shipGlow();
  const ships = [];
  lanes.forEach((lane, index) => {
    const route = sampleRoute(lane);
    const pathGeometry = new THREE.BufferGeometry().setFromPoints(route.points);
    const line = new THREE.Line(pathGeometry, new THREE.LineBasicMaterial({
      color:index === 0 ? '#ffdb92' : '#84dbc9', transparent:true, opacity:index === 0 ? .95 : index === 2 ? .11 : .38
    }));
    line.scale.setScalar(index === 0 ? 1.002 : 1);
    ctx.scene.add(line);
    if (index === 2) return;
    const count = index === 0 ? 12 : index === 1 ? 5 : 7;
    const material = new THREE.SpriteMaterial({map:glow, color:index === 0 ? '#fff4bb' : '#8ff5ed',
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:index === 0 ? .97 : .8});
    for (let j = 0; j < count; j++) {
      const ship = new THREE.Sprite(material);
      ship.scale.setScalar(index === 0 ? .097 : .067);
      ctx.scene.add(ship);
      ships.push({ship, route, phase:(j + .14 * index) / count, speed:index === 0 ? .033 : .027 + .001 * index});
    }
  });

  const ringGeo = new THREE.RingGeometry(.016,.024,22);
  const dotGeo = new THREE.CircleGeometry(.009,20);
  const pins = places.map(place => {
    const p = sphere(place.point, 1.022);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({color:'#ebf7ed',side:THREE.DoubleSide}));
    ring.position.copy(p);
    ring.lookAt(p.clone().multiplyScalar(2));
    const center = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({color:'#ffe7aa',side:THREE.DoubleSide}));
    center.position.z = .001;
    ring.add(center);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.045,10,7), new THREE.MeshBasicMaterial({visible:false}));
    hit.position.copy(p);
    ctx.scene.add(ring, hit);
    ctx.pickable(hit, place.id);
    return {place, p, ring, hit};
  });
  const labelPosition = sphere(places[0].point, 1.025);
  const label = ctx.label(() => Lab.L(places[0].name), labelPosition, {cls:'pass-label'});
  label.el.setAttribute('aria-hidden','true');
  label.el.style.marginTop = '-22px';

  let selected = places[0];
  let elapsed = 0, moving = false, guide = true, inView = true, lost = false;
  const updateFrame = dt => {
    if (moving && inView) elapsed += dt;
    if (inView) ships.forEach(({ship, route, phase, speed}) => route.position((elapsed * speed + phase) % 1, ship.position));
    pins.forEach(({p, ring, hit}) => { ring.visible = hit.visible = p.dot(ctx.camera.position) > 1.08; });
    label.visible = labelPosition.dot(ctx.camera.position) > 1.18;
  };
  const setMoving = () => {
    ctx.controls.autoRotate = moving && guide && inView && !lost;
    ctx.paused = !moving || !inView || lost;
    ctx.invalidate();
  };
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    setMoving();
  });
  observer.observe(stage);
  cv.addEventListener('webglcontextlost', () => {
    lost = true;
    observer.disconnect();
    setMoving();
    onStaticFallback();
  }, {once:true});
  ctx.controls.addEventListener('start', () => {
    guide = false;
    setMoving();
  });
  ctx.controls.addEventListener('change', () => updateFrame(0));
  ctx.onFrame(updateFrame);
  updateFrame(0);
  ctx.hoverText(id => id === selected.id ? '' : Lab.L(places.find(place => place.id === id).name));
  ctx.onPick(id => { if (id) onSelect(id); });

  return {
    move(value, reduced) { moving = value; guide = value; ctx.controls.enableDamping = !reduced; setMoving(); },
    density(value) { tracks.visible = value; ctx.invalidate(); },
    focus(place, animate, reduced) {
      selected = place;
      pins.forEach(({place:pin, ring}) => {
        ring.material.color.set(pin === place ? '#ffcb6d' : '#ebf7ed');
        ring.scale.setScalar(pin === place ? 1.38 : 1);
      });
      labelPosition.copy(sphere(place.point, 1.025));
      label.set(() => Lab.L(selected.name));
      updateFrame(0);
      ctx.invalidate();
      if (animate) {
        guide = false;
        setMoving();
        const target = sphere([place.point[0], place.point[1] - 5], cameraDistance);
        ctx.controls.enableDamping = !reduced;
        if (reduced) ctx.flyToPose(target.toArray(), [0,0,0], 0);
        else ctx.flyToPose(target.toArray(), [0,0,0], 630);
      }
    },
    turn(direction) {
      guide = false;
      setMoving();
      ctx.camera.position.applyAxisAngle(new THREE.Vector3(0,1,0), direction * 27 * radians);
      ctx.controls.update();
      ctx.invalidate();
    }
  };
}
