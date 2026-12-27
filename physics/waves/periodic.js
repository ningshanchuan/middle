(() => {
  const {by,say,put,fit,clamp,reduced,clock,clips}=Waves;
  const A=by('amp'), L=by('lam'), F=by('freq'), lock=by('lock'), tension=by('aF');
  tension.min=.1;tension.max=102.4;
  for(const [input,step] of [[L,.1],[F,.05],[tension,.1]]){
    input.step='any';
    input.addEventListener('keydown',e=>{
      const direction={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageDown:-10,PageUp:10}[e.key];
      if(!direction)return;
      e.preventDefault();
      input.value=Math.max(+input.min,Math.min(+input.max,+input.value+direction*step));
      input.dispatchEvent(new Event('input',{bubbles:true}));
    });
  }
  const P=App.P, tau=Math.PI*2, mu=.4;
  const plots=by('plots'), stage=by('stage'), advanced=by('advanced'), trace=by('aGt'), scene=by('aGx');
  let paused=reduced, v=2.5, loading=false;
  App.ph=0;
  const messages=[
    ['Speed stays fixed. Raising frequency shortens the wavelength.','波速不变。提高频率，波长变短。'],
    ['Frequency and wavelength now vary independently.','现在可以分别改变频率和波长。'],
    ['The labelled 2D model is available while 3D loads.','加载三维模型时，可以操作带标注的二维模型。'],
    ['3D is unavailable. The labelled 2D model still works.','三维模型暂时无法使用。可以继续操作带标注的二维模型。'],
    ['Transverse · bead ↕ · wave →','横波 · 红珠 ↕ · 波 →'],
    ['Longitudinal · coil ↔ · wave →','纵波 · 线圈 ↔ · 波 →'],
    ['Ripple profile · ball ↕ · wave →','涟漪剖面 · 小球 ↕ · 波 →']
  ];
  clips.push(...messages);
  function marker(){
    const {A,lam}=P;
    if(App.mode==='rope')return [12,A];
    if(App.mode==='slinky')return [46*20/79,Math.min(.5*A,.7*lam/tau)];
    const x=Math.hypot(5.5,3.5);
    return [x,.45*A/Math.sqrt(1+.25*x)];
  }
  const wake=App.redraw=clock([plots,stage,advanced],()=>!paused,frame);
  const fmt=x=>Number(x.toFixed(3));
  function ui(){
    const {f,lam,A:amp}=P;
    by('stageMode').value=App.mode;
    by('stageMode').ariaLabel=say('3D wave model','三维波模型');
    for(const el of document.querySelectorAll('#plots .yaxis'))el.hidden=App.mode==='slinky'&&el.parentNode.contains(scene);
    v=f*lam;
    A.value=amp;L.value=lam;F.value=f;tension.value=mu*v*v;
    put('aV',amp.toFixed(2)+' m');put('lV',fmt(lam)+' m');put('fV',(Math.abs(f-Number(f.toFixed(2)))<1e-9?f.toFixed(2):fmt(f))+' Hz');
    put('aFv',fmt(mu*v*v)+' N');
    for (const [input,id] of [[L,'lV'],[F,'fV'],[A,'aV'],[tension,'aFv']])
      input.setAttribute('aria-valuetext',by(id).textContent);
    put('hT',(1/f).toFixed(2)+' s');put('hA',amp.toFixed(2)+' m');
    put('hEq','v = fλ ≈ '+fmt(f)+' Hz × '+fmt(lam)+' m ≈ '+v.toFixed(2)+' m/s');
    put('ctlMsg',say(...messages[lock.checked?0:1]));
    by('hE').style.width=amp*amp/2.25*100+'%';
    const rope=App.mode==='rope', spring=App.mode==='slinky';
    const [tagX,tagA]=marker();
    put('shapeCap',say(...messages[rope?4:spring?5:6]));
    put('ruler',(spring?say('Compression','密部'):say('Crest','波峰'))+' ↔ '+(spring?say('compression','密部'):say('crest','波峰'))+' · λ = '+fmt(lam)+' m');
    put('aVw',v.toFixed(2)+' m/s'); put('aVb',(tau*f*tagA).toFixed(2)+' m/s');
    by('aFrow').hidden=!rope;
    put('aEq',(rope?'v = √(F/μ) ≈ √('+fmt(mu*v*v)+' / 0.4) m/s\n':'')+
      'y('+fmt(tagX)+', t) ≈ '+fmt(tagA)+' sin(2π × '+fmt(tagX)+' / '+fmt(lam)+' − 2π × '+fmt(f)+'t) m');
    for(const id of ['pauseBtn','stagePause'])put(id,paused?say('Play','播放'):say('Pause','暂停'));
    put('open3d',stage.hidden?say('Open 3D','查看 3D 模型'):say('Close 3D','收起 3D 模型'));
    put('viewStatus',loading?say(...messages[2]):stage.dataset.failed?say(...messages[3]):'');
    by('double').disabled=2*f>2+1e-9 || lam<4-1e-9;
    by('periodMark').style.width=25/f+'%';
    by('rulerMark').style.width=lam*5+'%';
    wake();
  }
  function setFrequency(f){
    if(lock.checked){P.lam=clamp(v/f,2,8);P.f=v/P.lam;}
    else P.f=f;
    ui();
  }
  App.setP=(a,l,f)=>{Object.assign(P,{A:a,lam:l,f});ui()};
  App.setMode=m=>{
    App.mode=m;
    for(const b of by('modeSeg').children){
      b.classList.toggle('on',b.dataset.m===m);b.setAttribute('aria-pressed',b.dataset.m===m);
    }
    if(!stage.hidden)App.three?.setMode(m);
    ui();
  };
  by('stageMode').onchange=()=>{App.setMode(by('stageMode').value);App.select('medium',true)};
  for(const b of by('modeSeg').children)b.onclick=()=>{
    App.setMode(b.dataset.m);App.select('medium',true);
  };
  F.oninput=()=>setFrequency(+F.value);
  L.oninput=()=>{
    if(lock.checked){P.f=clamp(v/+L.value,.25,2);P.lam=v/P.f;}
    else P.lam=+L.value;
    ui();
  };
  A.oninput=()=>{P.A=+A.value;ui()};
  lock.onchange=ui;
  tension.oninput=()=>{
    v=Math.sqrt(+tension.value/mu);lock.checked=true;
    setFrequency(P.f);
  };
  by('double').onclick=()=>{lock.checked=true;setFrequency(2*P.f)};
  by('pauseBtn').onclick=by('stagePause').onclick=()=>{paused=!paused;ui()};
  by('resetWave').onclick=()=>{
    story.stop();App.ph=0;paused=reduced;lock.checked=true;App.setMode('rope');
    App.setP(1,5,.5);App.select('medium',true);App.three?.reset();
  };
  const story=Lab3D.story('#storySpace',STORY,i=>{
    lock.checked=true;
    App.setMode(i===7?'slinky':'rope');
    App.setP(i===3?1.4:i>=4&&i<=6?1.2:1,i===5?2.5:5,i===5?1:.5);
    App.select(['source','crest','trough','amplitude','wavelength','source','medium','compression'][i],true);
  });
  by('storyBtn').onclick=()=>story.start();
  by('open3d').onclick=async()=>{
    if(loading)return;
    stage.hidden=!stage.hidden;
    if(!stage.hidden && !App.three){
      loading=true;ui();
      try{
        const test=document.createElement('canvas').getContext('webgl2');
        if(!test)throw Error('WebGL unavailable');
        test.getExtension('WEBGL_lose_context')?.loseContext();
        await import('./stage.js');
        stage.querySelector('canvas').addEventListener('webglcontextlost',()=>{
          stage.hidden=true;stage.dataset.failed=1;by('open3d').disabled=true;ui();
        });
        delete stage.dataset.failed;
      }catch{stage.hidden=true;stage.dataset.failed=1;}
      loading=false;
    }
    if(!stage.hidden)App.three?.setMode(App.mode);
    ui();
  };
  function graph(canvas,phase,temporal){
    const box=fit(canvas); if(!box)return;
    const {c,w,h}=box, {lam,A,f}=P, k=tau/lam;
    const spring=App.mode==='slinky', water=App.mode==='water';
    const [xTag]=marker();
    const displacement=(x,p)=>Math.sin(k*x-p)*(spring?Math.min(.5*A,.7/k):water ? .45*A/Math.sqrt(1+.25*x) : A);
    const X=x=>x*w/20, Y=y=>h*(.54-y*.24);
    c.clearRect(0,0,w,h);
    c.strokeStyle='#70849e';c.lineWidth=1;c.beginPath();c.moveTo(0,Y(0));c.lineTo(w,Y(0));c.stroke();
    c.lineWidth=2.5;c.strokeStyle=temporal?'#ffa5a0':'#74dbed'; c.beginPath();
    if(spring&&!temporal){
      for(let i=0;i<80;i++){
        const x=i*20/79, p=X(x+displacement(x,phase));
        c.moveTo(p,Y(.55));c.lineTo(p,Y(-.55));
      }
    }else for(let i=0;i<=240;i++){
      const u=i/240;
      c.lineTo(u*w,Y(temporal?displacement(xTag,phase-tau*f*4*(1-u)):displacement(20*u,phase)));
    }
    c.stroke();
    const dy=displacement(xTag,phase);
    c.beginPath();c.arc(temporal?w-6:X(xTag+(spring?dy:0)),Y(spring&&!temporal?0:dy),5,0,tau);
    c.fillStyle='#f53f4d';c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();
    if(!temporal){
      const first=((phase/tau+(spring ? .5 : .25))%1)*lam;
      by('rulerMark').style.left=first*5+'%';
    }
  }
  function frame(dt,shown){
    if(!paused)App.ph=(App.ph+tau*P.f*dt)%tau;
    if(shown.has(plots)){graph(scene,App.ph,false);graph(trace,App.ph,true);}
    if(shown.has(stage)&&!stage.hidden)App.three?.draw(App.ph);
    if(shown.has(advanced)&&Lab.adv()){
      const [x,amp]=marker();
      const y=amp*Math.sin(tau*x/P.lam-App.ph);
      put('aNow','y ≈ '+y.toFixed(2)+' m');
    }
  }
  Lab.onLang(()=>{ui(); renderInfo(); renderChips()});
  Lab.onMode(ui);
})();
