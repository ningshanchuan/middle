// The sideways fork is a schematic, with the common station track on the right.
(function () {
  const { $ } = Lab;
  const fork = 480;
  const height = (x, upper) => {
    const u = Math.min(1, Math.max(0, x / fork));
    return 340 + (upper ? -124 : 112) * (1 + Math.cos(Math.PI * u)) / 2;
  };
  const angle = (x, upper) => Math.atan((height(x+1,upper)-height(x-1,upper))/2)*180/Math.PI;
  function path(upper, start = 0, end = fork) {
    let d = 'M' + start + ' ' + height(start,upper);
    for (let x = start+4; x <= end; x += 4) d += 'L'+x+' '+height(x,upper).toFixed(1);
    return d;
  }
  const tracks = path(false) + path(true) + 'M480 340H870';
  const sleepers = [];
  for (const upper of [true,false]) {
    for (let x = 6; x <= (upper ? 426 : 874); x += 16) {
      sleepers.push('<path d="M-3 -13H3V13H-3Z" transform="translate('+x+' '+height(x,upper)+') rotate('+angle(x,upper)+')"/>');
    }
  }
  function trees(n, start, bottom, spread, scale) {
    return Array.from({length:n}, (_,i) => {
      const size = scale * (.52 + .38*Math.sin(i*41) + .3);
      return '<use href="#fir" transform="translate('+(start+i*spread)+' '+(bottom+10*Math.sin(i*27))+') scale('+size+')"/>';
    }).join('');
  }
  const contours = Array.from({length:22}, (_,i)=>'<path transform="translate(0 '+(i*15)+')" d="M-20 -130 Q160 -180 314 -52T650 -10T940 -20"/>').join('');
  const wheels = [-30,-4,23].map(x=>'<g transform="translate('+x+' -12)"><circle r="11" fill="#14242a" stroke="#b58852" stroke-width="2"/><g class="spokes" stroke="#f7ce80" stroke-width="2"><path d="M-8 0H8M0 -8V8M-6 -6L6 6M6 -6L-6 6"/></g><circle r="3" fill="#fff3cc"/></g>').join('');
  function engine(name, mirror, paint) {
    return `<g id="engine${name}">
      <g transform="scale(${mirror} 1)">
        <path d="M-51 -12H51" stroke="#1a2229" stroke-width="8"/>
        <path d="M-6 -50V-59Q-1 -69 6 -59V-50M23 -46V-66H20V-72H40V-66H37V-46" fill="#142229" stroke="#dfb676" stroke-width="2"/>
        <path d="M-13 -53H31Q43 -53 43 -37V-25H-13Z" fill="url(#iron)" stroke="#111c20" stroke-width="2"/>
        <path d="M7 -52V-24M29 -52V-24" stroke="#e0ab5d" stroke-width="3"/>
        <path d="M-47 -23V-68H-8V-23" fill="${paint}" stroke="#192525" stroke-width="3"/>
        <path d="M-51 -65Q-30 -73 -4 -65" fill="none" stroke="#172328" stroke-width="7"/>
        <path d="M-43 -61H-13" stroke="#ffde99" stroke-width="2"/>
        <path d="M-48 -24H49" stroke="#e09d4e" stroke-width="5"/>
        <path d="M39 -21L53 -4H36" fill="#a44532" stroke="#172328" stroke-width="2"/>
        ${wheels}
        <path d="M-30 -12H23" stroke="#edc587" stroke-width="3"/>
        <circle cx="45" cy="-43" r="7" fill="#9d7e50" stroke="#172328" stroke-width="3"/>
        <g id="light${name}"><path d="M47 -46L145 -77V-10L47 -40" fill="url(#beam)"/>
          <circle cx="45" cy="-43" r="27" fill="url(#light)"/><circle cx="45" cy="-43" r="6" fill="#fffcd2"/></g>
      </g>
      <text x="${-27*mirror}" y="-28" font-family="Arial,sans-serif" text-anchor="middle" font-size="39" font-weight="900" fill="#fff8de">${name}</text>
    </g>`;
  }
  $('#railway').innerHTML = `<svg viewBox="0 0 900 540" fill="none">
    <defs>
      <linearGradient id="iron" x2="0" y2="1"><stop stop-color="#77928c"/><stop offset=".35" stop-color="#314544"/><stop offset="1" stop-color="#13282b"/></linearGradient>
      <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#153937" stop-opacity="0"/><stop offset=".75" stop-color="#163537" stop-opacity=".9"/><stop offset="1" stop-color="#102d30"/></linearGradient>
      <linearGradient id="beam"><stop stop-color="#fff6ae" stop-opacity=".84"/><stop offset="1" stop-color="#ffce75" stop-opacity="0"/></linearGradient>
      <radialGradient id="light"><stop stop-color="#fffe9c"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></radialGradient>
      <g id="fir"><path d="M0 -80L-12 -48H-6L-20 -29H-11L-26 -8H-3V0H3V-8H26L11 -29H20L6 -48H12Z"/></g>
    </defs>
    <g class="scenery">
      <path fill="url(#mist)" d="M0 192H900V540H0Z"/>
      <path d="M0 102L54 137L87 170L148 189L218 254L280 270L329 323L388 369L572 366L765 332L900 280V540H0Z" fill="#41635c"/>
      <path d="M0 241L138 251L275 313L410 368L621 406L900 327V540H0Z" fill="#284f4a"/>
      <path d="M0 296Q221 323 360 408T900 361V540H0Z" fill="#173b3d"/>
      <g fill="#294944">${trees(6,0,193,24,.94)}${trees(9,742,361,24,1.15)}</g>
      <g fill="#183635">${trees(8,0,345,19,.8)}${trees(8,550,446,31,.7)}</g>
      <path d="M532 329L586 301H855L883 329V336H532Z" fill="#beab87"/>
      <path d="M532 327H880" stroke="#ffdd98" stroke-width="5"/>
      <path d="M0 498Q172 450 366 465T900 415V540H0Z" fill="#0e292e"/>
      <g fill="#0a2327">${trees(21,314,534,32,1)}</g>
    </g>
    <g class="survey">
      <path d="M0 0H900V540H0Z" fill="#123537"/>
      <g stroke="#94bda3" stroke-width="1.5" opacity=".26">${contours}<g transform="translate(900 578) rotate(180)">${contours}</g></g>
      <path d="M546 249H850V315H546Z M570 269H820V295H570Z" fill="#466762" stroke="#b8d3bf" stroke-width="2"/>
    </g>
    <path d="${tracks}" stroke="#0a1d24" stroke-width="36"/>
    <g fill="#b99568">${sleepers.join('')}</g>
    <path d="${tracks}" stroke="#d2e0d6" stroke-width="17"/>
    <path d="${tracks}" stroke="#263436" stroke-width="10"/>
    <g stroke="#ffcf75" stroke-linecap="round" stroke-width="6">
      <path id="selected" /><path d="M480 340H870"/>
    </g>
    <g id="arrows" stroke="#ffdc93" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-10 -10L2 0L-10 10"/><path d="M-10 -10L2 0L-10 10"/>
    </g>
    <path d="M0 229V168A50 50 0 0 1 100 168V229Z" fill="#101f23" stroke="#81948b" stroke-width="13"/>
    <path d="M0 214V168A50 50 0 0 1 100 168V214" stroke="#c0b39a" stroke-width="8" stroke-dasharray="13 3"/>
    <path d="M35 228L101 221" stroke="#ffcf75" stroke-width="5"/>
    <path d="M864 317V358" stroke="#e4a55f" stroke-width="10"/>
    <g id="lever"><circle cx="480" cy="340" r="15" fill="#ffdd87" stroke="#123537" stroke-width="4"/>
      <path d="M480 340L418 340" stroke="#ffc663" stroke-width="8" stroke-linecap="round"/>
      <circle cx="480" cy="340" r="6" fill="#163537"/></g>
    <g id="steam" fill="#fff9e5">${'<circle/>'.repeat(6)}</g>
    <path id="couplings" stroke="#13272c" stroke-width="7"/>
    <g id="coach">
      <path d="M-55 -12H55" stroke="#161f20" stroke-width="8"/>
      <rect x="-49" y="-59" width="98" height="42" rx="4" stroke="#142329" stroke-width="3" fill="#965732"/>
      <path d="M-49 -62H49" stroke="#1b282a" stroke-width="10" stroke-linecap="round"/>
      <path d="M-44 -43H45" stroke="#ffe09b" stroke-width="17" stroke-dasharray="12 7"/>
      <path d="M-46 -29H46" stroke="#f5c975" stroke-width="3"/>
      ${wheels}
    </g>
    ${engine('A',1,'#ae3d25')}${engine('B',-1,'#116e70')}
  </svg>`;
  const cars = [$('#engineB'),$('#coach'),$('#engineA')];
  const spokes = Lab.$$('.spokes');
  const puffs = Lab.$$('#steam circle');
  const smooth = x=>x*x*(3-2*x);
  const routes = [path(false,0),path(true,0)];
  // Measure both curves once. A fixed distance along the rails keeps the cars
  // together through a bend. Interpolate between integer samples for smooth travel.
  const rails = [false,true].map(up=>{
    const lengths=[0];
    for (let x=1;x<=fork;x++) lengths.push(lengths[x-1]+Math.hypot(1,height(x,up)-height(x-1,up)));
    const distance=x=>x>=fork ? lengths[fork]+x-fork : lengths[x];
    function at(s) {
      if(s>=lengths[fork]) return s-lengths[fork]+fork;
      let lo=0,hi=fork;
      while(hi-lo>1) {
        const mid=(lo+hi)>>1;
        if(lengths[mid]<s) lo=mid; else hi=mid;
      }
      return lo+(s-lengths[lo])/(lengths[hi]-lengths[lo]);
    }
    return {distance,at};
  });
  const pitch=116;
  let active;
  window.drawTrip = function(t) {
    const up = t >= 50;
    const {distance,at}=rails[+up];
    const stop=distance(688);
    const rest=up ? distance(153)+pitch : distance(78)+pitch;
    const travel=(rest-stop)*smooth(up ? Math.max(0,t-60)/40 : Math.max(0,40-t)/40);
    if (active !== up) {
      active = up;
      $('#selected').setAttribute('d',routes[+up]);
      $('#lightA').style.display = up?'none':'';
      $('#lightB').style.display = up?'':'none';
      $('#lever').setAttribute('transform','rotate('+(up?5:-5)+' 480 340)');
      Lab.$$('#arrows path').forEach((arrow,i)=>{
        const x = 171+i*134;
        arrow.setAttribute('transform',`translate(${x} ${height(x,up)}) rotate(${angle(x,up)+(up?180:0)})`);
      });
    }
    const centers=cars.map((car,i)=>{
      const x=travel===0 ? 688+(i-1)*pitch : at(stop+travel+(i-1)*pitch);
      const y=height(x,up), a=angle(x,up);
      car.setAttribute('transform',`translate(${x} ${y}) rotate(${a})`);
      return [x,y,a*Math.PI/180];
    });
    $('#couplings').setAttribute('d','M'+centers.map(([x,y])=>x+' '+(y-12)).join('L'));
    spokes.forEach((wheel,i)=>wheel.setAttribute('transform','rotate('+(i<3?-1:1)*travel*180/(11*Math.PI)+')'));
    const dir = up ? -1 : 1;
    const [leadX,leadY,a]=centers[up?0:2];
    const x=leadX+dir*30*Math.cos(a)+72*Math.sin(a);
    const y=leadY+dir*30*Math.sin(a)-72*Math.cos(a);
    puffs.forEach((p,i)=>{
      const age = (t*.12 + i/6)%1;
      p.setAttribute('cx',x-dir*(age*age*66)+Math.sin(i*7)*5);
      p.setAttribute('cy',y-age*84);
      p.setAttribute('r',6+19*age);
      p.setAttribute('opacity',.78*(1-age));
    });
  };
})();
