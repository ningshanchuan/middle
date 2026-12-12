// Original paper-lantern illustration. The two fish share the same paper ribs and choreography.
(() => {
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const windows = repeat(6,i => '<use href="#pane" x="'+i*23+'"/>');
  function house(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <path fill="#253054" d="M-69 120V5H69V120Z"/>
      <g transform="translate(-66 12)">${windows}</g>
      <path fill="#101e3b" d="M-90 -16Q-58 -3 -46 -24H46Q58 -3 90 -16L74 6H-74Z"/>
      <path fill="none" stroke="#72819b" stroke-width="2" d="M-90 -16Q-68 -4 -47 -23H47Q68 -4 90 -16"/>
      <path fill="none" stroke="#121d36" stroke-width="7" d="M-75 46H75"/>
    </g>`;
  }
  function fish(id,x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s} ${Math.abs(s)})">
      <g class="arrive" id="${id}">
      <g class="float">
        <circle r="169" fill="url(#${id}halo)"/>
        <path d="M0 -47V${id==='red'?-128:-95}" fill="none" stroke="#e4c28a" stroke-width="1.5"/>
        <g class="dancer"><g id="${id}Fold" fill="url(#${id}silk)" stroke="var(--edge)" stroke-width="2" stroke-linejoin="round">
          <path d="M-52 -36Q-28 -90 8 -67Q31 -54 46 -49L-5 -26Z"/>
          <path d="M-65 19Q-86 53 -65 70Q-45 59 -20 39"/>
          <g class="tail">
            <path d="M-64 3C-92 -12 -94 -50 -161 -55Q-121 -38 -142 -15Q-123 7 -98 5Q-146 17 -152 68C-110 45 -89 67 -64 3Z"/>
            <path fill="none" opacity=".8" d="M-144 -49Q-113 -40 -82 0L-140 -19M-80 8Q-116 44 -144 61M-82 11L-134 34"/>
          </g>
          <path d="M-84 4C-45 -62 40 -78 79 -21Q101 11 72 32C34 65 -42 53 -84 4Z"/>
          <path d="M25 -50Q-10 3 26 49M-3 -48Q-34 7 -3 48M-31 -36Q-52 5 -29 40M-56 -21Q-68 6 -54 24" fill="none" stroke="var(--rib)" opacity=".78" stroke-width="3"/>
          <path d="M-78 3Q-25 -7 20 -6M-68 -12Q-17 -29 22 -24M-68 17Q-24 26 23 20" fill="none" opacity=".65"/>
          <path d="M22 -49Q-10 5 27 49" stroke-width="4" fill="none"/>
          <path d="M11 8Q-19 13 -34 39Q0 47 11 8Z"/>
          <path d="M10 10L-28 36M9 10L-8 35" fill="none"/>
          <circle cx="54" cy="-8" r="17" stroke-width="3" fill="#fff0bc"/>
          <circle cx="58" cy="-8" r="11" stroke="none" fill="#15203b"/>
          <circle cx="62" cy="-13" r="3.6" stroke="none" fill="white"/>
          <path d="M72 9Q80 18 89 10" fill="none" stroke="var(--rib)" stroke-width="3"/>
          <path d="M-46 -22Q-14 -46 26 -41" opacity=".72" fill="none" stroke-width="4"/>
          <path d="M-5 -51L0 -58L6 -51Z" fill="#fcce73"/>
          <g class="tassel">
            <path d="M1 47V76"/>
            <circle cy="61" r="6"/>
            <path d="M0 70Q-8 79 -9 105L0 102L8 105Q10 77 0 70Z"/>
          </g>
        </g>
      </g></g></g></g>`;
  }
  const sky = repeat(56,i=>`<circle cx="${i*127%680}" cy="${(i*311)%210}" r="${i%5===0?1.55:.85}" opacity="${.3+(i%6)*.11}" fill="#ffe9b8"/>`);
  const river = repeat(62,i=>`<path d="M${i*89%620} ${322+(i*37)%94}h${8+(i*7)%60}" stroke="${i%3?'#86d3e0':'#ffa675'}" stroke-width="${i%3+1}" opacity=".32" stroke-linecap="round"/>`);
  document.getElementById('night').innerHTML = `<svg viewBox="0 0 680 416" xmlns="http://www.w3.org/2000/svg" focusable="false">
  <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0c1737"/><stop offset=".56" stop-color="#375178"/><stop offset=".8" stop-color="#b57b86"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1"><stop stop-color="#367087"/><stop offset="1" stop-color="#142c4d"/></linearGradient>
    <radialGradient id="redsilk" cx=".55" cy=".42" r=".62"><stop stop-color="#fff19c"/><stop offset=".48" stop-color="#ff9836"/><stop offset=".85" stop-color="#ef4435"/><stop offset="1" stop-color="#b52632"/></radialGradient>
    <radialGradient id="bluesilk"><stop stop-color="#ebffff"/><stop offset=".55" stop-color="#63ebff"/><stop offset="1" stop-color="#2283b4"/></radialGradient>
    <radialGradient id="redhalo"><stop stop-color="#ffad61" stop-opacity=".6"/><stop offset="1" stop-color="#ff8747" stop-opacity="0"/></radialGradient>
    <radialGradient id="bluehalo"><stop stop-color="#8bfffc" stop-opacity=".64"/><stop offset="1" stop-color="#77e2fe" stop-opacity="0"/></radialGradient>
    <radialGradient id="moon"><stop stop-color="#fffbd4" stop-opacity=".65"/><stop offset="1" stop-color="#fff6c5" stop-opacity="0"/></radialGradient>
    <g id="pane"><path d="M0 0h16v27H0Z" fill="#ffc077"/><path d="M8 0v27M0 10h16" stroke="#813e3e" stroke-width="2"/></g>
    <g id="lamp"><path d="M0 -25V22" stroke="#fed385"/><circle r="29" fill="url(#redhalo)"/><ellipse rx="11" ry="14" fill="url(#redsilk)"/><path d="M-5 -14H5M-5 14H5" stroke-width="3" stroke="#ffa568"/></g>
  </defs>
  <path fill="url(#sky)" d="M0 0H680V416H0Z"/>${sky}
  <circle cx="390" cy="77" r="100" fill="url(#moon)"/><circle cx="390" cy="77" r="34" fill="#fff3c5"/>
  <path d="M269 96Q307 86 328 91Q353 75 375 89L452 95ZM406 55L448 49Q462 40 477 52H512Z" opacity=".6" fill="#c6c4c2"/>
  <path fill="#314560" d="M0 222Q65 149 166 230L301 165L384 220L498 137Q531 127 680 230V326H0Z"/>
  ${house(43,227,1)}${house(164,257,.78)}${house(251,266,.6)}${house(471,256,.65)}${house(585,233,1)}
  <path fill="url(#water)" d="M0 317H680V416H0Z"/>
  <g class="ripples">${river}</g>
  <path d="M70 337Q335 186 631 337L631 356H453C440 258 272 258 254 356H70Z" fill="#182943"/>
  <path d="M80 321Q335 171 620 321M251 354C271 254 439 254 457 354" stroke="#e19b70" stroke-width="4" fill="none"/>
  <g class="parade" stroke="#ffdc86" stroke-width="1.5">
    ${repeat(10,i=>`<g transform="translate(${111+i*53} ${234+(i-4.5)**2*3.12}) rotate(${(i-4.5)*6})">
      <circle r="24" fill="url(#redhalo)" stroke="none"/>
      <path fill="url(#redsilk)" d="M-8 0L-17 -6V6ZM-8 0Q3 -14 15 0Q3 14 -8 0Z"/>
      <path d="M3 6V19M4 -5Q0 0 4 5" fill="none"/><circle cx="9" cy="-1" r="1.7" fill="#382c4b" stroke="none"/>
    </g>`)}
  </g>
  <g fill="#111b34">
    <path d="M0 0H91L67 33H0ZM0 0H39V416H0ZM680 85H567L603 114H680ZM680 96H618V416H680Z"/>
    <path d="M0 316L185 372V385L0 337ZM0 389H185V416H0ZM680 318L546 374V394L680 341Z"/>
  </g>
  <path d="M29 20L251 8M655 90L447 74M28 347L178 392M670 346L553 395" stroke="#723b39" stroke-width="7"/>
  <use href="#lamp" transform="translate(74 74) scale(1.55)"/><use href="#lamp" transform="translate(591 143) scale(1.12)"/>
  ${fish("red",248,141,1.04)}${fish("blue",467,157,-.86)}
  </svg>`;
  // Reuse the paper folds in the rhythm diagram. The two paths have identical timing.
  document.getElementById('duet').innerHTML=`<svg viewBox="0 0 840 148" focusable="false">
    ${repeat(2,i=>{
      const ink=i?'#8fe6ed':'#ffc26b';
      return `<g class="${i?'reply':'call'}" transform="translate(${i?420:0} 0)">
        <g transform="translate(${i?292:126} 76) scale(${i?-.56:.56} .56)">
          <circle r="150" fill="url(#${i?'blue':'red'}halo)"/>
          <use class="paperFish" href="#${i?'blue':'red'}Fold" style="--edge:${ink};--rib:${i?'#225c93':'#b53225'}"/>
        </g>
        <g transform="translate(${i?28:204} 48)" stroke="${ink}">
          <path d="M0 0h10q14 46 28 0h12q14 46 28 0h12q44 127 88 0h8" fill="none" stroke-width="4" stroke-linecap="round"/>
          <path d="M0 0H186" stroke-dasharray="3 6" opacity=".55"/>
        </g>
      </g>`;
    })}
    <path d="M420 18V130" stroke="#fff" opacity=".24" stroke-dasharray="2 6"/>
  </svg>`;
})();
