(() => {
  const {by,put,say,clamp,clock,fit,reduced,clips}=Waves;
  const cv=by('rtCv'), L=by('rtL'), D=by('rtD');
  const W=160,H=90,height=60*H/W;
  const off=document.createElement('canvas');
  off.width=W;off.height=H;
  const oc=off.getContext('2d'), image=oc.createImageData(W,H);
  const sin=new Float32Array(W*H),cos=new Float32Array(W*H);
  const notes={
    two:['Whole wavelengths reinforce. Odd half wavelengths weaken. Increase separation to see more bands.','相差整数个波长时加强。相差奇数个半波长时减弱。拉开波源，条纹会变多。'],
    one:['One source sends rings outward. Neighbouring bright rings are one wavelength apart.','单个波源向外发出环形波。相邻亮环相距一个波长。'],
    slit:['Diffraction is spreading at a gap. Narrow the slit to one wavelength or less. A wider gap gives a straighter beam.','波穿过缝隙后散开，叫衍射。把缝缩到一个波长以内。缝越宽，波束越直。']
  };
  const kinds=[['Constructive','相长'],['Destructive','相消'],['In between','介于两者之间'],['Diffracted','衍射波'],['Incoming','入射波'],['One source','单波源']];
  clips.push(...Object.values(notes),...kinds);
  let mode='two',paused=reduced,phase=0,dirty=true,px=36,py=0,sources=[];
  const wake=clock([cv],()=>!paused,draw);
  function refresh(){
    for(const b of document.querySelectorAll('#rtModes [data-m]')){
      b.classList.toggle('on',b.dataset.m===mode);b.setAttribute('aria-pressed',b.dataset.m===mode);
    }
    by('rtDwrap').hidden=mode==='one';by('bands').hidden=mode!=='two';
    put('rtPlay',paused?say('Play','播放'):say('Pause','暂停'));
    put('rtDlab',mode==='slit'?say('Gap width','缝宽'):say('Source separation','波源间距'));
    put('rtLv',(+L.value).toFixed(1)+' cm');put('rtDv',(+D.value).toFixed(1)+' cm');
    put('rtNote',say(...notes[mode]));
    cv.ariaLabel=say('Ripple tank probe. Use arrow keys.','波纹槽探针。用方向键移动。');
    read();wake();
  }
  function change(){dirty=true;refresh()}
  for(const b of document.querySelectorAll('#rtModes [data-m]'))b.onclick=()=>{mode=b.dataset.m;change()};
  by('rtPlay').onclick=()=>{paused=!paused;refresh()};
  L.oninput=D.oninput=change;
  function pin(x,y){
    px=clamp(x,0,60);py=clamp(y,-height/2,height/2);
    read();wake();
  }
  cv.onclick=e=>{
    const b=cv.getBoundingClientRect();
    pin(60*(e.clientX-b.left)/b.width,height*((e.clientY-b.top)/b.height-.5));
  };
  cv.onkeydown=e=>{
    const move={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(move){e.preventDefault();const step=e.shiftKey?1:.25;pin(px+step*move[0],py+step*move[1]);}
    if(e.key==='Home'){e.preventDefault();pin(36,0);}
  };
  by('construct').onclick=()=>pin(36,0);
  by('destruct').onclick=()=>{
    // On the perpendicular through both sources the difference is twice the offset.
    pin(6,-L.value/4);
  };
  function read(){
    const d=+D.value, l=+L.value;
    by('destruct').disabled=d<l/2;
    if(mode==='two'){
      const a=Math.hypot(px-6,py+d/2), b=Math.hypot(px-6,py-d/2);
      const diff=Math.abs(a-b),n=diff/l, delta=Math.abs(n-Math.round(n));
      put('paths','r₁ = '+a.toFixed(2)+' cm · r₂ = '+b.toFixed(2)+' cm');
      put('rtPd','Δr = '+diff.toFixed(2)+' cm ≈ '+n.toFixed(2)+' λ');
      put('rtKind',say(...kinds[delta<.05?0:delta>.45?1:2]));
    }else{
      const r=Math.hypot(px-(mode==='one'?6:18),py);
      put('paths','r = '+r.toFixed(2)+' cm');
      put('rtPd','r ≈ '+(r/l).toFixed(2)+' λ');
      put('rtKind',say(...kinds[mode==='one'?5:px>18?3:4]));
    }
  }
  // Cache coefficients of sin(kr−ωt) for the current physical geometry.
  function rebuild(){
    const d=+D.value,l=+L.value,k=Math.PI*2/l,slit=mode==='slit';
    sources=slit?Array.from({length:9},(_,j)=>[18,(j/8-.5)*d]):
      mode==='one'?[[6,0]]:[[6,-d/2],[6,d/2]];
    for(let i=0;i<W*H;i++){
      const x=(i%W+.5)*60/W,y=(Math.floor(i/W)+.5)*60/W-height/2;
      let a=0,b=0;
      if(slit&&x<=18){a=.85*Math.sin(k*x);b=.85*Math.cos(k*x);}
      else for(let j=0;j<sources.length;j++){
        const dx=x-sources[j][0],dy=y-sources[j][1],r=Math.sqrt(dx*dx+dy*dy);
        const gain=slit?1.9/9/Math.sqrt(1+dx/(3*l)):.75/Math.sqrt(1+r/(2*l));
        const angle=k*(slit?r+18:r);
        a+=gain*Math.sin(angle);b+=gain*Math.cos(angle);
      }
      sin[i]=a;cos[i]=b;
    }
    dirty=false;
  }
  function draw(dt){
    const box=fit(cv); if(!box)return;
    if(dirty)rebuild();
    if(!paused)phase=(phase+dt*1.8*Math.PI)%(2*Math.PI);
    const {c,w,h}=box, data=image.data, a=Math.cos(phase),b=Math.sin(phase);
    for(let i=0;i<W*H;i++){
      const v=clamp(sin[i]*a-cos[i]*b,-1,1),j=4*i;
      data[j]=27+(v>0?188:22)*v;data[j+1]=120+112*v;data[j+2]=162+(v>0?93:114)*v;data[j+3]=255;
    }
    oc.putImageData(image,0,0);c.drawImage(off,0,0,w,h);
    const X=x=>x*w/60,Y=y=>h/2+y*h/height;
    if(mode==='slit'){
      c.fillStyle='#ffe6a3';
      c.fillRect(X(18)-3,0,6,Y(-D.value/2));c.fillRect(X(18)-3,Y(D.value/2),6,h);
    }else{
      for(const [x,y] of sources){
        c.beginPath();c.moveTo(X(x),Y(y));c.lineTo(X(px),Y(py));
        c.strokeStyle='#fff';c.setLineDash([5,4]);c.lineWidth=2;c.stroke();c.setLineDash([]);
        c.beginPath();c.arc(X(x),Y(y),5,0,7);c.fillStyle='#ffe07b';c.fill();c.strokeStyle='#172b4a';c.stroke();
      }
    }
    c.save();c.translate(X(px),Y(py));c.beginPath();c.arc(0,0,10,0,7);
    c.moveTo(-15,0);c.lineTo(15,0);c.moveTo(0,-15);c.lineTo(0,15);
    c.lineWidth=4;c.strokeStyle='#132438';c.stroke();c.lineWidth=2;c.strokeStyle='white';c.stroke();c.restore();
  }
  Lab.onLang(refresh);
})();
