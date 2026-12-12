// Cut-paper scenery. Guest groups enter on the same four beats as the caption.
(() => {
  const scene=document.getElementById('panorama');
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function bough(x,y,flip,scale){
    return `<g transform="translate(${x} ${y}) scale(${scale*flip} ${scale})">
      <path fill="#293e3b" d="M-22 330Q62 179 28 48L7 0L47 43L53 93Q94 54 167 40L116 61L140 57Q55 90 57 128L53 199L98 147L54 224L31 327Z"/>
      ${[[7,12],[45,36],[100,63],[128,37],[175,34],[220,4],[14,94],[79,138]].map(([a,b],i)=>`<g transform="translate(${a},${b}) rotate(${i*23})">
        ${repeat(13,k=>`<ellipse rx="${17+k%4*4}" ry="9" cx="26" cy="${k%3*9}" transform="rotate(${k*53})" fill="${['#264e45','#326559','#527e60','#759360'][k%4]}"/>`)}</g>`).join('')}
      ${repeat(32,k=>`<circle cx="${(k*43)%202}" cy="${(k*23)%74}" r="${k%4+2}" fill="${k%3?'#eda150':'#e27041'}"/>`)}
    </g>`;
  }
  function house(x,straw){
    return `<g transform="translate(${x} 0)">
    <path fill="#463632" opacity=".18" d="M-212 284L-89 232L150 250L203 286Z"/>
    <path fill="${straw?'#e7bb7a':'#f9dfa6'}" d="M-137 143H137V270H-137Z"/>
    <path fill="#753e29" opacity=".3" d="M-137 147H137V222L-137 184Z"/>
    <path fill="#694332" d="M-141 255H141V273H-141ZM-141 155h8v100h-8zm274 0h8v100h-8z"/>
    <path fill="#482e28" stroke="#945536" stroke-width="7" d="M-51 172H51V269H-51Z"/>
    <path fill="url(#door)" d="M-44 176H42V268H-44Z"/>
    ${[-1,1].map(k=>`<g transform="scale(${k} 1)">
      <rect x="76" y="187" width="42" height="47" fill="url(#window)" stroke="#744530" stroke-width="4"/>
      <path d="M97 187v47M76 211h42" stroke="#61372b" stroke-width="3"/>
      <path fill="#6c3728" d="M43 178L22 187V263L43 267Z"/>
      <circle cx="28" cy="229" r="2.6" fill="#efb84a"/>
      </g>`).join('')}
    <path fill="#957055" d="M-67 268H67L83 283H-83Z"/><path d="M-75 276H75M-83 283H83" stroke="#644533" stroke-width="4"/>
    ${straw?`<path fill="#8f522b" d="M-171 167L-116 100Q-9 112 116 98L171 167Q17 182-171 167"/>
      ${repeat(39,i=>`<path d="M${i*6-114} ${93+i%5}l${(i-19)*3} ${63+i*7%15}l-12 -4Z" fill="${['#be7533','#d99942','#edb354','#b47433'][i%4]}"/>`)}
      <path d="M-143 123Q0 132 140 123M-118 95Q-10 104 120 95" stroke="#8f532c" stroke-width="5" fill="none"/>`:
      `<path fill="#193d40" d="M-179 132Q-118 153-100 83Q0 96 100 83Q123 152 179 132L152 167Q0 184-152 167Z"/>
      <path fill="#346059" d="M-165 141Q-130 148-100 87Q0 100 100 87Q121 148 165 141Q0 172-165 141"/>
      ${repeat(29,i=>`<path fill="none" stroke="#739181" stroke-width="3.5" d="M${7*i-98} 91Q${7*i-98} 122 ${11*i-154} ${158-(i-14)**2*.08}"/>`)}
      <path d="M-120 69Q-109 90-89 86H88Q108 89 120 69M-176 136Q0 185 176 136" fill="none" stroke="#203d3b" stroke-width="7" stroke-linecap="round"/>`}
    ${[-1,1].map(k=>`<g transform="translate(${k*137} 164)"><g class="lights">
    <path d="M0 0v57" stroke="#a23319" stroke-width="3"/>
    <ellipse cy="23" rx="17" ry="19" fill="url(#silk)"/><ellipse cy="23" rx="9" ry="19" stroke="#ffba58" fill="none"/>
    <path d="M-8 5H8M-8 41H8" stroke="#873518" stroke-width="5"/></g></g>`).join('')}
    </g>`;
  }
  function person(x,y,k,size,color,kind,show=''){
    const host=kind==='zhou'||kind==='fan';
    const prop={
      empty:'',
      silver:`<g stroke="#44545a" stroke-width="1.7">
        <ellipse cx="33" cy="-72" rx="12" ry="9" fill="#fafffa"/>
        <path d="M10-79Q31-63 56-79L47-59Q33-54 19-59Z" fill="#becdd0"/>
        <path d="M17-72Q32-63 49-72" fill="none" stroke="#fafffa" stroke-width="3"/>
        <path d="M7-60H58L55-54H10Z" fill="#aa482d"/>
      </g>`,
      basket:`<path d="M20-61Q34-93 49-61" stroke="#865331" fill="none" stroke-width="3"/><path fill="#e8a143" stroke="#734124" stroke-width="2" d="M14-62H53L47-43H20Z"/><path d="M17-56H50M18-51H48" stroke="#915527" stroke-width="2"/>`
    }[kind]??`<g class="${kind==='fan'?'paper-slip':''}"><path d="M19-62L27-79L41-73L32-57Z" fill="${host?'#f6e5bc':'#bd3626'}" stroke="#864428"/><path d="M25-71l10 4" stroke="#efc565" stroke-width="2"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${size*k} ${size})"><g class="person ${show}">
    <ellipse cx="0" cy="0" rx="32" ry="5" fill="#4c2c1f" opacity=".24"/>
    <path fill="#30292a" d="M-19-15h10l7 14h-19ZM4-17h11L24 0H5Z"/>
    <path fill="${color}" stroke="#483832" stroke-width="1.5" d="M-9-83Q-21-79-22-57L-25-8Q-9-2 21-9L16-62L11-80Z"/>
    <path d="M-13-77L4-62L11-79M-17-50H15" stroke="#f8dcaa" stroke-width="4" fill="none"/>
    <path d="M-14-42L-19-12L2-10L-6-44" fill="#151d27" opacity=".16"/>
    <path d="M-9-88V-78L3-70L9-87Z" fill="#cb7950"/>
    <path d="M-15-99Q-14-117 11-110L16-100L20-94L16-93Q15-73-4-82L-14-89Z" fill="#f6b478"/>
    <path fill="#292929" d="M-15-87Q-28-119 7-116L16-104L-5-103L-8-92L-11-95L-12-86Z"/>
    <circle fill="#382823" cx="10" cy="-97" r="1.8"/>
    <path d="M5-101L13-102M11-88l6-1" stroke="#513327" stroke-width="1.6"/>
    ${host?`<path d="M-17-102L-20-119Q-4-127 13-118L17-103Z" fill="#293639"/><path d="M-14-109L16-110" stroke="#658080" stroke-width="3"/><path d="M-6-89Q7-79 16-88Q15-66 9-62L-2-78Z" fill="#71554d"/>`:
      `<ellipse cx="-6" cy="-116" rx="9" ry="7" fill="#252827"/><path d="M-21-103Q-8-110 16-105" fill="none" stroke="#50382c" stroke-width="5"/>`}
    <path fill="#f5ad70" d="M17-58L26-66Q38-66 32-57L20-49Z"/>
    <path fill="${color}" stroke="#513d32" stroke-width="1.5" d="M-11-70Q-21-59-6-43L21-38L26-62L2-56L-4-68"/>
    <path stroke="#f7d89f" stroke-width="4" d="M21-61L16-39"/>
    ${kind==='fan'?`<g class="hen">
      <path fill="#65382b" d="M22-56Q7-78 0-77Q1-66 9-61L2-63L17-50Z"/>
      <path fill="#fff2c7" stroke="#8d4c25" stroke-width="1.6" d="M9-65Q29-56 34-76Q36-87 44-85Q54-84 49-68Q49-48 28-48Q14-47 9-65Z"/>
      <path fill="#cc4127" d="M36-82Q34-94 40-90Q44-99 48-89Q57-90 49-81ZM47-76Q56-67 47-67Z"/>
      <path fill="#c18441" d="M16-61Q40-69 35-57Q25-50 16-61ZM49-81L60-76L49-75Z"/>
      <circle cx="44" cy="-79" r="2" fill="#392a23"/>
    </g>`:''}
    ${prop}
    </g></g>`;
  }
  scene.innerHTML=`<svg viewBox="0 0 1080 350" preserveAspectRatio="xMidYMid slice">
    <defs>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#639a96"/><stop offset=".48" stop-color="#ffe1a3"/><stop offset="1" stop-color="#eab875"/></linearGradient>
    <linearGradient id="door" x2="1" y2="1"><stop stop-color="#201f24"/><stop offset="1" stop-color="#674539"/></linearGradient>
    <radialGradient id="silk"><stop stop-color="#ffca59"/><stop offset="1" stop-color="#d53818"/></radialGradient>
    <pattern id="window" patternUnits="userSpaceOnUse" width="10" height="10"><rect width="10" height="10" fill="#ffd37c"/><path d="M0 0H10V10" fill="none" stroke="#6a4328" stroke-width="2.5"/></pattern>
    </defs>
    <path fill="url(#sky)" d="M0 0H1080V350H0Z"/>
    <circle fill="#fff1b9" cx="628" cy="82" r="56"/><circle fill="#fff1b9" opacity=".18" cx="628" cy="82" r="74"/>
    <path d="M0 88Q67 77 117 102L226 38L248 60L310 37L410 116L521 52L595 130L761 29L846 71L967 19L1080 96V229H0Z" fill="#60918a" opacity=".52"/>
    <path d="M0 131L154 94L320 151L404 121L502 171L694 75L766 126L879 80L1080 168V260H0Z" fill="#467773" opacity=".66"/>
    <path d="M0 108Q233 89 471 110T1080 99Q780 125 411 115ZM376 145Q594 118 880 145Q646 136 376 145" fill="#fff4cf" opacity=".67"/>
    ${repeat(6,i=>`<path d="M${355+i*21} ${65-(i*13)%32}q7-3 13 4q3-8 11-8q-7 3-10 13Z" fill="#263c39"/>`)}
    <path fill="#447366" d="M0 187Q182 145 361 205T733 180T1080 178V274H0Z"/>
    <path fill="#f5ce8a" d="M0 235Q320 269 575 235T1080 235V350H0Z"/>
    ${repeat(21,i=>`<path d="M${i*231%1030} ${258+i*13%89}h${20+i*17%102}l-14 4h-41Z" fill="#ac693b" opacity=".24"/>`)}
    ${bough(0,0,1,1.13)}${bough(1080,-11,-1,1.15)}
    ${house(280,false)}${house(800,true)}
    ${person(280,280,1,.92,'#38596a','zhou')}${person(800,280,-1,.92,'#63574c','fan')}
    ${person(170,293,1,.88,'#775777','empty','old')}${person(912,294,-1,.92,'#9c482d','basket','old')}
    ${person(378,300,-1,.95,'#286f65','silver','aid')}${person(367,293,-1,.85,'#357973','letter','news')}
    ${person(121,310,1,.96,'#963d2a','basket','news')}${person(924,286,-1,.76,'#516d66','letter','news')}
    ${person(710,290,1,.8,'#a5492d','letter','news')}${person(656,315,1,.98,'#344862','basket','gifts')}
    ${person(865,314,-1,.94,'#c3782f','basket','gifts')}${person(979,320,-1,1,'#755578','letter','gifts')}
    ${person(417,320,-1,1,'#b07639','basket','gifts')}${person(216,315,1,.95,'#775777','basket','gifts')}
    <g transform="translate(540 48)">
      <g class="scroll">
        <path fill="#8a321f" d="M-54 0H54V233H-54Z"/><path fill="#ffecb8" d="M-46 9H46V224H-46Z"/>
        <path stroke="#bd7050" fill="none" d="M-41 15H41V218H-41Z"/>
        ${repeat(6,i=>`<path d="M${i*13-33} 32v${92+17*(i%4)}" stroke="#855532" stroke-width="5" stroke-dasharray="6 4 8 5" opacity=".7"/>`)}
        <path stroke="#bd3425" stroke-width="4" fill="none" d="M-10 174H21V204H-10ZM-2 177v17h15v7M5 175v11h14"/>
        <rect x="-64" y="227" width="128" height="12" rx="6" fill="#683423"/>
      </g><rect x="-64" y="-4" width="128" height="12" rx="6" fill="#683423"/>
    </g>
    ${repeat(20,i=>`<path class="petal" d="M${(i*307)%1060} ${26+i*61%252}q1 10 14 7q-2-9-14-7" style="animation-delay:-${i*.73}s" fill="${i%2?'#c84721':'#f9bc39'}"/>`)}
    </svg>`;
})();
