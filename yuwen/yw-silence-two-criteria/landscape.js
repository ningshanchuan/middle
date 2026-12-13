// Original layered river illustration. Build its static marks once. Only a few groups move.
(() => {
let seed=771;
const r=()=> (seed=seed*16807%2147483647)/2147483647;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const glints=repeat(69,i=>{
  const y=245+i*3,w=(12+r()*(25+i*1.7)),x=841+(r()-.5)*(40+i*2.7);
  return '<path d="M'+(x-w/2)+' '+y+'q'+w/2+' -2 '+w+' 0q-'+w/2+' '+(1+r()*4)+' -'+w+' 0" opacity="'+(.2+r()*.75)+'"/>';
});
const lines=repeat(110,i=>{
  const x=r()*1250,y=246+r()*222,w=12+r()*115;
  return '<path d="M'+x+' '+y+'q'+w/2+' -2 '+w+' 0" stroke="'+(i%3?'#eeedce':'#113f4a')+'" opacity="'+(.1+r()*.32)+'"/>';
});
const reeds=repeat(48,i=>{
  const x=110+r()*230,h=22+r()*105,k=(r()-.5)*145;
  return '<path d="M'+x+' 481q'+(k*.2)+' -'+(h*.6)+' '+k+' -'+h+'q'+(-k*.85)+' '+h*.5+' '+(6-k)+' '+h+'"/>'+
   (i%6?'':'<ellipse rx="3" ry="16" transform="translate('+(x+k)+' '+(481-h)+') rotate('+k*.55+')"/>');
});
document.querySelector('.scenery').innerHTML=`<svg viewBox="0 0 1200 470" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#f6e8cb"/><stop offset=".47" stop-color="#ffd29d"/><stop offset=".6" stop-color="#f2c7a0"/><stop offset="1" stop-color="#659d94"/></linearGradient>
 <linearGradient id="water" x2=".08" y2="1"><stop stop-color="#f8d6a5"/><stop offset=".24" stop-color="#8fb9aa"/><stop offset=".63" stop-color="#39757a"/><stop offset="1" stop-color="#103b4b"/></linearGradient>
 <linearGradient id="far" x2="0" y2="1"><stop stop-color="#719697"/><stop offset="1" stop-color="#f5d5b4"/></linearGradient>
 <linearGradient id="closeBank" x2=".23" y2="1"><stop stop-color="#17404a"/><stop offset="1" stop-color="#4c827b"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#ffecb2"/><stop offset="1" stop-color="#ffcc83" stop-opacity="0"/></radialGradient>
 <g id="pine" fill="currentColor"><path d="M-2 0L0-60 2 0M0-54Q-4-44-8-42L-3-43-14-34-7-35-22-23-11-25-27-14-6-19 0-17 20-20 12-24 16-24 6-32 13-31 5-39 9-39 0-54z"/></g>
 <g id="bird" fill="#1e434a"><path d="M0 0Q-12-15-28-9Q-13-10 0 5Q10-11 26-16Q8-15 0 0"/></g>
 <g id="sedge" fill="#0e3340">${reeds}</g>
</defs>
<path fill="url(#sky)" d="M0 0h1200v470H0z"/>
<g class="setting"><circle cx="841" cy="128" r="205" fill="url(#halo)"/>
<circle cx="841" cy="128" r="57" fill="#f58054"/></g>
<path fill="#fff7d9" opacity=".55" d="M716 114q47-6 92-2l80 2-83 3zm113 18q67-10 150-1l-58 2zM556 61q79-7 175 1l-144 2z"/>
<path fill="url(#far)" opacity=".68" d="M0 163Q71 147 151 196T286 186Q346 228 428 173T538 150Q566 152 597 108T655 113Q693 174 741 166Q760 143 796 168T905 132L986 76Q1013 41 1043 96L1200 65V280H0Z"/>
<path fill="url(#far)" d="M0 169L96 191 190 216 380 219Q431 180 464 188T528 183Q569 143 606 176L642 193Q683 150 713 162L751 187Q838 196 936 123Q976 73 1014 117L1054 156 1200 49V253H0Z"/>
<path fill="#6c9890" opacity=".77" d="M0 160Q67 195 136 196Q211 180 314 231Q353 204 437 218T561 211L620 193 701 209Q778 228 826 206L887 173 928 160Q964 126 998 137L1130 73 1200 147V247H0Z"/>
<path fill="#ffdfba" opacity=".5" d="M265 212Q526 206 662 222L841 223 717 226 429 221zM890 169l45-4 140-1-79 7z"/>
<path fill="url(#water)" d="M0 240h1200v230H0z"/>
<path fill="#457872" d="M1200 101L1115 125 990 176Q919 177 834 229L679 241 1200 250Z"/>
<path fill="url(#closeBank)" d="M0 130Q102 155 164 198L343 220 479 236 656 245 415 253 0 266ZM1200 45Q1172 40 1132 111Q1090 178 1051 192L967 225 873 239 1200 251Z"/>
<path fill="#194d55" opacity=".55" d="M0 245L529 247 144 265 369 265 52 302 0 298ZM1200 240L919 248 1100 259 1022 267 1200 273Z"/>
<g color="#285762">${repeat(35,i=>'<use href="#pine" transform="translate('+(1200-i*6)+' '+(153+i*2.67)+') scale('+(.2+r()*.89)+')"/>')}</g>
<path fill="#15414a" d="M0 159Q149 231 238 235L469 250 108 269 0 280ZM940 245L1138 191 1200 164V259Z"/>
<g color="#194551">${repeat(49,i=>'<use href="#pine" transform="translate('+(i*5)+' '+(168+Math.sqrt(i)*11)+') scale('+(r()*.7+.23)+')"/>')}</g>
<g class="fly"><use href="#bird" transform="translate(695 87) scale(.76) rotate(-8)"/><use href="#bird" transform="translate(744 75) scale(.48)"/><use href="#bird" transform="translate(651 65) scale(.37) rotate(16)"/></g>
<g class="current" fill="none" stroke-width="1.6">${lines}</g>
<g class="reflect"><g class="gold" fill="#ffe6a2">${glints}</g></g>
<g class="boat">
 <g fill="#0e3640" opacity=".64"><path d="M404 322l169 1-25 6-51 2 22 5-83-4 25-3zM410 338l95 1-28 4-12-3zM443 349l54 1-43 3z"/></g>
 <path d="M346 311l110 10-148-4zm58 14l79-4 124 6-103 1z" fill="#ffe6af"/>
 <path fill="#112f3a" d="M376 298Q459 322 595 292L569 316Q522 326 412 319Z"/>
 <path fill="none" stroke="#e39258" stroke-width="3" d="M386 304Q467 324 581 301"/>
 <path fill="#b67141" d="M429 307Q436 261 466 266L503 270Q525 271 532 303L458 310z"/>
 <path fill="#214550" d="M449 307Q452 260 475 267L506 270Q522 272 533 304Z"/>
 <path fill="#102e39" d="M488 305Q487 275 504 271Q523 270 530 304Z"/>
 <path fill="none" stroke="#e7a357" stroke-width="2" d="M462 301q2-31 18-34m-5 35q2-30 18-33M451 288l43-2"/>
 <g fill="#152f37"><path d="M552 262l-5 18-10 22h27l-4-19 10-11-3-4-10 7z"/><circle cx="554" cy="257" r="6"/><path d="M537 255l18-9 16 10z"/><path d="M567 250l25 83" stroke="#18313a" stroke-width="2.8"/></g>
 <path stroke="#233b40" stroke-width="2" d="M411 308v-38h-11v9" fill="none"/>
 <ellipse cx="400" cy="284" rx="6" ry="9" fill="#ff874e"/><circle cx="400" cy="284" r="22" fill="url(#halo)"/>
</g>
<use href="#sedge" transform="translate(-125 0) scale(1.35 1)"/>
<use href="#sedge" transform="translate(1360 -100) scale(-1.4 1.25)"/>
</svg>`;
})();
