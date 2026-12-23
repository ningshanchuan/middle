/* Original illustrations. Static paper, foliage and architecture are cached once.
   Each frame composites one cached scene and a single batched path of rain. */
window.RainPaint = (() => {
  'use strict';
  const W=1120,H=772,scenes=[],tau=Math.PI*2;
  let seed=861,c;
  const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
  function oval(x,y,rx,ry,col,angle=0){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=col;c.fill();}
  function path(d,col,width){const p=new Path2D(d);if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
  function gradient(y,h,colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
  // Texture tile is generated once. It never runs inside the animation loop.
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const tc=tile.getContext('2d');
  for(let i=0;i<1400;i++){tc.fillStyle=i%2?'#21382d09':'#ffffff13';tc.fillRect(rand()*128,rand()*128,1+rand()*2,1+rand()*2);}
  function leaf(x,y,size,color,angle){oval(x,y,size,size*.32,color,angle);path(`M${x-size*Math.cos(angle)} ${y-size*Math.sin(angle)}L${x+size*Math.cos(angle)} ${y+size*Math.sin(angle)}`,'#edf5ca40',1);}
  function water(y,color){c.fillStyle=color;c.fillRect(0,y,W,H-y);for(let i=0;i<28;i++){const x=rand()*W,b=y+rand()*(H-y);path(`M${x} ${b}h${24+rand()*130}`,'#f8f4df38',1.5)}}
  function branch(d,width){path(d,'#263f38',width);path(d,'#7c8a64',width*.2)}
  function base(n){
    seed=861+n*1957;const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;c=canvas.getContext('2d');
    const palettes=[['#96b9a4','#e1e9c6','#9bbfa0'],['#597a79','#b1c8b0','#496c61'],['#697c83','#c4c1a5','#b2aa77'],['#879eaa','#e1e4d7','#afc2b9']];
    c.fillStyle=gradient(0,H,palettes[n]);c.fillRect(0,0,W,H);
    // Distant banks and trees, softened by distance.
    path('M0 435Q150 350 280 395Q410 310 590 397Q780 335 1120 415V772H0Z',n===2?'#72847780':'#5c867d60');
    for(let i=0;i<38;i++){const x=rand()*W,y=360+rand()*80;oval(x,y,16+rand()*42,30+rand()*42,n===2?'#a19d6b40':'#3e70653a')}
    water(510,['#b6d0ae','#547e73','#8f9c8a','#a3bdb7'][n]);
    if(n===0){
      branch('M-40 750Q80 525 230 383Q415 245 699 290',35);
      branch('M186 420Q191 252 330 137M352 318Q410 169 580 95M525 280Q660 167 838 198',12);
      for(let i=0;i<88;i++){
        const x=60+rand()*800,y=110+rand()*350;
        leaf(x,y,18+rand()*27,['#5b8860','#7fa35d','#a2b769','#c1cc85'][i%4],-.8+rand()*1.7);
      }
      branch('M620 290Q710 302 792 352',7);
      oval(795,345,26,38,'#d7b5a2',-.4);oval(781,348,10,30,'#f3d2bf',-.35);
      leaf(790,380,29,'#4f7c57',.7);
      oval(792,408,8,13,'#ecf7ea');oval(790,404,2,4,'#fff');
      for(let i=0;i<21;i++){const x=680+rand()*400,y=560+rand()*210;leaf(x,y,35+rand()*50,['#739065','#779c6e','#adc08a'][i%3],-.3)}
      path('M160 579Q190 551 219 579T286 579M156 601Q188 575 220 601T293 601','#f1f0c875',3);
      path('M0 688Q190 590 395 656L440 772H0Z','#60835d');
      for(let i=0;i<45;i++){const x=rand()*360,y=650+rand()*122;path(`M${x} ${y}q${-15+rand()*30} -45 8 -72`,'#bdd09a',2)}
    }else if(n===1){
      // Lotus leaves and flower; the literary scene is not a weather diagram.
      for(let i=0;i<15;i++){
        const x=rand()*W,y=535+rand()*200,s=45+rand()*65;
        path(`M${x} ${y}q-5 70 -12 130`,'#426954',5);
        oval(x,y,s,s*.27,['#315d4d','#5c8660','#87a27b'][i%3],-.1);
        for(let k=0;k<5;k++){const a=k*tau/5;path(`M${x} ${y}l${Math.cos(a)*s*.9} ${Math.sin(a)*s*.22}`,'#c3d19b50',1.5)}
      }
      path('M720 690Q740 520 766 410','#547854',6);
      for(let i=0;i<7;i++)oval(766+(i-3)*11,420+Math.abs(i-3)*3,16,53,['#b77f8d','#d3a8a2','#e7c6b4'][i%3],(i-3)*.22);
      oval(767,452,38,9,'#c1ab71');
      // Featured drop gives the size comparison a visible focus.
      path('M765 259Q738 295 765 307Q792 295 765 259Z','#e0efda');
      path('M761 275Q751 289 760 295','#fff9df',3);
      // A frog rests at the rim of the large lotus leaf.
      oval(764,467,17,10,'#93ac70');oval(775,458,9,9,'#b6c68a');oval(779,455,2.3,3,'#253d34');
      path('M0 520Q230 470 420 510L280 772H0Z','#345c4f');
      for(let i=0;i<36;i++)leaf(rand()*360,430+rand()*320,32+rand()*35,['#497950','#7e9c63','#bfd297'][i%3],rand()*2);
      for(let i=0;i<8;i++)oval(160+rand()*850,70+rand()*155,130,50,'#36545914');
    }else if(n===2){
      path('M0 520L1120 470V670L0 723Z','#b7ac6d');
      for(let i=0;i<10;i++)path(`M0 ${550+i*13}L1120 ${500+i*11}`,'#ddcc8e40',3);
      branch('M950 770Q1010 430 1095 300',22);
      for(let i=0;i<20;i++)leaf(810+rand()*300,220+rand()*240,25+rand()*22,['#c1a66d','#b59057','#997c4b'][i%3],rand()*tau);
      // Looking through a wooden window at the field.
      c.fillStyle='#29413df5';c.fillRect(0,0,1120,76);c.fillRect(0,0,74,H);c.fillRect(1050,0,70,H);c.fillRect(0,694,W,78);c.fillRect(536,0,22,H);
      path('M-30 110L570 0L1150 110L1120 160L570 52L0 170Z','#3e5048');
      c.fillStyle='#d4ddce1a';c.fillRect(74,76,976,618);
      for(let i=0;i<22;i++){const x=90+rand()*940,y=140+rand()*470;oval(x,y,3+rand()*3,6+rand()*13,'#edf4e24d');path(`M${x-1} ${y+10}v${25+rand()*60}`,'#e2f1db25',2)}
      path('M74 718H1050','#adb08b70',3);
    }else{
      path('M0 542Q300 495 600 540T1120 510V772H0Z','#d4dcc9');
      for(let i=0;i<12;i++)path(`M0 ${565+i*19}Q500 ${540+i*10} 1120 ${560+i*13}`,'#a0b2a256',2);
      branch('M210 770Q277 530 230 285M254 518L125 363M251 443L375 309M229 301L280 221',17);
      branch('M132 371L82 299M145 385L167 299M331 354L429 330M329 351L329 262',5);
      path('M670 623Q716 491 777 472Q839 492 873 623Z','#8a9575');
      path('M659 632H882','#6c8068',9);
      for(let i=0;i<26;i++)path(`M${686+i*6} 616L${768+(i-13)*1.5} ${491+Math.abs(i-13)*3}`,'#cad0a975',2);
      path('M0 749Q300 715 497 743T1120 726V772H0Z','#e4e8dc');
    }
    c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(0,0,W,H);
    // A soft edge gives the cached illustration a paper finish.
    const edge=c.createRadialGradient(W*.5,H*.5,H*.2,W*.5,H*.5,W*.7);edge.addColorStop(0,'#19372c00');edge.addColorStop(1,'#19372c30');c.fillStyle=edge;c.fillRect(0,0,W,H);
    return canvas;
  }
  for(let n=0;n<4;n++)scenes.push(base(n));
  const anchors=[[[792,408],[225,580]],[[765,290],[768,450]],[[294,357],[940,333]],[[775,548],[245,382]]];
  const drops=Array.from({length:62},(_,i)=>({x:(i*149.31)%W,y:(i*233.87)%H,l:12+(i%6)*3}));
  function draw(canvas,n,detail,time){
    const ctx=canvas.getContext('2d');if(!ctx)return;
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.drawImage(scenes[n],0,0);
    // One source-selected location is outlined. No text is painted into the canvas.
    const [x,y]=anchors[n][detail];ctx.strokeStyle='#f9edbc';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,48,0,tau);ctx.stroke();
    ctx.strokeStyle='#173f3980';ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,52,0,tau);ctx.stroke();
    const speed=[64,255,92,48][n],len=[14,31,18,10][n],slant=[3,10,5,1][n];
    ctx.beginPath();
    for(const d of drops){const yy=(d.y+time*speed)%H,xx=(d.x+time*slant*2)%W;ctx.moveTo(xx,yy);ctx.lineTo(xx-slant,yy+len+d.l*.2)}
    ctx.strokeStyle=n===2?'#f1f7e05a':'#f4fbeb79';ctx.lineWidth=n===1?2:1.5;ctx.stroke();
    if(n<2){ctx.strokeStyle='#f2f5d76b';ctx.lineWidth=1.3;for(let i=0;i<5;i++){const r=((time*.5+i*.21)%1)*45;ctx.globalAlpha=1-r/48;ctx.beginPath();ctx.ellipse(430+i*130,625+i%2*60,r,r*.22,0,0,tau);ctx.stroke()}ctx.globalAlpha=1}
    if(n===0){const yy=408+(time*.55%1)*170;ctx.fillStyle='#effbed';ctx.beginPath();ctx.ellipse(792,yy,4,7,0,0,tau);ctx.fill()}
  }
  return {draw};
})();
