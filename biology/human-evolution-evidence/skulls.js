import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const stage = document.getElementById('skullStage');
const controls = document.getElementById('turnControls');
const turn = document.getElementById('turn');
const readout = document.getElementById('turnValue');
const spin = document.getElementById('spin');
const spinLabel = document.getElementById('spinLabel');
const spinIcon = document.getElementById('spinIcon');
const help = document.getElementById('turnHelp');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const labels = {
  play:{ en:'Start rotation', zh:'开始转动' },
  pause:{ en:'Pause rotation', zh:'暂停转动' },
  help:{ en:'A cast is a copy of a fossil. Drag the casts sideways, or turn them with the slider.',
    zh:'复制品是按化石原件制作的。左右拖动模型，或移动滑块来转动它们。' }
};
const fallback = { en:help.textContent, zh:help.dataset.zh };
const angleWords = value => ({ en:`${value} degrees`, zh:`${value} 度` });
Lab.readAll(() => [
  ...Object.values(labels),
  ...Array.from({length:361}, (_, value) => angleWords(value))
].flatMap(({en, zh}) => [[en,'en'],[zh,'zh']]));

async function mount() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha:true, antialias:true });
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha:true, antialias:true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.31;
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  draco.setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const files = ['knm-er-1813', 'knm-er-3733'];
  let assets;
  try {
    assets = await Promise.all(files.map(file => loader.loadAsync(new URL(file + '.glb', import.meta.url).href)));
  } catch {
    renderer.dispose();
    return;
  } finally {
    draco.dispose();
  }

  function light(scene, color, intensity, x, y, z) {
    const lamp = new THREE.DirectionalLight(color, intensity);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  }

  const displays = assets.map(({scene: cast}, index) => {
    const scene = new THREE.Scene();
    const pivot = new THREE.Group();
    const box = new THREE.Box3().setFromObject(cast);
    const center = box.getCenter(new THREE.Vector3());
    cast.position.sub(center);
    pivot.add(cast);
    pivot.scale.setScalar(index === 0 ? 0.94 : 1);
    scene.add(pivot, new THREE.HemisphereLight(0xe7f4ff, 0xad7a61, 2.0));
    light(scene, 0xffead1, 3.2, -3, 4, 5);
    light(scene, 0xd7ffef, 2.0, 3, 2, -5);
    light(scene, 0xf0fbff, .8, 3, -1, 4);
    return { scene, pivot };
  });
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 12);
  camera.position.set(0, .065, 3);
  camera.lookAt(0, 0, 0);
  let width = 0;
  let height = 0;
  let angle = 35;
  let playing = !motion.matches;
  let visible = true;
  let previous = 0;
  let raf = 0;
  let gesture = null;
  let contextReady = true;

  const localize = () => {
    spinLabel.textContent = Lab.L(playing ? labels.pause : labels.play);
    spinIcon.textContent = playing ? 'Ⅱ' : '▶';
    const caption = contextReady ? labels.help : fallback;
    help.dataset.en = caption.en;
    help.dataset.zh = caption.zh;
    help.textContent = Lab.L(caption);
    updateValue(true);
  };

  function updateValue(force = false) {
    const degrees = String(Math.floor(angle));
    const shown = degrees + '°';
    if (force || readout.textContent !== shown) {
      const spoken = Lab.L(angleWords(degrees));
      readout.textContent = shown;
      readout.dataset.readPara = JSON.stringify([spoken]);
      turn.value = degrees;
      turn.setAttribute('aria-valuetext', spoken);
    }
  }

  function draw() {
    if (width === 0 || height === 0) return;
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    const split = Math.floor(width / 2);
    displays.forEach(({ scene, pivot }, index) => {
      const start = index ? split : 0;
      const cellWidth = index ? width - split : split;
      const aspect = cellWidth / height;
      const vertical = Math.max(.44, .51 / aspect);
      camera.left = -vertical * aspect;
      camera.right = vertical * aspect;
      camera.top = vertical;
      camera.bottom = -vertical;
      camera.updateProjectionMatrix();
      pivot.rotation.y = THREE.MathUtils.degToRad(angle);
      renderer.setViewport(start, 0, cellWidth, height);
      renderer.setScissor(start, 0, cellWidth, height);
      renderer.render(scene, camera);
    });
    updateValue();
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    draw();
  }

  function frame(now) {
    raf = 0;
    if (!visible || !playing) return;
    const elapsed = previous ? Math.min(now - previous, 50) : 0;
    previous = now;
    angle = (angle + elapsed * .019) % 360;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function syncAnimation() {
    if (playing && visible) {
      if (!raf) raf = requestAnimationFrame(frame);
    } else {
      cancelAnimationFrame(raf);
      previous = raf = 0;
    }
  }

  function setPlaying(value) {
    playing = value && contextReady;
    localize();
    syncAnimation();
  }

  stage.append(canvas);
  stage.dataset.ready = '';
  controls.hidden = false;
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(stage);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    contextReady = false;
    setPlaying(false);
    delete stage.dataset.ready;
    controls.hidden = true;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextReady = true;
    resize();
    stage.dataset.ready = '';
    controls.hidden = false;
    localize();
  });
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    gesture = { id:e.pointerId, x:e.clientX, y:e.clientY, angle, active:false };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (gesture?.id !== e.pointerId) return;
    const dx = e.clientX - gesture.x;
    if (!gesture.active && (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - gesture.y))) return;
    if (!gesture.active) {
      gesture.active = true;
      gesture.angle = angle;
      stage.dataset.dragging = '';
      setPlaying(false);
    }
    angle = ((gesture.angle + dx * 1.6) % 360 + 360) % 360;
    draw();
  });
  stage.addEventListener('lostpointercapture', () => { gesture = null; delete stage.dataset.dragging; });
  turn.addEventListener('input', () => {
    angle = Number(turn.value);
    if (playing) setPlaying(false);
    draw();
  });
  spin.addEventListener('click', () => setPlaying(!playing));
  motion.addEventListener('change', e => { if (e.matches) setPlaying(false); });
  Lab.onLang(localize);
  setPlaying(playing);
  resize();
}

mount();
