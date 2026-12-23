/* Drawing coordinates use CSS pixels. The illustrated section exaggerates height. */
function basinScene(land, chart) {
  const tau = Math.PI * 2;
  const surface = document.createElement('canvas');
  const sky = surface.getContext('2d');
  const ctx = land.getContext('2d');
  const graph = chart.getContext('2d');
  let w, h, cw, ch, plotted='';
  const floor = .82;
  const level = z => h * (floor - .68 * z / 800);
  function fit(canvas, context, width, height) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio,0,0,ratio,0,0);
  }
  function gradient(c, y1, y2, ...colors) {
    const g = c.createLinearGradient(0,y1,0,y2);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function line(c, coords, color, width=1) {
    c.beginPath();
    coords.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function dot(c,x,y,r,color) {
    c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill();
  }
  function seed(value) {
    return () => ((value = Math.imul(value,1664525)+1013904223 >>> 0) / 4294967296);
  }
  // Only rebuild the mountain layers, lights and water on resize.
  function landscape() {
    const c=sky, rnd=seed(982);
    const poly=(points,fill) => {
      c.beginPath();
      points.forEach(([x,y],i)=>i ? c.lineTo(w*x,h*y) : c.moveTo(w*x,h*y));
      c.closePath(); c.fillStyle=fill; c.fill();
    };
    function glow(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,'#fff5dc00');
      dot(c,x,y,r,g);
    }
    c.fillStyle=gradient(c,0,h*.81,'#091631','#243a65','#716994','#da9187','#ffd39a');
    c.fillRect(0,0,w,h);
    for(let i=0;i<150;i++)dot(c,w*rnd(),h*.49*rnd(),.2+rnd()*.9,'#fff7e6'+(40+Math.floor(rnd()*170)).toString(16));
    const mx=.72*w, my=h*.19, r=h*.062;
    glow(mx,my,r*3.8,'#ffe7bd65');
    dot(c,mx,my,r,gradient(c,my-r,my+r,'#fffae5','#f9d2a1'));
    for(let j=0;j<14;j++) {
      const x=rnd(), y=.22+rnd()*.32, len=.07+rnd()*.33;
      poly([[x,y],[x+len*.28,y-.008],[x+len,y-.004],[x+len*.43,y+.004]],'#f5c8c729');
    }
    // Break long ridges into irregular facets, then add lit snowfields.
    function ridge(points,light,dark,rough) {
      const edge=[];
      points.slice(1).forEach(([x,y],i)=>{
        const [x0,y0]=points[i], n=Math.max(2,Math.ceil((x-x0)*w/4));
        for(let k=0;k<n;k++) edge.push([x0+(x-x0)*k/n,y0+(y-y0)*k/n+(rnd()-.5)*rough]);
      });
      poly([...edge,points[points.length-1],[1,1],[0,1]],gradient(c,h*.22,h,light,dark));
    }
    ridge([[0,.36],[.13,.28],[.22,.41],[.28,.34],[.37,.53],[.47,.46],[.54,.52],[.64,.42],[.72,.53],[.83,.37],[.89,.43],[1,.22]],'#746e98','#eab3a1',.022);
    ridge([[0,.33],[.08,.4],[.165,.233],[.205,.32],[.224,.305],[.32,.52],[.4,.59],[.49,.57],[.55,.63],[.69,.54],[.81,.39],[.86,.42],[.94,.266],[1,.38]],'#485782','#9791a9',.017);
    poly([[.08,.4],[.165,.233],[.146,.311],[.17,.33],[.155,.36],[.23,.53]],'#364970');
    poly([[.165,.233],[.208,.33],[.189,.312],[.195,.36],[.154,.29],[.142,.31]],'#ffe4d6');
    poly([[.165,.233],[.14,.316],[.13,.314],[.108,.355]],'#bac2d7');
    poly([[.94,.265],[.89,.364],[.919,.331],[.908,.378],[.948,.32],[.963,.331]],'#ffded1');
    poly([[.941,.268],[.956,.335],[.943,.316],[.982,.405],[1,.408],[1,.38]],'#455778');
    ridge([[0,.5],[.11,.43],[.18,.55],[.3,.6],[.43,.72],[.54,.71],[.6,.67],[.72,.64],[.83,.51],[.9,.54],[1,.45]],'#343f69','#91859c',.016);
    ridge([[0,.37],[.08,.46],[.13,.49],[.21,.6],[.32,.73],[.48,.78],[.59,.776],[.72,.71],[.8,.63],[.89,.59],[1,.42]],'#1c3657','#56618a',.009);
    ridge([[0,.46],[.07,.53],[.12,.65],[.19,.68],[.29,.78],[.37,.813],[.61,.813],[.72,.795],[.83,.69],[.92,.67],[1,.52]],'#142d4e','#1b3854',.013);
    for(let i=0;i<150;i++){
      const x=.25+rnd()*.50, y=.834+.052*rnd()+.04*Math.abs(x-.5);
      const a=2+rnd()*w*.014, b=2+rnd()**3*h*.06;
      c.fillStyle='#162c4c';c.fillRect(x*w,y*h-b,a,b);
      if(rnd()>.29){c.fillStyle='#ffcf88';c.fillRect(x*w+.8,y*h-b+1,1.4,1.6)}
    }
    const river=[[.51,.856],[.44,.88],[.58,.918],[.42,.983],[.46,1],[.62,1],[.53,.977],[.632,.915],[.49,.877]];
    poly(river,gradient(c,h*.85,h,'#ffcd91','#748cab','#294b70'));
    for(let i=0;i<250;i++){
      const x=(.16+.68*rnd())*w,y=h*(.845+rnd()*.055),a=rnd();
      if(a>.92)glow(x,y,8,'#ff993c80');
      dot(c,x,y,.4+a*.85,a>.4?'#ffcc82':'#fff2bc');
    }
    for(let i=0;i<23;i++){
      const y=.877+.12*rnd(),x=y<.916?.474+(y-.877)*3.45:.597-(y-.916)*1.65;
      line(c,[[x*w,y*h],[(x+.005+rnd()*.018)*w,y*h]],'#ffe0ae99');
    }
    ridge([[0,.6],[.1,.74],[.13,.8],[.28,.87],[.39,.958],[.44,1],[.6,1],[.75,.89],[.87,.82],[1,.632]],'#0a1d39','#09142a',.017);
    for(let i=0;i<125;i++){
      const u=rnd()*.25,x=rnd()<.5?u:1-u,y=.663+u*1.15+.1*rnd(),s=.018+rnd()*.085;
      poly([[x-.009,y],[x,y-s],[x+.009,y]],'#0a1b34');
    }
  }
  const rnd=seed(862);
  const tracks=Array.from({length:60},()=>({
    a:rnd()*tau,b:rnd()*tau,f:.6+rnd()*.7,reach:.37+.6*rnd(),drift:rnd()-.5,origin:rnd()-.5
  }));
  // Repeat the same sample of eddies in both runs. These are illustrative
  // trajectories, not an atmospheric diffusivity or an air quality estimate.
  function position(p,t){
    const spread=Math.sqrt(t);
    const x=.5+p.origin*.09+spread*(p.drift*.33+.046*Math.sin(p.a+8*t)+.018*Math.sin(21*t+p.b));
    const z=14+755*spread*p.reach*(.53+.37*Math.sin(9*t*p.f+p.a)+.10*Math.sin(21*t+p.b));
    return [x*w,z];
  }
  function draw(cool,t,overlay) {
    ctx.drawImage(surface,0,0,w,h);
    if(cool){
      ctx.globalAlpha=cool/10;
      ctx.fillStyle=gradient(ctx,level(400),level(0),'#91deff00','#64bbf159','#2372b2a8');
      ctx.beginPath();
      ctx.moveTo(w*.23,level(400));ctx.lineTo(w*.82,level(400));
      ctx.lineTo(w*.69,level(0));ctx.lineTo(w*.32,level(0));
      ctx.closePath();ctx.fill();
      ctx.globalAlpha=1;
    }
    ctx.setLineDash([3,5]);
    line(ctx,[[w*.14,level(200)],[w*.94,level(200)]],'#f0f8ffe0',1.5);
    ctx.setLineDash([]);
    let n=0, ref=0;
    const factor=1/(1+cool*.25);
    for(const p of tracks) {
      const [x,z]=position(p,t), y=level(z*factor);
      if(z>200)ref++;
      if(z*factor>200)n++;
      if(overlay){
        dot(ctx,x,level(z),4.1,'#12264255');
        ctx.strokeStyle='#ffe3a2';ctx.lineWidth=1.6;ctx.stroke();
      }
      const tail=[];
      for(let i=4;i>=1;i--){
        const [tx,tz]=position(p,Math.max(0,t-.007*i));
        tail.push([tx,level(tz*factor)]);
      }
      line(ctx,[...tail,[x,y]],'#88f8ea77',1.7);
      dot(ctx,x,y,5,'#49f2de38');
      dot(ctx,x,y,2.9,'#0d525d');
      dot(ctx,x,y,2.2,'#aefff1');
    }
    return [n,ref];
  }
  function plot(cool) {
    const signature=[cool,cw,ch,Lab.lang].join('/');
    if(signature===plotted)return;
    plotted=signature;
    const c=graph, x=v=>58+(cw-76)*v/14, y=z=>ch-32-(ch-52)*z/800;
    c.clearRect(0,0,cw,ch);
    c.font='600 14px system-ui,sans-serif';c.textBaseline='middle';
    c.fillStyle='#d5e1f5';
    for(const z of [0,200,400,600,800]){
      line(c,[[x(0),y(z)],[x(14),y(z)]],'#becfeb40');
      c.textAlign='right';c.fillText(z+(Lab.lang==='zh'?' 米':' m'),x(0)-8,y(z));
    }
    for(let v=0;v<=14;v+=2){
      line(c,[[x(v),y(0)],[x(v),y(800)]],'#bed5f524');
      c.textAlign='center';c.fillText(v+'°',x(v),ch-12);
    }
    c.setLineDash([6,5]);
    line(c,[[x(12),y(0)],[x(4),y(800)]],'#ffd69c',3);
    c.setLineDash([]);
    const points=[[x(12-cool),y(0)],[x(8),y(400)],[x(4),y(800)]];
    line(c,points,'#79efdf',3);
    for(const [u,v] of points){
      dot(c,u,v,5,'#8effe9');dot(c,u,v,2.5,'#142842');
    }
    c.fillStyle='#fff';c.font='bold 14px system-ui,sans-serif';
    for(const [v,z] of [[4,800],[8,400],[12-cool,0]]){
      const dir=z===0 && v>=8?-1:1;
      c.textAlign=dir===1?'left':'right';c.fillText(v+'°C',x(v)+10*dir,y(z)-(z===0?10:0));
    }
  }
  function resize(){
    const a=land.getBoundingClientRect(),b=chart.getBoundingClientRect();
    if(a.width && a.height && (a.width!==w||a.height!==h)){
      w=a.width;h=a.height;
      fit(land,ctx,w,h);fit(surface,sky,w,h);landscape();
    }
    if(b.width && b.height && (b.width!==cw||b.height!==ch)){
      cw=b.width;ch=b.height;fit(chart,graph,cw,ch);
    }
  }
  return {resize,draw,plot};
}
