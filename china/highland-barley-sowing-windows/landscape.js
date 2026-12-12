// A paper-cut panorama. All field rows, houses and barley ears are built once.
(() => {
  const series = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  const use = (id,x,y,s=1) => `<use href="#${id}" transform="translate(${x} ${y}) scale(${s})"/>`;
  function hamlet(x,y,n){
    return series(n,i=>use('house',x+22*i,y-4*Math.sin(i*3.7)-i%3*6,.75+.15*(i%3)));
  }
  const trees = (x,y,n,dy) => series(n,i=>use('poplar',x+i*11,y+dy*i+Math.sin(i*4)*4,.5+(i%4)*.14));
  const stalks = (x,y,dir) => series(9,i=>{
    const h = .5+.32*Math.sin(9*i)+i*.028;
    return `<g transform="translate(${x+dir*i*15} ${y}) rotate(${dir*(21*Math.sin(i*6.7)+6)}) scale(${h})"><g class="sway" style="animation-delay:-${i*.7}s">${use('barley',0,0)}</g></g>`;
  });
  document.getElementById('art').innerHTML = `<svg viewBox="0 0 1100 390" preserveAspectRatio="none" focusable="false">
    <defs>
      <linearGradient id="haze" x2="0" y2="1"><stop stop-color="#4498b6"/><stop offset=".36" stop-color="#fcebc4"/><stop offset=".8" stop-color="#ffca87"/></linearGradient>
      <linearGradient id="lake" x2=".15" y2="1"><stop stop-color="#fff3bb"/><stop offset=".43" stop-color="#8cdddb"/><stop offset="1" stop-color="#287e98"/></linearGradient>
      <linearGradient id="base" x2=".2" y2="1"><stop stop-color="#879d68"/><stop offset="1" stop-color="#174d48"/></linearGradient>
      <linearGradient id="sunny" x2="0" y2="1"><stop stop-color="#fff38d"/><stop offset="1" stop-color="#dfa031"/></linearGradient>
      <pattern id="furrow" width="12" height="9" patternTransform="skewX(-55)" patternUnits="userSpaceOnUse"><path d="M3 0V9" stroke="#613a28" stroke-opacity=".29" stroke-width="3"/></pattern>
      <pattern id="ridge" width="14" height="9" patternTransform="skewX(51)" patternUnits="userSpaceOnUse"><path d="M3 0V9" stroke="#183f39" stroke-opacity=".3" stroke-width="4"/></pattern>
      <g id="poplar"><path d="M0 0V-22" stroke="#573f27" stroke-width="3"/><path d="M0 -4Q-15 -6 0 -37Q14 -3 0 -4" fill="#265649"/><path d="M0 -37L1 -7Q12 -11 0 -37" fill="#9cb04e"/></g>
      <g id="house">
        <path fill="#fff4d5" d="M0 0V-16H19V0"/><path fill="#b58a68" d="M19 0V-16L30 -13V-1Z"/>
        <path fill="#763b2b" d="M-1 -17H20L31 -14V-11L19 -14H-1Z"/>
        <path fill="#313e45" d="M3 -11H7V-6H3ZM12 -11H16V-6H12ZM8 -5H12V0H8Z"/>
      </g>
      <g id="barley">
        <path stroke="#fed678" stroke-width="3" d="M0 0Q-8 -60 0 -144" fill="none"/>
        <path fill="#dab655" d="M-3 -20Q4 -88 37 -87Q13 -84 -3 -20M-4 -48Q-15 -103 -40 -99Q-17 -112 -4 -48"/>
        ${series(8,i=>[-1,1].map(d=>`<g transform="translate(0 ${-88-i*7+d*1.5}) scale(${d} 1)"><path fill="${d===1?'#fff1ad':'#f1b34f'}" d="M0 0Q-1 -10 10 -14Q10 -3 0 0"/><path d="M8 -11L${20-i*1.8} -56" stroke="#ffed98" stroke-width="1.2"/></g>`).join(''))}
      </g>
      <path id="fieldA" d="M120 257L391 226 473 271 267 321 59 305Z"/>
      <path id="fieldB" d="M666 209L927 179 1060 232 766 263Z"/>
    </defs>
    <rect width="1100" height="390" fill="url(#haze)"/>
    <g id="sun" fill="#fff4b9"><circle r="74" opacity=".13"/><circle r="49" opacity=".18"/><circle r="31" fill="#fff9d7"/></g>
    <g class="clouds" fill="#fffdf1" opacity=".75">
      <path d="M167 85Q201 77 237 75Q256 53 296 67Q343 33 377 67Q408 54 426 75L493 85Z"/>
      <path d="M711 49Q761 39 782 40Q800 19 831 37Q849 25 884 39L947 50Z"/>
      <path d="M445 104Q493 93 529 96Q546 68 586 88Q609 72 648 94L713 105Z"/>
    </g>
    <path fill="#9abdc4" d="M0 120L128 47 237 116 265 93 380 141 473 82 501 97 555 63 582 90 600 85 666 127 780 65 877 127 944 55 1100 122V260H0Z"/>
    <path fill="#5e8da1" d="M128 47L150 100 203 134 255 128 345 195H0V132ZM367 167L473 82 459 114 480 112 555 63 541 108 568 96 602 147 645 158 780 65 739 152 944 55 858 181Z"/>
    <path fill="#fffbe4" d="M51 92L128 47 201 94 142 74 144 89 114 68 105 84 102 71ZM409 124L473 82 501 97 555 63 582 90 600 85 643 116 598 97 589 105 560 85 539 114 542 88 511 108 517 99 488 109 473 95 462 111 466 96ZM713 103L780 65 844 106 787 84 771 101 776 81 749 99 755 89ZM899 89L944 55 1039 97 964 78 946 89 944 66Z"/>
    <path d="M0 97L74 86 178 144 305 111 428 167 517 136 584 163 756 108 900 122 1026 63 1100 73V264H0Z" fill="#547d83"/>
    <path d="M0 97L74 86 42 109 139 133 165 165 305 111 255 153 377 181 517 136 460 173 552 189H0ZM584 163L756 108 669 153 814 138 943 173 681 188Z" fill="#90a690"/>
    <path fill="#987657" d="M0 110L104 137 187 188 318 162 475 201 528 199 719 140 817 151 985 86 1100 102V280H0Z"/>
    <path fill="#ceab7a" d="M0 110L104 137 60 143 171 200 0 177ZM107 162L187 188 318 162 228 198 371 190 490 218 200 223ZM528 199L719 140 664 170 808 156 617 202ZM817 151L985 86 930 125 1012 113 864 169Z"/>
    <path fill="url(#base)" d="M0 173L193 223 331 196 497 210 862 151 1100 167V390H0Z"/>
    <path fill="#cec66a" d="M0 186L169 224 0 252ZM221 229L349 206 446 214 207 242ZM591 201L858 163 929 169 659 207Z"/>
    <path fill="#33695f" d="M0 249L113 233 184 247 0 293ZM656 221L804 287 1100 249V390H700Z"/>
    <path d="M625 178Q433 221 552 239T549 287Q366 317 445 390H706Q479 331 603 308T594 232Q475 217 625 178Z" fill="url(#lake)" stroke="#d6dbab" stroke-width="4"/>
    <path d="M541 207Q483 225 561 236T634 262M586 289Q419 319 496 371M484 336L512 330M546 368L598 377" fill="none" stroke="#edfffb" stroke-width="3" class="flow"/>
    ${trees(631,195,9,-1.2)}${hamlet(741,185,6)}${trees(885,179,10,-.4)}
    ${trees(89,230,12,.25)}${hamlet(217,224,7)}${trees(371,222,8,.4)}
    <g class="parcel pa"><use href="#fieldA"/><use href="#fieldA" fill="url(#furrow)" stroke="none"/></g>
    <g class="parcel pb"><use href="#fieldB"/><use href="#fieldB" fill="url(#ridge)" stroke="none"/></g>
    <path fill="#abc268" d="M0 310L239 330 168 390H0ZM306 320L469 280 389 333 256 353ZM789 277L1098 246 1100 332 964 352ZM700 266L917 350 755 354Z"/>
    <path d="M0 355L452 299M865 390L1079 257M723 252L1083 318" stroke="#e0c386" stroke-width="6" fill="none"/>
    ${trees(275,361,11,-3)}${trees(676,332,15,3)}
    <path fill="#153e39" d="M0 282Q145 362 469 390H0ZM679 390Q893 371 1100 270V390Z"/>
    <g class="ears">${stalks(0,405,1)}${stalks(1100,405,-1)}</g>
    <g class="flock" fill="none" stroke="#193c54" stroke-linecap="round" stroke-width="2.6">
      <path d="M305 45q10 -4 16 5q3 -8 15 -10M350 29q9 -1 12 5q3 -6 11 -7M379 53q10 -3 14 4q3 -6 10 -8"/>
    </g>
    <g fill="transparent" cursor="pointer">
      <use id="plotA" href="#fieldA"/>
      <use id="plotB" href="#fieldB"/>
    </g>
  </svg>`;
})();
