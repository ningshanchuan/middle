// Each numbered layer corresponds to one phrase in the translation desk.
(() => {
'use strict';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const use=(id,x,y,s=1,a=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
const layer=(i,inside)=>`<g class="layer" style="--i:${i}" data-layer="${i}">${inside}</g>`;
const defs=`<defs>
 <linearGradient id="blue" x2="0" y2="1"><stop stop-color="#162d50"/><stop offset=".32" stop-color="#597d9a"/><stop offset=".62" stop-color="#efb69c"/><stop offset="1" stop-color="#f9dfaf"/></linearGradient>
 <linearGradient id="rust" x2="0" y2="1"><stop stop-color="#79536a"/><stop offset=".38" stop-color="#ed8659"/><stop offset=".64" stop-color="#ffd58c"/><stop offset="1" stop-color="#ffeece"/></linearGradient>
 <linearGradient id="lake" x2=".12" y2="1"><stop stop-color="#ffdbb3"/><stop offset=".42" stop-color="#64929a"/><stop offset="1" stop-color="#15334b"/></linearGradient>
 <linearGradient id="frost" x2="0" y2="1"><stop stop-color="#f6eadb"/><stop offset="1" stop-color="#9fc6d6"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fff6cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff5da" stop-opacity="0"/></radialGradient>
 <g id="pine" fill="currentColor"><path d="M-3 1 0-94 3 0M0-113 -12-86 -4-88 -22-68 -9-70 -29-49 -8-54 -35-29 -17-35 -43-14 0-23 39-14 15-34 30-31 9-52 24-48 9-69 18-65 4-88 11-85Z"/></g>
 <g id="inn"><path fill="#162e3d" d="M-4 1V-62H134V0Z"/><path fill="#95534a" d="M-3-59H75V-5H-3Z"/><path fill="#304750" d="M74-55 103-96 134-54V-5H74Z"/>
 <path d="M-22-53Q-1-62 11-99H108L79-56Z" fill="#b38969"/>
 <path d="M-25-52Q5-68 9-102L108-103Q123-66 153-53L126-56 103-90 81-50Z" fill="#243445"/>
 <path d="M-21-60Q6-75 10-101H104L79-61Z" fill="#8f7062"/>
 ${many(20,i=>`<path stroke="#e9be89" stroke-width="2" opacity=".55" d="M${12+i*4.6}-98l-24 36"/>`)}
 <path d="M-7-57H79M1-54V0M69-55V0M35-54V0" stroke="#2b2c39" stroke-width="6"/>
 <path d="M9-43H27V-21H9ZM43-43H61V-21H43ZM91-44H116V-5H91Z" fill="#ffc16e"/>
 <path d="M18-44V-20M52-44V-20M102-44V-5M7-33H62M90-31H118" stroke="#82443a" stroke-width="2"/>
 <circle cx="51" cy="-31" r="52" fill="url(#halo)" opacity=".32"/></g>
 <g id="print" fill="#294154"><path d="M0-14Q11-15 9-5L6 6H-6Q-15-14 0-14M-6 9H6V15Q0 20-6 15Z"/></g>
 <g id="crow" fill="#301f32"><path d="M-19 9-10 1Q-1-9 4-7Q8-16 14-9L21-6 14-5Q10 6-5 5L-17 13Z"/><path d="M2 3V10M6 3L8 9" stroke="#301f32" stroke-width="2"/></g>
 <g id="horse" fill="#38283b"><path d="M-66-67Q-47-91-22-81Q4-74 25-81L47-99 58-104 69-114 68-100 81-94 93-69 84-63 68-78Q50-84 43-53L38-36 47-4 54 0H40L26-37 26-53 15-33 12-6 20 0H6L8-35 12-55Q-9-45-38-55L-49-34-42-6-34 0H-49L-59-35-54-53-72-33-79-6-71 0H-85L-80-36-68-54Q-76-70-82-33L-94-19Q-89-40-90-61Q-80-83-66-67Z"/>
 <path d="M28-80 46-98 64-104M-60-78Q-46-90-28-82" fill="none" stroke="#f6a273" stroke-width="3"/><path d="M72-91 57-82Q66-59 28-68" fill="none" stroke="#bc6253" stroke-width="3"/></g>
 </defs>`;
function landscape(dusk){
 const mist=dusk?'#ffe1ae':'#fbe7d6';
 return `<path fill="url(#${dusk?'rust':'blue'})" d="M0 0H800V500H0Z"/>
 ${dusk?'<circle cx="568" cy="176" r="56" fill="#ffdf98"/>':layer(2,'<circle cx="560" cy="107" r="112" fill="url(#halo)"/><circle cx="560" cy="107" r="44" fill="#fff8d8"/>')}
 ${dusk?'':many(22,i=>`<circle fill="#ffeacb" opacity=".66" cx="${i*139%800}" cy="${i*i*37%119}" r="${.6+i%3*.44}"/>`)}
 <path fill="${dusk?'#b66765':'#677d96'}" d="M0 163 115 66 148 98 162 96 276 178 352 129 380 148 396 140 523 216 692 101 761 158 800 142V310H0Z"/>
 <path fill="${mist}" opacity=".22" d="M115 66 58 143 104 110 118 116 130 93 162 119ZM352 129 319 174 359 155 380 158ZM692 101 633 182 680 147 708 161Z"/>
 <path fill="${dusk?'#865065':'#405f7b'}" d="M0 120Q118 144 165 195L191 189 308 241 370 222 400 223 460 194 522 229 600 202 666 170 700 175 800 115V327H0Z"/>
 <g fill="${mist}" opacity=".42" class="mist"><path d="M-60 199Q290 183 463 228Q184 205-60 223M360 172Q508 146 881 149L790 166ZM225 246Q524 204 835 220L850 274Z"/></g>
 <g color="${dusk?'#643d50':'#284b63'}"><path fill="currentColor" d="M0 200Q250 279 427 270Q674 212 800 197V313H0Z"/>
 ${many(52,i=>use('pine',i*16,215+57*Math.sin(i/52*Math.PI),.18+i*7%11*.022))}</g>
 <path d="M0 267H800V500H0Z" fill="url(#lake)"/>
 <g stroke="${mist}" stroke-width="2" opacity=".55">${many(60,i=>`<path d="M${(i*93)%800} ${269+i*i%219}h${8+i*7%55}"/>`)}</g>`;
}
const prints=many(7,i=>`<g class="footstep" style="--step:${6-i}">${use('print',376+i*i*3.5+(i%2?12:-11),315+i*12+i*i*2.65,.38+i*.16,i%2?-5:-28)}</g>`);
const morning=landscape(false)+`
 <path fill="#152e43" d="M0 250 175 280 272 280 316 287 406 291 433 306 405 315 267 318 194 341 0 368Z"/>
 <g color="#152e43">${[0,39,72,104,282,306].map((x,i)=>use('pine',x,290,[2.6,1.95,1.31,.85,.63,.45][i])).join('')}</g>
 ${layer(1,use('inn',132,282,1.04))}
 ${layer(0,'<g fill="none" stroke="#ffdc95" stroke-linecap="round" stroke-width="4" class="call"><path d="M103 231q15-15 30-2M90 219q25-26 52-3M78 206q36-35 74-6"/></g>')}
 <path fill="#112b40" d="M800 265 686 306 609 309 697 321 800 320ZM0 398 100 370 98 398 179 410 269 500H0Z"/>
 <g color="#143144">${[789,746,692,720].map((x,i)=>use('pine',x,310,[2.6,1.6,.95,.67][i])).join('')}</g>
 ${layer(4,'<path d="M331 300H408L739 500H114Z" fill="#7a6260"/><path d="M331 300 114 500H74L319 300M408 300 740 500H800L421 300" fill="#203344"/>')}
 ${layer(5,`<path d="M334 300H408L739 500H114Z" fill="url(#frost)"/>
 <g stroke="#425667" fill="none">${[304,310,318,329,345,368,399,441,494].map((y,i)=>`<path stroke-width="${i*.57+1}" d="M${332-(y-300)*1.08} ${y}l${76+(y-300)*2.74} 0"/>`).join('')}</g>
 <g stroke="white" stroke-width="1.6" opacity=".75">${many(37,i=>{const y=312+i*31%188;return `<path d="M${336-(y-300)*1.07+(i*i*39%(y-280))*2.3} ${y}l${8+i%6*4} -1"/>`})}</g>`)}
 ${layer(3,prints)}
 <g class="extra e0"><circle cx="117" cy="235" r="54" stroke="#ffdc95" stroke-width="4" stroke-dasharray="3 10" fill="none"/><path stroke="#ffdc95" stroke-width="3" stroke-dasharray="8 10" fill="none" d="M146 222Q261 124 374 232"/></g>
 <g class="extra e1" transform="translate(-47 0)"><g class="walker">
 <path fill="#16283b" d="M447 344 448 372H432L430 379H455L465 346 481 383 496 392 502 385 490 373 487 337"/>
 <path fill="#9b3c35" d="M456 244Q430 247 425 274L415 311 430 317 440 300 424 359Q461 345 498 359L486 299 498 316 511 310 497 265Q492 246 472 244Z"/>
 <path fill="#ea8255" d="M456 244 472 244 481 304 482 352 457 348Z"/>
 <path fill="#192b3c" d="M447 222H479L477 247 451 248ZM414 228 461 200 511 229Q464 243 414 228"/>
 <path fill="#d99959" d="M414 226 461 198 512 227 462 218Z"/>
 <path stroke="#402d30" stroke-width="5" d="M512 273 504 397"/>
 <path fill="#543533" d="M435 258 477 253 483 290 439 294Z"/><path d="M437 268 479 263" stroke="#da9954" stroke-width="4"/></g></g>
 <path fill="#0b2438" d="M0 500V354L31 435 20 379 48 430 90 389 59 448 94 437 69 473 136 452 84 500ZM800 500H721L766 458 719 419 765 443 731 376 782 430 800 340"/>
 <g stroke="#ffe9a9" stroke-width="2" class="shimmer"><path d="M214 459h26m-13-12v24M509 386h18m-9-9v18M367 339h12m-6-6v12"/></g>`;
const evening=landscape(true)+`
 <path d="M800 265 548 265 508 279 403 288 445 294 685 298 800 310" fill="#653b44"/>
 ${layer(5,use('inn',571,265,.57)+use('inn',669,271,.7))}
 ${layer(4,'<path d="M288 275Q388 267 503 315L689 436 217 426Z" fill="url(#lake)"/><path d="M339 316h77m-28 8h93m-161 12h86m32 9h45" stroke="#f6ce9d" stroke-width="3"/>')}
 ${layer(3,'<path fill="#402d43" d="M217 316Q353 228 516 305L505 327Q350 257 233 340Z"/><path d="M209 299Q349 212 522 289M253 274v32m46-51v33m54-40v30m60-30v36m60-18v35" stroke="#412b3e" stroke-width="6" fill="none"/>')}
 <path fill="#583344" d="M0 291 223 290 283 321 355 356 506 371 673 340 800 337V500H0Z"/>
 ${layer(6,'<path fill="#d28461" d="M243 301Q268 350 567 387Q739 407 800 466L800 500H346Q506 453 335 396Q187 352 243 301"/><path stroke="#f6ba80" fill="none" stroke-width="5" d="M484 496Q660 438 408 390"/>')}
 ${layer(1,'<path fill="#302437" d="M0 423V365L81 338 120 290 107 188 37 124 0 119V97L58 109 105 147 71 48 22 0H52L89 43 142 158 192 111 218 12 239 0 212 102 278 78 348 7 333 42 311 83 393 68 308 99 212 124 162 180 167 256 191 309 264 371 157 347 101 388 109 355Z"/><path stroke="#302437" fill="none" stroke-width="7" d="M154 201 231 171 317 177 367 153 402 118M267 171 291 145 330 139M81 73 174 39 194 0M159 39 175 11M216 99 183 48M316 177 393 171 438 156"/>')}
 ${layer(0,'<path d="M90 342Q204 276 143 233Q69 173 147 165Q263 158 235 93Q221 51 267 27M82 309Q176 198 81 151L26 130M196 117Q317 118 340 83L378 68" fill="none" stroke="#b56846" stroke-width="8"/><path d="M219 104Q243 228 204 219T215 163M335 90Q332 127 351 142" stroke="#533245" fill="none" stroke-width="4"/>')}
 ${layer(2,'<path class="landing" d="M197 22Q278 0 303 147M301 47Q387 9 368 119" fill="none" stroke="#ffebbb" stroke-width="4" stroke-dasharray="8 8"/><g class="birds">'+use('crow',304,164,1.25)+use('crow',369,137,1.06)+use('crow',247,98,.9)+'</g>')}
 ${layer(7,'<g stroke="#ffcf91" stroke-width="3" fill="none" opacity=".85"><path d="M776 146q-83-43-205-19t-113-9q7-16 26-3M727 151q-60-17-161-7M444 207q71 4 102-16"/></g><path fill="#ffd476" d="M527 156q-7 25-28 7M453 215q-18 19-34-3M419 240q14-15 33-5"/>')}
 ${layer(8,'<path class="extra trail" d="M456 437q8 11 16 0m14 8q8 11 16 0m18-9q8 11 16 0" stroke="#38283b" stroke-width="6" fill="none"/><g class="pony">'+use('horse',550,444,1.35)+'</g>')}
 <g class="extra e1"><path d="M329 288q77 2 91 23t62 27" fill="none" stroke="#ffffde" stroke-width="5" stroke-dasharray="14 8"/></g>
 <path d="M0 500V399L134 424 188 408 179 423 247 417 214 439 295 459 364 500" fill="#302336"/>`;
document.getElementById('painting').innerHTML=`<svg viewBox="0 0 800 500" aria-hidden="true">${defs}<g id="misty">${morning}</g><g id="ember" style="display:none">${evening}</g><g id="lens" visibility="hidden"><circle r="44" fill="none" stroke="#142538" stroke-width="7" opacity=".7"/><circle r="42" fill="#fff7ce" fill-opacity=".14" stroke="#fff5c2" stroke-width="4"/><circle r="49" fill="none" stroke="#ffe795" stroke-dasharray="5 9" stroke-width="3"/></g></svg>`;
const duck=`<g id="duck"><path fill="#204052" d="M-38-13Q-26 2 8 0Q30-1 28-20L37-23 28-26Q26-39 17-31L14-15Q0-23-18-13Z"/><path d="M-32 4H37M-18 10H26" stroke="#fff5ce" stroke-width="2"/></g>`;
document.getElementById('pond').innerHTML=`<svg viewBox="0 0 800 336" aria-hidden="true"><defs>${duck}</defs><path d="M0 0H800V336H0Z" fill="url(#lake)"/>
 <path fill="#245660" d="M0 0H800V85Q477 11 112 94Q-32 129 182 193L0 161ZM800 154Q478 129 357 212Q672 126 800 229"/>
 <path fill="#ffdb9d" d="M0 32Q504-56 800 78V0H0Z"/>
 <g id="waterfowl">${[ [250,140,.8],[345,109,.63],[510,265,1.43],[377,286,1.21],[717,123,.69],[570,110,.52],[101,239,1.1] ].map(d=>use('duck',...d)).join('')}
 <g stroke="#183a4a" fill="none" stroke-width="4">${[0,1,2,3].map(i=>`<path d="M${353+i*72} ${41-i%2*18}q24-2 32 12q10-15 34-16"/>`).join('')}</g></g>
 <g id="roadback"><path d="M0 0H800V336H0Z" fill="#678995"/><path d="M0 0H800L501 62 290 84 0 164" fill="#244356"/><path d="M0 336Q766 123 276 90Q795 105 462 336" fill="#f9c993"/>
 <g color="#183545">${[0,81,139,740,799].map((x,i)=>use('pine',x,265,3-i%3*.8)).join('')}</g>
 ${many(14,i=>`<path fill="#cd673c" transform="translate(${288+i*i*13%247} ${125+i*41%180}) rotate(${i*72})" d="M-25 0Q4 24 23 0Q0-20-25 0"/>`)}
 ${many(9,i=>`<g transform="translate(${619+i*41%171} ${159+i*63%179})">${many(5,j=>`<ellipse transform="rotate(${j*72})" cy="-12" rx="9" ry="15" fill="ivory"/>`)}<circle r="6" fill="#f9b448"/></g>`)}</g></svg>`;
})();
