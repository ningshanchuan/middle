'use strict';
const mural=(()=>{
  const fill=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const grad=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const mountain=`<path d="M0 175V66Q40 128 84 102L114 67 130 75 155 49 169 60 186 100 215 118 249 96 278 122 298 117 368 142Q450 160 506 89L529 108 553 76 574 102 610 44 635 80 650 68 702 103 760 20V182Z" fill="#77a6a1" opacity=".57"/>
    <path d="M0 160L0 82 50 90 75 127 90 113 131 161 183 133 205 144 232 125 261 145 273 141 308 160 411 175 492 152 522 135 550 148 588 105 620 130 645 80 661 99 702 56 760 85V183Z" fill="#377d79" opacity=".74"/>
    <path d="M0 187V110L70 144 111 140 158 171 200 162 280 184H465Q588 175 682 110L720 128 760 94V195Z" fill="#185865"/>
    <g fill="#fff6d9" opacity=".62"><path d="M-8 114q53-16 183 9l-70 2 105 10-126-2Z"/><path d="M420 131q87-21 220-12l-121 8 67 7Z"/><path d="M265 151q54-17 220 3Z"/></g>`;
  const reed=`<g id="reed" fill="currentColor"><path d="M0 0Q-3-88-46-169Q-6-112 4 0M0 0Q11-134 64-184Q21-121 6 0M4 0Q-25-115-91-106Q-25-95 0 0M0 0Q-12-142 13-221Q-25-148 0 0M0 0Q14-94 58-93Q30-99 18-68Z"/><path d="M8-196q-5-35 15-56l-4 27-4-6-1 18Z"/></g>`;
  const sun=`<circle cx="246" cy="89" r="68" fill="#ffe9af" opacity=".4"/><circle cx="246" cy="89" r="55" fill="#fff3be"/>`;
  const bird=`<g id="bird">
   <ellipse cx="550" cy="191" rx="108" ry="9" fill="#103a46" opacity=".6"/>
   <path fill="#172f43" d="M657 162l52-11-41 25 21 1q-47 17-146 15-50-1-65-17-14-15 1-46 23-49-13-44l-34 2q-22-6-8-22 15-23 55-5 42 19 37 66 38-11 88 23Z"/>
   <path fill="#fff0bf" d="M423 79q35-25 65 13-9-11-17-5-15 25-31 2Z"/>
   <path fill="#db973b" d="M441 77l-85 31q-5-17 69-39Z"/><path d="M361 101l73-26-6 6-72 27Z" fill="#974923"/>
   <path fill="#476072" d="M426 62q32-22 69 16Q457 58 426 62M489 74q24 16 19 51l-8-7Z"/>
   <circle cx="448" cy="69" r="7" fill="#ffdc72"/><circle cx="447" cy="70" r="4" fill="#102838"/><circle cx="445" cy="68" r="1.6" fill="white"/>
   <path d="M503 169q27-82 162 0-95 23-162 0Z" fill="#38556b"/>
   ${fill(6,i=>`<path d="M${516+i*13} ${156-i*3}q11 25 67 14-38 0-67-14" fill="#829797"/>`)}
   <path d="M476 141q-7 48 67 48-51-12-67-48" fill="#efe0ad"/></g>`;
  const fish=`<g id="swim"><g id="fish">
    <g id="tail" fill="#f7d77d"><path d="M-50-4C-86-9-89-42-130-38Q-111-30-109-13L-121-15-104 0-126 38Q-87 28-81 15L-51 7Z"/>
    <path fill="#c68b37" d="M-75 4l-42 28 18-23-5 7ZM-69 1l-43-24 13 14-5-3Z"/></g>
    <path fill="#cb7631" d="M-44-19Q-12-76 32-24L44-17M0 22q-1 34-50 24l13-27"/>
    <path fill="url(#gold)" d="M-77-4C-35-29-8-48 40-29Q70-18 78 0L70 2 76 7Q27 57-42 21L-77 6Z" stroke="#ffebad" stroke-width="2"/>
    <path d="M34-27Q5 3 40 25M32-22Q21 2 43 20" stroke="#b8662a" stroke-width="2.5" fill="none"/>
    <path fill="#db7732" d="M15 4Q9 39-25 30Z"/>
    <circle cx="51" cy="-7" r="12" fill="#fff3b4"/><circle cx="53" cy="-7" r="8" fill="#1f353a"/><circle cx="55" cy="-10" r="3" fill="white"/>
   </g><g id="fishDetail" fill="none"><circle r="32" stroke="#442715" stroke-width="7"/><circle stroke="#fff0a0" stroke-width="4" stroke-dasharray="8 5" r="32"/></g></g>`;
  document.getElementById('stream').innerHTML=`<defs>${grad('sky','#87c8c6','#f6dcaa','#ffb16b')}${grad('sea','#529f98','#16747b','#0a4459','#092d41')}${grad('gold','#df762d','#ffbf50','#fff0b6')}${reed}</defs>
    <rect width="760" height="208" fill="url(#sky)"/>${sun}${mountain}
    <path d="M0 181Q160 192 352 185T760 178V430H0Z" fill="url(#sea)"/>
    <path d="M166 187L34 430H87L243 187M307 187L128 430H187L345 187M405 187L280 417 464 187" fill="#c7f6ce" opacity=".08"/>
    ${fill(24,i=>`<path d="M${i*101%720} ${185+i*47%54}q32 -4 80 1t48 2" fill="none" stroke="#fff8cf" stroke-width="${i%3+1}" opacity="${.14+i%5*.09}"/>`)}
    ${fill(12,i=>`<path d="M${183+i*43%101} ${187+i*5}h${24+i*13%85}" stroke="#ffdf94" stroke-width="${.8+i%4}" opacity="${.8-i*.05}"/>`)}
    <g fill="none" stroke="#162f40" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
     <path d="M585 184l12 32 25 7-9 5M554 184l-5 32 19 11-13 3"/></g>
    ${bird}
    <g stroke="#c4ece2" stroke-width="2" fill="none"><path d="M408 193q102 13 298 0M425 202q99 11 235 0M462 209q81 8 127 2"/></g>
    ${fill(32,i=>`<circle cx="${(i*137)%745}" cy="${235+(i*79)%196}" r="${i%4+1}" fill="#c4ffff" opacity=".29"/>`)}
    <path d="M0 354Q43 383 102 378L129 411Q244 381 295 425Q450 394 501 413L608 396 640 372 716 368 760 347V430H0Z" fill="#082f40"/>
    ${fill(8,i=>`<use href="#reed" transform="translate(${[5,34,90,151,625,678,724,760][i]} 435) scale(${i<4?1:-1} ${[1.3,.9,.57,.3,.41,.66,.96,1.25][i]})" color="${i%2?'#0c5356':'#082938'}"/>`)}
    <path id="route" stroke="#ffe28c" stroke-width="3" fill="none" stroke-dasharray="7 8"/>
    <g id="splash" fill="none" stroke="#d0fff1" stroke-width="4" stroke-linecap="round">
     <path d="M393 259Q468 241 499 273T466 336M388 248Q473 220 515 270T514 322"/>
     ${fill(10,i=>`<circle cx="${477+i*47%93}" cy="${235+i*37%92}" r="${i%5+2}"/>`)}</g>
    ${fish}
    <circle id="focusFish" fill="none" stroke="#ffe593" stroke-width="3" stroke-dasharray="7 4" r="33"/>`;
  const $=id=>document.getElementById(id);
  const pole=`<g id="pole"><path d="M0 0V279" stroke="#552f23" stroke-width="10"/><path d="M-2 0V279" stroke="#e59847" stroke-width="3"/>
    <path d="M5 10Q43 -3 68 14T134 13L108 39 131 65Q95 81 54 62L5 65Z" fill="#b63522"/>
    <path d="M6 15Q43 3 68 19T115 22L90 40 115 60Q95 70 54 57L6 60Z" stroke="#ffe391" stroke-width="3" fill="none"/>
    <circle cx="40" cy="34" r="13" fill="#ffc05c"/><circle r="8" fill="#f8ad3a" stroke="#783d2f" stroke-width="3"/>
    <path d="M-22 288L-16 270H16L22 288Z" fill="#4b4d4b"/></g>`;
  $('shrine').innerHTML=`<defs>${grad('mist','#edb486','#fff1c4','#5da096')}${grad('tiles','#193446','#408384','#13374b')}${grad('yard','#82a785','#ecd69f','#d39664')}${pole}
    <g id="window"><rect x="-40" y="233" width="80" height="77" fill="#ffd181" stroke="#6a362b" stroke-width="8"/>
    <path d="M-36 271H36M0 236V306M-18 236V306M18 236V306M-36 247H36M-36 295H36" stroke="#633832" stroke-width="4"/></g></defs>
    <rect width="760" height="430" fill="url(#mist)"/>${sun}<g transform="translate(0 65) scale(1 1.15)">${mountain}</g>
    <path fill="url(#yard)" d="M0 255Q346 239 760 259V430H0Z"/>
    <path fill="#35645e" d="M0 280Q110 236 227 273L161 320 0 369ZM760 254Q684 243 547 281L760 352Z"/>
    ${fill(24,i=>`<ellipse cx="${(i*139)%766}" cy="${344+i*37%91}" rx="${7+i%5*6}" ry="2" fill="#9d6545" opacity=".35"/>`)}
    <g id="rear"><use href="#pole" x="468" y="28"/></g>
    <path d="M115 365L181 326H652L709 357 564 376Z" fill="#744f3c" opacity=".5"/>
    <path d="M279 430L322 346H445L534 430" fill="#fee4ac"/>
    <path d="M158 349H602V370H158Z" fill="#65574d"/><path d="M175 195H585V348H175Z" fill="#eeae68"/>
    ${fill(4,i=>`<rect x="${[173,293,445,565][i]}" y="202" width="23" height="148" fill="#8d3624"/><rect x="${[178,298,450,570][i]}" y="202" width="5" height="137" fill="#ca5832"/>`)}
    <path d="M154 179H606L581 226H179Z" fill="#632e24"/>
    <path d="M123 159Q212 182 260 95H500Q548 182 637 159L594 202H166Z" fill="url(#tiles)" stroke="#183e47" stroke-width="6"/>
    ${fill(23,i=>`<path d="M${261+i*10.8} 101Q${241+i*12.7} 159 ${162+i*19.8} 184" fill="none" stroke="#6db0a1" stroke-width="2"/>`)}
    <path d="M94 141Q155 189 380 183Q605 189 666 141Q644 182 601 195H159Q116 182 94 141M238 79L267 89H493L522 79 510 101H250Z" stroke="#1b4246" stroke-width="5" fill="#dfab58"/>
    <rect x="332" y="191" width="96" height="33" rx="5" fill="#174957" stroke="#e2ae56" stroke-width="5"/>
    <path d="M365 206l15-10 15 10-15 11Z" fill="#fce29a"/>
    <rect x="317" y="228" width="126" height="122" fill="#422930"/>
    <g id="doors"><path d="M318 228L343 241V347L318 350ZM442 228L417 241V347L442 350Z" fill="#a4492a" stroke="#efad50" stroke-width="3"/>
    <circle cx="336" cy="288" r="4" fill="#ffe495"/><circle cx="424" cy="288" r="4" fill="#ffe495"/></g>
    <g id="statue" fill="#f8bd5e"><ellipse cx="380" cy="276" rx="27" ry="34" fill="#bc6039"/><circle cx="380" cy="251" r="6"/><circle cx="380" cy="267" r="12"/><path d="M355 313Q364 258 380 284Q396 258 405 313Z"/><rect x="349" y="314" width="62" height="8"/><path d="M368 286l18 19 8-17" stroke="#cd7336" stroke-width="3" fill="none"/></g>
    <g id="windows"><use href="#window" x="245"/><use href="#window" x="515"/></g>
    ${fill(3,i=>`<path fill="#bba585" stroke="#806951" stroke-width="3" d="M${307-13*i} ${350+i*12}h${146+i*26}v12H${307-13*i}Z"/>`)}
    <g id="front"><use href="#pole" x="607" y="108"/></g>
    <g id="ring" stroke="#502b22" stroke-width="9" fill="none"><circle r="44"/><circle r="44" stroke="#ffec80" stroke-width="5"/></g>
    <g id="twin" stroke="#502b22" stroke-width="9" fill="none"><circle r="44"/><circle r="44" stroke="#ffec80" stroke-width="5"/></g>`;
  function temple(part,front){
    $('front').style.display=front?'':'none';
    $('rear').style.display=front?'none':'';
    const [x,y,r]=[[380,286,73],[329,287,37],[380,285,38],[245,270,53],front?[607,363,40]:[469,59,46]][part];
    $('ring').setAttribute('transform',`translate(${x} ${y}) scale(${r/44})`);
    const pair=part===1||part===3;
    $('twin').style.display=pair?'':'none';
    if(pair)$('twin').setAttribute('transform',`translate(${760-x} ${y}) scale(${r/44})`);
  }
  const transitions=[];
  function river(frame,animate,previous){
    const stops=[205,270,325,381,342,314,292,268,247,205];
    const x=stops[frame], turned=frame>=4,y=turned?338:283;
    const set=(id,value)=>$(id).setAttribute('transform',value);
    for(const a of transitions.splice(0))a.cancel();
    set('swim',`translate(${x} ${y}) scale(${turned?-1:1} 1)`);
    $('splash').style.opacity=frame===4?1:turned ? .42 : 0;
    $('route').setAttribute('d',turned?`M90 283H417C518 283 510 338 423 338H${x}`:`M60 283H${x}`);
    const point=[null,[562,148],[453,59],[583,210],null,[-95,0],[0,-11],[51,-7],[27,0],null][frame];
    $('focusFish').style.display=point&&!turned?'':'none';
    $('fishDetail').style.display=point&&turned?'':'none';
    if(point)set(turned?'fishDetail':'focusFish',`translate(${point.join(' ')})`);
    if(animate&&frame===4){
      transitions.push(
        $('swim').animate([`translate(${stops[previous]}px,283px)`,'translate(425px,288px) rotate(18deg) scaleX(.77)','translate(436px,315px) scaleX(-.35)','translate(342px,338px) scaleX(-1)'].map(transform=>({transform})),{duration:820,easing:'ease-in-out'}),
        $('splash').animate([{opacity:0,transform:'translate(-42px,16px)'},{opacity:0,offset:.35},{opacity:1,transform:'translate(0,0)'}],{duration:820})
      );
    }else if(animate&&(frame===0||previous===frame-1)){
      const at=pos=>({transform:`translate(${pos}px,${y}px) scaleX(${turned?-1:1})`});
      transitions.push($('swim').animate([at(frame===0?60:stops[previous]),at(x)],{duration:frame===0?1700:780,easing:'ease-out'}));
    }
  }
  function freeze(paused){
    for(const a of transitions){
      if(paused&&a.playState==='running')a.pause();
      if(!paused&&a.playState==='paused')a.play();
    }
  }
  return {temple,river,freeze};
})();
