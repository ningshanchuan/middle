// Paper theatre. Each mask is drawn once and shared by the cast and the fan's shadow.
const FanStage = (() => {
  const $ = id => document.getElementById(id);
  const repeat = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('');
  const pair = shapes => shapes + '<g transform="scale(-1 1)">'+shapes+'</g>';
  const eyes = pair('<path d="M6 -3 Q21 -16 35 -10 Q23 -9 10 2" fill="#331b31"/><path d="M9 6 Q20 10 30 2" fill="none" stroke="#331b31" stroke-width="4"/><circle cx="18" cy="6" r="4" fill="#331b31"/>');
  const masks = [
    `<path fill="#25172a" d="M-52 48Q-46 13 -50 -10Q-60 -44 -25 -54C-42 -93 42 -93 25 -54Q60 -44 50 -10Q46 13 52 48Z"/>
    <path fill="#ffdfaf" d="M0 -40Q12 -18 37 -18Q42 35 0 47Q-42 35 -37 -18Q-12 -18 0 -40"/>
    ${eyes}<path fill="#bf313f" d="M-11 28Q0 25 11 28Q0 39 -11 28M0 -21L4 -12L0 -5L-4 -12Z"/>
    ${pair('<path d="M0 -38Q32 -53 46 -70L42 -44L62 -54L46 -28L0 -32" fill="#f6af47"/><path d="M45 -41V20" stroke="#fdd586" stroke-width="3"/><circle cx="45" cy="23" r="6" fill="#6ee9c9"/><circle cx="45" cy="36" r="4" fill="#ffcc6c"/>')}
    <g transform="translate(0 -44)">${repeat(7,i=>`<ellipse cy="-10" rx="7" ry="12" fill="#ed5246" transform="rotate(${i*360/7})"/>`)}<circle r="8" fill="#ffdf82"/></g>`,
    `<path d="M-35 37L-58 31L-48 24L-66 9L-52 6Q-63 -34 -34 -43L-46 -55L-13 -51L-18 -70L6 -57L24 -76L22 -57Q57 -52 53 5L67 9L48 24L58 31L32 37Q0 71 -35 37" fill="#cc662b"/>
    ${pair('<circle cx="51" cy="6" r="14" fill="#ffbc6d"/><circle cx="52" cy="6" r="8" fill="#b9432d"/>')}
    <path fill="#ffe2a6" d="M0 -9C-30 -55 -56 -7 -34 13Q-35 48 0 49Q35 48 34 13C56 -7 30 -55 0 -9"/>
    ${pair('<path d="M5 1Q21 -24 37 -14Q32 15 9 17Z" fill="#d4422e"/>')}
    ${eyes}<path fill="#7a3327" d="M-8 18L0 22L8 18L0 27ZM-15 29Q0 36 17 27Q1 44 -15 29"/>
    ${pair('<path d="M52 -34Q35 -34 15 -33C-11 -32 5 -56 18 -45Q23 -40 14 -39" fill="none" stroke="#ffdd65" stroke-width="7" stroke-linecap="round"/>')}`,
    `${pair('<path d="M14 -29Q61 -31 67 -72Q85 -15 28 -4" fill="#ffdc9b"/><path fill="#755167" d="M32 -9L71 -14Q63 13 38 6"/>')}
    <path fill="#58334b" d="M-43 -26Q0 -62 43 -26L46 27L25 47L0 61L-25 47L-46 27Z"/>
    ${pair('<path d="M6 0L38 -15Q36 14 11 9" fill="#fff2bb"/><circle cx="18" cy="3" r="6" fill="#271526"/><path d="M7 -4L35 -22" stroke="#26172d" stroke-width="9"/>')}
    <path fill="#bd7962" d="M-32 26Q-28 9 0 16Q28 9 32 26Q43 47 0 43Q-43 47 -32 26"/>
    ${pair('<ellipse cx="15" cy="28" rx="6" ry="5" fill="#311a31"/>')}<circle cy="40" r="10" fill="none" stroke="#ffcc56" stroke-width="4"/>
    <path d="M0 -58L10 -39L29 -51L22 -29L0 -23L-22 -29L-29 -51L-10 -39Z" fill="#eb9b34"/>`,
    `${pair('<path fill="#d07e77" d="M20 -26Q100 -55 61 24Q42 17 31 3"/>')}
    <ellipse cy="1" rx="51" ry="49" fill="#ffc49f"/>${eyes}
    <path fill="#243048" d="M-49 -23Q0 -83 49 -23L49 -11Q0 -26 -49 -11Z"/><circle cy="-31" r="7" fill="#5cceb3"/>
    <ellipse cy="24" rx="24" ry="16" fill="#df8879"/>${pair('<ellipse cx="9" cy="25" rx="4" ry="7" fill="#673042"/>')}`
  ];
  const fan = `<path d="M0 -128C-24 -101 -120 -99 -110 -20L-94 -24L-109 -13Q-113 43 -53 58Q-20 62 0 82Q20 62 53 58Q113 43 109 -13L91 -27L110 -20C120 -99 24 -101 0 -128Z"/>`;
  const cloud = '<path d="M0 0H124C169 0 150 -25 134 -18C144 -51 81 -51 81 -18C59 -36 41 -12 61 -9L0 -5ZM158 -9H235L168 -3Z"/>';
  const flames = repeat(18,i=>`<g transform="translate(${i*44-12} ${201+Math.sin(i*2)*18}) scale(${.73+(i*17%7)*.087})"><g class="tongue" style="animation-delay:-${i*.31}s"><path fill="url(#blaze)" d="M-46 46Q-5 2 -32 -46Q-9 -32 -9 -12C10 -64 -15 -66 24 -111Q4 -57 38 -33Q49 -16 39 39Z"/><path fill="#ffda77" d="M-32 39Q6 11 10 -43Q41 7 29 39"/></g></g>`);
  $('play').innerHTML = `<defs>
    <linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#231734"/><stop offset=".38" stop-color="#b53e42"/><stop offset="1" stop-color="#ffa14b"/></linearGradient>
    <linearGradient id="blaze" x2=".25" y2="1"><stop stop-color="#ffae43"/><stop offset=".5" stop-color="#ff5c22"/><stop offset="1" stop-color="#bc2d32"/></linearGradient>
    <linearGradient id="jade" x2=".8" y2="1"><stop stop-color="#cdffb2"/><stop offset=".45" stop-color="#48cfac"/><stop offset="1" stop-color="#087f81"/></linearGradient>
    <linearGradient id="cool" x2="0" y2="1"><stop stop-color="#123450"/><stop offset="1" stop-color="#79cfbf"/></linearGradient>
    <linearGradient id="ground" x2="0" y2="1"><stop stop-color="#502036"/><stop offset="1" stop-color="#1d172c"/></linearGradient>
    <filter id="shade" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 .02 0 0 0 0 .2 0 0 0 0 .21 0 0 0 1 0"/></filter>
    ${masks.map((m,i)=>`<g id="mask${i}">${m}</g>`).join('')}
    <g id="palm">
      <path d="M0 52V119" stroke="#533345" stroke-width="17" stroke-linecap="round"/><path d="M0 52V119" stroke="#faca70" stroke-width="11" stroke-linecap="round"/>
      <g fill="url(#jade)" stroke="#ffedaf" stroke-width="4">${fan}</g>
      ${pair(repeat(9,i=>`<path d="M0 ${-56+i*16} Q${22+i*5} ${-85+i*15} ${33+i*18-i*i*1.9} ${-100+i*18}" fill="none" stroke="#005556" stroke-opacity=".55" stroke-width="2.5"/>`))}
      <path d="M0 -118V76" stroke="#fff4be" stroke-width="4"/>
      <path d="M-9 83H9M-9 91H9M-9 99H9" stroke="#b62e35" stroke-width="5"/>
      <path d="M7 108Q46 113 36 81Q44 106 78 88Q54 121 7 108" fill="#fa6346" stroke="#ffdc88" stroke-width="2"/>
    </g>
    <g id="cloud">${cloud}</g>
    <pattern id="rainfall" width="48" height="66" patternUnits="userSpaceOnUse"><path stroke="#c4f6f5" stroke-width="2" d="M11 9L3 29M39 31L30 56"/></pattern>
  </defs>
  <path fill="url(#sunset)" d="M0 0H720V408H0Z"/><rect class="after" width="720" height="408" fill="url(#cool)"/>
  <circle cx="360" cy="149" r="117" fill="#ffdb8d" opacity=".86"/>
  <circle cx="360" cy="149" r="128" stroke="#ffe39d" opacity=".48" fill="none" stroke-dasharray="2 6" stroke-width="5"/>
  <g fill="#ffcb82" opacity=".6"><use href="#cloud" x="22" y="83"/><use href="#cloud" transform="translate(701 60) scale(-.76 .76)"/><use href="#cloud" transform="translate(395 103) scale(.62)"/></g>
  <path fill="#9d3942" d="M0 101L51 133L122 96L189 172L252 141L325 193L443 125L470 139L570 91L626 119L720 81V340H0Z"/>
  <g id="burn"><g id="fire">${flames}</g>
  ${repeat(30,i=>`<path d="M0 0q-4 -9 6 -12" stroke="#ffe785" fill="none" stroke-width="3" class="spark" style="animation-delay:-${i*.19}s" transform="translate(${i*87%720} ${160+i*17%70})"/>`)}
  </g>
  <path d="M0 145L96 214L214 157L300 226L364 168L416 214L512 158L587 198L720 134V408H0Z" fill="#752535"/>
  <path d="M0 177Q90 237 135 222L214 190L265 235L402 255L470 223L507 226L599 188L655 209L720 176V408H0Z" fill="url(#ground)"/>
  <g stroke="#dd8959" opacity=".5" fill="none">${repeat(7,i=>`<path transform="translate(0 ${i*7})" d="M0 218Q118 294 218 229T420 247Q508 274 589 229T720 228"/>`)}</g>
  <g class="after"><rect y="-80" width="720" height="380" fill="url(#rainfall)" opacity=".57" class="rain"/></g>
  ${[0,1,2].map(i=>`<g transform="translate(${120+i*240} 274)">
    <circle class="halo" r="86" stroke-width="4" stroke-dasharray="4 8" fill="none" stroke="#ffe494"/>
    <circle r="77" fill="#2a192e" stroke="#ca8a5f" stroke-width="3"/>
    <circle r="69" fill="#7c3546" stroke="#ffa85a" stroke-width="2"/>
    <path d="M-61 45Q0 10 61 45Q0 110 -61 45" fill="${['#bd3d46','#e79032','#315068'][i]}"/>
    <use class="actor" href="#mask${i}" y="-2"/>
    </g>`).join('')}
  <g id="banquet" transform="translate(600 274)">
    <circle r="78" fill="#382038" stroke="#c58c65" stroke-width="3"/>
    <g fill="#f2b96a" transform="translate(-57 12) scale(.55)"><use href="#cloud"/></g>
  </g>
  <g id="fake" transform="translate(360 115) rotate(23) scale(.61)">
    <g class="swing"><g fill="#f6a154" stroke="#ffdfa2" stroke-width="5">${fan}</g>
    <path stroke="#853433" stroke-width="9" d="M0 -109V121M-48 -59L48 31M48 -59L-48 31"/></g></g>
  <g id="travel"><g id="scale"><g class="swing">
    <use href="#palm"/>
    <use id="ghost" y="-26" filter="url(#shade)" opacity=".72"/>
  </g></g></g>`;
  // A separate close-up with exactly 36 silk windings.
  $('leaf').innerHTML = `<g id="specimen" transform="rotate(-26)">
    <use href="#palm"/>
    <rect x="-9" y="73" width="18" height="46" fill="#ffd591" rx="3"/>
    ${repeat(36,i=>`<path d="M-8 ${75+i*1.18}l16 .5" stroke="${i===6?'#fff6cb':'#9f212b'}" stroke-width="1"/>`)}
    <path d="M-9 82H-80M-20 76L-9 82L-20 88" fill="none" stroke="#ffebac" stroke-width="2.5"/><circle cx="-8" cy="82" r="3" fill="#fff2bc"/>
  </g>`;
  // Spread the same windings into six groups so they can be counted on a phone.
  $('threads').innerHTML = `<rect x="4" y="14" width="312" height="32" rx="11" fill="#ffdb98"/>
    ${repeat(36,i=>{
      const x=14+8*i+3*Math.floor(i/6);
      return `<path d="M${x} 14v32" stroke="${i===6?'#912137':'#b63433'}" stroke-width="${i===6?7:4}"/>`;
    })}
    <path d="M57 1H73L65 12ZM57 54H73L65 46Z" fill="#ffebac"/>`;
  function draw(s, disguise) {
    $('play').dataset.weather=s.weather || 'fire';
    $('play').classList.toggle('opening', !!s.fake && !s.weather);
    $('banquet').style.display=disguise && s.actor===1?'':'none';
    $('fake').style.display=s.fake?'':'none';
    $('travel').style.transform='translate('+(120+s.owner*240)+'px,107px)';
    $('scale').style.transform='scale('+(s.small ? .39 : .76)+')';
    $('ghost').setAttribute('href','#mask'+(s.from??0));
    $('ghost').style.display=s.from==null?'none':'';
    document.querySelectorAll('.actor').forEach((a,i)=>{
      a.parentNode.style.display=disguise && s.actor===1 && i===2?'none':'';
      a.setAttribute('href','#mask'+(disguise && i===s.actor?s.mask:i));
      a.parentNode.classList.toggle('hasFan',i===s.owner);
    });
  }
  return {draw};
})();
