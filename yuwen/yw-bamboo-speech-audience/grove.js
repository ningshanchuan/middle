// A two-panel paper theatre. The same bamboo grows across both halves.
(() => {
const host=document.getElementById('landscape');
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const stem=(x,y,angle,size,alpha=1)=>`<use href="#stem" transform="translate(${x} ${y}) rotate(${angle}) scale(${size})" opacity="${alpha}"/>`;
const sprig=(x,y,angle,size,color)=>`<use href="#sprig" transform="translate(${x} ${y}) rotate(${angle}) scale(${size} ${Math.abs(size)})" fill="${color}"/>`;
host.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 390" width="1000" height="390">
<defs>
 <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#f5c188"/><stop offset=".54" stop-color="#fff4cf"/><stop offset="1" stop-color="#7fa99a"/></linearGradient>
 <linearGradient id="night" x2=".2" y2="1"><stop stop-color="#0d3339"/><stop offset="1" stop-color="#387c72"/></linearGradient>
 <linearGradient id="jade"><stop stop-color="#103933"/><stop offset=".38" stop-color="#2d6150"/><stop offset=".74" stop-color="#558260"/><stop offset="1" stop-color="#193f36"/></linearGradient>
 <linearGradient id="brass"><stop stop-color="#ab6031"/><stop offset=".37" stop-color="#ffdc87"/><stop offset=".66" stop-color="#e6ab59"/><stop offset="1" stop-color="#66361f"/></linearGradient>
 <radialGradient id="glass" cx=".35" cy=".3" r=".8"><stop stop-color="#faffdb"/><stop offset=".8" stop-color="#a6dfba"/><stop offset="1" stop-color="#66ada4"/></radialGradient>
 <path id="blade" d="M0 0Q29 -19 78 6Q34 2 0 0"/>
 <g id="sprig"><path d="M0 0Q56 -26 130 -17Q67 -20 0 4"/>
 ${[[18,-5,-64],[24,-6,65],[43,-13,-32],[50,-13,42],[75,-16,-12],[76,-17,76],[91,-18,22],[108,-18,-35],[122,-17,5],[128,-17,39]].map(([x,y,r],i)=>`<use href="#blade" transform="translate(${x} ${y}) rotate(${r}) scale(${.72+i%3*.17})"/>`).join('')}</g>
 <g id="stem">${repeat(6,i=>`<g transform="translate(0 ${-i*100})"><path fill="url(#jade)" d="M-11 2Q-8 -50 -11 -100H11Q8 -55 11 2Z"/><path fill="#122f2c" d="M-13 -3Q0 -7 13 -2L12 2H-12Z"/><path fill="none" stroke="#b4bf7a" stroke-width="2" d="M-12 -3Q0 -6 12 -2"/></g>`)}</g>
 <clipPath id="lens"><circle cx="688" cy="151" r="117"/></clipPath>
</defs>
<path fill="url(#mist)" d="M0 0H500V390H0Z"/>
<circle cx="320" cy="113" r="62" fill="#fff9d3"/>
<path fill="#d99872" opacity=".46" d="M0 122L101 146L195 180L247 144L300 167L416 101L500 132V303H0Z"/>
<path fill="#678e82" opacity=".55" d="M0 143Q90 212 165 165Q272 224 355 171Q447 109 500 166V316H0Z"/>
<path fill="#fff9da" opacity=".65" d="M0 148Q155 182 330 185Q165 186 0 200M255 149Q360 129 500 133V140Z"/>
<path fill="#f2dfb8" d="M0 191H500V322H0Z"/>
<path fill="#517269" d="M0 151Q289 195 490 153L500 178Q331 202 0 197Z"/>
<path fill="#284542" d="M0 181Q326 207 490 165L500 183Q326 218 0 194Z"/>
<path fill="#b79b76" d="M0 300H500V390H0Z"/>
<path fill="#f3d498" d="M120 300H445L305 390H0ZM322 390L452 302L487 305L414 390Z"/>
${stem(37,411,-5,1.3,.75)}${stem(85,375,9,.73,.9)}${stem(390,325,6,.82)}${stem(440,343,-7,.96)}
${sprig(445,254,-20,-.64,'#54805c')}${sprig(84,157,-12,.72,'#43684f')}${sprig(51,70,40,1.05,'#123e34')}
<path fill="#244539" d="M0 322L32 302L70 316L90 342L132 353L139 369L0 377ZM333 343L368 298L406 309L421 285L467 268L500 326L485 362Z"/>
<path fill="#638360" d="M333 343L368 298L406 309L373 310ZM407 310L421 285L467 268L444 288Z"/>
<ellipse cx="215" cy="351" rx="113" ry="9" fill="#635335" opacity=".34"/>
<!-- Stool, folded robe, turned profile -->
<path stroke="#603824" stroke-width="10" d="M169 281L163 348M224 282L227 348M168 320H225"/>
<path fill="#804827" d="M150 276H244V291H150Z"/>
<path fill="#1a3435" d="M205 191Q189 177 193 150L181 140L191 132L209 135Q228 124 240 145L236 161L223 182L230 196Z"/>
<path fill="#c78253" d="M201 195L213 164Q209 155 219 162L229 146L239 149L241 160L248 168L243 171L240 181L227 181L223 198Z"/>
<path fill="#203338" d="M241 157L232 156L239 159ZM225 175Q238 177 240 172L240 185L236 195Z"/>
<path fill="#143536" d="M261 333Q292 350 309 337L311 349H257Z"/>
<path fill="#245156" d="M211 178Q177 182 174 219L154 278H217L236 296L249 341H294L284 259Q267 246 236 244L228 194Z"/>
<path fill="#447776" d="M188 202Q201 182 216 196L244 216L269 209L283 250Q248 274 199 251Z"/>
<path fill="#f2d6a6" d="M213 181L231 198L230 207L205 183ZM266 209L275 207L289 246L282 251Z"/>
<path fill="#ba7755" d="M267 213L260 204L269 198L283 203L286 211L275 211Z"/>
<path fill="none" stroke="#b2cead" stroke-width="2" d="M175 263Q188 268 207 261M200 236Q236 255 269 241M250 261Q260 282 263 331"/>
<g fill="#fffbcc" stroke="#925334" stroke-width="2">${repeat(7,i=>`<circle class="day" cx="${251+23*i}" cy="${83-28*Math.sin(i*Math.PI/6)}" r="7" style="--i:${i}"/>`)}</g>
<!-- Worktable, field of view and brass microscope -->
<path fill="url(#night)" d="M500 0H1000V390H500Z"/>
${stem(943,361,-8,1.25,.46)}${stem(884,330,13,.72,.52)}${sprig(1004,37,10,-1.2,'#275f53')}
<g fill="none" stroke="#e6d897"><circle cx="688" cy="151" r="126" stroke-dasharray="1 5" stroke-width="5"/><circle cx="688" cy="151" r="118" stroke-width="3"/><path d="M713 274L721 298L813 309"/></g>
<g clip-path="url(#lens)"><circle cx="688" cy="151" r="117" fill="url(#glass)"/>
 <g class="leafView"><g transform="rotate(-35 688 151)">
 <path fill="#498256" d="M480 173Q661 16 874 128Q706 241 480 173Z"/>
 <path fill="#81ac5b" d="M480 173Q661 16 874 128Q720 103 480 173Z"/>
 ${repeat(10,i=>`<path stroke="#dae389" stroke-width="${i===5?4:1}" fill="none" d="M480 173Q${661+i*7} ${26+i*19} 874 128"/>`)}
 <circle cx="665" cy="112" r="15" fill="#e5fce2" opacity=".5"/><path class="dew" fill="#fff" d="M662 91Q663 104 675 105Q663 106 662 119Q661 106 649 105Q661 104 662 91Z"/>
 <circle cx="714" cy="166" r="6" fill="#e9ffe8"/></g></g>
 <path d="M595 123Q609 75 650 64" fill="none" stroke="white" stroke-width="6" opacity=".62" stroke-linecap="round"/>
</g>
<path fill="#123439" d="M500 332H1000V390H500Z"/>
<path fill="#99603b" d="M500 332H1000V338H500Z"/>
<ellipse fill="#0d2429" cx="861" cy="352" rx="127" ry="13"/>
<path fill="none" stroke="#183133" stroke-width="36" d="M883 150C964 179 960 268 876 318"/>
<path fill="none" stroke="#b38344" stroke-width="5" d="M887 137C984 176 974 277 888 329"/>
<path fill="url(#brass)" d="M881 238H898V332H881ZM815 330L840 318H921L948 334V349H815Z"/>
<path fill="#15292d" d="M793 226H922V241H793ZM803 337H950V352H803Z"/>
<path fill="#ffdc99" d="M793 226H916V230H793ZM803 339H947V343H803Z"/>
<path fill="#91bf66" d="M797 226Q813 210 859 224Z"/>
<g transform="translate(863 142) rotate(25)">
 <path fill="url(#brass)" d="M-12 -77H12V-52H24V35H10V63H-10V35H-24V-52H-12Z"/>
 <path fill="#11282a" d="M-21 -86H21V-75H-21ZM-25 -53H25V-43H-25ZM-28 29H28V40H-28ZM-11 58H11V66H-11Z"/>
</g>
<circle cx="888" cy="156" r="22" fill="#153538" stroke="#d9a45e" stroke-width="4"/><circle cx="888" cy="156" r="10" fill="url(#brass)"/>
<path fill="#dbaf71" d="M552 314L684 312L732 354L578 362Z"/>
<path fill="#fff1c4" d="M538 297Q582 291 632 304Q661 284 694 291L732 347Q684 340 665 353Q620 341 572 352Z"/>
<path fill="none" stroke="#c5965b" stroke-width="2" d="M632 304L665 353M557 308L618 312M565 318L623 320M571 327L630 330M577 336L634 339"/>
<path fill="#648451" d="M665 338Q652 312 680 298Q684 313 665 338"/>
<!-- Unfold the two paintings from the middle -->
<g fill="#143934"><path class="door left" d="M0 0H501V390H0Z"/><path class="door right" d="M499 0H1000V390H499Z"/></g>
${stem(501,435,0,1.52)}
<g class="branch">${sprig(494,123,-9,-.81,'#1a503d')}${sprig(501,124,-29,.84,'#6d9956')}${sprig(500,278,19,-.81,'#173e33')}${sprig(502,277,41,.84,'#377659')}</g>
${sprig(396,18,21,-.93,'#214439')}${sprig(37,34,-8,1.25,'#18372e')}${sprig(958,42,8,-.83,'#477d56')}
</svg>`;
})();
