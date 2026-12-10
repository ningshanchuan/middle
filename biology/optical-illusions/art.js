/* Original exhibit drawings. Coordinates use a 360-unit viewBox. */
window.OpticalArt = (() => {
  'use strict';
  const label = (x, y, letter, color = '#382652') =>
    `<text x="${x}" y="${y}" fill="${color}">${letter}</text>`;
  const marker = (x, y, letter) => `<circle class="vision-pick pick-${letter.toLowerCase()}" cx="${x}" cy="${y}" r="12"/>`;
  const pair = (y, left = 91, right = 269) =>
    marker(left, y, 'A') + marker(right, y, 'B') + label(left, y, 'A') + label(right, y, 'B');
  const point = ([x, y]) => [
    180 + (x - 3.5) * (27 + 2.85 * y) - (6 - y) * 2.2,
    67 + 13 * y + 1.35 * y * y
  ];
  const polygon = corners => corners.map(corner => point(corner).join(',')).join(' ');

  function checker() {
    const edge = [[0, 0], [7, 0], [7, 6], [0, 6]];
    const band = [[4.72, 0], [6.72, 0], [4.64, 6], [2.64, 6]];
    const sample = '#707383';
    const tiles = (dark, light, bleed = 0) => Array.from({length: 6}, (_, y) =>
      Array.from({length: 7}, (_, x) => {
        const corners = [[x, y], [x + 1 + bleed, y], [x + 1 + bleed, y + 1 + bleed], [x, y + 1 + bleed]];
        return `<polygon points="${polygon(corners)}" fill="${(x + y) % 2 ? light : dark}"/>`;
      }).join('')).join('');
    const [ax, ay] = point([1.5, 1.5]);
    const [bx, by] = point([4.5, 3.5]);
    return `<defs>
      <linearGradient id="checker-wall" x2=".9" y2="1"><stop stop-color="#e7def4"/><stop offset="1" stop-color="#f4edf9"/></linearGradient>
      <linearGradient id="checker-cylinder"><stop stop-color="#6551a2"/><stop offset=".42" stop-color="#a690d1"/><stop offset="1" stop-color="#554180"/></linearGradient>
      <clipPath id="checker-edge"><polygon points="${polygon(edge)}"/></clipPath>
      <clipPath id="checker-band"><polygon points="${polygon(band)}"/></clipPath>
      <clipPath id="checker-window"><rect x="${ax - 10}" width="0" height="220"/></clipPath>
    </defs>
    <rect width="360" height="220" fill="url(#checker-wall)"/>
    <ellipse cx="183" cy="191" rx="163" ry="19" fill="#9c85b7" opacity=".21"/>
    <polygon points="${polygon(edge)}" fill="#59566d" transform="translate(0 6)"/>
    <g clip-path="url(#checker-edge)">
      ${tiles(sample, '#e4e1eb', .018)}
      <g clip-path="url(#checker-band)">${tiles('#47495c', sample, .018)}</g>
    </g>
    <ellipse cx="225" cy="88" rx="23" ry="8" fill="#40344f" opacity=".24"/>
    <path d="M207 35h34v47c0 10-34 10-34 0z" fill="url(#checker-cylinder)"/>
    <ellipse cx="224" cy="35" rx="17" ry="7" fill="#b9a6df"/>
    <ellipse cx="224" cy="35" rx="13" ry="5" fill="none" stroke="#d9caf3" stroke-opacity=".7"/>
    <g clip-path="url(#checker-window)">
      <path d="M${ax} ${ay}L${bx} ${by}" stroke="${sample}" stroke-width="20" stroke-linecap="round"/>
    </g>
    ${marker(ax, ay, 'A')}${marker(bx, by, 'B')}
    ${label(ax, ay, 'A', '#fff')}${label(bx, by, 'B', '#fff')}`;
  }

  function setChecker(svg, percent) {
    const [left] = point([1.5, 1.5]);
    const [right] = point([4.5, 3.5]);
    svg.querySelector('#checker-window rect').setAttribute('width', (right - left + 20) * percent / 100);
  }

  function lines() {
    const x = 78;
    const reference = 150;
    return `<rect width="360" height="220" fill="#f4eaf6"/>
    <g fill="none" stroke="#61468b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="M${x} 64h${reference}"/>
      <path class="vision-context" d="M${x - 22} 45l22 19-22 19m${reference + 44} -38l-22 19 22 19"/>
      <path id="art-line-shaft" d="M${x} 132h178"/>
      <path class="vision-context" d="M${x + 22} 113l-22 19 22 19"/>
      <path id="art-line-tip" class="vision-context" transform="translate(256)" d="M-22 113L0 132l-22 19"/>
    </g>
    <g class="vision-reveal-mark" fill="none" stroke="#8965ae" stroke-width="1.4">
      <path stroke-dasharray="4 4" d="M${x} 52v146m${reference} -146v146"/>
      <path d="M${x} 183h200"/>
      ${Array.from({length: 21}, (_, i) => `<path d="M${x + i * 10} 183v${i % 5 ? 6 : 12}"/>`).join('')}
      <path id="art-line-guide" d="M${x + 178} 132v62" stroke="#b24076" stroke-width="2"/>
    </g>
    ${label(36, 64, 'A')}${label(36, 132, 'B')}`;
  }

  function setLine(svg, length) {
    const end = 78 + length;
    svg.querySelector('#art-line-shaft').setAttribute('d', `M78 132h${length}`);
    svg.querySelector('#art-line-tip').setAttribute('transform', `translate(${end})`);
    svg.querySelector('#art-line-guide').setAttribute('d', `M${end} 132v62`);
  }

  function circles() {
    const neighbors = (x, orbit, radius, count) => Array.from({length: count}, (_, i) => {
      const t = Math.PI * 2 * i / count + Math.PI / 6;
        return `<circle cx="${x + orbit * Math.cos(t)}" cy="${105 + orbit * Math.sin(t)}" r="${radius}" data-radius="${radius}"/>`;
    }).join('');
    return `<rect width="360" height="220" fill="#f3eaf5"/>
    <g class="vision-context" fill="#b8a5d4" stroke="#a18bc3" stroke-width="1.2">
      ${neighbors(91, 50, 26, 6)}${neighbors(269, 36, 8, 8)}
    </g>
    <g fill="#7051a3"><circle cx="91" cy="105" r="20"/><circle cx="269" cy="105" r="20"/></g>
    <g class="vision-reveal-mark" fill="none" stroke="#65468f" stroke-width="1.5" stroke-dasharray="4 4">
      <path d="M91 85H269M91 125H269"/>
    </g>
    ${pair(196)}`;
  }

  function setNeighbors(svg, percent) {
    svg.querySelectorAll('[data-radius]').forEach(circle => {
      circle.setAttribute('r', Number(circle.dataset.radius) * percent / 100);
    });
  }

  function color() {
    const hoodie = x => `<g transform="translate(${x} 38)" stroke="#493956" stroke-width="1.5" stroke-linejoin="round">
      <path d="M38 44c-12-7-17-18-10-26C38 1 72 1 82 18c7 8 2 19-10 26l-17 11z" fill="#b5acc9"/>
      <path d="M37 31q18-12 36 0l-18 19z" fill="#8c7794"/>
      <path class="art-cloth" d="M24 49l18-8 13 9 13-9 18 8 21 41-19 12-8-15v48H30V87l-8 15L3 90z" fill="#b5acc9"/>
      <path d="M42 106h26l8 16v8H34v-8zM30 135h50v7H30zM3 90l19 12-4 6-18-12zm104 0l-19 12 4 6 18-12z" fill="#8c7794"/>
      <path d="M48 49v23m14-23v23" fill="none" stroke-linecap="round"/>
    </g>`;
    return `<defs>
      <linearGradient id="color-cool" x2="0" y2="1"><stop stop-color="#748dc9"/><stop offset="1" stop-color="#a7b9f0"/></linearGradient>
      <linearGradient id="color-warm" x2="0" y2="1"><stop stop-color="#f5ca83"/><stop offset="1" stop-color="#f4dfb6"/></linearGradient>
    </defs>
    <rect width="360" height="220" fill="#e5dfeb"/>
    <g class="vision-context">
      <rect width="180" height="220" fill="url(#color-cool)"/><rect x="180" width="180" height="220" fill="url(#color-warm)"/>
      <path d="M19 0h32v220H19zm281 0h32v220h-32zM60 0h9v220h-9zm223 0h9v220h-9z" fill="#fff" opacity=".21"/>
      <ellipse cx="269" cy="45" rx="63" ry="39" fill="#ffedc1" opacity=".35"/>
      <path d="M0 151L180 80v140H0z" fill="#5365ad" opacity=".4"/>
      <ellipse cx="91" cy="186" rx="54" ry="8" fill="#455292" opacity=".37"/><ellipse cx="269" cy="186" rx="54" ry="8" fill="#a26750" opacity=".25"/>
    </g>
    ${hoodie(36)}${hoodie(214)}
    <path class="vision-reveal-mark" d="M91 128H269" stroke="#b5acc9" stroke-width="17" stroke-linecap="round"/>
    ${pair(202)}`;
  }

  function motion(reversed) {
    const palette = ['#101322', '#3c66ca', '#fffaf1', '#e8c154'];
    const disk = (x, y, radius, direction) => {
      const count = 48;
      const arc = i => {
        const a = Math.PI * 2 * i / count;
        const b = Math.PI * 2 * (i + 1.01) / count;
        return `M${radius * Math.cos(a)} ${radius * Math.sin(a)}A${radius} ${radius} 0 0 1 ${radius * Math.cos(b)} ${radius * Math.sin(b)}`;
      };
      return `<g transform="translate(${x} ${y})">
        ${Array.from({length: count}, (_, i) => `<path d="${arc(i)}" fill="none" stroke="${palette[(i * direction + count) % 4]}" stroke-width="${radius * .39}"/>`).join('')}
        <circle r="${radius * .53}" fill="#e1d9e8" stroke="#a995b7" stroke-width="1"/>
      </g>`;
    };
    const sign = reversed ? -1 : 1;
    return `<rect width="360" height="220" fill="#e1d9e8"/>
      ${disk(89, 65, 47, sign)}${disk(271, 65, 47, -sign)}${disk(70, 168, 39, -sign)}${disk(290, 168, 39, sign)}
      <path d="M172 108h16m-8-8v16" stroke="#3e2b56" stroke-width="2.5" stroke-linecap="round"/>
      <g class="vision-reveal-mark" fill="none" stroke="#79549a" stroke-width="2" stroke-dasharray="5 5">
        <circle cx="89" cy="65" r="58"/><circle cx="271" cy="65" r="58"/>
        <circle cx="70" cy="168" r="49"/><circle cx="290" cy="168" r="49"/>
        <path d="M147 65h66M119 168h122"/>
      </g>`;
  }

  function duck() {
    return `<defs><linearGradient id="duck-paper" x2="0" y2="1"><stop stop-color="#f6ead8"/><stop offset="1" stop-color="#eee0f0"/></linearGradient></defs>
      <rect width="360" height="220" fill="url(#duck-paper)"/>
      <circle cx="196" cy="105" r="85" fill="none" stroke="#be9cb6" opacity=".55"/>
      <g transform="translate(7 0)" stroke="#4a335c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M159 92C136 83 102 67 73 61 30 50 30 65 55 80c18 11 51 21 75 29-32-7-65-7-79-4-25 7 2 18 28 22 26 4 47 3 71 2 5 15 18 24 31 29l-2 23c28 7 58 5 87-5l-4-17c15-6 25-15 25-25l10-7-10-13c-3-18-18-31-40-37-30-8-63 0-88 15z" fill="#ba9dcc"/>
        <path d="M130 109q19 5 30 1m23 46q23 10 48 9m32-6q8-4 13-9" fill="none"/>
        <path d="M212 106q10-8 21 0-10 9-21 0z" fill="#fbf1de" stroke-width="2.3"/>
        <circle cx="222" cy="106" r="3.3" fill="#4a335c" stroke="none"/>
        <g stroke="#813b65" fill="none" stroke-width="2.5" stroke-dasharray="5 5">
          <g class="vision-reveal-mark variant-first"><ellipse cx="91" cy="96" rx="65" ry="42"/><path d="M188 162q28 18 73 6"/></g>
          <g class="vision-reveal-mark variant-other"><ellipse cx="91" cy="93" rx="64" ry="48" transform="rotate(12 91 93)"/><circle cx="289" cy="128" r="14"/></g>
        </g>
      </g>`;
  }

  function cube() {
    return `<defs><pattern id="cube-grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#ab92c2" stroke-opacity=".24"/></pattern></defs>
      <rect width="360" height="220" fill="#f2eaf7"/><rect width="360" height="220" fill="url(#cube-grid)"/>
      <g fill="none" stroke="#624583" stroke-width="3.3" stroke-linejoin="round">
        <path d="M103 80h106v106H103zm48-46h106v106H151zm-48 46 48-46m58 46 48-46m-48 152 48-46m-154 46 48-46"/>
        <path class="vision-reveal-mark variant-first" d="M103 80h106v106H103z" fill="#bd94dc" fill-opacity=".51" stroke="#783b91" stroke-width="4"/>
        <path class="vision-reveal-mark variant-other" d="M151 34h106v106H151z" fill="#bd94dc" fill-opacity=".51" stroke="#783b91" stroke-width="4"/>
      </g>`;
  }

  function signal() {
    return `<defs>
      <linearGradient id="signal-wash" x2="1" y2="1"><stop stop-color="#e5dbf6"/><stop offset="1" stop-color="#f6ece2"/></linearGradient>
      <marker id="signal-arrow" markerWidth="6" markerHeight="6" refX="4.8" refY="3" orient="auto"><path d="M0 0l6 3-6 3z" fill="#79518b"/></marker>
    </defs>
    <rect width="360" height="160" fill="url(#signal-wash)"/>
    <path d="M0 119h360" stroke="#aa94c3" stroke-opacity=".32"/>
    <ellipse cx="61" cy="117" rx="29" ry="5" fill="#b691b5" opacity=".38"/>
    <g id="signal-ball">
      <circle cx="60" cy="73" r="23" fill="#f0aa74" stroke="#763f60" stroke-width="2"/>
      <path d="M38 68l44 9m-17-26-10 44M43 58c17 9 25 27 28 36m6-37C62 61 50 72 43 87" fill="none" stroke="#763f60" stroke-width="1.5"/>
    </g>
    <path class="signal-ray" d="M109 72h33" fill="none" stroke="#79518b" stroke-width="3" stroke-dasharray="4 3" marker-end="url(#signal-arrow)"/>
    <path d="M149 72q24-28 49 0-25 28-49 0z" fill="#fdf7f4" stroke="#62457c" stroke-width="2.2"/>
    <circle cx="174" cy="72" r="9" fill="#9779be"/><circle cx="174" cy="72" r="4" fill="#3e275d"/>
    <path class="signal-nerve" d="M207 73h38" fill="none" stroke="#79518b" stroke-width="3" marker-end="url(#signal-arrow)"/>
    <g id="signal-brain" fill="#d5bddc" stroke="#6b4b83" stroke-width="2.2" stroke-linecap="round">
      <path d="M255 77c-7-13 1-29 14-31 7-13 21-12 28-5 12-2 26 6 28 18 12 12 3 29-11 30-9 11-21 5-25 2-10 4-22-1-24-8-4-1-8-3-10-6z"/>
      <path d="M292 42q-8 8-2 16m-20-10q-3 7 5 14m24-6q10-3 16 5m-46 15q9-10 18-3m8 15q-4-9 4-15" fill="none"/>
    </g>
    <g class="signal-labels" aria-hidden="true">
      ${label(60, 138, '')}${label(174, 138, '')}${label(291, 138, '')}
    </g>`;
  }

  function video() {
    return `<defs><linearGradient id="video-wash" x2="1" y2="1"><stop stop-color="#593783"/><stop offset="1" stop-color="#302451"/></linearGradient></defs>
    <rect width="360" height="145" fill="url(#video-wash)"/>
    <g fill="none" stroke="#b396e0" opacity=".55">
      <circle cx="180" cy="72" r="44"/><circle cx="180" cy="72" r="60"/><circle cx="180" cy="72" r="76"/>
      <ellipse cx="180" cy="72" rx="123" ry="44" transform="rotate(-14 180 72)"/>
      <ellipse cx="180" cy="72" rx="117" ry="40" transform="rotate(16 180 72)"/>
    </g>
    <circle cx="109" cy="38" r="4" fill="#f5b286"/><circle cx="253" cy="106" r="4" fill="#94e1d1"/>
    <circle cx="180" cy="72" r="29" fill="#eee0fa"/>
    <path d="M174 59l19 13-19 13z" fill="#583b83"/>`;
  }

  const draw = {checker, lines, circles, color, motion, duck, cube};
  const icons = {
    checker:'<path d="M3 3h14v14H3zM3 10h14M10 3v14"/>', lines:'<path d="M3 5h14M5 9 3 5l2-3m10 7 2-4-2-3M3 15h14"/>',
    circles:'<circle cx="6" cy="10" r="3"/><circle cx="14" cy="10" r="4"/>', color:'<circle cx="7" cy="10" r="4.5"/><circle cx="13" cy="10" r="4.5"/>',
    motion:'<path d="M15 8a5 5 0 1 0 0 4m0-4V4m0 4h-4"/>', duck:'<path d="M6 9 3 3l6 4 4-4 1 6c4 1 4 8-2 8H7C3 17 2 12 6 9Z"/>',
    cube:'<path d="m10 2 7 4v8l-7 4-7-4V6zm0 8 7-4m-7 4-7-4m7 4v8"/>'
  };
  function icon(id) {
    return `<svg class="vision-icon" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
  }
  return {draw, setChecker, setLine, setNeighbors, icon, signal, video};
})();
