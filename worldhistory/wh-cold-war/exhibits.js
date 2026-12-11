// Lay out each reading at the same position so changing a slider preserves the section height.
function buildVariants(host, items, render) {
  host.innerHTML = items.map(item => `<div data-cw-inactive aria-hidden="true">${render(item)}</div>`).join('');
}
function showVariant(host, index) {
  const previous = host.querySelector(':scope > :not([data-cw-inactive])');
  const current = host.children[index];
  if (!current || previous === current) return;
  if (previous) {
    previous.setAttribute('data-cw-inactive', '');
    previous.setAttribute('aria-hidden', 'true');
  }
  current.removeAttribute('data-cw-inactive');
  current.removeAttribute('aria-hidden');
}

function initAirlift() {
  const svg = Lab.$('#berSvg'), timeline = Lab.$('#berSeg'), button = Lab.$('#berMotion');
  const caption = Lab.$('#berCaption'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = [
    ['48', o('Follow two routes into West Berlin. The blue route shows aircraft returning west.', '沿两条航线找到西柏林。蓝色航线上的飞机向西返航。')],
    ['61', o('The solid orange line shows the Berlin Wall around West Berlin. The marked crossing is Checkpoint Charlie.', '橙色实线表示环绕西柏林的柏林墙。标出的通道是查理检查站。')],
    ['89', o('Gaps in the line mark the opening of the crossings. Germany reunited the following year.', '线上的缺口表示关卡开放。第二年，德国实现统一。')]
  ];
  let year = '48', onScreen = true, playing = !reduced.matches;
  const west = 'M429 204 L454 172 L496 175 L519 201 L509 240 L474 258 L435 237 Z';
  const corridors = [
    { d:'M74 104 C211 83 336 116 473 211', from:[74,86], city:o('Hamburg','汉堡') },
    { d:'M57 212 C213 182 344 181 473 211', returnPath:'M473 211 C344 181 213 182 57 212', from:[61,192], city:o('Hannover','汉诺威') },
    { d:'M79 317 C245 321 354 271 473 211', from:[82,351], city:o('Frankfurt','法兰克福') }
  ];
  const plane = 'M-13 -1 H-5 L-9 -9 H-5 L4 -2 H11 Q17 0 11 2 H4 L-5 9 H-9 L-5 2 H-13 L-16 5 H-19 L-17 0 L-19 -5 H-16 Z';
  const tag = (x, y, text, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${Lab.L(text)}</text>`;
  const activeCaption = ([, text]) => `<span class="pline">${Lab.L(text)}</span>`;
  registerPanels(caption, scenes, activeCaption);

  function motion() {
    const movable = year !== '61', running = movable && playing && onScreen;
    if (running) svg.unpauseAnimations();
    else svg.pauseAnimations();
    const label = Lab.L(playing ? o('Pause', '暂停') : o('Play', '播放'));
    button.textContent = label;
    button.setAttribute('aria-label', Lab.L(playing ? o('Pause Berlin animation','暂停柏林动画') : o('Play Berlin animation','播放柏林动画')));
    button.setAttribute('aria-pressed', String(movable && playing));
    button.disabled = !movable;
  }

  function draw() {
    const air = year === '48', open = year === '89', phase = svg.getCurrentTime();
    svg.innerHTML = `
      <defs>
        <linearGradient id="berSea" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#102c37"/><stop offset="1" stop-color="#091821"/></linearGradient>
        <pattern id="berGrid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#7eacb2" stroke-opacity=".14"/></pattern>
        <pattern id="berLines" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(26)"><path d="M0 0V11" stroke="#a8c4b8" stroke-opacity=".16"/></pattern>
        <radialGradient id="berGlow"><stop stop-color="#ffc886" stop-opacity=".48"/><stop offset="1" stop-color="#ffc886" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="640" height="394" fill="url(#berSea)"/>
      <rect width="640" height="394" fill="url(#berGrid)"/>
      <path d="M148 31 L220 22 L263 49 L336 32 L379 53 L462 47 L515 72 L575 79 L567 137 L599 158 L575 235 L598 270 L555 297 L563 333 L515 358 L459 346 L417 363 L373 344 L302 350 L246 321 L197 329 L174 278 L120 256 L128 209 L101 170 L120 111 Z"
            fill="#23505c" stroke="#658e8e" stroke-width="2"/>
      ${open ? '' : '<path d="M263 49 L336 32 L379 53 L462 47 L515 72 L575 79 L567 137 L599 158 L575 235 L598 270 L555 297 L563 333 L515 358 L459 346 L417 363 L373 344 L302 350 L318 294 L299 274 L314 214 L288 178 L309 121 L271 102 Z" fill="#305050"/><path d="M263 49 L336 32 L379 53 L462 47 L515 72 L575 79 L567 137 L599 158 L575 235 L598 270 L555 297 L563 333 L515 358 L459 346 L417 363 L373 344 L302 350 L318 294 L299 274 L314 214 L288 178 L309 121 L271 102 Z" fill="url(#berLines)" stroke="#88a7a4" stroke-width="1.5" stroke-dasharray="4 5"/>'}
      <circle cx="473" cy="211" r="105" fill="url(#berGlow)"/>
      <circle cx="478" cy="211" r="70" fill="#355567" stroke="#a9c9c8" stroke-width="2" stroke-dasharray="3 6"/>
      <path d="${west}" fill="#15313b" stroke="${air ? '#95d7e9' : '#ffbb7b'}" stroke-width="${air ? 2 : 5}" ${open ? 'stroke-dasharray="12 12"' : ''}/>
      ${tag(open ? 388 : 414,104, air ? o('Soviet zone','苏占区') : open ? o('Germany · 1990','德国 · 1990') : o('East Germany','东德'))}
      ${air ? corridors.map(({d,returnPath,from,city}, index) => {
        const color = returnPath ? '#a3daf0' : '#ffcb92';
        return `
        <path d="${d}" fill="none" stroke="${color}" stroke-width="10" opacity=".17"/>
        <path d="${d}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="6 6"/>
        <circle cx="${from[0]}" cy="${from[1] + (index === 2 ? -34 : 17)}" r="5" fill="${color}"/>
        ${tag(...from,city)}
        ${[.28,.7].map(offset => `<path d="${plane}" fill="${color}" stroke="#193943" stroke-width="1.1"><animateMotion path="${returnPath || d}" rotate="auto" dur="${7 + index}s" begin="-${(7 + index) * offset}s" repeatCount="indefinite" /></path>`).join('')}
        `;
      }).join('') : ''}
      <circle cx="473" cy="211" r="8" fill="#ffcb92" stroke="#152e38" stroke-width="3"/>
      ${tag(405,282,o('West Berlin','西柏林'))}
      ${tag(507,150,o('East Berlin','东柏林'))}
      ${year === '61' ? `<circle cx="515" cy="215" r="6" fill="#f1fbfb"/>${tag(364,317,o('Checkpoint Charlie','查理检查站'))}<path d="M516 228 L537 299" stroke="#f1fbfb" fill="none"/>` : ''}
      ${open ? Array.from({length:7}, (_, i) => {
        const y = 194 + i * 5, x = 481 + (i % 2) * 8;
        return `<circle cx="${x}" cy="${y}" r="3.5" fill="#ffcc95"><animate attributeName="cx" values="${x};${x + 39};${x}" dur="${3 + i % 3}s" repeatCount="indefinite"/></circle>`;
      }).join('') : ''}
      ${tag(24,379,o('Schematic map','示意图'),'map-caption')}
    `;
    svg.setCurrentTime(phase);
    showVariant(caption, scenes.findIndex(([id]) => id === year));
    timeline.querySelectorAll('[data-k]').forEach(control => control.setAttribute('aria-pressed', String(control.dataset.k === year)));
    motion();
  }
  timeline.querySelectorAll('[data-k]').forEach(control => control.addEventListener('click', () => {
    year = control.dataset.k;
    draw();
  }));
  button.addEventListener('click', () => { playing = !playing; motion(); });
  reduced.addEventListener('change', e => { playing = !e.matches; motion(); });
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; motion(); }).observe(svg);
  Lab.onLang(() => { buildVariants(caption, scenes, activeCaption); draw(); });
}

function initCrisis() {
  const cases = Lab.$('#crisisCase'), choices = Lab.$('#crisisChoice');
  const brief = Lab.$('#crisisBrief'), outcome = Lab.$('#crisisOutcome'), option = Lab.$('#crisisOption');
  const risk = Lab.$('#crisisRisk');
  const outcomes = [
    o('US and British flights kept West Berlin supplied. The Soviet Union lifted the blockade in May 1949.', '美英飞机持续给西柏林补给。苏联于1949年5月解除封锁。'),
    o('UN forces advanced north. Chinese People’s Volunteers entered the war in October. The 1953 armistice stopped the fighting.', '“联合国军”继续北进。中国人民志愿军于10月入朝作战。1953年，停战协定结束了战斗。'),
    o('The US established NASA in 1958. It also funded science and mathematics education under the National Defense Education Act.', '美国于1958年成立NASA。同年，《国防教育法》为美国的科学和数学教育提供经费。'),
    o('Kennedy announced a naval quarantine. Talks continued while US ships sought to stop more military supplies from reaching Cuba.', '肯尼迪宣布实施海上隔离。美国军舰试图阻止更多军事物资运抵古巴，双方同时继续谈判。'),
    o('The USSR removed the missiles. The US pledged not to invade Cuba and privately agreed to withdraw missiles from Turkey.', '苏联撤走了导弹。美国承诺不入侵古巴，并私下同意撤走部署在土耳其的导弹。'),
    o('The US table tennis team visited China in 1971. President Nixon met Mao Zedong in Beijing the following year.', '1971年，美国乒乓球队访华。次年，尼克松总统在北京会见毛泽东。'),
    o('The 1987 INF Treaty led to the verified destruction of 2,692 US and Soviet missiles.', '1987年签署的《中导条约》促使美苏在核查下销毁2692枚导弹。'),
    o('Harald Jäger opened his crossing shortly before midnight. Other gates opened too. Germany reunited in October 1990.', '午夜前，哈拉尔德·耶格尔打开了他负责的关卡。其他关卡随即开放。德国于1990年10月统一。')
  ];
  const relative = [
    o('May reduce tensions','可能缓和紧张局势'),
    o('Little immediate change in tensions','紧张程度短期内变化不大'),
    o('May increase tensions','可能加剧紧张'),
    o('Risk of a wider confrontation','可能扩大对抗'),
    o('Greatest risk of a wider confrontation','扩大对抗的风险最高')
  ];
  const briefHtml = s => `<p class="cw-hero-date pline">${Lab.L(s.w)}</p><h3>${Lab.L(s.h)}</h3><p>${Lab.L(s.p)}</p>`;
  const outcomeHtml = i => `<h3>${Lab.L(o('What happened','实际经过'))}</h3><p>${Lab.L(outcomes[i])}</p>`;
  const level = c => Math.max(0, 1 + c.d);
  const optionHtml = c => `<h4>${Lab.L(c.t)}</h4><p>${Lab.L(c.f)}</p><p><strong>${Lab.L(relative[level(c)])}</strong></p>`;
  const indexes = outcomes.map((_, i) => i), options = CR.flatMap(s => s.c);
  registerPanels(brief, CR, briefHtml);
  registerPanels(outcome, indexes, outcomeHtml);
  registerPanels(option, options, optionHtml);
  const drawOption = () => {
    const c = CR[+cases.value].c[+choices.value];
    showVariant(option, options.indexOf(c));
    risk.value = level(c);
    Lab.$('#crisisChoiceOut').textContent = (+choices.value + 1) + '/3';
    choices.setAttribute('aria-valuetext', Lab.L(c.t));
  };
  function draw() {
    const i = +cases.value, s = CR[i];
    showVariant(brief, i);
    showVariant(outcome, i);
    Lab.$('#crisisYear').textContent = (i + 1) + '/' + CR.length;
    cases.setAttribute('aria-valuetext', Lab.L(s.w) + ' · ' + Lab.L(s.h));
    drawOption();
  }
  cases.addEventListener('input', () => { choices.value = 0; draw(); });
  choices.addEventListener('input', drawOption);
  Lab.onLang(() => {
    buildVariants(brief, CR, briefHtml);
    buildVariants(outcome, indexes, outcomeHtml);
    buildVariants(option, options, optionHtml);
    draw();
  });
}

function initSpace() {
  const cv = Lab.$('#tlCv'), g = cv.getContext('2d'), slider = Lab.$('#spaceStep');
  const box = Lab.$('#sBox'), year = Lab.$('#spaceOut');
  const teams = Object.keys(WHO);
  let hit = [];
  const details = e => `<h3>${Lab.L(e.t)}</h3><p>${Math.floor(e.y)} · ${Lab.L(WHO[e.who])}</p>`;
  registerPanels(box, SPACE, details);
  function plot() {
    const r = cv.parentElement.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width) return;
    cv.width = r.width * d; cv.height = r.height * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    const start = r.width < 460 ? 67 : 90;
    const x = y => start + (y - 1957) / 19 * (r.width - start - 23);
    const y = team => 17 + teams.indexOf(team) * 30;
    g.font = 'bold 14px system-ui, sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    teams.forEach(team => {
      g.fillStyle = css('--ink'); g.fillText(Lab.L(WHO[team]), 1, y(team));
      g.strokeStyle = css('--ink-2'); g.globalAlpha = .35;
      g.beginPath(); g.moveTo(start, y(team)); g.lineTo(r.width - 8, y(team)); g.stroke();
      g.globalAlpha = 1;
    });
    g.fillStyle = css('--ink-2'); g.textAlign = 'center';
    for (const value of [1957, 1963, 1969, 1975]) g.fillText(value, x(value), r.height - 13);
    hit = SPACE.map((e,i) => {
      const xx = x(e.y), yy = y(e.who) + (i === 1 ? 7 : i === 0 ? -6 : 0);
      g.beginPath(); g.arc(xx, yy, i === +slider.value ? 8 : 5, 0, Math.PI * 2);
      g.fillStyle = i === +slider.value ? css('--cw-copper') : css('--cw-blue'); g.fill();
      g.strokeStyle = css('--surface'); g.lineWidth = 2; g.stroke();
      return { x:xx, y:yy, i };
    });
  }
  function draw() {
    const e = SPACE[+slider.value];
    year.textContent = Math.floor(e.y);
    slider.setAttribute('aria-valuetext', Math.floor(e.y) + ' · ' + Lab.L(e.t));
    showVariant(box, +slider.value);
    plot();
  }
  slider.addEventListener('input', draw);
  cv.addEventListener('click', e => {
    const r = cv.getBoundingClientRect();
    const distances = hit.map(({x,y,i}) => ({i, d:Math.hypot(x - (e.clientX-r.left), y - (e.clientY-r.top))}));
    const nearest = distances.sort((a,b) => a.d - b.d)[0];
    if (nearest?.d < 23) { slider.value = nearest.i; draw(); }
  });
  new ResizeObserver(plot).observe(cv.parentElement);
  new MutationObserver(plot).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', plot);
  Lab.onLang(() => { buildVariants(box, SPACE, details); draw(); });
}

function initPlaces() {
  const host = Lab.$('#placesMap'), picker = Lab.$('#placesSelect'), names = Lab.$('#placeNames');
  LabGaz.ready.then(() => {
    const places = host.dataset.places.split(',').map(id => LabGaz.P[id]).filter(p => p?.ll);
    const nameOf = (p, lang) => {
      if (names.getAttribute('aria-pressed') !== 'true' || !p.today) return p[lang];
      return p.today[lang].replace(/^今/, '');
    };
    const pin = p => ({
      id:p.id, ll:p.ll, en:nameOf(p,'en'), zh:nameOf(p,'zh'), photo:p.photos?.[0],
      say:o(LabGaz.sayOf(p,'en'), LabGaz.sayOf(p,'zh')),
      info:o([p.era?.en, p.info?.en].filter(Boolean).join('<br>'), [p.era?.zh, p.info?.zh].filter(Boolean).join('<br>'))
    });
    const map = LabMap.create(host, {
      base:'world', extent:[[-160,-34],[165,76]], height:460, pins:places.map(pin), regionLabels:false, note:false,
      quiz:{items:places.map(p => ({target:p.id})), count:8},
      onSelect:p => { if (places.some(place => place.id === p.id)) picker.value = p.id; }
    });
    const drawLabel = map.helpers.text;
    map.helpers.text = (text,x,y,style = {}) => drawLabel(text,x,y,{...style, s:Math.max(14, style.s || 0)});
    let selected = 'tempelhof';
    host.querySelector('canvas').setAttribute('role', 'img');
    host.querySelector('canvas').setAttribute('aria-labelledby', 'placesCaption');
    host.querySelector('.lm-info').setAttribute('aria-live', 'polite');
    picker.disabled = false;
    function redraw() {
      selected = picker.value || selected;
      picker.replaceChildren(...places.map(p => new Option(nameOf(p, Lab.lang), p.id)));
      map.set({pins:places.map(pin)}).select(selected);
    }
    picker.addEventListener('change', () => map.select(picker.value));
    names.addEventListener('click', () => {
      names.setAttribute('aria-pressed', String(names.getAttribute('aria-pressed') !== 'true'));
      redraw();
    });
    Lab.onLang(redraw);
    Lab.registerPool(() => places.flatMap(p => [
      [LabGaz.sayOf(p, Lab.lang), Lab.lang],
      ...(p.photos || []).map(photo => [Lab.L(photo), Lab.lang])
    ]));
  });
}

