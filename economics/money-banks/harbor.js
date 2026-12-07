/* The harbor artwork has no text. Interactive labels sit in HTML over the map. */
(() => {
  'use strict';
  const width = 920, height = 600;
  const stops = {home:[426,472], fish:[223,386], bread:[450,237], shoes:[700,356]};
  const routes = {
    home:[[426,472],[370,370],[270,389],[223,386]],
    fish:[[223,386],[270,389],[401,283],[552,333],[700,356]]
  };
  const coast = new Path2D('M150 354 C103 308 186 268 228 229 C247 207 244 159 299 137 C362 111 384 136 412 118 C455 90 524 90 555 119 C578 137 623 119 663 145 C692 163 682 194 724 219 C766 244 813 257 794 307 C781 343 808 367 774 401 C740 437 697 417 668 448 C631 483 583 465 546 492 C509 522 452 535 395 513 C334 490 301 528 250 492 C214 464 213 428 170 414 C140 404 122 386 150 354Z');
  function ellipse(ctx,x,y,rx,ry,fill) {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.fillStyle=fill;
    ctx.fill();
  }
  function poly(ctx,points,fill) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fillStyle=fill;
    ctx.fill();
  }
  function stroke(ctx, path, color, size) {
    ctx.strokeStyle=color;
    ctx.lineWidth=size;
    ctx.lineCap='round';
    ctx.stroke(path);
  }
  function tree(ctx,x,y,size,tone) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size);
    ellipse(ctx,9,5,19,7,'#473f3f31');
    poly(ctx,[[-2,4],[3,4],[3,-22],[-2,-22]],'#694a36');
    ellipse(ctx,0,-16,15,12,tone);
    ellipse(ctx,-6,-22,11,11,tone);
    ellipse(ctx,6,-24,10,10,tone);
    ellipse(ctx,-3,-26,7,5,'#e3e7a64e');
    ctx.restore();
  }
  function shop(ctx,x,y,wall,shade,roof,awning) {
    ctx.save();
    ctx.translate(x,y);
    ellipse(ctx,11,3,53,19,'#3e302a32');
    poly(ctx,[[-38,-57],[33,-57],[33,-4],[-38,-4]],wall);
    poly(ctx,[[33,-57],[58,-76],[58,-24],[33,-4]],shade);
    poly(ctx,[[-47,-58],[-8,-100],[37,-58]],roof);
    poly(ctx,[[-8,-100],[24,-118],[66,-74],[37,-58]],awning);
    for(let i=0;i<4;i++) {
      stroke(ctx,new Path2D('M'+(i*8-4)+' '+(-97-i*4)+' l43 42'),'#ffedca4c',1.6);
    }
    ctx.fillStyle='#334744';
    ctx.fillRect(2,-35,18,31);
    ctx.fillRect(-29,-36,17,15);
    ctx.fillStyle='#f9d794';
    ctx.fillRect(-26,-33,11,9);
    ctx.fillStyle='#d69d36';
    ctx.fillRect(14,-20,3,3);
    poly(ctx,[[-38,-46],[33,-46],[38,-35],[-42,-35]],awning);
    for (let i=0;i<6;i++) {
      const left=-37+i*11;
      poly(ctx,[[left,-46],[left+5,-46],[left+6,-35],[left-1,-35]],'#f8e5ad');
    }
    ctx.restore();
  }
  function pier(ctx,x,y) {
    ctx.save();
    ctx.translate(x,y);
    poly(ctx,[[-20,-11],[2,-24],[97,35],[75,54]],'#442e27ab');
    poly(ctx,[[-22,-18],[0,-32],[99,27],[77,44]],'#b18959');
    for(let i=0;i<8;i++) {
      stroke(ctx,new Path2D('M'+(i*12-12)+' '+(i*7-12)+' l22 -15'),'#75583f',2);
    }
    [[-20,-16],[0,-30],[31,16],[55,2],[77,42],[97,28]].forEach(([a,b])=>{
      ctx.fillStyle='#674632';ctx.fillRect(a-3,b-10,6,14);
      ellipse(ctx,a,b-11,4,3,'#e7c891');
    });
    ctx.restore();
  }
  function drawIsland(ctx) {
    const sea=ctx.createRadialGradient(495,280,60,480,305,530);
    sea.addColorStop(0,'#6fa99a');sea.addColorStop(.68,'#2d776f');sea.addColorStop(1,'#164b48');
    ctx.fillStyle=sea;ctx.fillRect(0,0,width,height);
    let seed=701;
    const random=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
    for(let i=0;i<305;i++) {
      const x=random()*width,y=random()*height,length=4+random()*36;
      stroke(ctx,new Path2D('M'+x+' '+y+' q'+(length*.45)+' -3 '+length+' 0'),i%3?'#d1ffcf26':'#163e4b36',1.2);
    }
    ctx.save();
    ctx.translate(0,9);
    stroke(ctx,coast,'#183b3b4c',40);
    ctx.restore();
    stroke(ctx,coast,'#7cbdaa',31);
    stroke(ctx,coast,'#c2d6ab',19);
    stroke(ctx,coast,'#ffe0a0',8);
    const grass=ctx.createLinearGradient(230,110,719,490);
    grass.addColorStop(0,'#c7c485');grass.addColorStop(.56,'#a5b17a');grass.addColorStop(1,'#7b9d71');
    ctx.fillStyle=grass;ctx.fill(coast);
    ctx.save();ctx.clip(coast);
    for(let i=0;i<2600;i++) {
      const x=143+random()*655,y=99+random()*436;
      ellipse(ctx,x,y,1+random()*4,.65+random()*1.1,i%3?'#ededac65':'#52724759');
    }
    const paths=new Path2D('M163 382 Q215 403 270 389 Q388 348 426 473 M270 389 Q354 338 401 283 Q429 244 450 224 M401 283 Q473 328 552 333 Q635 341 702 355 Q728 365 761 353');
    stroke(ctx,paths,'#799368',33);
    stroke(ctx,paths,'#d0bd83',27);
    stroke(ctx,paths,'#edda9b',21);
    ctx.restore();
    [[174,330,.85],[220,257,1.02],[248,242,.77],[304,202,.9],[323,164,1.06],[341,178,.8],[377,146,1.06],
      [421,147,.68],[454,129,1.02],[476,147,.85],[533,155,1.1],[562,163,.75],[609,193,.72],[637,189,1.09],
      [660,212,.81],[750,278,1.17],[772,293,.82],[763,387,.76],[705,410,.95],[664,423,.75],[636,447,1],
      [604,428,.8],[597,452,1.07],[517,488,.84],[486,488,1.14],[341,466,.95],[311,464,.75],[284,478,.85],
      [272,447,1.07],[139,390,.68],[533,270,.71],[568,242,1.04],[603,264,1.18],[617,294,.8],[507,396,1.1],
      [478,385,.72],[532,378,.9],[348,280,.8],[323,304,.7]].sort((a,b)=>a[1]-b[1]).forEach(([x,y,s],i)=>tree(ctx,x,y,s,i%2?'#5e865f':'#446e59'));
    pier(ctx,208,419);
    pier(ctx,427,491);
    shop(ctx,447,230,'#eecda2','#a57353','#a84e38','#c8764d');
    shop(ctx,219,379,'#badacf','#669b92','#2b7267','#438b7b');
    shop(ctx,698,350,'#efdba4','#b68a51','#a86e31','#dca351');
    for(const [x,y] of [[274,372],[476,233],[746,341]]) {
      ellipse(ctx,x,y,10,5,'#372d2b52');
      ctx.fillStyle='#85603c';ctx.fillRect(x-7,y-9,14,10);
      ctx.fillStyle='#be9a63';ctx.fillRect(x-7,y-9,14,3);
    }
    ellipse(ctx,426,472,13,7,'#6d8e70');
    ellipse(ctx,426,469,7,4,'#fdedbd');
  }
  function boat(ctx,x,y,angle,canvasTime,sail) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    for(let i=0;i<3;i++) {
      const d=((canvasTime*.02+i*9)%27)+17;
      stroke(ctx,new Path2D('M'+(-d)+' -7 q-13 7 0 14'),'#defff6'+['64','45','30'][i],2);
    }
    ellipse(ctx,0,3,24,10,'#163e4448');
    poly(ctx,[[-19,-7],[12,-7],[22,0],[12,9],[-18,8]],sail?'#edbc68':'#e19f78');
    poly(ctx,[[-14,-5],[11,-5],[17,0],[11,5],[-13,5]],'#684836');
    if (sail) {
      poly(ctx,[[4,4],[4,-29],[-11,2]],'#f9e9ba');
      poly(ctx,[[6,3],[6,-21],[15,3]],'#e4b984');
    } else {
      poly(ctx,[[-5,-11],[6,-11],[9,2],[-6,2]],'#fcf2cd');
    }
    ctx.restore();
  }
  window.createMoneyHarbor = (canvas, token, motion, onDemoStep) => {
    const ctx=canvas.getContext('2d');
    const background=document.createElement('canvas');
    background.width=width;background.height=height;
    if (ctx) drawIsland(background.getContext('2d'));
    const demoSteps = [
      {trail:routes.home, icon:'🥖', duration:1850},
      {trail:routes.fish, icon:'🐟', duration:2550},
      {trail:[stops.shoes], icon:'👞', duration:1950}
    ];
    const cycle=demoSteps.reduce((sum,step)=>sum+step.duration,0);
    let trail=[stops.home],point=stops.home,icon='🥖',visible=true,frame=0,paused=false;
    let demo=true,shown=-1,elapsed=0,travel=0,previous=null;

    function trace(points, progress) {
      const index=progress*(points.length-1);
      const start=points[Math.floor(index)],end=points[Math.ceil(index)];
      const fraction=index%1;
      const position=start.map((value,i)=>value+(end[i]-value)*fraction);
      if (ctx && points.length>1) {
        const line=new Path2D();
        line.moveTo(...points[0]);
        points.slice(1,Math.floor(index)+1).forEach(p=>line.lineTo(...p));
        line.lineTo(...position);
        stroke(ctx,line,'#21584a',15);
        stroke(ctx,line,'#ffe18a',7);
      }
      return position;
    }

    function draw(t) {
      frame=0;
      const still=motion.matches||paused;
      const delta=still||previous===null?0:Math.min(50,t-previous);
      previous=still?null:t;
      elapsed+=delta;
      travel+=delta;
      if (ctx) {
        ctx.drawImage(background,0,0);
        const phase=((elapsed+4400)%19500)/19500;
        boat(ctx,-62+phase*1044,486+Math.sin(phase*Math.PI)*91,Math.cos(phase*Math.PI)*.27,elapsed,true);
        const other=((elapsed+6100)%25000)/25000;
        boat(ctx,982-other*1044,98-Math.sin(other*Math.PI)*41,Math.PI+.11,elapsed,false);
      }
      let progress=still?1:Math.min(1,travel/650);
      let path=trail, glyph=icon;
      if (demo && !motion.matches) {
        let time=elapsed%cycle;
        const index=demoSteps.findIndex(step=>{
          if (time<step.duration) return true;
          time-=step.duration;
          return false;
        });
        const step=demoSteps[index];
        path=step.trail;glyph=step.icon;
        progress=Math.min(1,time/(step.duration*.72));
        if (shown!==index) {shown=index;onDemoStep(index);}
      }
      point=trace(path,progress*progress*(3-2*progress));
      token.style.left=(100*point[0]/width)+'%';
      token.style.top=(100*point[1]/height)+'%';
      if (token.textContent!==glyph) token.textContent=glyph;
      if (visible&&!still) frame=requestAnimationFrame(draw);
    }
    function redraw() {
      if (!frame) draw(performance.now());
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        if (!visible) {
          if (frame) cancelAnimationFrame(frame);
          frame=0;previous=null;
        }
        if (visible) redraw();
      }).observe(canvas);
    }
    motion.addEventListener?.('change',redraw);
    redraw();
    return {
      go(stop,glyph) {
        demo=false;trail=[point,stops[stop]];travel=0;icon=glyph;redraw();
      },
      reset() {demo=false;trail=[stops.home];icon='🥖';redraw();},
      pause(value) {paused=value;redraw();}
    };
  };
})();
