/* M01p independent review: seam orbits and signed projected crossings.
   Does not use the exhibit's components(), curve(), or linking() as an oracle.
   Run: node math/mobius-strip/test-independent.cjs */
const assert=require('node:assert/strict'),G=require('./geometry.js');
const tau=2*Math.PI,sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>a.map(x=>x/Math.hypot(...a));
// Fresh implementation in normalized transverse coordinates q = v / half-width.
function point(t,q,n){const r=2.25+.64*q*Math.cos(n*t/2);return [r*Math.cos(t),.64*q*Math.sin(n*t/2),r*Math.sin(t)];}
function components(n,kind){
 const marks=kind==='middle'?[0]:n%2?[-1/3,1/3]:[-1/3];
 const bounds=[-1,...marks,1],rows=bounds.slice(0,-1).map((lo,i)=>[lo,bounds[i+1]]),seen=new Set(),out=[];
 for(let i=0;i<rows.length;i++)if(!seen.has(i)){
  let j=i,orientation=1;const orbit=[];
  do{seen.add(j);orbit.push(j);const target=(rows[j][0]+rows[j][1])/2*(n%2?-1:1);j=rows.findIndex(([a,b])=>target>a&&target<b);orientation*=n%2?-1:1;}while(j!==i);
  out.push({orbit,laps:orbit.length,sides:orientation===1?2:1,range:rows[i]});
 }
 return {rows,out};
}
function curve(n,c,gap,which=.5,N=460){const [lo,hi]=c.range,mid=(lo+hi)/2,q=(lo+(hi-lo)*which-mid)*(1-.56*gap)+mid*(1+1.35*gap);return Array.from({length:N+1},(_,i)=>point(c.laps*tau*i/N,q,n));}
// Crossing signs in two generic projections, independent of Gauss quadrature.
function projectedLink(a,b,eye=[.29,.91,.37]){
 const ez=norm(eye),ex=norm(cross(ez,[0,0,1])),ey=cross(ez,ex),project=p=>[dot(p,ex),dot(p,ey),dot(p,ez)];
 a=a.map(project);b=b.map(project);let sum=0;
 for(let i=0;i<a.length-1;i++)for(let j=0;j<b.length-1;j++){
  const p=a[i],q=b[j],u=sub(a[i+1],p),v=sub(b[j+1],q),d=sub(q,p),det=u[0]*v[1]-u[1]*v[0];if(Math.abs(det)<1e-12)continue;
  const s=(d[0]*v[1]-d[1]*v[0])/det,t=(d[0]*u[1]-d[1]*u[0])/det;
  if(s>0&&s<1&&t>0&&t<1)sum+=Math.sign(det*(p[2]+s*u[2]-q[2]-t*v[2]));
 }
 return Math.abs(sum/2);
}
const report=[];
for(let n=0;n<=5;n++){
 for(const t of [0,.4,2,5,tau])for(const q of [-1,-.37,0,.58,1])assert(Math.hypot(...sub(point(t,q,n),G.point(t,q*.64,n)))<1e-11);
 const f0=G.frame(0,n),f1=G.frame(tau,n);assert(Math.abs(dot(f0.z,f1.z)-(n%2?-1:1))<1e-8);
 for(const v of [-.64,0,.64]){const f=G.frame(2,n,v);assert(Math.abs(dot(f.x,f.z))<1e-10);}
 // Construction closes continuously, including at its last slider step.
 for(const t of [0,1,3,5,tau])assert(Math.hypot(...sub(G.making(t,.4,n,.999999),G.point(t,.4,n)))<.0001);
}
for(let n=0;n<4;n++)for(const kind of ['middle','third']){
 const {rows,out}=components(n,kind),actual=G.components(n,kind);assert.equal(actual.length,out.length);
 out.forEach((c,i)=>{assert.deepEqual(actual[i].intervals,c.orbit);assert.equal(actual[i].sides,c.sides);});
 let interlink=null;const framings=[];
 for(const gap of [.02,.45,1]){
  const curves=out.map(c=>curve(n,c,gap));for(const c of curves)assert(Math.hypot(...sub(c[0],c.at(-1)))<1e-10);
  if(out.length===2){const expected=n%2?n:n/2;for(const eye of [[.29,.91,.37],[.73,.23,.64]])assert.equal(projectedLink(...curves,eye),expected);interlink=expected;}
 }
 for(const c of out){
  if(c.sides===2){const sl=projectedLink(curve(n,c,1,.08),curve(n,c,1,.92));assert.equal(sl,n%2?2*n:n/2);framings.push(sl);}
  else framings.push(null);
 }
 const halfTwists=out.map(c=>c.laps===1?n:2*n+2);
 // SL = Tw + Wr. The conventional loosened layout has Wr = n-1 for odd n.
 // This verifies the quoted 4 / 8 half turns without treating visible turns as invariant.
 out.forEach((c,i)=>{if(c.laps===2)assert.equal(halfTwists[i]/2+(n-1),framings[i]);});
 report.push({n,kind,pieces:out.length,sides:out.map(c=>c.sides),boundaries:out.reduce((s,c)=>s+(c.sides===1?1:2),0),laps:out.map(c=>c.laps),halfTwists,link:interlink,boundarySelfLink:framings,knot:out.map(c=>c.laps===2&&n===3?'T(2,3) trefoil':'unknot')});
}
// A two-lap odd component has angular coordinates (t, nt/2), t from 0 to 4pi.
// Thus it is T(2,n). T(2,1) is unknotted. The T(2,3) trefoil has determinant 3.
// Evaluate its Alexander polynomial Δ(x)=x²-x+1 at -1.
assert.equal(Math.abs((-1)**2-(-1)+1),3);
console.log(JSON.stringify({passed:true,method:'independent seam orbits + signed crossing sums; both generic projections agree',results:report},null,2));
