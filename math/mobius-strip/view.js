/* One shared WebGL renderer. Every other station keeps a drawn snapshot. */
const G=window.MobiusGeometry,S=window.MobiusState;
const DEFAULT_YAW=1.05,DEFAULT_PITCH=.55;
const stages=[...document.querySelectorAll('.mb-stage')].map(el=>({el,id:el.dataset.scene,yaw:DEFAULT_YAW,pitch:DEFAULT_PITCH,visible:0,dirty:true}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=null,THREE=null,renderer=null,scene=null,camera=null,band=null,actor=null,lastKey='',last=0,dirty=true,contextLost=false,frames=0;
const V={invalidate(){dirty=true;stages.forEach(s=>s.dirty=true);},home(id){const s=stages.find(x=>x.id===id);s.yaw=DEFAULT_YAW;s.pitch=DEFAULT_PITCH;s.dirty=true;dirty=true;}};
window.MobiusView=V;
const GOLD='#e9bc6c',PAPER='#e8cf9e',BACK='#529da7',EDGE='#fff2cb',CUT='#ec9774';
function spec(id){
 if(id==='make')return {n:S.make.n,make:S.make.progress,paint:S.make.paint,edge:S.make.edge};
 if(id==='cut')return {n:S.cut.n,cut:S.cut.kind,p:S.cut.progress,spread:Math.max(0,(S.cut.progress-.74)/.26)*S.cut.spread};
 return {n:id==='hero'?1:S.hand.n,hand:id==='hand'};
}
function materialColor(t,s,front=true){
 if(s.cut && s.p>=.74){const b=G.intervals(s.n,s.cut);return null;}
 const lap=t/G.TAU;
 if(s.paint && ((front&&lap<s.paint)||(!front&&s.n%2&&lap<s.paint-1)))return GOLD;
 return front?PAPER:BACK;
}
// A patch stores coordinates from the original surface, plus a transverse deformation after the cut.
function model(s){
 const patches=[],lines=[],N=160,M=4;
 const ranges=s.cut && s.p>=.74?G.intervals(s.n,s.cut):[{lo:-G.W,hi:G.W}];
 const pos=(t,v,i)=>s.make!==undefined?G.making(t,v,s.n,s.make):G.point(t,s.cut&&s.p>=.74?G.spread(v,i,s.n,s.cut,s.spread):v,s.n);
 ranges.forEach((b,k)=>{
   const component=s.cut?G.components(s.n,s.cut).findIndex(c=>c.intervals.includes(k)):0;
   for(let i=0;i<N;i++){const t=i/N*G.TAU,t1=(i+1)/N*G.TAU;
    for(let j=0;j<M;j++){const v=b.lo+(b.hi-b.lo)*j/M,v1=b.lo+(b.hi-b.lo)*(j+1)/M;
     const front=s.cut&&s.p>=.74?[PAPER,'#a7d3cd'][component%2]:materialColor(t,s,true);
     const back=s.cut&&s.p>=.74?['#d7a66b','#68a8a6'][component%2]:materialColor(t,s,false);
     patches.push({p:[pos(t,v,k),pos(t1,v,k),pos(t1,v1,k),pos(t,v1,k)],front,back});
    }
   }
   for(const v of [b.lo,b.hi]){const old=Math.abs(Math.abs(v)-G.W)<1e-7;lines.push({p:Array.from({length:N+1},(_,i)=>pos(i/N*G.TAU,v,k)),color:old?EDGE:CUT,width:old?1.4:2});}
 });
 // Tape crosses the short join. Front/back paper colors meet at this line.
 if(!s.cut && (s.make===undefined||s.make===1))lines.push({p:[G.point(0,-G.W,s.n),G.point(0,G.W,s.n)],color:'#d5e8e9',width:5});
 if(s.edge){const limit=(s.n%2?2:1)*G.TAU,count=Math.ceil(s.edge*110);lines.push({p:Array.from({length:count+1},(_,i)=>G.point(Math.min(s.edge*G.TAU,limit)*i/(count||1),G.W,s.n)),color:'#fff2a8',width:5});}
 if(s.cut && s.p<.74){const limit=G.TAU*(s.n%2&&s.cut==='third'?2:1),v=s.cut==='middle'?0:-G.W/3;
   const paths=s.n%2&&s.cut==='third'?[v,-v]:[v];
   for(const vv of paths)lines.push({p:Array.from({length:161},(_,i)=>G.point(G.TAU*i/160,vv,s.n)),color:'#f7d19d',width:1.6,dash:true});
   if(s.p>0)lines.push({p:Array.from({length:161},(_,i)=>G.point(limit*Math.min(1,s.p/.74)*i/160,v,s.n)),color:CUT,width:3});
 }
 return {patches,lines};
}
// Camera projection is shared by the software renderer and WebGL camera orbit.
function project(s,p,w,h){
 const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
 const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1]*cp-z*sp,depth=p[1]*sp+z*cp;
 const specNow=spec(s.id),flat=specNow.make!==undefined&&specNow.make<.4;
 const distance=flat?16:s.id==='cut'?10.4:8.6,k=Math.min(w,h)*1.28/(distance-depth);
 return [w/2+x*k,h*.52-y*k,depth];
}
const handPath=document.getElementById('handprint');
const handPoints=Array.from({length:120},(_,i)=>{const p=handPath.getPointAtLength(handPath.getTotalLength()*i/119);return [(p.x-8)*.012,(p.y-45)*.012];});
function handWorld(t,n,along,across){const tt=t+along/G.R,v=-across;return G.add(G.point(tt,v,n),G.mul(G.frame(tt,n,v).y,-.018));}
function carrier(id){
 if(id==='hero'||id==='hand'){const st=S[id],t=st.lap*G.TAU,n=id==='hero'?1:st.n;
   return {t,n,p:G.point(t,0,n),f:G.frame(t,n),kind:id==='hero'?'ant':'hand'};}
 if(id==='cut'&&S.cut.progress>0&&S.cut.progress<.74){const st=S.cut,t=st.progress/.74*G.TAU*(st.n%2&&st.kind==='third'?2:1),v=st.kind==='middle'?0:-G.W/3;
   return {t,n:st.n,p:G.point(t,v,st.n),f:G.frame(t,st.n,v),kind:'scissors'};}
 return null;
}
function drawFallback(st){
 const canvas=st.el.querySelector('.mb-fallback'),w=st.el.clientWidth,h=st.el.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
 const c=canvas.getContext('2d');if(!c)return;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 const pr=p=>project(st,p,w,h),items=[],m=model(spec(st.id));
 for(const patch of m.patches){const pts=patch.p.map(pr),a=pts[0],b=pts[1],d=pts[3],front=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])<0;
   items.push({z:pts.reduce((a,p)=>a+p[2],0)/4,draw(){c.globalAlpha=st.id==='hand'?.35:1;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=front?patch.front:patch.back;c.fill();c.strokeStyle=c.fillStyle;c.lineWidth=.45;c.stroke();c.globalAlpha=1;}});
 }
 for(const line of m.lines){for(let i=0;i<line.p.length-1;i++){if(line.dash&&i%6>2)continue;const a=pr(line.p[i]),b=pr(line.p[i+1]);items.push({z:(a[2]+b[2])/2+.005,draw(){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=line.width;c.strokeStyle=line.color;c.stroke();}});}}
 if(st.id==='hand'){const p=G.point(0,0,S.hand.n),pp=handPoints.map(([x,y])=>pr(handWorld(0,S.hand.n,y,x)));items.push({z:pr(p)[2]+.04,draw(){c.beginPath();pp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle='#97ded85a';c.fill();c.strokeStyle='#97ded884';c.stroke();}});}
 const a=carrier(st.id);
 if(a){const center=G.add(a.p,G.mul(a.f.y,-.055));
  const local=(x,y,z=0)=>G.add(center,G.add(G.mul(a.f.x,x),G.add(G.mul(a.f.z,z),G.mul(a.f.y,-y))));
  if(a.kind==='ant'){
   const path=(pts,width)=>{const pp=pts.map(p=>pr(local(...p)));items.push({z:pp.reduce((s,p)=>s+p[2],0)/pp.length+.01,draw(){c.beginPath();pp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle='#172529';c.lineWidth=width;c.stroke();}});};
   for(const side of [-1,1])for(const x of [-.13,0,.13])path([[x,.03,0],[x+.06,.06,side*.16],[x+.09,-.04,side*.25]],2);
   for(const [x,r] of [[-.22,.12],[0,.07],[.17,.09]]){const p=pr(local(x,.08)),q=pr(local(x+r,.08));items.push({z:p[2]+.04,draw(){c.fillStyle='#18282c';c.beginPath();c.arc(p[0],p[1],Math.max(3,Math.hypot(q[0]-p[0],q[1]-p[1])),0,G.TAU);c.fill();}});}
   path([[.2,.08,.04],[.32,.09,.12]],1.5);path([[.2,.08,-.04],[.32,.09,-.12]],1.5);
  } else if(a.kind==='hand'){
   const pp=handPoints.map(([x,y])=>pr(handWorld(a.t,a.n,y,x)));items.push({z:pr(center)[2]+.06,draw(){c.beginPath();pp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle='#ffcc8588';c.fill();c.strokeStyle='#ffdb9d';c.lineWidth=2;c.stroke();}});
  }else{const p=pr(center);items.push({z:p[2]+.1,draw(){c.save();c.translate(p[0],p[1]);c.strokeStyle='#fff0d7';c.lineWidth=3;c.beginPath();c.moveTo(-10,-9);c.lineTo(15,8);c.moveTo(-10,9);c.lineTo(15,-8);c.stroke();for(const y of [-12,12]){c.beginPath();c.arc(-14,y,6,0,G.TAU);c.stroke();}c.restore();}});}
 }
 items.sort((a,b)=>a.z-b.z);items.forEach(i=>i.draw());st.dirty=false;
}
function activate(){
 const old=active;active=stages.filter(s=>s.visible>0).sort((a,b)=>b.visible-a.visible)[0]||null;
 if(old!==active){if(old){drawFallback(old);old.el.querySelector('.mb-fallback').hidden=false;}
  if(active&&renderer&&!contextLost){drawFallback(active);active.el.querySelector('.mb-fallback').hidden=false;active.el.prepend(renderer.domElement);frames=0;}
  dirty=true;lastKey='';}
}
const observer=new IntersectionObserver(entries=>{for(const e of entries){const s=stages.find(x=>x.el===e.target);s.visible=e.isIntersecting?e.intersectionRatio:0;}activate();},{threshold:[0,.1,.25,.5,.75,1]});
for(const st of stages){
 observer.observe(st.el);new ResizeObserver(()=>{st.dirty=true;dirty=true;if(st!==active)drawFallback(st);}).observe(st.el);
 let drag=null;
 st.el.addEventListener('pointerdown',e=>{if(e.target.closest('button')||!e.isPrimary||e.button>0)return;drag={x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch,id:e.pointerId};st.el.setPointerCapture(e.pointerId);});
 st.el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;st.yaw=drag.yaw+(e.clientX-drag.x)*.008;st.pitch=Math.max(-1.4,Math.min(1.4,drag.pitch+(e.clientY-drag.y)*.006));st.dirty=true;dirty=true;});
 const cancel=()=>{if(drag){st.yaw=drag.yaw;st.pitch=drag.pitch;drag=null;st.dirty=true;dirty=true;}};
 st.el.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null;});
 st.el.addEventListener('pointercancel',cancel);
 st.el.addEventListener('lostpointercapture',cancel);
 st.el.addEventListener('keydown',e=>{const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'];if(!keys.includes(e.key))return;e.preventDefault();if(e.key==='Home')V.home(st.id);else if(e.key==='ArrowLeft')st.yaw-=.16;else if(e.key==='ArrowRight')st.yaw+=.16;else st.pitch=Math.max(-1.4,Math.min(1.4,st.pitch+(e.key==='ArrowUp'?-.12:.12)));st.dirty=true;dirty=true;});
 drawFallback(st);
}
function clearGroup(group){while(group.children.length){const o=group.children[0];group.remove(o);o.traverse(c=>{c.geometry?.dispose();if(Array.isArray(c.material))c.material.forEach(m=>m.dispose());else c.material?.dispose();});}}
function buildBand(s){
 clearGroup(band);const m=model(s),positions=[],colorsA=[],colorsB=[];
 for(const p of m.patches){const ca=new THREE.Color(p.front),cb=new THREE.Color(p.back);
  for(const i of [0,1,3,1,2,3]){positions.push(...p.p[i]);colorsA.push(ca.r,ca.g,ca.b);colorsB.push(cb.r,cb.g,cb.b);}}
 for(const [colors,side] of [[colorsA,THREE.FrontSide],[colorsB,THREE.BackSide]]){
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  // Finite paper grain generated once, reused by every material.
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,side,roughness:.88,metalness:0,bumpMap:paperTexture,bumpScale:.014,transparent:!!s.hand,opacity:s.hand?.38:1,depthWrite:!s.hand});band.add(new THREE.Mesh(geo,mat));
 }
 for(const line of m.lines){const geometry=new THREE.BufferGeometry().setFromPoints(line.p.map(p=>new THREE.Vector3(...p)));const material=line.dash?new THREE.LineDashedMaterial({color:line.color,dashSize:.10,gapSize:.08}):new THREE.LineBasicMaterial({color:line.color});const obj=new THREE.Line(geometry,material);obj.computeLineDistances();band.add(obj);}
 // A discrete starting marker, on both sides, gives a fixed reference after one lap.
 if(s.make===undefined&&!s.cut){const g=new THREE.SphereGeometry(.035,10,7),mat=new THREE.MeshBasicMaterial({color:'#df885d'});const p=G.point(0,.34,s.n);const dot=new THREE.Mesh(g,mat);dot.position.set(...p);band.add(dot);}
 if(s.hand){const ghost=new THREE.Mesh(handGeometry(),new THREE.MeshBasicMaterial({color:'#96e6db',side:THREE.DoubleSide,transparent:true,opacity:.28,depthWrite:false}));const f=G.frame(0,s.n);ghost.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.x),new THREE.Vector3(...G.mul(f.y,-1)),new THREE.Vector3(...G.mul(f.z,-1))));ghost.position.set(...G.add(G.point(0,0,s.n),G.mul(f.y,-.06)));conformHand(ghost.geometry,0,s.n);band.add(ghost);}
}
let paperTexture=null;
function sphere(parent,pos,scale,color){const o=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),new THREE.MeshStandardMaterial({color,roughness:.55}));o.position.set(...pos);o.scale.set(...scale);parent.add(o);return o;}
function segment(parent,a,b,r,color){const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),6),new THREE.MeshStandardMaterial({color,roughness:.6}));o.position.copy(av).add(bv).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(o);}
function handGeometry(){const shape=new THREE.Shape();handPoints.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();const geo=new THREE.ShapeGeometry(shape);geo.rotateZ(-Math.PI/2);geo.rotateX(-Math.PI/2);geo.userData.flat=geo.attributes.position.array.slice();return geo;}
function conformHand(geo,t,n){const f=G.frame(t,n),origin=G.add(G.point(t,0,n),G.mul(f.y,-.06)),flat=geo.userData.flat,pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){const d=G.sub(handWorld(t,n,flat[3*i],flat[3*i+2]),origin);pos.setXYZ(i,G.dot(d,f.x),-G.dot(d,f.y),-G.dot(d,f.z));}
 pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
}
function makeActor(kind){
 clearGroup(actor);actor.userData.kind=kind;
 if(kind==='ant'){
  const color='#23363b';sphere(actor,[-.22,.09,0],[.15,.11,.105],color);sphere(actor,[0,.075,0],[.085,.075,.065],color);sphere(actor,[.17,.09,0],[.10,.09,.085],color);
  for(const side of [-1,1]){for(const x of [-.13,0,.13]){const bend=[x+.04,.10,side*.15];segment(actor,[x,.05,0],bend,.012,color);segment(actor,bend,[x+.08,-.05,side*.25],.009,color);}segment(actor,[.21,.12,side*.04],[.34,.12,side*.13],.008,color);}
  sphere(actor,[.23,.13,.05],[.018,.018,.012],'#e1c98e');sphere(actor,[.23,.13,-.05],[.018,.018,.012],'#e1c98e');
 }else if(kind==='hand'){
  const geo=handGeometry();
  actor.add(new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:'#ffca7d',transparent:true,opacity:.65,side:THREE.DoubleSide,roughness:.45,depthWrite:false})));
 }else if(kind==='scissors'){
  for(const z of [-.1,.1]){const o=new THREE.Mesh(new THREE.TorusGeometry(.07,.014,8,20),new THREE.MeshStandardMaterial({color:'#e9e7dc',metalness:.6,roughness:.3}));o.rotation.x=Math.PI/2;o.position.set(-.16,.05,z);actor.add(o);segment(actor,[-.10,.05,z],[.22,.05,-z],.018,'#dde6e4');}
 }
}
function moveActor(id){const a=carrier(id);actor.visible=!!a;if(!a)return;if(actor.userData.kind!==a.kind)makeActor(a.kind);
 const f=a.f;const mat=new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.x),new THREE.Vector3(...G.mul(f.y,-1)),new THREE.Vector3(...G.mul(f.z,-1)));
 actor.quaternion.setFromRotationMatrix(mat);actor.position.set(...G.add(a.p,G.mul(f.y,-.06)));
 if(a.kind==='hand')conformHand(actor.children[0].geometry,a.t,a.n);
}
function render3d(st){
 const w=st.el.clientWidth,h=st.el.clientHeight;if(!w||!h)return;
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setSize(w,h,false);
 camera.aspect=w/h;const flat=st.id==='make'&&S.make.progress<.4;camera.fov=flat?48:39;camera.updateProjectionMatrix();
 const distance=flat?17:st.id==='cut'?11.8:9.0;
 // Invert the software camera rotations to obtain the world-space eye.
 camera.position.set(-distance*Math.cos(st.pitch)*Math.sin(st.yaw),distance*Math.sin(st.pitch),distance*Math.cos(st.pitch)*Math.cos(st.yaw));camera.lookAt(0,0,0);
 const sp=spec(st.id),key=JSON.stringify([st.id,sp.n,sp.make,sp.cut,sp.p===undefined?null:Math.round(sp.p*140),Math.round((sp.spread||0)*100),Math.round((sp.paint||0)*90),Math.round((sp.edge||0)*90)]);
 if(key!==lastKey){buildBand(sp);lastKey=key;}
 moveActor(st.id);renderer.render(scene,camera);
 // Keep the drawn picture until the 3D one has been on screen for two frames.
 if(frames<3){frames++;dirty=true;if(frames===3)st.el.querySelector('.mb-fallback').hidden=true;}
}
function tick(now){
 const dt=Math.min(.055,(now-last)/1000||0);last=now;
 if(active&&!document.hidden){const changed=window.MobiusTick(active.id,dt);const anim=active.id==='hero'&&!reduced.matches&&S.hero.run;
  if(anim){active.yaw+=dt*.045;active.dirty=true;}
  if(changed||dirty||active.dirty){if(renderer&&!contextLost)render3d(active);else drawFallback(active);dirty=!!renderer&&!contextLost&&frames<3;active.dirty=false;}}
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
addEventListener('labtheme',V.invalidate);
// The fallback is already functional if imports or GPU context creation fail.
try{
 THREE=await import('./three.module.js');
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.domElement.setAttribute('aria-hidden','true');
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();contextLost=true;if(active)active.el.querySelector('.mb-fallback').hidden=false;dirty=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{contextLost=false;lastKey='';frames=0;dirty=true;});
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(39,1,.1,60);band=new THREE.Group();actor=new THREE.Group();scene.add(band,actor);
 scene.add(new THREE.HemisphereLight('#fff2d7','#344d5e',2.3));
 const key=new THREE.DirectionalLight('#fff4df',3);key.position.set(-3,7,5);scene.add(key);const rim=new THREE.DirectionalLight('#a0e5eb',1.4);rim.position.set(4,2,-5);scene.add(rim);
 const texture=document.createElement('canvas');texture.width=texture.height=128;const tx=texture.getContext('2d');const data=tx.createImageData(128,128);let seed=42;
 for(let i=0;i<data.data.length;i+=4){seed=(seed*1664525+1013904223)>>>0;const v=178+(seed%60);data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}tx.putImageData(data,0,0);paperTexture=new THREE.CanvasTexture(texture);paperTexture.wrapS=paperTexture.wrapT=THREE.RepeatWrapping;paperTexture.repeat.set(5,2);
 if(active)active.el.prepend(renderer.domElement);dirty=true;
}catch(e){renderer?.dispose();renderer=null;console.info('Möbius: drawn surface fallback active.',e.message);V.invalidate();}
