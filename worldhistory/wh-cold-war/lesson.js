/* ===== WMap: canvas world map (world-atlas@2.0.2 countries-110m + d3-geo); China drawn from shared/chinamap.js (standard map incl. 台湾省、南海诸岛). Inlined in each worldhistory lesson. =====
   M = WMap.create(stageSel, canvasSel, { extent:[[lonW,latS],[lonE,latN]], top, bottom, fill:f => colour|null, overlay:(g,M)=>{}, click:(f,h)=>{}, hover:(f,h)=>text }); M.draw(). Schematic map, modern borders. */
const WNAMES = {
  asia:'Kazakhstan:哈萨克斯坦|Uzbekistan:乌兹别克斯坦|Indonesia:印度尼西亚|Timor-Leste:东帝汶|Israel:以色列|Lebanon:黎巴嫩|Palestine:巴勒斯坦|Jordan:约旦|United Arab Emirates:阿联酋|Qatar:卡塔尔|Kuwait:科威特|Iraq:伊拉克|Oman:阿曼|Cambodia:柬埔寨|Thailand:泰国|Laos:老挝|Myanmar:缅甸|Vietnam:越南|North Korea:朝鲜|South Korea:韩国|Mongolia:蒙古|India:印度|Bangladesh:孟加拉国|Bhutan:不丹|Nepal:尼泊尔|Pakistan:巴基斯坦|Afghanistan:阿富汗|Tajikistan:塔吉克斯坦|Kyrgyzstan:吉尔吉斯斯坦|Turkmenistan:土库曼斯坦|Iran:伊朗|Syria:叙利亚|Armenia:亚美尼亚|Sri Lanka:斯里兰卡|China:中国|Taiwan:中国台湾省|Azerbaijan:阿塞拜疆|Georgia:格鲁吉亚|Philippines:菲律宾|Malaysia:马来西亚|Brunei:文莱|Japan:日本|Yemen:也门|Saudi Arabia:沙特阿拉伯|N. Cyprus:北塞浦路斯|Cyprus:塞浦路斯|Turkey:土耳其',
  africa:'Tanzania:坦桑尼亚|W. Sahara:西撒哈拉|Dem. Rep. Congo:刚果(金)|Somalia:索马里|Kenya:肯尼亚|Sudan:苏丹|Chad:乍得|South Africa:南非|Lesotho:莱索托|Zimbabwe:津巴布韦|Botswana:博茨瓦纳|Namibia:纳米比亚|Senegal:塞内加尔|Mali:马里|Mauritania:毛里塔尼亚|Benin:贝宁|Niger:尼日尔|Nigeria:尼日利亚|Cameroon:喀麦隆|Togo:多哥|Ghana:加纳|Côte d\'Ivoire:科特迪瓦|Guinea:几内亚|Guinea-Bissau:几内亚比绍|Liberia:利比里亚|Sierra Leone:塞拉利昂|Burkina Faso:布基纳法索|Central African Rep.:中非|Congo:刚果(布)|Gabon:加蓬|Eq. Guinea:赤道几内亚|Zambia:赞比亚|Malawi:马拉维|Mozambique:莫桑比克|eSwatini:斯威士兰|Angola:安哥拉|Burundi:布隆迪|Madagascar:马达加斯加|Gambia:冈比亚|Tunisia:突尼斯|Algeria:阿尔及利亚|Eritrea:厄立特里亚|Morocco:摩洛哥|Egypt:埃及|Libya:利比亚|Ethiopia:埃塞俄比亚|Djibouti:吉布提|Somaliland:索马里兰地区|Uganda:乌干达|Rwanda:卢旺达|S. Sudan:南苏丹',
  europe:'Russia:俄罗斯|Norway:挪威|France:法国|Sweden:瑞典|Belarus:白俄罗斯|Ukraine:乌克兰|Poland:波兰|Austria:奥地利|Hungary:匈牙利|Moldova:摩尔多瓦|Romania:罗马尼亚|Lithuania:立陶宛|Latvia:拉脱维亚|Estonia:爱沙尼亚|Germany:德国|Bulgaria:保加利亚|Greece:希腊|Albania:阿尔巴尼亚|Croatia:克罗地亚|Switzerland:瑞士|Luxembourg:卢森堡|Belgium:比利时|Netherlands:荷兰|Portugal:葡萄牙|Spain:西班牙|Ireland:爱尔兰|Italy:意大利|Denmark:丹麦|United Kingdom:英国|Iceland:冰岛|Slovenia:斯洛文尼亚|Finland:芬兰|Slovakia:斯洛伐克|Czechia:捷克|Bosnia and Herz.:波黑|Macedonia:北马其顿|Serbia:塞尔维亚|Montenegro:黑山|Kosovo:科索沃',
  namerica:'Canada:加拿大|United States of America:美国|Haiti:海地|Dominican Rep.:多米尼加|Bahamas:巴哈马|Greenland:格陵兰岛|Mexico:墨西哥|Panama:巴拿马|Costa Rica:哥斯达黎加|Nicaragua:尼加拉瓜|Honduras:洪都拉斯|El Salvador:萨尔瓦多|Guatemala:危地马拉|Belize:伯利兹|Puerto Rico:波多黎各|Jamaica:牙买加|Cuba:古巴|Trinidad and Tobago:特立尼达和多巴哥',
  samerica:'Argentina:阿根廷|Chile:智利|Falkland Is.:马尔维纳斯群岛(福克兰群岛)|Uruguay:乌拉圭|Brazil:巴西|Bolivia:玻利维亚|Peru:秘鲁|Colombia:哥伦比亚|Venezuela:委内瑞拉|Guyana:圭亚那|Suriname:苏里南|Ecuador:厄瓜多尔|Paraguay:巴拉圭',
  oceania:'Australia:澳大利亚|New Zealand:新西兰|Papua New Guinea:巴布亚新几内亚|Fiji:斐济|Vanuatu:瓦努阿图|New Caledonia:新喀里多尼亚|Solomon Is.:所罗门群岛',
  antarctica:'Antarctica:南极洲'
};
const WMap = (() => {
  const ZH = { 'Fr. S. Antarctic Lands':'法属南部领地', 'United States of America':'美国' }, EN = { 'United States of America':'United States', 'Dem. Rep. Congo':'DR Congo', 'Central African Rep.':'Central African Republic', 'Bosnia and Herz.':'Bosnia & Herzegovina' };
  for (const c in WNAMES) WNAMES[c].split('|').forEach(s => { const [en, zh] = s.split(':'); ZH[en] = zh; });
  ZH['Taiwan'] = '中国台湾省'; EN['Taiwan'] = 'Taiwan Province of China';
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let P = null, CN = null;
  const load = () => P || (P = fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json').then(r => r.json()).then(t =>
    topojson.feature(t, t.objects.countries).features.filter(f => f.geometry).map(f => { const n = f.properties.name; f.info = { name:n, en:EN[n] || n, zh:ZH[n] || n }; return f; })));
  const loadCN = () => CN || (CN = (window.ChinaMap ? ChinaMap.load() : Promise.reject('no ChinaMap')).catch(e => { console.warn('China map unavailable', e); return null; }));
  const CHINA = { name:'China', en:'China', zh:'中国' };
  function create(stageSel, cvSel, opt = {}){
    const stage = document.querySelector(stageSel), cv = document.querySelector(cvSel), g = cv.getContext('2d');
    const M = { g, opt, feats:null, cn:null, failed:false, W:0, H:0, small:false, hoverF:null };
    let proj = null, path = null;
    const lineWith = xy => (pts, stroke, lw = 2, dash, t = 1) => { const p = pts.map(xy).filter(Boolean); if (p.length < 2) return null;
      const seg = []; let tot = 0; for (let i = 1; i < p.length; i++){ const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); seg.push(l); tot += l; }
      let left = tot * Math.max(0, Math.min(1, t)), end = p[0];
      g.beginPath(); g.moveTo(...p[0]);
      for (let i = 1; i < p.length && left > 0; i++){ const l = seg[i - 1]; if (l > M.W * .6){ g.moveTo(...p[i]); end = p[i]; left -= l; continue; }
        if (left >= l){ g.lineTo(...p[i]); end = p[i]; left -= l; } else { const k = left / l; end = [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; g.lineTo(...end); left = 0; } }
      g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.stroke(); g.setLineDash([]); return end; };
    const dotWith = xy => (ll, r, fill, stroke) => { const p = xy(ll); if (!p) return null; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fillStyle = fill; g.fill(); if (stroke){ g.lineWidth = 2; g.strokeStyle = stroke; g.stroke(); } return p; };
    M.text = (t, x, y, o = {}) => { g.font = `${o.w || 800} ${o.s || 12}px Nunito, "PingFang SC", "Microsoft YaHei", sans-serif`; g.textAlign = o.a || 'center'; g.textBaseline = 'middle';
      g.lineWidth = 3.2; g.strokeStyle = o.halo || css('--surface') || '#fff'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = o.c || css('--ink'); g.fillText(t, x, y); };
    function fitProj(ex, box, rot){ const [[a, b], [c, e]] = ex, P = d3.geoNaturalEarth1().rotate([-(rot ?? ((a + c) / 2)), 0]);
      const pts = []; for (let i = 0; i <= 72; i++){ const lo = a + (c - a) * i / 72; pts.push([lo, b], [lo, e], [lo, (b + e) / 2]); } P.fitExtent(box, { type:'MultiPoint', coordinates:pts }); return P; }
    function layout(){
      const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return false;
      cv.width = r.width * d; cv.height = r.height * d; M.W = r.width; M.H = r.height; M.d = d; M.small = r.width < 560;
      const top = M.small ? (opt.topS ?? opt.top ?? 60) : (opt.top ?? 60), bot = M.small ? (opt.bottomS ?? opt.bottom ?? 50) : (opt.bottom ?? 50);
      proj = fitProj((M.small && opt.extentS) || opt.extent || [[-170, -58], [180, 78]], [[8, top], [r.width - 8, r.height - bot]], opt.rot);
      path = d3.geoPath(proj, g); M.proj = proj; M.path = path;
      M.I = null;
      if (opt.inset){ const fb = (M.small && opt.inset.boxS) || opt.inset.box, bx = [fb[0] * r.width, fb[1] * r.height, fb[2] * r.width, fb[3] * r.height];
        const P = fitProj(opt.inset.extent, [[bx[0] + 4, bx[1] + 18], [bx[0] + bx[2] - 4, bx[1] + bx[3] - 4]], opt.inset.rot);
        const I = { inset:true, box:bx, proj:P, path:d3.geoPath(P, g), small:M.small, W:M.W, H:M.H, text:M.text };
        I.xy = ll => P(ll); I.inv = (x, y) => P.invert([x, y]); I.line = lineWith(I.xy); I.dot = dotWith(I.xy); M.I = I; }
      return true;
    }
    M.xy = ll => proj ? proj(ll) : null;
    M.inv = (x, y) => proj && proj.invert ? proj.invert([x, y]) : null;
    /* M.line(pts, colour, width, dash, t): polyline through [lon,lat] waypoints; t (0..1) draws only the first part; returns the [x,y] of the tip */
    M.line = lineWith(M.xy);
    M.dot = dotWith(M.xy);
    M.inBox = (x, y) => !!(M.I && x >= M.I.box[0] && x <= M.I.box[0] + M.I.box[2] && y >= M.I.box[1] && y <= M.I.box[1] + M.I.box[3]);
    M.view = h => (h && h.inset) ? M.I : M;
    function countries(pth, P, fillOf, land, ink2){
      const useCN = !!M.cn, skip = f => useCN && (f.info.name === 'China' || f.info.name === 'Taiwan');
      M.feats.forEach(f => { if (skip(f)) return; g.beginPath(); pth(f); g.fillStyle = land; g.fill(); const fc = f.info.name === 'Taiwan' ? fillOf(CHINA) : fillOf(f.info); if (fc !== land){ g.fillStyle = fc; g.fill(); } });
      g.beginPath(); M.feats.forEach(f => { if (!skip(f) && f.info.name !== 'Antarctica') pth(f); }); g.strokeStyle = ink2; g.lineWidth = .5; g.globalAlpha = .7; g.stroke(); g.globalAlpha = 1;
      if (useCN){ const T = p => P(p), cf = fillOf(CHINA), polys = { features:M.cn.features.filter(f => f.geometry.type !== 'MultiLineString') };
        g.globalAlpha = .8; ChinaMap.draw2D(g, polys, T, { stroke:ink2, lineWidth:1.1 }); g.globalAlpha = 1; ChinaMap.draw2D(g, polys, T, { fill:land }); if (cf !== land) ChinaMap.draw2D(g, polys, T, { fill:cf });
        ChinaMap.draw2D(g, { features:M.cn.features.filter(f => f.geometry.type === 'MultiLineString') }, T, { stroke:ink2, lineWidth:.8 }); }
      if (M.hoverF && M.hoverF !== CHINA){ const hf = M.feats.find(f => f.info === M.hoverF); if (hf){ g.beginPath(); pth(hf); g.strokeStyle = css('--ink'); g.lineWidth = 1.6; g.stroke(); } }
    }
    M.draw = () => {
      const r = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      if (!M.feats){ cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height); M.W = r.width; M.H = r.height;
        M.text(Lab.L(M.failed ? {en:'The map needs an internet connection.', zh:'地图需要联网才能加载。'} : {en:'Loading map…', zh:'地图加载中…'}), r.width / 2, r.height / 2, { s:15, c:css('--ink-2') }); return; }
      if (!proj && !layout()) return;
      g.setTransform(M.d, 0, 0, M.d, 0, 0); g.clearRect(0, 0, M.W, M.H);
      const land = css('--surface') || '#fff', sea = css('--surface-2') || '#eef3f9', ink2 = css('--ink-2') || '#4a5878';
      g.beginPath(); path({ type:'Sphere' }); g.fillStyle = sea; g.fill();
      g.beginPath(); path(d3.geoGraticule10()); g.strokeStyle = ink2; g.globalAlpha = .12; g.lineWidth = .6; g.stroke(); g.globalAlpha = 1;
      const fillOf = info => (opt.fill && opt.fill(info)) || land;
      countries(path, proj, fillOf, land, ink2);
      if (M.I){ const [[a, b], [c, e]] = opt.inset.extent; g.beginPath(); path({ type:'LineString', coordinates:[[a, b], [a, e], [c, e], [c, b], [a, b]] }); g.setLineDash([4, 3]); g.strokeStyle = ink2; g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); }
      if (opt.overlay){ g.save(); opt.overlay(g, M); g.restore(); }
      if (M.I){ const I = M.I, [x, y, w, h] = I.box; g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 10; g.fillStyle = sea; g.fillRect(x, y, w, h); g.restore();
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = sea; g.fillRect(x, y, w, h); countries(I.path, I.proj, fillOf, land, ink2);
        if (opt.overlay){ g.save(); opt.overlay(g, I); g.restore(); } g.restore();
        g.strokeStyle = ink2; g.lineWidth = 1.2; g.strokeRect(x, y, w, h); g.fillStyle = sea; g.fillRect(x + 1, y + 1, w - 2, 15);
        M.text(Lab.L(opt.inset.label || {en:'Zoom', zh:'放大图'}), x + 6, y + 9, { s:14, a:'left', c:ink2, w:800 }); }
      if (opt.note !== false) M.text(Lab.L({en:'Schematic map · modern borders', zh:'示意图 · 现代国界'}), 10, M.H - 10, { s:10, a:'left', c:ink2, w:700 });
    };
    M.hit = e => { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, ins = M.inBox(x, y), ll = ins ? M.I.inv(x, y) : M.inv(x, y); if (!ll || !M.feats) return { x, y, inset:ins };
      if (M.cn && ChinaMap.hit(M.cn, ll[0], ll[1])) return { x, y, ll, f:CHINA, inset:ins };
      const f = M.feats.find(f => d3.geoContains(f, ll)); return { x, y, ll, inset:ins, f:f ? (f.info.name === 'Taiwan' ? CHINA : f.info) : null }; };
    cv.addEventListener('click', e => { if (!M.feats || !opt.click) return; const h = M.hit(e); opt.click(h.f || null, h, e); });
    cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !M.feats) return; const h = M.hit(e), f = h.f || null; if (f !== M.hoverF){ M.hoverF = f; M.draw(); }
      cv.title = opt.hover ? (opt.hover(f, h) || '') : (f ? Lab.L(f) : ''); });
    cv.addEventListener('pointerleave', () => { if (M.hoverF){ M.hoverF = null; M.draw(); } });
    new ResizeObserver(() => requestAnimationFrame(() => { proj = null; M.draw(); })).observe(stage);
    const redraw = () => setTimeout(M.draw, 60);
    new MutationObserver(redraw).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme', 'lang'] });
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    Promise.all([load(), loadCN()]).then(([f, cn]) => { M.feats = f; M.cn = cn; proj = null; M.draw(); if (opt.ready) opt.ready(M); }).catch(err => { console.warn(err); M.failed = true; M.draw(); });
    M.draw();
    return M;
  }
  return { create, css, ZH };
})();
/* ===== shared helpers for the worldhistory lessons ===== */
// Read the same units from the live panel and from each crawler-only render.
const PANEL_PARTS = 'h3,h4,p,li,figcaption,.memory,.mix,.pline';
function panelUnits(el){
  if (!Lab.readUnits) return [];
  const nodes = [...el.querySelectorAll(PANEL_PARTS)];
  if (el.matches(PANEL_PARTS)) nodes.unshift(el);
  return nodes.flatMap(node => {
    const u = Lab.readUnits(node);
    return u ? u.parts.map(t => [t, u.lang]) : [];
  });
}
function speakPanel(el){
  const parts = panelUnits(el); let i = 0;
  const next = ok => {
    if (ok === false || i >= parts.length) return;
    const [t, lang] = parts[i++];
    Lab.speak(t, { lang, inner:true, onend:next });
  };
  next();
}
function registerPanels(host, items, markup){
  if (!Lab.readAll) return;
  Lab.readAll(() => {
    const tmp = host.cloneNode(false);
    tmp.removeAttribute('id');
    tmp.removeAttribute('aria-live');
    tmp.setAttribute('aria-hidden', 'true');
    tmp.style.cssText = 'position:absolute;left:-10000px;top:0;width:' + (host.offsetWidth || 360) + 'px';
    host.parentElement.appendChild(tmp);
    try {
      return items.flatMap((item, i) => { tmp.innerHTML = markup(item, i); return panelUnits(tmp); });
    } finally { tmp.remove(); }
  });
}
const o = (en, zh) => ({en, zh});
const css = WMap.css;
function renderLinks(sel, links) {
  const host = Lab.$(sel);
  host.innerHTML = links.map(({u,t,d}) => `<a class="linkcard" href="${u}" target="_blank" rel="noopener"><b class="pline" data-zh="${t.zh}">${t.en}</b><span class="pline" data-zh="${d.zh}">${d.en}</span><small data-noread>${new URL(u).hostname.replace("www.", "")} ↗</small></a>`).join("");
  Lab.translate(host);
}
const CP = 'https://commons.wikimedia.org/wiki/File:';
const HP = o('Historic photo','历史照片');
const YT = (yt, en, zh, ch) => ({ type:'youtube', yt, en, zh, kind:o('Video','视频'), credit:ch + ' (YouTube)', license:'YouTube' });
/* ================= Data ================= */
const NATOJ = { 'United States of America':1949, Canada:1949, 'United Kingdom':1949, France:1949, Belgium:1949, Netherlands:1949, Luxembourg:1949, Denmark:1949, Norway:1949, Iceland:1949, Italy:1949, Portugal:1949, Greece:1952, Turkey:1952, Germany:1955, Spain:1982 };
const SOV = ['Russia','Kazakhstan','Uzbekistan','Turkmenistan','Kyrgyzstan','Tajikistan','Georgia','Armenia','Azerbaijan','Belarus','Ukraine','Moldova','Lithuania','Latvia','Estonia'];
const EAST = ['Poland','Czechia','Slovakia','Hungary','Romania','Bulgaria','Albania'];
const YUGO = ['Serbia','Croatia','Bosnia and Herz.','Slovenia','Montenegro','Macedonia','Kosovo'];
const COM = { China:[1949,2100], Mongolia:[1945,1990], 'North Korea':[1948,2100], Vietnam:[1976,2100], Cuba:[1959,2100], Laos:[1975,2100], Cambodia:[1975,1989] };
YUGO.forEach(n => COM[n] = [1945,1991]);
const INDEP = { India:1947, Pakistan:1947, Bangladesh:1971, 'Sri Lanka':1948, Myanmar:1948, Indonesia:1949, Philippines:1946, Vietnam:1954, Laos:1953, Cambodia:1953, Malaysia:1957, Israel:1948, Jordan:1946, Syria:1946, Lebanon:1943, Libya:1951, Sudan:1956, Morocco:1956, Tunisia:1956, Ghana:1957, Guinea:1958,
  Cameroon:1960, Senegal:1960, Togo:1960, Madagascar:1960, 'Dem. Rep. Congo':1960, Somalia:1960, Benin:1960, Niger:1960, 'Burkina Faso':1960, "Côte d'Ivoire":1960, Chad:1960, 'Central African Rep.':1960, Congo:1960, Gabon:1960, Mali:1960, Nigeria:1960, Mauritania:1960,
  'Sierra Leone':1961, Tanzania:1961, Kuwait:1961, Algeria:1962, Uganda:1962, Rwanda:1962, Burundi:1962, Jamaica:1962, 'Trinidad and Tobago':1962, Kenya:1963, Malawi:1964, Zambia:1964, Gambia:1965, Botswana:1966, Lesotho:1966, Guyana:1966, 'Eq. Guinea':1968, eSwatini:1968,
  Fiji:1970, 'United Arab Emirates':1971, Qatar:1971, 'Guinea-Bissau':1974, Mozambique:1975, Angola:1975, Suriname:1975, 'Papua New Guinea':1975, Djibouti:1977, Zimbabwe:1980, Brunei:1984, Namibia:1990, 'North Korea':1948, 'South Korea':1948, Cyprus:1960, Yemen:1967 };
const GDR = [[10.9,53.95],[11.5,54.05],[13.4,54.6],[14.25,53.9],[14.6,52.6],[15.0,51.1],[12.1,50.3],[11.9,50.4],[10.1,50.5],[10.4,51.6],[10.6,52.4],[11.2,53.1],[10.6,53.4]];
const CURTAIN = [[10.9,54.2],[10.8,53.0],[10.5,51.7],[10.2,50.6],[12.1,50.3],[13.0,49.3],[13.8,48.7],[16.0,48.8],[16.9,48.0],[16.5,47.5],[16.1,46.8],[15,46.6],[13.7,45.6]];
// End-of-year totals, indexed from 1945. Source: UN membership growth.
const UN = [51,55,57,58,59,60,60,60,60,60,76,80,82,82,82,99,104,110,113,115,117,122,123,126,126,127,132,132,135,138,144,147,149,151,152,154,157,157,158,159,159,159,159,159,159,159,166];
const NUKE = {1945:2,1950:300,1955:2632,1960:20368,1965:39047,1970:39871,1975:50690,1980:59860,1986:70298,1991:57886};
const lerp = (T, y) => { const ks = Object.keys(T).map(Number); let a = ks[0], b = ks[ks.length - 1]; ks.forEach(k => { if (k <= y) a = k; }); ks.slice().reverse().forEach(k => { if (k >= y) b = k; }); return a === b ? T[a] : T[a] + (T[b] - T[a]) * (y - a) / (b - a); };
const BC = { nato:'rgba(37,99,235,.45)', wp:'rgba(220,38,38,.45)', com:'rgba(248,113,113,.28)', ind:'rgba(22,163,74,.42)' };
function bloc(n, y){
  if (NATOJ[n] && y >= NATOJ[n]) return 'nato';
  if (SOV.includes(n) && y < 1991) return y >= 1955 ? 'wp' : 'com';
  if (EAST.includes(n)){ if (n === 'Albania' && y >= 1968) return y < 1991 ? 'com' : null; if (y >= 1955 && y < 1991) return 'wp'; if (y >= 1948 && y < 1955) return 'com'; return null; }
  const c = COM[n]; if (c && y >= c[0] && y < c[1]) return 'com'; return null;
}
const EV = {
 india:{ y:1947, ll:[77.2,28.6], c:'#16a34a', short:o('India','印度'), name:o('Independence for India and Pakistan','印度和巴基斯坦独立'), date:o('15 August 1947','1947年8月15日'),
   facts:{en:['Mohandas Gandhi led mass non-violent protests against British rule, such as the 1930 Salt March.','Britain left in 1947. British India was divided into India and Pakistan. This division, called partition, forced millions to move. Many died in violence.','India’s independence encouraged freedom movements across Asia and Africa.'],zh:['甘地领导大规模的非暴力不合作运动反对英国统治，如1930年的“食盐进军”。','1947年，英国撤出。英属印度分成印度和巴基斯坦两个国家。数百万人被迫迁移，许多人死于冲突。','印度的独立鼓舞了亚非各地的民族独立运动。']},
   rhyme:o('Gandhi: freedom without violence.','甘地：非暴力争取独立。'), mix:o('Bangladesh (once East Pakistan) became independent later, in 1971.','孟加拉国（原东巴基斯坦）在1971年才独立。') },
 berlin48:{ y:1948, eu:1, ll:[13.4,52.52], c:'#2563eb', short:o('Berlin Airlift','柏林空运'), name:o('The Berlin Blockade and Airlift','柏林封锁与空运'), date:o('Blockade: June 1948 – May 1949; airlift to September 1949','封锁：1948年6月—1949年5月；空运持续到1949年9月'),
   facts:{en:['Germany and Berlin were split into American, British, French and Soviet zones. Stalin blocked all roads and railways into West Berlin.','The Western Allies flew in food and coal: about 277,000 flights carried 2.3 million US tons of supplies. The blockade was lifted in May 1949.','In 1949 Germany split into two states: West Germany (FRG) and East Germany (GDR).'],zh:['德国和柏林被分成美、英、法、苏四个占领区。斯大林封锁了通往西柏林的所有公路和铁路。','西方盟国用飞机运送食品和煤炭：约27.7万架次，运送约230万美吨物资。1949年5月封锁解除。','1949年德国分裂为两个国家：联邦德国（西德）和民主德国（东德）。']},
   rhyme:o('Blockade by land, answered by air.','陆上封锁，空中解围。'), mix:o('The airlift supplied WEST Berlin, which was surrounded by the Soviet occupation zone.','空运补给的是西柏林，当时它被苏占区包围。') },
 nato:{ y:1949, eu:1, ll:[4.35,50.85], c:'#2563eb', short:o('NATO','北约'), name:o('NATO is founded','北大西洋公约组织成立'), date:o('April 1949','1949年4月'),
   facts:{en:['12 countries, led by the USA, agreed that an attack on one would be an attack on all.','The US had already announced the Truman Doctrine (1947) to “contain” communism and the Marshall Plan to rebuild Western Europe.'],zh:['以美国为首的12个国家约定：一国受到攻击就视为全体受到攻击。','此前美国已提出“遏制”共产主义的杜鲁门主义（1947年）和复兴西欧的马歇尔计划。']},
   rhyme:o('Truman ’47, Marshall ’47–48, NATO ’49.','杜鲁门主义四七，马歇尔计划四七—四八，北约四九。'), mix:o('NATO is a military alliance; the Marshall Plan was economic aid.','北约是军事同盟；马歇尔计划是经济援助。') },
 korea:{ y:1950, ll:[127,38], c:'#dc2626', short:o('Korean War','朝鲜战争'), name:o('The Korean War','朝鲜战争'), date:o('1950–1953','1950—1953年'),
   facts:{en:['Korea had been split at the 38th parallel in 1945. In June 1950 North Korea invaded South Korea.','US-led UN forces pushed north toward China’s border. In October 1950, the Chinese People’s Volunteers entered the war. China calls this campaign 抗美援朝 (Resist America, Aid Korea).','An armistice in July 1953 left the dividing line near the 38th parallel. Korea is still divided today.'],zh:['1945年朝鲜半岛以北纬38度线为界分为两部分。1950年6月朝鲜战争爆发。','以美国为首的“联合国军”向北推进到中国边境附近；1950年10月中国人民志愿军入朝参战（抗美援朝）。','1953年7月签订停战协定，分界线仍在三八线附近。朝鲜半岛至今仍处于分裂状态。']},
   rhyme:o('Started at the 38th parallel, ended at the 38th parallel.','从三八线开始，在三八线附近结束。'), mix:o('The Korean War ended with an armistice (ceasefire), not a peace treaty.','朝鲜战争以停战协定结束，并没有签订和平条约。') },
 bandung:{ y:1955, ll:[107.6,-6.9], c:'#16a34a', short:o('Bandung','万隆'), name:o('The Bandung Conference','万隆会议（亚非会议）'), date:o('April 1955','1955年4月'),
   facts:{en:['Delegations from 29 Asian and African countries and territories met in Bandung, Indonesia.','China’s premier Zhou Enlai (周恩来) proposed to “seek common ground while reserving differences” (求同存异).','It helped inspire the Non-Aligned Movement, which began in 1961.'],zh:['29个亚非国家和地区的代表在印度尼西亚万隆开会。','周恩来提出“求同存异”的方针，促进了会议的成功。','万隆会议推动了1961年兴起的不结盟运动。']},
   rhyme:o('Seek common ground, reserve differences.','求同存异。'), mix:o('The Non-Aligned Movement wanted to stay out of BOTH blocs — not join the Soviet side.','不结盟运动希望不加入美苏任何一方的集团。') },
 warsaw:{ y:1955, eu:1, ll:[21,52.2], c:'#dc2626', short:o('Warsaw Pact','华约'), name:o('The Warsaw Pact','华沙条约组织'), date:o('May 1955','1955年5月'),
   facts:{en:['Days after West Germany joined NATO, the USSR and seven East European communist states formed a military alliance.','Two military blocs faced each other across the Iron Curtain. This division reflected the bipolar world.'],zh:['西德加入北约后不久，苏联和东欧七个社会主义国家组成了军事同盟。','世界上形成了隔着“铁幕”对峙的两大军事集团——两极格局。']},
   rhyme:o('NATO ’49 vs Warsaw Pact ’55.','北约四九对华约五五。'), mix:o('China was communist but never joined the Warsaw Pact.','中国是社会主义国家，但没有加入华约。') },
 sputnik:{ y:1957, ll:[63.3,45.9], c:'#dc2626', short:o('Sputnik','斯普特尼克'), name:o('Sputnik and the space race','斯普特尼克号与太空竞赛'), date:o('4 October 1957','1957年10月4日'),
   facts:{en:['The USSR launched Sputnik 1, the first artificial satellite, from Baikonur. It was about the size of a beach ball and beeped as it orbited.','Americans worried: a rocket that could reach orbit could carry a nuclear warhead. The US created NASA in 1958 and increased funding for science education.'],zh:['苏联在拜科努尔发射了世界上第一颗人造卫星斯普特尼克1号，它大约有一个沙滩球大小，绕地球飞行时发出“嘀嘀”声。','美国人很担心：能把卫星送入轨道的火箭也能携带核弹头。美国于1958年成立了航空航天局（NASA），并增加了科学教育的经费。']},
   rhyme:o('1957: the beep that started the space race.','1957年：一声“嘀嘀”开启太空竞赛。'), mix:o('The first satellite (1957) and the first person in space (Gagarin, 1961) were both Soviet.','第一颗人造卫星（1957年）和第一位进入太空的人（加加林，1961年）都是苏联的。') },
 ghana:{ y:1957, ll:[-0.19,5.6], c:'#16a34a', short:o('Ghana','加纳'), name:o('Ghana gains independence','加纳独立'), date:o('6 March 1957','1957年3月6日'),
   facts:{en:['Under Kwame Nkrumah’s leadership, the Gold Coast gained independence as Ghana. It was one of the first colonies in sub-Saharan Africa to gain independence.','In 1960, the “Year of Africa”, 17 African countries became independent. Kenya (Jomo Kenyatta) followed in 1963.'],zh:['在恩克鲁玛领导下，黄金海岸独立，成为加纳。它是撒哈拉以南较早获得独立的殖民地之一。','1960年被称为“非洲独立年”，有17个非洲国家独立。肯尼亚（肯雅塔领导）于1963年独立。']},
   rhyme:o('Ghana ’57 → Year of Africa ’60.','加纳五七 → 非洲独立年六零。'), mix:o('Many new borders followed old colonial lines, drawn by Europeans — a cause of later conflicts.','许多新国家的边界沿用欧洲殖民者划定的旧界线，这成为后来一些冲突的原因。') },
 wall61:{ y:1961, eu:1, ll:[13.38,52.51], c:'#dc2626', short:o('Berlin Wall','柏林墙'), name:o('The Berlin Wall goes up','柏林墙建立'), date:o('13 August 1961','1961年8月13日'),
   facts:{en:['About 2.7 million East Germans had left for the West since 1949, many through Berlin. Overnight, East Germany sealed the border with barbed wire, then concrete.','The wall around West Berlin was about 155 km (96 miles) long. At least 140 people died at the Berlin Wall.'],zh:['1949年以来，约有270万东德人迁往西方，许多人经过柏林。一夜之间，东德用铁丝网、随后用混凝土封锁了边界。','环绕西柏林的墙长约155千米（96英里），至少有140人在柏林墙一带死亡。']},
   rhyme:o('Up in ’61, down in ’89.','六一年建墙，八九年墙倒。'), mix:o('The wall surrounded WEST Berlin; Berlin itself was deep inside East Germany.','柏林墙包围的是西柏林；整个柏林位于东德境内。') },
 cuba:{ y:1962, ll:[-82.4,23.1], c:'#dc2626', short:o('Cuba','古巴'), name:o('The Cuban Missile Crisis','古巴导弹危机'), date:o('October 1962','1962年10月'),
   facts:{en:['A US U-2 spy plane photographed Soviet nuclear missile sites in Cuba, about 90 miles (145 km) from Florida.','For 13 days, there was a serious risk of nuclear war between the US and the Soviet Union. Kennedy ordered a naval “quarantine” and both leaders negotiated.','Khrushchev removed the missiles; the US promised not to invade Cuba and secretly removed its missiles from Turkey. A hotline linked Washington and Moscow in 1963.'],zh:['美国U-2侦察机拍到苏联在古巴修建的核导弹发射场，距佛罗里达只有约145千米（90英里）。','这13天里，美苏有爆发核战争的危险。肯尼迪下令进行海上“隔离”（封锁），双方领导人进行谈判。','赫鲁晓夫撤走导弹；美国承诺不入侵古巴，并秘密撤走部署在土耳其的导弹。1963年，华盛顿与莫斯科之间开通了直通热线。']},
   rhyme:o('13 days in October 1962.','1962年10月的13天。'), mix:o('The crisis ended in a negotiated agreement.','双方通过谈判达成协议，结束危机。') },
 vietnam:{ y:1965, ll:[106.7,10.8], c:'#dc2626', short:o('Vietnam','越南'), name:o('The Vietnam War','越南战争'), date:o('1955–1975 (US combat troops 1965–1973)','1955—1975年（美军地面部队1965—1973年）'),
   facts:{en:['After defeating France in 1954, Vietnam was split into a communist North and a US-backed South.','The USA sent over 500,000 troops at the peak in 1969 to stop communism spreading (“domino theory”). The war became deeply unpopular in America.','US forces left in 1973; North Vietnam took Saigon in 1975 and Vietnam formally reunited in 1976.'],zh:['1954年打败法国后，越南分为北方的社会主义政权和美国支持的南方政权。','为阻止共产主义扩散（“多米诺理论”），美国在高峰时（1969年）派出50多万军队。战争在美国国内极不得人心。','1973年美军撤出。1975年北越攻占西贡，越南于1976年正式统一。']},
   rhyme:o('US withdrawal in 1973; Saigon falls in 1975; reunification in 1976.','1973年美军撤离，1975年西贡失守，1976年越南正式统一。'), mix:o('The Korean War (1950–53) and the Vietnam War (to 1975) are different wars.','朝鲜战争（1950—1953年）和越南战争（到1975年）是两场不同的战争。') },
 apollo:{ y:1969, ll:[-80.6,28.6], c:'#2563eb', short:o('Apollo 11','阿波罗11号'), name:o('Apollo 11: people on the Moon','阿波罗11号：人类登月'), date:o('20 July 1969','1969年7月20日'),
   facts:{en:['Neil Armstrong and Buzz Aldrin walked on the Moon while Michael Collins orbited above.','“That’s one small step for [a] man, one giant leap for mankind.” About 600 million people watched on TV.'],zh:['尼尔·阿姆斯特朗和巴兹·奥尔德林登上月球，迈克尔·柯林斯在月球轨道上等待。','“这是一个人的一小步，却是人类的一大步。”约6亿人通过电视观看。']},
   rhyme:o('1969: the US wins the race to the Moon.','1969年：美国赢得登月竞赛。'), mix:o('Apollo launched from Florida (Cape Kennedy), not from Houston (Mission Control).','阿波罗号从佛罗里达的肯尼迪角发射，休斯敦是任务控制中心。') },
 nixon:{ y:1972, ll:[116.4,39.9], c:'#16a34a', short:o('Nixon in China','尼克松访华'), name:o('Nixon visits China','尼克松访华'), date:o('February 1972','1972年2月'),
   facts:{en:['After “ping-pong diplomacy” (1971), US President Nixon met Chairman Mao Zedong in Beijing.','The Shanghai Communiqué began a thaw; the US and China set up full diplomatic relations on 1 January 1979.','In 1971 the UN had already restored the People’s Republic of China’s seat, including on the Security Council.'],zh:['经过1971年的“乒乓外交”，美国总统尼克松在北京会见毛泽东主席。','中美发表《上海公报》，两国关系开始解冻；1979年1月1日中美正式建交。','1971年，联合国已恢复中华人民共和国的合法席位，包括安理会常任理事国席位。']},
   rhyme:o('Ping-pong ’71, Nixon ’72, relations ’79.','乒乓外交七一，尼克松访华七二，中美建交七九。'), mix:o('Closer US–China ties changed relations among the United States, the Soviet Union and China.','中美关系缓和，改变了美国、苏联和中国三方的关系。') },
 wall89:{ y:1989, eu:1, ll:[13.40,52.53], c:'#2563eb', short:o('Wall falls','柏林墙倒塌'), name:o('The fall of the Berlin Wall','柏林墙倒塌'), date:o('9 November 1989','1989年11月9日'),
   facts:{en:['Soviet leader Mikhail Gorbachev’s reforms let Eastern Europe change. Peaceful protests spread through East Germany.','After a confused announcement on new travel rules, crowds gathered at the checkpoints; guards opened the gates. People danced on the wall.','Germany reunited on 3 October 1990.'],zh:['苏联领导人戈尔巴乔夫的改革使东欧局势发生变化，东德各地爆发和平示威。','新的出境规定被仓促宣布后，人群涌向检查站，守卫打开了大门。人们在墙上欢庆。','1990年10月3日，德国重新统一。']},
   rhyme:o('11/9/1989: the wall opens.','1989年11月9日：柏林墙开放。'), mix:o('The wall fell in 1989; the USSR ended two years later, in 1991.','柏林墙1989年倒塌；苏联两年后的1991年才解体。') },
 ussr:{ y:1991, ll:[37.6,55.75], c:'#2563eb', short:o('USSR ends','苏联解体'), name:o('The Soviet Union breaks up','苏联解体'), date:o('December 1991','1991年12月'),
   facts:{en:['The Warsaw Pact dissolved in July 1991. In December the USSR split into 15 independent countries, and Gorbachev resigned.','The Cold War’s two-pole world was over. China’s textbook describes a world moving toward many centres of power (多极化).'],zh:['1991年7月华约解散。12月苏联解体为15个独立国家，戈尔巴乔夫辞职。','冷战的两极格局结束。中国教科书指出，世界格局朝着多极化方向发展。']},
   rhyme:o('1 USSR → 15 countries.','一个苏联 → 15个国家。'), mix:o('Russia is the largest of the 15 countries that came out of the USSR — not the same thing as the USSR.','俄罗斯是苏联解体后15个国家中最大的一个，但俄罗斯不等于苏联。') }
};
const EORDER = Object.keys(EV).sort((a, b) => EV[a].y - EV[b].y);
const CNS = [
 { y:1949, t:o('The PRC is founded','中华人民共和国成立'), b:o('1 October 1949: Mao Zedong proclaims the People’s Republic of China.','1949年10月1日，毛泽东宣告中华人民共和国成立。') },
 { y:1950, t:o('Korean War','抗美援朝'), b:o('The Chinese People’s Volunteers enter the Korean War in October 1950; armistice 1953.','1950年10月中国人民志愿军入朝作战；1953年签订停战协定。') },
 { y:1955, t:o('Bandung','万隆会议'), b:o('Zhou Enlai: “seek common ground while reserving differences” (求同存异).','周恩来提出“求同存异”的方针。') },
 { y:1964, t:o('Two bombs, one satellite','“两弹一星”'), b:o('First atomic test (1964), hydrogen bomb (1967), first satellite Dong Fang Hong 1 (1970).','原子弹试爆成功（1964年）、氢弹（1967年）、第一颗人造卫星“东方红一号”（1970年）。') },
 { y:1971, t:o('Back in the UN','恢复联合国合法席位'), b:o('The UN restores the PRC’s seat; Nixon visits Beijing in 1972.','联合国恢复中华人民共和国的合法席位；1972年尼克松访华。') }
];

/* ================= Map ================= */
const App = { year:1960, sel:'ghana', layer:'indep', timer:null, country:null };
const mapEvent = Lab.$('#mapEvent'), mapCountry = Lab.$('#mapCountry');
const pactSample = document.createElement('canvas');
pactSample.width = pactSample.height = 7;
const sample = pactSample.getContext('2d');
sample.fillStyle = BC.wp;
sample.fillRect(0, 0, 7, 7);
sample.strokeStyle = '#a84f38';
sample.beginPath(); sample.moveTo(0, 7); sample.lineTo(7, 0); sample.stroke();
const pactFill = sample.createPattern(pactSample, 'repeat');
const M = WMap.create('#mapStage', '#mapCv', { extent:[[-170,-50],[180,76]], rot:10, top:14, bottom:160, topS:10, bottomS:129, note:false,
  inset:{ extent:[[-10,40],[40,62]], box:[.025,.61,.33,.36], boxS:[.025,.63,.62,.34], label:o('Zoom: Europe','放大图：欧洲') },
  fill: f => { if (App.layer === 'indep'){ const y = INDEP[f.name]; return y && App.year >= y ? BC.ind : null; } const b = bloc(f.name, App.year); return b === 'wp' ? pactFill : (BC[b] || null); },
  overlay: (g, V) => {
    const y = App.year, surf = css('--surface');
    if (App.layer === 'bloc'){
      if (y >= 1949 && y < 1990 && (V.inset || !M.small)){ const pts = GDR.map(V.xy).filter(Boolean); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = css('--surface'); g.fill(); g.fillStyle = y >= 1955 ? pactFill : BC.com; g.fill(); }
      if (y >= 1946 && y <= 1990) V.line(CURTAIN, css('--ink'), V.inset ? 2.6 : 1.6, [5, 4]);
      
    }
    EORDER.forEach(k => { const e = EV[k]; if (y < e.y || !!e.eu !== !!V.inset) return; if (k === 'wall61' && y >= 1989 && App.sel !== 'wall61') return; const sel = App.sel === k, old = y > e.y + 6 && !sel;
      g.globalAlpha = old ? .45 : 1;
      const xy = V.dot(e.ll, sel ? 8 : 6, e.c, surf);
      if (xy && sel) {
        const [left, , width] = V.inset ? V.box : [0, 0, V.W];
        V.text(Lab.L(e.short), left + width / 2, xy[1] - 16, {s:14});
      }
      g.globalAlpha = 1;
    });
  },
  click: (f, h) => { const k = keyAt(h); if (k) select(k); else if (f) selectCountry(f); },
  hover: (f, h) => { const k = keyAt(h); return k ? Lab.L(EV[k].name) : (f ? Lab.L(f) + ' · ' + Lab.L(descr(f.name)) : ''); },
  ready: fillCountries
});
function descr(n){ if (App.layer === 'indep'){
    const notes = {
      Oman:o('Oman joined the UN in 1971; this was not its independence date.','阿曼于1971年加入联合国，这不是它的独立年份。'),
      Indonesia:o('Independence declared in 1945; Dutch sovereignty transferred in 1949, the date marked here.','1945年宣布独立；荷兰于1949年移交主权，图中采用后一个年份。'),
      Malaysia:o('1957 marks Malaya’s independence; Malaysia was formed in 1963.','1957年指马来亚独立；马来西亚于1963年成立。'),
      Tanzania:o('1961 marks Tanganyika’s independence; its union with Zanzibar followed in 1964.','1961年指坦噶尼喀独立；它与桑给巴尔于1964年联合。'),
      Yemen:o('1967 marks South Yemen’s independence; North and South Yemen united in 1990.','1967年指南也门独立；南北也门于1990年统一。'),
      'North Korea':o('The two Korean states were established in 1948, after Japanese rule ended in 1945.','日本殖民统治于1945年结束，朝鲜和韩国两个国家于1948年成立。'),
      'South Korea':o('The two Korean states were established in 1948, after Japanese rule ended in 1945.','日本殖民统治于1945年结束，朝鲜和韩国两个国家于1948年成立。')
    };
    if (notes[n]) return notes[n];
    const y = INDEP[n]; return y ? (App.year >= y ? o(`independent since ${y}`, `${y}年独立`) : o(`date shown on this map: ${y}`, `图示年份：${y}年`)) : o('no date selected for this layer', '本图层未选录相关年份');
  }
  if (n === 'Germany' && App.year >= 1955 && App.year < 1990) return o('West Germany: NATO · East Germany: Warsaw Pact','西德：北约 · 东德：华约');
  const b = bloc(n, App.year); return b === 'nato' ? o('NATO member', '北约成员国') : b === 'wp' ? o('Soviet bloc / Warsaw Pact', '苏联集团/华约') : b === 'com' ? o('communist state, not in the Warsaw Pact', '社会主义国家（未加入华约）') : o('not in either bloc', '不属于任何一方集团'); }
function keyAt(h){ if (!h) return null; const V = M.view(h); let best = null, bd = 22; EORDER.forEach(k => { const e = EV[k]; if (App.year < e.y || !!e.eu !== !!h.inset) return; const p = V.xy(e.ll); if (!p) return; const d = Math.hypot(p[0] - h.x, p[1] - h.y); if (d < bd){ bd = d; best = k; } }); return best; }
const mapHelp = o('Select a dot, a country or an event from the list.','点选圆点、国家，或从列表中选择事件。');
function tip() {
  const node = Lab.$('#mapTip'), f = App.country;
  node.classList.toggle('pline', !f);
  node.textContent = f ? Lab.L(f) + ' · ' + Lab.L(descr(f.name)) : Lab.L(mapHelp);
}
function fillCountries() {
  const choices = (M.feats || []).map(f => f.info).filter(f => f.name !== 'Taiwan');
  const prompt = Lab.L(o('Select a country or area','选择国家或地区'));
  choices.sort((a,b) => Lab.L(a).localeCompare(Lab.L(b), Lab.lang));
  mapCountry.replaceChildren(new Option(prompt, ''), ...choices.map(f => new Option(Lab.L(f), f.name)));
  mapCountry.disabled = !choices.length;
  mapCountry.value = App.country?.name || '';
}
function selectCountry(f) {
  App.country = f;
  mapCountry.value = f?.name || '';
  tip();
}
mapCountry.onchange = () => selectCountry(M.feats.find(f => f.info.name === mapCountry.value)?.info);
function select(k){ App.sel = k; mapEvent.value = k; showVariant(Lab.$('#infoFacts'), EORDER.indexOf(k)); M.draw(); }
function mapPanel(e){
  return `<span class="tag pline">${Lab.L(e.date)}</span><h3><span class="dot" style="background:${e.c}"></span>${Lab.L(e.name)}</h3>
    <b class="kh">${Lab.L(o('Key facts','要点'))}</b><ul>${Lab.L(e.facts).map(f => `<li>${f}</li>`).join('')}</ul>
    <div class="memory"><b>${Lab.L(o('In brief','简记'))}</b>${Lab.L(e.rhyme)}</div><div class="mix"><b>${Lab.L(o('Historical detail','史实细节'))}</b><span>${Lab.L(e.mix)}</span></div>`;
}
function renderInfo(){
  const box = Lab.$('#info');
  box.innerHTML = `<div class="cw-variants" id="infoFacts"></div>
    <button class="speak" id="speakBtn">${Lab.L(Lab.UI.listen)}</button>
    <div class="nav"><button id="pPrev">${Lab.L(o('◀ Previous','◀ 上一个'))}</button><button id="pNext">${Lab.L(o('Next ▶','下一个 ▶'))}</button></div>`;
  const facts = Lab.$('#infoFacts');
  buildVariants(facts, EORDER.map(k => EV[k]), mapPanel);
  showVariant(facts, EORDER.indexOf(App.sel));
  Lab.$('#speakBtn').onclick = () => speakPanel(facts.querySelector(':scope > :not([data-cw-inactive])'));
  const jump = d => {
    stop();
    const n = EORDER[(EORDER.indexOf(App.sel) + d + EORDER.length) % EORDER.length];
    go(EV[n].y); select(n);
  };
  Lab.$('#pPrev').onclick = () => jump(-1);
  Lab.$('#pNext').onclick = () => jump(1);
}
registerPanels(Lab.$('#info'), EORDER.map(k => EV[k]), mapPanel);
function renderYear(){
  const y = App.year; Lab.$('#yr').value = y; Lab.$('#yrOut').textContent = y;
  Lab.$('#cNato').textContent = Object.values(NATOJ).filter(v => y >= v).length;
  Lab.$('#cWp').textContent = y < 1955 || y >= 1991 ? (y >= 1991 ? Lab.L(o('dissolved','已解散')) : '—') : (y === 1990 ? 6 : y >= 1968 ? 7 : 8);
  Lab.$('#cUn').textContent = UN[y - 1945];
  const count = lerp(NUKE, y), precision = count < 100 ? 1 : count < 1000 ? 10 : 100;
  Lab.$('#cNuke').textContent = '≈ ' + (Math.round(count / precision) * precision).toLocaleString('en-US');
  const play = Lab.$('#playBtn');
  play.textContent = App.timer ? '⏸' : '▶';
  play.setAttribute('aria-label', Lab.L(App.timer ? o('Pause the years','暂停年份播放') : o('Play the years','播放年份')));
  if (App.country) tip();
  M.draw();
}
function go(y){ App.year = Math.max(1945, Math.min(1991, y)); renderYear(); }
function stop(){ if (App.timer){ clearInterval(App.timer); App.timer = null; } }
Lab.$('#yr').oninput = e => { stop(); go(+e.target.value); };
Lab.$('#playBtn').onclick = () => { if (App.timer){ stop(); renderYear(); return; } if (App.year >= 1991) App.year = 1945; App.timer = setInterval(() => { if (App.year >= 1991){ stop(); renderYear(); } else go(App.year + 1); }, 450); renderYear(); };
const layers = Lab.$$('#layerSeg button');
layers.forEach(b => b.onclick = () => {
  App.layer = b.dataset.k;
  layers.forEach(x => {
    x.classList.toggle('on', x === b);
    x.setAttribute('aria-pressed', String(x === b));
  });
  tip(); M.draw();
});
mapEvent.onchange = () => { stop(); go(EV[mapEvent.value].y); select(mapEvent.value); };
const china = Lab.$("#cnStrip");
const chinaItem = item => `<div><p class="when">${item.y}</p><h4>${Lab.L(item.t)}</h4><p>${Lab.L(item.b)}</p></div>`;
registerPanels(china, CNS, chinaItem);
Lab.registerPool(() => [[Lab.L(mapHelp), Lab.lang]]);
Lab.onLang(() => {
  mapEvent.replaceChildren(...EORDER.map(k => new Option(EV[k].y + " · " + Lab.L(EV[k].name), k)));
  mapEvent.value = App.sel;
  china.innerHTML = CNS.map(chinaItem).join("");
  document.querySelectorAll("[data-zh-aria-label]").forEach(el => {
    el.dataset.enAriaLabel ??= el.getAttribute("aria-label");
    el.setAttribute("aria-label", Lab.lang === "zh" ? el.dataset.zhAriaLabel : el.dataset.enAriaLabel);
  });
  fillCountries(); tip(); renderInfo(); renderYear();
});

/* UN chart */
(function(){
  const cv = Lab.$('#unCv'), g = cv.getContext('2d'), yrs = [1945,1950,1955,1960,1965,1970,1975,1980,1985,1991]; let sel = 1960, bars = [];
  const slider = Lab.$('#unYear'), year = Lab.$('#unYearOut');
  const NOTE = {1945:o('51 founding members.','51个创始会员国。'),1950:o('Indonesia joined in 1950.','印度尼西亚于1950年入会。'),1955:o('16 countries join together in 1955.','1955年有16个国家同时入会。'),1960:o('17 African countries gained independence. Of 17 new UN members that year, 16 were African.','17个非洲国家获得独立。同年加入联合国的17个国家中，有16个来自非洲。'),1965:o('The Gambia, Maldives and Singapore joined in 1965.','1965年，冈比亚、马尔代夫和新加坡加入联合国。'),1970:o('Fiji joined in 1970.','斐济于1970年加入联合国。'),1975:o('Portugal’s African colonies win independence.','葡萄牙的非洲殖民地获得独立。'),1980:o('Zimbabwe joins in 1980.','津巴布韦1980年加入。'),1985:o('Membership stayed at 159 from 1984 through 1989.','1984年至1989年，会员国数量维持在159个。'),1991:o('The Baltic states and both Koreas joined in 1991.','1991年，波罗的海三国与朝鲜、韩国加入联合国。')};
  const readout = Lab.$('#unRead');
  const unReadMarkup = (sel) => `<p class="pline"><b>${sel}</b> · ${UN[sel - 1945]} ${Lab.L(o('members','个会员国'))} — ${Lab.L(NOTE[sel])}</p>`;
  registerPanels(Lab.$('#unRead'), yrs, unReadMarkup);
  function draw(){ const r = cv.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); if (!r.width) return;
    cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
    const L = 37, B = 24, T = 19, W = r.width - L - 6, H = r.height - T - B, bw = W / yrs.length;
    [0, 50, 100, 150].forEach(t => { const y = T + H - t / 175 * H; g.strokeStyle = css('--line'); g.beginPath(); g.moveTo(L, y); g.lineTo(L + W, y); g.stroke(); g.fillStyle = css('--ink-2'); g.font = '14px system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(t, L - 4, y); });
    bars = yrs.map((y, i) => { const v = UN[y - 1945], h = v / 175 * H, x = L + i * bw + bw * .15, on = y === sel; g.fillStyle = on ? css('--cw-copper') : css('--cw-blue'); g.globalAlpha = on ? 1 : .58; g.fillRect(x, T + H - h, bw * .7, h); g.globalAlpha = 1;
      if (on){ g.strokeStyle = css('--ink'); g.lineWidth = 2; g.strokeRect(x, T + H - h, bw * .7, h); }
      g.fillStyle = css('--ink'); g.textAlign = 'center'; g.font = `${on ? 800 : 600} 14px system-ui, sans-serif`; if (on || r.width > 445 || i % 2 === 0) g.fillText(v, x + bw * .35, T + H - h - 9); g.fillStyle = css('--ink-2'); if (i % 2 === 0 || r.width > 445) g.fillText("'" + String(y).slice(2), x + bw * .35, T + H + 11); return { y, x0:L + i * bw, x1:L + (i + 1) * bw }; });
    year.textContent = sel;
    slider.value = yrs.indexOf(sel);
    slider.setAttribute('aria-valuetext', sel + ' · ' + UN[sel - 1945] + ' ' + Lab.L(o('members','个会员国')));
    showVariant(readout, yrs.indexOf(sel)); }
  slider.addEventListener('input', () => { sel = yrs[+slider.value]; draw(); });
  cv.addEventListener('click', e => { const x = e.clientX - cv.getBoundingClientRect().left, b = bars.find(b => x >= b.x0 && x < b.x1); if (b){ sel = b.y; draw(); } });
  new ResizeObserver(() => requestAnimationFrame(draw)).observe(cv.parentElement);
  new MutationObserver(() => setTimeout(draw, 60)).observe(document.documentElement, { attributes:true, attributeFilter:['data-theme'] });
  Lab.onLang(() => { buildVariants(readout, yrs, unReadMarkup); draw(); });
})();

/* ================= Crisis room ================= */
const CR = [
 { w:o('1948','1948'), h:o('The blockade of West Berlin','西柏林封锁'), p:o('The Soviet Union cut road, rail and water routes into West Berlin. About two million people relied on supplies.','苏联切断了通往西柏林的陆路和水路。约200万人需要从外部获得物资。'),
   c:[ { t:o('Fly in food and coal by plane — an airlift','用飞机运送食品和煤炭——空运'), d:0, f:o('The Allies could use agreed flight corridors. This kept supplies moving without trying to break through the blockade on the ground.','盟军沿事先商定的空中走廊运送物资，避开了地面的封锁线。') },
       { t:o('Send an armed convoy of tanks down the highway','派坦克车队强行沿公路开进'), d:2, f:o('Some generals proposed this. It risked a shooting war with Soviet troops.','一些将军提出过这个方案，但它可能引发与苏军的直接交火。') },
       { t:o('Give up West Berlin','放弃西柏林'), d:0, f:o('Withdrawal could have avoided an immediate confrontation. It would have ended Western protection for West Berlin.','撤出或许会避免当时的冲突，但西柏林也会失去西方盟军的保护。') } ] },
 { w:o('1950','1950'), h:o('The Korean War widens','朝鲜战争扩大'), p:o('UN forces pushed North Korean troops back to the 38th parallel. China warned against an advance toward its border.','“联合国军”已把朝鲜军队打回三八线。中国警告说，如果他们逼近中国边境，中国将采取行动。'),
   c:[ { t:o('Stop near the 38th parallel and seek talks','在三八线附近停下，寻求谈判'), d:0, f:o('Negotiations near the original dividing line might have limited the war. UN forces advanced north instead.','在原分界线附近谈判，或许能限制战争规模。实际上，“联合国军”继续向北推进。') },
       { t:o('Push on to the Yalu River, China’s border','继续推进到中国边境的鸭绿江'), d:2, f:o('This is what happened. The Chinese People’s Volunteers entered in October 1950. After three years of fighting, the 1953 armistice line was near the 38th parallel again.','历史上正是这样。1950年10月中国人民志愿军入朝作战。打了三年，1953年停战线又回到三八线附近。') },
       { t:o('Use atomic bombs to end it quickly','用原子弹速战速决'), d:3, f:o('General MacArthur wanted to widen the war. President Truman fired him (1951) and kept the war limited.','麦克阿瑟将军想扩大战争。杜鲁门总统在1951年撤了他的职，把战争控制在有限范围内。') } ] },
 { w:o('1957','1957'), h:o('The Soviet Union launches Sputnik','苏联发射斯普特尼克号'), p:o('The Soviet Union put the first satellite in orbit. Some Americans worried that Soviet rockets could also carry nuclear weapons.','苏联把首颗人造卫星送入轨道。一些美国人担心苏联火箭也能携带核武器。'),
   c:[ { t:o('Create a space agency and fund science and math education','成立航天机构，资助科学和数学教育'), d:0, f:o('NASA was created in 1958, and the National Defense Education Act paid for science classes and student loans.','1958年美国成立NASA，并通过《国防教育法》资助科学课程和学生贷款。') },
       { t:o('Threaten to shoot the satellite down','威胁要把卫星打下来'), d:1, f:o('A military response could have increased tension. The US government pursued its own space programme.','采取军事手段可能加剧紧张。美国政府随后发展自己的航天计划。') },
       { t:o('Ignore it — it is just a beeping ball','不理它——不过是个会“嘀嘀”响的球'), d:0, f:o('Leaving the launch unanswered would have done little to address public concern.','如果美国不作回应，公众的担忧很难消除。') } ] },
 { w:o('16 October 1962','1962年10月16日'), h:o('Kennedy learns about the missiles','肯尼迪得知导弹部署'), p:o('Kennedy was briefed on photographs of Soviet missile sites under construction in Cuba. The island is about 90 miles from Florida.','肯尼迪听取汇报，得知美方拍到苏联在古巴建设导弹基地。古巴距佛罗里达约145千米。'),
   c:[ { t:o('A naval “quarantine” to stop more missiles, while talking','实施海上“隔离”阻止更多导弹运入，同时谈判'), d:1, f:o('Kennedy chose this: it was firm but left Khrushchev time and room to step back.','肯尼迪选择了这个办法：态度坚决，又给赫鲁晓夫留出时间和退路。') },
       { t:o('Bomb the missile sites at once','立即轰炸导弹发射场'), d:3, f:o('Many generals wanted this. We now know Soviet forces in Cuba had nuclear weapons ready — air strikes could have started a nuclear war.','许多将军主张这样做。我们现在知道，驻古巴的苏军已有可用的核武器——空袭很可能引发核战争。') },
       { t:o('Do nothing and hope','什么都不做，听天由命'), d:1, f:o('The sites could have stayed in place while construction continued.','导弹基地可能保留下来，施工也可能继续。') } ] },
 { w:o('27 October 1962','1962年10月27日'), h:o('The deal','达成协议'), p:o('Khrushchev offered to remove the missiles if the US promised never to invade Cuba. He also asked the US to remove its missiles from Turkey.','赫鲁晓夫提出，如果美国保证永不入侵古巴，苏联就撤走导弹。他还要求美国撤走部署在土耳其的导弹。'),
   c:[ { t:o('Promise not to invade Cuba, and secretly agree to remove the missiles in Turkey','公开保证不入侵古巴，并秘密同意撤走土耳其的导弹'), d:-2, f:o('That is what happened. Both sides stepped back; in 1963 they set up a hotline and signed a treaty banning nuclear tests in the air.','历史上正是这样。双方都后退了一步；1963年美苏开通热线，并签署条约禁止在大气层进行核试验。') },
       { t:o('Refuse — invade Cuba instead','拒绝，并入侵古巴'), d:3, f:o('An invasion would have met Soviet troops with nuclear weapons.','入侵会与装备核武器的苏军直接对抗。') },
       { t:o('Demand the USSR also leave Eastern Europe','要求苏联同时撤出东欧'), d:1, f:o('Far too much to ask in one deal — the crisis would drag on.','一次谈判中要求太多，危机会拖延下去。') } ] },
 { w:o('1971','1971'), h:o('China invites the US table tennis team to visit','中国邀请美国乒乓球队访华'), p:o('The US and China had no formal diplomatic relations. China invited the US table tennis team to visit in 1971.','中美尚未正式建交。1971年，中国邀请美国乒乓球队来访。'),
   c:[ { t:o('Accept, and prepare a presidential visit to Beijing','接受邀请，并筹备总统访问北京'), d:-1, f:o('Nixon visited in February 1972 and met Mao Zedong. Diplomatic relations followed in 1979.','1972年2月尼克松访华，会见毛泽东。1979年两国建交。') },
       { t:o('Refuse all contact','拒绝一切接触'), d:0, f:o('Possible — but a huge chance to reduce tension would be lost.','可以——但会错失缓和紧张局势的大好机会。') },
       { t:o('Send warships to show strength','派军舰示威'), d:1, f:o('That would raise tension for no gain.','这只会无谓地加剧紧张。') } ] },
 { w:o('1987','1987'), h:o('70,000 warheads','七万枚核弹头'), p:o('At the 1986 peak there were about 70,000 nuclear warheads in the world. Soviet leader Gorbachev and President Reagan meet.','1986年高峰时，世界上约有7万枚核弹头。苏联领导人戈尔巴乔夫和美国总统里根举行会晤。'),
   c:[ { t:o('Sign a treaty to destroy a whole class of missiles, with inspections','签署条约，销毁一整类导弹，并允许核查'), d:-1, f:o('The INF Treaty (1987) destroyed 2,692 missiles. Reagan’s motto: “Trust, but verify.”','1987年《中导条约》销毁了2692枚导弹。里根的口号：“信任，但要核查。”') },
       { t:o('Build even more missiles','造更多的导弹'), d:1, f:o('Building more missiles would have extended the arms race.','继续造导弹会使军备竞赛延续下去。') },
       { t:o('Sign a promise with no inspections','签一个不核查的承诺'), d:0, f:o('Without checks, neither side could be sure the other kept its word.','没有核查，谁也不能确定对方是否守约。') } ] },
 { w:o('9 November 1989','1989年11月9日'), h:o('Crowds at the wall','墙边的人群'), p:o('After a confusing announcement about travel rules, thousands gathered at the Bornholmer Straße crossing.','新的出境规定公布后，许多人以为可以立即通行。成千上万的人来到伯恩霍尔默大街关卡。'),
   c:[ { t:o('Open the gates peacefully','和平地打开大门'), d:-2, f:o('Officer Harald Jäger opened his gate around 11:30 p.m.; other checkpoints followed. No shots were fired. Germany reunited in October 1990.','军官哈拉尔德·耶格尔在晚上11点半左右打开了大门，其他检查站随后跟进，没有开一枪。1990年10月德国统一。') },
       { t:o('Use force to push the crowds back','用武力驱散人群'), d:3, f:o('With tens of thousands of people there, force could have caused a disaster. Gorbachev had made clear Soviet troops would not intervene.','现场有几万人，使用武力可能酿成大祸。戈尔巴乔夫已明确表示苏军不会干预。') },
       { t:o('Wait for orders from above','等待上级命令'), d:1, f:o('Jäger called his superiors for hours and got no clear answer — the crowd kept growing.','耶格尔打了几个小时电话，上级始终没有明确答复——人群越聚越多。') } ] }
];
initCrisis();

/* ================= Space race ================= */
const SPACE = [
 { y:1957.76, who:'su', t:o('First artificial satellite (Sputnik 1)','第一颗人造卫星（斯普特尼克1号）') },
 { y:1957.84, who:'su', t:o('First animal in orbit (the dog Laika)','第一个进入轨道的动物（小狗莱卡）') },
 { y:1958.08, who:'us', t:o('First satellite to discover radiation belts around Earth (Explorer 1)','第一颗发现地球辐射带的卫星（探险者1号）') },
 { y:1959.7, who:'su', t:o('First spacecraft to reach the Moon’s surface (Luna 2, a crash landing)','第一个抵达月面的航天器（月球2号，硬着陆）') },
 { y:1961.28, who:'su', t:o('First person in space (Yuri Gagarin)','第一个进入太空的人（尤里·加加林）') },
 { y:1962.13, who:'us', t:o('First American to orbit Earth (John Glenn)','第一个绕地球轨道飞行的美国人（约翰·格伦）') },
 { y:1963.46, who:'su', t:o('First woman in space (Valentina Tereshkova)','第一位进入太空的女性（瓦莲京娜·捷列什科娃）') },
 { y:1965.22, who:'su', t:o('First spacewalk (Alexei Leonov)','第一次太空行走（阿列克谢·列昂诺夫）') },
 { y:1966.1, who:'su', t:o('First soft landing on the Moon (Luna 9)','第一次在月球软着陆（月球9号）') },
 { y:1968.98, who:'us', t:o('First people to orbit the Moon (Apollo 8)','第一批绕月飞行的人（阿波罗8号）') },
 { y:1969.55, who:'us', t:o('First people to walk on the Moon (Apollo 11)','第一批登上月球的人（阿波罗11号）') },
 { y:1970.31, who:'cn', t:o('China’s first satellite, playing the song “The East Is Red” (Dong Fang Hong 1)','中国第一颗人造卫星，播放《东方红》乐曲（东方红一号）') },
 { y:1971.3, who:'su', t:o('First space station (Salyut 1)','第一个空间站（礼炮1号）') },
 { y:1975.54, who:'both', t:o('First US–Soviet handshake in orbit (Apollo–Soyuz)','美苏宇航员第一次在太空握手（阿波罗—联盟号）') }
];
const WHO = { us:o('USA','美国'), su:o('USSR','苏联'), cn:o('China','中国'), both:o('Joint','美苏合作') };
initSpace();
initAirlift();
initPlaces();

/* ================= Quiz & sort ================= */
const QUIZ = [
 {q:o('Why was it called a “cold” war?','为什么叫“冷战”？'), options:[o('The USA and USSR avoided a direct war with each other','美苏避免彼此直接开战'),o('It was fought only in winter','只在冬天打仗'),o('It happened near the Arctic','发生在北极附近'),o('No weapons were built','没有制造武器')], answer:0, explain:o("The superpowers competed through arms races, alliances and support for other countries in wars, while avoiding a direct war with each other.","两个超级大国通过军备竞赛、结盟和支持其他国家参战来竞争，同时避免彼此直接开战。")},
 {q:o('Which plan gave US economic aid to rebuild Western Europe?','哪个计划由美国提供经济援助，复兴西欧？'), options:[o('The Marshall Plan','马歇尔计划'),o('The Warsaw Pact','华沙条约'),o('The Five-Year Plan','五年计划'),o('The Schlieffen Plan','施里芬计划')], answer:0, explain:o("The Marshall Plan funded European recovery after World War II. The Warsaw Pact was a military alliance.","马歇尔计划资助二战后的欧洲重建，华约则是军事同盟。")},
 {q:o('NATO (1949) and the Warsaw Pact (1955) were…','北约（1949年）和华约（1955年）是'), options:[o('rival military alliances','相互对立的军事同盟'),o('trade agreements in Asia','亚洲的贸易协定'),o('space agencies','航天机构'),o('UN agencies','联合国机构')], answer:0, explain:o("NATO and the Warsaw Pact organized military cooperation among the two sides’ allies.","北约和华约分别组织两方盟国开展军事合作。")},
 {q:o('Map reading: during the Berlin Airlift, which part of Berlin was supplied by plane?','读地图：柏林空运期间，柏林的哪一部分靠飞机补给？'), options:[o('West Berlin, surrounded by the Soviet zone','被苏占区包围的西柏林'),o('East Berlin','东柏林'),o('All of Germany','整个德国'),o('Moscow','莫斯科')], answer:0, explain:o("The blockade cut surface routes into West Berlin. Allied planes used air corridors to carry supplies there.","封锁切断了通往西柏林的地面和水上通道，盟军飞机沿空中走廊运送补给。")},
 {q:o('How did the Korean War end in 1953?','朝鲜战争在1953年如何结束？'), options:[o('With an armistice near the 38th parallel','在三八线附近签订停战协定'),o('With Korea united','朝鲜半岛统一'),o('With a peace treaty signed in Paris','在巴黎签订和约'),o('With atomic bombs','用原子弹结束')], answer:0, explain:o("The armistice stopped the fighting and set a military demarcation line near the 38th parallel. It did not reunite Korea.","停战协定结束了战斗，并在三八线附近划定军事分界线，朝鲜半岛仍然分裂。")},
 {q:o('At the 1955 Bandung Conference Zhou Enlai proposed…','1955年万隆会议上周恩来提出了'), options:[o('“seek common ground while reserving differences”','“求同存异”的方针'),o('the Marshall Plan','马歇尔计划'),o('building the Berlin Wall','修建柏林墙'),o('the domino theory','多米诺理论')], answer:0, explain:o("Zhou urged delegates to work together on shared concerns while recognizing their differences.","周恩来主张承认彼此的差异，围绕共同关切开展合作。")},
 {q:o('Who led Ghana to independence in 1957?','谁领导加纳在1957年获得独立？'), options:[o('Kwame Nkrumah','恩克鲁玛'),o('Mohandas Gandhi','甘地'),o('Jomo Kenyatta','肯雅塔'),o('Nelson Mandela','曼德拉')], answer:0, explain:o('Kenyatta led Kenya (1963); Gandhi led India’s non-violent movement.','肯雅塔领导肯尼亚（1963年）；甘地领导印度的非暴力运动。')},
 {q:o('Chart reading: about how many UN members were there in 1960 compared with 51 in 1945?','读图表：1960年联合国大约有多少会员国（1945年为51个）？'), options:[o('About 100','约100个'),o('About 25','约25个'),o('About 300','约300个'),o('Exactly 51','仍是51个')], answer:0, explain:o('There were 99 members. Many new members came from Asia and Africa.','共99个会员国。许多新加入的国家来自亚洲和非洲。')},
 {q:o('What happened in the Cuban Missile Crisis (1962)?','古巴导弹危机（1962年）中发生了什么？'), options:[o('The USSR removed its missiles from Cuba after a deal with the US','经过美苏谈判，苏联撤走了古巴的导弹'),o('A nuclear war started','爆发了核战争'),o('The US invaded Cuba','美国入侵了古巴'),o('Cuba joined NATO','古巴加入了北约')], answer:0, explain:o("The USSR agreed to remove its missiles. The US pledged not to invade Cuba and privately agreed to withdraw missiles from Turkey.","苏联同意撤走导弹，美国承诺不入侵古巴，并私下同意撤走土耳其的导弹。")},
 {q:o('Who was the first person in space?','第一个进入太空的人是谁？'), options:[o('Yuri Gagarin (USSR, 1961)','尤里·加加林（苏联，1961年）'),o('Neil Armstrong','尼尔·阿姆斯特朗'),o('John Glenn','约翰·格伦'),o('Yang Liwei','杨利伟')], answer:0, explain:o('Yang Liwei was China’s first astronaut, in 2003.','杨利伟是中国第一位航天员，2003年进入太空。')},
 {q:o('The Berlin Wall fell in…','柏林墙倒塌于'), options:[o('1989','1989年'),o('1961','1961年'),o('1991','1991年'),o('1945','1945年')], answer:0, explain:o("The border crossings opened on 9 November 1989. German reunification followed in October 1990.","柏林墙关卡于1989年11月9日开放，德国于1990年10月统一。")},
 {q:o('In December 1991 the Soviet Union…','1991年12月，苏联'), options:[o('broke up into 15 independent countries','解体为15个独立国家'),o('joined NATO','加入了北约'),o('landed on the Moon','登上月球'),o('built the Berlin Wall','修建了柏林墙')], answer:0, explain:o("The USSR ended in December 1991, leaving its fifteen republics as independent countries.","苏联于1991年12月解体，原来的15个加盟共和国成为独立国家。")}
];
Lab.quiz(Lab.$('#quiz'), QUIZ, { count:12 });
const SORT = {
  bins:[{id:'w',en:'USA / NATO side',zh:'美国/北约一方'},{id:'e',en:'USSR / Warsaw Pact side',zh:'苏联/华约一方'},{id:'n',en:'Non-aligned & new nations',zh:'不结盟与新独立国家'}],
  items:[{en:'Marshall Plan',zh:'马歇尔计划',bin:'w'},{en:'Truman Doctrine',zh:'杜鲁门主义',bin:'w'},{en:'Apollo 11',zh:'阿波罗11号',bin:'w'},{en:'Berlin Airlift',zh:'柏林空运',bin:'w'},
    {en:'Sputnik 1',zh:'斯普特尼克1号',bin:'e'},{en:'Yuri Gagarin',zh:'尤里·加加林',bin:'e'},{en:'Building the Berlin Wall',zh:'修建柏林墙',bin:'e'},{en:'Warsaw Pact treaty',zh:'《华沙条约》',bin:'e'},
    {en:'Bandung Conference',zh:'万隆会议',bin:'n'},{en:'Nkrumah’s Ghana',zh:'恩克鲁玛领导的加纳',bin:'n'},{en:'Gandhi’s non-violence',zh:'甘地的非暴力运动',bin:'n'},{en:'Year of Africa (1960)',zh:'非洲独立年（1960年）',bin:'n'}]
};
const sorter = Lab.$('#sort');
Lab.sort(sorter, SORT);
function prepareSort() {
  sorter.querySelectorAll('.pool .chip, .bin').forEach(control => {
    control.tabIndex = 0;
    control.setAttribute('role', 'button');
    const label = control.querySelector('h4');
    if (label) control.setAttribute('aria-label', label.textContent);
  });
  sorter.querySelectorAll('.bin .chip[tabindex]').forEach(chip => {
    chip.removeAttribute('tabindex'); chip.removeAttribute('role');
  });
  sorter.querySelector('.result')?.setAttribute('aria-live', 'polite');
}
new MutationObserver(prepareSort).observe(sorter, {childList:true, subtree:true});
sorter.addEventListener('keydown', event => {
  const control = event.target.closest('[role="button"]');
  if (!control || !['Enter',' '].includes(event.key)) return;
  event.preventDefault();
  control.click();
});
prepareSort();
Lab.registerPool(() => [...SORT.bins, ...SORT.items].map(item => [Lab.L(item), Lab.lang]));

/* ================= Real media & links ================= */
const PHOTOS = [
 { src:'https://upload.wikimedia.org/wikipedia/commons/2/2a/C-54_landing_at_Tempelhof_%28cropped%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'Berliners watch a C-54 transport plane land at Tempelhof Airport during the Berlin Airlift, 1948.', zh:'1948年柏林空运期间，柏林人看着一架C-54运输机降落在滕珀尔霍夫机场。', kind:HP, credit:'Henry Ries / USAF', license:'Public domain', page:CP + 'C-54_landing_at_Tempelhof_(cropped).jpg' },
 { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/U-2_photo_during_Cuban_Missile_Crisis.jpg/960px-U-2_photo_during_Cuban_Missile_Crisis.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'A U-2 spy-plane photo of a Soviet missile convoy near San Cristóbal, Cuba, 14 October 1962.', zh:'1962年10月14日，U-2侦察机拍摄的古巴圣克里斯托瓦尔附近的苏联导弹车队。', kind:HP, credit:'USAF', license:'Public domain', page:CP + 'U-2_photo_during_Cuban_Missile_Crisis.jpg' },
 { src:'https://upload.wikimedia.org/wikipedia/commons/a/a7/1955%E5%B9%B44%E6%9C%88%E5%91%A8%E6%81%A9%E6%9D%A5%E3%80%81%E5%B0%BC%E8%B5%AB%E9%B2%81%E4%B8%8E%E5%90%B4%E5%8A%AA%E5%9C%A8%E4%B8%87%E9%9A%86%E4%BC%9A%E8%AE%AE%E6%9C%9F%E9%97%B4%E4%BA%A4%E8%B0%88.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'Zhou Enlai, Jawaharlal Nehru and U Nu talking during the Bandung Conference, April 1955.', zh:'1955年4月，周恩来、尼赫鲁与吴努在万隆会议期间交谈。', kind:HP, credit:'Unknown author', license:'Public domain', page:CP + '1955%E5%B9%B44%E6%9C%88%E5%91%A8%E6%81%A9%E6%9D%A5%E3%80%81%E5%B0%BC%E8%B5%AB%E9%B2%81%E4%B8%8E%E5%90%B4%E5%8A%AA%E5%9C%A8%E4%B8%87%E9%9A%86%E4%BC%9A%E8%AE%AE%E6%9C%9F%E9%97%B4%E4%BA%A4%E8%B0%88.jpg' },
 { src:'https://upload.wikimedia.org/wikipedia/commons/7/76/Gandhi_Salt_March.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled', en:'Mohandas Gandhi during the Salt March, March–April 1930. The march was a nonviolent protest against British rule in India.', zh:'1930年3—4月，甘地在“食盐进军”途中。这是印度反抗英国统治的一次非暴力抗议。', kind:HP, credit:'Unknown author', license:'Public domain', page:CP + 'Gandhi_Salt_March.jpg' },
 { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Replica_of_Sputnik_1%2C_World_Museum_Liverpool_%281%29.JPG/960px-Replica_of_Sputnik_1%2C_World_Museum_Liverpool_%281%29.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'A replica of Sputnik 1 (1957), the first artificial satellite, at World Museum Liverpool.', zh:'英国利物浦世界博物馆里的斯普特尼克1号（1957年）复制品——世界上第一颗人造卫星。', kind:o('Replica','复制品'), credit:'Rept0n1x', license:'CC BY-SA 3.0', page:CP + 'Replica_of_Sputnik_1,_World_Museum_Liverpool_(1).JPG' },
 { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/BerlinWall-BrandenburgGate.jpg/960px-BerlinWall-BrandenburgGate.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'People on top of the Berlin Wall near the Brandenburg Gate, 9 November 1989.', zh:'1989年11月9日，人们站在勃兰登堡门附近的柏林墙上。', kind:HP, credit:'Sue Ream, photographer (San Francisco, California)', license:'CC BY 3.0', page:CP + 'BerlinWall-BrandenburgGate.jpg' },
 { src:'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Republic_of_Korea_Army_soldiers_stand_resolute_at_the_iconic_Joint_Security_Area_where_South_and_North_Korean_soldiers_stand_face_to_face_across_the_Korean_Demilitarized_Zone%2C_Panmunjom%2C_South_Korea%2C_June_19%2C_2018.jpg/960px-thumbnail.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail', en:'Panmunjom, 2018. South Korean soldiers guard the Joint Security Area in the Demilitarized Zone. A 1953 armistice stopped the fighting. Korea remains divided.', zh:'2018年，韩国士兵在板门店共同警备区站岗。这里位于非军事区内。1953年停战后，朝鲜半岛仍处于分裂状态。', kind:o('Photo','照片'), credit:'Staff Sgt. Richard Colletta (U.S. Department of Defense)', license:'Public domain', page:CP + 'Republic_of_Korea_Army_soldiers_stand_resolute_at_the_iconic_Joint_Security_Area_where_South_and_North_Korean_soldiers_stand_face_to_face_across_the_Korean_Demilitarized_Zone,_Panmunjom,_South_Korea,_June_19,_2018.jpg' },
 YT('A9fQPzZ1-hg', 'Watch how a border through one city changed everyday life.', '留意一道穿过城市的边界怎样影响了人们的日常生活（英文）。', 'TED-Ed'),
 YT('bwWW3sbk4EU', 'Listen for how both sides lowered the risk of war.', '听听双方怎样降低战争爆发的风险（英文）。', 'TED-Ed'),
 YT('lkyjKGIWRF0', 'See what Sputnik 1 looked like and hear how its launch affected the space race.', '看看斯普特尼克1号的样子，听听它的发射怎样影响了太空竞赛（英文）。', 'Smithsonian National Air and Space Museum')
];
const gallery = Lab.$('#gallery');
LabPhotos.render(gallery, PHOTOS, { title:o('The Cold War in photographs and film','照片和影片中的冷战'), sub:o('Open an image to see its details, or play a short film.', '打开照片，看清细节。也可以播放短片。') });
function prepareGallery() {
  gallery.querySelectorAll('.lp-cap b').forEach(el => el.classList.add('pline'));
  gallery.querySelectorAll('.lp-credit').forEach(el => el.setAttribute('data-noread', ''));
  gallery.querySelectorAll('.lp-card').forEach((card, i) => {
    const picture = card.querySelector('.lp-imgwrap');
    if (!picture || picture.querySelector('.cw-media-open')) return;
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'cw-media-open';
    control.setAttribute('aria-label', Lab.L(PHOTOS[i]));
    picture.append(control);
  });
}
new MutationObserver(prepareGallery).observe(gallery, {childList:true, subtree:true});
prepareGallery();
registerPanels(gallery, PHOTOS, item => `<p>${Lab.L(item)}</p>`);
function prepareMedia(node) {
  node.querySelectorAll('.lp-credit, .pl-cr, .lp-view .cap small:first-of-type').forEach(el => el.setAttribute('data-noread', ''));
  const view = node.matches('.lp-view') ? node : node.closest('.lp-view');
  if (!view) return;
  view.querySelector('.cap b')?.classList.add('pline');
  view.querySelector('.pv')?.setAttribute('aria-label', Lab.L(o('Previous image','上一项')));
  view.querySelector('.nx')?.setAttribute('aria-label', Lab.L(o('Next image','下一项')));
}
new MutationObserver(records => {
  records.forEach(record => record.addedNodes.forEach(node => {
    if (node.nodeType === Node.ELEMENT_NODE && (node.matches('.lp-view,.pl-card,.lp-fig,.cap') || node.closest('.lp-view,.pl-card,.lp-fig'))) prepareMedia(node);
  }));
}).observe(document.body, {childList:true, subtree:true});
renderLinks('#links', [
 { u:'https://www.berliner-mauer-gedenkstaette.de/en/', t:o('Berlin Wall Memorial','柏林墙纪念馆'), d:o('Read about the last preserved stretch of the Berlin Wall and the people who crossed it.','了解保存下来的最后一段柏林墙和越墙者的故事（英文）。') },
 { u:'https://history.state.gov/milestones/1945-1952/berlin-airlift', t:o('The Berlin Airlift (US Office of the Historian)','柏林空运（美国国务院历史办公室）'), d:o('A short official history of the blockade and airlift.','封锁与空运的简明官方历史（英文）。') },
 { u:'https://history.state.gov/milestones/1961-1968/cuban-missile-crisis', t:o('The Cuban Missile Crisis (US Office of the Historian)','古巴导弹危机（美国国务院历史办公室）'), d:o('What happened during the 13 days of October 1962.','1962年10月那13天里发生了什么（英文）。') },
 { u:'https://airandspace.si.edu/exhibitions/space-race', t:o('Space Race (Smithsonian Air and Space Museum)','太空竞赛（史密森尼航空航天博物馆）'), d:o('Rockets, satellites and spacesuits from the race to space.','太空竞赛中的火箭、卫星和航天服（英文）。') },
 { u:'https://www.nasa.gov/history/', t:o('NASA History','NASA历史'), d:o('From Explorer 1 to Apollo 11 and beyond.','从“探险者1号”到“阿波罗11号”及以后（英文）。') },
 { u:'https://www.un.org/en/about-us/history-of-the-un', t:o('History of the UN','联合国的历史'), d:o('See how the UN grew from 51 to 193 members as colonies became independent.','看殖民地独立后，联合国怎样从51个会员国增加到193个（英文）。') }
]);

Lab.registerPool(() => [...document.querySelectorAll('header,main')].flatMap(root =>
  [...root.querySelectorAll('h1,h2,h3,h4,p,li,figcaption,summary,.pline')]
    .filter(node => node.hasAttribute('data-zh') && !node.closest('[data-noread]'))
    .flatMap(node => {
      const unit = Lab.readUnits(node);
      return unit ? unit.parts.map(part => [part, unit.lang]) : [];
    })
));
// Apply pinyin before repainting the translated lesson. The shared observer also handles later edits.
Lab.onLang(() => window.LabPinyin?.refresh());
