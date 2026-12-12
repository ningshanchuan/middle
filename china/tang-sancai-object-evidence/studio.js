/* Original teaching sculpture, inspired by Kyoto National Museum GK205.
   Build the surface once. Only the viewing angle and glaze switch change per frame. */
function camelStudio(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,failIfMajorPerformanceCaveat:true});
  if(!gl)return bakedStudio(canvas);
  const program=gl.createProgram();
  function shader(kind,source){
    const part=gl.createShader(kind);
    gl.shaderSource(part,source);
    gl.compileShader(part);
    gl.attachShader(program,part);
  }
  shader(gl.VERTEX_SHADER,`
    attribute vec3 position, normal;
    attribute vec4 pigment;
    uniform vec2 turn;
    uniform bool glazed;
    varying mediump vec3 color;
    vec3 rotate(vec3 p){
      float z=dot(p.xz,vec2(-turn.y,turn.x));
      return vec3(dot(p.xz,turn),.995*p.y+.1*z,.995*z-.1*p.y);
    }
    void main(){
      vec3 p=rotate(position);
      gl_Position=vec4(p.x,-p.y,-p.z,399.0);
      vec3 n=rotate(normal);
      float light=(.51+.54*max(0.,dot(n,vec3(-.5,-.73,.46)))+.12*n.x)*pigment.a;
      float edge=clamp(1.-n.z,0.,1.);
      float rim=edge*edge*(.6+.4*n.x);
      float shine=0.;
      if(glazed && n.z>0.){
        float a=pow(clamp(dot(n,vec3(-.34,-.39,.856)),0.,1.),8.);
        float b=pow(clamp(dot(n,vec3(.71,-.22,.669)),0.,1.),8.);
        shine=176.*pow(a,15.)+29.*a*a+119.*pow(b,13.)+16.*b;
      }
      color=((glazed ? pigment.rgb : vec3(206.,161.,121.))*light+
        shine*vec3(1.,1.,.96)+rim*vec3(83.,99.,95.)+vec3(0.,0.,8.))/255.;
    }`);
  shader(gl.FRAGMENT_SHADER,`
    precision mediump float;
    varying mediump vec3 color;
    void main(){ gl_FragColor=vec4(color,1.); }`);
  gl.linkProgram(program);
  let draw;
  function fallback(){
    // Keep the original canvas as the pointer and accessibility target.
    const layer=document.createElement('canvas');
    layer.width=layer.height=canvas.width;
    layer.className='baked';
    layer.setAttribute('aria-hidden','true');
    canvas.after(layer);
    canvas.style.opacity='0';
    return bakedStudio(layer);
  }
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return fallback();
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const {vertices,indices}=camelMesh();
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
  for(const [name,count,offset] of [['position',3,0],['normal',3,12],['pigment',4,24]]){
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,count,gl.FLOAT,false,40,offset);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  const turn=gl.getUniformLocation(program,'turn'),skin=gl.getUniformLocation(program,'glazed');
  draw=(degrees,glazed)=>{
    const theta=degrees*Math.PI/180;
    gl.uniform2f(turn,Math.cos(theta),Math.sin(theta));
    gl.uniform1i(skin,+glazed);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
  };
  let angle=24,finish=true;
  canvas.addEventListener('webglcontextlost',()=>{
    draw=fallback();draw(angle,finish);
  },{once:true});
  return (degrees,glazed)=>{
    angle=degrees;finish=glazed;
    draw(angle,finish);
  };
}

// The same model baked under the same lights every 3°. Blend adjacent views
// on software-only devices. No triangle rasterizer on the main thread.
function bakedStudio(canvas){
  const ctx=canvas.getContext('2d'),size=canvas.width/340;
  const sheets=[];
  let angle=24,finish=true;
  function sheet(glazed){
    const key=+glazed;
    if(!sheets[key]){
      const image=sheets[key]=new Image();
      image.onload=()=>{
        if(finish===glazed)draw(angle,finish);
        if(glazed)sheet(false);
      };
      image.src='tang-sancai-object-evidence/'+(glazed?'glaze':'clay')+'.webp';
    }
    return sheets[key];
  }
  function draw(degrees,glazed){
    angle=degrees;finish=glazed;
    const img=sheet(glazed);
    if(!img.complete||!img.naturalWidth)return;
    const f=(degrees+360)%360/3,n=Math.floor(f),mix=f-n;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    function tile(k,weight){
      ctx.globalAlpha=weight;
      ctx.drawImage(img,k%10*264,Math.floor(k/10)*320,264,320,38*size,10*size,264*size,320*size);
    }
    ctx.globalCompositeOperation='lighter';
    tile(n,1-mix);
    if(mix)tile((n+1)%120,mix);
  }
  return draw;
}

function camelMesh(){
  const step=6, W=102, H=138, D=48, plane=W*H, size=plane*D;
  const field=new Float32Array(size).fill(900), material=new Uint8Array(size);
  function clay(x,y,z,a,b,c,k=12,m=0,angle=0){
    const co=Math.cos(angle),si=Math.sin(angle),u=Math.abs(a*co)+Math.abs(b*si)+k+12,
          v=Math.abs(b*co)+Math.abs(a*si)+k+12, small=Math.min(a,b,c);
    for(let l=Math.max(0,Math.floor((z-c-k-12)/step)+24);l<D && (l-24)*step<=z+c+k+12;l++)
    for(let j=Math.max(0,Math.floor((y-v)/step));j<H && j*step<=y+v;j++)
    for(let i=Math.max(0,Math.floor((x-u)/step));i<W && i*step<=x+u;i++){
      const dx=i*step-x,dy=j*step-y,dz=(l-24)*step-z;
      const d=(Math.sqrt(((dx*co+dy*si)/a)**2+((dy*co-dx*si)/b)**2+(dz/c)**2)-1)*small;
      const n=l*plane+j*W+i, old=field[n], h=Math.max(0,k-Math.abs(d-old));
      field[n]=Math.min(d,old)-h*h/(4*k);
      if(d<old)material[n]=m;
    }
  }
  // Barrel, breast, haunch and the two leaning humps.
  clay(312,374,0,190,100,97);
  clay(193,368,0,93,85,83,32);
  clay(443,373,0,84,94,83,32);
  for(const [x,y,t] of [[251,277,.18],[406,285,-.18]]){
    clay(x,y,0,45,80,53,35,0,t);
    clay(x+110*t,y-52,0,37,34,48,20);
  }
  // Arched neck, combed mane, beard, lifted muzzle and lower jaw.
  clay(111,321,0,52,95,55,30,0,-.36);
  clay(120,229,0,48,107,45,27,0,.47);
  clay(174,157,0,40,84,39,26,0,.67);
  clay(73,294,0,19,85,26,12,1);
  clay(110,197,0,19,94,26,12,1,.59);
  clay(123,423,0,19,55,21,12,1,-.22);
  clay(206,176,0,11,61,14,12,1,.48);
  clay(196,106,0,52,44,40,14,0,.85);
  clay(162,68,0,53,21,27,10,0,.55);
  clay(128,48,0,19,14,23,6,1,.22);
  clay(151,98,0,45,12,19,7,1,.42);
  clay(115,81,0,14,8,18,5,1,.22);
  clay(169,111,0,26,14,24,7,0,.46);
  for(const s of [-1,1]){
    clay(221,88,32*s,15,28,13,6,1,.75);
    clay(168,67,28*s,14,9,9,5,0,.55);
    clay(166,69,36*s,9,6,5,1,2,.46);
    clay(124,44,20*s,6,5,4,1,2);
    // Split stance. Each leg bends at the knee or hock and ends in paired toes.
    for(const hind of [false,true]){
      const z=57*s, x=(hind?444:198)+s*32, bend=x+(hind?22:7),
            foot=bend+(hind?(s>0?-15:-88):(s>0?62:-36));
      clay(x,430,z,hind?47:49,hind?110:120,43,24,hind?0:1,-.12);
      clay((x+bend)/2,516,z,28,85,28,19,0,-(bend-x)/140);
      clay(bend,580,z,25,30,25,9);
      clay((foot+bend)/2,651,z,16,Math.hypot(foot-bend,148)/2,17,14,0,-Math.atan2(foot-bend,148));
      clay(foot,718,z,22,19,21,8);
      clay(foot-13,737,z,31,15,22,7,0,-.3);
      for(const t of [-1,1])clay(foot-32,742,z+t*12,18,10,10,5,1);
    }
  }
  clay(527,413,0,12,64,14,12,0,-.21);
  clay(536,484,0,13,42,16,6,1,.12);

  // Surface nets. One vertex at the average edge crossing of each active cell.
  const V=[],faces=[],ids=new Int32Array(size).fill(-1),stride=[1,W,plane];
  const corner=[0,1,W,W+1,plane,plane+1,plane+W,plane+W+1];
  for(let z=1;z<D-2;z++)for(let y=1;y<H-2;y++)for(let x=1;x<W-2;x++){
    const n=x+y*W+z*plane;
    let mask=0;
    for(let i=0;i<8;i++)if(field[n+corner[i]]<0)mask|=1<<i;
    if(!mask||mask===255)continue;
    let a=0,b=0,c=0,t=0,m=0,dist=Infinity;
    for(let i=0;i<8;i++){
      const j=n+corner[i],f=field[j];
      if(Math.abs(f)<dist){dist=Math.abs(f);m=material[j]}
      for(let k=0;k<3;k++){
        if(i&(1<<k))continue;
        const g=field[j+stride[k]];
        if((f<0)===(g<0))continue;
        const d=f/(f-g);
        a+=(i&1)+(k===0?d:0); b+=((i>>1)&1)+(k===1?d:0); c+=(i>>2)+(k===2?d:0); t++;
      }
    }
    const id=ids[n]=V.length;
    V.push({x:(x+a/t)*step,y:(y+b/t)*step,z:(z-24+c/t)*step,m,nx:0,ny:0,nz:0});
    for(let i=0;i<3;i++){
      if((field[n]<0)===(field[n+stride[i]]<0))continue;
      const A=stride[(i+1)%3], B=stride[(i+2)%3], p=ids[n-A],q=ids[n-A-B],r=ids[n-B];
      if(field[n]<0)faces.push(id,p,q,id,q,r);
      else faces.push(id,r,q,id,q,p);
    }
  }
  for(let i=0;i<faces.length;i+=3){
    const a=V[faces[i]],b=V[faces[i+1]],c=V[faces[i+2]];
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,X=c.x-a.x,Y=c.y-a.y,Z=c.z-a.z;
    for(const v of [a,b,c]){v.nx+=y*Z-z*Y;v.ny+=z*X-x*Z;v.nz+=x*Y-y*X}
  }
  const sin=Math.sin,cos=Math.cos,clamp=x=>Math.min(1,Math.max(0,x));
  for(const v of V){
    const {x,y,z,m}=v;
    const hair=m===1 && y<550;
    const w=sin(.6*x+z*.36+sin(.09*y))*(hair ? .09 : .014);
    v.nx+=w*Math.abs(v.nz); v.nz+=w*Math.abs(v.nx);
    const mag=Math.hypot(v.nx,v.ny,v.nz)||1;
    v.nx/=mag;v.ny/=mag;v.nz/=mag;
    const streak=sin(.21*x+.11*z+sin(y*.034))+.52*sin(.57*x+z*.21)+.32*sin(y*.23+x);
    const fleck=sin(x*13+y*6.2+z*4.2), amber=.87+.065*streak+.045*fleck+.066*sin(y*.04+x*.027);
    const cream=m===1?1:Math.max(
      y>175 && y<290 && x>199 ? clamp((261-y+streak*7)/22):0,
      x>375 && y>380 ? clamp((y-428+streak*21)/13)*clamp((562-y)/24):0,
      x<165 && y<355 ? clamp((137-x+streak*7)/37)*clamp((320-y+streak*10)/74):0);
    const tone=cream*.91+.05*fleck;
    v.r=amber*(191+tone*72);v.g=amber*(103+tone*134);v.b=amber*(21+tone*166);
    v.ao=1-.33*clamp((y-403)/86)*clamp((635-y)/100)*clamp((65-Math.abs(z))/46);
    if(m===1 && x>168 && y>300 && y<591){const f=clamp((y-425+streak*9)/13)*clamp((568-y+streak*9)/23);v.r=amber*(191+72*f);v.g=amber*(103+134*f);v.b=amber*(21+166*f)}
    if(m===2){v.r=46;v.g=27;v.b=14}
  }
  const vertices=new Float32Array(V.length*10);
  V.forEach((v,i)=>vertices.set([v.x-292,v.y-399,v.z,v.nx,v.ny,v.nz,v.r,v.g,v.b,v.ao],i*10));
  return {vertices,indices:Uint16Array.from(faces)};
}
