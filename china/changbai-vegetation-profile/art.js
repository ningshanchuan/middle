// Illustrations are painted only when their content or dimensions change.
// The moving lift and elevation guide are separate elements.
const ChangbaiArt = (() => {
  'use strict';
  const hues=['#9aaf58','#388774','#d99042','#ab6a77'];
  const levels=[600,1200,1800,2100,2400];
  const sketches=new Map(),flowers=[];
  function studio(canvas,w,h,seed){
    const d=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*d); canvas.height=Math.round(h*d);
    const c=canvas.getContext('2d');
    c.scale(d,d);
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const pick=a=>a[Math.floor(rand()*a.length)];
    function gradient(y,z,...colors){
      let g=c.createLinearGradient(0,y,0,z);
      colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
      return g;
    }
    function path(p,color,width=0){
      c.beginPath();
      for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
      else {c.closePath();c.fillStyle=color;c.fill()}
    }
    function oval(x,y,r,s,col){
      c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,s,0,0,7);c.fill();
    }
    function backdrop(){
      c.fillStyle=gradient(0,h*.74,'#78bccc','#c4e4d7','#ffebbe');c.fillRect(0,0,w,h);
      const x=.34*w,y=.245*h,r=.084*h;
      const glow=c.createRadialGradient(x,y,0,x,y,4*r);
      glow.addColorStop(0,'#fff3bd');glow.addColorStop(1,'#fff3bd00');
      oval(x,y,r*4,r*4,glow);oval(x,y,r,r,'#fff5ce');
      for(let i=0;i<13;i++){
        const u=w*rand(),v=h*(.1+.38*rand()),a=w*(.03+.09*rand());
        path([u-a,v,u-.3*a,v-2,u,v-5,u+.35*a,v-2,u+a,v], '#fff9e274');
      }
      for(let i=0;i<3;i++){
        const u=w*(.41+i*.036),v=h*(.205-i*.024+rand()*.03),a=h*.013;
        path([u-a,v-a*.6,u,v,u+a,v-a*.85],'#325c67',1.2);
      }
      ['#85a9aa','#679292','#457979','#285861'].forEach((col,j)=>{
        const ridge=[-4,h];
        let sy=0;
        for(let k=0;k<=84;k++){
          let x=k/84;
          sy=sy*.7+(rand()-.5)*.022;
          let y=.435+.113*j+.058*Math.sin(13*x+2*j)+.022*Math.sin(43*x+j)+sy-.24*x;
          ridge.push(x*w,y*h);
        }
        ridge.push(w+5,h);
        path(ridge,gradient((.28+j*.1)*h,(.675+j*.1)*h,col,'#d2e3c7'));
      });
    }
    function pine(x,y,s,far=false){
      const [shade,mid,lit]=far?['#336c68','#4d8980','#77a483']:pick([['#123f43','#236056','#428366'],['#113a40','#1c5256','#316f61'],['#1b4840','#336751','#67915a']]);
      path([x-s*.023,y,x,y-s,x+s*.026,y],'#574d36');
      for(let i=5;i>=0;i--){
        let a=(.065+.026*i)*s,b=y-s*(1-.117*i);
        path([x,b,x-a*.55,b+.17*s,x-a*.41,b+.16*s,x-a,b+.26*s,x-a*.42,b+.239*s,x-a*.58,b+.28*s,x,b+.25*s,x+a*.62,b+.27*s,x+a*.43,b+.23*s,x+a,b+.24*s,x+a*.6,b+.16*s,x+a*.72,b+.18*s],shade);
        path([x,b,x-a*.68,b+.18*s,x-a*.4,b+.17*s,x-a,b+.247*s,x-a*.19,b+.213*s,x+.46*a,b+.24*s],mid);
        path([x,b,x-a*.7,b+.18*s,x-a*.25,b+.145*s],lit);
      }
    }
    function leaf(x,y,r,col){
      const p=[];
      for(let j=0;j<16;j++){
        const a=j*Math.PI/8,d=r*(.8+rand()*.33);
        p.push(x+Math.cos(a)*d,y+Math.sin(a)*d*.83);
      }
      path(p,col);
    }
    function crown(x,y,s,birch=false){
      const colors=birch?pick([['#80502e','#bf722f','#efac48','#ffda74'],['#955535','#d48c3c','#efb24e','#ffe181']]):
        pick([['#3b6040','#628345','#99ae4d','#c9d768'],['#95622f','#cf8137','#e9ac42','#ffdd78'],['#375f3d','#537e44','#87a94c','#c4cf67']]);
      const u=x+(birch?.12:.025)*s;
      const stem=[x,y,x-.04*s,y-.23*s,u,y-.53*s,u-.05*s,y-.85*s];
      path(stem,'#544632',.058*s);
      if(birch)path(stem,'#fff0ce',.038*s);
      for(let j=0;j<6;j++){
        const v=u+s*[-.23,.16,0,-.16,.10,-.04][j],b=y-s*[.5,.52,.59,.67,.72,.81][j];
        path([x,y-.33*s,v,b],birch?'#f8e7c8':'#584f38',s*.018);
        leaf(v,b,s*.229,colors[0]);leaf(v,b-.045*s,.212*s,colors[1]);
        leaf(v-s*.035,b-s*.11,.148*s,colors[2]);leaf(v-s*.075,b-s*.16,.082*s,colors[3]);
      }
    }
    function meadow(x,y,s){
      leaf(x,y,s*.69,'#657237');leaf(x,y-.13*s,s*.51,'#a4a54e');
      for(let k=0;k<5;k++){
        let u=x+(rand()-.5)*s,b=y-(.28+.62*rand())*s;
        path([x,y,u,b],'#486136',s*.05);
        let color=pick(['#fff4d9','#f9d477','#f2a4ab','#db6b74']);
        for(let j=0;j<5;j++)oval(u+Math.cos(1.257*j)*s*.104,b+Math.sin(1.257*j)*s*.104,s*.083,s*.083,color);
        oval(u,b,s*.06,s*.06,'#b9772b');
      }
    }
    return {c,rand,gradient,path,oval,backdrop,pine,crown,meadow};
  }

  // The cable is parallel to the profile. Both use the same normalized rise.
  const position=t=>({x:.092+.72*t,y:.814-.48*t,wire:.536-.48*t});
  // Reuse four flower clusters in the distant meadow, even during resize.
  function flower(i){
    if(!flowers[i]){
      const tile=document.createElement('canvas');
      studio(tile,40,40,111*i+773).meadow(20,24,19);
      flowers[i]=tile;
    }
    return flowers[i];
  }
  function hill(el){
    const w=el.clientWidth,h=el.clientHeight;
    if(!w||!h)return;
    const {c,rand,path,backdrop,pine,crown}=studio(el,w,h,773);
    backdrop();
    const ground=x=>h*position((x/w-.092)/.72).y;
    const xAt=t=>w*position(t).x;
    // A second treeline recedes into the atmospheric haze.
    for(let x=-3;x<xAt(2/3);x+=5+rand()*4)pine(x,ground(x)-h*.034,h*(.09+.11*rand()),true);
    for(let j=0;j<4;j++){
      let p=[-4,h+5];
      for(let x=-4;x<=w+7;x+=5){
        const wave=j?Math.sin(x/w*16+j)*.017*h:0;
        p.push(x,ground(x)+j*h*.118+wave+rand()*4);
      }
      p.push(w+6,h+5);
      path(p,['#56673f','#385947','#23494a','#163a42'][j]);
    }
    for(let j=0;j<12;j++){
      const p=[];
      for(let i=0;i<=40;i++){
        const x=w*i/40;
        p.push(x,ground(x)+(.1+j*.066+Math.sin(16*i/40+j)*.015)*h);
      }
      path(p,'#ebce8a28',1.2);
    }
    for(let j=0;j<3;j++){
      for(let x=-6;x<w+15;x+=h*(.017+rand()*.024)){
        const t=(x/w-.092)/.72,y=ground(x)+j*h*.048;
        let s=h*(.13+rand()*.077-j*.014);
        if(t>5/6){
          const size=h*(.045+rand()*.072);
          c.drawImage(flower(Math.floor(rand()*4)),x-size/2,y-size*.6,size,size);
        }
        else if(t>2/3)crown(x,y,s*(.76-(t-2/3)*2.7),true);
        else if(t<1/3&&rand()<.66)crown(x,y,s*.94);
        else pine(x,y,s*1.09);
      }
    }
    // Foreground rocks and grasses
    for(let i=0;i<95;i++){
      const x=rand()*w,y=ground(x)+(.085+rand()*.039)*h,r=rand()*7+2;
      path([x-r,y,x-r*.4,y-r*.8,x+r*.6,y-r*.68,x+r,y],rand()<.5?'#83905b':'#4a694a');
      path([x-r,y,x-r*.4,y-r*.8,x,y],'#b7ae6b');
    }
    const wire=x=>h*position((x/w-.092)/.72).wire;
    for(const t of [.02,.51,.96]){
      const x=xAt(t),y=wire(x);
      path([x-4,ground(x),x-1,y,x+1,y,x+4,ground(x)],'#32484a');
      path([x-7,y+2,x+7,y-2],'#20393d',4);
    }
    path([0,wire(0),w,wire(w)],'#273b43',2);
    c.font='bold 14px system-ui';c.textAlign='right';c.textBaseline='middle';
    const right=w-8;
    c.fillStyle='#122e35df';
    c.beginPath();c.roundRect(w-57,h*position(1).y-17,54,h*.48+34,10);c.fill();
    for(let i=0;i<=6;i++){
      let y=position(i/6).y*h;
      path([w-57,y,w-52,y],'#f6edbe',2);
      c.fillStyle='#fff8d9';c.fillText(600+i*300,right,y);
    }
  }
  function sketch(el,index){
    const key=String(index);
    if(!sketches.has(key)){
      const tile=document.createElement('canvas');
      paintSketch(tile,index);sketches.set(key,tile);
    }
    const tile=sketches.get(key);
    const w=el.id==='sketch'?420:180;
    const {c}=studio(el,w,w*214/420,1);
    c.drawImage(tile,0,0,w,w*214/420);
  }
  function paintSketch(el,index){
    const w=420,h=214;
    const {rand,backdrop,path,oval,pine,crown,meadow}=studio(el,w,h,72+(Array.isArray(index)?4+index[0]:index));
    backdrop();
    path([0,160,110,173,290,164,420,139,420,h,0,h],'#819552');
    for(let k=0;k<12;k++){
      const x=k*40-8,y=171+rand()*14;
      const type=Array.isArray(index)?index[+(x>200)]:index;
      if(type===0&&k%3===1||type===1)pine(x,y,90+rand()*62);
      else if(type===2)crown(x,y,56+rand()*49,true);
      else if(type===0)crown(x,y,97+rand()*38);
      else meadow(x,y,10+rand()*20);
    }
    path([0,174,140,187,250,178,420,172,420,h,0,h],'#466645');
    for(let k=0;k<5;k++){
      const x=k*97+26,type=Array.isArray(index)?index[+(x>200)]:index;
      if(type===3){meadow(x,201,32+rand()*16);meadow(x+34,211,24)}
      else if(type===1||type===0&&k%2)pine(x,205,128+rand()*61);
      else crown(x,208,(type===2?73:120)+rand()*34,type===2);
    }
    for(let i=0;i<33;i++){
      let x=rand()*w;
      oval(x,202+rand()*12,rand()*9+3,3,'#acc16b');
    }
  }

  function chart(el,stretch,edge,blend){
    const w=el.clientWidth,h=el.clientHeight;
    if(!w||!h)return;
    const {c,path,oval}=studio(el,w,h,1);
    const ink=getComputedStyle(el).color;
    const left=52,bottom=h-53,top=39,length=(w-left-36)*stretch/2;
    const X=m=>left+(m-600)/1800*length,Y=m=>bottom-(m-600)/1800*(bottom-top);
    c.font='bold 14px system-ui';c.textBaseline='middle';c.textAlign='right';
    for(const m of levels){
      const y=Y(m);
      c.fillStyle=ink;c.fillText(m,left-9,y);
      c.globalAlpha=.18;path([left,y,w-6,y],ink,1);c.globalAlpha=1;
    }
    // Paint to the top of each successive belt without coincident gradient stops.
    if(blend){
      const g=c.createLinearGradient(0,bottom,0,top);
      g.addColorStop(0,hues[0]);g.addColorStop(1,hues[3]);
      levels.slice(1,-1).forEach((m,i)=>{
        g.addColorStop((m-725)/1800,hues[i]);g.addColorStop((m-475)/1800,hues[i+1]);
      });
      path([left,bottom,X(2400),top,X(2400),bottom],g);
    }else{
      hues.forEach((color,i)=>{
        const m=levels[i];
        path([X(m),Y(m),X(2400),top,X(2400),Y(m)],color);
      });
    }
    path([left,bottom,X(2400),top],ink,2);
    c.setLineDash([5,4]);path([left,Y(edge),X(2400),Y(edge)],ink,2);c.setLineDash([]);
    path([left,top-6,left,bottom,X(2400)+1,bottom],ink,1.5);
    c.textAlign='center';c.fillStyle=ink;
    hues.forEach((color,i)=>{
      const m=(levels[i]+levels[i+1])/2,x=left,y=Y(m);
      oval(x,y,11,11,'#173942');
      c.fillStyle='white';c.fillText(i+1,x,y);
    });
    c.fillStyle=ink;
    for(let k=0;k<=18;k+=6){
      const x=X(600+k*100);
      path([x,bottom,x,bottom+5],ink,1.5);c.fillText(k,x,bottom+18);
    }
    for(let i=0;i<2;i++){
      const m=edge+(i?150:-150),el=document.getElementById(i?'b':'a');
      el.style.left=X(m)+'px';el.style.top=Y(m)+'px';
      c.setLineDash([2,3]);path([X(m),Y(m),X(m),bottom],'#102c33',1.5);c.setLineDash([]);
    }
    return m=>({x:X(m),y:Y(m)});
  }
  return {hill,position,sketch,chart,hues,levels};
})();
