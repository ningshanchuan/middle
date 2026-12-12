/* The captions and the drawing use the same times, even when scrubbing backwards. */
function glassState(percent,mode){
  const t=percent/100, water=mode==='water';
  const stage=t<.09?0:water?(t<.34?1:4):t<.47?1:t<.97?2:3;
  return {t:Math.min(t,.97),mode,stage};
}

function makeGlass(canvas) {
  const ctx = canvas.getContext('2d');
  const clamp = x => Math.min(1, Math.max(0, x));
  function smooth(a,b,x) {
    const k = clamp((x-a)/(b-a));
    return k*k*(3-2*k);
  }
  const palettes = [
    ['#5ad6ff','#0791e4',[6,65,176],[123,246,255]],
    ['#ffce61','#e08b18',[112,32,12],[255,181,86]],
    ['#d1f6ff','#91cfe8']
  ];
  // Build soft, folded floc textures once. No pixel work in the animation loop.
  let seed = 742;
  const random = () => (seed = seed*16807%2147483647)/2147483647;
  const grid = Float32Array.from({length:65536},random);
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y);
    const a=smooth(0,1,x-i), b=smooth(0,1,y-j), k=i+j*256;
    return (1-b)*((1-a)*grid[k&65535]+a*grid[(k+1)&65535]) +
      b*((1-a)*grid[(k+256)&65535]+a*grid[(k+257)&65535]);
  }
  function puff(n) {
    const size=160, colors=palettes.slice(0,2).map(() => {
      const sheet=document.createElement('canvas');
      sheet.width=sheet.height=size;
      const c=sheet.getContext('2d');
      return {sheet,c,pixels:c.createImageData(size,size)};
    });
    for(let j=0;j<size;j++) for(let i=0;i<size;i++) {
      const x=i/80-1, y=j/80-1, r=Math.hypot(x,y);
      if(r>=1) continue;
      const a=x*3+13*n, b=y*3;
      const u=a+1.7*noise(a,b)+.38*noise(a*3,b*3);
      const v=b+1.8*noise(a,b+6)+.35*noise(a*4,b*4);
      const fold=noise(u,v)*.54+noise(u*2,v*2)*.24+noise(u*5,v*5)*.14+noise(u*11,v*11)*.08;
      const depth=.68-r+.78*(fold-.5);
      const light=clamp(.25+fold*.72-.27*y-.16*x+.22*Math.sin(depth*11)+.06*random());
      const alpha=clamp(smooth(-.16,.16,depth)*(.64+.33*fold)+.09*smooth(1,.65,r))*smooth(1,.86,r);
      for(let k=0;k<2;k++){
        const data=colors[k].pixels.data, p=(j*size+i)*4;
        for(let z=0;z<3;z++) data[p+z]=palettes[k][2][z]*(1-light)+palettes[k][3][z]*light;
        data[p+3]=255*alpha;
      }
    }
    return colors.map(({sheet,c,pixels})=>{ c.putImageData(pixels,0,0); return sheet; });
  }
  const clouds=[puff(1),puff(2),puff(3)];
  // Only two copies of a scrolling tile pass under the liquid clip.
  const flecks=['#9ceaff','#ffd18f'].map(color=>{
    const tile=document.createElement('canvas');
    tile.width=128;tile.height=256;
    const c=tile.getContext('2d');
    c.fillStyle=color;
    for(let i=0;i<32;i++){
      const w=1+random();
      c.beginPath();c.ellipse(3+122*random(),4+248*random(),w,1.7*w,0,0,Math.PI*2);c.fill();
    }
    return tile;
  });
  function grad(x1,y1,x2,y2,...stops) {
    const g=ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
    return g;
  }
  function oval(x,y,w,h,fill,stroke) {
    ctx.beginPath(); ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function tube(x,top,w,h,index,base,{t,stage}) {
    ctx.save();ctx.translate(x,top);
    const r=w/2, lip=w*.084, col=palettes[index], rx=r-3;
    const entering=smooth(.09,.34,t), contact=stage!==0;
    const surface=h*(.44-.215*entering);
    const reaction=base && index!==2 && contact;
    const bloom=smooth(.09,.4,t), settle=smooth(.47,.97,t);
    const tint=index===2 ? .19 : reaction ? .70*(1-bloom) : .70-.35*entering;
    const bottom=h-4;
    function outline(y,radius,floor) {
      ctx.beginPath();ctx.moveTo(-radius,y);
      ctx.lineTo(-radius,floor-radius);
      ctx.arc(0,floor-radius,radius,Math.PI,0,true);
      ctx.lineTo(radius,y);
      ctx.bezierCurveTo(.53*radius,y+lip*1.35,-.53*radius,y+lip*1.35,-radius,y);
      ctx.closePath();
    }
    oval(0,h+5,w*.74,lip,'#00091a60');
    oval(0,h+3,r,lip*.65,'#a9eeff22');
    ctx.lineWidth=1.2;
    outline(0,r,h);
    ctx.fillStyle=grad(-r,0,r,0,'#a7def067','#abc9ed0e','#16345522','#9ce7ff22','#c9efff77');
    ctx.fill();ctx.strokeStyle='#c3efffba';ctx.stroke();
    outline(surface,rx,bottom);
    ctx.fillStyle=grad(0,surface,0,bottom,'#d0f7ff54','#81d9ff45','#51bada8a');ctx.fill();
    ctx.save();ctx.globalAlpha=tint;
    ctx.fillStyle=grad(0,surface,0,bottom,col[0],col[1]);ctx.fill();ctx.restore();
    // Keep the backlit guides visible through tinted liquids. Only the flocs obscure them.
    for(let j=0;j<5;j++) {
      const y=h*(.49+j*.072);
      ctx.fillStyle='#10263f55';ctx.fillRect(-r*1.22,y+1.3,2.44*r,1.1);
      ctx.fillStyle='#e5f7ffc2';ctx.fillRect(-r*1.22,y,2.44*r,1.4);
    }
    ctx.save();ctx.clip();
    if(reaction){
      const start=h*.44, bed=bottom-w*.21;
      for(let k=0;k<14;k++) {
        const side=k%2?1:-1, f=k/14;
        const spread=smooth(.09+f*.135,.31+f*.11,t);
        const sink=smooth(.43+f*.21,.83+f*.14,t);
        if(!spread && k>0) continue;
        const cx=w*(side*(.09+.28*f)+.13*Math.sin(k*1.9+t*10)*(1-sink))*(.3+.7*spread);
        const fall=(surface+(.06+.81*(1-f))*(bottom-surface));
        const cy=(1-sink)*(start+(fall-start)*spread)+sink*(bed-w*(.08*Math.sin(k*2)+.14*f));
        const width=w*(.22+.6*spread)*(1-.15*f);
        const height=(.13*h+.26*h*spread)*(1-sink)+w*.41*sink;
        ctx.globalAlpha=.90;
        ctx.drawImage(clouds[(k+index)%3][index],cx-width/2,cy-height/2,width,height);
      }
      if(settle<1){
        ctx.globalAlpha=bloom*(1-settle)*.8;
        const depth=bottom-surface, offset=t*.5*depth;
        ctx.drawImage(flecks[index],-r,surface+offset,w,depth);
        ctx.drawImage(flecks[index],-r,surface+offset-depth,w,depth);
      }
    }
    ctx.restore();
    oval(0,surface,rx,lip,index===2||reaction&&bloom>.65?'#b5ebff6e':col[0]+'9c','#d6faffb3');
    if(t<.30) {
      const drop=w*.076;
      const head=t<.09?(-h*.11+(surface+h*.11)*(t/.09)**2):surface;
      ctx.fillStyle=grad(-drop,0,drop,0,'#c0f6ff99','#f0fcffcf','#9fe5ff77');
      if(t>=.09) ctx.fillRect(-drop*.55,-h*.11,drop*1.1,head+h*.11);
      oval(0,head,drop,drop*1.4,ctx.fillStyle,'#e0f7ff');
      if(contact) oval(0,surface,rx*(.3+.55*((t*22)%1)),lip*.74,null,'#fff9');
    }
    // Pipette, rolled rim and two specular highlights.
    ctx.beginPath();ctx.moveTo(-w*.12,-top);ctx.lineTo(-w*.12,-h*.185);ctx.lineTo(-w*.05,-h*.11);
    ctx.lineTo(w*.05,-h*.11);ctx.lineTo(w*.12,-h*.185);ctx.lineTo(w*.12,-top);
    ctx.fillStyle=grad(-w*.12,0,w*.12,0,'#7bc3dd99','#def7ffe5','#548bb67a','#aadcf7');
    ctx.fill();ctx.strokeStyle='#bdefffc9';ctx.stroke();
    outline(0,r-1,h-1);
    ctx.fillStyle=grad(-r,0,r,0,'#173c6166','#fff2','#fff0','#fff0','#fff0','#031c432e','#fff3');ctx.fill();
    oval(0,0,r+2,lip,'#9cd8e729','#d6f9ff');
    oval(0,1,r-2,lip*.65,null,'#deffff70');
    ctx.lineWidth=Math.max(1.5,w*.04);ctx.lineCap='round';
    ctx.strokeStyle=grad(0,0,0,h,'#fff9','#ffffff1c','#fff6');
    ctx.beginPath();ctx.moveTo(-r*.81,lip*1.6);ctx.lineTo(-r*.81,h-r);ctx.stroke();
    ctx.lineWidth=1.3;ctx.strokeStyle='#ecffffa6';
    ctx.beginPath();ctx.arc(0,h-r,r*.88,.78,2.15);ctx.stroke();
    ctx.restore();
  }
  return state=>{
    const {mode}=state;
    const width=canvas.clientWidth, height=canvas.clientHeight;
    if(!width||!height)return;
    const dpr=Math.min(devicePixelRatio||1,2);
    const w=Math.round(width*dpr), h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const step=width/3, paired=mode==='both', size=Math.min((paired ? .35 : .58)*step,height*.376);
    for(let i=0;i<3;i++){
      const x=step*(i+.5), y=height*.183;
      if(paired) tube(x-.22*step,y,size,height*.753,i,false,state);
      tube(x+(paired ? .22*step : 0),y,size,height*.753,i,mode!=='water',state);
    }
  };
}
