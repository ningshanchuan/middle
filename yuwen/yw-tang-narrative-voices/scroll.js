// A paper theater in two landscapes. All moving elements use transforms or opacity.
(() => {
 const panel=document.getElementById('painting');
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const pines=(start,y,num)=>many(num,i=>`<use href="#pine" transform="translate(${start+i*38} ${y+7*Math.sin(i)}) scale(${.48+(i*13%9)/16})"/>`);
 const rings=many(3,i=>`<circle r="30" class="ring" style="animation-delay:-${i*1.1}s"/>`);
 panel.innerHTML=`<svg viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
  <linearGradient id="night" x2="0" y2="1"><stop stop-color="#12263e"/><stop offset=".52" stop-color="#46728a"/><stop offset="1" stop-color="#dda474"/></linearGradient>
  <linearGradient id="light" x2="0" y2="1"><stop stop-color="#779ab6"/><stop offset=".39" stop-color="#ffc498"/><stop offset=".69" stop-color="#fff2cd"/></linearGradient>
  <linearGradient id="snow" x2=".2" y2="1"><stop stop-color="#f4dbbe"/><stop offset=".45" stop-color="#d6e5e9"/><stop offset="1" stop-color="#708da7"/></linearGradient>
  <radialGradient id="aura"><stop stop-color="#ffdfa0" stop-opacity=".95"/><stop offset="1" stop-color="#ffb266" stop-opacity="0"/></radialGradient>
  <linearGradient id="beam" x2="0" y2="1"><stop stop-color="#ffc067"/><stop offset="1" stop-color="#eb8b57" stop-opacity="0"/></linearGradient>
  <path id="pine" d="M0 0L-2 -28L-34 -22L-20 -35L-29 -32L-9 -50L-22 -46L-7 -66L-15 -62L2 -100L15 -65L9 -68L25 -44L10 -50L32 -29L24 -31L36 -19L4 -27L5 0Z"/>
  <g id="hut"><path d="M0 0V-42H126V0" fill="#293949"/><path d="M-20 -36Q-1 -40 21 -66H99Q119 -40 146 -36Q87 -31 -20 -36" fill="#142739"/><path d="M16 -25H40V-12H16ZM90 -25H110V-12H90Z" fill="#edb57d"/></g>
  <g id="branch" fill="#122336"><path d="M0 370Q66 260 60 146L92 81L83 15L106 86L160 52L213 44L258 5L248 26L319 15L232 37L219 50L164 64L113 106L91 158Q92 268 58 366ZM66 209L129 143L185 123L211 90L199 125L251 133L184 132L138 154L68 243ZM77 130L24 87L17 42L32 82L97 130ZM135 78L158 23L152 76ZM25 90L-9 72L30 81ZM196 124L236 98L262 101L236 103L202 133Z"/>
   ${many(22,i=>`<ellipse cx="${172+i*5.7}" cy="${64-i*2+13*Math.cos(i*2)}" rx="${4+i%5}" ry="2.5" transform="rotate(-9)" fill="${['#d99962','#8f5140','#693c39'][i%3]}"/>`)}
  </g>
  <g id="man">
   <path fill="#182c39" d="M-15 0L-9 -33L-7 -79L9 -80L12 -18L20 -3L17 0H5L0 -28L-5 0Z"/>
   <path fill="#a86847" d="M-10 -99L6 -105L13 -90L9 -85L9 -75H-6Z"/>
   <path fill="currentColor" d="M-10 -82L-21 -61L-16 -43L-24 -14L18 -19L10 -44L22 -50L12 -78Z"/>
   <path fill="#a3b5a3" opacity=".46" d="M-7 -82L8 -67L23 -57L16 -40L-10 -58Z"/>
   <path fill="#d2b28c" d="M-11 -83L4 -72L8 -79L6 -70ZM19 -60L30 -65L30 -60L22 -53Z"/>
   <path fill="#152737" d="M-12 -86L-15 -103L1 -110L10 -103L11 -97L-4 -94L-3 -83Z"/>
   <path stroke="#442e28" stroke-width="4" d="M33 -88L26 1"/>
  </g>
  <g id="elder">
   <use href="#man"/>
   <path fill="#c1b8a7" d="M-13 -90Q-17 -113 4 -107L11 -100L-2 -100L-5 -91L-5 -82ZM7 -91L14 -88L12 -70L6 -84Z"/>
   <circle cx="-11" cy="-105" r="6" fill="#a69c8d"/>
  </g>
  <g id="wheel" fill="none" stroke="#502f2b"><circle r="40" stroke-width="8"/><circle r="33" stroke-width="2"/>
  ${many(6,i=>`<path d="M0 -35V35" transform="rotate(${30*i})" stroke-width="4"/>`)}
  <circle r="9" stroke-width="5" fill="#c77e49"/></g>
 </defs>
 <rect width="800" height="460" fill="url(#night)"/>
 <rect class="morning" width="800" height="460" fill="url(#light)"/>
 <g class="nightOnly" fill="#ffedc4">${many(44,i=>`<circle cx="${i*97%791}" cy="${i*53%134}" r="${i%3*.45+.55}"/>`)}</g>
 <g class="orb"><circle cx="296" cy="114" r="118" fill="url(#aura)" opacity=".48"/><circle cx="296" cy="114" r="42" fill="#fff1cb"/></g>
 <path class="cloud" fill="#ffe2bf" opacity=".45" d="M87 113Q150 109 173 111Q213 99 265 108L477 115ZM248 134Q305 132 339 127Q391 123 403 130L563 134Z"/>
 <path fill="#638199" d="M0 162L127 119L182 171L238 151L266 168L337 145L424 73L489 123L525 109L643 188L712 122L800 161V302H0Z"/>
 <path fill="#d6dee1" opacity=".64" d="M330 153L424 73L489 123L524 109L564 136L522 119L485 150L493 132L451 116L460 137L420 96L385 137L393 115Z"/>
 <path fill="#3c6175" d="M0 166L125 142L233 228L315 184L373 219L562 148L646 188L800 102V322H0Z"/>
 <path fill="#b8c6cb" opacity=".54" d="M0 192Q164 198 294 233L568 208L451 233L800 210V322H0Z"/>
 <g fill="#29475a">${pines(5,269,6)}${pines(590,256,7)}<use href="#hut" x="250" y="265" transform="translate(67 50) scale(.8)"/><use href="#hut" x="341" y="267" transform="translate(125 102) scale(.6)"/></g>
 <g class="village">
  <path fill="#1c3646" d="M0 233Q298 295 514 234L800 248V460H0Z"/>
  <path fill="#667986" d="M260 262Q408 273 281 306Q115 348 520 382L744 460H159Q-12 328 263 300Q392 272 260 262"/>
  <path fill="#344959" d="M0 339Q233 303 539 332L800 344V460H0Z"/>
  <path fill="#152938" d="M0 354L195 343L318 357L111 369L377 381L675 359L800 391V460H0Z"/>
  <path fill="#664948" d="M488 334V165H800V335Z"/>
  <path fill="#342b36" d="M488 181H800V213L488 197Z"/>
  <path fill="#172736" d="M422 182Q494 165 542 93L768 99L820 163L800 188Z"/>
  <path fill="none" stroke="#769198" stroke-width="3" d="M422 182Q494 165 542 93L768 99M420 181Q665 197 805 179"/>
  <path fill="#281e26" d="M499 191H515V339H499ZM544 211H648V336H544ZM673 193H687V335H673Z"/>
  <path fill="#fcba6d" d="M553 217H604V334H553ZM697 223H786V283H697Z"/>
  <path stroke="#4e3333" stroke-width="5" d="M697 242H786M697 263H786M717 223V283M740 223V283M763 223V283"/>
  <path fill="url(#beam)" d="M553 333H604L446 417H287Z"/>
  <circle class="lamp" cx="573" cy="279" r="133" fill="url(#aura)"/>
  <g class="lantern">
   <path stroke="#4b2823" stroke-width="3" d="M498 183V252"/>
   <circle cx="498" cy="217" r="75" fill="url(#aura)"/>
   <ellipse cx="498" cy="217" rx="17" ry="22" fill="#ee7647"/><ellipse cx="498" cy="217" rx="10" ry="21" fill="#ffcb70"/>
   <path stroke="#823933" stroke-width="5" d="M490 197H506M490 237H506M498 242V256"/>
  </g>
  <g transform="translate(221 340) scale(.88)" color="#213446">
   <use href="#man"/>
   <path fill="#cb9558" d="M-33 -93Q-8 -123 1 -117L29 -102Z"/>
   <path fill="#956041" d="M-33 -93L-6 -115L-12 -99Z"/>
  </g>
  <g class="officer" fill="#111f31"><path d="M377 354L386 309L373 300L391 249L410 243L429 267L458 268L451 303L428 298L439 353ZM393 248L387 223L413 218L418 235L413 247Z"/><path d="M379 227L380 214L391 214L392 205H408L411 214L421 214V221Z"/><path fill="#9a503b" d="M383 297H428V303H383Z"/></g>
  <g class="woman"><path fill="#813f37" d="M514 343L533 289L530 267L552 246Q574 251 570 299L582 345Z"/><path fill="#e6a356" d="M530 266Q549 264 553 279L551 307L519 301Z"/><path fill="#482f33" d="M544 255L536 238L554 229L567 242L559 260Z"/><path fill="#adaaa0" d="M535 240Q537 218 560 229Q577 235 563 250L551 235Z"/><circle cx="567" cy="231" r="8" fill="#adaaa0"/></g>
  <g class="old" color="#664036"><use href="#elder" transform="translate(532 344) scale(-.85 .85) skewX(-8)"/></g>
  <g fill="none" stroke="#ffd284" stroke-width="2">
   <g class="call" transform="translate(417 237)">${rings}</g>
   <g class="reply" transform="translate(536 243)">${rings}</g>
   <g class="cry" stroke="#ffe8c5" transform="translate(548 239) scale(.46)">${rings}</g>
   <g class="sob" transform="translate(577 263) scale(.42)">${rings}</g>
  </g>
 </g>
 <g class="road">
  <path fill="url(#snow)" d="M0 247Q310 271 800 226V460H0Z"/>
  <path fill="#91abba" d="M0 350Q320 269 800 299L800 305Q300 290 0 365ZM0 397Q340 298 800 335V340Q355 315 0 420Z"/>
  <path stroke="#f6eeee" stroke-width="5" fill="none" d="M0 402Q340 306 800 337M0 355Q320 272 800 302"/>
  <g class="wagon">
   <ellipse cx="398" cy="345" rx="240" ry="14" fill="#647e92" opacity=".6"/>
   <use class="seller" color="#365266" href="#elder" transform="translate(217 337) scale(.94) skewX(-6)"/>
   <path fill="#25303a" d="M282 266L295 220L328 224L343 201L359 208L392 197L409 222L438 218L454 251Z"/>
   <path fill="#94543c" d="M261 233L469 231L449 290H284Z"/>
   <path stroke="#5d3930" stroke-width="8" fill="none" d="M259 236H468M284 259H457M278 288L570 266M299 233V286M425 233V286"/>
   <g transform="translate(363 304)"><use href="#wheel" class="turn"/></g>
   <path fill="#624135" d="M494 263Q467 250 464 311Q454 246 487 248L566 243L594 228L622 235L642 267L631 276L608 269L595 286L607 344H593L571 295L537 298L506 344H493L502 293L488 283Z"/>
   <path fill="#3d302e" d="M531 294L532 347H520L510 292ZM590 282L578 343H566L566 291Z"/>
   <path fill="#fff1cf" d="M605 234Q581 239 574 208Q585 225 609 224ZM616 233Q639 226 639 205Q651 231 616 239Z"/>
   <circle cx="619" cy="249" r="3" fill="#fcdd9e"/>
   <path fill="none" stroke="#d6a069" stroke-width="4" d="M633 256L619 272L603 244L589 237L566 289"/>
   <g class="silk"><path fill="#b52930" d="M601 237L618 242Q605 273 634 297Q651 295 662 329L635 318L618 321Q623 299 604 288Q589 277 601 237"/><path fill="none" stroke="#ffb871" stroke-width="6" d="M606 238Q593 268 619 289L638 305L645 320"/></g>
  </g>
  <g fill="white" class="flakes">${many(76,i=>`<circle cx="${i*107%920-45}" cy="${i*97%590-140}" r="${1+i%4*.52}"/>`)}</g>
 </g>
 <use href="#branch"/>
 <path fill="#132537" d="M0 310Q86 351 134 421Q376 495 672 407L800 357V460H0Z"/>
 </svg>`;
})();
