// Original cut-paper harbor. Static stars and water highlights are built once.
(() => {
  const host = document.getElementById('harbor');
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const houses = (x,y,n,scale) => `<g transform="translate(${x} ${y}) scale(${scale})">` +
    repeat(n,i=>`<use href="#house" x="${i*69}" y="${[3,-14,9,-5,3][i%5]}"/>`) + '</g>';
  host.innerHTML = `<svg viewBox="0 0 760 490" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1">
      <stop stop-color="#10203f"/><stop offset=".46" stop-color="#245579"/>
      <stop offset=".79" stop-color="#a88894"/><stop offset="1" stop-color="#ffbf83"/>
    </linearGradient>
    <linearGradient id="water" x2=".12" y2="1">
      <stop stop-color="#608699"/><stop offset=".36" stop-color="#275474"/><stop offset="1" stop-color="#0a203c"/>
    </linearGradient>
    <linearGradient id="silk" x2=".7" y2="1">
      <stop stop-color="#fffbc0"/><stop offset=".46" stop-color="#ffce47"/><stop offset="1" stop-color="#ef8326"/>
    </linearGradient>
    <radialGradient id="glow"><stop stop-color="#fff9bc" stop-opacity=".55"/><stop offset="1" stop-color="#ffc26a" stop-opacity="0"/></radialGradient>
    <g id="house">
      <path fill="#253851" d="M0 0H68V65H0Z"/><path fill="#36516a" d="M42 0h26v65H42z"/>
      <path fill="#142944" d="M-7 1Q9 0 17-19H58Q64-3 76 1L68 6H0Z"/>
      <path fill="none" stroke="#7096a0" stroke-width="2" d="M-7 1Q9 0 17-19H58"/>
      <path fill="#f6b363" d="M9 17h7v13H9zm11 0h6v13h-6zm29 17h9v15h-9z"/>
    </g>
    <g id="lamp">
      <circle r="36" fill="url(#glow)"/><path stroke="#ecb56e" d="M0-32V18"/>
      <ellipse rx="9" ry="12" fill="#ed7842"/><ellipse rx="5" ry="11" fill="#ffcc69"/><rect x="-4" y="-13" width="8" height="3" fill="#653247"/>
    </g>
    <g id="reed"><path d="M0 0Q-8-39-30-51Q-7-45 0-13Q-2-55 9-80Q5-44 4-15Q16-42 32-44Q12-30 10 0Z" fill="#091931"/></g>
  </defs>
  <path fill="url(#dusk)" d="M0 0H760V330H0Z"/>
  <g fill="#ffeecc">${repeat(60,i=>`<circle cx="${i*173%760}" cy="${(i*i*23+31*i+9)%182}" r="${i%5===0?1.7:.9}" opacity="${.3+i%7/11}"/>`)}</g>
  <circle cx="507" cy="110" r="131" fill="url(#glow)"/>
  <circle cx="507" cy="110" r="49" fill="#ffefbb"/>
  <g fill="#faeaca" opacity=".29"><path d="M325 122h216l-60-4-61-1-16-5-38 7zM476 137h159l-32-4-52-2zM28 83h133l-37-6-38 2z"/></g>
  <path fill="#4b657c" d="M0 181L65 156 161 194 247 161 263 165 321 138 425 213 485 184 549 207 662 145 680 153 724 126 760 150V301H0Z"/>
  <path fill="#344f6b" d="M0 141L106 211 201 184 346 239 438 201 528 236 574 195 619 211 713 164 760 187V320H0Z"/>
  <path fill="#24445e" d="M0 198Q70 160 234 244T540 251Q676 191 760 223V320H0Z"/>
  ${houses(0,277,18,.66)}
  <path fill="url(#water)" d="M0 306H760V490H0Z"/>
  <g fill="none" stroke-linecap="round">
  ${repeat(68,i=>`<path d="M${i*187%760} ${310+(i*29)%175}h${15+i*13%72}" stroke="#a1e0da" stroke-width="${1+i%3}" opacity="${.09+i%4*.055}"/>`)}
  <g id="reflection" stroke="#ffda92">
  ${repeat(23,i=>`<path d="M${481-i+Math.sin(i*3)*17} ${312+i*7}h${43+i*1.55+Math.cos(i*7)*20}" stroke-width="${1+i%4}" opacity="${.64-i*.021}"/>`)}
  </g></g>
  <path fill="#132c48" d="M185 318Q334 194 480 318L439 318Q342 228 233 318Z"/>
  <path d="M185 305Q334 184 480 305" stroke="#132c48" fill="none" stroke-width="16" stroke-dasharray="3 17"/>
  <path d="M185 297Q334 177 480 297" stroke="#172941" fill="none" stroke-width="3"/>
  ${houses(-27,262,4,1.24)}
  <path fill="#0e2038" d="M0 324L275 325 245 363H0Z"/>
  <g transform="translate(160 147)">
    <path fill="#203f59" d="M-59-40H59V183H-59Z"/><path fill="#102941" d="M-67-43H-43V182H-67ZM43-43h24v226H43Z"/>
    <path fill="#15273d" d="M-95-58Q-45-48-23-97H23Q45-48 95-58L68-37H-68Z"/>
    <path stroke="#84909a" stroke-width="3" fill="none" d="M-95-58Q-45-48-23-97H23Q45-48 95-58"/>
    <path fill="#e4aa62" d="M-4-98L0-126 4-98Z"/>
    <path fill="#0b1c32" d="M-73 51H73V62H-73ZM-52 170H52V183H-52Z"/>
    <path fill="#f9af55" d="M-28 126V93a28 28 0 0 1 56 0V126Z"/>
    <path d="M-14 77v49M0 66v60M14 77v49M-28 96H28" stroke="#17304a" stroke-width="4"/>
    <use href="#lamp" x="-54" y="92"/><use href="#lamp" x="54" y="92"/>
    <circle r="85" fill="url(#glow)"/><circle r="43" fill="#132840" stroke="#e7a65f" stroke-width="3"/>
    <circle r="37" fill="#ffebac"/>
    <g stroke="#633c35" stroke-width="2.7">${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0-34V-28"/>`)}</g>
    <g stroke="#31263a" stroke-linecap="round"><path d="M0 0V21" stroke-width="5"/><path id="minute" d="M0 3V-29" stroke-width="3.8"/></g>
    <circle r="4" fill="#a04d35"/>
    <g fill="none" stroke="#ffe299" id="waves">${repeat(3,()=>'<circle r="1"/>')}</g>
  </g>
  <g id="ferry">
    <path d="M-100 4H84M-78 12H62M-42 20H30" stroke-width="3" stroke="#a4dbd8" opacity=".55"/>
    <path d="M-97-21Q-63-9 89-17L69 1H-67Z" fill="#111f36"/>
    <path d="M-29-18V-55H59V-18Z" fill="#f7b369"/>
    <path d="M-28-18V-55M-7-18V-55M15-18V-55M36-18V-55M57-18V-55" stroke="#472e3a" stroke-width="5"/>
    <path d="M-45-52Q-32-77 19-70Q52-70 76-52Z" fill="#15243c"/>
    <use href="#lamp" transform="translate(-74 -37) scale(.65)"/>
    <g fill="#101f37"><circle cx="-52" cy="-44" r="7"/><path d="M-63-15L-59-37H-47L-40-15Z"/>
      <g id="arm">
        <path d="M-50-32l12-5 9-12" stroke="#e57046" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="-28" cy="-51" r="4" fill="#ffda98"/>
      </g></g>
  </g>
  <g fill="#101f35">
    <path d="M423 407L760 375V490H638Z"/><path d="M423 407L649 490H595L423 424Z" fill="#0a182e"/>
    <path d="M453 416v55h15v-51M547 457v33h17v-33M431 408v-36h13v35M724 388v-52h14v52"/>
    <path d="M424 407L760 375M464 421L760 393M510 438L760 420M566 460L760 451" stroke="#906353" stroke-width="2"/>
    <path d="M602 405l-2-49h23l6 48h-9l-10-38 2 39Z"/>
    <circle cx="610" cy="289" r="16"/><circle cx="624" cy="282" r="9"/>
    <path d="M594 310Q606 298 622 308L643 369Q625 383 578 372Z" fill="#bb4945"/>
    <path d="M601 309L589 341 568 326" stroke="#993745" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M597 302Q619 310 653 294Q644 306 673 312Q650 322 618 308L596 309Z" fill="#ffad59"/>
    <path id="shaft" d="M566 328L589 257" stroke="#ffc465" stroke-width="4"/>
    <g id="umbrella">
      <ellipse cy="-15" rx="115" ry="84" fill="url(#glow)" opacity=".55"/>
      <path d="M-86 6Q-65-45 0-48Q67-42 86 6Q54-5 40 9Q14-1 0 10Q-21-1-39 8Q-58-6-86 6Z" fill="url(#silk)"/>
      <path d="M-39 7Q-35-29 0-48Q36-27 40 8M0 9V-54" stroke="#db802a" stroke-width="2" fill="none"/>
    </g>
    <use href="#reed" x="29" y="482"/><use href="#reed" x="89" y="516"/><use href="#reed" x="737" y="502"/>
  </g>
  </svg>`;
})();
