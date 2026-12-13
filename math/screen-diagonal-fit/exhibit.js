(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const pair = (en, zh) => ({en, zh});
  const text = (id, value) => {
    const el = get(id);
    // Keep the ruby markup on labels that did not change.
    if (el.dataset.displayed === value) return;
    el.dataset.displayed = value;
    el.textContent = value;
  };
  const words = {
    fit: pair('Fits', '能装下'),
    wide: pair('Too wide', '太宽'),
    tall: pair('Too tall', '太高'),
    deep: pair('Too deep', '太深'),
    both: pair('Too wide and too tall', '宽和高都超出'),
    checkTable: pair('Too large on several sides', '多个方向的空间不足'),
    short: pair('The trial diagonal is shorter.', '试算的对角线偏短。'),
    long: pair('The trial diagonal is longer.', '试算的对角线偏长。'),
    matched: pair('The diagonal matches 60 cm.', '对角线正好是 60 厘米。'),
    difference: pair('Difference', '相差'),
    width: pair('Width', '宽'),
    height: pair('Height', '高'),
    left: pair('Smallest gap left', '最小剩余空间'),
    missing: pair('Largest shortfall', '最大缺口'),
    cm: pair('cm', '厘米'),
    mm: pair('mm', '毫米'),
    inch: pair('in', '英寸'),
    lessThan: pair('less than', '小于'),
    moreThan: pair('more than', '大于'),
    to: pair('to', '比'),
    play: pair('Play fit', '播放试装'),
    pause: pair('Pause', '暂停'),
    resume: pair('Resume', '继续'),
    noAudio: pair('Read-aloud audio is unavailable.', '当前无法播放朗读。')
  };
  const target = 60;
  const maxTrialDiagonal = 90;
  const openings = [[51.5, 34.5], [56, 39]];
  // Cabinet measurements use hundredths of a millimeter, so equality is exact.
  const cabinetOpenings = [[55250, 42500, 18000], [56000, 43000, 18000]];
  const dell = [55264, 42035, 17100];
  const initial = {shape: 16, opening: 0, housing: false, compare: true, trace: 1, part: 2, solved: false, cabinet: 0, clearance: 0};
  const state = {...initial};
  const ratio = () => state.shape === 12 ? [4, 3] : [state.shape, 9];
  const panel = (a, b) => {
    const k = target / Math.hypot(a, b);
    return [a * k, b * k];
  };
  const decimal = (value, digits = 2) => value.toFixed(digits);
  const cm = value => `${value} ${Lab.L(words.cm)}`;
  const mm = hundredths => `${decimal(hundredths / 100)} ${Lab.L(words.mm)}`;
  const dimensions = sides => cm(sides.map(side => decimal(side)).join(' × '));
  const signed = value => value === 0 ? '0.00' : `${value < 0 ? '−' : '+'}${decimal(Math.abs(value))}`;

  function litButtons(id, key, value) {
    for (const button of get(id).querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset[key] === String(value)));
    }
  }

  function rect([x, y, w, h], attrs = '') {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`;
  }

  function centered(w, h, cx, cy, scale) {
    return [cx - w * scale / 2, cy - h * scale / 2, w * scale, h * scale];
  }

  function bayBackdrop(id) {
    return `<defs>
      <pattern id="grid-${id}" width="19.4" height="19.4" patternUnits="userSpaceOnUse" x="190" y="124">
        <path d="M19.4 0H0V19.4" fill="none" stroke="#a3d6df" stroke-opacity=".15"/>
      </pattern>
      <pattern id="hatch-${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V7" stroke="#ffc0a6" stroke-width="3"/>
      </pattern>
      <linearGradient id="sky-${id}" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#285c78"/><stop offset=".72" stop-color="#99bdab"/><stop offset="1" stop-color="#eddeab"/>
      </linearGradient>
      <linearGradient id="lake-${id}" x2="0" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#6fa89e"/><stop offset="1" stop-color="#1b4e70"/>
      </linearGradient>
      <radialGradient id="light-${id}">
        <stop stop-color="#ffe2a4" stop-opacity=".68"/><stop offset="1" stop-color="#ffe2a4" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="metal-${id}" x2="1" y2="1">
        <stop stop-color="#8bb1bf"/><stop offset=".28" stop-color="#345166"/>
        <stop offset=".75" stop-color="#193349"/><stop offset="1" stop-color="#446e80"/>
      </linearGradient>
    </defs>
    <ellipse cx="190" cy="225" rx="139" ry="16" fill="#071521" opacity=".73"/>
    <path d="M22 221H358M41 229H339M72 236H308" stroke="#7aadbf" stroke-opacity=".26" fill="none"/>
    <rect x="28" y="13" width="324" height="221" rx="14" fill="url(#grid-${id})"/>
    <g class="frame"></g><g class="panel-flight"></g><g class="contact"></g>`;
  }

  function landscape(id, x, y, w, h) {
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 342 223" preserveAspectRatio="xMidYMid slice" overflow="hidden">
      <rect width="342" height="223" fill="url(#sky-${id})"/>
      <ellipse cx="214" cy="83" rx="110" ry="75" fill="url(#light-${id})"/>
      <circle cx="212" cy="81" r="24" fill="#ffe1a2"/>
      <g fill="#ebf8e2" opacity=".77">
        <circle cx="87" cy="43" r="1.45"/><circle cx="112" cy="23" r="1.45"/>
        <circle cx="263" cy="35" r="1.3"/><circle cx="286" cy="48" r="1"/>
      </g>
      <path d="M0 130L48 89 69 100 117 62 165 109 178 117 201 108 226 120 281 86 342 120V145H0Z" fill="#62888d"/>
      <path d="M65 108L117 62 165 109 132 87 120 91 108 83Z" fill="#b3cac0" opacity=".78"/>
      <path d="M0 128L53 108 85 120 120 109 149 127 202 135 242 122 283 107 342 126V163H0Z" fill="#315e6b"/>
      <path d="M0 145Q90 151 160 140Q267 137 342 143V223H0Z" fill="url(#lake-${id})"/>
      <path d="M168 151Q205 149 248 152L225 154 246 157 192 160 248 164 180 169 231 172 153 176 214 161 187 156Z" fill="#f7dba0" opacity=".53"/>
      <path d="M36 177H133M60 191H103M133 193H214M211 186H280M235 199H304M110 164H141" fill="none" stroke="#c2e4ce" stroke-opacity=".55"/>
      <path d="M0 191L52 184 103 195 130 208 163 223H0ZM342 171L308 181 276 198 256 223H342Z" fill="#153846"/>
      <path d="M22 192v-42m0 2-9 18h6l-10 12h26l-10-12h6zM297 190v-24m0 1-7 12h4l-7 9h20l-7-9h4zM320 184v-38m0 1-9 16h5l-11 13h29l-10-13h5z" fill="#112d38" stroke="#112d38" stroke-width="2"/>
    </svg>`;
  }

  function renderBay(id, sides, usable, opening) {
    const svg = get(`view-${id}`);
    const scale = 4.85;
    const cx = 190;
    const cy = 124;
    const outside = sides.map(side => side + (state.housing ? 2 : 0));
    const gaps = usable.map((axis, i) => axis - outside[i]);
    const wide = gaps[0] < 0;
    const tall = gaps[1] < 0;
    const fits = !wide && !tall;
    const [x, y, w, h] = centered(...sides, cx, cy, scale);
    const [fx, fy, fw, fh] = centered(...opening, cx, cy, scale);
    const [ux, uy, uw, uh] = centered(...usable, cx, cy, scale);
    const [ox, oy, ow, oh] = centered(...outside, cx, cy, scale);

    svg.querySelector('.frame').innerHTML = `
      ${rect([fx - 8, fy - 8, fw + 16, fh + 16], `rx="5" fill="url(#metal-${id})" stroke="#759bab"`)}
      ${rect([fx, fy, fw, fh], `fill="#0c2130" stroke="#aacad4" stroke-width="1.5"`)}
      ${rect([fx, fy, fw, fh], `fill="url(#grid-${id})"`)}
      <path d="M${fx - 14} ${cy}h28m${fw - 28} 0h28M${cx} ${fy - 14}v24m0 ${fh - 20}v24" stroke="#b3e2dd" stroke-opacity=".52"/>`;
    svg.querySelector('.panel-flight').innerHTML = `
      ${state.housing ? rect([ox, oy, ow, oh], `fill="#101e29" stroke="#a0bbca" stroke-width="2" rx="3"`) : ''}
      ${landscape(id, x, y, w, h)}
      ${rect([x, y, w, h], `fill="none" stroke="#e5f7ea" stroke-opacity=".85" stroke-width="1.3"`)}
      <path d="M${x} ${y + h}L${x + w} ${y}" stroke="#20374a" stroke-width="6" opacity=".8"/>
      <path d="M${x} ${y + h}L${x + w} ${y}" stroke="#ffe3a4" stroke-width="2.4"/>
      <circle cx="${x}" cy="${y + h}" r="4.2" fill="#ffe3a4"/><circle cx="${x + w}" cy="${y}" r="4.2" fill="#ffe3a4"/>
      <rect x="${cx - 81}" y="${cy - 24}" width="162" height="48" rx="24" fill="#112638" stroke="#ffe3a4" stroke-opacity=".52"/>
      <text x="${cx}" y="${cy + 13}" text-anchor="middle" font-size="36" font-weight="750" fill="#fff3d0">${cm(target)}</text>`;

    const overlap = [];
    if (wide) {
      const extra = (ow - uw) / 2;
      overlap.push([ox, oy, extra, oh], [ux + uw, oy, extra, oh]);
    }
    if (tall) {
      const extra = (oh - uh) / 2;
      const innerW = Math.min(uw, ow);
      overlap.push([cx - innerW / 2, oy, innerW, extra], [cx - innerW / 2, uy + uh, innerW, extra]);
    }
    svg.querySelector('.contact').innerHTML = `
      ${rect([ux, uy, uw, uh], `fill="none" stroke="${fits ? '#a5f4d0' : '#eff9fb'}" stroke-width="1.8" stroke-dasharray="6 4"`)}
      ${overlap.map(area => rect(area, `fill="url(#hatch-${id})" stroke="#ffc0a6" stroke-width="1.1"`)).join('')}`;

    get(`status-${id}`).parentElement.dataset.fit = fits;
    text(`status-${id}`, Lab.L(fits ? words.fit : wide && tall ? words.both : wide ? words.wide : words.tall));
    text(`gap-${id}`, `${Lab.L(words.width)} ${signed(gaps[0])} · ${Lab.L(words.height)} ${cm(signed(gaps[1]))}`);
    text(`dim-${id}`, dimensions(outside));
  }

  function renderModel(stop = true) {
    if (stop) {
      openingTouched = true;
      settleOpening();
    }
    const [a, b] = ratio();
    const opening = openings[state.opening];
    const usable = opening.map(n => n - 1);
    const ratioText = `${a}:${b}`;
    get('shape').value = state.shape;
    get('shape').dataset.renderedValue = state.shape;
    get('shape').setAttribute('aria-valuetext', `${a} ${Lab.L(words.to)} ${b}`);
    text('ratio-a', ratioText);
    text('ratio-readout', ratioText);
    text('opening-value', dimensions(usable));
    litButtons('shapes', 'shape', state.shape);
    litButtons('outline', 'outline', state.housing ? 'housing' : 'panel');
    litButtons('openings', 'opening', state.opening);
    get('compare').setAttribute('aria-pressed', String(state.compare));
    get('exhibit').classList.toggle('fit-solo', !state.compare);
    ['bay-b', 'ref-col', 'ref-cell'].forEach(id => { get(id).hidden = !state.compare; });
    renderBay('a', panel(a, b), usable, opening);
    renderBay('b', panel(4, 3), usable, opening);
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let openingMotion = 'still';
  let openingTouched = false;

  function renderMotion() {
    const button = get('fit-motion');
    button.hidden = motion.matches;
    const action = openingMotion === 'playing' ? words.pause : openingMotion === 'paused' ? words.resume : words.play;
    text('fit-motion', Lab.L(action));
  }

  function settleOpening() {
    openingMotion = 'still';
    get('exhibit').classList.remove('fit-inserting', 'fit-paused');
    renderMotion();
  }

  function playOpening() {
    openingTouched = true;
    settleOpening();
    if (motion.matches) return;
    const exhibit = get('exhibit');
    void exhibit.offsetWidth;
    exhibit.classList.add('fit-inserting');
    openingMotion = 'playing';
    renderMotion();
  }

  function toggleOpening() {
    if (openingMotion === 'still') return playOpening();
    openingMotion = openingMotion === 'playing' ? 'paused' : 'playing';
    get('exhibit').classList.toggle('fit-paused', openingMotion === 'paused');
    renderMotion();
  }

  function renderTrace(play = false) {
    const [w, h] = panel(...ratio());
    const [x, y, width, height] = centered(w, h, 156, 109, 4.24);
    const right = x + width;
    const bottom = y + height;
    const svg = get('trace-view');
    const grid = state.trace === 2;
    const legs = state.trace >= 1;
    const teal = '#9eedd2';
    const gold = '#ffdc95';
    svg.innerHTML = `<defs><pattern id="trace-grid" x="${x}" y="${bottom}" width="21.2" height="21.2" patternUnits="userSpaceOnUse"><path d="M21.2 0H0V21.2" fill="none" stroke="#9eedd2" stroke-opacity=".27"/></pattern></defs>
      ${grid ? rect([15, 9, 310, 218], 'fill="url(#trace-grid)"') : ''}
      ${rect([x, y, width, height], 'stroke="#88b0bd" stroke-width="1.5" fill="#17364a" fill-opacity=".5"')}
      ${legs ? `<path d="M${x} ${bottom}H${right}V${y}Z" fill="#80d0c0" fill-opacity=".17"/>
      <path d="M${x} ${bottom}H${right}V${y}" class="${state.trace === 1 ? 'fit-trace' : ''}" pathLength="1" stroke="${teal}" stroke-width="3.2" fill="none"/>
      <path d="M${right - 14} ${bottom}v-14h14" fill="none" stroke="${teal}" stroke-width="2"/>
      <text x="${156}" y="${bottom + 26}" text-anchor="middle">w</text><text x="${right + 12}" y="116">h</text>` : ''}
      <path d="M${x} ${bottom}L${right} ${y}" class="${state.trace === 0 ? 'fit-trace' : ''}" pathLength="1" stroke="${gold}" stroke-width="3.2"/>
      <circle cx="${x}" cy="${bottom}" r="4" fill="${gold}"/><circle cx="${right}" cy="${y}" r="4" fill="${gold}"/>
      <text x="156" y="100" text-anchor="middle">${cm(target)}</text>
      ${grid ? `<text x="${x - 8}" y="${bottom + 26}">(0, 0)</text><text x="${right + 7}" y="${y - 7}" text-anchor="end">(w, h)</text>` : ''}`;
    svg.classList.toggle('tracing', play && !motion.matches);
    const [a, b] = ratio();
    const k = target / Math.hypot(a, b);
    const points = `(${decimal(w)}, ${decimal(h)})`;
    const relation = Number.isInteger(w) && Number.isInteger(h) ? '=' : '≈';
    text('coordinate-check', `√((${a}k − 0)² + (${b}k − 0)²) = ${cm(target)} · (w, h) ${relation} ${cm(points)}`);
    litButtons('trace-steps', 'trace', state.trace);
    document.querySelectorAll('[data-trace-text]').forEach(section => { section.hidden = +section.dataset.traceText !== state.trace; });
  }

  function renderStrip() {
    const [a, b] = ratio();
    const diagonalParts = Math.hypot(a, b);
    const exactPart = target / diagonalParts;
    const partInput = get('part');
    const maxPart = Math.floor(maxTrialDiagonal / diagonalParts * 100) / 100;
    partInput.max = maxPart;
    state.part = Math.max(1, Math.min(maxPart, state.part));
    const k = state.solved ? exactPart : state.part;
    const diagonal = state.solved ? target : k * diagonalParts;
    const w = a * k;
    const h = b * k;
    const factor = state.solved && !Number.isInteger(k * 100) ? `≈ ${decimal(k)}` : decimal(k);
    const count = Number.isInteger(diagonalParts) ? `= ${diagonalParts}` : `≈ ${decimal(diagonalParts)}`;
    for (const [id, len, parts] of [['strip-w', w, a], ['strip-h', h, b], ['strip-d', diagonal, 1]]) {
      const bar = get(id);
      bar.style.width = `${100 * len / maxTrialDiagonal}%`;
      bar.style.setProperty('--part', `${100 / parts}%`);
    }
    document.querySelector('.fit-bar-track b').style.left = `${100 * target / maxTrialDiagonal}%`;
    const exact = state.solved || Math.abs(diagonal - target) < 1e-10;
    const dDisplay = !exact && decimal(diagonal) === '60.00' ? `${Lab.L(diagonal < target ? words.lessThan : words.moreThan)} 60.00` : decimal(diagonal);
    const shownGap = Math.abs(diagonal - target);
    const gap = exact ? '' : ` · ${Lab.L(words.difference)} ${cm(shownGap < .005 ? `${Lab.L(words.lessThan)} 0.01` : decimal(shownGap))}`;
    partInput.value = decimal(k);
    partInput.dataset.renderedValue = partInput.value;
    partInput.setAttribute('aria-valuetext', cm(factor));
    text('part-value', cm(factor));
    text('trial-state', Lab.L(exact ? words.matched : diagonal < target ? words.short : words.long));
    text('trial-dims', `w ${cm(decimal(w))} · h ${cm(decimal(h))} · d ${cm(dDisplay)}${gap}`);
    text('scale-equation', `√(${a}² + ${b}²) ${count}`);
    text('side-equations', `k = 60 ÷ √(${a}² + ${b}²) · w = ${a}k · h = ${b}k`);
  }

  function renderCabinet() {
    const [openingW, openingH, openingD] = cabinetOpenings[state.cabinet];
    const gap = state.clearance * 100;
    const usable = [openingW - 2 * gap, openingH - gap, openingD - gap];
    const left = usable.map((axis, i) => axis - dell[i]);
    const short = left.flatMap((value, i) => value < 0 ? [i] : []);
    const least = Math.min(...left);
    const stateName = !short.length ? words.fit : short.length > 1 ? words.checkTable : [words.wide, words.tall, words.deep][short[0]];
    get('case-result').dataset.fit = !short.length;
    text('case-state', Lab.L(stateName));
    text('case-reason', `${Lab.L(least < 0 ? words.missing : words.left)} ${mm(Math.abs(least))}`);
    for (let i = 0; i < left.length; i++) {
      text(`usable-${i}`, decimal(usable[i] / 100));
      text(`left-${i}`, signed(left[i] / 100));
      get(`left-${i}`).classList.toggle('case-short', left[i] < 0);
    }
    litButtons('cases', 'case', state.cabinet);
    litButtons('clearance', 'clearance', state.clearance);

    const base = 236;
    const scale = .47 / 100;
    const [fw, fh] = [openingW * scale, openingH * scale];
    const [uw, uh] = [usable[0] * scale, usable[1] * scale];
    const [mw, mh] = [dell[0] * scale, dell[1] * scale];
    const [pw, ph] = [52704 * scale, 29646 * scale];
    const fy = base - fh;
    const my = base - mh;
    const py = my + 1280 * scale;
    const cabinet = get('cabinet-view');
    cabinet.innerHTML = `<defs>
      <pattern id="cab-grid" width="23.5" height="23.5" patternUnits="userSpaceOnUse" x="170" y="${base}"><path d="M23.5 0H0V23.5" fill="none" stroke="#98e2e0" stroke-opacity=".21"/></pattern>
      <linearGradient id="cab-screen" x2="1" y2="1"><stop stop-color="#2a576e"/><stop offset="1" stop-color="#1a3b50"/></linearGradient>
    </defs>
    ${rect([0, 0, 340, 274], 'fill="url(#cab-grid)"')}
    ${rect([170 - fw / 2 - 8, fy - 8, fw + 16, fh + 16], 'fill="#4b6c7d" rx="4"')}
    ${rect([170 - fw / 2, fy, fw, fh], 'fill="#112332" stroke="#b5cdd3" stroke-width="1.5"')}
    <path d="M157 ${my + 33161 * scale}H183V${base - 6}H221V${base}H119V${base - 6}H157Z" fill="#8ba9b9" opacity=".75"/>
    ${rect([170 - mw / 2, my, mw, 33161 * scale], 'fill="#152738" stroke="#b4d2df" stroke-width="1.4" rx="2"')}
    ${rect([170 - pw / 2, py, pw, ph], 'fill="url(#cab-screen)" stroke="#a1d7db" stroke-width="1.2"')}
    <path d="M${170 - pw / 2} ${py + ph}L${170 + pw / 2} ${py}" stroke="#ffe3a4" stroke-width="2.1"/>
    <text x="170" y="${py + ph / 2 + 6}" text-anchor="middle">23.8 ${Lab.L(words.inch)}</text>
    ${rect([170 - uw / 2, base - uh, uw, uh], `fill="none" stroke="${least < 0 ? '#ffb292' : '#a5f4d0'}" stroke-width="2" stroke-dasharray="6 4"`)}
    <path d="M${170 - fw / 2} 248v14m0 -7H${170 + fw / 2}m0 -7v14" stroke="#c0d5df" stroke-width="1.2"/>
    <rect x="103" y="242" width="134" height="26" rx="8" fill="#142635"/>
    <text x="170" y="262" text-anchor="middle">${mm(openingW)}</text>`;
  }

  let currentRead = 0;

  function resultReader(id, phrases) {
    const button = get(id);
    const notice = document.createElement('span');
    notice.className = 'fit-speech-note pline';
    notice.setAttribute('role', 'status');
    button.after(notice);
    button.onclick = () => {
      const request = ++currentRead;
      const lang = Lab.lang;
      const rows = phrases().map(item => {
        const el = get(item);
        return el ? el.dataset.displayed || el.dataset[lang] || el.textContent : item;
      });
      const unavailable = () => {
        if (request === currentRead && !Lab.speechHalted()) notice.textContent = Lab.L(words.noAudio);
      };
      const speakNext = index => {
        if (request !== currentRead || index >= rows.length) return;
        let ended = false;
        const outcome = Lab.speak(rows[index], {lang, inner: true, onend: success => {
          ended = true;
          if (success) speakNext(index + 1);
          else unavailable();
        }});
        if (!outcome) unavailable();
        else if (!window.speechSynthesis) Lab.whenSpoken().then(() => { if (!ended) unavailable(); });
      };
      document.querySelectorAll('.fit-speech-note').forEach(el => { el.textContent = ''; });
      Lab.unhalt();
      speakNext(0);
    };
  }

  function renderComparison() {
    renderModel();
    renderTrace();
    renderStrip();
  }

  function resetModel(replay) {
    const {cabinet, clearance} = state;
    Object.assign(state, initial, {cabinet, clearance});
    get('trace-view').classList.remove('tracing');
    renderComparison();
    if (replay) playOpening();
  }

  function connectRange(id, snapshot, preview, restore) {
    const input = get(id);
    let drag = null;
    let cancelled = false;
    const cancel = () => {
      if (!drag) return;
      const start = drag.start;
      cancelled = true;
      drag = null;
      restore(start);
    };
    input.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      cancelled = false;
      drag = {id: event.pointerId, start: snapshot()};
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape' && drag) {
        cancel();
      } else if (!drag && ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) {
        cancelled = false;
      }
    });
    input.addEventListener('input', () => {
      if (cancelled) {
        input.value = input.dataset.renderedValue;
      } else {
        preview(+input.value);
      }
    });
    window.addEventListener('pointerup', event => {
      if (event.pointerId === drag?.id) drag = null;
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      window.addEventListener(type, event => { if (event.pointerId === drag?.id) cancel(); });
    }
    window.addEventListener('blur', cancel);
    input.addEventListener('blur', cancel);
  }

  const question = (q, options, answer, explain) => ({q, options, answer, explain});
  const quiz = [
    question(pair('What does a listed viewable diagonal measure?', '规格表中的可见面板对角线量的是哪段距离？'),
      [pair('From corner to opposite corner of the visible panel', '可见面板上两个相对顶点之间的距离'), pair('The width of the stand', '底座的宽'), pair('The height of the whole monitor', '显示器的总高')], 0,
      pair('A diagonal crosses the visible rectangle from one corner to the opposite corner.', '对角线连接可见面板的两个相对顶点。')),
    question(pair('A 16:9 panel is 32 cm wide. How tall is it?', '一块 16:9 的面板宽 32 厘米。它有多高？'),
      [pair('9 cm', '9 厘米'), pair('18 cm', '18 厘米'), pair('24 cm', '24 厘米')], 1,
      pair('Each part is 32 ÷ 16 = 2 cm. The height is 9 × 2 = 18 cm.', '每份长 32 ÷ 16 = 2 厘米。高是 9 × 2 = 18 厘米。')),
    question(pair('A 4:3 screen has a 60 cm diagonal. How wide is the panel?', '一块 4:3 的屏幕对角线长 60 厘米。面板有多宽？'),
      [pair('36 cm', '36 厘米'), pair('45 cm', '45 厘米'), pair('48 cm', '48 厘米')], 2,
      pair('The diagonal is 5 parts, so each part is 12 cm. The width is 4 × 12 = 48 cm.', '对角线占 5 份，每份长 12 厘米。宽是 4 × 12 = 48 厘米。')),
    question(pair('The opposite corners are (2, 1) and (8, 9), in centimeters. How long is the diagonal?', '两个相对顶点的坐标是 (2, 1) 和 (8, 9)，单位为厘米。对角线有多长？'),
      [pair('10 cm', '10 厘米'), pair('14 cm', '14 厘米'), pair('17 cm', '17 厘米')], 0,
      pair('The coordinate changes are 6 and 8. The diagonal is √(6² + 8²) = 10 cm.', '横坐标差为 6，纵坐标差为 8。对角线长 √(6² + 8²) = 10 厘米。')),
    question(pair('Two panels share a diagonal. Which is wider, 4:3 or 16:9?', '两块屏幕的对角线一样长。4:3 和 16:9 的屏幕，哪块更宽？'),
      [pair('The 4:3 panel', '4:3 的屏幕'), pair('The 16:9 panel', '16:9 的屏幕'), pair('Both have the same width.', '两块一样宽。')], 1,
      pair('At a fixed diagonal, the larger width-to-height ratio makes the panel wider and shorter.', '对角线长度相同，宽高比越大，面板就越宽、越矮。')),
    question(pair('Which width should you use to fit the Dell monitor with its stand?', '核对带底座的戴尔显示器能否装下，应该用哪个宽度？'),
      [pair('527.04 mm, the visible width', '527.04 毫米，可见面板的宽'), pair('604.70 mm, the viewable diagonal', '604.70 毫米，可见面板的对角线'), pair('552.64 mm, the full width', '552.64 毫米，整机的宽')], 2,
      pair('The outside edges of the monitor determine how much width it needs.', '要核对整台显示器能否通过柜口，应量外壳最宽处。')),
    question(pair('The opening is 560 mm wide. Leave 3 mm on each side. How much width can the monitor use?', '柜口宽 560 毫米。左右各留 3 毫米。显示器最多能有多宽？'),
      [pair('554 mm', '554 毫米'), pair('557 mm', '557 毫米'), pair('563 mm', '563 毫米')], 0,
      pair('Leave 3 mm at both sides. The usable width is 560 − 6 = 554 mm.', '左右各减 3 毫米。可用宽度是 560 − 6 = 554 毫米。')),
    question(pair('An opening is 552.50 mm wide. A monitor is 552.64 mm wide. What do the published numbers show?', '柜口宽 552.50 毫米，整机宽 552.64 毫米。按这两个数判断，会怎样？'),
      [pair('The width is exactly right.', '宽度正好合适。'), pair('The opening is 0.14 mm too narrow.', '柜口窄了 0.14 毫米。'), pair('The opening is 1.40 mm too narrow.', '柜口窄了 1.40 毫米。')], 1,
      pair('Use the given numbers before rounding. The difference is 552.64 − 552.50 = 0.14 mm.', '用原数相减。552.64 − 552.50 = 0.14 毫米。'))
  ];

  function speechRows(items) {
    return items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  }

  function connectButtons(id, choose) {
    get(id).addEventListener('click', event => {
      const button = event.target.closest('button');
      if (button) choose(button.dataset);
    });
  }

  function improveQuizAccess(host) {
    const prompt = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    const next = host.querySelector('.qnext');
    prompt.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.classList.add('pline');
    explanation.id = 'fit-quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    next.classList.add('pline');
    host.addEventListener('click', event => {
      const choice = event.target.closest('.opt');
      if (choice && !choice.disabled) queueMicrotask(() => feedback.focus());
      if (event.target === next) queueMicrotask(() => prompt.focus());
    }, true);
    // The shared quiz re-renders on navigation and language changes. Keep its live score speakable.
    new MutationObserver(() => {
      const done = prompt.querySelector('span[data-noread]');
      prompt.toggleAttribute('data-read-live', !!done || !!prompt.querySelector(':scope > span[data-fit-score]'));
      if (done) {
        done.removeAttribute('data-noread');
        done.setAttribute('data-fit-score', '');
      }
    }).observe(prompt, {childList: true});
  }

  Lab.ready(() => {
    const footerLine = document.querySelector('.lab-footer > p');
    if (footerLine && !footerLine.textContent.trim()) footerLine.remove();
    const crumb = document.querySelector('.lab-nav .crumb');
    const catalogTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (crumb && !Lab.topic && catalogTopic) {
      const trail = document.createElement('span');
      const name = document.createElement('span');
      trail.className = 't';
      name.dataset.en = catalogTopic.en;
      name.dataset.zh = catalogTopic.zh;
      trail.append('/ ', name);
      crumb.append(trail);
      Lab.translate(trail);
    }
    for (const id of ['a', 'b']) get(`view-${id}`).innerHTML = bayBackdrop(id);
    const setShape = value => {
      if (value === state.shape) return;
      const trialDiagonal = state.part * Math.hypot(...ratio());
      state.shape = value;
      state.part = Math.round(trialDiagonal / Math.hypot(...ratio()) * 100) / 100;
      renderComparison();
    };
    connectRange('shape', () => ({shape: state.shape, part: state.part, solved: state.solved}), setShape, snapshot => {
      Object.assign(state, snapshot);
      renderComparison();
    });
    connectRange('part', () => ({part: state.part, solved: state.solved}), part => {
      Object.assign(state, {part, solved: false});
      renderStrip();
    }, snapshot => {
      Object.assign(state, snapshot);
      renderStrip();
    });
    connectButtons('shapes', data => setShape(+data.shape));
    connectButtons('outline', data => { state.housing = data.outline === 'housing'; renderModel(); });
    connectButtons('openings', data => { state.opening = +data.opening; renderModel(); });
    connectButtons('trace-steps', data => { state.trace = +data.trace; renderTrace(true); });
    connectButtons('cases', data => { state.cabinet = +data.case; renderCabinet(); });
    connectButtons('clearance', data => { state.clearance = +data.clearance; renderCabinet(); });
    get('solve-part').onclick = () => { state.solved = true; renderStrip(); };
    get('reset-part').onclick = () => { Object.assign(state, {part: initial.part, solved: false}); renderStrip(); };
    get('compare').onclick = () => { state.compare = !state.compare; renderModel(); };
    get('reset').onclick = () => resetModel(false);
    get('replay').onclick = () => resetModel(true);
    get('fit-motion').onclick = toggleOpening;
    get('view-a').addEventListener('animationend', event => {
      if (event.animationName === 'fit-slide-in') settleOpening();
    });
    motion.addEventListener?.('change', settleOpening);
    resultReader('model-read', () => {
      const ids = ['label-a', 'status-a', 'dim-a', 'gap-a'];
      if (state.compare) ids.push('label-b', 'status-b', 'dim-b', 'gap-b');
      return ids;
    });
    resultReader('scale-read', () => ['trial-state', 'part-value', 'trial-dims', 'scale-equation', 'side-equations']);
    resultReader('case-read', () => ['case-state', 'case-reason', ...['Width', 'Height', 'Depth'].map((axis, i) => {
      const label = Lab.lang === 'zh' ? ['宽', '高', '深'][i] : axis;
      return `${label} ${get(`left-${i}`).dataset.displayed} ${Lab.L(words.mm)}`;
    })]);

    Lab.quiz(get('fit-quiz'), quiz, {count: quiz.length});
    improveQuizAccess(get('fit-quiz'));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(speechRows(quiz.flatMap(item => [item.q, ...item.options, item.explain])));
      Lab.registerPool(speechRows(quiz.map(item => {
        const correct = item.options[item.answer];
        const feedback = lang => Lab.UI.wrong[lang].replace(/^❌\s*/, '') + correct[lang];
        return pair(feedback('en'), feedback('zh'));
      })));
    }
    // Register the finite labels and all trace/detail text separately from live measurements.
    const labels = [...document.querySelectorAll(`.fit-page :is(button,label,summary,[data-trace-text])[data-zh],
      .fit-page :is(details,[data-trace-text]) p[data-zh], .fit-strip [data-zh]`)]
      .map(el => pair(el.dataset.en || el.textContent.trim(), el.dataset.zh));
    labels.push(...['label-a', 'label-b'].map(id => pair(get(id).dataset.en || get(id).textContent.trim(), get(id).dataset.zh)));
    labels.push(...Array.from(document.querySelectorAll('.fit-page [data-nav]'), el => pair(el.dataset.nav, el.dataset.navZh)));
    const imageAlt = document.querySelector('[data-alt-zh]');
    const alt = pair(imageAlt.alt, imageAlt.dataset.altZh);
    const fixed = [
      ...['fit', 'wide', 'tall', 'deep', 'both', 'checkTable', 'short', 'long', 'matched', 'left', 'missing', 'difference',
        'play', 'pause', 'resume', 'noAudio'].map(key => words[key]),
      pair(Lab.UI.right.en.replace(/^✅\s*/, ''), Lab.UI.right.zh.replace(/^✅\s*/, '')),
      Lab.UI.nextQ, Lab.UI.again, alt,
      pair('60 cm', '60 厘米'), pair('23.8 in', '23.8 英寸'), pair('w', 'w'), pair('h', 'h'),
      pair('(0, 0)', '(0, 0)'), pair('(w, h)', '(w, h)'),
      ...['4:3', '16:9', '21:9', '552.64', '420.35', '171.00', 'CC BY-SA 4.0'].map(value => pair(value, value))
    ];
    Lab.readAll(() => speechRows([...labels, ...fixed]));
    Lab.onLang(() => {
      currentRead++;
      if (!Lab.topic && catalogTopic) document.title = `${Lab.L(catalogTopic)} · ${Lab.L(Lab.UI.home)}`;
      imageAlt.alt = Lab.L(alt);
      for (const button of document.querySelectorAll('.fit-page button[data-zh]')) {
        button.classList.add('pline');
        button.setAttribute('aria-label', button.dataset[Lab.lang]);
      }
      for (const button of document.querySelectorAll('.fit-page button[data-shape]')) {
        const [w, h] = +button.dataset.shape === 12 ? [4, 3] : [+button.dataset.shape, 9];
        button.setAttribute('aria-label', `${w} ${Lab.L(words.to)} ${h}`);
      }
      for (const id of ['shape', 'part']) {
        const label = document.querySelector(`label[for="${id}"]`);
        get(id).setAttribute('aria-label', label.dataset[Lab.lang]);
      }
      document.querySelectorAll('.fit-speech-note').forEach(notice => { notice.textContent = ''; });
      renderMotion();
      renderModel(false);
      renderTrace();
      renderStrip();
      renderCabinet();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!openingTouched) playOpening();
      }, {threshold: .35});
      observer.observe(get('view-a'));
    } else {
      requestAnimationFrame(() => { if (!openingTouched) playOpening(); });
    }
  });
})();
