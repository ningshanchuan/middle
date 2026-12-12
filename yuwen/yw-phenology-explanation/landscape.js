/* A spring scroll. The mountains, village, branches and botanical sprites are
   painted once. Animation composites these layers at the chosen season. */
(() => {
  const W = 900, H = 500, pi = Math.PI;
  const sheet = (w,h) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c.getContext('2d');
  };
  const path = (c, d, fill, width=0) => {
    const p = new Path2D(d);
    if (width) {
      c.lineWidth = width; c.strokeStyle = fill; c.lineCap='round'; c.stroke(p);
    } else { c.fillStyle = fill; c.fill(p); }
  };
  function oval(c,x,y,rx,ry,fill,angle=0) {
    c.fillStyle=fill; c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,2*pi); c.fill();
  }
  function wash(c,y,end,a,b) {
    const g=c.createLinearGradient(0,y,0,end);
    g.addColorStop(0,a); g.addColorStop(1,b); return g;
  }
  let seed=680;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  const layer=sheet(W*2,H*2);
  layer.scale(2,2);
  function landscape(c) {
    c.fillStyle=wash(c,0,335,'#add4d1','#fff2d6'); c.fillRect(0,0,W,H);
    const sun=c.createRadialGradient(681,139,52,681,139,178);
    sun.addColorStop(0,'#ffebc6b8'); sun.addColorStop(1,'#ffeed200');
    oval(c,681,139,179,179,sun);
    oval(c,681,139,57,57,wash(c,82,196,'#eb896c','#ffc38c'));
    for (let i=0;i<16;i++) oval(c,rand()*W,42+rand()*204,38+rand()*159,rand()*3,'#fffbe963');
    // Successive washes fade to mist at the waterline.
    const ridges=[
      ['#8db7b6',144,'M0 236L75 197 113 201 232 143 246 142 321 183 348 179 429 221 527 169 553 173 576 162 667 223 795 169 845 191 900 145'],
      ['#679aa0',181,'M0 182Q85 203 152 251L211 229 267 242 357 192 376 193 397 178 415 181 491 240 543 251 654 214 687 221 716 211 740 215 810 186 900 226'],
      ['#417f81',196,'M0 211Q85 246 155 251T290 287Q347 256 426 278L481 292Q557 231 588 244T673 262Q696 254 741 220L781 207 799 185 817 175 833 177 900 137'],
      ['#266567',240,'M0 245Q79 230 143 268T254 287Q311 282 369 310L443 328Q587 328 664 279Q705 256 747 263T819 237L900 207']
    ];
    for (const [tone,y,d] of ridges) path(c,d+'V352H0Z',wash(c,y,353,tone,'#d5e5cc'));
    for(let i=0;i<24;i++) oval(c,rand()*W,243+rand()*77,44+rand()*152,1+rand()*3,'#fef9dd53');
    c.fillStyle=wash(c,340,500,'#dbecce','#579c99'); c.fillRect(0,340,W,160);
    for(let i=0;i<135;i++) {
      const y=342+rand()*158;
      oval(c,rand()*W,y,3+rand()*47,.35+rand()*.9,i%3?'#fcf7db85':'#2764673b');
    }
    for(let i=0;i<36;i++) oval(c,683+rand()*52-26,344+rand()*130,rand()*35,1,'#ffe1abca');
    path(c,'M900 269Q856 298 810 297T728 314L621 332 530 343H900Z','#36766b');
    for(let i=0;i<78;i++) {
      const x=616+rand()*298, y=342-(x-616)*.16-rand()*19;
      oval(c,x,y,5+rand()*17,9+rand()*21,['#286258','#407c6a','#709e73','#91b579'][i%4]);
    }
    function house(x,y,k) {
      c.save();c.translate(x,y);c.scale(k,k);
      path(c,'M-36 0V-30H34V0Z','#fff1cf');path(c,'M-36 0V-30H-13V0Z','#c9d5c0');
      path(c,'M-47 -25L-27 -47H21Q36 -30 45 -30L44 -26Z','#234748');
      path(c,'M-38 -28L-26 -43L-13 -28Z','#e6ddc3');
      path(c,'M-5 -7V-21H5V-7ZM16 0V-21H27V0ZM-30 -8V-20H-22V-8Z','#466058');
      c.restore();
    }
    house(620,337,.72);house(677,339,1.06);house(760,332,.73);house(809,337,1.12);
    path(c,'M0 287Q144 296 222 342L403 355H0ZM900 320L754 328 673 340 509 348H900Z','#285852');
    for(let i=0;i<52;i++){
      const x=rand()*247;
      oval(c,x,337-rand()*39,rand()*18,rand()*28,i%3?'#357266':'#98b971');
    }
    // Boat, reflection, and the oar.
    c.save();c.translate(42,25);
    oval(c,467,402,59,2,'#2f666769');
    path(c,'M415 387Q476 394 521 384L508 396Q458 401 427 396Z','#233e40');
    path(c,'M442 389Q450 359 484 375Q491 380 491 389Z','#b37746');
    path(c,'M442 389Q450 362 464 389Z','#374947');
    path(c,'M501 387L503 368L509 365L513 387Z','#284949');oval(c,506,363,4,5,'#263e41');
    path(c,'M494 363L505 356L518 363Z','#f7c47b');path(c,'M499 370L545 404','#524232',2);
    c.restore();
    // Dark, tapered limbs and a copper edge.
    path(c,'M-15 489Q45 420 82 323L119 285 157 207 225 167 267 104 287 30 272 107 232 179 180 218 156 253 226 229 305 224 373 176 466 144 380 187 314 238 223 247 146 278 78 398 33 505H-15Z','#382d35');
    path(c,'M-6 482L68 369 107 293 139 265 173 210 226 171 183 214 146 274 118 304 77 383 34 442Z','#865341');
    path(c,'M44 413L129 295 220 268 332 304 442 299 538 257 461 303 365 318 327 314 219 282 142 312 48 433Z','#493236');
    path(c,'M108 313L75 217 26 163 0 93 39 163 84 212 118 288Z','#453039');
    const twigs=[
      'M81 233L104 145 155 88 171 26','M100 154L66 66 32 47','M149 95L237 54',
      'M209 185L188 123 154 96','M259 122L344 74 410 61','M281 61L329 15',
      'M252 235L315 153 367 121','M371 183L414 105 490 72','M431 160L533 154 583 122',
      'M205 278L267 322 286 369 361 390','M362 312L398 250 489 218','M425 302L494 333 563 322',
      'M130 307L174 359 176 430','M174 367L242 387','M302 233L391 217','M29 165L38 104'
    ];
    twigs.forEach((d,i)=>path(c,d,'#523538',i%3?3.2:5));
    const grain=sheet(192,192);
    for(let i=0;i<390;i++) {
      grain.fillStyle=i%2?'#f9f4d51b':'#415c5410';
      grain.fillRect(rand()*192,rand()*192,rand()*4,1.8);
    }
    c.save();
    c.scale(.5,.5);
    c.fillStyle=c.createPattern(grain.canvas,'repeat');
    c.fillRect(0,0,W*2,H*2);
    c.restore();
  }
  landscape(layer);
  const flower=sheet(160,160);
  flower.translate(80,80);
  for(let i=0;i<5;i++) {
    flower.rotate(2*pi/5);
    const d='M0 5C-39 -14 -42 -64 -14 -69Q-5 -72 0 -63Q8 -73 18 -68C45 -57 31 -13 0 5';
    path(flower,d,wash(flower,-68,0,'#fff9ec','#f09a93'));
    path(flower,d,'#b955685c',1.25);
    for(let j=-1;j<=1;j++) path(flower,'M0 0Q'+j*6+' -28 '+j*15+' -48','#cf566543',1.1);
  }
  oval(flower,0,0,17,17,'#bd4859');
  for(let i=0;i<15;i++) {
    flower.rotate(2*pi/15);
    const y=-20-rand()*12;
    path(flower,'M0 0L2 '+y,'#aa3e4f',1.6);oval(flower,2,y,3,3.8,'#ffcc61');
  }
  const sites=[
    [39,108],[35,158],[68,71],[84,216],[109,145],[150,93],[168,36],[225,59],[187,127],[213,173],
    [271,104],[288,47],[323,22],[342,78],[405,62],[317,154],[360,128],[370,182],[410,107],[482,76],
    [465,152],[530,153],[577,126],[304,229],[388,216],[220,239],[395,257],[482,221],[525,264],
    [339,309],[430,301],[495,329],[558,321],[264,325],[289,369],[355,389],[168,356],[179,426],[235,385],[106,315],[61,398]
  ];
  const buds=sites.flatMap(([x,y],i)=>[0,1,2].map(j=>{
    const a=rand()*pi*2,r=j?15+rand()*12:0;
    const tipX=x+r*Math.cos(a),tipY=y+r*Math.sin(a);
    if(j) path(layer,`M${x} ${y}Q${x+5} ${(y+tipY)/2} ${tipX} ${tipY}`,'#633d38',1.9);
    return {x:tipX,y:tipY,a,s:(j?9:17)+rand()*13,
      at:9+rand()*23+j*2,leaf:rand()*16,tilt:.6+rand()*.4};
  }));
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const leaves=['#699051','#97b651'].map(color=>{
    const leaf=sheet(90,150);
    leaf.scale(3,3);leaf.translate(12,46);
    path(leaf,'M0 0Q-17 -21 7 -43Q20 -14 0 0',color);
    path(leaf,'M0 0L6 -35','#dee49a',1);
    return leaf.canvas;
  });
  const bud=sheet(42,66);
  oval(bud,21,33,15.6,27,'#ab3c55');
  oval(bud,24,24,12.6,20.4,'#f5888d');
  function swallow(c,x,y,k,t) {
    c.save(); c.translate(x,y); c.scale(k,k); c.rotate(-.23);
    const wing=Math.sin(t*6)*13;
    path(c,'M-3 0Q-14 -17 -9 '+(-34+wing)+'Q-3 -22 6 -3Q24 -28 47 '+(-22+wing)+'Q24 -16 11 3L37 16L9 9L25 26L-9 3L-19 0Z','#17383e');
    oval(c,-7,-1,7,5,'#17383e');oval(c,-8,1,3,2,'#c85741');
    path(c,'M-4 2Q5 1 12 8L0 6Z','#fff2db');c.restore();
  }
  window.paintSpring=(canvas,day,time)=>{
    const width=Math.min(1440,Math.max(648,Math.round(canvas.clientWidth*(window.devicePixelRatio||1)/9)*9));
    if(canvas.width!==width){ canvas.width=width;canvas.height=width*5/9; }
    const c=canvas.getContext('2d');
    const scale=width/W;
    c.setTransform(scale,0,0,scale,0,0);
    c.drawImage(layer.canvas,0,0,W,H);
    // A widening ripple where the boat's oar touches the lake.
    for(let i=0;i<2;i++){
      const f=(time*.47+i*.5)%1;
      c.globalAlpha=(1-f)*.8;
      c.beginPath();c.ellipse(586,429,3+38*f,1+5*f,0,0,2*pi);
      c.lineWidth=1.5;c.strokeStyle='#fff2c4';c.stroke();
    }
    c.globalAlpha=1;
    const flight=ease((day-39)/10);
    if(flight>0) {
      c.globalAlpha=flight;
      swallow(c,713+160*(1-flight)+40*Math.cos(time*.72),204+17*Math.sin(time),1.04,time);
      swallow(c,789+160*(1-flight)+58*Math.cos(time*.72),132+17*Math.cos(time),.72,time+.6);
      swallow(c,618+150*(1-flight)+45*Math.cos(time*.72),91+22*Math.sin(time),.49,time+.3);
      c.globalAlpha=1;
    }
    for(const b of buds) {
      const open=ease((day-b.at)/9), leaf=ease((day+4-b.leaf)/12);
      c.save(); c.translate(b.x,b.y); c.rotate(b.a+Math.sin(time*1.4+b.x)*.06);
      if(leaf>0) {
        const s=leaf*(.4+day*.011)*b.s/21;
        c.drawImage(leaves[b.a<3?0:1],-12*s,-46*s,30*s,50*s);
      }
      if(open<1) {
        c.drawImage(bud.canvas,-b.s*.35,-b.s*.55,b.s*.7,b.s*1.1);
      }
      const r=b.s*open*(1-.77*ease((day-b.at-24)/14));
      if(r>0) c.drawImage(flower.canvas,-r,-r*b.tilt,2*r,2*r*b.tilt);
      c.restore();
    }
    c.globalAlpha=ease((day-16)/13);
    for(let i=0;i<32;i++){
      const f=(time*.09+i*.613)%1;
      const x=(i*183)%620+f*264+Math.sin(f*10+i)*31;
      oval(c,x,f*530-10,5,1+2*Math.abs(Math.cos(time+i)),i%2?'#ffd6cb':'#fff3da',i+time*1.2);
    }
    c.globalAlpha=1;
  };
})();
