/* Coordinates use a 440-unit vertical slice. The sky, plants, soil and
   scales live on buffers. A slight shear at the roots moves the canopy. */
(() => {
 'use strict';
 const {PI,sin,cos,abs,min,max}=Math, tau=2*PI;
 function layer(w,h,d,paint){
   const el=document.createElement('canvas');
   el.width=Math.ceil(w*d); el.height=Math.ceil(h*d);
   const c=el.getContext('2d'); c.scale(d,d); paint(c); return el;
 }
 function grad(c,y,y2,...colors){
   const g=c.createLinearGradient(0,y,0,y2);
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
 }
 function shape(c,color,points,stroke=0){
   const p=new Path2D(points);
   if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke(p)}
   else {c.fillStyle=color;c.fill(p)}
 }
 function oval(c,color,x,y,w,h=w,r=0){
   c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fillStyle=color;c.fill();
 }
 function rand(seed){
   return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 }
 function sky(c,w){
   const r=rand(779);
   c.fillStyle=grad(c,0,236,'#98d8db','#fff0c6','#ffcb83');c.fillRect(0,0,w,390);
   const sx=w*.33,sy=85;
   const glow=c.createRadialGradient(sx,sy,27,sx,sy,143);
   glow.addColorStop(0,'#fff9cfa6');glow.addColorStop(1,'#fff4b100');
   oval(c,glow,sx,sy,144); oval(c,'#fffadf',sx,sy,31);
   for(let i=0;i<18;i++)oval(c,'#ffffff42',w*r(),20+r()*90,44+r()*96,.8+2*r());
   for(let j=0;j<4;j++){
     c.beginPath();c.moveTo(0,244);
     for(let x=0;x<w+4;x+=3){
       const k=x/w;
       const y=115+22*j-24*cos(k*7+j*.8)+sin(k*17+j)*9+4*sin(x*.071+j)+r()*3;
       c.lineTo(x,y);
     }
     c.lineTo(w,244); c.fillStyle=grad(c,75+20*j,212,['#80b8b2','#649f94','#39816e','#175e51'][j],'#b1c895');c.fill();
   }
   for(let i=0;i<5;i++){
     const x=w*.48+i*25, y=194+sin(i*2)*5;
     c.fillStyle='#fff0cd';c.fillRect(x-13,y-16,26,21);
     c.fillStyle='#a99a75';c.fillRect(x+6,y-16,7,21);
     shape(c,'#234b4a',`M${x-17} ${y-15}l8 -8h18l8 8z`);
     c.fillStyle='#355958'; c.fillRect(x-8,y-10,5,5); c.fillRect(x,y-10,4,14);
   }
   for(let i=0;i<w/4;i++){
     const x=w*r(),y=200+sin(x*.03)*5+r()*9;
     oval(c,['#2b7053','#528648','#749a51'][i%3],x,y,r()*12,4+r()*9);
   }
   c.fillStyle=grad(c,207,381,'#a6bf52','#e6c777','#84532b');c.fillRect(0,207,w,175);
   for(let j=0;j<5;j++){
     const y=209+j*j*5;
     shape(c,'#487e44',`M0 ${y}Q${w*.6} ${y-8} ${w} ${y+4}`,3+j*2);
     shape(c,'#ffeab4',`M0 ${y+2}Q${w*.6} ${y-5} ${w} ${y+8}`,2+j);
   }
   for(let i=0;i<3;i++){
     c.save(); c.translate(sx+49+i*17,76-(i%2)*12+i*5);c.scale(.8+i*.12,.8+i*.12);
     shape(c,'#366261','M-7 -2Q-2 -2 0 2Q2 -3 8 -5',1.6);c.restore();
   }
 }
 function rice(c,x,s,leaf,r){
   c.save();c.translate(x,375);c.scale(s,1);
   const stem=grad(c,134,380,'#95b036','#547a24','#bcc469');
   for(let i=-3;i<=3;i++){
     const dx=i*(6+r()*5),y=123+r()*64;
     shape(c,stem,`M0 0Q${dx} -136 ${dx*1.8} ${-y-40}`,4);
   }
   for(let i=0;i<8+leaf*5;i++){
     const side=(i%2?-1:1),dx=side*(18+r()*(18+leaf*32)),y=-180-r()*132;
     const x0=side*r()*14,y0=-64-r()*100;
     const mid=y-15-abs(dx)*.27;
     shape(c,grad(c,y,y0,['#e1de53','#b0ce3b','#aeca4f','#6baf48'][i%4],['#156344','#326b32','#477524'][i%3]),
       `M${x0} ${y0} Q${dx*.29} ${mid} ${dx} ${y} Q${dx*.42+side*5} ${mid+8} ${x0} ${y0}`);
   }
   for(let j=0;j<3;j++){
     c.save(); c.translate((r()-.5)*32,-135-j*18);c.scale(j%2?-1:1,1);
     shape(c,'#94a52a','M0 33Q8 -167 73 -88',2.5);
     for(let i=0;i<11;i++){
       const x=26+i*4.6,y=-107+(i-4)**2*.55;
       shape(c,'#c09a34',`M${x} ${y}l9 17`,1.3);
       for(let k=0;k<4;k++)oval(c,k%2?'#e7ac36':'#ffe17a',x+k*3+2*r(),y+3+k*5,2.4,5,-.47);
     }c.restore();
   }
   c.restore();
 }
 function weed(c,x,y,h,r){
   for(let j=0;j<6;j++){
     c.save();c.translate(x,y);c.rotate((r()-.5)*1.7);
     c.scale(.64+r()*.5,h*(.42+r()*.58)/45);
     shape(c,j%2?'#89b65a':'#b7d957','M0 0 Q-13 -28 5 -46 Q11 -24 0 0');
     shape(c,'#4e8a52','M0 0Q-3 -23 4 -40',1.2);c.restore();
   }
 }
 const surface=[377,365,283,252,222];
 function landscape(c,w,leaf,water){
   const r=rand(413);sky(c,w);
   const top=surface[water];
   const scale=min(1.14,w/720);
   for(let x=0;x<w+90;x+=136*scale){
     c.save();c.translate(x,207);c.scale(.38*scale,.37);c.translate(0,-375);rice(c,0,1,leaf,r);c.restore();
   }
   if(water){
     c.fillStyle=grad(c,top,380,'#83e4c6','#259895','#105b60');c.fillRect(0,top,w,380-top);
     for(let i=0;i<24;i++){
       const x=r()*w;
       shape(c,'#b3ffca17',`M${x} ${top}l-54 156h${14+r()*29}l36 -156z`);
     }
   }
 }
 function land(c,w,leaf,water,fish){
   const scale=min(1.14,w/720),top=surface[water];
   for(const x of [.025,.27,.76,.99])rice(c,w*x,scale,leaf,rand(413+x*1000));
   let r=rand(154);
   if(water){
     c.fillStyle=grad(c,top,380,'#02747652','#063b4877');c.fillRect(0,top,w,380-top);
     c.fillStyle='#ceffdf';c.fillRect(0,top,w,2.7);
     for(let i=0;i<80;i++)oval(c,'#f8ffcf8c',w*r(),top+r()*11,2+r()*15,.6+r());
     for(let i=0;i<100;i++)oval(c,'#e0f9a763',w*r(),top+r()*(375-top),.4+r()*1.4);
   }
   r=rand(534);
   for(const x of [.12,.42,.59,.87])weed(c,w*x,381,fish?21:65,r);
   c.fillStyle=grad(c,373,440,'#946239','#553433','#36262b'); c.fillRect(0,377,w,63);
   for(let i=0;i<w/3;i++){
     const x=r()*w;
     oval(c,['#b27b43','#8c5835','#69462d'][i%3],x,379+r()*4,2+9*r(),1+6*r());
   }
   for(let i=0;i<w*.6;i++)oval(c,'#ffc98638',w*r(),380+r()*60,1+3*r(),.4+r()*1.3);
   for(const k of [.025,.27,.76,.99]){
     for(let i=0;i<21;i++){
       const dx=(r()-.5)*120;
       shape(c,i%3?'#f5c980aa':'#fff2bbbf',`M${k*w+(r()-.5)*22} 374q${dx*.8} 12 ${dx*.56} 25t${dx*.4} ${6+27*r()}`,r()+.56);
     }
   }
 }
 function carp(c){
   c.translate(110,56);
   shape(c,'#c64e27','M-46 -17Q-51 -46 -35 -40L24 -25L-32 0Z');
   shape(c,'#ee7531','M-46 9Q-55 31 -40 31L-12 20L16 16Q8 47 -3 39L-7 26Z');
   const orange=grad(c,-31,32,'#db4616','#ff7a16','#ffad37','#fff3b5');
   shape(c,orange,'M-62 -8C-28 -34 12 -44 54 -18Q62 -13 73 -2L70 2Q74 6 66 11C31 37 -14 37 -61 9Z');
   for(let j=-3;j<=3;j++)for(let i=-4+abs(j);i<=3-abs(j)*.4;i++){
     const x=i*10+(j%2?4:0),y=j*6.4;
     shape(c,'#ae451945',`M${x} ${y-4}q-7 4 0 8`,1);
     shape(c,'#fff6a486',`M${x-1} ${y-4}q-4 1 -3 4`,1.4);
   }
   shape(c,'#fff2a097','M-37 -18 Q9 -42 43 -20 Q7 -32 -37 -18');
   shape(c,'#ba461a','M34 -18Q17 0 35 20',1.8);
   shape(c,'#ffcc69','M33 -15Q21 5 36 18',1.6);
   oval(c,'#ad3e1f',51,-6,7.3);oval(c,'#fff3a8',51,-6,6.4);oval(c,'#212622',52,-6,4.3);oval(c,'white',53,-8,1.6);
   shape(c,'#89381e','M72 2q-7 3 -10 1',1.7);
   shape(c,'#ffc86e','M66 5q5 13 13 7M68 5q7 8 12 3',1.5);
 }

 function swim(c,x,y,scale,t,sprite){
   c.save();c.translate(x,y);c.scale(scale*(cos(t*.43)>=0?1:-1)*(.5+.5*min(1,abs(cos(t*.43))*6)),scale);
   c.rotate(.04*sin(t*3));
   c.save();c.translate(-55,0);c.rotate(sin(t*5)*.23);c.scale(.82+.17*cos(5*t),1);
   shape(c,grad(c,-32,32,'#f98435','#ffa435','#ed6128'),'M5 -11 Q-30 -15 -47 -33 Q-47 -17 -36 0 Q-48 19 -49 32Q-24 12 5 11Z');
   for(let i=-3;i<=3;i++)shape(c,'#fff5c567',`M-2 ${i*2}L-39 ${i*7}`,1.4);
   c.restore();
   c.drawImage(sprite,-110,-56,200,112);
   c.translate(27,8);c.rotate(.23*sin(4*t));
   shape(c,'#de5524dd','M0 0Q-26 -2 -33 21Q-2 20 0 0');
   shape(c,'#ffcd7699','M-1 1L-27 17M-1 1L-15 16',1.3);
   c.restore();
 }
 function trace(c,a,b,color,t,active,bow,reverse,dim){
   const [x,y]=a, dx=b[0]-x,dy=b[1]-y;
   function point(u){return [x+dx*u+bow*u*(1-u),y+dy*u-60*u*(1-u)]}
   c.save();
   c.globalAlpha=active?(dim?.53:1):.25;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx/2+bow/2,y+dy/2-30,...b);
   c.strokeStyle='#143c3cb3';c.lineWidth=6;c.stroke();
   c.strokeStyle=color;c.lineWidth=2.8;c.setLineDash([8,6]);c.stroke();c.setLineDash([]);
   // The tracer can retrace a cause. The arrowhead always shows the effect.
   const phase=(t*.45+.32)%1;
   if(active&&!dim)oval(c,color,...point(reverse?1-phase:phase),5);
   c.translate(...b);c.rotate(Math.atan2(dy+60,dx-bow));
   shape(c,'#123f3e','M4 0L-15 10L-12 0L-15 -10Z');
   shape(c,color,'M1 0L-13 7L-10 0L-13 -7Z');
   c.restore();
 }
 window.PaddyScene=canvas=>{
   const c=canvas.getContext('2d',{alpha:false});
   const sprite=layer(200,112,2,carp);
   let bg,plants,key='',skyKey='',w,d;
   return function draw(s,t,sample=false){
     const cw=canvas.clientWidth,ch=canvas.clientHeight;
     if(!cw||!ch)return;
     const ratio=min(devicePixelRatio||1,2);
     const next=[cw,ch,ratio,s.leaf,s.water,s.fish].join('/');
     if(key!==next){
       key=next;w=440*cw/ch;d=ch/440*ratio;
       canvas.width=Math.round(cw*ratio);canvas.height=Math.round(ch*ratio);
       c.setTransform(canvas.width/w,0,0,canvas.height/440,0,0);
       const back=[cw,ch,ratio,s.leaf,s.water].join('/');
       if(back!==skyKey){
         bg=layer(w,440,d,g=>landscape(g,w,s.leaf,s.water));skyKey=back;
       }
       plants=layer(w,440,d,g=>land(g,w,s.leaf,s.water,s.fish));
     }
     c.drawImage(bg,0,0,w,440);
     const wind=.018*sin(.97*t)+.006*sin(2.1*t);
     c.save();c.transform(1,0,wind,1,-wind*377,0);
     c.drawImage(plants,0,0,w,440);c.restore();
     const top=surface[s.water], x=w*(.5+.217*sin(t*.43)), y=(top+377)/2+sin(1.5*t)*s.water*1.6;
     const size=min(1,w/560);
     if(s.fish){
       oval(c,'#042d3b42',x,371,88*size,6);
       swim(c,x,y,size,t,sprite);
       for(let i=0;i<4;i++){
         const k=(t*.34+i*.25)%1;
         oval(c,'#d6fff9a6',x+(cos(.43*t)>=0?1:-1)*(78+5*sin(6*k))*size,y-(y-top)*k,1.3+k*2);
       }
     }
     if(s.water){
       for(let j=0;j<12;j++)oval(c,'#edffdfbd',w*(j+.5)/12+15*sin(j+t*1.4),top+3+3*cos(j+t),8+sin(t+j)*6,1);
     }
     // Shadows pass across the fish as well as the soil and water.
     for(const k of [.025,.27,.76,.99]){
       const drift=sin(t*.8+k*5)*14;
       c.save(); c.translate(w*k+drift,top);c.transform(1,0,.12,1,0,0);
       for(let j=-s.leaf;j<=s.leaf && s.leaf;j++){
         const dx=j*min(31,w*.037),h=385-top;
         shape(c,'#042f4633',`M${dx-10} 0q${dx*.2} ${h*.4} 4 ${h}h${16+3*s.leaf}q${dx*.19} ${-h*.6} -2 ${-h}Z`);
       }
       c.restore();
     }
     const target=[x,s.fish?y-size*32:y],source=[w*.27-232*wind,145],root=[w*.76,388],weedPos=[w*.59,s.fish?360:330];
     if(sample||s.route===0)trace(c,source,target,'#fff6a6',t,s.fish&&s.leaf>0,-112,s.reverse,sample&&s.highlight!==0);
     if(sample||s.route!==0){
       const start=[x+size*24,s.fish?y+size*27:y];
       const dim=sample&&s.highlight===0;
       if(s.route===1){
         trace(c,start,weedPos,'#dafe96',t,s.fish,32,s.reverse,dim);
         trace(c,weedPos,[w*.76,360],'#dafe96',t,s.fish,22,s.reverse,dim);
       }else trace(c,start,root,'#fff0ab',t,s.fish,44,s.reverse,dim);
     }
   };
 };
})();
