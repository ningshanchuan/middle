// A paper-cut stage. Build the static leaves, silk and stars once.
function makeFlight(host){
  const turns = (n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const ray = (i,r)=>{
    const a=i*Math.PI/8;
    return [805+Math.cos(a)*r,204+Math.sin(a)*r*1.12].map(Math.round).join(' ');
  };
  const silk=turns(16,i=>'<path d="M805 204L'+ray(i,440)+'"/>')+
    turns(9,j=>{
      const r=[12,24,39,59,83,111,143,179,219][j];
      return '<path d="M'+ray(0,r)+turns(16,i=>'Q'+ray(i+.5,r*.86)+' '+ray(i+1,r))+'"/>';
    });
  const frond = turns(6,i=>{
    const y=-14-24*i, x=0.0019*y*y, w=1-i*.12;
    return '<g transform="translate('+x+' '+y+') scale('+w+')"><path d="M0 0Q-42 3 -59 -33Q-14 -32 0 0M3 -11Q27 -43 65 -34Q44 -2 3 -11"/></g>';
  });
  host.innerHTML=`<svg viewBox="0 0 900 480" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x2=".23" y2="1"><stop stop-color="#102c45"/><stop offset=".56" stop-color="#236262"/><stop offset="1" stop-color="#e59d5c"/></linearGradient>
      <radialGradient id="light"><stop stop-color="#ffcb83" stop-opacity=".58"/><stop offset="1" stop-color="#ffbc68" stop-opacity="0"/></radialGradient>
      <linearGradient id="fur" x2="0" y2="1"><stop stop-color="#f69643"/><stop offset="1" stop-color="#92382b"/></linearGradient>
      <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#ffda75"/><stop offset="1" stop-color="#e47734"/></linearGradient>
      <linearGradient id="thread"><stop stop-color="#ffb63a"/><stop offset=".6" stop-color="#ffe694"/><stop offset="1" stop-color="#c9f6ed"/></linearGradient>
      <g id="leaf"><path d="M0 0Q2 -110 64 -179" fill="none" stroke="currentColor" stroke-width="4"/>${frond}</g>
      <g id="star"><path d="M-9 0 Q0 0 0 -13Q0 0 9 0Q0 0 0 13Q0 0 -9 0" fill="#fff6be"/></g>
      <g id="note"><ellipse rx="10" ry="7" transform="rotate(-20)"/><path d="M7 0V-35Q31 -21 17 -10Q22 -23 11 -23V0Z"/></g>
    </defs>
    <path fill="url(#sky)" d="M0 0H900V480H0Z"/>
    <circle cx="259" cy="240" r="355" fill="url(#light)"/>
    <circle cx="242" cy="218" r="133" fill="#ffdf8c"/>
    <circle cx="242" cy="218" r="144" stroke="#ffe6b0" stroke-width="1" opacity=".55" fill="none"/>
    ${turns(67,i=>'<circle cx="'+(i*127%900)+'" cy="'+(i*i*19%361)+'" r="'+(i%3+.7)*.8+'" opacity=".68" fill="#fbe6ae"/>')}
    <g fill="#f5d397" opacity=".55"><path d="M3 104Q106 105 114 86T179 86H252Q179 113 3 104M335 281Q478 279 511 263T633 273Q565 288 335 281"/></g>
    <path fill="#40685c" d="M0 297Q124 212 360 355Q475 258 607 331Q764 251 900 265V480H0Z"/>
    <path fill="#1e5151" d="M0 363Q127 243 467 392Q598 285 766 355Q812 322 900 301V480H0Z"/>
    <path fill="#10383d" d="M0 375Q162 325 428 428Q523 362 648 382Q723 395 900 328V480H0Z"/>
    <g fill="#38776a" color="#38776a"><use href="#leaf" transform="translate(555 499) rotate(-28) scale(.8)"/><use href="#leaf" transform="translate(777 475) rotate(-68) scale(.89)"/></g>
    <g transform="translate(126 308) rotate(10)">
      <!-- Mane, ears and two half-closed eyes -->
      <path fill="#7a342e" d="M-210 163L-185 -43Q-181 -131 -112 -153L-127 -189Q-59 -186 -21 -168Q21 -202 99 -183L76 -159Q162 -154 176 -74L147 -74Q197 -39 183 38L165 21Q170 79 120 119L132 121Q30 194 -210 201"/>
      <path fill="url(#fur)" d="M-171 122Q-196 -2 -151 -43L-182 -48Q-146 -101 -93 -113L-122 -127Q-67 -178 0 -141L-17 -165Q65 -174 101 -126L95 -145Q143 -132 158 -83L131 -99Q188 -41 163 10L145 -1Q164 63 112 88L120 65Q68 138 -15 129L4 145Q-69 147 -171 122"/>
      <g fill="#ffbc59" stroke="#bd5828" stroke-width="8"><circle cx="-51" cy="-75" r="36"/><circle cx="105" cy="-91" r="35"/></g>
      <g fill="#953c28"><circle cx="-51" cy="-75" r="20"/><circle cx="105" cy="-91" r="19"/></g>
      <path fill="url(#gold)" d="M-56 34Q-88 -66 -18 -98Q35 -126 97 -91Q128 -75 134 -9L127 21L141 16Q132 70 54 81Q-44 89 -77 17Z"/>
      <path fill="#ffcd66" d="M36 -61Q59 -44 89 -65L103 5L60 8Z"/>
      <path stroke="#542328" stroke-width="8" stroke-linecap="round" fill="none" d="M-25 -36Q-9 -49 19 -32M93 -40Q104 -56 117 -52M-20 -15Q-7 -2 18 -10M98 -21Q114 -15 124 -27"/>
      <path d="M52 41Q75 93 111 41Z" fill="#743324"/>
      <path fill="#ffecb7" d="M78 3C22 -27 -8 39 43 50Q72 55 82 35C124 71 154 22 123 3Q103 -9 78 3"/>
      <path fill="#45202a" d="M53 2Q55 -8 109 -8Q122 -7 114 4L89 25Q84 29 77 25Z"/>
      <path d="M65 -1L93 -3" stroke="#bc7360" stroke-width="5" stroke-linecap="round"/>
      <g fill="#914534"><circle cx="35" cy="18" r="3"/><circle cx="51" cy="24" r="3"/><circle cx="34" cy="32" r="3"/><circle cx="114" cy="19" r="3"/></g>
      <path stroke="#ffeac0" stroke-width="2.5" fill="none" d="M30 21Q-21 18 -60 32M36 31Q-24 37 -38 61M118 16Q161 0 195 3M119 27Q172 17 201 38"/>
      <path d="M-112 -68Q-166 32 -67 88M-76 -23Q-90 41 -34 75M-94 -112Q-55 -139 -22 -124M125 60Q104 92 62 106" fill="none" stroke="#ffb748" stroke-width="4"/>
    </g>
    <path fill="#092936" d="M0 417Q201 363 398 446Q541 393 730 425L900 365V480H0Z"/>
    <path fill="url(#gold)" d="M104 423Q147 354 248 386Q291 396 281 439H113ZM277 443Q298 380 373 404Q412 413 411 451Z"/>
    <path fill="none" stroke="#b35731" stroke-width="5" d="M214 437Q208 410 228 399M253 437Q251 411 261 408M346 448Q341 422 354 416M379 451Q381 424 393 428"/>
    <g color="#081f2c" fill="#081f2c">
      <use href="#leaf" transform="translate(-18 484) rotate(9) scale(1.13)"/>
      <use href="#leaf" transform="translate(63 530) rotate(-48) scale(1.15)"/>
      <use href="#leaf" transform="translate(892 491) rotate(-38) scale(1.28)"/>
      <use href="#leaf" transform="translate(691 514) rotate(14) scale(.78)"/>
      <use href="#leaf" transform="translate(1 -42) rotate(109) scale(.95)"/>
      <use href="#leaf" transform="translate(949 -4) rotate(-132) scale(1.36)"/>
    </g>
    <g id="silk" stroke="#dcfffa" fill="none" stroke-width="1.65" opacity=".65">${silk}</g>
    <g fill="#f6fffd">${turns(14,i=>'<circle cx="'+ray(i+3, [83,111,143,179,219][i%5]).split(' ')[0]+'" cy="'+ray(i+3,[83,111,143,179,219][i%5]).split(' ')[1]+'" r="'+(2+i%3)+'"/>')}</g>
    <g id="shine"><use href="#star" x="694" y="204"/><use href="#star" x="746" y="45"/><use href="#star" x="805" y="365"/><use href="#star" x="551" y="110"/></g>
    <g fill="none" stroke="url(#thread)" stroke-linecap="round">
      <path id="route" d="M237 152 C342 7 444 305 544 158 S685 204 694 204" stroke-width="3.8"/>
      <use id="echo1" href="#route" transform="translate(0 14)" opacity=".48"/>
      <use id="echo2" href="#route" transform="translate(0 28)" opacity=".25"/>
    </g>
    <g id="leafTip">
      <path d="M548 374Q593 312 539 235" stroke="#468b71" stroke-width="4" fill="none"/>
      <path d="M559 277Q493 280 465 209Q553 214 559 277" fill="#74a965"/>
      <path d="M559 277Q522 228 465 209Q553 214 559 277" fill="#aac573"/>
      <path d="M565 312Q599 252 654 274Q617 316 565 312" fill="#468b71"/>
    </g>
    <g id="notesSky" fill="#ffdf73">${turns(6,i=>'<use href="#note"/>')}</g>
    <g id="pearls" fill="#dafbfa" stroke="#fff" stroke-width="1.5">
      ${turns(6,i=>'<circle r="'+(4+i%3)+'"/>')}
    </g>
    <g id="bug">
      <g stroke="#0b1f2c" stroke-width="4" stroke-linecap="round" fill="none">
        <path d="M-5 6L-34 24L-66 16M-5 6L-26 34L-48 43M3 4L16 29L-1 51M9 9L36 33L32 54M14 -12Q14 -44 1 -42M28 -17Q33 -41 45 -37"/>
      </g>
      <g id="wings" fill="#cef9f5" fill-opacity=".86" stroke="#fffdda" stroke-width="2">
        <path d="M0 -4Q-58 -101 -81 -62Q-97 -33 0 -4M-4 -7Q-18 -85 -42 -81Q-66 -72 -4 -7"/>
        <path d="M0 -4L-71 -54M-5 -7L-39 -65" stroke="#4c8987"/>
      </g>
      <path d="M3 -9Q-50 -22 -80 3Q-50 24 3 6Z" stroke="#142434" stroke-width="4" fill="#ffbd45"/>
      <path stroke="#142434" stroke-width="11" d="M-59 -6L-55 10M-36 -10L-33 11M-15 -10L-12 9"/>
      <circle r="17" fill="#102334"/><circle cx="23" cy="-5" r="21" fill="#182533"/>
      <ellipse cx="30" cy="-10" rx="11" ry="13" fill="#fff3c9"/>
      <circle cx="34" cy="-9" r="6" fill="#091827"/><circle cx="36" cy="-12" r="2.5" fill="white"/>
      <path d="M37 3L78 -6Q92 -10 94 -28L105 12Q90 0 75 3L39 8Z" fill="url(#gold)" stroke="#78351d" stroke-width="2"/>
      <ellipse cx="100" cy="-9" rx="5" ry="21" transform="rotate(-15 100 -9)" fill="#9d4726" stroke="#ffd867" stroke-width="4"/>
    </g>
  </svg>`;
  const find=id=>host.querySelector('#'+id);
  const route=find('route'), len=route.getTotalLength(), bug=find('bug'), wings=find('wings');
  const pearls=find('pearls');
  const notes=[...find('notesSky').children].map((el,i)=>{
    const d=.07+i*.146,p=route.getPointAtLength(len*d);
    el.setAttribute('transform','translate('+p.x+' '+(p.y+8)+') rotate(9)');
    pearls.children[i].setAttribute('transform','translate('+p.x+' '+p.y+')');
    return {el,d};
  });
  route.style.strokeDasharray=len;
  const web=find('silk'), shine=find('shine');
  const leaf=find('leafTip'), echoes=[find('echo1'),find('echo2')];
  return (f,t,still,count)=>{
    const p=route.getPointAtLength(f*len);
    const caught=f>=1, wave=still ? 0 : Math.sin(t*4), flutter=still ? .85 : .72+.27*Math.sin(t*35);
    const turn=still||count<2 ? 0 : Math.min(1,Math.max(0,(t-4)/1.4));
    const spin=180*(1-Math.cos(Math.PI*turn));
    leaf.style.opacity=count>=2 ? 1 : 0;
    bug.setAttribute('transform','translate('+p.x+' '+(p.y+(caught?0:wave*4)-23*Math.sin(Math.PI*turn))+') rotate('+(caught?32:spin+wave*9-8)+') scale(.87)');
    wings.setAttribute('transform','scale(1 '+(caught ? .65 : flutter)+')');
    route.style.strokeDashoffset=len*(1-f);
    const fade=Math.max(0,(f-.78)/.22);
    route.style.strokeWidth=3.8-1.2*fade;
    route.style.stroke=caught?'#cefcf7':'';
    echoes.forEach((e,i)=>{e.style.opacity=(1-fade)*(i ? .25 : .48)});
    web.style.opacity=.33+f*.57;
    shine.style.opacity=.55+.43*(still?1:Math.sin(t*2.8));
    pearls.style.opacity=fade;
    for(const {el,d} of notes){
      el.style.opacity=(1-fade)*Math.min(1,Math.max(0,(f-d)*14));
    }
  };
}
