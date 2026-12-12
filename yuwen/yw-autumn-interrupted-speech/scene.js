// Original paper-cut illustration. The body, forearm and head have separate pivots.
(() => {
  const art = document.getElementById('art');
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const spray = (x,y,s,r) => '<use href="#spray" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"/>';
  const falling = repeat(14,i => `<g transform="translate(${70+i*47} -30)">
    <g class="drift" style="--delay:-${(i*5.47)%10}s;--speed:${9+i%5}s">
    <use href="#leaf" transform="scale(${.48+i%4*.19}) rotate(${i*76})" fill="${['#b64b25','#dd7b27','#ffbb33'][i%3]}"/></g></g>`);
  art.innerHTML = `<svg viewBox="0 0 760 448" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#7f9e94"/><stop offset=".34" stop-color="#f3ce8a"/><stop offset=".68" stop-color="#ffdc94"/><stop offset="1" stop-color="#dc7645"/>
    </linearGradient>
    <radialGradient id="haze"><stop stop-color="#fffbe2"/><stop offset="1" stop-color="#ffe69e" stop-opacity="0"/></radialGradient>
    <linearGradient id="coat"><stop stop-color="#173039"/><stop offset=".76" stop-color="#34494a"/><stop offset="1" stop-color="#996345"/></linearGradient>
    <linearGradient id="hair"><stop stop-color="#1a2d30"/><stop offset=".82" stop-color="#49392e"/><stop offset="1" stop-color="#ab6032"/></linearGradient>
    <linearGradient id="wall"><stop stop-color="#172e32"/><stop offset=".45" stop-color="#754638"/><stop offset="1" stop-color="#152d32"/></linearGradient>
    <g id="leaf">
      <path d="M0 0Q-10-5-8-14C-6-23 2-23 4-31Q5-25 11-21Q18-9 0 0Z"/>
      <path d="M-3 5L5-25M0-4L-5-14M1-8L11-15" stroke="#783b21" stroke-width="1" opacity=".63" fill="none"/>
    </g>
    <g id="spray">
      <path d="M0 0Q24-16 63-14L101-27M32-12L58 5M70-17L82-3" stroke="#765033" stroke-width="2" fill="none"/>
      ${repeat(13,i=>`<use href="#leaf" transform="translate(${15+i*7} ${-6-i*1.6+(i%2)*6}) rotate(${i%2?138+i%3*10:24+i%5*12}) scale(${.54+i%5*.12})" fill="${['#d66125','#ffa51a','#ffca34','#e88927','#ffdc67'][i%5]}"/>`)}
    </g>
    <g id="grove">${repeat(21,i=>`<circle cx="${i*39}" cy="${278+23*Math.cos(i*18)}" r="${32+i%5*6}" fill="${['#c15d2a','#eba436','#e08134','#9e542c'][i%4]}"/>`)}</g>
  </defs>
  <path fill="url(#sky)" d="M0 0H760V448H0z"/>
  <circle cx="435" cy="150" r="209" fill="url(#haze)"/>
  <circle cx="435" cy="150" r="56" fill="#fffce1"/>
  <path fill="#ffebbb" opacity=".69" d="M279 143l278-6-44 4 68 2-162 3zm-233 39 177-8 160 7-115-1zm370-16 110-5 163 6-70 3z"/>
  <path fill="#be8e5e" opacity=".52" d="M0 188Q42 152 84 178T157 184L232 154 330 207 372 215 462 186 503 201 588 156 760 192V330H0Z"/>
  <path fill="#987351" opacity=".54" d="M0 211L102 180 169 204 216 188 256 207 339 223 450 208 524 226 697 176 760 209V345H0Z"/>
  <g stroke="#71492e" stroke-width="2" fill="none"><path d="M344 96q10 0 14 7 3-10 14-11m-36 26q7 0 10 4 1-6 8-7m131-45q7 0 12 5 1-7 13-10"/></g>
  <use href="#grove" opacity=".52"/>
  <path fill="#874632" d="M0 320V253L115 225 172 241V259H265V288H435V263H608V314Z"/>
  <path fill="#644337" d="M345 266Q394 270 432 239H572Q590 254 633 259L586 273H401Z"/>
  <path d="M368 264Q402 262 432 239H570" stroke="#ffcc70" fill="none" stroke-width="3"/>
  <use href="#grove" y="70"/>
  <g fill="#583c30">
    <path d="M65 355Q128 233 147 134Q220 102 258 46L313 0H300L250 37Q202 92 155 99Q179 48 178 0H143Q154 35 130 99L89 48 53 7 49 11 86 66 121 123Q97 196 42 236L0 244V268L57 251Z"/>
    <path d="M142 165Q194 142 261 147L305 134 263 151 201 155 136 184M643 0L601 35 518 60 496 60 549 56 612 41 686 10Z"/>
  </g>
  ${[[95,96,1,-73],[139,121,.92,-31],[171,93,1.19,-9],[246,55,.84,28],[240,43,.99,-15],[180,146,.9,23],[92,58,1.1,172],[92,75,1.5,92],[121,13,1.32,25],[206,9,1.4,28],[304,2,.69,33],[598,37,1.02,178],[640,19,1.1,137],[594,30,.74,116],[688,52,1.15,143],[755,120,.91,169],[99,211,.77,158]].map(a=>spray(...a)).join('')}
  ${falling}
  <g fill="url(#wall)"><path d="M0 0H760V16H0ZM0 361H760V448H0Z"/><path d="M0 0H42V374H0ZM718 0H760V377H718ZM197 0H211V367H197ZM523 0H536V367H523Z"/></g>
  <path d="M40 14H721V362H40ZM205 14V361M530 14V361M40 70H720" stroke="#493b32" stroke-width="8" fill="none"/>
  <path d="M45 20V359H715M213 20V357M538 20V361M44 76H714" stroke="#ffbe6c" stroke-width="2" fill="none"/>
  <path fill="#122e33" d="M757 0H652Q731 117 674 254L701 260Q668 323 663 403H760Z"/>
  <path fill="#294346" d="M670 0Q728 110 688 249Q738 130 697 0M687 270L675 397 708 349Z"/>
  <path d="M674 248L710 255 707 266 673 257Z" fill="#bd7545"/>
  <path d="M0 391L760 385V448H0Z" fill="#152e32"/>
  <g id="mother">
    <path fill="url(#coat)" d="M143 480L174 291Q171 255 181 214Q186 163 220 155L257 151L283 180Q310 194 314 244L307 295 365 334 386 480Z"/>
    <path fill="#1c3034" d="M170 304L215 248 246 278 303 303 343 325 299 345 170 333Z"/>
    <g id="head">
      <path fill="url(#hair)" stroke="#ffc566" stroke-width="2" d="M214 154L221 132C207 107 208 78 238 64Q295 48 302 96L301 104 311 118Q312 120 304 122L301 129 297 131 299 135Q297 147 292 148L270 144 265 172Z"/>
      <path fill="#203235" d="M219 150Q219 137 205 127Q186 114 197 87Q212 48 247 50Q287 48 300 81Q279 81 263 105L254 119 247 112Q233 113 244 131Z"/>
      <path fill="#1c3033" d="M206 104C161 72 153 155 202 137Q214 134 206 104Z"/>
      <path d="M203 99Q232 44 281 69M199 112Q246 106 264 80M180 121Q181 103 195 107M208 118Q228 111 237 103" fill="none" stroke="#8c6b4d" stroke-width="2"/>
      <path d="M283 102L296 106 292 108Z" fill="#f0ad5b"/>
    </g>
    <path d="M208 151L221 139 265 165 279 157 281 177 257 199Z" fill="#a95739"/>
    <path d="M214 153L263 182 278 167M302 221L306 277" fill="none" stroke="#e4ac67" stroke-width="3"/>
    <path fill="#345151" d="M207 180Q177 189 194 236L233 302 272 269 254 206Q242 174 207 180Z"/>
    <g id="hand">
      <path fill="#865134" stroke="#ffc06a" stroke-width="1.8" d="M327 267L365 249Q373 241 378 222Q383 218 385 224L384 237 410 217Q416 215 414 221L404 233 425 224Q431 225 427 230L414 240 425 237Q428 241 416 250L397 264Q389 269 372 269L340 286Z"/>
      <path fill="#294647" d="M239 272Q251 260 284 265L351 249 365 286 269 315Q245 320 231 297Z"/>
      <path d="M338 254L351 289M258 269L342 250" fill="none" stroke="#bd8050" stroke-width="3"/>
    </g>
  </g>
  <g id="son">
    <path d="M422 448L418 360Q422 337 499 337L524 279Q523 246 559 234L602 235Q652 249 635 340L642 448Z" fill="#192f32"/>
    <path d="M559 249L554 231 529 233Q519 232 518 215L511 211 515 207 505 204 516 185Q513 142 556 140Q628 138 608 207L597 238 605 256Z" fill="#463932" stroke="#ffd282" stroke-width="2"/>
    <path d="M511 182Q495 159 517 139L506 140Q521 120 556 126Q624 117 622 171L628 162 617 193 599 229 582 211Q592 187 573 190L564 199 555 170 531 184 535 172Z" fill="#142c30"/>
    <path d="M510 156Q527 128 568 130" stroke="#b78146" stroke-width="2" fill="none"/>
    <path d="M552 239L595 223 622 247Q648 270 639 326L618 371 525 331Z" fill="#2a4244"/>
    <path d="M582 251Q547 240 538 288L519 324 450 316 440 343Q518 375 554 357L607 279Z" fill="#364c4b"/>
    <path fill="#493a33" d="M449 321L414 318 392 330 410 328 396 338 418 334 446 341Z"/>
    <g stroke="#0d2428" fill="none">
      <path d="M453 357H634L656 285H677" stroke-width="12"/><circle cx="589" cy="458" r="99" stroke-width="13"/>
      <circle cx="589" cy="458" r="85" stroke="#9e7550" stroke-width="3"/>
      ${repeat(10,i=>`<path d="M589 458v-98" transform="rotate(${i*18-90} 589 458)" stroke-width="3"/>`)}
    </g>
  </g>
  <path fill="#10262b" d="M0 387H203V407H163V448H0Z"/>
  <path d="M0 385H205" stroke="#d69350" stroke-width="4"/>
  <path fill="#82533a" d="M8 366L144 359V377L8 383Z"/>
  <path d="M16 372L142 366" stroke="#d8ac72" stroke-width="7"/>
  <path d="M53 306H111V355L54 358Z" fill="#385153"/><path d="M108 314Q143 309 121 337L110 341" fill="none" stroke="#395051" stroke-width="7"/>
  <path stroke="#edb460" stroke-width="4" d="M50 306H113M55 309V352"/>
  </svg>`;

  // Three layered chrysanthemum heads with curved petals.
  const bloom = (x,y,r,tones) => `<g transform="translate(${x} ${y}) scale(${r})"><g class="bloom">
    ${tones.map((tone,k)=>repeat(24,i=>`<path d="M0 0Q-14-38-4-66Q7-75 7-54Q13-21 0 0" fill="${tone}" stroke="#643c2c" stroke-opacity=".17" transform="rotate(${i*15+7*k}) scale(${1-k*.21+Math.cos(i*7)*.057})"/>`)).join('')}
    <circle r="8" fill="#cd7529"/></g></g>`;
  document.getElementById('flowers').innerHTML = `<svg viewBox="0 0 480 174"><path d="M87 99Q128 130 143 178M249 71L232 176M383 108L348 179" stroke="#698375" stroke-width="5" fill="none"/>
  <path d="M228 171Q175 169 152 106Q209 109 228 171M350 173Q276 166 275 116Q324 112 350 173" fill="#688271"/>
  ${bloom(96,89,.87,['#d88921','#ffb22d','#ffda67','#f49b23'])}
  ${bloom(239,76,.84,['#b3b99b','#efe5c4','#fffef0','#f6dfa5'])}
  ${bloom(384,90,.93,['#913651','#c7536a','#ed8993','#b43659'])}</svg>`;
})();
