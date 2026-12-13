/* Two vertical illustrations, painted once. The viewing window is 1200 × 660. */
window.SeasonScrolls = (() => {
  'use strict';
  let c, seed;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rand()*a.length)];
  const tau = Math.PI*2;
  function paint(color, line) {
    if (line) { c.lineWidth=line; c.strokeStyle=color; c.stroke(); }
    else { c.fillStyle=color; c.fill(); }
  }
  function path(d,color,line) {
    const p=new Path2D(d);
    if(line){ c.strokeStyle=color; c.lineWidth=line; c.stroke(p); }
    else { c.fillStyle=color; c.fill(p); }
  }
  function oval(x,y,a,b,color,r=0) {
    // Explicit curves keep full ellipses visible in software WebKit too.
    const k=.55228475, cos=Math.cos(r), sin=Math.sin(r);
    const u=a*cos,v=a*sin,w=-b*sin,h=b*cos;
    c.beginPath(); c.moveTo(x+u,y+v);
    c.bezierCurveTo(x+u+k*w,y+v+k*h,x+w+k*u,y+h+k*v,x+w,y+h);
    c.bezierCurveTo(x+w-k*u,y+h-k*v,x-u+k*w,y-v+k*h,x-u,y-v);
    c.bezierCurveTo(x-u-k*w,y-v-k*h,x-w-k*u,y-h-k*v,x-w,y-h);
    c.bezierCurveTo(x-w+k*u,y-h+k*v,x+u-k*w,y+v-k*h,x+u,y+v);
    paint(color);
  }
  function stops(g,colors) {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
  }
  const shade=(y,h,...colors)=>stops(c.createLinearGradient(0,y,0,y+h),colors);
  const halo=(x,y,r,...colors)=>oval(x,y,r,r,stops(c.createRadialGradient(x,y,0,x,y,r),colors));
  function sky(winter) {
    c.fillStyle=winter?shade(0,800,'#4c82ac','#89b9d3','#ffe3bf'):shade(0,1540,'#408db9','#9bd4dd','#ffedc5','#f7e9ab');
    c.fillRect(0,0,1200,1920);
    const x=winter?810:360, y=winter?220:590;
    halo(x,y,460,'#fffdeedf','#fff3c755','#fff8bf00');
    oval(x,y,68,68,'#fffde1');
    for(let i=0;i<27;i++){
      const a=rand()*1400-120,b=90+rand()*680,w=65+rand()*235;
      for(let j=0;j<9;j++) oval(a+rand()*w,b+rand()*17,w*rand(),1+rand()*8,'#fffef826',-.035);
    }
  }
  function hills(y,h,top,bottom,white=false) {
    const offset=rand()*10;
    let z=0;
    const edge=[];
    for(let x=-5;x<=1210;x+=5) {
      z=z*.87+(rand()-.5)*h*.065;
      const v=y+h*(.45*Math.sin(x/155+offset)+.23*Math.sin(x/76+offset*3)+.059*Math.cos(x/23))+z;
      edge.push([x,v]);
    }
    c.beginPath(); c.moveTo(-5,1920); edge.forEach(([a,b])=>c.lineTo(a,b));
    c.lineTo(1210,1920); paint(shade(y-h*.5,h*1.9,top,bottom));
    if(white) {
      c.beginPath(); edge.forEach(([a,b])=>c.lineTo(a,b));
      edge.reverse().forEach(([a,b])=>c.lineTo(a-6,b+6+rand()*5+7*(1+Math.cos(a/59))));
      paint('#fffdf5');
      for(let i=0;i<120;i++) {
        const [a,b]=pick(edge);
        oval(a-20,b+21+rand()*20,rand()*33,rand()*3,'#f8fbff76',-.4);
      }
    }
  }
  function kite(x,y,s,r,red) {
    c.save(); c.translate(x,y); c.scale(s,s); c.rotate(r);
    path('M0 -5 Q35 222 -350 858',shade(0,535,'#fff9e9ec','#fff9e900'),2);
    for(const k of [-1,1]){
      c.save(); c.scale(k,1);
      path('M0 -20 Q56 -77 149 -70 Q98 -20 93 36 Q41 11 0 37Z','#542d37');
      path('M5 -18 Q61 -66 135 -65 Q93 -23 88 25 Q45 1 5 26Z',red);
      path('M6 -9 Q60 -50 116 -55 Q65 -32 47 6 Q34 0 6 14Z','#ffbd56');
      oval(69,-24,18,12,'#ffeaba',-.57); oval(70,-25,11,9,'#334450');
      path('M0 25 Q21 43 64 89 L17 72 L0 47Z','#562d36');
      path('M0 31 Q21 46 48 78 L16 65Z',red);
      path('M53 83 C95 165 -26 159 57 265 C-38 160 77 157 53 83',red);
      c.restore();
    }
    oval(0,1,11,49,'#303945'); oval(-1,-24,6,9,'#ffefbe');
    c.restore();
  }
  function blossom(x,y,s) {
    c.save(); c.translate(x,y); c.rotate(rand()*tau); c.scale(s,s*(.54+rand()*.53));
    const tone=pick(['#fff8f0','#fff4ed','#ffcdc5','#ffdfd4','#fdada7']);
    for(let j=0;j<5;j++){
      c.rotate(tau/5);
      path('M0 1 C-9 -3 -18 -28 -2 -24 L0 -21 Q15 -30 10 -11 Q7 -2 0 1',tone);
      path('M0 -1 Q-7 -6 -3 -16 L0 -6 L3 -15 Q5 -5 0 -1','#ec7f877f');
    }
    oval(0,0,5,5,'#ae4748');
    for(let j=0;j<8;j++){c.rotate(tau/8);oval(0,-5-rand()*4,1.5,1.5,'#ffe390');}
    c.restore();
  }
  function twig(x,y,a,w,len,depth) {
    const b=x+len*Math.cos(a), d=y+len*Math.sin(a), mid=(y+d)/2+len*(rand()-.5)*.33;
    const line='M'+x+' '+y+' Q'+(x+b)/2+' '+mid+' '+b+' '+d;
    path(line,'#513436',w); path(line,'#a25a49',w*.33);
    if(depth>0){
      twig(b,d,a+rand()*.61-.3,w*.67,len*.79,depth-1);
      twig((x+3*b)/4,(y+2*mid+5*d)/8,a+pick([-1,1])*(.47+rand()*.7),w*.4,len*.63,depth-1);
    }
    if(depth<3) {
      for(let j=0;j<4;j++){
        const t=rand(), px=x+(b-x)*t,py=y*(1-t)**2+2*(1-t)*t*mid+d*t*t;
        const k=pick([-1,1]), dx=px+rand()*28-14,dy=py+k*rand()*36;
        path('M'+px+' '+py+' L'+dx+' '+dy,'#944637',2);
        if(rand()<.26) oval(dx,dy,6,11,'#c54c56',rand()*2);
        else blossom(dx,dy,.42+rand()*.84);
      }
    }
  }
  function spring(){
    sky(false);
    hills(1050,150,'#78ada5','#d2d9a0'); hills(1140,110,'#538b7b','#dce48c');
    for(let i=0;i<220;i++){
      const x=rand()*1260,y=730+rand()*390;
      if(y<880 && x>200 && x<970) continue;
      halo(x,y,32+rand()*94,pick(['#ff938c88','#fff3d9bb','#fffdf194']),'#fff1d500');
    }
    kite(931,355,.36,.25,'#4d857d'); kite(294,188,.27,-.15,'#c44546');
    kite(630,287,.94,-.26,'#d64b3e');
    path('M1240 1248 Q1170 1226 1140 1198 L1136 1207 Q1180 1254 1240 1284','#513436');
    twig(-60,1100,-.36,49,307,5);
    twig(1220,673,2.71,29,211,4);
    twig(1150,1205,3.78,18,164,3);
    twig(1240,1028,3.22,31,245,4);
    twig(-20,1271,-.29,32,260,4);
    c.fillStyle=shade(1160,750,'#f6e49a00','#ecdf8e','#aebb54','#315b3f','#143932');
    c.fillRect(0,1160,1200,760);
    for(let i=0;i<245;i++){
      const x=rand()*1200,y=1340+rand()*370;
      halo(x,y,15+rand()*70,pick(['#fdfdcb85','#fff4c566','#92bd5466']),'#ebefbf00');
      if(i%5===0)oval(x,y,5+rand()*25,6+rand()*19,'#fffcd644');
    }
    function blade(x,y,lean,h,w,base,tip){
      c.save();c.translate(x,y);c.scale(lean<0?-1:1,1); lean=Math.abs(lean);
      c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w,-h*.79,lean,-h);
      c.quadraticCurveTo(w,-h*.6,w,0); paint(shade(-h,h,tip,base));
      c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w,-h*.79,lean,-h);
      c.quadraticCurveTo(-w*.22,-h*.68,0,0);paint('#ffffad48');c.restore();
    }
    for(let i=0;i<145;i++){
      const x=rand()*1200;
      blade(x,1900+rand()*70,rand()*430-215,90+rand()*(Math.abs(x-600)*.57+135),9+rand()*26,'#144734',pick(['#668736','#7eac43','#c7d947','#416c33']));
    }
    halo(606,1490,287,'#fffbcda8','#fffbc900');
    blade(552,1940,-219,377,46,'#144830','#9eca40');
    blade(552,1950,193,581,54,'#145342','#8cbd20');
    blade(589,1980,390,319,51,'#0a3b37','#98b832');
    path('M565 1790Q593 1501 745 1369 Q586 1495 565 1790','#f7f589');
    for(const [x,y,r] of [[655,1495,33],[584,1612,14],[451,1660,9]]){
      oval(x,y,r,r,shade(y-r,r*2,'#fafdd998','#407341','#ddffac'));
      oval(x-r*.34,y-r*.51,r*.32,r*.17,'white',-.5);
      oval(x+r*.31,y+r*.45,r*.16,r*.1,'#fffdd1');
    }
    for(let i=0;i<37;i++)blade(rand()*1300,2050,rand()*640-320,130+rand()*189,10+rand()*50,'#0b2c28','#245940');
  }
  function pine(x,y,h) {
    c.save(); c.translate(x,y); c.scale(h/300,h/300);
    oval(-45,3,86,7,'#37537449',-.04);
    oval(-7,3,28,4,'#29456088');
    path('M-10 5 Q4 -150 0 -302 Q9 -224 10 5','#393739');
    for(let i=0;i<13;i++){
      const a=i%2?-1:1, dy=-62-i*18, w=(143-i*9)*(.75+.38*rand());
      c.save(); c.translate(0,dy); c.scale(a,1);
      path('M0 16 Q35 0 '+w+' -14','#30363b',6);
      for(let j=0;j<12;j++){
        const dx=rand()*w,yy=-dx*.14-22+rand()*12;
        oval(dx,yy,21,11,pick(['#17383e','#133038','#245057']),-.5+rand());
        for(let k=0;k<12;k++){
          const px=dx+rand()*31-15;
          oval(px,yy+rand()*11-6,1.7,11+rand()*11,'#153c42',rand()*2-1);
        }
      }
      for(let j=0;j<11;j++) {
        const dx=w*j/11;
        oval(dx,-38-dx*.14+rand()*9,13,6+rand()*6,j<4?'#c9dfec':'#fff9ef',-.09);
      }
      c.restore();
    }
    oval(0,-300,18,19,'#fffdf6'); c.restore();
  }
  function winter(){
    sky(true);
    hills(399,96,'#6886a4','#dce8f3',true);
    hills(563,129,'#577890','#bfd4e3',true);
    hills(747,119,'#436677','#88aab8');
    // The distant forest reuses three small silhouettes, including the snow caps.
    const sheet=c;
    const forest=Array.from({length:3},()=>{
      const tile=document.createElement('canvas');
      tile.width=160;tile.height=168;c=tile.getContext('2d');
      pine(80,159,144);
      return tile;
    });
    c=sheet;
    for(let i=0;i<105;i++){
      const x=rand()*1200, y=828+49*Math.sin(x/193)+rand()*65, s=(40+rand()*80)/144;
      c.drawImage(forest[i%3],x-80*s,y-159*s,160*s,168*s);
    }
    hills(985,108,'#adc7d4','#f2f1e9',true);
    hills(1130,134,'#fff8ec','#a2becb');
    pine(307,1148,326); pine(911,1131,360); pine(604,1153,433);
    hills(1245,140,'#fff6e5','#b0c2ce');
    for(let i=0;i<4;i++) {
      const y=1285+i*145;
      c.save();c.translate(0,y);c.rotate(-.103+i*.018);
      path('M-50 0Q155 102 392 76 T880 21 T1350 22 V420 H-50',shade(22,177,'#b58b53','#e5c68b'));
      for(let j=0;j<680;j++){
        const x=rand()*1260;
        oval(x,102+rand()*67+21*Math.cos(x/93),1+rand()*2,rand()*14,pick(['#f5d699','#a47b4a75','#ffe6b6']),rand()-.7);
      }
      path('M-50 38 Q180 228 542 113 T1350 67 V440H-50',shade(89,177,'#fffaf3','#c7d7e2','#98b6cb'));
      c.restore();
    }
    pine(1092,1556,247); pine(993,1549,190); pine(89,1803,437);
  }
  const scrolls=[];
  const positions=[[1260,576,0],[605,0,1160]];
  function show(canvas,book,pos,t=0,animated=false){
    if(!scrolls[book]){
      const sheet=document.createElement('canvas'); sheet.width=1200;sheet.height=1920;
      c=sheet.getContext('2d',{alpha:false}); c.lineCap='round'; seed=1957;
      if(book) winter(); else spring();
      scrolls[book]=sheet;
    }
    const start=Math.floor(pos), end=Math.ceil(pos), points=positions[book];
    const y=points[start]+(points[end]-points[start])*(pos-start);
    const ctx=canvas.getContext('2d',{alpha:false});
    ctx.setTransform(canvas.width/1200,0,0,canvas.height/660,0,0);
    ctx.drawImage(scrolls[book],0,y,1200,660,0,0,1200,660);
    if(animated){
      c=ctx;
      // Catch the sun on the large dewdrop. Its highlight travels with the blade.
      if(!book && y>850){
        const shine=Math.pow((1+Math.cos(3*t-2))*.5,6);
        const h=1495-y-16;
        oval(644,h,4+26*shine,2,'#fffde9e6',-.12);
        oval(644,h,2,4+22*shine,'#fffde9e6',-.12);
      }
      for(let i=1;i<=19;i++){
        const k=t*(.36+i%4*.12)+i*47;
        const x=(i*331+k*35)%1240-20+Math.sin(k)*37, py=(i*79+k*52-y+1500)%750-45;
        if(book) oval(x,py,2+i%4,2+i%4,'#ffffffcd');
        else if(y>1050) oval(x,py,2+i%5,2+i%5,'#ffffdda1');
        else oval(x,py,5+i%8,2+Math.abs(Math.sin(k))*4,'#ffcbc2df',k);
      }
    }
  }
  return {show};
})();
