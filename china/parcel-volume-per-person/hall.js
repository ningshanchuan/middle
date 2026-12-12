// Decorative night shift. The HTML trays below carry the measurements.
(() => {
  const sky = document.querySelector('#sky');
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  function district(count, base, color, seed) {
    const w = 1200/count;
    return repeat(count, i => {
      const h = 25 + (i*37 + i*i*seed)%78;
      const roof = base-h;
      const x = i*w;
      return `<g transform="translate(${x} ${roof})">
        <path fill="${color}" d="M0 0h${w-3}v${h}H0z M5 0v-6h${w*.5}v6"/>
        ${i%4===1 ? '<path stroke="#466486" stroke-width="2" d="M10 0v-24"/><circle cx="10" cy="-24" r="2" fill="#ffc28b"/>' : ''}
        <rect x="5" y="6" width="${w-13}" height="${h-8}" fill="url(#windows)"/>
      </g>`;
    });
  }
  // Crop only the edges on narrow screens, keeping the moon, bridge and river.
  sky.innerHTML = `<svg class="vista" viewBox="0 0 1200 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="dusk" x2="0" y2="1">
        <stop stop-color="#112644"/><stop offset=".35" stop-color="#315674"/>
        <stop offset=".65" stop-color="#dc8c75"/><stop offset="1" stop-color="#ffcc96"/>
      </linearGradient>
      <linearGradient id="water" x2="0" y2="1"><stop stop-color="#386581"/><stop offset="1" stop-color="#0c253e"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#ffe4a3" stop-opacity=".65"/><stop offset="1" stop-color="#ffd99a" stop-opacity="0"/></radialGradient>
      <pattern id="windows" width="21" height="25" patternUnits="userSpaceOnUse">
        <path fill="#aadace" opacity=".45" d="M0 2h4v3H0z M8 10h4v3H8z M15 18h4v3h-4z"/>
        <path fill="#ffda9a" d="M8 2h4v3H8z M0 18h4v3H0z M15 10h4v3h-4z"/>
      </pattern>
    </defs>
    <rect width="1200" height="300" fill="url(#dusk)"/>
    ${repeat(64,i=>`<circle cx="${(i*137)%1200}" cy="${(i*i*29)%127}" r="${.55+i%3*.32}" fill="#fefbf2" opacity="${.25+i%4*.17}"/>`)}
    <circle cx="530" cy="67" r="106" fill="url(#glow)"/><circle cx="530" cy="67" r="29" fill="#fff1ce"/>
    <path stroke="#ffebda" stroke-linecap="round" opacity=".43" stroke-width="3" d="M420 82h115m-40 7h78m106 15h89m-27 7h84M245 70h105"/>
    <path fill="#445575" opacity=".58" d="M0 170l101-60 100 54 80-33 128 41 45-27 86 40 116-53 70 18 71-45 92 47 105-21 206 34v112H0Z"/>
    <g opacity=".58">${district(36,235,'#334567',7)}</g>
    ${district(29,244,'#17354e',11)}
    <rect y="241" width="1200" height="60" fill="url(#water)"/>
    ${repeat(46,i=>`<path stroke="${i%3?'#fcd39b':'#8ce3da'}" stroke-width="2" opacity=".4" d="M${i*27} 246h11m-14 5h17m-9 6h9m-18 7h24m-10 9h4"/>`)}
    <g stroke="#142c46" fill="none">
      <path stroke-width="8" d="M380 253l9-165 10 165M754 253l10-165 10 165"/>
      <path stroke-width="3" d="M200 192Q348 159 389 90Q576 260 764 90Q825 161 980 192"/>
      ${repeat(24,i=>{const f=(i+1)/25;return `<path stroke-width="1.6" d="M${389+375*f} ${90+340*f*(1-f)}V192"/>`})}
      <path stroke-width="11" d="M200 192H980"/>
      <path stroke="#ffcf8e" stroke-dasharray="4 10" stroke-width="3" d="M200 188H980"/>
    </g>
    <g transform="translate(658 267)"><path fill="#122c46" d="M-52-5H56L40 8h-77Z M-20-6v-13h43v13Z"/><path stroke="#ffda8c" stroke-width="6" stroke-dasharray="6 3" d="M-14-13H19"/><path stroke="#96c7c5" stroke-width="2" d="M-85 9H46m-102 6h83"/></g>
  </svg>`;
  function belt(index) {
    const box = (i, local) => `<g class="load ${local?'local':'other'}" style="animation-delay:${-1.7*i-index*.7}s">
      <g transform="translate(0 ${i%2?5:0}) scale(${i%2?.84:1})">
        <ellipse cy="1" rx="35" ry="4" fill="#092039" opacity=".5"/>
        <path fill="${local?'#ffbc58':'#40bcad'}" d="M-31-43h49V0h-49z"/>
        <path fill="${local?'#a25435':'#197071'}" d="M18-43l15-9v42L18 0Z"/>
        <path fill="${local?'#ffda94':'#9bf0dc'}" d="M-31-43l15-9h49l-15 9Z"/>
        <path stroke="${local?'#ac4a29':'#d5fff0'}" stroke-width="7" fill="none" d="M-9-28v-15l15-9"/>
        ${local?'<path stroke="#ac4a29" stroke-width="4" fill="none" d="M2-28v-15l15-9"/>':''}
        <path fill="#fff5d5" d="M-25-18h19v13h-19z"/><path stroke="#653924" stroke-width="6" stroke-dasharray="1 2 3 2" d="M-22-12h14"/>
        <path fill="#914832" d="M5-11v-6H2l5-6 5 6H9v6Z"/>
      </g>
    </g>`;
    return `<div class="feed ${index?'right':''}"><svg viewBox="0 0 600 190" width="100%" height="100%" preserveAspectRatio="xMaxYMax slice">
      <path stroke="#0e223a" fill="none" stroke-width="15" d="M80 190v-85l95 85m85 0v-85l95 85m65 0v-85"/>
      <rect x="-40" y="90" width="500" height="35" rx="17" fill="#12283d" stroke="#66969e" stroke-width="3"/>
      ${repeat(15,i=>`<circle cx="${i*31+5}" cy="107" r="10" fill="#517680"/><circle cx="${i*31+5}" cy="107" r="5" fill="#16324b"/>`)}
      <path stroke="#86d2ce" stroke-width="4" d="M0 88H447"/>
      <path stroke="#ffba56" stroke-width="6" stroke-dasharray="19 7" d="M-5 134H448"/>
      ${repeat(6,i=>box(i,(i+index)%2===0))}
      <path d="M260 93V22Q260 9 275 9H315V24H281V93Z" fill="#23465c" stroke="#68a4a8" stroke-width="3"/>
      <path stroke="#6affe2" stroke-width="4" d="M290 25H314"/><path d="M294 27h17l14 60h-45Z" fill="#66ffe0" opacity=".2"/>
      <path stroke="#90ffe6" stroke-width="2" d="M304 27V87"/>
      <circle cx="271" cy="45" r="4" fill="#79f8de"/>
    </svg></div>`;
  }
  sky.insertAdjacentHTML('beforeend', belt(0)+belt(1));
})();
