// A winter waterfront, drawn once. The signal travels along the upper wire.
(() => {
  const run = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const houses = run(28,i=>{
    const x=290+i*32, h=21+(i*29%35), y=166-h;
    const wall=['#25505c','#123946','#194554','#386569','#224959'][i%5];
    return `<g transform="translate(${x},${y})">
      <path fill="${wall}" d="M0 0h32v${h}H0z"/>
      <path fill="#0a293e" d="M-2 1L9 -10H26L34 1z M20 -8v-9h4v13"/>
      <path fill="none" stroke="#9bb9ae" d="M-2 0L9 -10H26"/>
      ${run(Math.floor(h/10)*3,j=>`<rect x="${5+j%3*9}" y="${5+Math.floor(j/3)*10}" width="4" height="6" fill="${(j*7+i*5)%13<5?'#ffc574':'#0b3140'}"/>`)}
    </g>`;
  });
  const ripples=run(110,i=>`<path d="M${250+(i*293)%950} ${175+(i*13)%54}h${6+i*7%31}" opacity=".${1+i%4}"/>`);
  const glitter=run(20,i=>`<path d="M${772-((i*19)%34)} ${174+i*2.8}h${9+(i*11)%44}" opacity=".${3+i%6}"/>`);
  const stars=run(55,i=>`<circle cx="${(i*157)%1197}" cy="${6+(i*33)%94}" r="${i%4===0?1.4:.8}" opacity=".${2+(i%8)}"/>`);
  document.getElementById('sky').innerHTML=`<svg viewBox="0 0 1200 230" width="1200" height="230" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="dusk" x2="0" y2="1">
      <stop stop-color="#09273e"/><stop offset=".42" stop-color="#1d596b"/><stop offset=".72" stop-color="#efa56a"/><stop offset=".73" stop-color="#346573"/><stop offset="1" stop-color="#0a2c40"/>
    </linearGradient>
    <radialGradient id="halo"><stop stop-color="#ffd891" stop-opacity=".6"/><stop offset="1" stop-color="#ffca80" stop-opacity="0"/></radialGradient>
    <linearGradient id="shade"><stop stop-color="#08243a"/><stop offset=".29" stop-color="#09263b" stop-opacity=".89"/><stop offset=".59" stop-color="#0d2d44" stop-opacity="0"/></linearGradient>
    <g id="spire">
      <path fill="#103646" d="M-14 0v-63l3 -8v-13l-2 -2 7 -11 6 -56 6 56 7 11 -2 2v13l3 8V0"/>
      <path stroke="#9fbbb0" d="M-14 -64h28m-26 -21h24M0 -157v7"/>
      <path stroke="#ffc477" stroke-width="3" d="M-5 -80v7 M0 -80v7 M5 -80v7"/>
      <circle cy="-51" r="6" fill="#ffcf89"/><path d="M0 -56v5l3 2" stroke="#0c3b48" stroke-width="1.6"/>
    </g>
    <g id="pole" fill="#091f2d">
      <path d="M-5 0l2 -211h6L6 0M-44 -197h88v5h-88zM-35 -176h70v5h-70z"/>
      <path d="M-29 -193l29 26 29 -26" stroke="#091f2d" stroke-width="3" fill="none"/>
      ${run(6,i=>`<rect x="${[-37,-21,15,31,-26,20][i]}" y="${i<4?-205:-184}" width="6" height="9" rx="2"/>`)}
    </g>
  </defs>
  <path fill="url(#dusk)" d="M0 0h1200v230H0z"/>
  <g fill="#fff1c2">${stars}</g>
  <circle cx="772" cy="82" r="111" fill="url(#halo)"/><circle cx="772" cy="82" r="33" fill="#ffdfa3"/>
  <path fill="#ffe1ad" opacity=".27" d="M560 98l156 -6 58 4 -110 1z M744 104l92 -5 123 7z M915 88l130 -3 -42 4z"/>
  <path fill="#416270" d="M300 148Q430 72 550 131T780 125Q906 113 1010 127T1200 103V166H300z"/>
  <use href="#spire" transform="translate(624 166) scale(.89)"/><use href="#spire" transform="translate(864 166) scale(.61)"/>
  <path fill="#103448" d="M905 164V85h3Q921 39 934 85h4v79M920 69v-23h3v23M900 88h43v10h-43z"/>
  ${houses}
  <path d="M150 166h1050" stroke="#0d2633" stroke-width="10"/>
  <g stroke="#a8d7cb" stroke-linecap="round">${ripples}</g>
  <g stroke="#ffd387" stroke-width="2" stroke-linecap="round">${glitter}</g>
  <g fill="#0a2334" transform="translate(881 187)"><path d="M0 0h123l-15 12H15zM21 0v-14h72v14M34 -14v-9h34v9M41 -23v-15h8v15M98 0v-46h2V0"/>
    <path stroke="#ffcb73" stroke-width="5" stroke-dasharray="7 5" d="M27 -8h62"/><circle fill="#ffbf6c" cx="99" cy="-46" r="2"/>
  </g>
  <g stroke="#071f30" stroke-width="1.8">
    <path id="cable" d="M-10 5Q244 92 495 26Q723 69 1036 26Q1133 43 1210 8"/>
    <path d="M-10 15Q245 113 545 26Q833 79 1086 26Q1162 45 1210 19M-10 61Q304 146 506 47Q728 94 1047 47Q1133 62 1210 32"/>
  </g>
  <use href="#pole" transform="translate(529 230)"/><use href="#pole" transform="translate(1070 230)"/>
  <rect width="1200" height="230" fill="url(#shade)"/>
  <g id="pulse"><circle r="21" fill="url(#halo)"/><circle r="4" fill="#fff0af"/></g>
  </svg>`;
})();
