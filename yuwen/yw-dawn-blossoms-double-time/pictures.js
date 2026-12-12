// The three paper landscapes share a horizon and a change of light.
(() => {
const many = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('');
const use = (id,x,y,s=1,r=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
const waves = many(58,i=>`<path d="M${(i*263)%1160} ${238+(i*41)%123}h${9+(i*23)%77}l12 2" opacity="${0.15+i%6*.085}"/>`);
const twigs = many(11,i=>`<g transform="translate(${i*14} ${-57+Math.cos(i*4)*37}) rotate(${i*2})">
<path d="M0 0Q-3 80 20 155" stroke="#173a40" stroke-width="2" fill="none"/>
${many(6,j=>`<path transform="translate(${j*j*.6} ${j*23}) scale(${j%2?1:-1} 1)" d="M0 0Q-19 20 -5 44Q-12 29 0 0"/>`)}</g>`);
const defs=`<defs>
<linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#61a5aa"/><stop offset=".43" stop-color="#ffe3a8"/><stop offset=".8" stop-color="#ee9270"/></linearGradient>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="#87c7b7"/><stop offset="1" stop-color="#175465"/></linearGradient>
<linearGradient id="shadow" x2=".35" y2="1"><stop stop-color="#123441"/><stop offset="1" stop-color="#1c4658"/></linearGradient>
<linearGradient id="paper"><stop stop-color="#ffd689"/><stop offset=".4" stop-color="#fff5c8"/><stop offset=".5" stop-color="#e5ae69"/><stop offset=".55" stop-color="#fff1bd"/><stop offset="1" stop-color="#ffda81"/></linearGradient>
<radialGradient id="light"><stop stop-color="#fff8c7" stop-opacity=".94"/><stop offset="1" stop-color="#ffe2a5" stop-opacity="0"/></radialGradient>
<pattern id="lattice" width="17" height="17" patternUnits="userSpaceOnUse"><rect width="17" height="17" fill="#f4bb66"/><path d="M0 0H17V17H0ZM9 1V17" stroke="#743626" stroke-width="2" fill="none"/></pattern>
<pattern id="tiles" width="7" height="10" patternUnits="userSpaceOnUse"><rect width="7" height="10" fill="#255261"/><path d="M0 0L2 10" stroke="#42727a" stroke-width="2"/></pattern>
<g id="house"><path fill="#fae1b1" d="M-77 0v-89H77V0Z"/><path fill="#97513c" d="M-77 0v-89H-59V0M58 0v-87h18V0M-20 0v-57h40V0"/>
<path fill="url(#lattice)" d="M-54 -58h23v38h-23zm85 0h23v38H31zm-45 6h28v21h-28z"/>
<path d="M-103 -64Q-66 -60 -42 -110H42Q66 -60 103 -64L89 -52Q0 -62 -89 -52Z" fill="url(#tiles)" stroke="#133c47" stroke-width="4"/>
<path d="M-50 -118Q-48 -109 -38 -110H38Q48 -109 50 -118" fill="none" stroke="#123442" stroke-width="5"/>
<path d="M-85 0H85" stroke="#26465a" stroke-width="10"/></g>
<g id="lamp"><path d="M0 -55V47" stroke="#872e2b" stroke-width="3"/><path d="M-4 21h8v30h-8z" fill="#c34629"/>
<ellipse rx="25" ry="28" fill="#da4530"/><ellipse rx="16" ry="28" fill="#ff8150"/><ellipse rx="8" ry="25" fill="#ffbc5b"/><path d="M-12 -26h24M-12 26h24" stroke="#6c3527" stroke-width="6"/></g>
<path id="bird" d="M0 0q13 -6 19 4q4 -12 21 -13q-17 4 -20 19Q11 0 0 0" fill="#20414c"/>
<g id="branch" fill="#0d3740">${twigs}</g>
<g id="flower">${many(5,i=>`<ellipse cy="-11" rx="10" ry="13" fill="${i%2?'#ff9d72':'#ffc48e'}" transform="rotate(${72*i})"/>`)}<circle r="6" fill="#a74436"/><circle r="3" fill="#ffe2a2"/></g>
<path id="leaf" d="M0 0Q-33 -43 -90 -37Q-64 5 0 0" fill="currentColor"/>
<g id="bush">${many(10,i=>use('leaf',0,0,.84+i%3*.15,i*25-32))}</g>
<g id="book">
<path fill="#152b3e" d="M-154 -71Q-81 -92 0 -63Q81 -92 154 -71L176 85Q60 76 0 99Q-60 76 -176 85Z"/>
<path fill="#bc7745" d="M-148 -75Q-81 -92 0 -72Q81 -92 148 -75L167 74Q65 64 0 91Q-65 64 -167 74Z"/>
<path fill="url(#paper)" d="M-143 -83Q-63 -98 0 -74Q63 -98 143 -83L164 66Q65 57 0 85Q-65 57 -164 66Z"/>
<path d="M0 -74V84" stroke="#aa7446" stroke-width="2"/></g>
<g id="script" fill="none" stroke="#65412e" stroke-width="5">${many(6,i=>`<path d="M${24+i*19} ${-50-Math.min(i,3)*4} l${i*2} ${85+i%3*10}" stroke-dasharray="7 4 4 6 9 4"/>`)}</g>
<g id="volume"><path d="M-132 0H124L151 -23H-109Z" fill="#173d50"/><path d="M-132 0v19H124L151 -4V-23L124 0Z" fill="#ffdf96" stroke="#173d50" stroke-width="4"/>
<path d="M-131 8H123L149 -14" fill="none" stroke="#be784c" stroke-width="2"/></g>
<g id="berries">${many(4,i=>many(4-i,j=>`<circle cx="${i*6+j*12}" cy="${i*11}" r="8" fill="${['#bd3931','#f27047','#d54c3c'][(i+j)%3]}"/><circle cx="${i*6+j*12-2}" cy="${i*11-3}" r="2" fill="#ffb578"/>`))}</g>
</defs>`;
const landscape=`<rect width="1120" height="360" fill="url(#dawn)"/>
<circle cx="866" cy="119" r="188" fill="url(#light)"/><circle cx="866" cy="119" r="63" fill="#fff4c0"/>
<path d="M0 96L416 14L681 153L731 110L745 113L779 91L842 154L991 58L1120 123V243H0Z" fill="#619d9e" opacity=".5"/>
<path d="M0 44L482 35L577 113L602 106L771 188L953 127L983 139L1120 52V251H0Z" fill="#397785" opacity=".64"/>
<path d="M442 99h224l48 4h-97l27 5H424M944 75h176v9h-134l36 -4M670 148h146l49 6h-241" fill="#ffefc8" opacity=".6"/>
<g class="flock">${use('bird',736,70,.94,-9)}${use('bird',698,48,.62,-16)}${use('bird',779,44,.48,13)}</g>`;
const boat=`<g class="sail">
<ellipse cx="791" cy="301" rx="190" ry="13" fill="#164453" opacity=".68"/>
<path d="M615 249Q785 273 970 233Q942 281 899 295Q797 310 673 293Q636 282 615 249" fill="#142f41"/>
<path d="M627 258Q797 283 957 244" fill="none" stroke="#d77647" stroke-width="6"/>
<path d="M681 252V194H881V250" fill="#70372b"/>
<path d="M691 202H871V246H691Z" fill="url(#lattice)"/>
<path d="M748 200V251M811 200V251M677 250H891" stroke="#4f2b29" stroke-width="9"/>
<path d="M657 204Q682 150 707 159H851Q878 155 904 204Z" fill="url(#tiles)" stroke="#122e3d" stroke-width="5"/>
<path d="M663 202H900M680 178H881" stroke="#efd492" stroke-width="3"/>
${use('lamp',909,222,.46)}
<path d="M640 207L599 316" stroke="#18333c" stroke-width="5"/>
</g>`;
const river=`${use('house',464,231,1.5)}${use('house',610,232,.85)}${use('house',1007,232,.9)}${use('house',1115,231,1.23)}
<path d="M0 228H1120V360H0Z" fill="url(#water)"/><path d="M846 228h55l-45 5 78 9 -120 5 46 3 -63 8 134 20 -182 18 151 19 -83 8 70 6 -123 23 134 -2" fill="#ffdb90" opacity=".77"/>
<g stroke="#ffedbc" stroke-width="2" fill="none">${waves}</g>
<g class="glints" stroke="#fff6c8" stroke-width="3.5" stroke-linecap="round"><path d="M856 240h31m-117 49h92m-75 34h35m31 11h19m-63 9h28"/></g>${boat}
<rect class="chill" width="1120" height="360" fill="#155780"/>
${use('branch',974,-5,1.18)}${use('branch',454,-40,1.21)}
${use('lamp',1002,57,1.18)}${use('lamp',1074,117,1.64)}${use('lamp',570,60,1.21)}
<g class="echo" transform="translate(801 192) rotate(-6)"><g class="rise">${use('book',0,0,1.12)}${use('script',0,0,1.12)}<g transform="scale(-1 1)">${use('script',0,0,1.12)}</g><path fill="#bb4635" d="M-10 -75L-17 128L-31 107L-46 123L-30 -81Z"/></g></g>`;
const parcel=`<path d="M0 207H1120V360H0Z" fill="#995236"/><path d="M0 247H1120M0 306H1120M1086 360L983 206M524 360L605 206" stroke="#763c2a" stroke-width="4"/>
<path d="M540 0V210M1033 0V210" stroke="#442b2b" stroke-width="41"/>
${use('branch',976,0)}${use('lamp',1016,72,1.69)}
<path d="M629 298L552 241L730 174L963 189L1030 250L890 308L755 281L697 322Z" fill="#d49456"/>
<circle class="glow" cx="797" cy="199" r="228" fill="url(#light)"/>
<g class="pile">${many(4,i=>use('volume',784-i%2*8,261-i*23,1.04))}<path fill="#24556a" d="M647 192L691 119H948L912 192Z"/><path d="M862 130H915L889 180H832Z" fill="#ffe0ab"/><path d="M666 182L698 130M680 163h-17M687 147h-13" stroke="#c3c8b0" stroke-width="4"/></g>
<g class="echo" transform="translate(794 178) rotate(6)"><g class="rise">
${use('book',0,0,1.22)}${use('script',12,0,1.1)}
<g transform="translate(-87 -7)" stroke="#673a31" stroke-width="5" fill="none"><path d="M-52 50L-40 17L-59 -51L-24 -23H18L51 -54L41 15L57 50M-36 24L-15 43H18L39 23M-13 20L0 30L12 20Z"/><path d="M-34 -7h20V5h-20zm47 0h20V5h-20z" fill="#673a31"/></g></g></g>`;
const garden=`<path d="M0 120L580 147L994 121L1120 139V360H0Z" fill="#deb77d"/><path d="M0 111L580 138L994 112L1120 130" stroke="url(#tiles)" stroke-width="29" fill="none"/>
<path d="M0 258Q867 151 1120 194V360H0Z" fill="#3f8270"/>
${many(10,i=>`<g color="${['#306b5d','#4b9470','#144f50'][i%3]}">${use('bush',487+i*75,200+48*Math.cos(i*1.2),.68+i%4*.15)}</g>`)}
<g color="#123e45">${use('bush',635,308,1.48)}${use('bush',949,332,1.91)}${use('bush',1049,15,1.34)}</g>
${use('berries',624,207,1.13,13)}${use('berries',963,191,1.42,20)}${use('berries',928,215,.96,-10)}
${use('flower',1028,263)}${use('flower',578,191,.95)}${use('flower',613,163,.6)}
<path d="M492 386Q678 193 1001 267Q759 255 492 386" fill="#b4cf72"/>
<g class="song" fill="none" stroke="#fff1a4" stroke-width="4" stroke-linecap="round"><path d="M735 215q-16 -12 -8 -28M720 224q-24 -24 -10 -48M704 231q-31 -28 -14 -65"/></g>
<g transform="translate(787 208)"><g class="cricket" fill="#1c2a31" stroke="#1c2a31"><path d="M-80 26Q-34 -16 21 -1L21 21Z"/><circle cx="26" cy="7" r="18"/>
<circle cx="33" cy="4" r="4" fill="#ffdc7e"/><path d="M0 22L-40 -20L-68 45H-83M17 18L39 39H54M-13 17L-2 39H10" stroke-width="5" fill="none"/>
<path d="M30 -6Q60 -54 102 -47M37 -5Q82 -37 118 -17" fill="none" stroke-width="2"/></g></g>
<g class="echo"><g class="rise" stroke="#d8de90" fill="none" stroke-width="4">${many(11,i=>`<path d="M${675+i*24} 380q${i%2?40:-36} -183 ${Math.round(90*Math.cos(i))} ${-241-i%4*21}"/>`)}</g></g>`;
const hills=`<path d="M0 0H416Q531 183 639 360H0" fill="url(#shadow)"/><path d="M0 288Q407 174 635 360H0M950 360Q1068 312 1120 320V360" fill="#102d39"/>`;
const skyfall=many(13,i=>`<path class="petal" style="--delay:${-i*.34}s" transform="translate(${542+i*47} ${64+i*29%243})" d="M0 0Q11 -8 16 3Q3 10 0 0" fill="${i%2?'#ffb078':'#ffdc95'}"/>`);
const host=document.getElementById('picture');
host.innerHTML=`<svg viewBox="0 0 1120 360" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${defs}${landscape}<rect class="shade" width="1120" height="360" fill="#073049"/>${[parcel,river,garden].map((g,i)=>`<g class="scene s${i}">${g}</g>`).join('')}${hills}${skyfall}</svg>`;
})();
