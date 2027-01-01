/* One parameter surface for the bottle, traveller, map, and symmetry-plane cut. */
(function(root){
 'use strict';
 const T=2*Math.PI, mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 const sections=[
  [0,.28,[[0,-1.65],[0,-1.65],[0,-.7],[0,.2]]],
  [.28,.48,[[0,.2],[0,.75],[0,1.4],[0,1.85]]],
  [.48,.68,[[0,1.85],[0,2.85],[1.45,2.85],[1.45,1.85]]],
  [.68,.9,[[1.45,1.85],[1.45,.55],[0,0],[0,-.8]]],
  [.9,1,[[0,-.8],[0,-1.2],[0,-1.65],[0,-1.65]]]
 ];
 const radii=[[0,.28,2],[.08,1.04,8],[.15,1.35,0],[.24,1.05,-7],[.32,.36,-3],[.48,.23,0],[.68,.23,0],[.9,.18,0],[1,.28,2]];
 function point(u,v){
  const t=clamp(u/T),seg=sections.find(s=>t<=s[1])||sections.at(-1),q=(t-seg[0])/(seg[1]-seg[0]),a=1-q,p=seg[2];
  const c=[0,1].map(k=>a*a*a*p[0][k]+3*a*a*q*p[1][k]+3*a*q*q*p[2][k]+q*q*q*p[3][k]);
  let dx=3*a*a*(p[1][0]-p[0][0])+6*a*q*(p[2][0]-p[1][0])+3*q*q*(p[3][0]-p[2][0]);
  let dy=3*a*a*(p[1][1]-p[0][1])+6*a*q*(p[2][1]-p[1][1])+3*q*q*(p[3][1]-p[2][1]);
  if(Math.hypot(dx,dy)<1e-9){dx=0;dy=t<.5?1:-1;}const d=Math.hypot(dx,dy),nx=dy/d,ny=-dx/d;
  let i=radii.findIndex((p,k)=>k<radii.length-1&&t<=radii[k+1][0]);if(i<0)i=radii.length-2;
  const [t0,r0,m0]=radii[i],[t1,r1,m1]=radii[i+1],s=(t-t0)/(t1-t0),s2=s*s,s3=s2*s;
  const r=(2*s3-3*s2+1)*r0+(s3-2*s2+s)*(t1-t0)*m0+(-2*s3+3*s2)*r1+(s3-s2)*(t1-t0)*m1;
  return [c[0]-.45+r*nx*Math.cos(v),c[1]+r*ny*Math.cos(v),r*Math.sin(v)];
 }
 function torus(u,v){return [(2+.65*Math.cos(v))*Math.cos(u),.65*Math.sin(v),(2+.65*Math.cos(v))*Math.sin(u)];}
 // Map width runs across the strip, map height runs once around it with a half twist.
 function strip(u,w){const r=1.85+w*Math.cos(u/2);return [r*Math.cos(u),w*Math.sin(u/2),r*Math.sin(u)];}
 function map(x,y,kind='klein'){return kind==='mobius'?strip(y*T,(x-.5)*1.9):kind==='torus'?torus(y*T,x*T-Math.PI/2):point(y*T,x*T-Math.PI/2);}
 function walk(lap,v=.72){const u=lap*T,cycles=Math.floor(lap);return point(u%T,cycles%2?Math.PI-v:v);}
 function half(u,v,index,gap){const p=point(u,v);p[2]+=(index===0?1:-1)*gap*1.5;return p;}
 function edge(t,gap,index=0){const a=t*2,lo=index*Math.PI;return a<=1?half(a*T,lo,index,gap):half((a-1)*T,lo+Math.PI,index,gap);}
 function halfWalk(lap,gap,index=0){return half((lap%1)*T,Math.PI/2+index*Math.PI,index,gap);}
 function making(u,v,kind,p){
  if(kind==='ring'||kind==='mobius'){
   // A paper strip: its length never changes. Its width starts upright and, for the Mobius strip,
   // turns half a revolution toward the outside of the loop from one end to the other.
   const long=7.2,a=T*p,t=(u-.5)*a,w=(v-.5)*.98,b=kind==='mobius'?Math.PI*u*p:0;
   if(a<1e-7)return [(u-.5)*long,w,0];
   const r=long/a,out=r+w*Math.sin(b);
   return [out*Math.sin(t),w*Math.cos(b),r*Math.sin(a/2)/(a/2)-out*Math.cos(t)];
  }
  const bend=smooth(p/.48),join=smooth((p-.48)/.52),angle=T*bend;
  let tube;
  if(angle<1e-6)tube=[(v-.5)*T*.7,(.5-u)*5.5,0];
  else {const a=(v-.5)*angle,r=T*.7/angle;tube=[r*Math.sin(a),(.5-u)*5.5,r*(Math.sin(angle/2)/(angle/2)-Math.cos(a))];}
  const end=kind==='torus'?torus(u*T,v*T-Math.PI/2):point(u*T,v*T-Math.PI/2);
  return mix(tube,end,join);
 }
 function wrap(ship,kind){
  let crosses=0;
  while(ship.y<0||ship.y>=1){ship.y+=ship.y<0?1:-1;crosses++;if(kind!=='torus'){ship.x=1-ship.x;ship.flip=!ship.flip;}}
  // The strip's two sides are real edges, so the ship stops there.
  ship.bump=false;
  if(kind==='mobius'){const x=Math.max(.035,Math.min(.965,ship.x));ship.bump=x!==ship.x;ship.x=x;return crosses;}
  ship.x=((ship.x%1)+1)%1;return crosses;
 }
 // Locate the crossing on the symmetry plane, rather than placing labels by eye.
 let crossing=[.28*T,.80*T];
 for(let i=0;i<16;i++){
  const [u,w]=crossing,a=point(u,0),b=point(w,Math.PI),h=1e-5;
  const da=point(u+h,0).map((x,k)=>(x-a[k])/h),db=point(w+h,Math.PI).map((x,k)=>(x-b[k])/h);
  const x=a[0]-b[0],y=a[1]-b[1],det=da[1]*db[0]-da[0]*db[1];
  if(Math.abs(det)<1e-9)break;
  crossing=[u+(x*db[1]-y*db[0])/det,w+(x*da[1]-y*da[0])/det];
 }
 const G={T,point,torus,strip,map,walk,half,edge,halfWalk,making,wrap,mix,smooth,clamp,crossing};
 root.KleinGeometry=G;if(typeof module!=='undefined')module.exports=G;
})(typeof window!=='undefined'?window:globalThis);
