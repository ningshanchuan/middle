/* Original stage scenery. The moving bead and the stationary thread share the same path. */
(() => {
 const host = document.getElementById('picture');
 const copies = (n, f) => Array.from({length:n}, (_,i)=>f(i)).join('');
 const pine = (x,y,s) => '<use href="#pine" transform="translate('+x+' '+y+') scale('+s+')"/>';
 const hills = (base,amp,phase,color) => {
   let d='M-10 420';
   for(let x=-10;x<=810;x+=5){
     const y=base+amp*(.53*Math.sin(x*.013+phase)+.23*Math.cos(x*.034+2*phase)+.13*Math.sin(.064*x+phase)+.045*Math.cos(x*.24)+.022*Math.sin(x*.52));
     d+=' L'+x+' '+y.toFixed(1);
   }
   return '<path d="'+d+'V420Z" fill="'+color+'"/>';
 };
 const needles = copies(13,i=>'<ellipse transform="rotate('+((i*37)%36-18)+' '+(i*3-18)+' 0)" cx="'+(i*3-18)+'" cy="'+(Math.sin(i*2.7)*3-5*Math.sin(i/12*Math.PI))+'" rx="7" ry="3.5"/>');
 const twig = copies(12,i=>'<use href="#leaves" transform="translate('+(i*15)+' '+(-i*6+Math.sin(i)*11)+') rotate('+(26-i%4*12)+') scale('+(1-i*.03)+')"/>');
 const grasses = copies(68,i=>'<use href="#grass" transform="translate('+(i*12)+' '+(405-42*Math.cos(i*.095)+12*Math.sin(i*7))+') scale('+(0.6+(i%7)*.14)+')"/>');
 host.innerHTML=`<svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" width="800" height="400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="sky" x2="0" y2="1">
   <stop stop-color="#6d999d"/><stop offset=".27" stop-color="#f5c795"/><stop offset=".5" stop-color="#ffdfac"/><stop offset="1" stop-color="#85aba2"/>
  </linearGradient>
  <linearGradient id="field" x2="0.1" y2="1"><stop stop-color="#b9bc8f"/><stop offset=".62" stop-color="#608278"/><stop offset="1" stop-color="#1c474b"/></linearGradient>
  <linearGradient id="cloak"><stop stop-color="#173841"/><stop offset=".65" stop-color="#415657"/><stop offset="1" stop-color="#867361"/></linearGradient>
  <linearGradient id="cup" x2=".35" y2="1"><stop stop-color="#ecce99"/><stop offset=".28" stop-color="#7fa29b"/><stop offset="1" stop-color="#173b42"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#ffdf94" stop-opacity=".48"/><stop offset="1" stop-color="#ffc059" stop-opacity="0"/></radialGradient>
  <radialGradient id="glow"><stop stop-color="#fff"/><stop offset=".25" stop-color="#fffbc3"/><stop offset=".38" stop-color="#ffd77d" stop-opacity=".85"/><stop offset="1" stop-color="#ffb143" stop-opacity="0"/></radialGradient>
  <marker id="tip" viewBox="0 0 18 18" markerWidth="25" markerHeight="25" refX="14" refY="9" orient="auto" markerUnits="userSpaceOnUse">
   <path d="M2 2L16 9 2 16 6 9Z" fill="#ffefaa" stroke="#704122" stroke-width="1.75"/>
  </marker>
  <g id="sprig">${needles}</g>
  <g id="pine" fill="#285256">
   <path d="M-4 0L0-58 -14-85 -9-84 3-67 11-108 6-60 26-81 31-82 5-51 4 0Z"/>
   <use href="#sprig" x="10" y="-100"/><use href="#sprig" x="-14" y="-84"/><use href="#sprig" x="28" y="-78"/><use href="#sprig" x="-6" y="-65"/><use href="#sprig" x="22" y="-56"/>
  </g>
  <g id="leaves"><path d="M0 0Q-8-13-19-12Q-13-2 0 0M0 0Q-6-18 4-22Q8-9 0 0M0 0Q10-18 19-14Q14-3 0 0M0 0Q18 0 17 6Q6 9 0 0"/></g>
  <g id="twig">${twig}</g>
  <g id="grass"><path d="M0 0Q-4-22-18-36Q-6-30 0-16Q0-41 8-53L3-15 18-35 4 0Z"/></g>
  <g id="hut">
   <path fill="#ebcca1" d="M-36 0V-25H34V0Z"/><path fill="#50645e" d="M-36 0V-26L-19-43 -6-21V0Z"/>
   <path fill="#29484b" d="M-51-21Q-32-26-25-45L22-45Q31-28 49-23L-10-20 -24-38 -39-21ZM0 0V-20H12V0ZM19-16H29V-7H19Z"/>
   <path stroke="#cf9859" stroke-width="3" d="M-27-45H25M-13-23H46"/>
  </g>
  <g id="old">
   <path fill="#16343b" d="M-36-43L-43 1H-17L-15-24 -4 0H17L5-58Z"/>
   <path fill="#c5a27b" d="M-23-129L-18-157 6-154 10-142 16-134 10-132 9-121 -4-114Z"/>
   <path fill="#cdd0bd" d="M-24-129Q-33-162-14-164Q4-167 8-151L-4-150 -11-135 -18-136 -13-126Z M-7-137L5-128 11-129Q12-103 3-95L-4-117Z"/>
   <circle cx="-20" cy="-164" r="10" fill="#8e9e96"/>
   <path stroke="#25393d" stroke-width="2" d="M2-142H7M-30-152L5-156M-32-149L-18-152"/>
   <path fill="url(#cloak)" d="M-22-131Q-47-128-51-89L-66-9Q-30 0 16-12L4-69 22-64 31-93Q10-96-6-119Z"/>
   <path fill="#152f38" d="M-45-96L-68-85 -58-45 -29-57 -26-98Z"/>
   <path fill="#be603e" d="M-59-111Q-56-120-35-113L-26-66 -60-61Q-70-79-59-111"/>
   <path fill="none" stroke="#e8be83" stroke-width="3" d="M-67-93L-27-98M-48-114L-45-62M-34-106L-18-129 -4-123M-8-105Q-16-78 14-80"/>
   <path stroke="#503a30" stroke-linecap="round" stroke-width="5" fill="none" d="M40 1L35-98Q34-108 42-105"/>
   <path fill="#d6a373" d="M23-92L36-95 41-89 37-83 23-83Z"/>
   <path fill="#c08d54" d="M-30-129L-10-132 0-110 -26-121 -47-116Z"/>
  </g>
  <g id="neighbor">
   <path fill="#233e43" d="M-17 0V-56H13L21 0H8L0-39 -7 0Z"/>
   <path fill="#b07c59" d="M-11-104H11V-76H-12L-16-91Z"/>
   <path fill="#313f40" d="M-10-104H16L12-86 4-90Z"/>
   <path fill="#975136" d="M-9-83L8-86 20-79 29-27 -16-25 -22-65Z"/>
   <path fill="#cb7545" d="M-10-82L-25-51 -9-46 4-71Z"/>
   <path fill="none" stroke="#4c4740" stroke-width="4" d="M-7-83L12-58M-14-55L21-58"/>
   <path fill="#d59652" d="M-33-95L0-116 32-102Q8-93-33-95Z"/>
   <path stroke="#593f31" stroke-width="3" d="M-33-95L32-101"/>
   </g>
  <g id="arm"><path fill="#a45a39" d="M6-81Q13-88 22-81L44-105 57-82 28-60 9-65Z"/><path fill="#daac7a" d="M46-101L68-114 72-113 64-105 66-103 53-94Z"/></g>
  <g id="bowl">
   <ellipse rx="61" ry="8" cy="17" fill="#241c1c" opacity=".6"/>
   <path fill="url(#cup)" d="M-54-17Q-49 4-18 12V17H18V12Q49 5 54-17"/>
   <ellipse cy="-17" rx="54" ry="11" fill="#ffecba"/>
   <ellipse cy="-15" rx="49" ry="8" fill="#b57742"/>
   <path fill="#68804b" d="M-21-16L-10-21 2-16 21-18 30-13 5-11Z"/>
  </g>
 </defs>
 <path fill="url(#sky)" d="M0 0H800V400H0Z"/>
 <circle cx="530" cy="105" r="106" fill="url(#light)"/><circle cx="530" cy="105" r="43" fill="#fff2bd"/>
 <g fill="#fff3d5" opacity=".53" class="mist"><path d="M41 82L226 73 240 76 344 76 256 82ZM393 115L535 110 609 113 723 114 568 119Z"/></g>
 ${hills(161,56,1.4,'#b7b69c')}${hills(195,56,3.1,'#809c91')}${hills(219,32,4,'#587d78')}
 <path fill="#c5cfb8" d="M0 231Q269 219 464 228L800 226V276H0Z"/>
 <path stroke="#fff0bc" stroke-width="2" d="M317 236H560M402 243H517M238 251H436"/>
 <path fill="url(#field)" d="M0 204Q104 217 232 260C476 302 554 185 800 213V400H0Z"/>
 ${pine(609,235,.64)}${pine(715,222,1.24)}${pine(747,221,.9)}${pine(581,241,.57)}
 <use href="#hut" transform="translate(668 232) scale(1.16)"/>
 <path fill="#385e58" d="M541 261Q561 226 579 250Q600 226 617 250Q638 217 657 244Q678 226 693 246L737 254Z"/>
 <path fill="#e4b477" d="M657 237C463 243 436 283 565 286C717 293 452 320 360 329Q202 344 125 400H561Q454 355 590 321C773 277 554 286 530 270Q504 254 657 237"/>
 <path fill="#ffdd99" d="M625 240Q505 252 517 267Q487 254 625 240M235 399Q228 358 435 330Q254 372 312 399Z"/>
 <g class="flyers" stroke="#365256" stroke-width="2.4" fill="none"><path d="M338 78Q346 78 349 84Q351 76 362 73M386 55Q394 57 397 62Q400 54 409 52M385 90Q392 89 397 94Q399 88 405 88"/></g>
 <g class="road">
  <ellipse cx="501" cy="326" rx="65" ry="7" fill="#98673b" opacity=".54"/>
  <g transform="translate(497 324) scale(1.14)">
   <use href="#neighbor"/><use class="gesture" href="#arm"/>
  </g>
 </g>
 <g class="post" fill="#253f44">
  <g id="equine">
   <path d="M-77-106Q-62-112-32-101L23-105Q42-141 76-149L81-166 86-148 99-153 94-137 118-105 109-95 84-109 76-117 60-68 47-53 74-13 88-6 71-5 33-40 24-4H10L22-9 20-50Q-5-41-37-57L-80-8 -76 0H-94L-90-14 -69-47 -81-69Q-97-69-111-34Q-123-62-93-97Z"/>
   <path fill="#ad5435" d="M-39-112L12-111 9-65 -37-71Z"/>
   <path stroke="#ecc184" stroke-width="3" fill="none" d="M17-132Q65-93 94-130M-38-105V-78L6-72 14-108"/>
  </g>
  <g transform="translate(462 320) scale(.92)">
   <use href="#equine"/>
   <g transform="translate(-4 -62) scale(-.93 .93)">
    <use href="#neighbor"/><use href="#arm"/>
   </g>
  </g>
  <g transform="translate(231 359) scale(-1.12 1.12)" fill="#44352f">
   <use href="#equine"/>
   <path fill="#1d4856" d="M-18-124L4-135 17-124 24-87 8-74 1-48 -15-48 -11-85 -37-94Z"/>
   <path fill="#63918f" d="M-11-131Q-15-114-49-108L-43-92Q-19-91 2-114L16-86 30-85 18-125Z"/>
   <path fill="#c78959" d="M-13-131L-17-144 -12-155H8V-129Z"/>
   <path fill="#193640" d="M-19-147L-16-159Q4-169 10-157L12-135 5-133 1-149Z"/>
   <path stroke="#efe0b1" stroke-width="3" d="M-15-131L-2-119 9-132M-12-111L-2-118"/>
   <path fill="#d4ac88" d="M-45-105L-56-110 -64-107 -46-97Z"/>
  </g>
 </g>
 <g class="kitchen">
  <path fill="#163749" opacity=".53" d="M0 0H800V400H0Z"/>
  <path fill="#112f36" d="M0 0H800V400H0ZM68 51V310H735V51Z" fill-rule="evenodd"/>
  <path stroke="#60483b" stroke-width="16" d="M86 0V340M698 0V340M62 58H712"/>
  <path stroke="#19313a" stroke-width="8" d="M121 60V320M157 60V320M662 60V320M626 60V320M67 97H711"/>
  <ellipse cx="448" cy="293" rx="263" ry="177" fill="url(#light)"/>
  <path fill="#855538" d="M349 297H692L783 357H295Z"/>
  <path fill="#402825" d="M295 357H783V373H748V400H718V373H354V400H322V373H295Z"/>
  <path stroke="#cb8755" stroke-width="2" d="M333 320H726M312 344H754"/>
  <use href="#bowl" x="539" y="309"/><use href="#bowl" transform="translate(432 328) scale(.87)"/>
  <g fill="none" stroke="#fff3ca" stroke-linecap="round" stroke-width="4">
   <path class="steam" d="M444 294C477 255 408 254 444 214"/><path class="steam late" d="M516 275C542 239 487 243 517 203"/><path class="steam" d="M550 270C584 244 534 234 552 218"/>
  </g>
 </g>
 <g class="walker"><ellipse cx="240" cy="359" rx="95" ry="9" fill="#18343b" opacity=".36"/><use href="#old" transform="translate(263 360) scale(1.19)"/></g>
 <g class="branch">
  <path fill="#183c40" d="M0 400V0H87L63 118 106 84 139 31 136 56 205 21 307 12 202 32 126 80 64 153 52 225 94 400Z"/>
  <use href="#twig" fill="#8a4833" transform="translate(12 82) rotate(-6) scale(1.33)"/>
  <use href="#twig" fill="#c36237" transform="translate(37 95) rotate(3)"/>
  <use href="#twig" fill="#a54a2b" transform="translate(117 52) rotate(15)"/>
  <use href="#twig" fill="#df8745" transform="translate(87 25) rotate(19) scale(1.4)"/>
  <use href="#twig" fill="#274945" transform="translate(23 52) rotate(24)"/>
 </g>
 <g class="edge" fill="#193f40"><path d="M0 317Q235 406 464 397Q668 379 800 324V400H0Z"/>${grasses}</g>
 <g class="fall" fill="#dd6838">${copies(7,i=>'<path style="animation-delay:-'+(i*1.64)+'s" d="M'+(127+i*29)+' 56q16 2 14 11q-12 0-14-11"/>')}</g>
 <g id="line">
  <path id="threadShade" stroke="#704122" stroke-width="6" opacity=".6" fill="none"/>
  <path id="thread" marker-end="url(#tip)" stroke="#fff0ae" stroke-width="3.4" stroke-dasharray="6 6" fill="none"/>
  <circle id="bead" r="19" fill="url(#glow)"/>
 </g>
 </svg>`;
 const paths=['M314 337C426 335 677 301 556 285C427 269 521 237 654 237','M292 195Q380 63 471 208','M471 208Q376 70 292 195','M292 195C405 105 463 256 355 236Q317 226 307 210','M261 191Q336 94 447 176Q554 105 658 178'];
 window.placeScene = index => {
   host.dataset.scene=['return','road','reply','meal','news'][index];
   for (const id of ['thread','threadShade']) document.getElementById(id).setAttribute('d',paths[index]);
   const bead=document.getElementById('bead');
   bead.style.offsetPath='path("'+paths[index]+'")';
   // Restart the scenery on replay, including the staggered falling leaves.
   const animations=index===0?host.getAnimations({subtree:true}):bead.getAnimations();
   for(const animation of animations)if(animation.animationName)animation.currentTime=0;
 };
})();
