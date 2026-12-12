/* The spine stays vertical. Each leaf rotates around it in oblique projection. */
(() => {
const $ = Lab.$, seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const trilobite = `<g fill="currentColor" stroke="currentColor" stroke-linejoin="round">
 <path d="M-43 -14Q-48 -68 0 -72Q48 -68 43 -14Q33 -30 0 -29Q-33 -30 -43 -14Z"/>
 <path d="M-29 -17Q-34 40 0 69Q34 40 29 -17Z" opacity=".4"/>
 ${seq(12,i=>`<path d="M-10 ${i*6-24}q${-25+i*1.5} 1 ${-30+i*2.4} 15M10 ${i*6-24}q${25-i*1.5} 1 ${30-i*2.4} 15" fill="none" stroke-width="4"/>`)}
 <path d="M-12 -34Q-21 -63 0 -65Q21 -63 12 -34L6 51L0 62L-6 51Z"/>
 <g stroke="#ffdfac" fill="none" stroke-width="2">
 <path d="M-12 -34Q-21 -63 0 -65Q21 -63 12 -34M-26 -46q-8 3 -5 9M26 -46q8 3 5 9"/>
 ${seq(13,i=>`<path d="M${i*.55-14} ${i*6-29}q${14-i*.55} -6 ${28-i*1.1} 0"/>`)}
 </g></g>`;
const waves = `<g fill="none" stroke="currentColor" stroke-linecap="round">${seq(7,i=>`<path d="M-98 ${-46+i*15}q24 -19 49 0t49 0t49 0t49 0" stroke-width="${i%2?3:6}"/>`)}</g>`;
const strata=['#493437','#745046','#d68a50','#ecbf79','#9a5239','#673c32','#ed9957','#ffda8b'];
const page = 'M0 0Q76 -24 163 -10T307 0L310 195Q236 207 163 188T0 195Z';
const top = (side,content) => `<g transform="translate(400 218) matrix(${side} -.19 0 1 0 0)">
 <path d="${page}" fill="url(#paper)" stroke="#ffda8b" stroke-width="2"/>
 <path d="${page}" fill="url(#grain)" opacity=".6"/>
 <path d="M16 10Q75 -8 163 4T296 12V185Q238 192 163 174T16 182Z" fill="none" stroke="#b3804b"/>
 <g transform="translate(160 89)" color="#814128">${content}</g>
 </g>`;
const fossil = `<circle r="79" stroke="#c5844d" fill="none" stroke-dasharray="1 5" stroke-width="3"/>
<g transform="rotate(22)">${trilobite}</g>
<path stroke="#ad683c" d="M87 0h34M-87 0h-34M96 6h16M-96 6h-16"/>`;
const print = `${waves}<path d="M-50 -71H50M-24 -64H24M-62 71H62M-38 78H38" stroke="currentColor" stroke-width="3"/>`;
$('#scene').innerHTML = `<svg viewBox="0 0 800 490" aria-hidden="true">
 <defs>
 <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#103644"/><stop offset=".23" stop-color="#388086"/><stop offset=".435" stop-color="#ffd79e"/><stop offset=".62" stop-color="#59918b"/><stop offset="1" stop-color="#092e3a"/></linearGradient>
 <linearGradient id="paper"><stop stop-color="#bd7845"/><stop offset=".12" stop-color="#ffdc97"/><stop offset=".55" stop-color="#fff2c9"/><stop offset="1" stop-color="#eab873"/></linearGradient>
 <linearGradient id="clay" x2=".4" y2="1"><stop stop-color="#edac65"/><stop offset=".5" stop-color="#b96541"/><stop offset="1" stop-color="#743e34"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fff3ae" stop-opacity=".76"/><stop offset="1" stop-color="#fcba73" stop-opacity="0"/></radialGradient>
 <radialGradient id="shade"><stop stop-color="#00202c"/><stop offset="1" stop-color="#001e28" stop-opacity="0"/></radialGradient>
 <pattern id="grain" width="53" height="41" patternUnits="userSpaceOnUse"><path d="M3 5h5M21 30h2M38 12h7M12 16h2M47 22h2M27 7h2M4 37h2" stroke="#7e4130" opacity=".36" stroke-linecap="round" stroke-width="2"/><path d="M7 23h3M39 4h6M29 18h2M14 36h8" stroke="#fff2c9" opacity=".6" stroke-width="2"/></pattern>
 </defs>
 <rect width="800" height="490" fill="url(#dawn)"/>
 <circle cx="599" cy="104" r="146" fill="url(#halo)"/><circle cx="599" cy="104" r="49" fill="#fff0be"/>
 <g fill="none" stroke="#ffefc1" opacity=".58">
 <circle cx="599" cy="104" r="61"/><circle cx="599" cy="104" r="70" stroke-dasharray="2 6"/>
 <path d="M42 78H240m-115 -7h188m134 38h121m-66 -6h76m52 -24h122m-60 -6h64"/>
 </g>
 ${seq(32,i=>`<circle cx="${(i*305.57+16)%800}" cy="${(i*i*3.1+17)%91}" r="${i%4===0?1.65:.82}" fill="#ffedbb" opacity=".72"/>`)}
 <path fill="#628e88" d="M0 181L132 115 193 151 281 87 380 149 423 129 536 172 658 118 704 152 800 81V237H0Z"/>
 <path fill="#f2cb96" d="M193 151L281 87 380 149 303 113 308 122 274 104 253 124 254 115ZM558 166L658 118 635 137 638 131Z"/>
 <path fill="#306166" d="M0 68L73 110 93 109 213 167 272 159 380 197 557 189 697 146 800 94V236H0Z"/>
 <path fill="#193f49" d="M0 109L38 125 71 172 189 208 270 223H640L731 182 800 150V273H0Z"/>
 <path fill="#eda86c" d="M0 118L43 144 59 166 0 143ZM0 165L87 200 0 179ZM800 162L739 193 800 174Z"/>
 <path d="M0 250Q200 215 401 220T800 224V490H0Z" fill="#174550"/>
 <g fill="none" stroke="#71b8b0" opacity=".5">${seq(34,i=>`<path d="M${i*233%800-90} ${232+i*7}h${24+(i*47)%169}"/>`)}</g>
 <g stroke="#113643" fill="none" stroke-width="3" stroke-linecap="round"><path d="M178 56q14 0 18 9q8 -12 22 -11M226 39q10 0 14 7q6 -9 17 -8M139 73q8 -2 14 6q3 -7 12 -8"/></g>
 <g id="volume">
 <ellipse id="shadow" cx="330" cy="415" rx="345" ry="61" fill="url(#shade)"/>
 <g transform="translate(400 218) matrix(-1 -.19 0 1 0 0)">
 ${seq(8,i=>`<path d="M0 188Q81 169 163 183T310 190v10Q235 212 163 193T0 200Z" transform="translate(0 ${(7-i)*5})" fill="${strata[i]}"/>`)}
 </g>
 ${top(-1,fossil)}
 <g id="leaves">${seq(7,i=>`<path d="${page}" fill="${strata[i+1]}" stroke="#713627" stroke-width="1.4"/>`)}</g>
 <g id="leaf"><g id="cover">
 <path d="${page}" fill="url(#clay)" stroke="#ecb97a" stroke-width="2"/>
 <path d="M0 42Q91 0 160 25T308 29V79Q224 101 143 68T0 90Z" fill="#f7b267"/>
 <path d="M0 110Q80 75 162 103T309 99V153Q235 167 157 141T0 143Z" fill="#783e32"/>
 <path d="M0 132Q80 95 162 124T309 122M0 50Q75 14 153 40T308 42" stroke="#ffe1a4" stroke-width="4" fill="none"/>
 <path d="${page}" fill="url(#grain)"/>
 <path d="M184 -7l-28 37 10 5 -36 35 17 8 -49 51 15 6 -31 46 20 -47 -18 -7 46 -50 -10 -5 33 -38 -6 -4Z" fill="#592f2c"/>
 </g><g id="imprint">${top(1,print).replace('translate(400 218) matrix(1 -.19 0 1 0 0)','')}</g></g>
 </g></svg>`;
const leaves = Lab.$$('#leaves path');
window.stoneBook = {
 icon(i){return `<svg aria-hidden="true" viewBox="-108 -108 216 216"><g transform="scale(${i?1:1.35})">${i?waves:trilobite}</g></svg>`},
 draw(value){
   const t = value/100, a = Math.PI*t;
   $('#volume').setAttribute('transform',`translate(${145*(1-t)} 0)`);
   $('#shadow').setAttribute('cx',250+150*t);
   const matrix = (r,dy)=>`matrix(${-Math.cos(r)} ${-.19*Math.abs(Math.cos(r))-.53*Math.sin(r)} 0 1 400 ${218+dy})`;
   leaves.forEach((el,i)=>el.setAttribute('transform',matrix(Math.PI*Math.pow(t,1.85-i*.112),35-5*i)));
   $('#leaf').setAttribute('transform',matrix(a,0));
   $('#cover').style.display=t>=.5?'none':'';
   $('#imprint').style.display=t>=.5?'':'none';
 }
};
})();
