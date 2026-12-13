/* ===== USMap: small canvas US map (us-atlas@3.0.1 states + d3-geo), inlined in each ushistory lesson =====
   const M = USMap.create('#stageId', '#canvasId', { lower48:true, top:56, bottom:62,
     fill: f => '#hex' | null,            // f = { id:'13', ab:'GA', en, zh }   null = plain land
     overlay: (g, M) => {...},            // draw extras after states (M.xy([lon,lat]) -> [x,y], M.text, M.clipLand, M.poly)
     click: (f, lonlat, e) => {...}, hover: f => text|null });
   M.draw() after any state change. Map is schematic (modern state borders). */
const USMap = (() => {
  const ST = {'01':['AL','Alabama','亚拉巴马'],'02':['AK','Alaska','阿拉斯加'],'04':['AZ','Arizona','亚利桑那'],'05':['AR','Arkansas','阿肯色'],'06':['CA','California','加利福尼亚'],'08':['CO','Colorado','科罗拉多'],'09':['CT','Connecticut','康涅狄格'],'10':['DE','Delaware','特拉华'],'11':['DC','Washington, D.C.','华盛顿特区'],'12':['FL','Florida','佛罗里达'],'13':['GA','Georgia','佐治亚'],'15':['HI','Hawaii','夏威夷'],'16':['ID','Idaho','爱达荷'],'17':['IL','Illinois','伊利诺伊'],'18':['IN','Indiana','印第安纳'],'19':['IA','Iowa','艾奥瓦'],'20':['KS','Kansas','堪萨斯'],'21':['KY','Kentucky','肯塔基'],'22':['LA','Louisiana','路易斯安那'],'23':['ME','Maine','缅因'],'24':['MD','Maryland','马里兰'],'25':['MA','Massachusetts','马萨诸塞'],'26':['MI','Michigan','密歇根'],'27':['MN','Minnesota','明尼苏达'],'28':['MS','Mississippi','密西西比'],'29':['MO','Missouri','密苏里'],'30':['MT','Montana','蒙大拿'],'31':['NE','Nebraska','内布拉斯加'],'32':['NV','Nevada','内华达'],'33':['NH','New Hampshire','新罕布什尔'],'34':['NJ','New Jersey','新泽西'],'35':['NM','New Mexico','新墨西哥'],'36':['NY','New York','纽约'],'37':['NC','North Carolina','北卡罗来纳'],'38':['ND','North Dakota','北达科他'],'39':['OH','Ohio','俄亥俄'],'40':['OK','Oklahoma','俄克拉何马'],'41':['OR','Oregon','俄勒冈'],'42':['PA','Pennsylvania','宾夕法尼亚'],'44':['RI','Rhode Island','罗得岛'],'45':['SC','South Carolina','南卡罗来纳'],'46':['SD','South Dakota','南达科他'],'47':['TN','Tennessee','田纳西'],'48':['TX','Texas','得克萨斯'],'49':['UT','Utah','犹他'],'50':['VT','Vermont','佛蒙特'],'51':['VA','Virginia','弗吉尼亚'],'53':['WA','Washington','华盛顿州'],'54':['WV','West Virginia','西弗吉尼亚'],'55':['WI','Wisconsin','威斯康星'],'56':['WY','Wyoming','怀俄明']};
  const AB = {}; Object.keys(ST).forEach(id => AB[ST[id][0]] = id);
  let P = null;
  const load = () => P || (P = fetch('https://cdn.jsdelivr.net/npm/us-atlas@3.0.1/states-10m.json').then(r => r.json()).then(t =>
    topojson.feature(t, t.objects.states).features.filter(f => ST[f.id]).map(f => { const s = ST[f.id]; f.info = { id:f.id, ab:s[0], en:s[1], zh:s[2] }; return f; })));
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim();
  function create(stageSel, cvSel, opt = {}){
    const stage = document.querySelector(stageSel), cv = document.querySelector(cvSel), g = cv.getContext('2d');
    const M = { g, opt, feats:null, failed:false, hoverF:null, W:0, H:0, small:false };
    let proj = null, path = null, landFeats = null;
    function layout(){
      const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width || !M.feats) return false;
      cv.width = r.width * d; cv.height = r.height * d; M.W = r.width; M.H = r.height; M.d = d; M.small = r.width < 560;
      const top = (M.small ? (opt.topS ?? 100) : (opt.top ?? 56)), bot = (M.small ? (opt.bottomS ?? 96) : (opt.bottom ?? 60));
      landFeats = opt.lower48 ? M.feats.filter(f => f.id !== '02' && f.id !== '15') : M.feats;
      const fc = { type:'FeatureCollection', features:landFeats };
      proj = (opt.lower48 ? d3.geoAlbers().parallels([29.5, 45.5]).rotate([96, 0]).center([0, 38.7]) : d3.geoAlbersUsa())
        .fitExtent([[10, top], [r.width - 10, r.height - bot]], opt.extent ? { type:'MultiPoint', coordinates:opt.extent } : fc);
      path = d3.geoPath(proj, g); M.proj = proj; M.path = path; return true;
    }
    M.xy = ll => proj ? proj(ll) : null;
    M.inv = (x, y) => proj && proj.invert ? proj.invert([x, y]) : null;
    M.clipLand = () => { g.beginPath(); landFeats.forEach(f => path(f)); g.clip(); };
    M.poly = (pts, fill, stroke, lw = 1.5, dash) => { g.beginPath(); path({ type:'Polygon', coordinates:[[...pts, pts[0]]] }); if (fill){ g.fillStyle = fill; g.fill(); } if (stroke){ g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); g.setLineDash([]); } };
    M.line = (pts, stroke, lw = 2, dash) => { const p = pts.map(M.xy).filter(Boolean); if (p.length < 2) return; g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(); g.setLineDash([]); };
    M.dot = (ll, r, fill, stroke) => { const p = M.xy(ll); if (!p) return; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke){ g.lineWidth = 2; g.strokeStyle = stroke; g.stroke(); } return p; };
    M.text = (t, x, y, o = {}) => { g.font = `${o.w || 800} ${o.s || 14}px Nunito, "PingFang SC", "Microsoft YaHei", sans-serif`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle';
      g.lineWidth = 3.2; g.strokeStyle = o.halo || css('--surface') || '#fff'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = o.c || css('--ink'); g.fillText(t, x, y); };
    M.centroid = f => path.centroid(f);
    M.byAb = ab => M.feats && M.feats.find(f => f.id === AB[ab]);
    M.draw = () => {
      if (!M.feats){ const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
        M.W = r.width; M.H = r.height; M.text(Lab.L(M.failed ? {en:'The map needs an internet connection.', zh:'地图需要联网才能加载。'} : {en:'Loading map…', zh:'地图加载中…'}), r.width / 2, r.height / 2, { s:15, c:css('--ink-2') }); return; }
      if (!proj && !layout()) return;
      g.setTransform(M.d, 0, 0, M.d, 0, 0); g.clearRect(0, 0, M.W, M.H);
      const land = css('--surface') || '#fff', ink2 = css('--ink-2') || '#4a5878';
      g.lineJoin = 'round';
      landFeats.forEach(f => { g.beginPath(); path(f); g.fillStyle = (opt.fill && opt.fill(f.info, g)) || land; g.fill(); });
      g.beginPath(); landFeats.forEach(f => path(f)); g.strokeStyle = ink2; g.lineWidth = .6; g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
      if (M.hoverF){ g.beginPath(); path(M.hoverF); g.strokeStyle = css('--ink'); g.lineWidth = 2; g.stroke(); }
      if (opt.overlay){ g.save(); opt.overlay(g, M); g.restore(); }
    };
    M.hit = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, ll = M.inv(x, y); if (!ll || !landFeats) return { x, y };
      return { x, y, ll, f:landFeats.find(f => d3.geoContains(f, ll)) || null }; };
    cv.addEventListener('click', e => { if (!M.feats || !opt.click) return; const h = M.hit(e); opt.click(h.f ? h.f.info : null, h, e); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !M.feats) return; const h = M.hit(e), f = h.f || null; if (f !== M.hoverF){ M.hoverF = f; M.draw(); }
      if (opt.hover){ const t = opt.hover(f && f.info, h); cv.title = t || ''; } });
    cv.addEventListener('pointerleave', () => { if (M.hoverF){ M.hoverF = null; M.draw(); } });
    new ResizeObserver(() => requestAnimationFrame(() => { proj = null; M.draw(); })).observe(stage);
    const redraw = () => setTimeout(M.draw, 60);
    new MutationObserver(redraw).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme', 'lang'] });
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    load().then(f => { M.feats = f; proj = null; M.draw(); if (opt.ready) opt.ready(M); }).catch(err => { console.warn(err); M.failed = true; M.draw(); });
    M.draw();
    return M;
  }
  return { create, ST, AB, load, css };
})();


/* The visible item sets the copy. Inert samples reserve the tallest item at this width. */
function reserveSpace(host, markups) {
  let stack = host.parentElement;
  if (!stack.classList.contains('cw-stack')) {
    stack = document.createElement('div');
    stack.className = 'cw-stack';
    host.before(stack);
    stack.append(host);
  }
  while (host.nextElementSibling) host.nextElementSibling.remove();
  for (const markup of new Set(markups)) {
    const sample = host.cloneNode(false);
    sample.removeAttribute('id');
    sample.setAttribute('aria-hidden', 'true');
    sample.setAttribute('data-noread', '');
    sample.inert = true;
    sample.innerHTML = markup;
    sample.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    stack.append(sample);
  }
}

function registerViews(selector, items, markup) {
  Lab.registerPoolBlocks(() => Lab.$(selector), items, (host, item) => {
    host.innerHTML = markup(item);
  });
}

const mapElements = {
  month: Lab.$('#tm'), date: Lab.$('#tmOut'), eventDate: Lab.$('#ycDate'),
  dispatch: Lab.$('#ycList'), china: Lab.$('#cnBox'), info: Lab.$('#info'),
  legend: Lab.$('#legend'), chips: Lab.$('#batChips'), picker: Lab.$('#statePick'),
  play: Lab.$('#playBtn'), canvas: Lab.$('#mapCv'), fade: Lab.$('#mapFade')
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const App = {
  t: 0, sel: null, state: null, battles: true, sherman: true, blockade: false,
  intent: !reduceMotion.matches && !Lab.collectAll, inView: false, timer: null
};
const endMonth = +mapElements.month.max;
const ending = MI(1865, 6);
const STLAB = {
  u: o('Union state', '联邦州'),
  c: o('Confederate state', '南部同盟州'),
  f: o('Former Confederate state awaiting readmission', '尚未重新加入联邦的前南部同盟州'),
  b: o('Border slave state that stayed in the Union', '留在联邦的边境蓄奴州'),
  r: o('Readmitted to the Union', '已重新加入联邦'),
  slave: o('Slave state before secession', '脱离联邦前的蓄奴州'),
  t: o('Territory', '领地'),
  wv: o('West Virginia, a new Union state', '联邦新州西弗吉尼亚')
};
const stateFill = { ...COL, f: '#cead8e', slave: '#efdcaa', wv: COL.u };
const stateTiles = new Map();

function status(ab, t) {
  if (SEC[ab] != null) {
    if (t < SEC[ab]) return 'slave';
    if (t >= READ[ab]) return 'r';
    return t >= ending ? 'f' : 'c';
  }
  if (ab === 'WV') {
    if (t >= WV) return 'wv';
    return status('VA', t);
  }
  if (BORDER.includes(ab)) return 'b';
  return FREE[ab] != null && t >= FREE[ab] ? 'u' : 't';
}

function fillState(f, g) {
  const state = status(f.ab, App.t);
  if (state === 't') return null;
  if (['u', 'wv', 'slave'].includes(state)) return stateFill[state];
  if (stateTiles.has(state)) return stateTiles.get(state);
  const tile = document.createElement('canvas');
  tile.width = 8;
  tile.height = 8;
  const pen = tile.getContext('2d');
  pen.fillStyle = stateFill[state];
  pen.fillRect(0, 0, 8, 8);
  pen.fillStyle = 'rgba(24, 37, 49, .62)';
  pen.strokeStyle = pen.fillStyle;
  if (state === 'c' || state === 'f') {
    pen.beginPath();
    pen.moveTo(0, 8);
    pen.lineTo(8, 0);
    if (state === 'f') {
      pen.moveTo(0, 0);
      pen.lineTo(8, 8);
    }
    pen.stroke();
  } else if (state === 'b') {
    pen.beginPath();
    pen.arc(4, 4, 1.45, 0, Math.PI * 2);
    pen.fill();
  } else {
    pen.fillRect(0, 3, 8, 1.2);
  }
  const pattern = g.createPattern(tile, 'repeat');
  stateTiles.set(state, pattern);
  return pattern;
}

function capital(g, M, coordinates, name, alignment) {
  const p = M.xy(coordinates);
  if (!p) return;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const radius = i % 2 ? 3 : 8;
    const x = p[0] + radius * Math.cos(angle);
    const y = p[1] + radius * Math.sin(angle);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.closePath();
  g.lineWidth = 2;
  g.strokeStyle = USMap.css('--surface');
  g.stroke();
  g.fillStyle = USMap.css('--ink');
  g.fill();
  if (!M.small && !App.sel) {
    M.text(Lab.L(name), p[0] + (alignment === 'left' ? 11 : -11), p[1] + 5, { a:alignment });
  }
}

const M = USMap.create('#mapStage', '#mapCv', {
  lower48: true, top: 18, topS: 12, bottom: 18, bottomS: 12,
  fill: fillState,
  overlay: (g, map) => {
    const t = App.t;
    const surf = USMap.css('--surface');
    const route = USMap.css('--cw-route');
    if (App.state) {
      const feature = map.byAb(App.state);
      g.beginPath();
      map.path(feature);
      g.lineWidth = 5;
      g.strokeStyle = surf;
      g.stroke();
      g.lineWidth = 2.5;
      g.strokeStyle = USMap.css('--ink');
      g.stroke();
      const point = map.centroid(feature);
      if (point.every(Number.isFinite)) {
        g.font = '800 14px system-ui, sans-serif';
        const name = stateName(App.state);
        const pad = g.measureText(name).width / 2 + 4;
        map.text(name, Math.max(pad, Math.min(map.W - pad, point[0])), point[1]);
      }
    }
    if (App.blockade && t >= MI(1861, 4) && t <= ending) {
      map.line(BLOCKADE, route, 2.5, [2, 6]);
      const p = map.xy([-79.5, 28.5]);
      if (!map.small) map.text(Lab.L(o('Naval blockade', '海上封锁')), p[0] - 10, p[1] + 16);
    }
    if (App.sherman && t >= MI(1864, 11)) {
      map.line(SHERMAN1, surf, 7);
      map.line(SHERMAN1, route, 4);
      if (t >= MI(1865, 2)) map.line(SHERMAN2, route, 3, [7, 5]);
      const p = map.xy([-83.2, 32.6]);
      if (!map.small && !App.sel) map.text(Lab.L(o('March to the Sea', '向海洋进军')), p[0], p[1] + 16);
    }
    capital(g, map, [-77.04, 38.9], o('Washington', '华盛顿'), 'right');
    if (t >= MI(1861, 2) && t < MI(1861, 5)) {
      capital(g, map, [-86.3, 32.38], o('Montgomery', '蒙哥马利'), 'right');
    } else if (t >= MI(1861, 5) && t < ending) {
      capital(g, map, [-77.44, 37.54], o('Richmond', '里士满'), 'left');
    }
    if (!App.battles) return;
    for (const key of BORDER_ORDER.filter(k => k !== App.sel).concat(App.sel || [])) {
      const b = BAT[key], selected = key === App.sel;
      if (!battleVisible(key)) continue;
      const radius = selected ? 8 : (map.small ? 4 : 5.5);
      const p = map.dot(b.ll, radius, b.w === 'u' ? '#244d85' : b.w === 'c' ? '#8b4a24' : '#36383e', '#fff');
      if (!selected) continue;
      g.beginPath();
      g.arc(p[0], p[1], radius + 4, 0, Math.PI * 2);
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      g.stroke();
      const name = Lab.L(b.s || b.n).replace(/ \(.*\)|（.*）/, '');
      const left = p[0] > map.W * .63;
      map.text(name, left ? p[0] - 15 : p[0] + 15, p[1] - 2, { a: left ? 'right' : 'left' });
    }
  },
  click: (state, h) => {
    if (App.battles) {
      const nearest = BORDER_ORDER.filter(battleVisible)
        .map(key => {
          const point = M.xy(BAT[key].ll);
          return { key, distance: Math.hypot(point[0] - h.x, point[1] - h.y) };
        })
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearest && nearest.distance < 22) return selectBattle(nearest.key);
    }
    if (state) selectState(state.ab);
  },
  hover: f => f ? Lab.L(o(f.en, f.zh)) + ' · ' + Lab.L(STLAB[status(f.ab, App.t)]) : '',
  ready: () => new IntersectionObserver(([entry]) => {
    App.inView = entry.isIntersecting;
    syncPlayback();
  }, { threshold:.15 }).observe(Lab.$('#mapStage'))
});

function battleVisible(key) {
  return App.t >= BAT[key].m && (App.t <= MI(1866, 1) || key === App.sel);
}

function currentEventMonth(t = App.t) {
  return EMS.findLast(month => month <= t);
}

function timelineEvents(month) {
  return EV.filter(event => event.m === month).map(event =>
    '<article class="yc-ev"><h4>' + Lab.L(event.t) + '</h4><p>' + Lab.L(event.b) + '</p></article>'
  ).join('');
}
const byAb = ab => USMap.ST[USMap.AB[ab]];
const stateName = ab => Lab.L(o(byAb(ab)[1], byAb(ab)[2]));
const stateKeys = Object.values(USMap.ST).map(f => f[0]).filter(ab => !['AK', 'HI', 'DC'].includes(ab));
const confederateLabel = t => Lab.L(t >= ending ? o('Awaiting readmission', '尚未重新加入') : o('Confederate states', '南部同盟州'));
const chinaMarkup = cn => '<p>' + Lab.L(cn.t) + '</p>';

function mapGuideMarkup() {
  return '<h3>' + Lab.L(o('People and places', '人物与地点')) + '</h3>'
    + '<p>' + Lab.L(o('Jefferson Davis led the Confederacy. Its capital moved from Montgomery, Alabama, to Richmond, Virginia, in 1861.', '杰斐逊·戴维斯领导南部同盟。1861年，首都从亚拉巴马州蒙哥马利迁至弗吉尼亚州里士满。')) + '</p>'
    + '<p>' + Lab.L(o('Open a card to read about a person, or select a state or battle for dates and details.', '展开卡片查看人物资料，或点选州或战役查看日期和详情。')) + '</p>';
}

function battleInfoMarkup(key) {
  const b = BAT[key];
  return '<h3>' + Lab.L(b.n) + '</h3><p class="cw-date">' + Lab.L(b.d) + '</p><p class="job">' + Lab.L(b.r) + '</p>'
    + '<ul>' + Lab.L(b.f).map(fact => '<li>' + fact + '</li>').join('') + '</ul>';
}

function stateInfoMarkup(ab, t) {
  const lines = [];
  if (SEC[ab] != null) lines.push(o('Seceded ' + SECD[ab].en + '.', SECD[ab].zh + '脱离联邦。'));
  if (READ[ab] != null) lines.push(o('Readmitted in ' + mlabel(READ[ab], 'en') + '.', mlabel(READ[ab], 'zh') + '重新加入联邦。'));
  if (BORDER.includes(ab)) lines.push(o('This state allowed slavery at the start of the war and stayed in the Union.', '开战时这个州允许奴隶制，战争期间仍留在联邦。'));
  if (ab === 'MD') lines.push(o('Maryland bordered Washington, D.C., the Union capital.', '马里兰州与联邦首都华盛顿特区相邻。'));
  if (ab === 'KY') lines.push(o('Kentucky lay along the Ohio River, a major shipping route.', '肯塔基州紧靠俄亥俄河，这是一条重要的航运通道。'));
  if (ab === 'WV') lines.push(o('West Virginia separated from Virginia and became a Union state on 20 June 1863.', '1863年6月20日，西弗吉尼亚从弗吉尼亚分出，成为联邦的一个州。'));
  if (ab === 'GA') lines.push(o('Sherman captured Atlanta and marched to Savannah in 1864. Georgia was the last state readmitted.', '1864年，谢尔曼攻占亚特兰大并进军萨凡纳。佐治亚是最后一个重新加入联邦的州。'));
  if (FREE[ab] > 0) lines.push(o('Became a state in ' + mlabel(FREE[ab], 'en') + '.', mlabel(FREE[ab], 'zh') + '建州。'));
  if (!lines.length) {
    lines.push(FREE[ab] === 0
      ? o('This free state stayed in the Union throughout the war.', '战争期间，这个自由州始终留在联邦。')
      : o('This territory was not a state during the war.', '战争期间，这片领地尚未建州。'));
  }
  return '<h3>' + stateName(ab) + '</h3><p class="job">' + Lab.L(STLAB[status(ab, t)]) + '</p>'
    + '<ul>' + lines.map(line => '<li>' + Lab.L(line) + '</li>').join('') + '</ul>';
}

const mapNav = (includeArrows, sample = false) => '<div class="nav">'
  + (includeArrows ? '<button type="button" data-battle-step="-1">' + Lab.L(o('← Previous battle', '← 上一场战役')) + '</button>' : '')
  + '<button type="button"' + (sample ? '' : ' data-map-back') + '>' + Lab.L(o('Map guide', '地图说明')) + '</button>'
  + (includeArrows ? '<button type="button" data-battle-step="1">' + Lab.L(o('Next battle →', '下一场战役 →')) + '</button>' : '')
  + '</div>';
const speechButton = () => '<button class="speak" type="button" data-battle-read>' + Lab.L(Lab.UI.listen) + '</button>';
const peopleMarkup = () => '<details class="peek"><summary>' + Lab.L(o('People of the Civil War', '南北战争中的人物')) + '</summary>'
  + '<dl class="cw-people">' + PEOPLE.map(p => '<div><dt>' + Lab.L(p.n) + '</dt><dd>' + Lab.L(p.r) + ' · ' + Lab.L(p.t) + '</dd></div>').join('') + '</dl></details>';

function renderInfo() {
  const host = mapElements.info;
  const content = App.sel ? battleInfoMarkup(App.sel) + speechButton() + mapNav(true)
    : App.state ? stateInfoMarkup(App.state, App.t) + mapNav(false)
    : mapGuideMarkup() + peopleMarkup();
  if (host.dataset.content === content) return;
  const focused = host.contains(document.activeElement) ? document.activeElement : null;
  const direction = focused?.dataset.battleStep;
  const readWasFocused = focused?.hasAttribute('data-battle-read');
  host.innerHTML = content;
  host.dataset.content = content;
  if (direction) host.querySelector('[data-battle-step="' + direction + '"]')?.focus({ preventScroll:true });
  if (readWasFocused) host.querySelector('[data-battle-read]')?.focus({ preventScroll:true });
}

function selectBattle(key) {
  stopForInput();
  App.sel = key;
  App.state = null;
  mapElements.picker.value = '';
  setT(Math.max(App.t, BAT[key].m), true);
}

function selectState(ab) {
  stopForInput();
  App.sel = null;
  App.state = ab;
  mapElements.picker.value = ab;
  renderT();
}

function initMapControls() {
  mapElements.picker.replaceChildren(new Option(Lab.L(o('Choose a state', '选择一个州')), ''));
  const sorted = stateKeys.slice().sort((a, b) => stateName(a).localeCompare(stateName(b), Lab.lang));
  sorted.forEach(ab => mapElements.picker.add(new Option(stateName(ab), ab)));
  mapElements.picker.value = App.state || '';
  mapElements.chips.innerHTML = BORDER_ORDER.map(key =>
    '<button class="chip" type="button" data-k="' + key + '">' + Lab.L(BAT[key].s || BAT[key].n) + '</button>'
  ).join('');
  const keyLabels = ['u', 'c', 'b', 'r', 'f', 'slave'];
  mapElements.legend.innerHTML = keyLabels.map(key =>
    '<span><i class="cw-key" data-key-style="' + key + '" aria-hidden="true"></i>' + Lab.L(STLAB[key]) + '</span>'
  ).join('') + '<span class="cw-map-symbols">' + Lab.L(o('★ Capital   ● Battle', '★ 首都　● 战役')) + '</span>';
  Lab.$('#evPrev').setAttribute('aria-label', Lab.L(o('Previous event', '上一件大事')));
  Lab.$('#evNext').setAttribute('aria-label', Lab.L(o('Next event', '下一件大事')));
  mapElements.month.setAttribute('aria-label', Lab.L(o('Map month', '地图月份')));
}

function setContent(host, content) {
  if (host.dataset.content === content) return;
  host.innerHTML = content;
  host.dataset.content = content;
}

function renderT() {
  const t = App.t;
  const month = currentEventMonth(t);
  const date = mlabel(t);
  mapElements.month.value = t;
  mapElements.month.setAttribute('aria-valuetext', date);
  mapElements.date.textContent = date;
  mapElements.eventDate.textContent = mlabel(month);
  setContent(mapElements.dispatch, timelineEvents(month));
  setContent(mapElements.china, chinaMarkup(CN.findLast(event => event.m <= t)));
  const statuses = stateKeys.filter(ab => ab !== 'WV' || t >= WV).map(ab => status(ab, t));
  Lab.$('#roU').textContent = statuses.filter(s => s === 'u' || s === 'wv').length;
  Lab.$('#roC').textContent = statuses.filter(s => s === 'c' || s === 'f').length;
  Lab.$('#roB').textContent = BORDER.length;
  Lab.$('#roR').textContent = statuses.filter(s => s === 'r').length;
  Lab.$('#roCl').textContent = confederateLabel(t);
  for (const chip of mapElements.chips.children) {
    const active = chip.dataset.k === App.sel;
    chip.classList.toggle('on', active);
    chip.setAttribute('aria-pressed', active);
  }
  renderInfo();
  M.draw();
}

let fadeAnimation;
function fadePreviousMap() {
  if (reduceMotion.matches || !M.feats || !mapElements.fade.animate) return;
  const { fade, canvas } = mapElements;
  fadeAnimation?.cancel();
  fade.width = canvas.width;
  fade.height = canvas.height;
  fade.getContext('2d').drawImage(canvas, 0, 0);
  fadeAnimation = fade.animate([{ opacity:1 }, { opacity:0 }], { duration:420, easing:'ease-out' });
}

function setT(t, animate = false) {
  if (animate && t !== App.t) fadePreviousMap();
  App.t = Math.max(0, Math.min(endMonth, t));
  if (App.sel && App.t < BAT[App.sel].m) App.sel = null;
  renderT();
}

function syncPlayback() {
  clearTimeout(App.timer);
  App.timer = null;
  if (App.intent && App.inView && !document.hidden) {
    App.timer = setTimeout(() => {
      const next = EMS.find(month => month > App.t) ?? endMonth;
      const event = EV.find(item => item.m === next && item.k);
      App.sel = event?.k || null;
      App.state = null;
      mapElements.picker.value = '';
      setT(next, true);
      if (next === endMonth) App.intent = false;
      syncPlayback();
    }, 2300);
  }
  mapElements.play.textContent = App.intent ? '⏸' : '▶';
  mapElements.play.setAttribute('aria-label', Lab.L(App.intent ? o('Pause timeline', '暂停时间线') : o('Play timeline', '播放时间线')));
}

function stopForInput() {
  App.intent = false;
  syncPlayback();
}

mapElements.month.addEventListener('input', () => {
  stopForInput();
  fadeAnimation?.cancel();
  setT(+mapElements.month.value);
});

function goToEvent(direction) {
  stopForInput();
  const current = currentEventMonth();
  const index = EMS.indexOf(current);
  const month = direction < 0 && App.t > current
    ? current : EMS[Math.max(0, Math.min(EMS.length - 1, index + direction))];
  App.sel = EV.find(event => event.m === month && event.k)?.k || null;
  App.state = null;
  mapElements.picker.value = '';
  setT(month, true);
}

Lab.$('#evPrev').onclick = () => goToEvent(-1);
Lab.$('#evNext').onclick = () => goToEvent(1);
mapElements.play.onclick = () => {
  App.intent = !App.intent;
  if (App.intent && App.t >= endMonth) setT(0, true);
  syncPlayback();
};
mapElements.picker.onchange = () => {
  if (mapElements.picker.value) selectState(mapElements.picker.value);
  else selectState(null);
};
mapElements.chips.onclick = event => {
  const key = event.target.closest('[data-k]')?.dataset.k;
  if (key) selectBattle(key);
};
mapElements.info.onclick = event => {
  const b = event.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-map-back')) {
    selectState(null);
    mapElements.picker.focus({ preventScroll:true });
  } else if (b.hasAttribute('data-battle-read')) {
    const battle = BAT[App.sel];
    Lab.speak([Lab.L(battle.n), Lab.L(battle.d), Lab.L(battle.r), ...Lab.L(battle.f)].join(Lab.lang === 'zh' ? '。' : '. '));
  } else if (b.dataset.battleStep) {
    const index = BORDER_ORDER.indexOf(App.sel) + +b.dataset.battleStep;
    selectBattle(BORDER_ORDER.at((index + BORDER_ORDER.length) % BORDER_ORDER.length));
  }
};
for (const [id, field] of [['btnBattles', 'battles'], ['btnSherman', 'sherman'], ['btnBlockade', 'blockade']]) {
  const button = Lab.$('#' + id);
  button.onclick = () => {
    App[field] = !App[field];
    button.classList.toggle('on', App[field]);
    button.setAttribute('aria-pressed', App[field]);
    M.draw();
  };
}
document.addEventListener('visibilitychange', syncPlayback);
reduceMotion.addEventListener('change', event => {
  if (event.matches) {
    fadeAnimation?.cancel();
    stopForInput();
  }
});

Lab.onLang(() => {
  initMapControls();
  reserveSpace(mapElements.dispatch, EMS.map(timelineEvents));
  reserveSpace(mapElements.china, CN.map(chinaMarkup));
  reserveSpace(Lab.$('#roCl'), [...new Set([confederateLabel(0), confederateLabel(ending)])]);
  const stateSamples = ['GA', 'MD', 'KY', 'WV', 'CO', 'CA'].map(ab => stateInfoMarkup(ab, 0) + mapNav(false, true));
  reserveSpace(mapElements.info, [
    mapGuideMarkup() + '<details class="peek"><summary>' + Lab.L(o('People of the Civil War', '南北战争中的人物')) + '</summary></details>',
    ...BORDER_ORDER.map(key => battleInfoMarkup(key) + speechButton() + mapNav(true, true)), ...stateSamples
  ]);
  renderT();
  syncPlayback();
});

registerViews('#ycList', EMS, timelineEvents);
registerViews('#info', ['guide', ...BORDER_ORDER], key => key === 'guide' ? mapGuideMarkup() : battleInfoMarkup(key));
const stateViews = stateKeys.flatMap(ab => {
  const months = [0, SEC[ab], READ[ab], FREE[ab], SEC.VA, WV, ending].filter(t => t != null);
  const firstByStatus = new Map();
  for (const month of months) {
    const state = status(ab, month);
    if (!firstByStatus.has(state)) firstByStatus.set(state, month);
  }
  return Array.from(firstByStatus.values(), month => [ab, month]);
});
registerViews('#info', stateViews, ([ab, month]) => stateInfoMarkup(ab, month));
Lab.registerPool(() => {
  const rows = [
    ...CN.map(item => Lab.L(item.t)),
    ...PEOPLE.flatMap(person => [Lab.L(person.n), Lab.L(person.r) + ' · ' + Lab.L(person.t)]),
    ...Object.values(STLAB).map(Lab.L),
    ...Object.values(BAT).map(b => [Lab.L(b.n), Lab.L(b.d), Lab.L(b.r), ...Lab.L(b.f)].join(Lab.lang === 'zh' ? '。' : '. '))
  ];
  return rows.map(item => [item, Lab.lang]);
});
