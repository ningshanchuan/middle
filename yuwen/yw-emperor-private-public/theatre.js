// Paper theatre. The poses are symbolic, not reconstructions of working looms.
(() => {
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const stars = (n,w,h) => repeat(n,i => `<path class="glint" style="animation-delay:-${i%7*.6}s" transform="translate(${37+i*173%w} ${12+i*47%h}) scale(${.22+i%5*.13})" fill="#ffde88" d="M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11"/>`);
  const wheel = `<g class="wheel">
    <circle r="44" fill="#1d283e" stroke="#60302e" stroke-width="13"/>
    <circle r="44" fill="none" stroke="#f0a64e" stroke-width="6"/>
    <circle r="36" fill="none" stroke="#d78647" stroke-width="2" stroke-dasharray="2 4"/>
    ${repeat(8,i=>`<path transform="rotate(${i*45})" d="M-5 0L-2 -39H2L5 0" fill="#ffa954"/>`)}
    <circle r="12" fill="#ffdf88" stroke="#983f2e" stroke-width="5"/>
    <circle r="4" fill="#692640"/>
  </g>`;
  const loom = `<g stroke-linejoin="round">
    <path d="M94 384L125 176M228 382L264 176M110 232H261" stroke="#54263a" stroke-width="19"/>
    <path d="M89 383L120 176M223 383L259 176M110 229H261" stroke="#c86b3a" stroke-width="7"/>
    ${[119,261].map(x=>`<g transform="translate(${x} 0)"><path d="M0 119L13 142L7 160H-7L-13 142Z" fill="#e79a45"/><path d="M0 119L3 144L-8 152L-13 142Z" fill="#ffe597"/><path d="M-10 159H10V379H-10Z" fill="url(#wood)"/><path d="M-6 160V377" stroke="#ffc66d" stroke-width="3"/><path d="M-14 158H14M-14 187H14M-13 324H13M-14 379H14" stroke="#f6b75a" stroke-width="7"/></g>`).join('')}
    <rect x="98" y="163" width="185" height="21" rx="5" fill="url(#wood)" stroke="#ffd77c" stroke-width="2"/>
    ${repeat(9,i=>`<path transform="translate(${111+i*20} 173)" d="M-5 0L0 -5L5 0L0 5Z" fill="#ffd786"/>`)}
    <g class="beater"><rect x="127" y="201" width="125" height="22" rx="3" fill="#603038" stroke="#ffca76" stroke-width="4"/>
    ${repeat(12,i=>`<path d="M${134+i*10} 204v16" stroke="#cb7746" stroke-width="3"/>`)}</g>
    <path d="M103 286H275L244 340H79Z" fill="#593040" stroke="#eb9854" stroke-width="6"/>
    <path d="M109 301H248M98 317H241" stroke="#aa5442" stroke-width="8"/>
    <rect x="69" y="329" width="190" height="20" rx="7" fill="url(#wood)" stroke="#ffbe67" stroke-width="3"/>
    <path d="M89 349L78 393M241 350L248 393" stroke="#814034" stroke-width="17"/>
    <path d="M70 393H96M235 393H262" stroke="#f8b757" stroke-width="8"/>
    <g transform="translate(147 307)"><g class="shuttle"><path d="M-29 0Q0 -18 29 0Q0 18 -29 0" fill="#ffd982"/><ellipse rx="12" ry="3" fill="#743245"/></g></g>
    <g transform="translate(105 321)">${wheel}</g>
  </g>`;
  const curtain = `<path d="M0 0H326Q282 54 178 63Q156 154 52 259L87 418H0Z" fill="url(#red)"/>
    <path d="M120 0Q140 128 14 258Q84 147 63 0M248 0Q201 49 152 53Q173 46 181 0M36 275L61 418H10Z" fill="#601a3a" opacity=".65"/>
    <path d="M15 0Q36 93 10 162M154 6Q165 113 56 211M222 8Q168 67 122 41" fill="none" stroke="#ed6255" stroke-width="7"/>
    <path d="M326 0Q282 54 178 63Q156 154 52 259L87 418M178 63Q131 61 116 43M178 63Q188 119 160 178" fill="none" stroke="#f5b957" stroke-width="5"/>
    <path d="M0 253L56 247L58 264L0 273Z" fill="#ffbf60"/><path d="M55 259Q75 262 60 285L74 313L42 309L54 285Q37 260 55 259" fill="#ffc854"/>`;
  const figure = `
    <ellipse cx="400" cy="408" rx="115" ry="11" fill="#1b142b" opacity=".7"/>
    <g transform="translate(400 0)">
      <path d="M-40 340L-34 400H-74Q-78 381 -53 383L-60 344M40 340L34 400H74Q78 381 53 383L60 344" fill="#202036" stroke="#f1a553" stroke-width="5"/>
      <path d="M-51 257Q-84 271 -90 351L-114 374Q0 402 110 374L89 337Q89 271 51 257" fill="var(--coat)" stroke="#311d35" stroke-width="5"/>
      <path d="M-58 266L-72 366Q-22 376 0 368L0 260M60 276L77 366Q52 371 37 371" fill="#181636" opacity=".33"/>
      <path d="M-100 371Q0 393 98 371M0 273V380" fill="none" stroke="#ffc666" stroke-width="5"/>
      ${repeat(3,i=>`<circle cy="${300+i*27}" r="6" fill="#ffdf85" stroke="#713344" stroke-width="2"/>`)}
      <path d="M-56 244Q-87 253 -65 272Q-54 296 -32 282Q-17 303 0 287Q21 302 34 283Q53 293 64 273Q87 253 56 244" fill="#fff5dc" stroke="#e6bb90" stroke-width="4"/>
      <g class="head">
        <path d="M-53 223Q-84 207 -72 238Q-65 249 -52 242M53 223Q84 207 72 238Q65 249 52 242" fill="#dd8761"/>
        <path d="M-57 190Q-64 273 0 274Q64 274 57 190" fill="#fab986" stroke="#53283b" stroke-width="4"/>
        <path d="M-61 231Q-87 215 -66 198Q-76 175 -46 169Q0 146 52 170Q87 174 67 199Q83 217 56 232L46 193Q2 207 -42 191Z" fill="var(--hair)"/>
        <g class="cap"><path d="M-55 182Q-98 166 -72 145Q-50 127 0 139Q77 119 83 154Q91 174 56 181Z" fill="var(--coat)" stroke="#311d35" stroke-width="4"/>
          <path d="M-59 173Q0 161 59 173V191Q0 180 -59 191Z" fill="#ffcd6f"/>
          <path d="M0 147L18 170L0 192L-18 170Z" fill="#bd5a32" stroke="#ffdc81" stroke-width="4"/>
          <path d="M0 156L8 170L0 180L-8 170Z" fill="#6cfcde"/></g>
        <g class="crown"><path d="M-57 190L-69 130L-32 158L0 116L32 158L69 130L57 190Q0 178 -57 190" fill="#ffd675" stroke="#a95634" stroke-width="6"/>
          <path d="M0 136L12 154L0 170L-12 154Z" fill="#bc2849"/><path d="M-54 179Q0 170 54 179" fill="none" stroke="#d28332" stroke-width="6"/></g>
        <g class="eyes">${[-1,1].map(s=>`<g transform="scale(${s} 1)">
          <path class="brow" d="M10 207Q26 192 40 204" fill="none" stroke="#52283a" stroke-linecap="round" stroke-width="5"/>
          <ellipse cx="26" cy="220" rx="12" ry="14" fill="#fff9e9"/>
          <ellipse class="pupil" cx="24" cy="221" rx="5" ry="8" fill="#282335"/>
          <ellipse cx="41" cy="239" rx="10" ry="5" fill="#ec765f"/>
          <g class="glasses"><circle cx="26" cy="221" r="20" fill="none" stroke="#42243a" stroke-width="5"/><path d="M0 219H6M47 218L62 211" stroke="#42243a" stroke-width="5"/></g>
        </g>`).join('')}</g>
        <path d="M-3 218L-10 237Q2 241 8 235" fill="#dd7953"/>
        <path class="smile" d="M-15 249Q0 268 15 249Z" fill="#8d3041"/>
        <path class="frown" d="M-11 260Q0 250 11 260" stroke="#8d3041" stroke-linecap="round" stroke-width="4" fill="none"/>
        <path class="moustache" d="M0 242C-21 230 -27 259 -47 242Q-32 270 0 250Q31 271 47 242C27 258 20 229 0 242" fill="var(--hair)"/>
      </g>
      <g class="arm"><path d="M-54 308L-99 281" stroke="var(--coat)" stroke-width="41" stroke-linecap="round"/>
        <path d="M-110 302L-87 263" stroke="#fff3d5" stroke-width="13"/>
        <path d="M-102 270Q-103 240 -111 248L-116 263L-143 250Q-158 251 -145 261L-130 272Q-146 283 -127 289L-116 291Z" fill="#feb883" stroke="#753042" stroke-width="3"/></g>
      <path d="M62 290Q110 335 47 335" stroke="var(--coat)" stroke-width="36" stroke-linecap="round" fill="none"/><circle cx="41" cy="334" r="15" fill="#ffb582"/>
    </g>`;
  document.querySelector('#theatre').innerHTML = `<svg viewBox="0 0 800 446" aria-hidden="true">
    <defs>
      <radialGradient id="blue"><stop stop-color="#277983"/><stop offset=".76" stop-color="#103750"/><stop offset="1" stop-color="#101d38"/></radialGradient>
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#f19c4d"/><stop offset=".4" stop-color="#a3442b"/><stop offset="1" stop-color="#683133"/></linearGradient>
      <linearGradient id="red"><stop stop-color="#561538"/><stop offset=".32" stop-color="#b32141"/><stop offset=".62" stop-color="#842041"/><stop offset="1" stop-color="#df4741"/></linearGradient>
      <pattern id="board" width="90" height="26" patternUnits="userSpaceOnUse"><path d="M0 13H90M12 0V13M62 13V26M0 0H90" stroke="#f7a05d" stroke-opacity=".25" stroke-width="2"/></pattern>
    </defs>
    <rect width="800" height="446" fill="url(#blue)"/>
    ${[199,400,601].map((x,i)=>`<g transform="translate(${x} ${i===1?-65:0})"><path d="M-90 352V170Q-90 110 0 65Q90 110 90 170V352Z" fill="#41c0ae" opacity=".15" stroke="#ffc874" stroke-width="5"/><path d="M-99 352V170Q-99 104 0 56Q99 104 99 170V352" fill="none" stroke="#6fa6a3" opacity=".4" stroke-width="3"/></g>`).join('')}
    ${stars(47,745,320)}
    <rect y="354" width="800" height="92" fill="#713342"/>
    <rect y="354" width="800" height="92" fill="url(#board)"/>
    <ellipse cx="400" cy="396" rx="326" ry="33" fill="#b95045" stroke="#f3a252" stroke-width="4"/>
    <ellipse cx="400" cy="396" rx="294" ry="26" fill="#802338" stroke="#ffcb80" stroke-width="3" stroke-dasharray="4 8"/>
    ${loom}<g transform="translate(800 0) scale(-1 1)">${loom}</g>
    ${figure}
    ${curtain}<g transform="translate(800 0) scale(-1 1)">${curtain}</g>
    <path d="M0 433H800" stroke="#df8e4d" stroke-width="7"/><path d="M0 441H800" stroke="#4a2336" stroke-width="10"/>
  </svg>`;

  // No image of the clothes in the listening trial. Only the lines supply evidence.
  document.querySelector('#town').innerHTML = `<svg viewBox="0 0 1080 230" preserveAspectRatio="none">
    ${stars(42,1000,172)}
    <path d="M56 23Q36 81 108 64A39 39 0 1 1 56 23" fill="#ffe197"/>
    ${repeat(22,i=>{
      const y = 163 + i*73%39 - (Math.abs(11-i)>7 ? 60:0);
      return `<g transform="translate(${i*51-15} ${y})"><path d="M0 0L24 -${22+i%4*8}L51 0V159H0" fill="${['#12394d','#132941','#17485a'][i%3]}"/>
      ${repeat(6,j=>`<rect x="${10+j%3*12}" y="${7+Math.floor(j/3)*22}" width="6" height="12" rx="3" fill="${(i+j)%3?'#317280':'#ffd17f'}"/>`)}</g>`;
    })}
    ${repeat(36,i=>`<g transform="translate(${i*31} ${210-(i*17%14)})" fill="#0d1b32"><circle r="10"/><path d="M-18 36Q-18 4 0 8Q18 4 18 36Z"/></g>`)}
  </svg><i></i>`;
  document.querySelector('#hands').innerHTML = `<svg viewBox="0 0 480 130">
    ${stars(22,430,110)}
    ${[-1,1].map(s=>`<g transform="translate(240 0) scale(${s} 1)"><g class="lift">
      <path d="M234 153L114 73" stroke="#87273b" stroke-width="66"/>
      <path d="M233 145L114 65" stroke="#cf4651" stroke-width="44"/>
      <path d="M115 39L136 51L92 108L70 95Z" fill="#ffe2a6" stroke="#e89b52" stroke-width="5"/>
      <path d="M90 74Q34 63 25 29Q25 17 38 29L61 43L42 21Q41 9 54 17L81 40L82 19Q88 9 94 29L104 52Z" fill="#fec399" stroke="#b75d46" stroke-width="3"/>
      <path d="M80 40L72 51L94 62" fill="none" stroke="#b75d46" stroke-width="3"/>
    </g></g>`).join('')}
  </svg>`;
})();
