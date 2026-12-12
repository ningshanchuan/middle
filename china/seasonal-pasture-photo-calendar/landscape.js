/* Original vector illustrations. All scenery is built once. Motion uses transforms. */
(() => {
  const many = (n, draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
  const use = (id,x,y,s=1,extra='') => '<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+s+')" '+extra+'/>';
  const path = (d,fill,attr='') => '<path d="'+d+'" fill="'+fill+'" '+attr+'/>';
  const line = (d,c,w) => path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"');
  const noise = i => Math.abs(Math.sin(i*217.35+44)*1047)%1;
  const sheep = (x,y,s,i) => '<g transform="translate('+x+' '+y+') scale('+s+')"><ellipse rx="24" ry="4" fill="#163a3b" opacity=".24"/><g class="wool" style="animation-delay:-'+(i%7)*.44+'s">'+use('ewe',0,0)+'</g></g>';
  const defs = `<defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--top)"/><stop offset=".66" stop-color="var(--haze)"/></linearGradient>
    <linearGradient id="meadow" x2=".18" y2="1"><stop stop-color="var(--grass)"/><stop offset="1" stop-color="var(--deep)"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#fff7c5" stop-opacity=".9"/><stop offset="1" stop-color="#ffefa8" stop-opacity="0"/></radialGradient>
    <g id="ewe">
      <path d="M-15 -14L-13 0M12 -12L14 0M4 -12L3 -1M-7 -10L-7 -2" fill="none" stroke="#352e30" stroke-width="3" stroke-linecap="round"/>
      <path d="M-18 -20Q-26 -26 -23 -14L-18 -15" fill="#f4e4c7"/>
      <path d="M-20 -17Q-21 -25 -14 -25Q-11 -31 -5 -28Q1 -32 7 -28Q16 -29 17 -22Q22 -14 14 -9Q11 -4 6 -7Q1 -4 -5 -7Q-12 -5 -15 -9Q-22 -10 -20 -17" fill="#e3d3b7"/>
      <path d="M-20 -17Q-21 -25 -14 -25Q-11 -31 -5 -28Q1 -32 7 -28Q16 -29 17 -22Q16 -13 8 -14Q4 -9 -3 -12Q-10 -9 -13 -14Q-19 -13 -20 -17" fill="#fffbea"/>
      <path d="M14 -23Q20 -28 24 -20L26 -14Q22 -7 16 -13L13 -19L8 -20Q7 -25 14 -23" fill="#423538"/>
      <circle r="1.35" cx="20" cy="-19" fill="white"/><path d="M13 -24Q16 -31 21 -25L22 -23Z" fill="#fffae4"/>
    </g>
    <g id="fir">
      <path d="M0 0V-48" stroke="#5b4c3a" stroke-width="4"/>
      <path d="M0 -78L-12 -49L-6 -51L-18 -29L-9 -31L-23 -7L-2 -12L18 -8L10 -27L16 -25L5 -50L11 -46Z" fill="currentColor"/>
      <path d="M0 -78L-12 -49L-6 -51L-18 -29L-9 -31L-23 -7L-4 -15L-2 -32L-8 -30L0 -52Z" fill="#f8e3a9" opacity=".23"/>
    </g>
    <g id="hut">
      <ellipse cy="2" rx="48" ry="8" fill="#2d393b" opacity=".25"/>
      <path d="M-42 -25H42V0Q0 9 -42 0Z" fill="#d8b995"/>
      <path d="M-42 -25H12V3Q-23 5 -42 0Z" fill="#fff4d4"/>
      <path d="M-45 -24Q-33 -40 -12 -44L-10 -48H8L10 -44Q33 -41 45 -24Q0 -16 -45 -24" fill="#fffbec"/>
      <path d="M-41 -19Q0 -12 41 -19M-42 -6Q0 2 42 -6" fill="none" stroke="#a85939" stroke-width="3"/>
      <path d="M-10 4V-17H5V4" fill="#614940"/>
    </g>
    <g id="winterHouse">
      <ellipse cy="3" rx="54" ry="8" fill="#42677e" opacity=".28"/>
      <path d="M-43 0V-28L-20 -47H41V0Z" fill="#97593e"/>
      <path d="M4 0V-27H41V0M-26 0V-21H-13V0" fill="#553c39"/>
      <path d="M-24 -46H41L51 -24H4Z" fill="#afcce0"/>
      <path d="M-50 -25L-21 -51H41L51 -29H4L-21 -43L-40 -25Z" fill="#fffdf5"/>
      <path d="M20 -37V-58H30V-37" fill="#624341"/>
      <path d="M18 -58H32" stroke="#fff" stroke-width="4"/>
      <path d="M12 -19H22V-9H12ZM25 -19H35V-9H25Z" fill="#ffd283"/>
      <circle cx="23" cy="-14" r="25" fill="url(#glow)" opacity=".48"/>
    </g>
    <g id="puff" fill="#fff"><path d="M0 0Q17 -8 35 -6Q44 -22 66 -17Q84 -44 119 -17Q151 -19 160 -8L215 0Z"/></g>
    <path id="tuft" d="M0 0Q-3 -8 -8 -12L-2 -8L1 -18L3 -6L11 -12L5 0Z"/>
  </defs>`;
  const mtn = `<path d="M-40 215L130 132L265 199L425 90L487 161L550 114L685 213L830 103L930 161V400H-40" fill="var(--mist)"/>
    <path d="M-50 246L126 157L192 201L308 139L354 161L420 115L452 128L546 48L596 102L614 91L694 174L765 121L790 139L812 116L940 219V383H-50Z" fill="var(--rock)"/>
    <path d="M546 48L522 103L530 128L472 221L559 172L573 211L613 170L672 211L614 91L596 102ZM308 139L269 221L358 177ZM765 121L741 194L790 139L812 116L800 173L932 227L930 313L690 249Z" fill="var(--shade)"/>
    <path d="M354 161L420 115L452 128L546 48L596 102L614 91L688 169L624 126L629 143L604 118L597 123L576 102L585 136L545 83L523 109L520 99L475 149L474 136L444 165L420 137Z M250 170L308 139L354 161L310 152L292 173L295 157Z M714 158L765 121L790 139L812 116L884 174L813 137L782 164L764 140Z" fill="#fff9ec"/>
    <path d="M546 48L523 109L541 85L538 101L553 90L585 136L576 102L597 123L587 99ZM614 91L604 118L629 143L624 126L688 169Z" fill="#c6dfea"/>
    <path class="cap" d="M195 202L308 139L354 161L420 115L452 128L546 48L596 102L614 91L694 174L765 121L790 139L812 116L916 199L803 164L785 188L762 161L701 223L593 157L589 191L552 134L513 190L514 150L427 207L420 160L348 211L316 172Z" fill="#fff" opacity=".76"/>`;
  const firs = (n,x,y,step,h,col) => '<g color="'+col+'">'+many(n,i=>use('fir',x+i*step,y(i),h*(.46+noise(i)*.8)))+'</g>';
  const art = document.querySelector('#range');
  art.innerHTML = defs + `<rect width="900" height="540" fill="url(#sky)"/>
    <g id="sun"><circle cx="693" cy="83" r="133" fill="url(#glow)"/><circle cx="693" cy="83" r="37" fill="#fff9d6"/></g>
    <g class="moon"><circle cx="693" cy="83" r="105" fill="url(#glow)" opacity=".56"/>
      <path d="M706 51A35 35 0 1 0 724 96A32 32 0 0 1 706 51" fill="#fff8df"/></g>
    <g class="clouds" opacity=".64">${use('puff',665,131,.93)+use('puff',268,84,.75)+use('puff',-25,52,.7)}</g>
    ${mtn}
    <path d="M-10 199Q155 154 377 247Q510 259 620 216Q806 147 920 209V411H-10" fill="var(--mist)"/>
    <path d="M0 305Q330 285 470 254T900 179V386H0Z" fill="var(--ridge)"/>
    ${firs(64,0,i=>329-i*1.7+12*Math.sin(i/6),15,.59,'var(--wood)')}
    <path d="M0 262Q163 234 368 284T900 262V457H0Z" fill="var(--grass)"/>
    <path d="M0 311Q215 259 398 311Q610 345 900 248V366L0 433Z" fill="var(--ridge)"/>
    ${firs(18,715,i=>312-i*2.7,12,1.1,'var(--wood)')}
    <path d="M0 371Q229 302 430 336Q632 359 900 276V540H0Z" fill="url(#meadow)"/>
    <path d="M900 291Q740 348 566 351Q741 368 900 328ZM0 377Q221 322 399 344L93 410Z" fill="var(--straw)" opacity=".73"/>
    <path d="M-40 525Q119 425 398 407Q703 392 679 369Q660 351 531 337Q802 355 675 395Q651 405 415 430T140 548" fill="var(--dust)" opacity=".85"/>
    <g id="camp">
      <g class="yurts">${use('hut',430,337,.91)+use('hut',360,333,.58)}</g>
      <g class="homes">${use('winterHouse',363,327,.58)+use('winterHouse',436,337,.92)}</g>
    </g>
    ${firs(9,30,i=>382-i*3,32,1.52,'var(--wood)')}
    ${many(70,i=>use('tuft',noise(i)*900,375+noise(i+3)*133,.3+.55*noise(i+7),'fill="var(--straw)" opacity=".66"'))}
    <g class="smallFlock">${many(20,i=>`<g class="traveller" style="animation-delay:-${i*1.3}s">
      <g class="facing">${use('ewe',0,noise(i)*12-6,.34+noise(i+3)*.13)}</g></g>`)}</g>
    <g class="flock">${[[311,427,.89],[369,409,.82],[415,419,1.02],[487,394,.78],[542,412,.96],[609,388,.87],[673,403,.99],[429,459,1.55],[497,469,.87],[576,454,1.48],[641,468,.77],[735,452,1.58],[805,424,1.1]].map((v,i)=>sheep(...v,i)).join('')}</g>
    ${firs(4,866,i=>432+i*5,24,2.7,'var(--wood)')}
    <path d="M0 433Q217 505 411 496T900 441V540H0Z" fill="var(--deep)"/>
    <g class="blooms">${many(50,i=>{const x=noise(i+3)*900,y=491+noise(i+12)*48; return use('tuft',x,y,.83,'fill="var(--grass)"')+'<circle cx="'+x+'" cy="'+(y-14)+'" r="3" fill="'+(i%2?'#ffd98d':'#fff3ed')+'"/>'})}</g>
    <g class="flakes" fill="#fff">${many(60,i=>'<circle r="'+(1+noise(i)*2)+'" cx="'+(noise(i+7)*930)+'" cy="'+(noise(i+4)*600-75)+'"/>')}</g>`;
  const trail = document.querySelector('#trail');
  trail.innerHTML = `<rect width="720" height="370" fill="#dceff2"/>
    <g transform="scale(.8 .9)" style="--rock:#879eac;--shade:#597585;--mist:#b9d0d6">${mtn}</g>
    <path d="M0 119L162 38L251 167L320 191L389 161L457 66L720 213V370H0" fill="#547673"/>
    ${firs(11,0,i=>193+i*4,17,1.1,'#254e49')}
    <path d="M0 158Q150 296 290 203Q339 172 406 204L720 121V370H0" fill="#97af70"/>
    <path d="M0 308Q112 327 248 234T452 249" fill="none" stroke="#e9d09b" stroke-width="38"/>
    ${line('M0 308Q112 327 248 234T452 249','#926b44',3).replace('stroke-linecap','stroke-dasharray="6 10" stroke-linecap')}
    ${use('hut',73,253,1.15)}
    <g id="plots">${many(6,i=>'<g transform="translate('+(484+i%3*84)+' '+(207+Math.floor(i/3)*82)+')"><rect x="-38" y="-32" width="76" height="74" rx="15" fill="currentColor" stroke="#55472d" stroke-width="2"/><g class="grass">'+use('tuft',-14,11,1.3,'fill="#163d34"')+use('tuft',13,23,1.65,'fill="#214b39"')+use('tuft',9,-6,1.05,'fill="#fff4b0"')+'</g></g>')}</g>
    <g id="drift"><path d="M-121 20Q-109 -16 -79 -12Q-50 -53 -19 -32Q7 -47 39 -25Q90 -40 117 8L120 28Q77 39 4 35Q-63 39 -118 29Z" fill="#fcfdff" stroke="#678698" stroke-width="3"/>
    ${line('M-89 12Q-60 4 -34 16T37 19M30 -5Q54 -17 87 2','#c4dfea',6)}
    ${line('M-24 -4H24 M-24 -4l10 -9 M-24 -4l10 9 M24 -4l-10 -9 M24 -4l-10 9','#355b72',5)}</g>
    <g id="waiting">${sheep(0,0,1.22,0)+sheep(-61,17,1.1,1)+sheep(-28,39,.8,2)}</g>`;
  const dawn = document.querySelector('#dawn');
  dawn.innerHTML = `<g id="lens">
    <rect width="600" height="345" fill="#f8dabc"/><circle cx="145" cy="82" r="42" fill="#fff7dd"/>
    <g style="--mist:#eabfa0;--rock:#aa8d95;--shade:#725f79" transform="translate(-53 78) scale(.82 .53)">${mtn}</g>
    <path d="M0 206Q271 136 600 233V345H0" fill="#716872"/>
    <path d="M0 280Q230 259 600 121V345H0" fill="#576757"/>
    <path d="M0 325Q280 246 600 224V345H0" fill="#384f49"/>
    ${many(116,i=>{const x=noise(i)*600,y=290-.205*x+noise(i+9)*85;return use('ewe',x,y,.12+noise(i+16)*.19)})}
    ${many(17,i=>use('ewe',180+25*i,317-i*4+noise(i)*20,.4+noise(i+4)*.4))}</g>`;
  // Small observation sketches keep the source desk usable offline.
  window.pastureSketch = type => {
    let body = '';
    if(type===0) body = `<path d="M0 80H480V130H0" fill="#c5cabc"/>
      ${many(4,i=>'<g transform="translate('+(12+i*115)+' '+(i%2?63:80)+')"><path d="M0 0H94V38H0" fill="#8d8876"/><path d="M-4 -6H97V0H-4" fill="#f9f2de"/><rect x="23" width="12" height="38" fill="#3b423f"/></g>')}
      ${use('hut',133,132,1.27)}${many(30,i=>use('ewe',165+10*i,168-i*.9+noise(i)*16,.52))}`;
    if(type===1) body = `<path d="M0 154L480 35V192H0" fill="#858874"/>
      <g transform="translate(270 81)" fill="#292b2c">
        <path d="M-16 0L-23 -10L-28 -9L-31 -13L-23 -19L-23 -23L-19 -19L-9 -9Q3 -6 14 -9Q25 -10 24 9L19 1L17 -2L17 11H14L11 0H-10L-14 11H-17Z"/>
        <circle cx="-3" cy="-25" r="4"/><path d="M-7 -21H0L4 -8H-9Z"/>
        ${line('M-3 -16L-16 -12M-3 -8L-7 2','#292b2c',3)}
      </g>${many(86,i=>use('ewe',noise(i)*488,176-noise(i)*.21*485+noise(i+5)*70,.3+noise(i+4)*.37))}`;
    if(type===2) body = `<path d="M125 192Q375 110 272 90T330 16" stroke="#d7d4c5" fill="none" stroke-width="90"/>
      ${firs(9,5,i=>195-i*12,22,1.6,'#425456')+firs(8,334,i=>80+i*17,22,1.5,'#425456')}
      ${many(66,i=>use('ewe',318-i*2.5+32*Math.sin(i/6)+(noise(i)-.5)*(10+i*1.4),29+i*2.45,.12+i*.009))}`;
    if(type===3) body = `<path d="M0 190L321 42L480 0L480 52L359 64L74 192" fill="#8c8c81"/>
      ${many(36,i=>use('ewe',91+i*10,144-i*3+noise(i)*22,.44))}
      <g transform="translate(87 122)" fill="#474f4e"><rect x="0" y="20" width="112" height="34" rx="7"/><path d="M5 20V-22H60V20M13 14H45V-14H13" fill-rule="evenodd"/><rect y="43" width="116" height="23" rx="12" fill="#222f34"/><path d="M103 29L139 44L133 22H149L161 63H143L140 51L103 37"/></g>`;
    return '<svg aria-hidden="true" viewBox="0 0 480 192"><rect width="480" height="192" fill="#f3efde"/><path d="M0 64L70 19L124 50L194 14L265 56L358 9L480 74V82H0" fill="#a5b4b5"/>'+body+'</svg>';
  };
})();
