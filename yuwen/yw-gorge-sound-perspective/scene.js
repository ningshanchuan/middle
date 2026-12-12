/* Original gouache-style landscape. Build all terrain and track marks once. */
function drawGorge(host) {
  let seed=765;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path=(d,c,opacity=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+opacity+'"/>';
  const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
  const use=(id,x,y,k=1)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') scale('+k+')"/>';
  function ridge(points,c,jag){
    let d='M0 460',prev;
    for(const p of points){
      if(prev){
        const n=Math.ceil((p[0]-prev[0])/4);
        for(let i=1;i<n;i++)d+='L'+Math.round(prev[0]+(p[0]-prev[0])*i/n)+' '+Math.round(prev[1]+(p[1]-prev[1])*i/n+rand()*jag);
      }
      d+='L'+p.join(' ');prev=p;
    }
    return path(d+'V460Z',c);
  }
  const cliff=(flip)=>`<g transform="${flip?'translate(900) scale(-1 1)':''}">
    <path d="M0 132L30 151 55 186 99 190 123 205 154 203 182 207 201 211 192 227 202 231 192 272 212 304 220 354 251 398 254 416 301 460H0Z" fill="url(#rock)"/>
    ${path('M201 211L174 220 162 246 164 295 153 327 187 302 206 315 192 271 201 231 192 227','#538583',.72)}
    ${path('M181 227L169 253 177 241 167 294 184 266 180 294 195 304 185 263 199 231','#9caa91',.6)}
    ${path('M193 215L182 230 189 229 179 250 198 232 191 226 201 211M211 305L201 328 217 370 209 321','#ffcf88',.85)}
    ${path('M0 133L61 189 100 191 120 204 151 203 200 211 149 218 106 214 68 220 40 209 0 206','#dfab69')}
    ${path('M0 147L102 204 146 208 180 210 108 211 81 215 0 204','#906f49')}
    ${many(20,i=>{const x=Math.round(rand()*155),y=Math.round(220+rand()*145);return path('M'+x+' '+y+'l18 -16 -8 22 1 26 -13 46 4 -40 -11 2Z',i%2?'#578581':'#0b2235',.32)})}
    ${many(17,i=>use('pine',i*4,155+i*3, (.3+rand())*(1-i/25)))}
    ${many(14,i=>use('pine',132+i*9,327+i*10+rand()*40,.22+rand()*.55))}
    <path d="M184 173L182 214M184 181L155 211" stroke="#372b2c" stroke-width="5"/>
    <path d="M180 177h8m-8 4h8" stroke="#e5ba78" stroke-width="2"/>
  </g>`;
  host.innerHTML=`<svg viewBox="0 0 900 460" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f1a474"/><stop offset=".32" stop-color="#ffe1a2"/><stop offset=".72" stop-color="#f9ebca"/></linearGradient>
      <linearGradient id="back" x2="0" y2="1"><stop stop-color="#77959a"/><stop offset=".55" stop-color="#ffd598"/></linearGradient>
      <linearGradient id="middle" x2="0" y2="1"><stop stop-color="#2d626c"/><stop offset=".62" stop-color="#92b7a1"/><stop offset=".96" stop-color="#fadda7"/></linearGradient>
      <linearGradient id="near" x2=".2" y2="1"><stop stop-color="#184151"/><stop offset=".64" stop-color="#337076"/><stop offset="1" stop-color="#80aca1"/></linearGradient>
      <linearGradient id="rock" x2="0" y2="1"><stop stop-color="#315154"/><stop offset="1" stop-color="#081d30"/></linearGradient>
      <linearGradient id="water" x2=".1" y2="1"><stop stop-color="#fff9cf"/><stop offset=".35" stop-color="#ffdb88"/><stop offset="1" stop-color="#64ccc2"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#fffde1"/><stop offset="1" stop-color="#ffffcb" stop-opacity="0"/></radialGradient>
      <linearGradient id="fade" x2="0" y2="1"><stop stop-color="#0c2036" stop-opacity="0"/><stop offset="1" stop-color="#0c2036" stop-opacity=".85"/></linearGradient>
      <g id="pine" fill="#102d38">
        <path d="M-2 0L0 -75 3 0Z"/>
        ${many(12,i=>path('M0 '+(-80+i*5)+'l'+(-3-i*1.4)+' '+(9+rand()*8)+' 6 -3 -3 5 '+(i+2)+' -4 5 2 -1 -2 '+(i+1)+' 1Z','currentColor'))}
      </g>
      <path id="hawk" d="M-37 -6Q-25 -11 -16 -8L-3 -2L0 -5L3 -4L2 -2Q19 -17 38 -9L27 -9L33 -6Q18 -9 9 1L3 2L6 7H-5L-2 2L-11 1Q-22 -6 -33 -3L-26 -6Z" fill="#263843"/>
      <g id="walker"><path d="M-4 0l2 -12 -4 -8 4 -10 6 2 2 8 5 3 -1 2 -6 -1 1 16h-3l-2 -10 -2 10Z" fill="#142837"/><circle cy="-32" r="4" fill="#342e31"/><path d="M-7 -33l6 -4 8 4Z" fill="#543a2c"/></g>
      <g id="ox" fill="#182c37"><path d="M-19 -21Q-12 -25 4 -21L10 -23 18 -17 15 -10 10 -10 7 -14 4 -10 5 0H2L0 -10H-11L-14 0H-17L-16 -13 -18 -17 -22 -6 -21 -19Z"/><path d="M11 -18Q3 -20 4 -26Q8 -21 14 -21L19 -26 17 -18Z"/><path d="M-16 -20l2 -9h14l3 10Z" fill="#904630"/><path d="M-8 -29v9M9 -12v4" stroke="#ffd083" stroke-width="3"/></g>
    </defs>
    <rect width="900" height="460" fill="url(#sky)"/>
    <circle cx="526" cy="101" r="135" fill="url(#halo)"/><circle cx="526" cy="101" r="49" fill="#fffae1"/>
    <g id="clouds" fill="#fff5d1" opacity=".6">${many(18,()=>`<path transform="translate(${rand()*900} ${24+rand()*116}) scale(${.25+rand()})" d="M-91 0Q-83 -3 -26 -4Q-24 -10 4 -9Q31 -9 38 -4L123 0Z"/>`)}</g>
    ${ridge([[0,85],[113,21],[247,93],[297,73],[374,129],[405,105],[457,136],[503,120],[542,132],[593,112],[669,65],[719,95],[782,43],[900,12]],'url(#back)',7)}
    ${ridge([[0,21],[88,36],[170,104],[242,85],[270,103],[317,149],[353,145],[430,192],[475,209],[542,159],[609,155],[713,100],[738,107],[861,40],[900,29]],'#a1a99a',5)}
    ${ridge([[0,28],[92,55],[145,101],[197,113],[264,165],[315,171],[371,226],[438,249],[464,238],[509,244],[533,209],[579,193],[634,149],[671,141],[759,71],[846,29],[900,17]],'url(#middle)',9)}
    ${path('M0 174Q454 274 659 176L573 271 346 284Z','#ffe6ad',.28)}
    ${ridge([[0,40],[93,117],[169,139],[219,171],[259,216],[312,230],[377,291],[464,307],[518,286],[568,244],[594,245],[632,218],[663,188],[689,186],[739,142],[815,79],[900,61]],'url(#near)',6)}
    <path d="M465 240Q419 261 476 266Q551 275 436 297Q328 323 461 332Q644 345 461 386Q358 411 447 460H337Q291 408 439 377Q586 346 451 342Q286 322 427 294Q532 275 473 268Q416 262 465 240" fill="url(#water)"/>
    <g fill="none" stroke="#fff6c7" stroke-linecap="round"><path d="M511 278q-5 7 -56 15M420 298l-25 7M427 338q136 9 97 25M420 387q-35 6 -50 24" stroke-width="2"/><path id="current" d="M464 241Q424 263 475 267T430 296Q305 326 457 337T452 381Q342 408 392 460" stroke-dasharray="18 7 4 18" stroke-width="3"/></g>
    ${path('M900 96L716 190 603 271 573 314 530 332 557 350 730 395 900 290','#194e59',.72)}
    ${path('M0 151L243 215 276 264 329 289 341 322 431 367 345 395 124 377Z','#305f62',.82)}
    <g color="#183b42">${many(31,i=>use('pine',242+i*5,235+i*4+rand()*13,.1+rand()*.34))}${many(29,i=>use('pine',560+i*6,331-i*4+rand()*11,.14+rand()*.42))}</g>
    <g id="mist" fill="#fff1c3" opacity=".27"><path d="M0 272Q219 254 445 311Q259 280 0 344ZM892 208Q740 259 492 269Q759 275 900 245Z"/><path d="M69 363Q341 342 555 378Q298 356 69 424Z"/></g>
    <g color="#102d38">${cliff(false)}${cliff(true)}</g>
    ${line('M184 179Q450 237 716 179','#372d30',4)}
    ${line('M184 177Q450 235 716 177','#fce2a0',1)}
    <g id="caravan">${use('walker',61,196,1.15)}${use('ox',93,204)}</g>
    <g id="farBank">${use('walker',761,206)}${use('walker',783,202,.92)}</g>
    <g id="traveler"><circle cy="-21" r="31" fill="url(#halo)"/>${use('walker',0,0)}<path d="M-5 -28L3 -28 6 -11 -7 -11Z" fill="#c84124"/><path d="M3 -29Q-9 -30 -20 -23L-14 -21 -4 -26 3 -25Z" fill="#ff6033"/><path id="sling" d="M-7 -12L0 -45 8 -12ZM0 -45L5 -21" fill="none" stroke="#273136" stroke-width="2.5"/></g>
    <g id="eagle">${use('hawk',0,0,.95)}</g>
    <g id="echoPath" stroke="#fff4c4" fill="none" stroke-width="3">
      <path stroke-dasharray="8 7" d="M163 185Q440 308 722 185Q440 386 163 185"/>
      <path d="M427 236l17 11 -18 8m24 20 -17 10 16 9"/>
    </g>
    <g id="riverRings" stroke="#fff9da" stroke-width="3.5" fill="none">
      <ellipse rx="29" ry="13"/><ellipse rx="43" ry="21"/><ellipse rx="59" ry="30" stroke-dasharray="6 6"/>
    </g>
    <g id="rings" fill="none" stroke="#fff3bb" stroke-width="3"><circle r="12"/><circle r="22"/><circle r="32" stroke-dasharray="3 4"/></g>
    <g color="#0b2130">${many(17,i=>use('pine',i*17,473,3-i*.14+rand()*.48))}${many(14,i=>use('pine',900-i*21,475,3.4-i*.2+rand()*.48))}</g>
    <rect y="359" width="900" height="101" fill="url(#fade)"/>
  </svg>`;
  const node=id=>host.querySelector('#'+id);
  const [eagle,mist,clouds,current,traveler,sling,rings,echoPath]=['eagle','mist','clouds','current','traveler','sling','rings','echoPath'].map(node);
  const riverRings=node('riverRings'),caravan=node('caravan'),farBank=node('farBank');
  const move=(el,x,y,extra='')=>el.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')'+extra);
  const clamp=x=>Math.max(0,Math.min(x,1));
  return function render(t,part,still,mix,windEnd){
    const s=t-6*part, v=still?0:t;
    move(eagle,445+182*Math.sin(v*.28),133+36*Math.sin(v*.51),'rotate('+Math.cos(v*.5)*-19+')');
    move(mist,32*Math.sin(v*.21),0);move(clouds,19*Math.sin(v*.18),0);
    current.setAttribute('stroke-dashoffset',-v*14);
    const u=still?.5:clamp(s/5.9), p=1-(1-u)**1.5;
    const x=[117+29*u,159,159+22*u,184+532*p,743,743+57*u][part];
    // The narrator turns at the brink. Only the cry travels to the far wall.
    const turns=part===1&&(still||s>.7)||part===4&&(still||s>.5);
    const pace=part===2&&!still?Math.sin(Math.PI*(s%2)/2):0;
    move(traveler,x,part===3?224+116*p*(1-p):part===5?207-12*u:208-3*pace,
      turns?'scale(-1 1)':'');
    sling.style.display=part===3?'':'none';
    // The cattle and several of the men have already crossed before the narrator.
    const step=part===2?22*u:0;
    if(part<3)move(caravan,step,-2*pace);
    else move(caravan,740,-9);
    farBank.style.display=part<3?'none':'';
    const river=mix!=='story'||t<6.2||t>31.5;
    const swell=still?.5:(t%2)/2;
    move(riverRings,453,337,'scale('+(.5+.85*swell)+')');
    riverRings.style.opacity=river?(1-.75*swell)*(mix==='both'&&t>6.2&&t<31.5?.65:1):0;
    const event=mix==='river'?0:part;
    const a=still?.45:(s%2)/2, returning=s>3&&!still;
    const b=still?.66:returning?1-clamp((s-3)/2.5):clamp((s-.2)/2.8);
    echoPath.style.opacity=event===1?(still?.95:.52):0;
    const pos=[[0,0],[164+558*b,185+(returning?402:246)*b*(1-b)],[102+step,196-2*pace],[x,201+116*p*(1-p)],[714,162],[x,176]][event];
    move(rings,...pos,'scale('+(event===1?.68:.35+1.05*a)+')');
    const silent=!event||(event===3&&t>=windEnd)||(event===4&&(s<.25||s>1.25))||(event===5&&s>1.55);
    rings.style.opacity=silent?0:event===1?.94:.98-a*.84;
  };
}
