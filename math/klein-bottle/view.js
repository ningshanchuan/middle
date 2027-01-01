/* One low-cost renderer. All stations retain a sorted, software-drawn view until three visible frames. */
const G=window.KleinGeometry,S=window.KleinState,T=G.T;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let THREE=null,renderer=null,scene=null,camera=null,group=null,actor=null,trail=null,active=null,key='',lost=false,frames=0,last=0,dirty=true;
const stages=[...document.querySelectorAll('.kb-stage')].map(el=>({el,id:el.dataset.scene,yaw:el.dataset.scene==='sheet'?.3:-.38,pitch:el.dataset.scene==='sheet'?.28:.12,visible:0,dirty:true,cache:null}));
const view=window.KleinView={invalidate(){dirty=true;stages.forEach(s=>s.dirty=true);},home(id){const st=stages.find(s=>s.id===id);st.yaw=id==='sheet'?.3:id==='map'&&S.world==='mobius'?.5:-.38;st.pitch=id==='sheet'?(band(st)?.5:.28):id==='map'?{mobius:.72,torus:.5,klein:.12}[S.world]:.12;dirty=st.dirty=true;}};
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,t)=>a.map(x=>x*t),unit=a=>mul(a,1/(Math.hypot(...a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const center=[0,.15,0];
 // Whole-bottle scenes sit closer and look at the bottle's middle; the sheet and the cut need more room.
 const near=st=>st.id==='hero'||st.id==='four'||(st.id==='map'&&window.KleinState.world==='klein'),strip=st=>st.id==='map'&&window.KleinState.world==='mobius',band=st=>st.id==='sheet'&&(S.sheet.kind==='ring'||S.sheet.kind==='mobius'),far=st=>band(st)?G.mix([st.el.clientWidth<500?12.8:10.8],[6.5],G.smooth(S.sheet.p))[0]:strip(st)?8:near(st)?8.6:10.8,mid=st=>strip(st)||band(st)?0:near(st)?.55:center[1];
function surface(id,u,v,index=0){if(id==='sheet')return G.making(u,v,S.sheet.kind,S.sheet.p);if(id==='map')return G.map(v,u,S.world);if(id==='cut')return G.half(u*T,v*T,index,S.cut.gap);return G.point(u*T,v*T);}
function specKey(id){if(id==='sheet')return `sheet/${S.sheet.kind}/${Math.round(S.sheet.p*160)}`;if(id==='cut')return `cut/${Math.round(S.cut.gap*120)}/${S.cut.half}`;if(id==='four')return `four/${Math.round(S.four*100)}`;if(id==='map')return `map/${S.world}`;return 'hero';}
function makeModel(id,N=100,M=36){
 const patches=[],lines=[],intervals=id==='cut'?[[0,.5],[.5,1]]:[[0,1]],glass=id==='hero'||id==='map'||id==='four';
 intervals.forEach(([lo,hi],index)=>{
  const sample=(u,v)=>surface(id,u,v,index);
  const n=id==='sheet'?64:N,m=id==='sheet'?28:Math.ceil(M*(hi-lo));
  const pts=[],uv=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=i/n,v=lo+(hi-lo)*j/m;pts.push(sample(u,v));uv.push([u,v]);}
  const idx=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=(i+1)*(m+1)+j;idx.push(a,b,a+1,b,b+1,a+1);}
  patches.push({pts,uv,idx,index,front:id==='sheet'?'#81b8b4':index?'#c4b597':'#72b9ba',back:id==='sheet'?'#e0b87f':index?'#79afbb':'#c7a877',glass});
  function lineUV(arr,color,width=1,opacity=.5){lines.push({pts:arr.map(([u,v])=>sample(u,v)),color,width,opacity});}
  if(id==='sheet'){
   for(let i=0;i<=8;i++)lineUV(Array.from({length:65},(_,k)=>[k/64,i/8]),'#315d61',1,.5);
   for(let i=0;i<=12;i++)lineUV(Array.from({length:33},(_,k)=>[i/12,k/32]),'#315d61',1,.5);
   const all=S.sheet.kind==='torus'||S.sheet.kind==='klein',flip=S.sheet.kind==='mobius'||S.sheet.kind==='klein';
   for(const u of [0,1]){lineUV(Array.from({length:65},(_,i)=>[u,i/64]),'#ffd092',2,1);for(const v of [.25,.7]){const d=u===1&&flip?-1:1;lineUV([[u,v],[u,v+d*.07],[u+.04*(u===0?1:-1),v+d*.045]],'#fff2c7',2,1);}}
   for(const v of [0,1]){lineUV(Array.from({length:65},(_,i)=>[i/64,v]),all?'#50dfd4':'#c0cfcd',2,.9);if(all)for(const u of [.3,.7])lineUV([[u,v],[u+.07,v],[u+.045,v+(v===0?.04:-.04)]],'#50dfd4',2,1);}
  }else if(id==='cut'){
   for(const v of [lo,hi])lineUV(Array.from({length:201},(_,i)=>[i/200,v]),'#e4ceab',1,.7);
  }else if(id==='map'&&S.world==='mobius'){
   for(let i=0;i<8;i++)lineUV(Array.from({length:41},(_,j)=>[i/8,j/40]),i?'#80d2d3':'#e2b15c',1,i?.5:1);
   for(let i=1;i<8;i++)lineUV(Array.from({length:161},(_,j)=>[j/160,i/8]),'#80d2d3',1,.5);
   for(const v of [0,1]){lineUV(Array.from({length:161},(_,i)=>[i/160,v]),'#a8607c',3,1);lines.at(-1).tube=.026;}
  }else{
   // Subtle welded rim lines reveal the glass profile without transmission rendering.
   for(const u of [0,G.crossing[1]/T])for(const du of [-.0018,.0018])lineUV(Array.from({length:121},(_,j)=>[G.clamp(u+du),j/120]),'#c0e4e4',1,.5);
   for(const v of [.04,.48,.52,.96])lineUV(Array.from({length:161},(_,i)=>[i/160,v]),'#a8cfd3',1,.14);
   if(id==='map'){
    for(let i=0;i<8;i++){lineUV(Array.from({length:121},(_,j)=>[j/120,i/8]),'#80d2d3',1,.45);lineUV(Array.from({length:81},(_,j)=>[i/8,j/80]),'#80d2d3',1,.45);}
   }
  }
 });
 if(id==='cut'&&S.cut.gap<.03){lines.push({pts:[[-2.8,-3.1,0],[2.8,-3.1,0],[2.8,3.1,0],[-2.8,3.1,0],[-2.8,-3.1,0]],color:'#d1dfe8',opacity:.35,width:1});}
 return {patches,lines};
}
function project(st,p,w,h){
 const x=p[0]-center[0],y=p[1]-mid(st),z=p[2]-center[2],cy=Math.cos(st.yaw),sy=Math.sin(st.yaw),cp=Math.cos(st.pitch),sp=Math.sin(st.pitch);
 const xx=x*cy+z*sy,zz=-x*sy+z*cy,yy=y*cp-zz*sp,depth=y*sp+zz*cp,dist=far(st);
 const scale=h/(2*Math.tan(Math.PI/10))/(dist-depth);
 return [w/2+xx*scale,h*.5-yy*scale,depth];
}
function pathAt(id,t){if(id==='hero')return G.walk(t);if(id==='cut')return G.halfWalk(t,S.cut.gap,S.cut.half);return G.map(S.ship.x,S.ship.y,S.world);}
function travellerFrame(id,t){
 const cycle=Math.floor(t),u=(t%1)*T,v=id==='cut'?Math.PI/2+(S.cut.half||0)*Math.PI:cycle%2?Math.PI-.72:.72;
 const a=G.point(Math.max(0,u-.0001),v),b=G.point(Math.min(T,u+.0001),v),du=unit(sub(b,a));
 const dv=sub(G.point(u,v+.0001),G.point(u,v-.0001)),normal=mul(unit(cross(du,dv)),cycle%2?-1:1);
 return {du,normal};
}
function pathLines(id){
 const out=[];
 const samples=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1)));
 if(id==='hero')out.push({pts:samples(Math.max(2,Math.ceil(S.hero.lap*160)),f=>pathAt(id,S.hero.lap*f)),color:'#ffda82',opacity:.9,width:2});
 if(id==='cut'){
  if(S.cut.edge>0)out.push({pts:samples(Math.max(2,Math.ceil(S.cut.edge*260)),f=>G.edge(S.cut.edge*f,S.cut.gap,S.cut.half)),color:'#ffda82',opacity:1,width:3});
  if(S.cut.path>0)out.push({pts:samples(Math.max(2,Math.ceil(S.cut.path*160)),f=>G.halfWalk(S.cut.path*f,S.cut.gap,S.cut.half)),color:'#f4b290',opacity:1,width:2});
 }
 if(id==='map'&&S.world==='mobius')for(const [a,b,side] of window.KleinLit())out.push({pts:samples(Math.max(3,Math.ceil((b-a)*160)),f=>G.map(side,a+(b-a)*f,'mobius')),color:'#ff9dbb',opacity:1,width:4,tube:.045});
 return out;
}
function drawFallback(st){
 const cEl=st.el.querySelector('.kb-fallback'),w=st.el.clientWidth,h=st.el.clientHeight,d=Math.min(devicePixelRatio||1,1.25);if(!w||!h)return;
 if(cEl.width!==Math.round(w*d)||cEl.height!==Math.round(h*d)){cEl.width=Math.round(w*d);cEl.height=Math.round(h*d);}
 const c=cEl.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);const k=specKey(st.id);
 if(st.cache?.key!==k)st.cache={key:k,m:makeModel(st.id,54,20)};
 const m=st.cache.m,items=[];const pr=p=>project(st,p,w,h);
 const baseKey=`${k}/${w}/${h}/${st.yaw}/${st.pitch}`;
 if(st.baseKey!==baseKey){
 for(const patch of m.patches){const pp=patch.pts.map(pr);for(let i=0;i<patch.idx.length;i+=3){const a=pp[patch.idx[i]],b=pp[patch.idx[i+1]],q=pp[patch.idx[i+2]],u=patch.uv[patch.idx[i]][0];
  items.push({z:(a[2]+b[2]+q[2])/3,draw(){const face=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(q[0],q[1]);c.closePath();
   if(patch.glass){c.globalAlpha=.11;c.fillStyle=st.id==='four'&&S.four>.01?(u>.5?'#e8ad70':'#6fcacb'):'#9bcfd3';}else {c.globalAlpha=st.id==='cut'&&S.cut.gap>.1&&patch.index!==(S.cut.half||0)?.25:.96;c.fillStyle=face>0?patch.front:patch.back;}c.fill();c.globalAlpha=1;}});
 }}
 for(const line of m.lines){const pp=line.pts.map(pr);items.push({z:pp.reduce((s,p)=>s+p[2],0)/pp.length+.01,draw(){c.strokeStyle=line.color;c.lineWidth=line.width;c.globalAlpha=line.opacity;c.beginPath();pp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.globalAlpha=1;}});}
 items.sort((a,b)=>a.z-b.z);items.forEach(i=>i.draw());
 if(!st.base)st.base=document.createElement('canvas');st.base.width=cEl.width;st.base.height=cEl.height;st.base.getContext('2d').drawImage(cEl,0,0);st.baseKey=baseKey;
 }else c.drawImage(st.base,0,0,w,h);
 for(const line of pathLines(st.id)){const pp=line.pts.map(pr);c.strokeStyle=line.color;c.lineWidth=line.width;c.beginPath();pp.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();}
 if(['hero','map','cut'].includes(st.id)){const t=st.id==='hero'?S.hero.lap:S.cut.path,base=pathAt(st.id,t),p=pr(st.id==='map'?base:add(base,mul(travellerFrame(st.id,t).normal,.065)));const glow=c.createRadialGradient(p[0],p[1],1,p[0],p[1],20);glow.addColorStop(0,'#fff1a8');glow.addColorStop(.22,'#ffdf82c0');glow.addColorStop(1,'#ffcf6900');c.fillStyle=glow;c.fillRect(p[0]-20,p[1]-20,40,40);c.fillStyle='#fff4be';c.beginPath();c.arc(p[0],p[1],4,0,T);c.fill();}
 if(st.id==='four')overlayFour(st,c,w,h);
 st.el.querySelector('.kb-drawing')?.remove();st.dirty=false;
}
function overlayFour(st,c,w,h){
 const a=project(st,G.point(G.crossing[0],0),w,h),b=project(st,G.point(G.crossing[1],Math.PI),w,h);a[0]-=24;b[0]+=24;c.font='bold 19px system-ui';c.textAlign='center';for(const [p,s] of [[a,'○'],[b,'+']]){c.fillStyle='#10242e';c.beginPath();c.arc(p[0],p[1],13,0,T);c.fill();c.fillStyle=s==='○'?'#94e0da':'#f2c38d';c.fillText(s,p[0],p[1]+6);}
}
function activate(){const old=active;active=stages.filter(s=>s.visible>0).sort((a,b)=>b.visible-a.visible)[0]||null;if(old!==active){if(old){drawFallback(old);old.el.querySelector('.kb-fallback').hidden=false;}if(active&&renderer&&!lost){active.el.querySelector('.kb-fallback').hidden=false;active.el.prepend(renderer.domElement);frames=0;}key='';dirty=true;}}
const observer=new IntersectionObserver(entries=>{for(const e of entries){const st=stages.find(s=>s.el===e.target);st.visible=e.isIntersecting?e.intersectionRatio:0;}activate();},{threshold:[0,.1,.3,.6,1]});
for(const st of stages){
 observer.observe(st.el);new ResizeObserver(()=>{st.dirty=true;dirty=true;if(st!==active)drawFallback(st);}).observe(st.el);
 let drag=null;
 st.el.addEventListener('pointerdown',e=>{if(e.target.closest('button')||!e.isPrimary||e.button>0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:st.yaw,pitch:st.pitch};try{st.el.setPointerCapture(e.pointerId);}catch{}});
 st.el.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;st.yaw=drag.yaw+(e.clientX-drag.x)*.009;st.pitch=Math.max(-1.3,Math.min(1.3,drag.pitch+(e.clientY-drag.y)*.007));st.dirty=dirty=true;});
 st.el.addEventListener('pointerup',()=>drag=null);const cancel=()=>{if(drag){st.yaw=drag.yaw;st.pitch=drag.pitch;drag=null;st.dirty=dirty=true;}};st.el.addEventListener('pointercancel',cancel);st.el.addEventListener('lostpointercapture',cancel);
 st.el.addEventListener('keydown',e=>{if(!e.key.startsWith('Arrow')&&e.key!=='Home')return;e.preventDefault();if(e.key==='Home')view.home(st.id);else if(e.key==='ArrowLeft')st.yaw-=.16;else if(e.key==='ArrowRight')st.yaw+=.16;else st.pitch=Math.max(-1.3,Math.min(1.3,st.pitch+(e.key==='ArrowUp'?-.13:.13)));st.dirty=dirty=true;});drawFallback(st);
}
let gameVisible=false;new IntersectionObserver(es=>{gameVisible=es[0].isIntersecting;if(!gameVisible)S.held=null;}).observe(document.getElementById('world'));
function dispose(g){while(g.children.length){const o=g.children.pop();o.parent=null;o.traverse(c=>{c.geometry?.dispose();c.userData.texture?.dispose();if(Array.isArray(c.material))c.material.forEach(m=>m.dispose());else c.material?.dispose();});}}
function lineObject(pts,color,opacity=1,solid=false){return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p))),new THREE.LineBasicMaterial({color,transparent:opacity<1,opacity,depthTest:solid,depthWrite:false}));}
function roadObject(l,solid=false){if(!l.tube)return lineObject(l.pts,l.color,l.opacity??1,solid);const curve=new THREE.CatmullRomCurve3(l.pts.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(curve,l.pts.length,l.tube,6,false),new THREE.MeshBasicMaterial({color:l.color}));}
function glassMaterial(side,id){
 return new THREE.ShaderMaterial({side,transparent:true,depthWrite:false,uniforms:{lift:{value:id==='four'?S.four:0}},vertexShader:`varying vec3 n; varying vec3 eye; varying vec2 coord; void main(){coord=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform float lift;varying vec3 n;varying vec3 eye;varying vec2 coord;void main(){vec3 nn=normalize(n);vec3 vv=normalize(eye);float rim=pow(1.-abs(dot(nn,vv)),2.7);float soft=pow(abs(dot(nn,normalize(vec3(-.45,.7,1.)))),15.);float strip=pow(abs(dot(nn,normalize(vec3(.8,.15,.5)))),35.);vec3 base=mix(vec3(.28,.66,.70),vec3(.86,.53,.26),lift*smoothstep(.49,.53,coord.x));vec3 col=base+vec3(.58,.64,.64)*(soft*.45+rim*.52)+vec3(.7)*strip*.6;gl_FragColor=vec4(col,.07+rim*.35+soft*.08+strip*.15);}`});
}
function build(st){
 dispose(group);const model=makeModel(st.id);group.userData.model=model;
 for(const patch of model.patches){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(patch.pts.flat(),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(patch.uv.flat(),2));g.setIndex(patch.idx);g.computeVertexNormals();
  if(patch.glass){for(const [side,order] of [[THREE.BackSide,0],[THREE.FrontSide,1]]){const mesh=new THREE.Mesh(g,glassMaterial(side,st.id));mesh.renderOrder=order;group.add(mesh);}}
  else {const ghost=st.id==='cut'&&S.cut.gap>.1&&patch.index!==(S.cut.half||0);for(const [color,side] of [[patch.front,THREE.FrontSide],[patch.back,THREE.BackSide]])group.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,side,roughness:.7,metalness:.05,transparent:ghost,opacity:ghost?.25:1,depthWrite:!ghost,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4})));}
 }
 for(const line of model.lines)group.add(roadObject(line,band(st)));
 if(st.id==='four'){
  for(const [u,v,symbol,offset] of [[G.crossing[0],0,'○',-.4],[G.crossing[1],Math.PI,'+',.4]]){const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#122c37';ctx.beginPath();ctx.arc(32,32,29,0,T);ctx.fill();ctx.fillStyle='#ffdd9c';ctx.font='bold 48px sans-serif';ctx.textAlign='center';ctx.fillText(symbol,32,49);const texture=new THREE.CanvasTexture(c),sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false}));const at=G.point(u,v),label=add(at,[offset,.15,.03]);sprite.position.set(...label);group.add(lineObject([at,label],'#d6dcc6',.75));sprite.scale.set(.35,.35,.35);sprite.renderOrder=6;sprite.userData.texture=texture;group.add(sprite);}
 }
}
let glowTexture=null;
function setupActor(){
 actor=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.052,10,8),new THREE.MeshBasicMaterial({color:'#fff1a5',depthTest:false}));body.scale.set(.8,1.4,.8);actor.add(body);
 const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:'#ffe199',transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));glow.scale.set(.5,.5,.5);actor.add(glow);
 for(const side of [-1,1]){const wing=new THREE.Mesh(new THREE.SphereGeometry(.05,8,5),new THREE.MeshBasicMaterial({color:'#cee8db',transparent:true,opacity:.7,depthTest:false}));wing.position.set(side*.06,.03,0);wing.scale.set(1.2,.5,.3);actor.add(wing);}
 actor.renderOrder=10;scene.add(actor);trail=new THREE.Group();scene.add(trail);
}
let traceKey='';
let mapStars=null,mapStarKey='';
function syncMapStars(id){
 if(!mapStars){mapStars=new THREE.Group();scene.add(mapStars);}mapStars.visible=id==='map';if(id!=='map')return;
 const k=S.world+'/'+S.map+'/'+S.stars.map(s=>s.got?1:0).join('');if(k===mapStarKey)return;mapStarKey=k;dispose(mapStars);
 for(const s of S.stars){if(s.got)continue;const pts=[];for(let i=0;i<=10;i++){const angle=(i%10)*Math.PI/5-Math.PI/2,r=i%2?.009:.021;pts.push(G.map(s.x+Math.cos(angle)*r,s.y+Math.sin(angle)*r,S.world));}const star=lineObject(pts,'#f3c777',.9);star.renderOrder=7;mapStars.add(star);}
}
function moveActor(st){
 const id=st.id;syncMapStars(id);actor.visible=['hero','cut','map'].includes(id);if(!actor.visible){dispose(trail);traceKey='';return;}
 const t=id==='hero'?S.hero.lap:id==='cut'?S.cut.path:0;
 if(id==='map'){actor.position.set(...pathAt(id,t));actor.quaternion.identity();}
 else {const f=travellerFrame(id,t),right=unit(cross(f.normal,f.du));actor.position.set(...add(pathAt(id,t),mul(f.normal,.065)));actor.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...right),new THREE.Vector3(...f.normal),new THREE.Vector3(...f.du)));}
 const tk=id==='hero'?`h/${Math.round(t*160)}`:id==='cut'?`c/${S.cut.half}/${Math.round(S.cut.gap*120)}/${Math.round(S.cut.edge*260)}/${Math.round(t*160)}`:`map/${S.world}/${S.world==='mobius'?S.lit.join(''):''}`;
 if(tk!==traceKey){dispose(trail);for(const l of pathLines(id)){const line=l.tube?roadObject(l):lineObject(l.pts,l.color,1);line.renderOrder=9;trail.add(line);}traceKey=tk;}
}
function render(st){
 const w=st.el.clientWidth,h=st.el.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const dist=far(st),cy=mid(st);camera.position.set(-dist*Math.cos(st.pitch)*Math.sin(st.yaw),dist*Math.sin(st.pitch)+cy,dist*Math.cos(st.pitch)*Math.cos(st.yaw));camera.lookAt(center[0],cy,center[2]);
 const k=specKey(st.id);if(k!==key){build(st);key=k;}moveActor(st);renderer.render(scene,camera);
 if(frames<3){frames++;dirty=true;if(frames===3)st.el.querySelector('.kb-fallback').hidden=true;}
}
function tick(now){
 const dt=Math.min(.05,(now-last)/1000||0);last=now;
 if(!document.hidden){
  if(gameVisible)window.KleinTick('map',dt);
  if(active){const changed=active.id!=='map'&&window.KleinTick(active.id,dt),auto=active.id==='hero'&&S.hero.run&&!reduced.matches;
   if(auto){active.yaw+=dt*.025;active.dirty=true;}
   if(changed||dirty||active.dirty){if(renderer&&!lost)render(active);else drawFallback(active);dirty=!!renderer&&!lost&&frames<3;active.dirty=false;}
  }
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
try{
 THREE=await import('../mobius-strip/three.module.js');
 renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;if(active){drawFallback(active);active.el.querySelector('.kb-fallback').hidden=false;}dirty=true;});renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;frames=0;key='';dirty=true;});
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(36,1,.1,60);group=new THREE.Group();scene.add(group);scene.add(new THREE.HemisphereLight('#fff4dd','#314c61',2.8));const light=new THREE.DirectionalLight('#fff5dc',2);light.position.set(-4,7,6);scene.add(light);
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.15,'#fff9');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);glowTexture=new THREE.CanvasTexture(c);setupActor();
 if(active){active.el.prepend(renderer.domElement);frames=0;}dirty=true;
}catch(e){renderer=null;stages.forEach(drawFallback);}
