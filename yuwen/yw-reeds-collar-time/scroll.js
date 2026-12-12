// A single panoramic illustration. Geometry is built once, then only groups move.
(()=>{
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
let seed=725;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
const hill=(base,hue,amplitude)=>{
 let d='M-10 225';
 for(let x=-10;x<1030;x+=10)d+='L'+x+' '+(base-amplitude*(1+Math.sin(x/52+base)*.55+Math.cos(x/24)*.25+rand()*.18));
 return `<path d="${d}V225Z" fill="${hue}"/>`;
};
const tuft=(x,y,s,colour)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${colour}">${repeat(9,i=>{
 const a=-38+i*8+rand()*10,h=66+rand()*80;
 return `<g transform="rotate(${a})"><path d="M0 0 Q9 -58 0 -${h} Q6 -44 -2 0M3 -34Q-8 -82 -25 -93Q-4 -80 3 -34M3 -48Q15 -88 30 -88Q14 -83 3 -48"/>
 <use href="#plume" y="-${h}" opacity="${.6+rand()*.4}"/></g>`;
})}</g>`;
const tower=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path fill="#224553" d="M-64 6l10-85H54L64 6Z"/><path fill="#416366" d="M-54 -77H32L38 6H-64Z"/>
 <path d="M-50-80V-119H50V-80" fill="#8d5240"/><path d="M-44-81v-32h88v32" fill="#283743"/>
 ${repeat(5,i=>`<path d="M${-42+i*20}-113v30" stroke="#d18a54" stroke-width="5"/>`)}
 <path fill="#132f3d" d="M-74 -121Q-47 -113 -30 -140H29Q49 -114 74 -121L56 -110H-59ZM-66 -82H66L59 -74H-60Z"/>
 <path fill="none" stroke="#e5af73" stroke-width="2" d="M-74 -121Q-47 -113 -30 -140H29Q49 -114 74 -121M-66-82H66"/>
 <path fill="#132f3d" d="M-38 -147L-28 -143H26L37 -147L31 -139H-31Z"/>
 <path fill="#7f4e40" d="M-13 -140v-36h26v36"/><path fill="#132f3d" d="M-32 -174Q-8 -178 0 -194Q10 -178 32 -174L22 -169H-23Z"/>
 <path fill="#ffdc96" d="M-9-148v-17h5v17m7 0v-17h5v17"/>
 </g>`;
document.getElementById('scene').innerHTML=`<svg viewBox="0 0 1000 340" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
 <defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#87b8bb"/><stop offset=".55" stop-color="#ffdfb5"/><stop offset="1" stop-color="#fff0d2"/></linearGradient>
  <linearGradient id="water" x2="0" y2="1"><stop stop-color="#f9dbaf"/><stop offset=".37" stop-color="#83b6ae"/><stop offset="1" stop-color="#1b5562"/></linearGradient>
  <linearGradient id="mist" x2="0" y2="1"><stop stop-color="#ffecd0" stop-opacity="0"/><stop offset="1" stop-color="#ffedd3" stop-opacity=".88"/></linearGradient>
  <radialGradient id="halo"><stop stop-color="#fff3b6"/><stop offset="1" stop-color="#ffe4bd" stop-opacity="0"/></radialGradient>
  <g id="plume" fill="#ffda99"><path d="M0 0Q4 -18 -15 -45Q-3 -23 0 0"/>
  ${repeat(12,i=>`<path d="M${-i*i*.08} -${i*3}q${-9+rand()*15} -3 -${2+rand()*10} -13q4 8 4 13" opacity=".85"/>`)}</g>
 </defs>
 <path fill="url(#sky)" d="M0 0H1000V234H0Z"/>
 <circle fill="url(#halo)" cx="360" cy="100" r="157"/><circle cx="360" cy="100" r="47" fill="#fff6cb"/>
 ${hill(190,'#97b4b0',59)}<path fill="url(#mist)" d="M0 75h1000v120H0Z"/>
 ${hill(211,'#619090',40)}<path fill="url(#mist)" d="M0 135h1000v80H0Z"/>
 ${hill(229,'#487778',20)}
 <g stroke="#244955" fill="none" stroke-width="2" stroke-linecap="round" class="flight">
 ${[0,1,2,3,4].map((i)=>`<path transform="translate(${485+i*35} ${90-i*6+rand()*27}) scale(${.45+rand()*.6})" d="M-15 -5Q-6 -6 0 2Q3 -5 15 -9"/>`).join('')}</g>
 <path fill="url(#water)" d="M0 211H1000V340H0Z"/>
 ${repeat(108,i=>`<rect x="${rand()*1000}" y="${212+rand()*128}" width="${rand()*75}" height="${.5+rand()*1.7}" fill="#fff3c9" opacity=".32"/>`)}
 <g class="glimmer" fill="#ffefb6">${repeat(30,i=>`<ellipse cx="${360+rand()*74-37}" cy="${213+i*4}" rx="${10+rand()*46}" ry="${rand()*2}"/>`)}</g>
 ${repeat(3,i=>`<g class="wave" transform="translate(${[263,385,520][i]} ${[296,264,231][i]})"><ellipse rx="88" ry="13" stroke="#fff9d0" stroke-width="4" fill="none" style="animation-delay:-${i*.8}s"/><ellipse rx="49" ry="8" fill="none" stroke="#fffbea" stroke-width="3"/></g>`)}
 <g class="distant" fill="#244955">
  <path class="islet" d="M474 224q44 -10 69 -4l33 4z"/>
  <path fill="#244955" opacity=".27" d="M517 226h18l-6 10h-8zm3 13h11l-5 8z"/><circle cx="525" cy="188" r="4"/><path d="M524 191q-6 0 -9 29h20l-6 -27z"/></g>
 ${tower(952,204,.76)}
 <path fill="#234653" d="M651 185H1010V340H820Q786 255 652 240Z"/>
 <path fill="#587876" d="M650 186H1000V245H670Z"/>
 ${tower(769,221,1)}
 <path fill="#bc8965" d="M599 340L879 191H966L830 340Z"/>
 <path fill="#dfb380" d="M607 340L881 194H951L810 340Z"/>
 ${repeat(7,i=>`<path d="M${616+i*41} ${335-i*22}h${202-i*21}" stroke="#92644e" stroke-width="1.5"/>`)}
 <g id="steps" fill="#593732">${repeat(8,i=>`<path transform="translate(${724+i*22+(i%2?4:-4)} ${324-i*16+(i%2?4:-4)}) rotate(56) scale(${1-i*.045})" d="M-6 0Q-9 -14 0 -15Q9 -14 6 -3L4 3H-4ZM-4 6H4V10Q0 15 -4 10Z" style="animation-delay:-${(8-i)*.34}s"/>`)}</g>
 <path d="M550 340L865 182L869 193L594 340M808 340L944 187L975 189L862 340" fill="#203c46"/>
 ${repeat(8,i=>`<path fill="#244553" d="M${552+40*i} ${344-20*i}v-33l29 -14v33ZM${808+19*i} ${344-21*i}v-30l19 -17v31Z"/>`)}
 <g class="rushes">${tuft(14,340,1.46,'#275456')+tuft(118,361,1.07,'#24505a')+tuft(160,375,.68,'#153a47')+tuft(998,357,.95,'#173c47')}</g>
 <g fill="#fff6d0" class="glimmer"><circle cx="85" cy="215" r="3.8"/><circle cx="119" cy="273" r="3"/><circle cx="140" cy="262" r="2.7"/></g>
</svg>`;
})();
