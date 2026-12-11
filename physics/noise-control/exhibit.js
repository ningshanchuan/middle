import { clamp, createMap, mapHeight, mapWidth, readLevel, stops, wallHandleY } from './map.js';
import { quiz } from './quiz.js';

const get = id => document.getElementById(id);
const pair = (en, zh) => ({ en, zh });
const copy = {
  pause: pair('Pause motion', '暂停动画'),
  resume: pair('Play motion', '播放动画'),
  on: pair('On', '开启'),
  off: pair('Off', '关闭'),
  meter: pair('Move the sound meter', '移动声级计'),
  wall: pair('Slide the noise barrier', '移动声屏障'),
  decibels: pair('dB', '分贝'),
  hertz: pair('Hz', '赫兹'),
  minutes: pair('min', '分钟'),
  meters: pair('m', '米'),
  times: pair('times the reference', '倍参照暴露量'),
  blocked: pair('The wall blocks the direct path. Some sound still spreads over the top.', '屏障挡住直达声，仍有一些声音绕过顶部。'),
  grazing: pair('The straight path just touches the top of the wall.', '直线路径刚好擦过屏障顶部。'),
  clear: pair('Sound has a straight path over the wall to the listener.', '声音可以沿直线路径越过屏障，到达听者。'),
  photo: pair('Clear panels curve above the motorway on the A16.', 'A16 公路旁的透明屏板弯向车道上方。'),
  description: pair('Watch sound cross a street, move a noise barrier, and compare what reaches the library.', '观察声波怎样穿过街道。移动声屏障，比较传到图书馆的声音。')
};
const layouts = {
  A: { traffic: 82, wall: 44, enabled: false },
  B: { traffic: 86, wall: 44, enabled: true }
};
const initial = { ...layouts.B, trees: 73, x: stops.library[0], y: stops.library[1] };
const state = { ...initial };
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionPreference.matches;

const probe = get('probe-pin');
const wallPin = get('wall-pin');
const wallSwitch = get('wall-toggle');
const motionButtons = [...document.querySelectorAll('[data-motion]')];
const stopButtons = [...document.querySelectorAll('[data-loc]')];
const layoutButtons = [...document.querySelectorAll('[data-layout]')];
const streetCanvas = get('street-canvas');
const waveCanvas = get('wave-canvas');
const sightCanvas = get('sight-canvas');
const drawMap = createMap(streetCanvas);
const controls = {
  traffic: get('traffic'), wall: get('wall'), trees: get('trees'),
  pitch: get('pitch'), amplitude: get('amplitude'), surface: get('surface'),
  level: get('level'), minutes: get('minutes'), height: get('height')
};

function units(value, unit, lang = Lab.lang) {
  return `${value} ${copy[unit][lang]}`;
}

function display(id, value, spoken = value) {
  const el = get(id);
  if (el.textContent !== value) el.textContent = value;
  if (el.getAttribute('aria-label') !== spoken) el.setAttribute('aria-label', spoken);
}

function displayRange(key, value) {
  display(`${key}-value`, value);
  controls[key].setAttribute('aria-valuetext', value);
}

function streetReadings(lang = Lab.lang) {
  const at = (x, y, settings) => units(Math.round(readLevel(x, y, settings)), 'decibels', lang);
  const readings = {
    'probe-level': at(state.x, state.y, state),
    'layout-a': at(state.x, state.y, layouts.A),
    'layout-b': at(state.x, state.y, layouts.B),
    'traffic-value': units(state.traffic, 'decibels', lang),
    'wall-value': `${state.wall}%`,
    'trees-value': `${state.trees}%`
  };
  for (const [key, [x, y]] of Object.entries(stops)) readings[`${key}-level`] = at(x, y, state);
  return readings;
}

function updateStreet() {
  const readings = streetReadings();
  for (const [id, value] of Object.entries(readings)) display(id, value);
  for (const key of ['traffic', 'wall', 'trees']) {
    controls[key].value = state[key];
    controls[key].setAttribute('aria-valuetext', readings[`${key}-value`]);
  }
  probe.style.left = `${state.x / mapWidth * 100}%`;
  probe.style.top = `${state.y / mapHeight * 100}%`;
  probe.title = Lab.L(copy.meter);
  wallPin.style.left = `${state.wall}%`;
  wallPin.style.top = `${wallHandleY / mapHeight * 100}%`;
  wallPin.title = Lab.L(copy.wall);
  wallPin.hidden = !state.enabled;
  wallSwitch.setAttribute('aria-pressed', state.enabled);
  get('wall-state').textContent = Lab.L(state.enabled ? copy.on : copy.off);
  const level = readLevel(state.x, state.y, state);
  get('probe-gauge').style.width = `${clamp((level - 42) / 51, 0, 1) * 100}%`;
  for (const button of stopButtons) {
    const [x, y] = stops[button.dataset.loc];
    button.setAttribute('aria-pressed', state.x === x && state.y === y);
  }
  for (const button of layoutButtons) {
    const layout = layouts[button.dataset.layout];
    button.setAttribute('aria-pressed', state.enabled === layout.enabled && state.traffic === layout.traffic
      && (!layout.enabled || state.wall === layout.wall));
  }
  streetDirty = true;
  requestDraw();
}

function moveProbe(x, y) {
  state.x = Math.round(clamp(x, 62, 658));
  state.y = Math.round(clamp(y, 100, 297));
  updateStreet();
}

function moveWall(percent) {
  state.wall = Math.round(clamp(percent, 18, 82));
  updateStreet();
}

function pointInMap(event) {
  const bounds = streetCanvas.getBoundingClientRect();
  return [(event.clientX - bounds.left) * mapWidth / bounds.width,
    (event.clientY - bounds.top) * mapHeight / bounds.height];
}

function onGrip(button, move) {
  let drag = null;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    const [x, y] = pointInMap(event);
    drag = { id: event.pointerId, x, y, probeX: state.x, probeY: state.y, wall: state.wall };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const [x, y] = pointInMap(event);
    move(drag, x - drag.x, y - drag.y);
  });
  button.addEventListener('lostpointercapture', () => { drag = null; });
}
onGrip(probe, (origin, dx, dy) => moveProbe(origin.probeX + dx, origin.probeY + dy));
onGrip(wallPin, (origin, dx) => moveWall(origin.wall + dx / mapWidth * 100));
probe.addEventListener('click', event => {
  if (event.detail !== 0) return;
  const locations = Object.values(stops);
  const current = locations.findIndex(([x, y]) => state.x === x && state.y === y);
  moveProbe(...locations[(current + 1) % locations.length]);
});
wallPin.addEventListener('click', event => {
  if (event.detail === 0) controls.wall.focus();
});
streetCanvas.addEventListener('click', event => {
  const [x, y] = pointInMap(event);
  if (y <= 297) moveProbe(x, y);
});
probe.addEventListener('keydown', event => {
  const delta = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
  if (!delta) return;
  event.preventDefault();
  moveProbe(state.x + delta[0], state.y + delta[1]);
});
wallPin.addEventListener('keydown', event => {
  const next = { ArrowLeft: state.wall - 3, ArrowRight: state.wall + 3, Home: 18, End: 82 }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  moveWall(next);
});

for (const key of ['traffic', 'wall', 'trees']) {
  controls[key].addEventListener('input', () => {
    state[key] = controls[key].valueAsNumber;
    if (key === 'wall') state.enabled = true;
    updateStreet();
  });
}
for (const button of stopButtons) {
  button.addEventListener('click', () => moveProbe(...stops[button.dataset.loc]));
}
for (const button of layoutButtons) {
  button.addEventListener('click', () => {
    Object.assign(state, layouts[button.dataset.layout]);
    updateStreet();
  });
}
wallSwitch.addEventListener('click', () => {
  state.enabled = !state.enabled;
  updateStreet();
});
get('reset').addEventListener('click', () => {
  Object.assign(state, initial);
  updateStreet();
});

function otherReadings(lang = Lab.lang) {
  const level = controls.level.valueAsNumber;
  const minutes = controls.minutes.valueAsNumber;
  const exposure = minutes / 20 * 10 ** ((level - 80) / 10);
  return {
    'pitch-value': units(controls.pitch.value, 'hertz', lang),
    'amplitude-value': `${controls.amplitude.value}%`,
    'level-value': units(level, 'decibels', lang),
    'minutes-value': units(minutes, 'minutes', lang),
    'height-value': units(controls.height.value, 'meters', lang),
    'dose-value': `${+exposure.toFixed(2)}×`
  };
}

function updateReadings() {
  const values = otherReadings();
  for (const key of ['pitch', 'amplitude', 'level', 'minutes', 'height']) {
    displayRange(key, values[`${key}-value`]);
  }
  const ratio = parseFloat(values['dose-value']);
  display('dose-value', values['dose-value'], `${ratio} ${Lab.L(copy.times)}`);
  get('dose-bar').style.width = `${ratio * 25}%`;
}

const sightCtx = sightCanvas.getContext('2d');
function drawSight() {
  const { width, height } = sightCanvas;
  const ratio = Math.min(2, devicePixelRatio || 1);
  const ground = height - 13 * ratio;
  const meter = ground / 9.5;
  const source = [width * .16, ground - meter];
  const wall = [width * .5, ground - 3 * meter];
  const receiverHeight = controls.height.valueAsNumber;
  const listener = [width * .84, ground - receiverHeight * meter];
  sightCtx.clearRect(0, 0, width, height);
  sightCtx.fillStyle = '#547189';
  sightCtx.fillRect(0, ground, width, 1.5 * ratio);

  sightCtx.lineWidth = 2 * ratio;
  sightCtx.strokeStyle = receiverHeight < 5 ? '#9ab1c3' : '#89efcd';
  sightCtx.setLineDash(receiverHeight < 5 ? [4 * ratio, 5 * ratio] : []);
  sightCtx.beginPath();
  sightCtx.moveTo(...source);
  sightCtx.lineTo(...listener);
  sightCtx.stroke();

  if (receiverHeight < 5) {
    sightCtx.strokeStyle = '#ffc187';
    sightCtx.setLineDash([9 * ratio, 5 * ratio]);
    sightCtx.beginPath();
    sightCtx.moveTo(...source);
    sightCtx.quadraticCurveTo(wall[0], wall[1] - 4 * meter, ...listener);
    sightCtx.stroke();
  }
  sightCtx.setLineDash([]);
  sightCtx.fillStyle = '#ffc187';
  sightCtx.fillRect(wall[0] - 3 * ratio, wall[1], 6 * ratio, 3 * meter);
  for (const [point, color] of [[source, '#ffc187'], [listener, '#89efcd']]) {
    sightCtx.fillStyle = color;
    sightCtx.beginPath();
    sightCtx.arc(...point, 5 * ratio, 0, 2 * Math.PI);
    sightCtx.fill();
  }
  const status = receiverHeight < 5 ? copy.blocked : receiverHeight === 5 ? copy.grazing : copy.clear;
  display('sight-status', Lab.L(status));
}

const waveCtx = waveCanvas.getContext('2d');
function drawWave(sweepTime) {
  const width = waveCanvas.width, height = waveCanvas.height;
  const ratio = Math.min(2, devicePixelRatio || 1);
  const left = 12 * ratio, right = width - left;
  const top = 39 * ratio, bottom = height - 26 * ratio;
  const middle = (top + bottom) / 2;
  waveCtx.clearRect(0, 0, width, height);
  for (let i = 0; i <= 16; i++) {
    const x = left + (right - left) * i / 16;
    waveCtx.fillStyle = i % 4 === 0 ? '#355168' : '#22384c';
    waveCtx.fillRect(x, top, 1, bottom - top);
  }
  for (let i = 0; i <= 4; i++) {
    const y = top + (bottom - top) * i / 4;
    waveCtx.fillStyle = i === 2 ? '#618298' : '#2b4359';
    waveCtx.fillRect(left, y, right - left, 1);
  }

  const frequency = controls.pitch.valueAsNumber;
  const amplitude = controls.amplitude.valueAsNumber / 100 * (bottom - top) * .45;
  const reflection = controls.surface.value === 'hard' ? .73 : .29;
  const centers = [.135, .405, .655, .875];
  for (let index = 0; index < centers.length; index++) {
    const center = centers[index];
    const stroke = index === 0 ? '#8ff5d1' : '#ffc187';
    waveCtx.strokeStyle = stroke;
    waveCtx.lineWidth = 2 * ratio;
    waveCtx.setLineDash(index === 0 ? [] : [5 * ratio, 3 * ratio]);
    waveCtx.beginPath();
    for (let i = 0; i <= 130; i++) {
      const local = i / 130;
      const x = left + (center + (local - .5) * .23) * (right - left);
      const envelope = Math.sin(Math.PI * local) ** 1.7;
      const displacement = Math.sin(2 * Math.PI * frequency * .015 * local);
      const y = middle - displacement * envelope * amplitude * reflection ** index;
      if (i === 0) waveCtx.moveTo(x, y);
      else waveCtx.lineTo(x, y);
    }
    waveCtx.stroke();
  }
  waveCtx.setLineDash([]);
  if (sweepTime >= 2.45) return;
  const position = left + (right - left) * sweepTime / 2.45;
  const glow = waveCtx.createLinearGradient(position - 32 * ratio, 0, position + ratio, 0);
  glow.addColorStop(0, '#9ce9ec00');
  glow.addColorStop(1, '#9ce9ec32');
  waveCtx.fillStyle = glow;
  waveCtx.fillRect(Math.max(left, position - 32 * ratio), top, Math.min(33 * ratio, position - left + ratio), bottom - top);
  waveCtx.fillStyle = '#a9eef1ac';
  waveCtx.fillRect(position, top, ratio, bottom - top);
}

let streetSeen = false, waveSeen = false;
let streetDirty = true, waveDirty = true;
let streetTime = .55, sweep = 2.45, request = 0, previous = 0;

function frame(now) {
  request = 0;
  const dt = previous ? Math.min(.05, (now - previous) / 1000) : 0;
  const streetRuns = !paused && streetSeen;
  const waveRuns = !paused && waveSeen && sweep < 2.45;
  if (streetRuns) streetTime += dt;
  if (waveRuns) sweep = Math.min(2.45, sweep + dt);
  if (streetRuns || streetDirty) drawMap(state, streetTime);
  if (waveRuns || waveDirty) drawWave(paused ? 2.45 : sweep);
  streetDirty = waveDirty = false;
  if (!paused && (streetSeen || (waveSeen && sweep < 2.45))) {
    previous = now;
    requestDraw();
  } else {
    previous = 0;
  }
}

function requestDraw() {
  if (!request) request = requestAnimationFrame(frame);
}

function setPaused(value) {
  paused = value;
  for (const button of motionButtons) button.textContent = Lab.L(paused ? copy.resume : copy.pause);
  waveDirty = true;
  requestDraw();
}

for (const button of motionButtons) button.addEventListener('click', () => setPaused(!paused));
motionPreference.addEventListener('change', event => setPaused(event.matches));
for (const key of ['pitch', 'amplitude', 'surface']) {
  controls[key].addEventListener('input', () => {
    sweep = 0;
    waveDirty = true;
    updateReadings();
    requestDraw();
  });
}
for (const key of ['level', 'minutes']) controls[key].addEventListener('input', updateReadings);
controls.height.addEventListener('input', () => {
  updateReadings();
  drawSight();
});

const staticCopy = [...document.querySelectorAll('.nc-hero [data-zh], main [data-zh], .lab-nav [data-zh]')]
  .map(el => pair((el.dataset.en ?? el.textContent).trim(), el.dataset.zh));
const toRows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);

Lab.ready(() => {
  // Unpublished catalog entries also need a breadcrumb on their direct lesson URL.
  const topic = Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
  if (!Lab.topic && topic) {
    const crumb = document.querySelector('.lab-nav .crumb');
    const leaf = document.createElement('span');
    const title = document.createElement('span');
    leaf.className = 't';
    title.dataset.en = topic.en;
    title.dataset.zh = topic.zh;
    leaf.append('/ ', title);
    crumb?.append(leaf);
    Lab.onLang(() => {
      title.textContent = Lab.L(topic);
      document.title = `${Lab.L(topic)} · ${Lab.L(Lab.UI.home)}`;
    });
  }
  const quizHost = get('quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  quizHost.querySelector('.qtext').tabIndex = -1;
  quizHost.querySelector('.feedback').tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.matches('.opt')) quizHost.querySelector('.feedback').focus();
    if (event.target.matches('.qnext')) quizHost.querySelector('.qtext').focus();
  });
  Lab.readAll(() => [
    ...toRows([...staticCopy, ...Object.values(copy), ...(topic ? [topic] : [])]),
    ...['en', 'zh'].flatMap(lang => [
      ...Object.values({ ...streetReadings(lang), ...otherReadings(lang) }).map(line => [line, lang]),
      [`${parseFloat(otherReadings(lang)['dose-value'])} ${copy.times[lang]}`, lang]
    ])
  ]);
  if (Lab.collectAll) Lab.registerPool(['en', 'zh'].flatMap(lang => {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    return [
      right[lang], nextQ[lang], again[lang],
      ...quiz.map(item => wrong[lang] + item.options[item.answer][lang]),
      ...quiz.map((_, index) => q[lang].replace('{n}', index + 1).replace('{t}', quiz.length)),
      ...Array.from({ length: quiz.length + 1 }, (_, score) =>
        done[lang].replace('{s}', score).replace('{t}', quiz.length)),
      ...quiz.flatMap(item => [item.q, ...item.options, item.explain].map(line => line[lang]))
    ].map(line => [line, lang]);
  }));
  const size = new ResizeObserver(entries => {
    const ratio = Math.min(2, devicePixelRatio || 1);
    for (const { target, contentRect } of entries) {
      target.width = Math.max(1, Math.round(contentRect.width * ratio));
      target.height = Math.max(1, Math.round(contentRect.height * ratio));
      if (target === streetCanvas) streetDirty = true;
      if (target === waveCanvas) waveDirty = true;
      if (target === sightCanvas) drawSight();
    }
    requestDraw();
  });
  const seen = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === streetCanvas) streetSeen = entry.isIntersecting;
      else {
        if (entry.isIntersecting && !waveSeen) sweep = 0;
        waveSeen = entry.isIntersecting;
      }
    }
    requestDraw();
  });
  for (const canvas of [streetCanvas, waveCanvas, sightCanvas]) {
    size.observe(canvas);
    if (canvas !== sightCanvas) seen.observe(canvas);
  }
  Lab.onLang(() => {
    setPaused(paused);
    updateStreet();
    updateReadings();
    drawSight();
    get('a16-photo').alt = Lab.L(copy.photo);
    document.querySelector('meta[name="description"]').content = Lab.L(copy.description);
    const chinese = Lab.lang === 'zh';
    get('who-advice').href = chinese
      ? 'https://www.who.int/zh/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening'
      : 'https://www.who.int/news-room/questions-and-answers/item/deafness-and-hearing-loss-safe-listening';
    get('ma-source').href = chinese
      ? 'https://ioa.cas.cn/rcdw/yszj/202112/t20211217_6312526.html'
      : 'https://english.ioa.cas.cn/pe/cm/200908/t20090831_35038.html';
  });
});
