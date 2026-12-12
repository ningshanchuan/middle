// Original vector illustrations. The scenery is decorative, not a map of Kunming.
(() => {
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const radians=i=>i*Math.PI/180;
  const svg=(view,body)=>'<svg aria-hidden="true" focusable="false" viewBox="'+view+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const art = {
    mushroom:`<ellipse cx="62" cy="86" rx="51" ry="6" fill="#254443" opacity=".15"/>
      <g transform="rotate(9 67 70)"><path d="M63 32 Q64 51 53 70 Q46 92 82 82 Q89 78 78 55 L79 33Z" fill="url(#stem)" stroke="#875839"/>
      <path d="M62 49L60 69M70 45Q65 63 68 74M73 49L78 66" stroke="#bf8458" fill="none"/>
      <ellipse cx="71" cy="38" rx="37" ry="9" fill="#c99a60"/>
      <path d="M30 40 C25 17 57 4 73 8 Q108 8 112 37 Q100 43 83 37 Q59 34 30 40Z" fill="url(#bolete)" stroke="#84452d"/>
      <path d="M42 24Q57 8 78 13 Q56 15 42 24" fill="#ffcc86"/></g>
      <g transform="rotate(-16 40 75)"><path d="M28 58L24 84Q35 90 43 83L39 56" fill="url(#stem)" stroke="#956748"/>
      <path d="M6 57 Q21 33 45 44 Q57 46 61 60Q40 69 6 57" fill="url(#jade)" stroke="#255b46"/>
      <path d="M10 58Q32 53 58 61Q37 66 10 58" fill="#f9e7bb"/></g>`,
    berry:`<path d="M42 55Q66 9 100 10M86 45L78 17" fill="none" stroke="#564931" stroke-width="3"/>
      <path d="M69 25Q47 -1 11 9Q32 36 69 25M70 25Q97 11 118 34Q85 41 70 25" fill="url(#jade)"/>
      <path d="M19 13L69 25L108 30" stroke="#abc078" fill="none"/>
      ${[[45,45],[85,51],[56,73]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="23" fill="url(#redfruit)"/>
      <circle r="22" fill="url(#pips)" stroke="#872735" stroke-dasharray="1 3" stroke-width="3"/></g>`).join('')}`,
    flower:`<path d="M55 78Q23 94 4 57Q31 48 55 78M48 75Q60 21 117 29 Q105 74 48 75" fill="url(#jade)"/>
      <path d="M15 61L53 76L106 36M78 55L100 52M67 64L74 46" stroke="#92ac79" fill="none"/>
      <g transform="translate(49 77) rotate(-6)">${[-46,54,-28,33,15,-8].map((a,i)=>`<path transform="rotate(${a}) scale(1 ${i<2?.7:1})" d="M0 0Q-21 -23 -4 -72 Q15 -60 9 -28Q5 -8 0 0" fill="url(#petal)" stroke="#b88f53" stroke-width=".8"/>`).join('')}</g>
      <circle fill="url(#dew)" cx="82" cy="57" r="7"/><circle fill="url(#dew)" cx="53" cy="43" r="5"/>`,
    shelter:`<path d="M24 40H96V88H24" fill="#f5e3bb"/><path d="M34 43V87 M86 43V87 M23 50H96" stroke="#885336" stroke-width="6"/>
      <path d="M2 32Q38 35 53 12L60 5L68 13Q79 31 118 32L103 47H16Z" fill="#243f40"/>
      ${repeat(11,i=>`<path d="M${56+i*.8} 14Q${46+i*3} 34 ${12+i*9.6} 41" stroke="#668680" fill="none" stroke-width="2"/>`)}
      <path d="M9 88H111M4 93H116" stroke="#344b49" stroke-width="4"/>
      <path d="M10 49l-6 21m16-14l-5 16m97-22l-7 25m-49-15l-5 16m22-18l-6 19" stroke="#38768d" stroke-width="3"/>`,
    painting:`<path d="M16 7H103V91H16Z" fill="#fff5df" stroke="#b0986c"/>
      <path d="M10 7H109M10 91H109" stroke="#64483c" stroke-width="5"/>
      <path d="M82 10V19" stroke="#323c33"/><path d="M75 19C62 49 73 61 86 55Q101 48 88 19Q82 13 75 19" fill="url(#jade)"/>
      <path d="M80 53L66 60L74 61L72 69L81 63L89 67L86 58Z" fill="#efa429"/>
      <path d="M77 26l-4 4m13 5l4 4m-12 2l-2 5" stroke="#cce39c" stroke-width="2"/>
      <use href="#mushroom" transform="translate(17 43) scale(.47)"/>`,
    letter:`<path d="M15 16H102V85H15Z" fill="#f9edd6" stroke="#a47c56"/><path d="M32 31H85M32 44H73M32 57H66" stroke="#7e8172" stroke-width="3"/><path d="M81 76Q60 62 76 54L81 58Q88 48 94 58Q97 66 81 76Z" fill="#b94833"/>`
  };
  document.querySelector('#inkDefs').innerHTML=`<defs>
    <linearGradient id="stem"><stop stop-color="#f2bf7e"/><stop offset=".38" stop-color="#fff5cb"/><stop offset="1" stop-color="#c38752"/></linearGradient>
    <linearGradient id="petal" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".53" stop-color="#fff9e4"/><stop offset="1" stop-color="#e3b262"/></linearGradient>
    <radialGradient id="jade" cx=".3" cy=".3" r=".8"><stop stop-color="#799556"/><stop offset="1" stop-color="#19483e"/></radialGradient>
    <radialGradient id="redfruit" cx=".35" cy=".25" r=".75"><stop stop-color="#ea5c45"/><stop offset=".5" stop-color="#af2436"/><stop offset="1" stop-color="#56182a"/></radialGradient>
    <radialGradient id="bolete" cx=".42" cy=".15" r=".8"><stop stop-color="#f6ae58"/><stop offset=".64" stop-color="#b75b2d"/><stop offset="1" stop-color="#713521"/></radialGradient>
    <radialGradient id="dew" cx=".3" cy=".28" r=".7"><stop stop-color="white"/><stop offset=".35" stop-color="#91beb8"/><stop offset=".85" stop-color="#457479"/><stop offset="1" stop-color="#f0ffff"/></radialGradient>
    <pattern id="pips" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 2h1m2 3h1" stroke="#ffbba0" stroke-width="1.5" stroke-linecap="round" opacity=".68"/></pattern>
    ${Object.entries(art).map(([id,body])=>'<g id="'+id+'">'+body+'</g>').join('')}
    </defs>`;
  document.querySelectorAll('[data-art]').forEach(el=>el.innerHTML=svg('0 0 120 100','<use href="#'+el.dataset.art+'"/>'));

  const willow=repeat(14,i=>{
    const x=18+i*18,h=226-i*9+Math.sin(i*5)*60;
    return `<g transform="translate(${x} -6) rotate(${i-4})" opacity="${.45+i%3*.2}">
      <path d="M0 0 Q-12 ${h/2} 0 ${h}" fill="none" stroke="#315f52" stroke-width="1.4"/>
      ${repeat(10,j=>`<path transform="translate(${-6*Math.sin(j*.32)} ${j*h/10}) scale(${j%2?1:-1} 1)" d="M0 0Q18 12 9 36Q13 19 0 0" fill="#3c6753"/>`)}
    </g>`;
  });
  document.querySelector('#land').innerHTML=svg('0 0 900 540',`<defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#bcd5cf"/><stop offset=".4" stop-color="#f3f1d9"/><stop offset="1" stop-color="#c6dfd8"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#edf2dd"/><stop offset=".4" stop-color="#a9cfc7"/><stop offset="1" stop-color="#508588"/></linearGradient>
    <linearGradient id="ridge" x2="0" y2="1"><stop stop-color="#558484"/><stop offset="1" stop-color="#ceded1"/></linearGradient>
    <g id="house"><path d="M0 0H74V39H0" fill="#ece3c4"/><path d="M-12 -22Q33 -8 86 -22L73 2H0Z" fill="#345351"/><path d="M-12 -22Q34 -14 86 -22" fill="none" stroke="#203f3f" stroke-width="4"/><path d="M8 9h15v23H8zm33 0h23v23H41z" fill="#6e6350"/></g>
    <g id="bank"><path d="M-8 336Q87 298 182 327T422 326L651 334L913 302V368H0Z" fill="#517a70"/>
    ${repeat(26,i=>`<ellipse cx="${i*37}" cy="${312+Math.sin(i)*15}" rx="${22+i%4*4}" ry="${35+Math.sin(i*8)*26}" fill="${['#53796a','#345f58','#779578'][i%3]}"/>`)}
    ${repeat(12,i=>`<use href="#house" transform="translate(${i*81-32} ${318+Math.cos(i)*11}) scale(${.75+i%3*.15})"/>`)}
    <g transform="translate(712 265)"><path d="M-39 78V0H39V78ZM-6 -27H6L0 -72" fill="#493e33"/>
    ${repeat(3,i=>`<g transform="translate(0 ${i*33}) scale(${.7+i*.21})"><path d="M-42 0H42V38H-42Z" fill="#a36b4e"/><path d="M-78 -19Q-41 -4 0 -48Q39 -6 78 -19L59 1H-59Z" fill="#254744"/><path d="M-26 6V28M-9 6V28M9 6V28M26 6V28" stroke="#453d34" stroke-width="10"/></g>`)}
    </g><path d="M0 349Q184 356 297 347Q457 341 619 350L900 341V365H0" fill="#345957"/></g>
    </defs>
    <rect width="900" height="540" fill="url(#sky)"/><ellipse id="sun" cx="570" cy="95" rx="51" ry="51" fill="#fff8d6" opacity=".92"/>
    <path d="M0 151L79 177L137 145L188 154L260 111L311 129L347 121L455 176L510 183L660 103L696 113L760 78L822 119L900 89V322H0Z" fill="url(#ridge)" opacity=".34"/>
    <path d="M0 94Q68 145 127 142L180 171Q233 156 313 205L398 232L531 192L583 199Q627 183 680 145L739 170L900 93V328H0" fill="url(#ridge)" opacity=".64"/>
    <path d="M0 179L105 216Q171 214 261 255L406 264L587 230L638 239L754 190L832 199L900 142V356H0" fill="url(#ridge)"/>
    <use href="#bank" opacity=".76"/><rect y="361" width="900" height="180" fill="url(#water)"/>
    <use href="#bank" transform="translate(0 632) scale(1 -.75)" opacity=".22"/>
    ${repeat(44,i=>`<path d="M${(i*137)%900} ${366+(i*71)%170}h${18+(i*7)%85}" stroke="#fff9dc" stroke-width="${1+i%3}" opacity=".5"/>`)}
    <g>${willow}</g><g transform="translate(910 0) scale(-.64 .76)">${willow}</g>
    <path d="M309 86q12 -4 19 4q6 -11 19 -12q-13 3 -18 19q-9 -10 -20 -11 M366 64q7 -3 12 3q3 -7 12 -8q-9 5 -12 13Z" fill="#365b59"/>`);
  document.querySelector('#land svg').setAttribute('preserveAspectRatio','none');
  const land=document.querySelector('#land');
  function roundSun(){
    const ratio=land.clientWidth*540/(land.clientHeight*900);
    const sun=document.querySelector('#sun');
    if(!ratio || !Number.isFinite(ratio))return;
    sun.setAttribute('rx',Math.min(57,51/ratio));
    sun.setAttribute('ry',Math.min(57*ratio,51));
  }
  roundSun();
  if(window.ResizeObserver)new ResizeObserver(roundSun).observe(land);
  const rim=i=>[150+140*Math.cos(radians(i*15)),116+65*Math.sin(radians(i*15))];
  document.querySelector('#parasol').innerHTML=svg('0 0 300 288',`<g transform="rotate(-13 150 136)">
    <path d="M150 55V255" stroke="#59372a" stroke-width="8"/><path d="M149 75V254" stroke="#dba962" stroke-width="4"/><path d="M150 231V269" stroke="#753521" stroke-width="11" stroke-linecap="round"/>
    ${repeat(24,i=>`<path d="M150 31L${rim(i)}L${rim(i+1)}Z" fill="hsl(${8+i%3*2} 75% ${46+8*Math.sin(radians(i*15))+i%2*4}%)" stroke="#90352b" stroke-width="1.2"/>`)}
    ${[.76,.8,.96].map(k=>`<polygon points="${repeat(24,i=>rim(i)+' ')}" fill="none" stroke="#ffe096" stroke-width="1.7" opacity=".83" transform="translate(150 31) scale(${k}) translate(-150 -31)"/>`).join('')}
    <path d="M139 38L144 26H156L161 38Z" fill="#742b22"/><path d="M150 27V16" stroke="#653b24" stroke-width="8"/>
    </g>`);
  document.querySelector('#weather').innerHTML=repeat(48,i=>`<i style="left:${i*37%100}%;animation-delay:-${i*.27}s;animation-duration:${1.3+(i%7)*.15}s"></i>`)+repeat(8,i=>`<b style="left:${i*37%92}%;bottom:${3+i*13%25}%;animation-delay:-${i*.71}s"></b>`);
})();
