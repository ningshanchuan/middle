// The sky, flowering branch and grass are built once. Only a few groups move.
(() => {
  let seed=784;
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const use=(id,x,y,angle,s)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')"/>';
  function branch(x,y,angle,len,size,depth) {
    const a=angle*Math.PI/180, X=x+len*Math.cos(a), Y=y+len*Math.sin(a);
    let shape='<path fill="none" stroke="'+(depth>2?'#162a39':'#372f40')+'" stroke-width="'+size+'" stroke-linecap="round" d="M'+x+' '+y+' Q'+((x+X)/2)+' '+((y+Y)/2+len*.11)+' '+X+' '+Y+'"/>';
    if(depth<3){
      shape+=many(depth?3:2,()=>use(rnd()>.22?'bloom':'bud',X+rnd()*37-18,Y+rnd()*30-15,rnd()*350,.36+rnd()*.85));
      shape+=use('leaf',X,Y,angle+rnd()*80-40,.4+rnd()*.7);
    }
    if(depth){
      shape+=branch(X,Y,angle+rnd()*44-18,len*.74,size*.65,depth-1);
      shape+=branch(X,Y,angle+(rnd()>.5?51:-51),len*.57,size*.53,depth-1);
    }
    return shape;
  }
  const blades=many(115,i=>{
    const x=i*7-35, h=rnd()*98+20, y=380+Math.cos(i/12)*18;
    return '<path d="M'+x+' '+y+'q-8 -'+(h*.4)+' -42 -'+h+' q40 '+(h*.53)+' 49 '+h+'Z" fill="'+['#133744','#27535a','#1d4246','#44706a'][i%4]+'"/>';
  });
  document.getElementById('landscape').innerHTML=`
  <svg viewBox="0 0 740 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="evening" x2=".18" y2="1">
        <stop stop-color="#153247"/><stop offset=".46" stop-color="#32717b"/><stop offset=".85" stop-color="#efa381"/><stop offset="1" stop-color="#ffcf98"/>
      </linearGradient>
      <radialGradient id="haze"><stop stop-color="#ffdc97" stop-opacity=".6"/><stop offset="1" stop-color="#ffb080" stop-opacity="0"/></radialGradient>
      <linearGradient id="disc" x2="0" y2="1"><stop stop-color="#fff3c6"/><stop offset="1" stop-color="#ffac72"/></linearGradient>
      <linearGradient id="petal" x2="0" y2="1"><stop stop-color="#fff3d6"/><stop offset="1" stop-color="#e78078"/></linearGradient>
      <g id="bloom">
        ${many(5,i=>'<path d="M0 0Q-10 -11 -2 -14L0 -12Q7 -16 7 -9Q6 -4 0 0" fill="url(#petal)" transform="rotate('+i*72+')"/>')}
        <circle r="4" fill="#c8555a"/>${many(6,i=>'<circle cy="-5" r="1" fill="#ffdc8a" transform="rotate('+i*60+')"/>')}
      </g>
      <path id="leaf" fill="#407367" d="M0 0Q8 -15 27 -5Q16 6 0 0"/>
      <path id="bud" fill="#ec8178" d="M0 0C-20 -3 3 -23 3 -9Z"/>
      <g id="bird">
        <path fill="#1a3141" d="M-7 0Q-9 -30 15 -47Q5 -28 9 0Z"/>
        <path fill="#101f2f" d="M-34 -3L-26 -6Q-21 -12 -11 -7Q1 -5 19 0L53 -8Q35 3 28 5L48 19L14 8Q-2 10 -20 -1Z"/>
        <path fill="#fbab7e" d="M-25 -4L-15 -3L-12 3Q-21 1 -25 -4"/>
        <path fill="#ffebbb" d="M-15 0Q0 0 12 7Q-4 12 -15 0"/>
        <path fill="#122737" d="M-11 0C-10 -18 -35 -39 -61 -47C-33 -28 -29 -5 -18 -2L-22 -2Q-9 5 0 4Z"/>
      </g>
    </defs>
    <path fill="url(#evening)" d="M0 0H740V360H0Z"/>
    <circle cx="443" cy="174" r="224" fill="url(#haze)"/>
    <circle cx="443" cy="174" r="85" fill="url(#disc)"/>
    <g fill="#ffe1a1" opacity=".64">${many(50,()=>'<circle cx="'+rnd()*740+'" cy="'+rnd()*214+'" r="'+(.4+rnd()*.9)+'"/>')}</g>
    <path d="M0 254L153 206L197 224L220 220L275 243L347 235L420 252L535 191L565 203L619 172L740 204V360H0Z" fill="#976b6b" opacity=".48"/>
    <path d="M0 201L144 232L235 222L279 258L329 250L422 272L489 248L522 252L610 211L634 216L740 167V360H0Z" fill="#466371"/>
    <path d="M0 281L137 231L190 237L254 270L313 261L391 293L511 271L653 248L740 224V360H0Z" fill="#284956"/>
    <g fill="#ffdfbc" opacity=".5"><path d="M254 215q175 -14 309 0q-223 -4 -309 0M200 225q117 -10 275 -2Z"/><path d="M422 186q118 -10 230 -3Z"/></g>
    <g class="linArt">
      <g fill="#122939">
        <path d="M740 142C724 200 645 251 538 257Q566 273 740 242Z"/>
        <path d="M538 257Q519 253 513 238Q524 262 551 267ZM591 262H740V276H591ZM609 274H623V360H609ZM686 272H710V360H686Z"/>
        <path d="M615 303Q635 266 694 278V263H615Z"/>
        ${many(17,i=>'<path d="M'+(555+i*11)+' '+(263-i*.5)+'v8h5v-10Z"/>')}
      </g>
      <g class="flight">${use('bird',424,170,14,1.08)}</g>
      <g class="flight second">${use('bird',308,211,-12,.56)}</g>
      <g class="flight">
        <path class="call" d="M371 149q-8 6-6 17M361 140q-15 9-12 29M350 132q-22 13-17 39" fill="none" stroke="#fff8d9" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <g class="flowerLight"><circle cx="612" cy="75" r="143" fill="url(#haze)"/></g>
      ${branch(765,15,168,122,15,4)}
      ${branch(748,74,142,73,8,3)}
      ${branch(696,14,197,105,7,3)}
      ${many(11,i=>'<g transform="translate('+(275+rnd()*400)+' '+(20+rnd()*235)+')"><path class="fall" style="animation-delay:-'+i*1.37+'s" d="M0 0Q0 -10 10 -6Q6 1 0 0" fill="#ffcead"/></g>')}
    </g>
    <g class="muArt">
      <path d="M0 277Q402 340 740 248V360H0Z" fill="#427361"/>
      <g class="grass">${blades}</g>
      <g fill="none" stroke="#fff5c2" stroke-linecap="round" class="breeze">
        <path d="M620 152C355 273 297 63 126 164M725 125C453 279 351 116 205 138M568 216Q401 215 359 185"/>
      </g>
      <g class="bow"><g class="grass near">
        ${many(24,i=>'<g transform="translate('+(220+i*24)+' 375) scale('+(.35+rnd()*.85)+')"><path d="M0 0Q0 -125 -84 -167" fill="none" stroke="#a4ab68" stroke-width="2"/><path d="M-60 -150Q-115 -169 -124 -200Q-69 -177 -60 -150" fill="#e4be7c"/><path d="M-4 -23Q-41 -70 -75 -87Q-45 -81 -4 -43" fill="#7aa278"/></g>')}
      </g></g>
    </g>
  </svg>`;
})();
