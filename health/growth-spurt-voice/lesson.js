(function(){
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const fixed=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const B=(en,zh)=>{const p={en,zh};fixed.set(en+'\0'+zh,p);return p;};
const L=p=>window.Lab?Lab.L(p):p.en;
const T=(en,zh)=>L(B(en,zh));
function say(sel,p){const e=$(sel),key=(window.Lab?.lang||'en')+p.en;if(e.dataset.gvText!==key){e.textContent=L(p);e.dataset.gvText=key;}}
function live(sel,s){const e=$(sel);if(e.textContent!==s)e.textContent=s;}
function attrs(e,en,zh){e.setAttribute('aria-label',T(en,zh));}
const phase=[B('Hands and feet start getting bigger.','手和脚先开始变大。'),B('Arms and legs lengthen. The ankles show.','四肢长长，裤脚露出脚踝。'),B('The trunk lengthens too.','躯干也逐渐长长。'),B('Growth slows as the plates mature.','生长板逐渐成熟，生长放慢。')];
const ui={play:B('Play','播放'),pause:B('Pause','暂停'),run:B('Run the months','播放这几个月'),close:B('Later in puberty: close the plates','到青春期后期：让生长板闭合'),open:B('Compare: reopen the model plates','比较：重新打开模型生长板'),plateOpen:B('New cartilage adds length near each end. The middle dots stay the same distance apart.','骨端附近的新软骨让骨头变长。中间两点的间距保持不变。'),plateClosed:B('The plates have become bone. Moving time forward now adds no length.','生长板已被骨替代。继续走过时间，骨头也不再变长。'),voiceIdle:B('Sound is off. Change a fold, then click to hear it.','声音已关闭。调整声带后，点击按钮试听。'),voiceOn:B('A soft vowel is playing. The folds in the drawing move much more slowly.','正在轻声播放元音。图中的声带振动被大幅放慢。'),voiceCrack:B('A brief register switch makes the pitch jump. It settles again.','振动方式短暂切换，音调突然跳变，随后恢复。'),voiceNo:B('Audio is unavailable here. The folds and frequency display still work.','这里无法播放声音。声带图和频率显示仍能使用。'),gameStart:B('Move the hand toward the dashed circle. Toss whenever you are ready.','把手移向虚线圈。准备好就可以抛球。'),gameGrow:B('Longer arms reach farther; longer legs raise the shoulder. Try the same toss again.','手臂变长，手伸得更远；腿变长，肩膀升高。用原来的动作再试一次。'),gameShort:B('The limbs are back to their starting size. Adjust the hand again.','四肢回到了原来的长度。再调整一下手的位置。'),gameCaught:B('Caught it. The hand met the ball’s path. Try growing the limbs, then use the same movement.','接到了。手掌对准了球的路径。让四肢变长，再用同一个动作试试。'),gameNear:B('That was close. A small change in position or arm angle can bring the hand closer.','差一点就接到了。稍微调整站位或手臂角度，手就能更靠近球。'),gameMiss:B('The ball passed the hand. Use the guide line to adjust, then toss again.','球从手边经过了。沿着提示线调整，再抛一次。'),gameStar:B('★ Three catches. Your hand met the ball each time. You can keep playing.','★ 接到三次了。每次手掌都对准了球，还可以继续玩。'),gameReady:B('The hand has moved. The guide line shows the remaining gap; toss to try this position.','手的位置已改变。提示线显示剩余的距离，抛球试试这个位置。'),gameExample:B('The example lines up the hand and tosses. Arm angle changes from 17° to 8° after growth.','演示会先对准手掌，再抛球。长大后，手臂角度从17°改为8°。'),shorter:B('Return to starting limbs','恢复原来的四肢'),longer:B('Grow longer limbs','让四肢变长'),motionOn:B('Pause folds','暂停声带动画'),motionOff:B('Animate folds','播放声带动画'),motionStep:B('Move folds once','让声带动一次'),start:B('Show start','显示起点'),end:B('Show end','显示终点')};
$$('.gv-hero [data-zh],.gv-main [data-zh]').forEach(e=>B(e.textContent.trim(),e.dataset.zh));
ui.gameCaughtLong=B('Caught it. The adjusted hand met the ball’s path. Change position or angle to try again.','接到了。调整后的手掌对准了球的路径。换个站位或角度，还可以再试。');
ui.voiceSilentCrack=B('The model shows a brief pitch jump. Audio is unavailable here.','模型显示一次短暂的音调跳变。这里无法播放声音。');
const s={heroAge:9,heroPlay:!reduced.matches,month:0,bonePlay:false,closed:false,closedMonth:0,age:12,curvePlay:false,other:false,len:10,thick:1,preset:'child',voiceMotion:!reduced.matches,voicePhase:0,voiceUnavailable:false,cracking:false,audio:null,position:378,angle:17,long:false,toss:false,tossTime:0,catches:0,ballDone:false,gameMsg:ui.gameStart};
const visible={hero:true,bone:false,curves:false,voice:false,catch:false};
const speedEarly=[5,5.5,7,9,8,4,1.5,.5,.1,0];
const speedLate=[5,5,5.5,6,7.5,9.5,8,4,1,.2];
function speed(age,late=false){const a=late?speedLate:speedEarly,k=Math.min(8,Math.max(0,Math.floor(age-9))),f=Math.min(1,Math.max(0,age-9-k));return (a[k]+(a[k+1]-a[k])*f)*(late&&s.other ? .78 : 1);}
function height(age,late=false){const a=late?speedLate:speedEarly,scale=late&&s.other ? .78 : 1;let h=late?124:132;for(let k=0;k<9;k++){const dt=Math.max(0,Math.min(1,age-9-k));h+=scale*(a[k]*dt+(a[k+1]-a[k])*dt*dt/2);}return h;}
const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
function heroPerson(age){
 const foot=smooth(9.2,11.6,age),limb=smooth(10.5,15,age),trunk=smooth(13,17,age),r=22+3*trunk,leg=91+58*limb,body=64+23*trunk,neck=10;
 const waist=442-leg,shoulder=waist-body,headY=shoulder-neck-r,arm=68+30*limb,shoe=27+12*foot,ankle=8+16*smooth(10.4,13,age)*(1-.7*smooth(14.5,16,age));
 const stumble=Math.sin(smooth(11.6,12.9,age)*Math.PI)*5,tx=283;
 return {top:headY-r,svg:`<g transform="rotate(${stumble} ${tx} 441) translate(${tx} 0)" stroke="#62525a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">
 <path d="M-16 ${waist-2}L-21 439M16 ${waist-2}L${22+stumble*2} ${439-stumble*1.5}" fill="none" stroke="#dba580" stroke-width="18"/>
 <path d="M-16 ${waist-2}L-21 ${439-ankle}M16 ${waist-2}L${22+stumble*2} ${439-ankle-stumble*1.5}" fill="none" stroke="#556c84" stroke-width="25"/>
 <path d="M-33 ${439-ankle}h23M${10+stumble*2} ${439-ankle-stumble*1.5}h24" stroke="#a9b8c4" stroke-width="5"/>
 <path d="M-30 438q-12-1-${shoe-10} 8q-1 9 12 9h${shoe}q7-2 3-14z" fill="#f0d2a0"/>
 <g transform="translate(${stumble*2} ${-stumble*1.5})"><path d="M13 438h22q7 3 ${shoe-9} 6q10 3 7 10H12q-5-4 1-16z" fill="#f0d2a0"/><path d="M25 442l-3 5m10-4-3 5" stroke="#aa795f"/></g>
 <path d="M-30 ${shoulder+15}q-10 17-13 ${arm-7-stumble*16}M30 ${shoulder+15}q10 17 13 ${arm-7}" fill="none" stroke="#dca784" stroke-width="14"/>
 <ellipse cx="-43" cy="${shoulder+arm+10-stumble*16}" rx="${7+foot*2}" ry="${9+foot*2}" fill="#dca784"/><ellipse cx="43" cy="${shoulder+arm+10}" rx="${7+foot*2}" ry="${9+foot*2}" fill="#dca784"/>
 <path d="M-12 ${shoulder-6}h24v20h-24z" fill="#dca784"/>
 <path d="M-13 ${shoulder-2}q-10-1-23 10l-8 26 19 7-2 ${body-28}q28 9 55 0l-2-${body-28} 18-7-8-26q-13-10-24-10q0 14-25 0z" fill="#548d88"/>
 <path d="M-14 ${shoulder+43}h29v19q-14 8-29 0z" fill="#81ada0" stroke="#477d78"/><path d="M-10 ${shoulder+46}h21" stroke="#edcf94"/>
 <circle cx="${-r+2}" cy="${headY+2}" r="6" fill="#dca784"/><circle cx="${r-2}" cy="${headY+2}" r="6" fill="#dca784"/>
 <ellipse cx="0" cy="${headY}" rx="${r}" ry="${r+2}" fill="#e4b18a"/>
 <path d="M${-r} ${headY+1}q-9-${r+19} 18-${r+27}q${r+28}-3 ${r+10} ${r+31}l-6-9q-6-1-12-13q-10 10-27 11l-4 12z" fill="#514750"/>
 <path d="M-9 ${headY+3}v2m18-2v2" stroke="#51434a" stroke-width="3.5"/>${stumble>2?`<ellipse cx="2" cy="${headY+14}" rx="3" ry="4" fill="#a36b61" stroke="none"/>`:`<path d="M-5 ${headY+13}q5 4 10 0" fill="none" stroke="#a36b61" stroke-width="2"/>`}
 <ellipse cx="-15" cy="${headY+10}" rx="4" ry="2" fill="#d78d79" stroke="none"/><ellipse cx="15" cy="${headY+10}" rx="4" ry="2" fill="#d78d79" stroke="none"/>
 </g>`};
}
function renderHero(){
 const p=heroPerson(s.heroAge);$('#lin-person').innerHTML=p.svg;
 const marks=[9,10,11,12,13,14,15,16,17,18].filter(a=>a<=s.heroAge+.01);
 $('#pencil-marks').innerHTML=marks.map(a=>{const y=heroPerson(a).top;return `<path d="M84 ${y}h22" stroke="#6e6960" stroke-width="1.8"/>${[9,13,18].includes(a)?`<text x="73" y="${y+7}" text-anchor="end" fill="#655c56" style="font-size:30px">${a}</text>`:''}`;}).join('');
 $('#height-pointer').innerHTML=`<path d="M109 ${p.top}H249" stroke="#80785d" stroke-width="1.5" stroke-dasharray="5 6"/><circle cx="109" cy="${p.top}" r="4" fill="#967052"/>`;
 $('#hero-age').value=s.heroAge;live('#hero-age-out',Lab.lang==='zh'?`${s.heroAge.toFixed(1)}岁`:`${s.heroAge.toFixed(1)} years`);
 const n=s.heroAge<11.4?0:s.heroAge<14?1:s.heroAge<16.4?2:3;say('#hero-phase',phase[n]);say('#hero-play',reduced.matches?(s.heroAge>=18?ui.start:ui.end):(s.heroPlay?ui.pause:ui.play));
 $('#growing-scene').setAttribute('aria-label',Lab.lang==='zh'?`小林${s.heroAge.toFixed(1)}岁。${L(phase[n])}`:`Lin, age ${s.heroAge.toFixed(1)}. ${L(phase[n])}`);
}
function renderBone(){
 if(s.closed)s.month=Math.max(s.month,s.closedMonth);
 $('#bone-month').min=s.closed?s.closedMonth:0;
 const m=s.closed?s.closedMonth:s.month,half=173+3.5*m,l=340-half,r=340+half,col=s.closed?'#caa879':'#68bfc1';
 $('#bone-drawing').innerHTML=`<g stroke="#937f6b" stroke-width="3"><path d="M${l+40} 155Q${l+2} 110 ${l-19} 140Q${l-54} 168 ${l-18} 193Q${l-35} 239 ${l+4} 245Q${l+24} 247 ${l+42} 213H${r-42}Q${r-24} 247 ${r-4} 245Q${r+35} 239 ${r+18} 193Q${r+54} 168 ${r+19} 140Q${r-2} 110 ${r-40} 155Z" fill="#e9d6b2"/><path d="M${l+48} 174H${r-48}v24H${l+48}z" fill="#f7e9cf" stroke="none"/><path d="M${l+47} 152v63M${r-47} 152v63" stroke="${col}" stroke-width="${s.closed?3:11}"/><circle cx="315" cy="186" r="5" fill="#826556"/><circle cx="365" cy="186" r="5" fill="#826556"/></g>
 <g fill="none" stroke="var(--ink-2)" stroke-width="1.5"><path d="M${l+47} 146V87H180M${r-47} 146V87H500"/><path d="M315 209v45h50v-45"/><path d="M340 255v26"/></g>
 <text x="174" y="68" text-anchor="middle">${s.closed?T('Plate closed','生长板已闭合'):T('Growth plate','生长板')}</text><text x="504" y="68" text-anchor="middle">${s.closed?T('Plate closed','生长板已闭合'):T('Growth plate','生长板')}</text>
 <text x="340" y="312" text-anchor="middle">${T('Shaft marks keep the same spacing','骨干标记保持相同间距')}</text><text x="340" y="359" text-anchor="middle" style="font-size:15px;fill:var(--ink-2)">${s.closed?T('Closed plates are now bone','闭合的生长板已被骨替代'):T('Cartilage shown blue · bone shown cream','蓝色表示软骨 · 米色表示骨组织')}</text>`;
 live('#bone-month-out',Lab.lang==='zh'?`第${s.month.toFixed(1)}个月`:`Month ${s.month.toFixed(1)}`);$('#bone-month').value=s.month;
 say('#bone-play',reduced.matches?(s.month>=12?ui.start:ui.end):(s.bonePlay?ui.pause:ui.run));say('#bone-close',s.closed?ui.open:ui.close);say('#bone-status',s.closed?ui.plateClosed:ui.plateOpen);
 $('#bone-play').disabled=s.closed&&s.closedMonth>=12;
 drawCells();
}
function drawCells(){
 const p=s.closed?1:(s.month%4)/4,rows=2+Math.floor(p*3),gap=17;
 $('#cells-divide').innerHTML=Array.from({length:3},(_,c)=>Array.from({length:rows},(_,r)=>`<ellipse cx="${55+c*34}" cy="${19+r*gap}" rx="10" ry="6" fill="#99d1cd" stroke="#3f817f" stroke-width="2"/><circle cx="${55+c*34}" cy="${19+r*gap}" r="2" fill="#4b8d8a"/>`).join('')).join('');
 $('#cells-swell').innerHTML=Array.from({length:3},(_,c)=>Array.from({length:3},(_,r)=>`<ellipse cx="${47+c*43}" cy="${18+r*28}" rx="${9+r*3+p*1.5}" ry="${6+r*2+p*1.5}" fill="#b4d9cf" stroke="#4d9187" stroke-width="2"/><circle cx="${47+c*43}" cy="${18+r*28}" r="2.5" fill="#4d9187"/>`).join('')).join('');
 $('#cells-bone').innerHTML=`<path d="M10 ${64-p*12}h160v36H10z" fill="#e5c99b"/>`+Array.from({length:4},(_,c)=>`<ellipse cx="${30+c*39}" cy="28" rx="13" ry="10" fill="#b4d9cf" stroke="#4d9187" stroke-width="2"/><path d="M${30+c*39} 49v37m-12-10 12-10 12 10" stroke="#ad895d" stroke-width="5" fill="none"/>`).join('');
}
const chartCache=new Map();
const axisHeight=B('Height (cm)','身高（cm）'),axisSpeed=B('Growth speed (cm/year)','生长速度（cm/年）');
function chart(svgId,title,unit,isSpeed){
 const svg=$(svgId),w=Math.max(320,Math.round(svg.getBoundingClientRect().width)||940),h=w<550?210:(isSpeed?220:240),plot={l:54,r:w-21,t:48,b:h-44},min=isSpeed?0:120,max=isSpeed?10:190;
 svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
 const x=a=>plot.l+(a-9)/9*(plot.r-plot.l),y=v=>plot.b-(v-min)/(max-min)*(plot.b-plot.t);
 const stamp=[w,h,Lab.lang,s.other].join('|');
 if(chartCache.get(svgId)!==stamp){
 const titleId=isSpeed?'speed-title':'height-title';
 let html=`<title id="${titleId}">${title}</title><text x="${plot.l}" y="26" class="gv-axis-label">${L(isSpeed?axisSpeed:axisHeight)}</text>`;
 const ticks=isSpeed?[0,5,10]:[120,140,160,180];
 ticks.forEach(v=>{html+=`<path class="gv-grid" d="M${plot.l} ${y(v)}H${plot.r}"/><text data-read-live x="${plot.l-14}" y="${y(v)+6}" text-anchor="end">${v}</text>`;});
 [9,12,15,18].forEach(a=>{html+=`<text data-read-live x="${x(a)}" y="${h-15}" text-anchor="middle">${a}</text>`;});
 html+=`<text x="${w/2}" y="${h-7}" text-anchor="middle">${T('age','年龄')}</text>`;
 [false,true].forEach(late=>{const vals=Array.from({length:181},(_,k)=>{const a=9+k*.05;return `${k?'L':'M'}${x(a).toFixed(2)} ${y(isSpeed?speed(a,late):height(a,late)).toFixed(2)}`;}).join(' ');html+=`<path d="${vals}" stroke="${late?'var(--gv-rose)':'var(--gv-teal)'}" stroke-width="3.5" fill="none" ${late?'stroke-dasharray="9 6"':''}/>`;});
 html+=`<path class="gv-cursor" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="3 5"/>`;
 [false,true].forEach(late=>{html+=`<circle class="gv-dot" r="7" fill="var(--surface)" stroke="${late?'var(--gv-rose)':'var(--gv-teal)'}" stroke-width="3"/>`;});
 svg.innerHTML=html;chartCache.set(svgId,stamp);
 }
 svg.querySelector('.gv-cursor').setAttribute('d',`M${x(s.age)} ${plot.t}V${plot.b}`);
 svg.querySelectorAll('.gv-dot').forEach((dot,i)=>{dot.setAttribute('cx',x(s.age));dot.setAttribute('cy',y(isSpeed?speed(s.age,!!i):height(s.age,!!i)));});
 svg.setAttribute('aria-label',title+', '+(Lab.lang==='zh'?`${s.age.toFixed(1)}岁`:`age ${s.age.toFixed(1)}`));
}
function renderCurves(){
 chart('#height-chart',T('Height','身高'),'cm',false);chart('#speed-chart',T('Growth speed','生长速度'),Lab.lang==='zh'?'cm/年':'cm/year',true);
 $('#curve-age').value=s.age;live('#curve-age-out',Lab.lang==='zh'?`${s.age.toFixed(1)}岁`:`${s.age.toFixed(1)} years`);say('#curve-play',reduced.matches?(s.age>=18?ui.start:ui.end):(s.curvePlay?ui.pause:ui.play));
 $('#curve-compare').setAttribute('aria-pressed',String(s.other));
 $('#curve-table').innerHTML=`<table><thead><tr><th>${T('Friend','朋友')}</th><th>${T('Height (cm)','身高（cm）')}</th><th>${T('Speed (cm/year)','速度（cm/年）')}</th></tr></thead><tbody>${[false,true].map(late=>`<tr><th>${late?T('Zhou · later','小舟 · 较晚'):T('Ann · earlier','小安 · 较早')}</th><td data-read-live>${height(s.age,late).toFixed(1)}</td><td data-read-live>${speed(s.age,late).toFixed(1)}</td></tr>`).join('')}</tbody></table>`;
 const d=height(s.age,true)-height(s.age,false),diff=Math.abs(d).toFixed(1);
 live('#curve-observation',Lab.lang==='zh'?`${s.age.toFixed(1)}岁时，${d>=0?'小舟':'小安'}高${diff}厘米。此时两人的身高都仍在增加。`:`At ${s.age.toFixed(1)}, ${d>=0?'Zhou':'Ann'} is ${diff} cm taller. ${speed(s.age,false)>0?'Both are still gaining height at this age.':'Ann’s growth has stopped in this model.'}`);
 if(s.age>=18)live('#curve-observation',Lab.lang==='zh'?`18岁时，${d>=0?'小舟':'小安'}高${diff}厘米。这只是虚构例子的结局。`:`At 18, ${d>=0?'Zhou':'Ann'} is ${diff} cm taller. This ending belongs only to the invented examples.`);
}
const presets={child:[10,1],teen:[14,1.15],woman:[13.5,1],man:[18,1.44]};
const frequency=()=>270*10/s.len/Math.sqrt(s.thick)*(s.cracking?1.65:1);
function renderVoice(){
 say('#voice-motion',reduced.matches?ui.motionStep:(s.voiceMotion?ui.motionOn:ui.motionOff));
 const hz=frequency();live('#voice-hz',`${Math.round(hz)} Hz`);live('#fold-length-out',`${s.len.toFixed(1)} mm`);live('#fold-thick-out',`${s.thick.toFixed(2)} mm`);$('#fold-length').value=s.len;$('#fold-thick').value=s.thick;
 $$('#voice-presets button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.preset===s.preset)));
 const fl=52+(s.len-8)*4.3,fw=9+s.thick*7,cx=416,cy=170;
 let wave='';for(let k=0;k<=480;k++){const t=k/480*.02;wave+=`${k?'L':'M'}${60+k} ${(348-Math.sin(t*hz*2*Math.PI)*19).toFixed(2)} `;}
 $('#voice-drawing').innerHTML=`<g stroke="#6d5e63" stroke-width="2.5" stroke-linecap="round"><path d="M61 250q6-43 42-49h37q35 8 44 49v41H61z" fill="#91b4a8"/><path d="M105 175v34q16 13 29 0v-34" fill="#e2b28d"/><ellipse cx="120" cy="136" rx="39" ry="47" fill="#e6b68f"/><path d="M82 139q-21-69 28-66q58-15 53 56l-11-17q-21 3-35-17q-15 24-35 18z" fill="#514750"/><path d="M105 140v2m30-2v2" stroke-width="4"/><path d="M111 156q9 6 18 0" fill="none"/><circle cx="120" cy="192" r="10" fill="#dfb36c" stroke="#a67c48"/><path d="M132 191l151-31" stroke-dasharray="4 6" fill="none"/></g>
 <text x="118" y="44" text-anchor="middle">${T('Voice box','喉')}</text><path d="M118 54H51V192H108" stroke="var(--ink-2)" fill="none"/>
 <ellipse cx="416" cy="164" rx="112" ry="111" fill="#f0dfca" stroke="#ac8f83" stroke-width="3"/>

 <ellipse cx="416" cy="175" rx="70" ry="73" fill="#7c6269"/>
 <path id="gv-left-fold" fill="#fbecdb" stroke="#b48f81" stroke-width="2" stroke-linejoin="round"/><path id="gv-right-fold" fill="#fbecdb" stroke="#b48f81" stroke-width="2" stroke-linejoin="round"/>
 <text x="416" y="35" text-anchor="middle">${T('Two vocal folds','两条声带')}</text><path d="M416 42V${cy-fl/2+6}" stroke="#f0dfca" stroke-width="6"/><path d="M416 42V${cy-fl/2+6}" stroke="#4a3d45" stroke-width="2"/><circle cx="416" cy="${cy-fl/2+6}" r="3.5" fill="#4a3d45"/>
 <path d="M416 292v-25m-6 7 6-8 6 8" stroke="var(--ink-2)" stroke-width="2" fill="none"/>
 <text x="416" y="317" text-anchor="middle" style="font-size:15px">${T('Air rises from the lungs','空气从肺部向上')}</text>
 <path d="M60 348H540" stroke="var(--line)"/><path d="${wave}" stroke="var(--gv-teal)" fill="none" stroke-width="2.5"/>
 <text x="60" y="394" style="font-size:15px">${T('0 ms','0毫秒')}</text><text x="540" y="394" text-anchor="end" style="font-size:15px">${T('20 ms','20毫秒')}</text>`;
 if(s.audio){const now=s.audio.ctx.currentTime;s.audio.osc.frequency.cancelScheduledValues(now);s.audio.osc.frequency.setTargetAtTime(hz,now,.015);}
 setFoldGap();
 say('#voice-status',s.voiceUnavailable?(s.cracking?ui.voiceSilentCrack:ui.voiceNo):(s.audio?(s.cracking?ui.voiceCrack:ui.voiceOn):ui.voiceIdle));
}
/* Seen from above: the two folds meet at the front and swing apart toward the back. */
function setFoldGap(){const open=Math.abs(Math.sin(s.voicePhase*Math.PI)),fl=52+(s.len-8)*4.3,w=9+s.thick*7,cx=416,top=170-fl/2,end=170+fl/2,bow=1+open*20,back=1+open*5;
 [['#gv-left-fold',-1],['#gv-right-fold',1]].forEach(([id,d])=>{$(id).setAttribute('d',`M${cx+d} ${top}Q${cx+d*bow} 170 ${cx+d*back} ${end}L${cx+d*(back+w*.8)} ${end-3}Q${cx+d*(bow*.6+w*1.35)} 170 ${cx+d*w*.55} ${top+1}Z`);});}
let audioGeneration=0,audioTimers=[];
function stopSound(message=null){
 ++audioGeneration;audioTimers.forEach(clearTimeout);audioTimers=[];s.cracking=false;
 const a=s.audio;s.audio=null;if(a){try{a.master.gain.setValueAtTime(0,a.ctx.currentTime);a.osc.stop();a.osc.disconnect();a.ctx.close().catch(()=>{});}catch(_){}}
 renderVoice();if(message)say('#voice-status',message);
}
async function startSound(crack=false){
 s.voiceUnavailable=false;stopSound();const generation=audioGeneration;
 if(crack){audioTimers.push(setTimeout(()=>{if(generation!==audioGeneration)return;s.cracking=true;renderVoice();},850),setTimeout(()=>{if(generation!==audioGeneration)return;s.cracking=false;renderVoice();},1040));}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){s.voiceUnavailable=true;renderVoice();return;}
 let ctx;
 try{
  ctx=new AC();await ctx.resume();if(generation!==audioGeneration){await ctx.close();return;}
  const osc=ctx.createOscillator(),master=ctx.createGain();osc.type='sawtooth';master.gain.value=0;
  [[730,5,.55],[1090,6,.32],[2440,8,.13]].forEach(([freq,q,g])=>{const filter=ctx.createBiquadFilter(),gain=ctx.createGain();filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q;gain.gain.value=g;osc.connect(filter);filter.connect(gain);gain.connect(master);});
  master.connect(ctx.destination);osc.frequency.value=frequency();osc.start();master.gain.linearRampToValueAtTime(.028,ctx.currentTime+.06);
  s.audio={ctx,osc,master};renderVoice();wake();
  audioTimers.push(setTimeout(()=>stopSound(),4000));
 }catch(_){if(ctx)ctx.close().catch(()=>{});s.voiceUnavailable=true;renderVoice();}
}
function hand(){const length=s.long?210:170,y=s.long?220:240,a=s.angle*Math.PI/180;return {x:s.position+length*Math.cos(a),y:y-length*Math.sin(a),shoulder:y,length};}
function renderGame(){
 const p=hand(),x=s.position,y=p.shoulder,hip=s.long?280:300,head=y-46,d=Math.hypot(p.x-540,p.y-190),caught=d<23;
 let bx=540,by=190,opacity=.6;
 if(s.toss){const t=Math.min(1,s.tossTime/1.1);bx=718+(540-718)*t;by=120+70*t-80*Math.sin(Math.PI*t);opacity=1;}
 else if(s.ballDone){bx=caught?p.x:548;by=caught?p.y:382;opacity=1;}
 const elbowX=x+(p.x-x)*.54,elbowY=y+(p.y-y)*.46+9;
 $('#catch-drawing').innerHTML=`<path d="M0 0h760v270H0z" fill="#d8e6db"/><path d="M0 270h760v140H0z" fill="#aabda3"/><path d="M0 395H760m-47-118v118m-680-12h680" fill="none" stroke="#e7e9d2" stroke-width="3"/>
 <path d="M0 267h760" stroke="#8fa68b" stroke-width="4"/><path d="M53 266v-99m-33 17q-25-67 35-62q48-16 52 36q16 47-31 41q-36 18-56-15" fill="#9bb397" stroke="#79927c" stroke-width="3"/>
 <g fill="none" stroke="#cad8c6" stroke-width="4"><path d="M607 268V107h123v160m-123-160 21 22h102m-102-22v161"/><path d="M627 151h103m-103 29h103m-103 29h103m-103 29h103m-76-109v138m27-138v138" stroke-width="1.5"/></g>
 <ellipse cx="${x}" cy="398" rx="60" ry="8" fill="#60766825"/>
 <g stroke="#66545d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M${x-14} ${hip}l-10 ${391-hip}m38-${391-hip} 15 ${391-hip}" stroke="#566e8b" stroke-width="23" fill="none"/>
 <path d="M${x-31} 388h22v12h-39q-4-7 17-12m38 0h22q21 5 17 12h-39z" fill="#ecd2a7"/>
 <path d="M${x-29} ${y+13}q-18 31-16 64" fill="none" stroke="#d8a17b" stroke-width="14"/><circle cx="${x-45}" cy="${y+81}" r="9" fill="#d8a17b"/>
 <path d="M${x+28} ${y+9}Q${elbowX} ${elbowY} ${p.x} ${p.y}" stroke="#d8a17b" stroke-width="14" fill="none"/>
 <path d="M${x-12} ${y-15}v24h24v-24" fill="#e6b68f"/>
 <path d="M${x-13} ${y-4}q-15 0-25 13l-8 25 22 7 1 ${hip-y-38}q27 10 51 0l-2-${hip-y-39} 24-3-8-27q-12-13-29-12q-11 11-26-1z" fill="#ba7b66"/>
 <path d="M${x-20} ${y+51}h40" stroke="#efcf9d" stroke-width="4"/>
 <ellipse cx="${x}" cy="${head}" rx="27" ry="31" fill="#e6b68f"/>
 <path d="M${x-26} ${head+2}q-16-45 16-45q37-12 40 25l-5 12q-17-10-26-21q-6 13-25 13z" fill="#4e464d"/>
 <path d="M${x-8} ${head+3}v2m16-2v2" stroke-width="3.6"/><path d="M${x-4} ${head+14}q6 3 11-2" fill="none"/>
 <ellipse cx="${p.x}" cy="${p.y}" rx="11" ry="8" fill="#e6b68f"/>
 </g><circle cx="540" cy="190" r="26" stroke="#596d66" stroke-width="2" fill="none" stroke-dasharray="5 6"/>
 <path d="M${p.x} ${p.y}L540 190" stroke="#687f72" stroke-width="1.5" stroke-dasharray="3 5"/>
 <text x="592" y="246" text-anchor="middle" style="fill:#3f514d;font-size:17px;paint-order:stroke;stroke:#d8e6db;stroke-width:5px">${T('Ball arrives here','球会到这里')}</text>
 <g transform="translate(${bx} ${by})" opacity="${opacity}"><circle r="17" fill="#e7ad62" stroke="#86634b" stroke-width="2"/><path d="M-17 0h34M0-17q-11 17 0 34M0-17q11 17 0 34" stroke="#86634b" fill="none" stroke-width="1.5"/></g>`;
 const spot=Math.min(4,Math.round((s.position-240)/50)),spotText=(Lab.lang==='zh'?['最左边','中心偏左','中心附近','中心偏右','最右边']:['Far left','Left of center','Near the center','Right of center','Far right'])[spot];
 $('#catch-position').value=s.position;$('#catch-position').setAttribute('aria-valuetext',spotText);live('#catch-position-out',spotText);$('#catch-angle').value=s.angle;live('#catch-angle-out',`${s.angle}°`);live('#catch-score',Lab.lang==='zh'?`接到${s.catches}次`:`Catches: ${s.catches}`);$('#catch-grow').setAttribute('aria-pressed',String(s.long));say('#catch-grow',s.long?ui.shorter:ui.longer);
 $('#catch-example').disabled=s.toss;
 $('#catch-throw').disabled=s.toss;$('#catch-grow').disabled=s.toss;$('#catch-position').disabled=s.toss;$('#catch-angle').disabled=s.toss;
 say('#catch-feedback',s.gameMsg);
}
function toss(){if(s.toss)return;s.ballDone=false;s.toss=true;s.tossTime=0;if(reduced.matches){finishToss();return;}renderGame();wake();}
function finishToss(){s.toss=false;s.ballDone=true;const p=hand(),d=Math.hypot(p.x-540,p.y-190);if(d<23){s.catches++;s.gameMsg=s.catches>=3?ui.gameStar:(s.long?ui.gameCaughtLong:ui.gameCaught);}else s.gameMsg=d<55?ui.gameNear:ui.gameMiss;renderGame();}
let frame=0,last=0;
function needsFrames(){return !document.hidden&&!reduced.matches&&((s.heroPlay&&visible.hero)||(s.bonePlay&&visible.bone)||(s.curvePlay&&visible.curves)||(s.voiceMotion&&visible.voice)||(s.toss&&visible.catch));}
function wake(){if(!frame&&needsFrames()){last=0;frame=requestAnimationFrame(animate);}}
function animate(now){frame=0;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
 if(!document.hidden){
  if(s.heroPlay&&visible.hero){s.heroAge=Math.min(18,s.heroAge+dt*.9);if(s.heroAge>=18)s.heroPlay=false;renderHero();}
  if(s.bonePlay&&visible.bone){s.month=Math.min(12,s.month+dt*1.6);if(s.month>=12)s.bonePlay=false;renderBone();}
  if(s.curvePlay&&visible.curves){s.age=Math.min(18,s.age+dt*.65);if(s.age>=18)s.curvePlay=false;renderCurves();}
  if(s.voiceMotion&&visible.voice){s.voicePhase+=dt*frequency()/70;setFoldGap();}
  if(s.toss&&visible.catch){s.tossTime+=dt;if(s.tossTime>=1.1)finishToss();else renderGame();}
 }
 if(needsFrames())frame=requestAnimationFrame(animate);
}
/* Range edits are reversible when a pointer gesture is canceled. Keyboard steps remain native. */
function range(sel,get,set,render,preserve=[]){
 const el=$(sel);let original=null,canceled=false;
 function end(cancel){if(original===null)return;const old=original;original=null;if(cancel){canceled=true;set(old.value);Object.assign(s,old.extra);el.value=old.value;render();wake();}}
 const ownScene=()=>{if(sel.startsWith('#bone-'))seen.add('bone');if(sel.startsWith('#curve-'))seen.add('curves');};
 el.addEventListener('pointerdown',()=>{ownScene();canceled=false;original={value:get(),extra:Object.fromEntries(preserve.map(k=>[k,s[k]]))};});el.addEventListener('input',()=>{if(canceled){el.value=get();return;}ownScene();set(+el.value);render();});
 document.addEventListener('pointerup',()=>end(false));el.addEventListener('pointercancel',()=>end(true));el.addEventListener('lostpointercapture',()=>end(true));
 el.addEventListener('keydown',e=>{if(e.key==='Escape'&&original!==null){e.preventDefault();end(true);}else if(e.key!=='Escape')canceled=false;});window.addEventListener('blur',()=>end(true));
}
range('#hero-age',()=>s.heroAge,v=>{s.heroPlay=false;s.heroAge=v;},renderHero,['heroPlay']);
range('#bone-month',()=>s.month,v=>{s.bonePlay=false;s.month=v;},renderBone,['bonePlay']);
range('#curve-age',()=>s.age,v=>{s.curvePlay=false;s.age=v;},renderCurves,['curvePlay']);
range('#fold-length',()=>s.len,v=>{s.len=v;s.preset='';},renderVoice,['preset']);range('#fold-thick',()=>s.thick,v=>{s.thick=v;s.preset='';},renderVoice,['preset']);
range('#catch-position',()=>s.position,v=>{s.position=v;s.ballDone=false;s.gameMsg=ui.gameReady;},renderGame,['ballDone','gameMsg']);range('#catch-angle',()=>s.angle,v=>{s.angle=v;s.ballDone=false;s.gameMsg=ui.gameReady;},renderGame,['ballDone','gameMsg']);
$('#hero-play').onclick=()=>{if(reduced.matches){s.heroAge=s.heroAge>=18?9:18;s.heroPlay=false;}else{s.heroPlay=!s.heroPlay;if(s.heroPlay&&s.heroAge>=18)s.heroAge=9;}renderHero();wake();};
$('#hero-step').onclick=()=>{s.heroPlay=false;s.heroAge=s.heroAge>=18?9:Math.min(18,Math.floor(s.heroAge)+1);renderHero();};
$('#hero-replay').onclick=()=>{s.heroAge=9;s.heroPlay=!reduced.matches;renderHero();wake();};
$('#bone-play').onclick=()=>{seen.add('bone');if(reduced.matches){s.month=s.month>=12?(s.closed?s.closedMonth:0):12;}else{s.bonePlay=!s.bonePlay;if(s.bonePlay&&s.month>=12)s.month=0;}renderBone();wake();};
$('#bone-reset').onclick=()=>{seen.add('bone');s.month=0;s.closedMonth=0;s.closed=false;s.bonePlay=false;renderBone();};
$('#bone-close').onclick=()=>{seen.add('bone');if(s.closed){s.month=s.closedMonth;s.closed=false;}else{s.closed=true;s.closedMonth=s.month;}renderBone();};
$('#curve-play').onclick=()=>{seen.add('curves');if(reduced.matches){s.age=s.age>=18?9:18;}else{s.curvePlay=!s.curvePlay;if(s.curvePlay&&s.age>=18)s.age=9;}renderCurves();wake();};
$('#curve-reset').onclick=()=>{seen.add('curves');s.age=12;s.other=false;s.curvePlay=false;renderCurves();};
$('#curve-compare').onclick=()=>{seen.add('curves');s.other=!s.other;renderCurves();};
$('#voice-motion').onclick=()=>{if(reduced.matches){s.voicePhase+=.5;setFoldGap();}else{s.voiceMotion=!s.voiceMotion;renderVoice();wake();}};
$('#voice-start').onclick=()=>startSound(false);$('#voice-crack').onclick=()=>startSound(true);$('#voice-stop').onclick=()=>stopSound();
$('#voice-reset').onclick=()=>{stopSound();s.len=10;s.thick=1;s.preset='child';s.voicePhase=0;s.voiceMotion=!reduced.matches;renderVoice();wake();};
$('#voice-presets').onclick=e=>{const b=e.target.closest('[data-preset]');if(!b)return;[s.len,s.thick]=presets[b.dataset.preset];s.preset=b.dataset.preset;renderVoice();};
$('#catch-grow').onclick=()=>{s.long=!s.long;s.ballDone=false;s.gameMsg=s.long?ui.gameGrow:ui.gameShort;renderGame();};
$('#catch-reset').onclick=()=>{s.long=false;s.position=378;s.angle=17;s.catches=0;s.toss=false;s.ballDone=false;s.gameMsg=ui.gameStart;renderGame();};$('#catch-throw').onclick=toss;
$('#catch-example').onclick=()=>{s.position=s.long?332:378;s.angle=s.long?8:17;s.gameMsg=ui.gameExample;renderGame();toss();};
const quiz=[
 {q:B('Where does a long bone add length?','长骨主要在哪里增加长度？'),options:[B('At cartilage growth plates near its ends','在靠近骨端的软骨生长板处'),B('Only in the middle of its shaft','只在骨干中间'),B('Only at its outer skin','只在骨头外表面')],answer:0,explain:B('Growth plate cells divide and enlarge. Cartilage on the shaft side is replaced by bone.','生长板里的软骨细胞分裂、膨大，靠骨干一侧的软骨被骨替代。')},
 {q:B('A growth plate has closed. What happens to that bone?','生长板闭合后，这块骨头会怎样？'),options:[B('It stops lengthening there; its tissue still renews','纵向生长结束，但骨组织仍会更新'),B('It can lengthen again after extra sleep','多睡觉就能再次变长'),B('All its cells stop working','所有细胞都停止工作')],answer:0,explain:B('Bone replaces the growth plate. Ordinary care supports health but cannot reopen a closed plate.','骨组织替代了生长板。日常照护支持健康，不能让闭合的生长板重新打开。')},
 {q:B('Growth speed falls from 9 to 4 cm/year. What can the height curve do?','生长速度从每年9厘米降到4厘米，身高曲线会怎样？'),options:[B('Keep rising, with a gentler slope','继续上升，但变得平缓'),B('Fall by 5 cm','下降5厘米'),B('Immediately become flat','立刻变成水平线')],answer:0,explain:B('Four centimeters per year is still positive growth. Height rises while speed stays above zero.','每年4厘米仍是正的增长。只要速度大于零，身高就继续增加。')},
 {q:B('Ann is taller at 12. What does this tell us about adult height?','小安12岁时更高。这说明成年后谁更高？'),options:[B('That fact alone cannot tell us','仅凭这一点无法判断'),B('Ann must stay taller','小安一定始终更高'),B('Zhou must become taller','小舟一定会更高')],answer:0,explain:B('The two invented endings show both possibilities. Timing alone does not fix the final height.','两个虚构结局展示了两种可能。仅凭发育早晚不能确定最终身高。')},
 {q:B('What does a fundamental frequency of 125 Hz mean?','基频125 Hz表示什么？'),options:[B('125 vocal fold vibration cycles each second','声带每秒振动125次'),B('A loudness of 125 units','音量是125个单位'),B('Vocal folds are 125 mm long','声带长125毫米')],answer:0,explain:B('Hertz counts cycles per second. Frequency affects pitch; loudness depends on other features of vibration.','赫兹表示每秒的振动次数。频率影响音调；音量还与振动的其他特点有关。')},
 {q:B('Which statement about voice change fits the evidence?','哪句话符合变声的证据？'),options:[B('Girls’ voices also become somewhat lower','女孩的声音也会变低一些'),B('Only boys have growing vocal folds','只有男孩的声带会长大'),B('A crack reveals someone’s exact age','一次破音能显示准确年龄')],answer:0,explain:B('The large German study found declining fundamental frequency in both groups. Girls’ change was more gradual.','这项德国研究发现，两组的基频都会下降，女孩的变化更平缓。')},
 {q:B('What can the catching game show honestly?','这个接球游戏能合理说明什么？'),options:[B('A longer reach changes where a movement ends','伸手范围变长，会改变手最终到达的位置'),B('Every teenager must become clumsy','所有青少年都一定变笨拙'),B('It diagnoses a coordination problem','它能诊断协调能力障碍')],answer:0,explain:B('The game exaggerates changing reach. Research does not establish a clumsy phase for every teenager.','游戏夸大了伸手范围的变化。研究没有证实每个青少年都有笨拙期。')},
 {q:B('A voice stays hoarse for over three weeks. What is a sensible next step?','声音沙哑超过3周，接下来怎样做合适？'),options:[B('Tell a trusted adult and see a doctor','告诉可信任的成人，并看医生'),B('Force the voice lower to train it','勉强压低声音来训练'),B('Assume every voice problem is puberty','认为所有声音问题都是青春期变化')],answer:0,explain:B('NIDCD recommends medical advice after three weeks, especially without a cold. Breathing difficulty needs immediate help.','NIDCD建议沙哑超过3周应就医，尤其没有感冒时。呼吸困难需要立即求助。')}
];
function localize(){
 $$('[data-en-aria]').forEach(e=>e.setAttribute('aria-label',Lab.lang==='zh'?e.dataset.zhAria:e.dataset.enAria));
 $$('[data-en-alt]').forEach(e=>e.alt=Lab.lang==='zh'?e.dataset.zhAlt:e.dataset.enAlt);
 [['#hero-age','Lin’s age','小林的年龄'],['#bone-month','Months passed','经过的月数'],['#curve-age','Both friends’ age','两人的年龄'],['#fold-length','Vocal fold length in millimeters, model','声带长度，毫米，模型值'],['#fold-thick','Vocal fold thickness in millimeters, model','声带厚度，毫米，模型值'],['#catch-position','Where to stand','站在哪里'],['#catch-angle','Arm’s upward angle','抬起手臂的角度']].forEach(([id,en,zh])=>attrs($(id),en,zh));
 renderHero();renderBone();renderCurves();renderVoice();renderGame();
}
if(window.Lab){
 Lab.ready(()=>{
  Lab.quiz($('#quiz'),quiz,{count:8});
  const mark=()=>{$$('#quiz [data-noread]').forEach(e=>e.setAttribute('data-read-live',''));$('#quiz .feedback')?.setAttribute('role','status');};
  mark();new MutationObserver(mark).observe($('#quiz'),{childList:true,subtree:true});
  $('#quiz').addEventListener('click',e=>{if(e.target.closest('.opt'))$('#quiz .qnext')?.focus({preventScroll:true});});
 });
 Lab.onLang(localize);
 // All alternate diagram labels must be registered before any learner explores them.
 [['Plate closed','生长板已闭合'],['Closed plates are now bone','闭合的生长板已被骨替代']].forEach(p=>B(...p));
 [['Robert M. Hunt','Robert M. Hunt'],['GOKLuLe 盧樂','GOKLuLe 盧樂'],['CC BY-SA 3.0','CC BY-SA 3.0'],['Robert M. Hunt · Public domain · Unchanged','Robert M. Hunt · 公有领域 · 原图'],['GOKLuLe 盧樂 · CC BY-SA 3.0 · Unchanged','GOKLuLe 盧樂 · CC BY-SA 3.0 · 原图']].forEach(p=>B(...p));
 if(Lab.UI){[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].forEach(p=>B(p.en,p.zh));quiz.forEach(q=>B(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh));}
 const pool=()=>Array.from(fixed.values()).flatMap(p=>[[p.en,'en'],[p.zh,'zh']]);
 if(Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);else if(Lab.readAll)Lab.readAll(pool);
}
localize();
if('ResizeObserver' in window)new ResizeObserver(()=>renderCurves()).observe($('.gv-chart-stack'));
const seen=new Set();
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const e of entries){const key=e.target.dataset.gvScene;visible[key]=e.isIntersecting;
  if(e.isIntersecting&&!seen.has(key)){seen.add(key);if(!reduced.matches){if(key==='bone'){s.bonePlay=true;renderBone();}if(key==='curves'){s.curvePlay=true;renderCurves();}}}
 }wake();},{threshold:.08});
 [['hero','.gv-exhibit'],['bone','.gv-bone-exhibit'],['curves','#curves .gv-card'],['voice','.gv-voice-card'],['catch','#catch .gv-card']].forEach(([key,id])=>{const el=$(id);el.dataset.gvScene=key;io.observe(el);});
}else Object.keys(visible).forEach(k=>visible[k]=true);
document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden)stopSound();else wake();});
window.addEventListener('pagehide',()=>stopSound());
reduced.addEventListener('change',()=>{if(reduced.matches){s.heroPlay=s.bonePlay=s.curvePlay=s.voiceMotion=false;if(s.toss)finishToss();localize();}else wake();});
// Small, read-only inspection surface for functional checks of the mathematical model.
window.GrowthVoiceLesson={height:(a,late)=>height(a,late),speed:(a,late)=>speed(a,late),frequency:()=>frequency(),snapshot:()=>({heroAge:s.heroAge,heroPlay:s.heroPlay,month:s.month,closed:s.closed,closedMonth:s.closedMonth,curveAge:s.age,curvePlay:s.curvePlay,other:s.other,len:s.len,thick:s.thick,audio:!!s.audio,masterGain:s.audio?.master.gain.value??0,cracking:s.cracking,catches:s.catches,long:s.long,hand:hand()})};
wake();
})();
