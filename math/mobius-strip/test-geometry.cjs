/* Run: node math/mobius-strip/test-geometry.cjs */
const assert=require('node:assert/strict');
const G=require('./geometry.js');
const dist=(a,b)=>Math.hypot(...G.sub(a,b));
const report=[];
for(let n=0;n<=5;n++)for(const v of [-G.W,0,G.W])
  assert(dist(G.point(G.TAU,v,n),G.point(0,n%2?-v:v,n))<1e-10,'seam identification');
for(let n=0;n<4;n++)for(const cut of ['middle','third']) {
  const cc=G.components(n,cut), expectedPieces=n%2 && cut==='middle'?1:2;
  assert.equal(cc.length,expectedPieces);
  const edges=cc.reduce((a,c)=>a+c.edges,0);
  assert.equal(edges,n%2?(cut==='middle'?2:3):4);
  // Derive boundary cycles independently from interval endpoints and the seam map.
  const intervals=G.intervals(n,cut), endpoints=intervals.flatMap((b,i)=>[[i,0],[i,1]]), visited=new Set();let cycles=0;
  for(const e of endpoints){let key=e.join(',');if(visited.has(key))continue;cycles++;
    let [i,side]=e;while(!visited.has([i,side].join(','))){visited.add([i,side].join(','));if(n%2){i=intervals.length-1-i;side=1-side;}}}
  assert.equal(cycles,edges);
  let lk=null;
  for(const s of [0,.25,.5,.75,1]) {
    const curves=cc.map(c=>G.curve(n,c,cut,s,440));
    for(const p of curves)assert(dist(p[0],p.at(-1))<1e-9,'closed component');
    if(cc.length===2){lk=G.linking(...curves);const expected=n%2?n:n/2;
      assert(Math.abs(Math.abs(lk)-expected)<.012,`link n=${n} ${cut} s=${s}: ${lk}`);}
    // Order stays strict, preventing intersections throughout the separating deformation.
    for(let i=0;i<intervals.length-1;i++) {
      const right=G.spread(intervals[i].hi,i,n,cut,s),left=G.spread(intervals[i+1].lo,i+1,n,cut,s);
      assert(s===0?Math.abs(left-right)<1e-10:left>right);
    }
  }
  report.push({halfTwists:n,cut,pieces:cc.length,edges,sides:cc.map(c=>c.sides),lengths:cc.map(c=>c.laps),absLink:lk===null?null:+Math.abs(lk).toFixed(5)});
}
// Odd outer curves are torus curves T(2,n). Count generic projected crossings.
function crossings(n){const c=G.curve(n,G.components(n,'middle')[0],'middle',1,900);let count=0;
  for(let i=0;i<c.length-1;i++)for(let j=i+3;j<c.length-1;j++){
    if(i===0&&j>=c.length-3)continue;
    const a=c[i],b=c[i+1],p=c[j],q=c[j+1];const ax=b[0]-a[0],ay=b[2]-a[2],bx=q[0]-p[0],by=q[2]-p[2];
    const den=ax*by-ay*bx;if(Math.abs(den)<1e-10)continue;
    const x=p[0]-a[0],y=p[2]-a[2],u=(x*by-y*bx)/den,v=(x*ay-y*ax)/den;
    if(u>0&&u<1&&v>0&&v<1)count++;
  }return count;}
assert.equal(crossings(1),1);assert.equal(crossings(3),3);
console.log(JSON.stringify({passed:true,results:report,torusProjectionCrossings:{one:crossings(1),three:crossings(3)}},null,2));
