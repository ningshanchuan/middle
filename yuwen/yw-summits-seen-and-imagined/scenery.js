/* The landscape is drawn once per panel. Only groups move when the viewpoint changes. */
function mountScene(host,fei){
  const id=host.id, ref=k=>'url(#'+id+k+')';
  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  let seed=fei?153:927;
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647);
  const gradient=(name,...colors)=>'<linearGradient id="'+id+name+'" x2="0%" y2="100%">'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  function ridge(points,fill,jag){
    let d='M'+points[0];
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1],[X,Y]=points[i], n=Math.ceil((X-x)/4);
      for(let j=1;j<=n;j++)d+=' L'+Math.round(x+(X-x)*j/n)+' '+Math.round(y+(Y-y)*j/n+(rand()-.5)*jag);
    }
    return '<path fill="'+fill+'" d="'+d+' V500H-50Z"/>';
  }
  function pine(x,y,s){
    return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-3 0Q3-23 -6-31L0-49L-2-31Q5-23 2 0 M-2-26L19-36L1-24 M1-14L-19-23L2-17"/>'+
      times(6,i=>'<path transform="translate('+[0,-7,14,-15,10,-4][i]+' '+(-49+i*6)+')" d="M-15 1Q-11-3-6-2Q-2-8 5-4L11-4L17 0L8-1L9 1L-2 0L-9 3L-7 1Z"/>')+'</g>';
  }
  const tower='<g transform="translate(334 187)"><path fill="#342b39" d="M-2-130L0-154L2-130Z"/>'+
    times(5,i=>'<g transform="translate(0 '+(-114+i*23)+') scale('+(.69+i*.092)+' 1)"><path fill="#573440" d="M-21-2H21V24H-21Z"/><path fill="#a55239" d="M-21-2H0V24H-21Z"/>'+
      times(5,j=>'<path fill="'+(j<3?'#ffd182':'#d68b52')+'" d="M'+(-17+j*7)+' 14v-7q2-5 4 0v7Z"/>')+
      '<path fill="#302838" d="M-39 -5Q-29 0-8-14L0-20L8-14Q27-1 39-5L32 0Q0 6-32 0Z"/><path stroke="#d68751" fill="none" d="M-37-4Q-25-2-8-14L0-20"/><path fill="#312735" d="M-28 15H28V18H-28Z"/></g>')+'</g>';
  const figure='<g transform="translate(137 253)"><path d="M-8 1L-4-18L6-16L7 1Z" fill="#151f29"/><path fill="#cf4324" d="M-5-37Q-13-27-12-17L-7-19Q-9-10-15-5Q-5-1 10-4L7-24L14-18L13-27L6-36Z"/><path fill="#ffad54" d="M-1-38L6-34L10-21L6-25L5-7L2-28Z"/><path d="M-5-39Q-28-33-42-44Q-27-29-5-36" fill="#e45624"/><path d="M-5-36L-7-45L-2-47L-5-52L1-53L1-48Q10-48 6-38L3-36Z" fill="#192633"/><path d="M12-29L18 0" stroke="#342835" stroke-width="2"/></g>';
  const jade=fei?'#443441':'#14353c';
  const massif=fei?ridge([[-30,344],[130,298],[177,254],[221,241],[254,200],[304,180],[359,179],[386,193],[412,199],[450,256],[526,283],[590,337]],ref('face'),6):
    ridge([[-26,314],[107,236],[188,202],[219,158],[248,148],[269,104],[294,98],[313,65],[337,57],[351,67],[361,70],[385,119],[418,124],[441,165],[476,192],[498,177],[560,216]],ref('face'),7);
  const shades=fei?'M343 182L368 189L394 247L411 235L458 325H274L335 213L310 234Z':'M337 59L356 70L386 122L418 125L445 175L481 201L503 187L553 228V350H207L302 205L267 223L321 126L298 141Z';
  const trees=fei?[[271,196,.55],[253,208,.5],[287,190,.4],[395,204,.67],[425,228,.54],[382,197,.42]]:[[251,149,.45],[299,96,.31],[359,79,.28],[402,133,.42],[430,152,.38],[480,196,.49]];
  const bird='<path fill="#1f3941" d="M-14-5Q-6-5 0 0Q6-8 15-8Q6-6 0 4Q-5-2-14-5"/>';
  const clouds=times(11,i=>{
    const x=rand()*680-100,y=139+rand()*148,s=.55+rand()*1.35;
    return '<path transform="translate('+x+' '+y+') scale('+s+')" d="M-130 3Q-70 0-15-5T57-4L126-1Q8 7-130 3" fill="'+(fei?'#ffe1be':'#f7efd2')+'" opacity="'+(.2+rand()*.48)+'"/>';
  });
  host.classList.toggle('fei',fei);
  host.classList.toggle('tai',!fei);
  host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 550 320" aria-hidden="true" focusable="false">
  <defs>
  ${gradient('sky',...(fei?['#bc7770','#ffd291','#ffedc3','#dc9e7b']:['#83c4bc','#fff0c8','#edd2a3']))}
  ${gradient('face',...(fei?['#60404a','#a96e57','#fdd4a7']:['#23605c','#589886','#e7e7bf']))}
  ${gradient('middle',...(fei?['#aa6460','#ffdaad']:['#5a9388','#f6edca']))}
  <radialGradient id="${id}glow"><stop stop-color="#fff5b7"/><stop offset="1" stop-color="#ffedbd" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="550" height="320" fill="${ref('sky')}"/>
  <g class="sunrise"><g class="solar"><circle cx="146" cy="103" r="125" fill="${ref('glow')}"/><circle cx="146" cy="103" r="37" fill="${fei?'#fffbd3':'#ec7952'}"/></g>
  <g class="telling" fill="none" stroke="#8b432d" stroke-width="2.6" stroke-dasharray="5 6"><circle cx="146" cy="103" r="55"/><circle cx="88" cy="143" r="6"/><circle cx="71" cy="154" r="3"/></g></g>
  <g opacity=".58">${ridge([[-30,132],[26,105],[57,135],[72,129],[139,180],[222,121],[328,171],[408,141],[480,82],[523,124],[578,89]],fei?'#d49177':'#96beb2',5)}</g>
  <g class="country">${ridge([[-20,164],[34,141],[114,203],[166,183],[205,193],[279,132],[391,214],[471,141],[525,173],[589,135]],ref('middle'),6)}</g>
  <g class="mountain"><g class="reveal">${massif}
    <path d="${shades}" fill="${jade}" opacity=".46"/>
    ${times(26,i=>{
       const y=fei?191+rand()*108:78+rand()*180;
       const x=fei?327+(rand()-.5)*(65+(y-190)*1.8):336+(rand()-.5)*(18+(y-78)*1.13);
       return '<path transform="translate('+x+' '+y+') scale('+(rand()+.38)+')" d="M0 0L-12 35L-9 32L-37 89L-7 43L-6 49L9 8L0 20Z" fill="'+(i%3?jade:'#fff1bc')+'" opacity=".17"/>';
    })}
    <g fill="${jade}">${trees.map(t=>pine(...t)).join('')}</g>
    ${fei?tower:''}
  </g></g>
  <g class="mist">${clouds}</g>
  <g class="birds">${times(5,i=>'<g transform="translate('+[78,107,145,187,223][i]+' '+[95,108,116,95,87][i]+') scale('+(.4+i*.115)+')">'+bird+'</g>')}</g>
  <g class="route"><g class="reveal">
    <path d="M154 218 Q225 212 252 153 T337 53" fill="none" stroke="#174643" stroke-opacity=".7" stroke-width="6"/>
    <path class="trail" d="M154 218 Q225 212 252 153 T337 53" fill="none" stroke="#fff7bb" stroke-width="3.5" stroke-dasharray="7 6"/>
    <circle cx="337" cy="52" r="7" stroke="#a33f22" stroke-width="3" fill="#fff1ac"/>
  </g></g>
  <g class="bank" fill="${jade}">
    ${ridge([[-20,198],[48,231],[81,234],[114,249],[155,251],[178,261],[149,279],[202,300],[294,331],[560,395]],jade,4)}
    ${pine(30,223,1.65)}${pine(68,236,.98)}${pine(85,242,.47)}
    <path d="M380 342L426 303L467 291L488 273L558 245V338Z"/>${pine(521,270,1.5)}${pine(476,297,.68)}
    ${figure}
  </g>
  <g class="summit">
    <path d="M0 282L73 267L96 245L125 240L157 243L174 255L203 259L231 289L272 297L323 320H0Z" fill="#133c42"/>
    <path d="M73 267L96 245L125 240L157 243L174 255L151 249L133 251L119 247L99 251Z" fill="#d7bc80"/>
    <g transform="translate(0 -11)">${figure}</g>
  </g>
  <g class="rail" fill="#432e37">
    <path d="M0 0H35V320H0ZM515 0H550V320H515ZM0 0H550V12Q450 47 340 21Q270 5 210 21Q99 46 0 12ZM0 240H550V251H0ZM0 297H550V320H0Z"/>
    ${times(10,i=>'<path d="M'+(45+i*50)+' 249h8v54h-8Z"/>')}
    <path d="M0 238H550M35 0V241M515 0V241" stroke="#d69655" stroke-width="4"/>
  </g></svg>`;
}
