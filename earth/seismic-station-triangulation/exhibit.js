(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const tenth = n => Math.round(n * 10) / 10;
  const W = 390, H = 290, RECORD_TIME = 55, MAX_GAP = 27, GAP_TO_KM = 8;
  const VP = 6, VS = 24 / 7;
  const P_COLOR = '#8befd6', S_COLOR = '#ffc087', OVERLAP = '#ffe0a0';
  const STATIONS = [
    { x: 105, y: 114, color: '#82e8ce', dash: [], name: pair('Station A', 'A 台') },
    { x: 281, y: 102, color: '#a5c3ff', dash: [8, 5], name: pair('Station B', 'B 台') },
    { x: 221, y: 222, color: '#e2b8ff', dash: [2, 5], name: pair('Station C', 'C 台') }
  ];
  const EVENTS = [
    { x: 185, y: 174, origin: 2, noise: .025, allowance: .5 },
    { x: 210, y: 147, origin: 4, noise: .125, allowance: 1.2 }
  ];
  const COPY = {
    replay: pair('Replay waves', '重播地震波'),
    pause: pair('Pause waves', '暂停地震波'),
    resume: pair('Resume waves', '继续播放'),
    wavefront: pair('The faster P wave reaches each station first. Move the timeline to see each arrival.', 'P 波传播更快，最先到达各台。拖动时间轴可以查看每一次到达。'),
    one: pair('One circle gives a distance. The dashed line marks its radius. Every point in the band is possible.', '一个圆给出一个距离，虚线标出了它的半径。环带上的每一点都有可能是震中。'),
    two: pair('The crosses mark two possible locations. Both points fit the measured distances from A and B.', '十字标出两个可能的位置。两点到 A、B 台的距离都符合测量值。'),
    outside: pair('Two circles cross twice. At least one of their intersections lies beyond the map.', '两圆有两个交点，其中至少一个在地图范围之外。'),
    tangent: pair('The two circles touch at one point. The bands show a wider possible area.', '两个圆相切，只有一个交点。环带给出的可能范围更宽。'),
    twoApart: pair('The circle outlines do not meet. Their wider bands may still overlap.', '两个圆周没有交点，但宽一些的环带仍有可能重叠。'),
    overlap: pair('The hatched patch fits all three distance bands. Its bounds give the approximate region.', '带斜线的区域同时落在三条距离带内。下方给出它的大致范围。'),
    apart: pair('No shared region appears on this map. Recheck the starts of the waves or try a wider timing allowance.', '图上没有共同区域。可以检查两种波的起点，或适当调大到时差的不确定度。'),
    p: pair('P arrival', 'P 波到时'),
    s: pair('S arrival', 'S 波到时'),
    graph: pair('Arrival gap on travel-time graph', '走时图上的到时差'),
    time: pair('Travel time (s)', '传播时间（秒）'),
    distance: pair('Distance (km)', '距离（千米）'),
    seconds: pair('Time (s)', '时间（秒）'),
    preview: pair('Move an arrival marker to see the map change.', '移动到时标记，观察定位图的变化。'),
    hiddenB: pair('Choose A + B to see B’s circle.', '选择 A + B，即可显示 B 台的距离圆。'),
    hiddenC: pair('Choose A + B + C to see C’s circle.', '选择 A + B + C，即可显示 C 台的距离圆。'),
    restored: pair('All three stations are back to their starting picks.', '三个台的到时标记均已恢复到初始位置。'),
    speech: pair('Reading the selected station’s values.', '正在朗读所选台站的数据。'),
    speechUnavailable: pair('This browser could not read the values aloud.', '此浏览器无法朗读本站数据。'),
    talk: pair('Station {station}. The arrival gap is {gap} seconds. The circle radius is {radius} kilometers.', '{station} 台。到时差是 {gap} 秒。距离圆的半径是 {radius} 千米。')
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { event: 0, station: 0, count: 3, picks: [], truth: [], allowance: .5, clock: RECORD_TIME, playing: false, visible: false };
  const terrain = document.createElement('canvas');
  const overlap = document.createElement('canvas');
  const mask = document.createElement('canvas');
  const map = $('#map'), preview = $('#preview-map'), trace = $('#trace'), travel = $('#travel');
  const stripButtons = $$('[data-station]');
  const stripPhases = $$('.record-phase');
  const strips = $$('[data-station] canvas');
  const timeline = $('#play-time'), playback = $('#replay');
  const tracePaths = new WeakMap();
  let geometry, hatch, frame = 0, previous = 0, wavePaths = [];
  let circles = [], areaOpacity = 1, feedback = null, speechRequest = 0;

  const gap = i => tenth(state.picks[i].s - state.picks[i].p);
  const radius = i => gap(i) * GAP_TO_KM;
  const unit = (n, zh, en) => Lab.lang === 'zh' ? n + ' ' + zh : n + ' ' + en;
  const seconds = n => unit(n.toFixed(1), '秒', 's');
  const km = n => unit(Number(n.toFixed(1)), '千米', 'km');
  const arc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); };
  const line = (g, x, y, x2, y2) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };

  function canvasSurface(canvas) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return null;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const g = canvas.getContext('2d');
    g.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    g.clearRect(0, 0, width, height);
    return { g, width, height };
  }

  function makeTerrain() {
    terrain.width = W * 2;
    terrain.height = H * 2;
    const g = terrain.getContext('2d');
    g.scale(2, 2);
    const ground = g.createLinearGradient(0, 0, W, H);
    ground.addColorStop(0, '#193e42');
    ground.addColorStop(.5, '#142f35');
    ground.addColorStop(1, '#24483f');
    g.fillStyle = ground;
    g.fillRect(0, 0, W, H);

    const ridges = [
      { x: 41, y: 62, a: 1.35, b: .80, twist: .8, phase: 1.2 },
      { x: 332, y: 62, a: 1.12, b: .76, twist: -.73, phase: 3 },
      { x: 67, y: 264, a: 1.37, b: .69, twist: -.62, phase: 2 },
      { x: 354, y: 257, a: 1.16, b: .76, twist: .59, phase: 4 }
    ];
    for (const hill of ridges) {
      const shade = g.createRadialGradient(hill.x, hill.y, 4, hill.x, hill.y, 105);
      shade.addColorStop(0, '#759c5a40');
      shade.addColorStop(1, '#759c5a00');
      g.fillStyle = shade;
      g.fillRect(0, 0, W, H);
      for (let r = 13; r < 99; r += 8) {
        g.beginPath();
        for (let i = 0; i <= 84; i++) {
          const a = i * 2 * Math.PI / 84;
          const ripple = r * (1 + .17 * Math.sin(3 * a + hill.phase) + .075 * Math.cos(7 * a + r * .039));
          const xx = ripple * Math.cos(a) * hill.a, yy = ripple * Math.sin(a) * hill.b;
          const x = hill.x + xx * Math.cos(hill.twist) - yy * Math.sin(hill.twist);
          const y = hill.y + yy * Math.cos(hill.twist) + xx * Math.sin(hill.twist);
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.strokeStyle = r % 3 === 1 ? '#a3b89751' : '#a3b89732';
        g.lineWidth = 1;
        g.stroke();
      }
    }
    const river = new Path2D('M174 -15 C154 29 204 45 189 71 S115 112 131 145 S186 176 165 216 S143 243 158 297');
    g.lineCap = 'round';
    g.lineWidth = 12;
    g.strokeStyle = '#122f3d';
    g.stroke(river);
    g.lineWidth = 4.6;
    g.strokeStyle = '#497e88';
    g.stroke(river);
    g.lineWidth = 1;
    g.strokeStyle = '#a1c8bc25';
    for (let x = 0; x <= W; x += 50) line(g, x, 0, x, H);
    for (let y = H; y >= 0; y -= 50) line(g, 0, y, W, y);
  }

  function makeHatch(context) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 8;
    const g = tile.getContext('2d');
    g.strokeStyle = '#8e552e';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-1, 1); g.lineTo(1, -1);
    g.moveTo(-1, 9); g.lineTo(9, -1);
    g.moveTo(7, 9); g.lineTo(9, 7);
    g.stroke();
    return context.createPattern(tile, 'repeat');
  }

  function resetPicks() {
    state.picks = state.truth.map(({ p, s }, i) => ({
      p: tenth(p + (state.event ? [.7, -.3, .6][i] : 0)),
      s: tenth(s + (state.event ? [1.3, .1, -.6][i] : 0))
    }));
  }

  function makeRecords() {
    const {x, y, origin} = EVENTS[state.event];
    state.truth = STATIONS.map(s => {
      const d = Math.hypot(s.x - x, s.y - y);
      return { p: origin + d / VP, s: origin + d / VS };
    });
    resetPicks();
    wavePaths = STATIONS.map((_, i) => {
      const a = state.truth[i], path = new Path2D();
      const train = (t, start, strength, f, fade) => {
        const phase = t - start;
        if (phase < 0) return 0;
        const envelope = Math.min(1, phase * 2.7) * Math.exp(-phase / fade);
        return strength * envelope * (.67 * Math.sin(phase * f) + .33 * Math.sin(phase * f * 1.87 + i));
      };
      for (let j = 0; j <= 820; j++) {
        const t = j / 820 * RECORD_TIME;
        const noise = EVENTS[state.event].noise * (.48 * Math.sin(t * 7.28 + i) + .52 * Math.sin(t * 14.34 - i));
        const motion = noise + train(t, a.p, .37, 10.6, 5.8) + train(t, a.s, .84, 6.4, 9.5);
        if (j === 0) path.moveTo(t / RECORD_TIME, motion);
        else path.lineTo(t / RECORD_TIME, motion);
      }
      return path;
    });
  }

  function crossings(a, b, ar, br) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (!d || d > ar + br + 1e-8 || d < Math.abs(ar - br) - 1e-8) return [];
    const along = (ar * ar - br * br + d * d) / (2 * d);
    const cross = Math.sqrt(Math.max(0, ar * ar - along * along));
    const x = a.x + along * dx / d, y = a.y + along * dy / d;
    return (cross < .001 ? [0] : [cross, -cross]).map(v => ({ x: x - v * dy / d, y: y + v * dx / d }));
  }

  const onMap = ({x, y}) => x >= -1e-7 && x <= W + 1e-7 && y >= -1e-7 && y <= H + 1e-7;

  function sharedArea(radii, allowance) {
    const bands = STATIONS.map(({ x, y }, i) => ({
      x, y, lo: Math.max(0, radii[i] - allowance), hi: radii[i] + allowance
    }));
    const g = overlap.getContext('2d'), m = mask.getContext('2d');
    g.clearRect(0, 0, W, H);
    // The extremes of the shared region are circle extremes, intersections or map corners.
    const edges = bands.flatMap(({x, y, lo, hi}) => [lo, hi].filter(Boolean).map(r => ({x, y, r})));
    const candidates = [{x: 0, y: 0}, {x: 0, y: H}, {x: W, y: 0}, {x: W, y: H}];
    edges.forEach((a, i) => {
      const {x, y, r} = a;
      candidates.push({x: x - r, y}, {x: x + r, y}, {x, y: y - r}, {x, y: y + r});
      for (const b of edges.slice(i + 1)) candidates.push(...crossings(a, b, r, b.r));
      for (const cx of [0, W]) {
        const dy = Math.sqrt(r * r - (cx - x) ** 2);
        if (Number.isFinite(dy)) candidates.push({x: cx, y: y - dy}, {x: cx, y: y + dy});
      }
      for (const cy of [0, H]) {
        const dx = Math.sqrt(r * r - (cy - y) ** 2);
        if (Number.isFinite(dx)) candidates.push({x: x - dx, y: cy}, {x: x + dx, y: cy});
      }
    });
    const points = candidates.filter(p => onMap(p) && bands.every(b => {
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      return d >= b.lo - 1e-7 && d <= b.hi + 1e-7;
    }));
    if (!points.length) return null;
    bands.forEach(({x, y, lo, hi}, i) => {
      m.clearRect(0, 0, W, H);
      const ring = new Path2D();
      ring.arc(x, y, hi, 0, Math.PI * 2);
      if (lo) { ring.moveTo(x + lo, y); ring.arc(x, y, lo, 0, Math.PI * 2); }
      m.fillStyle = OVERLAP;
      m.fill(ring, 'evenodd');
      g.globalCompositeOperation = i ? 'destination-in' : 'source-over';
      g.drawImage(mask, 0, 0, W, H);
    });
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = hatch;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    const xs = points.map(p => clamp(p.x, 0, W)), ys = points.map(p => H - clamp(p.y, 0, H));
    return {
      west: Math.floor(Math.min(...xs)), east: Math.ceil(Math.max(...xs)),
      south: Math.floor(Math.min(...ys)), north: Math.ceil(Math.max(...ys))
    };
  }

  function updateGeometry() {
    const radii = STATIONS.map((_, i) => radius(i));
    geometry = {
      radii,
      crossings: state.count === 2 ? crossings(...STATIONS.slice(0, 2), ...radii.slice(0, 2)) : [],
      area: state.count === 3 ? sharedArea(radii, state.allowance * GAP_TO_KM) : null
    };
    if (reduce.matches || !circles.length || state.clock < RECORD_TIME) {
      circles = [...radii];
      areaOpacity = 1;
    } else {
      areaOpacity = .48;
    }
  }

  function drawMap(canvas, compact = false) {
    const surface = canvasSurface(canvas);
    if (!surface) return;
    const {g, width, height} = surface, k = width / W;
    const clock = state.clock;
    const tracing = clock < RECORD_TIME;
    const waves = EVENTS[state.event];
    g.drawImage(terrain, 0, 0, width, height);
    g.save();
    g.scale(k, height / H);
    if (tracing) {
      const elapsed = Math.max(0, clock - waves.origin);
      g.save();
      // The wavefronts spread from the quake during replay only.
      if (clock >= waves.origin) {
        for (const [speed, color, dash] of [[VP, P_COLOR, []], [VS, S_COLOR, [5, 4]]]) {
          const r = elapsed * speed;
          g.setLineDash([]);
          g.strokeStyle = color;
          g.globalAlpha = .17;
          g.lineWidth = 10 / k;
          arc(g, waves.x, waves.y, r); g.stroke();
          g.setLineDash(dash);
          g.globalAlpha = .95;
          g.lineWidth = 2 / k;
          arc(g, waves.x, waves.y, r); g.stroke();
        }
        g.fillStyle = OVERLAP;
        g.globalAlpha = .9;
        arc(g, waves.x, waves.y, 3 / k); g.fill();
      }
      g.restore();
    }

    const spread = state.allowance * GAP_TO_KM;
    STATIONS.slice(0, state.count).forEach((s, i) => {
      const alpha = tracing ? clamp((clock - state.truth[i].s) / 4, 0, 1) : 1;
      if (!alpha) return;
      const r = circles[i];
      const band = new Path2D();
      band.arc(s.x, s.y, r + spread, 0, Math.PI * 2);
      if (r > spread) {
        band.moveTo(s.x + r - spread, s.y);
        band.arc(s.x, s.y, r - spread, 0, Math.PI * 2);
      }
      g.fillStyle = s.color;
      g.globalAlpha = alpha * .18;
      g.fill(band, 'evenodd');
      g.globalAlpha = alpha * .87;
      g.strokeStyle = s.color;
      g.lineWidth = (i === state.station ? 2 : 1.55) / k;
      g.setLineDash(s.dash);
      arc(g, s.x, s.y, r); g.stroke();
      if (state.count === 1) {
        const endX = s.x + r * Math.cos(.78), endY = s.y + r * Math.sin(.78);
        g.lineWidth = 1.55 / k;
        g.setLineDash([5 / k, 4 / k]);
        line(g, s.x, s.y, endX, endY);
        g.fillStyle = s.color;
        arc(g, endX, endY, 3 / k); g.fill();
      }
    });
    g.setLineDash([]);
    g.globalAlpha = 1;
    if (geometry.area) {
      g.globalAlpha = tracing ? clamp((clock - Math.max(...state.truth.map(a => a.s)) - 2) / 6, 0, 1) : areaOpacity;
      g.drawImage(overlap, 0, 0, W, H);
      g.globalAlpha = 1;
    }
    if (!tracing && areaOpacity > .96) {
      geometry.crossings.forEach(p => {
        const a = 4.5 / k;
        g.beginPath();
        g.moveTo(p.x - a, p.y - a); g.lineTo(p.x + a, p.y + a);
        g.moveTo(p.x + a, p.y - a); g.lineTo(p.x - a, p.y + a);
        g.lineWidth = 4 / k; g.strokeStyle = '#102226'; g.stroke();
        g.lineWidth = 2 / k; g.strokeStyle = OVERLAP; g.stroke();
      });
    }
    STATIONS.forEach((s, i) => {
      const {p, s: sArrival} = state.truth[i];
      const ping = clock >= sArrival ? clock - sArrival : clock >= p ? clock - p : Infinity;
      g.strokeStyle = s.color;
      if (ping < 3) {
        g.globalAlpha = .78 * (1 - ping / 3);
        g.lineWidth = 2 / k;
        arc(g, s.x, s.y, (14 + ping * 5) / k); g.stroke();
        g.globalAlpha = 1;
      }
      g.fillStyle = i === state.station ? s.color : '#10282c';
      g.lineWidth = (i === state.station ? 2.4 : 1.8) / k;
      arc(g, s.x, s.y, (compact ? 10 : 12) / k); g.fill(); g.stroke();
      g.fillStyle = i === state.station ? '#102226' : s.color;
      g.font = `800 ${15 / k}px system-ui,sans-serif`;
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText('ABC'[i], s.x, s.y + .5 / k);
    });
    g.restore();
  }

  function plotTrace(surface, i, left, right, baseline, amplitude, active) {
    const {g} = surface;
    const clock = state.clock;
    g.save();
    if (clock < RECORD_TIME) {
      const sweep = left + (right - left) * clock / RECORD_TIME;
      g.strokeStyle = '#eaf7ef';
      g.globalAlpha = .55;
      line(g, sweep, baseline - amplitude, sweep, baseline + amplitude);
      g.globalAlpha = 1;
      g.beginPath();
      g.rect(left, baseline - amplitude - 2, sweep - left, 2 * amplitude + 4);
      g.clip();
    }
    g.translate(left, baseline);
    g.scale(right - left, -amplitude);
    let cached = tracePaths.get(g.canvas);
    const key = `${g.canvas.width}/${g.canvas.height}/${left}/${right}/${baseline}/${amplitude}`;
    if (!cached || cached.source !== wavePaths[i] || cached.key !== key) {
      const stroke = new Path2D();
      // Keep the stroke width even and reuse the transformed path during playback.
      stroke.addPath(wavePaths[i], g.getTransform());
      cached = { source: wavePaths[i], key, stroke };
      tracePaths.set(g.canvas, cached);
    }
    g.resetTransform();
    const dpr = g.canvas.width / surface.width;
    g.lineWidth = (active ? 1.55 : 1.15) * dpr;
    const {p, s} = state.truth[i];
    g.strokeStyle = clock >= s && clock - s < 3 ? S_COLOR : clock >= p && clock - p < 3 ? P_COLOR : STATIONS[i].color;
    g.stroke(cached.stroke);
    g.restore();
  }

  function drawRecords() {
    strips.forEach((canvas, i) => {
      const surface = canvasSurface(canvas);
      if (!surface) return;
      const {g, width, height} = surface;
      const {p, s} = state.truth[i];
      const phase = state.clock >= s ? 'S' : state.clock >= p ? 'P' : '';
      if (stripPhases[i].textContent !== phase) stripPhases[i].textContent = phase;
      g.strokeStyle = '#88a6a346';
      line(g, 0, height / 2, width, height / 2);
      plotTrace(surface, i, 0, width, height / 2, height / 2 - 2, i === state.station);
    });
  }

  function drawTrace() {
    const surface = canvasSurface(trace);
    if (!surface) return;
    const {g, width, height} = surface;
    const bottom = height - 47, mid = 72, left = 24, right = width - 24;
    g.lineWidth = 1;
    g.font = '14px system-ui,sans-serif';
    g.textAlign = 'center';
    g.fillStyle = '#c8ded9';
    g.strokeStyle = '#7c9e9e43';
    for (let t = 0; t <= 50; t += 10) {
      const x = left + (right - left) * t / RECORD_TIME;
      line(g, x, 31, x, bottom);
      g.fillText(t, x, height - 29);
    }
    line(g, left, mid, right, mid);
    line(g, left, bottom, right, bottom);
    g.fillText(L(COPY.seconds), width / 2, height - 8);
    plotTrace(surface, state.station, left, right, mid, 40, true);
  }

  function drawTravel() {
    const surface = canvasSurface(travel);
    if (!surface) return;
    const {g, width, height} = surface;
    const left = 43, right = width - 24, top = 12, bottom = height - 53;
    const x = value => left + (right - left) * value / (MAX_GAP * GAP_TO_KM);
    const y = value => bottom - (bottom - top) * value / 74;
    g.font = '14px system-ui,sans-serif';
    g.fillStyle = '#c8ded9';
    g.strokeStyle = '#7c9e9e45';
    g.lineWidth = 1;
    g.textAlign = 'right';
    [0, 30, 60].forEach(n => {
      line(g, left, y(n), right, y(n));
      g.fillText(n, left - 7, y(n) + 4);
    });
    g.textAlign = 'center';
    [0, 50, 100, 150, 200].forEach(n => {
      line(g, x(n), top + 12, x(n), bottom);
      g.fillText(n, x(n), height - 25);
    });
    g.textAlign = 'left';
    g.fillText(L(COPY.time), left - 25, top + 6);
    g.textAlign = 'center';
    g.fillText(L(COPY.distance), (left + right) / 2, height - 6);
    for (const [v, color, dash, label] of [[VP, P_COLOR, [], 'P'], [VS, S_COLOR, [6, 4], 'S']]) {
      const t = MAX_GAP * GAP_TO_KM / v;
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = 2;
      g.setLineDash(dash);
      line(g, left, bottom, right, y(t));
      g.textAlign = 'left';
      g.fillText(label, right + 5, y(t) + 4);
    }
    g.setLineDash([]);
    const d = radius(state.station);
    const mark = x(d), pY = y(d / VP), sY = y(d / VS);
    g.lineWidth = 1.3;
    g.strokeStyle = '#ffe0a08c';
    line(g, mark, pY, mark, bottom);
    g.lineWidth = 2.5;
    g.strokeStyle = OVERLAP;
    line(g, mark, sY, mark, pY);
    g.fillStyle = OVERLAP;
    arc(g, mark, sY, 3); g.fill();
    arc(g, mark, pY, 3); g.fill();
  }

  function drawFrame(now) {
    frame = 0;
    const dt = previous ? Math.min(now - previous, 50) : 16;
    previous = now;
    if (state.playing && state.visible) {
      state.clock = Math.min(RECORD_TIME, state.clock + dt / 109);
      if (state.clock === RECORD_TIME) {
        state.playing = false;
        updateStatus();
      } else {
        renderClock();
      }
    }
    const easing = reduce.matches ? 1 : 1 - Math.exp(-dt / 46);
    let settling = areaOpacity < .995;
    areaOpacity += (1 - areaOpacity) * easing;
    circles = circles.map((value, i) => {
      const move = geometry.radii[i] - value;
      if (Math.abs(move) < .05) return geometry.radii[i];
      settling = true;
      return value + move * easing;
    });
    drawMap(map);
    drawMap(preview, true);
    drawRecords();
    drawTrace();
    if ((state.playing && state.visible) || settling) requestDraw();
    else previous = 0;
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(drawFrame);
  }

  function statusCopy() {
    if (state.clock < RECORD_TIME) return COPY.wavefront;
    if (state.count === 1) return COPY.one;
    if (state.count === 2) {
      if (geometry.crossings.length === 2 && !geometry.crossings.every(onMap)) return COPY.outside;
      return [COPY.twoApart, COPY.tangent, COPY.two][geometry.crossings.length];
    }
    return geometry.area ? COPY.overlap : COPY.apart;
  }

  function renderClock() {
    const time = tenth(state.clock);
    if (+timeline.value !== time) timeline.value = time;
    const value = seconds(time);
    if ($('#play-value').textContent !== value) {
      $('#play-value').textContent = value;
      timeline.setAttribute('aria-valuetext', value);
    }
  }

  function updateStatus() {
    const status = L(statusCopy());
    if ($('#map-status').textContent !== status) $('#map-status').textContent = status;
    const area = state.clock === RECORD_TIME ? geometry.area : null;
    $('#region').hidden = !area;
    if (area) {
      $('#east').textContent = unit(`${area.west}–${area.east}`, '千米', 'km');
      $('#north').textContent = unit(`${area.south}–${area.north}`, '千米', 'km');
    }
    playback.textContent = L(state.playing ? COPY.pause : state.clock < RECORD_TIME ? COPY.resume : COPY.replay);
    renderClock();
  }

  function sliderValues(el, label, value, low, high, speech) {
    el.setAttribute('aria-label', L(label));
    el.setAttribute('aria-valuemin', low);
    el.setAttribute('aria-valuemax', high);
    el.setAttribute('aria-valuenow', value);
    el.setAttribute('aria-valuetext', speech);
  }

  function renderReadings() {
    const i = state.station, {p, s} = state.picks[i];
    const pPos = 100 * p / RECORD_TIME, sPos = 100 * s / RECORD_TIME;
    $('#pick-p').style.left = pPos + '%';
    $('#pick-s').style.left = sPos + '%';
    $('#gap-shade').style.left = pPos + '%';
    $('#gap-shade').style.width = (sPos - pPos) + '%';
    $('#graph-handle').style.left = 100 * gap(i) / MAX_GAP + '%';
    $('#p-value').textContent = seconds(p);
    $('#s-value').textContent = seconds(s);
    $('#gap-value').textContent = seconds(gap(i));
    $('#radius-value').textContent = km(radius(i));
    $('#uncertainty-value').textContent = '±' + seconds(state.allowance);
    $('#uncertainty').setAttribute('aria-valuetext', '±' + seconds(state.allowance));
    $('#station-title').textContent = L(STATIONS[i].name);
    $('#preview-caption').textContent = L(i < state.count ? COPY.preview : i === 1 ? COPY.hiddenB : COPY.hiddenC);
    sliderValues($('#pick-p'), COPY.p, p, Math.max(0, tenth(s - MAX_GAP)), tenth(s - .5), seconds(p));
    sliderValues($('#pick-s'), COPY.s, s, tenth(p + .5), Math.min(RECORD_TIME, tenth(p + MAX_GAP)), seconds(s));
    sliderValues($('#graph-handle'), COPY.graph, gap(i), .5, Math.min(MAX_GAP, tenth(RECORD_TIME - p)), seconds(gap(i)) + ', ' + km(radius(i)));
    stripButtons.forEach((button, j) => {
      button.setAttribute('aria-label', L(STATIONS[j].name));
      button.setAttribute('aria-pressed', j === i);
    });
    $$('[data-count]').forEach(button => button.setAttribute('aria-pressed', +button.dataset.count === state.count));
    updateStatus();
    drawTravel();
    requestDraw();
  }

  function finishReplay() {
    if (state.clock === RECORD_TIME) return;
    state.playing = false;
    state.clock = RECORD_TIME;
    updateStatus();
    requestDraw();
  }

  function chooseEvent(i) {
    state.event = i;
    state.playing = !reduce.matches;
    state.clock = state.playing ? 0 : RECORD_TIME;
    state.allowance = EVENTS[i].allowance;
    $('#uncertainty').value = state.allowance;
    makeRecords();
    setFeedback(null);
    updateGeometry();
    renderReadings();
  }

  function bindDrag(el, track, domain, get, set) {
    let offset = 0;
    const put = (event, bounds) => set((event.clientX - offset - bounds.left) * domain / bounds.width);
    el.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      const bounds = track.getBoundingClientRect();
      offset = event.clientX - bounds.left - bounds.width * get() / domain;
      el.focus({preventScroll: true});
      el.setPointerCapture(event.pointerId);
      el.classList.add('is-active');
    });
    el.addEventListener('pointermove', event => {
      if (el.hasPointerCapture(event.pointerId)) put(event, track.getBoundingClientRect());
    });
    el.addEventListener('lostpointercapture', () => el.classList.remove('is-active'));
    el.addEventListener('keydown', event => {
      const amount = event.shiftKey ? 1 : .1;
      const delta = { ArrowLeft: -amount, ArrowDown: -amount, ArrowRight: amount, ArrowUp: amount, PageDown: -1, PageUp: 1 };
      if (event.key in delta) set(get() + delta[event.key]);
      else if (event.key === 'Home') set(+el.getAttribute('aria-valuemin'));
      else if (event.key === 'End') set(+el.getAttribute('aria-valuemax'));
      else return;
      event.preventDefault();
    });
  }

  function bindPlotTap(plot, handle, set) {
    let start = null;
    plot.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.button === 0 && !event.target.closest(handle)) {
        start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      }
    });
    plot.addEventListener('pointerup', event => {
      if (!start || start.id !== event.pointerId) return;
      const distance = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      start = null;
      if (distance < 8 && !event.target.closest(handle)) set(event);
    });
    plot.addEventListener('pointercancel', () => { start = null; });
  }

  function setPick(key, requested) {
    finishReplay();
    setFeedback(null);
    const reading = state.picks[state.station];
    const control = $('#pick-' + key);
    const next = clamp(tenth(requested), +control.getAttribute('aria-valuemin'), +control.getAttribute('aria-valuemax'));
    if (next === reading[key]) return;
    reading[key] = next;
    updateGeometry();
    renderReadings();
  }

  function setFeedback(copy) {
    feedback = copy;
    const message = $('#instrument-feedback');
    message.hidden = !copy;
    message.textContent = copy ? L(copy) : '';
  }

  function readStation() {
    if (!window.speechSynthesis) return setFeedback(COPY.speechUnavailable);
    const i = state.station;
    const request = ++speechRequest;
    const text = Lab.fmt(COPY.talk, { station: 'ABC'[i], gap: gap(i).toFixed(1), radius: radius(i).toFixed(1) });
    setFeedback(COPY.speech);
    Lab.speak(text, {onend: ok => {
      if (request === speechRequest && feedback === COPY.speech) setFeedback(ok ? null : COPY.speechUnavailable);
    }});
  }

  function renderDepth() {
    const depth = +$('#focus-depth').value;
    $('.depth-art').style.setProperty('--focus-y', `${42 + depth * 3.5}px`);
    $('#focus-value').textContent = km(depth);
    $('#focus-depth').setAttribute('aria-valuetext', km(depth));
  }

  function init() {
    makeTerrain();
    for (const layer of [overlap, mask]) { layer.width = W * 2; layer.height = H * 2; }
    const patch = overlap.getContext('2d');
    patch.scale(2, 2);
    hatch = makeHatch(patch);
    mask.getContext('2d').scale(2, 2);
    chooseEvent(0);
    new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      previous = 0;
      if (state.visible) requestDraw();
    }).observe($('#seismic-show'));
    const resize = new ResizeObserver(() => { drawTravel(); requestDraw(); });
    resize.observe($('.seismic-show'));
    resize.observe($('.trace-column'));
    resize.observe($('.map-plot'));
    reduce.addEventListener('change', () => {
      if (reduce.matches) finishReplay();
    });
    playback.onclick = () => {
      if (state.clock === RECORD_TIME) state.clock = 0;
      state.playing = !state.playing;
      updateStatus();
      requestDraw();
    };
    timeline.oninput = () => {
      state.playing = false;
      state.clock = +timeline.value;
      updateStatus();
      requestDraw();
    };
    $('#show-result').onclick = () => {
      finishReplay();
      $('[data-count][aria-pressed="true"]').focus();
    };
    $('#event').value = state.event;
    $('#event').onchange = e => chooseEvent(+e.target.value);
    $('#restore').onclick = () => {
      finishReplay();
      resetPicks();
      updateGeometry();
      renderReadings();
      setFeedback(COPY.restored);
    };
    $$('#circle-controls button').forEach(button => button.onclick = () => {
      finishReplay();
      state.count = +button.dataset.count;
      updateGeometry();
      renderReadings();
    });
    stripButtons.forEach((button, i) => button.onclick = () => {
      state.station = i;
      setFeedback(null);
      renderReadings();
    });
    $('#uncertainty').oninput = e => {
      finishReplay();
      state.allowance = +e.target.value;
      updateGeometry();
      renderReadings();
    };
    for (const key of ['p', 's']) {
      bindDrag($('#pick-' + key), $('#pick-track'), RECORD_TIME, () => state.picks[state.station][key], value => setPick(key, value));
    }
    const setGap = value => setPick('s', state.picks[state.station].p + value);
    bindDrag($('#graph-handle'), $('#graph-track'), MAX_GAP, () => gap(state.station), setGap);
    const seek = (event, track, domain) => {
      const box = $(track).getBoundingClientRect();
      return clamp((event.clientX - box.left) / box.width, 0, 1) * domain;
    };
    bindPlotTap($('.trace-plot'), '.pick', event => {
      const box = $('#pick-track').getBoundingClientRect();
      const key = event.clientY < box.top + box.height / 2 ? 'p' : 's';
      setPick(key, seek(event, '#pick-track', RECORD_TIME));
    });
    bindPlotTap($('.graph-plot'), '.graph-handle', event => setGap(seek(event, '#graph-track', MAX_GAP)));
    $('#speak-station').onclick = readStation;
    $('#focus-depth').oninput = renderDepth;
    const photos = $$('[data-alt-zh]').map(img => ({ img, alt: pair(img.alt, img.dataset.altZh) }));
    Lab.onLang(() => {
      photos.forEach(({ img, alt }) => { img.alt = L(alt); });
      setFeedback(feedback);
      renderReadings();
      renderDepth();
    });
  }

  const QUESTION_BANK = [
    { q: pair('Which two features should you mark on a seismogram?', '在地震记录上，应该标记哪两个位置？'),
      options: [pair('The first clear P motion and the first clear S motion', 'P 波和 S 波各自开始出现的位置'), pair('The two tallest peaks', '最高的两个波峰'), pair('The first P motion and the end of the trace', 'P 波的起点和记录的末尾')], answer: 0,
      explain: pair('Arrival means the beginning of motion from that wave. A wave can peak after it arrives.', '到时是这种波刚引起振动的时刻。波峰可能在到达之后才出现。') },
    { q: pair('A records a 10 s gap. B records 15 s. Which is farther from this model quake?', 'A 台的到时差为 10 秒，B 台为 15 秒。在模型中，哪一台离震中更远？'),
      options: [pair('Station A', 'A 台'), pair('Station B', 'B 台'), pair('They are the same distance away', '两台一样远')], answer: 1,
      explain: pair('P waves travel faster. Their lead over the S waves grows as both travel farther.', 'P 波传播得更快。两种波传播得越远，P 波领先的时间就越长。') },
    { q: pair('P arrives at 12 s and S at 19.5 s. What radius does the model give?', 'P 波在第 12 秒到达，S 波在第 19.5 秒到达。按模型算出的半径是多少？'),
      options: [pair('7.5 km', '7.5 千米'), pair('96 km', '96 千米'), pair('60 km', '60 千米')], answer: 2,
      explain: pair('The gap is 19.5 − 12 = 7.5 s. Multiply by 8 km per second to get a 60 km radius.', '到时差是 19.5 − 12 = 7.5 秒。乘以每秒 8 千米，得到 60 千米的半径。') },
    { q: pair('A single station reads a radius of 100 km. Where could the epicenter be?', '一个地震台算出的半径为 100 千米。震中可能在哪里？'),
      options: [pair('Anywhere on the 100 km circle around the station', '以该台为圆心、半径 100 千米的圆上任一点'), pair('Anywhere inside the circle', '圆内任一点'), pair('Only 100 km due north of the station', '只能在地震台正北 100 千米处')], answer: 0,
      explain: pair('Every point on the circle is 100 km from the station. Distance alone leaves direction open.', '圆上每一点都离地震台 100 千米。单凭距离无法确定方向。') },
    { q: pair('The A and B circles cross at two points. What does the C circle add?', 'A 台和 B 台的圆有两个交点。C 台的圆能提供什么信息？'),
      options: [pair('The magnitude of the earthquake', '地震的震级'), pair('A distance that can distinguish the two candidate locations', '一条距离证据，可以区分两个候选位置'), pair('The time the P wave spends at station A', 'P 波在 A 台停留的时间')], answer: 1,
      explain: pair('One point can match C’s distance as well as A’s and B’s. The other can fall well outside C’s band.', '其中一个交点可能同时符合三台的距离，另一个可能离 C 台的距离带很远。') },
    { q: pair('A gap of 12.5 s could be off by 0.5 s. What distance band should you draw in this model?', '测得的到时差为 12.5 秒，可能上下差 0.5 秒。按模型应该画出哪一条距离带？'),
      options: [pair('100–104 km', '100～104 千米'), pair('99.5–100.5 km', '99.5～100.5 千米'), pair('96–104 km', '96～104 千米')], answer: 2,
      explain: pair('The gap ranges from 12 to 13 s. Multiply each end by 8 km per second.', '到时差可能是 12 到 13 秒。两个端点分别乘以 8 千米/秒，得到距离范围。') },
    { q: pair('The three distance bands share no area. What should you do first?', '三条距离带没有共同区域。首先应该怎么做？'),
      options: [pair('Check the arrival picks and the travel-time model', '检查到时标记和走时模型'), pair('Report the center of station A as the epicenter', '把 A 台的位置报告为震中'), pair('Choose the biggest circle as the location', '把最大的圆当作震中位置')], answer: 0,
      explain: pair('The inputs do not agree within the chosen allowance. An early or late pick can shift a circle.', '在所设的不确定度内，测量结果还不能相互印证。到时标早或标晚都会改变圆的半径。') },
    { q: pair('Where is the epicenter relative to the focus?', '震中位于震源的什么位置？'),
      options: [pair('At the same underground point', '在地下同一个点'), pair('On the surface directly above it', '在它正上方的地表'), pair('At the nearest seismic station', '在最近的地震台')], answer: 1,
      explain: pair('A quake starts underground at its focus. Its epicenter is the point directly above on the surface.', '地震从地下的震源开始。震源正上方的地表位置就是震中。') }
  ];

  // Include fixed labels outside the block collector, plus text shown only after an interaction.
  const asRows = bilingual => bilingual.flatMap(({en, zh}) => [[en, 'en'], [zh, 'zh']]);
  const quizUI = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again];
  const quizFeedback = QUESTION_BANK.map(({options, answer}) => pair(
    Lab.UI.wrong.en + options[answer].en, Lab.UI.wrong.zh + options[answer].zh
  ));
  const chartMarks = ['A', 'B', 'C', 'A + B', 'A + B + C', 'P', 'S', '0', '10', '20', '30', '40', '50', '60', '100', '150', '200'];
  Lab.readAll(() => [
    ...asRows([...Object.entries(COPY).filter(([key]) => key !== 'talk').map(([, value]) => value),
      ...STATIONS.map(s => s.name), ...quizUI, ...quizFeedback, pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏'),
      ...chartMarks.map(mark => pair(mark, mark))]),
    ...$$('main [data-zh], header.seismic-hero [data-zh]')
      .flatMap(el => [[el.dataset.en ?? el.textContent, 'en'], [el.dataset.zh, 'zh']]),
    ...$$('.deeper p[data-zh]').flatMap(el => ['en', 'zh'].flatMap(lang =>
      Lab.paragraphClips(el.dataset[lang], lang).map(text => [text, lang])))
  ]);
  if (Lab.collectAll) {
    Lab.registerPool(asRows(QUESTION_BANK.flatMap(q => [q.q, ...q.options, q.explain])));
  }

  function initQuiz() {
    const quiz = $('#seismic-quiz');
    Lab.quiz(quiz, QUESTION_BANK, {count: QUESTION_BANK.length, pool: QUESTION_BANK});
    const question = $('.qtext', quiz), next = $('.qnext', quiz);
    question.tabIndex = -1;
    $('.feedback', quiz).setAttribute('role', 'status');
    $('.explain', quiz).id = 'seismic-explanation';
    next.setAttribute('aria-describedby', 'seismic-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target.closest('.qnext')) question.focus();
    });
  }

  Lab.ready(() => {
    $('.lab-footer > p')?.remove();
    init();
    initQuiz();
  });
})();
