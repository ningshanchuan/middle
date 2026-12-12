/* Orthographic study model. x runs from handle to lip, y down, z toward the viewer.
   The source rubbing is laid out vertically with the handle end at the bottom. */
function bronzeViewer(canvas, print, tile) {
  const g = canvas.getContext('2d');
  // The local atlas packs the two pre-rendered bronze faces over a plain
  // patina tile. Ink mode samples the corresponding rectangles on the original.
  const metal=[tile,0,912,512,384];
  const bronze=[[tile,0,0,1180,222],[tile,0,224,1180,682]];
  const paper=[[print,148,612,324,1726],[print,489,610,993,1718]];
  const loaded=image=>image.complete && image.naturalWidth>0;
  let last=[0,false];
  function ready() {draw(...last);}
  function draw(turn, ink) {
    last=[turn,ink];
    const pitch=(22-turn)*Math.PI/180, yaw=(14-turn*.12)*Math.PI/180;
    const c=Math.cos(pitch),s=Math.sin(pitch),u=Math.cos(yaw),v=Math.sin(yaw);
    const point=([x,y,z]) => [700+67*(x*u+z*v),333+67*(y*c+(z*u-x*v)*s)];
    g.clearRect(0,0,canvas.width,canvas.height);
    g.save();
    g.translate(712,565);
    g.scale(1,.075);
    const shadow=g.createRadialGradient(0,0,0,0,0,610);
    shadow.addColorStop(0,'#020908aa'); shadow.addColorStop(1,'#02090800');
    g.fillStyle=shadow;g.fillRect(-612,-612,1224,1224);
    g.restore();

    function face(A,B,D,tint,texture=metal,edge='#bf995e') {
      const [x,y]=point(A),[x1,y1]=point(B),[x2,y2]=point(D);
      const dx=x1-x,dy=y1-y,ex=x2-x,ey=y2-y;
      if (Math.abs(dx*ey-dy*ex)<1) return;
      g.save();
      g.setTransform(dx,dy,ex,ey,x,y);
      const [source,sx,sy,w,h]=texture;
      if (loaded(source)) {
        if (source===print) g.transform(0,1,-1,0,1,0);
        g.drawImage(source,sx,sy,w,h,0,0,1,1);
      } else {
        g.fillStyle='#866d49';
        g.fillRect(0,0,1,1);
      }
      const wash=g.createLinearGradient(0,0,.23,1);
      wash.addColorStop(0,tint[0]);wash.addColorStop(1,tint[1]);
      g.fillStyle=wash;g.fillRect(0,0,1,1);
      g.restore();
      g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.lineTo(x1+ex,y1+ey);g.lineTo(x2,y2);g.closePath();
      g.lineJoin='round';g.lineWidth=2.5;g.strokeStyle=edge;g.stroke();
    }
    const L=-3.55,R=9.35,F=3.65,H=1.28,T=.19;
    const shadowed=['#120e0d77','#1025238f'], lit=['#ffdf8e55','#45301c33'];
    const deep=['#15110dd6','#19373177'], rim=['#ffe2ae99','#daa96c77'];
    const textFace=i=>(ink && loaded(print)) || !loaded(tile) ? paper[i] : bronze[i];
    const sheen=ink?['#0000','#0000']:['#ffdf8e1f','#1808001f'];
    if(s>0) {
      // Inner floor, two visible inner walls and the four thin rim edges.
      face([L,H-T,-F],[R,H-T,-F],[L,H-T,F],deep);
      face([L,-H,-F],[R,-H,-F],[L,H-T,-F],shadowed);
      face([R,-H,-F],[R,-H,F],[R,H,-F],deep);
      for(const z of [-F,F-T]) face([L,-H,z],[R,-H,z],[L,-H,z+T],rim);
      for(const x of [L,R-T]) face([x,-H,-F],[x+T,-H,-F],[x,-H,F],rim);
    }
    face([L,-H,-F],[L,-H,F],[L,H,-F],shadowed);
    face([L,-H,F],[R,-H,F],[L,H,F],sheen,textFace(0),'#e8c789');
    if(s<0) face([L,H,F],[R,H,F],[L,H,-F],sheen,textFace(1),'#e8c789');
    // Hollow handle and dark opening.
    const X=-9.35, a=1.14,d=1.55, y=s>0?-a:a;
    face([X,y,-d],[L,y,-d],[X,y,d],lit);
    face([X,-a,d],[L,-a,d],[X,a,d],lit);
    face([X,-a,-d],[X,-a,d],[X,a,-d],rim);
    face([X,-a+T,-d+T],[X,-a+T,d-T],[X,a-T,-d+T],['#101613fa','#190f0dc7'],metal,'#453325');
  }
  for (const image of [print,tile]) {
    image.addEventListener('load',ready,{once:true});
    image.addEventListener('error',ready,{once:true});
  }
  ready();
  return draw;
}
