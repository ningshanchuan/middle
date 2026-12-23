/* Original schematic illustration. SVG patterns are static; only small groups animate. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const colors=['#355b5d','#68616b','#5e485a','#6d7a74','#9b6a56'];
function guest(x,y,s,c,extra=''){
  return `<g transform="translate(${x} ${y}) scale(${s})" color="${c}"><g ${extra}><use href="#guest"/></g></g>`;
}
let balcony='';
for(let i=0;i<7;i++) balcony+=guest(20+i*33,179,0.64,colors[i%5]);
$('balcony').innerHTML=balcony;
let crowd='';
for(let i=0;i<12;i++) crowd+=guest(277+i*42,310+(i%3)*5,0.78,colors[i%5]);
$('crowd').innerHTML=crowd;
const star='<path d="M0-12L3-4L12-4L5 2L8 11L0 6L-8 11L-5 2L-12-4L-3-4Z" fill="#dc573d" stroke="#ffdfa0" stroke-width="1.4"/>';
function dancer(x,y,c,delay){
  return `<g transform="translate(${x} ${y})"><g class="arrival" style="--off:35px;animation-delay:${delay}s"><g class="step" style="animation-delay:${delay}s">
  <ellipse rx="25" ry="7" fill="#5d3840" opacity=".2" cy="3"/>
  <path d="M-8-22L-12 0M8-22L16 1" stroke="#352e40" stroke-width="8" stroke-linecap="round"/>
  <path d="M-13-63Q0-69 13-63L24-23Q0-10-24-23Z" fill="${c}"/>
  <path d="M-13-58L-32-42L-44-57M13-58L31-68L47-48" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>
  <g class="waving"><path d="M-43-57Q-60-33-35-23Q-53-42-43-57M46-49Q63-66 58-81Q76-64 46-49" fill="#ffdda3"/></g>
  <ellipse cy="-78" rx="11" ry="13" fill="#efb283"/><path d="M-11-78Q-17-98 0-94Q17-98 11-76L4-85L-8-82Z" fill="#332b3a"/>
  <path d="M-6-64L0-56L7-64" fill="#ffdfae"/></g></g></g>`;
}
function fore(scene){
  return guest(167,424,1.28,'#42666a')+guest(681,448,1.35,'#57465a')+
  `<g transform="translate(738 403)" color="#3b5b62"><use href="#guest"/>${scene===3?'<g class="clap"><path d="M-9-30L-27-61M9-30L-15-67" stroke="#3b5b62" stroke-width="8" stroke-linecap="round"/><path d="M-27-61L-24-70M-15-67L-17-74" stroke="#efad7c" stroke-width="6" stroke-linecap="round"/></g>':''}</g>`;
}
const focus=[[178,302],[387,344],[217,287],[718,339]];
let drawn='';
window.RedRockStage={
  draw(scene,close){
    const key=`${scene}:${close}`;
    if(key===drawn)return;
    drawn=key;
    const skyColors=scene===0?['#4e4d68','#c08c88','#f5cca2']:['#ed916f','#ffcc92','#ffeec4'];
    document.querySelectorAll('#sky stop').forEach((el,i)=>el.setAttribute('stop-color',skyColors[i]));
    $('sunlight').style.display=scene===0?'none':'';
    let out='';
    if(scene===0){
      for(let i=0;i<6;i++) out+=guest(315+i*55,365+(i%2)*19,1,colors[i%5],'class="arrival" style="--off:20px"');
      out+=guest(178,340,1.1,'#476a6a');
      out+='<g fill="none" stroke="#ffebba" stroke-width="3"><path class="beat" d="M188 276Q220 284 221 305M197 266Q234 278 236 309M284 298Q300 287 314 298M431 277Q453 268 469 281"/></g>';
    }
    if(scene===1){
      for(let i=0;i<3;i++){
        const x=360+i*123;
        out+=guest(x,390,1.15,colors[i%5])+guest(x+55,393,1.12,colors[(i+2)%5]);
        out+=`<g transform="translate(${x+27} 344)"><g class="waving">${star}</g></g><path d="M${x+8} 357H${x+47}" stroke="#eeb182" stroke-width="7" stroke-linecap="round"/>`;
      }
    }
    if(scene===2){
      for(let i=0;i<4;i++){
        const x=285+i*122;
        out+=`<g fill="#ac392d"><path d="M${x} 216H${x+13}V287H${x}ZM${x+66} 216H${x+79}V287H${x+66}ZM${x+17} 200H${x+63}V213H${x+17}Z"/></g><g stroke="#ffd6a1" stroke-width="2" opacity=".85"><path d="M${x+4} 229h5m-5 11h5m-5 11h5m-5 11h5m57-33h5m-5 11h5m-5 11h5m-5 11h5"/></g>`;
        out+=guest(x+42,355,1.03,colors[i%5]);
      }
      out+=guest(201,328,1.1,'#42656b');
      out+='<path d="M216 316Q203 297 218 287Q236 288 238 309Z" fill="#c1a58c"/><circle cx="218" cy="284" r="6" fill="#efbd92"/><path d="M208 292L226 277" stroke="#edb584" stroke-width="7" stroke-linecap="round"/><path d="M226 277L227 255" stroke="#3e303e" stroke-width="3"/>';
    }
    if(scene===3){
      out+=dancer(355,379,'#ad4439',0)+dancer(438,405,'#347c75',.3)+dancer(527,377,'#a14e64',.6)+dancer(604,407,'#b97b3f',.9);
      out+='<g stroke="#fff2bf" stroke-width="3" fill="none"><path class="beat" d="M664 326l-7-13m18 12l5-15m8 23l11-7"/></g>';
    }
    $('players').innerHTML=out;
    $('front').innerHTML=fore(scene);
    const [x,y]=focus[scene];
    $('mark').setAttribute('transform',`translate(${x} ${y})`);
    $('mark').style.display=close?'':'none';
    // Keep the selected detail inside the frame at 1.32× magnification.
    const scale=close?1.32:1;
    const tx=close?Math.min(0,Math.max(-256,400-x*scale)):0;
    const ty=close?Math.min(0,Math.max(-148,232-y*scale)):0;
    $('camera').style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;
  }
};
})();
