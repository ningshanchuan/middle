/* Original object studies for the two chapters. The layers share a viewBox. */
(() => {
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const colors = {
    sky:['#13394c','#719b9b','#efd19a'], mist:['#2e565f','#193744','#0e2634'],
    leather:['#503130','#a15738','#c37843','#7b3e2c','#382a2b'],
    toe:['#bd7344','#86442d','#3a2625'], rubber:['#224445','#46716a','#23474a','#142e34'],
    room:['#311f26','#83462d','#e9a74c'], flame:['#fff9a5','#ff9f36','#d54724'],
    wood:['#e09445','#98502f','#402931'], sheet:['#fff4cd','#edd398','#b27d48'],
    letter:['#efe4c3','#c7ba9c','#877d6e'], glow:['#ffd388','#f69142','#843126']
  };
  const defs = `<defs>
    ${Object.entries(colors).map(([id,c])=>`<linearGradient id="${id}" x2="${['leather','rubber'].includes(id)?'100%':0}" y2="${['leather','rubber'].includes(id)?0:'100%'}">${c.map((v,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${v}"/>`).join('')}</linearGradient>`).join('')}
    <pattern id="hatch" patternUnits="userSpaceOnUse" width="5" height="5"><path d="M0 5L5 0" stroke="#160f1c" stroke-opacity=".16"/></pattern>
    <pattern id="weave" patternUnits="userSpaceOnUse" width="9" height="9"><path d="M2 0V9M7 0V9M0 4H9M0 8H9" stroke="#633d26" opacity=".36"/></pattern>
    <pattern id="rain" patternTransform="skewX(-16.65)" width="97" height="107" patternUnits="userSpaceOnUse">
      <path stroke="#dbf4e8" stroke-width="1.3" opacity=".36" d="M12 0v26M69 12v16M46 33v36M80 65v27M19 70v9"/>
    </pattern>
    <path id="pine" d="M0 0l-8 33 4-2-12 24 7-4-11 23 9-4-14 27 20-6-2 17H5L3 91l21 6-14-24 9 4-11-24 6 3-9-24 4 3Z"/>
    <g id="paper"><path d="M0 0H238V270H0Z" fill="url(#sheet)" stroke="#603821" stroke-width="2"/>
      ${repeat(12,i=>`<path d="M26 ${32+i*18}q23 -4 42 0t50 0t44 0h${i%3?46:19}" fill="none" stroke="#955840" stroke-dasharray="12 2 3 2 8 3" stroke-width="3" opacity=".57"/>`)}
    </g>
    <g id="pencil"><path d="M0 0L32 -10H231V10H32Z" fill="#f3c278" stroke="#592f1f" stroke-width="2"/>
      <path d="M32 -10H220V10H32Z" fill="#ac3820"/><path d="M32 -10H218V-5H32Z" fill="#ff8651"/>
      <path d="M35 6H220V10H32Z" fill="#691e21"/><path d="M0 0L13 -4V4Z" fill="#1f2229"/>
      <path d="M210 -10v20m7-20v20" stroke="#eeb65d" stroke-width="4"/>
    </g>
  </defs>`;
  const outside = `<path fill="url(#sky)" d="M0 0H660V390H0Z"/>
    <circle cx="484" cy="128" r="75" fill="#ffe8ad" opacity=".18"/><circle cx="484" cy="128" r="58" fill="#ffe6ad" opacity=".68"/>
    <path fill="#385f65" d="M0 107L89 141 165 121 232 174 334 148 430 169 596 118 660 146V292H0Z"/>
    ${repeat(2,k=>`<g fill="${k?'#193e48':'#42656a'}">${repeat(28,i=>`<use href="#pine" transform="translate(${26*i-9} ${(k?139:110)+37*Math.sin(i*4.6)+40*Math.sin(i*.16)}) scale(${1+((i*7)%9)/10})"/>`)}</g>`)}
    <path d="M0 235Q160 207 317 236T660 223V390H0Z" fill="url(#mist)"/>
    <g stroke="#182e38" fill="none">${repeat(4,i=>`<path d="M${42+43*i} ${51+41*i}l-6 ${227-52*i}m${-33+i*5} -${207-47*i}h${68-i*11}" stroke-width="${9-i*2}"/>`)}
    <path d="M0 25Q20 66 42 70Q70 109 85 106Q99 135 128 142L171 178L224 209" stroke-width="2"/></g>
    <path d="M-20 375L221 226 236 226 67 390H0" fill="#112838"/>
    ${repeat(11,i=>`<path d="M${211-i*i*2.6} ${228+i*i*1.42}l${24+i*i*.88} 2" stroke="#99795c" stroke-width="${2+i*.75}"/>`)}
    <path d="M-10 364L221 228M70 400L234 227" stroke="#94bdba" stroke-width="4"/>
    ${repeat(32,i=>`<ellipse cx="${i*173%670}" cy="${254+i*71%136}" rx="${9+i%6*4}" ry="${1.6+i%3}" fill="none" stroke="#a3d1c9" opacity=".32"/>`)}
    <rect class="rainfall" x="-1" y="-108" width="698" height="501" fill="url(#rain)"/>`;
  const room = `<rect width="660" height="390" fill="url(#room)"/>
    ${repeat(11,i=>`<path d="M${i*65} 0v260" stroke="#251925" stroke-width="4" opacity=".55"/>`)}
    <path fill="#46252a" d="M433 0H534V133H433Z"/>
    <path fill="#291d26" stroke="#b16b40" stroke-width="5" d="M349 73H624V262H349ZM330 52H641V76H330Z"/>
    <path fill="url(#glow)" stroke="#744032" stroke-width="9" d="M387 233V161C387 69 584 69 584 161V233Z"/>
    <g class="flames"><path fill="url(#flame)" d="M391 232Q386 192 424 153Q414 187 449 183Q435 154 489 113Q473 161 505 169L533 132Q525 168 553 177L568 162L578 232Z"/>
    <path fill="#fff5a4" d="M446 225L473 163Q485 201 507 198L530 172L549 226"/></g>
    <path stroke="#492327" stroke-width="8" d="M387 205H587M392 225H582M427 185v54m64-54v54m59-54v54"/>
    <path d="M0 245H660V390H0Z" fill="url(#wood)"/>
    ${repeat(18,i=>`<path d="M${i*121%290-140} ${251+i*8}q107 -3 216 0t216 0h280" stroke="#54232a" opacity=".45" stroke-width="${i%5?1:3}" fill="none"/>`)}
    ${repeat(22,i=>`<circle cx="${i*157%640}" cy="${i*31%215}" r="${i%3+1}" fill="#ffe48a" opacity=".64"/>`)}`;
  const boot = `<ellipse cx="343" cy="335" rx="196" ry="24" fill="#061a24" opacity=".65"/>
    <g transform="rotate(-8 310 188)" stroke-linejoin="round">
    <path d="M213 77Q190 40 205 25L224 23L236 66" fill="#8f4931" stroke="#392327" stroke-width="6"/>
    <path d="M202 48Q281 75 354 43L348 147L360 167L355 185Q388 220 460 227Q504 235 503 276Q487 302 380 286L342 273L330 280L315 266L267 270L254 264L207 267Q185 242 203 204L190 189L200 149Z" fill="url(#leather)" stroke="#291e26" stroke-width="5"/>
    <path d="M203 49Q292 19 354 43Q301 73 203 49" fill="#2d2327" stroke="#e79554" stroke-width="4"/>
    <path d="M201 63Q274 87 351 59L348 78Q281 101 201 79Z" fill="#733b2b"/>
    <path d="M200 68Q275 94 348 66M210 97L214 167M223 97L225 163M241 245Q264 211 233 203" fill="none" stroke="#e5a15e" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="M308 77Q300 144 327 182L304 173Q324 203 347 205L319 242L367 245L406 221L356 188L344 153L349 67Z" fill="#4b2b29" opacity=".72"/>
    <path d="M211 148L301 165L224 160L265 175L199 168M231 185L317 188L249 193L294 204L201 191M333 238L362 211L351 232L388 223L368 249" fill="#592e29"/>
    <path d="M200 192L261 204L279 252L361 249L399 228Q420 213 468 233Q505 243 502 276L451 287L399 286L307 267L201 265Z" fill="url(#toe)" stroke="#4e2b29" stroke-width="3"/>
    <path d="M207 201L253 211L274 259L360 255L408 230M213 252L240 244M409 244Q451 230 479 249" fill="none" stroke="#edaf69" stroke-width="3" stroke-dasharray="6 4"/>
    <path d="M251 84L264 144L250 133M270 105L273 151L288 154M387 264L446 245L427 257M297 207L276 222" fill="#f2b973" opacity=".45"/>
    <path d="M201 204L230 230L316 258L487 266L499 277L434 290L393 284L350 276L322 281L290 267L204 267Z" fill="url(#hatch)"/>
    <path d="M208 265l9 16 9-11 15 9 32-10 24 8 10-6 21 14 11-7 34 12 19-4 34 10 27-8 17 6 27-12" stroke="#201a21" stroke-width="7" fill="none"/>
    <path d="M231 269l-3 23m54-24 14 28m116-5q10 37 25 0m22-2 9 20" stroke="#f9be6e" stroke-width="2" fill="none"/>
    </g>
    <path d="M186 308Q257 294 328 312T511 307L503 328Q435 353 313 334L283 330L273 341H186Z" fill="#362a28" stroke="#1a2227" stroke-width="5"/>
    <path d="M186 310Q257 296 328 314T511 309" fill="none" stroke="#c18850" stroke-width="4" stroke-dasharray="7 3"/>
    <path d="M119 342L209 338M388 356H503M275 359L350 356" stroke="#8db1a9" stroke-width="3"/>`;
  const gifts = `<ellipse cx="327" cy="319" rx="242" ry="30" fill="#4a2624" opacity=".77"/>
    <g transform="translate(-38 8)">
      <path d="M221 70Q294 42 345 70L344 175Q357 216 419 223Q505 225 503 290Q476 324 339 298L222 300Q195 278 213 208Z" fill="url(#rubber)" stroke="#132934" stroke-width="6"/>
      <ellipse cx="283" cy="72" rx="65" ry="17" fill="#101f29" stroke="#a2a06c" stroke-width="5"/>
      <path d="M221 93Q279 115 345 92M213 222Q241 253 300 225L326 214Q344 245 405 244Q433 244 450 229" fill="none" stroke="#82926b" stroke-width="4"/>
      <path d="M239 111L235 212L251 193L259 116M272 124L281 128L269 174M360 266Q396 251 446 252L408 262" fill="#9dc4a1" opacity=".55"/>
      <path d="M210 281Q247 289 300 282Q424 306 503 277V302Q464 329 303 305L295 316H219Z" fill="#18272c" stroke="#152027" stroke-width="5"/>
      <path d="M218 293H304Q452 314 498 290" fill="none" stroke="#b5965f" stroke-width="3"/>
    </g>
    <g transform="translate(352 274) rotate(-7)">
      <path id="cloth" d="M0 0L101 -34L220 -11L218 59L108 88L-3 61Z" stroke="#713e23" stroke-width="3" fill="url(#sheet)"/>
      <path d="M1 0L121 24L219 -11M0 29L118 53L218 19M-1 50L117 75L215 40M121 24L106 88" fill="none" stroke="#865430" stroke-width="5"/>
      <path d="M0 0L101 -34L220 -11L218 59L108 88L-3 61Z" fill="url(#weave)"/>
      ${repeat(24,i=>`<path d="M${2+i*4.4} ${56+i}l-6 ${9+i%5}" stroke="#ecba76" stroke-width="3"/>`)}
    </g>`;
  const lost = `<g transform="translate(120 127) rotate(-9 200 100)">
      <rect x="4" y="12" width="414" height="223" rx="6" fill="#0a2230" opacity=".65"/>
      <path d="M0 0H410V215H0Z" fill="url(#letter)" stroke="#29212a" stroke-width="5"/>
      <path d="M0 215L204 65L410 215" fill="#e3d6b5" stroke="#706555" stroke-width="3"/>
      <path d="M0 0L189 136Q206 148 222 136L410 0Z" fill="#f1e5bf" stroke="#9b7d58" stroke-width="4"/>
      <circle cx="203" cy="132" r="24" fill="#b9472c" stroke="#923a26" stroke-width="5"/>
      <circle cx="203" cy="132" r="15" fill="none" stroke="#ec8750" stroke-width="3"/>
    </g>
    <path d="M0 262Q100 89 289 65Q506 32 622 175" fill="none" stroke="#ffe7a9" stroke-width="4" stroke-dasharray="10 10"/>
    <circle cx="301" cy="63" r="8" fill="#ffda85"/>`;
  const rewrite = `<g transform="translate(116 61) rotate(-7 130 130)">
    <use href="#paper" x="-10" y="18"/><use href="#paper" x="-7" y="12"/><use href="#paper" x="-3" y="6"/><use href="#paper"/>
    </g>
    <g transform="translate(301 63) rotate(10 130 134)">
      <use href="#paper" y="11"/><path d="M0 0H238V270H0Z" fill="#fff0c5" stroke="#885c32" stroke-width="2"/>
      ${repeat(7,i=>`<path d="M22 ${46+i*18}h${i===6?92:190}" stroke="#4b4940" stroke-width="3" stroke-dasharray="5 3 12 2 9 2" opacity=".8"/>`)}
      <path d="M22 80L219 87M18 88L199 80M83 128Q116 114 178 127" fill="none" stroke="#b23e2e" stroke-width="3"/>
      <path d="M194 270Q203 245 238 229L238 270" fill="#bb834f"/>
    </g>
    <use href="#pencil" transform="translate(400 258) rotate(-34)"/>`;
  document.getElementById('art').innerHTML = `<svg width="0" height="0" aria-hidden="true">${defs}</svg>` +
    [outside+boot,room+gifts,outside+lost,room+rewrite].map((s,i)=>`<svg class="scene ${i%2?'lit':''}" viewBox="0 0 660 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${s}<rect width="660" height="390" fill="url(#hatch)" opacity=".38"/>
    </svg>`).join('');
})();
