// A single painted backing store. Only the wake, boat, birds and reading path move.
function fuchunLandscape(canvas) {
  const ctx=canvas.getContext('2d'), paper=document.createElement('canvas'), g=paper.getContext('2d');
  const W=1200,H=480, shore=346, tau=2*Math.PI;
  let narrow, seed, trails, boatScale;
  const rand=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function gradient(top,bot,colors){
    const wash=g.createLinearGradient(0,top,0,bot);
    colors.forEach((c,i)=>wash.addColorStop(i/(colors.length-1),c));
    return wash;
  }
  function line(c,pts,ink,width=1,fill=false){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill){c.fillStyle=ink;c.fill()}else{c.strokeStyle=ink;c.lineWidth=width;c.stroke()}
  }
  function oval(c,x,y,a,b,ink){
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fillStyle=ink;c.fill();
  }
  function pine(x,y,size,ink){
    const lean=(rand()-.5)*size*.27;
    line(g,[[x,y+2],[x+lean,y-size]],ink,1+size*.032);
    for(let j=0;j<8;j++){
      const t=.03+.085*j, mid=x+lean*(1-t), w=(.05+t*.36)*size, top=y-size*(1-t);
      line(g,[[mid-w,top+size*.15],[mid-w*.6,top+size*.06],[mid,top-size*.065],[mid+w*.48,top+size*.05],[mid+w*(1+rand()*.35),top+size*.15],[mid,top+size*.1]],ink,0,true);
    }
  }
  function ridge(knots,ink,base,tint,rough,trees=0){
    const path=[];
    function split(x,y,u,v){
      if(u-x<4){path.push([x,y]);return}
      const a=(x+u)/2,b=(y+v)/2+(rand()-.5)*rough*Math.pow(u-x,.65);
      split(x,y,a,b);split(a,b,u,v);
    }
    knots.slice(1).forEach((p,i)=>split(...knots[i],...p));
    path.push(knots.at(-1));
    const bottom=knots.at(-1)[1];
    line(g,[...path,[knots.at(-1)[0],bottom],[knots[0][0],bottom]],gradient(Math.min(...knots.map(p=>p[1])),bottom,[ink,base,tint]),0,true);
    line(g,path,ink,1.3);
    path.forEach(([x,y],i)=>{
      const d=bottom-y;
      if(d<5)return;
      if(trees && rand()<.29) pine(x,y+3,trees*(.2+rand()*.9),ink);
      const r=rand(),len=d*(.12+.85*r),dx=(x<610?-1:1)*len*(.15+rand()*.51);
      const offset=rand()*9;
      line(g,[[x,y],[x+.24*dx-offset,y+len*.38],[x+dx*.65,y+len*.69],[x+dx,y+len],[x+dx*.61+offset,y+len*.65],[x+dx*.24+offset,y+len*.26]],i%3?'#032e3921':'#f3e7b71f',0,true);
      if(i%4===0)line(g,[[x,y],[x+dx*.15,y+len*.3],[x+dx*.9,y+len*.9]],'#cce3c83a',.9);
    });
  }
  function paint(){
    const box=canvas.getBoundingClientRect(), scale=Math.min(devicePixelRatio||1,2);
    const width=Math.round(box.width*scale),height=Math.round(box.height*scale);
    if(!width||!height)return;
    if(trails&&canvas.width===width&&canvas.height===height)return;
    narrow=box.width<620;
    paper.width=canvas.width=width;paper.height=canvas.height=height;
    seed=412;boatScale=narrow?1.42:1;
    g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    g.fillStyle=gradient(0,shore,['#edd9b7','#fdf1ce','#d7e3ce']);g.fillRect(0,0,W,H);
    const aspect=(canvas.height/H)/(canvas.width/W);
    oval(g,401,114,43*aspect,43,'#d76447');
    for(let i=0;i<50;i++){
      const x=rand()*W,y=rand()*235;
      oval(g,x,y,rand()*156,rand()*2.6,'#fff6dc52');
    }
    ridge([[0,203],[233,145],[314,186],[404,168],[489,204],[635,99],[720,148],[867,71],[1100,173],[1200,283]],'#acb9a4','#c1c9b1','#f5eccd',1.36);
    ridge([[0,185],[177,236],[301,171],[338,211],[417,225],[541,264],[608,192],[734,209],[833,151],[947,204],[1200,320]],'#759e95','#a5bdac','#f7ebcb',1.7);
    ridge([[0,239],[94,252],[195,212],[248,184],[309,231],[370,239],[395,261],[470,254],[565,303],[699,287],[742,313],[830,341]],'#507f79','#82a899','#e8e7c9',1.34,8);
    ridge([[410,347],[539,302],[609,255],[644,239],[697,156],[723,127],[753,159],[794,179],[858,103],[900,71],[931,119],[989,178],[1060,158],[1164,85],[1200,347]],'#305f61','#5d9487','#caD6b8',1.05,10);
    ridge([[638,352],[719,295],[789,253],[853,202],[901,211],[951,149],[1012,56],[1046,89],[1098,179],[1138,189],[1200,350]],'#194651','#357370','#a5c2a6',1.12,11);
    for(let i=0;i<36;i++)oval(g,rand()*W,273+rand()*70,rand()*199,rand()*5,'#faf0d523');
    g.fillStyle=gradient(shore,H,['#d8e1bf','#86b9a6','#438886','#1f5e68']);g.fillRect(0,shore,W,H-shore);
    for(let i=0;i<660;i++){
      const y=rand(),x=rand()*W;
      const glow=Math.abs(x-401)<45+90*y;
      oval(g,x,shore+y*(H-shore),rand()*(12+45*y),.24+rand()*.81,glow?'#ffdf9888':i%3?'#ecedd243':'#184e5b30');
    }
    ridge([[0,156],[89,205],[196,251],[253,284],[315,299],[373,344],[427,354],[491,362]],'#204e51','#377369','#78997f',1.05,18);
    ridge([[720,367],[797,355],[874,305],[947,287],[1028,241],[1111,143],[1200,124],[1203,367]],'#123945','#26615d','#64907b',.94,18);
    ridge([[0,238],[76,285],[126,298],[195,357],[315,386]],'#103d42','#1a514e','#35695a',.95,26);
    ridge([[960,397],[1037,373],[1116,328],[1198,277],[1204,397]],'#0b333d','#1c4d48','#386655',1,27);
    [[37,282,88],[99,305,51],[1116,342,75],[1173,310,108]].forEach(p=>pine(...p,'#0f3639'));
    for(let i=0;i<55;i++){
      const x=rand()*W,y=357+rand()*117;
      if((x<330 || x>962)&&y<402)continue;
      line(g,[[x,y],[x+14,y-1],[x+35+rand()*50,y]],'#f9efc591',.6+rand()*.92);
    }
    // Paper grain is made once on a small tile, with no clipping.
    const tile=document.createElement('canvas');tile.width=tile.height=128;
    const tc=tile.getContext('2d'),bits=tc.createImageData(128,128);
    for(let i=0;i<bits.data.length;i+=4){
      const n=rand()>.5?255:0;
      bits.data.set([n,n,n,Math.floor(rand()*16)],i);
    }
    tc.putImageData(bits,0,0);g.resetTransform();g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,paper.width,paper.height);
    trails=[
      [[546,323],[604,279],[639,253],[681,193],[701,170],[723,126]],
      [[735,190],[787,199],[834,146],[867,112],[900,70]],
      [[887,254],[936,196],[969,138],[1012,55]],
      [[212,412],[340,407],[543,423],[718,414],[862,421],[1067,405]],
      [[211,455],[314,448],[392,456],[489,440],[572,454],[626,438],[703,457],[783,439],[891,453],[980,442],[1068,450]]
    ];
  }
  function drawPath(path,t,hot){
    const end=Math.min(path.length-1,t*(path.length-1)),i=Math.min(Math.floor(end),path.length-2),f=end-i;
    const [x,y]=path[i].map((k,j)=>k+(path[i+1][j]-k)*f);
    let pts=path.slice(0,i+1).concat([[x,y]]);
    line(ctx,pts,'#5b3c2385',narrow?10:7);
    line(ctx,pts,hot?'#ffe190':'#ffe39fa8',narrow?6:3.6);
    if(hot){
      oval(ctx,x,y,narrow?21:13,13,'#fff5aa4d');
      oval(ctx,x,y,narrow?10:6,6,'#fff7c4');
    }
  }
  function draw({time,step,frac,water,plain}){
    if(!trails)return;
    ctx.resetTransform();ctx.drawImage(paper,0,0);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(let i=0;i<21;i++){
      const x=(i*161+time*(water?68:16)*(1+i%3*.42))%1310-98,y=407+i*31%72;
      line(ctx,[[x,y],[x+29,y-1],[x+67,y+1]],'#ebf6d890',1.5);
    }
    ctx.save();ctx.translate(512+Math.sin(time*.32)*34,390+Math.sin(time*1.7)*1.5);ctx.scale(boatScale,1);
    oval(ctx,0,3,75,3,'#0b3e4b65');
    const hull='#342c27';
    line(ctx,[[-72,-12],[-49,-7],[42,-8],[73,-16],[52,-1],[-46,0]],hull,0,true);
    line(ctx,[[-34,-9],[-28,-24],[-18,-29],[5,-29],[13,-25],[21,-9]],'#9a5432',0,true);
    line(ctx,[[-29,-23],[10,-24],[22,-9],[-35,-9]],'#593a2e',0,true);
    for(let x=-30;x<10;x+=7)line(ctx,[[x,-23],[x-3,-10]],'#bb8961',1.3);
    line(ctx,[[30,-9],[34,-31],[44,-32],[48,-9]],'#aa4022',0,true);
    oval(ctx,40,-34,4,5,hull);
    line(ctx,[[29,-37],[41,-43],[52,-36]],hull,0,true);
    line(ctx,[[32,-31],[76,5]],hull,1.7);line(ctx,[[-66,-10],[41,-8],[69,-14]],'#ffdd95',1.5);
    ctx.restore();
    for(let i=0;i<5;i++){
      const x=446+i*28+Math.sin(time*.21)*58,y=84-i*7+Math.cos(i*5+time*.81)*10;
      const wing=4+4*Math.sin(time*3+i);
      line(ctx,[[x-10,y-wing],[x-4,y-3],[x,y],[x+5,y-4],[x+11,y-wing-1]],'#224248',2);
    }
    if(!plain){
      for(let i=0;i<step;i++)drawPath(trails[(water?3:0)+i],1,false);
      drawPath(trails[(water?3:0)+step],frac,true);
    }
  }
  return {draw,paint};
}
