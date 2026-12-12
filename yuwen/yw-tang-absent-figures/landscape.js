/* Each view is built once. Moving elements are small groups or whole layers. */
function tangLandscape(id, prefix) {
  let seed = 119 + id;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const n = (a,b) => Math.round(a + (b-a)*rnd());
  const many = (k,fn) => Array.from({length:k},(_,i)=>fn(i)).join('');
  const fill = name => 'url(#'+prefix+name+')';
  const path = (d,c,attr='') => '<path d="'+d+'" fill="'+c+'" '+attr+'/>';
  const stroke = (d,c,w) => path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"');
  const group = (body,attr) => '<g '+attr+'>'+body+'</g>';
  const put = (body,x,y,s=1) => group(body,'transform="translate('+x+' '+y+') scale('+s+')"');
  const cls = (name,body) => group(body,'class="'+name+'"');
  const oval = (x,y,rx,ry,c) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
  const grad = (key,a,b,end=1) => '<linearGradient id="'+prefix+key+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'" stop-opacity="'+end+'"/></linearGradient>';
  const [sky,air,ridge,deep,water,sun] = [
    ['#739992','#ffe5aa','#497e71','#0c3836','#4c8072','#ffe8a3'],
    ['#90a7b9','#f6f6ec','#657f96','#253e51','#80a3ab','#fff9df'],
    ['#719eac','#f9eacb','#507d80','#143d41','#95b8a6','#ffe8ba'],
    ['#85b8b9','#fde4af','#497d71','#173f40','#6b9d8b','#ffeca9'],
    ['#9cb9c0','#fff2d0','#607f87','#223f42','#729899','#fff7d6']
  ][id];
  const defs = grad('sky',sky,air)+grad('peak',ridge,air,.2)+grad('haze',air,air,0)+grad('water',air,water)+
    grad('sun',sun,sun,0)+'<radialGradient id="'+prefix+'glow"><stop stop-color="'+sun+'"/><stop offset="1" stop-color="'+sun+'" stop-opacity="0"/></radialGradient>';
  // Subdivide a ridge, adding less displacement at each smaller scale.
  function edge(x,y,u,v,h,depth=5) {
    if (!depth) return 'L'+u+' '+v;
    const mid=Math.round((x+u)/2),z=Math.round((y+v)/2+n(-h,h));
    return edge(x,y,mid,z,h*.57,depth-1)+edge(mid,z,u,v,h*.57,depth-1);
  }
  function mountain(points,opacity) {
    let d='M0 '+points[0],snow='';
    for(let i=1;i<points.length;i++){
      const step=900/(points.length-1),x=(i-1)*step;
      const seg=edge(x,points[i-1],x+step,points[i],32);
      d+=seg;
      if(id===1) snow+=path('M'+x+' '+points[i-1]+seg+'l-25 22 -4 -9 -31 45Z','#ffffff','opacity=".67"');
    }
    return group(path(d+'V600H0Z',fill('peak'))+snow,'opacity="'+opacity+'"');
  }
  function tuft(x,y,r,c) {
    let d='M'+(x-r)+' '+y;
    for(let i=0;i<=24;i++){
      let a=i*Math.PI/12, k=r*(.78+.34*rnd());
      d+='L'+Math.round(x-k*Math.cos(a))+' '+Math.round(y-k*.38*Math.sin(a));
    }
    return path(d+'Z',c);
  }
  function pine(x,y,s,c) {
    let a=path('M-9 0Q5 -70 -8 -112L1 -165L-3 -112Q10 -65 7 0Z',c);
    for(let j=0;j<8;j++){
      const dir=j%2?1:-1, yy=-56-j*14,xx=dir*(59-j*6);
      a+=stroke('M0 '+yy+'q'+xx+' -8 '+(xx+dir*6)+' -22',c,4);
      a+=tuft(xx,yy-24,37-j*2,c)+tuft(xx*.75,yy-31,28-j,c);
    }
    return put(a+tuft(0,-175,31,c),x,y,s);
  }
  const boat=path('M-106 -26 Q-13 4 106 -34L86 -8Q-6 23 -88 -8Z',deep)+
    stroke('M-104 -25Q-15 8 104 -32','#c59a5f',3)+
    path('M-68 -16Q-41 -81 1 -13Z','#564a36')+stroke('M-52 -18Q-35 -59 -19 -15','#c49a60',3);
  const man=path('M6 -17L22 -68L42 -62L58 -16Z','#654b30')+oval(33,-71,10,14,deep)+
    path('M-1 -69L28 -91L60 -69Z','#a36937')+stroke('M7 -71L57 -69',deep,3)+
    stroke('M36 -51l22 12 13 -3',deep,6)+many(8,i=>stroke('M'+(24+i*2)+' -58l'+(i*4-14)+' 36','#b99254',2));
  const pole=stroke('M57 -38Q160 -101 224 -50',deep,3)+stroke('M224 -50L225 34',deep,1.2);
  function ripple(x,y,w,c){
    return path('M'+x+' '+y+'q'+w/2+' -4 '+w+' 0q-'+w/2+' 2 -'+w+' 0',c);
  }
  let art=path('M0 0H900V600H0Z',fill('sky'))+oval(585,184,294,220,fill('glow'))+
    oval(585,184,49,49,sun)+mountain([220,115,222,136,235,280,130],.52)+
    mountain([105,240,182,333,298,202,157],.8)+mountain([320,210,325,401,332,382,237],.9);
  const cloud = (x,y,w) => oval(x,y,w,52,fill('glow'));
  const mist = cloud(200,342,422)+cloud(666,365,430)+cloud(822,318,226);
  art+=cls('drift',mist);
  if(id===0 || id===2) {
    art+=path('M0 354Q315 502 900 358V600H0Z',fill('peak'));
    if(id===0){
      art+=many(23,()=>{const x=n(0,900),y=n(472,495),w=n(4,22);return path('M'+x+' '+y+'l'+w+' -550h'+w+'L'+(x+w)+' '+y+'Z',deep,'opacity=".24"')});
      art+=cls('echo',many(3,i=>'<ellipse class="ring" style="animation-delay:-'+i+'s" cx="506" cy="308" rx="86" ry="39" stroke="#fff5bb" stroke-width="5" fill="none"/>'));
      art+=path('M0 360Q250 426 400 478T900 374V600H0Z','#27564b');
      art+=many(76,()=>tuft(n(0,900),n(480,600),n(18,94),['#527851','#346448','#1a4942'][n(0,2)]));
      art+=cls('light',path('M552 136L631 130 300 580 69 595Z',fill('sun'),'opacity=".47"')+
        path('M590 120L693 130 480 595 135 595Z',fill('sun'),'opacity=".78"')+
        path('M627 140L653 132 435 530 276 571Z',sun,'opacity=".17"')+oval(379,506,268,76,fill('glow')));
      art+=cls('moss',many(33,()=>tuft(n(262,490),n(487,533),n(6,32),['#c1c867','#edda79','#a6b74d'][n(0,2)])));
      art+=many(6,i=>{
        const x=[-24,103,190,318,728,841][i],y=[610,526,465,477,459,580][i],w=[97,62,23,18,34,69][i];
        let trunk='M0 0Q'+w+' -150 23 -300L7 -640H'+w+'L'+(w+14)+' -217Q'+w+' -60 '+w*1.6+' 0Z';
        return put(path(trunk,deep)+stroke('M'+w+' -290l84 -62 46 -100',deep,w*.28)+stroke('M'+w*.7+' -168l-92 -70 -18 -80',deep,w*.19)+stroke('M'+w+' -13Q'+w*.8+' -104 '+w+' -292','#658166',w*.1)+path('M-26 4L10 -20 '+w+' -19 '+(w*2+27)+' 5Z',deep),x,y);
      });
      art+=many(35,i=>tuft(i%2?n(0,408):n(730,930),n(-24,151),n(32,162),i%3?deep:'#205343'));
      art+=many(24,i=>tuft(i%2?n(0,230):n(568,900),n(546,608),n(37,153),deep));
      art+=cls('dust',many(21,()=>oval(n(260,688),n(185,490),2,3,'#ffe397')));
      art+=cls('leafFall',path('M490 167q24 -13 34 7q-27 11 -34 -7Z','#efb557')+stroke('M484 163l26 9','#b66e31',2));
    } else {
      art+=cls('herbs',many(13,()=>pine(n(535,880),n(368,411),n(14,40)/100,ridge)));
      art+=cls('fog',cloud(680,292,390)+cloud(407,355,475)+cloud(738,365,389));
      art+=path('M0 413L203 434 378 492 547 493 589 518 752 557 840 600H0Z',deep);
      art+=pine(124,476,2.58,deep)+pine(238,463,1.42,deep);
      art+=path('M31 460Q170 411 422 485L532 489 267 509Z','#70835c');
      art+=put(oval(0,-83,12,15,deep)+oval(-5,-99,7,7,deep)+path('M-9 -71L9 -72 33 -16 -29 -16Z','#ad452e')+
        stroke('M-9 -16v15m19 -15 5 14',deep,6)+stroke('M5 -62l17 19 33 -24','#af5034',10)+oval(57,-69,6,5,'#9c623c'),378,483,1.12);
      art+=cls('reply',many(3,i=>stroke('M'+(415+i*13)+' 365q16 10 9 24','#fff5c5',4)));
    }
  } else {
    art+=path('M0 392H900V600H0Z',fill('water'))+many(62,()=>ripple(n(-60,870),n(396,600),n(27,180),rnd()>.5?'#ffffff70':'#43686b42'));
    art+=path('M0 299L80 349 170 370 229 398 304 417 0 422ZM900 311L824 368 709 391 900 393Z',ridge);
    if(id===1) {
      art+=path('M0 294L80 344 170 365 229 393 304 417 155 396 92 400 0 368Z','#f5f6ec');
      art+=cls('pathway',stroke('M0 332Q121 338 94 369T252 407','#77919c',5));
      art+=cls('angler',put(boat+man+pole,476,478,1)+ripple(409,498,157,deep));
      art+=cls('snow',many(113,()=>oval(n(-20,968),n(-150,610),2,2.6,'#fff')));
      art+=cls('snow near',many(33,()=>oval(n(-30,970),n(-140,610),4,4,'#fffcf5')));
    } else if(id===3) {
      art+=cls('sailing',put(boat+stroke('M0 -12V-164',deep,5)+path('M6 -162Q104 -99 75 -42H5Z','#fff1c5')+
        path('M-7 -133L-63 -44H-7Z','#edbc79'),392,468,.78));
      art+=path('M0 475L209 499 322 559 383 600H0Z',deep)+pine(68,493,1.3,deep);
      art+=cls('flower',many(57,()=>tuft(n(0,210),n(427,532),n(5,26),'#e99b8d')));
    } else {
      art+=pine(75,431,2,deep)+pine(178,412,1.1,deep);
      art+=cls('bird',oval(206,239,19,11,'#ffc348')+oval(219,231,9,9,'#ffc348')+path('M226 230l13 2 -13 3 M192 242l-28 12 18 -15 17 -6 10 6Z',deep));
      art+=cls('crossing',put(boat,549,477,1.12))+cls('rain',many(90,()=>{const x=n(0,970),y=n(-135,600);return stroke('M'+x+' '+y+'l-10 30','#ffffff95',1.6)}));
      art+=path('M0 460L339 600H0Z',deep)+many(55,()=>{const x=n(0,317);return stroke('M'+x+' '+(490+x*.4)+'q-9 -65 -30 -82','#37634c',4)});
    }
  }
  return '<svg viewBox="0 0 900 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>';
}
