// A fictional 100 km² lake. Build the shore, water and flow field once.
// Rank just the water pixels so an area of n km² always lights n% of them.
function paintLake(canvas, thumbs) {
  const W=canvas.width,H=canvas.height;
  const surface=document.createElement('canvas');
  surface.width=W;surface.height=H;
  const g=surface.getContext('2d',{willReadFrequently:true});
  const display=canvas.getContext('2d');
  let seed=77;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const {sin,cos,hypot,atan2}=Math;
  const path=s=>new Path2D(s);
  function stroke(p,c,w) {g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
  function fill(p,c) {g.fillStyle=c;g.fill(p)}
  function grad(x,y,a,b,...colors){
    const l=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));return l;
  }
  const lake=path('M127 238 Q133 204 206 166 T266 115 Q252 89 280 86 Q301 77 343 116 C355 132 376 119 394 82 Q424 19 491 54 Q532 70 491 119 Q461 153 529 140 C596 119 605 74 676 87 Q731 93 702 144 Q693 164 659 179 Q614 206 670 219 C740 233 810 167 853 224 Q873 259 817 289 Q745 327 761 339 Q786 356 857 332 Q922 315 881 376 Q861 408 791 430 Q770 438 767 463 C748 529 670 518 625 555 Q581 592 500 591 Q383 609 306 569 C258 534 233 551 210 508 Q197 481 166 474 C122 470 86 415 77 360 Q67 331 103 286 Z M554 379 Q585 367 617 337 Q632 334 639 365 Q651 381 616 396 Q552 426 554 379 Z M668 294 Q680 270 703 270 Q710 291 676 303 Z M380 213 Q394 191 415 199 Q408 222 383 222 Z');
  // Work with the same nonzero winding throughout, except for the island holes.
  fill(new Path2D('M0 0H960V660H0Z'),grad(0,40,680,700,'#719d88','#c4cd94','#789776'));
  const hills=new Path2D();
  for(let y=-60;y<780;y+=32) {
    hills.moveTo(-10,y);
    for(let x=-10;x<980;x+=5)hills.lineTo(x,y+24*sin(x*.016+y*.022)+11*sin(.025*x-.013*y)-x*.04);
  }
  stroke(hills,'#d8dc9f55',22);stroke(hills,'#47776265',1.6);
  // One small, seamless stipple tile for the surrounding hills.
  const tile=document.createElement('canvas');
  tile.width=192;tile.height=165;
  const dots=tile.getContext('2d');
  for(let k=0;k<4;k++){
    dots.beginPath();
    for(let j=0;j<43;j++){
      const x=rand()*tile.width,y=rand()*tile.height,r=rand()*5+1;
      for(const dx of [0,x<r?tile.width:-tile.width]){
        for(const dy of [0,y<r?tile.height:-tile.height]){
          if(x+dx<-r||x+dx>tile.width+r||y+dy<-r||y+dy>tile.height+r)continue;
          dots.moveTo(x+dx+r,y+dy);dots.arc(x+dx,y+dy,r,0,Math.PI*2);
        }
      }
    }
    dots.fillStyle=['#2e645d66','#224e4855','#dbde8d66','#4e836d77'][k];dots.fill();
  }
  g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,W,H);
  const rivers=path('M-20 113 C89 98 46 202 160 211 M-20 150 Q53 165 62 137 M802 -6 C778 131 891 80 802 233 M970 492 C869 541 916 370 791 416 M48 686 C33 591 190 632 171 452 M204 665 Q137 623 161 562');
  stroke(rivers,'#f4e5b4',14);stroke(rivers,'#498f98',9);
  g.lineJoin='round';
  stroke(lake,'#2769564d',49);stroke(lake,'#547957',26);stroke(lake,'#f8e6bd',12);
  // An alpha mask is sampled once, independently of the painted scenery.
  const mask=document.createElement('canvas');
  mask.width=W;mask.height=H;
  const m=mask.getContext('2d');m.fill(lake,'evenodd');
  const water=m.getImageData(0,0,W,H).data;
  g.fillStyle=grad(120,160,688,540,'#10768a','#104469','#073451','#11667a');
  g.fill(lake,'evenodd');
  g.save();g.clip(lake,'evenodd');
  for (const [w,c] of [[52,'#38c1b222'],[26,'#56efe331'],[10,'#8bebce66']])stroke(lake,c,w);
  g.restore();
  const base=g.getImageData(0,0,W,H), ink=base.data;
  const shades=new Uint8ClampedArray(ink.length);
  const buckets=Array.from({length:4096},()=>[]);
  // Warp coordinates into eddies. Fine filaments and broad ribbons share the same currents.
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
  for(let y=0,p=0;y<H;y++)for(let x=0;x<W;x++,p++){
    const j=p*4;
    const noise=(rand()-.5)*13;
    if(water[j+3]<128) {for(let k=j;k<j+3;k++)ink[k]+=noise;continue}
    const dx=x-360,dy=y-356;
    const d=hypot(dx,dy);
    const a=atan2(dy,dx)+3.6*Math.exp(-d*d/24500);
    const u=360+cos(a)*d,v=356+sin(a)*d;
    const w=v+.31*u-420+50*sin(u*.009+v*.004)+17*sin(u*.024+v*.012);
    const z=w+7*sin(.16*w+.025*u)+3*sin(.32*w-.024*u)+1.5*sin(u*.09+w*.54);
    const strands=sin(z*.63)+.65*sin(z*1.21+u*.009)+.4*sin(z*2.2+.006*u);
    const score=Math.abs(z)+.00046*(u-393)**2+12*sin(w*.087+.009*u)+4*strands+noise;
    buckets[clamp(Math.floor((score+35)*6),0,4095)].push(p);
    const glow=noise*.58+strands*2+4*sin(w*.06)+3*sin(y*.45+x*.019);
    ink[j]+=glow*.55;ink[j+1]+=glow;ink[j+2]+=glow;
    const f=clamp(.5+.23*strands+.19*sin(z*.097+u*.013)+noise*.017,0,1);
    shades[j]=46+184*f;shades[j+1]=157+91*f;shades[j+2]=104+16*f;shades[j+3]=255;
  }
  // Bake only the 16 × 12 tiles that actually change at each percent.
  // A tile usually has just a few states, even though the lake has 101.
  const tw=16,th=12,cols=W/tw, tiles=cols*H/th;
  const changes=Array.from({length:101},()=>new Map());
  const count=buckets.reduce((n,b)=>n+b.length,0);
  let level=1,n=0,frames=tiles;
  for(const bucket of buckets)for(const p of bucket){
    if(++n>Math.round(level*count/100))level++;
    const id=Math.floor(p/W/th)*cols+Math.floor(p%W/tw);
    if(!changes[level].has(id)){changes[level].set(id,[]);frames++}
    changes[level].get(id).push(p);
  }
  const atlas=document.createElement('canvas');
  atlas.width=2048;atlas.height=th*Math.ceil(frames*tw/atlas.width);
  const ac=atlas.getContext('2d',{willReadFrequently:true});
  const sheet=ac.createImageData(atlas.width,atlas.height);
  const target=new Uint32Array(sheet.data.buffer);
  const pixels=new Uint32Array(ink.buffer),green=new Uint32Array(shades.buffer);
  const offsets=[];
  let index=0;
  function bake(id){
    const origin=Math.floor(id/cols)*th*W+(id%cols)*tw;
    const pos=Math.floor(index*tw/atlas.width)*th*atlas.width+index*tw%atlas.width;
    for(let row=0;row<th;row++){
      const src=origin+row*W;
      target.set(pixels.subarray(src,src+tw),pos+row*atlas.width);
    }
    return index++;
  }
  offsets[0]=Uint32Array.from({length:tiles},(_,id)=>bake(id));
  for(let v=1;v<=100;v++){
    offsets[v]=offsets[v-1].slice();
    for(const [id,points] of changes[v]){
      for(const p of points)pixels[p]=green[p];
      offsets[v][id]=bake(id);
    }
  }
  ac.putImageData(sheet,0,0);
  g.putImageData(base,0,0);
  // The sail is a landmark on the large map. No per-frame texture generation.
  const sails=path('M487 472 Q478 494 454 509 L487 509Z M492 480 L492 509 L513 509Z M454 512 L519 512 Q510 524 469 522Z');
  const jib=path('M492 480 L492 509 L513 509Z');
  const wakes=path('M467 520Q445 518 413 526 M473 524Q444 524 432 535 M514 522q-8 7 -36 8');
  const previous=[];
  let last=100;
  function adjust(value){
    if(last===value)return;
    const before=offsets[last],after=offsets[value];
    for(let id=0;id<tiles;id++){
      const t=after[id];
      if(t===before[id])continue;
      g.drawImage(atlas,t*tw%atlas.width,Math.floor(t*tw/atlas.width)*th,tw,th,
        (id%cols)*tw,Math.floor(id/cols)*th,tw,th);
    }
    last=value;
  }
  return (areas,selected)=>{
    if(last===areas[selected]&&areas.every((v,i)=>v===previous[i]))return;
    function miniature(i){
      if(areas[i]===previous[i])return;
      const c=thumbs[i];c.getContext('2d').drawImage(surface,0,0,c.width,c.height);
      previous[i]=areas[i];
    }
    areas.forEach((v,i)=>{if(i!==selected&&previous[i]!==v){adjust(v);miniature(i)}});
    adjust(areas[selected]);miniature(selected);
    display.drawImage(surface,0,0);
    display.strokeStyle='#ffffffaa';display.lineWidth=2;display.stroke(wakes);
    display.strokeStyle='#13354dbb';display.lineWidth=3;display.stroke(sails);
    display.fillStyle='#fff9e6';display.fill(sails);
    display.fillStyle='#ed9752';display.fill(jib);
  };
}
