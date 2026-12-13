// An original river scroll. Distances along the folded strip represent pages, not geography.
(()=>{
const scene=document.getElementById('scene');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
scene.innerHTML=`<svg viewBox="0 0 820 466" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="dawn" x2="0" y2="1"><stop stop-color="#7cc6c7"/><stop offset=".46" stop-color="#ffe7b8"/><stop offset="1" stop-color="#fff2cc"/></linearGradient>
 <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#32415f"/><stop offset=".58" stop-color="#df8076"/><stop offset="1" stop-color="#ffc67a"/></linearGradient>
 <linearGradient id="riverInk" x2=".12" y2="1"><stop stop-color="#88c8b6"/><stop offset=".35" stop-color="#328787"/><stop offset=".74" stop-color="#105366"/><stop offset="1" stop-color="#092b42"/></linearGradient>
 <linearGradient id="jade" x2=".1" y2="1"><stop stop-color="#246169"/><stop offset="1" stop-color="#88b6a8"/></linearGradient>
 <linearGradient id="ivory" x2=".14" y2="1"><stop stop-color="#fffbe0"/><stop offset=".5" stop-color="#fbe6bc"/><stop offset="1" stop-color="#86c4b0"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fffcd5" stop-opacity=".9"/><stop offset="1" stop-color="#fff6ba" stop-opacity="0"/></radialGradient>
 <pattern id="scales" width="44" height="18" patternUnits="userSpaceOnUse"><path d="M0 14Q11 3 22 14T44 14M0 18Q11 7 22 18T44 18" stroke="#fff5d2" opacity=".35" fill="none"/></pattern>
 <g id="pine" fill="#103e48"><path d="M-6 0L0-49 3-27 14-36 2-19 4 0M0-24L-20-35 -5-30Z"/>
 <path d="M-28-34Q-25-42-17-41Q-18-48-6-43Q0-49 5-40Q7-51 17-44Q30-42 27-36Q23-33 8-35Q4-28-7-34Z M-16-51Q-12-58-6-56Q-1-67 7-55Q21-52 14-48L-17-48Z"/></g>
 <g id="bank"><path fill="#103e48" d="M0 110Q44 152 67 146L113 186 145 195 141 204 202 211 234 222H0Z"/>
 ${[[13,155,1.6],[64,164,1.2],[84,182,.78],[123,201,.56],[143,209,.4],[164,212,.34]].map(([x,y,s])=>`<use href="#pine" transform="translate(${x} ${y}) scale(${s})"/>`).join('')}
 <path d="M0 212l72-18-50 19 101-10-75 14 86-4 55 8H0" fill="#4d9182"/></g>
 <g id="cloud" fill="none" stroke="#fff4d2" stroke-linecap="round"><path stroke-width="3" d="M0 0h107c20 0 17-17 6-17-9 0-11 11-3 11H42c-15 0-13-17-1-17 13 0 8 11 4 11h131"/><path d="M13 6h73m-4-25h45q24 12 60 3"/></g>
</defs>
<path fill="url(#dawn)" d="M0 0H820V241H0Z"/><path id="sunset" opacity="0" fill="url(#dusk)" d="M0 0H820V241H0Z"/>
<g id="sun"><circle cx="600" cy="100" r="134" fill="url(#halo)"/><circle cx="600" cy="100" r="50" fill="#fff5c7"/></g>
<g opacity=".83" class="mist"><use href="#cloud" x="93" y="66"/><use href="#cloud" x="550" y="130"/><use href="#cloud" transform="translate(325 47) scale(.55)"/></g>
<path fill="#89a99d" opacity=".6" d="M0 170L80 105 124 127 189 81 208 83 244 111 268 103 358 162 395 152 459 171 485 156 515 162 569 132 616 149 698 87 716 90 750 66 820 99V233H0Z"/>
<path fill="url(#jade)" d="M0 117L53 79 66 93 87 88 127 149 169 173 202 143 258 170 274 161 347 201 427 219H0ZM820 30L781 67 760 61 746 74 708 123 678 136 661 152 643 154 611 181 558 191 500 219H820Z"/>
<path d="M0 219h820v247H0Z" fill="url(#riverInk)"/>
<use href="#bank"/><use href="#bank" transform="translate(820 17) scale(-1.03 .92)"/>
<g fill="none" stroke-linecap="round">
<path stroke="#e5e7bf" stroke-width="3" d="M0 226h260m-126 7h67m-30-25h134m-41 8h96m203 7h257m-195 6h114m-210-20h137"/>
<g class="current" stroke="#c2efe0">${repeat(49,i=>`<path opacity="${.13+i%5*.09}" stroke-width="${1+i%3*.5}" d="M${i*187%897-72} ${235+i*43%199}q26 -5 52 0t${21+i%7*11} 0"/>`)}</g>
<g id="glints" stroke="#ffdf97">${repeat(19,i=>`<path opacity="${.95-i*.035}" stroke-width="3" d="M${553+(i*19%56)-i*2} ${226+i*6}h${19+(i*39%68)}"/>`)}</g>
<g stroke="#1c4952" stroke-width="3" class="gulls">${repeat(4,i=>`<path transform="translate(${282+i*35} ${90-[12,0,24,36][i]}) scale(${1-i*.12})" d="M-12-4Q-3-5 0 3Q3-6 13-8"/>`)}</g>
<g id="shadow">
<ellipse cx="410" cy="320" rx="258" ry="25" fill="#042f42" opacity=".43"/>
<ellipse cx="410" cy="320" rx="268" ry="31" stroke="#faf2cf" stroke-width="2" stroke-dasharray="190 60 160 94" class="wake"/>
</g>
</g>
<g id="crossing"><g class="float">
<g stroke="#164856" stroke-width="3" stroke-linejoin="round">
<path fill="#78ac9e" d="M538 284q59 41 105 15-27 32-122 16M302 291q-22 46-80 38 22-7 28-34"/>
<path fill="url(#ivory)" d="M381 306C260 345 223 314 201 266L164 259Q135 252 142 237Q172 226 194 221Q224 214 244 256Q267 293 335 272Z"/>
<path fill="#d4a76e" stroke="none" d="M147 246q53 12 67 5 16 43 41 52-30-7-51-41-41-3-57-16"/>
<path fill="none" stroke-width="2" d="M145 246q30 10 60 3M221 284l12-7m-5 17 13-10m-1 18 10-10"/>
<circle cx="183" cy="236" r="9" fill="#db9d48"/><circle cx="182" cy="235" r="5" fill="#113a45"/><circle cx="180" cy="233" r="2" fill="white" stroke="none"/>
<path fill="url(#ivory)" d="M256 298Q280 249 381 247L473 247Q565 247 607 299Q441 347 256 298Z"/>
<path fill="url(#scales)" d="M256 298Q280 249 381 247L473 247Q565 247 607 299Q441 347 256 298Z" stroke="none"/>
<path fill="none" stroke="#b58147" d="M265 286Q411 329 597 289M280 276Q410 312 582 277"/>
<path fill="#b2d3bb" d="M349 304q-16 10-22 27l12-5 3 6 11-4 6 3 24-19M504 308q20 21 65 17l-11-5 2-5-32-12"/>
</g>
<!-- The horse and four small travellers -->
<g fill="#143742" stroke="#153a42" stroke-linejoin="round" stroke-width="3">
<path fill="#fff4d5" d="M397 220l-21 35h-9l8-39-6-21-24 7-4-10 17-19-2-12 12 9 10-5-1 12 23 19 59-5 25 7q21 2 23 30l12 14q-26-1-29-31l-6 19 5 24h-10l-14-32-16 34h-9l6-33Z"/>
<path d="M376 173l15 3 22 17-16 2ZM364 184h2" stroke-linecap="round"/>
<path fill="#dc6441" d="M399 193l58-2-6 24-45 4Z"/>
<path fill="#3c7379" d="M426 163q23-3 32 12l6 23-45 1Z"/><circle cx="441" cy="155" r="13" fill="#cc8861"/><path d="M427 159q-4 26 15 23l12-20-13 6Z"/>
<path d="M454 168l25-56m-7-2 11 4" stroke-width="5"/>
<path fill="#344658" d="M522 211q-9-38 31-29l15 23-12 21 3 29h-14l-3-24-10 24h-12Z"/>
<path fill="#e6a57a" d="M511 169l11-3q14-22 30 2l-11 17-18-4-12-3Z"/>
<path d="M537 166q32-8 19 12l-14-5ZM511 160l27-11 25 18Z"/>
<path fill="#eda945" d="M512 195q-6 34 40 28l-1-29-14 7Z"/>
<path fill="#cb4b30" d="M387 174l5-9 14-5q28 10 27 35l-8 10 16 49h-68l14-54-19-10 4-11Z"/>
<path d="M394 167l31 43m-40-23 18 21-18 43m25-78-17 27m2 18 36 15m-43-1 42 14" fill="none" stroke="#ffce68" stroke-width="3"/>
<path fill="#f4c890" d="M388 141l24-1-3 21-15 3-7-9Z"/>
<path fill="#ffcb61" d="M385 143l-1-15 9 3 6-13 7 13 9-5-2 17Z"/>
<path stroke="#8f5331" d="M373 252V140m-5 6q-9-18 5-24 15 8 5 24Z" fill="none"/>
<path fill="#eaa044" d="M305 225l-11 19 4 12h-13l-3-14 10-18-11-18 2-19 14-5 12 31 22 13-7 31h-13l4-26Z"/>
<path fill="#bb452d" d="M290 224l27-15-6-6-25 10Zm8-35 32-3 16-11-4 10-21 9Z"/>
<circle cx="284" cy="175" r="13" fill="#df9553"/><path d="M267 171h34" stroke="#ffe49a" stroke-width="5"/>
<path stroke="#973b25" d="M256 144l62 101" stroke-width="6"/>
</g></g></g>
<path id="foam" d="M142 319q65-5 119 2t47 1m92 5h96m-320 11h92m308-18h93m-172 13h126" fill="none" stroke="#c6efe0" stroke-width="3" stroke-linecap="round"/>
<g id="veil" opacity="0"><use href="#cloud" transform="translate(30 208) scale(1.55)"/><use href="#cloud" transform="translate(320 256) scale(2.5)"/><use href="#cloud" transform="translate(90 300) scale(1.2)"/></g>
<g id="pleats">${repeat(10,i=>`<path fill="${i%2?'#39837f':'#76ae98'}" stroke="#b1d6bc"/>`)}</g>
<g class="chapterNumbers" font-family="Georgia,serif" font-size="40" font-weight="bold" text-anchor="middle" fill="#fff6d6">
 ${[49,99].map((n,i)=>`<g id="end${i}"><path fill="${i?'#16636a':'#a43c28'}" stroke="#ffdc99" stroke-width="2" d="M-55-33h110v66H-55l11-33Z" transform="scale(${i?-1:1} 1)"/><text y="13">${n}</text></g>`).join('')}
</g></svg>`;
const get=id=>document.getElementById(id);
const pleats=[...get('pleats').children];
window.foldArt=f=>{
 const x=121+234*f, w=(820-2*(x+55))/10;
 get('end0').setAttribute('transform',`translate(${x} 405)`);
 get('end1').setAttribute('transform',`translate(${820-x} 405)`);
 pleats.forEach((part,i)=>{
  const y=387+(i%2?-1:1)*f*15,dy=(i%2?1:-1)*30*f;
  part.setAttribute('d',`M${x+55+w*i} ${y}l${w} ${dy}v36l${-w} ${-dy}Z`);
 });
 get('sunset').setAttribute('opacity',f);
 get('sun').setAttribute('transform',`translate(0 ${40*f})`);
 // A brief bank of mist separates the trips, even when scrubbing backwards.
 const veil=Math.max(0,1-Math.abs(f-.5)*10);
 const xShift=66-254*Math.min(f,1-f);
 get('veil').setAttribute('opacity',veil);
 get('veil').setAttribute('transform',`translate(${(f-.5)*830} 0)`);
 for(const id of ['shadow','foam','crossing']){
  get(id).setAttribute('transform',f<.5?`translate(${xShift} 0)`:`translate(${820+xShift} 0) scale(-1 1)`);
  get(id).setAttribute('opacity',1-veil*.68);
 }
};
})();
