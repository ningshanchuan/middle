// A paper-cut landscape. Build the layers once, then animate opacity and transforms.
(() => {
  const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
  const use = (id,x,y,k=1,r=0) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${k}) rotate(${r})"/>`;
  const grove = (count,y,color,shift) => `<g fill="${color}">${repeat(count,i=>{
    const x = (i*83+shift)%750;
    return use("fir", x, y+30*Math.sin(x/71), (25+(i*37%69))/100);
  })}</g>`;
  const blossom = (x,y,k) => `<g transform="translate(${x} ${y}) scale(${k})">
    ${repeat(8,i=>use("flower", i*31%71-36, i*17%33-16, .46+i%4*.19, 47*i))}
    </g>`;
  document.getElementById("hills").innerHTML = `<svg aria-hidden="true" viewBox="0 0 750 470" preserveAspectRatio="xMidYMid slice" width="750" height="470" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#112743"/><stop offset=".52" stop-color="#638ca3"/><stop offset="1" stop-color="#facab1"/></linearGradient>
    <linearGradient id="sunrise" x2="0" y2="1"><stop stop-color="#6fb0be"/><stop offset=".42" stop-color="#ffdfac"/><stop offset="1" stop-color="#db8664"/></linearGradient>
    <linearGradient id="thatch" x2=".2" y2="1"><stop stop-color="#fbc784"/><stop offset=".4" stop-color="#b87d4b"/><stop offset="1" stop-color="#593947"/></linearGradient>
    <linearGradient id="earth" x2="0" y2="1"><stop stop-color="#305d5d"/><stop offset="1" stop-color="#0b2330"/></linearGradient>
    <linearGradient id="doorLight" x2="0" y2="1"><stop stop-color="#c16a31"/><stop offset=".8" stop-color="#ffdb7d"/><stop offset="1" stop-color="#fff0ba"/></linearGradient>
    <radialGradient id="halo"><stop stop-color="#ffcc73" stop-opacity=".76"/><stop offset="1" stop-color="#ffb548" stop-opacity="0"/></radialGradient>
    <radialGradient id="haze"><stop stop-color="#e5ffff" stop-opacity=".35"/><stop offset="1" stop-color="#e5ffff" stop-opacity="0"/></radialGradient>
    <path id="fir" d="M0 -112L-11 -79L-6 -81L-21 -59L-12 -63L-26 -37L-16 -40L-33 -14L-4 -21L-4 0H4V-21L35 -12L19 -39L28 -36L11 -64L20 -60L6 -82L12 -79Z"/>
    <g id="flower">
      <path d="M-3 0Q-25 -3 -26 -16Q-10 -18 -3 0" fill="#73aa88"/>
      ${repeat(5,i=>`<path transform="rotate(${i*72})" d="M0 1C-14 -11 -1 -17 0 -14C6 -18 13 -8 0 1" fill="${['#fff6e8','#d6ebee','#fffdf2'][i%3]}"/>`)}
      <circle r="3.5" fill="#eda96c"/><circle r="1.5" fill="#a1513c"/>
    </g>
    <g id="walker" stroke-linecap="round">
      <path d="M-8 -35L-17 -2M5 -35L10 -21L16 -5" fill="none" stroke="#102637" stroke-width="10"/>
      <path d="M-17 -3H-9M15 -4H22" stroke="#071d29" stroke-width="7"/>
      <path d="M-16 -32L-10 -67L4 -73L14 -60L9 -32Z" fill="#1a3943"/>
      <path d="M4 -58L17 -43L28 -47" fill="none" stroke="#346668" stroke-width="9"/>
      <path d="M28 -52L24 -2" stroke="#442f2b" stroke-width="3"/>
      <circle cx="5" cy="-79" r="10" fill="#bc8362"/>
      <path d="M-6 -76Q-6 -98 14 -87L18 -82L4 -82L0 -73Z" fill="#162838"/>
      <rect x="-22" y="-65" rx="5" width="18" height="29" fill="#99664c"/>
      <path d="M-22 -59H-4M-17 -66V-39" stroke="#f1b26a" stroke-width="2"/>
    </g>
  </defs>
  <path fill="url(#dusk)" d="M0 0H750V470H0Z"/>
  <g class="stars">
    ${repeat(52,i=>`<circle cx="${i*149%740}" cy="${i*43%148}" r="${.5+i%3*.4}" fill="#ebffff" opacity=".7"/>`)}
    <circle cx="264" cy="83" r="106" fill="url(#haze)"/>
    <path d="M249 54A32 32 0 1 0 295 91A36 36 0 0 1 249 54" fill="#fff4d2"/>
  </g>
  <g class="morning">
    <path fill="url(#sunrise)" d="M0 0H750V470H0Z"/>
    <circle cx="264" cy="118" r="39" fill="#ffefc9"/>
    <path d="M173 86q12 -4 17 4q4 -9 14 -9M205 64q7 0 11 6q3 -6 11 -7" fill="none" stroke="#264657" stroke-width="2"/>
  </g>
  <path fill="#507488" d="M0 105L79 162L141 125L222 190L278 155L330 177L453 107L592 178L690 112L750 188V343H0"/>
  <path fill="#365971" d="M0 192L65 158L185 205L211 201L321 227L402 169L446 181L552 126L680 192L750 144V350H0"/>
  <path fill="#244754" d="M0 160Q150 250 300 254T557 197T750 134V355H0"/>
  ${grove(52,271,"#254857",4)}
  <g class="mist"><ellipse cx="325" cy="224" rx="365" ry="32" fill="url(#haze)"/><ellipse cx="262" cy="258" rx="400" ry="20" fill="url(#haze)"/></g>
  ${grove(45,314,"#173b46",38)}
  <g fill="#10343c">${use("fir",125,345,1.57)}${use("fir",635,335,1.82)}${use("fir",680,327,2.15)}</g>
  <path fill="url(#earth)" d="M0 321Q205 270 370 314T750 289V470H0Z"/>
  <path d="M441 312Q269 331 367 356C487 384 250 416 195 470H457Q562 420 431 375T477 313" fill="#688285"/>
  <path d="M460 315Q315 332 377 352M401 372Q447 396 322 424T280 461" fill="none" stroke="#adc7b7" opacity=".47" stroke-width="6"/>
  <g fill="#13383d">${repeat(35,i=>`<ellipse cx="${i*97%750}" cy="${318+i*61%158}" rx="${3+i%14}" ry="${1+i%4}"/>`)}</g>
  <!-- Mud walls, bamboo frame, a pitched roof and a pale door. -->
  <g stroke="#352e37" stroke-width="4" stroke-linejoin="round">
    <path d="M333 250L491 252V319L335 306Z" fill="#855848"/>
    <path d="M491 246L551 183L609 238V306L491 319Z" fill="#bd8555"/>
    <path d="M334 263L490 269M355 253V307M478 251V318M591 239V309M491 263L607 252M550 185V252"/>
    <path d="M390 167L558 172L498 263L305 253Q365 209 390 167Z" fill="url(#thatch)"/>
    ${repeat(25,i=>`<path d="M${392+i*6.6} 174l${-81+i*.96} ${72+i%5*2}" stroke="#ffd590" stroke-width="1.4" opacity=".42"/>`)}
    <path d="M481 265L550 169L634 251L616 249L551 194L500 267Z" fill="#724536"/>
    <path d="M378 165L553 169L631 242" fill="none" stroke="#ffdb94" stroke-width="5"/>
    <path d="M400 316V264H445V317Z" fill="#171f2b"/>
    <path d="M520 271L563 267V291L520 295Z" fill="#262e36"/>
  </g>
  <g class="lit">
    <path fill="url(#doorLight)" d="M402 264H443V315H402ZM520 271L563 267V291L520 295Z"/>
    <circle class="glow" cx="424" cy="296" r="119" fill="url(#halo)"/>
    <path d="M402 313L443 315L335 391L236 384Z" fill="#ffcb74" opacity=".36"/>
    <path d="M553 235Q520 169 545 133T513 73" fill="none" stroke="#f9f6da" stroke-width="13" opacity=".16" class="mist"/>
  </g>
  <path d="M541 268V295M520 282L564 278" stroke="#543740" stroke-width="4"/>
  <g class="shut"><path d="M403 265L442 266V315L403 312Z" fill="#f7dfaa"/>
    <path d="M408 264V312M438 266V312" stroke="#b78458" stroke-width="2"/>
    <circle cx="434" cy="295" r="2.4" fill="#553431"/>
    <text x="420" y="284" font-size="16" fill="#30252b" text-anchor="middle">请<tspan x="420" dy="17">进</tspan></text>
  </g>
  <g class="arrival">
    <g class="beam">
      <path d="M296 324L417 254Q469 285 433 320Z" fill="#ffe7b1" opacity=".29"/>
      <circle cx="423" cy="289" r="65" fill="url(#halo)" opacity=".48"/>
    </g>
    ${use("walker",205,400,.93)}${use("walker",264,376,1)}
    <path d="M282 329L296 324" stroke="#202f3d" stroke-width="7"/>
    <circle cx="296" cy="324" r="4" fill="#fff0b2"/>
  </g>
  <g class="rice">
    ${use("walker",327,390,1.1)}
    <path d="M322 307Q293 292 286 335Q283 350 311 349L322 320L329 311L338 314L336 303Z" fill="#ffe1a0" stroke="#8e5f40" stroke-width="2"/>
    <path d="M323 306L328 314" stroke="#994c3c" stroke-width="4"/>
    <path d="M321 307Q313 285 342 295L347 298L330 300L327 309Z" fill="#ebeadc"/>
  </g>
  <g class="repair">
    <path d="M411 318L336 220M447 322L372 219M394 294L427 293M382 278L416 277M369 262L404 261M357 246L392 245M346 231L383 230" stroke="#d2a171" stroke-width="5"/>
    ${use("walker",370,264,.83)}
    <g transform="translate(8 13)">
    <path d="M357 216L435 188L446 200L368 227Z" fill="#ffcd73"/>
    ${repeat(9,i=>`<path d="M${352+i} ${213+i*2}l${80+i%4*3} -30" stroke="#ffe59f" stroke-width="2"/>`)}
    <path d="M391 198L401 219" stroke="#9e513b" stroke-width="4"/>
    </g>
    ${use("walker",285,366,.9)}
  </g>
  <path d="M762 430Q618 277 706 65L765 -5V44L722 103Q683 225 751 301M751 4Q648 114 437 63Q557 110 634 93L702 84M595 90Q515 65 508 8Q517 74 558 87M672 89Q587 137 543 133Q613 146 677 100" fill="#102a35"/>
  <path d="M0 74Q123 190 201 145Q134 206 0 112M86 149L163 88L112 151" fill="#112f40"/>
  ${[[695,49,1.4],[636,81,1.22],[590,97,.88],[531,73,1.25],[482,68,.86],[536,28,.95],[429,57,.73],[554,136,.76],[594,129,.74],[740,94,1.15],[147,157,.9],[201,145,.73],[156,101,.8],[103,133,1.17]].map(a=>blossom(...a)).join('')}
  <path d="M0 257Q83 283 120 373Q217 387 284 470H0ZM447 470Q550 374 640 376L770 300V470Z" fill="#0c2934"/>
  ${[[718,388,1.8],[675,415,1.4],[604,436,1],[550,451,.83],[121,394,1.4],[176,437,1.03],[76,355,1]].map(a=>blossom(...a)).join('')}
  ${repeat(16,i=>`<g transform="translate(${135+i*113%585} 0)"><path class="fall" style="animation-delay:-${i*1.37}s;animation-duration:${7+i%5}s" fill="#fff8ed" d="M0 0q-13 -5 -9 -10Q1 -13 0 0"/></g>`)}
  </svg>`;
})();
