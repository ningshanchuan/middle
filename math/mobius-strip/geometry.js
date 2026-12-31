/* Shared by the exhibit and numerical tests. No replacement knot/ring meshes. */
(function (root) {
  'use strict';
  const TAU = 2 * Math.PI, W = .64, R = 2.25;
  const add = (a,b)=>a.map((v,i)=>v+b[i]);
  const sub = (a,b)=>a.map((v,i)=>v-b[i]);
  const mul = (a,s)=>a.map(v=>v*s);
  const dot = (a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a=>mul(a,1/Math.hypot(...a));
  // y is vertical. t follows the original strip; v measures across it.
  function point(t,v,n=1) {
    const a=n*t/2, r=R+v*Math.cos(a);
    return [r*Math.cos(t),v*Math.sin(a),r*Math.sin(t)];
  }
  function frame(t,n=1,v=0) {
    const x=unit(sub(point(t+.0001,v,n),point(t-.0001,v,n)));
    const transverse=unit(sub(point(t,v+.0001,n),point(t,v-.0001,n)));
    const z=unit(sub(transverse,mul(x,dot(transverse,x))));
    return {x,z,y:unit(cross(z,x))};
  }
  // A constant-curvature centerline first bends, then its transverse vector twists.
  // At the open end the angle is just short of 2pi, leaving a visible join gap.
  function making(t,v,n,s) {
    if(s>=.99999)return point(t,v,n);
    const bend=Math.min(1,s/.42), twist=Math.max(0,Math.min(1,(s-.42)/.43));
    const join=Math.max(0,(s-.85)/.15), angle=(TAU-.13+.13*join)*bend, u=t/TAU;
    if(angle<.00001)return [0,v,(.5-u)*TAU*R];
    const radius=TAU*R/angle, a=(u-.5)*angle, beta=(1-twist)*Math.PI/2+n*Math.PI*u*twist;
    const centerX=-radius*(Math.cos(a)-Math.sin(angle/2)/(angle/2));
    return [centerX-v*Math.cos(beta)*Math.cos(a),v*Math.sin(beta),-radius*Math.sin(a)-v*Math.cos(beta)*Math.sin(a)];
  }
  // Intervals are glued by v -> (-1)^n v at t=2pi.
  // Odd off-center cuts continue at +W/3 after starting at -W/3.
  function intervals(n,cut) {
    const a=cut==='middle'?0:-W/3;
    const bounds=n%2 && cut==='third'?[-W,a,-a,W]:[-W,a,W];
    return bounds.slice(0,-1).map((lo,i)=>({lo,hi:bounds[i+1]}));
  }
  function components(n,cut) {
    const strips=intervals(n,cut), seen=new Set(), out=[];
    for(let i=0;i<strips.length;i++) {
      if(seen.has(i))continue;
      const orbit=[];let k=i;
      while(!seen.has(k)) {seen.add(k);orbit.push(k);k=n%2?strips.length-1-k:k;}
      out.push({intervals:orbit, laps:orbit.length, sides:n%2 && orbit.length===1?1:2,
        edges:n%2 && orbit.length===1?1:2});
    }
    return out;
  }
  // Shrink each surviving interval and move it across the same transverse ruling.
  // This injective, order-preserving map opens gaps; linked components never pass through one another.
  function spread(v,i,n,cut,s) {
    const list=intervals(n,cut), b=list[i], mid=(b.lo+b.hi)/2;
    const scale=1+1.35*s;
    return mid*scale+(v-mid)*(1-.56*s);
  }
  function curve(n,comp,cut,s=1,N=480,vSide=null) {
    const b=intervals(n,cut)[comp.intervals[0]], v=vSide===null?(b.lo+b.hi)/2:vSide;
    return Array.from({length:N+1},(_,i)=>point(comp.laps*TAU*i/N,spread(v,comp.intervals[0],n,cut,s),n));
  }
  // Midpoint quadrature of the Gauss linking integral. Curves must be closed and disjoint.
  function linking(a,b) {
    let sum=0;
    for(let i=0;i<a.length-1;i++)for(let j=0;j<b.length-1;j++) {
      const da=sub(a[i+1],a[i]), db=sub(b[j+1],b[j]);
      const r=sub(mul(add(a[i],a[i+1]),.5),mul(add(b[j],b[j+1]),.5));
      sum+=dot(r,cross(da,db))/Math.pow(dot(r,r),1.5);
    }
    return sum/(4*Math.PI);
  }
  const api={TAU,W,R,point,frame,making,intervals,components,spread,curve,linking,add,sub,mul,dot,cross,unit};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.MobiusGeometry=api;
})(typeof window!=='undefined'?window:globalThis);
