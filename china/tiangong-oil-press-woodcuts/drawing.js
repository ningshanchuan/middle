// A side cutaway. One SVG unit of block travel for two of wedge travel.
(() => {
  const cakes = Array.from({length:8}, (_, i) =>
    '<use href="#bundle" x="'+(i*31.25)+'"/>').join('');
  document.getElementById('mechanism').innerHTML = `<svg viewBox="0 0 720 444" focusable="false" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="slot"><rect x="434" width="130" height="259"/></clipPath>
    <linearGradient id="dusk" x2="0" y2="1">
      <stop stop-color="#133137"/><stop offset=".63" stop-color="#36615c"/><stop offset="1" stop-color="#102f32"/>
    </linearGradient>
    <radialGradient id="sun"><stop stop-color="#fde1a3" stop-opacity=".52"/><stop offset="1" stop-color="#c2854e" stop-opacity="0"/></radialGradient>
    <linearGradient id="timber" x2=".05" y2="1">
      <stop stop-color="#c4864d"/><stop offset=".35" stop-color="#96502e"/><stop offset=".9" stop-color="#693622"/><stop offset="1" stop-color="#4a251b"/>
    </linearGradient>
    <linearGradient id="straw" x2="0" y2="1">
      <stop stop-color="#99622d"/><stop offset=".15" stop-color="#f4c676"/><stop offset=".48" stop-color="#ce8c3f"/><stop offset=".85" stop-color="#b76e30"/><stop offset="1" stop-color="#673c23"/>
    </linearGradient>
    <linearGradient id="bronze"><stop stop-color="#30211b"/><stop offset=".3" stop-color="#7b5939"/><stop offset=".72" stop-color="#3b3022"/><stop offset="1" stop-color="#211817"/></linearGradient>
    <linearGradient id="jade"><stop stop-color="#467875"/><stop offset=".23" stop-color="#b4d6ba"/><stop offset=".48" stop-color="#7cb2a3"/><stop offset=".96" stop-color="#255253"/></linearGradient>
    <linearGradient id="amber" x2=".4" y2="1"><stop stop-color="#fffda6"/><stop offset=".43" stop-color="#ffcb32"/><stop offset="1" stop-color="#de7107"/></linearGradient>
    <pattern id="grain" patternUnits="userSpaceOnUse" width="158" height="34">
      <path d="M0 4Q33 0 85 6T158 4M0 11C33 15 64 8 99 11S141 13 158 11M0 20C40 12 50 27 80 19S110 17 158 20M0 29Q56 24 87 27T158 29" stroke="#381910" fill="none" stroke-width="1.6" opacity=".52"/>
      <path d="M2 23Q34 19 56 25M42 7q45 4 70 0M109 29l39 2" stroke="#f6c282" fill="none" opacity=".58"/>
    </pattern>
    <pattern id="braid" patternUnits="userSpaceOnUse" width="12" height="15">
      <path d="M0 0L6 8V15M12 0L6 8" fill="none" stroke="#7d451f" stroke-width="2"/>
      <path d="M0 3L5 10M12 3L8 8" stroke="#f7db91" stroke-width="1.7"/>
    </pattern>
    <g id="bundle" stroke="#462817" stroke-width="2">
      <rect x=".5" y="142" width="30.25" height="117" rx="10" fill="url(#straw)"/>
      <rect x="3" y="145" width="25" height="111" rx="8" fill="url(#braid)" opacity=".72" stroke="none"/>
      <path d="M6 146Q2 176 6 248M26 146Q30 184 26 248" fill="none" stroke="#663919" stroke-width="3.4"/>
      <path d="M9 145Q5 184 9 247" fill="none" stroke="#ffe0a1"/>
      <path d="M2 162L29 155M3 240L29 234" stroke="#593721" stroke-width="5"/>
      <path d="M2 161L29 154M3 239L29 233" stroke="#ebbc74" stroke-width="2"/>
    </g>
    <g id="bolt"><circle r="6" fill="#271c17"/><circle cy="-1" r="4" fill="#a27845"/><path d="M-2 -2h4" stroke="#ebc988"/></g>
    <g id="band">
      <path d="M0 131l20 -13h26l-18 16v167H0Z" fill="url(#bronze)" stroke="#2c211b" stroke-width="3"/>
      <path d="M2 137h23M3 294h22M4 141v149" fill="none" stroke="#c4925c" stroke-width="2"/>
      <use href="#bolt" x="14" y="154"/><use href="#bolt" x="14" y="276"/>
    </g>
    <g id="foot">
      <path d="M0 283H78L88 370H-12Z" fill="url(#timber)" stroke="#261e17" stroke-width="4"/>
      <path d="M-9 360H86V374H-9Z" fill="url(#bronze)"/>
      <path d="M6 309L2 351M15 312L12 353M66 315L72 354" fill="none" stroke="#522d1f" stroke-width="3"/>
    </g>
    <g id="pine" fill="#102e31"><path d="M0 0L-4 96H4ZM0 3l-14 27 9 -3 -19 24 14 -4 -22 24 32 -7 31 8 -21 -23 12 4 -16 -23 8 4Z"/></g>
  </defs>
  <path fill="url(#dusk)" d="M0 0H720V444H0Z"/>
  <circle cx="89" cy="73" r="138" fill="url(#sun)"/>
  <circle cx="89" cy="73" r="37" fill="#f1c680"/>
  <path fill="#678477" opacity=".68" d="M0 105L48 90L75 103L139 63L155 69L168 60L220 91L292 124L345 83L370 99L411 55L504 119L590 94L632 120L693 76L720 94V198H0Z"/>
  <path fill="#325854" d="M0 76L61 113L91 102L167 126L232 115L340 143L399 99L479 124L542 93L615 127L660 106L685 113L720 83V245H0Z"/>
  <g fill="none" stroke="#e2dbab" opacity=".44" stroke-linecap="round">
    <path d="M8 91h107l-63 4h83M270 97h120l-75 6h100M612 127h92"/>
    <path d="M18 109H161M282 109h58M518 87h69"/>
  </g>
  <path d="M119 42q7 -2 11 4q2 -7 10 -7M144 33q6 -2 8 3q2 -5 8 -6M350 48q7 0 10 5q2 -7 10 -8" stroke="#0d2629" stroke-width="2.5" fill="none"/>
  <g opacity=".83"><use href="#pine" transform="translate(7 83) scale(1.5)"/><use href="#pine" transform="translate(46 109)"/><use href="#pine" transform="translate(709 88) scale(1.7)"/><use href="#pine" transform="translate(675 109)"/></g>
  <path fill="#123232" d="M0 220Q400 164 720 225V324H0Z"/>
  <path d="M0 331H720M0 354H519M127 386H670M0 419H720" stroke="#82ada0" opacity=".18" stroke-width="2"/>
  <ellipse cx="362" cy="379" rx="339" ry="19" fill="#0b2021" opacity=".7"/>
  <use href="#foot" x="76"/><use href="#foot" x="558"/>
  <path d="M40 134L63 118H677L690 137V278L671 300H40Z" fill="#552c1d" stroke="#291e17" stroke-width="4"/>
  <path d="M40 134L63 118H676L655 134Z" fill="#dfab6b"/>
  <rect x="40" y="134" width="627" height="166" rx="8" fill="url(#timber)" stroke="#392116" stroke-width="4"/>
  <rect x="40" y="134" width="627" height="166" rx="8" fill="url(#grain)"/>
  <path d="M45 136H662M49 290H658" stroke="#eab272" stroke-width="2"/>
  <use href="#band" x="62"/><use href="#band" x="605"/>
  <rect x="134" y="138" width="413" height="126" rx="4" fill="#2a1a13" stroke="#f1ba77" stroke-width="3"/>
  <g transform="translate(138 0)"><g id="stack">${cakes}</g></g>
  <g id="block">
    <path d="M388 142H498L542 230H463V258H388Z" fill="#b4743e" stroke="#3d2015" stroke-width="3"/>
    <path d="M388 142H498L542 230H463V258H388Z" fill="url(#grain)"/>
    <path d="M391 146H496L536 227M396 151V251" stroke="#f2bb74" fill="none" stroke-width="3"/>
    <path d="M483 192H445V179L415 202L445 225V212H483Z" stroke="#093e40" stroke-width="4" fill="#adf5de"/>
  </g>
  <g clip-path="url(#slot)"><g id="key">
    <path d="M444 34L464 22H561L544 34Z" fill="#ffce7e" stroke="#431f13" stroke-width="3"/>
    <path d="M544 34L561 22V117L544 135Z" fill="#71331c"/>
    <path d="M444 34H544V234Z" fill="#e58c38" stroke="#4b2714" stroke-width="4"/>
    <path d="M450 38L540 218M458 42L509 134M534 47V187M527 56L528 161" fill="none" stroke="#a85524" stroke-width="2"/>
    <path d="M447 39H540M450 43L540 223" stroke="#ffe5a2" stroke-width="3" fill="none"/>
    <path d="M497 56H517V90H529L507 119L485 90H497Z" fill="#fff2ae" stroke="#552a16" stroke-width="4"/>
  </g></g>
  <path d="M132 259H553V271H132Z" fill="#412319"/>
  <path d="M136 261H538" stroke="#ca8b51" stroke-width="3"/>
  <path d="M213 270h45l-8 37h-29Z" fill="url(#bronze)" stroke="#331f17" stroke-width="3"/>
  <path d="M226 269V300h19V269" stroke="#cf985b" stroke-width="3" fill="#331f17"/>
  <g id="channel">
    <path d="M167 254L235 265L338 254" stroke="#fabb39" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M235 265V305" stroke="#ffcd46" stroke-width="7"/>
    <path d="M234 269V303" stroke="#fff4a4" stroke-width="2"/>
  </g>
  <ellipse cx="235" cy="418" rx="103" ry="11" fill="#091f22" opacity=".7"/>
  <path d="M201 399h68v15q-34 8 -68 0Z" fill="url(#jade)" stroke="#122b2a" stroke-width="3"/>
  <path d="M151 367Q162 410 235 412Q308 410 319 367Z" fill="url(#jade)" stroke="#14312e" stroke-width="3"/>
  <path d="M166 386Q232 409 305 386" fill="none" stroke="#35645c" stroke-width="3"/>
  <ellipse cx="235" cy="367" rx="84" ry="17" fill="#103739" stroke="#d7e6c7" stroke-width="5"/>
  <ellipse cx="235" cy="370" rx="71" ry="10" fill="#41655b"/>
  <g id="pool">
    <ellipse cx="235" cy="370" rx="71" ry="10" fill="url(#amber)"/>
    <path d="M183 368Q219 363 257 366" stroke="#fff4bc" stroke-width="2" fill="none"/>
    <ellipse id="ripple" cx="235" cy="369" rx="35" ry="6" fill="none" stroke="#ffffbf" stroke-width="3"/>
  </g>
  <g transform="translate(235 308)"><g id="drop">
    <path d="M0 -9C-1 1 -12 9 -11 17A11 11 0 0 0 11 17C12 9 1 1 0 -9Z" fill="url(#amber)" stroke="#ffd04e" stroke-width="1.6"/>
    <ellipse cx="-4" cy="12" rx="2.3" ry="5" fill="#ffffdf" transform="rotate(19 -4 12)"/>
  </g></g>
  <g fill="none" stroke="#f9ebc1" stroke-width="2.5" stroke-linecap="round">
    <path d="M235 76V138M580 62L563 62L542 119M602 348L610 300M126 370H150"/>
  </g>
  <g fill="#fff5cf"><circle cx="235" cy="138" r="4"/><circle cx="542" cy="119" r="4"/><circle cx="610" cy="300" r="4"/><circle cx="150" cy="370" r="4"/></g>
</svg>`;
})();
