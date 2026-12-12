/* Original vector illustration. Both markers follow the same schematic path. */
const DiveArt=(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const pt=t=>[142+462*t,108-196*t+421*t*t];
 const stages=[0,.22,.82,1];
 // Keep the takeoff upright. The turn begins with the rotation phrase.
 const angle=t=>{
  const p=Math.min(1,Math.max(0,(t-stages[1])/(stages[2]-stages[1])));
  return 540*p*p*(3-2*p);
 };
 const pose=(a=0,reach=0)=>`<g transform="rotate(${a})">
 <path d="M-6 -15 Q-10 -20 -4 -23 L4 -23 Q10 -22 7 -14 L5 -4 Q10 8 6 12 L3 28 L1 44 L-1 46 L-3 29 L-7 10 Q-9 5 -5 -4Z"/>
 <path d="M-4 5 L-2 25 -1 43 -4 45 -8 27 -8 8Z" opacity=".84" transform="rotate(${reach*.13} 0 5)"/>
 <rect x="-3" y="-28" width="6" height="9" rx="2"/>
 <ellipse cy="-31" rx="6.7" ry="8"/>
 <circle cx="-5" cy="-37" r="3.4"/>
 ${[-1,1].map(d=>`<path transform="translate(${d*5} -19) rotate(${d*reach}) scale(${d} 1)" d="M-3 1 Q-4 -3 -2 -13 L-2 -26 -1 -32 Q1 -32 1 -26 L3 -14 Q5 -3 3 1Z"/>`).join('')}
 </g>`;
 const sky=`<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#063352"/><stop offset=".5" stop-color="#087788"/><stop offset="1" stop-color="#82d2c0"/></linearGradient>
 <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#199da6"/><stop offset="1" stop-color="#064863"/></linearGradient>
 <linearGradient id="disk" x2="0" y2="1"><stop stop-color="#ffdf98"/><stop offset="1" stop-color="#ed925c"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#ffcf76" stop-opacity=".33"/><stop offset="1" stop-color="#ffcd76" stop-opacity="0"/></radialGradient>
 <pattern id="seats" width="19" height="11" patternUnits="userSpaceOnUse"><rect width="19" height="11" fill="#105066"/><circle cx="4" cy="3" r="2" fill="#64aba9"/><circle cx="14" cy="6" r="2" fill="#e9c596"/></pattern>
 <pattern id="waves" width="191" height="23" patternUnits="userSpaceOnUse"><path d="M0 4h38m76 2h39m-88 6h29M25 18h36m73 0h41" stroke="#93f6e2" stroke-width="2" opacity=".5"/></pattern>
 <path id="bird" d="M-19 0Q-8 -1 0 7Q7 -3 24 -5Q9 0 1 12Z"/>
 <path id="cloud" d="M0 0h230q-7 -7 -38 -6q-13 -16 -33 -10q-31 -41 -63 -6q-27 -7 -40 10Q27 -14 0 0Z"/>
 </defs>
 <path fill="url(#sky)" d="M0 0H760V420H0Z"/>
 <path fill="#a1ecdd" opacity=".05" d="M100 0h180L0 320V110ZM390 0h46L30 385H0ZM498 0h85L128 385H85Z"/>
 <circle cx="630" cy="107" r="200" fill="url(#halo)"/>
 <circle cx="630" cy="107" r="71" fill="url(#disk)"/>
 <circle cx="630" cy="107" r="83" fill="none" stroke="#ffe3a0" opacity=".4"/>
 <g fill="#ddfff3" opacity=".48">
 <use href="#cloud" transform="translate(565 155) scale(1.1 .94)"/>
 <use href="#cloud" transform="translate(-87 97) scale(.87 .66)"/>
 <use href="#cloud" transform="translate(90 232) scale(1.5 .97)"/>
 <path d="M513 164h220l-116 5ZM49 239h383l-312 5ZM301 220h181l-60 4Z"/></g>
 <g fill="#fff3d4"><use href="#bird" transform="translate(508 58) scale(.68)"/><use href="#bird" transform="translate(548 72) scale(.43)"/><use href="#bird" transform="translate(482 86) scale(.32)"/></g>
 <path fill="#257585" d="M0 220Q380 420 760 219V400H0"/>
 <path d="M0 235Q380 433 760 234v130H0" fill="url(#seats)"/>
 <path d="M0 247Q380 446 760 246M0 271Q380 470 760 270" fill="none" stroke="#16435b" stroke-width="6"/>
 <path d="M0 219Q380 419 760 218" stroke="#ffc786" stroke-width="3" fill="none"/>
 ${repeat(15,i=>{
 const x=i*54,y=218+.525*x*(1-x/760);
 return `<path d="M${x} ${y}v-33" stroke="#cef2e9"/><path d="M${x} ${y-33}l-21 4 21 6Z" fill="${['#ffac83','#fce2a7','#e7f6e6'][i%3]}"/>`
 })}
 <path d="M0 358H760V383H0" fill="#07324d"/><path d="M0 362H760" stroke="#5ab2bc" stroke-width="4"/>
 <path fill="#071f38" d="M0 154h148v14l-70 13 -12 201H0"/><path fill="#185369" d="M0 169h107L44 195 22 381H0"/>
 <path fill="none" stroke="#c6e5cd" stroke-width="4" d="M0 154H148M0 110H72V154M28 110V154M0 128H72"/>
 <path fill="#fa895b" d="M0 156h148v5H0Z"/>
 <path d="M0 381H760V420H0" fill="url(#sea)"/><path d="M0 381H760" stroke="#ceffed" stroke-width="3"/>
 <path d="M0 384H760V420H0" fill="url(#waves)"/>
 <path d="M548 390h127m-107 7h82m-98 6h32m20 0h50m-70 7h35" stroke="#ffe0a1" stroke-width="2"/>`;
 const arc='M142 108 Q373 10 604 333';
 document.getElementById('art').innerHTML=`<svg viewBox="0 0 760 420" focusable="false">${sky}
 <path d="${arc}" fill="none" stroke="#fff" opacity=".42" stroke-dasharray="3 9" stroke-width="2"/>
 <path id="trace" d="${arc}" fill="none" stroke="#fff9e2" stroke-width="2.6"/>
 <g fill="#d7fcff" opacity=".16">${[0,.19,.39,.58,.77].map(t=>`<g transform="translate(${pt(t)})">${pose(angle(t),t===.19?68:0)}</g>`).join('')}</g>
 <g id="actual" fill="white" stroke="#174661" stroke-width="1">${pose()}</g>
 <g id="splash" fill="#dcfff8" stroke="#ebffff"><path d="M569 381q21 -2 9 -13q18 9 14 -9q9 10 12 1q6 16 17 3q-4 12 16 17Z"/>
 ${repeat(13,i=>`<circle cx="${566+6*i}" cy="${350+16*Math.cos(i*17)}" r="${1+i%3}"/>`)}</g>
 <g id="ripples" fill="none" stroke="#fff7cf" stroke-width="2"><ellipse cx="604" cy="385" rx="39" ry="5"/><ellipse cx="604" cy="385" rx="61" ry="9"/></g>
 <g id="reader" fill="#ffcb66" stroke="#55331b" stroke-width="1.2" paint-order="stroke">${pose()}<circle r="55" stroke="#ffdf92" stroke-width="2" fill="none" stroke-dasharray="60 9 7 9"/></g>
 <ellipse id="echo" cx="604" cy="391" rx="65" ry="10" fill="none" stroke="#ffd578" stroke-width="4"/>
 <g id="bubbles" stroke="#ffdf84" fill="none" stroke-width="2">${repeat(9,i=>`<circle cx="${575+i*7}" cy="${393+Math.sin(i*7.8)*7}" r="${1.5+i%4}"/>`)}</g>
 </svg>`;
 const get=id=>document.getElementById(id);
 const [body,read,line,foam,rings]=['actual','reader','trace','splash','ripples'].map(get);
 // Arc length is not proportional to elapsed time. Sample it once.
 const lengths=[0];
 for(let i=1;i<=200;i++){
  const a=pt((i-1)/200),b=pt(i/200);
  lengths.push(lengths[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]));
 }
 line.setAttribute('stroke-dasharray',lengths[200]);
 const arms=new Map([body,read].map(g=>[g,g.firstElementChild.querySelectorAll('path:nth-last-child(-n+2)')]));
 function diver(g,t,sink=0){
  const [x,y]=pt(t);
  g.setAttribute('transform',`translate(${x} ${y+sink}) rotate(${angle(t)})`);
  const reach=Math.sin(Math.PI*Math.min(1,t/.42))*63;
  for(const arm of arms.get(g)){
   const d=arm===g.firstElementChild.lastElementChild?1:-1;
   arm.setAttribute('transform',`translate(${d*5} -19) rotate(${d*reach}) scale(${d} 1)`);
  }
 }
 function draw(time,stage,phase,after){
  const fraction=stages[stage]+(stages[stage+1]-stages[stage])*phase;
  const t=Math.min(time/1.7,1), k=Math.min(199,Math.floor(t*200));
  line.setAttribute('stroke-dashoffset',lengths[200]-lengths[k]-(t*200-k)*(lengths[k+1]-lengths[k]));
  const water=Math.min(1,after/.45),contact=Math.min(1,Math.max(0,time-1.7)/.18);
  diver(body,t,contact*96);diver(read,fraction,water*96);
  body.style.opacity=1-contact;
  read.style.opacity=1-water;
  get('echo').style.opacity=water*.95;
  get('echo').setAttribute('transform',`translate(604 391) scale(${.3+.7*water}) translate(-604 -391)`);
  const bubbles=Math.max(0,after-.5);
  get('bubbles').style.opacity=Math.min(1,bubbles*4)*Math.max(0,1-bubbles/3);
  get('bubbles').setAttribute('transform','translate(0 '+(9-9*Math.min(1,bubbles))+')');
  const splash=Math.min(1,Math.max(0,(time-1.7)/.8));
  foam.style.opacity=splash===0?0:1-splash;
  foam.setAttribute('transform',`translate(604 381) scale(${.35+splash*.6} ${.4*Math.sin(splash*Math.PI)}) translate(-604 -381)`);
  rings.style.opacity=t===1?.92:0;
  rings.setAttribute('transform',`translate(604 385) scale(${.42+splash*.7}) translate(-604 -385)`);
 }
 const frame=i=>`<svg aria-hidden="true" viewBox="0 0 100 116"><circle cx="50" cy="58" r="47" fill="#ffffff12"/><g transform="translate(50 58)" fill="#ffdc8c">${pose([0,0,230,470,540][i],[80,5,22,6,0][i])}</g>
 ${i<2?`<path d="M0 ${104+i*8}H54" stroke="#fff" stroke-width="4"/>`:i===4?'<ellipse cx="50" cy="110" rx="36" ry="4" fill="none" stroke="#94efea" stroke-width="2"/>':''}</svg>`;
 get('map').innerHTML=`<svg viewBox="0 0 720 188">
 <rect width="720" height="188" fill="#0d3b56"/><path d="M0 58H720V188H0" fill="#126478"/>
 ${repeat(3,i=>`<path d="M0 ${69+16*i}H720" stroke="#b9ebda" opacity=".4" stroke-width="2"/>`)}
 <path d="M0 66h56V38h66v-9H42v37Z" fill="#e3eeda"/><ellipse cx="187" cy="83" rx="39" ry="8" fill="none" stroke="white" stroke-width="3"/>
 <path d="M0 112H720V188H0" fill="#072640"/>
 ${repeat(17,i=>`<g transform="translate(${24+i*42} 150)" fill="${i===8?'#ff9c78':i===9||i===10?'#80f4dc':'#5e8e9c'}"><circle cy="-9" r="11"/><path d="M-19 27v-12a19 14 0 0 1 38 0v12Z"/></g>`)}
 <path d="M423 122L199 84M423 122L363 137M423 122L586 138" fill="none" stroke="#ffd888" stroke-dasharray="5 6" stroke-width="2"/>
 <path d="M392 128v-7h62v7" fill="none" stroke="#bff8ee" stroke-width="3"/>
 <g id="focusRings" fill="none" stroke="#ffd479" stroke-width="4"><ellipse cx="187" cy="82" rx="57" ry="20"/><ellipse cx="403" cy="150" rx="67" ry="34"/><ellipse cx="590" cy="150" rx="89" ry="34"/></g>
 </svg>`;
 return {draw,frame};
})();
