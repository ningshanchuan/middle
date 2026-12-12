// Both the journal and the painted scene use this clock, in seconds.
const flightTime=Object.freeze({glide:3.7,touch:7.2,later:9.9});
// The sky, hills, water and foreground grasses are painted once per scene or resize.
function marshView(canvas) {
  const c=canvas.getContext('2d'), backdrop=document.createElement('canvas'), reeds=document.createElement('canvas');
  let w,h=500,density,season,seed;
  const tau=2*Math.PI, clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>v*v*(3-2*v);
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  function ellipse(g,x,y,a,b,color,angle=0){
    g.beginPath();g.ellipse(x,y,a,b,angle,0,tau);g.fillStyle=color;g.fill();
  }
  function path(g,shape,fill,stroke,width=1){
    const p=new Path2D(shape);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function layer(el){
    el.width=canvas.width;el.height=canvas.height;
    const g=el.getContext('2d');
    g.scale(density,density);g.lineCap='round';g.lineJoin='round';
    return g;
  }
  const palettes=[
    ['#819bb4','#edb894','#f6d99a','#ca9874','#476479','#ad7760'],
    ['#68a7b9','#f9c397','#ffedbb','#ffcc94','#387988','#be976a'],
    ['#7ab9c0','#ffcea0','#fff2c6','#f1c791','#448b90','#ad935a'],
    ['#82b9ce','#c5e2db','#f9ebbb','#a1cfc0','#408689','#709155']
  ];
  function paint(){
    const g=layer(backdrop), f=layer(reeds), colors=palettes[season], sx=w*.69;
    seed=673;
    const sky=g.createLinearGradient(0,0,0,500);
    [0,.36,.56,.62,1].forEach((n,i)=>sky.addColorStop(n,colors[i]));
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    const glow=g.createRadialGradient(sx,181,38,sx,181,202);
    glow.addColorStop(0,'#fff1bfbb');glow.addColorStop(1,'#ffdb9700');
    g.fillStyle=glow;g.fillRect(0,0,w,305);
    ellipse(g,sx,181,55,55,'#fff7d8');
    for(let i=0;i<68;i++){
      const x=rand()*w,y=20+rand()*203;
      ellipse(g,x,y,18+rand()*120,.5+rand()*2.5,'#fff3e337',-.026);
    }
    // Layered ridges and their softened reflections.
    for(let j=0;j<3;j++){
      const coast=new Path2D();coast.moveTo(0,308);
      for(let x=0;x<=w+3;x+=3){
        const y=235+23*j+Math.sin(x*.011+j*6)*13+Math.sin(x*.024+2*j)*6+rand()*3;
        coast.lineTo(x,y);
      }
      coast.lineTo(w,308);coast.closePath();
      g.fillStyle=['#8d828560','#586e759c','#275059'][j];g.fill(coast);
      g.save();g.translate(0,308);g.scale(1,-.62);g.translate(0,-308);g.globalAlpha=.21;g.fill(coast);g.restore();
    }
    for(let i=0;i<155;i++){
      const x=rand()*w, y=298+rand()*8, s=(.12+rand()*.88)*(Math.abs(x/w-.6)*1.7+.1);
      g.save();g.translate(x,y);g.scale(s,s);
      path(g,'M0 0L-1 -19L-17 -18L-8 -28L-14 -27L-6 -37L-10 -35L-4 -48L-6 -46L0 -66L7 -45L4 -47L11 -34L6 -37L15 -26L9 -28L18 -18L2 -19L1 0Z','#254653');
      g.restore();
    }
    for(let i=0;i<680;i++){
      const x=rand()*w,y=306+rand()*194;
      ellipse(g,x,y,2+rand()*36,.3+rand()*.8,rand()>.5?'#1e53622b':'#ffeed943');
    }
    for(let i=0;i<180;i++){
      ellipse(g,sx+(rand()-.5)*(70+i*.6),310+rand()*188,1+rand()*18,.4+rand()*1.6,'#fff4c199');
    }
    // Uneven banks and cattails frame a clear stretch of water.
    for(const side of [0,1]){
      f.save();if(side){f.translate(w,0);f.scale(-1,1)}
      const bank=w*(side?.24:.31);
      for(let i=0;i<125;i++){
        const x=rand()*bank, y=512-(1-x/bank)*rand()*85;
        const len=(1-x/bank)*rand()*(side?224:162)+18, bend=rand()*78-35;
        f.save();f.translate(x,y);f.rotate(bend/180);
        path(f,'M-2 0 Q-4 '+(-len*.5)+' 7 '+(-len)+' Q1 '+(-len*.52)+' 3 0Z',i%4===0?colors[5]:i%3?'#163e45':'#2b5553');
        if(i%8===0&&len>83){
          ellipse(f,6,-len+16,4.6,21,'#492f2a',.08);
          ellipse(f,8,-len+13,1.6,15,'#da945b',.08);
        }
        f.restore();
      }
      path(f,'M0 460 Q'+bank*.4+' 485 '+bank+' 500H0Z','#13333e');f.restore();
    }
    if(season===3){
      // A red-winged blackbird balances above the May reeds.
      f.save();f.translate(w*.16,290);
      path(f,'M-12 214 Q-6 62 1 10',null,'#405b3c',4);
      path(f,'M-6 101 Q17 41 64 40 Q30 51 -6 118Z','#536f48');
      path(f,'M-7 124 Q-38 57 -63 53 Q-29 63 -6 154Z','#819342');
      ellipse(f,1,10,5,23,'#593530');
      path(f,'M-1 -28 L-7 -13 M9 -26 L3 -13',null,'#17343a',2);
      path(f,'M-24 -36 L-48 -17 L-43 -13 L-14 -25 Q9 -13 17 -38 L20 -50 L36 -54 L21 -57 Q14 -72 1 -57Z','#152935');
      ellipse(f,0,-40,17,6,'#294252',-.45);
      ellipse(f,6,-44,8,5,'#ffd66a',-.25);ellipse(f,6,-46,8,4,'#e84a2d',-.25);
      ellipse(f,13,-56,1.5,1.5,'#fff6d6');f.restore();
    }
    if(season===2){
      // Six 10 × 10 blocks, then four rows of ten and a pair.
      const step=Math.min(w/44,12), x0=w/2-step*18;
      g.fillStyle='#fff6dddf';g.beginPath();g.roundRect(x0-step*1.5,72,step*39,319,20);g.fill();
      for(let i=0;i<642;i++){
        const b=Math.floor(i/100), n=i%100;
        const x=x0+((b<6?(b%3)*13:13)+n%10)*step;
        const y=92+(b<6?Math.floor(b/3)*12:24)*10.1+Math.floor(n/10)*10.1;
        g.strokeStyle=b===6?'#a13e27':'#164852';g.lineWidth=2.4;g.beginPath();
        g.moveTo(x-step*.28,y);g.lineTo(x,y+2);g.lineTo(x+step*.28,y);g.stroke();
      }
    }
  }
  // Side profile in local coordinates. Wings lift at the shoulder and bend at the wrist.
  const back='#122e39',white='#fff1cf';
  const body=new Path2D('M-44 -6 Q-16 -17 11 -11 Q25 -8 19 2 Q15 12 -12 10 Q-32 8 -44 -6Z');
  const bib=new Path2D('M-38 0 Q-8 12 14 -4 L20 -5 Q23 11 -8 11 Q-30 8 -38 0Z');
  const tail=new Path2D('M-49 -8 L-24 -5 L-25 4 L-41 0Z');
  const head=new Path2D('M-6 -1 Q-6 -8 3 -7 Q9 -7 10 -2 L19 0 L18 3 L8 3 Q5 7 -4 5Z');
  const cheek=new Path2D('M-4 -1 Q1 -4 6 1 L3 4 L-3 4Z');
  function bird(x,y,size,lift,land,flip,reflect=false,feet=0){
    c.save();c.translate(x,y);c.scale(size*flip,size*(reflect?-.46:1));
    function fill(shape,color){c.fillStyle=color;c.fill(shape)}
    function wing(side){
      const length=1-land, v=length*(lift*(side>0?53:41)-11), dx=side>0?0:17*length;
      c.beginPath();c.moveTo(8,-6);
      c.quadraticCurveTo(8+dx,v*.65,-6+dx,v*.8);
      c.lineTo(-47+dx,v-4);
      for(let k=0;k<5;k++){
        c.lineTo(-41+dx+k*3,v-1+k*1.6);c.lineTo(-48+dx+k*4,v+1+k*1.6);
      }
      c.quadraticCurveTo(-19,v*.56,-23,-3);c.closePath();c.fillStyle=side>0?'#233945':'#475260';c.fill();
    }
    if(land<.88)wing(-1);
    fill(tail,white);fill(body,'#785c4c');fill(bib,white);
    // Feet drop just before touchdown and tuck away on the water.
    if(feet>0){
      for(let i=0;i<2;i++){
        c.beginPath();c.moveTo(-6+i*8,7);c.lineTo(-3+i*9,7+11*feet);c.lineTo(3+i*9,7+12*feet);c.strokeStyle=back;c.lineWidth=2.8;c.stroke();
      }
    }
    const nx=46-29*land, ny=-12-32*land;
    c.beginPath();c.moveTo(13,-5);c.bezierCurveTo(21,-9,nx-8,ny+6,nx,ny);c.lineWidth=8;c.strokeStyle=back;c.stroke();
    c.save();c.translate(nx,ny);fill(head,back);fill(cheek,white);ellipse(c,4,-3,1,1,'#fbc985');c.restore();
    if(land<.88)wing(1);
    else {
      ellipse(c,-13,-4,22,7,'#413e3d',-.05);
      for(let k=0;k<4;k++)ellipse(c,-25+k*7,-6,5,1.1,'#aa8968',-.25);
    }
    c.restore();
  }
  const travel=p=>1-Math.pow(1-p,1.34),descent=p=>.22*p+.78*p*p;
  function draw(month,t,lens){
    const nextW=Math.round(h*canvas.clientWidth/Math.max(1,canvas.clientHeight));
    const scale=Math.min(2,canvas.clientHeight*devicePixelRatio/h);
    if(!nextW)return;
    if(nextW!==w||month!==season||scale!==density){
      season=month;w=nextW;density=scale;
      canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);paint();
    }
    c.setTransform(density,0,0,density,0,0);c.drawImage(backdrop,0,0,w,h);
    if(month===1||month===0){
      const nov=month===0;
      if(lens===1){
        c.save();c.setLineDash([6,9]);c.lineCap='round';
        c.beginPath();
        if(nov){c.moveTo(40,130);c.lineTo(w-26,130)}
        else for(let j=0;j<=60;j++){
          const p=j/60;
          c.lineTo(-45+(w*.71+45)*travel(p),107+309*descent(p));
        }
        c.lineWidth=3;c.strokeStyle='#204858bf';c.stroke();c.restore();
      }
      if(nov){
        for(let j=0;j<9;j++)bird(w*(.21+j*.075),104+Math.abs(4-j)*13,.37,.8*Math.cos(j*2),0,-1);
      } else {
        const birds=[];
        for(let i=0;i<11;i++){
          // Later arrivals dissolve into view across the far water as days pass.
          const later=i>=4, a=later?t-flightTime.later-(i-4)*.18:t-i*.43;
          if(a<0)continue;
          const duration=later ? .85 : flightTime.touch, since=a-duration;
          const p=clamp(a/duration), fold=ease(clamp((since+.43)/.86));
          const feet=ease(clamp(1+since/.94))*(1-ease(clamp(since/.36)));
          const base=w*[.71,.552,.403,.262,.65,.498,.35,.216,.755,.57,.405][i];
          const water=[416,386,413,388,362,351,365,351,325,317,324][i];
          const x=base-(later?55:base+45)*(1-travel(p))+Math.max(0,since)*4;
          const s=(.45+.65*p)*(1-Math.floor(i/4)*.225)*(i%2?.87:1);
          const entry=later?water-90:[107,153,98,69][i];
          const y=entry+(water-entry)*descent(p)-s*(10+9*feet);
          birds.push({x,y,s,fold,feet,water,a,i,since,later});
        }
        for(const b of birds.reverse()){
          const {x,y,s,fold,feet,water,a,i,since,later}=b;
          if(later)c.globalAlpha=ease(clamp(a/.5));
          if(since>=0){
            ellipse(c,x,water,s*(48+5*Math.sin(t*4+i)),3.6*s,'#eff6d48a');
            c.globalAlpha=.34;bird(x,water+6*s,s,0,1,1,true);c.globalAlpha=1;
            const age=clamp(since/1.2);
            if(age<1){
              c.beginPath();c.ellipse(x,water,(14+age*73)*s,(2+age*8)*s,0,0,tau);
              c.strokeStyle='rgba(255,250,217,'+(1-age)+')';c.lineWidth=2;c.stroke();
              for(let j=0;j<7;j++)ellipse(c,x+s*(j-3)*age*20,water-s*Math.sin(age*Math.PI)*(12+j%3*10),2*(1-age),3*(1-age),white);
            }
          }
          const glide=later?1:ease(clamp((a-flightTime.glide+.65)/.65));
          const beat=.9*Math.sin(a*9+i*.86)*(1-glide)-.44*glide;
          bird(x,y,s,beat,fold,1,false,feet);c.globalAlpha=1;
          if(lens===0&&(i===0||i===4)&&since>=0){
            c.save();c.strokeStyle='#fff9c6';c.lineWidth=3;
            for(let k=0;k<3;k++){
              c.beginPath();c.arc(x+(67-29*fold)*s,y-(12+32*fold)*s,(6+k*8+(since*10)%8)*s,-.76,.57);
              c.lineWidth=6;c.strokeStyle='#184755b0';c.stroke();c.lineWidth=3;c.strokeStyle='#fff9c6';c.stroke();
            }c.restore();
          }
        }
      }
    }
    c.drawImage(reeds,0,0,w,h);
  }
  return draw;
}
